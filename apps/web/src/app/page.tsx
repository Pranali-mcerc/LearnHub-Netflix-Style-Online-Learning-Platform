"use client";

import { useEffect, useState } from "react";

interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  level: string;
  price: number;
}

export default function Home() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:3000/courses")
      .then((res) => res.json())
      .then((data) => {
        setCourses(Array.isArray(data) ? data : []);
      })
      .catch((error) => console.error("Course API error:", error))
      .finally(() => setLoading(false));
  }, []);

  const handleEnroll = async (courseId: string) => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      window.location.href = "/login";
      return;
    }

    try {
      const response = await fetch("http://localhost:3000/enrollments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ courseId }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Enrollment failed");
        return;
      }

      alert("Successfully enrolled!");
    } catch (error) {
      console.error("Enrollment error:", error);
      alert("Unable to enroll. Please try again.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white">

      {/* Navbar */}
      <nav className="flex flex-wrap justify-between items-center gap-5 px-10 py-6 border-b border-slate-800">
        <h1 className="text-3xl font-bold text-blue-400">
          LearnHub
        </h1>

        <div className="flex gap-6">
          <a href="#home">Home</a>
          <a href="#courses">Courses</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </div>

        <div className="flex gap-3">
          <a
            href="/login"
            className="border border-blue-500 px-5 py-2 rounded-lg hover:bg-blue-600"
          >
            Login
          </a>

          <a
            href="/signup"
            className="bg-blue-600 px-5 py-2 rounded-lg hover:bg-blue-700"
          >
            Sign Up
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="text-center py-28 px-6">
        <p className="text-blue-400 mb-5">
          WELCOME TO LEARNHUB
        </p>

        <h2 className="text-5xl font-bold">
          Learn New Skills.
          <br />
          <span className="text-blue-400">
            Build Your Future.
          </span>
        </h2>

        <p className="text-gray-400 mt-6">
          Discover quality courses and build your career.
        </p>

        <a
          href="#courses"
          className="inline-block mt-8 bg-blue-600 px-8 py-3 rounded-lg"
        >
          Explore Courses
        </a>
      </section>

      {/* Courses Section */}
      <section id="courses" className="px-10 py-16">
        <h2 className="text-3xl font-bold text-center mb-10">
          Explore Our Courses
        </h2>

        {loading ? (
          <p className="text-center text-gray-400">
            Loading courses...
          </p>
        ) : courses.length === 0 ? (
          <p className="text-center text-gray-400">
            No courses available.
          </p>
        ) : (
          <div className="grid md:grid-cols-3 gap-8">
            {courses.map((course) => (
              <div
                key={course.id}
                className="bg-slate-900 border border-slate-800 p-8 rounded-xl"
              >
                <p className="text-blue-400">
                  {course.category}
                </p>

                <h3 className="text-2xl font-bold mt-3">
                  {course.title}
                </h3>

                <p className="text-gray-400 mt-4">
                  {course.description}
                </p>

                <div className="flex justify-between mt-6">
                  <span>{course.level}</span>

                  <span className="text-blue-400 font-bold">
                    {course.price === 0
                      ? "FREE"
                      : "Rs. " + course.price}
                  </span>
                </div>

                <button
                  onClick={() => handleEnroll(course.id)}
                  className="block w-full text-center bg-blue-600 rounded-lg py-3 mt-6 hover:bg-blue-700"
                >
                  Enroll Now
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Features */}
      <section
        id="features"
        className="bg-slate-900 px-10 py-16 text-center"
      >
        <h2 className="text-3xl font-bold mb-8">
          Why Choose LearnHub?
        </h2>

        <div className="grid md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xl font-semibold text-blue-400">
              Quality Courses
            </h3>
            <p className="text-gray-400 mt-3">
              Learn from structured learning materials.
            </p>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-blue-400">
              Track Progress
            </h3>
            <p className="text-gray-400 mt-3">
              Monitor your learning progress.
            </p>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-blue-400">
              Online Quizzes
            </h3>
            <p className="text-gray-400 mt-3">
              Test your knowledge through online quizzes.
            </p>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="text-center px-10 py-20">
        <h2 className="text-3xl font-bold">
          About LearnHub
        </h2>

        <p className="text-gray-400 mt-5">
          LearnHub helps students develop technical skills
          through online learning.
        </p>
      </section>

      {/* Footer */}
      <footer className="text-center p-8 border-t border-slate-800 text-gray-400">
        Copyright 2026 LearnHub. All rights reserved.
      </footer>

    </main>
  );
}