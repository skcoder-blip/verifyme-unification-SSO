# Full Flow: Clicking the Pending Button in Project Screen

## Overview
This document explains the complete flow when a user clicks the "Pending" button in the project screen, covering both frontend and backend processes.

---

## 🎯 Frontend Flow

### 1. **User Interaction** (Lines 341-366 in `frontend/src/pages/project/index.tsx`)
```
Location: frontend/src/pages/project/index.tsx
Line: 352-360
```

When a user clicks on the "Pending" column value in the project table:
- The `onClick` handler checks if `row?.fileCount.pending` exists (if there are pending files)
- If pending files exist, it calls `handleQueueClick(row._id, 'pending')`
- If no pending files, it shows a toast error: "All pending files have been picked up for review"

### 2. **handleQueueClick Function** (Lines 145-156)
```typescript
const handleQueueClick = async (projectId: string, queueName: string) => {
  const response = await getFileAllocation({
    projectId: projectId,
    queuename: queueName,
  });
  if (response.fileId === null) {
    toast.error('No Files Available');
    return;
  } else {
    navigate(`/${projectId}/review/${queueName}/${response.fileId}`);
  }
};
```

**What happens:**
- Calls the `getFileAllocation` API with `projectId` and `'pending'` as parameters
- If `response.fileId` is `null`, shows error toast
- If valid, navigates to: `/{projectId}/review/{queueName}/{fileId}` (e.g., `/12345/review/pending/67890`)

### 3. **API Call to Backend** (`frontend/src/pages/project/api/getFileAllocation.ts`)
```typescript
export const getFileAllocation = async ({
  projectId,
  queuename,
}: GetFileAllocationReqT) => {
  const response = await axiosPrivate.get<
    GetFileAllocationReqT,
    GetFileAllocationResT
  >(`${BASE_URL}/getfiles/${queuename}/${projectId}`);
  return response;
};
```

**HTTP Request:**
- Method: GET
- Endpoint: `/projects/getfiles/pending/{projectId}`
- Returns: `{ message: string, fileId: string | null }`

### 4. **Navigation to Review Page**
- Route: `/:projectId/review/:statusAction/:fileId` (line 317 in `routes.tsx`)
- Component: `Review` component (`frontend/src/pages/review/index.tsx`)
- This loads the file for review with the specific file ID

---

## 🖥️ Backend Flow

### 1. **Route Handler** (`backend/src/resources/v1/project/project.route.ts`)
```typescript
projectRouter.get(
  '/getfiles/:queueName/:projectId',
  auth('viewFile'),
  async (req: any, res, next) => {
    try {
      const { projectId, queueName } = req.params;
      
      const data = await fileService.viewFileFromQueue(
        { statusQueue: queueName, projectId: projectId },
        res.locals.user
      );
      
      res.status(httpStatus.OK).send(data);
    } catch (error) {
      next(error);
    }
  }
);
```

**What happens:**
- Extracts `projectId` and `queueName` from URL parameters
- Calls `fileService.viewFileFromQueue()` with the user info from middleware
- Returns the response with status 200

### 2. **viewFileFromQueue Service** (`backend/src/resources/v1/review/file/file.service.ts`, Lines 25-115)

This is the core logic that determines which file to allocate:

#### **Step A: Check Redis Cache for User's Active File**
```typescript
const getUserAssignedAnyOtherFile = await redis.getKeyandValue('viewing_*');
const filterKeyandValue = getUserAssignedAnyOtherFile.filter(
  (pair) => pair.value === user._id?.toString()
)[0];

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

**Logic:**
- Checks if the user already has a file assigned in Redis cache
- Redis key format: `viewing_doc_{projectId}_{fileId}` 
- If user has an active file in this project, it returns that file ID and extends the expiry
- This prevents the user from being assigned multiple files simultaneously

#### **Step B: Fetch Files Based on User Role**

**For Non-QC Analyst Users (qc_lead, org_admin):**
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

**For QC Analyst Users:**
```typescript
if (user.role === ROLES.QC_ANALYST) {
  if (statusQueue !== 'pending') {
    throw new AppError(
      'get files for analyst',
      `analyst cannot access ${statusQueue} files`,
      httpStatus.FORBIDDEN
    );
  }
  
  const data = await matchFilesByMetadataAssignment(
    projectId,
    user.userId,
    statusQueue
  );
  
  files = data.files;
}
```

**Differences:**
- QC Analysts can ONLY access 'pending' files
- QC Analysts get files based on metadata assignment (filtered by their assigned metadata)
- Other roles get files without metadata filtering

#### **Step C: Check Which Files Are Available (Not Currently Being Viewed)**

```typescript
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

if (nextFileId === null) {
  return {
    message: 'No Documents found',
    fileId: null,
  };
}
```

**Logic:**
- Loops through all files in the queue
- Checks each file in Redis to see if it's currently being viewed by someone
- Returns the first available (not being viewed) file
- If all files are being viewed, returns `null`

#### **Step D: Assign File to User**

```typescript
redis.setCache(`viewing_doc_${projectId}_${nextFileId}`, user.userId.toString());
redis.setExpire(`viewing_doc_${projectId}_${nextFileId}`);

