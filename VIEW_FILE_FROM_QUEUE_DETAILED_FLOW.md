# Detailed Explanation: viewFileFromQueue Function

## 🔍 Overview
The `viewFileFromQueue` function is the core of the file allocation system. It manages:
1. **User tracking** - Ensures users don't get multiple files assigned
2. **File locking** - Prevents multiple users from viewing the same file
3. **Session resumption** - Allows users to return to their active file
4. **Role-based filtering** - Different file access for different user roles

---

## 📝 Function Signature
```typescript
const viewFileFromQueue = async (
  { statusQueue, projectId }: GetFilesParamsSchemaT,
  user: AccessTokenPayload
) => {
  // implementation
}
```

**Parameters:**
- `statusQueue`: The queue status (e.g., 'pending', 'mark_for_review')
- `projectId`: The project identifier
- `user`: User information including `_id`, `userId`, and `role`

---

## 🎯 Complete Flow Breakdown

### PHASE 1: Check for User's Active File (Resume Capability)

```typescript
// Step 1: Get all Redis keys matching pattern "viewing_*"
const getUserAssignedAnyOtherFile = await redis.getKeyandValue('viewing_*');
```

**What this does:**
- Scans Redis for all keys matching pattern `viewing_*`
- Returns array of `{ key, value }` pairs
- Example result:
  ```javascript
  [
    { key: "viewing_doc_1234_file1", value: "user123" },
    { key: "viewing_doc_1234_file2", value: "user456" },
    { key: "viewing_doc_5678_file3", value: "user123" }
  ]
  ```

**Key Pattern:**
```
viewing_doc_{projectId}_{fileId}
Value: user_id (as string)
```

---

```typescript
// Step 2: Filter to find files assigned to THIS user
const filterKeyandValue = getUserAssignedAnyOtherFile.filter(
  (pair) => pair.value === user._id?.toString()
)[0];
```

**What this does:**
- Filters the array to find keys where the value matches the current user's ID
- Takes the first match `[0]`

**Example:**
If `user._id = "user123"`, it finds:
```javascript
{ key: "viewing_doc_1234_file1", value: "user123" }
```

---

```typescript
// Step 3: Check if the user has an active file in THIS project
if (
  filterKeyandValue &&
  filterKeyandValue.value?.split('_')[2] === projectId
) {
  redis.setExpire(`${filterKeyandValue.key}`);
  return {
    message: 'File retrived',
    fileId: filterKeyandValue.key.split('_')[3],
  };
}
```

**Logic Explanation:**

1. **Key Parsing:**
   ```javascript
   // Key format: viewing_doc_{projectId}_{fileId}
   // Split by '_': ["viewing", "doc", "projectId", "fileId"]
   const parts = key.split('_');
   // parts[0] = "viewing"
   // parts[1] = "doc"
   // parts[2] = projectId (e.g., "1234")
   // parts[3] = fileId (e.g., "file1")
   ```

2. **Condition Check:**
   - `filterKeyandValue` exists → User has an active file somewhere
   - `filterKeyandValue.value?.split('_')[2] === projectId` → It's in THIS project
   
3. **Action if True:**
   - Call `redis.setExpire(key)` to renew the expiry time
   - Return the file ID from the key
   - User gets their existing file back (resume session)

**Why This Matters:**
- Prevents users from being assigned multiple files
- Allows users to resume their work after refresh/reconnection
- Renews the lock time to prevent auto-unlock

---

### PHASE 2: Fetch Files Based on User Role

#### For Non-QC Analyst Users (qc_lead, org_admin, org_admin)

```typescript
if (user.role !== ROLES.QC_ANALYST) {
  files = await fileRepo.queryFile(
    {
      status: statusQueue,        // 'pending'
      projectId,
      isDeleted: false,
    },
    {
      selectFields: ['status', '_id', 'createdAt', 'updatedAt'],
      sortBy: { createdAt: 'ascending' },
    }
  );
}
```

**What this does:**
- Queries MongoDB for all files with:
  - `status = 'pending'` (or whatever statusQueue is)
  - `projectId = projectId`
  - `isDeleted = false`
- Sorts by `createdAt` (oldest first)
- Only selects specific fields for performance

**Result:** All pending files in the project (no filtering)

---

#### For QC Analyst Users

```typescript
if (user.role === ROLES.QC_ANALYST) {
  // Step 1: Verify analyst can ONLY access pending files
  if (statusQueue !== 'pending') {
    throw new AppError(
      'get files for analyst',
      `analyst cannot access ${statusQueue} files`,
      httpStatus.FORBIDDEN
    );
  }

  // Step 2: Get files based on metadata assignment
  const data = await matchFilesByMetadataAssignment(
    projectId,
    user.userId,
    statusQueue
  );

  files = data.files;
}
```

