import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { GameMode } from '@prisma/client';

export class TeamInputDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsOptional()
  @IsString()
  color?: string;
}

export class CreateGameSessionDto {
  @IsOptional()
  @IsString()
  schoolId?: string;

  @IsOptional()
  @IsString()
  classId?: string;

  @IsString()
  @IsNotEmpty({ message: 'gameSlug wajib diisi' })
  gameSlug!: string;

  @IsOptional()
  @IsEnum(GameMode)
  mode?: GameMode;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1)
  studentIds?: string[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TeamInputDto)
  teams?: TeamInputDto[];

  @IsOptional()
  @IsObject()
  settings?: Record<string, unknown>;
}

export class RecordScoreDto {
  @IsOptional()
  @IsString()
  studentId?: string;

  @IsOptional()
  @IsString()
  teamId?: string;

  @IsInt()
  @Min(0)
  score!: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  accuracy?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  durationSec?: number;

  @IsOptional()
  @IsObject()
  details?: Record<string, unknown>;
}
