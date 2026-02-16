import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Get credentials from environment variables or use secure defaults
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || generateSecurePassword();
  const responderEmail = process.env.SEED_RESPONDER_EMAIL || 'responder@example.com';
  const responderPassword = process.env.SEED_RESPONDER_PASSWORD || generateSecurePassword();

  // Create admin user
  const adminPasswordHash = await bcrypt.hash(adminPassword, 10);
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: 'Admin User',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
    },
  });
  console.log('✅ Created admin user:', admin.email);
  if (!process.env.SEED_ADMIN_PASSWORD) {
    console.log('⚠️  Generated admin password:', adminPassword);
    console.log('⚠️  SAVE THIS PASSWORD - it will not be shown again!');
  }

  // Create responder user
  const responderPasswordHash = await bcrypt.hash(responderPassword, 10);
  const responder = await prisma.user.upsert({
    where: { email: responderEmail },
    update: {},
    create: {
      email: responderEmail,
      name: 'Responder User',
      passwordHash: responderPasswordHash,
      role: 'RESPONDER',
    },
  });
  console.log('✅ Created responder user:', responder.email);
  if (!process.env.SEED_RESPONDER_PASSWORD) {
    console.log('⚠️  Generated responder password:', responderPassword);
    console.log('⚠️  SAVE THIS PASSWORD - it will not be shown again!');
  }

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
  console.log('');
  console.log('📝 IMPORTANT: Save the generated passwords above if you did not set environment variables!');
}

function generateSecurePassword(): string {
  const length = 16;
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
  let password = '';
  const crypto = require('crypto');
  const randomBytes = crypto.randomBytes(length);
  
  for (let i = 0; i < length; i++) {
    password += charset[randomBytes[i] % charset.length];
  }
  
  return password;
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
