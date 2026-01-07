import {
  createSlice,
  Slice,
  createAsyncThunk,
  PayloadAction,
} from '@reduxjs/toolkit';
import { getFile } from '../../pages/review/api';

export interface IPageDetails {
  _id: string;
  main_image: MainImage;
  preview_image: PreviewImage;
  rotation_deg: number;
  docId: string;
  fileId: string;
  pageNumber: number;
  display_order: number;
  page_edit_history: unknown;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface MainImage {
  url_path: string;
  height: string;
  width: string;
  _id: string;
}

export interface PreviewImage {
  url_path: string;
  height: string;
  width: string;
  _id: string;
}

export interface ITableRow {
  original_value: string;
  confidence: number | null;
  normalized_value: string;
  coordinates: number[];
  qc_updated_bbox: number[];
  model_bbox: number[];
  needs_review: boolean;
  pageSpecific: boolean;
  pageNumber: number;
  key: string;
  _id: string;
}

export interface ICollectionField {
  rowNumber: number;
  tableRow: ITableRow[];
  pageNumber: number;
  row_coordinates: [number[]];
}

export interface IFieldConfig {
  key: string;
  type: string;
  name: string;
  mandatory: boolean;
  hidden: boolean;
  readOnly: boolean;
  formulaDerived: boolean;
  isAIBuildIn: boolean;
  customValidation: string;
  isDeleted: boolean;
  allowAddOption: boolean;
  _id: string;
  value?: string[];
}

export interface IFieldsConfiguration {
  type: string;
  name: string;
  key: string;
  pageSpecific: boolean;
  orientation: string;
  fields: {
    [key: string]: IFieldConfig;
  };
  isDeleted: boolean;
  _id: string;
}

export interface IDependencyDropdownJsonValue {
  path: Record<string, string[]>;
  dependencydropdown_json_value_id: string;
  value: unknown;
}

export interface IDocumentFieldConfiguration {
  fieldsConfiguration: IFieldsConfiguration;
  dependencyDropdown_json_value: IDependencyDropdownJsonValue;
}

export interface IFileMetaDetails {
  pdf: string;
  filename: string;
  parent_document: string[];
  child_documents: string[];
  created_at: string;
  tags: Record<string, string>;
  status: string;
  completedAt: string;
  qcStartedTime?: string;
  qcCompletedTime?: number;
}

export interface IPagesDetails {
  doc_id: string;
  doctype_id: string;
  pages: {
    [key: string]: IPageDetails;
  };
}

export interface IAvailableDocTypes {
  doc_id: string;
  doc_type: string;
  doc_type_title: string;
}

export interface IFileDetails {
  file_meta: IFileMetaDetails;
  documenttype_configuration: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    [key: string]: any;
  };
  document_pages: IPagesDetails[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  document_field_values: Record<string, Record<string, any>>;
  document_verified: Record<string, boolean>;
  available_doc_types: Record<string, IAvailableDocTypes>;
}

export interface IReviewDocumentDetails {
  fileDetails: IFileDetails | null;
  fileFieldsError: Record<string, Record<string, unknown>>;
  loading: boolean;
  error: Error | null;
}

const initialState: IReviewDocumentDetails = {
  fileDetails: null,
  fileFieldsError: {},
  loading: true,
  error: null,
};

interface SerializedError {
  message: string;
  name: string;
  stack?: string;
}

interface IPageErrorDetails {
  error: boolean;
  errorMessage: string;
  pageId: string;
  pageNumber: string | number;
  fieldType: string;
  pageSpecific: boolean;
  key: string;
  mandatory: boolean;
  fieldFormat?: string;
  inputType?: string;
}

const constructKeysWithDocumentConfigurationForFieldsErrors = ({
  documentFieldConfiguration,
  documentPages,
}: {
  documentFieldConfiguration: Record<string, IDocumentFieldConfiguration>;
  documentPages: IPagesDetails[];
}) => {
  const fieldErrorTemplate: Record<
    string,
    Record<string, IPageErrorDetails>
  > = {};
  // console.log("Constructing Error Fields",documentPages);
  documentPages.map((item) => {
    const { doc_id, doctype_id, pages } = item;
    if (Object.keys(pages).length && doctype_id !== null) {
      fieldErrorTemplate[doc_id] = {};
      Object.values(
        documentFieldConfiguration[doctype_id]['fieldsConfiguration']
      ).map((documentTypeField) => {
        if (documentTypeField.pageSpecific) {
          if (
            documentTypeField.type === 'multipart' ||
            documentTypeField.type === 'collection'
          ) {
            Object.keys(pages).forEach((page: string) => {
              const pageNumber = pages[page]['display_order'];
              Object.keys(documentTypeField.fields).forEach(
                (document: string) => {
                  fieldErrorTemplate[doc_id][
                    `${pageNumber.toString()}@${document}`
                  ] = {
                    error: false,
                    errorMessage: '',
                    pageId: page,
                    pageNumber: pageNumber,
                    fieldType: documentTypeField.type,
                    pageSpecific: true,
                    key: `${pageNumber.toString()}@${documentTypeField.type}@${documentTypeField.key}`,
                    mandatory: documentTypeField.fields[document]['mandatory'],
                    fieldFormat:
                      documentTypeField.fields[document]['fieldFormat'],
                    inputType:
                      documentTypeField.fields[document]['type'],
                  };
                }
              );
            });
            return;
          }
          Object.keys(pages).forEach((page: string) => {
            const pageNumber = pages[page]['display_order'];
            fieldErrorTemplate[doc_id][
              `${pageNumber.toString()}@${documentTypeField.key}`
            ] = {
              error: false,
              errorMessage: '',
              pageId: page,
              pageNumber: pageNumber,
              fieldType: documentTypeField.type,
              pageSpecific: true,
              key: `${pageNumber.toString()}@${documentTypeField.type}@${documentTypeField.key}`,
              mandatory:
                documentTypeField.fields[documentTypeField.key]['mandatory'],
              fieldFormat:
                documentTypeField.fields[documentTypeField.key]['fieldFormat'],
              inputType:
                documentTypeField.fields[documentTypeField.key]['type'],
            };
          });
        } else {
          if (
            documentTypeField.type === 'multipart' ||
            documentTypeField.type === 'collection'
          ) {
            Object.keys(documentTypeField.fields).forEach(
              (document: string) => {
                fieldErrorTemplate[doc_id][`${document}`] = {
                  error: false,
                  errorMessage: '',
                  pageId: '', //changed item to ''
                  pageNumber: 1,
                  fieldType: documentTypeField.type,
                  pageSpecific: false,
                  key: `${documentTypeField.type}@${documentTypeField.key}`,
                  mandatory: documentTypeField.fields[document]['mandatory'],
                  fieldFormat:
                    documentTypeField.fields[document]['fieldFormat'],
                  inputType:
                    documentTypeField.fields[document]['type'],
                };
              }
            );
            return;
          }
          fieldErrorTemplate[doc_id][`${documentTypeField.key}`] = {
            error: false,
            errorMessage: '',
            pageId: '', //changed to item to ''
            pageNumber: 1,
            fieldType: documentTypeField.type,
            pageSpecific: false,
            key: `${documentTypeField.type}@${documentTypeField.key}`,
            mandatory:
              documentTypeField.fields[documentTypeField.key]['mandatory'],
            fieldFormat:
              documentTypeField.fields[documentTypeField.key]['fieldFormat'],
            inputType:
              documentTypeField.fields[documentTypeField.key]['type'],
          };
        }
      });
    }
  });
  // console.log("hello", fieldErrorTemplate);
  return fieldErrorTemplate;
};

function checksFieldsError({
  fileError,
  document_field_values,
}: {
  fileError: Record<string, Record<string, unknown>>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  document_field_values: Record<string, Record<string, any>>;
}) {
  const initialDocumentErrorFields = JSON.parse(JSON.stringify(fileError));

  const cleanDateValue = (val: string): string => {
    if (!val) return '';

    // Check if value has format like "DATE (06-20-2025)" or "DATE(06-20-2025)"
    const dateMatch = val.match(/DATE\s*\(([^)]+)\)/i);
    if (dateMatch) {
      return dateMatch[1].trim();
    }
    const datePrefixMatch = val.match(/^DATE\s+(.+)$/i);
    if (datePrefixMatch) {
      return datePrefixMatch[1].trim();
    }

    return val.trim();
  };
  const extractDateFormat = (fmt: string): string => {
    if (!fmt) return '';
    let cleanFormat = fmt.trim();
    const formatMatch = cleanFormat.match(/\(([^)]+)\)/);
    if (formatMatch) {
      cleanFormat = formatMatch[1];
    } else {
      cleanFormat = cleanFormat.replace(/^DATE\s*/i, '').trim();
    }

