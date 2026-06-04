require('dotenv').config();
const prisma = require('../db/prisma');

async function main() {
  const cols = await prisma.$queryRaw`
    SELECT column_name, data_type, is_nullable
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'cameras'
    ORDER BY ordinal_position
  `;
  console.log('columns:', JSON.stringify(cols, null, 2));

  const enums = await prisma.$queryRaw`
    SELECT t.typname, e.enumlabel
    FROM pg_enum e
    JOIN pg_type t ON e.enumtypid = t.oid
    WHERE t.typname ILIKE '%camera%'
    ORDER BY t.typname, e.enumsortorder
  `;
  console.log('enums:', JSON.stringify(enums, null, 2));

  const sample = await prisma.$queryRaw`SELECT * FROM cameras LIMIT 1`;
  console.log('sample:', JSON.stringify(sample, null, 2));
}

main()
  .catch((e) => console.error(e.message))
  .finally(() => prisma.$disconnect());
