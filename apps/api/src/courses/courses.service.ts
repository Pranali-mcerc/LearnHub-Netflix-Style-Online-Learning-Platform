import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CoursesService {
  constructor(private prisma: PrismaService) {}

  // Create Course
  async createCourse(data: {
    title: string;
    description: string;
    category: string;
    level?: string;
    price?: number;
    thumbnail?: string;
    instructorId: string;
  }) {
    return this.prisma.course.create({
      data,
    });
  }

  // Get All Published Courses
  async getAllCourses() {
    return this.prisma.course.findMany({
      where: { published: true },
      include: {
        instructor: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  // Get Course By ID
  async getCourseById(id: string) {
    const course = await this.prisma.course.findUnique({
      where: { id },
      include: {
        instructor: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    return course;
  }

  // Update Course
  async updateCourse(
    id: string,
    data: {
      title?: string;
      description?: string;
      category?: string;
      level?: string;
      price?: number;
      thumbnail?: string;
      published?: boolean;
    },
  ) {
    await this.getCourseById(id);

    return this.prisma.course.update({
      where: { id },
      data,
    });
  }

  // Delete Course
  async deleteCourse(id: string) {
    await this.getCourseById(id);

    await this.prisma.course.delete({
      where: { id },
    });

    return {
      message: 'Course deleted successfully',
    };
  }
}