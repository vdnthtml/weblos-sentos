'use client';

import { useState } from 'react';
import { LoadingState, LoadingStatus } from './LoadingState';
import { AnalysisLoadingState } from './AnalysisLoadingState';
import { UploadSuccessLoadingState } from './UploadSuccessLoadingState';

export function LoadingStateExample() {
  const [currentExample, setCurrentExample] = useState<'basic' | 'analysis' | 'upload'>('basic');
  const [status, setStatus] = useState<LoadingStatus>('processing');
  const [progress, setProgress] = useState(45);

  const handleRetry = () => {
    setStatus('processing');
    setProgress(0);
  };

  const handleAnalysisComplete = (analysis: string) => {
    console.log('Analysis completed:', analysis);
  };

  const handleError = (error: string) => {
    console.error('Analysis error:', error);
  };

  const handleStartWatching = () => {
    console.log('Start watching video');
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Loading State Components Examples</h1>
      
      {/* Example Selector */}
      <div className="mb-8">
        <div className="flex space-x-4 mb-4">
          <button
            onClick={() => setCurrentExample('basic')}
            className={`px-4 py-2 rounded-lg ${
              currentExample === 'basic'
                ? 'bg-brand-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Basic LoadingState
          </button>
          <button
            onClick={() => setCurrentExample('analysis')}
            className={`px-4 py-2 rounded-lg ${
              currentExample === 'analysis'
                ? 'bg-brand-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            AnalysisLoadingState
          </button>
          <button
            onClick={() => setCurrentExample('upload')}
            className={`px-4 py-2 rounded-lg ${
              currentExample === 'upload'
                ? 'bg-brand-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            UploadSuccessLoadingState
          </button>
        </div>

        {/* Controls for Basic LoadingState */}
        {currentExample === 'basic' && (
          <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as LoadingStatus)}
                className="border border-gray-300 rounded px-3 py-1 text-sm"
              >
                <option value="uploading">Uploading</option>
                <option value="processing">Processing</option>
                <option value="failed">Failed</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Progress</label>
              <input
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="w-32"
              />
              <span className="ml-2 text-sm text-gray-600">{progress}%</span>
            </div>
          </div>
        )}
      </div>

      {/* Example Display */}
      <div className="border border-gray-200 rounded-lg p-6 bg-white">
        {currentExample === 'basic' && (
          <LoadingState
            status={status}
            progress={progress}
            estimatedTime={status === 'processing' ? 120 : undefined}
            videoId="example-video-123"
            onRetry={status === 'failed' ? handleRetry : undefined}
            errorMessage={status === 'failed' ? 'Example error message for demonstration' : undefined}
          />
        )}

        {currentExample === 'analysis' && (
          <AnalysisLoadingState
            videoId="example-video-456"
            onAnalysisComplete={handleAnalysisComplete}
            onError={handleError}
          />
        )}

        {currentExample === 'upload' && (
          <UploadSuccessLoadingState
            videoId="example-video-789"
            videoTitle="Example Video Title"
            onStartWatching={handleStartWatching}
          />
        )}
      </div>

      {/* Usage Examples */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-4">Usage Examples</h2>
        
        <div className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium mb-2">Basic LoadingState</h3>
            <pre className="text-sm text-gray-700 overflow-x-auto">
{`<LoadingState
  status="processing"
  progress={75}
  estimatedTime={60}
  videoId="video-123"
  onRetry={() => handleRetry()}
  errorMessage="Custom error message"
/>`}
            </pre>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium mb-2">AnalysisLoadingState</h3>
            <pre className="text-sm text-gray-700 overflow-x-auto">
{`<AnalysisLoadingState
  videoId="video-123"
  onAnalysisComplete={(analysis) => setAnalysis(analysis)}
  onError={(error) => handleError(error)}
  initialStatus="processing"
/>`}
            </pre>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium mb-2">UploadSuccessLoadingState</h3>
            <pre className="text-sm text-gray-700 overflow-x-auto">
{`<UploadSuccessLoadingState
  videoId="video-123"
  videoTitle="My Video"
  onStartWatching={() => navigateToVideo()}
/>`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}