import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';

import { LessonsService } from './lessons.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('lessons')
@UseGuards(JwtAuthGuard)
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  @Post(':courseId')
  createLesson(
    @Param('courseId') courseId: string,
    @Req() request: any,
    @Body() body: {
      title: string;
      content: string;
      videoUrl?: string;
      order?: number;
      duration?: number;
    },
  ) {
    return this.lessonsService.createLesson(
      courseId,
      request.user.sub,
      body,
    );
  }

  @Get('course/:courseId')
  getLessonsByCourse(@Param('courseId') courseId: string) {
    return this.lessonsService.getLessonsByCourse(courseId);
  }

  @Get(':id')
  getLessonById(@Param('id') id: string) {
    return this.lessonsService.getLessonById(id);
  }

  @Patch(':id')
  updateLesson(
    @Param('id') id: string,
    @Req() request: any,
    @Body() body: {
      title?: string;
      content?: string;
      videoUrl?: string;
      order?: number;
      duration?: number;
    },
  ) {
    return this.lessonsService.updateLesson(
      id,
      request.user.sub,
      body,
    );
  }

  @Delete(':id')
  deleteLesson(
    @Param('id') id: string,
    @Req() request: any,
  ) {
    return this.lessonsService.deleteLesson(
      id,
      request.user.sub,
    );
  }
}