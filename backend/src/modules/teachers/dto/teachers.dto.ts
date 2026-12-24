import { IsArray, IsEmail, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateTeacherDto {
  @IsOptional()
  @IsString()
  schoolId?: string;

  @IsEmail({}, { message: 'Format email guru tidak valid' })
  email!: string;

  @IsOptional()
  @IsString()
  username?: string;

  @IsString()
  @MinLength(6, { message: 'Password minimal 6 karakter' })
  password!: string;

  @IsString()
  @IsNotEmpty({ message: 'Nama lengkap guru wajib diisi' })
  fullName!: string;

  @IsOptional()
  @IsString()
  nip?: string;

  @IsOptional()
  @IsString()
  specialty?: string;

  @IsOptional()
  @IsArray({ message: 'Daftar mata pelajaran harus berupa array' })
  @IsString({ each: true })
  subjectIds?: string[];

  @IsOptional()
  @IsArray({ message: 'Daftar kelas harus berupa array' })
  @IsString({ each: true })
  classIds?: string[];
}

export class UpdateTeacherDto {
  @IsOptional()
  @IsString()
  schoolId?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Format email guru tidak valid' })
  email?: string;

  @IsOptional()
  @IsString()
  @MinLength(6, { message: 'Password minimal 6 karakter' })
  password?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Nama lengkap guru wajib diisi' })
  fullName?: string;

  @IsOptional()
  @IsString()
  nip?: string;

  @IsOptional()
  @IsString()
  specialty?: string;

  @IsOptional()
  @IsArray({ message: 'Daftar mata pelajaran harus berupa array' })
  @IsString({ each: true })
  subjectIds?: string[];

  @IsOptional()
  @IsArray({ message: 'Daftar kelas harus berupa array' })
  @IsString({ each: true })
  classIds?: string[];
}
