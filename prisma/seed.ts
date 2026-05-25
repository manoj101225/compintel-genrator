import { prisma } from '../src/lib/db';

async function main() {
  console.log('🌱 Starting database seeding...');

  const devUserId = 'dev_user_123';
  const studentEntity = 'students';

  // 1. Seed Student Entity Schema
  const studentConfig = {
    version: 1,
    entity: studentEntity,
    title: 'Student Manager',
    fields: [
      {
        name: 'fullName',
        label: 'Full Name',
        type: 'text',
        required: true,
      },
      {
        name: 'email',
        label: 'Email',
        type: 'email',
        required: true,
      },
      {
        name: 'age',
        label: 'Age',
        type: 'number',
        required: false,
      },
      {
        name: 'gender',
        label: 'Gender',
        type: 'select',
        options: ['Male', 'Female', 'Other'],
        required: true,
      },
      {
        name: 'enrolled',
        label: 'Enrolled',
        type: 'checkbox',
        required: false,
      },
      {
        name: 'birthDate',
        label: 'Date of Birth',
        type: 'date',
        required: false,
      },
      {
        name: 'notes',
        label: 'Special Notes',
        type: 'textarea',
        required: false,
      },
    ],
  };

  // Upsert the configuration
  const config = await prisma.appConfig.upsert({
    where: {
      userId_entity: {
        userId: devUserId,
        entity: studentEntity,
      },
    },
    update: {
      title: studentConfig.title,
      config: studentConfig,
    },
    create: {
      userId: devUserId,
      entity: studentEntity,
      title: studentConfig.title,
      config: studentConfig,
    },
  });

  console.log(`✅ AppConfig seeded for: ${config.entity}`);

  // 2. Seed Runtime Records for Students
  const dummyStudents = [
    {
      fullName: 'Aarav Sharma',
      email: 'aarav.sharma@example.com',
      age: 21,
      gender: 'Male',
      enrolled: true,
      birthDate: '2005-04-12',
      notes: 'Outstanding performance in Mathematics.',
    },
    {
      fullName: 'Priya Patel',
      email: 'priya.patel@example.com',
      age: 20,
      gender: 'Female',
      enrolled: true,
      birthDate: '2006-09-24',
      notes: 'Interested in AI and ML research.',
    },
    {
      fullName: 'Sam Miller',
      email: 'sam.miller@example.com',
      age: 22,
      gender: 'Other',
      enrolled: false,
      birthDate: '2004-11-05',
      notes: 'Needs assistance with compiler design lab.',
    },
  ];

  console.log('💼 Seeding sample student records...');

  // Clear existing records to ensure idempotent seeding
  await prisma.runtimeRecord.deleteMany({
    where: {
      userId: devUserId,
      entity: studentEntity,
    },
  });

  for (const student of dummyStudents) {
    await prisma.runtimeRecord.create({
      data: {
        userId: devUserId,
        entity: studentEntity,
        data: student,
      },
    });
  }

  console.log(`✅ Seeded ${dummyStudents.length} student records successfully.`);
  console.log('🌿 Seeding finished successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    // Gracefully handle close
  });
