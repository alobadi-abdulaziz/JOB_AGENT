"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, Download, RefreshCw } from "lucide-react";
import { useJobStatus, useJobEdits, useGenerateCV } from "@/hooks/useTailor";
import { MatchScoreCard } from "@/components/MatchScoreCard";
import { KeywordList } from "@/components/KeywordList";
import { EditPreviewTable } from "@/components/EditPreviewTable";
import { StatusTracker } from "@/components/StatusTracker";
import { LoadingState } from "@/components/LoadingState";
import { ErrorState } from "@/components/ErrorState";
import { tailorApi } from "@/lib/api";

interface Props {
  params: Promise<{ id: string }>;
}

export default function ResultPage({ params }: Props) {
  const { id } = use(params);
  const { data: job, isLoading, error } = useJobStatus(id);
  const { data: edits } = useJobEdits(id);
  const generate = useGenerateCV();

  if (isLoading) return <LoadingState message="Loading results..." />;
  if (error || !job) return <ErrorState message="Job not found" />;

  const analysis = job.analysis_result;
  const matchResult = analysis?.match;
  const keywords = analysis?.keywords;
  const isProcessing = ["pending", "analyzing", "generating"].includes(job.status);
  const canGenerate = job.status === "analyzed" && !job.output_docx_key;

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link href="/dashboard" className="text-gray-500 hover:text-gray-700 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {keywords?.job_title ?? "Job Analysis"}
          </h1>
          {keywords?.company_name && (
            <p className="text-gray-600">{keywords.company_name}</p>
          )}
        </div>
      </div>

      {/* Status tracker for in-progress */}
      {isProcessing && (
        <div className="mb-6">
          <StatusTracker status={job.status} />
          <p className="text-sm text-gray-500 text-center mt-3">
            This page refreshes automatically...
          </p>
        </div>
      )}

      {/* Failed state */}
      {job.status === "failed" && (
        <ErrorState message={job.error_message ?? "Analysis failed. Please try again."} />
      )}

      {/* Results */}
      {matchResult && (
        <div className="space-y-6">
          {/* Match score + download row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
              <MatchScoreCard matchResult={matchResult} />
            </div>
            <div className="md:col-span-2 bg-white border border-gray-200 rounded-xl p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Actions</h3>

              {canGenerate && (
                <button
                  onClick={() => generate.mutate(id)}
                  disabled={generate.isPending}
                  className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 mb-3"
                >
                  {generate.isPending ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-4 h-4" />
                      Generate tailored CV
                    </>
                  )}
                </button>
              )}

              {job.status === "completed" && (
                <div className="space-y-3">
                  <a
                    href={tailorApi.getDownloadUrl(id, "docx")}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Download DOCX
                  </a>
                  <a
                    href={tailorApi.getDownloadUrl(id, "pdf")}
                    className="w-full flex items-center justify-center gap-2 border border-blue-600 text-blue-600 px-6 py-3 rounded-lg font-medium hover:bg-blue-50 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Download PDF
                  </a>
                </div>
              )}

              {analysis?.edits_summary && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-700">{analysis.edits_summary}</p>
                  {analysis.estimated_score_after_edits && (
                    <p className="text-sm font-medium text-green-600 mt-2">
                      Estimated score after edits: {analysis.estimated_score_after_edits}%
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Keywords */}
          <KeywordList
            matched={matchResult.matched_keywords}
            missing={matchResult.missing_keywords}
            partial={matchResult.partially_matched}
          />

          {/* Edit suggestions */}
          {edits && edits.length > 0 && (
            <EditPreviewTable edits={edits} />
          )}

          {/* Gap analysis */}
          {matchResult.gap_analysis && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h3 className="font-semibold text-gray-900 mb-3">Gap Analysis</h3>
              <p className="text-sm text-gray-700 leading-relaxed">{matchResult.gap_analysis}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