return {
  message: 'File retrived',
  fileId: nextFileId,
};
```

**Logic:**
- Sets Redis cache with key: `viewing_doc_{projectId}_{fileId}`
- Value: user ID
- Sets expiry time (prevents file from being locked forever)
- Returns the file ID to the frontend

### 3. **matchFilesByMetadataAssignment Function** (For QC Analysts, Lines 368-500)

This function determines which files a QC Analyst can access based on their metadata assignments:

```typescript
const matchFilesByMetadataAssignment = async (
  projectId: string,
  userId: string,
  status: FileStatusT,
  limit?: number
)
```

**Key Logic:**
1. Checks if user is assigned to specific metadata values in the project
2. Retrieves files that match:
   - **Assigned metadata**: Files with metadata values specifically assigned to this user
   - **"Anyone" metadata**: Files with metadata values that anyone can handle
   - **"Others" metadata**: Files with metadata values assigned to others
3. Returns filtered list of files based on these criteria
4. Ensures QC Analysts only see files they're authorized to review

---

## 📊 Complete Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND - USER CLICK                   │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  handleQueueClick(projectId, 'pending')                     │
│  - Validates if pending files exist                          │
│  - Shows error if no pending files                           │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  getFileAllocation API Call                                  │
│  GET /projects/getfiles/pending/{projectId}                  │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼ HTTP Request
                    ───────────────►
                          │
                ┌───────────────────┐
                │   BACKEND         │
                └───────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Route Handler: /getfiles/:queueName/:projectId              │
│  - Extracts projectId and queueName                          │
│  - Authenticates user                                        │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  fileService.viewFileFromQueue()                             │
│  Step 1: Check Redis for user's active file                 │
│  │   - If user has active file in this project              │
│  │   - Return that file ID (resume session)                 │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼ (If no active file)
┌─────────────────────────────────────────────────────────────┐
│  Step 2: Fetch files based on user role                     │
│  │                                                           │
│  ├─ If user.role !== QC_ANALYST:                            │
│  │  └─ Query all files with status='pending'                │
│  │                                                           │
│  └─ If user.role === QC_ANALYST:                            │
│     └─ matchFilesByMetadataAssignment()                      │
│        - Check user's metadata assignments                   │
│        - Filter files by assigned metadata                   │
│        - Return only accessible files                        │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Step 3: Find next available file                           │
│  - Loop through files                                        │
│  - Check Redis: viewing_doc_{projectId}_{fileId}            │
│  - Select first file NOT being viewed                       │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Step 4: Assign file to user                                │
│  - Set Redis key: viewing_doc_{projectId}_{fileId}          │
│  - Store user ID as value                                   │
│  - Set expiry time                                           │
│  - Return { message, fileId }                               │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
                ───────────────►
                    HTTP Response
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Frontend receives response { fileId, message }              │
│  - If fileId === null: Show error toast                      │
│  - If fileId !== null: Navigate to review page              │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Navigate to: /{projectId}/review/pending/{fileId}          │
│  - Load Review component                                     │
│  - Display file for review                                  │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔑 Key Features

### Redis-Based File Locking
- Prevents multiple users from viewing the same file
- Key format: `viewing_doc_{projectId}_{fileId}`
- Value: user ID
- Has expiry time to prevent permanent locks

### User Role Permissions
- **QC Analysts**: Only see pending files assigned to their metadata
- **QC Leads/Org Admins**: See all pending files in the project

### File Assignment Priority
1. If user has an active file → return that file (resume)
2. Else, find first available file not being viewed by anyone
3. Assign to user and set Redis lock

### Error Handling
- No pending files → Toast error
- All files being viewed → Return null
- Unauthorized access → HTTP 403

---

## 📝 API Details

### Request
```
GET /verifyme-api/v1/projects/getfiles/pending/{projectId}
Headers: 
  Authorization: Bearer {token}
```

### Response (Success)
```json
{
  "message": "File retrived",
  "fileId": "507f1f77bcf86cd799439011"
}
```

### Response (No Files)
```json
{
  "message": "No Documents found",
  "fileId": null
}
```

---

## 🎯 Summary

When clicking the Pending button:
1. **Frontend** validates and calls API
2. **Backend** checks user's active file first (resume capability)
3. **Backend** fetches appropriate files based on user role
4. **Backend** finds first available file (not locked in Redis)
5. **Backend** locks file to user in Redis and returns file ID
6. **Frontend** navigates to review page with that file ID
7. **Review Page** loads and displays the file for review

The system ensures:
- ✅ No two users view the same file simultaneously
- ✅ Users can resume their previous file assignment
- ✅ QC Analysts only see files assigned to their metadata
- ✅ Fair distribution of files (oldest first)


