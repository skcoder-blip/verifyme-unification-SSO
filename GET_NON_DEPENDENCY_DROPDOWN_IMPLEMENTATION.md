# Get Non-Dependency Dropdown Implementation

## 📋 Overview

This document describes the complete implementation of fetching non-dependency dropdown values from the database and sending them to the frontend.

## 🏗️ Architecture Flow

```
Frontend (React/TypeScript)
    ↓
    │ GET /verifyme-api/v1/projects/get-non-dependencies-dropdown
    │ Query Params: { projectId, docType }
    ↓
Route Handler (project.route.ts)
    ↓
    │ Validates auth & parameters
    │ Calls service layer
    ↓
Service Layer (project.service.ts)
    ↓
    │ Business logic & validation
    │ Fetches project configuration
    │ Calls repository layer
    ↓
Repository Layer (project.repo.ts)
    ↓
    │ Database query
    │ Returns raw data
    ↓
Response (formatted JSON)
    ↓
Frontend receives data
```

## 🔧 Implementation Details

### 1. Repository Layer (`project.repo.ts`)

**Function:** `getNonDependencyDropdownValues`

```typescript
const getNonDependencyDropdownValues = async (
  projectId: string,
  projectDocumentTypeId: string
) => {
  const { NonDependencyDropdown } = await import('./dependencyDropdown/nonDependencyDropdown.model');

  const dropdownValues = await NonDependencyDropdown.find({
    projectId: projectId,
    projectDocumentTypeId: projectDocumentTypeId,
    isDeleted: false,
  })
    .lean()
    .exec();

  return dropdownValues;
};
```

**Purpose:** Fetches non-dependency dropdown values from MongoDB
**Filters:**
- `projectId`: Specific project
- `projectDocumentTypeId`: Specific document type within project
- `isDeleted: false`: Only active records

---

### 2. Service Layer (`project.service.ts`)

**Function:** `getNonDependencyDropdownService`

```typescript
export const getNonDependencyDropdownService = async (
  projectId: string,
  docType: string
) => {
  // 1. Validate projectId format
  if (!projectId || !mongoose.Types.ObjectId.isValid(projectId)) {
    throw new AppError(...);
  }

  // 2. Validate docType exists
  if (!docType) {
    throw new AppError(...);
  }

  // 3. Fetch project and verify it exists
  const project = await projectRepo.getProjectById(projectId);

  // 4. Find document type configuration in project
  const projectDocumentTypeConfig = project.projectConfiguration?.find(
    (config: IDocumentTypeSupport) => config.docType === docType
  );

  // 5. Fetch dropdown values from DB
  const dropdownValues = await projectRepo.getNonDependencyDropdownValues(
    projectId,
    projectDocumentTypeId
  );

  // 6. Format and return data
  return {
    error: false,
    message: 'Non-dependency dropdown values retrieved successfully',
    data: formattedDropdowns,
    count: formattedDropdowns.length,
  };
};
```

**Purpose:** Handles business logic, validation, and data transformation
**Validations:**
- Valid MongoDB ObjectId for projectId
- docType is provided
- Project exists
- Document type exists in project configuration

---

### 3. Route Handler (`project.route.ts`)

**Endpoint:** `GET /verifyme-api/v1/projects/get-non-dependencies-dropdown`

```typescript
projectRouter.get(
  '/get-non-dependencies-dropdown', 
  auth('serveDependencyFile'), 
  async (req, res, next) => {
    try {
      const { projectId, docType } = req.query;

      // Validate query parameters
      if (!projectId || typeof projectId !== 'string') {
        throw new AppError('Bad request', 'projectId is required', httpStatus.BAD_REQUEST);
      }

      if (!docType || typeof docType !== 'string') {
        throw new AppError('Bad request', 'docType is required', httpStatus.BAD_REQUEST);
      }

      const data = await projectService.getNonDependencyDropdownService(
        projectId,
        docType
      );

      res.status(httpStatus.OK).send(data);
    } catch (error) {
      next(error);
    }
  }
);
```

**Authentication:** Requires `serveDependencyFile` permission
**Query Parameters:**
- `projectId` (required): MongoDB ObjectId as string
- `docType` (required): Document type identifier

---

### 4. Frontend API (`getNonDependencyDropdown.ts`)

**Function:** `getNonDependencyDropdownValues`

