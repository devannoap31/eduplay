import { IsArray, IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ActiveStatus, EducationStage } from '@prisma/client';

export class CreateSubjectDto {
  @IsOptional()
  @IsString()
  schoolId?: string;

  @IsString()
  @IsNotEmpty({ message: 'Kode mata pelajaran wajib diisi' })
  code!: string;

  @IsString()
  @IsNotEmpty({ message: 'Nama mata pelajaran wajib diisi' })
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(EducationStage)
  stage?: EducationStage;

  @IsOptional()
  @IsArray({ message: 'Daftar jenjang kelas harus berupa array' })
  @IsString({ each: true })
  gradeLevels?: string[];
}

export class UpdateSubjectDto {
  @IsOptional()
  @IsString()
  schoolId?: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(EducationStage)
  stage?: EducationStage;

  @IsOptional()
  @IsArray({ message: 'Daftar jenjang kelas harus berupa array' })
  @IsString({ each: true })
  gradeLevels?: string[];

  @IsOptional()
  @IsEnum(ActiveStatus)
  status?: ActiveStatus;
}
