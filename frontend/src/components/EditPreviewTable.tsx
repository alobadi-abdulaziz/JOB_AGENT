"use client";

import { useState } from "react";
import type { EditLog } from "@/types";
import { getPriorityColor, getPriorityLabel } from "@/lib/utils";
import { ChevronDown, ChevronRight } from "lucide-react";

interface Props {
  edits: EditLog[];
}

export function EditPreviewTable({ edits }: Props) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  const toggleRow = (id: string) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const sortedEdits = [...edits].sort((a, b) => a.priority - b.priority);

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100">
        <h3 className="font-semibold text-gray-900">
          Suggested Edits ({edits.length})
        </h3>
        <p className="text-sm text-gray-500 mt-0.5">
          Click a row to see the full before/after comparison
        </p>
      </div>

      <div className="divide-y divide-gray-100">
        {sortedEdits.map((edit) => {
          const isExpanded = expandedRows.has(edit.id);
          return (
            <div key={edit.id}>
              <button
                onClick={() => toggleRow(edit.id)}
                className="w-full px-6 py-4 text-left hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                          {edit.section_name}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded border ${getPriorityColor(edit.priority)}`}>
                          {getPriorityLabel(edit.priority)}
                        </span>
                        {edit.applied && (
                          <span className="text-xs text-green-600 font-medium">Applied</span>
                        )}
                      </div>
                      <p className="text-sm text-gray-700 truncate">{edit.original_text}</p>
                    </div>
                  </div>
                </div>
              </button>

              {isExpanded && (
                <div className="px-6 pb-4 bg-gray-50 border-t border-gray-100">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 mb-2 flex items-center gap-1.5">
                        <span className="w-2 h-2 bg-red-400 rounded-full inline-block" />
                        Original
                      </p>
                      <div className="bg-white border border-red-100 rounded-lg p-3">
                        <p className="text-sm text-gray-700 leading-relaxed">{edit.original_text}</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 mb-2 flex items-center gap-1.5">
                        <span className="w-2 h-2 bg-green-400 rounded-full inline-block" />
                        Proposed
                      </p>
                      <div className="bg-white border border-green-100 rounded-lg p-3">
                        <p className="text-sm text-gray-700 leading-relaxed">{edit.proposed_text}</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                    <p className="text-xs text-blue-700">
                      <span className="font-medium">Why: </span>
                      {edit.reason}
                    </p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
