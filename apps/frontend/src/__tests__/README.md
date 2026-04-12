# Frontend Tests

This directory contains unit tests for the DigitalLogbook frontend implementation.

## Test Files

- `database.test.ts` - Comprehensive unit tests for IndexedDB implementation
- `indexeddb-schema.test.ts` - TDD-style tests that define expected implementation

## Running Tests

```bash
# Install dependencies
npm install

# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

## Test Structure

Tests are organized to follow the task requirements from issue #1:
- Database schema definition with Dexie
- Three core tables: Logbook entries, Reference data, Sync queue
- Proper indexing for all query fields
- CRUD operations and helper methods
- Schema migrations with backward compatibility
- Transaction usage for write operations
- Performance requirements (latency thresholds)
- Data persistence verification

## Coverage

Tests cover:
- Schema validation and table definitions
- Field types and constraints
- Index creation and usage
- CRUD operations for all entities
- Queue management operations
- Reference data caching
- Transaction handling
- Migration support
- Acceptance criteria scenarios
- Non-functional requirements (performance, reliability)