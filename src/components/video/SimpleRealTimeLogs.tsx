'use client';

import { useEffect, useState } from 'react';
import { wsClient } from '@/lib/websocket';

interface LogMessage {
  id: string;
  message: string;
  type: 'info' | 'success' | 'error';
  timestamp: Date;
  progress?: number;
}

interface SimpleRealTimeLogsProps {
  videoId: string;
  isVisible?: boolean;
}

// Enhanced progress tracking with specific milestones
const translateMessageWithProgress = (rawMessage: string, progress?: number): { message: string; mappedProgress: number } => {
  const msg = rawMessage.toLowerCase();
  
  // Map backend progress to frontend progress (0-100% backend → 5-65% frontend)
  const mapStepFunctionProgress = (backendProgress: number): number => {
    return Math.round(5 + (backendProgress * 0.6));
  };
  
  // Handle specific progress milestones
  if (progress !== undefined) {
    const mappedProgress = mapStepFunctionProgress(progress);
    
    if (progress === 0 || mappedProgress <= 5) {
      return { message: '🚀 Starting video processing...', mappedProgress: 5 };
    }
    
    if (mappedProgress >= 5 && mappedProgress <= 65) {
      return { message: `🔄 Processing video... (${mappedProgress}%)`, mappedProgress };
    }
  }
  
  // Handle specific backend messages with fixed progress points
  if (msg.includes('aggregat') || msg.includes('combin') || msg.includes('merging')) {
    return { message: '📊 Combining analysis data...', mappedProgress: 70 };
  }
  
  if (msg.includes('bedrock') && (msg.includes('analyzing') || msg.includes('analysis') || msg.includes('ai'))) {
    return { message: '🧠 AI analyzing your video...', mappedProgress: 90 };
  }
  
  if (msg.includes('bedrock') && msg.includes('completed')) {
    return { message: '✅ AI analysis complete!', mappedProgress: 95 };
  }
  
  if (msg.includes('analysis') && msg.includes('complete')) {
    return { message: '✅ Analysis complete!', mappedProgress: 100 };
  }
  
  if (msg.includes('video analysis completed')) {
    return { message: '✅ Analysis complete!', mappedProgress: 100 };
  }
  
  if (msg.includes('error') || msg.includes('failed')) {
    return { message: '✗ Processing error occurred', mappedProgress: progress || 0 };
  }
  
  // Default processing message with progress
  const mappedProgress = progress ? mapStepFunctionProgress(progress) : 0;
  return { message: `● ${rawMessage}`, mappedProgress };
};

