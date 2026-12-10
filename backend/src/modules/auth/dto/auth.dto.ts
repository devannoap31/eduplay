import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsString()
  @IsNotEmpty({ message: 'Email atau username wajib diisi' })
  identifier!: string;

  @IsString()
  @MinLength(6, { message: 'Password minimal 6 karakter' })
  password!: string;
}

export class RefreshTokenDto {
  @IsString()
  @IsNotEmpty({ message: 'Refresh token wajib diisi' })
  refreshToken!: string;
}

export class StudentQuickAccessLoginDto {
  @IsString()
  @IsNotEmpty({ message: 'Kode sekolah wajib diisi' })
  schoolCode!: string;

  @IsString()
  @IsNotEmpty({ message: 'Kode akses siswa wajib diisi' })
  code!: string;
}
