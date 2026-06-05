"use client";

import Link from "next/link";
import { FileText, History, Plus, Target, TrendingUp, Upload } from "lucide-react";
import { useMe } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useHistory } from "@/hooks/useTailor";
import { LoadingState } from "@/components/LoadingState";
import { formatRelativeTime, getScoreColor, getStatusColor, getStatusLabel } from "@/lib/utils";

export default function DashboardPage() {
  const { data: user } = useMe();
  const { data: profile, isLoading: profileLoading } = useProfile();
  const { data: history } = useHistory(1);

  const recentJobs = history?.slice(0, 5) ?? [];
  const completedJobs = history?.filter((j) => j.status === "completed") ?? [];
  const avgScore =
    completedJobs.length > 0
      ? Math.round(
          completedJobs.reduce(
            (sum, j) => sum + (j.analysis_result?.match?.match_score ?? 0),
            0
          ) / completedJobs.length
        )
      : null;

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Good {getTimeOfDay()}, {user?.full_name?.split(" ")[0] ?? "there"}
        </h1>
        <p className="text-gray-600 mt-1">Here's your CV tailoring dashboard.</p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-sm font-medium text-gray-600">Total jobs</span>
          </div>
          <div className="text-3xl font-bold text-gray-900">{history?.length ?? 0}</div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-sm font-medium text-gray-600">Avg match score</span>
          </div>
          <div className={`text-3xl font-bold ${avgScore ? getScoreColor(avgScore) : "text-gray-400"}`}>
            {avgScore !== null ? `${avgScore}%` : "—"}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-sm font-medium text-gray-600">CV status</span>
          </div>
          <div className="text-lg font-semibold text-gray-900">
            {profile ? (
              <span className="text-green-600">Uploaded</span>
            ) : (
              <span className="text-gray-400">Not uploaded</span>
            )}
          </div>
        </div>
      </div>

      {/* No CV prompt */}
      {!profileLoading && !profile && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-blue-900">Upload your CV to get started</h3>
            <p className="text-sm text-blue-700 mt-1">
              Upload your DOCX CV once and tailor it to any job description.
            </p>
          </div>
          <Link
            href="/dashboard/upload"
            className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            Upload CV
          </Link>
        </div>
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Link
          href="/dashboard/tailor"
          className="bg-white border border-gray-200 rounded-xl p-5 hover:border-blue-200 hover:bg-blue-50/30 transition-colors group"
        >
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-3 group-hover:bg-blue-200 transition-colors">
            <Plus className="w-5 h-5 text-blue-600" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">New tailoring</h3>
          <p className="text-sm text-gray-600">Paste a job description and get a tailored CV</p>
        </Link>

        <Link
          href="/dashboard/upload"
          className="bg-white border border-gray-200 rounded-xl p-5 hover:border-blue-200 hover:bg-blue-50/30 transition-colors group"
        >
          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center mb-3 group-hover:bg-indigo-200 transition-colors">
            <Upload className="w-5 h-5 text-indigo-600" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">
            {profile ? "Update CV" : "Upload CV"}
          </h3>
          <p className="text-sm text-gray-600">
            {profile ? `Current: ${profile.original_filename}` : "Upload your DOCX CV file"}
          </p>
        </Link>

        <Link
          href="/dashboard/history"
          className="bg-white border border-gray-200 rounded-xl p-5 hover:border-blue-200 hover:bg-blue-50/30 transition-colors group"
        >
          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mb-3 group-hover:bg-gray-200 transition-colors">
            <History className="w-5 h-5 text-gray-600" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">View history</h3>
          <p className="text-sm text-gray-600">See all your past tailoring sessions</p>
        </Link>
      </div>

      {/* Recent jobs */}
      {recentJobs.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Recent jobs</h2>
            <Link href="/dashboard/history" className="text-sm text-blue-600 hover:text-blue-700">
              View all
            </Link>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Job description</th>
                  <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Status</th>
                  <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Score</th>
                  <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {recentJobs.map((job, idx) => (
                  <tr key={job.id} className={`${idx < recentJobs.length - 1 ? "border-b border-gray-50" : ""}`}>
                    <td className="px-4 py-3">
                      <Link
                        href={`/dashboard/result/${job.id}`}
                        className="text-sm text-gray-900 hover:text-blue-600 transition-colors line-clamp-1 max-w-xs"
                      >
                        {job.analysis_result?.keywords?.job_title ?? "Untitled job"}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex text-xs px-2 py-1 rounded-full font-medium ${getStatusColor(job.status)}`}>
                        {getStatusLabel(job.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {job.analysis_result?.match?.match_score !== undefined ? (
                        <span className={`text-sm font-semibold ${getScoreColor(job.analysis_result.match.match_score)}`}>
                          {job.analysis_result.match.match_score}%
                        </span>
                      ) : (
                        <span className="text-sm text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">{formatRelativeTime(job.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function getTimeOfDay(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}
