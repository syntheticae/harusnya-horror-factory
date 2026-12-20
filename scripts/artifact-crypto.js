"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const crypto = require("node:crypto");
const { pipeline } = require("node:stream/promises");
const { execFileSync } = require("node:child_process");

const MAGIC = Buffer.from("HHF1", "ascii");
const SALT_LEN = 16;
const IV_LEN = 12;
const TAG_LEN = 16;
const HEADER_LEN = MAGIC.length + SALT_LEN + IV_LEN;

function deriveKey(passphrase, salt) {
  if (!passphrase || typeof passphrase !== "string" || passphrase.trim().length < 4) {
    throw new Error("Missing or too-short ARTIFACT_PASSPHRASE");
  }
  return crypto.scryptSync(passphrase, salt, 32, { N: 16384, r: 8, p: 1 });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function renameWithRetry(src, dest, maxAttempts = 6) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      fs.renameSync(src, dest);
      return;
    } catch (err) {
      if ((err && (err.code === "EBUSY" || err.code === "EPERM")) && attempt < maxAttempts) {
        await sleep(40 * attempt);
        continue;
      }
      throw err;
    }
  }
}

async function encryptFile(inPath, outPath, passphrase) {
  const salt = crypto.randomBytes(SALT_LEN);
  const iv = crypto.randomBytes(IV_LEN);
  const key = deriveKey(passphrase, salt);
  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });

  const tmpOut = `${outPath}.tmp-${process.pid}-${Date.now()}`;
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const out = fs.createWriteStream(tmpOut);
  try {
    out.write(MAGIC);
    out.write(salt);
    out.write(iv);
    await pipeline(fs.createReadStream(inPath), cipher, out, { end: false });
    const tag = cipher.getAuthTag();
    await new Promise((resolve, reject) => {
      out.end(tag, (err) => (err ? reject(err) : resolve()));
    });
    await renameWithRetry(tmpOut, outPath);
  } catch (err) {
    try { fs.rmSync(tmpOut, { force: true }); } catch {}
    throw err;
  }
}

async function decryptFile(inPath, outPath, passphrase) {
  if (!passphrase || typeof passphrase !== "string" || passphrase.trim().length < 4) {
    throw new Error("Missing or too-short ARTIFACT_PASSPHRASE");
  }
  const stat = fs.statSync(inPath);
  if (stat.size < HEADER_LEN + TAG_LEN) {
    throw new Error("Encrypted artifact is truncated or invalid");
  }

  const fd = fs.openSync(inPath, "r");
  let header;
  let tag;
  try {
    header = Buffer.alloc(HEADER_LEN);
    fs.readSync(fd, header, 0, HEADER_LEN, 0);
    tag = Buffer.alloc(TAG_LEN);
    fs.readSync(fd, tag, 0, TAG_LEN, stat.size - TAG_LEN);
  } finally {
    fs.closeSync(fd);
  }

  if (!header.subarray(0, MAGIC.length).equals(MAGIC)) {
    throw new Error("Invalid encrypted artifact magic header");
  }
  const salt = header.subarray(MAGIC.length, MAGIC.length + SALT_LEN);
  const iv = header.subarray(MAGIC.length + SALT_LEN, HEADER_LEN);
  const key = deriveKey(passphrase, salt);

  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  const tmpOut = `${outPath}.tmp-${process.pid}-${Date.now()}`;
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);

  const cipherEnd = stat.size - TAG_LEN - 1;
  try {
    if (cipherEnd < HEADER_LEN) {
      const plain = decipher.final();
      fs.writeFileSync(tmpOut, plain);
    } else {
      const input = fs.createReadStream(inPath, { start: HEADER_LEN, end: cipherEnd });
      const output = fs.createWriteStream(tmpOut);
      await pipeline(input, decipher, output);
    }
    await renameWithRetry(tmpOut, outPath);
  } catch (err) {
    try { fs.rmSync(tmpOut, { force: true }); } catch {}
    try { fs.rmSync(outPath, { force: true }); } catch {}
    throw new Error(`Artifact decryption/auth failed: ${err.message}`);
  }
}

