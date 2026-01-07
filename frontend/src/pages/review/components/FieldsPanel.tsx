/* eslint-disable @typescript-eslint/no-explicit-any */
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';

import { themeConfig } from '../../../theme';
import AiIcon from '../../../assets/icons/AI';
import VerifiedIcon from '../../../assets/icons/Verified';
import UnknownIcon from '../../../assets/icons/Unknown';
import GridOnIcon from '@mui/icons-material/GridOn';
import Tooltip from '../../../components/atom/tooltip/Tooltip';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

import { useDispatch } from 'react-redux';
import {
  updateFileFieldDetails,
  updateNewDropdownOption,
} from '../../../store/Slice/reviewDocumentDetailsSlice';
import {
  updateCollectionOpen,
  updateFieldFocus,
  updateFileFieldsError,
} from '../../../store/Slice/reviewPageSelectionSlice';
import { useEffect, useState } from 'react';
import Loader from '../../../components/atom/loader/Loader';

import FieldsDataTypeInput from './FieldsInput';

interface IFieldsPanel {
  pageSpecific: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  selectedPage: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  documentDetails: any;
  verifiedDocument: boolean;
  fileFieldsError: Record<string, Record<string, unknown>>;
}

interface ISingleField {
  fieldKey?: string;
  label: string;
  isMandatory: boolean;
  isVerifiedField: boolean;
  isAIField: boolean;
  pageSpecific: boolean;
  fieldChange: any;
  field: any;
  documentDetails: any;
  isUnknown: boolean;
  hidden: boolean;
  typeOfInput: string;
  dependencyDropdownFieldConfiguration?: any;
  dependencyDropdownJson?: any;
  selectedDocumentId: string;
  selectedDocumentTypeId: string;
  allowAddOption: boolean;
  // fileFieldsError: Record<string, Record<string, any>>;
  fileFieldsError: any;
  verifiedDocument: boolean;
  handleFileFieldsError: any;
  pageNumber: string | number;
  readOnly: boolean;
  fieldFocus: Record<string, string>;
  listOptions: string[];
  documentTypeName?: string;
  fieldFormat: string;///////
}

interface IMultipartField {
  multipartLabel: string;
  multipartFields: any;
  documentDetails: any;
  selectedPage: any;
  fieldChange: any;
  pageSpecific: boolean;
  fileFieldsError: Record<string, Record<string, unknown>>;
  pageNumber: number;
  verifiedDocument: boolean;
  dependencyDropdownJson: any;
  fieldFocus: Record<string, string>;
}

const TYPEOFFIELD = {
  SINGLE: 'single',
  MULTIPART: 'multipart',
  COLLECTION: 'collection',
  UNKNOWN: 'unknown',
};

const addNewDependencyDropdown = ({
  fieldkey,
  newValue,
  selectedDocumentId,
  selectedDocumentTypeId,
  documentDetails,
}: {
  fieldkey: string;
  newValue: string;
  selectedDocumentId: string;
  selectedDocumentTypeId: string;
  documentDetails: any;
}) => {
  const { path, value } =
    documentDetails.documenttype_configuration[selectedDocumentTypeId][
      'dependencyDropdown_json_value'
    ];
  let currentObj = value;
  const pathArray: any = [];

  if (path[`keys-${fieldkey}`].length) {
    const rootKey = path[`keys-${fieldkey}`][0].split('-')[1];
    const rootKeyValue: any = Object.values(
      documentDetails.document_field_values[selectedDocumentId]
    )
      .map((item: any) => {
        if (item.type === TYPEOFFIELD.SINGLE) {
          if (item.key === rootKey) {
            return item.field;
          }
        }
        if (item.type === TYPEOFFIELD.MULTIPART) {
          return Object.values(item.field).forEach((multipart_item: any) => {
            if (multipart_item.key === rootKey) {
              return item;
            }
          });
        }
      })
      .filter((item) => item !== undefined);
    path[`keys-${fieldkey}`].map((item: string) => {
      const pathItem = item.split('-')[1];
      const identifyValueOfKeyFromFieldsValue: any = Object.values(
        documentDetails.document_field_values[selectedDocumentId]
      )
        .map((item: any) => {
          if (item.type === TYPEOFFIELD.SINGLE) {
            if (item.key === pathItem) {
              return item.field;
            }
          }
          if (item.type === TYPEOFFIELD.MULTIPART) {
            return Object.values(item.field).forEach((multipart_item: any) => {
              if (multipart_item.key === pathItem) {
                return item;
              }
            });
          }
        })
        .filter((item) => item !== undefined);
      pathArray.push(item);
      pathArray.push(identifyValueOfKeyFromFieldsValue[0].normalized_value);
    });

    for (const pathKey of pathArray) {
      currentObj = currentObj[pathKey];
      if (!currentObj) return; // Return if the key doesn't exist
    }

    if (`keys-${fieldkey}` in currentObj) {
      currentObj = {
        ...currentObj,
        [`keys-${fieldkey}`]: {
          ...currentObj[`keys-${fieldkey}`],
          [newValue]: {},
        },
      };
    } else {
      currentObj = { ...currentObj, [`keys-${fieldkey}`]: {} };
      currentObj = {
        ...currentObj,
        [`keys-${fieldkey}`]: {
          ...currentObj[`keys-${fieldkey}`],
          [newValue]: {},
        },
      };
    }
    currentObj = {
      ...value,
      [path[`keys-${fieldkey}`][0]]: {
        ...value[path[`keys-${fieldkey}`][0]],
        [rootKeyValue[0].normalized_value]: currentObj,
      },
    };
  } else {
    const updatedCurrentObj = {
      ...currentObj[`keys-${fieldkey}`],
      [newValue]: {},
    };
    currentObj = { ...currentObj, [`keys-${fieldkey}`]: updatedCurrentObj };
  }

  return currentObj;
};

const MultipartField = ({
  multipartFields,
  documentDetails,
  selectedPage,
  fieldChange,
  pageSpecific,
  fileFieldsError,
  pageNumber,
  verifiedDocument,
  dependencyDropdownJson,
  fieldFocus,
  
}: IMultipartField) => {
  const dispatch = useDispatch();

  const getDependencyDropdownOptions = (fieldKey: string) => {
    if (Object.keys(dependencyDropdownJson).length) {
      const path = dependencyDropdownJson.path[`keys-${fieldKey}`];
      if (path.length) {
        let narrowDropdown: any = dependencyDropdownJson.value;
        for (let i = 0; i < path.length; i++) {
          const pathItem = path[i].split('-')[1];
          const identifyValueOfKeyFromFieldsValue: any = Object.values(
            documentDetails.document_field_values[
              selectedPage.selecteddocumentId
            ]
          )
            .map((item: any) => {
              if (item.type === TYPEOFFIELD.SINGLE) {
                if (item.key === pathItem) {
                  return item.field;
                }
              }
              if (item.type === TYPEOFFIELD.MULTIPART) {
                let multipartItem = {};
                Object.values(item.field).forEach((multipart_item: any) => {
                  if (multipart_item.key === pathItem) {
                    multipartItem = multipart_item;
                  }
                });
                return multipartItem;
              }
            })
            .filter((item) => item !== undefined);
          if (identifyValueOfKeyFromFieldsValue.length) {
            const fieldValue =
              identifyValueOfKeyFromFieldsValue[0]['normalized_value'];
            if (
              narrowDropdown !== null &&
              fieldValue !== '' &&
              narrowDropdown[`keys-${pathItem}`]
            ) {
              if (
                Object.keys(narrowDropdown[`keys-${pathItem}`]).includes(
                  fieldValue
                )
              ) {
                const updatedValue =
                  narrowDropdown[`keys-${pathItem}`][fieldValue];
                narrowDropdown = updatedValue;
              } else {
                narrowDropdown = undefined;
                break;
              }
            } else {
              break;
            }
          }
        }
        if (narrowDropdown === undefined || narrowDropdown === null) {
          return [];
        }
        if (
          typeof narrowDropdown === 'object' &&
          narrowDropdown[`keys-${fieldKey}`] !== null
        ) {
          if (typeof narrowDropdown[`keys-${fieldKey}`] === 'string') {
            return [narrowDropdown[`keys-${fieldKey}`]];
          } else {
            if (narrowDropdown[`keys-${fieldKey}`] === undefined) {
              return [];
            }
            return Object.keys(narrowDropdown[`keys-${fieldKey}`]);
          }
        }
      } else {
        return Object.keys(dependencyDropdownJson.value[`keys-${fieldKey}`]);
      }
    }
    return [];
  };

  return (
    <div key={multipartFields._id} style={{ marginTop: '16px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          marginBottom: '10px',
        }}
      >
        <Typography variant="h6">{multipartFields['name']}</Typography>
        {pageSpecific && (
          <div
            style={{
              marginLeft: '15px',
              backgroundColor: `#EDEDFC`,
              color: '#023EA1',
              padding: '7px',
              borderRadius: '12px',
              width: '84px',
              height: '14px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Typography
              variant="subtitle2"
              sx={{
                fontSize: '10px',
                lineHeight: '24px',
                fontWeight: '500',
              }}
            >
              Page Specific
            </Typography>
          </div>
        )}
      </div>
      <div style={{ border: '1px solid #cccc', backgroundColor: '#F5F5F5' }}>
        {Object.keys(multipartFields.fields)
          .filter((key) => !multipartFields.fields[key]['hidden'])
          .map((multiField: any) => (
            <div
              style={{
                // border: '1px solid #ccc',
                padding: '5px',
              }}
              key={multipartFields.fields[multiField].key}
            >
              <div style={{ marginTop: '5px' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <Typography variant="caption" sx={{ marginRight: '0.5rem' }}>
                    {multipartFields.fields[multiField].name}
                  </Typography>
                  <Typography
                    variant="h2"
                    color={themeConfig.PRIMARY_MAIN_COLOR}
                  >
                    {multipartFields.fields[multiField]['mandatory'] ? '*' : ''}
                  </Typography>
                  {multipartFields.fields[multiField]['isAIBuildIn'] && (
                    <Tooltip title="AI Generated" placement="bottom">
                      <div style={{ marginLeft: '15px' }}>
                        <AiIcon />
                      </div>
                    </Tooltip>
                  )}
                  <div>
                    {multipartFields.fields[multiField]['readOnly'] && (
                      <VerifiedIcon color="green" />
                    )}
                  </div>
                </div>
                <div
                  style={{
                    marginLeft: '-5px',
                    marginRight: '-5px',
                    marginTop: '5px',
                    paddingBottom: '8px',
                  }}
                >
                  <FieldsDataTypeInput
                    label={multipartFields.fields[multiField].name}
                    type={multipartFields.fields[multiField].type}
                    value={
                      pageSpecific
                        ? documentDetails['document_field_values'][
                            selectedPage.selecteddocumentId
                          ][`${pageNumber}@multipart@${multipartFields.key}`][
                            'field'
                          ][multiField]['normalized_value']
                        : documentDetails['document_field_values'][
                            selectedPage.selecteddocumentId
                          ][`multipart@${multipartFields.key}`]['field'][
                            multiField
                          ]['normalized_value']
                    }
                    readOnly={
                      multipartFields.fields[multiField].readOnly
                        ? true
                        : verifiedDocument
                          ? true
                          : false
                    }
                    dependencyDropdownOptions={
                      multipartFields.fields[multiField].type ===
                      'dependencydropdown'
                        ? getDependencyDropdownOptions(
                            multipartFields.fields[multiField].key
                          )
                        : []
                    }
                    handleOnChange={(e: any) => {
                      const typeOfField =
                        multipartFields.fields[multiField].type;
                      if (
                        typeOfField === 'nonDependencydropdown' ||
                        typeOfField === 'dependencydropdown'
                      ) {
                        const addedNewOption = Array.isArray(e) ? true : false;
                        if (addedNewOption) {
                          const findTheNewOption = e.filter(
                            (item: {
                              label: string;
                              value: string;
                              added: boolean;
                            }) => item.added
                          );
                          if (typeOfField === 'nonDependencydropdown') {
                            const listOfOptions =
                              documentDetails.documenttype_configuration[
                                selectedPage?.selectedDocumentTypeId
                              ]['fieldsConfiguration'][
                                `${selectedPage.documentTypeName}@multipart@${multipartFields.key}`
                              ][`fields`][multiField].value;
                            dispatch(
                              updateNewDropdownOption({
                                payload: {
                                  documentDetails: documentDetails,
                                  options: [
                                    ...listOfOptions,
                                    findTheNewOption[0].value,
                                  ],
                                  newOptions: findTheNewOption[0].value,
                                  documentId:
                                    selectedPage.selectedDocumentTypeId,
                                  fieldName:
                                    documentDetails.documenttype_configuration[
                                      selectedPage?.selectedDocumentTypeId
                                    ]['fieldsConfiguration'][
                                      `${selectedPage.documentTypeName}@multipart@${multipartFields.key}`
                                    ][`fields`][multiField].key,
                                  fieldKey: `${selectedPage.documentTypeName}@multipart@${multipartFields.key}`,
                                  fieldType:
                                    documentDetails.documenttype_configuration[
                                      selectedPage?.selectedDocumentTypeId
                                    ]['fieldsConfiguration'][
                                      `${selectedPage.documentTypeName}@multipart@${multipartFields.key}`
                                    ]['type'],
                                },
                                type: 'nonDependencydropdownOption',
                              })
                            );
                          } else {
                            // console.log('dependencyDropdown', findTheNewOption);
                          }
                        } else {
                          fieldChange(
                            multipartFields,
                            multiField,
                            e.target.value,
                            multipartFields['pageSpecific'],
                            pageNumber
                          );
                        }
                      } else {
                        fieldChange(
                          multipartFields,
                          multiField,
                          e.target.value,
                          pageSpecific,
                          pageNumber
                        );
                      }
                    }}
                    onClick={() => {
                      if (pageNumber !== 0) {
                        dispatch(
                          updateFieldFocus({
                            fieldFocus: pageSpecific
                              ? `${pageNumber}@multipart@${multipartFields['key']}`
                              : `multipart@${multipartFields['key']}`,
                            documentDetails: documentDetails,
                            multipartField: multiField,
                            focusFieldDocumentTypeId:
                              selectedPage?.selectedDocumentTypeId,
                            focusFieldDocumentId:
                              selectedPage.selecteddocumentId,
                            focusFieldPageSpecific: pageSpecific,
                          })
                        );
                      }
                    }}
                    listOptions={
                      multipartFields.fields[multiField].type ===
                      'nonDependencydropdown'
                        ? multipartFields.fields[multiField].value
                          ? multipartFields.fields[multiField].value
                          : []
                        : []
                    }
                    allowAddOption={
                      multipartFields.fields[multiField].allowAddOption
                    }
                    errors={
                      fileFieldsError[selectedPage.selecteddocumentId]
                        ? pageSpecific
                          ? fileFieldsError[selectedPage.selecteddocumentId][
                              `${pageNumber}@${multiField as string}`
                            ]
                          : fileFieldsError[selectedPage.selecteddocumentId][
                              multiField as string
                            ]
                        : {}
                    }
                    focus={
                      pageSpecific
                        ? fieldFocus.focusGroupKey ===
                            `${pageNumber}@multipart@${multipartFields.key}` &&
                          fieldFocus.focusElementKey ===
                            multipartFields.fields[multiField].key
                          ? true
                          : false
                        : fieldFocus.focusGroupKey ===
                              `multipart@${multipartFields.key}` &&
                            fieldFocus.focusElementKey ===
                              multipartFields.fields[multiField].key
                          ? true
                          : false
                    }
                    fieldformat={
                      multipartFields.fields[multiField]['fieldFormat']
                    }
                  />
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};

const SinglepartField = ({
  fieldKey,
  label,
  typeOfInput,
  isMandatory,
  isAIField,
  isVerifiedField,
  pageSpecific,
  fieldChange,
  documentDetails,
  field,
  isUnknown,
  dependencyDropdownJson,
  selectedDocumentId,
  selectedDocumentTypeId,
  documentTypeName,
  fieldFocus,
  allowAddOption,
  fileFieldsError,
  pageNumber,
  readOnly,
  verifiedDocument,
  listOptions,
  hidden,
  fieldFormat,
}: ISingleField) => {
  const dispatch = useDispatch();

  const getDependencyDropdownOptions = () => {
    if (Object.keys(dependencyDropdownJson).length) {
      const path = dependencyDropdownJson.path[`keys-${fieldKey}`];
      if (path.length) {
        let narrowDropdown: any = dependencyDropdownJson.value;
        for (let i = 0; i < path.length; i++) {
          const pathItem = path[i].split('-')[1];
          const identifyValueOfKeyFromFieldsValue: any = Object.values(
            documentDetails.document_field_values[selectedDocumentId]
          )
            .map((item: any) => {
              if (item.type === TYPEOFFIELD.SINGLE) {
                if (item.key === pathItem) {
                  return item.field;
                }
              }
              if (item.type === TYPEOFFIELD.MULTIPART) {
                return Object.values(item.field).forEach(
                  (multipart_item: any) => {
                    if (multipart_item.key === pathItem) {
                      return item;
                    }
                  }
                );
              }
            })
            .filter((item) => item !== undefined);
          if (identifyValueOfKeyFromFieldsValue.length) {
            const fieldValue =
              identifyValueOfKeyFromFieldsValue[0]['normalized_value'];
            if (
              narrowDropdown !== null &&
              fieldValue !== '' &&
              narrowDropdown[`keys-${pathItem}`]
            ) {
              if (
                Object.keys(narrowDropdown[`keys-${pathItem}`]).includes(
                  fieldValue
                )
              ) {
                const updatedValue =
                  narrowDropdown[`keys-${pathItem}`][fieldValue];
                narrowDropdown = updatedValue;
              } else {
                narrowDropdown = undefined;
                break;
              }
            } else {
              break;
            }
          }
        }

        if (narrowDropdown === undefined || narrowDropdown === null) {
          return [];
        }

        if (
          typeof narrowDropdown === 'object' &&
          narrowDropdown[`keys-${fieldKey}`] !== null
        ) {
          if (typeof narrowDropdown[`keys-${fieldKey}`] === 'string') {
            return [narrowDropdown[`keys-${fieldKey}`]];
          } else {
            if (narrowDropdown[`keys-${fieldKey}`] === undefined) {
              return [];
            }
            return Object.keys(narrowDropdown[`keys-${fieldKey}`]);
          }
        }
      } else {
        return Object.keys(dependencyDropdownJson.value[`keys-${fieldKey}`]);
      }
    }
    return [];
  };

  return (
    <div>
      {!hidden && (
        <div key={field._id} style={{ marginTop: '16px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Typography variant="h6">{label}</Typography>
            <Typography variant="h2" color={themeConfig.PRIMARY_MAIN_COLOR}>
              {isMandatory ? '*' : ''}
            </Typography>
            {pageSpecific && (
              <div
                style={{
                  marginLeft: '15px',
                  backgroundColor: `#EDEDFC`,
                  color: '#023EA1',
                  padding: '7px',
                  borderRadius: '12px',
                  width: '84px',
                  height: '14px',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontSize: '10px',
                    lineHeight: '24px',
                    fontWeight: '500',
                  }}
                >
                  Page Specific
                </Typography>
              </div>
            )}
            {isAIField && (
              <Tooltip title="AI Generated" placement="bottom">
                <div style={{ marginLeft: '15px' }}>
                  <AiIcon />
                </div>
              </Tooltip>
            )}
            <div>{isVerifiedField && <VerifiedIcon color="green" />}</div>
            {isUnknown && (
              <Tooltip title="unknown" placement="bottom">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginLeft: '15px',
                  }}
                >
                  {isUnknown && <UnknownIcon style={{ width: '15px' }} />}
                </div>
              </Tooltip>
            )}
          </div>
          <FieldsDataTypeInput
            label={fieldKey as string}
            type={typeOfInput}
            focus={
              pageSpecific
                ? fieldFocus.focusGroupKey ===
                  `${pageNumber}@single@${fieldKey}`
                  ? true
                  : false
                : fieldFocus.focusGroupKey === `single@${fieldKey}`
                  ? true
                  : false
            }
            value={
              pageSpecific
                ? field[`${pageNumber}@single@${fieldKey}`]['field'][
                    'normalized_value'
                  ]
                : field[`single@${fieldKey}`]['field']['normalized_value']
            }
            handleOnChange={(e: any) => {
              if (
                typeOfInput === 'nonDependencydropdown' ||
                typeOfInput === 'dependencydropdown'
              ) {
                const addedNewOption = Array.isArray(e) ? true : false;
                if (addedNewOption) {
                  if (typeOfInput === 'nonDependencydropdown' && fieldKey) {
                    const findTheNewOption = e.filter(
                      (item: {
                        label: string;
                        value: string;
                        added: boolean;
                      }) => item.added
                    );
                    const listOfOptions = fieldKey
                      ? documentDetails.documenttype_configuration[
                          selectedDocumentTypeId
                        ]['fieldsConfiguration'][
                          `${documentTypeName}@${fieldKey}`
                        ]['fields'][fieldKey].value
                      : [];
                    dispatch(
                      updateNewDropdownOption({
                        payload: {
                          documentDetails: documentDetails,
                          options: [
                            ...listOfOptions,
                            findTheNewOption[0].value,
                          ],
                          documentId: selectedDocumentTypeId,
                          newOptions: findTheNewOption[0].value,
                          fieldName:
                            documentDetails.documenttype_configuration[
                              selectedDocumentTypeId
                            ]['fieldsConfiguration'][
                              `${documentTypeName}@${fieldKey}`
                            ][`fields`][fieldKey].key,
                          fieldKey: `${documentTypeName}@${fieldKey}`,
                          fieldType:
                            documentDetails.documenttype_configuration[
                              selectedDocumentTypeId
                            ]['fieldsConfiguration'][
                              `${documentTypeName}@${fieldKey}`
                            ]['type'],
                        },
                        type: 'nonDependencydropdownOption',
                      })
                    );
                  } else {
                    const filterNewOption = e.filter(
                      (item: {
                        label: string;
                        value: string;
                        added: boolean;
                      }) => item.added
                    );
                    const updatedValue = addNewDependencyDropdown({
                      documentDetails: documentDetails,
                      fieldkey: fieldKey as unknown as string,
                      selectedDocumentId: selectedDocumentId,
                      selectedDocumentTypeId: selectedDocumentTypeId,
                      newValue: filterNewOption[0].value,
                    });
                    dispatch(
                      updateNewDropdownOption({
                        payload: {
                          documentDetails: documentDetails,
                          documentId: selectedDocumentTypeId,
                          newValue: updatedValue,
                        },
                        type: 'dependencydropdownOption',
                      })
                    );
                  }
                } else {
                  const getSingleField = pageSpecific
                    ? field[`${pageNumber}@single@${fieldKey}`]
                    : field[`single@${fieldKey}`];
                  fieldChange(
                    getSingleField.key,
                    getSingleField.docId,
                    e.target.value,
                    TYPEOFFIELD.SINGLE,
                    getSingleField.pageSpecific,
                    getSingleField.pageNumber
                  );
                }
              } else {
                fieldChange(
                  fieldKey,
                  selectedDocumentId,
                  e.target.value,
                  TYPEOFFIELD.SINGLE,
                  pageSpecific,
                  pageNumber
                );
                if (isMandatory && e.target.value === '') {
                  dispatch(
                    updateFileFieldsError({
                      fileFieldsError: {
                        ...fileFieldsError,
                        [selectedDocumentId]: {
                          ...fileFieldsError[selectedDocumentId],
                          [fieldKey as string]: {
                            ...fileFieldsError[selectedDocumentId][
                              fieldKey as string
                            ],
                            error: true,
                            errorMessage: 'mandatory',
                          },
                        },
                      },
                    })
                  );
                }
                if (
                  fileFieldsError[selectedDocumentId][fieldKey as string].error
                ) {
                  switch (
                    fileFieldsError[selectedDocumentId][fieldKey as string]
                      .errorMessage
                  ) {
                    case 'mandatory':
                      if (e.target.value !== '') {
                        dispatch(
                          updateFileFieldsError({
                            fileFieldsError: {
                              ...fileFieldsError,
                              [selectedDocumentId]: {
                                ...fileFieldsError[selectedDocumentId],
                                [fieldKey as string]: {
                                  ...fileFieldsError[selectedDocumentId][
                                    fieldKey as string
                                  ],
                                  error: false,
                                  errorMessage: '',
                                },
                              },
                            },
                          })
                        );
                      }
                  }
                }
              }
            }}
            listOptions={
              typeOfInput === 'nonDependencydropdown' ? listOptions : []
            }
            onClick={() => {
              if (pageSpecific) {
                dispatch(
                  updateFieldFocus({
                    fieldFocus: `${pageNumber}@single@${fieldKey}`,
                    documentDetails: documentDetails,
                    multipartField: '',
                    focusFieldDocumentTypeId: selectedDocumentTypeId,
                    focusFieldDocumentId: selectedDocumentId,
                    focusFieldPageSpecific: pageSpecific,
                  })
                );
              } else {
                dispatch(
                  updateFieldFocus({
                    fieldFocus: `single@${fieldKey}`,
                    documentDetails: documentDetails,
                    multipartField: '',
                    focusFieldDocumentTypeId: selectedDocumentTypeId,
                    focusFieldDocumentId: selectedDocumentId,
                    focusFieldPageSpecific: pageSpecific,
                  })
                );
              }
            }}
            dependencyDropdownOptions={
              typeOfInput === 'dependencydropdown'
                ? getDependencyDropdownOptions()
                : []
            }
            readOnly={readOnly ? true : verifiedDocument ? true : false}
            allowAddOption={allowAddOption}
            errors={
              fileFieldsError[selectedDocumentId]
                ? pageSpecific
                  ? fileFieldsError[selectedDocumentId][
                      `${pageNumber}@${fieldKey as string}`
                    ]
                  : fileFieldsError[selectedDocumentId][fieldKey as string]
                : {}
            }
            fieldformat={fieldFormat || field['fieldFormat'] || ''}
          />
        </div>
      )}
    </div>
  );
};

const UnknownField = ({
  fieldKey,
  label,
  typeOfInput,
  isMandatory,
  isAIField,
  isVerifiedField,
  pageSpecific,
  fieldChange,
  documentDetails,
  field,
  isUnknown,
  selectedDocumentId,
  allowAddOption,
  pageNumber,
  readOnly,
  verifiedDocument,
  fieldFocus,
  fieldFormat,
}: ISingleField) => {
  const dispatch = useDispatch();

  return (
    <div key={field._id} style={{ marginTop: '16px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <Typography variant="h6">{label}</Typography>
        <Typography variant="h2" color={themeConfig.PRIMARY_MAIN_COLOR}>
          {isMandatory ? '*' : ''}
        </Typography>
        {isAIField && (
          <Tooltip title="AI Generated" placement="bottom">
            <div style={{ marginLeft: '15px' }}>
              <AiIcon />
            </div>
          </Tooltip>
        )}
        <div>{isVerifiedField && <VerifiedIcon color="green" />}</div>
        {isUnknown && (
          <Tooltip title="unknown" placement="bottom">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                marginLeft: '15px',
              }}
            >
              {isUnknown && <UnknownIcon style={{ width: '15px' }} />}
            </div>
          </Tooltip>
        )}
        {pageSpecific && (
          <div
            style={{
              marginLeft: '15px',
              backgroundColor: `#EDEDFC`,
              color: '#023EA1',
              padding: '7px',
              borderRadius: '12px',
              width: '84px',
              height: '14px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Typography
              variant="subtitle2"
              sx={{
                fontSize: '10px',
                lineHeight: '24px',
                fontWeight: '500',
              }}
            >
              Page Specific
            </Typography>
          </div>
        )}
      </div>
      <FieldsDataTypeInput
        label={fieldKey as string}
        type={typeOfInput}
        value={''}
        focus={fieldFocus.focusGroupKey === `single@${fieldKey}` ? true : false}
        handleOnChange={(e: any) => {
          fieldChange(
            fieldKey,
            selectedDocumentId,
            e.target.value,
            TYPEOFFIELD.SINGLE,
            pageSpecific,
            pageNumber
          );
        }}
        listOptions={[]}
        onClick={() => {
          if (pageNumber !== 0) {
            if (pageSpecific) {
              dispatch(
                updateFieldFocus({
                  fieldFocus: `${pageNumber}@single@${fieldKey}`,
                  documentDetails: documentDetails,
                  multipartField: '',
                  focusFieldDocumentTypeId: '',
                  focusFieldDocumentId: '',
                  focusFieldPageSpecific: false,
                })
              );
            } else {
              dispatch(
                updateFieldFocus({
                  fieldFocus: `single@${fieldKey}`,
                  documentDetails: documentDetails,
                  multipartField: '',
                  focusFieldDocumentTypeId: '',
                  focusFieldDocumentId: '',
                  focusFieldPageSpecific: false,
                })
              );
            }
          }
        }}
        dependencyDropdownOptions={[]}
        readOnly={readOnly ? true : verifiedDocument ? true : false}
        allowAddOption={allowAddOption}
        errors={{}}
        fieldformat={fieldFormat || ''}
      />
    </div>
  );
};

const FieldsPanel = ({
  pageSpecific,
  selectedPage,
  documentDetails,
  fileFieldsError,
  verifiedDocument,
}: IFieldsPanel) => {
  const dispatch = useDispatch();
  const [fieldsLoading, setFieldsLoading] = useState(true);
  const [pageContainsFields, setPageContainsFields] = useState<string[]>([]);

  const fieldChange = (
    fieldId: string,
    docId: string,
    value: string,
    type: string,
    pageSpecific: boolean,
    pageNumber: number
  ) => {
    const fieldChangedId = {
      documentId: '',
      type: '',
      fieldId: '',
      pageSpecific: false,
      pageNumber: 0,
    };
    if (type === TYPEOFFIELD.SINGLE) {
      fieldChangedId['documentId'] = docId;
      fieldChangedId['type'] = TYPEOFFIELD.SINGLE;
      fieldChangedId['fieldId'] = fieldId;
      fieldChangedId['pageSpecific'] = pageSpecific;
      fieldChangedId['pageNumber'] = pageNumber;
      dispatch(
        updateFileFieldDetails({
          fieldChangedId,
          documentDetails,
          value,
          fileFieldsError,
        })
      );
    }
  };

  const multifieldChange = (
    multipartFields: any,
    multiField: any,
    value: string,
    pageSpecific: boolean,
    pageNumber: number
  ) => {
    const fieldChangedId = {
      documentId: selectedPage.selecteddocumentId,
      type: 'multipart',
      multipartFieldId: multipartFields['key'],
      fieldId: multipartFields.fields[multiField],
      pageSpecific: pageSpecific,
      pageNumber: pageNumber,
    };
    dispatch(
      updateFileFieldDetails({
        fieldChangedId,
        documentDetails,
        value,
        fileFieldsError,
      })
    );
  };

  const handleFileFieldsError = (errors: any) => {
    console.log(errors);
    // dispatch(updateFileFieldsError({ fileFieldsError: errors }));
  };

  const FieldRendering = (type: string, item: any) => {
    // console.log('field rendering item', item);
    switch (type) {
      case TYPEOFFIELD.SINGLE:
        return (
          <SinglepartField
            fieldKey={item.key}
            label={item.name}
            typeOfInput={item.fields[item.key]['type']}
            isMandatory={item.fields[item.key]['mandatory']}
            allowAddOption={item.fields[item.key]['allowAddOption']}
            hidden={item.fields[item.key]['hidden']}
            isAIField={item.fields[item.key]['isAIBuildIn']}
            pageSpecific={item.pageSpecific}
            dependencyDropdownFieldConfiguration={
              item.fields[item.key]['type'] === 'dependencydropdown'
                ? item.fields[item.key]['dependencydropdownvaluesetId'][
                    'json_dropdown_value_id'
                  ]
                : {}
            } //field configuration of dependency dropdown
            dependencyDropdownJson={
              item.fields[item.key]['type'] === 'dependencydropdown'
                ? documentDetails.documenttype_configuration[
                    selectedPage?.selectedDocumentTypeId
                  ]['dependencyDropdown_json_value']
                : {}
            } //dropdown json value
            fieldChange={fieldChange}
            field={
              documentDetails.document_field_values[
                selectedPage?.selecteddocumentId
              ]
            }
            fieldFocus={selectedPage.fieldOnFocus}
            isVerifiedField={item.fields[item.key]['readOnly']}
            readOnly={item.fields[item.key]['readOnly'] ? true : false}
            isUnknown={false}
            documentDetails={documentDetails}
            selectedDocumentId={selectedPage?.selecteddocumentId}
            fileFieldsError={fileFieldsError}
            handleFileFieldsError={handleFileFieldsError}
            pageNumber={selectedPage.currentPage}
            selectedDocumentTypeId={selectedPage?.selectedDocumentTypeId}
            documentTypeName={selectedPage.documentTypeName}
            verifiedDocument={verifiedDocument}
            listOptions={
              item.fields[item.key]['type'] === 'nonDependencydropdown'
                ? item.fields[item.key]['value']
                  ? item.fields[item.key]['value']
                  : []
                : []
            }
            fieldFormat={item.fields[item.key]['fieldFormat']}
          />
        );
      case TYPEOFFIELD.UNKNOWN:
        return (
          <UnknownField
            fieldKey={item.field.key}
            label={item.field.key}
            isMandatory={false}
            isAIField={false}
            pageSpecific={false}
            hidden={false}
            fieldChange={fieldChange}
            field={item}
            isVerifiedField={false}
            isUnknown={true}
            documentDetails={documentDetails}
            typeOfInput="short"
            selectedDocumentId={selectedPage?.selecteddocumentId}
            fieldFocus={selectedPage.fieldOnFocus}
            allowAddOption={false}
            fileFieldsError={fileFieldsError}
            handleFileFieldsError={handleFileFieldsError}
            verifiedDocument={false}
            selectedDocumentTypeId={''}
            pageNumber={''}
            readOnly={false}
            listOptions={[]}
            fieldFormat={''}
          />
        );
      case TYPEOFFIELD.MULTIPART:
        return (
          <MultipartField
            multipartLabel={item.name}
            documentDetails={documentDetails}
            selectedPage={selectedPage}
            multipartFields={item}
            fieldChange={multifieldChange}
            pageSpecific={item.pageSpecific}
            fileFieldsError={fileFieldsError}
            pageNumber={selectedPage.currentPage}
            fieldFocus={selectedPage.fieldOnFocus}
            dependencyDropdownJson={
              documentDetails.documenttype_configuration[
                selectedPage?.selectedDocumentTypeId
              ]['dependencyDropdown_json_value']
                ? documentDetails.documenttype_configuration[
                    selectedPage?.selectedDocumentTypeId
                  ]['dependencyDropdown_json_value']
                : {}
            } //dropdown json value
            verifiedDocument={verifiedDocument}
          />
        );
      case TYPEOFFIELD.COLLECTION:
        return (
          <div
            style={{ display: 'flex', alignItems: 'center', marginTop: '1rem' }}
          >
            <Typography variant="h6">{item.name}</Typography>
            <IconButton
              sx={{ margin: '1px' }}
              onClick={() => {
                const invertToggle = item.pageSpecific
                  ? !selectedPage.collectionOpened[
                      `${selectedPage.currentPage}@collection@${item.key}`
                    ]
                  : !selectedPage.collectionOpened[`@collection@${item.key}`];
                dispatch(
                  updateCollectionOpen({
                    collectionOpened: {
                      ...selectedPage.collectionOpened,
                      [item.pageSpecific
                        ? `${selectedPage.currentPage}@collection@${item.key}`
                        : `@collection@${item.key}`]: invertToggle,
                    },
                  })
                );
              }}
            >
              {selectedPage.collectionOpened[
                item.pageSpecific
                  ? `${selectedPage.currentPage}@collection@${item.key}`
                  : `@collection@${item.key}`
              ] ? (
                <KeyboardArrowUpIcon fontSize="small" />
              ) : (
                <KeyboardArrowDownIcon fontSize="small" />
              )}
            </IconButton>
            <GridOnIcon sx={{ marginLeft: '5px' }} color="primary" />
          </div>
        );
    }
  };

  useEffect(() => {
    if (pageSpecific) {
      const getDocumentsFields =
        documentDetails.document_field_values[selectedPage.selecteddocumentId];
      const filteringFieldsBelongsToSelectedPage = Object.values(
        getDocumentsFields
      )
        .filter((item: any) =>
          typeof item.pageNumber === 'string'
            ? item.pageNumber
                .split('+')
                .includes(selectedPage.currentPage.toString())
            : item.pageNumber === selectedPage.currentPage
        )
        .map((item: any) => item.key);
      setPageContainsFields(filteringFieldsBelongsToSelectedPage);
    }
    setFieldsLoading(false);
  }, [documentDetails, selectedPage]);

  useEffect(() => {}, [fileFieldsError]);

  useEffect(() => {}, []);

  return (
    <>
      {fieldsLoading ? (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '50%',
          }}
        >
          <Loader size="small" />
        </div>
      ) : (
        <div key="data">
          {Object.values(
            documentDetails.documenttype_configuration[
              selectedPage.selectedDocumentTypeId
            ]['fieldsConfiguration']
          )
            .filter((item: any) => item.type === TYPEOFFIELD.COLLECTION)
            .map((item: any) => {
              return FieldRendering(item.type, item);
            })}
          {pageSpecific
            ? Object.values(
                documentDetails.documenttype_configuration[
                  selectedPage.selectedDocumentTypeId
                ]['fieldsConfiguration']
              )
                .filter(
                  (item: any) =>
                    pageContainsFields.includes(item.key) &&
                    item.type !== TYPEOFFIELD.COLLECTION
                )
                .map((item: any) => {
                  return FieldRendering(item.type, item);
                })
            : Object.values(
                documentDetails.documenttype_configuration[
                  selectedPage.selectedDocumentTypeId
                ]['fieldsConfiguration']
              )
                .filter((item: any) => item.type !== TYPEOFFIELD.COLLECTION)
                .map((item: any) => {
                  return FieldRendering(item.type, item);
                })}
          {Object.values(
            documentDetails.document_field_values[
              selectedPage.selecteddocumentId
            ]
          )
            .filter(
              (item: any) =>
                item.isUnknown && item.pageNumber == selectedPage.currentPage
            )
            .map((item: any) => {
              return FieldRendering(TYPEOFFIELD.UNKNOWN, item);
            })}
        </div>
      )}
    </>
  );
};

export default FieldsPanel;
