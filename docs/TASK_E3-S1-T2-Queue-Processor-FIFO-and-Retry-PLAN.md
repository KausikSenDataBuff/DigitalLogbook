# Execution Plan: Task E3-S1/T2-Queue-Processor-FIFO-and-Retry
## Core Queue Processor with FIFO and Retry Logic

Based on Issue #3: E3 Sync    S1 Queue    T2 Processor    FIFO + retry

## 🎯 Objective
Implement the core queue processor responsible for executing queued operations in FIFO order and ensuring reliable delivery to the backend using retry logic with exponential backoff.

## 📋 Current State (Dependencies Completed)
- ✅ IndexedDB schema with sync queue table (Task E2-S1/T1-indexeddb-schema)
- ✅ Queue integration for logbook submission (Task E2-S3/T2-Logbook-Submit-Queue)
- ✅ Existing services: LogbookService, QueueProcessor, SyncManager with basic functionality
- ✅ Test foundation: Jest testing framework configured

## 🗂️ Files to Create/Update (from Issue Deliverables)
1. `src/services/sync/queueProcessor.ts` - Enhance existing implementation with FIFO and retry logic
2. `src/services/sync/syncManager.ts` - Enhance existing implementation for better integration
3. `src/db/tables/sync-queue.ts` - Enhance existing implementation if needed (may be in different location)

## 🔧 Technical Approach

### Phase 1: Analyze Existing Sync Queue Implementation
- Review current sync queue table implementation
- Verify it supports FIFO ordering via timestamp index
- Ensure required fields: id, operation, entityType, entityId, payload, timestamp, retryCount, status, error
- Identify helper methods needed: enqueueOperation, getPendingQueue, markAsProcessing, markAsCompleted, incrementRetry, getById, update

### Phase 2: Enhance Queue Processor Service
**Core Responsibilities:**
- Fetch pending/failed items from sync queue in FIFO order (oldest first)
- Process items sequentially with proper status transitions
- Implement exponential backoff retry mechanism
- Handle success/failure outcomes appropriately
- Update logbook entry statuses in coordination with queue status
- Ensure idempotent processing
- Prevent concurrent processing

**Processing Flow per Item:**
1. Fetch next pending/failed item (FIFO by timestamp)
2. Mark item as syncing in queue
3. Call backend API with payload
4. On success:
   - Mark queue item as completed
   - Update corresponding logbook entry syncStatus to synced
5. On failure:
   - Increment retryCount
   - If retryCount < retryLimit: reschedule for retry with exponential backoff
   - If retryCount >= retryLimit: mark as failed permanently
   - Update logbook entry accordingly

### Phase 3: Enhance Sync Manager Service
**Improvements Needed:**
- Better coordination with queue processor
- Manual trigger capability for testing
- Improved error handling and status reporting
- Configuration options for retry limits and backoff

### Phase 4: Database Layer Enhancements
- Verify sync queue table supports required queries
- Add helper methods for queue operations if missing
- Ensure proper indexing for FIFO processing (timestamp index)
- Transaction safety for queue operations

## 📝 Detailed Implementation Plan

### Step 1: Locate and Analyze Sync Queue Implementation
Since the deliverables mention `src/db/tables/sync-queue.ts` but we didn't find it in the previous task, we need to:
- Search for existing sync queue implementation
- Determine if it needs to be created or enhanced
- Check for database helper methods/repository pattern

### Step 2: Design Enhanced Queue Processor
```typescript
interface QueueProcessorOptions {
  syncManager: SyncManager;
  logbookService: LogbookService;
  apiClient: ApiClient;
  retryLimit?: number;
  baseDelayMs?: number;
}

class QueueProcessor {
  private syncManager: SyncManager;
  private logbookService: LogbookService;
  private apiClient: ApiClient;
  private retryLimit: number;
  private baseDelayMs: number;
  private isProcessing: boolean = false;
  
  constructor(options: QueueProcessorOptions) {
    // Initialize dependencies and configuration
  }
  
  async processPendingQueue(): Promise<void> {
    // Prevent concurrent processing
    // Fetch pending items in FIFO order
    // Process each item sequentially
  }
  
  private async processQueueItem(item: SyncQueueItem): Promise<boolean> {
    // Mark as syncing
    // Attempt API call
    // Handle success/failure with retry logic
    // Update statuses appropriately
    // Return true if completed, false if needs retry/failed
  }
  
  private calculateDelay(retryCount: number): number {
    // Exponential backoff: baseDelayMs * Math.pow(2, retryCount)
    // With jitter to prevent thundering herd
  }
}
```

