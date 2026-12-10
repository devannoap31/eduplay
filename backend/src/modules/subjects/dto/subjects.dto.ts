import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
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
}

export class UpdateSubjectDto {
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
  @IsEnum(ActiveStatus)
  status?: ActiveStatus;
}
