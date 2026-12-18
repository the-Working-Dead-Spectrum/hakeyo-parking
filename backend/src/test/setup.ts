import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

beforeAll(async () => {
  await prisma.$connect();
});

afterAll(async () => {
  await prisma.$disconnect();
});

afterEach(async () => {
  if (process.env.NODE_ENV !== 'production') {
    const models = Reflect.ownKeys(prisma).filter(
      (key) => typeof key === 'string' && !key.startsWith('_') && !key.startsWith('$')
    );
    for (const model of models) {
      const client = (prisma as any)[model];
      if (client && typeof client?.deleteMany === 'function') {
        await client.deleteMany();
      }
    }
  }
});