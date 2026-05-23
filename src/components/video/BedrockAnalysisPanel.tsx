'use client';

import React, { useState, useEffect, useMemo, memo } from 'react';
import { ChevronDown, ChevronRight, Brain, Clock, Play, AlertTriangle } from 'lucide-react';
import { SceneNavigator } from './SceneNavigator';
import { AnalyticalFlags } from './AnalyticalFlags';
import { parseBedrockAnalysis, isAnalysisError } from '@/lib/bedrockMarkdownParser';
import { useMemoizedCallback } from '@/lib/performanceOptimizations';
import { useErrorHandler } from '@/lib/errorHandling';
import { BedrockErrorFallback } from '@/components/error/BedrockErrorFallback';
import { RetryMechanism } from '@/components/error/RetryMechanism';

interface BedrockAnalysisPanelProps {
  bedrockAnalysis?: string; // Raw markdown from Bedrock (optional during loading)
  currentTime: number;
  onSceneClick: (timestamp: number) => void;
  onTimeSeek: (timestamp: number) => void;
  videoId: string;
  isLoading: boolean;
  processingStatus?: 'uploading' | 'processing' | 'completed' | 'failed';
}

interface BedrockScene {
  sceneId: number;
  title: string;
  startTime: number;
  endTime: number;
  narrativeBeat: string;
  transcript: string;
  visuals?: string;
  audio?: string;
  atmosphere?: string;
}

interface AnalyticalFlag {
  timestamp: number;
  category: string;
  type: 'success' | 'warning' | 'info';
  title: string;
  description: string;
}

interface ParsedBedrockAnalysis {
  title: string;
  metrics: {
    totalScenes: number;
    avgSceneDuration: number;
    textMatches: number;
    jargonDetections: number;
    ramblingDetections: number;
  };
  scenes: BedrockScene[];
  flags: AnalyticalFlag[];
  summary: string;
}

