'use client';

import { useState } from 'react';
import { LiveProcessingLogs } from '@/components/video';

export default function TestLogsPage() {
  const [videoId, setVideoId] = useState('test-video-123');
  const [showLogs, setShowLogs] = useState(true);

  const simulateProcessing = () => {
    // Simulate processing events
    const events = [
      { stage: 'upload', message: 'Video upload initiated', delay: 0 },
      { stage: 's3_storage', message: 'Storing video in S3 bucket', delay: 1000 },
      { stage: 'step_function', message: 'Starting Step Function workflow', delay: 2000 },
      { stage: 'frame_extraction', message: 'Extracting frames from video', delay: 3000 },
      { stage: 'face_detection', message: 'Detecting faces in frames', delay: 4000 },
      { stage: 'speech_recognition', message: 'Processing speech with Whisper', delay: 5000 },
      { stage: 'text_ocr', message: 'Extracting text with OCR', delay: 6000 },
      { stage: 'audio_analysis', message: 'Analyzing audio features', delay: 7000 },
      { stage: 'aggregator', message: 'Aggregating multi-modal data', delay: 8000 },
      { stage: 'bedrock_analyzing', message: 'Starting AI analysis with AWS Bedrock', delay: 9000 },
      { stage: 'bedrock_completed', message: 'AI analysis completed successfully', delay: 10000 },
      { stage: 'analysis_complete', message: 'Video analysis completed successfully!', delay: 11000 },
    ];

    events.forEach(({ stage, message, delay }) => {
      setTimeout(() => {
        const event = new CustomEvent('processing-update', {
          detail: {
            videoId,
            stage,
            message,
            progress: Math.min(100, (delay / 11000) * 100),
            timestamp: new Date().toISOString()
          }
        });
        window.dispatchEvent(event);
      }, delay);
    });
  };

  const simulateError = () => {
    setTimeout(() => {
      const event = new CustomEvent('processing-update', {
        detail: {
          videoId,
          stage: 'error',
          message: 'Processing failed due to network timeout',
          progress: 45,
          timestamp: new Date().toISOString()
        }
      });
      window.dispatchEvent(event);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Live Processing Logs Test
          </h1>
          <p className="text-gray-600 mb-6">
            This page demonstrates the enhanced LiveProcessingLogs component with terminal-style display 
            and improved progress visualization.
          </p>
          
          <div className="flex gap-4 mb-6">
            <button
              onClick={simulateProcessing}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Simulate Processing
            </button>
            <button
              onClick={simulateError}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Simulate Error
            </button>
            <button
              onClick={() => setShowLogs(!showLogs)}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              {showLogs ? 'Hide' : 'Show'} Logs
            </button>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Video ID:
            </label>
            <input
              type="text"
              value={videoId}
              onChange={(e) => setVideoId(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter video ID"
            />
          </div>
        </div>

        {/* Live Processing Logs Component */}
        {showLogs && (
          <div className="mb-8">
            <LiveProcessingLogs
              videoId={videoId}
              isVisible={true}
              onComplete={() => {
                console.log('Processing completed!');
                alert('Processing completed successfully!');
              }}
            />
          </div>
        )}

        {/* Feature Description */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Enhanced Features
          </h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-medium text-gray-900">Terminal-style Display</h3>
              <p className="text-gray-600 text-sm">
                Dark terminal interface with monospace font, timestamps, and color-coded log levels
              </p>
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Stage Progress Indicators</h3>
              <p className="text-gray-600 text-sm">
                Visual progress indicators showing each processing stage with icons and completion status
              </p>
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Real-time Log Streaming</h3>
              <p className="text-gray-600 text-sm">
                Live updates from WebSocket events with automatic scrolling and expandable view
              </p>
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Enhanced Progress Visualization</h3>
              <p className="text-gray-600 text-sm">
                Detailed stage tracking with animated indicators and completion markers
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}