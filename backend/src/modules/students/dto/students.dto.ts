import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { ActiveStatus } from '@prisma/client';

export class CreateStudentDto {
  @IsOptional()
  @IsString()
  schoolId?: string;

  @IsOptional()
  @IsString()
  classId?: string;

  @IsOptional()
  @IsString()
  nisn?: string;

  @IsOptional()
  @IsString()
  studentNumber?: string;

  @IsString()
  @IsNotEmpty({ message: 'Nama lengkap siswa wajib diisi' })
  fullName!: string;

  @IsOptional()
  @IsString()
  nickname?: string;

  @IsOptional()
  @IsString()
  gender?: string;

  @IsOptional()
  @IsString()
  avatarAsset?: string;
}

export class UpdateStudentDto {
  @IsOptional()
  @IsString()
  schoolId?: string;

  @IsOptional()
  @IsString()
  classId?: string | null;

  @IsOptional()
  @IsString()
  studentNumber?: string;

  @IsOptional()
  @IsString()
  fullName?: string;

  @IsOptional()
  @IsString()
  nickname?: string;

  @IsOptional()
  @IsString()
  avatarAsset?: string;

  @IsOptional()
  @IsEnum(ActiveStatus)
  status?: ActiveStatus;
}

export class CreateCodeOptionsDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(90)
  expiresInDays?: number;
}

export class BulkMoveStudentsDto {
  @IsArray()
  @ArrayMinSize(1, { message: 'Pilih minimal 1 siswa untuk dipindahkan' })
  @IsString({ each: true })
  studentIds!: string[];

  @IsOptional()
  @IsString()
  targetSchoolId?: string;

  @IsString()
  @IsNotEmpty({ message: 'Kelas tujuan wajib dipilih' })
  targetClassId!: string;
}
