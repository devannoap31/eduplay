import { Module } from '@nestjs/common';
import { LearningMaterialsController } from './learning-materials.controller.js';
import { LearningMaterialsService } from './learning-materials.service.js';

@Module({
  controllers: [LearningMaterialsController],
  providers: [LearningMaterialsService],
  exports: [LearningMaterialsService],
})
export class LearningMaterialsModule {}