export function SimpleRealTimeLogs({ videoId, isVisible = true }: SimpleRealTimeLogsProps) {
  const [logs, setLogs] = useState<LogMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [currentProgress, setCurrentProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    if (!videoId || !isVisible) return;

    console.log(`🔌 Setting up real-time logs for video: ${videoId}`);
    console.log(`🎬 Component will listen for events matching videoId: "${videoId}"`);

    // Check WebSocket connection
    setIsConnected(wsClient.isConnected());

    // Subscribe to video updates
    if (wsClient.isConnected()) {
      wsClient.subscribeToVideo(videoId);
    }

    // Enhanced processing update handler with progress tracking
    const handleProcessingUpdate = (event: Event) => {
      const customEvent = event as CustomEvent;
      const { videoId: eventVideoId, message, progress, stage } = customEvent.detail;
      
      console.log(`📊 Received event for videoId: "${eventVideoId}", component expects: "${videoId}"`);
      console.log(`✅ VideoId Match: ${eventVideoId === videoId}`);
      
      if (eventVideoId !== videoId) {
        console.log(`❌ VideoId mismatch - ignoring event`);
        return;
      }
      
      console.log('📝 Received processing update:', customEvent.detail);
      
      const { message: translatedMessage, mappedProgress } = translateMessageWithProgress(
        message || `Processing (${progress || 0}%)`, 
        progress
      );
      
      const newLog: LogMessage = {
        id: `${Date.now()}-${Math.random()}`,
        message: translatedMessage,
        type: mappedProgress === 100 ? 'success' : 'info',
        timestamp: new Date(),
        progress: mappedProgress
      };
      
      setLogs(prev => [...prev.slice(-9), newLog]); // Keep only last 10 messages
      setCurrentProgress(mappedProgress);
      
      // Handle completion with auto-refresh
      if (mappedProgress === 100) {
        setIsComplete(true);
        console.log('🎉 Processing complete! Auto-refreshing in 2 seconds...');
        
        setTimeout(() => {
          console.log('🔄 Auto-refreshing page to show results...');
          window.location.reload();
        }, 2000);
      }
      
      console.log(`📝 Log: ${newLog.message} (${mappedProgress}%)`);
    };

    // Listen for processing updates
    if (typeof window !== 'undefined') {
      window.addEventListener('processing-update', handleProcessingUpdate);
    }

    // Also try to access socket directly as fallback
    const socket = (wsClient as any).socket;
    if (socket) {
      const handleStepFunction = (event: any) => {
        console.log(`📊 Direct WebSocket event for videoId: "${event.videoId}", component expects: "${videoId}"`);
        console.log(`✅ Direct VideoId Match: ${event.videoId === videoId}`);
        
        if (event.videoId !== videoId) {
          console.log(`❌ Direct VideoId mismatch - ignoring event`);
          return;
        }
        
        console.log('📝 Received step-function:progress event:', event);
        
        const { message: translatedMessage, mappedProgress } = translateMessageWithProgress(
          event.message || `Processing (${event.progress || 0}%)`, 
          event.progress
        );
        
        const newLog: LogMessage = {
          id: `${Date.now()}-${Math.random()}`,
          message: translatedMessage,
          type: 'info',
          timestamp: new Date(),
          progress: mappedProgress
        };
        
        setLogs(prev => [...prev.slice(-9), newLog]); // Keep only last 10 messages
        setCurrentProgress(mappedProgress);
        console.log(`📝 Log: ${newLog.message} (${mappedProgress}%)`);
      };

      const handleBedrock = (event: any) => {
        if (event.videoId !== videoId) return;
        
        const { message: translatedMessage, mappedProgress } = translateMessageWithProgress('bedrock analyzing');
        
        const newLog: LogMessage = {
          id: `${Date.now()}-${Math.random()}`,
          message: translatedMessage,
          type: 'info',
          timestamp: new Date(),
          progress: mappedProgress
        };
        
        setLogs(prev => [...prev.slice(-9), newLog]);
        setCurrentProgress(mappedProgress);
        console.log(`📝 Log: ${newLog.message} (${mappedProgress}%)`);
      };

      const handleBedrockComplete = (event: any) => {
        if (event.videoId !== videoId) return;
        
        const { message: translatedMessage, mappedProgress } = translateMessageWithProgress('bedrock completed');
        
        const newLog: LogMessage = {
          id: `${Date.now()}-${Math.random()}`,
          message: translatedMessage,
          type: 'success',
          timestamp: new Date(),
          progress: mappedProgress
        };
        
        setLogs(prev => [...prev.slice(-9), newLog]);
        setCurrentProgress(mappedProgress);
        console.log(`📝 Log: ${newLog.message} (${mappedProgress}%)`);
      };

      const handleComplete = (event: any) => {
        if (event.videoId !== videoId) return;
        
        const { message: translatedMessage, mappedProgress } = translateMessageWithProgress('analysis complete');
        
        const newLog: LogMessage = {
          id: `${Date.now()}-${Math.random()}`,
          message: translatedMessage,
          type: 'success',
          timestamp: new Date(),
          progress: mappedProgress
        };
        
        setLogs(prev => [...prev.slice(-9), newLog]);
        setCurrentProgress(mappedProgress);
        setIsComplete(true);
        
        console.log(`📝 Log: ${newLog.message} (${mappedProgress}%)`);
        console.log('🎉 Processing complete! Auto-refreshing in 2 seconds...');
        
        setTimeout(() => {
          console.log('🔄 Auto-refreshing page to show results...');
          window.location.reload();
        }, 2000);
      };

      const handleError = (event: any) => {
        if (event.videoId !== videoId) return;
        
        const { message: translatedMessage, mappedProgress } = translateMessageWithProgress('error occurred');
        
        const newLog: LogMessage = {
          id: `${Date.now()}-${Math.random()}`,
          message: translatedMessage,
          type: 'error',
          timestamp: new Date(),
          progress: mappedProgress
        };
        
        setLogs(prev => [...prev.slice(-9), newLog]);
        setCurrentProgress(mappedProgress);
        console.log(`📝 Log: ${newLog.message} (${mappedProgress}%)`);
      };

      // Connection status handlers
      const handleConnect = () => {
        console.log('🔌 WebSocket connected');
        setIsConnected(true);
      };

      const handleDisconnect = () => {
        console.log('🔌 WebSocket disconnected');
        setIsConnected(false);
      };

      // Listen to WebSocket events directly
      socket.on('step-function:progress', handleStepFunction);
      socket.on('bedrock:analyzing', handleBedrock);
      socket.on('bedrock:completed', handleBedrockComplete);
      socket.on('analysis:complete', handleComplete);
      socket.on('processing:error', handleError);
      socket.on('connect', handleConnect);
      socket.on('disconnect', handleDisconnect);

      // Add initial log
      setLogs([{
        id: 'initial',
        message: '● Checking video processing status...',
        type: 'info',
        timestamp: new Date(),
        progress: 0
      }]);
      setCurrentProgress(0);

      return () => {
        // Remove custom event listener
        if (typeof window !== 'undefined') {
          window.removeEventListener('processing-update', handleProcessingUpdate);
        }
        
        // Remove socket event listeners
        socket.off('step-function:progress', handleStepFunction);
        socket.off('bedrock:analyzing', handleBedrock);
        socket.off('bedrock:completed', handleBedrockComplete);
        socket.off('analysis:complete', handleComplete);
        socket.off('processing:error', handleError);
        socket.off('connect', handleConnect);
        socket.off('disconnect', handleDisconnect);
        wsClient.unsubscribeFromVideo(videoId);
      };
    } else {
      console.warn('⚠️ WebSocket not available');
      // Add fallback message
      setLogs([{
        id: 'fallback',
        message: '● Monitoring video processing...',
        type: 'info',
        timestamp: new Date(),
        progress: 0
      }]);
      setCurrentProgress(0);
      
      // Still listen for custom events even without direct socket access
      return () => {
        if (typeof window !== 'undefined') {
          window.removeEventListener('processing-update', handleProcessingUpdate);
        }
      };
    }
  }, [videoId, isVisible]);

  if (!isVisible || logs.length === 0) return null;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-medium text-gray-900">🎬 Processing Status</h3>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-600">{currentProgress}%</span>
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
        </div>
      </div>
      
      {/* Progress Bar */}
      <div className="mb-4">
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all duration-500 ease-out ${
              isComplete ? 'bg-green-500' : 'bg-blue-500'
            }`}
            style={{ width: `${currentProgress}%` }}
          />
        </div>
      </div>
      
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {logs.map((log) => (
          <div key={log.id} className="flex items-start gap-2 text-sm">
            <span className={`${
              log.type === 'success' ? 'text-green-600' : 
              log.type === 'error' ? 'text-red-600' : 
              'text-blue-600'
            }`}>
              {log.message}
            </span>
            {log.progress !== undefined && log.progress > 0 && (
              <span className="text-xs text-gray-400 ml-auto">
                {log.progress}%
              </span>
            )}
          </div>
        ))}
      </div>
      
      {isComplete && (
        <div className="mt-3 p-2 bg-green-50 border border-green-200 rounded text-sm text-green-700">
          🎉 Processing complete! Refreshing page in 2 seconds...
        </div>
      )}
    </div>
  );
}

// Default export for compatibility
export default SimpleRealTimeLogs;
