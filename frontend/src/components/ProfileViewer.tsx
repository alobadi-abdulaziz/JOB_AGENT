"use client";

import { ChevronDown, ChevronRight, FileText } from "lucide-react";
import { useState } from "react";
import type { Profile, CVSection } from "@/types";

interface Props {
  profile: Profile;
}

export function ProfileViewer({ profile }: Props) {
  const [expandedSections, setExpandedSections] = useState<Set<number>>(new Set([0]));

  if (!profile.cv_data) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 text-center text-gray-500">
        No CV data available
      </div>
    );
  }

  const { sections, metadata } = profile.cv_data;

  const toggleSection = (idx: number) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-gray-600" />
          <h2 className="font-semibold text-gray-900">Parsed CV Profile</h2>
        </div>
        <div className="text-xs text-gray-500">
          {metadata.section_count} sections · {metadata.paragraph_count} paragraphs
        </div>
      </div>

      <div className="space-y-2">
        {sections.map((section: CVSection, idx: number) => {
          const isExpanded = expandedSections.has(idx);
          return (
            <div key={idx} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
              <button
                onClick={() => toggleSection(idx)}
                className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="text-xs font-medium bg-blue-100 text-blue-700 px-2 py-0.5 rounded"
                    style={{ marginLeft: `${(section.level - 1) * 8}px` }}
                  >
                    H{section.level}
                  </span>
                  <span className="font-medium text-gray-900">{section.heading}</span>
                  <span className="text-xs text-gray-500">
                    {section.content.length} items
                  </span>
                </div>
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                )}
              </button>

              {isExpanded && section.content.length > 0 && (
                <div className="px-5 pb-4 border-t border-gray-100">
                  <ul className="space-y-1.5 pt-3">
                    {section.content.map((item: string, itemIdx: number) => (
                      <li key={itemIdx} className="flex items-start gap-2 text-sm text-gray-700">
                        <span className="text-gray-300 mt-1">•</span>
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
