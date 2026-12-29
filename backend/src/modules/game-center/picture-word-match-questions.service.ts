import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ActiveStatus, PictureWordMatchQuestion, RoleType } from '@prisma/client';
import { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { KioskContextData } from '../../common/decorators/kiosk-context.decorator.js';
import { buildSchoolWhereFilter, resolveScopedSchoolId } from '../../common/utils/tenant.util.js';
import { PrismaService } from '../../database/prisma.service.js';
import {
  CreatePictureWordMatchQuestionDto,
  ListPictureWordMatchQuestionsQueryDto,
  UpdatePictureWordMatchQuestionDto,
} from './dto/picture-word-match-questions.dto.js';

@Injectable()
export class PictureWordMatchQuestionsService {
  constructor(private readonly prisma: PrismaService) {}

  private isRoot(user: CurrentUserData): boolean {
    return Boolean(user.roles?.includes(RoleType.ROOT));
  }

  private isTeacherOnly(user: CurrentUserData): boolean {
    return (
      Boolean(user.roles?.includes(RoleType.TEACHER)) &&
      !user.roles?.includes(RoleType.ROOT) &&
      !user.roles?.includes(RoleType.SCHOOL_ADMIN)
    );
  }

  private assertSafeImageUrl(rawUrl: string): string {
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      throw new BadRequestException('URL gambar wajib diisi');
    }
    const lower = trimmed.toLowerCase();
    if (
      lower.startsWith('javascript:') ||
      lower.startsWith('vbscript:') ||
      lower.startsWith('data:') ||
      trimmed.includes('..')
    ) {
      throw new BadRequestException('URL gambar tidak aman atau format tidak didukung');
    }
    if (
      !lower.startsWith('http://') &&
      !lower.startsWith('https://') &&
      !trimmed.startsWith('/uploads/') &&
      !trimmed.startsWith('animals/')
    ) {
      throw new BadRequestException(
        'URL gambar harus berupa URL unggahan (/uploads/...) atau alamat HTTP/HTTPS yang valid',
      );
    }
    return trimmed;
  }

  private assertNonEmptyText(value: string, label: string): string {
    const trimmed = value.trim();
    if (!trimmed) {
      throw new BadRequestException(`${label} wajib diisi`);
    }
    return trimmed;
  }

  private assertQuestionAccess(
    existing: PictureWordMatchQuestion | null,
    user: CurrentUserData,
  ): asserts existing is PictureWordMatchQuestion {
    if (!existing) {
      throw new NotFoundException('Soal Picture Word Match tidak ditemukan');
    }

    if (this.isRoot(user)) {
      return;
    }

    if (!user.schoolId || existing.schoolId !== user.schoolId) {
      throw new NotFoundException('Soal Picture Word Match tidak ditemukan');
    }

    if (this.isTeacherOnly(user) && existing.ownerUserId !== user.id) {
      throw new ForbiddenException('Anda tidak memiliki izin mengakses soal milik guru lain');
    }
  }

  async listForEditor(
    user: CurrentUserData,
    query: ListPictureWordMatchQuestionsQueryDto,
  ) {
    const isRoot = this.isRoot(user);
    const isTeacherOnly = this.isTeacherOnly(user);

    if (isTeacherOnly && query.ownerUserId && query.ownerUserId !== user.id) {
      throw new ForbiddenException('Guru hanya dapat melihat soal miliknya sendiri');
    }

    const schoolFilter = isRoot
      ? query.schoolId
        ? { schoolId: query.schoolId }
        : {}
      : buildSchoolWhereFilter(user);

    const ownerFilter = isTeacherOnly
      ? { ownerUserId: user.id }
      : query.ownerUserId
        ? { ownerUserId: query.ownerUserId }
        : {};

    return this.prisma.pictureWordMatchQuestion.findMany({
      where: {
        ...schoolFilter,
        ...ownerFilter,
        ...(query.category ? { category: query.category } : {}),
        ...(query.status ? { status: query.status } : {}),
      },
      include: {
        owner: { select: { id: true, fullName: true } },
        school: { select: { id: true, name: true, code: true } },
      },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async create(dto: CreatePictureWordMatchQuestionDto, user: CurrentUserData) {
    const isTeacherOnly = this.isTeacherOnly(user);

    if (isTeacherOnly && dto.ownerUserId && dto.ownerUserId !== user.id) {
      throw new ForbiddenException('Guru tidak dapat menetapkan pemilik soal ke akun lain');
    }

    const schoolId = resolveScopedSchoolId(user, dto.schoolId);

    const school = await this.prisma.school.findFirst({
      where: { id: schoolId, deletedAt: null },
      select: { id: true },
    });
    if (!school) {
      throw new NotFoundException('Sekolah tidak ditemukan');
    }

    const targetOwnerId = isTeacherOnly
      ? user.id
      : dto.ownerUserId?.trim() || user.id;

    if (targetOwnerId !== user.id) {
      const targetTeacher = await this.prisma.user.findFirst({
        where: {
          id: targetOwnerId,
          deletedAt: null,
          status: ActiveStatus.ACTIVE,
          teacherProfile: {
            is: { schoolId, status: ActiveStatus.ACTIVE },
          },
          memberships: {
            some: {
              schoolId,
              roleType: RoleType.TEACHER,
              status: ActiveStatus.ACTIVE,
            },
          },
        },
        select: { id: true },
      });

      if (!targetTeacher) {
        throw new BadRequestException(
          'Pemilik soal harus merupakan akun guru aktif yang terdaftar pada sekolah ini',
        );
      }
    }

    return this.prisma.pictureWordMatchQuestion.create({
      data: {
        schoolId,
        ownerUserId: targetOwnerId,
        category: dto.category,
        word: this.assertNonEmptyText(dto.word, 'Kata bahasa Inggris'),
        translation: this.assertNonEmptyText(dto.translation, 'Terjemahan bahasa Indonesia'),
        imageUrl: this.assertSafeImageUrl(dto.imageUrl),
        sortOrder: dto.sortOrder ?? 0,
        status: dto.status ?? ActiveStatus.ACTIVE,
      },
      include: {
        owner: { select: { id: true, fullName: true } },
        school: { select: { id: true, name: true, code: true } },
      },
    });
  }

  async update(
    id: string,
    dto: UpdatePictureWordMatchQuestionDto,
    user: CurrentUserData,
  ) {
    const existing = await this.prisma.pictureWordMatchQuestion.findUnique({
      where: { id },
    });
    this.assertQuestionAccess(existing, user);

    return this.prisma.pictureWordMatchQuestion.update({
      where: { id: existing.id },
      data: {
        ...(dto.category !== undefined ? { category: dto.category } : {}),
        ...(dto.word !== undefined
          ? { word: this.assertNonEmptyText(dto.word, 'Kata bahasa Inggris') }
          : {}),
        ...(dto.translation !== undefined
          ? {
              translation: this.assertNonEmptyText(
                dto.translation,
                'Terjemahan bahasa Indonesia',
              ),
            }
          : {}),
        ...(dto.imageUrl !== undefined
          ? { imageUrl: this.assertSafeImageUrl(dto.imageUrl) }
          : {}),
        ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
        ...(dto.status !== undefined ? { status: dto.status } : {}),
      },
      include: {
        owner: { select: { id: true, fullName: true } },
        school: { select: { id: true, name: true, code: true } },
      },
    });
  }

  async remove(id: string, user: CurrentUserData) {
    const existing = await this.prisma.pictureWordMatchQuestion.findUnique({
      where: { id },
    });
    this.assertQuestionAccess(existing, user);

    await this.prisma.pictureWordMatchQuestion.delete({
      where: { id: existing.id },
    });

    return { deleted: true, id: existing.id };
  }

  async findActiveForKiosk(kiosk: KioskContextData) {
    const questions = await this.prisma.pictureWordMatchQuestion.findMany({
      where: {
        schoolId: kiosk.schoolId,
        ownerUserId: kiosk.ownerUserId,
        status: ActiveStatus.ACTIVE,
      },
      select: {
        id: true,
        category: true,
        word: true,
        translation: true,
        imageUrl: true,
        sortOrder: true,
      },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });

    return {
      gameSlug: 'picture-word-match',
      ownerUserId: kiosk.ownerUserId,
      ownerName: kiosk.ownerName,
      schoolId: kiosk.schoolId,
      total: questions.length,
      questions,
    };
  }
}
