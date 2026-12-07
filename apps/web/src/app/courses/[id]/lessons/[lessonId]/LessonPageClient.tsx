
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

interface Lesson {
  id: string;
  title: string;
  content: string;
  order: number;
  duration: number;
}

interface CompletedLesson {
  lessonId: string;
  completedAt: string;
}

export default function LessonPage() {
  const params = useParams();
  const router = useRouter();

  const courseId = params.id as string;
  const lessonId = params.lessonId as string;

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [error, setError] = useState("");

  // Fetch lesson, curriculum and student progress
  useEffect(() => {
    async function fetchLessons() {
      try {
        const token = localStorage.getItem("access_token");

        if (!token) {
          router.push("/login");
          return;
        }

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [lessonResponse, lessonsResponse, progressResponse] =
          await Promise.all([
            fetch(`http://localhost:3000/lessons/${lessonId}`, { headers }),
            fetch(`http://localhost:3000/lessons/course/${courseId}`, {
              headers,
            }),
            fetch(`http://localhost:3000/enrollments/${courseId}/progress`, {
              headers,
            }),
          ]);

        if (!lessonResponse.ok || !lessonsResponse.ok) {
          throw new Error("Unable to load lesson");
        }

        const lessonData = await lessonResponse.json();
        const lessonsData = await lessonsResponse.json();

        setLesson(lessonData);

        setLessons(
          lessonsData.sort(
            (a: Lesson, b: Lesson) => a.order - b.order
          )
        );

        if (progressResponse.ok) {
          const progressData = await progressResponse.json();

          setProgress(progressData.progress ?? 0);

          setCompletedLessons(
            (progressData.completedLessons ?? []).map(
              (item: CompletedLesson) => item.lessonId
            )
          );
        }
      } catch (error) {
        console.error(error);
        setError("Unable to load lesson information.");
      } finally {
        setLoading(false);
      }
    }

    fetchLessons();
  }, [courseId, lessonId, router]);

  // Mark Lesson as Completed
  async function handleCompleteLesson() {
    try {
      setCompleting(true);
      setError("");

      const token = localStorage.getItem("access_token");

      if (!token) {
        router.push("/login");
        return;
      }

      const response = await fetch(
        `http://localhost:3000/enrollments/${courseId}/lessons/${lessonId}/complete`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to complete lesson");
      }

      setProgress(data.progress);
      setCompletedLessons((previous) =>
        previous.includes(lessonId)
          ? previous
          : [...previous, lessonId]
      );
    } catch (error) {
      console.error(error);
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setCompleting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        Loading lesson...
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        Lesson not found.
      </div>
    );
  }

  const currentIndex = lessons.findIndex(
    (item) => item.id === lessonId
  );

  const previousLesson = lessons[currentIndex - 1];
  const nextLesson = lessons[currentIndex + 1];

  const isCompleted = completedLessons.includes(lessonId);

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 px-6 py-5">
        <button
          onClick={() => router.push(`/courses/${courseId}`)}
          className="text-blue-400 hover:text-blue-300"
        >
          ← Back to Course
        </button>

        <h1 className="mt-4 text-2xl font-bold">
          {lesson.title}
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Lesson {lesson.order} of {lessons.length} ·{" "}
          {lesson.duration} minutes
        </p>

        {/* Course Progress */}
        <div className="mt-5 max-w-xl">
          <div className="mb-2 flex justify-between text-sm">
            <span className="text-slate-400">
              Overall Course Progress
            </span>
            <span className="font-semibold text-blue-400">
              {progress}%
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-slate-700">
            <div
              className="h-full rounded-full bg-blue-500 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-3">
        <section className="lg:col-span-2">
          {/* Lesson Content */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8">
            <div className="mb-6 flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold">
                Lesson Content
              </h2>

              {isCompleted && (
                <span className="rounded-full bg-green-900/40 px-3 py-1 text-sm text-green-400">
                  ✓ Completed
                </span>
              )}
            </div>

            <p className="whitespace-pre-line leading-8 text-slate-300">
              {lesson.content}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <p className="mt-4 rounded-lg border border-red-800 bg-red-950/40 p-3 text-sm text-red-400">
              {error}
            </p>
          )}

          {/* Complete Lesson Button */}
          <div className="mt-6">
            <button
              onClick={handleCompleteLesson}
              disabled={isCompleted || completing}
              className={`w-full rounded-lg px-6 py-4 font-semibold transition ${
                isCompleted
                  ? "cursor-not-allowed bg-green-700 text-white"
                  : "bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
              }`}
            >
              {completing
                ? "Saving Progress..."
                : isCompleted
                  ? "✓ Lesson Completed"
                  : "Mark as Completed"}
            </button>
          </div>

          {/* Previous and Next */}
          <div className="mt-8 flex justify-between gap-4">
            {previousLesson ? (
              <button
                onClick={() =>
                  router.push(
                    `/courses/${courseId}/lessons/${previousLesson.id}`
                  )
                }
                className="rounded-lg bg-slate-800 px-5 py-3 hover:bg-slate-700"
              >
                ← Previous
              </button>
            ) : (
              <span />
            )}

            {nextLesson ? (
              <button
                onClick={() =>
                  router.push(
                    `/courses/${courseId}/lessons/${nextLesson.id}`
                  )
                }
                className="rounded-lg bg-blue-600 px-5 py-3 hover:bg-blue-700"
              >
                Next Lesson →
              </button>
            ) : (
              <button
                onClick={() => router.push(`/courses/${courseId}`)}
                className="rounded-lg bg-green-600 px-5 py-3 hover:bg-green-700"
              >
                Finish Course
              </button>
            )}
          </div>
        </section>

        {/* Course Curriculum */}
        <aside className="h-fit rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-5 text-lg font-semibold">
            Course Curriculum
          </h2>

          <div className="mb-4 text-sm text-slate-400">
            {completedLessons.length} of {lessons.length} lessons completed
          </div>

          <div className="space-y-3">
            {lessons.map((item) => {
              const completed = completedLessons.includes(item.id);

              return (
                <button
                  key={item.id}
                  onClick={() =>
                    router.push(
                      `/courses/${courseId}/lessons/${item.id}`
                    )
                  }
                  className={`w-full rounded-lg p-4 text-left ${
                    item.id === lessonId
                      ? "bg-blue-600"
                      : "bg-slate-800 hover:bg-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">
                      {item.order}. {item.title}
                    </p>

                    {completed && (
                      <span className="text-green-400">✓</span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-slate-300">
                    {item.duration} minutes
                  </p>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </main>
  );
}
