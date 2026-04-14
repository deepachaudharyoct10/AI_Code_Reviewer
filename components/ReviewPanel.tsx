"use client";

import { useState } from "react";

// This matches exactly what Claude returns from our API
interface Issue {
  type: "bug" | "security" | "performance" | "readability" | "best_practice";
  severity: "critical" | "warning" | "suggestion";
  line: number | null;
  title: string;
  description: string;
  fix: string;
}

interface Review {
  summary: string;
  score: number;
  issues: Issue[];
  positives: string[];
  improved_code: string;
}

interface ReviewPanelProps {
  review: Review | null;
  isLoading: boolean;
}

// Severity badge colors
const SEVERITY_STYLES = {
  critical: "bg-red-500/20 text-red-400 border border-red-500/30",
  warning: "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30",
  suggestion: "bg-blue-500/20 text-blue-400 border border-blue-500/30",
};

// Issue type colors
const TYPE_STYLES = {
  bug: "text-red-400",
  security: "text-orange-400",
  performance: "text-yellow-400",
  readability: "text-blue-400",
  best_practice: "text-purple-400",
};

// Score color — green if good, yellow if ok, red if bad
function getScoreColor(score: number) {
  if (score >= 80) return "text-green-400";
  if (score >= 50) return "text-yellow-400";
  return "text-red-400";
}

export default function ReviewPanel({ review, isLoading }: ReviewPanelProps) {
  const [showImproved, setShowImproved] = useState(false);

  // Loading state — show a spinner while Claude is thinking
  if (isLoading) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-4 text-gray-400">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm">Claude is reviewing your code...</p>
      </div>
    );
  }

  // Empty state — before any review is done
  if (!review) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-3 text-gray-500">
        <p className="text-4xl">🔍</p>
        <p className="text-sm text-center">
          Paste your code on the left and click<br />
          <span className="text-blue-400">"Review My Code"</span> to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 overflow-y-auto h-full pr-1">

      {/* Score + Summary */}
      <div className="bg-[#2d2d2d] rounded-lg p-4 flex items-start gap-4">
        <div className="text-center min-w-[64px]">
          <div className={`text-4xl font-bold ${getScoreColor(review.score)}`}>
            {review.score}
          </div>
          <div className="text-xs text-gray-500 mt-1">/ 100</div>
        </div>
        <p className="text-sm text-gray-300 leading-relaxed">{review.summary}</p>
      </div>

      {/* Issues */}
      {review.issues.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
            Issues ({review.issues.length})
          </h3>
          {review.issues.map((issue, i) => (
            <div key={i} className="bg-[#2d2d2d] rounded-lg p-4 flex flex-col gap-2">
              {/* Issue header */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${SEVERITY_STYLES[issue.severity]}`}>
                  {issue.severity.toUpperCase()}
                </span>
                <span className={`text-xs font-medium uppercase ${TYPE_STYLES[issue.type]}`}>
                  {issue.type.replace("_", " ")}
                </span>
                {issue.line && (
                  <span className="text-xs text-gray-500 ml-auto">Line {issue.line}</span>
                )}
              </div>

              {/* Issue title + description */}
              <p className="text-sm font-medium text-white">{issue.title}</p>
              <p className="text-xs text-gray-400 leading-relaxed">{issue.description}</p>

              {/* Fix */}
              <div className="bg-[#1e1e1e] rounded-md p-3 mt-1">
                <p className="text-xs text-green-400 font-semibold mb-1">Fix:</p>
                <p className="text-xs text-gray-300 leading-relaxed">{issue.fix}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Positives */}
      {review.positives.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
            What You Did Well
          </h3>
          <div className="bg-[#2d2d2d] rounded-lg p-4 flex flex-col gap-2">
            {review.positives.map((positive, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <span className="text-green-400 mt-0.5">✓</span>
                <span>{positive}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Improved Code — toggle to show/hide */}
      <div className="flex flex-col gap-2">
        <button
          onClick={() => setShowImproved(!showImproved)}
          className="flex items-center justify-between w-full text-sm font-semibold text-gray-400 uppercase tracking-wider hover:text-white transition-colors"
        >
          <span>Improved Code</span>
          <span>{showImproved ? "▲ Hide" : "▼ Show"}</span>
        </button>

        {showImproved && (
          <pre className="bg-[#1e1e1e] rounded-lg p-4 text-xs text-gray-300 overflow-x-auto leading-relaxed whitespace-pre-wrap">
            {review.improved_code}
          </pre>
        )}
      </div>

    </div>
  );
}