```typescript
export const getNonDependencyDropdownValues = async (
  params: GetNonDependencyDropdownValuesReq
) => {
  const response = await axiosPrivate.get<GetNonDependencyDropdownValuesRes['data']>(
    `${BASE_URL}/get-non-dependencies-dropdown`, 
    {
      params: {
        projectId: params.projectId,
        docType: params.docType,
      },
    }
  );

  // console.log('Non-dependency dropdown values from DB:', response.data);
  return response.data;
};
```

**Types:**
```typescript
export type GetNonDependencyDropdownValuesReq = {
  projectId: string;
  docType: string;
};

export type NonDependencyDropdownData = {
  _id: string;
  projectFieldsIds: string[];
  path: Record<string, string>;
  value: Record<string, string>;
  projectId: string;
  projectDocumentTypeId: string;
};

export type GetNonDependencyDropdownValuesRes = {
  data: {
    error: boolean;
    message: string;
    data: NonDependencyDropdownData[];
    count: number;
  };
};
```

---

## 📝 Usage Example

### Frontend Component

```typescript
import { getNonDependencyDropdownValues } from './api/getNonDependencyDropdown';

const MyComponent = () => {
  const [dropdowns, setDropdowns] = useState<NonDependencyDropdownData[]>([]);

  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const result = await getNonDependencyDropdownValues({
          projectId: '507f1f77bcf86cd799439011',
          docType: 'passport'
        });

        if (!result.error) {
          setDropdowns(result.data);
          // console.log(`Found ${result.count} dropdown configurations`);
        }
      } catch (error) {
        console.error('Error fetching dropdowns:', error);
      }
    };

    fetchDropdowns();
  }, []);

  return (
    <div>
      {dropdowns.map((dropdown) => (
        <div key={dropdown._id}>
          <h3>Dropdown: {Object.keys(dropdown.path).join(', ')}</h3>
          <ul>
            {Object.entries(dropdown.value).map(([key, value]) => (
              <li key={key}>{value}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};
```

---

## 🔄 API Request/Response Examples

### Request

```http
GET /verifyme-api/v1/projects/get-non-dependencies-dropdown?projectId=507f1f77bcf86cd799439011&docType=passport
Authorization: Bearer <token>
```

### Successful Response (200 OK)

```json
{
  "error": false,
  "message": "Non-dependency dropdown values retrieved successfully",
  "data": [
    {
      "_id": "507f191e810c19729de860ea",
      "projectFieldsIds": ["field1", "field2"],
      "path": {
        "fieldKey": "nationality",
        "fieldName": "Nationality"
      },
      "value": {
        "option1": "USA",
        "option2": "Canada",
        "option3": "UK"
      },
      "projectId": "507f1f77bcf86cd799439011",
      "projectDocumentTypeId": "507f1f77bcf86cd799439012"
    }
  ],
  "count": 1
}
```

### Error Responses

**400 Bad Request - Missing projectId**
```json
{
  "statusCode": 400,
  "message": "projectId is required",
  "stack": "..."
}
```

**400 Bad Request - Invalid projectId**
```json
{
  "statusCode": 400,
  "message": "Valid projectId is required",
  "stack": "..."
}
```

**404 Not Found - Project doesn't exist**
```json
{
  "statusCode": 404,
  "message": "Project not found",
  "stack": "..."
}
```

**404 Not Found - Document type not in project**
```json
{
  "statusCode": 404,
  "message": "Document type passport not found in project configuration",
  "stack": "..."
}
```

---

## 🗄️ Database Schema

### NonDependencyDropdown Collection

```typescript
{
  _id: ObjectId,
  isDeleted: boolean,           // Soft delete flag
  projectFieldsIds: string[],   // Array of field IDs
  path: {                       // Field metadata
    fieldKey: string,
    fieldName: string
  },
  value: {                      // Dropdown options
    [key: string]: string       // key-value pairs
  },
  projectId: ObjectId,          // Reference to project
  projectDocumentTypeId: ObjectId  // Reference to document type config
}
```

**Indexes:**
- `projectId` + `projectDocumentTypeId` (for efficient queries)
- `isDeleted` (for filtering)

---

## ✅ Testing Checklist

