require('dotenv').config();
const { seedAuthUsers } = require('./seeders/seedAuthUsers');

/**
 * Legacy entry — fresh reseed (deletes all users). Prefer: npm run seed:auth
 */
seedAuthUsers({ fresh: true })
  .then(() => {
    console.log('');
    console.log('Legacy seed complete. Use npm run seed:auth for idempotent seeding.');
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
