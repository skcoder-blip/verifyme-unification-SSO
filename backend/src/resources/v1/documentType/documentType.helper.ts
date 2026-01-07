/* eslint-disable @typescript-eslint/no-explicit-any */
import { IFields } from './documentType.model';
import {
  IDocumentTypeSupportDoc,
  IFieldsConfiguration,
} from './documentType.model';

function getChanges(
  prevData: IDocumentTypeSupportDoc,
  updatedData: IDocumentTypeSupportDoc
) {
  const changes: Record<string, any> = {};

  // Compare simple fields
  if (prevData.docType !== updatedData.docType) {
    changes.docType = { from: prevData.docType, to: updatedData.docType };
  }
  if (prevData.description !== updatedData.description) {
    changes.description = {
      from: prevData.description,
      to: updatedData.description,
    };
  }

  // Compare fieldsConfiguration array
  const prevFieldsConfig = prevData.fieldsConfiguration || [];
  const updatedFieldsConfig = updatedData.fieldsConfiguration || [];

  const fieldConfigChanges = compareFieldsConfiguration(
    prevFieldsConfig,
    updatedFieldsConfig
  );
  if (fieldConfigChanges.length > 0) {
    changes.fieldsConfiguration = fieldConfigChanges;
  }

  return changes;
}

// Helper function to compare the fieldsConfiguration arrays
function compareFieldsConfiguration(
  prevFieldsConfig: IFieldsConfiguration[],
  updatedFieldsConfig: IFieldsConfiguration[]
) {
  const changes: any[] = [];
  // Loop through previous configuration
  prevFieldsConfig.forEach((prevField, index) => {
    const updatedField = updatedFieldsConfig[index];
    // If field types or basic properties have changed
    const fieldChange: Record<string, any> = {};
    if (!updatedField) {
      fieldChange.removed = { from: prevField };
    } else {
      if (prevField.type !== updatedField.type) {
        fieldChange.type = { from: prevField.type, to: updatedField.type };
      }
      if (prevField.name !== updatedField.name) {
        fieldChange.name = { from: prevField.name, to: updatedField.name };
      }
      if (prevField.key !== updatedField.key) {
        fieldChange.key = { from: prevField.key, to: updatedField.key };
      }
      // Compare the fields within each configuration
      const innerFieldChanges = compareFields(
        prevField.fields,
        updatedField.fields
      );
      if (innerFieldChanges.length > 0) {
        fieldChange.fields = innerFieldChanges;
      }
    }

    if (Object.keys(fieldChange).length > 0) {
      changes.push({ index, changes: fieldChange });
    }
  });

  // Check if there are any new fields in the updatedFieldsConfig
  if (updatedFieldsConfig.length > prevFieldsConfig.length) {
    updatedFieldsConfig.slice(prevFieldsConfig.length).forEach((newField) => {
      changes.push({ added: newField });
    });
  }

  return changes;
}

// Helper function to compare individual fields within the fields array
function compareFields(prevFields: IFields[], updatedFields: IFields[]) {
  const changes: any[] = [];

  prevFields.forEach((prevField, index) => {
    const updatedField = updatedFields[index];

    const fieldChange: Record<string, any> = {};

    if (!updatedField) {
      fieldChange.removed = { from: prevField };
    } else {
      if (prevField.name !== updatedField.name) {
        fieldChange.name = { from: prevField.name, to: updatedField.name };
      }
      if (prevField.type !== updatedField.type) {
        fieldChange.type = { from: prevField.type, to: updatedField.type };
      }
      // Compare additional properties of fields
      if (prevField.mandatory !== updatedField.mandatory) {
        fieldChange.mandatory = {
          from: prevField.mandatory,
          to: updatedField.mandatory,
        };
      }

      if (prevField.isAIBuildIn !== updatedField.isAIBuildIn) {
        fieldChange.isAIBuildIn = {
          from: prevField.isAIBuildIn,
          to: updatedField.isAIBuildIn,
        };
      }

      if (prevField.hidden !== updatedField.hidden) {
        fieldChange.hidden = {
          from: prevField.hidden,
          to: updatedField.hidden,
        };
      }
      if (prevField.readOnly !== updatedField.readOnly) {
        fieldChange.readOnly = {
          from: prevField.readOnly,
          to: updatedField.readOnly,
        };
      }
    }

    if (Object.keys(fieldChange).length > 0) {
      changes.push({ index, changes: fieldChange });
    }
  });

  // Check for newly added fields
  if (updatedFields.length > prevFields.length) {
    updatedFields.slice(prevFields.length).forEach((newField) => {
      changes.push({ added: newField });
    });
  }

  return changes;
}

export { getChanges };
