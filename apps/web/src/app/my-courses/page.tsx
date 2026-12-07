"use client";

import { useEffect, useState } from "react";

interface Enrollment {
  id: string;
  course: {
    id: string;
    title: string;
    description: string;
    category: string;
    level: string;
  };
  progress: number;
}

export default function MyCourses() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMyCourses = async () => {
      const token = localStorage.getItem("access_token");

      if (!token) {
        window.location.href = "/login";
        return;
      }

      try {
        const response = await fetch(
          "http://localhost:3000/enrollments/my-courses",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load courses");
        }

        setEnrollments(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("My Courses Error:", error);
        setError("Unable to load your courses. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchMyCourses();
  }, []);

  const totalCourses = enrollments.length;

  const completedCourses = enrollments.filter(
    (item) => item.progress >= 100
  ).length;

  const inProgressCourses = enrollments.filter(
    (item) => item.progress > 0 && item.progress < 100
  ).length;

  const averageProgress =
    totalCourses > 0
      ? Math.round(
          enrollments.reduce(
            (total, item) => total + item.progress,
            0
          ) / totalCourses
        )
      : 0;

  return (
    <main className="min-h-screen bg-slate-950 text-white">

      {/* Navbar */}
      <nav className="flex flex-wrap justify-between items-center gap-4 px-8 py-5 border-b border-slate-800">

        <a href="/" className="text-3xl font-bold text-blue-400">
          LearnHub
        </a>

        <div className="flex flex-wrap items-center gap-6">
          <a href="/" className="text-gray-300 hover:text-blue-400">
            Home
          </a>

          <a href="/#courses" className="text-gray-300 hover:text-blue-400">
            Explore Courses
          </a>

          <a href="/my-courses" className="text-blue-400 font-semibold">
            My Courses
          </a>
        </div>

        <button
          onClick={() => {
            localStorage.removeItem("access_token");
            window.location.href = "/login";
          }}
          className="border border-red-500 text-red-400 px-5 py-2 rounded-lg hover:bg-red-500 hover:text-white"
        >
          Logout
        </button>

      </nav>

      <div className="max-w-7xl mx-auto px-6 py-12">

        {/* Dashboard Heading */}
        <section className="mb-10">

          <p className="text-blue-400 font-semibold tracking-wider">
            STUDENT DASHBOARD
          </p>

          <h1 className="text-4xl md:text-5xl font-bold mt-3">
            My Learning
          </h1>

          <p className="text-gray-400 mt-4">
            Welcome to your learning dashboard.
            Track your courses and monitor your progress.
          </p>

        </section>

        {loading ? (
          <div className="text-center py-20 text-blue-400 text-xl">
            Loading your dashboard...
          </div>
        ) : error ? (
          <div className="bg-red-950 border border-red-800 rounded-xl p-6 text-red-300">
            {error}
          </div>
        ) : (
          <>

            {/* Statistics Cards */}
            <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <p className="text-gray-400">Total Enrolled</p>
                <h2 className="text-4xl font-bold text-blue-400 mt-3">
                  {totalCourses}
                </h2>
                <p className="text-gray-500 text-sm mt-2">
                  Courses enrolled
                </p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <p className="text-gray-400">Completed</p>
                <h2 className="text-4xl font-bold text-green-400 mt-3">
                  {completedCourses}
                </h2>
                <p className="text-gray-500 text-sm mt-2">
                  Courses completed
                </p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <p className="text-gray-400">In Progress</p>
                <h2 className="text-4xl font-bold text-yellow-400 mt-3">
                  {inProgressCourses}
                </h2>
                <p className="text-gray-500 text-sm mt-2">
                  Courses in progress
                </p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <p className="text-gray-400">Overall Progress</p>
                <h2 className="text-4xl font-bold text-purple-400 mt-3">
                  {averageProgress}%
                </h2>
                <p className="text-gray-500 text-sm mt-2">
                  Average learning progress
                </p>
              </div>

            </section>

            {/* My Courses */}
            <section>

              <div className="flex flex-wrap justify-between items-center gap-4 mb-8">

                <div>
                  <h2 className="text-3xl font-bold">
                    My Enrolled Courses
                  </h2>

                  <p className="text-gray-400 mt-2">
                    Continue learning and achieve your goals.
                  </p>
                </div>

                <a
                  href="/#courses"
                  className="bg-blue-600 px-6 py-3 rounded-lg hover:bg-blue-700 transition"
                >
                  + Explore More Courses
                </a>

              </div>

              {enrollments.length === 0 ? (

                <div className="bg-slate-900 border border-slate-800 rounded-2xl text-center py-16 px-6">

                  <div className="text-6xl mb-5">
                    📚
                  </div>

                  <h3 className="text-2xl font-bold">
                    No Courses Yet
                  </h3>

                  <p className="text-gray-400 mt-3">
                    You have not enrolled in any courses.
                    Start your learning journey today!
                  </p>

                  <a
                    href="/#courses"
                    className="inline-block mt-6 bg-blue-600 px-7 py-3 rounded-lg hover:bg-blue-700"
                  >
                    Browse Courses
                  </a>

                </div>

              ) : (

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">

                  {enrollments.map((item) => (

                    <div
                      key={item.id}
                      className="bg-slate-900 border border-slate-800 rounded-2xl p-7 hover:border-blue-500 transition"
                    >

                      <div className="flex justify-between items-center gap-3">

                        <span className="text-blue-400 text-sm font-semibold">
                          {item.course.category}
                        </span>

                        <span
                          className={`text-xs px-3 py-1 rounded-full ${
                            item.progress >= 100
                              ? "bg-green-900 text-green-300"
                              : "bg-blue-900 text-blue-300"
                          }`}
                        >
                          {item.progress >= 100
                            ? "Completed"
                            : "Enrolled"}
                        </span>

                      </div>

                      <h3 className="text-2xl font-bold mt-5">
                        {item.course.title}
                      </h3>

                      <p className="text-gray-400 mt-3 text-sm leading-6">
                        {item.course.description}
                      </p>

                      <div className="flex justify-between items-center mt-6 text-sm">

                        <span className="text-gray-400">
                          Level: {item.course.level}
                        </span>

                        <span className="text-blue-400 font-semibold">
                          {item.progress}%
                        </span>

                      </div>

                      {/* Progress Bar */}
                      <div className="w-full bg-slate-700 rounded-full h-2.5 mt-3">

                        <div
                          className="bg-blue-500 h-2.5 rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(0, item.progress)
                            )}%`,
                          }}
                        />

                      </div>

                      <p className="text-gray-500 text-xs mt-3">
                        {item.progress >= 100
                          ? "Congratulations! Course completed."
                          : "Keep learning to complete this course."}
                      </p>

                    </div>

                  ))}

                </div>

              )}

            </section>

          </>
        )}

      </div>

      {/* Footer */}
      <footer className="border-t border-slate-800 text-center text-gray-500 py-7 mt-12">
        © 2026 LearnHub. All rights reserved.
      </footer>

    </main>
  );
}