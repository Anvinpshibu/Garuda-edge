#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { PATHS } = require('./lib/constants');
const { logger, COLORS } = require('./lib/logger');

function tail(file, lines = 40) {
  if (!fs.existsSync(file)) return [`(no log file: ${path.basename(file)})`];
  const content = fs.readFileSync(file, 'utf8').trim().split('\n');
  return content.slice(-lines);
}

function main() {
  const target = process.argv[2] || 'all';
  logger.banner('GARUDA EDGE Logs');

  const files = {
    orchestrator: path.join(PATHS.logs, 'orchestrator.log'),
    backend: path.join(PATHS.logs, 'backend.log'),
    inference: path.join(PATHS.logs, 'inference.log'),
    frontend: path.join(PATHS.logs, 'frontend.log'),
  };

  const show = target === 'all' ? Object.keys(files) : [target];

  for (const key of show) {
    const file = files[key];
    console.log(`\n${COLORS.cyan}${COLORS.bold}── ${key.toUpperCase()} ──${COLORS.reset}`);
    for (const line of tail(file)) console.log(line);
  }

  if (!fs.existsSync(PATHS.logs)) {
    logger.warn('No orchestrator logs yet. Logs are written when services run via edge:dev.');
    logger.info('Service output also appears inline when using npm run edge:dev');
  }
}

main();