export function BedrockAnalysisPanel({
  bedrockAnalysis,
  currentTime,
  onSceneClick,
  onTimeSeek,
  videoId,
  isLoading,
  processingStatus = 'processing'
}: BedrockAnalysisPanelProps) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['summary', 'scenes']));
  const [activeSceneId, setActiveSceneId] = useState<number | null>(null);
  const [retryAttempts, setRetryAttempts] = useState(0);

  // Error handling hook with retry logic
  const { handleBedrockError, withRetry } = useErrorHandler({
    enableRetry: true,
    retryConfig: {
      maxRetries: 3,
      baseDelay: 2000,
      backoffMultiplier: 2
    },
    onError: (error) => {
      console.error('Bedrock analysis error:', error);
    },
    onRetry: (attempt) => {
      setRetryAttempts(attempt);
      console.log(`Retrying analysis fetch (attempt ${attempt})`);
    }
  });

  // Retry function for failed analysis
  const retryAnalysis = async () => {
    try {
      // This would typically refetch the analysis from the API
      // For now, we'll just reload the page as a fallback
      window.location.reload();
    } catch (error) {
      console.error('Retry failed:', error);
    }
  };

  // Parse Bedrock markdown analysis with enhanced error handling
  const { parsedAnalysis, analysisError } = useMemo(() => {
    if (!bedrockAnalysis) {
      return { 
        parsedAnalysis: null, 
        analysisError: null 
      };
    }

    try {
      const result = parseBedrockAnalysis(bedrockAnalysis);

      if (isAnalysisError(result)) {
        console.warn('Analysis parsing error:', result.message);
        return { 
          parsedAnalysis: null, 
          analysisError: result 
        };
      }

      return { 
        parsedAnalysis: result, 
        analysisError: null 
      };
    } catch (error) {
      const errorState = handleBedrockError(error as Error, bedrockAnalysis);
      return { 
        parsedAnalysis: null, 
        analysisError: errorState 
      };
    }
  }, [bedrockAnalysis, handleBedrockError]);

  // Memoized callbacks for better performance
  const handleSceneClick = useMemoizedCallback((timestamp: number) => {
    onSceneClick(timestamp);
  }, [onSceneClick]);

  const handleTimeSeek = useMemoizedCallback((timestamp: number) => {
    onTimeSeek(timestamp);
  }, [onTimeSeek]);

  // Determine active scene based on current time
  useEffect(() => {
    if (parsedAnalysis?.scenes && currentTime !== undefined) {
      const activeScene = parsedAnalysis.scenes.find(scene =>
        currentTime >= scene.startTime && currentTime <= scene.endTime
      );
      setActiveSceneId(activeScene?.sceneId || null);
    }
  }, [currentTime, parsedAnalysis]);

  // Auto-scroll to active scene
  useEffect(() => {
    if (activeSceneId) {
      const sceneElement = document.getElementById(`bedrock-scene-${activeSceneId}`);
      if (sceneElement && typeof sceneElement.scrollIntoView === 'function') {
        sceneElement.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });
      }
    }
  }, [activeSceneId]);

  // Removed duplicate handleSceneClick - using memoized version above

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  // Loading state
  if (isLoading || (!bedrockAnalysis && processingStatus !== 'completed')) {
    return (
      <div className="h-full flex flex-col bg-white">
        <LoadingState
          status={processingStatus}
          videoId={videoId}
        />
      </div>
    );
  }

  // Error state - show enhanced error fallback with retry mechanism
  if (!parsedAnalysis && analysisError) {
    return (
      <div className="h-full flex flex-col bg-white">
        <BedrockErrorFallback
          error={analysisError}
          onRetry={retryAnalysis}
          onRefresh={() => window.location.reload()}
          videoId={videoId}
          showFallbackContent={true}
        />
        
        {/* Show retry mechanism for recoverable errors */}
        {(analysisError.type === 'network_error' || analysisError.type === 'parsing_error') && (
          <div className="p-4 border-t border-gray-200">
            <RetryMechanism
              onRetry={retryAnalysis}
              maxRetries={3}
              baseDelay={2000}
              autoRetry={analysisError.type === 'network_error'}
              retryCondition={() => analysisError.type === 'network_error'}
              onMaxRetriesReached={() => {
                console.log('Max retries reached for analysis');
              }}
              onSuccess={() => {
                console.log('Analysis retry succeeded');
              }}
            />
          </div>
        )}
      </div>
    );
  }

  // No analysis and no error - still loading
  if (!parsedAnalysis && !analysisError) {
    return (
      <div className="h-full flex flex-col bg-white">
        <LoadingState
          status={processingStatus}
          videoId={videoId}
        />
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-white">
      <div className="p-6 space-y-6">
        {/* AI Analysis Header */}
        <div className="border-b border-gray-200 pb-4">
          <div className="flex items-center gap-3 mb-2">
            <Brain className="w-6 h-6 text-purple-600" />
            <h2 className="text-xl font-semibold text-gray-900">AI Analysis</h2>
          </div>
          <p className="text-sm text-gray-600">{parsedAnalysis.title}</p>
        </div>

        {/* Performance Metrics */}
        <Section
          title="Performance Metrics"
          icon={<Clock className="w-5 h-5" />}
          isExpanded={expandedSections.has('metrics')}
          onToggle={() => toggleSection('metrics')}
        >
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            <MetricCard
              label="Total Scenes"
              value={parsedAnalysis.metrics.totalScenes.toString()}
            />
            <MetricCard
              label="Avg Duration"
              value={`${parsedAnalysis.metrics.avgSceneDuration.toFixed(1)}s`}
            />
            <MetricCard
              label="Text Matches"
              value={parsedAnalysis.metrics.textMatches.toString()}
            />
            <MetricCard
              label="Jargon Detected"
              value={parsedAnalysis.metrics.jargonDetections.toString()}
              type={parsedAnalysis.metrics.jargonDetections > 0 ? 'warning' : 'success'}
            />
            <MetricCard
              label="Rambling Detected"
              value={parsedAnalysis.metrics.ramblingDetections.toString()}
              type={parsedAnalysis.metrics.ramblingDetections > 0 ? 'warning' : 'success'}
            />
          </div>
        </Section>

        {/* Analytical Flags */}
        {parsedAnalysis.flags.length > 0 && (
          <Section
            title={`Analytical Flags (${parsedAnalysis.flags.length})`}
            icon={<AlertTriangle className="w-5 h-5" />}
            isExpanded={expandedSections.has('flags')}
            onToggle={() => toggleSection('flags')}
          >
            <AnalyticalFlags
              flags={parsedAnalysis.flags}
              onFlagClick={handleSceneClick}
              currentTime={currentTime}
              showTimestamps={true}
            />
          </Section>
        )}

        {/* Scene Navigation */}
        <Section
          title={`AI Scene Navigation (${parsedAnalysis.scenes.length})`}
          icon={<Play className="w-5 h-5" />}
          isExpanded={expandedSections.has('scenes')}
          onToggle={() => toggleSection('scenes')}
        >
          <SceneNavigator
            scenes={parsedAnalysis.scenes}
            currentTime={currentTime}
            onSceneClick={handleSceneClick}
          />
        </Section>
      </div>
    </div>
  );
}

// Memoized export for better performance
export const MemoizedBedrockAnalysisPanel = memo(BedrockAnalysisPanel);

