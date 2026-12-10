import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ActiveStatus } from '@prisma/client';

export class CreateClassDto {
  @IsOptional()
  @IsString()
  schoolId?: string;

  @IsOptional()
  @IsString()
  teacherId?: string;

  @IsString()
  @IsNotEmpty({ message: 'Nama kelas wajib diisi' })
  name!: string;

  @IsString()
  @IsNotEmpty({ message: 'Tingkat/jenjang kelas wajib diisi' })
  level!: string;

  @IsString()
  @IsNotEmpty({ message: 'Tahun ajaran wajib diisi' })
  academicYear!: string;
}

export class UpdateClassDto {
  @IsOptional()
  @IsString()
  teacherId?: string | null;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  level?: string;

  @IsOptional()
  @IsString()
  academicYear?: string;

  @IsOptional()
  @IsEnum(ActiveStatus)
  status?: ActiveStatus;
}
