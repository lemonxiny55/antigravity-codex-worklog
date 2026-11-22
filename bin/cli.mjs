#!/usr/bin/env node

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACKAGE_ROOT = path.resolve(__dirname, "..");

const PLUGIN_DIR_NAME = "codex-worklog";
const PLUGIN_FILES = [
  "plugin.json",
  "rules/AGENTS.md",
  "assets/logo.svg",
  "README.md",
  "README.zh-CN.md",
  "LICENSE",
];

function readManifest(rootDir) {
  const manifestPath = path.join(rootDir, "plugin.json");
  return JSON.parse(fs.readFileSync(manifestPath, "utf8"));
}

function getDefaultTargetDir() {
  return path.join(os.homedir(), ".gemini", "config", "plugins", PLUGIN_DIR_NAME);
}

function parseArgs(argv) {
  let command = "install";
  let targetDir = getDefaultTargetDir();
  let smokeTest = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "install" || arg === "update") {
      command = "install";
    } else if (arg === "uninstall" || arg === "remove") {
      command = "uninstall";
    } else if (arg === "status") {
      command = "status";
    } else if (arg === "--help" || arg === "-h" || arg === "help") {
      command = "help";
    } else if (arg === "--version" || arg === "-v") {
      command = "version";
    } else if (arg === "--target" && argv[i + 1]) {
      targetDir = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg.startsWith("--target=")) {
      targetDir = path.resolve(arg.slice("--target=".length));
    } else if (arg === "--smoke-test") {
      smokeTest = true;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return { command, targetDir, smokeTest };
}

function printHelp(version) {
  console.log(`antigravity-codex-worklog v${version}
Codex-style interleaved progress commentary plugin installer for Google Antigravity.

Usage:
  npx antigravity-codex-worklog [command] [options]

Commands:
  install, update   Install or update plugin in ~/.gemini/config/plugins/codex-worklog (default)
  status            Check installation status and version
  uninstall, remove Remove the installed plugin directory
  help              Show this help message

Options:
  --target <dir>    Custom target plugin directory
  -v, --version     Print package version
  -h, --help        Show this help message`);
}

export function installPlugin(targetDir = getDefaultTargetDir()) {
  const manifest = readManifest(PACKAGE_ROOT);
  const existed = fs.existsSync(path.join(targetDir, "plugin.json"));

  for (const relPath of PLUGIN_FILES) {
    const src = path.join(PACKAGE_ROOT, relPath);
    const dest = path.join(targetDir, relPath);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }

  console.log(
    `[codex-worklog] ${existed ? "Updated" : "Installed"} ${manifest.displayName} v${manifest.version}`
  );
  console.log(`[codex-worklog] Target: ${targetDir}`);
  console.log(
    `[codex-worklog] Restart Antigravity or start a new session, then check Skills & Customizations -> Codex Worklog Commentary.`
  );
}

export function uninstallPlugin(targetDir = getDefaultTargetDir()) {
  if (!fs.existsSync(targetDir)) {
    console.log(`[codex-worklog] Not installed at ${targetDir}`);
    return;
  }
  fs.rmSync(targetDir, { recursive: true, force: true });
  console.log(`[codex-worklog] Removed plugin directory: ${targetDir}`);
}

export function checkStatus(targetDir = getDefaultTargetDir()) {
  const manifestPath = path.join(targetDir, "plugin.json");
  if (!fs.existsSync(manifestPath)) {
    console.log(`[codex-worklog] Status: not installed (${targetDir})`);
    return false;
  }
  const installed = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const missing = PLUGIN_FILES.filter(
    (relPath) => !fs.existsSync(path.join(targetDir, relPath))
  );
  console.log(
    `[codex-worklog] Status: installed v${installed.version} at ${targetDir}`
  );
  if (missing.length > 0) {
    console.log(`[codex-worklog] Missing files: ${missing.join(", ")}`);
    return false;
  }
  console.log(`[codex-worklog] Integrity: all ${PLUGIN_FILES.length} plugin files verified.`);
  return true;
}

function runSmokeTest() {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "codex-worklog-smoke-"));
  const targetDir = path.join(tmpRoot, PLUGIN_DIR_NAME);
  try {
    installPlugin(targetDir);
    if (!checkStatus(targetDir)) {
      throw new Error("Smoke test status check failed after install");
    }
    uninstallPlugin(targetDir);
    if (fs.existsSync(targetDir)) {
      throw new Error("Smoke test target directory still exists after uninstall");
    }
    console.log("[codex-worklog] Smoke test passed.");
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}

function main() {
  const manifest = readManifest(PACKAGE_ROOT);
  const { command, targetDir, smokeTest } = parseArgs(process.argv.slice(2));

  if (smokeTest) {
    runSmokeTest();
    return;
  }

  switch (command) {
    case "version":
      console.log(manifest.version);
      break;
    case "help":
      printHelp(manifest.version);
      break;
    case "status":
      process.exitCode = checkStatus(targetDir) ? 0 : 1;
      break;
    case "uninstall":
      uninstallPlugin(targetDir);
      break;
    case "install":
    default:
      installPlugin(targetDir);
      break;
  }
}

main();
