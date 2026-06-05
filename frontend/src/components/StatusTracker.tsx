"use client";

import { CheckCircle, Circle, Loader2 } from "lucide-react";
import type { JobStatus } from "@/types";

const steps: { key: JobStatus[]; label: string; description: string }[] = [
  {
    key: ["pending"],
    label: "Queued",
    description: "Job submitted to queue",
  },
  {
    key: ["analyzing"],
    label: "Analyzing",
    description: "Extracting keywords and scoring your CV",
  },
  {
    key: ["analyzed"],
    label: "Analysis complete",
    description: "Match score and edits ready",
  },
  {
    key: ["generating"],
    label: "Generating",
    description: "Applying edits and creating DOCX/PDF",
  },
  {
    key: ["completed"],
    label: "Complete",
    description: "Your tailored CV is ready to download",
  },
];

const STATUS_ORDER: JobStatus[] = [
  "pending",
  "analyzing",
  "analyzed",
  "generating",
  "completed",
];

function getStepStatus(stepStatuses: JobStatus[], currentStatus: JobStatus) {
  if (currentStatus === "failed") return "error";

  const currentIdx = STATUS_ORDER.indexOf(currentStatus);
  const stepIdx = Math.max(...stepStatuses.map((s) => STATUS_ORDER.indexOf(s)));

  if (stepIdx < currentIdx) return "complete";
  if (stepStatuses.includes(currentStatus)) return "active";
  return "pending";
}

interface Props {
  status: JobStatus;
}

export function StatusTracker({ status }: Props) {
  if (status === "failed") {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl px-5 py-4">
        <p className="text-sm font-medium text-red-800">Processing failed</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl px-5 py-4">
      <div className="flex items-center justify-between">
        {steps.map((step, idx) => {
          const stepStatus = getStepStatus(step.key, status);
          const isLast = idx === steps.length - 1;

          return (
            <div key={idx} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div className="mb-2">
                  {stepStatus === "complete" ? (
                    <CheckCircle className="w-6 h-6 text-green-500" />
                  ) : stepStatus === "active" ? (
                    <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
                  ) : (
                    <Circle className="w-6 h-6 text-gray-300" />
                  )}
                </div>
                <p className={`text-xs font-medium text-center ${
                  stepStatus === "complete"
                    ? "text-green-600"
                    : stepStatus === "active"
                    ? "text-blue-600"
                    : "text-gray-400"
                }`}>
                  {step.label}
                </p>
              </div>
              {!isLast && (
                <div className={`flex-1 h-0.5 mx-2 ${
                  getStepStatus(step.key, status) === "complete"
                    ? "bg-green-200"
                    : "bg-gray-100"
                }`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
