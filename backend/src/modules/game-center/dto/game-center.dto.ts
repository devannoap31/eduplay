import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { ActiveStatus } from '@prisma/client';

export class GameConfigurationItemDto {
  @IsInt({ message: 'level harus berupa bilangan bulat' })
  @Min(1, { message: 'level minimal 1' })
  @Max(50, { message: 'level maksimal 50' })
  level!: number;

  @IsString()
  @IsNotEmpty({ message: 'title level wajib diisi' })
  title!: string;

  @IsOptional()
  @IsString()
  difficulty?: string;

  @IsOptional()
  @IsEnum(ActiveStatus)
  status?: ActiveStatus;

  @IsObject({ message: 'configData harus berupa objek JSON' })
  configData!: Record<string, unknown>;
}

export class SaveGameConfigurationsDto {
  @IsArray({ message: 'configurations harus berupa array' })
  @ValidateNested({ each: true })
  @Type(() => GameConfigurationItemDto)
  configurations!: GameConfigurationItemDto[];

  @IsOptional()
  @IsBoolean()
  replaceAll?: boolean;
}
