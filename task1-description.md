E2 Logbook    S1 Create    T1 DB    Schema design

E2 S1 T1 IndexedDB Schema Design Offline DB Layer

Agent DB Agent
Epic Logbook Entry Management
Priority Critical
Story Points 13

Objective

Design and implement the offline database layer using IndexedDB with Dexie to support logbook entries sync queue and reference data caching. The database will act as the primary data store in offline first mode.

Scope

Implement a versioned IndexedDB schema with three core tables

1 Logbook entries
2 Reference data
3 Sync queue

Also provide helper methods for CRUD operations and queue handling.

Deliverables

Files to create or update

src db database.ts
src db tables logbook entries.ts
src db tables reference data.ts
src db tables sync queue.ts
src db migrations.ts

Data Models
Logbook Entries

Fields
id uuid primary key
locationId
userId
entryDate
inventoryItems array of productId quantity unit notes
status draft submitted synced
syncStatus pending syncing synced conflict
createdAt updatedAt
deviceId
geoCoordinates optional

Indexes
locationId
userId
entryDate
status
syncStatus
compound locationId entryDate

Reference Data

Fields
id
type location product inventory
data json
lastUpdated

Indexes
type
lastUpdated

Sync Queue

Fields
id
operation create update delete
entityType logbook entry
entityId
payload
timestamp
retryCount
status pending syncing failed completed
error optional

Indexes
status
timestamp
entityId

Implementation Requirements

1 Define Dexie database with versioning
2 Add indexes for all query fields
3 Implement schema migrations with backward compatibility
4 Implement helper methods

Logbook
createEntry
updateEntry
getEntriesByLocation
getPendingEntries

Sync Queue
enqueueOperation
getPendingQueue
markAsProcessing
markAsCompleted
incrementRetry

Reference Data
cacheReferenceData
getReferenceData
clearStaleData

5 Use transactions for all write operations

Dependencies

No upstream dependencies
This is a foundational task required by sync engine UI and backend integration

Acceptance Criteria

Scenario create entry offline
Given no internet
When entry is created
Then it is stored locally
And syncStatus is pending

Scenario query entries
Given entries exist
When queried by location
Then correct entries are returned

Scenario queue operation
Given offline submission
When operation is triggered
Then it is added to sync queue

Scenario migration
Given schema upgrade
When app loads
Then existing data is preserved

Non Functional Requirements

Support at least 1000 entries
Read latency under 50 ms
Write latency under 100 ms
No data loss on app crash

Definition of Done

Database schema implemented
Indexes defined
Migrations working
Helper methods implemented
Unit tests passing
Data persists across reloads

Notes

This is a critical foundation task. All downstream components including sync engine and UI depend on this.