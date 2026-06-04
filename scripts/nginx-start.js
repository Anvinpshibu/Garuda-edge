#!/usr/bin/env node
const { startNginx, checkNginxAvailable } = require('./lib/nginx');
const { logger } = require('./lib/logger');

if (!checkNginxAvailable()) {
  logger.error('Nginx binary not found. Install Nginx and add to PATH or set NGINX_PATH in config/edge.env');
  process.exit(1);
}

startNginx();
logger.success('Nginx reverse proxy started on port 80');
