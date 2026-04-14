"use client";

import { useState } from "react";
import CodeEditor from "@/components/CodeEditor";
import ReviewPanel from "@/components/ReviewPanel";

interface Review {
  summary: string;
  score: number;
  issues: Array<{
    type: "bug" | "security" | "performance" | "readability" | "best_practice";
    severity: "critical" | "warning" | "suggestion";
    line: number | null;
    title: string;
    description: string;
    fix: string;
  }>;
  positives: string[];
  improved_code: string;
}

export default function Home() {
  const [review, setReview] = useState<Review | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Called when user clicks "Review My Code" in CodeEditor
  const handleReview = async (code: string, language: string) => {
    setIsLoading(true);
    setError(null);

    try {
      // Send code to our backend API route
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language }),
      });

      if (!res.ok) {
        throw new Error("Failed to get review. Please try again.");
      }

      const data = await res.json();
      setReview(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1e1e1e] text-white flex flex-col">

      {/* Header */}
      <header className="border-b border-gray-700 px-6 py-4 flex items-center gap-3">
        <span className="text-xl">🔍</span>
        <h1 className="text-lg font-bold text-white">AI Code Reviewer</h1>
        <span className="text-sm text-gray-500 ml-2">Powered by Claude</span>
      </header>

      {/* Error Banner */}
      {error && (
        <div className="mx-6 mt-4 px-4 py-3 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Main Layout — Editor left, Review right */}
      <main className="flex-1 grid grid-cols-2 gap-4 p-6 overflow-hidden" style={{ height: "calc(100vh - 65px)" }}>

        {/* Left — Code Editor */}
        <div className="flex flex-col min-h-0">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Your Code
          </h2>
          <div className="flex-1 min-h-0">
            <CodeEditor onReview={handleReview} isLoading={isLoading} />
          </div>
        </div>

        {/* Right — Review Panel */}
        <div className="flex flex-col min-h-0">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Review Results
          </h2>
          <div className="flex-1 min-h-0 overflow-y-auto">
            <ReviewPanel review={review} isLoading={isLoading} />
          </div>
        </div>

      </main>
    </div>
  );
}
