"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { CheckCircle, FileText, Upload, X } from "lucide-react";
import { useUploadCV } from "@/hooks/useProfile";
import { getErrorMessage } from "@/lib/api";
import type { Profile } from "@/types";
import { cn } from "@/lib/utils";

interface Props {
  existingProfile: Profile | null;
}

export function CVUploader({ existingProfile }: Props) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const upload = useUploadCV();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setSelectedFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "application/msword": [".doc"],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const handleUpload = async () => {
    if (!selectedFile) return;
    await upload.mutateAsync(selectedFile);
    setSelectedFile(null);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    upload.reset();
  };

  return (
    <div className="space-y-4">
      {/* Existing profile status */}
      {existingProfile && !selectedFile && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-green-900">CV uploaded</p>
            <p className="text-xs text-green-700">{existingProfile.original_filename}</p>
          </div>
          <div className="ml-auto text-xs text-green-600">
            {existingProfile.cv_data?.metadata?.section_count} sections detected
          </div>
        </div>
      )}

      {/* Success message */}
      {upload.isSuccess && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <p className="text-sm text-green-800 font-medium">CV uploaded and parsed successfully!</p>
        </div>
      )}

      {/* Error message */}
      {upload.isError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-sm text-red-700">{getErrorMessage(upload.error)}</p>
        </div>
      )}

      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all",
          isDragActive
            ? "border-blue-500 bg-blue-50"
            : "border-gray-300 hover:border-blue-400 hover:bg-gray-50"
        )}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-3">
          <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center">
            <Upload className="w-7 h-7 text-blue-600" />
          </div>
          {isDragActive ? (
            <p className="text-blue-600 font-medium">Drop your CV here</p>
          ) : (
            <>
              <p className="text-gray-900 font-medium">
                {existingProfile ? "Upload a new CV" : "Upload your CV"}
              </p>
              <p className="text-sm text-gray-500">
                Drag and drop your DOCX file here, or{" "}
                <span className="text-blue-600 underline">browse</span>
              </p>
              <p className="text-xs text-gray-400">DOCX format only • Max 10MB</p>
            </>
          )}
        </div>
      </div>

      {/* Selected file preview */}
      {selectedFile && (
        <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <FileText className="w-5 h-5 text-blue-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{selectedFile.name}</p>
            <p className="text-xs text-gray-500">
              {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
            </p>
          </div>
          <button
            onClick={handleRemoveFile}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Upload button */}
      {selectedFile && (
        <button
          onClick={handleUpload}
          disabled={upload.isPending}
          className="w-full bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {upload.isPending ? "Uploading and parsing..." : "Upload CV"}
        </button>
      )}
    </div>
  );
}
