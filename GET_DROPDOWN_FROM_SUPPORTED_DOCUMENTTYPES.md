# Get Non-Dependency Dropdown Values from supported_documenttypes Collection

## 📋 Overview

This implementation fetches dropdown values directly from the `supported_documenttypes` collection (via `projectConfiguration`), NOT from a separate collection. The dropdown values are stored in the `value` array field within each field configuration.

## 🗄️ Database Structure

```javascript
{
  "_id": "68ed31359415e2ac65a28b0d",
  "docType": "School",
  "fieldsConfiguration": [
    {
      "type": "collection",
      "name": "School",
      "key": "SCHOOL",
      "fields": [
        {
          "key": "Phone",
          "type": "nonDependencydropdown",  // ← Field type
          "name": "Phone",
          "value": [                         // ← Dropdown values stored here
            "h44",
            "option2",
            "option3"
          ],
          "_id": "68ed31359415e2ac65a28b13"
        }
      ]
    }
  ]
}
```

## 🔄 Complete Flow

```
1. Modal Opens
   ↓
2. Fetch from API: GET /get-non-dependencies-dropdown?projectId=X&docType=Y&fieldKey=Z
   ↓
3. Backend Service:
   - Get project by ID
   - Find docType in projectConfiguration
   - Loop through fieldsConfiguration
   - Find fields with type='nonDependencydropdown' and matching fieldKey
   - Extract the value[] array
   ↓
4. Return to Frontend: { data: [{ key, name, value: [...], ... }] }
   ↓
5. Frontend extracts value[] array
   ↓
6. Display in UI with add/remove buttons
   ↓
7. User can add/remove values
   ↓
8. On Submit: Update the value[] array in supported_documenttypes
```

## 🛠️ Implementation Details

### Backend Service (`project.service.ts`)

```typescript
export const getNonDependencyDropdownService = async (
  projectId: string,
  docType: string,
  fieldKey?: string  // Optional: filter by specific field
) => {
  // 1. Get project
  const project = await projectRepo.getProjectById(projectId);
  
  // 2. Find document type configuration
  const projectDocumentTypeConfig = project.projectConfiguration?.find(
    (config) => config.docType === docType
  );
  
  // 3. Extract fields with type='nonDependencydropdown'
  const dropdownFields = [];
  projectDocumentTypeConfig.fieldsConfiguration.forEach((fieldConfig) => {
    fieldConfig.fields.forEach((field) => {
      if (field.type === 'nonDependencydropdown' && !field.isDeleted) {
        if (!fieldKey || field.key === fieldKey) {
          dropdownFields.push({
            _id: field._id,
            key: field.key,
            name: field.name,
            value: field.value || [],  // ← The dropdown values
          });
        }
      }
    });
  });
  
  return {
    error: false,
    data: dropdownFields,
    count: dropdownFields.length,
  };
};
```

### Backend Route (`project.route.ts`)

```typescript
projectRouter.get(
  '/get-non-dependencies-dropdown', 
  auth('serveDependencyFile'), 
  async (req, res, next) => {
    const { projectId, docType, fieldKey } = req.query;
    
    const data = await projectService.getNonDependencyDropdownService(
      projectId,
      docType,
      fieldKey  // Pass fieldKey to filter
    );
    
    res.status(httpStatus.OK).send(data);
  }
);
```

### Frontend API (`getNonDependencyDropdown.ts`)

```typescript
export type NonDependencyDropdownFieldData = {
  _id: string;
  key: string;
  name: string;
  type: string;
  value: string[];  // ← Array of dropdown values
  fieldConfigKey: string;
  fieldConfigName: string;
};

export const getNonDependencyDropdownValues = async (params: {
  projectId: string;
  docType: string;
  fieldKey?: string;
}) => {
  const response = await axiosPrivate.get(
    `/projects/get-non-dependencies-dropdown`,
    { params }
  );
  
  return response.data;
};
```

### Frontend Modal Component (`NonDependencyModal.tsx`)

```typescript
// 1. Fetch on modal open
useEffect(() => {
  const fetchExistingDropdownValues = async () => {
    if (!open || !projectId || !docType || !fieldKey) return;
    
    setIsLoading(true);
    
    const response = await getNonDependencyDropdownValues({
      projectId,
      docType,
      fieldKey,  // Filter by this specific field
    });
    
    // Extract value array from first result
    if (response?.data?.length > 0) {
      const fieldData = response.data[0];
      if (Array.isArray(fieldData.value)) {
        const existingValues = fieldData.value.filter(
          (val) => val && typeof val === 'string' && val.trim().length > 0
        );
        setList(existingValues);  // ← Set state with values from DB
        toast.success(`Loaded ${existingValues.length} value(s)`);
      }
    }
    
    setIsLoading(false);
  };
  
  fetchExistingDropdownValues();
}, [open, projectId, docType, fieldKey]);

// 2. Add new value
const handleAdd = () => {
  const value = input.trim();
  if (!value || list.includes(value)) return;
  setList([value, ...list]);
  setInput('');
};

// 3. Remove value
const handleRemove = (index: number) => {
  const filteredList = list.filter((_, idx) => idx !== index);
  setList(filteredList);
};

// 4. Display with delete buttons
{list.length > 0 && (
  <Box>
    <Typography>Dropdown Values ({list.length})</Typography>
    <div style={{ height: '150px', overflowY: 'auto' }}>
      {list.map((item, index) => (
        <div key={index}>
          <span>{item}</span>
          <DeleteIcon onClick={() => handleRemove(index)} />
        </div>
      ))}
    </div>
  </Box>
)}
```

