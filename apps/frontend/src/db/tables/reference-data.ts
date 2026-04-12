import { ReferenceData } from '../database';

// Helper methods for Reference Data table
export class ReferenceDataRepository {
  constructor(private db: LogbookDatabase) {}

  async cacheReferenceData(data: Omit<ReferenceData, 'id' | 'lastUpdated'>): Promise<string> {
    const id = crypto.randomUUID();
    const now = new Date();

    const dataToStore: ReferenceData = {
      ...data,
      id,
      lastUpdated: now
    };

    await this.db.transaction('rw', this.db.referenceData, async () => {
      await this.db.referenceData.add(dataToStore);
    });

    return id;
  }

  async getReferenceData(type: ReferenceData['type'], id: string): Promise<ReferenceData | undefined> {
    return await this.db.referenceData.where('[type+id]').equals([type, id]).first();
  }

  async getReferenceDataByType(type: ReferenceData['type']): Promise<ReferenceData[]> {
    return await this.db.referenceData.where('type').equals(type).toArray();
  }

  async clearStaleData(cutoffDate: Date): Promise<number> {
    const count = await this.db.referenceData.where('lastUpdated').below(cutoffDate).count();
    await this.db.referenceData.where('lastUpdated').below(cutoffDate).delete();
    return count;
  }

  async updateReferenceData(id: string, updates: Partial<ReferenceData>): Promise<void> {
    const updateData = {
      ...updates,
      lastUpdated: new Date()
    };

    await this.db.transaction('rw', this.db.referenceData, async () => {
      await this.db.referenceData.update(id, updateData);
    });
  }

  async deleteReferenceData(id: string): Promise<void> {
    await this.db.transaction('rw', this.db.referenceData, async () => {
      await this.db.referenceData.delete(id);
    });
  }
}