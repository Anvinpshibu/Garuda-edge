#!/usr/bin/env node
/**
 * GARUDA EDGE — environment & dependency validation
 */
const { resolveConfig } = require('./lib/loadConfig');
const { generateEnvFiles } = require('./lib/generateEnv');
const { runDependencyChecks } = require('./lib/dependencyCheck');
const { logger } = require('./lib/logger');

async function main() {
  const strict = process.env.EDGE_STRICT === 'true';
  logger.banner('Validating GARUDA EDGE environment...');
  const config = resolveConfig();
  generateEnvFiles(config);
  const { failedRequired } = await runDependencyChecks(config, { strict });

  if (failedRequired.length) {
    logger.warn('Some required dependencies are missing — platform may not start fully.');
    if (failedRequired.some((r) => r.name === 'MongoDB')) {
      logger.warn('Start MongoDB before using auth, detections, and persistence features.');
    }
    logger.warn('Run: npm run edge:install');
    if (strict) {
      process.exitCode = 1;
      return;
    }
  } else {
    logger.success('Environment validation complete');
  }
}

main().catch((err) => {
  logger.error(err.message);
  process.exit(1);
});
