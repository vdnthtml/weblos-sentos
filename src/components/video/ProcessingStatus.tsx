'use client';

import { useEffect, useState } from 'react';
import { wsClient } from '@/lib/websocket';

interface ProcessingStatusProps {
  videoId: string;
}

export function ProcessingStatus({ videoId }: ProcessingStatusProps) {
  const [currentStep, setCurrentStep] = useState('Starting...');
  const [progress, setProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(true);

  useEffect(() => {
    if (!videoId) return;

    console.log(`🔌 Setting up processing status for video: ${videoId}`);

    // Subscribe to video updates
    if (wsClient.isConnected()) {
      wsClient.subscribeToVideo(videoId);
    }

    // Listen to backend logs and convert to human messages
    const socket = (wsClient as any).socket;
    if (socket) {
      // Listen for any event and parse the logs
      socket.onAny((eventName: string, data: any) => {
        console.log('📝 Received event:', eventName, data);
        
        // Check if this event is for our video
        if (data?.videoId !== videoId) return;
        
        // Parse different types of backend messages
        if (eventName === 'step-function:progress') {
          const message = data.message || '';
          const progressPercent = data.progress || 0;
          
          setProgress(progressPercent);
          setCurrentStep(getHumanMessage(message));
          setIsProcessing(true);
        }
        
        if (eventName === 'bedrock:analyzing') {
          setProgress(90);
          setCurrentStep('🧠 AI is analyzing your video...');
          setIsProcessing(true);
        }
        
        if (eventName === 'bedrock:completed') {
          setProgress(95);
          setCurrentStep('✅ AI analysis complete!');
          setIsProcessing(true);
        }
        
        if (eventName === 'analysis:complete') {
          setProgress(100);
          setCurrentStep('🎉 Video analysis finished!');
          setIsProcessing(false);
        }
      });

      // Set initial state
      setCurrentStep('🚀 Starting video processing...');
      setProgress(5);
      setIsProcessing(true);

      return () => {
        socket.offAny();
        wsClient.unsubscribeFromVideo(videoId);
      };
    }
  }, [videoId]);

  // Convert backend technical messages to human-friendly ones
  function getHumanMessage(backendMessage: string): string {
    const msg = backendMessage.toLowerCase();
    
    // S3 Upload
    if (msg.includes('s3') && msg.includes('upload')) {
      return '📤 Uploading your video to cloud storage...';
    }
    
    // Step Function Processing
    if (msg.includes('step function') || msg.includes('processing')) {
      return '⚙️ Processing your video...';
    }
    
    // Frame Extraction
    if (msg.includes('frame') || msg.includes('extract')) {
      return '🎬 Extracting video frames...';
    }
    
    // Face Detection
    if (msg.includes('face') || msg.includes('retinaface')) {
      return '👤 Detecting faces in video...';
    }
    
    // Speech Recognition
    if (msg.includes('speech') || msg.includes('whisper') || msg.includes('audio')) {
      return '🎤 Converting speech to text...';
    }
    
    // Text OCR
    if (msg.includes('text') || msg.includes('ocr')) {
      return '📝 Reading text from video...';
    }
    
    // Aggregation
    if (msg.includes('aggregat')) {
      return '📊 Combining all analysis data...';
    }
    
    // Bedrock AI
    if (msg.includes('bedrock') || msg.includes('ai analysis')) {
      return '🧠 AI is analyzing your video...';
    }
    
    // Default processing message
    return '⚙️ Processing your video...';
  }

  if (!isProcessing && progress === 100) {
    return null; // Hide when complete
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 mb-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-medium text-gray-900">🎬 Processing Status</h3>
        <span className="text-sm text-gray-500">{progress}%</span>
      </div>
      
      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
        <div 
          className="bg-blue-600 h-2 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      
      {/* Current Step */}
      <div className="flex items-center gap-3">
        {isProcessing && (
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600" />
        )}
        <span className="text-sm text-gray-700">{currentStep}</span>
      </div>
    </div>
  );
}

export default ProcessingStatus;