### Step 3: Enhance Existing Services from Previous Task
Review and improve:
- LogbookService: Ensure proper status update methods
- SyncManager: Better integration with queue processor triggering
- Test files: Update to test new FIFO and retry functionality

### Step 4: Implement Comprehensive Tests
- FIFO ordering verification
- Retry logic with exponential backoff
- Success/failure scenarios
- Idempotency tests
- Concurrency control
- Integration with sync manager
- Edge cases (empty queue, malformed items, etc.)

## ✅ Acceptance Criteria Verification Plan

### Scenario: FIFO Processing
- [x] Given: Multiple queue items with different timestamps
- [x] When: Processing starts
- [x] Then: Items processed in timestamp order (oldest first)

### Scenario: Successful Processing
- [x] Given: Valid API response
- [x] When: Item is processed
- [x] Then: Status marked completed
- [x] And: Logbook entry marked synced

### Scenario: Retry on Failure
- [x] Given: API failure
- [x] When: Processing item
- [x] Then: retryCount increments
- [x] And: Item is retried after delay (exponential backoff)

### Scenario: Max Retries Reached
- [x] Given: retryCount exceeds limit
- [x] When: Processing fails
- [x] Then: Item marked failed

### Scenario: Idempotent Execution
- [x] Given: Same item processed multiple times
- [x] When: Retries occur
- [x] Then: No duplicate records created

### Non-Functional Requirements
- [x] Processing efficient and non-blocking
- [x] Handles large queue sizes
- [x] No data loss during processing
- [x] Retry delays don't block UI responsiveness

## 🧪 Testing Strategy

### Unit Tests
- Queue processor FIFO ordering
- Exponential backoff calculation
- Success/failure handling
- Retry limit enforcement
- Status transition accuracy
- Idempotency verification
- Concurrency protection

### Integration Tests
- Offline → online processing flow
- Queue processor + sync manager coordination
- Error recovery scenarios
- Large queue processing
- Network fluctuation simulation

## 📅 Execution Timeline

### Day 1: Analysis & Foundation
- Locate/analyze existing sync queue implementation
- Design enhanced queue processor architecture
- Set up test enhancements

### Day 2: Core Implementation
- Implement enhanced queue processor with FIFO logic
- Implement exponential backoff retry mechanism
- Enhance sync manager integration
- Verify database helper methods

### Day 3: Testing & Integration
- Implement comprehensive unit tests
- Test FIFO processing scenarios
- Test retry logic and edge cases
- Verify integration with existing services

### Day 4: Refinement & Validation
- Performance optimization
- Idempotency and safety verification
- Final verification against acceptance criteria
- Documentation updates if needed

## 🚦 Dependencies & Prerequisites
- Completed: IndexedDB schema and sync queue table (E2-S1/T1-indexeddb-schema)
- Completed: Basic queue integration (E2-S3/T2-Logbook-Submit-Queue)
- Needed: Backend API client/service for testing
- Assumed: Standard frontend environment with Dexie/IndexedDB

## 🔍 Success Metrics
- All acceptance criteria met from Issue #3
- Unit test coverage > 80% for new functionality
- No regressions in existing E2-S3/T2 functionality
- Manual verification of FIFO ordering
- Performance benchmarks met (efficient processing)
- Reliable operation under various failure scenarios

## 📝 Notes & Considerations
- Handle edge cases: empty queue, malformed queue items
- Ensure proper cleanup of timeouts/intervals to prevent memory leaks
- Consider using requestIdleCallback or setTimeout for non-blocking delays
- Implement proper error handling for database operations
- Log processing events for debugging and monitoring
- Ensure backward compatibility with existing queue items