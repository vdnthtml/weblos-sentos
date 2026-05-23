// Test data generators and mock objects for E2E tests

export const mockUser = {
  userId: 'user-123',
  email: 'test@example.com',
  displayName: 'Test User',
  profilePicture: 'https://example.com/avatar.jpg',
  googleId: 'google-123',
  cognitoId: 'cognito-123',
  tier: 'free' as const,
  createdAt: '2024-01-01T00:00:00Z',
  lastLoginAt: '2024-01-01T00:00:00Z'
};

export const mockTokens = {
  accessToken: 'mock-access-token',
  refreshToken: 'mock-refresh-token',
  idToken: 'mock-id-token',
  expiresIn: 3600,
  tokenType: 'Bearer' as const
};

export const mockVideoMetadata = {
  videoId: 'video-123',
  userId: 'user-123',
  title: 'Test Video',
  originalFileName: 'test-video.mp4',
  s3Path: 'users/user-123/videos/video-123/test-video.mp4',
  duration: 120,
  fileSize: 1024000,
  format: 'mp4',
  resolution: '1920x1080',
  uploadedAt: '2024-01-01T00:00:00Z',
  status: 'completed' as const
};

export const mockAnalysisData = {
  analysisId: 'analysis-123',
  videoId: 'video-123',
  completedAt: '2024-01-01T00:00:00Z',
  scenes: [
    {
      sceneId: 'scene-1',
      startTime: 0,
      endTime: 10,
      title: 'Opening Scene',
      description: 'The video begins with an introduction',
      keyFrameUrl: 'https://example.com/frame1.jpg',
      confidence: 0.95,
      tags: ['introduction', 'speaking'],
      emotions: [
        { emotion: 'neutral', confidence: 0.8, timestamp: 5 }
      ],
      objects: [
        { object: 'person', confidence: 0.9, boundingBox: { x: 100, y: 100, width: 200, height: 300 } }
      ]
    },
    {
      sceneId: 'scene-2',
      startTime: 10,
      endTime: 20,
      title: 'Main Content',
      description: 'The main content is presented',
      keyFrameUrl: 'https://example.com/frame2.jpg',
      confidence: 0.88,
      tags: ['content', 'demonstration'],
      emotions: [
        { emotion: 'happy', confidence: 0.7, timestamp: 15 }
      ],
      objects: [
        { object: 'laptop', confidence: 0.85, boundingBox: { x: 50, y: 150, width: 300, height: 200 } }
      ]
    }
  ],
  summary: 'This video contains an introduction followed by main content demonstration.',
  insights: [
    {
      type: 'summary' as const,
      content: 'The video effectively introduces the topic with clear presentation',
      confidence: 0.92,
      timestamp: 5,
      relevantScenes: ['scene-1']
    },
    {
      type: 'emotion' as const,
      content: 'The presenter shows positive engagement throughout',
      confidence: 0.85,
      relevantScenes: ['scene-1', 'scene-2']
    }
  ],
  metadata: {
    duration: 20,
    totalScenes: 2,
    averageConfidence: 0.915,
    processingTime: 45
  }
};

export const mockVideoHistory = [
  {
    videoId: 'video-1',
    title: 'Test Video 1',
    status: 'completed' as const,
    uploadedAt: '2024-01-01T00:00:00Z',
    duration: 120,
    thumbnail: 'https://example.com/thumb1.jpg'
  },
  {
    videoId: 'video-2',
    title: 'Test Video 2',
    status: 'processing' as const,
    uploadedAt: '2024-01-02T00:00:00Z',
    duration: 90,
    thumbnail: 'https://example.com/thumb2.jpg'
  },
  {
    videoId: 'video-3',
    title: 'Test Video 3',
    status: 'failed' as const,
    uploadedAt: '2024-01-03T00:00:00Z',
    duration: 0,
    thumbnail: null
  }
];

export const mockProcessingStatuses = {
  uploading: {
    stage: 'upload' as const,
    progress: 25,
    message: 'Uploading to S3...',
    estimatedTimeRemaining: 30
  },
  s3Storage: {
    stage: 's3_storage' as const,
    progress: 40,
    message: 'Storing in S3...',
    estimatedTimeRemaining: 25
  },
  stepFunction: {
    stage: 'step_function' as const,
    progress: 60,
    message: 'Processing video...',
    estimatedTimeRemaining: 20
  },
  aggregator: {
    stage: 'aggregator' as const,
    progress: 80,
    message: 'Running AI analysis...',
    estimatedTimeRemaining: 10
  },
  completed: {
    stage: 'complete' as const,
    progress: 100,
    message: 'Analysis complete!',
    estimatedTimeRemaining: 0
  }
};

export const generateLargeVideoHistory = (count: number) => {
  return Array.from({ length: count }, (_, i) => ({
    videoId: `video-${i}`,
    title: `Test Video ${i + 1}`,
    status: ['completed', 'processing', 'failed'][i % 3] as 'completed' | 'processing' | 'failed',
    uploadedAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
    duration: Math.floor(Math.random() * 300) + 60,
    thumbnail: `https://example.com/thumb${i}.jpg`
  }));
};

export const generateLargeAnalysisData = (sceneCount: number) => {
  return {
    ...mockAnalysisData,
    scenes: Array.from({ length: sceneCount }, (_, i) => ({
      sceneId: `scene-${i}`,
      startTime: i * 10,
      endTime: (i + 1) * 10,
      title: `Scene ${i + 1}`,
      description: `Description for scene ${i + 1}`,
      keyFrameUrl: `https://example.com/frame${i}.jpg`,
      confidence: 0.8 + Math.random() * 0.2,
      tags: [`tag${i}`, `category${i % 5}`],
      emotions: [
        { emotion: ['neutral', 'happy', 'surprised'][i % 3], confidence: 0.7 + Math.random() * 0.3, timestamp: i * 10 + 5 }
      ],
      objects: [
        { object: ['person', 'laptop', 'book', 'phone'][i % 4], confidence: 0.8 + Math.random() * 0.2, boundingBox: { x: 100, y: 100, width: 200, height: 200 } }
      ]
    })),
    insights: Array.from({ length: Math.floor(sceneCount / 3) }, (_, i) => ({
      type: ['summary', 'emotion', 'object'][i % 3] as 'summary' | 'emotion' | 'object',
      content: `Generated insight ${i + 1}`,
      confidence: 0.8 + Math.random() * 0.2,
      relevantScenes: [`scene-${i * 3}`, `scene-${i * 3 + 1}`]
    })),
    metadata: {
      duration: sceneCount * 10,
      totalScenes: sceneCount,
      averageConfidence: 0.85 + Math.random() * 0.1,
      processingTime: sceneCount * 2
    }
  };
};

export const createMockFile = (name: string, type: string, size: number = 1024) => {
  const buffer = Buffer.alloc(size, 'mock file content');
  return {
    name,
    mimeType: type,
    buffer
  };
};

export const mockApiResponses = {
  authSuccess: {
    tokens: mockTokens,
    user: mockUser
  },
  authFailure: {
    error: 'Authentication failed',
    code: 'AUTH_FAILED'
  },
  uploadSuccess: {
    videoId: 'test-video-123',
    uploadUrl: 'https://test-s3-url.com'
  },
  uploadFailure: {
    error: 'Upload failed',
    code: 'UPLOAD_FAILED'
  },
  analysisSuccess: {
    analysis: mockAnalysisData,
    video: mockVideoMetadata
  },
  analysisNotFound: {
    error: 'Analysis not found',
    code: 'ANALYSIS_NOT_FOUND'
  }
};