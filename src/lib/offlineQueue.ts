'use client';

import React from 'react';

export interface QueuedAction {
  id: string;
  type: string;
  payload: any;
  timestamp: number;
  retryCount: number;
  maxRetries: number;
  priority: 'low' | 'medium' | 'high';
}

export interface OfflineQueueOptions {
  maxRetries?: number;
  retryDelay?: number;
  storageKey?: string;
}

class OfflineQueue {
  private queue: QueuedAction[] = [];
  private isProcessing = false;
  private options: Required<OfflineQueueOptions>;
  private listeners: Set<(queue: QueuedAction[]) => void> = new Set();

  constructor(options: OfflineQueueOptions = {}) {
    this.options = {
      maxRetries: options.maxRetries ?? 3,
      retryDelay: options.retryDelay ?? 1000,
      storageKey: options.storageKey ?? 'offline-queue',
    };

    // Load queue from localStorage on initialization
    this.loadQueue();

    // Listen for online events to process queue
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        this.processQueue();
      });
    }
  }

  // Add action to queue
  enqueue(
    type: string,
    payload: any,
    priority: QueuedAction['priority'] = 'medium',
    maxRetries?: number
  ): string {
    const action: QueuedAction = {
      id: this.generateId(),
      type,
      payload,
      timestamp: Date.now(),
      retryCount: 0,
      maxRetries: maxRetries ?? this.options.maxRetries,
      priority,
    };

    this.queue.push(action);
    this.sortQueueByPriority();
    this.saveQueue();
    this.notifyListeners();

    // Try to process immediately if online
    if (navigator.onLine) {
      this.processQueue();
    }

    return action.id;
  }

  // Remove action from queue
  dequeue(id: string): boolean {
    const index = this.queue.findIndex(action => action.id === id);
    if (index !== -1) {
      this.queue.splice(index, 1);
      this.saveQueue();
      this.notifyListeners();
      return true;
    }
    return false;
  }

  // Get current queue
  getQueue(): QueuedAction[] {
    return [...this.queue];
  }

  // Clear entire queue
  clear(): void {
    this.queue = [];
    this.saveQueue();
    this.notifyListeners();
  }

  // Subscribe to queue changes
  subscribe(listener: (queue: QueuedAction[]) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  // Process queue when online
  async processQueue(): Promise<void> {
    if (this.isProcessing || !navigator.onLine || this.queue.length === 0) {
      return;
    }

    this.isProcessing = true;

    try {
      // Process actions in priority order
      const actionsToProcess = [...this.queue];
      
      for (const action of actionsToProcess) {
        try {
          await this.processAction(action);
          this.dequeue(action.id);
        } catch (error) {
          console.error(`Failed to process queued action ${action.id}:`, error);
          
          // Increment retry count
          action.retryCount++;
          
          if (action.retryCount >= action.maxRetries) {
            // Remove action if max retries reached
            console.warn(`Max retries reached for action ${action.id}, removing from queue`);
            this.dequeue(action.id);
          } else {
            // Wait before next retry
            await new Promise(resolve => 
              setTimeout(resolve, this.options.retryDelay * action.retryCount)
            );
          }
        }
      }
    } finally {
      this.isProcessing = false;
      this.saveQueue();
      this.notifyListeners();
    }
  }

  // Process individual action (to be overridden by specific implementations)
  protected async processAction(action: QueuedAction): Promise<void> {
    // This should be overridden by specific queue implementations
    throw new Error(`No processor defined for action type: ${action.type}`);
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private sortQueueByPriority(): void {
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    this.queue.sort((a, b) => {
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      if (priorityDiff !== 0) return priorityDiff;
      return a.timestamp - b.timestamp; // FIFO for same priority
    });
  }

  private saveQueue(): void {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(this.options.storageKey, JSON.stringify(this.queue));
      } catch (error) {
        console.error('Failed to save offline queue to localStorage:', error);
      }
    }
  }

  private loadQueue(): void {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(this.options.storageKey);
        if (saved) {
          this.queue = JSON.parse(saved);
          this.sortQueueByPriority();
        }
      } catch (error) {
        console.error('Failed to load offline queue from localStorage:', error);
        this.queue = [];
      }
    }
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => {
      try {
        listener([...this.queue]);
      } catch (error) {
        console.error('Error in queue listener:', error);
      }
    });
  }
}

