import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ActiveStatus, EducationStage, SubscriptionPlan } from '@prisma/client';

export class CreateSchoolDto {
  @IsString()
  @IsNotEmpty({ message: 'Kode sekolah wajib diisi' })
  @MaxLength(40)
  code!: string;

  @IsString()
  @IsNotEmpty({ message: 'Nama sekolah wajib diisi' })
  name!: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Format email sekolah tidak valid' })
  email?: string;

  @IsOptional()
  @IsEnum(EducationStage)
  stage?: EducationStage;

  @IsOptional()
  @IsEnum(SubscriptionPlan)
  subscriptionPlan?: SubscriptionPlan;
}

export class UpdateSchoolDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Format email sekolah tidak valid' })
  email?: string;

  @IsOptional()
  @IsEnum(EducationStage)
  stage?: EducationStage;

  @IsOptional()
  @IsEnum(SubscriptionPlan)
  subscriptionPlan?: SubscriptionPlan;
}

export class UpdateSchoolStatusDto {
  @IsEnum(ActiveStatus)
  status!: ActiveStatus;
}

export class CreateSchoolAdminDto {
  @IsString()
  @IsNotEmpty({ message: 'Nama lengkap admin wajib diisi' })
  fullName!: string;

  @IsEmail({}, { message: 'Format email admin tidak valid' })
  email!: string;

  @IsString()
  @MinLength(6, { message: 'Password minimal 6 karakter' })
  password!: string;
}

export class UpdateSchoolSubscriptionDto {
  @IsEnum(SubscriptionPlan)
  plan!: SubscriptionPlan;
}

export class UpdateSchoolGameAccessDto {
  @IsBoolean()
  isEnabled!: boolean;
}

export class UpdateMySchoolCodeDto {
  @IsString()
  @IsNotEmpty({ message: 'Kode sekolah wajib diisi' })
  @Matches(/^[A-Za-z0-9-]{4,8}$/, {
    message: 'Kode sekolah harus 4–8 karakter (huruf, angka, atau tanda hubung "-")',
  })
  code!: string;
}
