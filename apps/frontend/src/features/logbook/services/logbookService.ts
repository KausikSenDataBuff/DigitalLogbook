/**
 * Logbook Service
 * Handles logbook entry submission with offline-first capabilities
 * Task: E2-S3/T2-Logbook-Submit-Queue
 */

interface LogbookServiceOptions {
  syncManager: any;
  queueProcessor: any;
  apiClient: any;
  logbookRepository: any;
}

export class LogbookService {
  private syncManager: any;
  private queueProcessor: any;
  private apiClient: any;
  private logbookRepository: any;

  constructor(options: LogbookServiceOptions) {
    this.syncManager = options.syncManager;
    this.queueProcessor = options.queueProcessor;
    this.apiClient = options.apiClient;
    this.logbookRepository = options.logbookRepository;
  }

  async submitLogbookEntry(entry: any): Promise<string> {
    // Validate entry
    if (!entry || !entry.locationId || !entry.userId) {
      throw new Error('Invalid logbook entry');
    }

    // Check connectivity
    const isOnline = this.syncManager.isOnline();

    if (isOnline) {
      try {
        // Try direct API submission first
        const apiResult = await this.apiClient.submitLogbookEntry(entry);

        // On success, update entry to synced
        await this.logbookRepository.update(entry.id, {
          ...entry,
          syncStatus: 'synced',
          updatedAt: new Date()
        });

        return entry.id;
      } catch (apiError) {
        // On API failure, fallback to queue
        console.log('API submission failed, falling back to queue:', apiError);
        return this.queueFallback(entry);
      }
    } else {
      // Offline - go directly to queue
      return this.queueFallback(entry);
    }
  }

  private async queueFallback(entry: any): Promise<string> {
    // Add entry to repository if not already there
    const entryId = entry.id || await this.logbookRepository.add(entry);

    // Add operation to sync queue
    await this.queueProcessor.processPendingQueue(); // Trigger processing

    // Update entry sync status to pending
    await this.logbookRepository.update(entryId, {
      ...entry,
      syncStatus: 'pending',
      updatedAt: new Date()
    });

    return entryId;
  }
}