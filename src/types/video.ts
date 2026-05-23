export type VideoPlatform = 'youtube' | 'instagram' | 'upload';

export type ProcessingStatus = 'idle' | 'analyzing' | 'completed' | 'failed';

export type LoadingStatus = 'uploading' | 'processing' | 'failed';

export interface VideoAnalysis {
  id: string;
  url: string;
  platform: VideoPlatform;
  title: string;
  thumbnailUrl?: string;

  // Processing status
  status: ProcessingStatus;
  progress: number; // 0-100
  errorMessage?: string;

  // Backend integration fields (simplified for Bedrock-only frontend)
  jobId?: string;

  // Analysis results (only available when status === 'completed')
  analysis?: {
    totalScenes: number;
    avgSceneDuration: number;
    jargonDetections: number;
    ramblingDetections: number;
    clarityAnchors: number;

    scenes: Scene[];
    aiInsights?: string;
  };

  // Metadata
  analyzedAt?: Date;
  createdAt: Date;
}

export interface Scene {
  sceneNumber: number;
  timestamp: string; // "0:05 - 6.7s"
  duration: string;
  type: string; // "Explanation/Concept Drop", etc.
  transcript: string;
  visuals: string;
  audio: string;
  objectiveFlags: string;
  atmosphere: string;
  aiInsights?: string; // Per-scene AI analysis from Bedrock
}

export interface VideoInput {
  url?: string;
  file?: File;
  platform: VideoPlatform;
}








