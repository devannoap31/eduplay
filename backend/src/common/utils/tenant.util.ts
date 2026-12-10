import { BadRequestException } from '@nestjs/common';
import { RoleType } from '@prisma/client';
import { CurrentUserData } from '../decorators/current-user.decorator.js';

export function resolveScopedSchoolId(
  user: CurrentUserData,
  requestedSchoolId?: string,
): string {
  if (user.roles?.includes(RoleType.ROOT)) {
    if (!requestedSchoolId) {
      throw new BadRequestException('schoolId wajib diisi untuk pengguna ROOT');
    }
    return requestedSchoolId;
  }

  if (!user.schoolId) {
    throw new BadRequestException('Pengguna tidak terhubung ke sekolah mana pun');
  }

  return user.schoolId;
}

export function buildSchoolWhereFilter(user: CurrentUserData): { schoolId?: string } {
  if (user.roles?.includes(RoleType.ROOT)) {
    return {};
  }
  return { schoolId: user.schoolId ?? '__none__' };
}
