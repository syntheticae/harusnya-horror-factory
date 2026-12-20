"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const MAX_PUBLIC_FILE_BYTES = 5 * 1024 * 1024; // 5 MB hard cap per tracked file

const FORBIDDEN_PATTERNS = [
  /(^|\/)\.env(\.|$)/i,
  /\.env$/i,
  /^Final(\/|$)/i,
  /^out(\/|$)/i,
  /^brain(\/|$)/i,
  /^tools(\/|$)/i,
  /^node_modules(\/|$)/i,
  /(^|\/)node_modules(\/|$)/i,
  /(^|\/)__pycache__(\/|$)/i,
  /^public\/audio\/ep.*\.wav$/i,
  /^public\/audio\/(narration|bgm_dark_thriller)\.wav$/i,
  /\.(mp4|mov|mkv|avi|csv|tsv|enc|zip|pem|key|p12|bat)$/i,
  /(credentials|service-account)/i,
];

const SECRET_REGEXES = [
  { name: "Google API key", re: /\bAIza[0-9A-Za-z_-]{20,}\b/ },
  { name: "Gemini AQ key", re: /\bAQ\.[0-9A-Za-z_-]{20,}\b/ },
  { name: "GitHub classic token", re: /\bgh[opsu]_[0-9A-Za-z]{20,}\b/ },
  { name: "GitHub fine-grained PAT", re: /\bgithub_pat_[0-9A-Za-z_]{20,}\b/ },
  { name: "GitHub refresh token", re: /\bghr_[0-9A-Za-z]{20,}\b/ },
  { name: "AWS access key", re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: "Provider sk secret", re: /\bsk-[A-Za-z0-9_-]{20,}\b/ },
  { name: "Private key block", re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: "Inline artifact passphrase", re: /ARTIFACT_PASSPHRASE\s*=\s*['"][^'"\s]{8,}['"]/ },
  { name: "Inline Apps Script webhook token", re: /APPS_SCRIPT_WEBHOOK_TOKEN\s*=\s*['"][^'"\s]{8,}['"]/ },
  { name: "Private Spreadsheet ID", re: /1zgii9g_FbAjKuZ3YFUzyYcdDjo9pfhhw9L9PTxLfrGM/ },
  { name: "Private Drive Folder ID", re: /14-9jjJZuANNirYyX8XUDULnJSaoF56sf/ },
  { name: "Private Horror Subfolder ID", re: /1S36Fl6tMtwAsNA9QcspZY6e5XIqnJxar/ },
  { name: "Private VPS IP prefix", re: /\b43\.156\.\d{1,3}\.\d{1,3}\b/ },
  { name: "Private VPS alias", re: /\bblueprint-vps\b/i },
  { name: "Private staging path", re: /\bhorror-staging\b/i },
  { name: "Private relay path", re: /\bhorror-relay\b/i },
  { name: "Isolated channel reference", re: /\bPaijo\b/i },
];

const TEXT_EXTENSIONS = new Set([
  ".js",
  ".mjs",
  ".cjs",
  ".ts",
  ".tsx",
  ".py",
  ".json",
  ".yml",
  ".yaml",
  ".md",
  ".txt",
  ".sh",
]);

function runGitChecked(repoDir, args) {
  const out = execFileSync("git", args, {
    cwd: repoDir,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  return out
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function readIndexBlob(repoDir, relPath) {
  try {
    return execFileSync("git", ["show", `:${relPath}`], {
      cwd: repoDir,
      maxBuffer: MAX_PUBLIC_FILE_BYTES + 1024 * 1024,
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch {
    return null;
  }
}

function checkPublicRepoSafety(repoDir = process.cwd()) {
  const absRoot = path.resolve(repoDir);
  const violations = [];

  let files = [];
  try {
    const inside = runGitChecked(absRoot, ["rev-parse", "--is-inside-work-tree"]);
    if (inside[0] !== "true") {
      return {
        ok: false,
        violations: [`Directory is not a git repository: ${absRoot}`],
        trackedCount: 0,
        totalBytes: 0,
      };
    }
    const tracked = runGitChecked(absRoot, ["ls-files"]);
    const staged = runGitChecked(absRoot, ["diff", "--cached", "--name-only", "--diff-filter=ACMR"]);
    files = [...new Set([...tracked, ...staged])].sort();
  } catch (err) {
    return {
      ok: false,
      violations: [`Git preflight check failed closed (${absRoot}): ${err.message}`],
      trackedCount: 0,
      totalBytes: 0,
    };
  }

  let totalBytes = 0;

  for (const rel of files) {
    const norm = rel.replace(/\\/g, "/");
    for (const pat of FORBIDDEN_PATTERNS) {
      if (pat.test(norm)) {
        violations.push(`Forbidden path/extension in public repo: ${norm}`);
        break;
      }
    }

    const fullPath = path.join(absRoot, rel);
    if (fs.existsSync(fullPath)) {
      const lstat = fs.lstatSync(fullPath);
      if (lstat.isSymbolicLink()) {
        violations.push(`Symlink not allowed in public repo: ${norm}`);
        continue;
      }
    }

    // Prefer exact staged git index blob so local unstaged edits cannot mask staged secrets.
    let buf = readIndexBlob(absRoot, norm);
    let size = buf ? buf.length : 0;
    if (!buf && fs.existsSync(fullPath)) {
      const stat = fs.statSync(fullPath);
      if (!stat.isFile()) continue;
      size = stat.size;
      if (size <= MAX_PUBLIC_FILE_BYTES) buf = fs.readFileSync(fullPath);
    }

    totalBytes += size;
    if (size > MAX_PUBLIC_FILE_BYTES) {
      violations.push(
        `File exceeds 5 MB public repo size limit (${(size / 1048576).toFixed(2)} MB): ${norm}`
      );
      continue;
    }

    const ext = path.extname(norm).toLowerCase();
    // Skip scanning preflight-public-repo.js itself so its regex patterns do not self-trigger.
    if (norm === "scripts/preflight-public-repo.js") continue;

    if (buf && TEXT_EXTENSIONS.has(ext)) {
      const content = buf.toString("utf8");
      for (const { name, re } of SECRET_REGEXES) {
        if (re.test(content)) {
          violations.push(`Potential secret/private infra (${name}) detected in: ${norm}`);
        }
      }
    }
  }

  return {
    ok: violations.length === 0,
    violations,
    trackedCount: files.length,
    totalBytes,
  };
}

module.exports = { checkPublicRepoSafety, MAX_PUBLIC_FILE_BYTES };

if (require.main === module) {
  const target = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(__dirname, "..");
  const res = checkPublicRepoSafety(target);
  if (!res.ok) {
    console.error(`[PREFLIGHT_FAIL] ${res.violations.length} violation(s):`);
    for (const v of res.violations) console.error("  -", v);
    process.exit(1);
  }
  console.log(`[PREFLIGHT_OK] tracked=${res.trackedCount} totalMB=${(res.totalBytes / 1048576).toFixed(2)}`);
}
