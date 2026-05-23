'use client';

import { useState } from 'react';
import { SceneNavigator } from './SceneNavigator';
import { BedrockScene } from '@/types/bedrock';

// Example scenes data
const exampleScenes: BedrockScene[] = [
  {
    sceneId: 1,
    title: 'Introduction & Hook',
    startTime: 0,
    endTime: 15,
    narrativeBeat: 'Opening with a compelling hook to grab viewer attention',
    transcript: 'Welcome to our comprehensive guide on video analysis. Today we\'ll explore how AI can transform your content creation process.'
  },
  {
    sceneId: 2,
    title: 'Problem Statement',
    startTime: 15,
    endTime: 45,
    narrativeBeat: 'Establishing the core problem that needs solving',
    transcript: 'Many content creators struggle with understanding what makes their videos engaging. Traditional analytics only show surface-level metrics.'
  },
  {
    sceneId: 3,
    title: 'Solution Overview',
    startTime: 45,
    endTime: 90,
    narrativeBeat: 'Presenting the AI-powered solution and its benefits',
    transcript: 'Our AI analysis provides deep insights into scene composition, narrative flow, and audience engagement patterns.'
  },
  {
    sceneId: 4,
    title: 'Feature Demonstration',
    startTime: 90,
    endTime: 150,
    narrativeBeat: 'Showing the product in action with real examples',
    transcript: 'Let me show you how the scene navigation system works. Notice how each scene is automatically detected and analyzed.'
  },
  {
    sceneId: 5,
    title: 'Call to Action',
    startTime: 150,
    endTime: 180,
    narrativeBeat: 'Encouraging viewers to take the next step',
    transcript: 'Ready to transform your video content? Start your free trial today and see the difference AI analysis can make.'
  }
];

export function SceneNavigatorExample() {
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const handleSceneClick = (timestamp: number) => {
    setCurrentTime(timestamp);
    setIsPlaying(true);
    console.log(`Jumping to scene at ${timestamp}s`);
  };

  const handleTimeUpdate = (time: number) => {
    setCurrentTime(time);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getCurrentScene = () => {
    return exampleScenes.find(scene => 
      currentTime >= scene.startTime && currentTime <= scene.endTime
    );
  };

  return (
    <div className="max-w-6xl mx-auto p-6 bg-gray-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Scene Navigation System Demo
        </h1>
        <p className="text-gray-600">
          Experience AI-powered scene navigation with synchronized video playback
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Mock Video Player */}
        <div className="space-y-4">
          <div className="bg-black rounded-lg aspect-video flex items-center justify-center relative">
            <div className="text-white text-center">
              <div className="text-6xl mb-4">🎬</div>
              <h3 className="text-xl font-semibold mb-2">Mock Video Player</h3>
              <p className="text-gray-300">
                Current Time: {formatTime(currentTime)}
              </p>
              {getCurrentScene() && (
                <div className="mt-4 bg-purple-600/80 px-4 py-2 rounded">
                  <p className="text-sm">
                    Scene {getCurrentScene()?.sceneId}: {getCurrentScene()?.title}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Mock Video Controls */}
          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Video Timeline (seconds)
                </label>
                <input
                  type="range"
                  min={0}
                  max={180}
                  value={currentTime}
                  onChange={(e) => setCurrentTime(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>0:00</span>
                  <span>3:00</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  {isPlaying ? '⏸️' : '▶️'}
                  {isPlaying ? 'Pause' : 'Play'}
                </button>

                <div className="text-sm text-gray-600">
                  {formatTime(currentTime)} / {formatTime(180)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scene Navigator */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              AI Scene Navigation
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Click on any scene to jump to that timestamp
            </p>
          </div>
          
          <div className="p-4">
            <SceneNavigator
              scenes={exampleScenes}
              currentTime={currentTime}
              onSceneClick={handleSceneClick}
            />
          </div>
        </div>
      </div>

      {/* Current Scene Details */}
      {getCurrentScene() && (
        <div className="mt-8 bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Current Scene Details
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Scene Information</h4>
              <dl className="space-y-2 text-sm">
                <div>
                  <dt className="text-gray-600">Scene ID:</dt>
                  <dd className="font-medium">{getCurrentScene()?.sceneId}</dd>
                </div>
                <div>
                  <dt className="text-gray-600">Title:</dt>
                  <dd className="font-medium">{getCurrentScene()?.title}</dd>
                </div>
                <div>
                  <dt className="text-gray-600">Duration:</dt>
                  <dd className="font-medium">
                    {formatTime(getCurrentScene()?.startTime || 0)} - {formatTime(getCurrentScene()?.endTime || 0)}
                  </dd>
                </div>
              </dl>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Narrative Analysis</h4>
              <p className="text-sm text-gray-700 mb-3">
                {getCurrentScene()?.narrativeBeat}
              </p>
              <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                {getCurrentScene()?.transcript}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Usage Instructions */}
      <div className="mt-8 bg-blue-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">
          How to Use Scene Navigation
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div>
            <h4 className="font-medium text-blue-900 mb-2">Navigation Features</h4>
            <ul className="space-y-1 text-blue-800">
              <li>• Click any scene to jump to that timestamp</li>
              <li>• Active scene is highlighted in purple</li>
              <li>• Progress bar shows current position within scene</li>
              <li>• Keyboard navigation with arrow keys</li>
              <li>• Expand scenes for detailed analysis</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium text-blue-900 mb-2">AI Analysis Benefits</h4>
            <ul className="space-y-1 text-blue-800">
              <li>• Automatic scene detection and segmentation</li>
              <li>• Narrative beat analysis for story flow</li>
              <li>• Content transcription and analysis</li>
              <li>• Visual synchronization with video player</li>
              <li>• Accessibility-compliant navigation</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SceneNavigatorExample;