'use client';

import { VideoInput, VideoAnalysis } from '@/types/video';
import { User } from '@/types/auth';
import { apiOfflineQueue } from './offlineQueue';
import { reportError } from './errorReporting';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002';

interface StreamChatMessageData {
  conversationId?: string;
  message: string;
  videoIds?: string[];
  useVideoContext?: boolean;
  sessionId?: string;
}

interface StreamChatMessageCallbacks {
  onChunk: (chunk: string) => void;
  onComplete: (metadata: any) => void;
  onError: (error: Error) => void;
}

export class ApiClient {
  private baseUrl: string;
  private isRefreshing: boolean = false;
  private refreshPromise: Promise<boolean> | null = null;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  /**
   * Generic request method with automatic token refresh
   */
  private async request(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<Response> {
    // In development, cookies don't work across ports, so use Authorization header
    const headers: any = {
      'Content-Type': 'application/json',
      ...options.headers,
    };
    
    // Get token from localStorage for API requests
    const idToken = typeof window !== 'undefined' ? localStorage.getItem('idToken') : null;
    if (idToken && !headers['Authorization']) {
      // Debug: Log token info (first/last chars only for security)
      console.log(`🔐 [API] Adding token to ${endpoint}:`, {
        length: idToken.length,
        start: idToken.substring(0, 20) + '...',
        end: '...' + idToken.substring(idToken.length - 20),
        isJWT: idToken.split('.').length === 3
      });
      headers['Authorization'] = 'Bearer ' + idToken;
    } else {
      console.log(`🔐 [API] No token for ${endpoint}, relying on cookies`);
    }
    
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      credentials: 'include', // Try cookies first
      headers,
    });

    // Handle 401 with automatic token refresh
    if (response.status === 401) {
      const errorText = await response.text();
      let errorData: any = {};
      try {
        errorData = JSON.parse(errorText);
      } catch {
        errorData = { error: errorText };
      }

      // Check if it's an expired token error
      if (errorData.code === 'EXPIRED_TOKEN' || errorData.error === 'EXPIRED_TOKEN' || errorData.message?.includes('expired')) {
        console.log('🔄 Token expired, attempting refresh...');
        const refreshed = await this.refreshAuthentication();

        if (refreshed) {
          // Retry the request - new tokens are in httpOnly cookies after refresh
          return fetch(`${this.baseUrl}${endpoint}`, {
            ...options,
            credentials: 'include', // New tokens are in cookies
            headers: {
              'Content-Type': 'application/json',
              ...options.headers,
            },
          });
        } else {
          this.handleAuthenticationFailure();
          throw new Error('Authentication required - token refresh failed');
        }
      } else {
        // Other 401 error
        this.handleAuthenticationFailure();
        throw new Error(`HTTP ${response.status}: ${response.statusText} - ${errorText}`);
      }
    }

    // Handle 403 (Forbidden) - don't throw, return response so caller can parse error details
    if (response.status === 403) {
      // Return the response so the caller can extract error details
      return response;
    }

