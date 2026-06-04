import { execSync, spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const PORT = 5173;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const viteCache = path.join(__dirname, '..', 'node_modules', '.vite');

const PORT_RE = (port) => new RegExp(`:${port}(?:\\s|$)`);

function pidsFromNetstat(port) {
  let output = '';
  try {
    output = execSync('netstat -ano -p tcp', { encoding: 'utf8', windowsHide: true });
  } catch {
    return [];
  }
  const pids = new Set();
  for (const line of output.split(/\r?\n/)) {
    if (!line.includes('LISTENING') || !PORT_RE(port).test(line)) continue;
    const parts = line.trim().split(/\s+/);
    const pid = parts[parts.length - 1];
    if (pid && /^\d+$/.test(pid) && pid !== '0') pids.add(Number(pid));
  }
  return [...pids];
}

function pidsFromPowerShell(port) {
  const script = `(Get-NetTCPConnection -LocalPort ${port} -State Listen -ErrorAction SilentlyContinue).OwningProcess | Select-Object -Unique`;
  const result = spawnSync('powershell', ['-NoProfile', '-Command', script], {
    encoding: 'utf8',
    windowsHide: true,
  });
  if (result.status !== 0 || !result.stdout) return [];
  return result.stdout
    .trim()
    .split(/\r?\n/)
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isInteger(n) && n > 0);
}

function listeningPids(port) {
  const pids = new Set([...pidsFromNetstat(port), ...pidsFromPowerShell(port)]);
  return [...pids];
}

function killPid(pid) {
  try {
    execSync(`taskkill /F /PID ${pid}`, { stdio: 'ignore', windowsHide: true });
    return true;
  } catch {
    return false;
  }
}

function sleepMs(ms) {
  try {
    execSync(`powershell -NoProfile -Command "Start-Sleep -Milliseconds ${ms}"`, {
      stdio: 'ignore',
      windowsHide: true,
    });
  } catch {
    // ignore
  }
}

function freePortWindows(port) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const pids = listeningPids(port);
    if (pids.length === 0) return true;
    for (const pid of pids) killPid(pid);
    sleepMs(400);
  }
  return listeningPids(port).length === 0;
}

function freePortUnix(port) {
  try {
    execSync(`lsof -ti:${port} | xargs kill -9 2>/dev/null`, { stdio: 'ignore', shell: true });
  } catch {
    // ignore
  }
  return true;
}

const freed =
  process.platform === 'win32' ? freePortWindows(PORT) : freePortUnix(PORT);

if (freed) {
  console.log(`Port ${PORT} is free.`);
} else {
  console.warn(
    `Port ${PORT} is still in use. Close the other terminal or run: npm run stop:dev`
  );
  process.exit(1);
}

if (process.argv.includes('--clean') && fs.existsSync(viteCache)) {
  try {
    fs.rmSync(viteCache, { recursive: true, force: true });
    console.log('Cleared Vite cache (fixes EPERM on Windows).');
  } catch {
    console.warn('Could not clear Vite cache — close other dev servers and retry.');
  }
}
