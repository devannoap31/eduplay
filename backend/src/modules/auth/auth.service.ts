import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ActiveStatus, RoleType } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service.js';
import {
  generateRandomToken,
  hashPassword,
  hashToken,
  verifyPassword,
} from '../../common/utils/crypto.util.js';
import { evaluateSchoolSubscription } from '../../common/utils/subscription.util.js';
import { LoginDto, StudentQuickAccessLoginDto, UpdateProfileDto } from './dto/auth.dto.js';

const REFRESH_TOKEN_TTL_DAYS = 7;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) { }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: dto.identifier }, { username: dto.identifier }],
        deletedAt: null,
      },
      include: {
        userRoles: { include: { role: true } },
        memberships: {
          where: { status: ActiveStatus.ACTIVE },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!user || !user.passwordHash || !verifyPassword(dto.password, user.passwordHash)) {
      throw new UnauthorizedException('Email/username atau password salah');
    }

    if (user.status !== ActiveStatus.ACTIVE) {
      throw new UnauthorizedException('Akun pengguna tidak aktif');
    }

    const roles = user.userRoles.map((ur) => ur.role.name);
    const primarySchoolId = user.memberships[0]?.schoolId;

    if (!roles.includes(RoleType.ROOT) && primarySchoolId) {
      const ctx = await this.getSchoolContext(primarySchoolId);
      if (ctx?.schoolStatus && ctx.schoolStatus !== ActiveStatus.ACTIVE) {
        throw new ForbiddenException(
          'Sekolah sedang dinonaktifkan. Hubungi administrator TIRTANUSA untuk mengaktifkan kembali.',
        );
      }
      if (ctx?.subscription.status === 'EXPIRED') {
        throw new ForbiddenException(
          'Masa aktif sekolah dan masa tenggang 5 hari telah berakhir. Hubungi administrator TIRTANUSA untuk memperpanjang.',
        );
      }
    }

    return this.issueTokens(user.id, user.email ?? undefined, user.fullName, roles, primarySchoolId);
  }

  async refresh(rawRefreshToken: string) {
    const tokenHash = hashToken(rawRefreshToken);
    const existing = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: {
        user: {
          include: {
            userRoles: { include: { role: true } },
            memberships: {
              where: { status: ActiveStatus.ACTIVE },
              orderBy: { createdAt: 'asc' },
            },
          },
        },
      },
    });

    if (
      !existing ||
      existing.revokedAt !== null ||
      existing.expiresAt <= new Date() ||
      existing.user.status !== ActiveStatus.ACTIVE
    ) {
      throw new UnauthorizedException('Refresh token tidak valid atau sudah kedaluwarsa');
    }

    await this.prisma.refreshToken.update({
      where: { id: existing.id },
      data: { revokedAt: new Date() },
    });

    const roles = existing.user.userRoles.map((ur) => ur.role.name);
    const primarySchoolId = existing.user.memberships[0]?.schoolId;

    if (!roles.includes(RoleType.ROOT) && primarySchoolId) {
      const ctx = await this.getSchoolContext(primarySchoolId);
      if (ctx?.schoolStatus && ctx.schoolStatus !== ActiveStatus.ACTIVE) {
        throw new ForbiddenException(
          'Sekolah sedang dinonaktifkan. Hubungi administrator TIRTANUSA untuk mengaktifkan kembali.',
        );
      }
    }

    return this.issueTokens(
      existing.user.id,
      existing.user.email ?? undefined,
      existing.user.fullName,
      roles,
      primarySchoolId,
    );
  }

  async logout(rawRefreshToken: string) {
    const tokenHash = hashToken(rawRefreshToken);
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { loggedOut: true };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: { include: { role: true } },
        memberships: {
          where: { status: ActiveStatus.ACTIVE },
          include: { school: true },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Pengguna tidak ditemukan');
    }

    const roles = user.userRoles.map((ur) => ur.role.name);
    const primarySchoolId = user.memberships[0]?.schoolId;
    const schoolContext = primarySchoolId ? await this.getSchoolContext(primarySchoolId) : null;

    if (
      !roles.includes(RoleType.ROOT) &&
      schoolContext?.schoolStatus &&
      schoolContext.schoolStatus !== ActiveStatus.ACTIVE
    ) {
      throw new ForbiddenException(
        'Sekolah sedang dinonaktifkan. Hubungi administrator TIRTANUSA untuk mengaktifkan kembali.',
      );
    }

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      fullName: user.fullName,
      roles,
      schoolId: primarySchoolId ?? null,
      schoolContext,
      schools: user.memberships.map((m) => ({
        schoolId: m.schoolId,
        schoolName: m.school.name,
        schoolCode: m.school.code,
        roleType: m.roleType,
        subscription: evaluateSchoolSubscription(m.school),
      })),
    };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Pengguna tidak ditemukan');
    }

    const updateData: { fullName?: string; email?: string; passwordHash?: string } = {};

    if (dto.fullName && dto.fullName.trim() !== user.fullName) {
      updateData.fullName = dto.fullName.trim();
    }

    if (dto.email) {
      const normalizedEmail = dto.email.trim().toLowerCase();
      if (normalizedEmail !== (user.email ?? '').toLowerCase()) {
        const existingEmail = await this.prisma.user.findUnique({
          where: { email: normalizedEmail },
        });
        if (existingEmail && existingEmail.id !== userId) {
          throw new ConflictException(`Email "${normalizedEmail}" sudah digunakan oleh akun lain`);
        }
        updateData.email = normalizedEmail;
      }
    }

    if (dto.newPassword) {
      if (!dto.currentPassword) {
        throw new BadRequestException('Password saat ini wajib diisi untuk mengganti password');
      }
      if (!user.passwordHash || !verifyPassword(dto.currentPassword, user.passwordHash)) {
        throw new UnauthorizedException('Password saat ini tidak sesuai');
      }
      updateData.passwordHash = hashPassword(dto.newPassword);
    }

    if (Object.keys(updateData).length === 0) {
      return this.getProfile(userId);
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    return this.getProfile(userId);
  }

  async getSchoolContext(schoolId: string) {
    const school = await this.prisma.school?.findUnique?.({
      where: { id: schoolId },
      include: {
        schoolModules: {
          where: { isEnabled: true },
          select: { moduleCode: true },
        },
        gameAccesses: {
          where: { isEnabled: false },
          select: { gameSlug: true },
        },
      },
    });
    if (!school) return null;

    return {
      schoolId: school.id,
      schoolName: school.name,
      schoolCode: school.code,
      schoolStage: school.stage,
      schoolStatus: school.status,
      subscription: evaluateSchoolSubscription(school),
      enabledModules: school.schoolModules.map((m) => m.moduleCode),
      disabledGameSlugs: school.gameAccesses?.map((g) => g.gameSlug) ?? [],
    };
  }

  async studentQuickAccessLogin(dto: StudentQuickAccessLoginDto) {
    const school = await this.prisma.school.findFirst({
      where: {
        code: dto.schoolCode.trim(),
        status: ActiveStatus.ACTIVE,
        deletedAt: null,
      },
    });

    if (!school) {
      throw new UnauthorizedException('Sekolah tidak ditemukan atau tidak aktif');
    }

    const accessRecord = await this.prisma.studentAccessCode.findUnique({
      where: { codeHash: hashToken(dto.code.trim().toUpperCase()) },
      include: {
        student: {
          include: {
            class: { select: { id: true, name: true, level: true } },
          },
        },
      },
    });

    if (
      !accessRecord ||
      accessRecord.status !== ActiveStatus.ACTIVE ||
      (accessRecord.expiresAt && accessRecord.expiresAt <= new Date()) ||
      accessRecord.student.schoolId !== school.id ||
      accessRecord.student.status !== ActiveStatus.ACTIVE
    ) {
      throw new UnauthorizedException('Kode akses siswa tidak valid atau sudah kedaluwarsa');
    }

    await this.prisma.studentAccessCode.update({
      where: { id: accessRecord.id },
      data: { lastUsedAt: new Date() },
    });

    const student = accessRecord.student;
    const accessToken = await this.jwtService.signAsync({
      sub: student.userId ?? student.id,
      studentId: student.id,
      roles: [RoleType.STUDENT],
      schoolId: school.id,
    });

    return {
      accessToken,
      student: {
        id: student.id,
        fullName: student.fullName,
        nickname: student.nickname,
        schoolId: school.id,
        schoolName: school.name,
        class: student.class,
      },
    };
  }

  async issueTokens(
    userId: string,
    email: string | undefined,
    fullName: string,
    roles: string[],
    schoolId?: string,
  ) {
    const accessToken = await this.jwtService.signAsync({
      sub: userId,
      email,
      roles,
      schoolId,
    });

    const refreshToken = generateRandomToken(48);
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);

    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash: hashToken(refreshToken),
        expiresAt,
      },
    });

    const schoolContext = schoolId ? await this.getSchoolContext(schoolId) : null;

    return {
      accessToken,
      refreshToken,
      user: {
        id: userId,
        email: email ?? null,
        fullName,
        roles,
        schoolId: schoolId ?? null,
        schoolContext,
      },
    };
  }
}