- [ ] Test with valid projectId and docType
- [ ] Test with invalid projectId format
- [ ] Test with missing projectId
- [ ] Test with missing docType
- [ ] Test with non-existent project
- [ ] Test with non-existent docType in project
- [ ] Test with project that has no dropdown values
- [ ] Test with project that has multiple dropdown values
- [ ] Test authentication (with/without valid token)
- [ ] Test authorization (user has correct permissions)

---

## 🔐 Security Considerations

1. **Authentication Required**: Endpoint requires valid JWT token
2. **Authorization**: User must have `serveDependencyFile` permission
3. **Input Validation**: All inputs are validated before database queries
4. **ObjectId Validation**: Prevents MongoDB injection attacks
5. **Soft Deletes**: Only returns active records (`isDeleted: false`)

---

## 🚀 Performance Considerations

1. **Lean Queries**: Uses `.lean()` for faster MongoDB queries
2. **Indexed Fields**: Queries use indexed fields (projectId, projectDocumentTypeId)
3. **Specific Filters**: Reduces data returned from database
4. **Dynamic Import**: NonDependencyDropdown model is imported only when needed

---

## 📊 Data Flow Example

```
User Action: Clicks "Load Dropdown Values"
    ↓
Frontend: calls getNonDependencyDropdownValues({ projectId: "123", docType: "passport" })
    ↓
HTTP Request: GET /get-non-dependencies-dropdown?projectId=123&docType=passport
    ↓
Route Handler: Extracts query params, validates strings
    ↓
Service Layer:
  - Validates ObjectId format
  - Fetches project from DB
  - Finds docType in project configuration
  - Gets projectDocumentTypeId
    ↓
Repository Layer:
  - Queries NonDependencyDropdown collection
  - Filters: { projectId, projectDocumentTypeId, isDeleted: false }
  - Returns array of documents
    ↓
Service Layer:
  - Transforms data to frontend format
  - Returns { error, message, data, count }
    ↓
HTTP Response: 200 OK with JSON payload
    ↓
Frontend: Receives data, updates UI
```

---

## 🛠️ Files Modified

1. **Backend:**
   - `backend/src/resources/v1/project/project.repo.ts` - Added `getNonDependencyDropdownValues`
   - `backend/src/resources/v1/project/project.service.ts` - Added `getNonDependencyDropdownService`
   - `backend/src/resources/v1/project/project.route.ts` - Completed route handler

2. **Frontend:**
   - `frontend/src/pages/project/api/getNonDependencyDropdown.ts` - Updated API call with proper types

---

## 📚 Related Functions

- `uploadNonDependencyDropdownService` - Uploads dropdown values
- `serveDropdownValues` - Serves dependency (not non-dependency) dropdown values
- `getProjectConfiguration` - Gets project configuration details
- `getProjectById` - Fetches project by ID

---

## 🐛 Troubleshooting

### Issue: "projectId is required" error
**Solution:** Ensure projectId is passed as query parameter, not in request body

### Issue: "Document type not found in project configuration"
**Solution:** Verify the docType string matches exactly with project configuration

### Issue: Empty data array returned
**Solution:** 
- Check if dropdown values have been uploaded for that project/docType
- Verify records are not soft-deleted (isDeleted: false)

### Issue: 401 Unauthorized
**Solution:** Ensure valid JWT token is included in Authorization header

### Issue: 403 Forbidden
**Solution:** User needs `serveDependencyFile` permission in their role

---

## 📄 API Documentation Summary

| Aspect | Details |
|--------|---------|
| **Endpoint** | `GET /verifyme-api/v1/projects/get-non-dependencies-dropdown` |
| **Method** | GET |
| **Auth** | Required (JWT) |
| **Permission** | `serveDependencyFile` |
| **Query Params** | `projectId` (string, required), `docType` (string, required) |
| **Success Response** | 200 OK with dropdown data array |
| **Error Responses** | 400 (Bad Request), 404 (Not Found), 401 (Unauthorized), 403 (Forbidden) |
| **Returns** | Array of dropdown configurations with values |

---

## 🎯 Next Steps

1. **Testing:** Write unit and integration tests
2. **Documentation:** Add OpenAPI/Swagger documentation
3. **Caching:** Consider Redis caching for frequently accessed dropdowns
4. **Pagination:** Add pagination if dropdown count becomes large
5. **Filtering:** Add additional filters (by field key, field name, etc.)
6. **Sorting:** Add sorting options for returned data

---

**Implementation Date:** October 14, 2025  
**Status:** ✅ Complete and Ready for Use

