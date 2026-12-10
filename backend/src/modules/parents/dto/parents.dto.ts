import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class RegisterParentDto {
  @IsEmail({}, { message: 'Format email wali murid tidak valid' })
  email!: string;

  @IsString()
  @MinLength(6, { message: 'Password minimal 6 karakter' })
  password!: string;

  @IsString()
  @IsNotEmpty({ message: 'Nama lengkap wajib diisi' })
  fullName!: string;

  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @IsOptional()
  @IsString()
  occupation?: string;

  @IsOptional()
  @IsString()
  address?: string;
}

export class LinkChildDto {
  @IsString()
  @IsNotEmpty({ message: 'Kode penghubung wajib diisi' })
  code!: string;

  @IsOptional()
  @IsString()
  relationship?: string;
}
