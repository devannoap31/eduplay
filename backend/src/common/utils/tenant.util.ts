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

interface TeacherClassesShape {
  classes?: Array<{ id: string }>;
  teacherClasses?: Array<{ class: { id: string; status?: string } }>;
}

export function extractActiveTeacherClassIds(
  teacherProfile: TeacherClassesShape | null | undefined,
): string[] {
  if (!teacherProfile) return [];
  const ids = new Set<string>(teacherProfile.classes?.map((c) => c.id) ?? []);
  for (const tc of teacherProfile.teacherClasses ?? []) {
    if (!tc.class.status || tc.class.status === 'ACTIVE') {
      ids.add(tc.class.id);
    }
  }
  return Array.from(ids);
}
