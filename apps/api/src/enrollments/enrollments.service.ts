
import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EnrollmentsService {
  constructor(private prisma: PrismaService) {}

  // Enroll Student in Course
  async enroll(userId: string, courseId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    const existing = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    if (existing) {
      throw new ConflictException('Already enrolled in this course');
    }

    return this.prisma.enrollment.create({
      data: {
        userId,
        courseId,
      },
      include: {
        course: true,
      },
    });
  }

  // Get Student Enrollments
  async getMyEnrollments(userId: string) {
    return this.prisma.enrollment.findMany({
      where: { userId },
      include: {
        course: true,
      },
      orderBy: {
        enrolledAt: 'desc',
      },
    });
  }

  // Update Course Progress
  async updateProgress(
    userId: string,
    courseId: string,
    progress: number,
  ) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    if (!enrollment) {
      throw new NotFoundException('Enrollment not found');
    }

    if (progress < 0 || progress > 100) {
      throw new BadRequestException(
        'Progress must be between 0 and 100',
      );
    }

    return this.prisma.enrollment.update({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
      data: {
        progress,
      },
    });
  }

  // Mark Lesson as Completed
  async completeLesson(
    userId: string,
    courseId: string,
    lessonId: string,
  ) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    if (!enrollment) {
      throw new NotFoundException('Enrollment not found');
    }

    const lesson = await this.prisma.lesson.findFirst({
      where: {
        id: lessonId,
        courseId,
      },
    });

    if (!lesson) {
      throw new NotFoundException(
        'Lesson not found in this course',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.lessonCompletion.upsert({
        where: {
          enrollmentId_lessonId: {
            enrollmentId: enrollment.id,
            lessonId,
          },
        },
        update: {},
        create: {
          enrollmentId: enrollment.id,
          lessonId,
        },
      });

      const totalLessons = await tx.lesson.count({
        where: {
          courseId,
        },
      });

      const completedLessons =
        await tx.lessonCompletion.count({
          where: {
            enrollmentId: enrollment.id,
          },
        });

      const progress =
        totalLessons === 0
          ? 0
          : Math.round(
              (completedLessons / totalLessons) * 100,
            );

      const updatedEnrollment =
        await tx.enrollment.update({
          where: {
            userId_courseId: {
              userId,
              courseId,
            },
          },
          data: {
            progress,
          },
        });

      return {
        message: 'Lesson completed successfully',
        progress,
        completedLessons,
        totalLessons,
        enrollment: updatedEnrollment,
      };
    });
  }

  // Unenroll from Course
  async unenroll(userId: string, courseId: string) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    if (!enrollment) {
      throw new NotFoundException('Enrollment not found');
    }

    await this.prisma.enrollment.delete({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    return {
      message: 'Unenrolled successfully',
    };
  }
}
