"use client";

import type { CVSection } from "@/types";

interface Props {
  sections: CVSection[];
  highlightKeywords?: string[];
}

function highlightText(text: string, keywords: string[]): string {
  if (!keywords.length) return text;
  // Simple keyword highlighting (case-insensitive)
  let result = text;
  for (const kw of keywords) {
    const regex = new RegExp(`(${kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
    result = result.replace(regex, '<mark class="bg-yellow-100 text-yellow-900 rounded px-0.5">$1</mark>');
  }
  return result;
}

export function CVPreviewPanel({ sections, highlightKeywords = [] }: Props) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 bg-gray-50">
        <h3 className="font-semibold text-gray-900">CV Preview</h3>
        {highlightKeywords.length > 0 && (
          <p className="text-xs text-gray-500 mt-0.5">
            Highlighting {highlightKeywords.length} keywords
          </p>
        )}
      </div>

      <div className="p-5 max-h-[600px] overflow-y-auto space-y-4">
        {sections.map((section, idx) => (
          <div key={idx}>
            <h4
              className="font-semibold text-gray-900 mb-2"
              style={{ fontSize: section.level === 1 ? "1rem" : "0.875rem" }}
            >
              {section.heading}
            </h4>
            <ul className="space-y-1">
              {section.content.map((item, itemIdx) => (
                <li
                  key={itemIdx}
                  className="text-sm text-gray-700 leading-relaxed"
                  dangerouslySetInnerHTML={{
                    __html: highlightText(item, highlightKeywords),
                  }}
                />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
