import { existsSync, mkdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { RoleType } from '@prisma/client';
import { MediaService } from '../media/media.service.js';
import { PictureWordMatchQuestionsController } from './picture-word-match-questions.controller.js';
import { PictureWordMatchQuestionsService } from './picture-word-match-questions.service.js';

const UPLOAD_DIR = join(process.cwd(), 'uploads');

const PNG_HEADER = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
const JPEG_HEADER = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
const WEBP_HEADER = Buffer.from([
  0x52, 0x49, 0x46, 0x46, // RIFF
  0x24, 0x00, 0x00, 0x00,
  0x57, 0x45, 0x42, 0x50, // WEBP
  0x56, 0x50, 0x38, 0x20,
]);

describe('PictureWordMatchQuestionsController uploadImage', () => {
  const tempFiles: string[] = [];

  function createTempUploadFile(filename: string, content: Buffer) {
    mkdirSync(UPLOAD_DIR, { recursive: true });
    const fullPath = join(UPLOAD_DIR, filename);
    writeFileSync(fullPath, content);
    tempFiles.push(fullPath);
    return fullPath;
  }

  afterEach(() => {
    while (tempFiles.length > 0) {
      const target = tempFiles.pop();
      if (target && existsSync(target)) {
        unlinkSync(target);
      }
    }
  });

  const teacherUser = {
    id: 'user-teacher-1',
    roles: [RoleType.TEACHER],
    schoolId: 'school-1',
  };

  const rootUser = {
    id: 'user-root-1',
    roles: [RoleType.ROOT],
  };

  it('accepts valid PNG, JPEG, and WebP magic bytes and keeps uploaded files on success', async () => {
    const saveUploadedAsset = vi.fn().mockResolvedValue({ publicUrl: '/uploads/ok.png' });
    const controller = new PictureWordMatchQuestionsController(
      {} as PictureWordMatchQuestionsService,
      { saveUploadedAsset } as unknown as MediaService,
    );

    const pngName = `${randomUUID()}.png`;
    const jpgName = `${randomUUID()}.jpg`;
    const webpName = `${randomUUID()}.webp`;

    const pngPath = createTempUploadFile(pngName, PNG_HEADER);
    const jpgPath = createTempUploadFile(jpgName, JPEG_HEADER);
    const webpPath = createTempUploadFile(webpName, WEBP_HEADER);

    await expect(
      controller.uploadImage(
        { originalname: 'cat.png', mimetype: 'image/png', size: PNG_HEADER.length, filename: pngName },
        teacherUser,
      ),
    ).resolves.toEqual({ publicUrl: '/uploads/ok.png' });

    await expect(
      controller.uploadImage(
        { originalname: 'dog.jpg', mimetype: 'image/jpeg', size: JPEG_HEADER.length, filename: jpgName },
        teacherUser,
      ),
    ).resolves.toEqual({ publicUrl: '/uploads/ok.png' });

    await expect(
      controller.uploadImage(
        { originalname: 'owl.webp', mimetype: 'image/webp', size: WEBP_HEADER.length, filename: webpName },
        teacherUser,
      ),
    ).resolves.toEqual({ publicUrl: '/uploads/ok.png' });

    expect(existsSync(pngPath)).toBe(true);
    expect(existsSync(jpgPath)).toBe(true);
    expect(existsSync(webpPath)).toBe(true);
    expect(saveUploadedAsset).toHaveBeenCalledTimes(3);
  });

  it('rejects non-image or spoofed SVG payload and cleans up the orphaned file', async () => {
    const saveUploadedAsset = vi.fn();
    const controller = new PictureWordMatchQuestionsController(
      {} as PictureWordMatchQuestionsService,
      { saveUploadedAsset } as unknown as MediaService,
    );

    const spoofedName = `${randomUUID()}.png`;
    const spoofedPath = createTempUploadFile(spoofedName, Buffer.from('<svg onload="alert(1)"></svg>'));

    await expect(
      controller.uploadImage(
        { originalname: 'evil.png', mimetype: 'image/png', size: 32, filename: spoofedName },
        teacherUser,
      ),
    ).rejects.toThrow(BadRequestException);

    expect(existsSync(spoofedPath)).toBe(false);
    expect(saveUploadedAsset).not.toHaveBeenCalled();
  });

  it('rejects format mismatch (JPEG bytes renamed to .webp) and removes the orphaned file', async () => {
    const saveUploadedAsset = vi.fn();
    const controller = new PictureWordMatchQuestionsController(
      {} as PictureWordMatchQuestionsService,
      { saveUploadedAsset } as unknown as MediaService,
    );

    const mismatchName = `${randomUUID()}.webp`;
    const mismatchPath = createTempUploadFile(mismatchName, JPEG_HEADER);

    await expect(
      controller.uploadImage(
        { originalname: 'mismatch.webp', mimetype: 'image/webp', size: JPEG_HEADER.length, filename: mismatchName },
        teacherUser,
      ),
    ).rejects.toThrow(BadRequestException);

    expect(existsSync(mismatchPath)).toBe(false);
    expect(saveUploadedAsset).not.toHaveBeenCalled();
  });

  it('cleans up the orphaned file when cross-school authorization or metadata persistence fails without deleting unrelated files', async () => {
    const unrelatedName = `${randomUUID()}.webp`;
    const unrelatedPath = createTempUploadFile(unrelatedName, WEBP_HEADER);

    const saveUploadedAsset = vi
      .fn()
      .mockRejectedValue(new BadRequestException('schoolId wajib diisi untuk pengguna ROOT'));
    const controller = new PictureWordMatchQuestionsController(
      {} as PictureWordMatchQuestionsService,
      { saveUploadedAsset } as unknown as MediaService,
    );

    const crossSchoolName = `${randomUUID()}.webp`;
    const crossSchoolPath = createTempUploadFile(crossSchoolName, WEBP_HEADER);

    await expect(
      controller.uploadImage(
        { originalname: 'fish.webp', mimetype: 'image/webp', size: WEBP_HEADER.length, filename: crossSchoolName },
        teacherUser,
        'school-other',
      ),
    ).rejects.toThrow(ForbiddenException);
    expect(existsSync(crossSchoolPath)).toBe(false);
    expect(existsSync(unrelatedPath)).toBe(true);

    const rootMissingSchoolName = `${randomUUID()}.png`;
    const rootMissingSchoolPath = createTempUploadFile(rootMissingSchoolName, PNG_HEADER);

    await expect(
      controller.uploadImage(
        { originalname: 'cat.png', mimetype: 'image/png', size: PNG_HEADER.length, filename: rootMissingSchoolName },
        rootUser,
      ),
    ).rejects.toThrow(BadRequestException);
    expect(existsSync(rootMissingSchoolPath)).toBe(false);
    expect(existsSync(unrelatedPath)).toBe(true);
  });
});
