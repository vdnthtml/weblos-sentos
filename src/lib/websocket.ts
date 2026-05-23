/**
 * WebSocket Client for Real-Time Video Analysis Notifications
 * 
 * Handles WebSocket connection, auto-reconnect, and event management
 */

import { io, Socket } from 'socket.io-client';

type EventCallback = (data: any) => void;

interface WebSocketConfig {
  url?: string;
  autoConnect?: boolean;
  reconnectAttempts?: number;
  reconnectDelay?: number;
}

export class WebSocketClient {
  private socket: Socket | null = null;
  private url: string;
  private userId: string | null = null;
  private reconnectAttempts: number;
  private reconnectDelay: number;
  private eventHandlers: Map<string, EventCallback[]>;
  private isConnecting: boolean = false;

  constructor(config: WebSocketConfig = {}) {
    // Use WS_URL if available, otherwise derive from API_URL, fallback to localhost
    const wsUrl = config.url || 
      process.env.NEXT_PUBLIC_WS_URL || 
      (process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL.replace('https://', 'wss://').replace('http://', 'ws://') : null) ||
      'ws://localhost:4002';
    this.url = wsUrl;
    this.reconnectAttempts = config.reconnectAttempts || 5;
    this.reconnectDelay = config.reconnectDelay || 2000;
    this.eventHandlers = new Map();

    if (config.autoConnect !== false) {
      this.connect();
    }
  }

  /**
   * Connect to WebSocket server
   */
  connect(): void {
    if (this.socket?.connected || this.isConnecting) {
      console.log('ðŸ”Œ WebSocket already connected or connecting');
      return;
    }

    this.isConnecting = true;
    console.log(`ðŸ”Œ Connecting to WebSocket: ${this.url}`);

    this.socket = io(this.url, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: this.reconnectAttempts,
      reconnectionDelay: this.reconnectDelay,
      reconnectionDelayMax: 10000, // Max 10 seconds between reconnection attempts
      timeout: 20000, // Increased timeout for production
      forceNew: false, // Reuse existing connection if available
    });

