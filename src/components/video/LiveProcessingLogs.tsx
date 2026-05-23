'use client';

import { useEffect, useState, useRef } from 'react';
import { useVideoStore } from '@/stores/videoStore';
import { getWebSocketClient } from '@/lib/websocket';
import {
  Terminal,
  Play,
  CheckCircle,
  XCircle,
  Clock,
  Zap,
  Brain,
  Upload,
  Settings,
  Eye,
  MessageSquare,
  FileText
} from 'lucide-react';

interface ProcessingLog {
  id: string;
  timestamp: Date;
  stage: ProcessingStage;
  message: string;
  level: 'info' | 'success' | 'warning' | 'error';
  details?: any;
}

type ProcessingStage =
  | 'upload'
  | 's3_storage'
  | 'frame_extraction'
  | 'face_detection'
  | 'speech_recognition'
  | 'text_ocr'
  | 'audio_analysis'
  | 'aggregator'
  | 'bedrock'
  | 'complete'
  | 'error';

interface LiveProcessingLogsProps {
  videoId: string;
  isVisible?: boolean;
  onComplete?: () => void;
}

const STAGE_CONFIG = {
  upload: {
    icon: Upload,
    label: 'Upload',
    color: 'text-blue-500',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200'
  },
  s3_storage: {
    icon: Settings,
    label: 'S3 Storage',
    color: 'text-purple-500',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200'
  },

  frame_extraction: {
    icon: Eye,
    label: 'Frame Extraction',
    color: 'text-cyan-500',
    bgColor: 'bg-cyan-50',
    borderColor: 'border-cyan-200'
  },
  face_detection: {
    icon: Eye,
    label: 'Face Detection',
    color: 'text-green-500',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200'
  },
  speech_recognition: {
    icon: MessageSquare,
    label: 'Speech Recognition',
    color: 'text-indigo-500',
    bgColor: 'bg-indigo-50',
    borderColor: 'border-indigo-200'
  },
  text_ocr: {
    icon: FileText,
    label: 'Text OCR',
    color: 'text-pink-500',
    bgColor: 'bg-pink-50',
    borderColor: 'border-pink-200'
  },
  audio_analysis: {
    icon: MessageSquare,
    label: 'Audio Analysis',
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200'
  },
  aggregator: {
    icon: Settings,
    label: 'Data Aggregation',
    color: 'text-teal-500',
    bgColor: 'bg-teal-50',
    borderColor: 'border-teal-200'
  },
  bedrock: {
    icon: Brain,
    label: 'AI Analysis',
    color: 'text-violet-500',
    bgColor: 'bg-violet-50',
    borderColor: 'border-violet-200'
  },
  complete: {
    icon: CheckCircle,
    label: 'Complete',
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200'
  },
  error: {
    icon: XCircle,
    label: 'Error',
    color: 'text-red-500',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200'
  }
};

