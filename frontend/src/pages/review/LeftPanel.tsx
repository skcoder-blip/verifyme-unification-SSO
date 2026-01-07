/* eslint-disable @typescript-eslint/no-explicit-any */
import { Typography, Menu, MenuItem, IconButton } from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { AppDispatch } from '../../store/store';
import { useDispatch } from 'react-redux';
import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Modal from '@mui/material/Modal';
import { themeConfig } from '../../theme';
import { Button } from '../../components/atom/button';
import Filter from '../../components/atom/filter/Filter';

import DocumentPreview from '../../components/molecules/DocumentPreview/DocumentPreview';
import { update } from '../../store/Slice/reviewPageSelectionSlice';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  horizontalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import { v4 as uuidv4 } from 'uuid';
import { makeStyles } from '@mui/styles';
import {
  changeDocumentTypeForDocument,
  IPageDetails,
  updateFileFields,
  updatePageRotation,
  updatePages,
} from '../../store/Slice/reviewDocumentDetailsSlice';
import ConfirmModalPopup from './components/ConfirmModalPopup';

interface IdocumentConfiguration {
  dependencyDropdown_json_value: Record<string, any>;
  fieldsConfiguration: Record<string, any>;
}

const useStyles = makeStyles({
  rootContainer: {
    marginBottom: '10rem',
  },
  headerContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    margin: '1rem',
  },
  documentActionPagesContainer: {
    display: 'flex',
    flexWrap: 'wrap', // Allows items to wrap to the next row
    gap: '20px', // Adds spacing between items
    padding: '1rem',
    minHeight: '200px', // Ensures proper alignment even when empty
    justifyContent: 'flex-start', // Align items to the start of the container
  },
  unclassifiedDocumentPagesContainer: {
    display: 'flex',
    flexWrap: 'wrap', // Allows items to wrap to the next row
    gap: '20px', // Adds spacing between items
    padding: '1rem',
    minHeight: '200px', // Ensures proper alignment even when empty
    justifyContent: 'flex-start', // Align items to the start of the container
  },
  pagesViewContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  documentActionpagesView: {
    width: '100px',
    height: '150px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    cursor: 'grab',
  },
  pagesView: {
    marginTop: '1rem',
  },
});

const SortablePage = ({
  id,
  parent,
  children,
  disableDragandDrop,
}: {
  id: string;
  parent: string;
  children: React.ReactNode;
  disableDragandDrop: boolean;
}) => {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({
      id,
      data: { parent },
      disabled: disableDragandDrop,
    });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {children}
    </div>
  );
};

const getOptions = (availableDocumentTypes: Record<string, any>) => {
  const options: { label: string; id: string }[] = [];
  Object.keys(availableDocumentTypes).map((document) => {
    options.push({
      label: availableDocumentTypes[document].doc_type_title,
      id: document,
    });
  });
  return options;
};

const templateDocument = (
  documentConfiguration: IdocumentConfiguration,
  documentId: string,
  pagesCountForPageSpecific: number,
  documentPageNumberStart: number,
  restoreDocument: boolean
) => {
  const changeDocumentIdToClassifiedId = restoreDocument
    ? documentId
    : `changed@${documentId.split('@')[1]}`;
  const createDocumentFieldValues: Record<string, any> = {};
  Object.keys(documentConfiguration.fieldsConfiguration).map((fields) => {
    const fieldDetails = documentConfiguration.fieldsConfiguration[fields];
    const fieldIdGenerate = uuidv4();
    let fieldsGenerate: any = {};
    const collectionFieldGenerate = [];
    if (fieldDetails.type === 'single') {
      fieldsGenerate = {
        key: fieldDetails.key,
        original_value: '',
        confidence: null,
        normalized_value: '',
        coordinates: [],
        qc_updated_bbox: [],
        model_bbox: [],
        needs_review: false,
        pageNumber: 1,
        efficiency: 0,
      };
    }
    if (fieldDetails.type === 'multipart') {
      Object.keys(fieldDetails.fields).forEach((multipartField) => {
        fieldsGenerate[multipartField] = {
          key: multipartField,
          original_value: '',
          confidence: null,
          normalized_value: '',
          coordinates: [],
          qc_updated_bbox: [],
          model_bbox: [],
          needs_review: false,
          pageNumber: 1,
          efficiency: 0,
        };
      });
    }
    if (fieldDetails.type === 'collection') {
      const columnData: any = [];
      Object.keys(fieldDetails.fields).forEach((collectionField: any) => {
        columnData.push({
          key: collectionField,
          original_value: '',
          confidence: null,
          normalized_value: '',
          coordinates: [],
          qc_updated_bbox: [],
          model_bbox: [],
          needs_review: false,
          pageNumber: 1,
          efficiency: 0,
        });
      });
      collectionFieldGenerate.push({
        rowNumber: 1,
        tableRow: columnData,
        pageNumber: 1,
        row_coordinates: [],
      });
    }

    if (fieldDetails.type === 'collection') {
      if (fieldDetails.pageSpecific) {
        for (
          let i = documentPageNumberStart;
          i < documentPageNumberStart + pagesCountForPageSpecific;
          i++
        ) {
          createDocumentFieldValues[
            fieldDetails.pageSpecific
              ? `${i}@${fieldDetails.type}@${fieldDetails.key}`
              : `${fieldDetails.type}@${fieldDetails.key}`
          ] = {
            id: fieldIdGenerate,
            type: fieldDetails.type,
            docId: changeDocumentIdToClassifiedId,
            pageId: '',
            key: fieldDetails.key,
            pageNumber: i,
            pageSpecific: fieldDetails.pageSpecific,
            field: collectionFieldGenerate,
            isDeleted: false,
          };
        }
      } else {
        createDocumentFieldValues[`${fieldDetails.type}@${fieldDetails.key}`] =
          {
            id: fieldIdGenerate,
            type: fieldDetails.type,
            docId: changeDocumentIdToClassifiedId,
            pageId: '',
            key: fieldDetails.key,
            pageNumber: 1,
            pageSpecific: fieldDetails.pageSpecific,
            field: collectionFieldGenerate,
            isDeleted: false,
          };
      }
    } else {
      if (fieldDetails.pageSpecific) {
        for (
          let i = documentPageNumberStart;
          i < documentPageNumberStart + pagesCountForPageSpecific;
          i++
        ) {
          createDocumentFieldValues[
            fieldDetails.pageSpecific
              ? `${i}@${fieldDetails.type}@${fieldDetails.key}`
              : `${fieldDetails.type}@${fieldDetails.key}`
          ] = {
            id: fieldIdGenerate,
            type: fieldDetails.type,
            docId: changeDocumentIdToClassifiedId,
            pageId: '',
            key: fieldDetails.key,
            pageNumber: i,
            pageSpecific: fieldDetails.pageSpecific,
            field: fieldsGenerate,
            isDeleted: false,
          };
        }
      } else {
        createDocumentFieldValues[`${fieldDetails.type}@${fieldDetails.key}`] =
          {
            id: fieldIdGenerate,
            type: fieldDetails.type,
            docId: changeDocumentIdToClassifiedId,
            pageId: '',
            key: fieldDetails.key,
            pageNumber: 1,
            pageSpecific: fieldDetails.pageSpecific,
            field: fieldsGenerate,
            isDeleted: false,
          };
      }
    }
  });
  return createDocumentFieldValues;
};

function templateDocumentFieldsForOnlyPageSpecific({
  document_configuration,
  docId,
  pageNumber,
  pageId,
}: {
  document_configuration: any;
  pageNumber: number;
  docId: string;
  pageId: string;
}) {
  const createDocumentFieldValues: Record<string, any> = {};
  document_configuration.map((fields: any) => {
    const fieldDetails = fields;
    const fieldIdGenerate = uuidv4();
    let fieldsGenerate: any = {};
    const collectionFieldGenerate = [];
    if (fieldDetails.type === 'single') {
      fieldsGenerate = {
        key: fieldDetails.key,
        original_value: '',
        confidence: null,
        normalized_value: '',
        coordinates: [],
        qc_updated_bbox: [],
        model_bbox: [],
        needs_review: false,
        pageNumber: pageNumber,
        efficiency: 0,
      };
    }
    if (fieldDetails.type === 'multipart') {
      Object.keys(fieldDetails.fields).forEach((multipartField) => {
        fieldsGenerate[multipartField] = {
          key: multipartField,
          original_value: '',
          confidence: null,
          normalized_value: '',
          coordinates: [],
          qc_updated_bbox: [],
          model_bbox: [],
          needs_review: false,
          pageNumber: pageNumber,
          efficiency: 0,
        };
      });
    }
    if (fieldDetails.type === 'collection') {
      const columnData: any = [];
      Object.keys(fieldDetails.fields).forEach((collectionField: any) => {
        columnData.push({
          key: collectionField,
          original_value: '',
          confidence: null,
          normalized_value: '',
          coordinates: [],
          qc_updated_bbox: [],
          model_bbox: [],
          needs_review: false,
          pageNumber: pageNumber,
          efficiency: 0,
        });
      });
      collectionFieldGenerate.push({
        rowNumber: 1,
        tableRow: columnData,
        pageNumber: pageNumber,
        row_coordinates: [],
      });
    }

    if (fieldDetails.type === 'collection') {
      createDocumentFieldValues[
        fieldDetails.pageSpecific
          ? `${pageNumber}@${fieldDetails.type}@${fieldDetails.key}`
          : `${fieldDetails.type}@${fieldDetails.key}`
      ] = {
        id: fieldIdGenerate,
        type: fieldDetails.type,
        docId: docId,
        pageId: pageId,
        key: fieldDetails.key,
        pageNumber: pageNumber,
        pageSpecific: fieldDetails.pageSpecific,
        field: collectionFieldGenerate,
        isDeleted: false,
      };
    } else {
      createDocumentFieldValues[
        fieldDetails.pageSpecific
          ? `${pageNumber}@${fieldDetails.type}@${fieldDetails.key}`
          : `${fieldDetails.type}@${fieldDetails.key}`
      ] = {
        id: fieldIdGenerate,
        type: fieldDetails.type,
        docId: docId,
        pageId: pageId,
        key: fieldDetails.key,
        pageNumber: pageNumber,
        pageSpecific: fieldDetails.pageSpecific,
        field: fieldsGenerate,
        isDeleted: false,
      };
    }
  });

  return createDocumentFieldValues;
}

