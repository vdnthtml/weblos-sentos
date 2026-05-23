'use client';

import { Calendar, Clock, FileVideo, HardDrive } from 'lucide-react';

interface VideoInfoProps {
  title: string;
  duration?: number;
  uploadDate?: string;
  fileSize?: number;
  format?: string;
  status?: 'processing' | 'completed' | 'failed';
}

export function VideoInfo({
  title,
  duration,
  uploadDate,
  fileSize,
  format,
  status = 'completed'
}: VideoInfoProps) {
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    if (mins >= 60) {
      const hours = Math.floor(mins / 60);
      const remainingMins = mins % 60;
      return `${hours}h ${remainingMins}m`;
    }
    return `${mins}m ${secs}s`;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes >= 1024 * 1024 * 1024) {
      return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
    }
    if (bytes >= 1024 * 1024) {
      return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }
    return `${(bytes / 1024).toFixed(2)} KB`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusColor = () => {
    switch (status) {
      case 'completed':
        return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'processing':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'failed':
        return 'bg-red-500/10 text-red-400 border-red-500/20';
      default:
        return 'bg-neutral-500/10 text-neutral-400 border-neutral-500/20';
    }
  };

  return (
    <div className="space-y-4">
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold text-white mb-2">{title}</h2>
        <div className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-medium ${getStatusColor()}`}>
          <div className="w-2 h-2 rounded-full bg-current mr-2 animate-pulse" />
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </div>
      </div>

      {/* Metadata Grid */}
      <div className="grid grid-cols-2 gap-3">
        {duration !== undefined && (
          <div className="bg-neutral-900 rounded-lg p-3 border border-neutral-800">
            <div className="flex items-center gap-2 text-neutral-400 text-xs mb-1">
              <Clock className="w-4 h-4" />
              <span>Duration</span>
            </div>
            <div className="text-white font-semibold">
              {formatDuration(duration)}
            </div>
          </div>
        )}

        {fileSize !== undefined && (
          <div className="bg-neutral-900 rounded-lg p-3 border border-neutral-800">
            <div className="flex items-center gap-2 text-neutral-400 text-xs mb-1">
              <HardDrive className="w-4 h-4" />
              <span>File Size</span>
            </div>
            <div className="text-white font-semibold">
              {formatFileSize(fileSize)}
            </div>
          </div>
        )}

        {uploadDate && (
          <div className="bg-neutral-900 rounded-lg p-3 border border-neutral-800">
            <div className="flex items-center gap-2 text-neutral-400 text-xs mb-1">
              <Calendar className="w-4 h-4" />
              <span>Uploaded</span>
            </div>
            <div className="text-white font-semibold">
              {formatDate(uploadDate)}
            </div>
          </div>
        )}

        {format && (
          <div className="bg-neutral-900 rounded-lg p-3 border border-neutral-800">
            <div className="flex items-center gap-2 text-neutral-400 text-xs mb-1">
              <FileVideo className="w-4 h-4" />
              <span>Format</span>
            </div>
            <div className="text-white font-semibold uppercase">
              {format}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
