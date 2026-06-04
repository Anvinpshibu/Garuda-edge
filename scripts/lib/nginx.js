const fs = require('fs');
const path = require('path');
const { spawn, execSync } = require('child_process');
const { PATHS } = require('./constants');
const { logger } = require('./logger');

function getNginxBin() {
  if (process.env.NGINX_PATH) return process.env.NGINX_PATH;
  if (process.platform === 'win32') {
    const candidates = [
      'C:\\nginx\\nginx.exe',
      'D:\\nginx\\nginx.exe',
      'C:\\tools\\nginx\\nginx.exe',
    ];
    for (const c of candidates) {
      if (fs.existsSync(c)) return c;
    }
  }
  return 'nginx';
}

function nginxPrefix() {
  return path.join(PATHS.root, 'nginx');
}

function ensureNginxDirs() {
  fs.mkdirSync(path.join(nginxPrefix(), 'logs'), { recursive: true });
}

function isNginxRunning() {
  const pidFile = path.join(nginxPrefix(), 'logs', 'nginx.pid');
  if (!fs.existsSync(pidFile)) return false;
  try {
    const pid = Number(fs.readFileSync(pidFile, 'utf8').trim());
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function startNginx() {
  ensureNginxDirs();
  const bin = getNginxBin();
  const prefix = nginxPrefix();
  const conf = path.join(prefix, 'nginx.conf');

  if (isNginxRunning()) {
    logger.info('Nginx already running — reloading config');
    return reloadNginx();
  }

  logger.info(`Starting Nginx reverse proxy (${bin})`);
  spawn(bin, ['-p', prefix, '-c', conf], {
    detached: true,
    stdio: 'ignore',
    shell: process.platform === 'win32',
  }).unref();

  return true;
}

function stopNginx() {
  const bin = getNginxBin();
  const prefix = nginxPrefix();
  const conf = path.join(prefix, 'nginx.conf');

  if (!isNginxRunning()) {
    logger.info('Nginx not running');
    return;
  }

  try {
    execSync(`"${bin}" -p "${prefix}" -c "${conf}" -s stop`, {
      stdio: 'ignore',
      shell: true,
    });
    logger.info('Nginx stopped');
  } catch (err) {
    logger.warn(`Nginx stop: ${err.message}`);
  }
}

function reloadNginx() {
  const bin = getNginxBin();
  const prefix = nginxPrefix();
  const conf = path.join(prefix, 'nginx.conf');
  execSync(`"${bin}" -p "${prefix}" -c "${conf}" -s reload`, { stdio: 'ignore', shell: true });
  logger.info('Nginx config reloaded');
}

function checkNginxAvailable() {
  try {
    execSync(`"${getNginxBin()}" -v`, { stdio: 'pipe', shell: true });
    return true;
  } catch {
    return false;
  }
}

module.exports = {
  startNginx,
  stopNginx,
  reloadNginx,
  isNginxRunning,
  checkNginxAvailable,
  getNginxBin,
};
