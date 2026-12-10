import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { RoleType } from '@prisma/client';
import { CurrentUserData } from '../decorators/current-user.decorator.js';

/**
 * Enforces school-level tenant isolation for non-ROOT users.
 * ROOT may access any school; other roles may only access their own schoolId.
 */
@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user: CurrentUserData | undefined = request.user;

    if (!user) {
      throw new ForbiddenException('Konteks pengguna tidak ditemukan');
    }

    if (user.roles?.includes(RoleType.ROOT)) {
      return true;
    }

    if (!user.schoolId) {
      throw new ForbiddenException('Pengguna tidak terhubung ke sekolah mana pun');
    }

    const targetSchoolId: string | undefined =
      request.params?.schoolId ??
      request.body?.schoolId ??
      request.query?.schoolId;

    if (targetSchoolId && targetSchoolId !== user.schoolId) {
      throw new ForbiddenException('Akses lintas sekolah ditolak');
    }

    return true;
  }
}
