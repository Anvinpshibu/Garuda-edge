#!/usr/bin/env node
/**
 * GARUDA EDGE — unified startup orchestrator
 *
 * Startup order:
 *   1. Backend API (+ WebSocket + RTSP gateway)
 *   2. AI Inference runtime
 *   3. Frontend UI
 */
const { spawn } = require('child_process');
const path = require('path');
const concurrently = require('concurrently');
const { PATHS } = require('./lib/constants');
const { resolveConfig } = require('./lib/loadConfig');
const { generateEnvFiles } = require('./lib/generateEnv');
const { runDependencyChecks } = require('./lib/dependencyCheck');
const { logger, printBanner, printReady } = require('./lib/logger');
const { registerShutdownHandlers, gracefulShutdown, trackProcess } = require('./lib/shutdown');
const { getPythonCommand } = require('./lib/dependencyCheck');
const { startNginx, checkNginxAvailable } = require('./lib/nginx');

const mode = process.argv[2] || 'dev';

async function preflight() {
  logger.banner('GARUDA EDGE Orchestrator — preflight');
  const config = resolveConfig();
  generateEnvFiles(config);
  await runDependencyChecks(config, { strict: false });
  printBanner(config);
  return config;
}

function buildCommands(config) {
  const python = getPythonCommand() || 'python';
  const backendHealth = `http-get://127.0.0.1:${config.backendPort}/api/health`;
  const inferenceHealth = `http-get://127.0.0.1:${config.inferencePort}/health`;
  const frontendHealth = `http-get://127.0.0.1:${config.frontendPort}/`;

  const commands = [
    {
      name: 'BACKEND',
      command: `cross-env EDGE_HOST=${config.edgeHost} EDGE_PROXY_MODE=${config.proxyMode ? 'true' : 'false'} npm run dev --prefix backend`,
      prefixColor: 'blue',
    },
    {
      name: 'INFERENCE',
      command: [
        `wait-on -t 90000 ${backendHealth}`,
        '&&',
        `cross-env PYTHONUNBUFFERED=1 INFERENCE_HOST=${config.edgeHost} INFERENCE_PORT=${config.inferencePort}`,
        `${python} -m uvicorn app.main:app --host ${config.edgeHost} --port ${config.inferencePort}`,
        mode === 'dev' ? '--reload' : '',
      ].filter(Boolean).join(' '),
      cwd: PATHS.core,
      prefixColor: 'magenta',
    },
    {
      name: 'FRONTEND',
      command: [
        `wait-on -t 120000 ${backendHealth} ${inferenceHealth}`,
        '&&',
        `cross-env EDGE_HOST=${config.edgeHost} EDGE_FRONTEND_PORT=${config.frontendPort} EDGE_PUBLIC_URL=${config.publicUrl} VITE_PROXY_MODE=${config.proxyMode ? 'true' : 'false'}`,
        'npm run dev --prefix user_interface',
      ].join(' '),
      prefixColor: 'green',
    },
  ];

  if (config.proxyMode) {
    const nginxHealth = `http-get://127.0.0.1:${config.nginxPort}/api/health`;
    commands.push({
      name: 'NGINX',
      command: [
        `wait-on -t 120000 ${backendHealth} ${inferenceHealth} ${frontendHealth}`,
        '&&',
        'node scripts/nginx-start.js',
        '&&',
        `wait-on -t 30000 ${nginxHealth}`,
        '&&',
        `node -e "console.log('Nginx appliance entry: ${config.applianceUrl}')"`,
      ].join(' '),
      prefixColor: 'yellow',
    });
  }

  return commands;
}

async function startUnified() {
  const config = await preflight();
  registerShutdownHandlers();

  const commands = buildCommands(config);

  if (config.proxyMode && !checkNginxAvailable()) {
    logger.warn('Nginx not found — install Nginx or set NGINX_PATH. Appliance URL will not be available on port 80.');
  }

  logger.info('Starting services (Backend → Inference → Frontend' + (config.proxyMode ? ' → Nginx' : '') + ')...');
  logger.info('WebSocket, RTSP gateway, and inference bridge initialize with backend.');
  if (config.inferenceAutoStart) {
    logger.info('Inference pipelines auto-start when analytics-enabled camera streams go live.');
  }

  // Future: EDGE_AUTO_RESTART → service-manager / PM2 / Windows Service
  if (config.autoRestart) {
    logger.warn('EDGE_AUTO_RESTART placeholder enabled — future service-manager integration');
  }

  const { result } = concurrently(
    commands.map((c) => ({
      command: c.command,
      name: c.name,
      cwd: c.cwd || PATHS.root,
      env: { ...process.env, FORCE_COLOR: '1' },
    })),
    {
      prefix: 'name',
      killOthersOn: 'failure',
      restartTries: 0,
      raw: false,
    }
  );

  // Show ready message after backend + inference are up (non-blocking)
  setTimeout(async () => {
    try {
      const { waitForUrl } = require('./lib/healthCheck');
      await waitForUrl(`http://127.0.0.1:${config.backendPort}/api/health`, { timeoutMs: 90000, label: 'Backend' });
      await waitForUrl(`http://127.0.0.1:${config.inferencePort}/health`, { timeoutMs: 90000, label: 'Inference' }).catch(() => {});
      if (config.proxyMode) {
        await waitForUrl(`http://127.0.0.1:${config.nginxPort}/api/health`, { timeoutMs: 30000, label: 'Nginx' }).catch(() => {});
      }
      printReady(config);
    } catch {
      // health will report in logs
    }
  }, 5000);

  await result;
}

async function startDetachedWindows(config) {
  // Used by batch file — spawn separate windows
  const python = getPythonCommand() || 'python';
  const opts = { cwd: PATHS.root, detached: true, stdio: 'ignore', shell: true };

  const backend = spawn(
    'cmd',
    ['/c', 'start', 'GARUDA Backend', '/MIN', 'cmd', '/k', `color 1F && cd /d "${PATHS.backend}" && npm run dev`],
    opts
  );
  trackProcess('backend', backend);

  await new Promise((r) => setTimeout(r, 4000));

  const inference = spawn(
    'cmd',
    ['/c', 'start', 'GARUDA Inference', '/MIN', 'cmd', '/k', `color 5F && cd /d "${PATHS.core}" && ${python} -m uvicorn app.main:app --host ${config.edgeHost} --port ${config.inferencePort} --reload`],
    opts
  );
  trackProcess('inference', inference);

  await new Promise((r) => setTimeout(r, 4000));

  const frontend = spawn(
    'cmd',
    ['/c', 'start', 'GARUDA Frontend', '/MIN', 'cmd', '/k', `color 2F && cd /d "${PATHS.frontend}" && npm run dev`],
    opts
  );
  trackProcess('frontend', frontend);

  if (config.proxyMode) {
    await new Promise((r) => setTimeout(r, 6000));
    const { startNginx } = require('./lib/nginx');
    startNginx();
  }

  printReady(config);
}

async function main() {
  if (mode === 'windows-detached') {
    const config = await preflight();
    registerShutdownHandlers();
    await startDetachedWindows(config);
    logger.info('Services launched in separate terminals. Run stop-garuda-edge.bat to shut down.');
    return;
  }

  await startUnified();
}

main().catch(async (err) => {
  logger.error(err.message);
  await gracefulShutdown('error');
  process.exit(1);
});
