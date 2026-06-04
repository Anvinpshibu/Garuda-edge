const fs = require('fs');
const { execSync, spawn } = require('child_process');
const { PATHS } = require('./constants');
const { logger } = require('./logger');

let trackedProcesses = [];

function savePids(entries) {
  fs.mkdirSync(PATHS.edgeState, { recursive: true });
  fs.writeFileSync(PATHS.pids, JSON.stringify({ updated_at: new Date().toISOString(), processes: entries }, null, 2));
}

function loadPids() {
  if (!fs.existsSync(PATHS.pids)) return [];
  try {
    return JSON.parse(fs.readFileSync(PATHS.pids, 'utf8')).processes || [];
  } catch {
    return [];
  }
}

function trackProcess(name, child) {
  trackedProcesses.push({ name, pid: child.pid, child });
  savePids(trackedProcesses.map(({ name, pid }) => ({ name, pid })));
  return child;
}

function killProcessTree(pid) {
  if (!pid) return;
  try {
    if (process.platform === 'win32') {
      execSync(`taskkill /PID ${pid} /T /F`, { stdio: 'ignore' });
    } else {
      process.kill(pid, 'SIGTERM');
    }
  } catch {
    // already dead
  }
}

function cleanupFfmpeg() {
  try {
    if (process.platform === 'win32') {
      execSync('taskkill /IM ffmpeg.exe /F', { stdio: 'ignore' });
    } else {
      execSync('pkill -f ffmpeg', { stdio: 'ignore' });
    }
    logger.info('FFmpeg processes terminated');
  } catch {
    // none running
  }
}

function cleanupGarudaProcesses() {
  const patterns = process.platform === 'win32'
    ? ['node.exe', 'python.exe']
    : ['node.*garuda', 'uvicorn.*app.main'];

  for (const pattern of patterns) {
    try {
      if (process.platform === 'win32') {
        // Only kill node/python in our project ports — batch file handles broader cleanup
        continue;
      }
      execSync(`pkill -f "${pattern}"`, { stdio: 'ignore' });
    } catch {
      // ignore
    }
  }
}

async function gracefulShutdown(reason = 'shutdown') {
  logger.warn(`GARUDA EDGE graceful shutdown (${reason})...`);

  for (const entry of [...trackedProcesses].reverse()) {
    logger.info(`Stopping ${entry.name} (pid ${entry.pid})`);
    killProcessTree(entry.pid);
  }

  trackedProcesses = [];
  cleanupFfmpeg();

  const { stopNginx } = require('./nginx');
  stopNginx();

  logger.success('GARUDA EDGE shutdown complete');
}

function registerShutdownHandlers() {
  const handler = () => {
    gracefulShutdown('signal').finally(() => process.exit(0));
  };
  process.on('SIGINT', handler);
  process.on('SIGTERM', handler);
  if (process.platform === 'win32') {
    process.on('SIGBREAK', handler);
  }
}

module.exports = {
  trackProcess,
  gracefulShutdown,
  registerShutdownHandlers,
  cleanupFfmpeg,
  cleanupGarudaProcesses,
  killProcessTree,
  savePids,
  loadPids,
};
