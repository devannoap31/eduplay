import {
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ActiveStatus } from '@prisma/client';

export const PWM_CATEGORIES = [
  'pets',
  'farm',
  'wild',
  'sea',
  'birds',
  'insects',
] as const;

export type PwmCategory = (typeof PWM_CATEGORIES)[number];

export class CreatePictureWordMatchQuestionDto {
  @IsIn(PWM_CATEGORIES, {
    message: 'Kategori hewan tidak valid (pets, farm, wild, sea, birds, insects)',
  })
  category!: PwmCategory;

  @IsString()
  @IsNotEmpty({ message: 'Kata bahasa Inggris wajib diisi' })
  @MaxLength(120)
  word!: string;

  @IsString()
  @IsNotEmpty({ message: 'Terjemahan bahasa Indonesia wajib diisi' })
  @MaxLength(120)
  translation!: string;

  @IsString()
  @IsNotEmpty({ message: 'URL gambar wajib diisi' })
  @MaxLength(500)
  imageUrl!: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @IsOptional()
  @IsEnum(ActiveStatus)
  status?: ActiveStatus;

  @IsOptional()
  @IsString()
  schoolId?: string;

  @IsOptional()
  @IsString()
  ownerUserId?: string;
}

export class UpdatePictureWordMatchQuestionDto {
  @IsOptional()
  @IsIn(PWM_CATEGORIES, {
    message: 'Kategori hewan tidak valid (pets, farm, wild, sea, birds, insects)',
  })
  category?: PwmCategory;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Kata bahasa Inggris tidak boleh kosong' })
  @MaxLength(120)
  word?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Terjemahan bahasa Indonesia tidak boleh kosong' })
  @MaxLength(120)
  translation?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'URL gambar tidak boleh kosong' })
  @MaxLength(500)
  imageUrl?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @IsOptional()
  @IsEnum(ActiveStatus)
  status?: ActiveStatus;
}

export class ListPictureWordMatchQuestionsQueryDto {
  @IsOptional()
  @IsIn(PWM_CATEGORIES)
  category?: PwmCategory;

  @IsOptional()
  @IsEnum(ActiveStatus)
  status?: ActiveStatus;

  @IsOptional()
  @IsString()
  schoolId?: string;

  @IsOptional()
  @IsString()
  ownerUserId?: string;
}
