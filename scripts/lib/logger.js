const fs = require('fs');
const path = require('path');
const { PATHS } = require('./constants');

const COLORS = {
  reset: '\x1b[0m',
  dim: '\x1b[2m',
  bold: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  orange: '\x1b[38;5;208m',
};

function ensureLogDir() {
  fs.mkdirSync(PATHS.logs, { recursive: true });
}

function timestamp() {
  return new Date().toISOString();
}

function writeLogFile(service, message) {
  try {
    ensureLogDir();
    const line = `[${timestamp()}] ${message}\n`;
    fs.appendFileSync(path.join(PATHS.logs, `${service}.log`), line);
    fs.appendFileSync(path.join(PATHS.logs, 'orchestrator.log'), `[${service}] ${line}`);
  } catch {
    // non-fatal
  }
}

function log(level, message, service = 'orchestrator') {
  const color = COLORS[level] || COLORS.reset;
  const prefix = `${COLORS.dim}[${timestamp()}]${COLORS.reset}`;
  console.log(`${prefix} ${color}${message}${COLORS.reset}`);
  writeLogFile(service, message);
}

const logger = {
  info: (msg, svc) => log('cyan', msg, svc),
  success: (msg, svc) => log('green', msg, svc),
  warn: (msg, svc) => log('yellow', msg, svc),
  error: (msg, svc) => log('red', msg, svc),
  banner: (msg) => log('bold', msg),
  service: (name, msg) => log('blue', `[${name}] ${msg}`, name.toLowerCase()),
};

function printBanner(config) {
  const line = '═'.repeat(62);
  const entry = config.applianceUrl || config.publicUrl;
  console.log('');
  console.log(`${COLORS.orange}${COLORS.bold}${line}${COLORS.reset}`);
  console.log(`${COLORS.orange}${COLORS.bold}  GARUDA EDGE — Unified Platform Startup${COLORS.reset}`);
  console.log(`${COLORS.orange}${COLORS.bold}${line}${COLORS.reset}`);
  console.log('');
  if (config.proxyMode) {
    logger.info(`Appliance URL : ${entry}  (Nginx :${config.nginxPort})`);
    logger.info(`LAN IP        : ${config.lanIp}`);
    logger.info(`API           : ${entry}/api`);
    logger.info(`WebSocket     : ws://${config.lanIp}/ws/*`);
    logger.info(`HLS Streams   : ${entry}/streams/*`);
    logger.info(`Inference     : ${entry}/inference/*`);
  } else {
    logger.info(`Public URL : ${config.publicUrl}`);
    logger.info(`Backend    : ${config.backendUrl}`);
    logger.info(`Inference  : ${config.inferenceUrl}`);
    logger.info(`Frontend   : ${config.frontendUrl}`);
  }
  logger.info(`Monitoring : ${entry}/dashboard/security/monitoring`);
  console.log('');
}

function printReady(config) {
  const entry = config.applianceUrl || config.publicUrl;
  console.log('');
  console.log(`${COLORS.green}${COLORS.bold}✅ GARUDA EDGE platform is online${COLORS.reset}`);
  console.log(`${COLORS.green}${COLORS.bold}   → ${entry}${COLORS.reset}`);
  console.log(`${COLORS.dim}   WebSocket, RTSP gateway, inference bridge, and Nginx proxy active.${COLORS.reset}`);
  console.log(`${COLORS.dim}   Press Ctrl+C to shut down all services gracefully.${COLORS.reset}`);
  console.log('');
}

module.exports = { logger, printBanner, printReady, COLORS, ensureLogDir };
