"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { useHistory } from "@/hooks/useTailor";
import { LoadingState } from "@/components/LoadingState";
import { formatDate, getScoreColor, getStatusColor, getStatusLabel } from "@/lib/utils";

export default function HistoryPage() {
  const { data: jobs, isLoading } = useHistory(1);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">History</h1>
        <p className="text-gray-600 mt-1">All your past CV tailoring sessions.</p>
      </div>

      {isLoading && <LoadingState message="Loading history..." />}

      {!isLoading && (!jobs || jobs.length === 0) && (
        <div className="text-center py-16 text-gray-500">
          <p className="mb-4">No tailoring sessions yet.</p>
          <Link
            href="/dashboard/tailor"
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            Start your first session →
          </Link>
        </div>
      )}

      {jobs && jobs.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left text-xs font-medium text-gray-500 px-5 py-3">Job title</th>
                <th className="text-left text-xs font-medium text-gray-500 px-5 py-3">Status</th>
                <th className="text-left text-xs font-medium text-gray-500 px-5 py-3">Match score</th>
                <th className="text-left text-xs font-medium text-gray-500 px-5 py-3">Created</th>
                <th className="text-left text-xs font-medium text-gray-500 px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job, idx) => (
                <tr
                  key={job.id}
                  className={`hover:bg-gray-50 transition-colors ${idx < jobs.length - 1 ? "border-b border-gray-100" : ""}`}
                >
                  <td className="px-5 py-4">
                    <span className="text-sm font-medium text-gray-900">
                      {job.analysis_result?.keywords?.job_title ?? "Untitled job"}
                    </span>
                    {job.analysis_result?.keywords?.company_name && (
                      <span className="text-xs text-gray-500 block">
                        {job.analysis_result.keywords.company_name}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex text-xs px-2 py-1 rounded-full font-medium ${getStatusColor(job.status)}`}>
                      {getStatusLabel(job.status)}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    {job.analysis_result?.match?.match_score !== undefined ? (
                      <span className={`text-sm font-semibold ${getScoreColor(job.analysis_result.match.match_score)}`}>
                        {job.analysis_result.match.match_score}%
                      </span>
                    ) : (
                      <span className="text-sm text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-xs text-gray-500">{formatDate(job.created_at)}</td>
                  <td className="px-5 py-4">
                    <Link
                      href={`/dashboard/result/${job.id}`}
                      className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium"
                    >
                      View
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
