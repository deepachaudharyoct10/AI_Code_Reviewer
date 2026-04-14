"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

// Monaco editor only works in the browser, not on the server.
// dynamic import with ssr:false makes sure it loads client-side only.
const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="h-full flex items-center justify-center bg-[#1e1e1e] text-gray-400">
      Loading editor...
    </div>
  ),
});

// Languages the user can choose from
const LANGUAGES = [
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "python", label: "Python" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
  { value: "java", label: "Java" },
  { value: "cpp", label: "C++" },
  { value: "css", label: "CSS" },
  { value: "html", label: "HTML" },
];

// What data this component sends up to the parent (page.tsx)
interface CodeEditorProps {
  onReview: (code: string, language: string) => void;
  isLoading: boolean;
}

export default function CodeEditor({ onReview, isLoading }: CodeEditorProps) {
  const [code, setCode] = useState("// Paste your code here...");
  const [language, setLanguage] = useState("javascript");

  const handleReview = () => {
    // Don't send empty or placeholder code
    if (!code.trim() || code === "// Paste your code here...") return;
    onReview(code, language);
  };

  return (
    <div className="flex flex-col h-full gap-3">

      {/* Top bar — language selector */}
      <div className="flex items-center gap-3">
        <label className="text-sm text-gray-400 font-medium">Language:</label>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="bg-[#2d2d2d] text-white text-sm border border-gray-600 rounded-md px-3 py-1.5 focus:outline-none focus:border-blue-500"
        >
          {LANGUAGES.map((lang) => (
            <option key={lang.value} value={lang.value}>
              {lang.label}
            </option>
          ))}
        </select>
      </div>

      {/* Monaco Editor */}
      <div className="flex-1 rounded-lg overflow-hidden border border-gray-700">
        <MonacoEditor
          height="100%"
          language={language}
          value={code}
          onChange={(value) => setCode(value || "")}
          theme="vs-dark"
          options={{
            fontSize: 14,
            minimap: { enabled: false },  // hides the tiny overview on the right
            scrollBeyondLastLine: false,
            wordWrap: "on",
            lineNumbers: "on",
            padding: { top: 12 },
          }}
        />
      </div>

      {/* Review Button */}
      <button
        onClick={handleReview}
        disabled={isLoading}
        className="w-full py-3 rounded-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? "Reviewing..." : "Review My Code"}
      </button>

    </div>
  );
}
