import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { buildSchoolWhereFilter, resolveScopedSchoolId } from '../../common/utils/tenant.util.js';
import { PrismaService } from '../../database/prisma.service.js';

export interface UploadedFilePayload {
  originalname: string;
  mimetype: string;
  size: number;
  filename: string;
}

@Injectable()
export class MediaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  listAssets(user: CurrentUserData) {
    return this.prisma.mediaAsset.findMany({
      where: buildSchoolWhereFilter(user),
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async saveUploadedAsset(
    file: UploadedFilePayload | undefined,
    user: CurrentUserData,
    requestedSchoolId?: string,
  ) {
    if (!file) {
      throw new BadRequestException('File media wajib diunggah');
    }

    const schoolId = resolveScopedSchoolId(user, requestedSchoolId);
    const port = this.configService.get<number>('port') || 3000;
    const publicBase =
      process.env.PUBLIC_BACKEND_URL || `http://localhost:${port}`;
    const publicUrl = `${publicBase.replace(/\/+$/, '')}/uploads/${file.filename}`;

    return this.prisma.mediaAsset.create({
      data: {
        schoolId,
        uploadedBy: user.id,
        originalName: file.originalname,
        mimeType: file.mimetype,
        sizeBytes: file.size,
        storageKey: file.filename,
        publicUrl,
      },
    });
  }
}
