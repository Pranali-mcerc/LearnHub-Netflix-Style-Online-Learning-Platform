import { Module } from '@nestjs/common';

import { LessonsController } from './lessons.controller';
import { LessonsService } from './lessons.service';
import { AuthModule } from '../auth/auth.module';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Module({
  imports: [AuthModule],
  controllers: [LessonsController],
  providers: [LessonsService, JwtAuthGuard],
})
export class LessonsModule {}