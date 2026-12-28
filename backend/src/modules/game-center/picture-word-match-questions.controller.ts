import { mkdirSync } from 'node:fs';
import { open, unlink } from 'node:fs/promises';
import { basename, extname, join, resolve, sep } from 'node:path';
import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  Query,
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
import { MediaService, type UploadedFilePayload } from '../media/media.service.js';
import {
  CreatePictureWordMatchQuestionDto,
  ListPictureWordMatchQuestionsQueryDto,
  UpdatePictureWordMatchQuestionDto,
} from './dto/picture-word-match-questions.dto.js';
import { PictureWordMatchQuestionsService } from './picture-word-match-questions.service.js';

const UPLOAD_DIR = join(process.cwd(), 'uploads');
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/webp',
  'image/png',
  'image/jpeg',
  'image/jpg',
]);
const ALLOWED_IMAGE_EXTENSIONS = new Set(['.webp', '.png', '.jpg', '.jpeg']);

type SupportedImageFormat = 'webp' | 'png' | 'jpeg';

function mapExtToImageFormat(ext: string): SupportedImageFormat | null {
  if (ext === '.webp') return 'webp';
  if (ext === '.png') return 'png';
  if (ext === '.jpg' || ext === '.jpeg') return 'jpeg';
  return null;
}

function mapMimeToImageFormat(mime: string): SupportedImageFormat | null {
  if (mime === 'image/webp') return 'webp';
  if (mime === 'image/png') return 'png';
  if (mime === 'image/jpeg' || mime === 'image/jpg') return 'jpeg';
  return null;
}

function detectImageFormatFromMagicBytes(
  header: Buffer,
  bytesRead: number,
): SupportedImageFormat | null {
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytesRead >= 8 &&
    header[0] === 0x89 &&
    header[1] === 0x50 &&
    header[2] === 0x4e &&
    header[3] === 0x47 &&
    header[4] === 0x0d &&
    header[5] === 0x0a &&
    header[6] === 0x1a &&
    header[7] === 0x0a
  ) {
    return 'png';
  }

  // JPEG: FF D8 FF
  if (
    bytesRead >= 3 &&
    header[0] === 0xff &&
    header[1] === 0xd8 &&
    header[2] === 0xff
  ) {
    return 'jpeg';
  }

  // WebP: "RIFF" + 4 bytes + "WEBP"
  if (
    bytesRead >= 12 &&
    header.toString('ascii', 0, 4) === 'RIFF' &&
    header.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'webp';
  }

  return null;
}

type UploadedImageFile = UploadedFilePayload & { path?: string };

@Controller('game-questions/picture-word-match')
@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard, ModuleGuard)
@RequireModule('M13')
@Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
export class PictureWordMatchQuestionsController {
  constructor(
    private readonly pwmQuestionsService: PictureWordMatchQuestionsService,
    private readonly mediaService: MediaService,
  ) {}

  private resolveSafeUploadPath(file: UploadedImageFile | undefined): string | null {
    if (!file?.filename) {
      return null;
    }
    const safeFilename = basename(file.filename);
    if (!safeFilename || safeFilename !== file.filename || safeFilename.includes('..')) {
      return null;
    }
    const resolvedDir = resolve(UPLOAD_DIR);
    const resolvedTarget = resolve(resolvedDir, safeFilename);
    if (!resolvedTarget.startsWith(`${resolvedDir}${sep}`)) {
      return null;
    }
    return resolvedTarget;
  }

  private async safeCleanupUploadedFile(file: UploadedImageFile | undefined): Promise<void> {
    const targetPath = this.resolveSafeUploadPath(file);
    if (!targetPath) {
      return;
    }
    try {
      await unlink(targetPath);
    } catch {
      // Ignore missing or already-removed file cleanup errors
    }
  }

  private async assertValidUploadedImageContent(
    file: UploadedImageFile | undefined,
  ): Promise<void> {
    if (!file) {
      throw new BadRequestException('File gambar wajib diunggah');
    }

    const ext = extname(file.originalname || '').toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();
    const expectedByExt = mapExtToImageFormat(ext);
    const expectedByMime = mapMimeToImageFormat(mime);

    if (!expectedByExt || !expectedByMime || expectedByExt !== expectedByMime) {
      throw new BadRequestException(
        'Format gambar tidak sesuai (hanya mendukung WebP, PNG, atau JPEG)',
      );
    }

    const targetPath = this.resolveSafeUploadPath(file);
    if (!targetPath) {
      throw new BadRequestException('Lokasi file unggahan tidak valid');
    }

    const header = Buffer.alloc(16);
    let bytesRead = 0;
    const handle = await open(targetPath, 'r');
    try {
      const result = await handle.read(header, 0, header.length, 0);
      bytesRead = result.bytesRead;
    } finally {
      await handle.close();
    }

    const detected = detectImageFormatFromMagicBytes(header, bytesRead);
    if (!detected || detected !== expectedByExt) {
      throw new BadRequestException(
        'Isi file gambar tidak valid atau rusak (magic bytes tidak sesuai WebP/PNG/JPEG)',
      );
    }
  }

  @Get()
  list(
    @CurrentUser() user: CurrentUserData,
    @Query() query: ListPictureWordMatchQuestionsQueryDto,
  ) {
    return this.pwmQuestionsService.listForEditor(user, query);
  }

  @Post()
  create(
    @Body() dto: CreatePictureWordMatchQuestionDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.pwmQuestionsService.create(dto, user);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdatePictureWordMatchQuestionDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.pwmQuestionsService.update(id, dto, user);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: CurrentUserData) {
    return this.pwmQuestionsService.remove(id, user);
  }

  @Post('upload-image')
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
      limits: { fileSize: MAX_IMAGE_SIZE_BYTES },
      fileFilter: (_req, file, cb) => {
        const rawName = (file.originalname || '').trim();
        const ext = extname(rawName).toLowerCase();
        const mime = (file.mimetype || '').toLowerCase();
        const extFormat = mapExtToImageFormat(ext);
        const mimeFormat = mapMimeToImageFormat(mime);

        if (!rawName || rawName.length > 180 || rawName.includes('..')) {
          cb(new BadRequestException('Nama file gambar tidak valid'), false);
          return;
        }
        if (
          !ALLOWED_IMAGE_MIME_TYPES.has(mime) ||
          !ALLOWED_IMAGE_EXTENSIONS.has(ext) ||
          !extFormat ||
          extFormat !== mimeFormat
        ) {
          cb(
            new BadRequestException(
              'Format gambar tidak didukung (gunakan .webp, .png, .jpg, atau .jpeg)',
            ),
            false,
          );
          return;
        }
        cb(null, true);
      },
    }),
  )
  async uploadImage(
    @UploadedFile() file: UploadedImageFile | undefined,
    @CurrentUser() user: CurrentUserData,
    @Body('schoolId') schoolId?: string,
  ) {
    try {
      if (!user.roles?.includes(RoleType.ROOT) && schoolId && schoolId !== user.schoolId) {
        throw new ForbiddenException('Akses lintas sekolah ditolak');
      }
      await this.assertValidUploadedImageContent(file);
      return await this.mediaService.saveUploadedAsset(file, user, schoolId);
    } catch (error) {
      await this.safeCleanupUploadedFile(file);
      throw error;
    }
  }
}
