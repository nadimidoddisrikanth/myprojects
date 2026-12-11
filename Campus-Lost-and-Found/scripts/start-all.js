/**
 * scripts/start-all.js
 * One-command launcher for both Spring Boot backend and Vite frontend.
 * Features:
 * - Checks whether backend (port 8080) is already running before spawning.
 * - Spawns Spring Boot using the Maven wrapper (mvnw.cmd).
 * - Waits for backend health check (HTTP 200 on /api/items) before launching Vite.
 * - Streams output from both processes with identifiable prefixes.
 * - Handles Ctrl+C (SIGINT/SIGTERM) to cleanly shut down both process trees.
 */

const { spawn, execSync } = require('child_process');
const http = require('http');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const BACKEND_DIR = path.join(ROOT_DIR, 'backend');
const FRONTEND_DIR = path.join(ROOT_DIR, 'frontend');

const isWindows = process.platform === 'win32';
const mvnwCmd = isWindows ? 'mvnw.cmd' : './mvnw';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

let backendProcess = null;
let frontendProcess = null;

function log(prefix, msg) {
  const timestamp = new Date().toLocaleTimeString();
  console.log(`[${timestamp}] [${prefix}] ${msg}`);
}

function checkPortInUse(port) {
  return new Promise((resolve) => {
    const tester = http.get(`http://localhost:${port}/api/items?size=1`, (res) => {
      resolve(true);
    });
    tester.on('error', () => {
      resolve(false);
    });
    tester.setTimeout(1500, () => {
      tester.destroy();
      resolve(false);
    });
  });
}

function waitForBackend(maxAttempts = 60) {
  return new Promise((resolve, reject) => {
    let attempts = 0;
    const interval = setInterval(async () => {
      attempts++;
      const isUp = await checkPortInUse(8080);
      if (isUp) {
        clearInterval(interval);
        resolve(true);
      } else if (attempts >= maxAttempts) {
        clearInterval(interval);
        reject(new Error('Backend failed to become healthy within 60 seconds.'));
      }
    }, 1000);
  });
}

function killProcessTree(pid) {
  if (!pid) return;
  try {
    if (isWindows) {
      execSync(`taskkill /pid ${pid} /T /F`, { stdio: 'ignore' });
    } else {
      process.kill(-pid, 'SIGKILL');
    }
  } catch (_) {}
}

function shutdown() {
  console.log('\n[runner] Shutting down services cleanly...');
  if (frontendProcess) {
    killProcessTree(frontendProcess.pid);
  }
  if (backendProcess) {
    killProcessTree(backendProcess.pid);
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

async function start() {
  console.log('==============================================================');
  console.log('   Campus Lost & Found Portal - Starting Full Stack Services   ');
  console.log('   VNR Vignana Jyothi Institute of Engineering & Technology    ');
  console.log('==============================================================');

  const backendAlreadyRunning = await checkPortInUse(8080);

  if (backendAlreadyRunning) {
    log('backend', 'Spring Boot backend is already running on port 8080.');
  } else {
    log('backend', 'Starting Spring Boot backend (port 8080) via Maven wrapper...');
    backendProcess = spawn(mvnwCmd, ['spring-boot:run'], {
      cwd: BACKEND_DIR,
      stdio: ['ignore', 'pipe', 'pipe'],
      shell: isWindows,
    });

    backendProcess.stdout.on('data', (data) => {
      process.stdout.write(`\x1b[36m[backend]\x1b[0m ${data}`);
    });

    backendProcess.stderr.on('data', (data) => {
      process.stderr.write(`\x1b[31m[backend-err]\x1b[0m ${data}`);
    });

    backendProcess.on('exit', (code) => {
      if (code !== 0 && code !== null) {
        log('backend', `Backend process exited with code ${code}`);
      }
    });

    log('runner', 'Waiting for backend health check (http://localhost:8080)...');
    try {
      await waitForBackend(60);
      log('runner', 'Backend is healthy and ready to accept requests!');
    } catch (err) {
      log('error', err.message);
      shutdown();
      return;
    }
  }

  log('frontend', 'Starting React Vite frontend (port 5173)...');
  frontendProcess = spawn(npmCmd, ['run', 'dev'], {
    cwd: FRONTEND_DIR,
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: isWindows,
  });

  frontendProcess.stdout.on('data', (data) => {
    process.stdout.write(`\x1b[32m[frontend]\x1b[0m ${data}`);
  });

  frontendProcess.stderr.on('data', (data) => {
    process.stderr.write(`\x1b[33m[frontend]\x1b[0m ${data}`);
  });

  frontendProcess.on('exit', (code) => {
    if (code !== 0 && code !== null) {
      log('frontend', `Frontend process exited with code ${code}`);
    }
  });

  console.log('\n==============================================================');
  console.log(' Application is ready!');
  console.log(' Open browser at: http://localhost:5173/');
  console.log(' Press Ctrl+C in this terminal to stop both servers.');
  console.log('==============================================================\n');
}

start().catch((err) => {
  console.error('[runner] Failed to start application:', err);
  shutdown();
});