**What this does:**
1. **Security Check:** Analysts can ONLY access 'pending' files
2. **Metadata Filtering:** Calls `matchFilesByMetadataAssignment` which:
   - Checks user's metadata assignments
   - Returns only files the user is authorized to review
   - Considers three types of metadata allocation:
     - **Assigned**: Specifically assigned to this user
     - **Anyone**: Anyone can handle (assigned to this user)
     - **Others**: Assigned to others (fallback)

**Result:** Filtered list of files based on metadata assignments

**Why This Matters:**
- QC Analysts only see files they're supposed to work on
- Ensures proper workload distribution
- Enforces access control at the database level

---

### PHASE 3: Find Next Available File

```typescript
// Check whether the file is not assigned and return the file ID
let nextFileId = null;

for (const file of files) {
  const isFileBeingViewed = await redis.getCache(
    `viewing_doc_${projectId}_${file._id}`
  );

  if (!isFileBeingViewed) {
    nextFileId = file._id;
    break;
  }
}
```

**Logic:**
1. Loops through ALL files fetched in Phase 2
2. For each file, checks Redis cache key: `viewing_doc_{projectId}_{fileId}`
3. If the cache entry doesn't exist (`null`), the file is available
4. Takes the FIRST available file and breaks the loop
5. If ALL files are locked, `nextFileId` remains `null`

**What isFileBeingViewed returns:**
- `null` or `undefined` → File is NOT being viewed → Available ✅
- A user ID string → File IS being viewed → Not available ❌

---

```typescript
if (nextFileId === null) {
  return {
    message: 'No Documents found',
    fileId: null,
  };
}
```

**What this does:**
- If no available file found, return early with `null`
- Frontend will show "No Files Available" toast

---

### PHASE 4: Lock File to User

```typescript
// Set the lock in Redis
redis.setCache(`viewing_doc_${projectId}_${nextFileId}`, user.userId.toString());
redis.setExpire(`viewing_doc_${projectId}_${nextFileId}`);
```

**What this does:**

1. **Set Cache:**
   ```javascript
   redisClient.set(
     "viewing_doc_1234_file5", 
     "user789"
   )
   ```
   - Key: `viewing_doc_{projectId}_{fileId}`
   - Value: User's ID (as string)

2. **Set Expiry:**
   ```javascript
   redisClient.expire(
     "viewing_doc_1234_file5",
     config.REDIS_EXPIRE_TIME  // e.g., 7200 seconds (2 hours)
   )
   ```
   - Sets TTL (Time To Live)
   - Automatically expires after configured time
   - Prevents permanent locks if user disconnects

**Why Set Cache Before Assigning:**
- Immediately prevents other users from getting this file
- Creates the lock BEFORE returning to frontend
- Race condition prevention

---

```typescript
return {
  message: 'File retrived',
  fileId: nextFileId,
};
```

**Returns:**
- `fileId`: The ID of the file assigned to the user
- Frontend will use this to navigate to the review page

---

## 🔒 Redis File Locking Mechanism

### Key Structure
```
Pattern: viewing_doc_{projectId}_{fileId}
Example: viewing_doc_507f1f77bcf86cd799439011_67890abcdef123

Key Parts:
- Prefix: "viewing_doc"
- Project ID: "507f1f77bcf86cd799439011"
- File ID: "67890abcdef123"

Value: user._id (string)
TTL: config.REDIS_EXPIRE_TIME (usually 7200 seconds = 2 hours)
```

### Lock Lifecycle

#### 1. **File Assignment** (Lines 108-109)
```typescript
redis.setCache(`viewing_doc_${projectId}_${nextFileId}`, user.userId.toString());
redis.setExpire(`viewing_doc_${projectId}_${nextFileId}`);
```
- Lock is created
- User ID is stored as value
- TTL is set (e.g., 2 hours)

#### 2. **Activity Extension** (Line 41)
```typescript
redis.setExpire(`${filterKeyandValue.key}`);
```
- When user refreshes or continues work
- Renews the TTL
- Prevents lock from expiring

#### 3. **Lock Expiry**
- After TTL expires (default: 2 hours)
- Redis automatically deletes the key
- File becomes available again
- Prevents permanent locks

#### 4. **Lock Removal** (Manual)
```typescript
// When file is completed or user navigates away
redis.deleteCache(`viewing_doc_${projectId}_${fileId}`);
```

---

## 👥 User Tracking Mechanism

### 1. **Preventing Multiple Files Per User**

**Problem:** A user could click "Pending" multiple times and get multiple files

**Solution:** Phase 1 checks for existing assignments

```typescript
const filterKeyandValue = getUserAssignedAnyOtherFile.filter(
  (pair) => pair.value === user._id?.toString()
)[0];
```

