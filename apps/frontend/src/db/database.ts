import Dexie, { Table } from 'dexie';

// Interface definitions based on issue description
export interface LogbookEntry {
  id: string; // uuid primary key
  locationId: string;
  userId: string;
  entryDate: Date;
  inventoryItems: {
    productId: string;
    quantity: number;
    unit: string;
    notes?: string;
  }[];
  status: 'draft' | 'submitted' | 'synced';
  syncStatus: 'pending' | 'syncing' | 'synced' | 'conflict';
  createdAt: Date;
  updatedAt: Date;
  deviceId: string;
  geoCoordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface ReferenceData {
  id: string;
  type: 'location' | 'product' | 'inventory';
  data: any; // JSON data
  lastUpdated: Date;
}

export interface SyncQueueItem {
  id: string;
  operation: 'create' | 'update' | 'delete';
  entityType: 'logbook entry';
  entityId: string;
  payload: any;
  timestamp: Date;
  retryCount: number;
  status: 'pending' | 'syncing' | 'failed' | 'completed';
  error?: string | null;
}

export class LogbookDatabase extends Dexie {
  // Table instances
  logbookEntries!: Table<LogbookEntry, string>;
  referenceData!: Table<ReferenceData, string>;
  syncQueue!: Table<SyncQueueItem, string>;

  constructor() {
    super('LogbookDatabase');
    this.version(1).stores({
      logbookEntries: `
        id,
        locationId,
        userId,
        entryDate,
        status,
        syncStatus,
        *[locationId+entryDate]
      `,
      referenceData: `
        id,
        type,
        lastUpdated
      `,
      syncQueue: `
        id,
        operation,
        entityType,
        entityId,
        payload,
        timestamp,
        retryCount,
        status
      `
    });

    // Define table instances
    this.logbookEntries = this.table('logbookEntries');
    this.referenceData = this.table('referenceData');
    this.syncQueue = this.table('syncQueue');
  }
}

// Create and export database instance
export const db = new LogbookDatabase();