export function LiveProcessingLogs({ videoId, isVisible = true, onComplete }: LiveProcessingLogsProps) {
  const [logs, setLogs] = useState<ProcessingLog[]>([]);
  const [currentStage, setCurrentStage] = useState<ProcessingStage>('upload');
  const [completedStages, setCompletedStages] = useState<Set<ProcessingStage>>(new Set());
  const [isTerminalExpanded, setIsTerminalExpanded] = useState(false);
  const logsEndRef = useRef<HTMLDivElement>(null);
  const video = useVideoStore((state) => state.videos.find(v => v.id === videoId));

  // Auto-scroll to bottom when new logs are added
  useEffect(() => {
    if (logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  // Initialize with upload log
  useEffect(() => {
    if (videoId && logs.length === 0) {
      addLog('upload', 'Video upload initiated', 'info');
      setCurrentStage('upload');
    }
  }, [videoId]);

  // Listen to processing updates from WebSocket
  useEffect(() => {
    if (!videoId) return;

    const handleProcessingUpdate = (event: CustomEvent) => {
      const { videoId: eventVideoId, stage, message, progress, timestamp } = event.detail;

      if (eventVideoId !== videoId) return;

      // Map stage names to our internal stage types
      const mappedStage = mapStageFromEvent(stage);
      addLog(mappedStage, message, getLogLevel(stage), { progress, timestamp });

      if (mappedStage !== currentStage) {
        setCurrentStage(mappedStage);
        markStageCompleted(mappedStage);
      }
    };

    // Listen to custom processing update events
    window.addEventListener('processing-update', handleProcessingUpdate as EventListener);

    // Note: Step Function event handlers removed per requirements 1.1, 1.2

    const handleBedrockAnalyzing = (event: any) => {
      if (event.videoId !== videoId) return;

      addLog('bedrock', 'Starting AI analysis with AWS Bedrock', 'info');
      setCurrentStage('bedrock');
      markStageCompleted('aggregator');
    };

    const handleBedrockCompleted = (event: any) => {
      if (event.videoId !== videoId) return;

      addLog('bedrock', 'AI analysis completed successfully', 'success');
      markStageCompleted('bedrock');
    };

  }, [videoId, onComplete, currentStage]);

  // Update logs based on video status changes
  useEffect(() => {
    if (!video) return;

    if (video.status === 'analyzing' && video.progress > 0) {
      const stage = getStageFromProgress(video.progress);
      if (stage !== currentStage) {
        addLog(stage, `Processing stage: ${STAGE_CONFIG[stage].label}`, 'info');
        setCurrentStage(stage);
      }
    } else if (video.status === 'completed') {
      if (currentStage !== 'complete') {
        addLog('complete', 'Analysis completed successfully!', 'success');
        setCurrentStage('complete');
        markStageCompleted('complete');
      }
    } else if (video.status === 'failed') {
      addLog('error', video.errorMessage || 'Processing failed', 'error');
      setCurrentStage('error');
    }
  }, [video?.status, video?.progress, currentStage]);

  const addLog = (stage: ProcessingStage, message: string, level: ProcessingLog['level'], details?: any) => {
    const newLog: ProcessingLog = {
      id: `${Date.now()}-${Math.random()}`,
      timestamp: new Date(),
      stage,
      message,
      level,
      details
    };

    setLogs(prev => [...prev, newLog]);
  };

  const markStageCompleted = (stage: ProcessingStage) => {
    setCompletedStages(prev => {
      const newSet = new Set(prev);

      // Mark all previous stages as completed (Step Functions stage removed per requirements 1.1, 1.2)
      const stageOrder: ProcessingStage[] = [
        'upload', 's3_storage', 'frame_extraction',
        'face_detection', 'speech_recognition', 'text_ocr', 'audio_analysis',
        'aggregator', 'bedrock', 'complete'
      ];

      const currentIndex = stageOrder.indexOf(stage);
      for (let i = 0; i <= currentIndex; i++) {
        newSet.add(stageOrder[i]);
      }

      return newSet;
    });
  };

  const mapEventToStage = (status: string, message: string): ProcessingStage => {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('frame') || lowerMessage.includes('extract')) return 'frame_extraction';
    if (lowerMessage.includes('face') || lowerMessage.includes('retinaface')) return 'face_detection';
    if (lowerMessage.includes('speech') || lowerMessage.includes('whisper')) return 'speech_recognition';
    if (lowerMessage.includes('text') || lowerMessage.includes('ocr')) return 'text_ocr';
    if (lowerMessage.includes('audio') || lowerMessage.includes('sound')) return 'audio_analysis';
    if (lowerMessage.includes('aggregat')) return 'aggregator';
    if (lowerMessage.includes('bedrock') || lowerMessage.includes('ai')) return 'bedrock';

    return 'bedrock'; // Default to bedrock since Step Functions stage removed
  };

  const getStageFromProgress = (progress: number): ProcessingStage => {
    if (progress >= 100) return 'complete';
    if (progress >= 90) return 'bedrock';
    if (progress >= 80) return 'aggregator';
    if (progress >= 70) return 'audio_analysis';
    if (progress >= 60) return 'text_ocr';
    if (progress >= 50) return 'speech_recognition';
    if (progress >= 40) return 'face_detection';
    if (progress >= 30) return 'frame_extraction';
    if (progress >= 20) return 'frame_extraction'; // Skip Step Functions stage
    if (progress >= 10) return 's3_storage';
    return 'upload';
  };

  const formatTimestamp = (timestamp: Date) => {
    return timestamp.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getLevelColor = (level: ProcessingLog['level']) => {
    switch (level) {
      case 'success': return 'text-green-400';
      case 'warning': return 'text-yellow-400';
      case 'error': return 'text-red-400';
      default: return 'text-gray-300';
    }
  };

  const getLevelPrefix = (level: ProcessingLog['level']) => {
    switch (level) {
      case 'success': return '✓';
      case 'warning': return '⚠';
      case 'error': return '✗';
      default: return '•';
    }
  };

  const mapStageFromEvent = (eventStage: string): ProcessingStage => {
    switch (eventStage) {
      // Step Functions stage removed per requirements 1.1, 1.2
      case 'bedrock_analyzing': return 'bedrock';
      case 'bedrock_completed': return 'bedrock';
      case 'analysis_complete': return 'complete';
      default: return eventStage as ProcessingStage;
    }
  };

  const getLogLevel = (stage: string): ProcessingLog['level'] => {
    if (stage.includes('completed') || stage.includes('complete')) return 'success';
    if (stage.includes('error') || stage.includes('failed')) return 'error';
    if (stage.includes('warning')) return 'warning';
    return 'info';
  };

  if (!isVisible) return null;

  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-gray-600" />
            <h3 className="font-medium text-gray-900">Live Processing Logs</h3>
            <span className="text-sm text-gray-500">({logs.length} entries)</span>
          </div>
          <button
            onClick={() => setIsTerminalExpanded(!isTerminalExpanded)}
            className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
          >
            {isTerminalExpanded ? 'Collapse' : 'Expand'}
          </button>
        </div>
      </div>

      {/* Stage Progress Indicators */}
      <div className="p-4 bg-gray-50 border-b border-gray-200">
        <div className="flex flex-wrap gap-2">
          {Object.entries(STAGE_CONFIG).map(([stage, config]) => {
            if (stage === 'error') return null; // Don't show error in normal flow

            const isCompleted = completedStages.has(stage as ProcessingStage);
            const isCurrent = currentStage === stage;
            const Icon = config.icon;

            return (
              <div
                key={stage}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${isCompleted
                  ? `${config.bgColor} ${config.color} ${config.borderColor} border`
                  : isCurrent
                    ? `${config.bgColor} ${config.color} ${config.borderColor} border animate-pulse`
                    : 'bg-gray-100 text-gray-400 border border-gray-200'
                  }`}
              >
                <Icon className="w-3 h-3" />
                <span>{config.label}</span>
                {isCompleted && <CheckCircle className="w-3 h-3" />}
                {isCurrent && !isCompleted && (
                  <div className="w-2 h-2 bg-current rounded-full animate-pulse" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Terminal-style Log Display */}
      <div
        className={`bg-gray-900 text-gray-100 font-mono text-sm transition-all duration-300 ${isTerminalExpanded ? 'max-h-96' : 'max-h-48'
          } overflow-y-auto`}
      >
        <div className="p-4 space-y-1">
          {logs.length === 0 ? (
            <div className="text-gray-400 italic">Waiting for processing logs...</div>
          ) : (
            logs.map((log) => {
              const config = STAGE_CONFIG[log.stage];
              return (
                <div key={log.id} className="flex items-start gap-3 py-1">
                  <span className="text-gray-500 text-xs mt-0.5 w-16 flex-shrink-0">
                    {formatTimestamp(log.timestamp)}
                  </span>
                  <span className={`${getLevelColor(log.level)} w-4 flex-shrink-0 mt-0.5`}>
                    {getLevelPrefix(log.level)}
                  </span>
                  <span className={`${config.color} text-xs uppercase font-semibold w-20 flex-shrink-0 mt-0.5`}>
                    [{config.label}]
                  </span>
                  <span className="text-gray-100 flex-1">
                    {log.message}
                  </span>
                </div>
              );
            })
          )}
          <div ref={logsEndRef} />
        </div>
      </div>

      {/* Current Status Footer */}
      <div className="bg-gray-50 px-4 py-3 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {currentStage !== 'error' ? (
              <>
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-sm text-gray-700">
                  Currently: {STAGE_CONFIG[currentStage].label}
                </span>
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4 text-red-500" />
                <span className="text-sm text-red-700">Processing failed</span>
              </>
            )}
          </div>
          <div className="text-xs text-gray-500">
            {video?.progress || 0}% complete
          </div>
        </div>
      </div>
    </div>
  );
}