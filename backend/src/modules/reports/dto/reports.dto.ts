import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateObservationDto {
  @IsOptional()
  @IsString()
  category?: string;

  @IsString()
  @IsNotEmpty({ message: 'Catatan observasi wajib diisi' })
  note!: string;

  @IsOptional()
  @IsBoolean()
  isShared?: boolean;
}
