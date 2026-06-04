const fs = require('fs');
const path = require('path');
const { execSync, spawnSync } = require('child_process');
const { PATHS } = require('./constants');
const { resolveConfig } = require('./loadConfig');
const { logger } = require('./logger');

function commandExists(cmd) {
  try {
    const checker = process.platform === 'win32' ? 'where' : 'which';
    const result = spawnSync(checker, [cmd], { stdio: 'pipe', shell: true });
    return result.status === 0;
  } catch {
    return false;
  }
}

function getPythonCommand() {
  if (commandExists('python')) return 'python';
  if (commandExists('python3')) return 'python3';
  return null;
}

async function checkPostgres(config) {
  const databaseUrl = config.databaseUrl || process.env.DATABASE_URL;
  if (!databaseUrl) {
    return { ok: false, message: 'DATABASE_URL not configured' };
  }

  try {
    const backendNodeModules = path.join(PATHS.backend, 'node_modules', '@prisma', 'client');
    if (!fs.existsSync(backendNodeModules)) {
      return { ok: false, message: 'Prisma client not generated — run npm install in backend/' };
    }

    process.chdir(PATHS.backend);
    const prisma = require(path.join(PATHS.backend, 'db', 'prisma'));
    await prisma.$queryRaw`SELECT 1`;
    await prisma.$disconnect();
    return { ok: true, message: 'PostgreSQL reachable via Prisma' };
  } catch (err) {
    return { ok: false, message: `PostgreSQL not reachable (${err.message})` };
  }
}

async function runDependencyChecks(config, { strict = false } = {}) {
  const results = [];

  results.push({
    name: 'Node.js',
    ok: !!process.version,
    message: process.version,
    required: true,
  });

  const python = getPythonCommand();
  results.push({
    name: 'Python',
    ok: !!python,
    message: python || 'Not found — AI inference runtime unavailable',
    required: config.inferenceEnabled !== false,
  });

  results.push({
    name: 'FFmpeg',
    ok: commandExists(config.FFMPEG_PATH || 'ffmpeg'),
    message: commandExists(config.FFMPEG_PATH || 'ffmpeg') ? 'Available' : 'Not found — RTSP/HLS gateway degraded',
    required: false,
  });

  results.push({
    name: 'Backend dependencies',
    ok: fs.existsSync(path.join(PATHS.backend, 'node_modules')),
    message: fs.existsSync(path.join(PATHS.backend, 'node_modules')) ? 'Installed' : 'Run npm install in backend/',
    required: true,
  });

  results.push({
    name: 'Frontend dependencies',
    ok: fs.existsSync(path.join(PATHS.frontend, 'node_modules')),
    message: fs.existsSync(path.join(PATHS.frontend, 'node_modules')) ? 'Installed' : 'Run npm install in user_interface/',
    required: true,
  });

  const postgres = await checkPostgres(config);
  results.push({ name: 'PostgreSQL', ok: postgres.ok, message: postgres.message, required: true });

  for (const r of results) {
    if (r.ok) logger.success(`✓ ${r.name}: ${r.message}`);
    else if (r.required) logger.error(`✗ ${r.name}: ${r.message}`);
    else logger.warn(`⚠ ${r.name}: ${r.message}`);
  }

  const failedRequired = results.filter((r) => r.required && !r.ok);
  if (failedRequired.length && strict) {
    throw new Error(`Dependency check failed: ${failedRequired.map((r) => r.name).join(', ')}`);
  }

  return { results, failedRequired };
}

module.exports = { runDependencyChecks, commandExists, getPythonCommand };
