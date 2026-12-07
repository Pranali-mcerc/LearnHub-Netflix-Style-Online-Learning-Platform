
import { Suspense } from "react";
import LessonPageClient from "./LessonPageClient";

export default function LessonPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
          Loading Lesson...
        </div>
      }
    >
      <LessonPageClient />
    </Suspense>
  );
}