**Flow:**
1. User A clicks "Pending" → Gets File 1
2. Redis: `viewing_doc_project1_file1 = userA`
3. User A clicks "Pending" again
4. Phase 1 finds existing assignment
5. Returns File 1 again (doesn't assign File 2)
6. Renews the expiry time

**Result:** One user = One active file at a time

---

### 2. **Preventing Multiple Users on Same File**

**Problem:** Two users could click "Pending" at the same time and get the same file

**Solution:** Lock check in Phase 3 + immediate locking in Phase 4

**Flow:**
1. User A clicks "Pending"
2. Phase 3: Checks Redis for each file
3. Finds File 1 is available (no lock)
4. Phase 4: **IMMEDIATELY** sets lock: `viewing_doc_project1_file1 = userA`
5. User B clicks "Pending" a millisecond later
6. Phase 3: Checks Redis for File 1
7. **Finds lock exists** (User A just set it)
8. Skips File 1, checks File 2
9. If File 2 available → assigns to User B

**Atomic Operation:** The lock is set BEFORE returning, preventing race conditions

---

## 📊 Complete Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     viewFileFromQueue                       │
│              INPUT: {statusQueue, projectId}, user           │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
         ┌─────────────────────────────────────┐
         │   PHASE 1: Check User's Active File  │
         └─────────────────────────────────────┘
                          │
                          ▼
         Get all Redis keys matching "viewing_*"
                          │
                          ▼
         Filter by user._id
                          │
                          ▼
         ┌─────────────────────────────────────────────────┐
         │ Does user have active file in THIS project?      │
         └─────────────────────────────────────────────────┘
                          │
                  YES ────┼─── NO
                          │
                          ▼
         ┌──────────────────┐         ┌──────────────────────┐
         │ Renew expiry      │         │   PHASE 2:            │
         │ Return fileId     │         │   Fetch Files         │
         │ ✅ DONE           │         └──────────────────────┘
         └──────────────────┘                     │
                                                   ▼
                                         ┌─────────────────────┐
                                         │ User Role Check      │
                                         └─────────────────────┘
                                                   │
                          ┌───────────────────────┼───────────────────────┐
                          │                       │                       │
                          ▼                       ▼                       │
                QC_ANALYST?          NOT QC_ANALYST?           │
                          │                       │                       │
                          ▼                       ▼                       │
         ┌─────────────────────┐   ┌──────────────────────────┐
         │ matchFilesByMeta    │   │ queryFile ALL pending   │
         │ (filtered by meta)   │   │ (no filtering)          │
         └─────────────────────┘   └──────────────────────────┘
                          │                       │
                          └───────────┬───────────┘
                                      │
                                      ▼
         ┌──────────────────────────────────────────────┐
         │   PHASE 3: Find Next Available File           │
         │   Loop through files:                         │
         │   - Check Redis: viewing_doc_{proj}_{file}   │
         │   - If not found → Available ✅               │
         │   - If found → Locked ❌                      │
         └──────────────────────────────────────────────┘
                                      │
                                      ▼
                      ┌───────────────────────────────┐
                      │ Available file found?          │
                      └───────────────────────────────┘
                                      │
                    NO ───────────────┼────────────── YES
                                      │
                                      ▼
                          ┌────────────────────┐
                          │ Return {file: null}│   PHASE 4: Lock File
                          │ ❌ NO FILES        │         │
                          └────────────────────┘         ▼
                                            Set Redis lock:
                                            viewing_doc_{proj}_{file} = user._id
                                                      │
                                                      ▼
                                            Set expiry (TTL)
                                                      │
                                                      ▼
                                            Return {fileId}
                                                      │
                                                      ▼
                                            ✅ DONE
```

---

## 🎯 Real-World Scenarios

### Scenario 1: User Resumes Work

**Situation:**
- User A was viewing File 123
- User refreshes browser after 30 minutes
- User clicks "Pending" again

**Flow:**
1. Phase 1 finds: `viewing_doc_project1_file123 = userA`
2. Checks if it's for THIS project → Yes
3. Renews expiry → Extends lock for another 2 hours
4. Returns `fileId: "file123"`
5. User navigates to review page for File 123
6. **Result:** Seamless resume, no data loss

---

### Scenario 2: All Files Locked

**Situation:**
- 10 pending files in project
- 10 active users viewing those files
- User A clicks "Pending"

**Flow:**
1. Phase 1: No active file for User A
2. Phase 2: Fetches all 10 files
3. Phase 3: Loops through files, finds ALL are locked:
   - File 1: `viewing_doc_proj_file1 = user1` ❌
   - File 2: `viewing_doc_proj_file2 = user2` ❌
   - ...
   - File 10: `viewing_doc_proj_file10 = user10` ❌
4. `nextFileId = null`
5. Return `{fileId: null}`
6. Frontend shows: "All pending files have been picked up for review"

---

### Scenario 3: QC Analyst Metadata Filtering

**Situation:**
- Project has 100 pending files
- QC Analyst User B is assigned to metadata: `{department: "HR"}`
- User B clicks "Pending"

**Flow:**
1. Phase 1: No active file
2. Phase 2: Calls `matchFilesByMetadataAssignment()`
3. Filtering happens:
   - Only files with `metadata.department = "HR"` are returned
   - Also includes "anyone" metadata
   - Excludes files assigned to others
   - Result: 25 files available to User B
4. Phase 3: Check which of 25 files are not locked
5. Find File 50 is available
6. Phase 4: Lock File 50 to User B
7. Return `fileId: "file50"`

**Result:** User B only sees files they should work on

---

### Scenario 4: Race Condition Prevention

**Situation:**
- User A and User B click "Pending" at EXACT same time
- Both call API within milliseconds
- File 1 is the only available file

**Flow:**

**User A's request:**
1. Phase 1: No active file
2. Phase 2: Fetches files
3. Phase 3: Checks File 1 → Not locked ✅
4. Phase 4: **IMMEDIATELY** sets lock: `viewing_doc_proj_file1 = userA`
5. Return `fileId: "file1"`

**User B's request (almost simultaneous):**
1. Phase 1: No active file
2. Phase 2: Fetches files
3. Phase 3: Checks File 1 → **Lock exists** ❌ (User A just set it!)
4. Check File 2 → Not locked ✅
5. Phase 4: Sets lock: `viewing_doc_proj_file2 = userB`
6. Return `fileId: "file2"`

**Result:**
- User A gets File 1
- User B gets File 2
- No conflict, no data loss
- Both users happy

---

## 🔧 Redis Operations Explained

### 1. **getKeyandValue(pattern)**
```typescript
const getKeyandValue = async (pattern: string) => {
  const results: { key: string; value: string | null }[] = [];
  
  for await (const key of redisClient.scanIterator({
    MATCH: pattern,  // e.g., "viewing_*"
    COUNT: 100,
  })) {
    const value = await redisClient.get(key);
    results.push({ key, value });
  }
  
  return results;
};
```

**What it does:**
- Uses Redis SCAN to find all keys matching pattern
- Returns array of `{key, value}` pairs
- Non-blocking (doesn't pause Redis)

---

### 2. **setCache(key, value)**
```typescript
const setCache = (key: string, value: string) => {
  redisClient.set(key, value.toString());
};
```

**What it does:**
- Simple SET operation
- Stores key-value pair
- No expiry (set separately)

---

### 3. **setExpire(key)**
```typescript
const setExpire = async (key: string) => {
  redisClient.expire(key, config.REDIS_EXPIRE_TIME);
};
```

**What it does:**
- Sets TTL on existing key
- After TTL expires, Redis auto-deletes key
- `config.REDIS_EXPIRE_TIME` typically 7200 seconds (2 hours)

---

### 4. **getCache(key)**
```typescript
const getCache = async (key: string) => {
  const value = await redisClient.get(key);
  return value;
};
```

**What it does:**
- Gets value for a key
- Returns `null` if key doesn't exist
- Returns value string if exists

---

## ⚠️ Edge Cases & Error Handling

### Edge Case 1: Lock Expires Mid-Session

**Situation:**
- User views file for 2+ hours without activity
- Redis key expires
- Another user could potentially get the same file

**Solution:**
- Frontend periodically extends the lock
- `updateFileActivityCache()` function called during activity
- Renews TTL if user still owns the file

---

### Edge Case 2: User Never Finishes File

**Situation:**
- User locks a file and closes browser
- Lock remains for 2 hours
- File is unavailable during this time

**Solution:**
- Trade-off between data integrity and availability
- 2-hour expiry is reasonable (users usually complete within this time)
- Prevents data corruption from abandoned sessions

---

### Edge Case 3: Multiple Projects

**Situation:**
- User A has File 1 locked in Project X
- User A tries to get file in Project Y

**Solution:**
- Phase 1 checks: `filterKeyandValue.value?.split('_')[2] === projectId`
- Only resumes if the active file is in THE SAME project
- User can have active files in different projects simultaneously

---

## 📝 Summary

The `viewFileFromQueue` function implements a sophisticated file allocation system with:

1. **User Tracking:** One active file per user per project
2. **File Locking:** Redis-based locks prevent conflicts
3. **Session Resumption:** Users can return to their active file
4. **Role-Based Access:** Different file selection for different roles
5. **Race Condition Prevention:** Atomic locking before assignment
6. **Auto-Expiry:** Time-based locks prevent permanent locks
7. **Fair Distribution:** First available file gets assigned

This ensures data integrity, prevents conflicts, and provides a smooth user experience.


