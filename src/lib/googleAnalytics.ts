/**
 * Google Analytics Helper
 * Tracks custom events for video uploads, chat queries, and user actions
 */

export const GA_MEASUREMENT_ID = 'G-1G3MB3PH3Q';

// Check if gtag is available
const isGtagAvailable = (): boolean => {
  return typeof window !== 'undefined' && typeof (window as any).gtag === 'function';
};

// Page view tracking
export const pageview = (url: string) => {
  if (!isGtagAvailable()) return;
  
  (window as any).gtag('config', GA_MEASUREMENT_ID, {
    page_path: url,
  });
};

// Generic event tracking
export const event = (action: string, params: Record<string, any> = {}) => {
  if (!isGtagAvailable()) return;
  
  (window as any).gtag('event', action, params);
};

// ============================================
// VIDEO TRACKING
// ============================================

export const trackVideoUpload = (videoId: string, metadata?: {
  fileSize?: number;
  duration?: number;
  source?: 'file' | 'youtube_url';
}) => {
  event('video_upload', {
    event_category: 'Video',
    event_label: videoId,
    video_id: videoId,
    file_size: metadata?.fileSize,
    duration: metadata?.duration,
    upload_source: metadata?.source || 'file',
  });
};

export const trackVideoAnalysisStart = (videoId: string) => {
  event('video_analysis_start', {
    event_category: 'Video',
    event_label: videoId,
    video_id: videoId,
  });
};

export const trackVideoAnalysisComplete = (videoId: string, processingTime?: number) => {
  event('video_analysis_complete', {
    event_category: 'Video',
    event_label: videoId,
    video_id: videoId,
    processing_time_ms: processingTime,
  });
};

export const trackVideoView = (videoId: string) => {
  event('video_view', {
    event_category: 'Video',
    event_label: videoId,
    video_id: videoId,
  });
};

// ============================================
// CHAT TRACKING
// ============================================

export const trackChatQuery = (queryLength: number, hasVideoContext: boolean, conversationId?: string) => {
  event('chat_query', {
    event_category: 'Chat',
    event_label: conversationId || 'new_conversation',
    query_length: queryLength,
    has_video_context: hasVideoContext,
    conversation_id: conversationId,
  });
};

export const trackChatResponse = (responseLength: number, responseTime: number, conversationId?: string) => {
  event('chat_response', {
    event_category: 'Chat',
    event_label: conversationId,
    response_length: responseLength,
    response_time_ms: responseTime,
    conversation_id: conversationId,
  });
};

export const trackConversationCreate = (conversationId: string) => {
  event('conversation_create', {
    event_category: 'Chat',
    event_label: conversationId,
    conversation_id: conversationId,
  });
};

// ============================================
// USER TRACKING
// ============================================

export const trackUserLogin = (method: 'email' | 'google', isNewUser: boolean) => {
  event('login', {
    event_category: 'Auth',
    method: method,
    is_new_user: isNewUser,
  });
};

export const trackUserSignup = (method: 'email' | 'google') => {
  event('sign_up', {
    event_category: 'Auth',
    method: method,
  });
};

export const trackUserLogout = () => {
  event('logout', {
    event_category: 'Auth',
  });
};

// Set user ID for cross-session tracking
export const setUserId = (userId: string) => {
  if (!isGtagAvailable()) return;
  
  (window as any).gtag('config', GA_MEASUREMENT_ID, {
    user_id: userId,
  });
};

// Set user properties
export const setUserProperties = (properties: Record<string, any>) => {
  if (!isGtagAvailable()) return;
  
  (window as any).gtag('set', 'user_properties', properties);
};

// ============================================
// FEATURE USAGE TRACKING
// ============================================

export const trackFeatureUse = (featureName: string, action: string, value?: number) => {
  event('feature_use', {
    event_category: 'Feature',
    event_label: featureName,
    feature_name: featureName,
    action: action,
    value: value,
  });
};

export const trackDNAGeneration = (userId: string, success: boolean) => {
  event('dna_generation', {
    event_category: 'Feature',
    event_label: success ? 'success' : 'failed',
    user_id: userId,
    success: success,
  });
};

export const trackUpgrade = (tier: 'pro' | 'enterprise', source: string) => {
  event('upgrade_click', {
    event_category: 'Conversion',
    event_label: tier,
    tier: tier,
    source: source,
  });
};

export const trackPurchase = (tier: 'pro' | 'enterprise', value: number) => {
  event('purchase', {
    event_category: 'Conversion',
    event_label: tier,
    value: value,
    currency: 'USD',
    tier: tier,
  });
};

// ============================================
// ERROR TRACKING
// ============================================

export const trackError = (errorType: string, errorMessage: string, fatal: boolean = false) => {
  event('exception', {
    description: `${errorType}: ${errorMessage}`,
    fatal: fatal,
  });
};

// ============================================
// TIMING TRACKING
// ============================================

export const trackTiming = (category: string, variable: string, value: number, label?: string) => {
  event('timing_complete', {
    event_category: category,
    name: variable,
    value: value,
    event_label: label,
  });
};
