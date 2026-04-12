# Execution Plan: Task E2-S3/T2-Logbook-Submit-Queue
## Queue Integration for Logbook Submission

Based on Issue #2: E2 Logbook    S3 Submit    T2 Queue    Queue integration

## 🎯 Objective
Implement integration between logbook submission flow and the sync queue so that all create and update operations are reliably queued when offline and processed when connectivity is restored.

## 📋 Current State (Dependencies Completed)
- ✅ IndexedDB schema with sync queue table (Task E2-S1/T1-indexeddb-schema)
- ✅ Sync queue table implementation with required fields and indexes
- ✅ Database layer ready for integration

## 🗂️ Files to Create/Update (from Issue Deliverables)
1. `src/services/sync/syncManager.ts` - Connection monitoring and queue triggering
2. `src/services/sync/queueProcessor.ts` - Queue processing logic with retry handling
3. `src/db/tables/sync-queue.ts` - Enhance existing implementation if needed
4. `src/features/logbook/services/logbookService.ts` - Submission flow integration

## 🔧 Technical Approach

### Phase 1: Enhance Sync Queue Repository (if needed)
**File**: `src/db/tables/sync-queue.ts`
- Verify current implementation meets requirements
- Add any missing helper methods for queue management
- Ensure proper transaction handling

### Phase 2: Implement Sync Manager
**File**: `src/services/sync/syncManager.ts`
- Monitor online/offline connectivity changes (using `navigator.onLine` or similar)
- Trigger queue processing when transitioning to online state
- Manage processing state to prevent duplicate processing
- Expose methods for manual queue processing initiation

### Phase 3: Implement Queue Processor
**File**: `src/services/sync/queueProcessor.ts`
- Fetch pending items from sync queue (FIFO order)
- Process items one by one:
  - Mark item as syncing
  - Attempt backend API call
  - On success: mark as completed, update logbook entry status to synced
  - On failure: increment retry count, apply exponential backoff
  - If retry limit exceeded: mark as failed, update logbook entry status to conflict/failed
- Handle idempotency and duplicate submission prevention
- Implement exponential backoff algorithm
- Configure retry limits

### Phase 4: Integrate with Logbook Service
**File**: `src/features/logbook/services/logbookService.ts`
- Modify submission flow to:
  1. Check connectivity status before submission
  2. If online: attempt API call first, fallback to queue on failure
  3. If offline: immediately add to sync queue
  4. Update logbook entry status appropriately throughout lifecycle
- Use sync manager and queue processor as needed
- Ensure proper error handling and status updates

## 📝 Detailed Implementation Plan

### Step 1: Analyze Existing Sync Queue Implementation
- Review `src/db/tables/sync-queue.ts` from previous task
- Verify it supports:
  - All required fields: id, operation, entityType, entityId, payload, timestamp, retryCount, status, error
  - Required indexes: status, timestamp, entityId
  - Helper methods: enqueueOperation, getPendingQueue, markAsProcessing, markAsCompleted, incrementRetry, etc.
- Identify any gaps needing enhancement

### Step 2: Create Sync Manager Service
```typescript
// src/services/sync/syncManager.ts
interface SyncManagerOptions {
  retryLimit?: number;
  baseDelayMs?: number;
}

class SyncManager {
  private isProcessing: boolean;
  private offlineHandler: () => void;
  private onlineHandler: () => void;
  
  constructor(options: SyncManagerOptions = {}) {
    // Initialize retry configuration
    // Set up event listeners for online/offline events
  }
  
  start(): void {
    // Begin monitoring connectivity
  }
  
  stop(): void {
    // Stop monitoring connectivity
  }
  
  private handleOnline(): void {
    // Trigger queue processing when coming online
  }
  
  private handleOffline(): void {
    // Prepare for offline queueing
  }
  
  async processQueue(): Promise<void> {
    // Prevent concurrent processing
    // Delegate to queue processor
  }
  
  isOnline(): boolean {
    // Return current connectivity status
    return navigator.onLine;
  }
}
```

