import { Suspense } from "react";
import CourseDetailsClient from "./CourseDetailsClient";

export default function CourseDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
          Loading course...
        </div>
      }
    >
      <CourseDetailsClient />
    </Suspense>
  );
}