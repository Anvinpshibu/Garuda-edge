#!/usr/bin/env node
/**
 * Deploy GARUDA EDGE tables only (feature_logs, alert_media).
 * Uses prisma db execute — safe on shared Supabase (never drops MAIN tables).
 */
require('dotenv').config();
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const root = path.join(__dirname, '..');
const sqlPath = path.join(root, 'prisma', 'edge-init.sql');
const schemaPath = path.join(root, 'prisma', 'schema.prisma');

function regenerateSql() {
  const sql = execSync(
    `npx prisma migrate diff --from-empty --to-schema-datamodel "${schemaPath}" --script`,
    { cwd: root, encoding: 'utf8' }
  );
  fs.writeFileSync(sqlPath, sql, 'utf8');
  return sql;
}

async function main() {
  console.log('Regenerating edge-init.sql from Prisma schema...');
  regenerateSql();

  console.log('Applying GARUDA EDGE schema (feature_logs, alert_media)...');
  console.log('GARUDA MAIN platform tables will not be modified.\n');

  execSync(`npx prisma db execute --file "${sqlPath}" --schema "${schemaPath}"`, {
    cwd: root,
    stdio: 'inherit',
  });

  console.log('\nEdge schema deployment complete.');
}

main().catch((err) => {
  console.error('pushEdgeSchema failed:', err.message);
  process.exit(1);
});
