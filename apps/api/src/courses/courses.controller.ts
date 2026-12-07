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

import { CoursesService } from './courses.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  // Get All Courses
  @Get()
  getAllCourses() {
    return this.coursesService.getAllCourses();
  }

  // Get Course By ID
  @Get(':id')
  getCourseById(@Param('id') id: string) {
    return this.coursesService.getCourseById(id);
  }

  // Create Course (Authenticated User)
  @UseGuards(JwtAuthGuard)
  @Post()
  createCourse(
    @Req() request: any,
    @Body() body: {
      title: string;
      description: string;
      category: string;
      level?: string;
      price?: number;
      thumbnail?: string;
    },
  ) {
    return this.coursesService.createCourse({
      ...body,
      instructorId: request.user.sub,
    });
  }

  // Update Course
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  updateCourse(
    @Param('id') id: string,
    @Body() body: {
      title?: string;
      description?: string;
      category?: string;
      level?: string;
      price?: number;
      thumbnail?: string;
      published?: boolean;
    },
  ) {
    return this.coursesService.updateCourse(id, body);
  }

  // Delete Course
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  deleteCourse(@Param('id') id: string) {
    return this.coursesService.deleteCourse(id);
  }
}