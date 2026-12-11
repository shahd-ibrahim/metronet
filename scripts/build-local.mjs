import { spawnSync } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const NEXT_DIR = path.join(ROOT, ".next");
const STANDALONE_DIR = path.join(NEXT_DIR, "standalone");
const STATIC_DIR = path.join(NEXT_DIR, "static");
const PUBLIC_DIR = path.join(ROOT, "public");
const DATA_DIR = path.join(ROOT, "data");
const GUIDE_SRC = path.join(ROOT, "LOCAL-DEPLOY-MIKROTIK.md");

const OUT_ROOT = path.join(ROOT, "dist-local");
const OUT_DIR = path.join(OUT_ROOT, "metronet-local");

function step(msg) {
  console.log(`\n==> ${msg}`);
}

function runNextBuild() {
  step("Building Next.js standalone bundle (BUILD_STANDALONE=1)...");

  // Build with clean local environment (avoid baking Vercel/Redis env vars)
  const env = { ...process.env, BUILD_STANDALONE: "1" };
  delete env.VERCEL;
  delete env.KV_REST_API_URL;
  delete env.KV_REST_API_TOKEN;
  delete env.UPSTASH_REDIS_REST_URL;
  delete env.UPSTASH_REDIS_REST_TOKEN;

  const nextBin = path.join(ROOT, "node_modules", "next", "dist", "bin", "next");
  const result = spawnSync(process.execPath, [nextBin, "build"], {
    cwd: ROOT,
    env,
    stdio: "inherit",
  });

  if (result.status !== 0) {
    console.error("\n[ERROR] Next.js standalone build failed.");
    process.exit(result.status ?? 1);
  }
}

function copyDereferenced(src, dest) {
  fs.cpSync(src, dest, {
    recursive: true,
    dereference: true,
    force: true,
  });
}

function writeFileLF(filePath, content) {
  fs.writeFileSync(filePath, content.replace(/\r\n/g, "\n"), "utf8");
}

function writeFileCRLF(filePath, content) {
  fs.writeFileSync(filePath, content.replace(/\r?\n/g, "\r\n"), "utf8");
}

function createRuntimeFiles() {
  // 1. config.env
  const configEnv = `# =========================================================
# إعدادات التشغيل المحلي لموقع ميترو نت (MetroNet Local)
# =========================================================

# المنفذ (Port):
# - استخدم 3000 للتشغيل العادي بدون صلاحيات مسؤول.
# - استخدم 80 ليفتح الرابط الداخلي مثل http://metro.net بدون كتابة رقم منفذ.
PORT=3000

# الاستماع على كل واجهات الشبكة الداخلية (لا تغيّره إلا عند الحاجة)
HOSTNAME=0.0.0.0

# كلمة مرور لوحة التحكم (/admin) — يُرجى تغييرها إلى كلمة مرور خاصة بك!
ADMIN_PASSWORD=metronet2026

# (اختياري) مفتاح عشوائي لتوقيع جلسات الدخول
ADMIN_SECRET=

# مهم جداً للشبكة الداخلية عبر HTTP (مثل http://192.168.x.x أو http://metro.net):
# اتركه false ليسمح بتسجيل الدخول للوحة التحكم بدون HTTPS
COOKIE_SECURE=false
`;
  writeFileCRLF(path.join(OUT_DIR, "config.env"), configEnv);

  // 2. run-local.js (zero-dependency launcher wrapper)
  const runLocalJs = `#!/usr/bin/env node
"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");

const BASE_DIR = __dirname;
process.chdir(BASE_DIR);

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split(/\\r?\\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.join(BASE_DIR, "config.env"));

process.env.NODE_ENV = "production";
process.env.HOSTNAME = process.env.HOSTNAME || "0.0.0.0";
process.env.PORT = process.env.PORT || "3000";
process.env.COOKIE_SECURE = process.env.COOKIE_SECURE || "false";
process.env.DATA_FILE =
  process.env.DATA_FILE || path.join(BASE_DIR, "data", "site-data.json");

function getLanIPs() {
  const ips = [];
  const nets = os.networkInterfaces();
  for (const list of Object.values(nets)) {
    if (!list) continue;
    for (const net of list) {
      if (net.family === "IPv4" && !net.internal) {
        ips.push(net.address);
      }
    }
  }
  return ips;
}

const port = process.env.PORT;
const portSuffix = port === "80" ? "" : ":" + port;
const ips = getLanIPs();

console.log("====================================================");
console.log("   MetroNet Local Server (Offline / LAN Edition)");
console.log("====================================================");
console.log("Local PC URL : http://localhost" + portSuffix);
if (ips.length > 0) {
  for (const ip of ips) {
    console.log("LAN / WiFi   : http://" + ip + portSuffix);
    console.log("Admin Panel  : http://" + ip + portSuffix + "/admin");
  }
} else {
  console.log("Admin Panel  : http://localhost" + portSuffix + "/admin");
}
console.log("Data File    : " + process.env.DATA_FILE);
console.log("Config File  : " + path.join(BASE_DIR, "config.env"));
console.log("----------------------------------------------------");
console.log("Press Ctrl+C to stop the server.");
console.log("");

require(path.join(BASE_DIR, "server.js"));
`;
  writeFileLF(path.join(OUT_DIR, "run-local.js"), runLocalJs);

  // 3. start-windows.bat (one-click Windows launcher)
  const startWindowsBat = `@echo off
setlocal
title MetroNet Local Server
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
    echo ====================================================
    echo  [ERROR] Node.js is not installed on this computer!
    echo ====================================================
    echo.
    echo  Please download and install Node.js LTS from:
    echo  https://nodejs.org
    echo.
    echo  After installing Node.js, double-click this file again.
    echo.
    pause
    exit /b 1
)

for /f "delims=" %%v in ('node -v') do set NODE_VER=%%v
echo Starting MetroNet Local Server using Node %NODE_VER% ...
echo.

node "%~dp0run-local.js"
set EXIT_CODE=%errorlevel%

if not "%EXIT_CODE%"=="0" (
    echo.
    echo [ERROR] Server stopped with exit code %EXIT_CODE%.
    echo Tip: If PORT=80 is in use, edit config.env and change PORT=3000.
    echo.
    pause
)
endlocal
`;
  writeFileCRLF(path.join(OUT_DIR, "start-windows.bat"), startWindowsBat);

  // 4. start-linux.sh (one-click Linux launcher)
  const startLinuxSh = `#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "\${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

if ! command -v node >/dev/null 2>&1; then
  echo "===================================================="
  echo " [ERROR] Node.js is not installed!"
  echo " Install Node.js 20+ (e.g. from https://nodejs.org)"
  echo "===================================================="
  exit 1
fi

echo "Starting MetroNet Local Server using Node $(node -v)..."
exec node "$SCRIPT_DIR/run-local.js"
`;
  const linuxShPath = path.join(OUT_DIR, "start-linux.sh");
  writeFileLF(linuxShPath, startLinuxSh);
  try {
    fs.chmodSync(linuxShPath, 0o755);
  } catch {
    // Ignore chmod error on Windows
  }

  // 5. metronet.service (systemd unit for Linux 24/7 operation)
  const systemdService = `[Unit]
Description=MetroNet Local Portal (Next.js Standalone)
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
WorkingDirectory=/opt/metronet-local
ExecStart=/usr/bin/node /opt/metronet-local/run-local.js
Restart=always
RestartSec=5
Environment=NODE_ENV=production
# Allows binding to port 80 without running as root (when User is set)
AmbientCapabilities=CAP_NET_BIND_SERVICE

[Install]
WantedBy=multi-user.target
`;
  writeFileLF(path.join(OUT_DIR, "metronet.service"), systemdService);
}

