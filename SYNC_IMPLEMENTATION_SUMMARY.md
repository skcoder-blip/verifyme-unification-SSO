# Document Type Sync Implementation

## Problem Statement

The `verifyme_projects` collection contains a `projectConfiguration` field that **embeds** document type configurations from the `supported_DocumentType` collection. When a document type in `supported_DocumentType` was updated, those changes were **not reflected** in existing projects that had already embedded that configuration.

## Solution Overview

Implemented a synchronization mechanism that automatically propagates changes from `supported_DocumentType` to all `verifyme_projects` that use those document types.

## Changes Made

### 1. **Added Sync Function** (`backend/src/resources/v1/documentType/documentType.service.ts`)

Created `syncDocumentTypeToProjects()` function that:
- Finds all projects containing a specific document type in their `projectConfiguration`
- Updates each project's embedded document type configuration with the latest data
- Handles errors gracefully without rolling back the main update
- Logs sync progress for monitoring

```typescript
const syncDocumentTypeToProjects = async (
  documentTypeId: string,
  updatedDoctype: any
) => {
  // Find all projects with this document type
  const projects = await Project.find({
    'projectConfiguration._id': documentTypeId,
    isDeleted: false,
  }).exec();

  // Update each project's configuration
  const updatePromises = projects.map(async (project) => {
    const updatedProjectConfig = project.projectConfiguration.map((config) => {
      if (config._id?.toString() === documentTypeId) {
        return {
          ...config.toObject(),
          docType: updatedDoctype.docType,
          description: updatedDoctype.description,
          organization: updatedDoctype.organization,
          fieldsConfiguration: updatedDoctype.fieldsConfiguration,
          isDeleted: updatedDoctype.isDeleted,
        };
      }
      return config;
    });

    project.projectConfiguration = updatedProjectConfig as any;
    return project.save();
  });

  await Promise.all(updatePromises);
};
```

### 2. **Updated Document Type Service** (`backend/src/resources/v1/documentType/documentType.service.ts`)

Modified two functions to trigger sync:

#### a. `updateDocumentType()`
- Called when updating a document type via the API endpoint `PUT /verifyme-api/v1/document-type/:documentTypeId`
- After successful update, syncs changes to all projects

#### b. `deleteDocumentType()`
- Called when soft-deleting a document type via the API endpoint `DELETE /verifyme-api/v1/document-type/:documentTypeId`
- After marking as deleted, syncs the `isDeleted: true` flag to all projects

### 3. **Updated Project Service** (`backend/src/resources/v1/project/project.service.ts`)

Modified `uploadNonDependencyDropdownService()` function:
- This function is called when uploading non-dependency dropdown values
- It updates both the project configuration AND the `supported_DocumentType` collection
- Added sync logic after updating `supported_DocumentType` to propagate changes to other projects

**Note:** Dependency dropdowns (`jsonDropdownValueService`) don't need sync because they only update project configuration, not the `supported_DocumentType` collection.

## Sync Triggers

The sync is automatically triggered in the following scenarios:

| Trigger | API Endpoint | Description |
|---------|--------------|-------------|
| Update Document Type | `PUT /verifyme-api/v1/document-type/:documentTypeId` | Updates document type fields, description, etc. |
| Delete Document Type | `DELETE /verifyme-api/v1/document-type/:documentTypeId` | Soft-deletes a document type (sets `isDeleted: true`) |
| Upload Non-Dependency Dropdown | `POST /verifyme-api/v1/project/upload-non-dependencies-dropdown` | Updates dropdown values for non-dependency fields |

## Data Flow

### Before Implementation
```
User updates supported_DocumentType
    ↓
supported_DocumentType collection updated
    ↓
❌ Projects with embedded config remain outdated
```

### After Implementation
```
User updates supported_DocumentType
    ↓
supported_DocumentType collection updated
    ↓
✅ Sync function triggered
    ↓
✅ All projects using this document type are updated
    ↓
✅ Changes reflected across all projects
```

## Performance Considerations

1. **Async Updates**: Projects are updated in parallel using `Promise.all()` for better performance
2. **Error Handling**: Sync errors don't roll back the main update; they're logged for monitoring
3. **Query Optimization**: Uses MongoDB's `projectConfiguration._id` field for efficient querying
4. **Selective Updates**: Only updates projects that actually use the modified document type

## Logging

The implementation includes comprehensive logging:
- `INFO` level: Successful syncs, number of projects updated
- `WARN` level: No projects found to sync, or sync failures
- `ERROR` level: Sync errors with detailed error messages

Example logs:
```
INFO: Syncing document type 507f1f77bcf86cd799439011 to 5 projects
INFO: Successfully synced document type 507f1f77bcf86cd799439011 to 5 projects
```

## Testing Recommendations

To test the implementation:

1. **Create a supported document type**
   ```bash
   POST /verifyme-api/v1/document-type
   {
     "docType": "Test Document",
     "description": "Test description",
     "fieldsConfiguration": [...]
   }
   ```

2. **Create projects using this document type**
   ```bash
   POST /verifyme-api/v1/project
   {
     "name": "Test Project",
     "projectConfiguration": [{ "docType": "Test Document", ... }]
   }
   ```

3. **Update the document type**
   ```bash
   PUT /verifyme-api/v1/document-type/:documentTypeId
   {
     "description": "Updated description"
   }
   ```

4. **Verify sync**
   - Check project configuration reflects the updated description
   - Check logs for sync messages

## Files Modified

1. `backend/src/resources/v1/documentType/documentType.service.ts` - Added sync function and integration
2. `backend/src/resources/v1/project/project.service.ts` - Added sync call for non-dependency dropdowns

## Backward Compatibility

This implementation is **fully backward compatible**:
- No schema changes required
- No migration scripts needed
- Existing data remains intact
- Sync only happens going forward

## Future Enhancements

Potential improvements for future consideration:

1. **Index Addition**: Add index on `projectConfiguration._id` for faster queries
   ```javascript
   ProjectSchema.index({ 'projectConfiguration._id': 1 });
   ```

2. **Batch Sync Endpoint**: Create an admin endpoint to manually trigger sync for all document types

3. **Sync History**: Log sync operations to audit log for tracking

4. **Selective Field Sync**: Allow configuration to exclude certain fields from syncing

5. **Background Jobs**: For large number of projects, use a job queue for async processing

## Summary

✅ Changes in `supported_DocumentType` now automatically reflect in all projects  
✅ Supports update, delete, and dropdown value operations  
✅ Error handling ensures main operations succeed even if sync fails  
✅ Comprehensive logging for monitoring and debugging  
✅ No breaking changes or migrations required  




