import { Injectable, NotFoundException } from '@nestjs/common';
import { ActiveStatus, EducationStage } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service.js';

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
}
