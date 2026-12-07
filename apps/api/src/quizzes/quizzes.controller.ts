import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';

import { QuizzesService } from './quizzes.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('quizzes')
@UseGuards(JwtAuthGuard)
export class QuizzesController {
  constructor(private readonly quizzesService: QuizzesService) {}

  @Post()
  createQuiz(@Req() request: any, @Body() body: any) {
    return this.quizzesService.createQuiz(request.user.sub, body);
  }

  @Get('course/:courseId')
  getQuizzesByCourse(@Param('courseId') courseId: string) {
    return this.quizzesService.getQuizzesByCourse(courseId);
  }

  @Get(':id')
  getQuizById(@Param('id') id: string) {
    return this.quizzesService.getQuizById(id);
  }

  @Post(':id/submit')
  submitQuiz(
    @Param('id') id: string,
    @Req() request: any,
    @Body() body: { answers: any[] },
  ) {
    return this.quizzesService.submitQuiz(
      request.user.sub,
      id,
      body.answers,
    );
  }
}