"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { decryptAndUnpackDir } = require("./artifact-crypto.js");

const REPO_ROOT = path.resolve(__dirname, "..");
const DEFAULT_REPO = "syntheticae/harusnya-horror-factory";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function readPassphraseFromEnvOrDotEnv() {
  if (process.env.ARTIFACT_PASSPHRASE && process.env.ARTIFACT_PASSPHRASE.trim()) {
    return process.env.ARTIFACT_PASSPHRASE.trim();
  }
  const envPath = path.join(REPO_ROOT, ".env");
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*ARTIFACT_PASSPHRASE\s*=\s*(.+?)\s*$/);
      if (m) return m[1].replace(/^['"]|['"]$/g, "");
    }
  }
  throw new Error("ARTIFACT_PASSPHRASE not found in environment or .env");
}

function classifyArtifactDest(artifactName, outDir, proofDir) {
  const name = String(artifactName);
  return /^episode-[a-z0-9_-]+-mp4$/i.test(name) ? outDir : proofDir;
}

function buildByteChunks(totalBytes, chunkBytes = 2 * 1024 * 1024) {
  if (!Number.isInteger(totalBytes) || totalBytes <= 0) return [];
  const chunks = [];
  for (let start = 0, idx = 0; start < totalBytes; start += chunkBytes, idx++) {
    const end = Math.min(totalBytes - 1, start + chunkBytes - 1);
    chunks.push({ index: idx, start, end, size: end - start + 1 });
  }
  return chunks;
}

async function execGhWithRetry(args, { maxAttempts = 6, baseDelayMs = 4000 } = {}) {
  let lastErr = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return execFileSync("gh", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    } catch (err) {
      lastErr = err;
      const msg = String((err && err.stderr) || (err && err.message) || err);
      const retryable = /\b(500|502|503|504|429)\b|timeout|timed out|ECONNRESET|ETIMEDOUT|EOF|socket/i.test(msg);
      if (!retryable || attempt === maxAttempts) throw err;
      const waitMs = Math.min(30000, baseDelayMs * attempt);
      console.warn(`[PULL] Transient gh API error (${attempt}/${maxAttempts}), retrying in ${Math.round(waitMs / 1000)}s`);
      await sleep(waitMs);
    }
  }
  throw lastErr;
}

function getGhAuthToken() {
  if (process.env.GH_TOKEN && process.env.GH_TOKEN.trim()) return process.env.GH_TOKEN.trim();
  if (process.env.GITHUB_TOKEN && process.env.GITHUB_TOKEN.trim()) return process.env.GITHUB_TOKEN.trim();
  return execFileSync("gh", ["auth", "token"], { encoding: "utf8" }).trim();
}

async function listMatchingArtifacts(repo, runId, targetPrefix) {
  const raw = await execGhWithRetry([
    "api",
    "--paginate",
    `repos/${repo}/actions/runs/${runId}/artifacts?per_page=100`,
    "--jq",
    ".artifacts[] | @json",
  ]);
  return raw
    .split(/\r?\n/)
    .filter((l) => l.trim())
    .map((l) => JSON.parse(l))
    .filter((a) => !a.expired && a.size_in_bytes > 0 && a.name.startsWith(targetPrefix));
}

async function resolveArtifactBlobUrl(repo, artifactId, token) {
  const apiUrl = `https://api.github.com/repos/${repo}/actions/artifacts/${artifactId}/zip`;
  let lastErr = null;
  for (let attempt = 1; attempt <= 6; attempt++) {
    try {
      const res = await fetch(apiUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "User-Agent": "harusnya-horror-factory-pull/1.0",
        },
        redirect: "manual",
        signal: AbortSignal.timeout(30000),
      });
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get("location");
        if (loc) return loc;
      }
      if (res.status === 200) return apiUrl;
      throw new Error(`Artifact SAS redirect failed with HTTP ${res.status}`);
    } catch (err) {
      lastErr = err;
      if (attempt === 6) throw err;
      await sleep(Math.min(20000, 3000 * attempt));
    }
  }
  throw lastErr;
}

