// Bedrock Analysis Types
// Based on the design document specifications

export interface BedrockScene {
  sceneId: number;
  title: string;
  startTime: number;
  endTime: number;
  narrativeBeat: string;
  transcript: string;
}

export interface AnalyticalFlag {
  timestamp: number;
  category: string;
  type: 'success' | 'warning' | 'info';
  title: string;
  description: string;
}

export interface ParsedBedrockAnalysis {
  title: string;
  metrics: {
    totalScenes: number;
    avgSceneDuration: number;
    textMatches: number;
    jargonDetections: number;
    ramblingDetections: number;
  };
  scenes: BedrockScene[];
  flags: AnalyticalFlag[];
  summary: string;
}

export interface BedrockAnalysisData {
  success: boolean;
  videoId: string;
  data: {
    analysis: string; // Markdown content
    metadata: {
      model: string;
      usedCachedPrompt: boolean;
      timestamp: string;
    };
  };
}

export type ProcessingStatus = 'uploading' | 'processing' | 'completed' | 'failed';

export interface AnalysisErrorState {
  type: 'no_data' | 'parsing_error' | 'network_error';
  message: string;
  fallbackContent?: string;
}