function reAssignDisplayNumberBasedOnDocument(document_pages: any) {
  let displayNumber = 1;
  const sortDisplayNumber = document_pages.map((item: any) => {
    const { pages } = item;
    const updateDisplayOrder: Record<string, any> = {};
    Object.keys(pages).forEach((page) => {
      updateDisplayOrder[page] = {
        ...pages[page],
        display_order: displayNumber,
      };
      displayNumber = displayNumber + 1;
    });
    return { ...item, pages: updateDisplayOrder };
  });
  return sortDisplayNumber;
}

function createDocumentfieldswithkey({
  documentfields,
}: {
  documentfields: any;
}) {
  const createDocumentFields: any = {};

  documentfields.forEach((field: any) => {
    if (field.pageSpecific) {
      if (field.type === 'single') {
        createDocumentFields[`${field.pageNumber}@single@${field.key}`] = field;
      }
      if (field.type === 'multipart') {
        createDocumentFields[`${field.pageNumber}@multipart@${field.key}`] =
          field;
      }
      if (field.type === 'collection') {
        createDocumentFields[`${field.pageNumber}@collection@${field.key}`] =
          field;
      }
    } else {
      if (field.type === 'single') {
        createDocumentFields[`single@${field.key}`] = field;
      }
      if (field.type === 'multipart') {
        createDocumentFields[`multipart@${field.key}`] = field;
      }
      if (field.type === 'collection') {
        createDocumentFields[`collection@${field.key}`] = field;
      }
    }
  });

  return createDocumentFields;
}

// function assignPageNumberToDocumentFields({
//   field,
//   assignPageNumber,
// }: {
//   field: any;
//   assignPageNumber: number;
// }) {
//   if (field.type === 'single') {
//     return {
//       ...field,
//       pageNumber: assignPageNumber,
//     };
//   }
//   if (field.type === 'multipart') {
//     const updateMultipartFields: any = {};
//     Object.keys(field.field).forEach((fieldkey) => {
//       updateMultipartFields[fieldkey] = {
//         ...field.field[fieldkey],
//         pageNumber: assignPageNumber,
//       };
//     });
//     return {
//       ...field,
//       field: updateMultipartFields,
//     };
//   }
//   if (field.type === 'collection') {
//     return field;
//   }
// }

