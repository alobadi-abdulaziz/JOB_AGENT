"use client";

import type { MatchResult } from "@/types";
import { getScoreBg, getScoreColor } from "@/lib/utils";

interface Props {
  matchResult: MatchResult;
}

export function MatchScoreCard({ matchResult }: Props) {
  const { match_score, section_scores } = matchResult;
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (match_score / 100) * circumference;

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <h3 className="font-semibold text-gray-900 mb-6 text-center">Match Score</h3>

      {/* Circular progress */}
      <div className="flex justify-center mb-6">
        <div className="relative w-36 h-36">
          <svg
            className="w-full h-full transform -rotate-90"
            viewBox="0 0 128 128"
          >
            {/* Background circle */}
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="#f3f4f6"
              strokeWidth="12"
            />
            {/* Progress circle */}
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke={match_score >= 80 ? "#22c55e" : match_score >= 60 ? "#eab308" : match_score >= 40 ? "#f97316" : "#ef4444"}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-3xl font-bold ${getScoreColor(match_score)}`}>
              {match_score}
            </span>
            <span className="text-xs text-gray-500">/ 100</span>
          </div>
        </div>
      </div>

      {/* Section scores */}
      {section_scores && (
        <div className="space-y-3">
          {Object.entries(section_scores).map(([key, score]) => (
            <div key={key}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-gray-600 capitalize">
                  {key.replace(/_/g, " ")}
                </span>
                <span className={`text-xs font-semibold ${getScoreColor(score)}`}>{score}%</span>
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${getScoreBg(score)}`}
                  style={{ width: `${score}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
