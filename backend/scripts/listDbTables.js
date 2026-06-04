require('dotenv').config();
const prisma = require('../db/prisma');

async function main() {
  const tables = await prisma.$queryRaw`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
    ORDER BY table_name
  `;
  console.log('Public tables:', tables.map((t) => t.table_name).join(', '));

  for (const { table_name } of tables) {
    const cols = await prisma.$queryRaw`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = ${table_name}
      ORDER BY ordinal_position
      LIMIT 8
    `;
    const count = await prisma.$queryRawUnsafe(
      `SELECT COUNT(*)::int as count FROM "${table_name.replace(/"/g, '""')}"`
    );
    console.log(`\n${table_name} (${count[0]?.count} rows)`);
    console.log('  cols:', cols.map((c) => c.column_name).join(', '));
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
