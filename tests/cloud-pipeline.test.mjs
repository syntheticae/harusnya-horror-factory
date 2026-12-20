import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { checkPublicRepoSafety } = require("../scripts/preflight-public-repo.js");
const {
  encryptFile,
  decryptFile,
  packAndEncryptDir,
  decryptAndUnpackDir,
} = require("../scripts/artifact-crypto.js");
const { classifyArtifactDest, buildByteChunks } = require("../scripts/pull_episode.js");

const REPO_ROOT = path.resolve(import.meta.dirname, "..");

test("artifact-crypto roundtrip file & dir + tamper rejection", async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "hh-test-crypto-"));
  try {
    const src = path.join(tmp, "sample.bin");
    const enc = path.join(tmp, "sample.enc");
    const dec = path.join(tmp, "sample.dec");
    const payload = Buffer.from("HarusnyaHorror-ClayNoir-AES256GCM-test-payload-12345");
    fs.writeFileSync(src, payload);

    await encryptFile(src, enc, "super-secret-passphrase-123456");
    await decryptFile(enc, dec, "super-secret-passphrase-123456");
    assert.deepEqual(fs.readFileSync(dec), payload);

    await assert.rejects(
      () => decryptFile(enc, path.join(tmp, "bad.dec"), "wrong-passphrase-123456"),
      /auth failed|decrypt/i
    );

    const tampered = path.join(tmp, "tampered.enc");
    const bytes = fs.readFileSync(enc);
    bytes[bytes.length - 1] ^= 0xff;
    fs.writeFileSync(tampered, bytes);
    await assert.rejects(
      () => decryptFile(tampered, path.join(tmp, "tampered.dec"), "super-secret-passphrase-123456"),
      /auth failed|decrypt/i
    );

    const srcDir = path.join(tmp, "pack_src");
    const outDir = path.join(tmp, "pack_out");
    const dirEnc = path.join(tmp, "dir.tar.enc");
    fs.mkdirSync(srcDir, { recursive: true });
    fs.writeFileSync(path.join(srcDir, "a.txt"), "alpha");
    fs.writeFileSync(path.join(srcDir, "b.txt"), "beta");
    await packAndEncryptDir(srcDir, dirEnc, "super-secret-passphrase-123456");
    const files = await decryptAndUnpackDir(dirEnc, outDir, "super-secret-passphrase-123456");
    assert.deepEqual(files, ["a.txt", "b.txt"]);
    assert.equal(fs.readFileSync(path.join(outDir, "b.txt"), "utf8"), "beta");
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("preflight-public-repo blocks forbidden files, oversized blobs, and secrets", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "hh-test-preflight-"));
  try {
    execFileSync("git", ["init"], { cwd: tmp, stdio: "ignore" });
    fs.writeFileSync(path.join(tmp, "clean.js"), "console.log('ok');\n");
    execFileSync("git", ["add", "clean.js"], { cwd: tmp, stdio: "ignore" });
    assert.equal(checkPublicRepoSafety(tmp).ok, true);

    const fakeSheetId = ["1zgii9g", "FbAjKuZ3YFUzyYcdDjo9pfhhw9L9PTxLfrGM"].join("_");
    const fakeVpsHost = ["blueprint", "vps"].join("-");

    fs.mkdirSync(path.join(tmp, "Final"), { recursive: true });
    fs.writeFileSync(path.join(tmp, "Final", "Konten-50.mp4"), "fake");
    fs.writeFileSync(path.join(tmp, ".env"), "SECRET=123\n");
    fs.writeFileSync(path.join(tmp, "leak.js"), `const id = '${fakeSheetId}';\n`);
    fs.writeFileSync(path.join(tmp, "vps.js"), `const host = '${fakeVpsHost}';\n`);
    fs.writeFileSync(path.join(tmp, "big.bin"), Buffer.alloc(5 * 1024 * 1024 + 10));
    execFileSync("git", ["add", "-f", "Final/Konten-50.mp4", ".env", "leak.js", "vps.js", "big.bin"], {
      cwd: tmp,
      stdio: "ignore",
    });

    const bad = checkPublicRepoSafety(tmp);
    assert.equal(bad.ok, false);
    assert.ok(bad.violations.some((v) => v.includes("Final/Konten-50.mp4")));
    assert.ok(bad.violations.some((v) => v.includes(".env")));
    assert.ok(bad.violations.some((v) => v.includes("Spreadsheet ID")));
    assert.ok(bad.violations.some((v) => v.includes("Private VPS alias")));
    assert.ok(bad.violations.some((v) => v.includes("5 MB")));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("pull_episode helpers classify destinations and build byte chunks", () => {
  assert.equal(classifyArtifactDest("episode-ep50-mp4", "/mp4", "/proof"), "/mp4");
  assert.equal(classifyArtifactDest("episode-ep50-proof", "/mp4", "/proof"), "/proof");
  assert.equal(classifyArtifactDest("episode-ep50-stills-s1", "/mp4", "/proof"), "/proof");
  const chunks = buildByteChunks(5, 2);
  assert.deepEqual(chunks, [
    { index: 0, start: 0, end: 1, size: 2 },
    { index: 1, start: 2, end: 3, size: 2 },
    { index: 2, start: 4, end: 4, size: 1 },
  ]);
});

test("plan_render_shards covers 0..totalFrames-1 contiguously for 6 and 8 shards", () => {
  const pyBin = process.platform === "win32" ? "py" : "python3";
  for (const shards of [6, 8]) {
    const raw = execFileSync(
      pyBin,
      [
        path.join(REPO_ROOT, "scripts", "plan_render_shards.py"),
        "--episode",
        "ep49",
        "--composition",
        "DarkFinanceEp49",
        "--konten",
        "49",
        "--shards",
        String(shards),
        "--mode",
        "full",
        "--smoke-test",
      ],
      { cwd: REPO_ROOT, encoding: "utf8" }
    );
    const plan = JSON.parse(raw);
    assert.equal(plan.outputFilename, "SmokeTest_Ep49.mp4");
    assert.equal(plan.shards.length, shards);
    assert.equal(plan.stills.length, 6);
    assert.equal(plan.shards[0].startFrame, 0);
    assert.equal(plan.shards.at(-1).endFrame, plan.totalFrames - 1);
    const sum = plan.shards.reduce((acc, s) => acc + s.frameCount, 0);
    assert.equal(sum, plan.totalFrames);
    for (let i = 1; i < plan.shards.length; i++) {
      assert.equal(plan.shards[i].startFrame, plan.shards[i - 1].endFrame + 1);
    }
  }
});

test("brain lock-manager and validate-metadata enforce hard safety invariants", async () => {
  const brainLockPath = path.join(REPO_ROOT, "brain", "scripts", "lock-manager.js");
  const brainMetaPath = path.join(REPO_ROOT, "brain", "scripts", "validate-metadata.js");
  if (!fs.existsSync(brainLockPath) || !fs.existsSync(brainMetaPath)) return;

  const { pathToFileURL } = await import("node:url");
  const lockMod = await import(pathToFileURL(brainLockPath).href);
  const metaMod = await import(pathToFileURL(brainMetaPath).href);

  const tmpBrain = fs.mkdtempSync(path.join(os.tmpdir(), "hh-test-brain-"));
  try {
    const stateDir = path.join(tmpBrain, "state");
    fs.mkdirSync(stateDir, { recursive: true });
    fs.writeFileSync(
      path.join(stateDir, "lock.json"),
      JSON.stringify({ locked: false, maxPendingEpisodes: 2, staleAfterMinutes: 180 })
    );
    fs.writeFileSync(
      path.join(stateDir, "pending_runs.json"),
      JSON.stringify({ schemaVersion: 1, runs: [{ deliveryStatus: "parked_on_vps" }] })
    );

    const acq = lockMod.checkAndAcquire({ owner: "remote-1", brainRoot: tmpBrain });
    assert.equal(acq.acquired, true);

    const blocked = lockMod.checkAndAcquire({ owner: "remote-2", brainRoot: tmpBrain });
    assert.equal(blocked.acquired, false);
    assert.equal(blocked.reason, "LOCKED_ACTIVE");

    const refreshed = lockMod.refreshQueue({ note: "synced", brainRoot: tmpBrain });
    assert.equal(refreshed.locked, true);
    assert.equal(refreshed.owner, "remote-1");
    assert.equal(refreshed.pendingEpisodes, 1);

    const released = lockMod.releaseLock({ status: "completed", note: "done", brainRoot: tmpBrain });
    assert.equal(released.locked, false);

    fs.writeFileSync(
      path.join(stateDir, "pending_runs.json"),
      JSON.stringify({
        schemaVersion: 1,
        runs: [{ deliveryStatus: "pending_vps_park" }, { deliveryStatus: "parked_on_vps" }],
      })
    );
    const capped = lockMod.checkAndAcquire({ owner: "remote-3", brainRoot: tmpBrain });
    assert.equal(capped.acquired, false);
    assert.equal(capped.reason, "QUEUE_CAP_REACHED");
  } finally {
    fs.rmSync(tmpBrain, { recursive: true, force: true });
  }

  const goodMeta = {
    kontenNumber: 50,
    episode: "ep50",
    file: "Konten-50",
    sheetRow: 51,
    palette: "P1_MOONLIGHT",
    caption: "Cerita horor malam ini #HarusnyaHorror",
    konsep: "Pos Ronda Tua Desa Hujan (P1 Moonlight, 54.0s). Premis baru.",
  };
  assert.equal(metaMod.validateEpisodeMetadata(goodMeta).ok, true);
  assert.equal(metaMod.validateEpisodeMetadata({ ...goodMeta, kontenNumber: 49, file: "Konten-49", sheetRow: 50 }).ok, false);
  assert.equal(metaMod.validateEpisodeMetadata({ ...goodMeta, caption: "x".repeat(501) }).ok, false);
  assert.equal(metaMod.validateEpisodeMetadata({ ...goodMeta, posting: "Posting" }).ok, false);
  assert.equal(metaMod.validateEpisodeMetadata({ ...goodMeta, sheetTab: ["Pai", "jo"].join("") }).ok, false);
});
