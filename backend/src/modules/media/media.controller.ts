import { mkdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { RoleType } from '@prisma/client';
import { diskStorage } from 'multer';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { RequireModule } from '../../common/decorators/require-module.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { ModuleGuard } from '../../common/guards/module.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { TenantGuard } from '../../common/guards/tenant.guard.js';
import { MediaService, type UploadedFilePayload } from './media.service.js';

const UPLOAD_DIR = join(process.cwd(), 'uploads');
const ALLOWED_MIME_PREFIXES = ['image/', 'audio/', 'video/', 'application/pdf'];

@Controller('media')
@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard, ModuleGuard)
@RequireModule('M05')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Get()
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  list(@CurrentUser() user: CurrentUserData) {
    return this.mediaService.listAssets(user);
  }

  @Post('upload')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          mkdirSync(UPLOAD_DIR, { recursive: true });
          cb(null, UPLOAD_DIR);
        },
        filename: (_req, file, cb) => {
          const safeExt = extname(file.originalname || '').toLowerCase();
          cb(null, `${randomUUID()}${safeExt}`);
        },
      }),
      limits: { fileSize: 10 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        const allowed = ALLOWED_MIME_PREFIXES.some((prefix) =>
          file.mimetype.startsWith(prefix),
        );
        if (!allowed) {
          cb(new BadRequestException('Format file tidak didukung (hanya gambar/audio/video/PDF)'), false);
          return;
        }
        cb(null, true);
      },
    }),
  )
  upload(
    @UploadedFile() file: UploadedFilePayload | undefined,
    @CurrentUser() user: CurrentUserData,
    @Body('schoolId') schoolId?: string,
  ) {
    return this.mediaService.saveUploadedAsset(file, user, schoolId);
  }
}
