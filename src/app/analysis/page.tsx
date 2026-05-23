'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { IconLoader2, IconArrowRight } from '@tabler/icons-react';
import { FileUpload } from '@/components/aceternity/file-upload';
import { BackgroundGradient } from '@/components/aceternity/background-gradient';
import { GeminiLayout } from '@/components/layout/GeminiLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useVideoStore } from '@/stores';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { UploadOptions } from '@/components/chat/UploadOptions';
import { apiClient } from '@/lib/api';
import { AccessibleModal } from '@/components/ui/AccessibleModal';

export default function AnalysisPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { uploadVideo } = useVideoStore();

  const [isUploading, setIsUploading] = useState(false);
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showUploadModal, setShowUploadModal] = useState(false);

  const handleFileChange = (files: File[]) => {
    setUploadFiles(files);
  };

  const handleStartUpload = async () => {
    if (uploadFiles.length === 0 || isUploading) return;

    if (!user) {
      alert('Please log in to upload videos');
      router.push('/auth/sign-in');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const fileToUpload = uploadFiles[uploadFiles.length - 1];
      console.log('📤 Starting upload:', fileToUpload.name);

      const videoId = await uploadVideo({
        file: fileToUpload,
        platform: 'upload',
        onProgress: (progress: number) => {
          setUploadProgress(progress);
        }
      });

      setUploadProgress(100);
      // Small delay to show 100%
      setTimeout(() => {
        router.push(`/analysis/${videoId}`);
      }, 500);

    } catch (error: any) {
      console.error("❌ Upload failed:", error);
      alert(`Upload failed: ${error?.message || "Unknown error"}`);
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleUrlUpload = async (urls: string[]) => {
    if (!user) {
      alert('Please log in to upload videos');
      router.push('/auth/sign-in');
      return;
    }

    if (!urls || urls.length === 0) return;
    
    // For analysis page, we'll process the first URL only (since analysis page shows one video)
    // If multiple URLs are provided, we'll show an alert and process the first one
    const url = urls[0];
    
    if (urls.length > 1) {
      alert(`Multiple URLs provided. Processing the first URL only. For multiple videos, please use the chat page.`);
    }

    setIsUploading(true);
    setUploadProgress(10); // Start with some progress

    try {
      console.log('🔗 Starting URL upload:', url);
      const response = await apiClient.uploadVideo(url);

      if (response.success && response.videoId) {
        setUploadProgress(100);
        setTimeout(() => {
          router.push(`/analysis/${response.videoId}`);
        }, 500);
      } else {
        throw new Error(response.message || 'Upload failed');
      }
    } catch (error: any) {
      console.error("❌ URL Upload failed:", error);
      alert(`Upload failed: ${error?.message || "Unknown error"}`);
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <GeminiLayout>
      <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 md:p-8 min-h-0 overflow-y-auto">
        <div className="w-full max-w-3xl flex flex-col items-center gap-6 sm:gap-8 mt-[-5vh]">
          {/* Title */}
          <div className="text-center mb-2">
            <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-2">
              Video Analysis
            </h1>
            <p className="text-neutral-400 text-base sm:text-lg">
              Upload a video to get detailed AI insights
            </p>
          </div>

          {/* Single Upload Button */}
          <div className="w-full relative group">
            <BackgroundGradient className="rounded-[22px] bg-white dark:bg-[#131314]">
              <div className="p-1">
                <div 
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowUploadModal(true);
                  }} 
                  className="cursor-pointer"
                >
                  <div style={{ pointerEvents: 'none' }}>
                    <FileUpload onChange={() => {}} />
                  </div>
                </div>
              </div>
            </BackgroundGradient>
          </div>

          {/* Info Chips */}
          <div className="flex flex-wrap justify-center gap-3 text-xs text-neutral-500">
            <span className="px-3 py-1 bg-[#1E1F20] rounded-full border border-neutral-800">MP4, MOV, AVI</span>
            <span className="px-3 py-1 bg-[#1E1F20] rounded-full border border-neutral-800">Max 500MB</span>
            <span className="px-3 py-1 bg-[#1E1F20] rounded-full border border-neutral-800">Secure Processing</span>
          </div>

        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 sm:p-6"
          onClick={() => setShowUploadModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-neutral-900 rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 max-w-2xl w-full border border-neutral-800 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Upload Video</h2>
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  setUploadFiles([]);
                }}
                className="text-neutral-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="max-w-4xl mx-auto w-full">
              <UploadOptions
                onFileSelect={(files) => {
                  setUploadFiles(files);
                }}
                onUrlSubmit={(urls) => {
                  setShowUploadModal(false);
                  handleUrlUpload(urls);
                }}
              />
            </div>

            {uploadFiles.length > 0 && (
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  handleStartUpload();
                }}
                disabled={isUploading}
                className={cn(
                  "w-full px-8 py-3 rounded-lg font-medium text-white shadow-lg transition-all flex items-center justify-center gap-2 mt-4",
                  isUploading
                    ? "bg-neutral-800 cursor-not-allowed"
                    : "bg-gradient-to-r from-blue-600 to-violet-600 hover:shadow-blue-500/25"
                )}
              >
                {isUploading ? (
                  <>
                    <IconLoader2 className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Start Analysis'
                )}
              </button>
            )}
          </motion.div>
        </motion.div>
      )}
    </GeminiLayout>
  );
}
