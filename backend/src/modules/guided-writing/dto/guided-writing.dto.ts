import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class SubmitGuidedWritingResultDto {
  @IsString()
  @IsNotEmpty({ message: 'studentId wajib diisi' })
  studentId!: string;

  @IsOptional()
  @IsString()
  classId?: string;

  @IsOptional()
  @IsString()
  sessionId?: string;

  @IsOptional()
  @IsString()
  clientRoundId?: string;

  @IsOptional()
  @IsIn(['individual', 'multiplayer'])
  playMode?: 'individual' | 'multiplayer';

  @IsIn(['angka', 'hijaiyah'], { message: 'mode harus bernilai angka atau hijaiyah' })
  mode!: 'angka' | 'hijaiyah';

  @IsString()
  @IsNotEmpty({ message: 'itemKey wajib diisi' })
  itemKey!: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  questionIndex?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  totalQuestions?: number;

  @IsBoolean()
  completed!: boolean;

  @IsInt()
  @Min(0)
  durationMs!: number;

  @IsInt()
  @Min(1)
  strokeCount!: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  coverage!: number;

  @IsOptional()
  @IsString()
  finishedAt?: string;
}
