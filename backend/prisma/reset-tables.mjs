import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const rows = await prisma.$queryRawUnsafe(
    'SELECT TABLE_NAME AS tableName FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE()',
  );

  if (!Array.isArray(rows) || rows.length === 0) {
    console.log('No tables to drop in current database.');
    return;
  }

  await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 0');
  try {
    for (const row of rows) {
      const tableName = String(row.tableName ?? Object.values(row)[0] ?? '').replace(/`/g, '');
      if (tableName) {
        await prisma.$executeRawUnsafe(`DROP TABLE IF EXISTS \`${tableName}\``);
      }
    }
    console.log(`Dropped ${rows.length} tables in current database.`);
  } finally {
    await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 1');
  }
}

main()
  .catch((err) => {
    console.error('Failed to reset tables:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
