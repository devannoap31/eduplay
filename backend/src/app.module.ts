import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import configuration from './config/configuration.js';
import { DatabaseModule } from './database/database.module.js';

// Feature Modules
import { HealthModule } from './modules/health/health.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { RolesModule } from './modules/roles/roles.module.js';
import { SchoolsModule } from './modules/schools/schools.module.js';
import { StudentsModule } from './modules/students/students.module.js';
import { TeachersModule } from './modules/teachers/teachers.module.js';
import { ParentsModule } from './modules/parents/parents.module.js';
import { ClassesModule } from './modules/classes/classes.module.js';
import { SubjectsModule } from './modules/subjects/subjects.module.js';
import { LearningMaterialsModule } from './modules/learning-materials/learning-materials.module.js';
import { EvaluationsModule } from './modules/evaluations/evaluations.module.js';
import { GameCenterModule } from './modules/game-center/game-center.module.js';
import { GameSessionsModule } from './modules/game-sessions/game-sessions.module.js';
import { GameParticipantsModule } from './modules/game-participants/game-participants.module.js';
import { ScoringModule } from './modules/scoring/scoring.module.js';
import { ProgressModule } from './modules/progress/progress.module.js';
import { ReportsModule } from './modules/reports/reports.module.js';
import { PlatformAdminModule } from './modules/platform-admin/platform-admin.module.js';
import { KioskModule } from './modules/kiosk/kiosk.module.js';
import { MediaModule } from './modules/media/media.module.js';
import { GuidedWritingModule } from './modules/guided-writing/guided-writing.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    DatabaseModule,
    HealthModule,
    AuthModule,
    UsersModule,
    RolesModule,
    SchoolsModule,
    StudentsModule,
    TeachersModule,
    ParentsModule,
    ClassesModule,
    SubjectsModule,
    LearningMaterialsModule,
    EvaluationsModule,
    GameCenterModule,
    GameSessionsModule,
    GameParticipantsModule,
    ScoringModule,
    ProgressModule,
    ReportsModule,
    PlatformAdminModule,
    KioskModule,
    MediaModule,
    GuidedWritingModule,
  ],
})
export class AppModule {}
