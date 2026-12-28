import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ActiveStatus, EducationStage, Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service.js';
import { SaveGameConfigurationsDto } from './dto/game-center.dto.js';

@Injectable()
export class GameCenterService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(stage?: EducationStage) {
    return this.prisma.game.findMany({
      where: {
        status: ActiveStatus.ACTIVE,
        ...(stage ? { stage } : {}),
      },
      include: {
        configurations: {
          where: { status: ActiveStatus.ACTIVE },
          orderBy: { level: 'asc' },
        },
      },
      orderBy: { title: 'asc' },
    });
  }

  async findBySlug(slug: string) {
    const game = await this.prisma.game.findUnique({
      where: { slug },
      include: {
        configurations: {
          where: { status: ActiveStatus.ACTIVE },
          orderBy: { level: 'asc' },
        },
      },
    });

    if (!game) {
      throw new NotFoundException(`Game "${slug}" tidak ditemukan`);
    }

    return game;
  }

  async saveConfigurations(slug: string, dto: SaveGameConfigurationsDto) {
    const game = await this.prisma.game.findUnique({
      where: { slug },
      select: { id: true, slug: true },
    });

    if (!game) {
      throw new NotFoundException(`Game "${slug}" tidak ditemukan`);
    }

    const levels = dto.configurations.map((item) => item.level);
    const uniqueLevels = new Set(levels);
    if (uniqueLevels.size !== levels.length) {
      throw new BadRequestException('Nomor level tidak boleh duplikat dalam satu permintaan');
    }

    const replaceAll = dto.replaceAll ?? true;

    await this.prisma.$transaction(async (tx) => {
      if (replaceAll) {
        if (levels.length === 0) {
          await tx.gameConfiguration.updateMany({
            where: { gameId: game.id },
            data: { status: ActiveStatus.ARCHIVED },
          });
        } else {
          await tx.gameConfiguration.updateMany({
            where: { gameId: game.id, level: { notIn: levels } },
            data: { status: ActiveStatus.ARCHIVED },
          });
        }
      }

      for (const item of dto.configurations) {
        await tx.gameConfiguration.upsert({
          where: {
            gameId_level: {
              gameId: game.id,
              level: item.level,
            },
          },
          update: {
            title: item.title.trim(),
            configData: item.configData as Prisma.InputJsonValue,
            difficulty: item.difficulty?.trim() || 'EASY',
            status: item.status ?? ActiveStatus.ACTIVE,
          },
          create: {
            gameId: game.id,
            level: item.level,
            title: item.title.trim(),
            configData: item.configData as Prisma.InputJsonValue,
            difficulty: item.difficulty?.trim() || 'EASY',
            status: item.status ?? ActiveStatus.ACTIVE,
          },
        });
      }
    });

    return this.findBySlug(slug);
  }

  async resetConfigurations(slug: string) {
    const game = await this.prisma.game.findUnique({
      where: { slug },
      select: { id: true, slug: true },
    });

    if (!game) {
      throw new NotFoundException(`Game "${slug}" tidak ditemukan`);
    }

    const result = await this.prisma.gameConfiguration.deleteMany({
      where: { gameId: game.id },
    });

    return {
      reset: true,
      slug: game.slug,
      deletedCount: result.count,
    };
  }
}
