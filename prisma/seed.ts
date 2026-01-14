import { PrismaClient } from '@prisma/client';
import { PLAYERS_SEED } from './players.seed';

const prisma = new PrismaClient();

async function main() {
  const count = await prisma.player.count();

  if (count > 0) {
    console.log('Players already seeded');
    return;
  }

  await prisma.player.createMany({
    data: PLAYERS_SEED,
  });

  console.log('Players seeded successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
