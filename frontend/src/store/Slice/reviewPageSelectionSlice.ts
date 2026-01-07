import { createSlice, Slice } from '@reduxjs/toolkit';
import { ITableRow } from './reviewDocumentDetailsSlice';

export interface IReviewPageSelection {
  currentPage: number;
  selecteddocumentId: string;
  documentTypeName: string;
  selectedDocumentTypeId: string;
  selectedPageId: string;
  fieldOnFocus: Record<string, unknown>;
  fileFieldsError: Record<string, Record<string, unknown>>;
  collectionOpened: Record<string, boolean>;
}

const initialState: IReviewPageSelection = {
  currentPage: 1,
  selecteddocumentId: '',
  selectedDocumentTypeId: '',
  selectedPageId: '',
  documentTypeName: '',
  fieldOnFocus: {},
  fileFieldsError: {},
  collectionOpened: {},
};

const reviewPageSelectionSlice: Slice<IReviewPageSelection> = createSlice({
  name: 'reviewPageSelection',
  initialState,
  reducers: {
    update: (state, action) => {
      state.currentPage = action.payload.index;
      state.selecteddocumentId = action.payload.docId;
      state.selectedPageId = action.payload.pageId;
      state.selectedDocumentTypeId = action.payload.documentTypeId;
      state.collectionOpened = action.payload.collectionOpened;
      state.documentTypeName = action.payload.documentTypeName;
      state.fieldOnFocus = action.payload.fieldFocus;
    },
    updateFileFieldsError: (state, action) => {
      state.fileFieldsError = action.payload.fileFieldsError;
    },
    updateSelectDocumentId: (state, action) => {
      const {
        documentId,
        documentTypeId,
        docType,
        pageId,
        currentPage,
        collectionOpened,
      } = action.payload;
      state.selecteddocumentId = documentId;
      state.documentTypeName = docType;
      state.selectedDocumentTypeId = documentTypeId;
      state.selectedPageId = pageId;
      state.currentPage = currentPage;
      state.collectionOpened = collectionOpened;
    },
    updateCollectionOpen: (state, action) => {
      state.collectionOpened = action.payload.collectionOpened;
    },
    updateFieldFocus: (state, action) => {
      const {
        documentDetails,
        fieldFocus,
        multipartField,
        focusFieldDocumentTypeId,
        focusFieldDocumentId,
        focusFieldPageSpecific,
      } = action.payload;
      const fieldOnFocus =
        documentDetails.document_field_values[state.selecteddocumentId][
        fieldFocus
        ];
      if (fieldOnFocus.type === 'single') {
        if (fieldOnFocus.pageNumber !== 0) {
          state.currentPage = fieldOnFocus.pageNumber;
        }
        state.fieldOnFocus = {
          ...fieldOnFocus.field,
          type: 'single',
          focusGroupKey: fieldFocus,
          focusElementKey: '',
          focusElementRow: 0,
          focusElementType: 'single',
          focusFieldDocumentTypeId: focusFieldDocumentTypeId,
          focusFieldDocumentId: focusFieldDocumentId,
          focusFieldPageSpecific: focusFieldPageSpecific,
        };
      }
      if (fieldOnFocus.type === 'multipart') {
        const fieldInMultipart = fieldOnFocus.field[multipartField];
        if (fieldInMultipart.pageNumber !== 0) {
          state.currentPage = fieldInMultipart.pageNumber;
        }
        state.fieldOnFocus = {
          ...fieldInMultipart,
          multipart_key: fieldOnFocus.key,
          multipart_id: fieldOnFocus.id,
          type: 'multipart',
          focusGroupKey: fieldFocus,
          focusElementKey: multipartField,
          focusElementRow: 0,
          focusElementType: 'multipart',
          focusFieldDocumentTypeId: focusFieldDocumentTypeId,
          focusFieldDocumentId: focusFieldDocumentId,
          focusFieldPageSpecific: focusFieldPageSpecific,
        };
      }
      if (fieldOnFocus.type === 'collection') {
        const rowIndex = multipartField.split('@')[1];
        if (multipartField.split('@')[0] === 'row') {
          const fieldInCollection = fieldOnFocus.field[rowIndex];
          if (fieldInCollection.pageNumber !== 0) {
            state.currentPage = fieldInCollection.pageNumber;
          }
          state.fieldOnFocus = {
            ...fieldInCollection,
            collection_key: fieldOnFocus.key,
            collection_id: fieldOnFocus.id,
            type: 'collection-row',
            focusGroupKey: fieldFocus,
            focusElementKey: '',
            focusElementRow: parseInt(rowIndex),
            focusElementType: 'collection-row',
            focusFieldDocumentTypeId: focusFieldDocumentTypeId,
            focusFieldDocumentId: focusFieldDocumentId,
            focusFieldPageSpecific: focusFieldPageSpecific,
          };
        } else {
          const columnName = multipartField.split('@')[2];
          // const fieldInCollection = fieldOnFocus.field[rowIndex];
          const fieldInCollectionColumn = fieldOnFocus.field[
            rowIndex
          ].tableRow.filter(
            (column: ITableRow) => column.key === columnName
          )[0];
          if (fieldInCollectionColumn.pageNumber !== 0) {
            state.currentPage = fieldInCollectionColumn.pageNumber;
          }
          state.fieldOnFocus = {
            ...fieldInCollectionColumn,
            collection_key: fieldOnFocus.key,
            collection_id: fieldOnFocus.id,
            type: 'collection-column',
            focusGroupKey: fieldFocus,
            focusElementKey: columnName,
            focusElementRow: parseInt(rowIndex),
            focusElementType: 'collection-column',
            focusFieldDocumentTypeId: focusFieldDocumentTypeId,
            focusFieldDocumentId: focusFieldDocumentId,
            focusFieldPageSpecific: focusFieldPageSpecific,
          };
        }
      }
    },
    updateInitialPageState: (state) => {
      state.currentPage = 1;
      state.selecteddocumentId = '';
      state.selectedDocumentTypeId = '';
      state.selectedPageId = '';
      state.documentTypeName = '';
      state.fieldOnFocus = {};
      state.fileFieldsError = {};
      state.collectionOpened = {};
    },
  },
});

export { reviewPageSelectionSlice };
export const {
  update,
  updateSelectDocumentId,
  updateFieldFocus,
  updateFileFieldsError,
  updateCollectionOpen,
  updateInitialPageState,
} = reviewPageSelectionSlice.actions;
export default reviewPageSelectionSlice.reducer;