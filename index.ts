import {PrismaClient} from '@prisma/client';
import {seed} from './seed';
import {execaSync} from 'execa'; // or child_process
import fs from 'fs';

const prisma = new PrismaClient();

async function main() {
  const dbFile = './prisma/dev.db';
  const dbExists = fs.existsSync(dbFile);
  if (!dbExists) {
    console.log('⛔ Database file not found. Running migrations...');
    // Run the Prisma migrate command to create the database schema
    execaSync('pnpm', ['prisma', 'migrate', 'dev', '--name', 'auto-init'], {
      stdio: 'inherit',
    });
    console.log('✅ Migrations completed.');
  } else {
    console.log('✅ Database file found. Skipping migration.');
  }
  const userCount = await prisma.user.count();

  if (userCount === 0) {
    console.log('No users found in the database. Running the seed script...');
    await seed();
  }


  // HERE IS YOUR PLAYGROUND
  // You can write your Prisma queries here
  const allUsers = await prisma.user.findMany(
    {
      where: {
        enabled: true,
        NOT: [
          {
            enabled: true,
          },
          {
            enabled: false,
          }
        ]
      }
    }
  );
  console.log('All users:', allUsers);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
