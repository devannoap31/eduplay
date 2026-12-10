import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RoleType } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service.js';
import { CurrentUserData } from '../decorators/current-user.decorator.js';
import { MODULE_CODE_KEY } from '../decorators/require-module.decorator.js';

/**
 * Blocks access when a module has been disabled for the user's school.
 */
@Injectable()
export class ModuleGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const moduleCode = this.reflector.getAllAndOverride<string>(MODULE_CODE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!moduleCode) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user: CurrentUserData | undefined = request.user;

    if (user?.roles?.includes(RoleType.ROOT)) {
      return true;
    }

    const schoolId: string | undefined = user?.schoolId ?? request.params?.schoolId;
    if (!schoolId) {
      throw new ForbiddenException('Sekolah tidak teridentifikasi untuk validasi modul');
    }

    const record = await this.prisma.schoolModule.findUnique({
      where: {
        schoolId_moduleCode: {
          schoolId,
          moduleCode,
        },
      },
    });

    if (record && !record.isEnabled) {
      throw new ForbiddenException(`Modul ${moduleCode} sedang dinonaktifkan untuk sekolah ini`);
    }

    return true;
  }
}
