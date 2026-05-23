'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useVideoStore, useAuthStore } from '@/stores';
import { useFileUploadStatus } from '@/hooks/useFileUploadStatus';
import { wsClient } from '@/lib/websocket';
import { Upload, FileVideo, X, AlertCircle, Loader2, CheckCircle } from 'lucide-react';

interface FileDropZoneProps {
  className?: string;
}

export function FileDropZone({ className = '' }: FileDropZoneProps) {
  const router = useRouter();
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedVideoId, setUploadedVideoId] = useState<string | null>(null);

  const uploadVideo = useVideoStore((state) => state.uploadVideo);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const { status: uploadStatus, startPolling } = useFileUploadStatus(uploadedVideoId);

  // Supported video formats
  const supportedFormats = [
    'video/mp4',
    'video/webm',
    'video/ogg',
    'video/avi',
    'video/mov',
    'video/wmv',
    'video/flv',
    'video/mkv'
  ];

  const validateFile = (file: File): string | null => {
    // Check file type
    if (!supportedFormats.includes(file.type)) {
      return 'Please select a valid video file (MP4, WebM, MOV, AVI, etc.)';
    }

    // Check file size (max 500MB)
    const maxSize = 500 * 1024 * 1024; // 500MB in bytes
    if (file.size > maxSize) {
      return 'File size must be less than 500MB';
    }

    return null;
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    setError('');

    const files = Array.from(e.dataTransfer.files);
    if (files.length === 0) return;

    const file = files[0];
    const validationError = validateFile(file);

    if (validationError) {
      setError(validationError);
      return;
    }

    setSelectedFile(file);
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const validationError = validateFile(file);

    if (validationError) {
      setError(validationError);
      return;
    }

    setSelectedFile(file);
  }, []);

  const handleRemoveFile = useCallback(() => {
    setSelectedFile(null);
    setError('');
  }, []);

  const handleUpload = async () => {
    if (!selectedFile) return;

    // Skip authentication for drag & drop testing
    // if (!isAuthenticated) {
    //   router.push('/auth/sign-in');
    //   return;
    // }

    setIsUploading(true);
    setError('');

    try {
      const videoId = await uploadVideo({ file: selectedFile, platform: 'upload' });

      // Immediately redirect to analysis page after successful upload
      // This allows users to see their video while AI analysis is processing
      try {
        router.push(`/analysis/${videoId}`);
      } catch (redirectError) {
        // Handle redirect failures - fallback to showing upload success state
        console.error('Failed to redirect to analysis page:', redirectError);
        setError('Upload successful, but failed to navigate to analysis page. Please try refreshing.');
        
        // Set the uploaded video ID and use HTTP polling for updates
        setUploadedVideoId(videoId);
        // wsClient.subscribeToVideo(videoId); // DISABLED - using HTTP polling
        startPolling();
        setIsUploading(false);
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to upload video. Please try again.';
      setError(errorMsg);
      setIsUploading(false);
    }
  };

  // Cleanup on unmount (WebSocket disabled - using HTTP polling)
  useEffect(() => {
    return () => {
      if (uploadedVideoId) {
        // wsClient.unsubscribeFromVideo(uploadedVideoId); // DISABLED - using HTTP polling
      }
    };
  }, [uploadedVideoId]);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className={`w-full max-w-3xl mx-auto px-6 ${className}`}>
      {/* Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-xl p-8 transition-all duration-200 ${
          isDragOver
            ? 'border-brand-500 bg-brand-50'
            : selectedFile
            ? 'border-green-300 bg-green-50'
            : error
            ? 'border-red-300 bg-red-50'
            : 'border-gray-300 bg-gray-50 hover:border-gray-400'
        }`}
      >
        {selectedFile ? (
          /* Selected File Display */
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
              {uploadStatus.status === 'completed' ? (
                <CheckCircle className="w-12 h-12 text-green-500" />
              ) : uploadStatus.status === 'failed' ? (
                <AlertCircle className="w-12 h-12 text-red-500" />
              ) : isUploading ? (
                <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
              ) : (
                <FileVideo className="w-12 h-12 text-green-500" />
              )}
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {uploadStatus.status === 'completed' ? 'Analysis Complete!' :
               uploadStatus.status === 'failed' ? 'Upload Failed' :
               uploadStatus.status === 'processing' ? 'Processing Video...' :
               isUploading ? 'Uploading...' : 'File Selected'}
            </h3>
            <div className="bg-white rounded-lg p-4 mb-4 border border-green-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileVideo className="w-6 h-6 text-green-500" />
                  <div className="text-left">
                    <p className="font-medium text-gray-900 truncate max-w-xs">
                      {selectedFile.name}
                    </p>
                    <p className="text-sm text-gray-500">
                      {formatFileSize(selectedFile.size)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleRemoveFile}
                  disabled={isUploading}
                  className="p-1 text-gray-400 hover:text-red-500 transition-colors disabled:opacity-50"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            {uploadStatus.status === 'completed' ? (
              <button
                onClick={() => router.push(`/analysis/${uploadedVideoId}`)}
                className="px-6 py-3 rounded-lg font-medium bg-green-500 text-white hover:bg-green-600 transition-all"
              >
                View Analysis Results
              </button>
            ) : uploadStatus.status === 'failed' ? (
              <div className="space-y-2">
                <p className="text-red-600 text-sm">{uploadStatus.error || 'Processing failed'}</p>
                <button
                  onClick={() => {
                    setSelectedFile(null);
                    setUploadedVideoId(null);
                    setError('');
                  }}
                  className="px-6 py-3 rounded-lg font-medium bg-red-500 text-white hover:bg-red-600 transition-all"
                >
                  Try Again
                </button>
              </div>
            ) : uploadedVideoId ? (
              <div className="space-y-2">
                <div className="text-sm text-gray-600">
                  Processing... This may take a few minutes.
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadStatus.progress}%` }}
                  />
                </div>
              </div>
            ) : (
              <button
                onClick={handleUpload}
                disabled={isUploading}
                className={`px-6 py-3 rounded-lg font-medium transition-all ${
                  isUploading
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-brand-500 text-white hover:bg-brand-600'
                }`}
              >
                {isUploading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Uploading...</span>
                  </div>
                ) : (
                  'Analyze Video'
                )}
              </button>
            )}
          </div>
        ) : (
          /* Drop Zone Display */
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
              <Upload className={`w-12 h-12 ${isDragOver ? 'text-brand-500' : 'text-gray-400'}`} />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {isDragOver ? 'Drop your video here' : 'Upload a video file'}
            </h3>
            <p className="text-gray-600 mb-6">
              Drag and drop your video file here, or click to browse
            </p>

            {/* File Input */}
            <label className="inline-block">
              <input
                type="file"
                accept="video/*"
                onChange={handleFileSelect}
                disabled={isUploading}
                className="hidden"
              />
              <span className={`px-6 py-3 bg-brand-500 text-white rounded-lg font-medium cursor-pointer hover:bg-brand-600 transition-colors inline-block ${
                isUploading ? 'opacity-50 cursor-not-allowed' : ''
              }`}>
                Choose File
              </span>
            </label>

            <p className="text-sm text-gray-500 mt-4">
              Supported formats: MP4, WebM, MOV, AVI, WMV, FLV, MKV (max 500MB)
            </p>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Helper Text */}
      {!error && !selectedFile && (
        <div className="mt-6 max-w-2xl mx-auto">
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
            <p className="text-sm font-medium text-gray-900 mb-3">
              How it works:
            </p>
            <ol className="text-sm text-gray-600 space-y-2">
              <li className="flex gap-3">
                <span className="font-semibold text-brand-500">1.</span>
                <span>Upload your video file using drag & drop or file picker</span>
              </li>
              <li className="flex gap-3">
                <span className="font-semibold text-brand-500">2.</span>
                <span>Wait ~1-3 minutes while we analyze the content</span>
              </li>
              <li className="flex gap-3">
                <span className="font-semibold text-brand-500">3.</span>
                <span>View detailed scene-by-scene breakdown and insights</span>
              </li>
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
