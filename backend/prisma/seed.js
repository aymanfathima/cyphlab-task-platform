const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('Password123!', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@cyphlab.dev' },
    update: {},
    create: { name: 'Ayman Admin', email: 'admin@cyphlab.dev', password, role: 'ADMIN' },
  });

  const pm = await prisma.user.upsert({
    where: { email: 'pm@cyphlab.dev' },
    update: {},
    create: { name: 'Priya Manager', email: 'pm@cyphlab.dev', password, role: 'PROJECT_MANAGER' },
  });

  const member1 = await prisma.user.upsert({
    where: { email: 'member1@cyphlab.dev' },
    update: {},
    create: { name: 'Malik Member', email: 'member1@cyphlab.dev', password, role: 'TEAM_MEMBER' },
  });

  const member2 = await prisma.user.upsert({
    where: { email: 'member2@cyphlab.dev' },
    update: {},
    create: { name: 'Sana Member', email: 'member2@cyphlab.dev', password, role: 'TEAM_MEMBER' },
  });

  const project = await prisma.project.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      name: 'Website Revamp',
      description: 'Redesign and rebuild the company marketing website.',
      status: 'ACTIVE',
      managerId: pm.id,
      members: { create: [{ userId: member1.id }, { userId: member2.id }] },
    },
  });

  await prisma.task.createMany({
    data: [
      {
        title: 'Set up Next.js project scaffold',
        description: 'Initialize repo, linting, and base layout.',
        status: 'DONE',
        priority: 'HIGH',
        projectId: project.id,
        assigneeId: member1.id,
        creatorId: pm.id,
      },
      {
        title: 'Design homepage wireframes',
        status: 'IN_PROGRESS',
        priority: 'MEDIUM',
        projectId: project.id,
        assigneeId: member2.id,
        creatorId: pm.id,
      },
      {
        title: 'Implement authentication flow',
        status: 'TODO',
        priority: 'URGENT',
        projectId: project.id,
        assigneeId: member1.id,
        creatorId: pm.id,
      },
    ],
    skipDuplicates: true,
  });

  console.log('Seed complete. Demo accounts (password: Password123!):');
  console.log(` Admin:          ${admin.email}`);
  console.log(` Project Manager: ${pm.email}`);
  console.log(` Team Member 1:   ${member1.email}`);
  console.log(` Team Member 2:   ${member2.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
