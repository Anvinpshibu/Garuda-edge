const prisma = require('./prisma');

function describeDatabaseTarget() {
  const url = process.env.DATABASE_URL || '';
  try {
    const parsed = new URL(url.replace(/^postgresql:/, 'http:'));
    return `${parsed.hostname}:${parsed.port || '5432'}`;
  } catch {
    return 'configured Supabase host';
  }
}

async function connectDB() {
  const databaseRequired = process.env.DATABASE_REQUIRED === 'true';

  if (!process.env.DATABASE_URL) {
    const message = 'DATABASE_URL is not set - configure Supabase in backend/.env or config/edge.env';
    if (!databaseRequired) {
      console.warn(`${message}. Continuing in degraded POC mode.`);
      return false;
    }
    throw new Error(message);
  }

  try {
    await prisma.$connect();
    console.log(`PostgreSQL connected via Prisma (Supabase @ ${describeDatabaseTarget()})`);
    return true;
  } catch (error) {
    console.error(`Error connecting to PostgreSQL (${describeDatabaseTarget()}): ${error.message}`);
    if (!databaseRequired) {
      console.warn('Continuing without PostgreSQL because DATABASE_REQUIRED is not true.');
      return false;
    }
    throw error;
  }
}

async function disconnectDB() {
  await prisma.$disconnect();
}

module.exports = connectDB;
module.exports.connectDB = connectDB;
module.exports.disconnectDB = disconnectDB;
