'use client';

import { useState, useEffect, useMemo } from 'react';
import { Play, Clock, ChevronRight, ChevronDown, Brain, Eye } from 'lucide-react';
import { BedrockScene } from '@/types/bedrock';

interface SceneNavigatorProps {
  scenes: BedrockScene[];
  currentTime: number;
  onSceneClick: (timestamp: number) => void;
  className?: string;
  compact?: boolean;
}

export function SceneNavigator({ 
  scenes, 
  currentTime, 
  onSceneClick,
  className = '',
  compact = false
}: SceneNavigatorProps) {
  const [expandedScenes, setExpandedScenes] = useState<Set<number>>(new Set());
  const [activeSceneId, setActiveSceneId] = useState<number | null>(null);


  // Determine active scene based on current time
  const activeScene = useMemo(() => {
    return scenes.find(scene => 
      currentTime >= scene.startTime && currentTime <= scene.endTime
    ) || null;
  }, [scenes, currentTime]);

  // Update active scene ID when active scene changes
  useEffect(() => {
    setActiveSceneId(activeScene?.sceneId || null);
  }, [activeScene]);

  // Auto-scroll to active scene
  useEffect(() => {
    if (activeSceneId) {
      const sceneElement = document.getElementById(`scene-nav-${activeSceneId}`);
      if (sceneElement && typeof sceneElement.scrollIntoView === 'function') {
        sceneElement.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center' 
        });
      }
    }
  }, [activeSceneId]);

  const handleSceneClick = (scene: BedrockScene) => {
    onSceneClick(scene.startTime);
  };

  const toggleSceneExpansion = (sceneId: number, event: React.MouseEvent) => {
    event.stopPropagation();
    const newExpanded = new Set(expandedScenes);
    if (newExpanded.has(sceneId)) {
      newExpanded.delete(sceneId);
    } else {
      newExpanded.add(sceneId);
    }
    setExpandedScenes(newExpanded);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDuration = (startTime: number, endTime: number) => {
    const duration = endTime - startTime;
    return `${duration.toFixed(1)}s`;
  };

  // Keyboard navigation
  const handleKeyDown = (event: React.KeyboardEvent, scene: BedrockScene) => {
    switch (event.key) {
      case 'Enter':
      case ' ':
        event.preventDefault();
        handleSceneClick(scene);
        break;
      case 'ArrowDown':
        event.preventDefault();
        const nextScene = scenes.find(s => s.sceneId > scene.sceneId);
        if (nextScene) {
          document.getElementById(`scene-nav-${nextScene.sceneId}`)?.focus();
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        const prevScene = scenes.slice().reverse().find(s => s.sceneId < scene.sceneId);
        if (prevScene) {
          document.getElementById(`scene-nav-${prevScene.sceneId}`)?.focus();
        }
        break;
    }
  };

  const getSceneProgress = (scene: BedrockScene) => {
    if (currentTime < scene.startTime) return 0;
    if (currentTime > scene.endTime) return 100;
    
    const progress = ((currentTime - scene.startTime) / (scene.endTime - scene.startTime)) * 100;
    return Math.min(100, Math.max(0, progress));
  };

  const getSceneColor = (isActive: boolean) => {
    if (isActive) {
      return 'border-purple-500 bg-purple-50 shadow-md';
    }
    return 'border-gray-200 hover:border-purple-300 hover:bg-purple-25';
  };

  if (scenes.length === 0) {
    return (
      <div className={`p-4 text-center text-gray-500 ${className}`}>
        <Brain className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p className="text-sm">No AI scenes detected</p>
      </div>
    );
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-purple-600" />
          <h3 className="font-medium text-gray-900">
            AI Scene Navigation ({scenes.length})
          </h3>
        </div>
        {activeScene && (
          <div className="text-sm text-purple-600 font-medium">
            Scene {activeScene.sceneId}
          </div>
        )}
      </div>

      {/* Scene List */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {scenes.map((scene) => {
          const isActive = activeSceneId === scene.sceneId;
          const isExpanded = expandedScenes.has(scene.sceneId);
          const progress = getSceneProgress(scene);

          return (
            <div
              key={scene.sceneId}
              id={`scene-nav-${scene.sceneId}`}
              className={`border rounded-lg transition-all cursor-pointer ${getSceneColor(isActive)}`}
            >
              {/* Scene Header */}
              <div
                className="p-3 flex items-center justify-between hover:bg-purple-50/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-inset"
                onClick={() => handleSceneClick(scene)}
                onKeyDown={(e) => handleKeyDown(e, scene)}
                tabIndex={0}
                role="button"
                aria-label={`Jump to scene ${scene.sceneId}: ${scene.title} at ${formatTime(scene.startTime)}`}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {/* Play Button */}
                  <button
                    data-testid={`scene-${scene.sceneId}-play-button`}
                    className={`p-1.5 rounded-full transition-colors ${
                      isActive 
                        ? 'bg-purple-600 text-white' 
                        : 'bg-gray-100 text-gray-600 hover:bg-purple-100 hover:text-purple-600'
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSceneClick(scene);
                    }}
                  >
                    <Play className="w-3 h-3" />
                  </button>

                  {/* Scene Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`font-medium text-sm ${
                        isActive ? 'text-purple-900' : 'text-gray-900'
                      }`}>
                        Scene {scene.sceneId}
                      </span>
                      {isActive && (
                        <div className="flex items-center gap-1 text-purple-600">
                          <Eye className="w-3 h-3" />
                          <span className="text-xs">Playing</span>
                        </div>
                      )}
                    </div>
                    
                    <h4 
                      data-testid={`scene-${scene.sceneId}-title`}
                      className={`text-sm font-medium truncate ${
                        isActive ? 'text-purple-800' : 'text-gray-800'
                      }`}
                    >
                      {scene.title}
                    </h4>
                    
                    {!compact && (
                      <p className={`text-xs mt-1 line-clamp-2 ${
                        isActive ? 'text-purple-700' : 'text-gray-600'
                      }`}>
                        {scene.narrativeBeat}
                      </p>
                    )}
                  </div>

                  {/* Time and Duration */}
                  <div className="text-right">
                    <div className={`text-xs font-medium ${
                      isActive ? 'text-purple-600' : 'text-gray-500'
                    }`}>
                      {formatTime(scene.startTime)} - {formatTime(scene.endTime)}
                    </div>
                    <div className={`text-xs ${
                      isActive ? 'text-purple-500' : 'text-gray-400'
                    }`}>
                      {formatDuration(scene.startTime, scene.endTime)}
                    </div>
                  </div>

                  {/* Expand/Collapse Button */}
                  {!compact && (
                    <button
                      data-testid={`scene-${scene.sceneId}-expand-button`}
                      onClick={(e) => toggleSceneExpansion(scene.sceneId, e)}
                      className={`p-1 rounded transition-colors ${
                        isActive 
                          ? 'text-purple-600 hover:bg-purple-200' 
                          : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Progress Bar for Active Scene */}
              {isActive && progress > 0 && (
                <div className="px-3 pb-2">
                  <div className="w-full bg-purple-200 rounded-full h-1">
                    <div 
                      className="bg-purple-600 h-1 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Expanded Content */}
              {isExpanded && !compact && (
                <div className="px-3 pb-3 border-t border-gray-100 pt-3 mt-2">
                  <div className="space-y-3">
                    {/* Narrative Beat */}
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Brain className="w-3 h-3 text-purple-600" />
                        <span className="text-xs font-medium text-purple-900">
                          Narrative Beat
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 bg-purple-50 p-2 rounded">
                        {scene.narrativeBeat}
                      </p>
                    </div>

                    {/* Transcript */}
                    {scene.transcript && (
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Clock className="w-3 h-3 text-gray-600" />
                          <span className="text-xs font-medium text-gray-900">
                            Content Analysis
                          </span>
                        </div>
                        <p className="text-sm text-gray-700 bg-gray-50 p-2 rounded max-h-24 overflow-y-auto">
                          {scene.transcript}
                        </p>
                      </div>
                    )}

                    {/* Quick Jump Button */}
                    <button
                      onClick={() => handleSceneClick(scene)}
                      className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-purple-600 text-white text-sm rounded hover:bg-purple-700 transition-colors"
                    >
                      <Play className="w-3 h-3" />
                      Jump to Scene Start
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Scene Summary */}
      {!compact && (
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">
              Total: {scenes.length} scenes
            </span>
            <span className="text-gray-600">
              Duration: {formatTime(scenes[scenes.length - 1]?.endTime || 0)}
            </span>
          </div>
          {activeScene && (
            <div className="mt-2 text-xs text-purple-600">
              Currently viewing: Scene {activeScene.sceneId} - {activeScene.title}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default SceneNavigator;