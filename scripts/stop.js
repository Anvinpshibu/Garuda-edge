#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { PATHS } = require('./lib/constants');
const { gracefulShutdown, cleanupFfmpeg, killProcessTree } = require('./lib/shutdown');
const { stopNginx } = require('./lib/nginx');
const { resolveConfig } = require('./lib/loadConfig');
const { logger } = require('./lib/logger');

function killByPort(port) {
  try {
    if (process.platform === 'win32') {
      const out = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
      const pids = new Set();
      for (const line of out.split('\n')) {
        const parts = line.trim().split(/\s+/);
        const pid = parts[parts.length - 1];
        if (pid && /^\d+$/.test(pid) && pid !== '0') pids.add(pid);
      }
      for (const pid of pids) killProcessTree(Number(pid));
    } else {
      execSync(`lsof -ti:${port} | xargs kill -9`, { stdio: 'ignore' });
    }
  } catch {
    // no process on port
  }
}

async function main() {
  logger.banner('Stopping GARUDA EDGE platform...');
  const config = resolveConfig();

  await gracefulShutdown('edge:stop');

  stopNginx();

  killByPort(config.backendPort);
  killByPort(config.frontendPort);
  killByPort(config.inferencePort);

  cleanupFfmpeg();

  if (process.platform === 'win32') {
    try { execSync('taskkill /IM ffmpeg.exe /F', { stdio: 'ignore' }); } catch { /* */ }
  }

  logger.success('All GARUDA EDGE services stopped');
}

main().catch((err) => {
  logger.error(err.message);
  process.exit(1);
});
