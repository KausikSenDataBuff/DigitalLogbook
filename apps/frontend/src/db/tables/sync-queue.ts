import { SyncQueueItem } from '../database';

// Helper methods for Sync Queue table
export class SyncQueueRepository {
  constructor(private db: LogbookDatabase) {}

  async enqueueOperation(item: Omit<SyncQueueItem, 'id' | 'timestamp' | 'retryCount'>): Promise<string> {
    const id = crypto.randomUUID();
    const now = new Date();

    const itemToStore: SyncQueueItem = {
      ...item,
      id,
      timestamp: now,
      retryCount: 0
    };

    await this.db.transaction('rw', this.db.syncQueue, async () => {
      await this.db.syncQueue.add(itemToStore);
    });

    return id;
  }

  async getPendingQueue(): Promise<SyncQueueItem[]> {
    return await this.db.syncQueue.where('status').equals('pending').toArray();
  }

  async getProcessingQueue(): Promise<SyncQueueItem[]> {
    return await this.db.syncQueue.where('status').equals('syncing').toArray();
  }

  async getFailedQueue(): Promise<SyncQueueItem[]> {
    return await this.db.syncQueue.where('status').equals('failed').toArray();
  }

  async markAsProcessing(id: string): Promise<void> {
    await this.db.transaction('rw', this.db.syncQueue, async () => {
      await this.db.syncQueue.update(id, { status: 'syncing' });
    });
  }

  async markAsCompleted(id: string): Promise<void> {
    await this.db.transaction('rw', this.db.syncQueue, async () => {
      await this.db.syncQueue.update(id, { status: 'completed' });
    });
  }

  async markAsFailed(id: string, error: string): Promise<void> {
    await this.db.transaction('rw', this.db.syncQueue, async () => {
      await this.db.syncQueue.update(id, { status: 'failed', error });
    });
  }

  async incrementRetry(id: string): Promise<void> {
    await this.db.transaction('rw', this.db.syncQueue, async () => {
      const item = await this.db.syncQueue.get(id);
      if (item) {
        await this.db.syncQueue.update(id, { retryCount: item.retryCount + 1 });
      }
    });
  }

  async getQueueByEntity(entityType: string, entityId: string): Promise<SyncQueueItem[]> {
    return await this.db.syncQueue.where('[entityType+entityId]').equals([entityType, entityId]).toArray();
  }

  async clearCompletedOlderThan(cutoffDate: Date): Promise<number> {
    const count = await this.db.syncQueue
      .where('[status+timestamp]')
      .between(['completed', new Date(0)], ['completed', cutoffDate])
      .above()
      .count();

    await this.db.syncQueue
      .where('[status+timestamp]')
      .between(['completed', new Date(0)], ['completed', cutoffDate])
      .above()
      .delete();

    return count;
  }

  async deleteQueueItem(id: string): Promise<void> {
    await this.db.transaction('rw', this.db.syncQueue, async () => {
      await this.db.syncQueue.delete(id);
    });
  }
}