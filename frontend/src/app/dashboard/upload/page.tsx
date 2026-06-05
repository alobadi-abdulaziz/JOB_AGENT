"use client";

import { CVUploader } from "@/components/CVUploader";
import { ProfileViewer } from "@/components/ProfileViewer";
import { useProfile } from "@/hooks/useProfile";
import { LoadingState } from "@/components/LoadingState";

export default function UploadPage() {
  const { data: profile, isLoading } = useProfile();

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Your CV</h1>
        <p className="text-gray-600 mt-1">
          Upload your DOCX CV. We&apos;ll parse it and use it for all your tailoring sessions.
        </p>
      </div>

      <CVUploader existingProfile={profile ?? null} />

      {isLoading && <LoadingState message="Loading profile..." />}

      {!isLoading && profile && (
        <div className="mt-8">
          <ProfileViewer profile={profile} />
        </div>
      )}
    </div>
  );
}
