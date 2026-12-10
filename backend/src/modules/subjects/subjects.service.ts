import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { ActiveStatus, EducationStage } from '@prisma/client';
import { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { buildSchoolWhereFilter, resolveScopedSchoolId } from '../../common/utils/tenant.util.js';
import { PrismaService } from '../../database/prisma.service.js';
import { CreateSubjectDto, UpdateSubjectDto } from './dto/subjects.dto.js';

@Injectable()
export class SubjectsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(user: CurrentUserData) {
    return this.prisma.subject.findMany({
      where: buildSchoolWhereFilter(user),
      orderBy: { name: 'asc' },
    });
  }

  async create(dto: CreateSubjectDto, user: CurrentUserData) {
    const schoolId = resolveScopedSchoolId(user, dto.schoolId);

    const existing = await this.prisma.subject.findUnique({
      where: { schoolId_code: { schoolId, code: dto.code } },
    });

    if (existing) {
      throw new ConflictException(`Kode mapel "${dto.code}" sudah ada di sekolah ini`);
    }

    return this.prisma.subject.create({
      data: {
        schoolId,
        code: dto.code,
        name: dto.name,
        description: dto.description,
        stage: dto.stage ?? EducationStage.TK,
        status: ActiveStatus.ACTIVE,
      },
    });
  }

  async update(id: string, dto: UpdateSubjectDto, user: CurrentUserData) {
    const existing = await this.prisma.subject.findFirst({
      where: { id, ...buildSchoolWhereFilter(user) },
    });

    if (!existing) {
      throw new NotFoundException('Mata pelajaran tidak ditemukan');
    }

    return this.prisma.subject.update({
      where: { id },
      data: dto,
    });
  }
}
