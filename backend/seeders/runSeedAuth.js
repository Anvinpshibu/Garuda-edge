#!/usr/bin/env node
/**
 * CLI: npm run seed:auth
 * Options via env:
 *   SEED_AUTH_FRESH=true          — wipe users first (legacy seed.js behavior)
 *   SEED_AUTH_RESET_PASSWORDS=true — reset passwords for seed users
 */
require('dotenv').config();

const { seedAuthUsers, AUTH_SEED_USERS } = require('./seedAuthUsers');

async function main() {
  const fresh = process.env.SEED_AUTH_FRESH === 'true';
  const forceResetPassword = process.env.SEED_AUTH_RESET_PASSWORDS === 'true';

  try {
    const results = await seedAuthUsers({ fresh, forceResetPassword });

    console.log('');
    console.log('GARUDA EDGE auth seed complete');
    console.log(`  Created : ${results.created.length ? results.created.join(', ') : '—'}`);
    console.log(`  Updated : ${results.updated.length ? results.updated.join(', ') : '—'}`);
    console.log(`  Skipped : ${results.skipped.length ? results.skipped.join(', ') : '—'}`);
    if (results.passwordsReset.length) {
      console.log(`  Passwords reset: ${results.passwordsReset.join(', ')}`);
    }
    console.log('');
    console.log('Default credentials (development only):');
    for (const u of AUTH_SEED_USERS) {
      console.log(`  ${u.username} / ${u.password} (${u.role})`);
    }
    process.exit(0);
  } catch (err) {
    console.error('Auth seed failed:', err.message);
    process.exit(1);
  }
}

main();
