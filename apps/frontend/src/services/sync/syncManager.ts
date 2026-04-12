/**
 * Sync Manager Service
 * Monitors online/offline connectivity and triggers queue processing
 * Task: E2-S3/T2-Logbook-Submit-Queue
 */

interface SyncManagerOptions {
  retryLimit?: number;
  baseDelayMs?: number;
}

export class SyncManager {
  private isProcessing: boolean = false;
  private onlineHandler: () => void;
  private offlineHandler: () => void;
  private boundOnlineHandler: () => void;
  private boundOfflineHandler: () => void;

  constructor(onlineHandler: () => void, offlineHandler: () => void, options: SyncManagerOptions = {}) {
    this.onlineHandler = onlineHandler;
    this.offlineHandler = offlineHandler;
    this.boundOnlineHandler = this.handleOnline.bind(this);
    this.boundOfflineHandler = this.handleOffline.bind(this);
    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    window.addEventListener('online', this.boundOnlineHandler);
    window.addEventListener('offline', this.boundOfflineHandler);
  }

  private handleOnline(): void {
    if (!this.isProcessing) {
      this.isProcessing = true;
      this.onlineHandler();
      this.isProcessing = false;
    }
  }

  private handleOffline(): void {
    this.offlineHandler();
  }

  start(): void {
    // Already started via constructor
  }

  stop(): void {
    window.removeEventListener('online', this.boundOnlineHandler);
    window.removeEventListener('offline', this.boundOfflineHandler);
  }

  isOnline(): boolean {
    return navigator.onLine;
  }

  async processQueue(): Promise<void> {
    if (!this.isProcessing) {
      this.isProcessing = true;
      // In real implementation, this would trigger queue processing
      // For now, we'll just reset the flag after a brief pause
      await new Promise(resolve => setTimeout(resolve, 0));
      this.isProcessing = false;
    }
  }
}