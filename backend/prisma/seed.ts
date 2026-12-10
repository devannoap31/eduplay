import 'dotenv/config';
import { randomBytes, scryptSync } from 'node:crypto';
import { ActiveStatus, EducationStage, PrismaClient, RoleType } from '@prisma/client';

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
    update: { name: 'TK Al Kautsar', stage: EducationStage.TK, status: ActiveStatus.ACTIVE },
    create: {
      code: 'TK-ALKAUTSAR',
      name: 'TK Al Kautsar',
      address: 'Mitra Percontohan TIRTANUSA',
      stage: EducationStage.TK,
      status: ActiveStatus.ACTIVE,
    },
  });

  for (const moduleCode of DEFAULT_MODULES) {
    await prisma.schoolModule.upsert({
      where: { schoolId_moduleCode: { schoolId: school.id, moduleCode } },
      update: { isEnabled: true },
      create: { schoolId: school.id, moduleCode, isEnabled: true },
    });
  }

  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin.alkautsar@tirtanusa.local';
  const adminPassword = process.env.SEED_DEMO_PASSWORD || 'TirtanusaDemo123!';

  const schoolAdmin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { fullName: 'Admin TK Al Kautsar', status: ActiveStatus.ACTIVE },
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

  const teacherEmail = process.env.SEED_TEACHER_EMAIL || 'guru.alkautsar@tirtanusa.local';
  const teacherUser = await prisma.user.upsert({
    where: { email: teacherEmail },
    update: { fullName: 'Ibu Guru Melati', status: ActiveStatus.ACTIVE },
    create: {
      email: teacherEmail,
      username: 'guru_alkautsar',
      passwordHash: hashPassword(adminPassword),
      fullName: 'Ibu Guru Melati',
      status: ActiveStatus.ACTIVE,
    },
  });
  await assignRole(teacherUser.id, RoleType.TEACHER);
  await prisma.schoolMembership.upsert({
    where: {
      userId_schoolId_roleType: {
        userId: teacherUser.id,
        schoolId: school.id,
        roleType: RoleType.TEACHER,
      },
    },
    update: { status: ActiveStatus.ACTIVE },
    create: {
      userId: teacherUser.id,
      schoolId: school.id,
      roleType: RoleType.TEACHER,
      status: ActiveStatus.ACTIVE,
    },
  });

  const teacherProfile = await prisma.teacher.upsert({
    where: { userId: teacherUser.id },
    update: { schoolId: school.id, status: ActiveStatus.ACTIVE },
    create: {
      userId: teacherUser.id,
      schoolId: school.id,
      specialty: 'Pendidikan Anak Usia Dini',
      status: ActiveStatus.ACTIVE,
    },
  });

  const existingClass = await prisma.class.findFirst({
    where: { schoolId: school.id, name: 'TK B Melati' },
  });
  if (!existingClass) {
    await prisma.class.create({
      data: {
        schoolId: school.id,
        teacherId: teacherProfile.id,
        name: 'TK B Melati',
        level: 'TK B',
        academicYear: '2026/2027',
        status: ActiveStatus.ACTIVE,
      },
    });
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
      slug: 'math-quest',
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

  console.log('Seed TIRTANUSA selesai: roles, Root, TK Al Kautsar, guru, kelas, 3 mapel, dan 7 game awal siap.');
}

main()
  .catch((error) => {
    console.error('Seed gagal:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
