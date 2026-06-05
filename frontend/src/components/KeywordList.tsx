"use client";

import { CheckCircle, MinusCircle, XCircle } from "lucide-react";

interface Props {
  matched: string[];
  missing: string[];
  partial: string[];
}

export function KeywordList({ matched, missing, partial }: Props) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <h3 className="font-semibold text-gray-900 mb-5">Keyword Analysis</h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Missing keywords */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <XCircle className="w-4 h-4 text-red-500" />
            <h4 className="text-sm font-medium text-gray-900">
              Missing ({missing.length})
            </h4>
          </div>
          <div className="flex flex-wrap gap-2">
            {missing.length === 0 && (
              <span className="text-xs text-gray-500">None — great match!</span>
            )}
            {missing.map((kw) => (
              <span
                key={kw}
                className="inline-flex items-center text-xs px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-100"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>

        {/* Partial matches */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <MinusCircle className="w-4 h-4 text-yellow-500" />
            <h4 className="text-sm font-medium text-gray-900">
              Partial ({partial.length})
            </h4>
          </div>
          <div className="flex flex-wrap gap-2">
            {partial.length === 0 && (
              <span className="text-xs text-gray-500">None</span>
            )}
            {partial.map((kw) => (
              <span
                key={kw}
                className="inline-flex items-center text-xs px-2.5 py-1 rounded-full bg-yellow-50 text-yellow-700 border border-yellow-100"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>

        {/* Matched keywords */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle className="w-4 h-4 text-green-500" />
            <h4 className="text-sm font-medium text-gray-900">
              Matched ({matched.length})
            </h4>
          </div>
          <div className="flex flex-wrap gap-2">
            {matched.length === 0 && (
              <span className="text-xs text-gray-500">None yet</span>
            )}
            {matched.map((kw) => (
              <span
                key={kw}
                className="inline-flex items-center text-xs px-2.5 py-1 rounded-full bg-green-50 text-green-700 border border-green-100"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