    return response;
  }

  /**
   * Refresh authentication token
   */
  async refreshAuthentication(): Promise<boolean> {
    // If already refreshing, wait for existing promise
    if (this.isRefreshing && this.refreshPromise) {
      return this.refreshPromise;
    }

    this.isRefreshing = true;
    this.refreshPromise = this.performTokenRefresh();

    try {
      const result = await this.refreshPromise;
      return result;
    } finally {
      this.isRefreshing = false;
      this.refreshPromise = null;
    }
  }

  /**
   * Perform the actual token refresh
   */
  private async performTokenRefresh(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          // Tokens are stored in httpOnly cookies by backend - don't store in localStorage
          console.log('✅ Token refreshed successfully (stored in httpOnly cookies)');
          return true;
        }
      }

      console.error('❌ Token refresh failed');
      return false;
    } catch (error) {
      console.error('❌ Token refresh error:', error);
      reportError(error as Error, { apiEndpoint: '/api/auth/refresh' }, 'high');
      return false;
    }
  }

  /**
   * Handle authentication failure
   */
  private handleAuthenticationFailure(): void {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('auth-failure'));
    }
  }

  /**
   * Check authentication status
   */
  async checkAuthentication(): Promise<{ user: User | null; isAuthenticated: boolean }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/auth/me`, {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        return {
          user: data.user || null,
          isAuthenticated: data.success === true,
        };
      }

      return { user: null, isAuthenticated: false };
    } catch (error) {
      console.error('Authentication check failed:', error);
      return { user: null, isAuthenticated: false };
    }
  }

  /**
   * Get user profile
   */
  async getUserProfile(): Promise<{ success: boolean; user?: any; error?: string }> {
    try {
      const response = await this.request('/api/users/profile');
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Failed to get user profile:', error);
      reportError(error as Error, { apiEndpoint: '/api/users/profile' }, 'medium');
      return { success: false, error: 'Failed to get profile' };
    }
  }

  /**
   * Get user videos
   */
  async getUserVideos(): Promise<{ success: boolean; videos: any[]; total?: number; hasMore?: boolean }> {
    try {
      const response = await this.request('/api/videos');
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Failed to get user videos:', error);
      reportError(error as Error, { apiEndpoint: '/api/videos' }, 'medium');
      return { success: false, videos: [] };
    }
  }

  /**
   * Get video status
   */
  async getVideoStatus(videoId: string): Promise<{ success: boolean; status?: string; progress?: number }> {
    try {
      const response = await this.request(`/api/videos/${videoId}/status`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Failed to get video status:', error);
      reportError(error as Error, { apiEndpoint: `/api/videos/${videoId}/status` }, 'medium');
      return { success: false };
    }
  }



  /**
   * Get video progress
   * Handles 0-100% progress directly (no separate Bedrock phase)
   */
  async getVideoProgress(videoId: string): Promise<{ success: boolean; progress?: number; stage?: string; message?: string; details?: any }> {
    try {
      const response = await this.request(`/api/videos/${videoId}/progress`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Failed to get video progress:', error);
      reportError(error as Error, { apiEndpoint: `/api/videos/${videoId}/progress` }, 'medium');
      return { success: false };
    }
  }

  /**
   * Get video URL
   */
  async getVideoUrl(videoId: string): Promise<{ success: boolean; videoUrl?: string }> {
    try {
      const response = await this.request(`/api/videos/${videoId}/url`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Failed to get video URL:', error);
      reportError(error as Error, { apiEndpoint: `/api/videos/${videoId}/url` }, 'medium');
      return { success: false };
    }
  }



  /**
   * Get video results
   * Prioritizes Gemini analysis, falls back to Bedrock
   */
  async getVideoResults(videoId: string): Promise<{ success: boolean; analysis?: any; video?: any; results?: any[] }> {
    try {
      const response = await this.request(`/api/videos/${videoId}/results`);
      const data = await response.json();

      // Log analysis availability for debugging
      if (data.success && data.analysis) {
        console.log(`📊 Analysis data for ${videoId}:`, {
          hasGemini: !!data.analysis.gemini || data.analysis.hasGeminiData,
          hasBedrock: !!data.analysis.bedrock || data.analysis.hasBedrockData,
          hasAggregated: !!data.analysis.aggregated || data.analysis.hasAggregatedData
        });
      }

      return data;
    } catch (error) {
      console.error('Failed to get video results:', error);
      reportError(error as Error, { apiEndpoint: `/api/videos/${videoId}/results` }, 'medium');
      return { success: false };
    }
  }

  /**
   * Upload video file
   */
  async uploadVideoFile(
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<{ success: boolean; videoId?: string; jobId?: string; message?: string; results?: Array<{ videoId: string; jobId: string }> }> {
    try {
      const formData = new FormData();
      formData.append('videos', file);

      // Don't read token from localStorage - rely on httpOnly cookies
      return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable && onProgress) {
            const progress = Math.round((e.loaded / e.total) * 100);
            onProgress(progress);
          }
        });

        xhr.addEventListener('load', () => {
          if (xhr.status === 401) {
            // Handle token refresh for XHR
            this.refreshAuthentication().then((refreshed) => {
              if (refreshed) {
                // Retry upload
                this.uploadVideoFile(file, onProgress).then(resolve).catch(reject);
              } else {
                reject(new Error('Authentication required'));
              }
            });
            return;
          }

          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const data = JSON.parse(xhr.responseText);
              console.log('📡 Upload response received:', JSON.stringify(data, null, 2));
              resolve(data);
            } catch (parseError) {
              console.error('❌ Failed to parse upload response:', parseError);
              console.log('Raw response text:', xhr.responseText);
              resolve({ success: true, videoId: xhr.responseText });
            }
          } else {
            // Try to parse error response for better error messages
            try {
              const errorData = JSON.parse(xhr.responseText);
              if (errorData.error === 'VIDEO_LIMIT_EXCEEDED' || errorData.message) {
                const error = new Error(errorData.message || 'Upload limit exceeded');
                (error as any).code = errorData.error;
                (error as any).current = errorData.current;
                (error as any).limit = errorData.limit;
                (error as any).upgradeRequired = errorData.upgradeRequired;
                reject(error);
              } else {
                reject(new Error(errorData.message || `Upload failed: ${xhr.statusText}`));
              }
            } catch {
              reject(new Error(`Upload failed: ${xhr.statusText}`));
            }
          }
        });

        xhr.addEventListener('error', () => {
          reject(new Error('Upload failed'));
        });

        xhr.open('POST', `${this.baseUrl}/api/videos/upload-file`);
        // Don't set Authorization header - rely on httpOnly cookies
        xhr.withCredentials = true; // This sends cookies automatically
        xhr.send(formData);
      });
    } catch (error) {
      console.error('Failed to upload video file:', error);
      reportError(error as Error, { apiEndpoint: '/api/videos/upload' }, 'high');
      return { success: false, message: 'Upload failed' };
    }
  }

  /**
   * Upload video from URL
   */
  async uploadVideo(url: string): Promise<{ success: boolean; videoId?: string; jobId?: string; message?: string; error?: string; code?: string; current?: number; limit?: number; upgradeRequired?: boolean }> {
    try {
      // ✅ FIX: Backend route is /api/videos/upload (not upload-url)
      const response = await this.request('/api/videos/upload', {
        method: 'POST',
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        // Parse error response to get detailed error info
        const errorData = await response.json().catch(() => ({}));
        return {
          success: false,
          error: errorData.error || 'Upload failed',
          message: errorData.message || errorData.error || 'Upload failed',
          code: errorData.error,
          current: errorData.current,
          limit: errorData.limit,
          upgradeRequired: errorData.upgradeRequired
        };
      }

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Failed to upload video from URL:', error);
      
      // Try to extract error details if available
      let errorDetails: any = { success: false, message: 'Upload failed' };
      if (error.response) {
        try {
          const errorData = await error.response.json();
          errorDetails = {
            success: false,
            error: errorData.error || 'Upload failed',
            message: errorData.message || errorData.error || 'Upload failed',
            code: errorData.error,
            current: errorData.current,
            limit: errorData.limit,
            upgradeRequired: errorData.upgradeRequired
          };
        } catch {
          // If parsing fails, use default
        }
      }
      
      reportError(error as Error, { apiEndpoint: '/api/videos/upload' }, 'high');
      return errorDetails;
    }
  }

  /**
   * Upload multiple video files
   */
  async uploadMultipleVideoFiles(files: File[]): Promise<{ success: boolean; results?: Array<{ videoId: string; jobId: string }>; message?: string; totalFiles?: number; successfulUploads?: number; failedUploads?: number }> {
    try {
      const formData = new FormData();
      files.forEach((file) => {
        formData.append('videos', file); // Backend expects 'videos' field name
      });

      const token = typeof window !== 'undefined' ? localStorage.getItem('idToken') : null;

      // ✅ FIX: Backend route is /api/videos/upload-file (not upload-multiple)
      const response = await fetch(`${this.baseUrl}/api/videos/upload-file`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        body: formData,
      });

      // Handle 401 with token refresh
      if (response.status === 401) {
        const errorText = await response.text();
        let errorData: any = {};
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: errorText };
        }

        if (errorData.code === 'EXPIRED_TOKEN' || errorData.error === 'EXPIRED_TOKEN' || errorData.message?.includes('expired')) {
          const refreshed = await this.refreshAuthentication();
          if (refreshed) {
            // New tokens are in httpOnly cookies after refresh
            const retryResponse = await fetch(`${this.baseUrl}/api/videos/upload-file`, {
              method: 'POST',
              credentials: 'include', // Cookies sent automatically
              headers: {},
              body: formData,
            });
            const data = await retryResponse.json();
            return data;
          } else {
            this.handleAuthenticationFailure();
            return { success: false, message: 'Authentication required' };
          }
        }
      }

      // Handle 403 (limit exceeded) with proper error message
      if (response.status === 403) {
        const errorText = await response.text();
        let errorData: any = {};
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: errorText };
        }

        if (errorData.error === 'VIDEO_LIMIT_EXCEEDED') {
          const error = new Error(errorData.message || 'Video upload limit exceeded');
          (error as any).code = errorData.error;
          (error as any).current = errorData.current;
          (error as any).limit = errorData.limit;
          (error as any).upgradeRequired = errorData.upgradeRequired;
          throw error;
        }
      }

      // Handle other error statuses
      if (!response.ok) {
        const errorText = await response.text();
        let errorData: any = {};
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: errorText };
        }
        throw new Error(errorData.message || `Upload failed: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Failed to upload multiple videos:', error);

      // If it's already a properly formatted error (from 403 handler), rethrow it
      if ((error as any)?.code === 'VIDEO_LIMIT_EXCEEDED') {
        throw error;
      }

      reportError(error as Error, { apiEndpoint: '/api/videos/upload-file' }, 'high');
      throw new Error((error as Error).message || 'Upload failed');
    }
  }

  /**
   * Create conversation
   */
  async createConversation(
    title?: string,
    firstMessage?: string,
    videoIds?: string[]
  ): Promise<{ success: boolean; conversation?: { conversationId: string; title: string } }> {
    try {
      // ✅ FIX: Backend expects 'initialMessage' (not 'firstMessage')
      const response = await this.request('/api/chat/conversations', {
        method: 'POST',
        body: JSON.stringify({ title, initialMessage: firstMessage, videoIds }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Failed to create conversation:', error);
      reportError(error as Error, { apiEndpoint: '/api/chat/conversations' }, 'medium');
      return { success: false };
    }
  }

  /**
   * Get conversation messages
   */
  async getConversationMessages(conversationId: string): Promise<{ success: boolean; messages?: any[]; conversation?: any }> {
    try {
      // ✅ FIX: Backend route is /api/chat/conversations/:id (not /messages)
      const response = await this.request(`/api/chat/conversations/${conversationId}`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Failed to get conversation messages:', error);
      reportError(error as Error, { apiEndpoint: `/api/chat/conversations/${conversationId}` }, 'medium');
      return { success: false, messages: [] };
    }
  }

  /**
   * Get conversations
   */
  async getConversations(limit: number = 20, offset: number = 0): Promise<{ success: boolean; conversations?: any[]; total?: number }> {
    try {
      const response = await this.request(`/api/chat/conversations?limit=${limit}&offset=${offset}`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Failed to get conversations:', error);
      reportError(error as Error, { apiEndpoint: '/api/chat/conversations' }, 'medium');
      return { success: false, conversations: [] };
    }
  }

  /**
   * Send chat message (non-streaming)
   */
  async sendChatMessage(data: {
    conversationId?: string;
    message: string;
    includeVideoContext?: boolean;
  }): Promise<{ success: boolean; response?: string; error?: string }> {
    try {
      const response = await this.request('/api/chat/messages', {
        method: 'POST',
        body: JSON.stringify({
          conversationId: data.conversationId,
          message: data.message,
          useVideoContext: data.includeVideoContext,
        }),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Failed to send chat message:', error);
      reportError(error as Error, { apiEndpoint: '/api/chat/messages' }, 'medium');
      return { success: false, error: 'Failed to send message' };
    }
  }

  /**
   * Save a message directly to conversation (for upload notifications, etc.)
   */
  async saveMessage(data: {
    conversationId: string;
    role: 'user' | 'assistant';
    content: string;
    videoIds?: string[];
  }): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      const response = await this.request('/api/chat/messages/save', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Failed to save message:', error);
      reportError(error as Error, { apiEndpoint: '/api/chat/messages/save' }, 'medium');
      return { success: false, error: 'Failed to save message' };
    }
  }

  /**
   * Stream chat message with token refresh support
   */
  async streamChatMessage(
    data: StreamChatMessageData,
    callbacks: StreamChatMessageCallbacks
  ): Promise<void> {
    console.log('🚀 About to send fetch request...');

    // Helper function to make fetch with token refresh
    const makeRequest = async (useRefresh: boolean = false): Promise<Response> => {
      // Refresh token if requested (new tokens stored in httpOnly cookies)
      if (useRefresh) {
        const refreshed = await this.refreshAuthentication();
        if (refreshed) {
          console.log('✅ Token refreshed, retrying request...');
        } else {
          this.handleAuthenticationFailure();
          throw new Error('Authentication required - token refresh failed');
        }
      }

      return fetch(`${this.baseUrl}/api/chat/messages/stream`, {
        method: 'POST',
        credentials: 'include', // Include httpOnly cookies for auth
        headers: {
          'Content-Type': 'application/json',
          // Don't add Authorization header - rely on cookies
        },
        body: JSON.stringify({
          message: data.message,
          conversationId: data.conversationId,
          useVideoContext: data.useVideoContext || (data.videoIds && data.videoIds.length > 0),
          specificVideoIds: data.videoIds || [],
          sessionId: data.sessionId,
        }),
      });
    };

    let response = await makeRequest();
    console.log('📥 Response status:', response.status);

    // ✅ FIX: Handle 401 with token refresh
    if (response.status === 401) {
      const errorText = await response.text();
      let errorData: any = {};
      try {
        errorData = JSON.parse(errorText);
      } catch {
        errorData = { error: errorText };
      }

      // Check if it's an expired token error
      if (errorData.code === 'EXPIRED_TOKEN' || errorData.error === 'EXPIRED_TOKEN' || errorData.message?.includes('expired')) {
        console.log('🔄 Token expired, attempting refresh...');
        // Retry with token refresh
        response = await makeRequest(true);
        console.log('📥 Retry response status:', response.status);
      } else {
        // Other 401 error
        console.error('❌ Response error:', errorText);
        this.handleAuthenticationFailure();
        throw new Error(`HTTP ${response.status}: ${response.statusText} - ${errorText}`);
      }
    }

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Response error:', errorText);
      throw new Error(`HTTP ${response.status}: ${response.statusText} - ${errorText}`);
    }

    // Stream the response
    const reader = response.body?.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    if (!reader) {
      callbacks.onError(new Error('No response body'));
      return;
    }

    try {
      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          // Try to parse final metadata if buffer has content
          if (buffer.trim()) {
            try {
              const metadata = JSON.parse(buffer);
              callbacks.onComplete(metadata);
            } catch {
              // If not JSON, just complete
              callbacks.onComplete({});
            }
          } else {
            callbacks.onComplete({});
          }
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep incomplete line in buffer

        for (const line of lines) {
          if (line.trim()) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') {
                callbacks.onComplete({});
                return;
              }
              try {
                const parsed = JSON.parse(data);
                if (parsed.content) {
                  callbacks.onChunk(parsed.content);
                }
                if (parsed.metadata) {
                  callbacks.onComplete(parsed.metadata);
                  return;
                }
              } catch {
                // If not JSON, treat as plain text chunk
                callbacks.onChunk(data);
              }
            } else {
              // Plain text chunk
              callbacks.onChunk(line);
            }
          }
        }
      }
    } catch (error) {
      console.error('Stream error:', error);
      callbacks.onError(error as Error);
    }
  }

  /**
   * Get user history
   */
  async getUserHistory(): Promise<{ success: boolean; history?: any[]; total?: number; hasMore?: boolean }> {
    try {
      // ✅ FIX: Backend route is /api/users/history (not /api/videos/history)
      const response = await this.request('/api/users/history');
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Failed to get user history:', error);
      reportError(error as Error, { apiEndpoint: '/api/users/history' }, 'medium');
      return { success: false, history: [] };
    }
  }

  /**
   * Create session
   */
  async createSession(data: {
    conversationId?: string;
    title?: string;
    videoIds?: string[];
  }): Promise<{ success: boolean; session?: { sessionId: string } }> {
    try {
      // ✅ FIX: Backend route is /api/sessions (not /api/chat/sessions)
      const response = await this.request('/api/sessions', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Failed to create session:', error);
      reportError(error as Error, { apiEndpoint: '/api/sessions' }, 'medium');
      return { success: false };
    }
  }

  /**
   * Cancel video processing
   */
  async cancelVideoProcessing(videoId: string): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await this.request(`/api/videos/${videoId}/cancel`, {
        method: 'POST',
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Failed to cancel video processing:', error);
      reportError(error as Error, { apiEndpoint: `/api/videos/${videoId}/cancel` }, 'medium');
      return { success: false };
    }
  }
}

// Export singleton instance
export const apiClient = new ApiClient();
