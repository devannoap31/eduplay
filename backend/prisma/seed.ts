import 'dotenv/config';
import { randomBytes, scryptSync } from 'node:crypto';
import { ActiveStatus, EducationStage, PrismaClient, RoleType, SubscriptionPlan } from '@prisma/client';

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derivedKey = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

const prisma = new PrismaClient();

const DEFAULT_MODULES = ['M04', 'M05', 'M07', 'M08', 'M09', 'M10', 'M11', 'M12', 'M13'];
const TK_ENABLED_MODULES = new Set(['M07', 'M10', 'M11', 'M12', 'M13']);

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
    const isEnabled = TK_ENABLED_MODULES.has(moduleCode);
    await prisma.schoolModule.upsert({
      where: { schoolId_moduleCode: { schoolId: school.id, moduleCode } },
      update: { isEnabled },
      create: { schoolId: school.id, moduleCode, isEnabled },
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
      supportedModes: ['INDIVIDUAL', 'COOPERATIVE'],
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

  const sdSchool = await prisma.school.upsert({
    where: { code: 'SD-PAJANG3' },
    update: {
      name: 'SD Negeri Pajang 3 Surakarta',
      stage: EducationStage.SD,
      status: ActiveStatus.ACTIVE,
      subscriptionPlan: SubscriptionPlan.UNLIMITED,
      subscriptionExpiresAt: null,
    },
    create: {
      code: 'SD-PAJANG3',
      name: 'SD Negeri Pajang 3 Surakarta',
      address: 'Surakarta',
      stage: EducationStage.SD,
      status: ActiveStatus.ACTIVE,
      subscriptionPlan: SubscriptionPlan.UNLIMITED,
      subscriptionExpiresAt: null,
    },
  });

  for (const moduleCode of DEFAULT_MODULES) {
    await prisma.schoolModule.upsert({
      where: { schoolId_moduleCode: { schoolId: sdSchool.id, moduleCode } },
      update: { isEnabled: true },
      create: { schoolId: sdSchool.id, moduleCode, isEnabled: true },
    });
  }

  for (const gameSlug of ALL_GAME_SLUGS) {
    await prisma.schoolGameAccess.upsert({
      where: { schoolId_gameSlug: { schoolId: sdSchool.id, gameSlug } },
      update: { isEnabled: true },
      create: { schoolId: sdSchool.id, gameSlug, isEnabled: true },
    });
  }

  const sdAdminEmail = process.env.SEED_SD_ADMIN_EMAIL || 'sdpajang3@tirtanusa.id';
  const sdSchoolAdmin = await prisma.user.upsert({
    where: { username: 'admin_sdpajang3' },
    update: {
      email: sdAdminEmail,
      fullName: 'Admin SD Negeri Pajang 3 Surakarta',
      status: ActiveStatus.ACTIVE,
    },
    create: {
      email: sdAdminEmail,
      username: 'admin_sdpajang3',
      passwordHash: hashPassword(adminPassword),
      fullName: 'Admin SD Negeri Pajang 3 Surakarta',
      status: ActiveStatus.ACTIVE,
    },
  });
  await assignRole(sdSchoolAdmin.id, RoleType.SCHOOL_ADMIN);
  await prisma.schoolMembership.upsert({
    where: {
      userId_schoolId_roleType: {
        userId: sdSchoolAdmin.id,
        schoolId: sdSchool.id,
        roleType: RoleType.SCHOOL_ADMIN,
      },
    },
    update: { status: ActiveStatus.ACTIVE },
    create: {
      userId: sdSchoolAdmin.id,
      schoolId: sdSchool.id,
      roleType: RoleType.SCHOOL_ADMIN,
      status: ActiveStatus.ACTIVE,
    },
  });
  await prisma.accountAccessCode.upsert({
    where: { userId: sdSchoolAdmin.id },
    update: { schoolId: sdSchool.id },
    create: { userId: sdSchoolAdmin.id, code: 'SDPJG3', schoolId: sdSchool.id },
  });

  // 1. Mata Pelajaran SD Negeri Pajang 3 Surakarta (6 mapel standar Kurikulum Merdeka)
  const sdAllGrades = ['Kelas 1', 'Kelas 2', 'Kelas 3', 'Kelas 4', 'Kelas 5', 'Kelas 6'];
  const sdUpperGrades = ['Kelas 3', 'Kelas 4', 'Kelas 5', 'Kelas 6'];
  const sdSubjectDefs = [
    {
      code: 'MAT-SD',
      name: 'Matematika',
      description: 'Bilangan, operasi hitung, pengukuran, dan geometri dasar SD.',
      gradeLevels: sdAllGrades,
    },
    {
      code: 'BIN-SD',
      name: 'Bahasa Indonesia',
      description: 'Membaca, menulis, menyimak, dan berbicara Bahasa Indonesia.',
      gradeLevels: sdAllGrades,
    },
    {
      code: 'BIG-SD',
      name: 'Bahasa Inggris',
      description: 'Kosakata dasar, percakapan sederhana, dan pengenalan bahasa Inggris.',
      gradeLevels: sdAllGrades,
    },
    {
      code: 'PPK-SD',
      name: 'Pendidikan Pancasila',
      description: 'Nilai Pancasila, kewarganegaraan, dan kerukunan di lingkungan sekolah.',
      gradeLevels: sdAllGrades,
    },
    {
      code: 'SBD-SD',
      name: 'Seni & Budaya',
      description: 'Seni rupa, musik, tari, dan kreativitas siswa sekolah dasar.',
      gradeLevels: sdAllGrades,
    },
    {
      code: 'IPA-SD',
      name: 'IPAS',
      description: 'Ilmu Pengetahuan Alam dan Sosial terpadu untuk kelas 3–6 SD.',
      gradeLevels: sdUpperGrades,
    },
  ];

  const sdSubjectMap = new Map<string, string>();
  for (const subj of sdSubjectDefs) {
    const record = await prisma.subject.upsert({
      where: { schoolId_code: { schoolId: sdSchool.id, code: subj.code } },
      update: {
        name: subj.name,
        description: subj.description,
        stage: EducationStage.SD,
        gradeLevels: subj.gradeLevels,
        status: ActiveStatus.ACTIVE,
      },
      create: {
        schoolId: sdSchool.id,
        code: subj.code,
        name: subj.name,
        description: subj.description,
        stage: EducationStage.SD,
        gradeLevels: subj.gradeLevels,
        status: ActiveStatus.ACTIVE,
      },
    });
    sdSubjectMap.set(subj.code, record.id);
  }

  // 2. 12 Guru & 12 Kelas SD Negeri Pajang 3 Surakarta (1A/1B s/d 6A/6B)
  const sdTeacherClassDefs = [
    {
      grade: 1,
      section: 'A',
      className: 'Kelas 1A',
      level: 'Kelas 1',
      fullName: 'Bu Rina Wijaya',
      username: 'rina_pajang3',
      email: 'rinapajang3@tirtanusa.id',
      code: 'SDP01A',
      nip: '198801012015012001',
      specialty: 'Wali Kelas 1A & Matematika',
      subjectCodes: ['MAT-SD', 'PPK-SD'],
    },
    {
      grade: 1,
      section: 'B',
      className: 'Kelas 1B',
      level: 'Kelas 1',
      fullName: 'Pak Budi Santoso',
      username: 'budi_pajang3',
      email: 'budipajang3@tirtanusa.id',
      code: 'SDP01B',
      nip: '198902122015011002',
      specialty: 'Wali Kelas 1B & Bahasa Indonesia',
      subjectCodes: ['BIN-SD', 'SBD-SD'],
    },
    {
      grade: 2,
      section: 'A',
      className: 'Kelas 2A',
      level: 'Kelas 2',
      fullName: 'Bu Dewi Lestari',
      username: 'dewi_pajang3',
      email: 'dewipajang3@tirtanusa.id',
      code: 'SDP02A',
      nip: '199003152016012003',
      specialty: 'Wali Kelas 2A & Matematika',
      subjectCodes: ['MAT-SD', 'BIG-SD'],
    },
    {
      grade: 2,
      section: 'B',
      className: 'Kelas 2B',
      level: 'Kelas 2',
      fullName: 'Pak Andi Prasetyo',
      username: 'andi_pajang3',
      email: 'andipajang3@tirtanusa.id',
      code: 'SDP02B',
      nip: '198704202014011004',
      specialty: 'Wali Kelas 2B & Bahasa Indonesia',
      subjectCodes: ['BIN-SD', 'PPK-SD'],
    },
    {
      grade: 3,
      section: 'A',
      className: 'Kelas 3A',
      level: 'Kelas 3',
      fullName: 'Bu Fitri Handayani',
      username: 'fitri_pajang3',
      email: 'fitripajang3@tirtanusa.id',
      code: 'SDP03A',
      nip: '199105102017012005',
      specialty: 'Wali Kelas 3A & IPAS',
      subjectCodes: ['IPA-SD', 'MAT-SD'],
    },
    {
      grade: 3,
      section: 'B',
      className: 'Kelas 3B',
      level: 'Kelas 3',
      fullName: 'Pak Eko Kurniawan',
      username: 'eko_pajang3',
      email: 'ekopajang3@tirtanusa.id',
      code: 'SDP03B',
      nip: '198606182013011006',
      specialty: 'Wali Kelas 3B & Bahasa Inggris',
      subjectCodes: ['BIG-SD', 'BIN-SD'],
    },
    {
      grade: 4,
      section: 'A',
      className: 'Kelas 4A',
      level: 'Kelas 4',
      fullName: 'Bu Maya Kartika',
      username: 'maya_pajang3',
      email: 'mayapajang3@tirtanusa.id',
      code: 'SDP04A',
      nip: '199207222018012007',
      specialty: 'Wali Kelas 4A & Matematika',
      subjectCodes: ['MAT-SD', 'IPA-SD'],
    },
    {
      grade: 4,
      section: 'B',
      className: 'Kelas 4B',
      level: 'Kelas 4',
      fullName: 'Pak Rizky Maulana',
      username: 'rizky_pajang3',
      email: 'rizkypajang3@tirtanusa.id',
      code: 'SDP04B',
      nip: '199008142016011008',
      specialty: 'Wali Kelas 4B & Pendidikan Pancasila',
      subjectCodes: ['PPK-SD', 'SBD-SD'],
    },
    {
      grade: 5,
      section: 'A',
      className: 'Kelas 5A',
      level: 'Kelas 5',
      fullName: 'Bu Nurul Hidayah',
      username: 'nurul_pajang3',
      email: 'nurulpajang3@tirtanusa.id',
      code: 'SDP05A',
      nip: '198809052014012009',
      specialty: 'Wali Kelas 5A & Bahasa Indonesia',
      subjectCodes: ['BIN-SD', 'IPA-SD'],
    },
    {
      grade: 5,
      section: 'B',
      className: 'Kelas 5B',
      level: 'Kelas 5',
      fullName: 'Pak Hendra Saputra',
      username: 'hendra_pajang3',
      email: 'hendrapajang3@tirtanusa.id',
      code: 'SDP05B',
      nip: '198510252012011010',
      specialty: 'Wali Kelas 5B & Matematika',
      subjectCodes: ['MAT-SD', 'BIG-SD'],
    },
    {
      grade: 6,
      section: 'A',
      className: 'Kelas 6A',
      level: 'Kelas 6',
      fullName: 'Bu Ratna Sari',
      username: 'ratna_pajang3',
      email: 'ratnapajang3@tirtanusa.id',
      code: 'SDP06A',
      nip: '198411112011012011',
      specialty: 'Wali Kelas 6A & IPAS',
      subjectCodes: ['IPA-SD', 'MAT-SD'],
    },
    {
      grade: 6,
      section: 'B',
      className: 'Kelas 6B',
      level: 'Kelas 6',
      fullName: 'Pak Agus Setiawan',
      username: 'agus_pajang3',
      email: 'aguspajang3@tirtanusa.id',
      code: 'SDP06B',
      nip: '198312302010011012',
      specialty: 'Wali Kelas 6B & Bahasa Indonesia',
      subjectCodes: ['BIN-SD', 'PPK-SD'],
    },
  ];

  const sdFirstNamesMale = [
    'Aditya',
    'Bagas',
    'Daffa',
    'Fajar',
    'Galih',
    'Hafiz',
    'Ilham',
    'Kenza',
    'Lutfi',
    'Naufal',
    'Rafa',
    'Raka',
    'Satria',
    'Taufik',
    'Zaki',
  ];
  const sdFirstNamesFemale = [
    'Aisyah',
    'Alya',
    'Aurel',
    'Cahya',
    'Dinda',
    'Farah',
    'Hana',
    'Intan',
    'Kayla',
    'Nabila',
    'Putri',
    'Rania',
    'Salma',
    'Syifa',
    'Zahra',
  ];
  const sdLastNames = [
    'Pratama',
    'Saputra',
    'Wijaya',
    'Santoso',
    'Nugroho',
    'Hidayat',
    'Ramadhan',
    'Kurniawan',
    'Lestari',
    'Maharani',
    'Permata',
    'Azzahra',
    'Rahmawati',
    'Kusuma',
    'Putri',
    'Maulana',
    'Setiawan',
    'Salsabila',
    'Anindya',
    'Firmansyah',
  ];

  const sdTeachersByGrade = new Map<number, Array<{ teacherId: string; subjectCodes: string[] }>>();
  const sdClassesByGrade = new Map<number, Array<{ id: string; name: string }>>();

  for (let i = 0; i < sdTeacherClassDefs.length; i += 1) {
    const def = sdTeacherClassDefs[i];

    const tUser = await prisma.user.upsert({
      where: { username: def.username },
      update: {
        email: def.email,
        fullName: def.fullName,
        status: ActiveStatus.ACTIVE,
      },
      create: {
        email: def.email,
        username: def.username,
        passwordHash: hashPassword(adminPassword),
        fullName: def.fullName,
        status: ActiveStatus.ACTIVE,
      },
    });
    await assignRole(tUser.id, RoleType.TEACHER);
    await prisma.schoolMembership.upsert({
      where: {
        userId_schoolId_roleType: {
          userId: tUser.id,
          schoolId: sdSchool.id,
          roleType: RoleType.TEACHER,
        },
      },
      update: { status: ActiveStatus.ACTIVE },
      create: {
        userId: tUser.id,
        schoolId: sdSchool.id,
        roleType: RoleType.TEACHER,
        status: ActiveStatus.ACTIVE,
      },
    });

    const tProfile = await prisma.teacher.upsert({
      where: { userId: tUser.id },
      update: {
        schoolId: sdSchool.id,
        nip: def.nip,
        specialty: def.specialty,
        status: ActiveStatus.ACTIVE,
      },
      create: {
        userId: tUser.id,
        schoolId: sdSchool.id,
        nip: def.nip,
        specialty: def.specialty,
        status: ActiveStatus.ACTIVE,
      },
    });

    await prisma.accountAccessCode.upsert({
      where: { userId: tUser.id },
      update: { schoolId: sdSchool.id },
      create: { userId: tUser.id, code: def.code, schoolId: sdSchool.id },
    });

    const existingClass = await prisma.class.findFirst({
      where: { schoolId: sdSchool.id, name: def.className },
    });
    const sdClass = existingClass
      ? await prisma.class.update({
          where: { id: existingClass.id },
          data: {
            teacherId: tProfile.id,
            level: def.level,
            status: ActiveStatus.ACTIVE,
          },
        })
      : await prisma.class.create({
          data: {
            schoolId: sdSchool.id,
            teacherId: tProfile.id,
            name: def.className,
            level: def.level,
            status: ActiveStatus.ACTIVE,
          },
        });

    const gradeTeachers = sdTeachersByGrade.get(def.grade) ?? [];
    gradeTeachers.push({ teacherId: tProfile.id, subjectCodes: def.subjectCodes });
    sdTeachersByGrade.set(def.grade, gradeTeachers);

    const gradeClasses = sdClassesByGrade.get(def.grade) ?? [];
    gradeClasses.push({ id: sdClass.id, name: sdClass.name });
    sdClassesByGrade.set(def.grade, gradeClasses);

    // 3. 20 Siswa per kelas (total 240 siswa SD)
    const studentCount = await prisma.student.count({
      where: { schoolId: sdSchool.id, classId: sdClass.id },
    });
    if (studentCount < 20) {
      const studentsToCreate = [];
      for (let num = 1; num <= 20; num += 1) {
        const padded = String(num).padStart(2, '0');
        const studentNumber = `K${def.grade}${def.section}-${padded}`;
        const exists = await prisma.student.findFirst({
          where: { schoolId: sdSchool.id, classId: sdClass.id, studentNumber },
          select: { id: true },
        });
        if (exists) continue;

        const isMale = num % 2 === 1;
        const pool = isMale ? sdFirstNamesMale : sdFirstNamesFemale;
        const firstName = pool[(i * 7 + num - 1) % pool.length];
        const lastName = sdLastNames[(i * 5 + num + def.grade) % sdLastNames.length];
        studentsToCreate.push({
          schoolId: sdSchool.id,
          classId: sdClass.id,
          fullName: `${firstName} ${lastName}`,
          nickname: firstName,
          studentNumber,
          gender: isMale ? 'L' : 'P',
          status: ActiveStatus.ACTIVE,
        });
      }
      if (studentsToCreate.length > 0) {
        await prisma.student.createMany({ data: studentsToCreate });
      }
    }
  }

  // Assign TeacherSubject & TeacherClass (guru kelas A & B saling mengajar mapel di kedua kelas paralel)
  for (let grade = 1; grade <= 6; grade += 1) {
    const teachersInGrade = sdTeachersByGrade.get(grade) ?? [];
    const classesInGrade = sdClassesByGrade.get(grade) ?? [];

    for (const tInfo of teachersInGrade) {
      for (const code of tInfo.subjectCodes) {
        const subjectId = sdSubjectMap.get(code);
        if (subjectId) {
          await prisma.teacherSubject.upsert({
            where: {
              teacherId_subjectId: {
                teacherId: tInfo.teacherId,
                subjectId,
              },
            },
            update: {},
            create: {
              teacherId: tInfo.teacherId,
              subjectId,
            },
          });
        }
      }

      for (const cls of classesInGrade) {
        await prisma.teacherClass.upsert({
          where: {
            teacherId_classId: {
              teacherId: tInfo.teacherId,
              classId: cls.id,
            },
          },
          update: {},
          create: {
            teacherId: tInfo.teacherId,
            classId: cls.id,
          },
        });
      }
    }
  }

  console.log('Seed TIRTANUSA selesai: roles, Root, TK Al Kautsar (20 siswa), SD Negeri Pajang 3 Surakarta (12 guru, 6 mapel, 12 kelas, 240 siswa), dan 7 game awal siap.');
}

main()
  .catch((error) => {
    console.error('Seed gagal:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
