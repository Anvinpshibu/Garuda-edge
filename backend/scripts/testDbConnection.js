require('dotenv').config();
const prisma = require('../db/prisma');
const { MAIN_PLATFORM_TABLES, EDGE_TABLES } = require('../db/edgeTableRegistry');

async function main() {
  const ping = await prisma.$queryRaw`SELECT 1 as ok`;
  console.log('Connection OK:', ping);

  const mainSample = MAIN_PLATFORM_TABLES.slice(0, 5);
  for (const name of mainSample) {
    const exists = await prisma.$queryRaw`
      SELECT 1 FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name = ${name} LIMIT 1
    `;
    console.log(`MAIN ${name}:`, exists.length ? 'present' : 'missing');
  }

  for (const name of EDGE_TABLES) {
    const exists = await prisma.$queryRaw`
      SELECT 1 FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name = ${name} LIMIT 1
    `;
    console.log(`EDGE ${name}:`, exists.length ? 'present' : 'not deployed');
  }

  const users = await prisma.$queryRaw`SELECT COUNT(*)::int as count FROM users`;
  console.log('MAIN users count:', users[0]?.count);
}

main()
  .catch((e) => {
    console.error('FAILED:', e.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