    return cleanFormat.trim();
  };

  const isValidDateByFormat = (val: string, fmt: string): boolean => {
    if (!val || !fmt) return true;
    const cleanVal = cleanDateValue(val);
    const cleanFmt = extractDateFormat(fmt);

    if (!cleanVal || !cleanFmt) return true;
    const parts = cleanVal.split(/[-/]/);
    const fparts = cleanFmt.split(/[-/]/).map((p) => p.toUpperCase());

    // must be exactly three components
    if (parts.length !== 3 || fparts.length !== 3) return false;

    // map positions of tokens
    const positions: Record<string, number> = { DD: -1, MM: -1, YYYY: -1 };
    fparts.forEach((p, i) => {
      positions[p] = i;
    });

    // all tokens must be present in the format
    if (positions.DD === -1 || positions.MM === -1 || positions.YYYY === -1) return false;

    const dayStr = parts[positions['DD']].trim();
    const monthStr = parts[positions['MM']].trim();
    const yearStr = parts[positions['YYYY']].trim();
    if (dayStr.length !== 2 || monthStr.length !== 2 || yearStr.length !== 4) return false;

    // all must be numeric
    if (!/^[0-9]{2}$/.test(dayStr) || !/^[0-9]{2}$/.test(monthStr) || !/^[0-9]{4}$/.test(yearStr)) return false;

    const day = Number(dayStr);
    const month = Number(monthStr);
    const year = Number(yearStr);

    if (isNaN(day) || isNaN(month) || isNaN(year)) return false;
    if (month < 1 || month > 12) return false;

    const d = new Date(year, month - 1, day);
    return (
      d.getFullYear() === year &&
      d.getMonth() === month - 1 &&
      d.getDate() === day
    );
  };
  // console.log("Intial Document Error Fields", initialDocumentErrorFields);
  Object.keys(initialDocumentErrorFields).forEach((document) => {
    const listOfFields = initialDocumentErrorFields[document];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const documentField: Record<string, any> = document_field_values[document];

    // console.log(documentField, fileError);

    Object.keys(listOfFields).forEach((field) => {
      const fieldError = listOfFields[field];
      const fieldkey = fieldError.pageSpecific ? field.split('@')[1] : field;
      let value: string;
      // console.log(documentField, fieldErconsror.key);
      if (fieldError.fieldType !== 'collection') {
        if (fieldError.fieldType === 'multipart') {
          value = fieldError.pageSpecific
            ? documentField[fieldError.key]['field'][field.split('@')[1]][
            'normalized_value'
            ]
            : documentField[fieldError.key]['field'][field]['normalized_value'];
        } else {
          value = fieldError.pageSpecific
            ? documentField[fieldError.key]['field']['normalized_value']
            : documentField[fieldError.key]['field']['normalized_value'];
        }
      } else {
        const tableData = fieldError.pageSpecific
          ? documentField[fieldError.key]['field']
          : documentField[fieldError.key]['field'];
        let anyRowEmpty = false;
        let anyRowInvalidDate = false;
        tableData.forEach((row: { tableRow: ITableRow[] }) => {
          const { tableRow } = row;
          if (!tableRow.length) {
            anyRowEmpty = true;
            return;
          }
          tableRow.forEach((column) => {
            if (column.key === fieldkey) {
              const colVal = (column.normalized_value || '').trim();
              if (colVal === '') {
                anyRowEmpty = true;
              } else if (fieldError.fieldFormat) {
                if (!isValidDateByFormat(colVal, fieldError.fieldFormat as string)) {
                  anyRowInvalidDate = true;
                }
              }
            }
          });
        });
        // For collections, we don't need the aggregate value; we use flags directly
        value = anyRowEmpty ? '' : 'all values';
        // Compute mandatory after scanning rows
        const checksMandatory = fieldError.mandatory ? anyRowEmpty : false;
        let errorFlag = checksMandatory;
        let errorMessage = checksMandatory ? 'mandatory' : '';
        if (!errorFlag && anyRowInvalidDate) {
          errorFlag = true;
          errorMessage = 'dateformat';
        }
        initialDocumentErrorFields[document][field] = {
          ...fieldError,
          error: errorFlag,
          errorMessage,
        };
        return;
      }
      const checksMandatory = fieldError.mandatory
        ? value === ''
          ? true
          : false
        : false;
      let errorFlag = checksMandatory;
      let errorMessage = checksMandatory ? 'mandatory' : '';

      if (!errorFlag && fieldError.fieldFormat) {
        if (value) {
          if (!isValidDateByFormat(value, fieldError.fieldFormat as string)) {
            errorFlag = true;
            errorMessage = 'dateformat';
          } else {
            errorFlag = false;
            errorMessage = '';
          }
        }
      }

      initialDocumentErrorFields[document][field] = {
        ...fieldError,
        error: errorFlag,
        errorMessage,
      };


    });
  });
  // console.log("hello", initialDocumentErrorFields);
  return initialDocumentErrorFields;
}

