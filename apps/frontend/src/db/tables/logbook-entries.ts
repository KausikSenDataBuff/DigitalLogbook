import { LogbookEntry } from '../database';

// Helper methods for Logbook Entries table
export class LogbookEntriesRepository {
  constructor(private db: LogbookDatabase) {}

  async createEntry(entry: Omit<LogbookEntry, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const id = crypto.randomUUID();
    const now = new Date();

    const entryToStore: LogbookEntry = {
      ...entry,
      id,
      createdAt: now,
      updatedAt: now
    };

    await this.db.transaction('rw', this.db.logbookEntries, async () => {
      await this.db.logbookEntries.add(entryToStore);
    });

    return id;
  }

  async updateEntry(id: string, updates: Partial<LogbookEntry>): Promise<void> {
    const updateData = {
      ...updates,
      updatedAt: new Date()
    };

    await this.db.transaction('rw', this.db.logbookEntries, async () => {
      await this.db.logbookEntries.update(id, updateData);
    });
  }

  async getEntriesByLocation(locationId: string): Promise<LogbookEntry[]> {
    return await this.db.logbookEntries.where('locationId').equals(locationId).toArray();
  }

  async getPendingEntries(): Promise<LogbookEntry[]> {
    return await this.db.logbookEntries.where('syncStatus').equals('pending').toArray();
  }

  async getEntriesByStatus(status: LogbookEntry['status']): Promise<LogbookEntry[]> {
    return await this.db.logbookEntries.where('status').equals(status).toArray();
  }

  async getEntriesBySyncStatus(syncStatus: LogbookEntry['syncStatus']): Promise<LogbookEntry[]> {
    return await this.db.logbookEntries.where('syncStatus').equals(syncStatus).toArray();
  }

  async getEntriesByDateRange(startDate: Date, endDate: Date): Promise<LogbookEntry[]> {
    return await this.db.logbookEntries.where('entryDate').between(startDate, endDate).toArray();
  }

  async deleteEntry(id: string): Promise<void> {
    await this.db.transaction('rw', this.db.logbookEntries, async () => {
      await this.db.logbookEntries.delete(id);
    });
  }
}