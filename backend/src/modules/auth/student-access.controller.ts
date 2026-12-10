import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { StudentQuickAccessLoginDto } from './dto/auth.dto.js';

@Controller('student-access')
export class StudentAccessController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  login(@Body() dto: StudentQuickAccessLoginDto) {
    return this.authService.studentQuickAccessLogin(dto);
  }
}