// API-specific offline queue
export class APIOfflineQueue extends OfflineQueue {
  constructor(options: OfflineQueueOptions = {}) {
    super({
      storageKey: 'api-offline-queue',
      ...options,
    });
  }

  protected async processAction(action: QueuedAction): Promise<void> {
    const { type, payload } = action;

    switch (type) {
      case 'api-request':
        await this.processAPIRequest(payload);
        break;
      case 'video-upload':
        await this.processVideoUpload(payload);
        break;
      case 'user-action':
        await this.processUserAction(payload);
        break;
      default:
        throw new Error(`Unknown action type: ${type}`);
    }
  }

  private async processAPIRequest(payload: {
    url: string;
    method: string;
    body?: any;
    headers?: Record<string, string>;
  }): Promise<void> {
    const response = await fetch(payload.url, {
      method: payload.method,
      headers: {
        'Content-Type': 'application/json',
        ...payload.headers,
      },
      body: payload.body ? JSON.stringify(payload.body) : undefined,
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }
  }

  private async processVideoUpload(payload: {
    file: File;
    onProgress?: (progress: number) => void;
  }): Promise<void> {
    // This would integrate with your video upload API
    const formData = new FormData();
    formData.append('video', payload.file);

    const response = await fetch('/api/videos/upload-file', {
      method: 'POST',
      body: formData,
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`Video upload failed: ${response.status} ${response.statusText}`);
    }
  }

  private async processUserAction(payload: {
    action: string;
    data: any;
  }): Promise<void> {
    // Process user actions that were queued while offline
    console.log('Processing queued user action:', payload);
  }

  // Convenience methods for common operations
  queueAPIRequest(
    url: string,
    method: string,
    body?: any,
    headers?: Record<string, string>,
    priority: QueuedAction['priority'] = 'medium'
  ): string {
    return this.enqueue('api-request', { url, method, body, headers }, priority);
  }

  queueVideoUpload(
    file: File,
    priority: QueuedAction['priority'] = 'high'
  ): string {
    return this.enqueue('video-upload', { file }, priority);
  }

  queueUserAction(
    action: string,
    data: any,
    priority: QueuedAction['priority'] = 'low'
  ): string {
    return this.enqueue('user-action', { action, data }, priority);
  }
}

// Create singleton instance
export const apiOfflineQueue = new APIOfflineQueue();

// Hook for using offline queue in React components
export function useOfflineQueue() {
  const [queue, setQueue] = React.useState<QueuedAction[]>([]);

  React.useEffect(() => {
    // Subscribe to queue changes
    const unsubscribe = apiOfflineQueue.subscribe(setQueue);
    
    // Get initial queue state
    setQueue(apiOfflineQueue.getQueue());

    return unsubscribe;
  }, []);

  return {
    queue,
    enqueue: apiOfflineQueue.enqueue.bind(apiOfflineQueue),
    dequeue: apiOfflineQueue.dequeue.bind(apiOfflineQueue),
    clear: apiOfflineQueue.clear.bind(apiOfflineQueue),
    processQueue: apiOfflineQueue.processQueue.bind(apiOfflineQueue),
    queueAPIRequest: apiOfflineQueue.queueAPIRequest.bind(apiOfflineQueue),
    queueVideoUpload: apiOfflineQueue.queueVideoUpload.bind(apiOfflineQueue),
    queueUserAction: apiOfflineQueue.queueUserAction.bind(apiOfflineQueue),
  };
}