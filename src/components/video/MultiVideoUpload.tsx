"use client";
import { useState, useCallback } from "react";
import { Upload, X, CheckCircle, AlertCircle, Loader2, FolderOpen } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useDropzone } from "react-dropzone";
import { apiClient } from "@/lib/api";

interface UploadFile {
  id: string;
  file: File;
  status: "pending" | "uploading" | "processing" | "completed" | "error";
  progress: number;
  videoId?: string;
  error?: string;
}

interface MultiVideoUploadProps {
  onUploadComplete?: (videoIds: string[]) => void;
  onSessionCreate?: (sessionId: string) => void;
}

export function MultiVideoUpload({ onUploadComplete, onSessionCreate }: MultiVideoUploadProps) {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles: UploadFile[] = acceptedFiles.map((file) => ({
      id: `${Date.now()}-${Math.random()}`,
      file,
      status: "pending",
      progress: 0,
    }));
    setFiles((prev) => [...prev, ...newFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "video/*": [".mp4", ".mov", ".avi", ".mkv", ".webm"],
    },
    multiple: true,
  });

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const uploadAll = async () => {
    if (files.length === 0) return;

    setIsUploading(true);
    const videoIds: string[] = [];

    try {
      // Create session first
      const sessionResponse = await apiClient.createSession({
        conversationId: `session-${Date.now()}`,
        title: `Batch Upload - ${new Date().toLocaleString()}`,
        videoIds: [],
      });

      const sessionId = sessionResponse.session?.sessionId;
      if (sessionId && onSessionCreate) {
        onSessionCreate(sessionId);
      }

      // Upload files sequentially with progress
      for (const fileItem of files) {
        if (fileItem.status === "completed") continue;

        try {
          // Update status to uploading
          setFiles((prev) =>
            prev.map((f) => (f.id === fileItem.id ? { ...f, status: "uploading", progress: 10 } : f))
          );

          // Upload video
          const uploadResponse = await apiClient.uploadVideoFile(fileItem.file, (progress) => {
            setFiles((prev) =>
              prev.map((f) => (f.id === fileItem.id ? { ...f, progress: Math.min(progress, 90) } : f))
            );
          });

          if (uploadResponse.success && uploadResponse.videoId) {
            const videoId = uploadResponse.videoId;
            videoIds.push(videoId);

            // Update to processing
            setFiles((prev) =>
              prev.map((f) =>
                f.id === fileItem.id ? { ...f, status: "processing", progress: 95, videoId } : f
              )
            );

            // Wait for analysis (simplified - you might want to poll)
            await new Promise((resolve) => setTimeout(resolve, 2000));

            // Mark as completed
            setFiles((prev) =>
              prev.map((f) => (f.id === fileItem.id ? { ...f, status: "completed", progress: 100 } : f))
            );
          } else {
            throw new Error(uploadResponse.message || "Upload failed");
          }
        } catch (error) {
          console.error(`Upload failed for ${fileItem.file.name}:`, error);
          setFiles((prev) =>
            prev.map((f) =>
              f.id === fileItem.id
                ? { ...f, status: "error", error: error instanceof Error ? error.message : "Upload failed" }
                : f
            )
          );
        }
      }

      if (onUploadComplete) {
        onUploadComplete(videoIds);
      }
    } catch (error) {
      console.error("Batch upload failed:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const getStatusIcon = (status: UploadFile["status"]) => {
    switch (status) {
      case "pending":
        return <FolderOpen size={20} className="text-gray-400" />;
      case "uploading":
      case "processing":
        return <Loader2 size={20} className="text-blue-500 animate-spin" />;
      case "completed":
        return <CheckCircle size={20} className="text-green-500" />;
      case "error":
        return <AlertCircle size={20} className="text-red-500" />;
    }
  };

  const getStatusText = (status: UploadFile["status"]) => {
    switch (status) {
      case "pending":
        return "Ready to upload";
      case "uploading":
        return "Uploading...";
      case "processing":
        return "Analyzing...";
      case "completed":
        return "Complete";
      case "error":
        return "Failed";
    }
  };

  const pendingCount = files.filter((f) => f.status === "pending").length;
  const completedCount = files.filter((f) => f.status === "completed").length;

  return (
    <div className="space-y-4">
      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-2xl p-8 transition-all cursor-pointer ${isDragActive
          ? "border-blue-500 bg-blue-500/10"
          : "border-gray-700 hover:border-gray-600 bg-gray-900/50"
          }`}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center">
            <Upload size={32} className="text-white" />
          </div>
          {isDragActive ? (
            <p className="text-white text-lg font-medium">Drop videos here...</p>
          ) : (
            <>
              <p className="text-white text-lg font-medium">
                Drag & drop videos here, or click to select
              </p>
              <p className="text-gray-400 text-sm">
                Supports: MP4, MOV, AVI, MKV, WebM • Multiple files allowed
              </p>
            </>
          )}
        </div>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-white font-medium">
              Upload Queue ({pendingCount} pending, {completedCount} completed)
            </h3>
            {pendingCount > 0 && !isUploading && (
              <button
                onClick={uploadAll}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all text-sm font-medium"
              >
                Upload All
              </button>
            )}
          </div>

          <AnimatePresence>
            {files.map((fileItem) => (
              <motion.div
                key={fileItem.id}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                className="bg-gray-900/80 backdrop-blur-sm border border-gray-800 rounded-xl p-4"
              >
                <div className="flex items-center gap-3">
                  {getStatusIcon(fileItem.status)}
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{fileItem.file.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-gray-400 text-xs">{getStatusText(fileItem.status)}</p>
                      {fileItem.status === "pending" && (
                        <span className="text-gray-500 text-xs">
                          • {(fileItem.file.size / 1024 / 1024).toFixed(2)} MB
                        </span>
                      )}
                    </div>
                    {fileItem.error && <p className="text-red-400 text-xs mt-1">{fileItem.error}</p>}

                    {/* Progress bar */}
                    {(fileItem.status === "uploading" || fileItem.status === "processing") && (
                      <div className="mt-2 w-full bg-gray-800 rounded-full h-1.5">
                        <motion.div
                          className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${fileItem.progress}%` }}
                          transition={{ duration: 0.3 }}
                        />
                      </div>
                    )}
                  </div>

                  {fileItem.status === "pending" && !isUploading && (
                    <button
                      onClick={() => removeFile(fileItem.id)}
                      className="text-gray-400 hover:text-red-500 transition-colors p-1"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}







