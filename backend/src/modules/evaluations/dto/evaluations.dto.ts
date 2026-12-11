import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

export class QuizQuestionInputDto {
  @IsString()
  @IsNotEmpty({ message: 'Pertanyaan wajib diisi' })
  prompt!: string;

  @IsArray()
  @ArrayMinSize(2, { message: 'Minimal 2 pilihan jawaban' })
  @IsString({ each: true })
  options!: string[];

  @IsInt()
  @Min(0)
  correctIndex!: number;
}

export class CreateQuizDto {
  @IsOptional()
  @IsString()
  schoolId?: string;

  @IsOptional()
  @IsString()
  subjectId?: string;

  @IsString()
  @IsNotEmpty({ message: 'Judul kuis wajib diisi' })
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsArray()
  @ArrayMinSize(1, { message: 'Kuis minimal memiliki 1 soal' })
  @ValidateNested({ each: true })
  @Type(() => QuizQuestionInputDto)
  questions!: QuizQuestionInputDto[];
}

export class SubmitQuizAttemptDto {
  @IsOptional()
  @IsString()
  studentId?: string;

  @IsArray()
  @IsInt({ each: true })
  answers!: number[];
}

export class CreateAssignmentDto {
  @IsOptional()
  @IsString()
  schoolId?: string;

  @IsString()
  @IsNotEmpty()
  classId!: string;

  @IsString()
  @IsNotEmpty()
  quizId!: string;

  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsOptional()
  @IsDateString()
  dueAt?: string;
}
