import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ActiveStatus, EducationStage, RoleType } from '@prisma/client';
import { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { hashPassword } from '../../common/utils/crypto.util.js';
import { PrismaService } from '../../database/prisma.service.js';
import {
  CreateSchoolAdminDto,
  CreateSchoolDto,
  UpdateSchoolDto,
} from './dto/schools.dto.js';

const DEFAULT_SCHOOL_MODULES = ['M04', 'M05', 'M07', 'M08', 'M09', 'M10', 'M11', 'M12'];

@Injectable()
export class SchoolsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(user: CurrentUserData) {
    const isRoot = user.roles?.includes(RoleType.ROOT);

    return this.prisma.school.findMany({
      where: {
        deletedAt: null,
        ...(isRoot ? {} : { id: user.schoolId ?? '__none__' }),
      },
      include: {
        schoolModules: {
          orderBy: { moduleCode: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const school = await this.prisma.school.findFirst({
      where: { id, deletedAt: null },
      include: {
        schoolModules: {
          orderBy: { moduleCode: 'asc' },
        },
      },
    });

    if (!school) {
      throw new NotFoundException('Sekolah tidak ditemukan');
    }

    return school;
  }

  async create(dto: CreateSchoolDto, actorId: string) {
    const existing = await this.prisma.school.findUnique({
      where: { code: dto.code },
    });

    if (existing) {
      throw new ConflictException(`Kode sekolah "${dto.code}" sudah terdaftar`);
    }

    const school = await this.prisma.school.create({
      data: {
        code: dto.code,
        name: dto.name,
        address: dto.address,
        phone: dto.phone,
        email: dto.email,
        stage: dto.stage ?? EducationStage.TK,
        status: ActiveStatus.ACTIVE,
        schoolModules: {
          create: DEFAULT_SCHOOL_MODULES.map((moduleCode) => ({
            moduleCode,
            isEnabled: true,
          })),
        },
      },
      include: {
        schoolModules: {
          orderBy: { moduleCode: 'asc' },
        },
      },
    });

    await this.prisma.auditLog.create({
      data: {
        schoolId: school.id,
        actorId,
        action: 'SCHOOL_CREATED',
        target: school.id,
        metadata: { code: school.code, name: school.name },
      },
    });

    return school;
  }

  async update(id: string, dto: UpdateSchoolDto, actorId: string) {
    await this.findOne(id);

    const updated = await this.prisma.school.update({
      where: { id },
      data: dto,
      include: {
        schoolModules: {
          orderBy: { moduleCode: 'asc' },
        },
      },
    });

    await this.prisma.auditLog.create({
      data: {
        schoolId: id,
        actorId,
        action: 'SCHOOL_UPDATED',
        target: id,
        metadata: { ...dto },
      },
    });

    return updated;
  }

  async updateStatus(id: string, status: ActiveStatus, actorId: string) {
    await this.findOne(id);

    const updated = await this.prisma.school.update({
      where: { id },
      data: { status },
    });

    await this.prisma.auditLog.create({
      data: {
        schoolId: id,
        actorId,
        action: 'SCHOOL_STATUS_UPDATED',
        target: id,
        metadata: { status },
      },
    });

    return updated;
  }

  async createSchoolAdmin(
    schoolId: string,
    dto: CreateSchoolAdminDto,
    actorId: string,
  ) {
    await this.findOne(schoolId);

    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existingUser) {
      throw new ConflictException(`Email "${dto.email}" sudah terdaftar`);
    }

    const created = await this.prisma.$transaction(async (tx) => {
      const adminRole = await tx.role.findUniqueOrThrow({
        where: { name: RoleType.SCHOOL_ADMIN },
      });

      const user = await tx.user.create({
        data: {
          email: dto.email,
          passwordHash: hashPassword(dto.password),
          fullName: dto.fullName,
          status: ActiveStatus.ACTIVE,
        },
      });

      await tx.userRole.create({
        data: {
          userId: user.id,
          roleId: adminRole.id,
        },
      });

      await tx.schoolMembership.create({
        data: {
          userId: user.id,
          schoolId,
          roleType: RoleType.SCHOOL_ADMIN,
          status: ActiveStatus.ACTIVE,
        },
      });

      await tx.auditLog.create({
        data: {
          schoolId,
          actorId,
          action: 'SCHOOL_ADMIN_CREATED',
          target: user.id,
          metadata: { email: user.email, fullName: user.fullName },
        },
      });

      return {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        schoolId,
        role: RoleType.SCHOOL_ADMIN,
      };
    });

    return created;
  }
}
