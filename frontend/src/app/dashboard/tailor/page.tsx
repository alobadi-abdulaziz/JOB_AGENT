"use client";

import { useRouter } from "next/navigation";
import { JobDescriptionInput } from "@/components/JobDescriptionInput";
import { StatusTracker } from "@/components/StatusTracker";
import { useProfile } from "@/hooks/useProfile";
import { useAnalyzeJob, useJobStatus } from "@/hooks/useTailor";
import { useTailorStore } from "@/stores/tailorStore";
import { getErrorMessage } from "@/lib/api";
import { AlertCircle, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

export default function TailorPage() {
  const router = useRouter();
  const { data: profile } = useProfile();
  const analyze = useAnalyzeJob();
  const currentJobId = useTailorStore((s) => s.currentJobId);
  const { data: jobStatus } = useJobStatus(currentJobId);

  // Redirect to result page when analysis is complete
  useEffect(() => {
    if (jobStatus?.status === "analyzed" || jobStatus?.status === "completed") {
      router.push(`/dashboard/result/${currentJobId}`);
    }
  }, [jobStatus?.status, currentJobId, router]);

  const handleSubmit = async (jobDescription: string) => {
    analyze.mutate(jobDescription);
  };

  if (!profile) {
    return (
      <div className="p-6 max-w-3xl mx-auto">
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 text-center">
          <AlertCircle className="w-8 h-8 text-yellow-600 mx-auto mb-3" />
          <h3 className="font-semibold text-yellow-900 mb-2">No CV uploaded yet</h3>
          <p className="text-sm text-yellow-700 mb-4">
            Please upload your CV before tailoring it to a job description.
          </p>
          <Link
            href="/dashboard/upload"
            className="inline-flex items-center gap-2 bg-yellow-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-yellow-700 transition-colors"
          >
            Upload CV
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Tailor your CV</h1>
        <p className="text-gray-600 mt-1">
          Paste a job description and our AI will analyze it against your CV profile.
        </p>
      </div>

      {/* Status tracker for in-progress job */}
      {currentJobId && jobStatus && (
        <div className="mb-6">
          <StatusTracker status={jobStatus.status} />
        </div>
      )}

      {/* Error state */}
      {analyze.isError && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {getErrorMessage(analyze.error)}
        </div>
      )}

      {/* Job description input */}
      {!analyze.isPending && !currentJobId && (
        <JobDescriptionInput onSubmit={handleSubmit} isLoading={analyze.isPending} />
      )}

      {analyze.isPending && (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Submitting job description...</p>
        </div>
      )}
    </div>
  );
}
