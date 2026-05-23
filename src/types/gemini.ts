// Gemini Scene-Based Analysis Types

export interface GeminiScene {
  scene_id: number;
  start_time: number;
  end_time: number;
  frames_in_scene: number[];
  frames_with_faces: number[];
  face_percentage: number;
  classification: SceneClassification;
  speech: {
    text: string;
  };
  text_ocr: {
    has_text: boolean;
    frames_with_text_indices: number[];
    total_frames_with_text: number;
    per_frame_ocr: Array<{
      frame_index: number;
      text_count: number;
      texts: Array<{
        text: string;
        confidence: number;
      }>;
    }>;
  };
  audio_features: {
    avg_bpm: number;
    avg_energy: number;
  };
}

export type SceneClassification =
  | 'TALKING_FACE_WITH_TEXT'
  | 'TALKING_FACE'
  | 'BROLL_WITH_TEXT'
  | 'BROLL'
  | 'TEXT_ONLY'
  | 'UNKNOWN';

export interface GeminiAnalysis {
  video_duration: number;
  total_scenes: number;
  total_frames: number;
  scenes: GeminiScene[];
  raw_text?: string;
}

export interface GeminiAnalysisResponse {
  success: boolean;
  analysis: GeminiAnalysis | null;
  error?: string;
}