    this.setupEventHandlers();
    this.isConnecting = false;
  }

  /**
   * Setup core WebSocket event handlers
   */
  private setupEventHandlers(): void {
    if (!this.socket) return;

    // Connection established
    this.socket.on('connect', () => {
      console.log('âœ… WebSocket connected:', this.socket?.id);
      
      // Re-register user if we were previously registered
      if (this.userId) {
        console.log(`ðŸ”„ Re-registering user: ${this.userId}`);
        this.registerUser(this.userId);
      }

      // Trigger custom connect handlers
      this.triggerEvent('connection:established', { socketId: this.socket?.id });
    });

    // Registration confirmed
    this.socket.on('registration:confirmed', (data: { userId: string }) => {
      console.log('âœ… User registration confirmed:', data.userId);
      this.triggerEvent('registration:confirmed', data);
    });

    // Video subscription confirmed
    this.socket.on('subscription:confirmed', (data: { videoId: string }) => {
      console.log('âœ… Video subscription confirmed:', data.videoId);
      this.triggerEvent('subscription:confirmed', data);
    });

    // Video completion notification
    this.socket.on('video:complete', (data: any) => {
      console.log('ðŸŽ‰ Video analysis complete:', data);
      this.triggerEvent('video:complete', data);
    });

    // Video error notification
    this.socket.on('video:error', (data: any) => {
      console.error('âŒ Video processing error:', data);
      this.triggerEvent('video:error', data);
    });

    // âœ… NEW: Unified video progress event (production-grade)
    this.socket.on('video:progress', (data: any) => {
      console.log('ðŸ“Š Unified video progress:', data);
      this.triggerEvent('video:progress', data);
    });

    // ✅ REMOVED: step-function:progress (deprecated)
    // All progress now comes through 'video:progress' event (unified)
    // This prevents duplicate progress updates and confusion
    // this.socket.on('step-function:progress', (data: any) => {
    //   console.log('📊 Step Function progress:', data);
    //   this.triggerEvent('step-function:progress', data);
    // });

    // Step Function completion
    this.socket.on('step-function:completed', (data: any) => {
      console.log('âœ… Step Function completed:', data);
      this.triggerEvent('step-function:completed', data);
    });

    // Bedrock analyzing
    this.socket.on('bedrock:analyzing', (data: any) => {
      console.log('ðŸ§  Bedrock analyzing:', data);
      this.triggerEvent('bedrock:analyzing', data);
    });

    // Bedrock completion
    this.socket.on('bedrock:completed', (data: any) => {
      console.log('âœ… Bedrock completed:', data);
      this.triggerEvent('bedrock:completed', data);
    });

    // Analysis complete (final)
    this.socket.on('analysis:complete', (data: any) => {
      console.log('ðŸŽ‰ Full analysis complete:', data);
      this.triggerEvent('analysis:complete', data);
    });

    // Processing error
    this.socket.on('processing:error', (data: any) => {
      console.error('âŒ Processing error:', data);
      this.triggerEvent('processing:error', data);
    });

    // Connection error
    this.socket.on('connect_error', (error: Error) => {
      console.error('âŒ WebSocket connection error:', error);
      this.triggerEvent('connection:error', { error: error.message });
    });

    // Disconnection
    this.socket.on('disconnect', (reason: string) => {
      console.log('ðŸ”Œ WebSocket disconnected:', reason);
      this.triggerEvent('connection:disconnected', { reason });
    });

    // Reconnection attempt
    this.socket.on('reconnect_attempt', (attempt: number) => {
      console.log(`ðŸ”„ Reconnection attempt ${attempt}/${this.reconnectAttempts}`);
      this.triggerEvent('connection:reconnecting', { attempt });
    });

    // Reconnected
    this.socket.on('reconnect', (attempt: number) => {
      console.log('âœ… WebSocket reconnected after', attempt, 'attempts');
      this.triggerEvent('connection:reconnected', { attempt });
    });

    // Pong (keepalive response)
    this.socket.on('pong', (data: { timestamp: string }) => {
      // Silent - just for keepalive
    });
  }

  /**
   * Register user with WebSocket server
   */
  registerUser(userId: string): void {
    if (!this.socket?.connected) {
      console.warn('âš ï¸  Cannot register user - not connected');
      this.userId = userId; // Store for later when connected
      return;
    }

    console.log(`ðŸ‘¤ Registering user: ${userId}`);
    this.userId = userId;
    this.socket.emit('register:user', userId);
  }

  /**
   * Subscribe to video updates
   */
  subscribeToVideo(videoId: string): void {
    if (!this.socket?.connected) {
      console.warn('âš ï¸  Cannot subscribe to video - not connected');
      return;
    }

    console.log(`ðŸ“º Subscribing to video: ${videoId}`);
    this.socket.emit('subscribe:video', videoId);
  }

  /**
   * Unsubscribe from video updates
   */
  unsubscribeFromVideo(videoId: string): void {
    if (!this.socket?.connected) {
      return;
    }

    console.log(`ðŸ“º Unsubscribing from video: ${videoId}`);
    this.socket.emit('unsubscribe:video', videoId);
  }

  /**
   * Register event handler
   */
  on(event: string, callback: EventCallback): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, []);
    }
    this.eventHandlers.get(event)!.push(callback);
  }

  /**
   * Remove event handler
   */
  off(event: string, callback?: EventCallback): void {
    if (!callback) {
      // Remove all handlers for this event
      this.eventHandlers.delete(event);
      return;
    }

    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      const index = handlers.indexOf(callback);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  /**
   * Trigger custom event handlers
   */
  private triggerEvent(event: string, data: any): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(data);
        } catch (error) {
          console.error(`Error in ${event} handler:`, error);
        }
      });
    }
  }

  /**
   * Send ping to server (keepalive)
   */
  ping(): void {
    if (this.socket?.connected) {
      this.socket.emit('ping');
    }
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect(): void {
    if (this.socket) {
      console.log('ðŸ”Œ Disconnecting WebSocket');
      this.socket.disconnect();
      this.socket = null;
      this.userId = null;
    }
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  /**
   * Get socket ID
   */
  getSocketId(): string | undefined {
    return this.socket?.id;
  }

  /**
   * Get current user ID
   */
  getUserId(): string | null {
    return this.userId;
  }
}

// Singleton instance
let wsClientInstance: WebSocketClient | null = null;

/**
 * Get WebSocket client singleton
 */
export function getWebSocketClient(): WebSocketClient {
  if (!wsClientInstance) {
    wsClientInstance = new WebSocketClient({ autoConnect: true });
  }
  return wsClientInstance;
}

/**
 * Initialize WebSocket for a user
 */
export function initializeWebSocket(userId: string): WebSocketClient {
  const client = getWebSocketClient();
  client.registerUser(userId);
  return client;
}

/**
 * Clean up WebSocket connection
 */
export function cleanupWebSocket(): void {
  if (wsClientInstance) {
    wsClientInstance.disconnect();
    wsClientInstance = null;
  }
}

