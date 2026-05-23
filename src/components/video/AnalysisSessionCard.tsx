"use client";
import { useState } from "react";
import { ChevronDown, ChevronRight, Video, Clock, Calendar, Play } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Scene {
  sceneId: number;
  timestamp: string;
  description: string;
  keyPoints?: string[];
}

interface VideoAnalysis {
  videoId: string;
  userId: string;
  summary: string;
  scenes: Scene[];
  transcription?: string;
  metadata: {
    duration: number;
    sceneCount: number;
    uploadDate: number;
  };
}

interface AnalysisSessionCardProps {
  session: {
    sessionId: string;
    title: string;
    videoIds: string[];
    createdAt: number;
    status: string;
  };
  videos: VideoAnalysis[];
  onVideoClick?: (videoId: string) => void;
}

export function AnalysisSessionCard({ session, videos, onVideoClick }: AnalysisSessionCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [expandedVideos, setExpandedVideos] = useState<Set<string>>(new Set());

  const toggleVideo = (videoId: string) => {
    setExpandedVideos((prev) => {
      const next = new Set(prev);
      if (next.has(videoId)) {
        next.delete(videoId);
      } else {
        next.add(videoId);
      }
      return next;
    });
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-gray-900/90 to-gray-800/90 backdrop-blur-sm border border-gray-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all"
    >
      {/* Session Header */}
      <div
        className="p-4 cursor-pointer hover:bg-white/5 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ rotate: isExpanded ? 90 : 0 }}
              transition={{ duration: 0.2 }}
              className="text-gray-400"
            >
              <ChevronRight size={20} />
            </motion.div>
            <div>
              <h3 className="text-white font-medium">{session.title}</h3>
              <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                <div className="flex items-center gap-1">
                  <Video size={12} />
                  <span>{session.videoIds.length} videos</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar size={12} />
                  <span>{formatDate(session.createdAt)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className={`px-3 py-1 rounded-full text-xs font-medium ${
            session.status === "completed"
              ? "bg-green-500/20 text-green-400"
              : session.status === "processing"
              ? "bg-blue-500/20 text-blue-400"
              : "bg-gray-500/20 text-gray-400"
          }`}>
            {session.status}
          </div>
        </div>
      </div>

      {/* Videos List */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-gray-700"
          >
            <div className="p-4 space-y-3">
              {videos.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-4">
                  No video analysis available yet
                </p>
              ) : (
                videos.map((video) => {
                  const isVideoExpanded = expandedVideos.has(video.videoId);
                  
                  return (
                    <div
                      key={video.videoId}
                      className="bg-black/30 border border-gray-700/50 rounded-xl overflow-hidden"
                    >
                      {/* Video Header */}
                      <div
                        className="p-3 cursor-pointer hover:bg-white/5 transition-colors"
                        onClick={() => toggleVideo(video.videoId)}
                      >
                        <div className="flex items-center gap-2">
                          <motion.div
                            animate={{ rotate: isVideoExpanded ? 90 : 0 }}
                            transition={{ duration: 0.2 }}
                            className="text-gray-500"
                          >
                            <ChevronRight size={16} />
                          </motion.div>
                          
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-300 truncate">
                              Video {video.videoId.slice(-8)}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs text-gray-500 flex items-center gap-1">
                                <Clock size={10} />
                                {formatDuration(video.metadata.duration)}
                              </span>
                              <span className="text-xs text-gray-500">
                                • {video.metadata.sceneCount} scenes
                              </span>
                            </div>
                          </div>

                          {onVideoClick && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onVideoClick(video.videoId);
                              }}
                              className="text-blue-400 hover:text-blue-300 p-2 hover:bg-blue-500/10 rounded-lg transition-colors"
                            >
                              <Play size={16} />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Video Details */}
                      <AnimatePresence>
                        {isVideoExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="border-t border-gray-700/50"
                          >
                            <div className="p-3 space-y-3">
                              {/* Summary */}
                              <div>
                                <h4 className="text-xs font-medium text-gray-400 mb-1">Summary</h4>
                                <p className="text-sm text-gray-300 leading-relaxed">
                                  {video.summary}
                                </p>
                              </div>

                              {/* Scenes */}
                              {video.scenes.length > 0 && (
                                <div>
                                  <h4 className="text-xs font-medium text-gray-400 mb-2">
                                    Key Scenes ({video.scenes.length})
                                  </h4>
                                  <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
                                    {video.scenes.map((scene) => (
                                      <div
                                        key={scene.sceneId}
                                        className="bg-gray-900/50 p-2 rounded-lg hover:bg-gray-900 transition-colors"
                                      >
                                        <div className="flex items-start gap-2">
                                          <span className="text-xs text-blue-400 font-mono mt-0.5">
                                            {scene.timestamp}
                                          </span>
                                          <p className="text-xs text-gray-400 flex-1">
                                            {scene.description}
                                          </p>
                                        </div>
                                        {scene.keyPoints && scene.keyPoints.length > 0 && (
                                          <ul className="mt-1 ml-6 space-y-0.5">
                                            {scene.keyPoints.map((point, idx) => (
                                              <li key={idx} className="text-xs text-gray-500">
                                                • {point}
                                              </li>
                                            ))}
                                          </ul>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Transcription Preview */}
                              {video.transcription && (
                                <div>
                                  <h4 className="text-xs font-medium text-gray-400 mb-1">
                                    Transcription Preview
                                  </h4>
                                  <p className="text-xs text-gray-500 line-clamp-3">
                                    {video.transcription}
                                  </p>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}







