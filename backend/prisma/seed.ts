import 'dotenv/config';
import { randomBytes, scryptSync } from 'node:crypto';
import { ActiveStatus, EducationStage, PrismaClient, RoleType, SubscriptionPlan } from '@prisma/client';

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derivedKey = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

const prisma = new PrismaClient();

const DEFAULT_MODULES = ['M04', 'M05', 'M07', 'M08', 'M09', 'M10', 'M11', 'M12'];

async function seedRoles() {
  const roleDefinitions: Array<{ name: RoleType; description: string }> = [
    { name: RoleType.ROOT, description: 'Platform Root Administrator' },
    { name: RoleType.SCHOOL_ADMIN, description: 'Administrator Sekolah' },
    { name: RoleType.TEACHER, description: 'Guru Kelas / Mata Pelajaran' },
    { name: RoleType.STUDENT, description: 'Siswa SD / SMP / TK' },
    { name: RoleType.PARENT, description: 'Wali Murid' },
  ];

  for (const role of roleDefinitions) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: { description: role.description },
      create: role,
    });
  }
}

async function assignRole(userId: string, roleType: RoleType) {
  const role = await prisma.role.findUniqueOrThrow({ where: { name: roleType } });
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId, roleId: role.id } },
    update: {},
    create: { userId, roleId: role.id },
  });
}