interface IFetchDocument {
  data: IFileDetails;
}

export const fetchDocument = createAsyncThunk<
  IFetchDocument,
  string,
  {
    rejectValue: SerializedError;
  }
>('fetchDocument', async (fileId: string, { rejectWithValue }) => {
  try {
    const res = await getFile(fileId);
    // console.log(res);
    return { data: res?.data };
  } catch (err) {
    return rejectWithValue(err as SerializedError);
  }
});//fetchDocument from the backend api

const reviewDocumentDetailsSlice: Slice<IReviewDocumentDetails> = createSlice({
  name: 'reviewDocumentDetails',
  initialState,
  reducers: {
    updateFileDetails: (state, action) => {
      state.fileDetails = action.payload;
    },
    changeDocumentTypeForDocument: (state, action) => {
      const {
        file,
        updatedDocumentFields,
        updatedDocumentPages,
        update_document_verified,
      } = action.payload;
      const updateFileFieldsError =
        constructKeysWithDocumentConfigurationForFieldsErrors({
          documentFieldConfiguration: file.documenttype_configuration,
          documentPages: updatedDocumentPages,
        });
      const updateFileErrorsWithValues = checksFieldsError({
        fileError: updateFileFieldsError,
        document_field_values: updatedDocumentFields,
      });
      state.fileDetails = {
        ...file,
        document_field_values: updatedDocumentFields,
        document_pages: updatedDocumentPages,
        document_verified: update_document_verified,
      };
      state.fileFieldsError = updateFileErrorsWithValues;
    },
    updatePageRotation: (state, action) => {
      const {
        fileDetails,
        updated_field_values,
        updated_pages,
        update_document_verified,
      } = action.payload;
      state.fileDetails = {
        ...fileDetails,
        document_field_values: updated_field_values,
        document_pages: updated_pages,
        document_verified: update_document_verified,
      };
    },
    updateFileFields: (state, action) => {
      const {
        fileDetails,
        updated_field_values,
        updated_pages,
        update_document_verified,
      } = action.payload;
      const updateFileFieldsError =
        constructKeysWithDocumentConfigurationForFieldsErrors({
          documentFieldConfiguration: fileDetails.documenttype_configuration,
          documentPages: updated_pages,
        });
      const updateFileErrorsWithValues = checksFieldsError({
        fileError: updateFileFieldsError,
        document_field_values: updated_field_values,
      });
      state.fileDetails = {
        ...fileDetails,
        document_field_values: updated_field_values,
        document_pages: updated_pages,
        document_verified: update_document_verified,
      };
      state.fileFieldsError = updateFileErrorsWithValues;
    },
    updateFileFieldDetails: (state, action) => {
      const { fieldChangedId, documentDetails, value } = action.payload;
      if (fieldChangedId.type === 'single') {
        if (fieldChangedId.pageSpecific) {
          const updateDocumentDetails = {
            ...documentDetails,
            document_field_values: {
              ...documentDetails.document_field_values,
              [fieldChangedId.documentId]: {
                ...documentDetails.document_field_values[
                fieldChangedId.documentId
                ],
                [`${fieldChangedId.pageNumber}@${fieldChangedId.type}@${fieldChangedId.fieldId}`]:
                {
                  ...documentDetails.document_field_values[
                  fieldChangedId.documentId
                  ][
                  `${fieldChangedId.pageNumber}@${fieldChangedId.type}@${fieldChangedId.fieldId}`
                  ],
                  field: {
                    ...documentDetails.document_field_values[
                      fieldChangedId.documentId
                    ][
                      `${fieldChangedId.pageNumber}@${fieldChangedId.type}@${fieldChangedId.fieldId}`
                    ].field,
                    normalized_value: value,
                  },
                },
              },
            },
          };
          const updateFileFieldsError = checksFieldsError({
            fileError: action.payload.fileFieldsError,
            document_field_values: updateDocumentDetails.document_field_values,
          });
          state.fileFieldsError = updateFileFieldsError;
          state.fileDetails = updateDocumentDetails;
          return;
        } else {
          const updateDocumentDetails = {
            ...documentDetails,
            document_field_values: {
              ...documentDetails.document_field_values,
              [fieldChangedId.documentId]: {
                ...documentDetails.document_field_values[
                fieldChangedId.documentId
                ],
                [`${fieldChangedId.type}@${fieldChangedId.fieldId}`]: {
                  ...documentDetails.document_field_values[
                  fieldChangedId.documentId
                  ][`${fieldChangedId.type}@${fieldChangedId.fieldId}`],
                  field: {
                    ...documentDetails.document_field_values[
                      fieldChangedId.documentId
                    ][`${fieldChangedId.type}@${fieldChangedId.fieldId}`].field,
                    normalized_value: value,
                  },
                },
              },
            },
          };
          const updateFileFieldsError = checksFieldsError({
            fileError: action.payload.fileFieldsError,
            document_field_values: updateDocumentDetails.document_field_values,
          });
          state.fileFieldsError = updateFileFieldsError;
          state.fileDetails = updateDocumentDetails;
          return;
        }
      }
      if (fieldChangedId.type === 'multipart') {
        if (fieldChangedId.pageSpecific) {
          const { multipartFieldId } = fieldChangedId;
          const updateDocumentDetails = {
            ...documentDetails,
            document_field_values: {
              ...documentDetails.document_field_values,
              [fieldChangedId.documentId]: {
                ...documentDetails.document_field_values[
                fieldChangedId.documentId
                ],
                [`${fieldChangedId.pageNumber}@${fieldChangedId.type}@${multipartFieldId}`]:
                {
                  ...documentDetails.document_field_values[
                  fieldChangedId.documentId
                  ][
                  `${fieldChangedId.pageNumber}@${fieldChangedId.type}@${multipartFieldId}`
                  ],
                  field: {
                    ...documentDetails.document_field_values[
                      fieldChangedId.documentId
                    ][
                      `${fieldChangedId.pageNumber}@${fieldChangedId.type}@${multipartFieldId}`
                    ].field,
                    [fieldChangedId.fieldId.key]: {
                      ...documentDetails.document_field_values[
                        fieldChangedId.documentId
                      ][
                        `${fieldChangedId.pageNumber}@${fieldChangedId.type}@${multipartFieldId}`
                      ].field[`${fieldChangedId.fieldId.key}`],
                      normalized_value: value,
                    },
                  },
                },
              },
            },
          };
          const updateFileFieldsError = checksFieldsError({
            fileError: action.payload.fileFieldsError,
            document_field_values: updateDocumentDetails.document_field_values,
          });
          state.fileFieldsError = updateFileFieldsError;
          state.fileDetails = updateDocumentDetails;
          return;
        } else {
          const { multipartFieldId } = fieldChangedId;
          const updateDocumentDetails = {
            ...documentDetails,
            document_field_values: {
              ...documentDetails.document_field_values,
              [fieldChangedId.documentId]: {
                ...documentDetails.document_field_values[
                fieldChangedId.documentId
                ],
                [`${fieldChangedId.type}@${multipartFieldId}`]: {
                  ...documentDetails.document_field_values[
                  fieldChangedId.documentId
                  ][`${fieldChangedId.type}@${multipartFieldId}`],
                  field: {
                    ...documentDetails.document_field_values[
                      fieldChangedId.documentId
                    ][`${fieldChangedId.type}@${multipartFieldId}`].field,
                    [fieldChangedId.fieldId.key]: {
                      ...documentDetails.document_field_values[
                        fieldChangedId.documentId
                      ][`${fieldChangedId.type}@${multipartFieldId}`].field[
                      `${fieldChangedId.fieldId.key}`
                      ],
                      normalized_value: value,
                    },
                  },
                },
              },
            },
          };
          const updateFileFieldsError = checksFieldsError({
            fileError: action.payload.fileFieldsError,
            document_field_values: updateDocumentDetails.document_field_values,
          });
          state.fileFieldsError = updateFileFieldsError;
          state.fileDetails = updateDocumentDetails;
          return;
        }
      }
      if (fieldChangedId.type === 'collection') {
        const getTableDetails = fieldChangedId.pageSpecific
          ? documentDetails.document_field_values[fieldChangedId.documentId][
            `${fieldChangedId.pageNumber}@${fieldChangedId.type}@${fieldChangedId.collectionId}`
          ].field
          : documentDetails.document_field_values[fieldChangedId.documentId][
            `${fieldChangedId.type}@${fieldChangedId.collectionId}`
          ].field;
        const updateTableDetails = getTableDetails.map(
          (rowData: ICollectionField, row: number) => {
            if (row === fieldChangedId.rowIndex) {
              const updateColumnIndex = rowData.tableRow.map((columnData) => {
                if (columnData.key === fieldChangedId.columnIndex) {
                  return { ...columnData, normalized_value: value };
                }
                return columnData;
              });
              return { ...rowData, tableRow: updateColumnIndex };
            }
            return rowData;
          }
        );
        if (fieldChangedId.pageSpecific) {
          const updateDocumentDetails = {
            ...documentDetails,
            document_field_values: {
              ...documentDetails.document_field_values,
              [fieldChangedId.documentId]: {
                ...documentDetails.document_field_values[
                fieldChangedId.documentId
                ],
                [`${fieldChangedId.pageNumber}@${fieldChangedId.type}@${fieldChangedId.collectionId}`]:
                {
                  ...documentDetails.document_field_values[
                  fieldChangedId.documentId
                  ][
                  `${fieldChangedId.pageNumber}@${fieldChangedId.type}@${fieldChangedId.collectionId}`
                  ],
                  field: updateTableDetails,
                },
              },
            },
          };
          const updateFileFieldsError = checksFieldsError({
            fileError: action.payload.fileFieldsError,
            document_field_values: updateDocumentDetails.document_field_values,
          });
          state.fileFieldsError = updateFileFieldsError;
          state.fileDetails = updateDocumentDetails;
        } else {
          const updateDocumentDetails = {
            ...documentDetails,
            document_field_values: {
              ...documentDetails.document_field_values,
              [fieldChangedId.documentId]: {
                ...documentDetails.document_field_values[
                fieldChangedId.documentId
                ],
                [`${fieldChangedId.type}@${fieldChangedId.collectionId}`]: {
                  ...documentDetails.document_field_values[
                  fieldChangedId.documentId
                  ][`${fieldChangedId.type}@${fieldChangedId.collectionId}`],
                  field: updateTableDetails,
                },
              },
            },
          };
          const updateFileFieldsError = checksFieldsError({
            fileError: action.payload.fileFieldsError,
            document_field_values: updateDocumentDetails.document_field_values,
          });
          state.fileFieldsError = updateFileFieldsError;
          state.fileDetails = updateDocumentDetails;
        }
      }
    },
    updateFieldBoundingBox: (state, action) => {
      const {
        focusFieldDetails,
        selectedPageDetails,
        documentDetails,
        boundingBoxUpdate,
      } = action.payload;
      const { selecteddocumentId } = selectedPageDetails;
      const {
        focusGroupKey,
        focusElementKey,
        focusElementType,
        focusElementRow,
      } = focusFieldDetails;
      if (focusElementType === 'single') {
        state.fileDetails = {
          ...documentDetails,
          document_field_values: {
            ...documentDetails.document_field_values,
            [selecteddocumentId]: {
              ...documentDetails.document_field_values[selecteddocumentId],
              [focusGroupKey]: {
                ...documentDetails.document_field_values[selecteddocumentId][
                focusGroupKey
                ],
                field: {
                  ...documentDetails.document_field_values[selecteddocumentId][
                    focusGroupKey
                  ].field,
                  qc_updated_bbox: boundingBoxUpdate,
                },
              },
            },
          },
        };
      }
      if (focusElementType === 'multipart') {
        const updateDocumentDetails = {
          ...documentDetails,
          document_field_values: {
            ...documentDetails.document_field_values,
            [selecteddocumentId]: {
              ...documentDetails.document_field_values[selecteddocumentId],
              [focusGroupKey]: {
                ...documentDetails.document_field_values[selecteddocumentId][
                focusGroupKey
                ],
                field: {
                  ...documentDetails.document_field_values[selecteddocumentId][
                    focusGroupKey
                  ].field,
                  [focusElementKey]: {
                    ...documentDetails.document_field_values[
                      selecteddocumentId
                    ][focusGroupKey].field[focusElementKey],
                    qc_updated_bbox: boundingBoxUpdate,
                  },
                },
              },
            },
          },
        };
        state.fileDetails = updateDocumentDetails;
      }
      if (focusElementType === 'collection-row') {
        const fieldRow = documentDetails.document_field_values[
          selecteddocumentId
        ][focusGroupKey].field.map((item: ICollectionField, index: number) => {
          if (index === focusElementRow) {
            return { ...item, row_coordinates: [boundingBoxUpdate] };
          }
          return item;
        });
        const updateRowCoordinates = {
          ...documentDetails,
          document_field_values: {
            ...documentDetails.document_field_values,
            [selecteddocumentId]: {
              ...documentDetails.document_field_values[selecteddocumentId],
              [focusGroupKey]: {
                ...documentDetails.document_field_values[selecteddocumentId][
                focusGroupKey
                ],
                field: fieldRow,
              },
            },
          },
        };
        state.fileDetails = updateRowCoordinates;
      }
      if (focusElementType === 'collection-column') {
        const fieldRowColumnUpdate = documentDetails.document_field_values[
          selecteddocumentId
        ][focusGroupKey].field.map((item: ICollectionField, index: number) => {
          if (index === focusElementRow) {
            const updatedColumnValue = item.tableRow.map((column) => {
              if (column.key === focusElementKey) {
                return { ...column, qc_updated_bbox: boundingBoxUpdate };
              }
              return column;
            });
            return { ...item, tableRow: updatedColumnValue };
          }
          return item;
        });
        const updateRowCoordinates = {
          ...documentDetails,
          document_field_values: {
            ...documentDetails.document_field_values,
            [selecteddocumentId]: {
              ...documentDetails.document_field_values[selecteddocumentId],
              [focusGroupKey]: {
                ...documentDetails.document_field_values[selecteddocumentId][
                focusGroupKey
                ],
                field: fieldRowColumnUpdate,
              },
            },
          },
        };
        state.fileDetails = updateRowCoordinates;
      }
    },
    updateNewDropdownOption: (state, action) => {
      if (action.payload.type === 'nonDependencydropdownOption') {
        const {
          documentDetails,
          documentId,
          fieldKey,
          fieldName,
          options,
          newOptions,
        } = action.payload.payload;

        const updatedFieldKey =
          fieldKey.split('@').length == 2
            ? `${fieldKey.split('@')[1]}`
            : `${fieldKey.split('@')[2]}@${fieldName}`;

        const updatedNonDependencyDropdown = {
          ...documentDetails,
          documenttype_configuration: {
            ...documentDetails.documenttype_configuration,
            [documentId]: {
              ...documentDetails.documenttype_configuration[documentId],
              nonDependencyDropdown: {
                ...documentDetails.documenttype_configuration[documentId]
                  .nonDependencyDropdown,
                [updatedFieldKey]: [
                  ...(documentDetails.documenttype_configuration[documentId]
                    ?.nonDependencyDropdown?.[updatedFieldKey] || []),
                  newOptions,
                ],
              },
            },
          },
        };

        const updatedNewOptions = {
          ...documentDetails,
          documenttype_configuration: {
            ...documentDetails.documenttype_configuration,
            [documentId]: {
              ...documentDetails.documenttype_configuration[documentId],
              fieldsConfiguration: {
                ...documentDetails.documenttype_configuration[documentId][
                'fieldsConfiguration'
                ],
                [`${fieldKey}`]: {
                  ...documentDetails.documenttype_configuration[documentId][
                  'fieldsConfiguration'
                  ][`${fieldKey}`],
                  fields: {
                    ...documentDetails.documenttype_configuration[documentId][
                    'fieldsConfiguration'
                    ][`${fieldKey}`]['fields'],
                    [`${fieldName}`]: {
                      ...documentDetails.documenttype_configuration[documentId][
                      'fieldsConfiguration'
                      ][`${fieldKey}`]['fields'][fieldName],
                      value: options,
                    },
                  },
                },
              },
              ['nonDependencyDropdown']:
                updatedNonDependencyDropdown.documenttype_configuration[
                documentId
                ]['nonDependencyDropdown'],
            },
          },
        };
        state.fileDetails = updatedNewOptions;
      } else {
        const { documentDetails, documentId, newValue } =
          action.payload.payload;
        const updatedDependencyDropdownValue = {
          ...documentDetails,
          documenttype_configuration: {
            ...documentDetails.documenttype_configuration,
            [documentId]: {
              ...documentDetails.documenttype_configuration[documentId],
              dependencyDropdown_json_value: {
                ...documentDetails.documenttype_configuration[documentId][
                'dependencyDropdown_json_value'
                ],
                value: newValue,
              },
            },
          },
        };
        state.fileDetails = updatedDependencyDropdownValue;
      }
    },
    updateVerifyDocument: (state, action) => {
      const { updateFileDetails } = action.payload;
      state.fileDetails = updateFileDetails;
    },
    updatePages: (state, action) => {
      const { updateFile } = action.payload;
      const updateFileFieldsError =
        constructKeysWithDocumentConfigurationForFieldsErrors({
          documentFieldConfiguration: updateFile.documenttype_configuration,
          documentPages: updateFile.document_pages,
        });
      // console.log(updateFileFieldsError);
      const updateFileErrorsWithValues = checksFieldsError({
        fileError: updateFileFieldsError,
        document_field_values: updateFile.document_field_values,
      });
      // console.log('update', updateFileErrorsWithValues);
      state.fileDetails = updateFile;
      state.fileFieldsError = updateFileErrorsWithValues;
    },
    updateCollectionRow: (state, action) => {
      const { fieldChangedId, documentDetails, value, mode } = action.payload;
      const getTableDetails = fieldChangedId.pageSpecific
        ? documentDetails.document_field_values[fieldChangedId.documentId][
          `${fieldChangedId.pageNumber}@${fieldChangedId.type}@${fieldChangedId.collectionId}`
        ].field
        : documentDetails.document_field_values[fieldChangedId.documentId][
          `${fieldChangedId.type}@${fieldChangedId.collectionId}`
        ].field;
      const updatedTableDetails =
        mode === 'delete' ? value : [...getTableDetails, value];
      const updateDocumentDetails = fieldChangedId.pageSpecific
        ? {
          ...documentDetails,
          document_field_values: {
            ...documentDetails.document_field_values,
            [fieldChangedId.documentId]: {
              ...documentDetails.document_field_values[
              fieldChangedId.documentId
              ],
              [`${fieldChangedId.pageNumber}@${fieldChangedId.type}@${fieldChangedId.collectionId}`]:
              {
                ...documentDetails.document_field_values[
                fieldChangedId.documentId
                ][
                `${fieldChangedId.pageNumber}@${fieldChangedId.type}@${fieldChangedId.collectionId}`
                ],
                field: updatedTableDetails,
              },
            },
          },
        }
        : {
          ...documentDetails,
          document_field_values: {
            ...documentDetails.document_field_values,
            [fieldChangedId.documentId]: {
              ...documentDetails.document_field_values[
              fieldChangedId.documentId
              ],
              [`${fieldChangedId.type}@${fieldChangedId.collectionId}`]: {
                ...documentDetails.document_field_values[
                fieldChangedId.documentId
                ][`${fieldChangedId.type}@${fieldChangedId.collectionId}`],
                field: updatedTableDetails,
              },
            },
          },
        };
      state.fileDetails = updateDocumentDetails;
    },
    updateToInitialState: (state) => {
      state.fileDetails = null;
      state.loading = true;
      state.fileFieldsError = {};
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchDocument.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(
      fetchDocument.fulfilled,
      (state, action: PayloadAction<IFetchDocument>) => {
        const { data } = action.payload;
        const initalFileError =
          constructKeysWithDocumentConfigurationForFieldsErrors({
            documentFieldConfiguration: data.documenttype_configuration,
            documentPages: data.document_pages,
          });
        const getFieldsErrors = checksFieldsError({
          fileError: initalFileError,
          document_field_values: data.document_field_values,
        });
        state.fileFieldsError = getFieldsErrors;
        state.fileDetails = action.payload.data;
        state.loading = false;
      }
    );
    builder.addCase(fetchDocument.rejected, (state, action) => {
      state.loading = true;
      state.error = action.payload || null;
    });
  },
});

export { reviewDocumentDetailsSlice };
export const {
  updateFileDetails,
  updateFileFieldDetails,
  updateFieldBoundingBox,
  updateNewDropdownOption,
  updateToInitialState,
  updateCollectionRow,
  updateVerifyDocument,
  updatePages,
  updateFileFields,
  updatePageRotation,
  changeDocumentTypeForDocument,
} = reviewDocumentDetailsSlice.actions;
export default reviewDocumentDetailsSlice.reducer;