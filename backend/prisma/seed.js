import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('User12345!', 12);
  const demoAuth = { passwordHash, emailVerified: true, enabled: true };

  const admin = await prisma.user.upsert({
    where: { email: 'admin@tzw.ltd' },
    update: demoAuth,
    create: {
      firstName: 'System', lastName: 'Administrator',
      email: 'admin@tzw.ltd', passwordHash, role: 'ADMIN', emailVerified: true,
    },
  });

  const inspector1 = await prisma.user.upsert({
    where: { email: 'inspector@tzw.ltd' },
    update: demoAuth,
    create: {
      firstName: 'James', lastName: 'Mukamana',
      email: 'inspector@tzw.ltd', passwordHash, role: 'INSPECTOR', emailVerified: true,
    },
  });

  const inspector2 = await prisma.user.upsert({
    where: { email: 'grace@tzw.ltd' },
    update: demoAuth,
    create: {
      firstName: 'Grace', lastName: 'Uwimana',
      email: 'grace@tzw.ltd', passwordHash, role: 'INSPECTOR', emailVerified: true,
    },
  });

  await prisma.user.upsert({
    where: { email: 'user@tzw.ltd' },
    update: demoAuth,
    create: {
      firstName: 'Alice', lastName: 'Uwase',
      email: 'user@tzw.ltd', passwordHash, role: 'USER', emailVerified: true,
    },
  });

  const extData = [
    { serialNumber: 'FE-RW-2024-001', location: 'Building A — Floor 1 Lobby', type: 'DRY_CHEMICAL', size: 'LB_5', installationDate: new Date('2024-01-15'), expiryDate: new Date('2026-01-15'), status: 'ACTIVE' },
    { serialNumber: 'FE-RW-2024-002', location: 'Building A — Floor 2 East Corridor', type: 'CO2', size: 'LB_9', installationDate: new Date('2024-02-10'), expiryDate: new Date('2025-01-01'), status: 'EXPIRED' },
    { serialNumber: 'FE-RW-2024-003', location: 'Warehouse B — Loading Dock', type: 'FOAM', size: 'LB_12', installationDate: new Date('2023-08-20'), expiryDate: new Date('2027-08-20'), status: 'ACTIVE' },
    { serialNumber: 'FE-RW-2024-004', location: 'Building C — Server Room', type: 'CO2', size: 'LB_2_5', installationDate: new Date('2024-05-01'), expiryDate: new Date('2026-05-01'), status: 'MAINTENANCE' },
    { serialNumber: 'FE-RW-2024-005', location: 'Parking Garage — Level P2', type: 'WATER', size: 'LB_5', installationDate: new Date('2024-03-12'), expiryDate: new Date('2026-03-12'), status: 'ACTIVE' },
    { serialNumber: 'FE-RW-2024-006', location: 'Cafeteria — Main Kitchen', type: 'DRY_CHEMICAL', size: 'LB_9', installationDate: new Date('2024-04-01'), expiryDate: new Date('2026-04-01'), status: 'ACTIVE' },
    { serialNumber: 'FE-RW-2024-007', location: 'Building B — Reception Hall', type: 'CO2', size: 'LB_5', installationDate: new Date('2024-06-10'), expiryDate: new Date('2026-06-10'), status: 'ACTIVE' },
    { serialNumber: 'FE-RW-2024-008', location: 'Warehouse A — Storage Room', type: 'FOAM', size: 'LB_12', installationDate: new Date('2023-11-05'), expiryDate: new Date('2025-05-01'), status: 'EXPIRED' },
    { serialNumber: 'FE-RW-2025-009', location: 'Building D — Conference Room', type: 'DRY_CHEMICAL', size: 'LB_5', installationDate: new Date('2025-01-20'), expiryDate: new Date('2027-01-20'), status: 'ACTIVE' },
    { serialNumber: 'FE-RW-2025-010', location: 'Building A — Floor 3 Office', type: 'WATER', size: 'LB_9', installationDate: new Date('2025-02-15'), expiryDate: new Date('2027-02-15'), status: 'ACTIVE' },
  ];

  for (const data of extData) {
    await prisma.fireExtinguisher.upsert({
      where: { serialNumber: data.serialNumber },
      update: {},
      create: data,
    });
  }

  const extinguishers = await prisma.fireExtinguisher.findMany({ orderBy: { serialNumber: 'asc' } });

  for (const data of [
    {
      extinguisherId: extinguishers[0].id,
      scheduledById: admin.id,
      inspectorId: inspector1.id,
      inspectionDate: new Date(Date.now() + 7 * 86400000),
      inspectionTime: '09:00',
      status: 'SCHEDULED',
    },
    {
      extinguisherId: extinguishers[1].id,
      scheduledById: admin.id,
      inspectorId: inspector1.id,
      inspectionDate: new Date(Date.now() - 14 * 86400000),
      inspectionTime: '14:30',
      status: 'OVERDUE',
    },
    {
      extinguisherId: extinguishers[2].id,
      scheduledById: admin.id,
      inspectorId: inspector2.id,
      inspectionDate: new Date(Date.now() - 30 * 86400000),
      inspectionTime: '10:00',
      status: 'COMPLETED',
      completedAt: new Date(Date.now() - 29 * 86400000),
      resultNotes: 'All checks passed. Extinguisher in excellent condition.',
    },
    {
      extinguisherId: extinguishers[4].id,
      scheduledById: admin.id,
      inspectorId: inspector1.id,
      inspectionDate: new Date(Date.now() + 14 * 86400000),
      inspectionTime: '11:00',
      status: 'SCHEDULED',
    },
    {
      extinguisherId: extinguishers[6].id,
      scheduledById: admin.id,
      inspectorId: inspector2.id,
      inspectionDate: new Date(Date.now() - 7 * 86400000),
      inspectionTime: '15:30',
      status: 'OVERDUE',
    },
    {
      extinguisherId: extinguishers[8].id,
      scheduledById: admin.id,
      inspectorId: inspector1.id,
      inspectionDate: new Date(Date.now() - 60 * 86400000),
      inspectionTime: '09:30',
      status: 'COMPLETED',
      completedAt: new Date(Date.now() - 59 * 86400000),
      resultNotes: 'Pressure checked. Safety pin intact. Unit operational.',
    },
  ]) {
    await prisma.inspection.create({ data }).catch(() => {});
  }

  for (const data of [
    {
      extinguisherId: extinguishers[3].id,
      inspectorId: inspector1.id,
      actionTaken: 'Pressure gauge replaced and unit fully recharged',
      maintenanceDate: new Date(Date.now() - 5 * 86400000),
      issuesIdentified: 'Low pressure reading detected during routine check',
      notesAndRecommendations: 'Recommend quarterly pressure monitoring for server room units',
    },
    {
      extinguisherId: extinguishers[1].id,
      inspectorId: inspector2.id,
      actionTaken: 'Annual inspection completed, safety pin and nozzle replaced',
      maintenanceDate: new Date(Date.now() - 20 * 86400000),
      issuesIdentified: 'Safety pin corroded, nozzle partially blocked',
      notesAndRecommendations: 'Unit is expired and should be replaced immediately',
    },
    {
      extinguisherId: extinguishers[0].id,
      inspectorId: inspector1.id,
      actionTaken: 'Monthly visual inspection completed',
      maintenanceDate: new Date(Date.now() - 35 * 86400000),
      notesAndRecommendations: 'Unit in excellent condition, no action required',
    },
  ]) {
    await prisma.maintenanceLog.create({ data }).catch(() => {});
  }

  await prisma.notification.createMany({
    skipDuplicates: true,
    data: [
      { userId: admin.id, type: 'EXTINGUISHER_EXPIRED', message: 'Fire extinguisher FE-RW-2024-002 at Building A — Floor 2 has expired', },
      { userId: admin.id, type: 'INSPECTION_OVERDUE', message: 'Inspection for FE-RW-2024-002 is overdue', },
      { userId: inspector1.id, type: 'INSPECTION_ASSIGNED', message: 'You have been assigned an inspection for FE-RW-2024-001 next week at 09:00', },
    ],
  });

  console.log('\n  ✅ Database seeded successfully');
  console.log('\n  🔐 Demo credentials (password: User12345!)');
  console.log('     ADMIN     → admin@tzw.ltd');
  console.log('     INSPECTOR → inspector@tzw.ltd');
  console.log('     USER      → user@tzw.ltd\n');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
