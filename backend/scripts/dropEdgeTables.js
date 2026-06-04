#!/usr/bin/env node
/**
 * Drop GARUDA EDGE tables only — preserves all GARUDA MAIN platform tables.
 *
 * Usage:
 *   node scripts/dropEdgeTables.js           # dry-run (default)
 *   node scripts/dropEdgeTables.js --execute # apply drops
 */
require('dotenv').config();
const prisma = require('../db/prisma');
const {
  MAIN_PLATFORM_TABLES,
  EDGE_DROP_ALLOWLIST,
} = require('../db/edgeTableRegistry');

const execute = process.argv.includes('--execute');

async function tableExists(name) {
  const rows = await prisma.$queryRaw`
    SELECT 1 AS ok
    FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = ${name}
    LIMIT 1
  `;
  return rows.length > 0;
}

async function dropTable(name) {
  const escaped = `"${name.replace(/"/g, '""')}"`;
  await prisma.$executeRawUnsafe(`DROP TABLE IF EXISTS ${escaped} CASCADE`);
}

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not set');
  }

  console.log('GARUDA EDGE — drop edge tables only (MAIN platform preserved)\n');
  console.log(`Mode: ${execute ? 'EXECUTE' : 'DRY-RUN'}\n`);

  const existingEdge = [];
  for (const name of EDGE_DROP_ALLOWLIST) {
    if (MAIN_PLATFORM_TABLES.includes(name)) {
      throw new Error(`Safety violation: ${name} is a MAIN platform table`);
    }
    if (await tableExists(name)) {
      existingEdge.push(name);
    }
  }

  if (!existingEdge.length) {
    console.log('No GARUDA EDGE tables found in database — nothing to drop.');
    console.log('MAIN platform tables remain untouched.');
    return;
  }

  console.log('Edge tables to drop:');
  for (const name of existingEdge) {
    console.log(`  - ${name}`);
  }

  if (!execute) {
    console.log('\nDry-run complete. Re-run with --execute to apply.');
    return;
  }

  for (const name of existingEdge) {
    await dropTable(name);
    console.log(`Dropped: ${name}`);
  }

  console.log('\nDone. GARUDA MAIN platform tables were not modified.');
}

main()
  .catch((err) => {
    console.error('dropEdgeTables failed:', err.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
