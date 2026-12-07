import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class QuizzesService {
  constructor(private prisma: PrismaService) {}

  async createQuiz(userId: string, data: any) {
    const course = await this.prisma.course.findUnique({
      where: { id: data.courseId },
    });

    if (!course) throw new NotFoundException('Course not found');

    if (course.instructorId !== userId) {
      throw new ForbiddenException('You cannot create quiz for this course');
    }

    const totalMarks = data.questions.reduce(
      (sum: number, q: any) => sum + q.marks,
      0,
    );

    return this.prisma.quiz.create({
      data: {
        title: data.title,
        description: data.description,
        courseId: data.courseId,
        totalMarks,
        questions: { create: data.questions },
      },
      include: { questions: true },
    });
  }

  async getQuizzesByCourse(courseId: string) {
    const quizzes = await this.prisma.quiz.findMany({
      where: { courseId },
      include: { questions: true },
    });

    return quizzes.map((quiz) => ({
      ...quiz,
      questions: quiz.questions.map(({ correctAnswer, ...q }) => q),
    }));
  }

  async getQuizById(id: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id },
      include: { questions: true },
    });

    if (!quiz) throw new NotFoundException('Quiz not found');

    return {
      ...quiz,
      questions: quiz.questions.map(({ correctAnswer, ...q }) => q),
    };
  }

  async submitQuiz(userId: string, quizId: string, answers: any[]) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id: quizId },
      include: { questions: true },
    });

    if (!quiz) throw new NotFoundException('Quiz not found');

    let score = 0;

    for (const question of quiz.questions) {
      const submitted = answers.find(
        (a) => a.questionId === question.id,
      );

      if (
        submitted &&
        submitted.answer === question.correctAnswer
      ) {
        score += question.marks;
      }
    }

    return this.prisma.quizAttempt.create({
      data: {
        userId,
        quizId,
        score,
      },
    });
  }
}