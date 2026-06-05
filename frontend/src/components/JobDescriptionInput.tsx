"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";

interface Props {
  onSubmit: (jobDescription: string) => void;
  isLoading?: boolean;
}

const MAX_CHARS = 10000;
const MIN_CHARS = 50;

export function JobDescriptionInput({ onSubmit, isLoading = false }: Props) {
  const [text, setText] = useState("");

  const charCount = text.length;
  const isValid = charCount >= MIN_CHARS && charCount <= MAX_CHARS;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValid && !isLoading) {
      onSubmit(text);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <label className="text-sm font-medium text-gray-700">
            Paste the job description
          </label>
          <span className={`text-xs ${charCount > MAX_CHARS ? "text-red-500" : "text-gray-400"}`}>
            {charCount.toLocaleString()} / {MAX_CHARS.toLocaleString()}
          </span>
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste the full job description here... Include the requirements, responsibilities, and qualifications sections for best results."
          rows={14}
          className="w-full px-4 py-4 text-sm text-gray-900 resize-none focus:outline-none placeholder:text-gray-400"
          disabled={isLoading}
        />
      </div>

      {/* Char count warning */}
      {charCount > 0 && charCount < MIN_CHARS && (
        <p className="text-xs text-amber-600">
          Please enter at least {MIN_CHARS} characters for accurate analysis.
        </p>
      )}

      {charCount > MAX_CHARS && (
        <p className="text-xs text-red-600">
          Please trim the text to under {MAX_CHARS.toLocaleString()} characters.
        </p>
      )}

      <button
        type="submit"
        disabled={!isValid || isLoading}
        className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-3.5 px-6 rounded-xl font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Sparkles className="w-5 h-5" />
        {isLoading ? "Analyzing..." : "Analyze & tailor CV"}
      </button>

      <p className="text-xs text-gray-500 text-center">
        Analysis typically takes 30-60 seconds. We'll notify you when it's ready.
      </p>
    </form>
  );
}
