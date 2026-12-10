import { IsInt, IsNotEmpty, IsOptional, IsString, Matches, Max, Min } from 'class-validator';

export class CreateKioskTokenDto {
  @IsOptional()
  @IsString()
  label?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\d{4,6}$/, { message: 'PIN pendamping harus 4 sampai 6 digit angka' })
  pin?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(365)
  expiresInDays?: number;
}

export class VerifyKioskPinDto {
  @IsString()
  @IsNotEmpty({ message: 'PIN pendamping wajib diisi' })
  pin!: string;
}
