import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@resqnow.com' },
    update: {},
    create: {
      email: 'admin@resqnow.com',
      name: 'Admin User',
      passwordHash: adminPassword,
      role: 'ADMIN',
    },
  });
  console.log('✅ Created admin user:', admin.email);

  // Create responder user
  const responderPassword = await bcrypt.hash('responder123', 10);
  const responder = await prisma.user.upsert({
    where: { email: 'responder@resqnow.com' },
    update: {},
    create: {
      email: 'responder@resqnow.com',
      name: 'Responder User',
      passwordHash: responderPassword,
      role: 'RESPONDER',
    },
  });
  console.log('✅ Created responder user:', responder.email);

  // Create sample incidents
  const incident1 = await prisma.incident.create({
    data: {
      title: 'Flooding on Main Street',
      description: 'Heavy flooding blocking the main road',
      type: 'flood',
      severity: 'high',
      status: 'open',
      lat: 40.7128,
      lng: -74.0060,
      addressText: 'Main Street, Downtown',
    },
  });
  console.log('✅ Created sample incident:', incident1.title);

  const incident2 = await prisma.incident.create({
    data: {
      title: 'Medical Emergency',
      description: 'Person needs immediate medical attention',
      type: 'medical',
      severity: 'high',
      status: 'acknowledged',
      lat: 40.7580,
      lng: -73.9855,
      addressText: 'Times Square',
    },
  });
  console.log('✅ Created sample incident:', incident2.title);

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
