'use client';

import { useState } from 'react';
import { AnalyticalFlags } from './AnalyticalFlags';
import { AnalyticalFlag } from '@/types/bedrock';

// Example data demonstrating different flag types and categories
const exampleFlags: AnalyticalFlag[] = [
  {
    timestamp: 5.2,
    category: 'Hook',
    type: 'success',
    title: 'Strong Opening Hook',
    description: 'Video starts with an engaging question that immediately captures attention'
  },
  {
    timestamp: 12.8,
    category: 'Visual Quality',
    type: 'success',
    title: 'High-Quality Visuals',
    description: 'Clear, well-lit footage with good composition and framing'
  },
  {
    timestamp: 23.5,
    category: 'Pacing',
    type: 'warning',
    title: 'Slow Pacing Detected',
    description: 'Extended pause without visual or audio stimulation may cause viewer drop-off'
  },
  {
    timestamp: 34.1,
    category: 'Audio',
    type: 'info',
    title: 'Background Music Level',
    description: 'Background music is present but not overpowering the narration'
  },
  {
    timestamp: 45.7,
    category: 'Content',
    type: 'success',
    title: 'Clear Value Proposition',
    description: 'Main benefit is clearly communicated to the audience'
  },
  {
    timestamp: 58.3,
    category: 'Engagement',
    type: 'warning',
    title: 'Potential Attention Drop',
    description: 'Long explanation without visual aids may lose viewer interest'
  },
  {
    timestamp: 72.9,
    category: 'Technical',
    type: 'info',
    title: 'Scene Transition',
    description: 'Smooth transition between scenes maintains flow'
  },
  {
    timestamp: 89.4,
    category: 'Call-to-Action',
    type: 'success',
    title: 'Strong CTA Placement',
    description: 'Call-to-action is prominently displayed and clearly worded'
  },
  {
    timestamp: 95.1,
    category: 'Branding',
    type: 'info',
    title: 'Brand Visibility',
    description: 'Logo and branding elements are visible but not intrusive'
  }
];

export function AnalyticalFlagsExample() {
  const [currentTime, setCurrentTime] = useState(0);
  const [selectedFlag, setSelectedFlag] = useState<AnalyticalFlag | null>(null);

  const handleFlagClick = (timestamp: number) => {
    setCurrentTime(timestamp);
    const flag = exampleFlags.find(f => f.timestamp === timestamp);
    setSelectedFlag(flag || null);
    console.log(`Navigating to timestamp: ${timestamp}s`);
  };

  const handleTimeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentTime(parseFloat(event.target.value));
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Analytical Flags Component Demo
        </h1>
        <p className="text-gray-600">
          Interactive demonstration of AI-generated analytical flags with video navigation
        </p>
      </div>

      {/* Video Time Simulator */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <h2 className="text-lg font-semibold mb-3">Video Time Simulator</h2>
        <div className="space-y-3">
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium text-gray-700">
              Current Time:
            </label>
            <input
              type="range"
              min="0"
              max="100"
              step="0.1"
              value={currentTime}
              onChange={handleTimeChange}
              className="flex-1"
            />
            <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
              {formatTime(currentTime)}
            </span>
          </div>
          
          {selectedFlag && (
            <div className="mt-3 p-3 bg-blue-50 rounded-lg">
              <h3 className="font-medium text-blue-900">Selected Flag:</h3>
              <p className="text-sm text-blue-800 mt-1">
                <strong>{selectedFlag.title}</strong> at {formatTime(selectedFlag.timestamp)}
              </p>
              <p className="text-sm text-blue-700 mt-1">
                {selectedFlag.description}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Analytical Flags Component */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <AnalyticalFlags
          flags={exampleFlags}
          onFlagClick={handleFlagClick}
          currentTime={currentTime}
          showTimestamps={true}
        />
      </div>

      {/* Compact Version */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <h2 className="text-lg font-semibold mb-3">Compact Version</h2>
        <AnalyticalFlags
          flags={exampleFlags}
          onFlagClick={handleFlagClick}
          currentTime={currentTime}
          compact={true}
          showTimestamps={true}
        />
      </div>

      {/* Usage Instructions */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h2 className="text-lg font-semibold mb-3">Usage Instructions</h2>
        <ul className="space-y-2 text-sm text-gray-700">
          <li>• <strong>Click on any flag</strong> to navigate to that timestamp in the video</li>
          <li>• <strong>Use the time slider</strong> to simulate video playback and see active flags</li>
          <li>• <strong>Click &quot;Filter&quot;</strong> to show/hide different flag types and categories</li>
          <li>• <strong>Change sorting</strong> to organize flags by timestamp, type, or category</li>
          <li>• <strong>Active flags</strong> (near current time) are highlighted with special styling</li>
          <li>• <strong>Keyboard navigation</strong> is supported - use Enter or Space to activate flags</li>
        </ul>
      </div>

      {/* Flag Statistics */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <h2 className="text-lg font-semibold mb-3">Flag Statistics</h2>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="p-3 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">
              {exampleFlags.filter(f => f.type === 'success').length}
            </div>
            <div className="text-sm text-green-800">Success Flags</div>
          </div>
          <div className="p-3 bg-amber-50 rounded-lg">
            <div className="text-2xl font-bold text-amber-600">
              {exampleFlags.filter(f => f.type === 'warning').length}
            </div>
            <div className="text-sm text-amber-800">Warning Flags</div>
          </div>
          <div className="p-3 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">
              {exampleFlags.filter(f => f.type === 'info').length}
            </div>
            <div className="text-sm text-blue-800">Info Flags</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AnalyticalFlagsExample;