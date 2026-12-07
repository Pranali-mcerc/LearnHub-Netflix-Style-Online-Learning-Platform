
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  level: string;
  price: number;
  thumbnail?: string;
}

interface Lesson {
  id: string;
  title: string;
  content: string;
  videoUrl?: string;
  duration?: number;
  order: number;
}

export default function CourseDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const courseId = params.id as string;

  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lessonError, setLessonError] = useState("");

  // Fetch Course and Lessons
  useEffect(() => {
    const fetchCourseDetails = async () => {
      try {
        setLoading(true);
        setError("");
        setLessonError("");

        const courseResponse = await fetch(
          `http://localhost:3000/courses/${courseId}`
        );

        if (!courseResponse.ok) {
          throw new Error("Unable to load course details");
        }

        const courseData = await courseResponse.json();
        setCourse(courseData);

        const token = localStorage.getItem("access_token");

        if (!token) {
          setLessonError("Please login to view course lessons.");
          return;
        }

        const lessonsResponse = await fetch(
          `http://localhost:3000/lessons/course/${courseId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        if (!lessonsResponse.ok) {
          throw new Error("Unable to load course lessons");
        }

        const lessonsData: Lesson[] = await lessonsResponse.json();

        console.log("Fetched lessons:", lessonsData);

        if (!Array.isArray(lessonsData)) {
          throw new Error("Invalid lessons response");
        }

        setLessons(
          [...lessonsData].sort(
            (a, b) => a.order - b.order
          )
        );
      } catch (err) {
        console.error("Course details error:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    if (courseId) {
      fetchCourseDetails();
    }
  }, [courseId]);

  // Enroll Student
  const handleEnroll = async () => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      router.push("/login");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:3000/enrollments",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ courseId }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (
          response.status === 409 ||
          data.message === "Already enrolled in this course"
        ) {
          alert("You are already enrolled in this course!");
          router.push("/my-courses");
          return;
        }

        alert(data.message || "Enrollment failed");
        return;
      }

      alert("Successfully enrolled!");
      router.push("/my-courses");
    } catch (err) {
      console.error(err);
      alert("Unable to enroll. Please try again.");
    }
  };

  // Open Lesson
  const openLesson = (lessonId: string) => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      router.push("/login");
      return;
    }

    router.push(
      `/courses/${courseId}/lessons/${lessonId}`
    );
  };

  // Loading Screen
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <p className="text-lg">Loading course details...</p>
      </div>
    );
  }

  // Error Screen
  if (error || !course) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold mb-4">
          Course Not Found
        </h1>

        <p className="text-slate-400 mb-6">
          {error || "This course is not available."}
        </p>

        <button
          onClick={() => router.push("/")}
          className="bg-blue-600 px-6 py-3 rounded-lg hover:bg-blue-700"
        >
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* Navbar */}
      <nav className="border-b border-slate-800 px-6 py-5">
        <div className="max-w-7xl mx-auto flex justify-between items-center">

          <h1
            onClick={() => router.push("/")}
            className="text-2xl font-bold text-blue-500 cursor-pointer"
          >
            LearnHub
          </h1>

          <div className="flex gap-6 text-slate-300">
            <button
              onClick={() => router.push("/")}
              className="hover:text-blue-400"
            >
              Home
            </button>

            <button
              onClick={() => router.push("/my-courses")}
              className="hover:text-blue-400"
            >
              My Courses
            </button>
          </div>

        </div>
      </nav>

      {/* Course Hero Section */}
      <section className="bg-gradient-to-r from-slate-900 to-slate-800 py-16 px-6">
        <div className="max-w-7xl mx-auto">

          <div className="max-w-3xl">

            <span className="bg-blue-600/20 text-blue-400 px-4 py-2 rounded-full text-sm">
              {course.category}
            </span>

            <h1 className="text-4xl md:text-5xl font-bold mt-6 mb-5">
              {course.title}
            </h1>

            <p className="text-slate-300 text-lg leading-8">
              {course.description}
            </p>

            <div className="flex flex-wrap gap-4 mt-6 text-slate-300">
              <span>📘 {course.level || "Beginner"}</span>
              <span>🎓 {lessons.length} Lessons</span>

              <span>
                💰 {course.price === 0 ? "Free" : `₹${course.price}`}
              </span>
            </div>

            <button
              onClick={handleEnroll}
              className="mt-8 bg-blue-600 hover:bg-blue-700 px-8 py-3 rounded-lg font-semibold transition"
            >
              Enroll Now
            </button>

          </div>
        </div>
      </section>

      {/* Course Curriculum */}
      <section className="max-w-7xl mx-auto px-6 py-14">

        <h2 className="text-3xl font-bold mb-3">
          Course Curriculum
        </h2>

        <p className="text-slate-400 mb-8">
          Explore and start learning the lessons included in this course.
        </p>

        {lessonError && (
          <div className="bg-yellow-900/20 border border-yellow-700 rounded-xl p-5 text-yellow-300">
            {lessonError}
          </div>
        )}

        {lessons.length === 0 && !lessonError ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center">

            <h3 className="text-xl font-semibold mb-2">
              No Lessons Available Yet
            </h3>

            <p className="text-slate-400">
              No lessons were returned for this course.
            </p>

          </div>
        ) : (
          <div className="space-y-4">

            {lessons.map((lesson, index) => (
              <div
                key={lesson.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-blue-500 transition"
              >

                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">

                  <div>

                    <p className="text-blue-400 text-sm mb-2">
                      Lesson {index + 1}
                    </p>

                    <h3 className="text-xl font-semibold">
                      {lesson.title}
                    </h3>

                    {lesson.duration !== undefined && (
                      <p className="text-slate-400 text-sm mt-2">
                        Duration: {lesson.duration} minutes
                      </p>
                    )}

                  </div>

                  <button
                    onClick={() => openLesson(lesson.id)}
                    className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold transition"
                  >
                    Start Learning →
                  </button>

                </div>

                <p className="text-slate-400 mt-4 leading-7 whitespace-pre-line">
                  {lesson.content}
                </p>

              </div>
            ))}

          </div>
        )}

      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-6 text-center text-slate-500">
        © 2026 LearnHub. All rights reserved.
      </footer>

    </div>
  );
}