function listFilesRecursive(rootDir, base = "") {
  const out = [];
  for (const ent of fs.readdirSync(path.join(rootDir, base), { withFileTypes: true })) {
    const rel = base ? path.join(base, ent.name) : ent.name;
    if (ent.isDirectory()) out.push(...listFilesRecursive(rootDir, rel));
    else out.push(rel.replace(/\\/g, "/"));
  }
  return out.sort();
}

async function packAndEncryptDir(srcDir, outEncPath, passphrase) {
  const absSrc = path.resolve(srcDir);
  if (!fs.existsSync(absSrc)) throw new Error(`Source dir not found: ${absSrc}`);
  const tmpTar = path.join(os.tmpdir(), `hhf1-pack-${process.pid}-${Date.now()}.tar`);
  try {
    execFileSync("tar", ["-cf", tmpTar, "-C", absSrc, "."], { stdio: ["ignore", "ignore", "pipe"] });
    await encryptFile(tmpTar, outEncPath, passphrase);
    return { bytes: fs.statSync(outEncPath).size };
  } finally {
    try { fs.rmSync(tmpTar, { force: true }); } catch {}
  }
}

async function decryptAndUnpackDir(inEncPath, outDir, passphrase) {
  const absOut = path.resolve(outDir);
  const tmpTar = path.join(os.tmpdir(), `hhf1-unpack-${process.pid}-${Date.now()}.tar`);
  try {
    await decryptFile(inEncPath, tmpTar, passphrase);
    fs.mkdirSync(absOut, { recursive: true });
    execFileSync("tar", ["-xf", tmpTar, "-C", absOut], { stdio: ["ignore", "ignore", "pipe"] });
    return listFilesRecursive(absOut);
  } finally {
    try { fs.rmSync(tmpTar, { force: true }); } catch {}
  }
}

function parseCliArgs(argv) {
  const args = { mode: "", inPath: "", outPath: "", dir: false };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === "--encrypt") args.mode = "encrypt";
    else if (k === "--decrypt") args.mode = "decrypt";
    else if (k === "--dir") args.dir = true;
    else if (k === "--in") args.inPath = argv[++i];
    else if (k === "--out") args.outPath = argv[++i];
  }
  return args;
}

module.exports = {
  encryptFile,
  decryptFile,
  packAndEncryptDir,
  decryptAndUnpackDir,
};

if (require.main === module) {
  (async () => {
    const args = parseCliArgs(process.argv.slice(2));
    const pass = process.env.ARTIFACT_PASSPHRASE || "";
    if (!args.mode || !args.inPath || !args.outPath) {
      console.error("Usage: node artifact-crypto.js --encrypt|--decrypt [--dir] --in <path> --out <path>");
      process.exit(1);
    }
    if (args.mode === "encrypt") {
      if (args.dir) {
        const r = await packAndEncryptDir(args.inPath, args.outPath, pass);
        console.log(`[CRYPTO_OK] encrypted_dir bytes=${r.bytes} out=${args.outPath}`);
      } else {
        await encryptFile(args.inPath, args.outPath, pass);
        console.log(`[CRYPTO_OK] encrypted_file out=${args.outPath}`);
      }
    } else if (args.dir) {
      const files = await decryptAndUnpackDir(args.inPath, args.outPath, pass);
      console.log(`[CRYPTO_OK] decrypted_dir files=${files.length} out=${args.outPath}`);
    } else {
      await decryptFile(args.inPath, args.outPath, pass);
      console.log(`[CRYPTO_OK] decrypted_file out=${args.outPath}`);
    }
  })().catch((err) => {
    console.error(`[CRYPTO_FAIL] ${err.message}`);
    process.exit(1);
  });
}
