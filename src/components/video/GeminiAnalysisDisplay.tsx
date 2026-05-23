'use client';

import React, { useState } from 'react';
import { Play, Clock, ChevronRight, ChevronDown, Brain, Eye, MessageSquare, Type } from 'lucide-react';
import { SimpleMarkdownDisplay } from './SimpleMarkdownDisplay';
import { GeminiScene, GeminiAnalysis } from '@/types/gemini';

interface GeminiAnalysisDisplayProps {
    analysisContent: any;
    videoId: string;
    isLoading?: boolean;
    error?: string | null;
    processingStatus?: string;
}

export function GeminiAnalysisDisplay({
    analysisContent,
    videoId,
    isLoading = false,
    error = null,
    processingStatus = 'completed'
}: GeminiAnalysisDisplayProps) {
    const [expandedScenes, setExpandedScenes] = useState<Set<number>>(new Set());

    // Parse the analysis content
    const analysis: GeminiAnalysis | null = React.useMemo(() => {
        console.log('🔍 GeminiAnalysisDisplay received content:', analysisContent);
        if (!analysisContent) return null;

        // If it's already an object with scenes, use it
        if (typeof analysisContent === 'object' && analysisContent.scenes) {
            return analysisContent as GeminiAnalysis;
        }

        // If it's an object with raw_text (Gemini markdown analysis), return it as-is
        if (typeof analysisContent === 'object' && analysisContent.raw_text) {
            return { raw_text: analysisContent.raw_text } as any;
        }

        // If it's a string, try to parse it as JSON first
        if (typeof analysisContent === 'string') {
            try {
                const parsed = JSON.parse(analysisContent);
                console.log('✅ Parsed analysis string:', parsed);
                
                // If parsed object has scenes, use it
                if (parsed.scenes) return parsed as GeminiAnalysis;
                
                // If parsed object has raw_text, use it
                if (parsed.raw_text) {
                    return { raw_text: parsed.raw_text } as any;
                }
            } catch (e) {
                // If JSON parse fails, treat it as raw markdown string
                console.log('✅ Treating as raw markdown string');
                return { raw_text: analysisContent } as any;
            }
        }

        return null;
    }, [analysisContent]);

    const toggleSceneExpansion = (sceneId: number) => {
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

    const getClassificationColor = (classification: string) => {
        switch (classification) {
            case 'TALKING_FACE_WITH_TEXT':
                return 'bg-blue-100 text-blue-800 border-blue-300';
            case 'TALKING_FACE':
                return 'bg-green-100 text-green-800 border-green-300';
            case 'BROLL_WITH_TEXT':
                return 'bg-purple-100 text-purple-800 border-purple-300';
            case 'BROLL':
                return 'bg-orange-100 text-orange-800 border-orange-300';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-300';
        }
    };

    const getClassificationLabel = (classification: string) => {
        return classification.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-12">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading analysis...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-8 text-center">
                <div className="text-red-600 mb-4">
                    <svg className="w-12 h-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Analysis Error</h3>
                <p className="text-gray-600">{error}</p>
            </div>
        );
    }

    // ✅ Show raw_text markdown analysis if available (even without scenes)
    if (analysis && analysis.raw_text) {
        return (
            <SimpleMarkdownDisplay content={analysis.raw_text} videoId={videoId} />
        );
    }

    // If no scenes and no raw_text, show error
    if (!analysis || (!analysis.scenes || analysis.scenes.length === 0)) {
        return (
            <div className="p-8 text-center">
                <Brain className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Analysis Available</h3>
                <p className="text-gray-600">The video analysis is not available yet. Please try again later.</p>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6" style={{ backgroundColor: '#131314', color: '#E3E3E3' }}>
            {/* Header Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-[#1E1F20] border border-[#2C2C2E] rounded-lg p-4">
                    <div className="text-sm text-[#8E918F] mb-1">Duration</div>
                    <div className="text-2xl font-bold text-[#E3E3E3]">{formatTime(analysis.video_duration)}</div>
                </div>
                <div className="bg-[#1E1F20] border border-[#2C2C2E] rounded-lg p-4">
                    <div className="text-sm text-[#8E918F] mb-1">Total Scenes</div>
                    <div className="text-2xl font-bold text-[#E3E3E3]">{analysis.total_scenes}</div>
                </div>
                <div className="bg-[#1E1F20] border border-[#2C2C2E] rounded-lg p-4">
                    <div className="text-sm text-[#8E918F] mb-1">Total Frames</div>
                    <div className="text-2xl font-bold text-[#E3E3E3]">{analysis.total_frames}</div>
                </div>
            </div>

            {/* Narrative Analysis */}
            {analysis.raw_text && (
                <div className="mb-8">
                    <div className="flex items-center gap-2 mb-4">
                        <Brain className="w-5 h-5 text-purple-400" />
                        <h3 className="font-semibold text-lg text-[#E3E3E3]">Narrative Analysis</h3>
                    </div>
                    <StructuredGeminiAnalysis content={analysis.raw_text} />
                </div>
            )}

            {/* Scene List */}
            <div className="space-y-3">
                <div className="flex items-center gap-2 mb-4">
                    <Brain className="w-5 h-5 text-blue-400" />
                    <h3 className="font-semibold text-lg text-[#E3E3E3]">
                        Scene Analysis ({analysis.scenes.length} scenes)
                    </h3>
                </div>

                {analysis.scenes.map((scene) => {
                    const isExpanded = expandedScenes.has(scene.scene_id);

                    return (
                        <div
                            key={scene.scene_id}
                            className="bg-[#1E1F20] border border-[#2C2C2E] rounded-lg overflow-hidden hover:border-[#3C3C3E] transition-colors"
                        >
                            {/* Scene Header */}
                            <div
                                className="p-4 cursor-pointer"
                                onClick={() => toggleSceneExpansion(scene.scene_id)}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3 flex-1">
                                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-600 text-white text-sm font-bold">
                                            {scene.scene_id}
                                        </div>

                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="font-medium text-[#E3E3E3]">Scene {scene.scene_id}</span>
                                                <span className={`text-xs px-2 py-0.5 rounded border ${getClassificationColor(scene.classification)}`}>
                                                    {getClassificationLabel(scene.classification)}
                                                </span>
                                            </div>
                                            <div className="text-sm text-[#8E918F]">
                                                {formatTime(scene.start_time)} - {formatTime(scene.end_time)} ({formatDuration(scene.start_time, scene.end_time)})
                                            </div>
                                        </div>
                                    </div>

                                    <button className="p-1 rounded hover:bg-[#2C2C2E] transition-colors">
                                        {isExpanded ? (
                                            <ChevronDown className="w-5 h-5 text-[#8E918F]" />
                                        ) : (
                                            <ChevronRight className="w-5 h-5 text-[#8E918F]" />
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Expanded Content */}
                            {isExpanded && (
                                <div className="border-t border-[#2C2C2E] p-4 space-y-4">
                                    {/* Speech Transcript */}
                                    {scene.speech?.text && (
                                        <div>
                                            <div className="flex items-center gap-2 mb-2">
                                                <MessageSquare className="w-4 h-4 text-green-400" />
                                                <span className="text-sm font-medium text-[#C4C7C5]">Speech Transcript</span>
                                            </div>
                                            <div className="bg-[#131314] border border-[#2C2C2E] rounded p-3 text-sm text-[#E3E3E3]">
                                                {scene.speech.text}
                                            </div>
                                        </div>
                                    )}

                                    {/* OCR Text */}
                                    {scene.text_ocr?.has_text && scene.text_ocr.per_frame_ocr.length > 0 && (
                                        <div>
                                            <div className="flex items-center gap-2 mb-2">
                                                <Type className="w-4 h-4 text-purple-400" />
                                                <span className="text-sm font-medium text-[#C4C7C5]">
                                                    On-Screen Text ({scene.text_ocr.total_frames_with_text} frames)
                                                </span>
                                            </div>
                                            <div className="bg-[#131314] border border-[#2C2C2E] rounded p-3 space-y-2">
                                                {scene.text_ocr.per_frame_ocr.map((frameOcr, idx) => (
                                                    <div key={idx} className="text-sm">
                                                        <span className="text-[#8E918F]">Frame {frameOcr.frame_index}:</span>
                                                        <div className="ml-4 mt-1 space-y-1">
                                                            {frameOcr.texts.map((textItem, textIdx) => (
                                                                <div key={textIdx} className="text-[#E3E3E3]">
                                                                    "{textItem.text}" <span className="text-[#8E918F] text-xs">({(textItem.confidence * 100).toFixed(1)}%)</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Scene Metadata */}
                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                        <div className="bg-[#131314] border border-[#2C2C2E] rounded p-3">
                                            <div className="text-[#8E918F] mb-1">Frames</div>
                                            <div className="text-[#E3E3E3] font-medium">{scene.frames_in_scene.length} frames</div>
                                        </div>
                                        <div className="bg-[#131314] border border-[#2C2C2E] rounded p-3">
                                            <div className="text-[#8E918F] mb-1">Face Detection</div>
                                            <div className="text-[#E3E3E3] font-medium">{scene.face_percentage}%</div>
                                        </div>
                                        <div className="bg-[#131314] border border-[#2C2C2E] rounded p-3">
                                            <div className="text-[#8E918F] mb-1">Avg BPM</div>
                                            <div className="text-[#E3E3E3] font-medium">{scene.audio_features.avg_bpm}</div>
                                        </div>
                                        <div className="bg-[#131314] border border-[#2C2C2E] rounded p-3">
                                            <div className="text-[#8E918F] mb-1">Avg Energy</div>
                                            <div className="text-[#E3E3E3] font-medium">{scene.audio_features.avg_energy.toFixed(2)}</div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
