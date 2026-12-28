import { IsNotEmpty, IsObject, IsOptional, IsString, Matches } from 'class-validator';

export class UpsertMyAccessCodeDto {
  @IsString()
  @IsNotEmpty({ message: 'Kode unik wajib diisi' })
  @Matches(/^[A-Za-z0-9]{6}$/, {
    message: 'Kode unik harus terdiri dari tepat 6 karakter huruf atau angka',
  })
  code!: string;

  @IsOptional()
  @IsString()
  schoolId?: string;

  @IsOptional()
  @IsString()
  classId?: string;
}

export class VerifyAccessCodeDto {
  @IsString()
  @IsNotEmpty({ message: 'Kode unik wajib diisi' })
  @Matches(/^[A-Za-z0-9]{6}$/, {
    message: 'Kode unik harus terdiri dari tepat 6 karakter huruf atau angka',
  })
  code!: string;
}

export class UpsertSortItConfigDto {
  @IsObject({ message: 'Format konfigurasi soal Sort It tidak valid' })
  configData!: Record<string, unknown>;
}
