import { PrismaClient, UserRole, VehicleType } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  const passwordHash = await bcrypt.hash('password', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@parking.com' },
    update: {},
    create: {
      email: 'admin@parking.com',
      passwordHash,
      name: 'Admin User',
      role: UserRole.ADMIN,
      isActive: true
    }
  });
  console.log('✅ Created admin:', admin.email);

  const supervisor = await prisma.user.upsert({
    where: { email: 'supervisor@parking.com' },
    update: {},
    create: {
      email: 'supervisor@parking.com',
      passwordHash,
      name: 'Supervisor User',
      role: UserRole.SUPERVISOR,
      isActive: true
    }
  });
  console.log('✅ Created supervisor:', supervisor.email);

  const agent = await prisma.user.upsert({
    where: { email: 'agent@parking.com' },
    update: {},
    create: {
      email: 'agent@parking.com',
      passwordHash,
      name: 'Agent User',
      role: UserRole.AGENT,
      isActive: true
    }
  });
  console.log('✅ Created agent:', agent.email);

  await prisma.setting.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      ratePer24h: 2000,
      currency: 'XOF',
      timezone: 'Africa/Abidjan',
      parkingName: 'Parc Plateau',
      smsEnabled: false,
      smsProvider: 'mock'
    }
  });
  console.log('✅ Created default settings');

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });