/* eslint-disable @typescript-eslint/no-unused-vars */
import { PushFileSchemaT } from './review.validator';
import {
  IAvailableDocTypes,
  IDocumentFieldValues,
  IDocumentTypeProjectConfiguration,
  IFieldsConfiguration,
  IFileUpdateApiStructure,
  IPages,
  IPushRequestBodyField,
  IPushRequestBodyPage,
  IRequestBodyDocument,
  IUpdatePages,
} from './types';
import {
  fileAddComment,
  fileCreate,
  fileQuerySelect,
  fileGet,
  fileUpdates,
  fileAccuracyCalculation,
  fileUpdatePdfPath,
  fileViewComment,
  fileDocumentUpdate,
  fileDocumentCreate,
} from './file/file.repo';
import {
  pageCreate,
  pageGet,
  pageGetByDocumentId,
  pagesUpdate,
} from './page/page.repo';
import { LeanDocument, ObjectId, Types } from 'mongoose';
import { AddCommentsToFileSchemaT } from './file/file.validator';
import {
  getProjectById,
  updatedProjectConfiguration,
} from '../project/project.repo';
import {
  fieldsCreateBulk,
  fieldsDeleteById,
  fieldsGetByDocId,
  fieldsUpdate,
} from './fields/fields.repo';
import { AppError } from '../../../libraries/error-handling';
import httpStatus from 'http-status';
import config from '../../../config/config';
import fs from 'fs';
import path from 'path';
import {
  getDependencyDropdownJson,
  updateDependencyDropdownJson,
} from '../project/dependencyDropdown/dependencyDropdown.repo';
import { deleteCache, getCache, setExpire } from '../../../helpers/redis';
import { AccessTokenPayload } from '../user/types';
import { IPage } from './page/page.model';
import { IDocumentTypeSupport } from '../documentType/documentType.model';
import { IExtractedFieldDetails, IFieldAssociation } from './fields/types';
import { IDocument } from './file/file.model';
import { IFields } from '../documentType/types';
import { createProjectMetadata } from './metadata/metadata.service';
import { enqueueJob } from '../auditLog/helper/createJob';
import { AUDIT_ACTIONS, ENTITY } from '../common/constant';
import dayjs from 'dayjs';
import { IRowSchema } from './fields/fields.model';

interface ISingleValue {
  original_value: string | undefined;
  confidence: number | null | undefined;
  normalized_value: string | undefined;
  coordinates: number[] | undefined;
  qc_updated_bbox: number[] | undefined;
  model_bbox: number[] | undefined;
  needs_review: boolean;
  pageSpecific: boolean | undefined;
  pageNumber: number | null | string | undefined;
  key?: string;
}

interface IMultipartValue {
  original_value: string;
  confidence: number | null;
  normalized_value: string;
  coordinates: number[];
  qc_updated_bbox: number[];
  model_bbox: number[];
  needs_review: boolean;
  pageNumber: number;
  key: string;
  _id: Types.ObjectId;
  efficiency: number;
}

interface ICollectionValue {
  [field_id: string]: IMultipartValue;
}

interface IUpdateCollectionValue {
  rowNumber: number;
  tableRow: ISingleValue[];
  pageNumber: number;
  row_coordinates: number[][];
}

interface IDocumentProcessFields {
  pageId: Types.ObjectId | string;
  docId: Types.ObjectId | string;
  type: 'single' | 'multipart' | 'collection';
  key: string | undefined;
  pageNumber: string | number | null | undefined;
  single_value: ISingleValue | Record<string, never>;
  pageSpecific: boolean | undefined;
  multipart_values: [] | Record<string, IMultipartValue>;
  collection_values: ICollectionValue | [];
  isUnknown?: boolean;
}

interface IFieldsOfDocuments {
  field_name?: string;
  field_value?: string;
  co_ordinate?: number[] | [];
  confidence_score?: number | null;
  pageNumber?: number | string | null;
  type?: string;
  pageSpecific?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  fields?: any;
}

interface IColumnData {
  key: string;
  original_value: string;
  confidence: number | null;
  normalized_value: string;
  coordinates: number[];
  qc_updated_bbox: number[];
  model_bbox: number[];
  needs_review: boolean;
  pageSpecific: boolean;
  pageNumber: string | number;
}

interface IFieldsofSingleAndMultipart extends IPushRequestBodyField {
  pageNumber: number;
}

interface IMultipartFields {
  original_value: string;
  confidence: number | null;
  normalized_value: string;
  coordinates: number[];
  qc_updated_bbox: number[];
  model_bbox: number[];
  needs_review: boolean;
  pageSpecific: boolean;
  pageNumber: number | string | null;
  key: string;
}

interface IDocumentPages {
  doc_id: string;
  doctype_id: string;
  pages: Record<string, IPages>;
  isDeleted: boolean;
}

interface IDocumentStructurePages {
  main_image: string;
  preview_image: string;
  rotation_deg: string;
  docId: ObjectId;
  fileId: ObjectId;
  page_number: number;
  display_order: number;
  page_edit_history: [];
  fields: Record<string, unknown>[];
  page_image_base64: string;
}

export interface IDocumentStructure {
  docType: string;
  docType_id: string;
  pages: IDocumentStructurePages[];
  document_fields: IDocumentProcessFields[];
}

const convertandSaveBase64StringToImageorPdf = async ({
  pdf,
  base64String,
  uniqueId,
  documentId,
  fileId,
}: {
  pdf: boolean;
  base64String: string;
  uniqueId: string;
  documentId?: string;
  fileId: string;
}): Promise<string> => {
  if (!base64String) {
    throw new AppError(
      `Base64 string is undefined or empty`,
      `Base64 string is undefined or empty`,
      httpStatus.SERVICE_UNAVAILABLE,
      true
    );
  }

  const pathofDirectory = pdf
    ? `${config.FILEIMAGE_ROOTPATH}/${fileId}`
    : `${config.FILEIMAGE_ROOTPATH}/${fileId}/${documentId}`;

  const pathForDb = pdf ? `${fileId}` : `${fileId}/${documentId}`;

  if (!fs.existsSync(pathofDirectory)) {
    fs.mkdirSync(pathofDirectory, { recursive: true });
  }

  const filename = pdf ? `pdf_${uniqueId}.pdf` : `image_${uniqueId}.jpg`;
  const pageImagePath = path.join(pathofDirectory, filename);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const dataBuffer: any = Buffer.from(base64String, 'base64');

  try {
    await fs.promises.writeFile(pageImagePath, dataBuffer);
    return path.join(pathForDb, filename);
  } catch (err) {
    console.error('Error saving image:', err);
    throw new AppError(
      `Error saving image: ${err}`,
      `Error saving image: ${err}`,
      httpStatus.SERVICE_UNAVAILABLE,
      true
    );
  }
};

const documentsFieldProcess = async (document: LeanDocument<IDocument[]>) => {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const documentFieldProcess: any = {};
    for (const doc of document) {
      if (doc.isDeleted) continue;

      documentFieldProcess[doc._id] = {};
      const docFields = await fieldsGetByDocId(doc._id);
      docFields.forEach((field) => {
        if (field.type === 'single') {
          if (field.pageSpecific) {
            documentFieldProcess[doc._id][
              `${JSON.stringify(field.pageNumber)}@single@${field.key}`
            ] = {
              id: field._id,
              type: field.type,
              docId: doc._id,
              pageId: field.pageId,
              key: field.key,
              isUnknown: field.isUnknown,
              field: field.single_value,
              isDeleted: field.isDeleted,
              pageNumber: field.pageNumber,
              pageSpecific: field.pageSpecific,
            };
          } else {
            documentFieldProcess[doc._id][`single@${field.key}`] = {
              id: field._id,
              type: field.type,
              docId: doc._id,
              pageId: field.pageId,
              key: field.key,
              isDeleted: field.isDeleted,
              isUnknown: field.isUnknown,
              field: field.single_value,
              pageNumber: field.pageNumber,
              pageSpecific: field.pageSpecific,
            };
          }
        }
        if (field.type === 'multipart') {
          const multipartFieldsProcess: Record<string, unknown> = {};
          field.multipart_values.forEach((multipartFields) => {
            if (field.pageSpecific) {
              multipartFieldsProcess[`${multipartFields.key}`] =
                multipartFields;
            } else {
              multipartFieldsProcess[`${multipartFields.key}`] =
                multipartFields;
            }
          });

          documentFieldProcess[doc._id][
            field.pageSpecific
              ? `${field.pageNumber}@multipart@${field.key}`
              : `multipart@${field.key}`
          ] = {
            id: field._id,
            docId: doc._id,
            pageId: field.pageId,
            key: field.key,
            type: field.type,
            pageNumber: field.pageNumber,
            field: multipartFieldsProcess,
            pageSpecific: field.pageSpecific,
            isDeleted: field.isDeleted,
          };
        }
        if (field.type === 'collection') {
          const tableDataElements: IRowSchema[] = [];
          field.collection_values.collection_rows.forEach((rowData) => {
            tableDataElements.push(rowData);
          });
          documentFieldProcess[doc._id][
            field.pageSpecific
              ? `${field.pageNumber}@collection@${field.key}`
              : `collection@${field.key}`
          ] = {
            id: field._id,
            docId: doc._id,
            pageId: field.pageId,
            key: field.key,
            type: field.type,
            pageNumber: field.pageNumber,
            field: tableDataElements,
            pageSpecific: field.pageSpecific,
            isDeleted: field.isDeleted,
          };
        }
      });
    }

    return documentFieldProcess;
  } catch (err) {
    console.log(err);
  }
};

const documentSave = async (
  file: PushFileSchemaT,
  documentProcessing: IDocumentStructure[],
  projectId: string
) => {
  try {
    const {
      file_name,
      priority,
      file_metadata,
      pdf_image_base64,
      park,
      review,
    } = file;

    const documentTypeCreateInFile = documentProcessing.map((item) => {
      return {
        docType: item.docType,
        docType_id: new Types.ObjectId(item.docType_id),
        isUserVerified: false,
      };
    });

    const createdFileDetatils = await fileCreate({
      name: file_name,
      priority: priority ? true : false,
      metadata: file_metadata,
      status: park ? 'parked' : review ? 'mark_for_review' : 'pending',
      document: documentTypeCreateInFile,
      projectId: projectId,
      pdf_path: '',
    });

    await createProjectMetadata({
      projectId: projectId,
      metadata: file_metadata,
    });

    const documentsId: Record<string, string> = {};
    createdFileDetatils.document.forEach((item: IDocument) => {
      documentsId[item.docType] = item._id.toString();
    });

    for (const doc of documentProcessing) {
      const { pages, document_fields } = doc;
      let firstPageId = '';

      for (let i = 0; i < pages.length; i++) {
        const { fields, page_image_base64 } = pages[i];

        const updatedDocumentIdandFileId = {
          ...pages[i],
          docId: documentsId[doc.docType],
          fileId: createdFileDetatils._id.toString(),
        };

        const getImagePath = await convertandSaveBase64StringToImageorPdf({
          base64String: page_image_base64,
          uniqueId: pages[i].page_number.toString(),
          documentId: updatedDocumentIdandFileId.docId,
          fileId: updatedDocumentIdandFileId.fileId,
          pdf: false,
        });

        const pageDetails = await pageCreate({
          pageNumber: pages[i].page_number,
          main_image: {
            url_path: getImagePath,
            height: 'dfdf',
            width: 'fdfd',
          },
          display_order: pages[i].page_number,
          fileId: new Types.ObjectId(updatedDocumentIdandFileId.fileId),
          docId: new Types.ObjectId(updatedDocumentIdandFileId.docId),
          preview_image: {
            url_path: getImagePath,
            height: 'dfdf',
            width: 'dfdf',
          },
          rotation_deg: 0,
          page_edit_history: [],
        });

        if (i === 0) {
          firstPageId = pageDetails._id;
        }

        const updatePageIdToFields: Record<string, unknown>[] = fields.map(
          (field) => {
            return {
              ...field,
              pageId: pageDetails._id,
              docId: new Types.ObjectId(updatedDocumentIdandFileId.docId),
            };
          }
        );

        //which will insert the unkown fields to the particular page fields
        document_fields.forEach((field, index) => {
          if (field.isUnknown && field.pageNumber === pages[i].page_number) {
            updatePageIdToFields.push({
              ...field,
              pageId: pageDetails._id,
              docId: new Types.ObjectId(updatedDocumentIdandFileId.docId),
            });
            delete document_fields[index];
          }
        });

        await fieldsCreateBulk(updatePageIdToFields);
      }

      const documentFieldsWithDocumentId = document_fields
        .filter((field) => field !== undefined)
        .map((field) => {
          return {
            ...field,
            pageId: new Types.ObjectId(firstPageId),
            docId: new Types.ObjectId(documentsId[doc.docType]),
          };
        });

      await fieldsCreateBulk(documentFieldsWithDocumentId);
    }

    const pdfPath = await convertandSaveBase64StringToImageorPdf({
      base64String: pdf_image_base64,
      pdf: true,
      uniqueId: file_name,
      fileId: createdFileDetatils._id,
    });

    await fileUpdatePdfPath({
      fileId: createdFileDetatils._id,
      pdfPath: pdfPath,
    });

    return;
  } catch (err) {
    console.log(err);
    throw new Error(err as string);
  }
};

const   documentProcess = async (
  documents: IRequestBodyDocument[],
  projectId: string
) => {
  const documentProcessing: IDocumentStructure[] = [];
  const projectDetails = await getProjectById(projectId);
  let lastDocumentPageCounter = 1;

  if (!projectDetails) {
    throw new AppError(
      `Project Not Found`,
      `Project Not Found`,
      httpStatus.NOT_FOUND,
      true
    );
  }

  //document Split Processing
  documents.forEach((document: IRequestBodyDocument, documentIndex: number) => {
    const { pages } = document;
    const documentPagesCount: number = document.pages.length;
    const firstPageNumberOfDocument =
      documentIndex === 0 ? 1 : lastDocumentPageCounter + 1;

    const documentStructure: IDocumentStructure = {
      docType: '',
      docType_id: '',
      pages: [],
      document_fields: [],
    };

    const documentTypeConfigurationDetails =
      projectDetails.projectConfiguration.filter(
        (configuration) =>
          configuration.docType.toUpperCase() === document.docType.toUpperCase()
      );

    if (!documentTypeConfigurationDetails.length) {
      throw new AppError(
        `DocumentType Invalid`,
        `DocumentType Invalid`,
        httpStatus.BAD_REQUEST,
        true
      );
    }
    documentStructure['docType'] = documentTypeConfigurationDetails[0].docType;
    documentStructure['docType_id'] = documentTypeConfigurationDetails[0]._id;

    let fieldsofSingleAndMultipart: IFieldsofSingleAndMultipart[] = [];
    const fieldsofCollection: Record<
      string,
      Record<
        string,
        | { tableData: IPushRequestBodyField[][]; pageNumber: number }
        | Record<string, never>
      >
    > = {};

    pages.forEach((page) => {
      const { fields, table_fields, page_number } = page;
      lastDocumentPageCounter = page_number;

      fields.forEach((field) =>
        fieldsofSingleAndMultipart.push({
          ...field,
          pageNumber: page_number,
        })
      );

      if (Object.keys(table_fields).length) {
        Object.keys(table_fields).forEach((tableField) => {
          if (
            !Object.keys(fieldsofCollection).includes(tableField.toUpperCase())
          ) {
            fieldsofCollection[tableField.toUpperCase()] = {};
          }
          if (
            !Object.keys(fieldsofCollection[tableField.toUpperCase()]).includes(
              page_number.toString()
            )
          ) {
            fieldsofCollection[tableField.toUpperCase()][page_number] = {};
          }
          fieldsofCollection[tableField.toUpperCase()][page_number] = {
            tableData: table_fields[tableField]['table_data'],
            pageNumber: page_number,
          };
        });
      }
    });

    const fieldsofDocuments: Record<string, IFieldsOfDocuments> = {};

    documentTypeConfigurationDetails[0].fieldsConfiguration
      .filter((fields) => !fields.isDeleted)
      .forEach((field) => {
        if (field.type === 'single') {
          let elementindex = -1;

          if (field.pageSpecific) {
            for (
              let i = firstPageNumberOfDocument;
              i < firstPageNumberOfDocument + documentPagesCount;
              i++
            ) {
              let pageSpecificElementIndex: number = -1;
              fieldsofSingleAndMultipart.forEach((fieldPge, index) => {
                if (
                  fieldPge.field_name === field.fields[0].key &&
                  fieldPge.pageNumber === i
                ) {
                  pageSpecificElementIndex = index;
                  return;
                }
              });

              if (pageSpecificElementIndex !== -1) {
                const fieldData =
                  fieldsofSingleAndMultipart[pageSpecificElementIndex];
                fieldsofDocuments[
                  `${fieldData.pageNumber}@${fieldData.field_name}`
                ] = {
                  ...fieldData,
                  pageNumber: fieldData.pageNumber,
                  type: 'single',
                  pageSpecific: true,
                };

                //remove the field of the particular page field
                fieldsofSingleAndMultipart = fieldsofSingleAndMultipart
                  .filter((item) => item !== undefined)
                  .filter(
                    (fieldFromObject, index) =>
                      field.fields[0].key !== fieldFromObject.field_name &&
                      index !== pageSpecificElementIndex
                  );
              } else {
                fieldsofDocuments[`${i}@${field.fields[0].key}`] = {
                  field_name: field.fields[0].key,
                  field_value: '',
                  co_ordinate: [],
                  confidence_score: null,
                  pageNumber: i,
                  type: 'single',
                  pageSpecific: true,
                };
              }
            }
            return;
          }

          fieldsofSingleAndMultipart.forEach((fieldPge, index) => {
            if (fieldPge.field_name === field.fields[0].key) {
              elementindex = index;
              return;
            }
          });

          if (elementindex !== -1) {
            const fieldData = fieldsofSingleAndMultipart[elementindex];
            fieldsofDocuments[`${fieldData.field_name}`] = {
              ...fieldData,
              pageNumber: fieldData.pageNumber,
              type: 'single',
              pageSpecific: false,
            };
            fieldsofSingleAndMultipart = fieldsofSingleAndMultipart
              .filter((item) => item !== undefined)
              .filter(
                (fieldFromObject) =>
                  field.fields[0].key !== fieldFromObject.field_name
              );
            return;
          }

          fieldsofDocuments[`${field.fields[0].key}`] = {
            field_name: field.fields[0].key,
            field_value: '',
            co_ordinate: [],
            confidence_score: null,
            pageNumber: 0,
            type: 'single',
            pageSpecific: false,
          };

          return;
        }

        if (field.type === 'multipart') {
          if (field.pageSpecific) {
            for (
              let i = firstPageNumberOfDocument;
              i < firstPageNumberOfDocument + documentPagesCount;
              i++
            ) {
              const multipart: Record<string, IMultipartFields> = {};

              field.fields.forEach((field) => {
                let multipartIndex = -1;
                fieldsofSingleAndMultipart.forEach((fieldPge, index) => {
                  if (
                    fieldPge.field_name === field.key &&
                    fieldPge.pageNumber === i
                  ) {
                    multipartIndex = index;
                    return;
                  }
                });

                if (multipartIndex !== -1) {
                  const multipartValue =
                    fieldsofSingleAndMultipart[multipartIndex];
                  multipart[field.key] = {
                    key: multipartValue.field_name,
                    original_value: multipartValue.field_value,
                    confidence:
                      multipartValue.confidence_score !== null
                        ? multipartValue.confidence_score
                        : null,
                    normalized_value: multipartValue.field_value,
                    coordinates: multipartValue.co_ordinate,
                    qc_updated_bbox: multipartValue.co_ordinate,
                    model_bbox: multipartValue.co_ordinate,
                    needs_review: true,
                    pageSpecific: true,
                    pageNumber: multipartValue.pageNumber,
                  };

                  fieldsofSingleAndMultipart = fieldsofSingleAndMultipart
                    .filter((item) => item !== undefined)
                    .filter(
                      (fieldFromObject, index) =>
                        field.key !== fieldFromObject.field_name &&
                        index !== multipartIndex
                    );
                  return;
                }

                multipart[`${field.key}`] = {
                  key: field.key,
                  original_value: '',
                  confidence: 0,
                  normalized_value: '',
                  coordinates: [],
                  qc_updated_bbox: [],
                  model_bbox: [],
                  needs_review: true,
                  pageSpecific: true,
                  pageNumber: i,
                };
              });

              fieldsofDocuments[`${i}@${field.key}`] = {
                fields: multipart,
                type: 'multipart',
                pageNumber: i,
                pageSpecific: true,
              };
            }
          } else {
            const multipart: Record<string, IMultipartFields> = {};
            const pageNumber: string[] = [];
            field.fields.forEach((field) => {
              let multipartIndex = -1;
              fieldsofSingleAndMultipart.forEach((fieldPge, index) => {
                if (fieldPge.field_name === field.key) {
                  multipartIndex = index;
                  return;
                }
              });

              if (multipartIndex !== -1) {
                const multipartValue =
                  fieldsofSingleAndMultipart[multipartIndex];
                multipart[field.key] = {
                  key: multipartValue.field_name,
                  original_value: multipartValue.field_value,
                  confidence: multipartValue.confidence_score,
                  normalized_value: multipartValue.field_value,
                  coordinates: multipartValue.co_ordinate,
                  qc_updated_bbox: multipartValue.co_ordinate,
                  model_bbox: multipartValue.co_ordinate,
                  needs_review: true,
                  pageSpecific: false,
                  pageNumber: multipartValue.pageNumber,
                };
                fieldsofSingleAndMultipart = fieldsofSingleAndMultipart
                  .filter((item) => item !== undefined)
                  .filter(
                    (fieldFromObject) =>
                      field.key !== fieldFromObject.field_name
                  );
                return;
              }

              multipart[`${field.key}`] = {
                key: field.key,
                original_value: '',
                confidence: 0,
                normalized_value: '',
                coordinates: [],
                qc_updated_bbox: [],
                model_bbox: [],
                needs_review: true,
                pageSpecific: false,
                pageNumber: 0,
              };
            });

            Object.values(multipart).forEach((multipartField) => {
              if (multipartField.pageNumber !== null) {
                pageNumber.push(multipartField.pageNumber.toString());
              }
            });

            fieldsofDocuments[`${field.key}`] = {
              fields: multipart,
              pageNumber: [...new Set(pageNumber)].join('+'),
              type: 'multipart',
              pageSpecific: false,
            };
          }
        }

        if (field.type === 'collection') {
          if (field.pageSpecific) {
            for (
              let i = firstPageNumberOfDocument;
              i < firstPageNumberOfDocument + documentPagesCount;
              i++
            ) {
              const collectionData: {
                rowNumber: number;
                tableRow: unknown;
                pageNumber: number | string;
                row_coordinates: number[];
              }[] = [];
              if (fieldsofCollection[field.key.toUpperCase()][i]) {
                const tableFieldsOfParticularPageNumber =
                  fieldsofCollection[field.key.toUpperCase()][i];
                let rowIndex: number = 1;
                const columnFields = field.fields.map((item) => item.key);
                tableFieldsOfParticularPageNumber.tableData.forEach((row) => {
                  const columnData: IColumnData[] = [];
                  row.forEach((column: IPushRequestBodyField) => {
                    if (columnFields.includes(column.field_name)) {
                      columnData.push({
                        key: column.field_name,
                        original_value: column.field_value,
                        confidence: column.confidence_score,
                        normalized_value: column.field_value,
                        coordinates: column.co_ordinate,
                        qc_updated_bbox: column.co_ordinate,
                        model_bbox: column.co_ordinate,
                        needs_review: true,
                        pageSpecific: true,
                        pageNumber: i,
                      });
                    }
                  });

                  collectionData.push({
                    rowNumber: rowIndex,
                    tableRow: columnData,
                    pageNumber: i,
                    row_coordinates: [],
                  });

                  rowIndex = rowIndex + 1;
                });
              } else {
                const columnData: IColumnData[] = [];
                field.fields.forEach((column: IFields) => {
                  columnData.push({
                    key: column.key,
                    original_value: '',
                    confidence: 0,
                    normalized_value: '',
                    coordinates: [],
                    qc_updated_bbox: [],
                    model_bbox: [],
                    needs_review: true,
                    pageSpecific: true,
                    pageNumber: i,
                  });
                });

                collectionData.push({
                  rowNumber: 1,
                  tableRow: columnData,
                  pageNumber: i,
                  row_coordinates: [],
                });
              }
              fieldsofDocuments[`${i}@${field.key}`] = {
                fields: {
                  collection_coordinates: [],
                  collection_rows: collectionData,
                },
                pageNumber: i,
                type: 'collection',
                pageSpecific: true,
              };
            }
          } else {
            const tableDataFromFieldsOfCollection =
              fieldsofCollection[field.key.toUpperCase()];
            if (tableDataFromFieldsOfCollection) {
              const collectionData: {
                rowNumber: number;
                tableRow: unknown;
                pageNumber: number | string;
                row_coordinates: number[];
              }[] = [];
              const listOfPageNumbers = Object.keys(
                tableDataFromFieldsOfCollection
              );
              let rowIndex: number = 1;
              const columnFields = field.fields.map((item) => item.key);
              listOfPageNumbers.forEach((pageNumber) => {
                const { tableData } =
                  tableDataFromFieldsOfCollection[pageNumber];
                tableData.forEach((row) => {
                  const columnData: IColumnData[] = [];
                  row.forEach((column: IPushRequestBodyField) => {
                    if (columnFields.includes(column.field_name)) {
                      columnData.push({
                        key: column.field_name,
                        original_value: column.field_value,
                        confidence: column.confidence_score,
                        normalized_value: column.field_value,
                        coordinates: column.co_ordinate,
                        qc_updated_bbox: column.co_ordinate,
                        model_bbox: column.co_ordinate,
                        needs_review: true,
                        pageSpecific: true,
                        pageNumber: parseInt(pageNumber),
                      });
                    }
                  });

                  collectionData.push({
                    rowNumber: rowIndex,
                    tableRow: columnData,
                    pageNumber: pageNumber,
                    row_coordinates: [],
                  });

                  rowIndex = rowIndex + 1;
                });
              });
              fieldsofDocuments[`${field.key}`] = {
                fields: {
                  collection_coordinates: [],
                  collection_rows: collectionData,
                },
                pageNumber: listOfPageNumbers.join('+'),
                type: 'collection',
                pageSpecific: false,
              };
            } else {
              const collectionData: {
                rowNumber: number;
                tableRow: unknown;
                pageNumber: number | string;
                row_coordinates: number[];
              }[] = [];
              const columnData: IColumnData[] = [];
              field.fields.forEach((column: IFields) => {
                columnData.push({
                  key: column.key,
                  original_value: '',
                  confidence: 0,
                  normalized_value: '',
                  coordinates: [],
                  qc_updated_bbox: [],
                  model_bbox: [],
                  needs_review: true,
                  pageSpecific: true,
                  pageNumber: 0,
                });
              });

              collectionData.push({
                rowNumber: 1,
                tableRow: columnData,
                pageNumber: 0,
                row_coordinates: [],
              });

              fieldsofDocuments[`${field.key}`] = {
                fields: {
                  collection_coordinates: [],
                  collection_rows: collectionData,
                },
                pageNumber: 0,
                type: 'collection',
                pageSpecific: false,
              };
            }
          }
        }
      });

    //page split processing
    pages.forEach((page: IPushRequestBodyPage) => {
      const { page_number, page_image_base64 } = page;

      const pageSpecificFieldsStructure: Record<string, unknown>[] = [];

      Object.keys(fieldsofDocuments).map((item) => {
        const fieldOfDocumentItem = fieldsofDocuments[item];
        if (fieldOfDocumentItem.type === 'single') {
          if (fieldOfDocumentItem.pageNumber === page_number) {
            pageSpecificFieldsStructure.push({
              pageId: '',
              docId: '',
              key: fieldOfDocumentItem.field_name as string,
              type: fieldOfDocumentItem.type,
              pageNumber: fieldOfDocumentItem.pageNumber,
              pageSpecific: fieldOfDocumentItem.pageSpecific,
              single_value: {
                key: fieldOfDocumentItem.field_name,
                original_value: fieldOfDocumentItem.field_value,
                confidence: fieldOfDocumentItem.confidence_score,
                normalized_value: fieldOfDocumentItem.field_value,
                coordinates: fieldOfDocumentItem.co_ordinate,
                qc_updated_bbox: fieldOfDocumentItem.co_ordinate,
                model_bbox: fieldOfDocumentItem.co_ordinate,
                needs_review: true,
                pageSpecific: fieldOfDocumentItem.pageSpecific,
                pageNumber: fieldOfDocumentItem.pageNumber,
              },
              multipart_values: [],
              collection_values: {},
            });
            delete fieldsofDocuments[item];
          }
          return;
        }
        if (
          fieldOfDocumentItem.type === 'multipart' &&
          fieldOfDocumentItem.pageSpecific
        ) {
          pageSpecificFieldsStructure.push({
            pageId: '',
            docId: '',
            key: item.split('@')[1],
            type: fieldOfDocumentItem.type,
            pageNumber: fieldOfDocumentItem.pageNumber,
            pageSpecific: fieldOfDocumentItem.pageSpecific,
            single_value: {},
            multipart_values: Object.values(fieldOfDocumentItem.fields),
            collection_values: {},
          });
          delete fieldsofDocuments[item];
        }
        if (
          fieldOfDocumentItem.type === 'collection' &&
          fieldOfDocumentItem.pageSpecific
        ) {
          pageSpecificFieldsStructure.push({
            pageId: '',
            docId: '',
            key: item.split('@')[1],
            type: fieldOfDocumentItem.type,
            pageNumber: fieldOfDocumentItem.pageNumber,
            pageSpecific: fieldOfDocumentItem.pageSpecific,
            single_value: {},
            multipart_values: [],
            collection_values: fieldOfDocumentItem['fields'],
          });
          delete fieldsofDocuments[item];
        }
      });

      documentStructure['pages'].push({
        main_image: '',
        preview_image: '',
        rotation_deg: '0',
        docId: '' as unknown as ObjectId,
        fileId: '' as unknown as ObjectId,
        page_number: page_number,
        display_order: page_number,
        page_edit_history: [],
        fields: pageSpecificFieldsStructure,
        page_image_base64: page_image_base64,
      });
    });

    if (Object.keys(fieldsofDocuments).length) {
      Object.keys(fieldsofDocuments).map((item) => {
        const fieldOfDocumentItem = fieldsofDocuments[item];
        if (fieldOfDocumentItem.type === 'single') {
          documentStructure['document_fields'].push({
            pageId: '',
            docId: '',
            key: fieldOfDocumentItem.field_name,
            type: fieldOfDocumentItem.type,
            pageNumber: fieldOfDocumentItem.pageNumber,
            pageSpecific: fieldOfDocumentItem.pageSpecific,
            single_value: {
              key: fieldOfDocumentItem.field_name,
              original_value: fieldOfDocumentItem.field_value,
              confidence: fieldOfDocumentItem.confidence_score,
              normalized_value: fieldOfDocumentItem.field_value,
              coordinates: fieldOfDocumentItem.co_ordinate,
              qc_updated_bbox: fieldOfDocumentItem.co_ordinate,
              model_bbox: fieldOfDocumentItem.co_ordinate,
              needs_review: true,
              pageSpecific: fieldOfDocumentItem.pageSpecific,
              pageNumber: fieldOfDocumentItem.pageNumber,
            },
            multipart_values: [],
            collection_values: {},
          });
          delete fieldsofDocuments[item];
          return;
        }
        if (fieldOfDocumentItem.type === 'multipart') {
          documentStructure['document_fields'].push({
            pageId: '',
            docId: '',
            key: item,
            type: fieldOfDocumentItem.type,
            pageNumber: fieldOfDocumentItem.pageNumber,
            pageSpecific: fieldOfDocumentItem.pageSpecific,
            single_value: {},
            multipart_values: Object.values(
              fieldOfDocumentItem.fields
            ) as unknown as Record<string, IMultipartValue>,
            collection_values: {},
          });
          delete fieldsofDocuments[item];
        }
        if (fieldOfDocumentItem.type === 'collection') {
          documentStructure['document_fields'].push({
            pageId: '',
            docId: '',
            key: item,
            type: fieldOfDocumentItem.type,
            pageNumber: fieldOfDocumentItem.pageNumber,
            pageSpecific: fieldOfDocumentItem.pageSpecific,
            single_value: {},
            multipart_values: [],
            collection_values: fieldOfDocumentItem['fields'],
          });
          delete fieldsofDocuments[item];
        }
      });
    }

    //last step which will have unknown fields remaining
    fieldsofSingleAndMultipart.forEach((field) => {
      documentStructure['document_fields'].push({
        pageId: '',
        docId: '',
        key: field.field_name,
        type: 'single',
        pageNumber: field.pageNumber,
        pageSpecific: false,
        isUnknown: true,
        single_value: {
          key: field.field_name,
          original_value: field.field_value,
          confidence: field.confidence_score,
          normalized_value: field.field_value,
          coordinates: field.co_ordinate,
          qc_updated_bbox: field.co_ordinate,
          model_bbox: field.co_ordinate,
          needs_review: true,
          pageSpecific: false,
          pageNumber: field.pageNumber,
        },
        multipart_values: [],
        collection_values: {},
      });
    });

    console.log(documentStructure);
    documentProcessing.push(documentStructure);
  });
  return documentProcessing;
};

const acceptFileToQueue = async (
  fileData: PushFileSchemaT,
  projectId: string
) => {
  const { documents, priority, park, review } = fileData;

  const processedDocument = await documentProcess(
    documents as unknown as IRequestBodyDocument[],
    projectId
  );

  await documentSave(fileData, processedDocument, projectId);

  return `Pushed with ${priority ? 'high' : 'low'} priority in ${
    park ? 'parked' : review ? 'review' : 'pending'
  } queue Successfully`;
};

const updateFileFields = async (
  document_fields: Record<string, Record<string, IDocumentFieldValues>>,
  getNewdocument: Record<string, string>
) => {
  try {
    const updateFields: IFieldAssociation[] = [];
    const newFields: Record<string, unknown>[] = [];
    const deletedFields: Record<string, string[]> = {};
    for (const fieldDoc of Object.keys(document_fields)) {
      //for delete whole document fields (i.e when the document gets changed)
      if (document_fields[fieldDoc]['isDeleted']) {
        const getFieldsId = Object.values(document_fields[fieldDoc])
          .map((doc) => doc.id)
          .filter((item: string | undefined) => item !== undefined);
        deletedFields[fieldDoc] = getFieldsId;
        continue;
      }

      //for inserting whole new document fields (i.e when the new document get inserted)
      if (document_fields[fieldDoc]['isNew']) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const fieldsofDoc: any = Object.values(document_fields[fieldDoc]);
        for (const field of fieldsofDoc) {
          if (field.type === 'single') {
            newFields.push({
              pageId: new Types.ObjectId(
                field.field.pageId
              ) as unknown as string,
              docId: new Types.ObjectId(field.docId) as unknown as string,
              key: field.key,
              type: 'single',
              isUnknown: false,
              pageNumber: field.pageNumber,
              pageSpecific: field.pageSpecific,
              isDeleted: false,
              single_value: {
                key: field.field.key,
                original_value: field.field.original_value,
                confidence: field.field.confidence,
                normalized_value: field.field.normalized_value,
                coordinates: field.field.coordinates,
                qc_updated_bbox: field.field.qc_updated_bbox,
                model_bbox: field.field.model_bbox,
                needs_review: field.field.needs_review,
                pageNumber: field.field.pageNumber,
                efficiency:
                  field.field.normalized_value === field.field.original_value
                    ? 1
                    : 0,
              },
              multipart_values: [],
              collection_values: {},
            });
          }
          if (field.type === 'multipart') {
            const multipartFields: IExtractedFieldDetails[] = [];
            Object.keys(field.field).forEach((multipartfield: string) => {
              multipartFields.push({
                original_value: field.field[multipartfield].original_value,
                confidence: field.field[multipartfield].confidence,
                normalized_value: field.field[multipartfield].normalized_value,
                coordinates: field.field[multipartfield].coordinates,
                qc_updated_bbox: field.field[multipartfield].qc_updated_bbox,
                model_bbox: field.field[multipartfield].model_bbox,
                needs_review: field.field[multipartfield].needs_review,
                pageNumber: field.field[multipartfield].pageNumber,
                key: field.field[multipartfield].key,
                _id: new Types.ObjectId(
                  field.field[multipartfield]._id
                ) as unknown as string,
                efficiency:
                  field.field[multipartfield].normalized_value ===
                  field.field[multipartfield].original_value
                    ? 1
                    : 0,
              });
            });

            newFields.push({
              pageId: field.pageId,
              docId: new Types.ObjectId(field.docId) as unknown as string,
              key: field.key,
              type: 'multipart',
              isUnknown: false,
              pageNumber: field.pageNumber,
              pageSpecific: field.pageSpecific,
              isDeleted: false,
              single_value: {},
              multipart_values: multipartFields,
              collection_values: {},
            });
          }
          if (field.type === 'collection') {
            const updateFieldAccuracy = field.field.map(
              (row: IUpdateCollectionValue) => {
                const updateField = row.tableRow.map((field) => {
                  return {
                    ...field,
                    efficiency:
                      field.original_value === field.normalized_value ? 1 : 0,
                  };
                });
                return { ...row, tableRow: updateField };
              }
            );

            newFields.push({
              pageId: new Types.ObjectId(
                field.field.pageId
              ) as unknown as string,
              docId: new Types.ObjectId(field.docId) as unknown as string,
              key: field.key,
              type: 'collection',
              isUnknown: false,
              pageNumber: field.pageNumber,
              pageSpecific: field.pageSpecific,
              isDeleted: false,
              single_value: {},
              multipart_values: [],
              collection_values: {
                collection_coordinates: [],
                collection_rows: updateFieldAccuracy,
              },
            });
          }
        }
        continue;
      }

      if (fieldDoc.split('@')[0] === 'changed') {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const fieldsofDoc: any = Object.values(document_fields[fieldDoc]);
        for (const field of fieldsofDoc) {
          if (field.type === 'single') {
            newFields.push({
              pageId: new Types.ObjectId(
                field.field.pageId
              ) as unknown as string,
              docId: new Types.ObjectId(
                getNewdocument[fieldDoc]
              ) as unknown as string,
              key: field.key,
              type: 'single',
              isUnknown: false,
              pageNumber: field.pageNumber,
              pageSpecific: field.pageSpecific,
              isDeleted: false,
              single_value: {
                key: field.field.key,
                original_value: field.field.original_value,
                confidence: field.field.confidence,
                normalized_value: field.field.normalized_value,
                coordinates: field.field.coordinates,
                qc_updated_bbox: field.field.qc_updated_bbox,
                model_bbox: field.field.model_bbox,
                needs_review: field.field.needs_review,
                pageNumber: field.field.pageNumber,
                efficiency:
                  field.field.normalized_value === field.field.original_value
                    ? 1
                    : 0,
              },
              multipart_values: [],
              collection_values: {},
            });
          }
          if (field.type === 'multipart') {
            const multipartFields: IExtractedFieldDetails[] = [];
            Object.keys(field.field).forEach((multipartfield: string) => {
              multipartFields.push({
                original_value: field.field[multipartfield].original_value,
                confidence: field.field[multipartfield].confidence,
                normalized_value: field.field[multipartfield].normalized_value,
                coordinates: field.field[multipartfield].coordinates,
                qc_updated_bbox: field.field[multipartfield].qc_updated_bbox,
                model_bbox: field.field[multipartfield].model_bbox,
                needs_review: field.field[multipartfield].needs_review,
                pageNumber: field.field[multipartfield].pageNumber,
                key: field.field[multipartfield].key,
                _id: new Types.ObjectId(
                  field.field[multipartfield]._id
                ) as unknown as string,
                efficiency:
                  field.field[multipartfield].normalized_value ===
                  field.field[multipartfield].original_value
                    ? 1
                    : 0,
              });
            });

            newFields.push({
              pageId: field.pageId,
              docId: new Types.ObjectId(
                getNewdocument[fieldDoc]
              ) as unknown as string,
              key: field.key,
              type: 'multipart',
              isUnknown: false,
              pageNumber: field.pageNumber,
              pageSpecific: field.pageSpecific,
              isDeleted: false,
              single_value: {},
              multipart_values: multipartFields,
              collection_values: {},
            });
          }
          if (field.type === 'collection') {
            const updateFieldAccuracy = field.field.map(
              (row: IUpdateCollectionValue) => {
                const updateField = row.tableRow.map((field) => {
                  return {
                    ...field,
                    efficiency:
                      field.original_value === field.normalized_value ? 1 : 0,
                  };
                });
                return { ...row, tableRow: updateField };
              }
            );

            newFields.push({
              pageId: new Types.ObjectId(
                field.field.pageId
              ) as unknown as string,
              docId: new Types.ObjectId(
                getNewdocument[fieldDoc]
              ) as unknown as string,
              key: field.key,
              type: 'collection',
              isUnknown: false,
              pageNumber: field.pageNumber,
              pageSpecific: field.pageSpecific,
              isDeleted: false,
              single_value: {},
              multipart_values: [],
              collection_values: {
                collection_coordinates: [],
                collection_rows: updateFieldAccuracy,
              },
            });
          }
        }
        continue;
      }

      if (fieldDoc.split('@')[0] === 'unclassified') continue;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const fieldsofDoc: any = Object.values(document_fields[fieldDoc]);
      for (const field of fieldsofDoc) {
        if (field.type === 'single') {
          field.isNew
            ? newFields.push({
                pageId: new Types.ObjectId(field.pageId) as unknown as string,
                docId: new Types.ObjectId(field.docId) as unknown as string,
                single_value: {
                  key: field.field.key,
                  original_value: field.field.original_value,
                  confidence: field.field.confidence,
                  normalized_value: field.field.normalized_value,
                  coordinates: field.field.coordinates,
                  qc_updated_bbox: field.field.qc_updated_bbox,
                  model_bbox: field.field.model_bbox,
                  needs_review: field.field.needs_review,
                  pageSpecific: field.field.pageSpecific,
                  pageNumber: field.field.pageNumber,
                  efficiency:
                    field.field.normalized_value === field.field.original_value
                      ? 1
                      : 0,
                },
                pageNumber: field.pageNumber,
                multipart_values: [],
                collection_values: {},
                key: field.key,
                type: 'single',
                isUnknown: false,
                pageSpecific: field.pageSpecific,
                isDeleted: false,
              })
            : updateFields.push({
                id: field.id,
                pageId: new Types.ObjectId(field.pageId) as unknown as string,
                docId: new Types.ObjectId(field.docId) as unknown as string,
                single_value: {
                  key: field.field.key,
                  original_value: field.field.original_value,
                  confidence: field.field.confidence,
                  normalized_value: field.field.normalized_value,
                  coordinates: field.field.coordinates,
                  qc_updated_bbox: field.field.qc_updated_bbox,
                  model_bbox: field.field.model_bbox,
                  needs_review: field.field.needs_review,
                  pageSpecific: field.field.pageSpecific,
                  pageNumber: field.field.pageNumber,
                  efficiency:
                    field.field.normalized_value === field.field.original_value
                      ? 1
                      : 0,
                },
                pageNumber: field.pageNumber,
                multipart_values: [],
                collection_values: {},
                isDeleted: field.isDeleted,
              });
        }
        if (field.type === 'multipart') {
          const multipartFields: IExtractedFieldDetails[] = [];
          Object.keys(field.field).forEach((multipartfield: string) => {
            multipartFields.push({
              original_value: field.field[multipartfield].original_value,
              confidence: field.field[multipartfield].confidence,
              normalized_value: field.field[multipartfield].normalized_value,
              coordinates: field.field[multipartfield].coordinates,
              qc_updated_bbox: field.field[multipartfield].qc_updated_bbox,
              model_bbox: field.field[multipartfield].model_bbox,
              needs_review: field.field[multipartfield].needs_review,
              pageNumber: field.field[multipartfield].pageNumber,
              key: field.field[multipartfield].key,
              _id: new Types.ObjectId(
                field.field[multipartfield]._id
              ) as unknown as string,
              efficiency:
                field.field[multipartfield].normalized_value ===
                field.field[multipartfield].original_value
                  ? 1
                  : 0,
            });
          });

          field.isNew
            ? newFields.push({
                pageId: field.pageId,
                docId: new Types.ObjectId(field.docId) as unknown as string,
                single_value: {},
                multipart_values: multipartFields,
                collection_values: {},
                pageNumber: field.pageNumber,
                key: field.key,
                type: 'multipart',
                isUnknown: false,
                pageSpecific: field.pageSpecific,
                isDeleted: false,
              })
            : updateFields.push({
                id: field.id,
                pageId: field.pageId,
                docId: new Types.ObjectId(field.docId) as unknown as string,
                single_value: {},
                multipart_values: multipartFields,
                collection_values: {},
                isDeleted: field.isDeleted,
                pageNumber: field.pageNumber,
              });
        }
        if (field.type === 'collection') {
          const updateFieldAccuracy = field.field.map(
            (row: IUpdateCollectionValue) => {
              const updateField = row.tableRow.map((field) => {
                return {
                  ...field,
                  efficiency:
                    field.original_value === field.normalized_value ? 1 : 0,
                };
              });
              return { ...row, tableRow: updateField };
            }
          );

          field.isNew
            ? newFields.push({
                pageId: new Types.ObjectId(
                  field.pageId
                ) as unknown as string,
                docId: new Types.ObjectId(field.docId) as unknown as string,
                single_value: {},
                multipart_values: [],
                collection_values: {
                  collection_coordinates: [],
                  collection_rows: updateFieldAccuracy,
                },
                pageNumber: field.pageNumber,
                key: field.key,
                type: 'collection',
                isUnknown: false,
                pageSpecific: field.pageSpecific,
                isDeleted: false,
              })
            : updateFields.push({
                id: field.id,
                pageId: new Types.ObjectId(
                  field.pageId
                ) as unknown as string,
                docId: new Types.ObjectId(field.docId) as unknown as string,
                single_value: {},
                multipart_values: [],
                collection_values: {
                  collection_coordinates: [],
                  collection_rows: updateFieldAccuracy,
                },
                isDeleted: field.isDeleted,
                pageNumber: field.pageNumber,
              });
        }
      }
    }
    for (const fieldId of Object.keys(deletedFields)) {
      await fieldsDeleteById({ fieldId: deletedFields[fieldId] });
    }
    if (updateFields.length) {
      await fieldsUpdate(updateFields);
    }
    if (newFields.length) {
      console.log(newFields);
      await fieldsCreateBulk(newFields);
    }
  } catch (err) {
    console.log(err);
    throw new AppError(
      `file update error`,
      `file fields error`,
      httpStatus.NOT_ACCEPTABLE,
      true
    );
  }
};

const updateFilePages = async (
  document_pages: IDocumentPages[],
  user: AccessTokenPayload,
  getNewDocument: Record<string, string>
) => {
  try {
    const updatedDocumentPage: IUpdatePages[] = [];
    for (const page of document_pages) {
      const pageValues: IPages[] = Object.values(page.pages);
      for (const pageValue of pageValues) {
        const updateDocumentIdForNewDocument =
          page.doc_id.split('@')[0] === 'changed' ||
          page.doc_id.split('@')[0] === 'unclassified'
            ? { ...pageValue, docId: getNewDocument[page.doc_id] }
            : pageValue;
        const getPage = await pageGet(updateDocumentIdForNewDocument._id);
        if (getPage) {
          const updatePageHistory = getPage.page_edit_history;
          ['reorder', 'rotate', 'doc change'].forEach((actionType: string) => {
            if (actionType === 'rotate') {
              if (getPage.rotation_deg !== pageValue.rotation_deg) {
                updatePageHistory.push({
                  userid: user._id as unknown as Types.ObjectId,
                  action_type: 'rotate',
                  value_before_change: getPage.rotation_deg.toString(),
                  value_after_change: pageValue.rotation_deg.toString(),
                });
              }
            }
            if (actionType === 'reorder') {
              if (getPage.display_order !== pageValue.display_order) {
                updatePageHistory.push({
                  userid: user._id as unknown as Types.ObjectId,
                  action_type: 'reorder',
                  value_before_change: getPage.display_order.toString(),
                  value_after_change: pageValue.display_order.toString(),
                });
              }
            }
            if (actionType === 'doc change') {
              if (
                getPage.docId.toString() !==
                updateDocumentIdForNewDocument.docId
              ) {
                updatePageHistory.push({
                  userid: user._id as unknown as Types.ObjectId,
                  action_type: 'doc change',
                  value_before_change: getPage.docId.toString(),
                  value_after_change:
                    updateDocumentIdForNewDocument.docId.toString(),
                });
              }
            }
          });

          updatedDocumentPage.push({
            id: updateDocumentIdForNewDocument._id,
            rotation_deg: updateDocumentIdForNewDocument.rotation_deg,
            docId: updateDocumentIdForNewDocument.docId as unknown as string,
            fileId: updateDocumentIdForNewDocument.fileId as unknown as string,
            display_order: updateDocumentIdForNewDocument.display_order,
            page_edit_history: updatePageHistory,
          });
        }
      }
      await pagesUpdate(updatedDocumentPage);
    }
    return;
  } catch (err) {
    console.log(err);
    throw new AppError(
      `file update error`,
      `file page error`,
      httpStatus.NOT_ACCEPTABLE,
      true
    );
  }
};

const updateFileDetails = async (
  fileId: string,
  status: 'pending' | 'mark_for_review' | 'parked' | 'completed',
  completedAt: null | Date,
  activity: {
    mode: 'regular' | 'skip' | 'timeout';
    qcStartedTime: Date;
    qcCompletedTime: Date;
  },
  userId: string
) => {
  const getFileDetails = await fileGet({ fileId: fileId });

  if (getFileDetails) {
    getFileDetails.status = status;
    getFileDetails.latest_status_set_by = new Types.ObjectId(userId);

    const getFileActivityTracker = getFileDetails.activityTracker || [];
    getFileActivityTracker.push({
      activityStartTime: new Date(activity.qcStartedTime),
      activityEndTime: new Date(activity.qcCompletedTime),
      end_type: activity.mode,
      User: new Types.ObjectId(userId),
      from_status: getFileDetails.status,
      to_status: status,
    });

    if (status === 'completed') {
      getFileDetails.completedAt = completedAt ? completedAt : null;
      getFileDetails.submitted_by = new Types.ObjectId(userId);
      const createdAt = dayjs(getFileDetails.createdAt);
      const completed = dayjs(completedAt);
      let totalActivityTime = 0;
      getFileActivityTracker.forEach((activity) => {
        const activityStartTime = dayjs(activity.activityStartTime);
        const activityEndTime = dayjs(activity.activityEndTime);
        totalActivityTime =
          totalActivityTime +
          activityEndTime.diff(activityStartTime, 'milliseconds');
      });
      getFileDetails.totalTAT = completed.diff(createdAt, 'milliseconds');
      getFileDetails.totalActivityTime = totalActivityTime;
    }

    if (status == 'mark_for_review') {
      getFileDetails.mark_for_review_by = new Types.ObjectId(userId);
    }

    await fileUpdates(getFileDetails);

    return;
  }

  throw new AppError(
    `File not found`,
    `file not found`,
    httpStatus.NOT_FOUND,
    true
  );
};

const updateAnalytics = async (
  fileId: string,
  documentTypeConfiguration: Record<string, IDocumentTypeProjectConfiguration>
) => {
  const getFileDetails = await fileGet({ fileId: fileId });
  if (!getFileDetails) {
    throw new AppError(
      `File not found`,
      `file not found`,
      httpStatus.NOT_FOUND,
      true
    );
  }
  const getDocumentDetails = getFileDetails.document;
  const accuracy: {
    file_accuracy: { accuracy: number; frequency: number };
    documentType_accuracy: Record<
      string,
      { accuracy: number; frequency: number }
    >;
  } = {
    file_accuracy: {
      accuracy: 0,
      frequency: 0,
    },
    documentType_accuracy: {},
  };
  let fileTotalAIFieldInstance = 0;
  let fileTotalDocumentTypeAccuracy = 0;
  for (const document of getDocumentDetails) {
    if (document.docType_id === null) continue;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const getFieldConfigurationOfProject: any =
      documentTypeConfiguration[document.docType_id as unknown as string]
        .fieldsConfiguration;
    // const getPageDetails = await pageGetByDocumentId(document._id,fileId);
    let totalNumberOfFields = 0;
    let totalNumberOfNonEditedFields = 0;
    const getFieldsOfDocumentId = await fieldsGetByDocId(document._id);
    getFieldsOfDocumentId.forEach((fields) => {
      if (fields.type === 'single' && !fields.isUnknown) {
        if (!Array.isArray(fields.single_value)) {
          if (
            getFieldConfigurationOfProject[`${document.docType}@${fields.key}`][
              'fields'
            ][`${fields.key}`]['isAIBuildIn']
          ) {
            totalNumberOfFields = totalNumberOfFields + 1;
            if (fields.single_value.efficiency) {
              totalNumberOfNonEditedFields = totalNumberOfNonEditedFields + 1;
            }
          }
        }
      }
      if (fields.type === 'multipart') {
        fields.multipart_values.forEach((multipartValues) => {
          if (
            getFieldConfigurationOfProject[
              `${document.docType}@multipart@${fields.key}`
            ]['fields'][`${multipartValues.key}`]['isAIBuildIn']
          ) {
            totalNumberOfFields = totalNumberOfFields + 1;
            if (multipartValues.efficiency) {
              totalNumberOfNonEditedFields = totalNumberOfNonEditedFields + 1;
            }
          }
        });
      }
      if (fields.type === 'collection') {
        if (!Array.isArray(fields.collection_values)) {
          fields.collection_values.collection_rows.forEach((row) => {
            row.tableRow.forEach((column) => {
              if (
                getFieldConfigurationOfProject[
                  `${document.docType}@collection@${fields.key}`
                ]['fields'][`${column.key}`]['isAIBuildIn']
              ) {
                totalNumberOfFields = totalNumberOfFields + 1;
                if (column.efficiency) {
                  totalNumberOfNonEditedFields =
                    totalNumberOfNonEditedFields + 1;
                }
              }
            });
          });
        }
      }
    });
    accuracy['documentType_accuracy'][document.docType] = {
      accuracy: 0,
      frequency: 0,
    };
    accuracy['documentType_accuracy'][document.docType]['accuracy'] =
      (totalNumberOfNonEditedFields / totalNumberOfFields) * 100;
    accuracy['documentType_accuracy'][document.docType]['frequency'] =
      totalNumberOfFields;
    fileTotalAIFieldInstance = fileTotalAIFieldInstance + totalNumberOfFields;
    fileTotalDocumentTypeAccuracy =
      accuracy['documentType_accuracy'][document.docType]['accuracy'] *
        accuracy['documentType_accuracy'][document.docType]['frequency'] +
      fileTotalDocumentTypeAccuracy;
  }
  const calculateFileAccuracy =
    fileTotalDocumentTypeAccuracy / fileTotalAIFieldInstance;
  accuracy.file_accuracy.accuracy = calculateFileAccuracy
    ? calculateFileAccuracy
    : 0;
  accuracy.file_accuracy.frequency = fileTotalAIFieldInstance;

  await fileAccuracyCalculation(fileId, accuracy);
};

const updateProjectConfiguration = async (
  projectId: Types.ObjectId,
  documentTypeConfiguration: Record<string, IDocumentTypeProjectConfiguration>,
  projectConfiguration: LeanDocument<IDocumentTypeSupport>[]
) => {
  const updatedProjectConfigurationFields = projectConfiguration.map(
    (document) => {
      const { _id, fieldsConfiguration, docType } = document;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const updatedFieldsConfiguration: IFieldsConfiguration[] | any = [];
      const getDocumentTypeConfigurationFromFile =
        documentTypeConfiguration[_id];
      if (getDocumentTypeConfigurationFromFile.nonDependencyDropdown) {
        for (const field of fieldsConfiguration) {
          if (field.type === 'single') {
            if (
              field.fields[0].allowAddOption &&
              field.fields[0].type === 'nonDependencydropdown' &&
              getDocumentTypeConfigurationFromFile.nonDependencyDropdown[
                `${field.key}`
              ]
            ) {
              updatedFieldsConfiguration.push({
                ...field,
                fields: [
                  {
                    ...field.fields[0],
                    value: [
                      ...(Array.isArray(field.fields[0].value)
                        ? field.fields[0].value
                        : []),
                      ...(getDocumentTypeConfigurationFromFile
                        .nonDependencyDropdown[`${field.key}`] || []),
                    ],
                  },
                ],
              });
            } else {
              updatedFieldsConfiguration.push(field);
            }
          }

          if (field.type === 'multipart' || field.type === 'collection') {
            const updatedFieldsOfMultipart: IFields[] = [];
            for (const multipart of field.fields) {
              if (
                multipart.allowAddOption &&
                multipart.type === 'nonDependencydropdown' &&
                getDocumentTypeConfigurationFromFile.nonDependencyDropdown[
                  `${field.key}@${multipart.key}`
                ]
              ) {
                updatedFieldsOfMultipart.push({
                  ...multipart,
                  value: [
                    ...multipart.value,
                    ...getDocumentTypeConfigurationFromFile
                      .nonDependencyDropdown[`${field.key}@${multipart.key}`],
                  ],
                });
              } else {
                updatedFieldsOfMultipart.push(multipart);
              }
            }

            updatedFieldsConfiguration.push({
              ...field,
              fields: updatedFieldsOfMultipart,
            });
          }
        }

        return { ...document, fieldsConfiguration: updatedFieldsConfiguration };
      }
      return document;
    }
  );

  Promise.all([
    Object.keys(documentTypeConfiguration).map(async (docType) => {
      const { dependencyDropdown_json_value } =
        documentTypeConfiguration[docType];
      if (Object.keys(dependencyDropdown_json_value).length) {
        await updateDependencyDropdownJson({
          projectId: projectId,
          documentTypeId: docType,
          updatedJsonValue: dependencyDropdown_json_value.value,
        });
      }
    }),
  ]);

  console.log('update', updatedProjectConfigurationFields);
  await updatedProjectConfiguration({
    projectId: projectId._id.toString(),
    updateProjectConfiguration: updatedProjectConfigurationFields,
  });
};

const updateFiledocument = async ({
  fileId,
  document_pages,
  document_verified,
  available_doc_types,
}: {
  fileId: string;
  document_pages: IDocumentPages[];
  document_verified: Record<string, boolean>;
  available_doc_types: Record<string, IAvailableDocTypes>;
}) => {
  const newDocuments: Record<
    string,
    {
      document: {
        docType_id: Types.ObjectId | null;
        docType: string;
        isUserVerified: boolean;
        isDeleted: boolean;
        _id?: string;
      };
      index: number;
    }
  > = {};
  const existingDocuments: {
    docType_id: Types.ObjectId | null;
    docType: string;
    isUserVerified: boolean;
    isDeleted: boolean;
    _id: string;
  }[] = [];
  const documentIdAssociation: Record<string, string> = {};
  document_pages.forEach((document, index) => {
    if (document.doc_id.split('@')[0] === 'changed') {
      newDocuments[document.doc_id] = {
        document: {
          docType: available_doc_types[document.doctype_id].doc_type,
          docType_id: new Types.ObjectId(document.doctype_id),
          isUserVerified: document_verified[document.doc_id],
          isDeleted: document.isDeleted,
        },
        index: index,
      };
      return;
    }
    if (document.doc_id.split('@')[0] === 'unclassified') {
      newDocuments[document.doc_id] = {
        document: {
          docType: '',
          docType_id: null,
          isDeleted: false,
          isUserVerified: false,
        },
        index: index,
      };
      return;
    }
    existingDocuments.push({
      docType: available_doc_types[document.doctype_id]['doc_type'],
      docType_id: new Types.ObjectId(document.doctype_id),
      isUserVerified: document_verified[document.doc_id],
      isDeleted: document.isDeleted,
      _id: document.doc_id,
    });
  });
  await fileDocumentUpdate({
    fileId: fileId,
    updateDocument: existingDocuments,
  });
  for (const document of Object.keys(newDocuments)) {
    const newDocument = await fileDocumentCreate({
      fileId,
      updateDocument: newDocuments[document]['document'],
      index: newDocuments[document]['index'],
    });
    documentIdAssociation[document] =
      newDocument?.document[newDocument.document.length - 1]._id;
  }
  return documentIdAssociation;
};

const updateFile = async (
  fileData: IFileUpdateApiStructure,
  fileId: string,
  user: AccessTokenPayload,
  autoSave: boolean
) => {
  try {
    const {
      document_pages,
      document_field_values,
      file_meta,
      documenttype_configuration,
      document_verified,
      available_doc_types,
    } = fileData;

    const getFile = await fileGet({ fileId: fileId });

    if (!getFile) {
      throw new AppError(
        `File not found`,
        `file not found`,
        httpStatus.NOT_FOUND,
        true
      );
    }

    if (getFile.status === 'completed') {
      throw new AppError(
        `Completed File cannot be update`,
        `Completed File cannot be update`,
        httpStatus.NOT_ACCEPTABLE,
        true
      );
    }

    const getProjectConfiguration = await getProjectById(
      getFile.projectId._id.toString()
    );

    if (!getProjectConfiguration) {
      throw new AppError(
        `ProjectId not found`,
        `ProjectId not found`,
        httpStatus.NOT_FOUND,
        true
      );
    }

    const getNewdocument = await updateFiledocument({
      document_pages: document_pages,
      document_verified: document_verified,
      available_doc_types: available_doc_types,
      fileId: fileId,
    });
    await updateFilePages(document_pages, user, getNewdocument);
    await updateFileFields(document_field_values, getNewdocument);
    !autoSave &&
      (await updateProjectConfiguration(
        getFile.projectId,
        documenttype_configuration,
        getProjectConfiguration.projectConfiguration
      ));
    !autoSave && (await updateAnalytics(fileId, documenttype_configuration));
    !autoSave &&
      (await updateFileDetails(
        file_meta.file_id,
        file_meta.status,
        new Date(),
        {
          mode: 'regular',
          qcCompletedTime: file_meta.qcCompletedTime,
          qcStartedTime: file_meta.qcStartedTime,
        },
        user._id as unknown as string
      ));
    !autoSave &&
      (await deleteCache(`viewing_doc_${getFile.projectId._id}_${fileId}`));

    !autoSave &&
      (await enqueueJob({
        actionType: AUDIT_ACTIONS.OTHER,
        timestamp: new Date(),
        userId: user._id ? user._id : '',
        orgIds: null,
        entityType: ENTITY.QC_SCREEN,
        meta: {
          fileId: fileId,
          description: `Updated the file ${getFile.status}`,
        },
      }));
    return 'Updated Successfully';
  } catch (err) {
    console.log(err);
    throw new AppError(
      `File update Error`,
      err as unknown as string,
      httpStatus.NOT_ACCEPTABLE,
      true
    );
  }
};

const addCommentsTofile = async (
  comment: AddCommentsToFileSchemaT,
  fileId: string,
  user: AccessTokenPayload
) => {
  await fileAddComment(
    {
      ...comment,
      comment_posted: new Date(),
      name: user.display_name,
      role: user.role,
    },
    fileId
  );

  await enqueueJob({
    actionType: AUDIT_ACTIONS.OTHER,
    timestamp: new Date(),
    userId: user._id ? user._id : '',
    orgIds: null,
    entityType: ENTITY.QC_SCREEN,
    meta: {
      fileId: fileId,
      description: `Add comments to file by ${user.display_name}`,
      userInfo: user,
    },
  });
  return 'Added Comments Successfully';
};

const viewCommentsFile = async ({
  fileId,
  userDetails,
}: {
  fileId: string;
  userDetails: AccessTokenPayload;
}) => {
  const commentsList = await fileViewComment(fileId);
  if (!commentsList) {
    throw new AppError(
      `File Not Found`,
      `File Not Found`,
      httpStatus.NOT_FOUND,
      true
    );
  }

  await enqueueJob({
    actionType: AUDIT_ACTIONS.OTHER,
    timestamp: new Date(),
    userId: userDetails._id ? userDetails._id : '',
    orgIds: null,
    entityType: ENTITY.QC_SCREEN,
    meta: {
      fileId: fileId,
      description: `View comments for file by ${userDetails.display_name}`,
      userInfo: userDetails,
    },
  });

  return commentsList.commentHistory ? commentsList.commentHistory : [];
};

const getFileDetails = async ({
  fileId,
  userDetails,
}: {
  fileId: string;
  userDetails: AccessTokenPayload;
}) => {
  const fileMetaDetails = await fileGet({ fileId });

  if (!fileMetaDetails) {
    throw new AppError(
      `File Not Found`,
      `File Not Found`,
      httpStatus.NOT_FOUND,
      true
    );
  }

  const checkFileIdAssignedToAnyOtherUser = await getCache(
    `viewing_doc_${fileMetaDetails.projectId._id}_${fileId}`
  );

  if (checkFileIdAssignedToAnyOtherUser !== null) {
    if (checkFileIdAssignedToAnyOtherUser !== userDetails._id) {
      throw new AppError(
        `File viewing by other user`,
        `File viewing by other user`,
        httpStatus.NOT_ACCEPTABLE,
        true
      );
    }
  }

  const fileMetaDetailsStructure = {
    file_meta: {
      file_id: fileMetaDetails?._id,
      pdf: fileMetaDetails?.pdf_path,
      filename: fileMetaDetails?.name,
      parent_document: fileMetaDetails?.child_files,
      child_documents: fileMetaDetails?.child_files,
      created_at: fileMetaDetails?.createdAt,
      tags: fileMetaDetails?.metadata ? fileMetaDetails.metadata : {},
      submitted_by: fileMetaDetails?.submitted_by,
      mark_for_review_by: fileMetaDetails?.mark_for_review_by,
      status: fileMetaDetails?.status,
      completedAt: fileMetaDetails?.completedAt,
    },
  };
  const documentVerified: Record<string, boolean> = {};
  let totalNumberOfPages = 0;
  const pageDetailsPromises =
    fileMetaDetails?.document
      .filter((document) => !document.isDeleted)
      .map(async (item) => {
        const pages = await pageGetByDocumentId(item._id, fileMetaDetails._id);
        const pagesDict: Record<string, IPage> = {};
        pages.forEach((page) => {
          pagesDict[page.id] = page;
          totalNumberOfPages = totalNumberOfPages + 1;
        });
        documentVerified[item._id] = item.isUserVerified;
        console.log({
          doc_id: item._id,
          doctype_id: item.docType_id ? item.docType_id : null,
          isDeleted: item.isDeleted,
          pages: pagesDict,
        });
        return {
          doc_id: item._id,
          doctype_id: item.docType_id ? item.docType_id : null,
          isDeleted: item.isDeleted,
          pages: pagesDict,
        };
      }) ?? [];
  const pageDetails = await Promise.all(pageDetailsPromises);
  // const updatePageDetails = pageDetails.filter(document => Object.keys(document.pages).length)

  const projectConfigurationDetails = await getProjectById(
    fileMetaDetails?.projectId as unknown as string
  );

  if (!projectConfigurationDetails?.projectConfiguration) {
    console.error('Project configuration details are missing.');
    return;
  }

  const projectConfigurationMetaFieldsDetails: Record<
    string,
    {
      fieldsConfiguration: Record<string, unknown>;
      dependencyDropdown_json_value: Record<string, unknown>;
    }
  > = {};

  const availableDocTypes: Record<
    string,
    {
      doc_id: string;
      doc_type: string;
      doc_type_title: string;
    }
  > = {};

  let fieldsData: unknown = {};

  await Promise.all(
    projectConfigurationDetails?.projectConfiguration.map(
      async (configuration: LeanDocument<IDocumentTypeSupport>) => {
        if (configuration.isDeleted) {
          return;
        }

        projectConfigurationMetaFieldsDetails[configuration._id] = {
          fieldsConfiguration: {},
          dependencyDropdown_json_value: {},
        };

        const dependencyDropdownValueForDocumentType =
          await getDependencyDropdownJson(
            fileMetaDetails.projectId as unknown as string,
            configuration._id
          );

        const projectConfigurationFields: Record<
          string,
          {
            _id?: string;
            fields: unknown;
            isDeleted: boolean;
            key: string;
            name: string;
            orientation: string;
            type: string;
            pageSpecific: boolean;
          }
        > = {};

        configuration.fieldsConfiguration.forEach((fields) => {
          if (fields.isDeleted) {
            return;
          }

          if (fields.type === 'single') {
            const singleField: Record<string, unknown> = {};
            singleField[fields.fields[0].key] = fields.fields[0];
            projectConfigurationFields[
              `${configuration.docType}@${fields.key}`
            ] = { ...fields, fields: singleField };
          }
          if (fields.type === 'multipart') {
            const multipartFields: Record<string, unknown> = {};
            fields.fields.forEach((field) => {
              multipartFields[field.key] = field;
            });
            projectConfigurationFields[
              `${configuration.docType}@multipart@${fields.key}`
            ] = { ...fields, fields: multipartFields };
          }
          if (fields.type === 'collection') {
            const collectionFields: Record<string, unknown> = {};
            fields.fields.forEach((field) => {
              collectionFields[field.key] = field;
            });
            projectConfigurationFields[
              `${configuration.docType}@collection@${fields.key}`
            ] = { ...fields, fields: collectionFields };
          }
        });
        projectConfigurationMetaFieldsDetails[configuration._id][
          'fieldsConfiguration'
        ] = projectConfigurationFields;

        projectConfigurationMetaFieldsDetails[configuration._id][
          'dependencyDropdown_json_value'
        ] = dependencyDropdownValueForDocumentType.length
          ? {
              path: dependencyDropdownValueForDocumentType[0].path,
              dependencydropdown_json_value_id:
                dependencyDropdownValueForDocumentType[0]._id,
              value: dependencyDropdownValueForDocumentType[0].value,
            }
          : {};

        const availableDocTypesDetails = {
          doc_id: configuration._id,
          doc_type: configuration.docType,
          doc_type_title: configuration.docType,
        };

        availableDocTypes[configuration._id] = availableDocTypesDetails;

        fieldsData = await documentsFieldProcess(fileMetaDetails.document);
      }
    )
  );

  await enqueueJob({
    actionType: AUDIT_ACTIONS.OTHER,
    timestamp: new Date(),
    userId: userDetails._id ? userDetails._id : '',
    orgIds: null,
    entityType: ENTITY.QC_SCREEN,
    meta: {
      fileId: fileId,
      description: `Served the file to ${userDetails.display_name} from ${fileMetaDetailsStructure.file_meta.status}`,
      file_status: fileMetaDetailsStructure.file_meta.status,
    },
  });

  return {
    ...fileMetaDetailsStructure,
    documenttype_configuration: projectConfigurationMetaFieldsDetails,
    document_pages: pageDetails,
    document_field_values: fieldsData,
    document_verified: documentVerified,
    available_doc_types: availableDocTypes,
    totalNumberOfPages: totalNumberOfPages,
  };
};

const updateFileActivityCache = async (
  projectId: string,
  fileId: string,
  user: AccessTokenPayload
) => {
  try {
    const getKeyFromCache = await getCache(
      `viewing_doc_${projectId}_${fileId}`
    );
    if (getKeyFromCache && getKeyFromCache === user._id) {
      await setExpire(`viewing_doc_${projectId}_${fileId}`);
      return true;
    } else {
      throw new AppError(
        `File activity expired for user`,
        `File activity expired for user`,
        httpStatus.NOT_EXTENDED,
        true
      );
    }
  } catch (err) {
    console.log(err);
    throw new AppError(
      `file activity error`,
      `file activity error`,
      httpStatus.FORBIDDEN,
      true
    );
  }
};

const getFileHistory = async ({ fileId }: { fileId: string }) => {
  try {
    const fileHistoryList = await fileQuerySelect(
      fileId,
      'activityTracker',
      'activityTracker.User'
    );
    if (fileHistoryList?.activityTracker) {
      return fileHistoryList.activityTracker;
    }
    return [];
  } catch (err) {
    throw new AppError(
      `file activity error`,
      err as unknown as string,
      httpStatus.FORBIDDEN,
      true
    );
  }
};

export {
  acceptFileToQueue,
  updateFile,
  addCommentsTofile,
  viewCommentsFile,
  getFileDetails,
  updateFileActivityCache,
  getFileHistory,
};
