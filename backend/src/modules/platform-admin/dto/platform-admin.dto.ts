import { IsBoolean, IsObject, IsOptional } from 'class-validator';

export class ToggleModuleDto {
  @IsBoolean()
  isEnabled!: boolean;

  @IsOptional()
  @IsObject()
  config?: Record<string, unknown>;
}