// Loading State Component
function LoadingState({
  status,
  videoId
}: {
  status: 'uploading' | 'processing' | 'completed' | 'failed';
  videoId: string;
}) {
  const getStatusInfo = () => {
    switch (status) {
      case 'uploading':
        return {
          icon: '📤',
          title: 'Uploading Video',
          description: 'Your video is being uploaded to our servers...',
          color: 'blue'
        };
      case 'processing':
        return {
          icon: '🧠',
          title: 'AI Analysis in Progress',
          description: 'Our AI is analyzing your video content. This may take a few minutes...',
          color: 'purple'
        };
      case 'completed':
        return {
          icon: '✅',
          title: 'Analysis Complete',
          description: 'Your video analysis is ready!',
          color: 'green'
        };
      case 'failed':
        return {
          icon: '❌',
          title: 'Analysis Failed',
          description: 'There was an error processing your video. Please try again.',
          color: 'red'
        };
      default:
        return {
          icon: '⏳',
          title: 'Processing',
          description: 'Please wait...',
          color: 'gray'
        };
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <div className="h-full flex items-center justify-center bg-gray-50">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-4">{statusInfo.icon}</div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">{statusInfo.title}</h3>
        <p className="text-gray-600 mb-6">{statusInfo.description}</p>

        {status === 'processing' && (
          <div className="space-y-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-purple-600 h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
            </div>
            <div className="text-sm text-gray-500">
              <p>Analyzing scenes and content...</p>
              <p className="mt-1">Video ID: {videoId}</p>
            </div>
          </div>
        )}

        {status === 'failed' && (
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry Analysis
          </button>
        )}
      </div>
    </div>
  );
}

// Section Component
function Section({
  title,
  icon,
  children,
  isExpanded,
  onToggle
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="border border-gray-200 rounded-lg">
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 p-4 text-left hover:bg-gray-50 transition-colors"
      >
        {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        {icon}
        <span className="font-medium text-gray-900">{title}</span>
      </button>
      {isExpanded && (
        <div className="px-4 pb-4">
          {children}
        </div>
      )}
    </div>
  );
}

// Metric Card Component
function MetricCard({
  label,
  value,
  type = 'neutral'
}: {
  label: string;
  value: string;
  type?: 'success' | 'warning' | 'neutral';
}) {
  const getColorClasses = () => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  return (
    <div className={`p-3 rounded-lg border ${getColorClasses()}`}>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-sm opacity-75">{label}</div>
    </div>
  );
}



// Bedrock Scene Card Component
function BedrockSceneCard({
  scene,
  isActive = false,
  onSceneClick,
  formatTime
}: {
  scene: BedrockScene;
  isActive?: boolean;
  onSceneClick: (timestamp: number) => void;
  formatTime: (seconds: number) => string;
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div
      id={`bedrock-scene-${scene.sceneId}`}
      className={`border rounded-lg p-4 transition-all cursor-pointer hover:shadow-md ${isActive
        ? 'border-purple-500 bg-purple-50 shadow-md'
        : 'border-gray-200 hover:border-gray-300'
        }`}
      onClick={() => onSceneClick(scene.startTime)}
    >
      {/* Scene Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <span className={`font-medium ${isActive ? 'text-purple-900' : 'text-gray-900'}`}>
            Scene {scene.sceneId}: {scene.title}
            {isActive && <span className="ml-2 text-purple-600">▶</span>}
          </span>
        </div>
        <div className={`text-sm cursor-pointer hover:text-purple-600 ${isActive ? 'text-purple-600 font-medium' : 'text-gray-500'}`}>
          {formatTime(scene.startTime)} - {formatTime(scene.endTime)}
        </div>
      </div>

      {/* Transcript */}
      <div className="mb-3">
        <div className="flex items-center gap-2 mb-2">
          <Brain className="w-4 h-4 text-purple-600" />
          <span className="text-sm font-medium text-purple-900">Content</span>
        </div>
        <p className={`text-sm p-3 rounded-lg ${isActive ? 'text-purple-800 bg-purple-100' : 'text-gray-700 bg-purple-50'
          }`}>
          {scene.transcript}
        </p>
      </div>

      {/* Expand/Collapse for more details */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          setIsExpanded(!isExpanded);
        }}
        className="text-sm text-purple-600 hover:text-purple-800 transition-colors"
      >
        {isExpanded ? 'Show less' : 'Show analysis details'}
      </button>

      {/* Expanded Details */}
      {isExpanded && (
        <div className="mt-3 pt-3 border-t border-gray-200 space-y-3">
          {scene.visuals && (
            <div>
              <div className="text-sm font-medium text-gray-900 mb-1">Visuals:</div>
              <p className="text-sm text-gray-700">{scene.visuals}</p>
            </div>
          )}
          {scene.audio && (
            <div>
              <div className="text-sm font-medium text-gray-900 mb-1">Audio:</div>
              <p className="text-sm text-gray-700">{scene.audio}</p>
            </div>
          )}
          {scene.atmosphere && (
            <div>
              <div className="text-sm font-medium text-gray-900 mb-1">Atmosphere & Impact:</div>
              <p className="text-sm text-gray-700">{scene.atmosphere}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}