import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LessonsService {
  constructor(private prisma: PrismaService) {}

  // Create Lesson
  async createLesson(
    courseId: string,
    userId: string,
    data: {
      title: string;
      content: string;
      videoUrl?: string;
      order?: number;
      duration?: number;
    },
  ) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    if (course.instructorId !== userId) {
      throw new ForbiddenException('Only instructor can add lessons');
    }

    return this.prisma.lesson.create({
      data: {
        ...data,
        courseId,
      },
    });
  }

  // Get All Lessons of a Course
  async getLessonsByCourse(courseId: string) {
    return this.prisma.lesson.findMany({
      where: { courseId },
      orderBy: { order: 'asc' },
    });
  }

  // Get Lesson By ID
  async getLessonById(id: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    return lesson;
  }

  // Update Lesson
  async updateLesson(
    id: string,
    userId: string,
    data: {
      title?: string;
      content?: string;
      videoUrl?: string;
      order?: number;
      duration?: number;
    },
  ) {
    const lesson = await this.getLessonById(id);

    const course = await this.prisma.course.findUnique({
      where: { id: lesson.courseId },
    });

    if (!course || course.instructorId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.lesson.update({
      where: { id },
      data,
    });
  }

  // Delete Lesson
  async deleteLesson(id: string, userId: string) {
    const lesson = await this.getLessonById(id);

    const course = await this.prisma.course.findUnique({
      where: { id: lesson.courseId },
    });

    if (!course || course.instructorId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    await this.prisma.lesson.delete({
      where: { id },
    });

    return {
      message: 'Lesson deleted successfully',
    };
  }
}