'use client';

import { useState } from 'react';
import { RealTimeUpdater } from './RealTimeUpdater';
import { useRealTimeUpdates } from '@/hooks/useRealTimeUpdates';
import { ProcessingStatus } from '@/types/bedrock';

export function RealTimeUpdaterExample() {
  const [videoId, setVideoId] = useState('video_1730217600000_12345678');
  const [showComponent, setShowComponent] = useState(false);
  const [showHook, setShowHook] = useState(false);

  // Example using the component directly
  const [componentStatus, setComponentStatus] = useState<ProcessingStatus>('uploading');
  const [componentAnalysis, setComponentAnalysis] = useState<string>('');

  // Example using the hook
  const hookState = useRealTimeUpdates(videoId, {
    autoStart: showHook,
    pollingInterval: 2000,
    enableWebSocket: true
  });

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold mb-4">RealTimeUpdater Examples</h1>
        
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">
            Video ID:
          </label>
          <input
            type="text"
            value={videoId}
            onChange={(e) => setVideoId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter video ID"
          />
        </div>

        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setShowComponent(!showComponent)}
            className={`px-4 py-2 rounded-md ${
              showComponent 
                ? 'bg-red-500 hover:bg-red-600 text-white' 
                : 'bg-blue-500 hover:bg-blue-600 text-white'
            }`}
          >
            {showComponent ? 'Stop Component Example' : 'Start Component Example'}
          </button>
          
          <button
            onClick={() => setShowHook(!showHook)}
            className={`px-4 py-2 rounded-md ${
              showHook 
                ? 'bg-red-500 hover:bg-red-600 text-white' 
                : 'bg-green-500 hover:bg-green-600 text-white'
            }`}
          >
            {showHook ? 'Stop Hook Example' : 'Start Hook Example'}
          </button>
        </div>
      </div>

      {/* Component Example */}
      {showComponent && (
        <div className="bg-blue-50 rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Component Example</h2>
          
          <RealTimeUpdater
            videoId={videoId}
            onAnalysisUpdate={setComponentAnalysis}
            onStatusChange={setComponentStatus}
            pollingInterval={3000}
            enableWebSocket={true}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="font-medium mb-2">Status:</h3>
              <div className={`px-3 py-2 rounded-md text-sm font-medium ${getStatusColor(componentStatus)}`}>
                {componentStatus.toUpperCase()}
              </div>
            </div>
            
            <div>
              <h3 className="font-medium mb-2">Analysis Preview:</h3>
              <div className="bg-white p-3 rounded-md border text-sm">
                {componentAnalysis ? 
                  componentAnalysis.substring(0, 100) + (componentAnalysis.length > 100 ? '...' : '') :
                  'No analysis yet'
                }
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hook Example */}
      {showHook && (
        <div className="bg-green-50 rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Hook Example</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            <div>
              <h3 className="font-medium mb-2">Status:</h3>
              <div className={`px-3 py-2 rounded-md text-sm font-medium ${getStatusColor(hookState.status)}`}>
                {hookState.status.toUpperCase()}
              </div>
            </div>
            
            <div>
              <h3 className="font-medium mb-2">Connection:</h3>
              <div className={`px-3 py-2 rounded-md text-sm font-medium ${getConnectionColor(hookState.connectionStatus)}`}>
                {hookState.connectionStatus.toUpperCase()}
              </div>
            </div>
            
            <div>
              <h3 className="font-medium mb-2">Polling:</h3>
              <div className={`px-3 py-2 rounded-md text-sm font-medium ${
                hookState.isPolling ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
              }`}>
                {hookState.isPolling ? 'ACTIVE' : 'INACTIVE'}
              </div>
            </div>
          </div>

          <div className="mb-4">
            <h3 className="font-medium mb-2">Analysis Preview:</h3>
            <div className="bg-white p-3 rounded-md border text-sm max-h-32 overflow-y-auto">
              {hookState.analysis ? 
                hookState.analysis.substring(0, 200) + (hookState.analysis.length > 200 ? '...' : '') :
                'No analysis yet'
              }
            </div>
          </div>

          <div className="flex gap-2 mb-4">
            <button
              onClick={hookState.start}
              disabled={hookState.isPolling}
              className="px-3 py-1 bg-blue-500 text-white rounded-md disabled:bg-gray-300 text-sm"
            >
              Start
            </button>
            <button
              onClick={hookState.stop}
              disabled={!hookState.isPolling}
              className="px-3 py-1 bg-red-500 text-white rounded-md disabled:bg-gray-300 text-sm"
            >
              Stop
            </button>
            <button
              onClick={hookState.retry}
              disabled={!hookState.hasError}
              className="px-3 py-1 bg-yellow-500 text-white rounded-md disabled:bg-gray-300 text-sm"
            >
              Retry
            </button>
            <button
              onClick={hookState.refresh}
              className="px-3 py-1 bg-green-500 text-white rounded-md text-sm"
            >
              Refresh
            </button>
          </div>

          <div className="text-sm text-gray-600">
            <p>Retry Count: {hookState.retryCount}</p>
            <p>Last Update: {hookState.lastUpdate?.toLocaleTimeString() || 'Never'}</p>
            <p>Is Connected: {hookState.isConnected ? 'Yes' : 'No'}</p>
            <p>Has Error: {hookState.hasError ? 'Yes' : 'No'}</p>
            <p>Is Complete: {hookState.isComplete ? 'Yes' : 'No'}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function getStatusColor(status: ProcessingStatus): string {
  switch (status) {
    case 'uploading':
      return 'bg-blue-100 text-blue-800';
    case 'processing':
      return 'bg-yellow-100 text-yellow-800';
    case 'completed':
      return 'bg-green-100 text-green-800';
    case 'failed':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

function getConnectionColor(status: string): string {
  switch (status) {
    case 'connected':
      return 'bg-green-100 text-green-800';
    case 'connecting':
      return 'bg-yellow-100 text-yellow-800';
    case 'disconnected':
      return 'bg-orange-100 text-orange-800';
    case 'error':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

export default RealTimeUpdaterExample;