
import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  Request,
  UseGuards,
} from '@nestjs/common';

import { EnrollmentsService } from './enrollments.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('enrollments')
@UseGuards(JwtAuthGuard)
export class EnrollmentsController {
  constructor(
    private readonly enrollmentsService: EnrollmentsService,
  ) {}

  @Post()
  enroll(
    @Request() req: any,
    @Body('courseId') courseId: string,
  ) {
    return this.enrollmentsService.enroll(
      req.user.sub,
      courseId,
    );
  }

  @Get('my-courses')
  getMyEnrollments(@Request() req: any) {
    return this.enrollmentsService.getMyEnrollments(
      req.user.sub,
    );
  }

  @Patch(':courseId/progress')
  updateProgress(
    @Request() req: any,
    @Param('courseId') courseId: string,
    @Body('progress') progress: number,
  ) {
    return this.enrollmentsService.updateProgress(
      req.user.sub,
      courseId,
      progress,
    );
  }

  @Post(':courseId/lessons/:lessonId/complete')
  completeLesson(
    @Request() req: any,
    @Param('courseId') courseId: string,
    @Param('lessonId') lessonId: string,
  ) {
    return this.enrollmentsService.completeLesson(
      req.user.sub,
      courseId,
      lessonId,
    );
  }

  @Delete(':courseId')
  unenroll(
    @Request() req: any,
    @Param('courseId') courseId: string,
  ) {
    return this.enrollmentsService.unenroll(
      req.user.sub,
      courseId,
    );
  }
}