function getFolderSize(dir) {
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      total += getFolderSize(full);
    } else if (entry.isFile()) {
      total += fs.statSync(full).size;
    }
  }
  return total;
}

function packageStandalone() {
  if (!fs.existsSync(STANDALONE_DIR)) {
    console.error(`[ERROR] Standalone output not found at ${STANDALONE_DIR}`);
    process.exit(1);
  }

  step(`Preparing clean output folder: ${OUT_DIR}`);
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });

  step("Copying standalone server & minimal node_modules (dereferencing links)...");
  copyDereferenced(STANDALONE_DIR, OUT_DIR);

  // Strip any accidentally copied .env files so build machine secrets never leak
  for (const envName of [".env", ".env.production", ".env.local", ".env.production.local"]) {
    const p = path.join(OUT_DIR, envName);
    if (fs.existsSync(p)) fs.rmSync(p, { force: true });
  }

  step("Copying static assets (.next/static)...");
  if (fs.existsSync(STATIC_DIR)) {
    copyDereferenced(STATIC_DIR, path.join(OUT_DIR, ".next", "static"));
  }

  if (fs.existsSync(PUBLIC_DIR)) {
    step("Copying public folder...");
    copyDereferenced(PUBLIC_DIR, path.join(OUT_DIR, "public"));
  }

  step("Preparing data/ directory...");
  const outDataDir = path.join(OUT_DIR, "data");
  if (fs.existsSync(DATA_DIR)) {
    copyDereferenced(DATA_DIR, outDataDir);
  } else {
    fs.mkdirSync(outDataDir, { recursive: true });
  }

  step("Writing local launcher scripts (Windows, Linux, systemd, config.env)...");
  createRuntimeFiles();

  if (fs.existsSync(GUIDE_SRC)) {
    fs.copyFileSync(GUIDE_SRC, path.join(OUT_DIR, "README-LOCAL.md"));
  }

  const sizeMB = (getFolderSize(OUT_DIR) / (1024 * 1024)).toFixed(1);
  console.log("\n====================================================");
  console.log("  MetroNet Local Package Ready!");
  console.log(`  Output : ${OUT_DIR}`);
  console.log(`  Size   : ~${sizeMB} MB (no npm install required!)`);
  console.log("  Run    : Double-click start-windows.bat (or ./start-linux.sh)");
  console.log("====================================================\n");
}

runNextBuild();
packageStandalone();
