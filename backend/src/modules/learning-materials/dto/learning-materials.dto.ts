import { IsArray, IsEnum, IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';
import { ActiveStatus, MaterialType } from '@prisma/client';

export class CreateMaterialDto {
  @IsString()
  @IsNotEmpty({ message: 'subjectId wajib diisi' })
  subjectId!: string;

  @IsString()
  @IsNotEmpty({ message: 'Judul materi wajib diisi' })
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(MaterialType)
  type?: MaterialType;

  @IsOptional()
  @IsString()
  contentUrl?: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;

  @IsOptional()
  @IsArray({ message: 'Daftar kelas tujuan harus berupa array' })
  @IsString({ each: true })
  classIds?: string[];
}

export class UpdateMaterialDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(MaterialType)
  type?: MaterialType;

  @IsOptional()
  @IsString()
  contentUrl?: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;

  @IsOptional()
  @IsEnum(ActiveStatus)
  status?: ActiveStatus;

  @IsOptional()
  @IsArray({ message: 'Daftar kelas tujuan harus berupa array' })
  @IsString({ each: true })
  classIds?: string[];
}