### Step 3: Create Queue Processor Service
```typescript
// src/services/sync/queueProcessor.ts
interface QueueProcessorOptions {
  syncManager: SyncManager;
  logbookService: LogbookService;
  apiClient: ApiClient; // Assuming we have or will create this
}

class QueueProcessor {
  private readonly syncManager: SyncManager;
  private readonly logbookService: LogbookService;
  private readonly apiClient: ApiClient;
  private readonly retryLimit: number;
  private readonly baseDelayMs: number;
  
  constructor(options: QueueProcessorOptions) {
    // Initialize dependencies and configuration
  }
  
  async processPendingQueue(): Promise<void> {
    // Get pending items from sync queue (FIFO)
    // For each item:
    //  1. Mark as syncing
    //  2. Attempt API call
    //  3. Handle success/failure appropriately
    //  4. Update logbook entry status
    //  5. Manage retry logic with exponential backoff
  }
  
  private async processQueueItem(item: SyncQueueItem): Promise<boolean> {
    // Process single queue item
    // Return true if successful, false if failed
  }
  
  private calculateDelay(retryCount: number): number {
    // Exponential backoff: baseDelay * 2^retryCount
    // With jitter to prevent thundering herd
  }
  
  private async updateLogbookEntryStatus(
    entryId: string, 
    status: 'pending' | 'syncing' | 'synced' | 'conflict' | 'failed'
  ): Promise<void> {
    // Update logbook entry syncStatus in database
  }
}
```

### Step 4: Enhance Logbook Service
```typescript
// src/features/logbook/services/logbookService.ts
class LogbookService {
  private syncManager: SyncManager;
  private queueProcessor: QueueProcessor;
  
  async submitLogbookEntry(entry: LogbookEntry): Promise<void> {
    // 1. Validate entry
    // 2. Check connectivity status
    // 3. If online:
    //    - Attempt direct API call
    //    - On success: update entry to synced
    //    - On failure: fallback to queue
    //  4. If offline:
    //    - Immediately add to sync queue
    //    - Update entry status to pending
    //  5. Handle appropriate status transitions throughout
  }
  
  // Other logbook service methods...
}
```

### Step 5: Connect Components
- Instantiate and connect sync manager, queue processor, and logbook service
- Ensure proper dependency injection or service location
- Set up event listeners and initialization

## ✅ Acceptance Criteria Verification Plan

### Scenario: Offline Submission
- [ ] Given: No internet connection
- [ ] When: User submits entry
- [ ] Then: Entry added to sync queue with status pending
- [ ] And: Logbook entry syncStatus set to pending

### Scenario: Online Submission Success
- [ ] Given: Internet available
- [ ] When: User submits entry
- [ ] Then: API call succeeds immediately
- [ ] And: Entry marked as synced

### Scenario: Online Submission Failure
- [ ] Given: Internet available but API failing
- [ ] When: User submits entry
- [ ] Then: Entry added to sync queue (fallback)
- [ ] And: Appropriate status handling

### Scenario: Queue Processing
- [ ] Given: Pending queue items exist
- [ ] When: Connectivity restored
- [ ] Then: Queue processed in FIFO order
- [ ] And: Items marked as syncing → completed/failed appropriately

### Scenario: Retry Logic
- [ ] Given: API failure with retry count < limit
- [ ] When: Processing attempt
- [ ] Then: Retry attempted with exponential backoff
- [ ] Else: Status marked as failed after max retries

### Non-Functional Requirements
- [ ] No data loss during failures
- [ ] Queue processing idempotent
- [ ] Duplicate submissions handled safely
- [ ] Processing latency should be minimal after reconnect

## 🧪 Testing Strategy

### Unit Tests
- Sync manager connectivity detection
- Queue processor success/failure handling
- Retry logic with exponential backoff
- Status transition accuracy
- Fallback mechanisms

### Integration Tests
- Offline → online submission flow
- Queue processing lifecycle
- Error handling and recovery
- Concurrent operation safety

## 📅 Execution Timeline

### Day 1: Foundation & Analysis
- Review existing sync queue implementation
- Create sync manager service skeleton
- Create queue processor service skeleton

### Day 2: Core Implementation
- Complete sync manager with connectivity handling
- Implement queue processor core logic
- Enhance logbook service submission flow

### Day 3: Integration & Testing
- Connect all components
- Implement retry logic with exponential backoff
- Add comprehensive unit tests
- Verify acceptance criteria

### Day 4: Refinement & Documentation
- Polish error handling
- Ensure idempotency and safety
- Update documentation if needed
- Final verification and testing

## 🚦 Dependencies & Prerequisites
- Completed: IndexedDB schema and sync queue table (E2-S1/T1-indexeddb-schema)
- Needed: Basic API client/service for backend communication
- Assumed: Standard frontend environment with connectivity detection

## 🔍 Success Metrics
- All acceptance criteria met
- Unit test coverage > 80% for new functionality
- No regressions in existing functionality
- Manual verification of offline/online transitions
- Performance benchmarks met (minimal processing latency)

## 📝 Notes & Considerations
- Handle edge cases: rapid connectivity changes, duplicate submissions
- Ensure proper cleanup of event listeners to prevent memory leaks
- Consider using service workers for more robust offline detection (future enhancement)
- Keep backend API abstraction layer for easier testing/mocking
- Implement proper logging for debugging queue operations