## 📊 API Request/Response

### Request
```http
GET /verifyme-api/v1/projects/get-non-dependencies-dropdown
  ?projectId=68ed31359415e2ac65a28b0d
  &docType=School
  &fieldKey=Phone
```

### Response
```json
{
  "error": false,
  "message": "Non-dependency dropdown values retrieved successfully",
  "data": [
    {
      "_id": "68ed31359415e2ac65a28b13",
      "key": "Phone",
      "name": "Phone",
      "type": "nonDependencydropdown",
      "value": ["h44", "option2", "option3"],
      "fieldConfigKey": "SCHOOL",
      "fieldConfigName": "School"
    }
  ],
  "count": 1
}
```

## ✨ Features

### 1. **Fetch from Database**
- ✅ Fetches from `projectConfiguration` (stored in projects collection)
- ✅ Filters by `fieldKey` for specific field
- ✅ Extracts `value[]` array directly

### 2. **Display Values**
- ✅ Shows all existing values in scrollable list
- ✅ Each value has a delete button
- ✅ Shows count of values
- ✅ Loading indicator while fetching

### 3. **Add Values**
- ✅ Input field to add new values
- ✅ Button to add to list
- ✅ File upload to bulk add from .txt file
- ✅ Prevents duplicates

### 4. **Remove Values**
- ✅ Click delete icon to remove
- ✅ Immediate visual feedback
- ✅ Updates list state instantly

### 5. **Submit Changes**
- ✅ Saves modified list back to database
- ✅ Updates the `value[]` array in supported_documenttypes

## 🎨 UI Features

```
┌─────────────────────────────────────────────┐
│  Initialize Non-Dependency Dropdown         │
├─────────────────────────────────────────────┤
│  [Loading existing values...]               │  ← Shows while fetching
│                                             │
│  Enter values                               │
│  ┌──────────────────┐                       │
│  │ Type here...     │ [Add] [📎 Upload]    │
│  └──────────────────┘                       │
│                                             │
│  Dropdown Values (3)    Click 🗑️ to remove │
│  ┌───────────────────────────────────────┐ │
│  │ h44                             🗑️    │ │ ← Hover effects
│  │ option2                         🗑️    │ │
│  │ option3                         🗑️    │ │
│  └───────────────────────────────────────┘ │
│                                             │
│                     [Cancel]  [Confirm]     │
└─────────────────────────────────────────────┘
```

## 🔍 Console Debugging

When modal opens, console shows:
```
🔄 Fetching dropdown values from supported_documenttypes... 
   { projectId, docType, fieldKey }

📦 Response from DB: { error: false, data: [...], count: 1 }

✅ Found dropdown field data: [{ key, name, value: [...] }]

✨ Extracted dropdown values: ["h44", "option2", "option3"]

✅ Successfully set list with values: ["h44", "option2", "option3"]
```

## 🔑 Key Differences from Previous Implementation

| Aspect | Old (Separate Collection) | New (supported_documenttypes) |
|--------|--------------------------|------------------------------|
| **Data Source** | `NonDependencyDropdown` collection | `projectConfiguration.fieldsConfiguration.fields` |
| **Storage** | Separate document with path/value objects | `value[]` array in field |
| **Filtering** | Filter by projectId + projectDocumentTypeId | Filter by projectId + docType + fieldKey |
| **Data Structure** | `{ path: {}, value: {} }` | `{ value: [] }` |
| **Extraction** | `Object.values(dropdown.value)` | `field.value` (already an array) |

## ✅ Benefits

1. **Single Source of Truth** - No separate collection to maintain
2. **Simpler Structure** - Direct array instead of object mapping
3. **Better Data Integrity** - Dropdown values live with field configuration
4. **Easier Queries** - No joins needed
5. **Cleaner Code** - Less data transformation

## 🚀 Usage

```typescript
// In your component where you open the modal
<InitializedNonDependencyDialog
  open={modalOpen}
  onClose={() => setModalOpen(false)}
  title="Initialize Non-Dependency Dropdown"
  projectId="68ed31359415e2ac65a28b0d"
  docType="School"
  fieldKey="Phone"  // ← Pass the field key
  fieldName="Phone"
  projectDocumentTypeId="68ed31359415e2ac65a28b11"
  onSuccess={(dropdownId) => {
    // console.log('Dropdown saved:', dropdownId);
    // Refresh data if needed
  }}
/>
```

## 🎯 What Happens on Submit

When user clicks "Confirm":
1. Sends `list` array to backend: `["h44", "newvalue1", "newvalue2"]`
2. Backend updates the `value` array in the field configuration
3. Database updates in `projects.projectConfiguration[].fieldsConfiguration[].fields[].value`
4. Success toast shown
5. Modal closes

---

**Implementation Date:** October 14, 2025  
**Status:** ✅ Complete - Fetches from supported_documenttypes, displays values, allows add/remove