const LeftPanel = ({
  fileDetailsFromStore,
  selectedPage,
  leftPanelCollapsed,
  setLeftPanelCollapsed,
}: any) => {
  const styles = useStyles();
  const dispatch = useDispatch<AppDispatch>();
  const [buckets, setBuckets] = useState<any>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const [documentMenuAnchorEl, setDocumentMenuAnchorEl] =
    useState<null | HTMLElement>(null);
  const documentMenuOpen = Boolean(documentMenuAnchorEl);
  const [userSelectedPages, setUserSelectedPages] = useState<any>({});
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(
    null
  );
  const [selectedDocumentTypeId, setSelectedDocumentTypeId] = useState<
    string | null
  >(null);
  const [
    userSelectedDocumentTypeForChangingDocumentType,
    setUserSelectedDocumentTypeForChangingDocumentType,
  ] = useState('');
  const [changeDocumentTypeModalOpen, setChangeDocumentTypeModalOpen] =
    useState<boolean>(false);
  const [openConfirmModalPopup, setOpenConfirmModalPopup] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  useEffect(() => {
    setBuckets(fileDetailsFromStore.fileDetails.document_pages);
  }, [fileDetailsFromStore]);

  const handlePageSelectionChange = (
    index: number,
    docId: string,
    pageId: string,
    documentTypeId: string
  ) => {
    const documentTypeName =
      documentTypeId !== '' && documentTypeId !== null
        ? fileDetailsFromStore.fileDetails.available_doc_types[documentTypeId]
            .doc_type
        : '';
    const collectionItemsWithOpenBooleanValue: any = {};
    let updateFieldFocus: any = {};
    if (documentTypeName !== '') {
      // eslint-disable-next-line prettier/prettier
      Object.keys(
        fileDetailsFromStore.fileDetails.documenttype_configuration[
          documentTypeId
        ].fieldsConfiguration
      )
        .filter((field) => field.split('@')[1] === 'collection')
        .forEach((item) => {
          collectionItemsWithOpenBooleanValue[item] = false;
        });
    }
    // console.log('details', selectedPage);
    const focusElement = selectedPage.fieldOnFocus;
    if (
      focusElement.focusFieldDocumentTypeId === '' ||
      focusElement.focusFieldDocumentTypeId !== documentTypeId ||
      focusElement.focusFieldDocumentId !== docId
    ) {
      updateFieldFocus = {};
    } else {
      if (focusElement.focusFieldPageSpecific) {
        const splitFocusGroupkey = focusElement.focusGroupKey.split('@');
        const updateFocusGroupkey = `${index}@${splitFocusGroupkey[1]}@${splitFocusGroupkey[2]}`;
        let fieldFocus = {};
        if (
          focusElement.focusElementType === 'single' ||
          focusElement.focusElementType === 'multipart'
        ) {
          if (focusElement.focusElementType === 'single') {
            fieldFocus =
              fileDetailsFromStore.fileDetails.document_field_values[docId][
                updateFocusGroupkey
              ]['field'];
          } else {
            fieldFocus =
              fileDetailsFromStore.fileDetails.document_field_values[docId][
                updateFocusGroupkey
              ]['field'][focusElement.focusElementKey];
          }
        }
        updateFieldFocus = {
          ...fieldFocus,
          focusGroupKey: updateFocusGroupkey,
          focusElementKey: focusElement.focusElementKey,
          focusElementRow: focusElement.focusElementRow,
          focusElementType: focusElement.focusElementType,
          focusFieldDocumentTypeId: focusElement.focusFieldDocumentTypeId,
          focusFieldDocumentId: focusElement.focusFieldDocumentId,
          focusFieldPageSpecific: focusElement.focusFieldPageSpecific,
        };
      } else {
        updateFieldFocus = {};
      }
    }
    dispatch(
      update({
        index,
        docId,
        pageId,
        documentTypeId,
        documentTypeName,
        collectionOpened: collectionItemsWithOpenBooleanValue,
        fieldFocus: updateFieldFocus,
      })
    );
  };

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleDocumentMenu = (event: React.MouseEvent<HTMLElement>) => {
    const selectedDocumentId = event.currentTarget.getAttribute('data-doc-id');
    setSelectedDocumentId(selectedDocumentId);
    const filterDocument =
      fileDetailsFromStore.fileDetails.document_pages.filter(
        (doc: any) => doc.doc_id === selectedDocumentId
      )[0];
    setSelectedDocumentTypeId(filterDocument.doctype_id);
    setDocumentMenuAnchorEl(event.currentTarget);
  };

  const handleDocumentClose = () => {
    setDocumentMenuAnchorEl(null);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleRotation = (value: string) => {
    if (Object.keys(userSelectedPages).length) {
      const updateDocument =
        fileDetailsFromStore.fileDetails.document_pages.map((document: any) => {
          const documentId = document.doc_id;
          if (Object.keys(userSelectedPages).includes(documentId)) {
            const listOfSelectedPages = userSelectedPages[documentId];
            const updatePageRotation: Record<string, any> = {};
            Object.keys(document.pages).forEach((page) => {
              if (listOfSelectedPages.includes(page)) {
                let existingRotationDeg = document.pages[page]['rotation_deg'];
                if (value === 'clockwise') {
                  existingRotationDeg =
                    existingRotationDeg === 360 ? 90 : existingRotationDeg + 90;
                }
                if (value === 'anticlockwise') {
                  existingRotationDeg =
                    existingRotationDeg === 0 ? 270 : existingRotationDeg - 90;
                }
                updatePageRotation[page] = {
                  ...document.pages[page],
                  rotation_deg: existingRotationDeg,
                };
                return;
              }
              updatePageRotation[page] = document.pages[page];
            });
            return { ...document, pages: updatePageRotation };
          }
          return document;
        });
      dispatch(
        updatePageRotation({
          fileDetails: fileDetailsFromStore.fileDetails,
          updated_field_values:
            fileDetailsFromStore.fileDetails.document_field_values,
          updated_pages: updateDocument,
          update_document_verified:
            fileDetailsFromStore.fileDetails.document_verified,
        })
      );
    } else {
      const updateDocument =
        fileDetailsFromStore.fileDetails.document_pages.map((document: any) => {
          const documentId = document.doc_id;
          if (selectedPage.selecteddocumentId === documentId) {
            const updatePageRotation: Record<string, any> = {};
            Object.keys(document.pages).forEach((page) => {
              if (selectedPage.selectedPageId === page) {
                let existingRotationDeg = document.pages[page]['rotation_deg'];
                if (value === 'clockwise') {
                  existingRotationDeg =
                    existingRotationDeg === 360 ? 90 : existingRotationDeg + 90;
                }
                if (value === 'anticlockwise') {
                  existingRotationDeg =
                    existingRotationDeg === 0 ? 270 : existingRotationDeg - 90;
                }
                updatePageRotation[page] = {
                  ...document.pages[page],
                  rotation_deg: existingRotationDeg,
                };
                return;
              }
              updatePageRotation[page] = document.pages[page];
            });
            return { ...document, pages: updatePageRotation };
          }
          return document;
        });
      dispatch(
        updatePageRotation({
          fileDetails: fileDetailsFromStore.fileDetails,
          updated_field_values:
            fileDetailsFromStore.fileDetails.document_field_values,
          updated_pages: updateDocument,
          update_document_verified:
            fileDetailsFromStore.fileDetails.document_verified,
        })
      );
    }
  };

  const handleDragEnd = (event: any) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const sourceDocId = active.data.current?.parent;
    const targetDocId = over.data.current?.parent;

    // Reorder pages within the same bucket
    if (sourceDocId === targetDocId) {
      let oldIndex: number;
      let newIndex: number;
      const updatedBuckets = buckets.map((bucket: any) => {
        if (bucket.doc_id === sourceDocId) {
          const pages = Object.keys(bucket.pages);
          oldIndex = pages.indexOf(active.id);
          newIndex = pages.indexOf(over.id);

          const reorderedPages = arrayMove(pages, oldIndex, newIndex).reduce(
            (acc: any, pageId) => {
              acc[pageId] = bucket.pages[pageId];
              return acc;
            },
            {}
          );

          return { ...bucket, pages: reorderedPages };
        }
        return bucket;
      });
      const assignDisplayNumber =
        reAssignDisplayNumberBasedOnDocument(updatedBuckets);

      const documentFields =
        fileDetailsFromStore.fileDetails.document_field_values;
      const getTargetedDocumentFields = documentFields[targetDocId];

      const shufflePageNumbers: any[] = [];
      Object.values(getTargetedDocumentFields).forEach((field: any) => {
        if (field.pageSpecific) {
          if (
            field.pageNumber === oldIndex + 1 ||
            field.pageNumber === newIndex + 1
          ) {
            if (field.type === 'single') {
              shufflePageNumbers.push({
                ...field,
                pageNumber:
                  field.pageNumber === oldIndex + 1
                    ? newIndex + 1
                    : oldIndex + 1,
              });
            }
            if (field.type === 'multipart') {
              const tempMultipart: any = {};
              Object.keys(field.field).forEach((item) => {
                const multipartField = field.field[item];
                tempMultipart[item] = {
                  ...multipartField,
                  pageNumber:
                    multipartField.pageNumber === oldIndex + 1
                      ? newIndex + 1
                      : oldIndex + 1,
                };
              });
              shufflePageNumbers.push({
                ...field,
                field: tempMultipart,
                pageNumber:
                  field.pageNumber === oldIndex + 1
                    ? newIndex + 1
                    : oldIndex + 1,
              });
            }
            if (field.type === 'collection') {
              // logic for collection
              shufflePageNumbers.push(field);
            }
          } else {
            shufflePageNumbers.push(field);
          }
        } else {
          if (field.type === 'single') {
            if (
              field.pageNumber === oldIndex + 1 ||
              field.pageNumber === newIndex + 1
            ) {
              shufflePageNumbers.push({
                ...field,
                pageNumber:
                  field.pageNumber === oldIndex + 1
                    ? newIndex + 1
                    : oldIndex + 1,
              });
            } else {
              shufflePageNumbers.push(field);
            }
          }
          if (field.type === 'multipart') {
            const sumOfPageNumber: string[] = [];
            const tempFields: any = {};
            Object.keys(field.field).forEach((fieldkey) => {
              const getMultipartField = field.field[fieldkey];
              if (
                getMultipartField.pageNumber === oldIndex + 1 ||
                getMultipartField.pageNumber === newIndex + 1
              ) {
                const newPageNumber =
                  getMultipartField.pageNumber === oldIndex + 1
                    ? newIndex + 1
                    : oldIndex + 1;
                sumOfPageNumber.push(newPageNumber.toString());
                tempFields[fieldkey] = {
                  ...getMultipartField,
                  pageNumber: newPageNumber,
                };
              } else {
                sumOfPageNumber.push(getMultipartField.pageNumber.toString());
                tempFields[fieldkey] = getMultipartField;
              }
            });
            shufflePageNumbers.push({
              ...field,
              field: tempFields,
              pageNumber: Array.from(new Set(sumOfPageNumber)).join('+'),
            });
          }
          if (field.type === 'collection') {
            // logic for collection
            shufflePageNumbers.push(field);
          }
        }
      });

      const createDocumentFields: any = {};

      shufflePageNumbers.forEach((field) => {
        if (field.pageSpecific) {
          if (field.type === 'single') {
            createDocumentFields[`${field.pageNumber}@single@${field.key}`] =
              field;
          }
          if (field.type === 'multipart') {
            createDocumentFields[`${field.pageNumber}@multipart@${field.key}`] =
              field;
          }
          if (field.type === 'collection') {
            createDocumentFields[
              `${field.pageNumber}@collection@${field.key}`
            ] = field;
          }
        } else {
          if (field.type === 'single') {
            createDocumentFields[`single@${field.key}`] = field;
          }
          if (field.type === 'multipart') {
            createDocumentFields[`multipart@${field.key}`] = field;
          }
          if (field.type === 'collection') {
            createDocumentFields[`collection@${field.key}`] = field;
          }
        }
      });

      const updateFileDetails = {
        ...fileDetailsFromStore,
        fileDetails: {
          ...fileDetailsFromStore['fileDetails'],
          document_pages: assignDisplayNumber,
          // document_field_values: {
          //   ...documentFields,
          //   [targetDocId]: createDocumentFields,
          // },
        },
      };

      dispatch(updatePages({ updateFile: updateFileDetails.fileDetails }));
    } else {
      // Move pages across buckets
      let sourcePage: any = null;
      let targetDocIdIndex: number = 0;
      let sourceDocIdIndex: number = 0;
      let sourcePageIndex = 0;
      let sourcePageTotalIndex = 0;

      const updatedBuckets = buckets.map((bucket: any, index: number) => {
        if (bucket.doc_id === sourceDocId) {
          sourceDocIdIndex = index;
          sourcePage = bucket.pages[active.id];
          sourcePageIndex = Object.keys(bucket.pages).indexOf(active.id);
          sourcePageTotalIndex = Object.keys(bucket.pages).length - 1;
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { [active.id]: _, ...remainingPages } = bucket.pages;
          return { ...bucket, pages: remainingPages };
        }

        return bucket;
      });

      const addedPageToBuckets = updatedBuckets.map(
        (bucket: any, index: number) => {
          if (bucket.doc_id === targetDocId && sourcePage) {
            targetDocIdIndex = index;
            return {
              ...bucket,
              pages: {
                ...bucket.pages,
                [active.id]: { ...sourcePage, docId: targetDocId },
              },
            };
          }
          return bucket;
        }
      );

      const updateDocument: any[] =
        reAssignDisplayNumberBasedOnDocument(addedPageToBuckets);

      const getDocumentFields =
        fileDetailsFromStore.fileDetails.document_field_values;
      const updateDocumentFields: any = {};

      Object.keys(getDocumentFields).forEach((document: any, index) => {
        if (sourceDocIdIndex <= index || index <= targetDocIdIndex) {
          // identify the movement from up to down or down to up
          if (sourceDocIdIndex < targetDocIdIndex) {
            //for movement up to down
            if (document === sourceDocId) {
              const fieldsarray = Object.values(getDocumentFields[document]);
              const checksLastPage =
                sourcePageIndex === sourcePageTotalIndex ? true : false;
              const updatedFieldsarray: any[] = [];
              fieldsarray.forEach((item: any) => {
                if (item.pageSpecific) {
                  if (item.type === 'single') {
                    updatedFieldsarray.push({
                      ...item,
                      pageNumber:
                        item.pageNumber === sourcePage.display_order
                          ? 0
                          : checksLastPage
                            ? item.pageNumber
                            : item.pageNumber - 1,
                      isDeleted:
                        item.pageNumber === sourcePage.display_order
                          ? true
                          : false,
                    });
                  }
                  if (item.type === 'multipart') {
                    const updateMultipartFields: any = {};
                    Object.keys(item.field).forEach((field) => {
                      updateMultipartFields[field] = {
                        ...item.field[field],
                        pageNumber:
                          item.pageNumber === sourcePage.display_order
                            ? 0
                            : checksLastPage
                              ? item.field[field].pageNumber
                              : item.field[field].pageNumber - 1,
                      };
                    });
                    updatedFieldsarray.push({
                      ...item,
                      field: updateMultipartFields,
                      pageNumber:
                        item.pageNumber === sourcePage.display_order
                          ? 0
                          : checksLastPage
                            ? item.pageNumber
                            : item.pageNumber - 1,
                      isDeleted:
                        item.pageNumber === sourcePage.display_order
                          ? true
                          : false,
                    });
                  }
                  if (item.type === 'collection') {
                    const updateRowDetails: any[] = [];
                    item.field.forEach((row: any) => {
                      const columnFieldsUpdate: any[] = [];
                      const reducePageNumber =
                        row.pageNumber === sourcePage.display_order
                          ? 0
                          : checksLastPage
                            ? row.pageNumber
                            : row.pageNumber - 1;
                      row.tableRow.forEach((column: any) => {
                        columnFieldsUpdate.push({
                          ...column,
                          pageNumber: reducePageNumber,
                        });
                      });
                      updateRowDetails.push({
                        ...row,
                        tableRow: columnFieldsUpdate,
                        pageNumber: reducePageNumber,
                      });
                    });
                    updatedFieldsarray.push({
                      ...item,
                      field: updateRowDetails,
                      pageNumber:
                        item.pageNumber === sourcePage.display_order
                          ? 0
                          : checksLastPage
                            ? item.pageNumber
                            : item.pageNumber - 1,
                    });
                  }
                } else {
                  if (item.type === 'single') {
                    updatedFieldsarray.push({
                      ...item,
                      pageNumber:
                        item.pageNumber === sourcePage.display_order
                          ? 0
                          : checksLastPage
                            ? item.pageNumber
                            : item.pageNumber - 1,
                      isDeleted:
                        item.pageNumber === sourcePage.display_order
                          ? true
                          : false,
                    });
                  }
                  if (item.type === 'multipart') {
                    const multipartFields: any = {};
                    const sumOfPageNumber: string[] = [];
                    Object.keys(item.field).forEach((key) => {
                      item.field[key].pageNumber === sourcePage.display_order
                        ? ''
                        : checksLastPage
                          ? sumOfPageNumber.push(
                              item.field[key].pageNumber.toString()
                            )
                          : sumOfPageNumber.push(
                              (item.field[key].pageNumber - 1).toString()
                            ),
                        (multipartFields[key] = {
                          ...item.field[key],
                          pageNumber:
                            item.pageNumber === sourcePage.display_order
                              ? 0
                              : checksLastPage
                                ? item.field[key].pageNumber
                                : item.field[key].pageNumber - 1,
                        });
                    });
                    updatedFieldsarray.push({
                      ...item,
                      field: multipartFields,
                      pageNumber: Array.from(new Set(sumOfPageNumber)).join(
                        '+'
                      ),
                    });
                  }
                  if (item.type === 'collection') {
                    const updateRowDetails: any[] = [];
                    const sumOfPageNumber: string[] = [];
                    item.field.forEach((row: any) => {
                      const columnFieldsUpdate: any[] = [];
                      const rowPageNumber =
                        row.pageNumber === sourcePage.display_order
                          ? 0
                          : checksLastPage
                            ? row.pageNumber
                            : row.pageNumber - 1;
                      row.tableRow.forEach((column: any) => {
                        columnFieldsUpdate.push({
                          ...column,
                          pageNumber: rowPageNumber,
                        });
                      });
                      updateRowDetails.push({
                        ...row,
                        tableRow: columnFieldsUpdate,
                        pageNumber: rowPageNumber,
                      });
                      sumOfPageNumber.push(rowPageNumber.toString());
                    });
                    updatedFieldsarray.push({
                      ...item,
                      field: updateRowDetails,
                      pageNumber: Array.from(new Set(sumOfPageNumber)).join(
                        '+'
                      ),
                    });
                  }
                }
              });
              updateDocumentFields[document] = createDocumentfieldswithkey({
                documentfields: updatedFieldsarray,
              });
            }
            if (document === targetDocId) {
              const filterTargedDocId = updateDocument.filter(
                (document) => document.doc_id === targetDocId
              )[0];
              const fieldsarray = Object.values(getDocumentFields[document]);
              const updatedFieldsarray: any[] = [];
              fieldsarray.forEach((item: any) => {
                if (item.pageSpecific) {
                  if (item.type === 'single') {
                    updatedFieldsarray.push({
                      ...item,
                      pageNumber:
                        item.pageNumber === sourcePage.display_order
                          ? 0
                          : item.pageNumber - 1,
                      isDeleted:
                        item.pageNumber === sourcePage.display_order
                          ? true
                          : false,
                    });
                  }
                  if (item.type === 'multipart') {
                    const updateMultipartFields: any = {};
                    Object.keys(item.field).forEach((field) => {
                      updateMultipartFields[field] = {
                        ...item.field[field],
                        pageNumber:
                          item.pageNumber === sourcePage.display_order
                            ? 0
                            : item.field[field].pageNumber - 1,
                      };
                    });
                    updatedFieldsarray.push({
                      ...item,
                      field: updateMultipartFields,
                      pageNumber:
                        item.pageNumber === sourcePage.display_order
                          ? 0
                          : item.pageNumber - 1,
                      isDeleted:
                        item.pageNumber === sourcePage.display_order
                          ? true
                          : false,
                    });
                  }
                  if (item.type === 'collection') {
                    const updateRowDetails: any[] = [];
                    item.field.forEach((row: any) => {
                      const columnFieldsUpdate: any[] = [];
                      const reducePageNumber = row.pageNumber - 1;
                      row.tableRow.forEach((column: any) => {
                        columnFieldsUpdate.push({
                          ...column,
                          pageNumber: reducePageNumber,
                        });
                      });
                      updateRowDetails.push({
                        ...row,
                        tableRow: columnFieldsUpdate,
                        pageNumber: reducePageNumber,
                      });
                    });
                    updatedFieldsarray.push({
                      ...item,
                      field: updateRowDetails,
                      pageNumber: item.pageNumber - 1,
                    });
                  }
                } else {
                  if (item.type === 'single') {
                    updatedFieldsarray.push({
                      ...item,
                      pageNumber:
                        item.pageNumber === sourcePage.display_order
                          ? 0
                          : item.pageNumber - 1,
                      isDeleted:
                        item.pageNumber === sourcePage.display_order
                          ? true
                          : false,
                    });
                  }
                  if (item.type === 'multipart') {
                    const multipartFields: any = {};
                    const sumOfPageNumber: string[] = [];
                    Object.keys(item.field).forEach((key) => {
                      sumOfPageNumber.push(
                        (item.field[key].pageNumber - 1).toString()
                      ),
                        (multipartFields[key] = {
                          ...item.field[key],
                          pageNumber: item.field[key].pageNumber - 1,
                        });
                    });
                    updatedFieldsarray.push({
                      ...item,
                      field: multipartFields,
                      pageNumber: Array.from(new Set(sumOfPageNumber)).join(
                        '+'
                      ),
                    });
                  }
                  if (item.type === 'collection') {
                    const updateRowDetails: any[] = [];
                    const sumOfPageNumber: string[] = [];
                    item.field.forEach((row: any) => {
                      const columnFieldsUpdate: any[] = [];
                      const rowPageNumber = row.pageNumber - 1;
                      row.tableRow.forEach((column: any) => {
                        columnFieldsUpdate.push({
                          ...column,
                          pageNumber: rowPageNumber,
                        });
                      });
                      updateRowDetails.push({
                        ...row,
                        tableRow: columnFieldsUpdate,
                        pageNumber: rowPageNumber,
                      });
                      sumOfPageNumber.push(rowPageNumber.toString());
                    });
                    updatedFieldsarray.push({
                      ...item,
                      field: updateRowDetails,
                      pageNumber: Array.from(new Set(sumOfPageNumber)).join(
                        '+'
                      ),
                    });
                  }
                }
              });
              const addExtraPageField =
                templateDocumentFieldsForOnlyPageSpecific({
                  document_configuration: Object.values(
                    fileDetailsFromStore.fileDetails.documenttype_configuration[
                      filterTargedDocId.doctype_id
                    ]['fieldsConfiguration']
                  ).filter((document: any) => document.pageSpecific),
                  docId: targetDocId,
                  pageNumber:
                    filterTargedDocId.pages[sourcePage._id].display_order,
                  pageId: sourcePage._id,
                });
              Object.values(addExtraPageField).forEach((field) => {
                updatedFieldsarray.push(field);
              });
              updateDocumentFields[document] = createDocumentfieldswithkey({
                documentfields: updatedFieldsarray,
              });
            }
            if (document !== targetDocId && document !== sourceDocId) {
              updateDocumentFields[document] = getDocumentFields[document];
            }
          } else {
            if (document === sourceDocId) {
              const fieldsarray = Object.values(getDocumentFields[document]);
              const checksLastPage =
                sourcePageIndex === sourcePageTotalIndex ? true : false;
              const updatedFieldsarray: any[] = [];
              fieldsarray.forEach((item: any) => {
                if (item.pageSpecific) {
                  if (item.type === 'single') {
                    updatedFieldsarray.push({
                      ...item,
                      pageNumber:
                        item.pageNumber === sourcePage.display_order
                          ? 0
                          : checksLastPage
                            ? item.pageNumber + 1
                            : item.pageNumber - 1,
                      isDeleted:
                        item.pageNumber === sourcePage.display_order
                          ? true
                          : false,
                    });
                  }
                  if (item.type === 'multipart') {
                    const updateMultipartFields: any = {};
                    Object.keys(item.field).forEach((field) => {
                      updateMultipartFields[field] = {
                        ...item.field[field],
                        pageNumber:
                          item.pageNumber === sourcePage.display_order
                            ? 0
                            : checksLastPage
                              ? item.field[field].pageNumber + 1
                              : item.field[field].pageNumber - 1,
                      };
                    });
                    updatedFieldsarray.push({
                      ...item,
                      field: updateMultipartFields,
                      pageNumber:
                        item.pageNumber === sourcePage.display_order
                          ? 0
                          : checksLastPage
                            ? item.pageNumber + 1
                            : item.pageNumber - 1,
                      isDeleted:
                        item.pageNumber === sourcePage.display_order
                          ? true
                          : false,
                    });
                  }
                  if (item.type === 'collection') {
                    const updateRowDetails: any[] = [];
                    item.field.forEach((row: any) => {
                      const columnFieldsUpdate: any[] = [];
                      const reducePageNumber =
                        row.pageNumber === sourcePage.display_order
                          ? 0
                          : checksLastPage
                            ? row.pageNumber + 1
                            : row.pageNumber - 1;
                      row.tableRow.forEach((column: any) => {
                        columnFieldsUpdate.push({
                          ...column,
                          pageNumber: reducePageNumber,
                        });
                      });
                      updateRowDetails.push({
                        ...row,
                        tableRow: columnFieldsUpdate,
                        pageNumber: reducePageNumber,
                      });
                    });
                    updatedFieldsarray.push({
                      ...item,
                      field: updateRowDetails,
                      pageNumber:
                        item.pageNumber === sourcePage.display_order
                          ? 0
                          : checksLastPage
                            ? item.pageNumber + 1
                            : item.pageNumber - 1,
                    });
                  }
                } else {
                  if (item.type === 'single') {
                    updatedFieldsarray.push({
                      ...item,
                      pageNumber:
                        item.pageNumber === sourcePage.display_order
                          ? 0
                          : checksLastPage
                            ? item.pageNumber + 1
                            : item.pageNumber - 1,
                      isDeleted:
                        item.pageNumber === sourcePage.display_order
                          ? true
                          : false,
                    });
                  }
                  if (item.type === 'multipart') {
                    const multipartFields: any = {};
                    const sumOfPageNumber: string[] = [];
                    Object.keys(item.field).forEach((key) => {
                      item.field[key].pageNumber === sourcePage.display_order
                        ? ''
                        : checksLastPage
                          ? sumOfPageNumber.push(
                              (item.field[key].pageNumber + 1).toString()
                            )
                          : sumOfPageNumber.push(
                              (item.field[key].pageNumber - 1).toString()
                            ),
                        (multipartFields[key] = {
                          ...item.field[key],
                          pageNumber:
                            item.pageNumber === sourcePage.display_order
                              ? 0
                              : checksLastPage
                                ? item.field[key].pageNumber + 1
                                : item.field[key].pageNumber - 1,
                        });
                    });
                    updatedFieldsarray.push({
                      ...item,
                      field: multipartFields,
                      pageNumber: Array.from(new Set(sumOfPageNumber)).join(
                        '+'
                      ),
                    });
                  }
                  if (item.type === 'collection') {
                    const updateRowDetails: any[] = [];
                    const sumOfPageNumber: string[] = [];
                    item.field.forEach((row: any) => {
                      const columnFieldsUpdate: any[] = [];
                      const rowPageNumber =
                        row.pageNumber === sourcePage.display_order
                          ? 0
                          : checksLastPage
                            ? row.pageNumber + 1
                            : row.pageNumber - 1;
                      row.tableRow.forEach((column: any) => {
                        columnFieldsUpdate.push({
                          ...column,
                          pageNumber: rowPageNumber,
                        });
                      });
                      updateRowDetails.push({
                        ...row,
                        tableRow: columnFieldsUpdate,
                        pageNumber: rowPageNumber,
                      });
                      sumOfPageNumber.push(rowPageNumber.toString());
                    });
                    updatedFieldsarray.push({
                      ...item,
                      field: updateRowDetails,
                      pageNumber: Array.from(new Set(sumOfPageNumber)).join(
                        '+'
                      ),
                    });
                  }
                }
              });
              updateDocumentFields[document] = createDocumentfieldswithkey({
                documentfields: updatedFieldsarray,
              });
            }
            if (document === targetDocId) {
              const filterTargedDocId = updateDocument.filter(
                (document) => document.doc_id === targetDocId
              )[0];
              const fieldsarray = Object.values(getDocumentFields[document]);
              // const updatedFieldsarray: any[] = [];
              // fieldsarray.forEach((item: any) => {
              //   if (item.pageSpecific) {
              //     if (item.type === 'single') {
              //       updatedFieldsarray.push({
              //         ...item,
              //         pageNumber:
              //           item.pageNumber === sourcePage.display_order
              //             ? 0
              //             : item.pageNumber - 1,
              //         isDeleted:
              //           item.pageNumber === sourcePage.display_order
              //             ? true
              //             : false,
              //       });
              //     }
              //     if (item.type === 'multipart') {
              //       const updateMultipartFields: any = {};
              //       Object.keys(item.field).forEach((field) => {
              //         updateMultipartFields[field] = {
              //           ...item.field[field],
              //           pageNumber:
              //             item.pageNumber === sourcePage.display_order
              //               ? 0
              //               : item.field[field].pageNumber - 1,
              //         };
              //       });
              //       updatedFieldsarray.push({
              //         ...item,
              //         field: updateMultipartFields,
              //         pageNumber:
              //           item.pageNumber === sourcePage.display_order
              //             ? 0
              //             : item.pageNumber - 1,
              //         isDeleted:
              //           item.pageNumber === sourcePage.display_order
              //             ? true
              //             : false,
              //       });
              //     }
              //     if (item.type === 'collection') {
              //       const updateRowDetails: any[] = [];
              //       item.field.forEach((row: any) => {
              //         const columnFieldsUpdate: any[] = [];
              //         const reducePageNumber = row.pageNumber - 1;
              //         row.tableRow.forEach((column: any) => {
              //           columnFieldsUpdate.push({
              //             ...column,
              //             pageNumber: reducePageNumber,
              //           });
              //         });
              //         updateRowDetails.push({
              //           ...row,
              //           tableRow: columnFieldsUpdate,
              //           pageNumber: reducePageNumber,
              //         });
              //       });
              //       updatedFieldsarray.push({
              //         ...item,
              //         field: updateRowDetails,
              //         pageNumber: item.pageNumber - 1,
              //       });
              //     }
              //   } else {
              //     if (item.type === 'single') {
              //       updatedFieldsarray.push({
              //         ...item,
              //         pageNumber:
              //           item.pageNumber === sourcePage.display_order
              //             ? 0
              //             : item.pageNumber - 1,
              //         isDeleted:
              //           item.pageNumber === sourcePage.display_order
              //             ? true
              //             : false,
              //       });
              //     }
              //     if (item.type === 'multipart') {
              //       const multipartFields: any = {};
              //       const sumOfPageNumber: string[] = [];
              //       Object.keys(item.field).forEach((key) => {
              //         sumOfPageNumber.push(
              //           (item.field[key].pageNumber - 1).toString()
              //         ),
              //           (multipartFields[key] = {
              //             ...item.field[key],
              //             pageNumber: item.field[key].pageNumber - 1,
              //           });
              //       });
              //       updatedFieldsarray.push({
              //         ...item,
              //         field: multipartFields,
              //         pageNumber: Array.from(new Set(sumOfPageNumber)).join(
              //           '+'
              //         ),
              //       });
              //     }
              //     if (item.type === 'collection') {
              //       const updateRowDetails: any[] = [];
              //       const sumOfPageNumber: string[] = [];
              //       item.field.forEach((row: any) => {
              //         const columnFieldsUpdate: any[] = [];
              //         const rowPageNumber = row.pageNumber - 1;
              //         row.tableRow.forEach((column: any) => {
              //           columnFieldsUpdate.push({
              //             ...column,
              //             pageNumber: rowPageNumber,
              //           });
              //         });
              //         updateRowDetails.push({
              //           ...row,
              //           tableRow: columnFieldsUpdate,
              //           pageNumber: rowPageNumber,
              //         });
              //         sumOfPageNumber.push(rowPageNumber.toString());
              //       });
              //       updatedFieldsarray.push({
              //         ...item,
              //         field: updateRowDetails,
              //         pageNumber: Array.from(new Set(sumOfPageNumber)).join(
              //           '+'
              //         ),
              //       });
              //     }
              //   }
              // });
              const addExtraPageField =
                templateDocumentFieldsForOnlyPageSpecific({
                  document_configuration: Object.values(
                    fileDetailsFromStore.fileDetails.documenttype_configuration[
                      filterTargedDocId.doctype_id
                    ]['fieldsConfiguration']
                  ).filter((document: any) => document.pageSpecific),
                  docId: targetDocId,
                  pageNumber:
                    filterTargedDocId.pages[sourcePage._id].display_order,
                  pageId: sourcePage._id,
                });
              Object.values(addExtraPageField).forEach((field) => {
                fieldsarray.push(field);
              });
              updateDocumentFields[document] = createDocumentfieldswithkey({
                documentfields: fieldsarray,
              });
            }
            if (document !== targetDocId && document !== sourceDocId) {
              updateDocumentFields[document] = getDocumentFields[document];
            }
          }
        } else {
          updateDocumentFields[document] = getDocumentFields[document];
        }
      });

      // console.log(updateDocumentFields);

      const updateFileDetails = {
        ...fileDetailsFromStore,
        fileDetails: {
          ...fileDetailsFromStore['fileDetails'],
          document_pages: updateDocument,
          document_field_values: updateDocumentFields,
        },
      };

      dispatch(updatePages({ updateFile: updateFileDetails.fileDetails }));
    }
  };

  const removePagesFromDocument = () => {
    const removedPages: Record<string, any> = {};
    const unclassified = {
      doc_id: `unclassified@${uuidv4()}`,
      doctype_id: '',
      pages: removedPages,
      isDeleted: false,
    };
    const removePages = buckets.map((document: any) => {
      const { pages, doc_id } = document;
      if (!Object.keys(userSelectedPages).length) return;
      if (userSelectedPages[`${doc_id}`]) {
        const updatedPages: Record<string, any> = {};
        Object.keys(pages).forEach((item: any) => {
          const pagesList: string[] = userSelectedPages[`${doc_id}`];
          if (!pagesList.includes(item)) {
            updatedPages[item] = pages[item];
            return;
          }
          removedPages[item] = { ...pages[item], docId: unclassified.doc_id };
        });
        return {
          ...document,
          pages: updatedPages,
        };
      }
      return document;
    });
    const firstDocumentFromSelection = Object.keys(userSelectedPages)[0];
    const filterDocumentFromStoreData =
      fileDetailsFromStore.fileDetails.document_pages.filter(
        (item: any) => item.doc_id === firstDocumentFromSelection
      )[0];
    const checksSelectionContainsFirstPageOfDocument =
      Object.keys(filterDocumentFromStoreData.pages)[0] ===
      userSelectedPages[firstDocumentFromSelection][0]
        ? true
        : false;
    let getIndexOfFirstSelectedDocument = 0;
    removePages.forEach((item: any, index: number) => {
      if (item.doc_id === firstDocumentFromSelection) {
        getIndexOfFirstSelectedDocument =
          checksSelectionContainsFirstPageOfDocument ? index : index + 1;
      }
    });
    const arrangeTheDocumentBasedCondition = [
      ...removePages.slice(0, getIndexOfFirstSelectedDocument),
      unclassified,
      ...removePages.slice(getIndexOfFirstSelectedDocument),
    ];
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const updateFieldValues: Record<string, any> = {};
    Object.keys(fileDetailsFromStore.fileDetails.document_field_values).forEach(
      (document) => {
        const fields =
          fileDetailsFromStore.fileDetails.document_field_values[document];
        if (userSelectedPages[`${document}`]) {
          const pageNumberOfDocument = Object.values(removedPages).map(
            (item: any) => item.display_order
          );
          const updatedFieldsarray: any[] = [];
          Object.values(fields).forEach((item: any) => {
            if (item.pageSpecific) {
              const checksPageNumber = pageNumberOfDocument.includes(
                item.pageNumber
              );
              if (item.type === 'single') {
                updatedFieldsarray.push({
                  ...item,
                  pageNumber: checksPageNumber ? 0 : item.pageNumber,
                  isDeleted: checksPageNumber ? true : false,
                });
              }
              if (item.type === 'multipart') {
                const updateMultipartFields: any = {};
                Object.keys(item.field).forEach((field) => {
                  updateMultipartFields[field] = {
                    ...item.field[field],
                    pageNumber: checksPageNumber ? 0 : item.pageNumber,
                  };
                });
                updatedFieldsarray.push({
                  ...item,
                  field: updateMultipartFields,
                  pageNumber: checksPageNumber ? 0 : item.pageNumber,
                  isDeleted: checksPageNumber ? true : false,
                });
              }
              if (item.type === 'collection') {
                const updateRowDetails: any[] = [];
                item.field.forEach((row: any) => {
                  const columnFieldsUpdate: any[] = [];
                  const reducePageNumber = checksPageNumber
                    ? 0
                    : item.pageNumber;
                  row.tableRow.forEach((column: any) => {
                    columnFieldsUpdate.push({
                      ...column,
                      pageNumber: reducePageNumber,
                    });
                  });
                  updateRowDetails.push({
                    ...row,
                    tableRow: columnFieldsUpdate,
                    pageNumber: reducePageNumber,
                  });
                });
                updatedFieldsarray.push({
                  ...item,
                  field: updateRowDetails,
                  pageNumber: checksPageNumber ? 0 : item.pageNumber,
                  isDeleted: checksPageNumber ? true : false,
                });
              }
            } else {
              if (item.type === 'single') {
                updatedFieldsarray.push({
                  ...item,
                  pageNumber: pageNumberOfDocument.includes(item.pageNumber)
                    ? 0
                    : item.pageNumber,
                  isDeleted: pageNumberOfDocument.includes(item.pageNumber)
                    ? true
                    : false,
                });
              }
              if (item.type === 'multipart') {
                const multipartFields: any = {};
                const sumOfPageNumber: string[] = [];
                Object.keys(item.field).forEach((key) => {
                  pageNumberOfDocument.includes(item.field[key].pageNumber)
                    ? ''
                    : sumOfPageNumber.push(
                        item.field[key].pageNumber.toString()
                      ),
                    (multipartFields[key] = {
                      ...item.field[key],
                      pageNumber: pageNumberOfDocument.includes(
                        item.field[key].pageNumber
                      )
                        ? 0
                        : item.field[key].pageNumber,
                    });
                });
                updatedFieldsarray.push({
                  ...item,
                  field: multipartFields,
                  pageNumber: Array.from(new Set(sumOfPageNumber)).join('+'),
                });
              }
              if (item.type === 'collection') {
                const updateRowDetails: any[] = [];
                const sumOfPageNumber: string[] = [];
                item.field.forEach((row: any) => {
                  const columnFieldsUpdate: any[] = [];
                  const rowPageNumber = pageNumberOfDocument.includes(
                    row.pageNumber
                  )
                    ? 0
                    : row.pageNumber;
                  row.tableRow.forEach((column: any) => {
                    columnFieldsUpdate.push({
                      ...column,
                      pageNumber: rowPageNumber,
                    });
                  });
                  updateRowDetails.push({
                    ...row,
                    tableRow: columnFieldsUpdate,
                    pageNumber: rowPageNumber,
                  });
                  rowPageNumber === 0
                    ? ''
                    : sumOfPageNumber.push(rowPageNumber.toString());
                });
                updatedFieldsarray.push({
                  ...item,
                  field: updateRowDetails,
                  pageNumber: Array.from(new Set(sumOfPageNumber)).join('+'),
                });
              }
            }
          });
          updateFieldValues[document] = createDocumentfieldswithkey({
            documentfields: updatedFieldsarray,
          });
          return;
        }
        updateFieldValues[document] = fields;
      }
    );
    // console.log(updateFieldValues);
    const sortDisplayNumber = reAssignDisplayNumberBasedOnDocument(
      arrangeTheDocumentBasedCondition
    );
    const updateDeletedDocument = sortDisplayNumber.map((doc: any) => {
      if (!Object.keys(doc.pages).length) {
        return { ...doc, isDeleted: true };
      }
      return doc;
    });
    dispatch(
      updatePageRotation({
        fileDetails: fileDetailsFromStore.fileDetails,
        updated_field_values: {
          ...updateFieldValues,
          [unclassified.doc_id]: {},
        },
        updated_pages: updateDeletedDocument,
        update_document_verified:
          fileDetailsFromStore.fileDetails.document_verified,
      })
    );
    setUserSelectedPages({});
    setDocumentMenuAnchorEl(null);
    handleClose();
  };

  const changeDocumentType = () => {
    setChangeDocumentTypeModalOpen(true);
  };

  const handlechangeDocumentTypeBeforeConfirm = (value: any) => {
    if (!selectedDocumentId || selectedDocumentTypeId === value.id) return;
    setChangeDocumentTypeModalOpen(false);
    setUserSelectedDocumentTypeForChangingDocumentType(value.id);
    setOpenConfirmModalPopup(true);
  };

  const handleChangeDocumentType = (value: string) => {
    if (!selectedDocumentId || selectedDocumentTypeId === value) return;
    if (value) {
      let removedPagesFromDocument = [];
      const getChangingDocument =
        fileDetailsFromStore.fileDetails.document_pages.filter(
          (document: any) => document.doc_id === selectedDocumentId
        )[0];
      removedPagesFromDocument = getChangingDocument.pages;
      const generateNewDocumentTypeId = `changed@${uuidv4()}`;
      const updatePageswithNewDocumentTypeId: Record<string, any> = [];
      const updatePageDocumentId: Record<string, IPageDetails> = {};
      Object.keys(removedPagesFromDocument).forEach((page: string) => {
        updatePageDocumentId[page] = {
          ...removedPagesFromDocument[page],
          docId: generateNewDocumentTypeId,
        };
      });
      fileDetailsFromStore.fileDetails.document_pages.forEach(
        (document: any) => {
          if (document.doc_id === selectedDocumentId) {
            const existingSelectedDocument = document;
            updatePageswithNewDocumentTypeId.push({
              ...existingSelectedDocument,
              pages: {},
              isDeleted: true,
            });
            updatePageswithNewDocumentTypeId.push({
              doc_id: generateNewDocumentTypeId,
              doctype_id: value,
              pages: updatePageDocumentId,
            });
            return;
          }
          updatePageswithNewDocumentTypeId.push(document);
        }
      );
      const newDocumentFields = templateDocument(
        fileDetailsFromStore.fileDetails.documenttype_configuration[value],
        generateNewDocumentTypeId,
        Object.keys(updatePageDocumentId).length,
        updatePageDocumentId[Object.keys(updatePageDocumentId)[0]]
          .display_order,
        false
      );
      let updateDocumentFields = {
        ...fileDetailsFromStore.fileDetails.document_field_values,
        [generateNewDocumentTypeId]: newDocumentFields,
      };
      updateDocumentFields = {
        ...updateDocumentFields,
        [selectedDocumentId]: {
          ...updateDocumentFields[`${selectedDocumentId}`],
          isDeleted: true,
        },
      };
      const update_document_verified = {
        ...fileDetailsFromStore.fileDetails.document_verified,
        [generateNewDocumentTypeId]: false,
      };
      dispatch(
        changeDocumentTypeForDocument({
          file: fileDetailsFromStore.fileDetails,
          updateExistingDocument: getChangingDocument,
          generatedDocumentId: generateNewDocumentTypeId,
          updatedDocumentFields: updateDocumentFields,
          updatedDocumentPages: updatePageswithNewDocumentTypeId,
          update_document_verified: update_document_verified,
        })
      );
      setChangeDocumentTypeModalOpen(false);
      setDocumentMenuAnchorEl(null);
    }
  };

  const handleAssignDocumentType = (value: any) => {
    if (!selectedDocumentId || selectedDocumentId === value.id) return;
    const selectedDocumentPages =
      fileDetailsFromStore.fileDetails.document_pages.filter(
        (doc: any) => doc.doc_id === selectedDocumentId
      )[0];
    const newDocumentFields = templateDocument(
      fileDetailsFromStore.fileDetails.documenttype_configuration[value.id],
      selectedDocumentId,
      Object.keys(selectedDocumentPages.pages).length,
      selectedDocumentPages.pages[Object.keys(selectedDocumentPages.pages)[0]]
        .display_order,
      selectedDocumentId.split('@').length > 1 &&
        selectedDocumentPages.doctype_id !== null
        ? false
        : true
    );
    const updateDocumentFields: any = {};
    Object.keys(fileDetailsFromStore.fileDetails.document_field_values).forEach(
      (item) => {
        if (item.split('@').length === 1) {
          updateDocumentFields[item] =
            fileDetailsFromStore.fileDetails.document_field_values[item];
        }
      }
    );
    if (
      selectedDocumentId.split('@').length > 1 &&
      selectedDocumentPages.doctype_id !== null
    ) {
      updateDocumentFields[`changed@${selectedDocumentId.split('@')[1]}`] =
        newDocumentFields;
      const updateDocumentVerified: Record<string, boolean> = {};
      const updateDocumentTypeId =
        fileDetailsFromStore.fileDetails.document_pages.map((item: any) => {
          if (item.doc_id === selectedDocumentId) {
            const changeDocumentId = item.doc_id.split('@')[1];
            const updatePages: any = {};
            Object.keys(item.pages).forEach((page) => {
              updatePages[page] = {
                ...item.pages[page],
                docId: `changed@${changeDocumentId}`,
              };
            });
            updateDocumentVerified[`changed@${changeDocumentId}`] = false;
            return {
              ...item,
              doctype_id: value.id,
              doc_id: `changed@${changeDocumentId}`,
              pages: updatePages,
            };
          }
          updateDocumentVerified[item.doc_id] =
            fileDetailsFromStore.fileDetails.document_verified[item.doc_id];
          return item;
        });
      setDocumentMenuAnchorEl(null);
      setChangeDocumentTypeModalOpen(false);
      setSelectedDocumentId('');
      setSelectedDocumentTypeId('');
      dispatch(
        updateFileFields({
          updated_field_values: updateDocumentFields,
          updated_pages: updateDocumentTypeId,
          fileDetails: fileDetailsFromStore.fileDetails,
          update_document_verified: updateDocumentVerified,
        })
      );
    } else {
      updateDocumentFields[`${selectedDocumentId}`] = {
        ...newDocumentFields,
        isNew: true,
      };
      const updateDocumentVerified: Record<string, boolean> = {};
      const updateDocumentTypeId =
        fileDetailsFromStore.fileDetails.document_pages.map((item: any) => {
          if (item.doc_id === selectedDocumentId) {
            const changeDocumentId = selectedDocumentId;
            const updatePages: any = {};
            Object.keys(item.pages).forEach((page) => {
              updatePages[page] = {
                ...item.pages[page],
                docId: `${changeDocumentId}`,
              };
            });
            updateDocumentVerified[`${changeDocumentId}`] = false;
            return {
              ...item,
              doctype_id: value.id,
              doc_id: `${changeDocumentId}`,
              pages: updatePages,
            };
          }
          updateDocumentVerified[item.doc_id] =
            fileDetailsFromStore.fileDetails.document_verified[item.doc_id];
          return item;
        });
      setDocumentMenuAnchorEl(null);
      setChangeDocumentTypeModalOpen(false);
      setSelectedDocumentId('');
      setSelectedDocumentTypeId('');
      dispatch(
        updateFileFields({
          updated_field_values: updateDocumentFields,
          updated_pages: updateDocumentTypeId,
          fileDetails: fileDetailsFromStore.fileDetails,
          update_document_verified: updateDocumentVerified,
        })
      );
    }
  };

  const handleConfirmModalPopup = (e: any) => {
    if (e.target.value === 'confirm') {
      handleChangeDocumentType(userSelectedDocumentTypeForChangingDocumentType);
      setOpenConfirmModalPopup(false);
    } else {
      setOpenConfirmModalPopup(false);
      setChangeDocumentTypeModalOpen(true);
    }
  };

  return (
    <div className={styles.rootContainer}>
      <div>
        <div className={styles.headerContainer}>
          <Typography variant="h6">
            {leftPanelCollapsed ? 'DOCUMENT ACTION' : 'PAGES'}
          </Typography>
          {leftPanelCollapsed ||
          fileDetailsFromStore.fileDetails.file_meta.status === 'completed' ? (
            ''
          ) : (
            <IconButton
              id="demo-positioned-button"
              aria-controls={open ? 'demo-positioned-menu' : undefined}
              aria-haspopup="true"
              aria-expanded={open ? 'true' : undefined}
              onClick={handleClick}
            >
              <MoreVertIcon />
            </IconButton>
          )}
        </div>
        <div>
          <div>
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              {buckets.map(
                (item: any) =>
                  Object.keys(item.pages).length > 0 && (
                    <div
                      key={item.doc_id}
                      data-doc-id={item.doc_id}
                      style={{
                        border: leftPanelCollapsed
                          ? item.doc_id.split('@')[0] === 'unclassified' ||
                            item.doctype_id === null
                            ? '3px dashed red'
                            : '3px dashed #555555'
                          : '',
                        marginTop: '0.5rem',
                      }}
                    >
                      {leftPanelCollapsed && (
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            marginLeft: '1rem',
                            alignItems: 'center',
                            paddingTop: '1rem',
                            paddingBottom: '1rem',
                          }}
                        >
                          {item.doc_id.split('@')[0] === 'unclassified' ||
                          item.doctype_id === null ? (
                            <Typography color="red">Unclassified</Typography>
                          ) : (
                            <Typography>
                              {
                                fileDetailsFromStore.fileDetails
                                  .available_doc_types[item.doctype_id]
                                  .doc_type_title
                              }
                            </Typography>
                          )}
                          <div>
                            {fileDetailsFromStore.fileDetails.file_meta
                              .status !== 'completed' ? (
                              <IconButton
                                id="document-action"
                                data-doc-id={item.doc_id}
                                aria-controls={
                                  documentMenuOpen
                                    ? 'document-action'
                                    : undefined
                                }
                                aria-haspopup="true"
                                aria-expanded={
                                  documentMenuOpen ? 'true' : undefined
                                }
                                onClick={handleDocumentMenu}
                              >
                                <MoreVertIcon />
                              </IconButton>
                            ) : (
                              <div></div>
                            )}
                          </div>
                        </div>
                      )}
                      <div
                        className={
                          leftPanelCollapsed
                            ? item.doc_id.split('@')[0] === 'unclassified' ||
                              item.doctype_id === null
                              ? styles.unclassifiedDocumentPagesContainer
                              : styles.documentActionPagesContainer
                            : styles.pagesViewContainer
                        }
                      >
                        <SortableContext
                          items={Object.keys(item.pages)}
                          strategy={horizontalListSortingStrategy}
                        >
                          {Object.values(item.pages).map((page: any) => (
                            <SortablePage
                              key={page._id}
                              id={page._id}
                              parent={item.doc_id}
                              disableDragandDrop={!leftPanelCollapsed}
                            >
                              <div
                                key={page._id}
                                className={
                                  leftPanelCollapsed
                                    ? styles.documentActionpagesView
                                    : styles.pagesView
                                }
                              >
                                <DocumentPreview
                                  key={page._id}
                                  doctype={
                                    item.doctype_id
                                      ? fileDetailsFromStore.fileDetails
                                          .documenttype_configuration[
                                          item.doctype_id
                                        ]['docType']
                                      : ''
                                  }
                                  imageUrl={
                                    import.meta.env.VITE_IMAGE_URI +
                                    `/${page.preview_image.url_path}`
                                  }
                                  isActive={
                                    selectedPage.currentPage ===
                                    page.display_order
                                      ? true
                                      : false
                                  }
                                  isSelected={
                                    userSelectedPages[item.doc_id]?.includes(
                                      page._id
                                    ) || false
                                  }
                                  pageNumber={page.display_order}
                                  state="pending"
                                  onStateChange={() => {}}
                                  onSelectionChange={(e) => {
                                    const { checked } = e; // `name` contains `pageId`
                                    const pageId = page._id;
                                    setUserSelectedPages((prevBuckets: any) => {
                                      let updatedBuckets = { ...prevBuckets };
                                      if (checked) {
                                        // Add pageId to the docId array
                                        if (!updatedBuckets[item.doc_id]) {
                                          if (
                                            Object.keys(updatedBuckets).length
                                          ) {
                                            updatedBuckets = {};
                                          }
                                          updatedBuckets[item.doc_id] = []; // Initialize array if not present
                                        }
                                        if (
                                          !updatedBuckets[item.doc_id].includes(
                                            pageId
                                          )
                                        ) {
                                          updatedBuckets[item.doc_id].push(
                                            pageId
                                          );
                                        }
                                      } else {
                                        // Remove pageId from the docId array
                                        if (updatedBuckets[item.doc_id]) {
                                          updatedBuckets[item.doc_id] =
                                            updatedBuckets[item.doc_id].filter(
                                              (id: string) => id !== pageId
                                            );
                                          // Remove the docId key if the array is empty
                                          if (
                                            updatedBuckets[item.doc_id]
                                              .length === 0
                                          ) {
                                            delete updatedBuckets[item.doc_id];
                                          }
                                        }
                                      }
                                      return updatedBuckets;
                                    });
                                  }}
                                  onClick={() =>
                                    handlePageSelectionChange(
                                      page.display_order,
                                      page.docId,
                                      page._id,
                                      item.doctype_id
                                    )
                                  }
                                  documentActionPreview={leftPanelCollapsed}
                                  pageVerified={
                                    fileDetailsFromStore.fileDetails
                                      .document_verified[item.doc_id]
                                  }
                                  rotation={page.rotation_deg}
                                />
                              </div>
                            </SortablePage>
                          ))}
                        </SortableContext>
                      </div>
                      {!leftPanelCollapsed && <hr />}
                    </div>
                  )
              )}
            </DndContext>
          </div>
        </div>
      </div>
      <Menu
        id="demo-positioned-menu"
        aria-labelledby="demo-positioned-button"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
      >
        {leftPanelCollapsed ? (
          <></>
        ) : (
          <>
            <MenuItem onClick={() => handleRotation('clockwise')}>
              Rotate Clockwise
            </MenuItem>
            <MenuItem onClick={() => handleRotation('anticlockwise')}>
              Rotate Anticlockwise
            </MenuItem>
            <MenuItem
              onClick={() => {
                setLeftPanelCollapsed(400);
                setAnchorEl(null);
              }}
            >
              More Actions...
            </MenuItem>
          </>
        )}
      </Menu>
      <Menu
        id="document-action"
        aria-labelledby="document-action"
        anchorEl={documentMenuAnchorEl}
        open={documentMenuOpen}
        onClose={handleDocumentClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
      >
        {selectedDocumentId &&
        (selectedDocumentId.split('@')[0] === 'unclassified' ||
          selectedDocumentTypeId === null) ? (
          <>
            <MenuItem onClick={changeDocumentType}>
              Assign Document Type
            </MenuItem>
            <MenuItem onClick={removePagesFromDocument}>
              Remove from Document
            </MenuItem>
          </>
        ) : (
          <>
            <MenuItem onClick={changeDocumentType}>
              Change Document Type
            </MenuItem>
            <MenuItem onClick={removePagesFromDocument}>
              Remove from Document
            </MenuItem>
          </>
        )}
      </Menu>
      <Modal open={changeDocumentTypeModalOpen}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '659px',
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: 2,
            minHeight: '25%',
          }}
        >
          <div style={{ marginTop: '1rem' }}>
            {selectedDocumentId &&
            (selectedDocumentId.split('@')[0] === 'unclassified' ||
              selectedDocumentTypeId === null) ? (
              <Typography variant="h1" color="primary">
                Assign Document Type
              </Typography>
            ) : (
              <Typography variant="h1" color="primary">
                Change Document Type
              </Typography>
            )}
          </div>
          <div>
            <Typography
              sx={{ marginTop: '16px', fontWeight: 'bold', fontSize: '18px' }}
              color={themeConfig.TEXT_SECONDARY_COLOR}
            >
              Select the Document Type
            </Typography>
            <Filter
              placeholder="--Select Value--"
              options={getOptions(
                fileDetailsFromStore.fileDetails.available_doc_types
              )}
              value={
                selectedDocumentTypeId
                  ? fileDetailsFromStore.fileDetails.available_doc_types[
                      selectedDocumentTypeId
                    ]
                    ? fileDetailsFromStore.fileDetails.available_doc_types[
                        selectedDocumentTypeId
                      ].doc_type_title
                    : ''
                  : ''
              }
              onChange={(_, value) => {
                if (
                  selectedDocumentId &&
                  (selectedDocumentId.split('@')[0] === 'unclassified' ||
                    selectedDocumentTypeId === null)
                ) {
                  handleAssignDocumentType(value);
                } else {
                  handlechangeDocumentTypeBeforeConfirm(value);
                  // handleChangeDocumentType(value);
                }
              }}
              sx={{ width: '20em', marginTop: '0.5rem', maxHeight: '10%' }}
            />
          </div>
          <div
            style={{
              marginTop: '24px',
              display: 'flex',
              justifyContent: 'flex-end',
            }}
          >
            <Button
              variant="secondary"
              value="back_to_project"
              sx={{ marginRight: '8px' }}
              onClick={() => {
                setChangeDocumentTypeModalOpen(false);
                setDocumentMenuAnchorEl(null);
              }}
            >
              Cancel
            </Button>
          </div>
        </Box>
      </Modal>
      <ConfirmModalPopup
        onClick={(e) => handleConfirmModalPopup(e)}
        open={openConfirmModalPopup}
      />
    </div>
  );
};

export default LeftPanel;
