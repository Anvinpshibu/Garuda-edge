#!/usr/bin/env node
const { resolveConfig } = require('./lib/loadConfig');
const { runHealthChecks } = require('./lib/healthCheck');
const { logger } = require('./lib/logger');

async function main() {
  const config = resolveConfig();
  logger.banner('GARUDA EDGE Health Check');
  const { results, allOk, entry } = await runHealthChecks(config);

  console.log('');
  console.log(`Appliance entry: ${entry || config.applianceUrl}`);
  console.log(`Monitoring:      ${entry || config.applianceUrl}/dashboard/security/monitoring`);
  console.log('');

  process.exit(allOk ? 0 : 1);
}

main().catch((err) => {
  logger.error(err.message);
  process.exit(1);
});