async function probeBlobMeta(url) {
  const head = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(30000) });
  if (head.ok) {
    const len = Number(head.headers.get("content-length") || 0);
    const acceptRanges = String(head.headers.get("accept-ranges") || "").toLowerCase();
    return { totalBytes: len, supportsRanges: acceptRanges.includes("bytes") };
  }
  const rangeRes = await fetch(url, {
    headers: { Range: "bytes=0-0" },
    signal: AbortSignal.timeout(30000),
  });
  if (rangeRes.status === 206) {
    const cr = String(rangeRes.headers.get("content-range") || "");
    const m = cr.match(/\/(\d+)$/);
    return { totalBytes: m ? Number(m[1]) : 0, supportsRanges: true };
  }
  if (rangeRes.ok) {
    const len = Number(rangeRes.headers.get("content-length") || 0);
    return { totalBytes: len, supportsRanges: false };
  }
  throw new Error(`Blob metadata probe failed: HEAD=${head.status}, GET-Range=${rangeRes.status}`);
}

async function downloadArtifactZipResumable({
  repo,
  runId,
  artifact,
  zipOutPath,
  chunkBytes = 2 * 1024 * 1024,
  concurrency = 4,
  chunkTimeoutMs = 180000,
}) {
  const token = getGhAuthToken();
  let blobUrl = await resolveArtifactBlobUrl(repo, artifact.id, token);
  const meta = await probeBlobMeta(blobUrl);
  const totalBytes = meta.totalBytes || Number(artifact.size_in_bytes || 0);

  if (!meta.supportsRanges || totalBytes <= chunkBytes) {
    const res = await fetch(blobUrl, { signal: AbortSignal.timeout(chunkTimeoutMs) });
    if (!res.ok) throw new Error(`Direct artifact fetch failed: HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(zipOutPath, buf);
    return buf.length;
  }

  const cacheDir = path.join(os.tmpdir(), "hhf1-dl-cache", `${runId}-${artifact.id}`);
  fs.mkdirSync(cacheDir, { recursive: true });
  const chunks = buildByteChunks(totalBytes, chunkBytes);
  const startedAt = Date.now();
  let completedBytes = 0;
  for (const c of chunks) {
    const p = path.join(cacheDir, `chunk_${String(c.index).padStart(5, "0")}.part`);
    if (fs.existsSync(p) && fs.statSync(p).size === c.size) completedBytes += c.size;
  }

  let cursor = 0;
  let sasRefreshPromise = null;
  const refreshSas = async () => {
    if (!sasRefreshPromise) {
      sasRefreshPromise = resolveArtifactBlobUrl(repo, artifact.id, token)
        .then((u) => {
          blobUrl = u;
          return u;
        })
        .finally(() => {
          sasRefreshPromise = null;
        });
    }
    return sasRefreshPromise;
  };

  async function worker() {
    while (true) {
      const idx = cursor++;
      if (idx >= chunks.length) return;
      const c = chunks[idx];
      const partPath = path.join(cacheDir, `chunk_${String(c.index).padStart(5, "0")}.part`);
      if (fs.existsSync(partPath) && fs.statSync(partPath).size === c.size) continue;

      let ok = false;
      let lastErr = null;
      for (let attempt = 1; attempt <= 6; attempt++) {
        try {
          const res = await fetch(blobUrl, {
            headers: { Range: `bytes=${c.start}-${c.end}` },
            signal: AbortSignal.timeout(chunkTimeoutMs),
          });
          if (res.status === 401 || res.status === 403) {
            await refreshSas();
            throw new Error(`SAS expired (HTTP ${res.status}), refreshed`);
          }
          if (res.status !== 206 && res.status !== 200) {
            throw new Error(`Range chunk ${c.index} HTTP ${res.status}`);
          }
          const buf = Buffer.from(await res.arrayBuffer());
          if (buf.length !== c.size) {
            throw new Error(`Range chunk ${c.index} size mismatch: got ${buf.length}, expected ${c.size}`);
          }
          fs.writeFileSync(partPath, buf);
          completedBytes += c.size;
          if ((c.index + 1) % 4 === 0 || completedBytes >= totalBytes) {
            const elapsedSec = Math.max(0.1, (Date.now() - startedAt) / 1000);
            const kbps = (completedBytes / 1024 / elapsedSec).toFixed(0);
            console.log(
              `[PULL]   ${artifact.name}: ${(completedBytes / 1048576).toFixed(1)}/${(totalBytes / 1048576).toFixed(1)} MB (${kbps} KB/s)`
            );
          }
          ok = true;
          break;
        } catch (err) {
          lastErr = err;
          if (attempt < 6) await sleep(Math.min(15000, 2000 * attempt));
        }
      }
      if (!ok) throw lastErr;
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, chunks.length) }, () => worker()));

  const fd = fs.openSync(zipOutPath, "w");
  try {
    for (const c of chunks) {
      const partPath = path.join(cacheDir, `chunk_${String(c.index).padStart(5, "0")}.part`);
      fs.writeSync(fd, fs.readFileSync(partPath));
    }
  } finally {
    fs.closeSync(fd);
  }
  fs.rmSync(cacheDir, { recursive: true, force: true });
  return totalBytes;
}

function extractZipFile(zipPath, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  try {
    execFileSync("tar", ["-xf", zipPath, "-C", destDir], { stdio: "pipe" });
  } catch {
    if (process.platform === "win32") {
      execFileSync(
        "powershell",
        [
          "-NoProfile",
          "-Command",
          `Expand-Archive -LiteralPath '${zipPath.replace(/'/g, "''")}' -DestinationPath '${destDir.replace(/'/g, "''")}' -Force`,
        ],
        { stdio: "pipe" }
      );
    } else {
      execFileSync("unzip", ["-qo", zipPath, "-d", destDir], { stdio: "pipe" });
    }
  }
}

function parseCli(argv) {
  const args = {
    episode: "",
    runId: "",
    repo: DEFAULT_REPO,
    outDir: "",
    proofDir: "",
    watch: true,
    keepCloud: false,
    proofOnly: false,
    pollSec: 25,
    concurrency: 4,
  };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === "--episode") args.episode = argv[++i];
    else if (k === "--run-id") args.runId = argv[++i];
    else if (k === "--repo") args.repo = argv[++i];
    else if (k === "--out-dir") args.outDir = argv[++i];
    else if (k === "--proof-dir") args.proofDir = argv[++i];
    else if (k === "--no-watch") args.watch = false;
    else if (k === "--keep-cloud") args.keepCloud = true;
    else if (k === "--proof-only") args.proofOnly = true;
    else if (k === "--poll-sec") args.pollSec = Math.max(5, Number(argv[++i]) || 25);
    else if (k === "--concurrency") args.concurrency = Math.max(1, Math.min(8, Number(argv[++i]) || 4));
  }
  return args;
}

async function pullEpisode(opts) {
  const {
    episode,
    runId,
    repo = DEFAULT_REPO,
    watch = true,
    keepCloud = false,
    proofOnly = false,
    pollSec = 25,
    concurrency = 4,
  } = opts;
  if (!episode || !runId) {
    throw new Error("pullEpisode requires --episode <epN> and --run-id <runId>");
  }

  let cachedPassphrase = null;
  const getPassphrase = () => {
    if (cachedPassphrase === null) cachedPassphrase = readPassphraseFromEnvOrDotEnv();
    return cachedPassphrase;
  };
  const outDir = opts.outDir ? path.resolve(opts.outDir) : path.join(REPO_ROOT, "out", `${episode}_mp4`);
  const proofDir = opts.proofDir ? path.resolve(opts.proofDir) : path.join(REPO_ROOT, "out", `${episode}_proof`);
  const targetPrefix = `episode-${episode}-`;

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "hhf1-pull-"));
  const processedIds = new Set();
  const pulledMp4s = [];
  const pulledProofs = [];
  const deletedArtifactIds = [];

  async function processAvailableArtifacts() {
    const matching = await listMatchingArtifacts(repo, runId, targetPrefix);
    for (const art of matching) {
      if (processedIds.has(art.id)) continue;
      const dest = classifyArtifactDest(art.name, outDir, proofDir);
      if (proofOnly && dest === outDir) continue;
      const dlDir = path.join(tmpDir, `${art.name}_${art.id}`);
      const zipPath = path.join(tmpDir, `${art.id}.zip`);
      fs.mkdirSync(dlDir, { recursive: true });
      console.log(`[PULL] Downloading ${art.name} (${(art.size_in_bytes / 1048576).toFixed(2)} MB, ${concurrency}x Range)...`);
      await downloadArtifactZipResumable({
        repo,
        runId,
        artifact: art,
        zipOutPath: zipPath,
        concurrency,
      });
      extractZipFile(zipPath, dlDir);
      fs.rmSync(zipPath, { force: true });

      const entries = fs.readdirSync(dlDir);
      const encFiles = entries.filter((f) => f.endsWith(".enc"));
      const isMp4Bundle = dest === outDir;
      fs.mkdirSync(dest, { recursive: true });
      if (encFiles.length > 0) {
        const passphrase = getPassphrase();
        for (const ef of encFiles) {
          const unpacked = await decryptAndUnpackDir(path.join(dlDir, ef), dest, passphrase);
          if (isMp4Bundle) pulledMp4s.push(...unpacked.map((f) => path.join(dest, f)));
          else pulledProofs.push(...unpacked.map((f) => path.join(dest, f)));
        }
      } else if (!isMp4Bundle) {
        // Proof/stills artifacts are intentionally unencrypted so Remote Agent can audit without secrets.
        for (const fn of entries) {
          const srcFile = path.join(dlDir, fn);
          if (!fs.statSync(srcFile).isFile()) continue;
          const dstFile = path.join(dest, fn);
          fs.copyFileSync(srcFile, dstFile);
          pulledProofs.push(dstFile);
        }
      } else {
        throw new Error(`Artifact "${art.name}" has 0 encrypted .enc files — refusing to delete cloud artifact`);
      }
      processedIds.add(art.id);

      if (!keepCloud) {
        await execGhWithRetry(["api", "-X", "DELETE", `repos/${repo}/actions/artifacts/${art.id}`]);
        deletedArtifactIds.push(art.id);
      }
    }
  }

  try {
    if (!proofOnly) fs.mkdirSync(outDir, { recursive: true });
    fs.mkdirSync(proofDir, { recursive: true });

    if (watch) {
      console.log(`[PULL] Watching run ${runId} (${repo}, poll ${pollSec}s)...`);
      while (true) {
        const viewRaw = await execGhWithRetry([
          "run",
          "view",
          String(runId),
          "--repo",
          repo,
          "--json",
          "status,conclusion",
        ]);
        const state = JSON.parse(viewRaw);
        await processAvailableArtifacts();
        if (state.status === "completed") {
          if (state.conclusion !== "success") {
            throw new Error(`GitHub Actions run ${runId} finished with conclusion="${state.conclusion}"`);
          }
          break;
        }
        await sleep(pollSec * 1000);
      }
    }

    await processAvailableArtifacts();

    if (processedIds.size === 0) {
      throw new Error(`No encrypted artifacts starting with "${targetPrefix}" found in run ${runId}`);
    }

    const summary = {
      ok: true,
      episode,
      runId: String(runId),
      outDir: proofOnly ? null : outDir,
      proofDir,
      pulledMp4s: pulledMp4s.sort(),
      pulledProofs: pulledProofs.sort(),
      deletedArtifactIds,
    };
    console.log(JSON.stringify(summary, null, 2));
    return summary;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

module.exports = { pullEpisode, classifyArtifactDest, buildByteChunks };

if (require.main === module) {
  pullEpisode(parseCli(process.argv.slice(2))).catch((err) => {
    console.error(`[PULL_FAIL] ${err.message}`);
    process.exit(1);
  });
}