async function main() {
  await seedRoles();

  const rootEmail = process.env.SEED_ROOT_EMAIL || 'root@tirtanusa.local';
  const rootPassword = process.env.SEED_ROOT_PASSWORD || 'TirtanusaRoot123!';

  const rootUser = await prisma.user.upsert({
    where: { email: rootEmail },
    update: { fullName: 'Root Administrator TIRTANUSA', status: ActiveStatus.ACTIVE },
    create: {
      email: rootEmail,
      username: 'root',
      passwordHash: hashPassword(rootPassword),
      fullName: 'Root Administrator TIRTANUSA',
      status: ActiveStatus.ACTIVE,
    },
  });
  await assignRole(rootUser.id, RoleType.ROOT);

  const school = await prisma.school.upsert({
    where: { code: 'TK-ALKAUTSAR' },
    update: {
      name: 'TK Al Kautsar',
      stage: EducationStage.TK,
      status: ActiveStatus.ACTIVE,
      subscriptionPlan: SubscriptionPlan.UNLIMITED,
      subscriptionExpiresAt: null,
    },
    create: {
      code: 'TK-ALKAUTSAR',
      name: 'TK Al Kautsar',
      address: 'Mitra Percontohan TIRTANUSA',
      stage: EducationStage.TK,
      status: ActiveStatus.ACTIVE,
      subscriptionPlan: SubscriptionPlan.UNLIMITED,
      subscriptionExpiresAt: null,
    },
  });

  for (const moduleCode of DEFAULT_MODULES) {
    await prisma.schoolModule.upsert({
      where: { schoolId_moduleCode: { schoolId: school.id, moduleCode } },
      update: { isEnabled: true },
      create: { schoolId: school.id, moduleCode, isEnabled: true },
    });
  }

  const ALL_GAME_SLUGS = [
    'number-ordering',
    'picture-word-match',
    'guided-writing',
    'sort-it',
    'number-rush',
    'mathquest',
    'monster-tavern',
  ];

  for (const gameSlug of ALL_GAME_SLUGS) {
    await prisma.schoolGameAccess.upsert({
      where: { schoolId_gameSlug: { schoolId: school.id, gameSlug } },
      update: { isEnabled: true },
      create: { schoolId: school.id, gameSlug, isEnabled: true },
    });
  }

  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'alkautsar@tirtanusa.id';
  const adminPassword = process.env.SEED_DEMO_PASSWORD || 'TirtanusaDemo123!';

  const schoolAdmin = await prisma.user.upsert({
    where: { username: 'admin_alkautsar' },
    update: { email: adminEmail, fullName: 'Admin TK Al Kautsar', status: ActiveStatus.ACTIVE },
    create: {
      email: adminEmail,
      username: 'admin_alkautsar',
      passwordHash: hashPassword(adminPassword),
      fullName: 'Admin TK Al Kautsar',
      status: ActiveStatus.ACTIVE,
    },
  });
  await assignRole(schoolAdmin.id, RoleType.SCHOOL_ADMIN);
  await prisma.schoolMembership.upsert({
    where: {
      userId_schoolId_roleType: {
        userId: schoolAdmin.id,
        schoolId: school.id,
        roleType: RoleType.SCHOOL_ADMIN,
      },
    },
    update: { status: ActiveStatus.ACTIVE },
    create: {
      userId: schoolAdmin.id,
      schoolId: school.id,
      roleType: RoleType.SCHOOL_ADMIN,
      status: ActiveStatus.ACTIVE,
    },
  });

  await prisma.accountAccessCode.upsert({
    where: { userId: schoolAdmin.id },
    update: { schoolId: school.id },
    create: { userId: schoolAdmin.id, code: 'ALKAU1', schoolId: school.id },
  });

  const teacherAEmail = process.env.SEED_TEACHER_EMAIL || 'sintaalkautsar@tirtanusa.id';
  const teacherAUser = await prisma.user.upsert({
    where: { username: 'sinta_alkautsar' },
    update: { email: teacherAEmail, fullName: 'Ibu Sinta (TK A)', status: ActiveStatus.ACTIVE },
    create: {
      email: teacherAEmail,
      username: 'sinta_alkautsar',
      passwordHash: hashPassword(adminPassword),
      fullName: 'Ibu Sinta (TK A)',
      status: ActiveStatus.ACTIVE,
    },
  });
  await assignRole(teacherAUser.id, RoleType.TEACHER);
  await prisma.schoolMembership.upsert({
    where: {
      userId_schoolId_roleType: {
        userId: teacherAUser.id,
        schoolId: school.id,
        roleType: RoleType.TEACHER,
      },
    },
    update: { status: ActiveStatus.ACTIVE },
    create: {
      userId: teacherAUser.id,
      schoolId: school.id,
      roleType: RoleType.TEACHER,
      status: ActiveStatus.ACTIVE,
    },
  });
  const teacherProfile = await prisma.teacher.upsert({
    where: { userId: teacherAUser.id },
    update: { schoolId: school.id, status: ActiveStatus.ACTIVE },
    create: {
      userId: teacherAUser.id,
      schoolId: school.id,
      specialty: 'Guru Kelas TK A',
      status: ActiveStatus.ACTIVE,
    },
  });
  await prisma.accountAccessCode.upsert({
    where: { userId: teacherAUser.id },
    update: { schoolId: school.id },
    create: { userId: teacherAUser.id, code: 'SINTA1', schoolId: school.id },
  });

  const teacherBEmail = 'sarialkautsar@tirtanusa.id';
  const teacherBUser = await prisma.user.upsert({
    where: { username: 'sari_alkautsar' },
    update: { email: teacherBEmail, fullName: 'Ibu Sari (TK B)', status: ActiveStatus.ACTIVE },
    create: {
      email: teacherBEmail,
      username: 'sari_alkautsar',
      passwordHash: hashPassword(adminPassword),
      fullName: 'Ibu Sari (TK B)',
      status: ActiveStatus.ACTIVE,
    },
  });
  await assignRole(teacherBUser.id, RoleType.TEACHER);
  await prisma.schoolMembership.upsert({
    where: {
      userId_schoolId_roleType: {
        userId: teacherBUser.id,
        schoolId: school.id,
        roleType: RoleType.TEACHER,
      },
    },
    update: { status: ActiveStatus.ACTIVE },
    create: {
      userId: teacherBUser.id,
      schoolId: school.id,
      roleType: RoleType.TEACHER,
      status: ActiveStatus.ACTIVE,
    },
  });
  const teacherBProfile = await prisma.teacher.upsert({
    where: { userId: teacherBUser.id },
    update: { schoolId: school.id, status: ActiveStatus.ACTIVE },
    create: {
      userId: teacherBUser.id,
      schoolId: school.id,
      specialty: 'Guru Kelas TK B',
      status: ActiveStatus.ACTIVE,
    },
  });
  await prisma.accountAccessCode.upsert({
    where: { userId: teacherBUser.id },
    update: { schoolId: school.id },
    create: { userId: teacherBUser.id, code: 'SARI02', schoolId: school.id },
  });

  const existingTkA = await prisma.class.findFirst({
    where: { schoolId: school.id, name: 'TK A Ceria' },
  });
  const tkAClass = existingTkA
    ? await prisma.class.update({
        where: { id: existingTkA.id },
        data: {
          teacherId: teacherProfile.id,
          level: 'TK A',
          status: ActiveStatus.ACTIVE,
        },
      })
    : await prisma.class.create({
        data: {
          schoolId: school.id,
          teacherId: teacherProfile.id,
          name: 'TK A Ceria',
          level: 'TK A',
          status: ActiveStatus.ACTIVE,
        },
      });

  const existingTkB = await prisma.class.findFirst({
    where: { schoolId: school.id, name: 'TK B Melati' },
  });
  const tkBClass = existingTkB
    ? await prisma.class.update({
        where: { id: existingTkB.id },
        data: {
          teacherId: teacherBProfile.id,
          level: 'TK B',
          status: ActiveStatus.ACTIVE,
        },
      })
    : await prisma.class.create({
        data: {
          schoolId: school.id,
          teacherId: teacherBProfile.id,
          name: 'TK B Melati',
          level: 'TK B',
          status: ActiveStatus.ACTIVE,
        },
      });

  const tkAStudentCount = await prisma.student.count({
    where: { schoolId: school.id, classId: tkAClass.id },
  });
  if (tkAStudentCount < 10) {
    const tkAStudents = [
      { fullName: 'Aditya Pratama', nickname: 'Aditya', studentNumber: 'TKA-01', gender: 'L' },
      { fullName: 'Aisyah Putri', nickname: 'Aisyah', studentNumber: 'TKA-02', gender: 'P' },
      { fullName: 'Alif Ramadhan', nickname: 'Alif', studentNumber: 'TKA-03', gender: 'L' },
      { fullName: 'Alya Safitri', nickname: 'Alya', studentNumber: 'TKA-04', gender: 'P' },
      { fullName: 'Bima Saputra', nickname: 'Bima', studentNumber: 'TKA-05', gender: 'L' },
      { fullName: 'Citra Maharani', nickname: 'Citra', studentNumber: 'TKA-06', gender: 'P' },
      { fullName: 'Daffa Akbar', nickname: 'Daffa', studentNumber: 'TKA-07', gender: 'L' },
      { fullName: 'Dinda Permata', nickname: 'Dinda', studentNumber: 'TKA-08', gender: 'P' },
      { fullName: 'Fajar Nugraha', nickname: 'Fajar', studentNumber: 'TKA-09', gender: 'L' },
      { fullName: 'Farah Azzahra', nickname: 'Farah', studentNumber: 'TKA-10', gender: 'P' },
    ];
    for (const s of tkAStudents) {
      const exists = await prisma.student.findFirst({
        where: { schoolId: school.id, classId: tkAClass.id, studentNumber: s.studentNumber },
      });
      if (!exists) {
        await prisma.student.create({
          data: {
            schoolId: school.id,
            classId: tkAClass.id,
            fullName: s.fullName,
            nickname: s.nickname,
            studentNumber: s.studentNumber,
            gender: s.gender,
            status: ActiveStatus.ACTIVE,
          },
        });
      }
    }
  }

  const tkBStudentCount = await prisma.student.count({
    where: { schoolId: school.id, classId: tkBClass.id },
  });
  if (tkBStudentCount < 10) {
    const tkBStudents = [
      { fullName: 'Gibran Maulana', nickname: 'Gibran', studentNumber: 'TKB-01', gender: 'L' },
      { fullName: 'Hana Zahra', nickname: 'Hana', studentNumber: 'TKB-02', gender: 'P' },
      { fullName: 'Iqbal Firmansyah', nickname: 'Iqbal', studentNumber: 'TKB-03', gender: 'L' },
      { fullName: 'Kayla Anindya', nickname: 'Kayla', studentNumber: 'TKB-04', gender: 'P' },
      { fullName: 'Keisya Putri', nickname: 'Keisya', studentNumber: 'TKB-05', gender: 'P' },
      { fullName: 'Malik Ibrahim', nickname: 'Malik', studentNumber: 'TKB-06', gender: 'L' },
      { fullName: 'Nabila Rahma', nickname: 'Nabila', studentNumber: 'TKB-07', gender: 'P' },
      { fullName: 'Rafa Alfarizi', nickname: 'Rafa', studentNumber: 'TKB-08', gender: 'L' },
      { fullName: 'Salsabila Putri', nickname: 'Salsabila', studentNumber: 'TKB-09', gender: 'P' },
      { fullName: 'Zidan Prakoso', nickname: 'Zidan', studentNumber: 'TKB-10', gender: 'L' },
    ];
    for (const s of tkBStudents) {
      const exists = await prisma.student.findFirst({
        where: { schoolId: school.id, classId: tkBClass.id, studentNumber: s.studentNumber },
      });
      if (!exists) {
        await prisma.student.create({
          data: {
            schoolId: school.id,
            classId: tkBClass.id,
            fullName: s.fullName,
            nickname: s.nickname,
            studentNumber: s.studentNumber,
            gender: s.gender,
            status: ActiveStatus.ACTIVE,
          },
        });
      }
    }
  }

  const subjects = [
    { code: 'MAT-TK', name: 'Matematika', description: 'Angka, bentuk, dan pola dasar' },
    { code: 'ENG-TK', name: 'Bahasa Inggris', description: 'Warna, hewan, dan angka dasar' },
    { code: 'IPAS-TK', name: 'IPAS', description: 'Hewan, tumbuhan, dan lingkungan' },
  ];

  for (const subject of subjects) {
    await prisma.subject.upsert({
      where: { schoolId_code: { schoolId: school.id, code: subject.code } },
      update: { name: subject.name, description: subject.description, status: ActiveStatus.ACTIVE },
      create: {
        schoolId: school.id,
        code: subject.code,
        name: subject.name,
        description: subject.description,
        stage: EducationStage.TK,
        status: ActiveStatus.ACTIVE,
      },
    });
  }

  const games = [
    {
      slug: 'number-rush',
      title: 'Number Rush',
      description: 'Game berhitung bawah laut dengan kapal, meriam, dan bubble angka 1-10.',
      category: 'Matematika',
      supportedModes: ['INDIVIDUAL', 'COOPERATIVE', 'TEAM_BATTLE'],
    },
    {
      slug: 'number-ordering',
      title: 'Susun Angka',
      description: 'Mengurutkan angka secara interaktif di layar sentuh.',
      category: 'Matematika',
      supportedModes: ['INDIVIDUAL'],
    },
    {
      slug: 'picture-word-match',
      title: 'Tebak Gambar & Kata',
      description: 'Mencocokkan gambar hewan, buah, dan objek dengan kata yang tepat.',
      category: 'Bahasa Inggris',
      supportedModes: ['INDIVIDUAL'],
    },
    {
      slug: 'guided-writing',
      title: 'Belajar Menulis',
      description: 'Latihan menulis huruf dan angka terbimbing.',
      category: 'Menulis',
      supportedModes: ['INDIVIDUAL'],
    },
    {
      slug: 'sort-it',
      title: 'Sort It',
      description: 'Mengelompokkan warna, bentuk, dan objek.',
      category: 'Logika',
      supportedModes: ['INDIVIDUAL'],
    },
    {
      slug: 'mathquest',
      title: 'MathQuest',
      description: 'Petualangan berhitung bertema laut.',
      category: 'Matematika',
      supportedModes: ['INDIVIDUAL'],
    },
    {
      slug: 'monster-tavern',
      title: 'Monster Tavern',
      description: 'Permainan berhitung cepat bertema laut.',
      category: 'Matematika',
      supportedModes: ['INDIVIDUAL'],
    },
  ];

  for (const game of games) {
    await prisma.game.upsert({
      where: { slug: game.slug },
      update: {
        title: game.title,
        description: game.description,
        category: game.category,
        supportedModes: game.supportedModes,
        status: ActiveStatus.ACTIVE,
      },
      create: {
        slug: game.slug,
        title: game.title,
        description: game.description,
        category: game.category,
        stage: EducationStage.TK,
        supportedModes: game.supportedModes,
        status: ActiveStatus.ACTIVE,
      },
    });
  }

  const mathSubject = await prisma.subject.findUnique({
    where: { schoolId_code: { schoolId: school.id, code: 'MAT-TK' } },
  });

  if (mathSubject) {
    const materialCount = await prisma.learningMaterial.count({
      where: { subjectId: mathSubject.id },
    });
    if (materialCount === 0) {
      await prisma.learningMaterial.create({
        data: {
          subjectId: mathSubject.id,
          teacherId: teacherProfile.id,
          title: 'Mengenal Angka 1–10',
          description: 'Pengenalan angka dasar bersama gambar buah dan benda laut.',
          status: ActiveStatus.ACTIVE,
        },
      });
    }
  }

  const quizCount = await prisma.quiz.count({
    where: { schoolId: school.id },
  });
  if (quizCount === 0) {
    await prisma.quiz.create({
      data: {
        schoolId: school.id,
        subjectId: mathSubject?.id,
        teacherId: teacherProfile.id,
        title: 'Kuis Berhitung Ceria',
        description: 'Latihan penjumlahan dan pengurangan sederhana 1-10.',
        status: ActiveStatus.ACTIVE,
        questions: {
          create: [
            {
              prompt: 'Berapakah hasil dari 2 + 3?',
              options: ['4', '5', '6', '7'],
              correctIndex: 1,
              orderIndex: 0,
            },
            {
              prompt: 'Berapakah hasil dari 8 - 3?',
              options: ['5', '4', '6', '3'],
              correctIndex: 0,
              orderIndex: 1,
            },
            {
              prompt: 'Ada 4 ikan lalu datang 2 ikan lagi. Berapa jumlah ikan sekarang?',
              options: ['5', '7', '6', '8'],
              correctIndex: 2,
              orderIndex: 2,
            },
          ],
        },
      },
    });
  }

  console.log('Seed TIRTANUSA selesai: roles, Root, TK Al Kautsar, guru, kelas, siswa contoh, 3 mapel, materi, kuis, dan 7 game awal siap.');
}

main()
  .catch((error) => {
    console.error('Seed gagal:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
