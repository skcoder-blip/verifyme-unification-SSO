/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  MaterialReactTable,
  useMaterialReactTable,
} from 'material-react-table';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { updateFieldFocus } from '../../../store/Slice/reviewPageSelectionSlice';
import {
  updateCollectionRow,
  updateFileFieldDetails,
  updateNewDropdownOption,
} from '../../../store/Slice/reviewDocumentDetailsSlice';
import Input from '../../../components/atom/input/Input';
import AddSearchableDropdown from '../../../components/atom/add-searchable-dropdown/AddSearchableDropdown';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';

import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import { themeConfig } from '../../../theme';
import DeleteIcon from '@mui/icons-material/Delete';
import AddCircleOutlinedIcon from '@mui/icons-material/AddCircleOutlined';
import { updateCollectionOpen } from '../../../store/Slice/reviewPageSelectionSlice';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

interface ITableProps {
  addNewRow: (prop: any) => void;
  item: any;
  orientation: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  tableData: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  tableFieldConfiguration: any;
  documentDetails: any;
  selectedPage: any;
  dependencyDropdownJson: any;
  fileFieldsError: any;
  verifiedDocument: boolean;
  tableHeight: number;
}

const TYPEOFFIELD = {
  SINGLE: 'single',
  MULTIPART: 'multipart',
  COLLECTION: 'collection',
};

function updateNestedState(
  obj: any,
  keys: string[],
  updateKey: string,
  updateValue: any
): Record<string, unknown> {
  if (keys.length === 0) return { ...obj, [updateKey]: updateValue };

  const [currentKey, ...remainingKeys] = keys;

  return {
    ...obj,
    [currentKey]: updateNestedState(
      obj[currentKey] || {},
      remainingKeys,
      updateKey,
      updateValue
    ),
  };
}

const addNewDependencyDropdown = ({
  fieldkey,
  newValue,
  documentDetails,
  selectedDocumentTypeId,
  selectedDocumentId,
  currentPageNumber,
  row,
}: {
  fieldkey: string;
  newValue: string;
  selectedDocumentId: string;
  documentDetails: any;
  selectedDocumentTypeId: string;
  currentPageNumber: number;
  row: number;
}) => {
  const { path, value } =
    documentDetails.documenttype_configuration[selectedDocumentTypeId][
      'dependencyDropdown_json_value'
    ];
  let currentObj = value;
  const pathArray: any = [];

  if (path[`keys-${fieldkey}`].length) {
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
                return multipart_item;
              }
            });
          }
          if (
            item.type === TYPEOFFIELD.COLLECTION &&
            item.pageNumber === currentPageNumber
          ) {
            const rowValue = item.field[row].tableRow.filter(
              (collection: any) => {
                if (collection.key === pathItem) {
                  return collection;
                }
              }
            )[0];
            return rowValue;
          }
        })
        .filter((item) => item !== undefined);
      pathArray.push(item);
      pathArray.push(identifyValueOfKeyFromFieldsValue[0].normalized_value);
    });

    for (const pathKey of pathArray) {
      currentObj = currentObj[pathKey];
      if (!currentObj) break;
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

    const updatedValue = updateNestedState(
      value,
      pathArray,
      `keys-${fieldkey}`,
      currentObj[`keys-${fieldkey}`]
    );

    currentObj = updatedValue;
  } else {
    const updatedCurrentObj = {
      ...currentObj[`keys-${fieldkey}`],
      [newValue]: {},
    };
    currentObj = { ...currentObj, [`keys-${fieldkey}`]: updatedCurrentObj };
  }
  return currentObj;
};

// Extract clean format from strings like "Date (MM-DD-YYYY)" or "DATE (MM-DD-YYYY)"
const extractDateFormat = (fieldformat: string): string => {
  if (!fieldformat) return 'MM/DD/YYYY';
  
  // Remove "Date" or "DATE" prefix and parentheses if present
  // Match patterns like "Date (MM-DD-YYYY)", "DATE(MM-DD-YYYY)", "MM-DD-YYYY", etc.
  let cleanFormat = fieldformat.trim();
  
  // Try to extract format from parentheses: "Date (MM-DD-YYYY)" -> "MM-DD-YYYY"
  const formatMatch = cleanFormat.match(/\(([^)]+)\)/);
  if (formatMatch) {
    cleanFormat = formatMatch[1];
  } else {
    // If no parentheses, try to remove "Date" or "DATE" prefix
    cleanFormat = cleanFormat.replace(/^DATE\s*/i, '').trim();
  }
  
  // Convert to uppercase and preserve the format pattern
  return cleanFormat.toUpperCase();
};

// Convert fieldformat to dayjs format
const convertToDateFormat = (fieldformat: string): string => {
  const format = extractDateFormat(fieldformat);
  
  // Replace common patterns to ensure proper dayjs format
  return format
    .replace(/YYYY/g, 'YYYY')
    .replace(/YY/g, 'YY')
    .replace(/MM/g, 'MM')
    .replace(/DD/g, 'DD');
};

// Get error message based on error type
const getErrorMessage = (errorType: string, fieldformat: string): string => {
  const errorMessages: Record<string, string> = {
    mandatory: 'This field is Mandatory',
    dateformat: fieldformat && fieldformat.trim()
      ? `Please enter date according to the format ${fieldformat}`
      : 'Please enter date according to the fieldformat',
  };
  return errorMessages[errorType] || '';
};
const warningsMessages = (errorType: string,fieldformat: string): string => {
  const warningMessages: Record<string, string> = {
    dateformat: fieldformat && fieldformat.trim()
      ? `Note : ${fieldformat}`
      : 'Note Date format is MM/DD/YYYY',
  };
  return warningMessages[errorType] || '';
}


// Collection Date Input Component
interface ICollectionDateInput {
  cellValue: string;
  fieldFormat: string;
  itemKey: string;
  rowIndex: number;
  tableData: any;
  selectedPage: any;
  documentDetails: any;
  fileFieldsError: any;
  verifiedDocument: boolean;
  itemReadOnly: boolean;
  dispatch: any;
  errors: any;
}

const CollectionDateInput = ({
  cellValue,
  fieldFormat,
  itemKey,
  rowIndex,
  tableData,
  selectedPage,
  documentDetails,
  fileFieldsError,
  verifiedDocument,
  itemReadOnly,
  dispatch,
  errors,
}: ICollectionDateInput) => {
  const dateFormat = convertToDateFormat(fieldFormat || 'MM/DD/YYYY');
  
  // Clean date value by removing DATE prefix
  const cleanDateValue = (val: string): string => {
    if (!val) return '';
    
    // Check if value has format like "DATE (06-20-2025)" or "DATE(06-20-2025)"
    const dateMatch = val.match(/DATE\s*\(([^)]+)\)/i);
    if (dateMatch) {
      return dateMatch[1].trim();
    }
    
    // Also check for "DATE " prefix without parentheses
    const datePrefixMatch = val.match(/^DATE\s+(.+)$/i);
    if (datePrefixMatch) {
      return datePrefixMatch[1].trim();
    }
    
    return val.trim();
  };
  
  const [dateValue, setDateValue] = useState<Dayjs | null>(() => {
    const cleaned = cleanDateValue(cellValue || '');
    if (cleaned) {
      // Parse with strict format validation first
      let parsed = dayjs(cleaned, dateFormat, true);
      if (!parsed.isValid()) {
        // If strict parsing fails, try loose parsing
        parsed = dayjs(cleaned);
        if (parsed.isValid()) {
          // Verify the formatted date can be parsed back in strict format
          const formatted = parsed.format(dateFormat);
          const reParsed = dayjs(formatted, dateFormat, true);
          if (!reParsed.isValid()) {
            return null;
          }
          // Check if the formatted date matches the cleaned value (format validation)
          if (formatted !== cleaned) {
            return null;
          }
        } else {
          return null;
        }
      }
      return parsed.isValid() ? parsed : null;
    }
    return null;
  });
  
  // Update date value when cell value changes
  useEffect(() => {
    const cleaned = cleanDateValue(cellValue || '');
    if (cleaned) {
      // Parse with strict format validation first
      let parsed = dayjs(cleaned, dateFormat, true);
      if (!parsed.isValid()) {
        // If strict parsing fails, try loose parsing but validate format
        parsed = dayjs(cleaned);
        if (parsed.isValid()) {
          const formatted = parsed.format(dateFormat);
          const reParsed = dayjs(formatted, dateFormat, true);
          if (!reParsed.isValid() || formatted !== cleaned) {
            setDateValue(null);
            return;
          }
        } else {
          setDateValue(null);
          return;
        }
      }
      setDateValue(parsed.isValid() ? parsed : null);
    } else {
      setDateValue(null);
    }
  }, [cellValue, dateFormat]);
  
  const handleDateChange = (newValue: Dayjs | null) => {
    setDateValue(newValue);
    
    if (newValue && newValue.isValid()) {
      // Format the date according to the specified format
      const formattedDate = newValue.format(dateFormat);
      
      // Validate that the formatted date can be parsed back in the strict format
      const validated = dayjs(formattedDate, dateFormat, true);
      if (!validated.isValid()) {
        // If validation fails, don't update the value
        return;
      }
      
      const fieldChangedId = {
        documentId: tableData['docId'],
        type: 'collection',
        collectionId: tableData['key'],
        columnIndex: itemKey,
        rowIndex: rowIndex,
        pageSpecific: tableData['pageSpecific'],
        pageNumber: tableData['pageNumber'],
      };
      dispatch(
        updateFileFieldDetails({
          fieldChangedId,
          documentDetails,
          value: formattedDate,
          fileFieldsError,
        })
      );
    } else {
      const fieldChangedId = {
        documentId: tableData['docId'],
        type: 'collection',
        collectionId: tableData['key'],
        columnIndex: itemKey,
        rowIndex: rowIndex,
        pageSpecific: tableData['pageSpecific'],
        pageNumber: tableData['pageNumber'],
      };
      dispatch(
        updateFileFieldDetails({
          fieldChangedId,
          documentDetails,
          value: '',
          fileFieldsError,
        })
      );
    }
    
    // Trigger onClick to update focus
    dispatch(
      updateFieldFocus({
        fieldFocus: tableData.pageSpecific
          ? `${selectedPage.currentPage}@collection@${tableData.key}`
          : `collection@${tableData.key}`,
        documentDetails: documentDetails,
        multipartField: `cell@${rowIndex}@${itemKey}`,
        focusFieldDocumentTypeId: selectedPage.selectedDocumentTypeId,
        focusFieldDocumentId: selectedPage.selecteddocumentId,
        focusFieldPageSpecific: tableData.pageSpecific,
      })
    );
  };
  
  const handleClick = () => {
    dispatch(
      updateFieldFocus({
        fieldFocus: tableData.pageSpecific
          ? `${selectedPage.currentPage}@collection@${tableData.key}`
          : `collection@${tableData.key}`,
        documentDetails: documentDetails,
        multipartField: `cell@${rowIndex}@${itemKey}`,
        focusFieldDocumentTypeId: selectedPage.selectedDocumentTypeId,
        focusFieldDocumentId: selectedPage.selecteddocumentId,
        focusFieldPageSpecific: tableData.pageSpecific,
      })
    );
  };
  
  const error = errors?.error || false;
  const errorMessage = errors?.errorMessage || '';
  // If the backend error is specifically a date format issue, but the current value parses
  // correctly in the specified format, suppress the stale error display.
  const isCurrentFormatValid =
    !!dateValue &&
    dayjs(dateValue.format(dateFormat), dateFormat, true).isValid();
  const showError =
    error && !(errorMessage === 'dateformat' && isCurrentFormatValid);
  
  return (
    <div>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DatePicker
          value={dateValue}
          onChange={handleDateChange}
          format={dateFormat}
          readOnly={itemReadOnly || verifiedDocument}
          disabled={itemReadOnly || verifiedDocument}
          slotProps={{
            textField: {
              size: 'small',
              // error: showError,/
              onClick: handleClick,
              sx: { padding: '2px', width: '100%' },
              focused:
                selectedPage.fieldOnFocus?.focusElementRow === rowIndex &&
                selectedPage.fieldOnFocus?.focusElementKey === itemKey,
              placeholder: dateFormat,
            },
          }}
        />
      </LocalizationProvider>
      {showError && (
        <Typography variant="h6" sx={{ margin: '0.5rem', color: '#FDE118' }}>
          {warningsMessages(errors.errorMessage, fieldFormat)}
        </Typography>
      )}
    </div>
  );
};

const FileTable = ({
  addNewRow,
  item,
  orientation,
  tableData,
  tableFieldConfiguration,
  documentDetails,
  selectedPage,
  dependencyDropdownJson,
  fileFieldsError,
  verifiedDocument,
  tableHeight,
}: ITableProps) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [tableRowData, setTableRowData] = useState<any[]>([]);
  const [columnDefs, setColumnDefs] = useState([]);
  const dispatch = useDispatch();

  const getDependencyDropdownOptions = (
    fieldKey: string,
    selectedRowindex: number
  ) => {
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
              if (
                item.type === TYPEOFFIELD.COLLECTION &&
                item.pageNumber === selectedPage.currentPage
              ) {
                let collectionColumn = {};
                Object.values(item.field).forEach((rowIndex: any) => {
                  if (rowIndex.rowNumber === selectedRowindex + 1) {
                    rowIndex.tableRow.forEach((tableData: any) => {
                      if (tableData.key === pathItem) {
                        collectionColumn = tableData;
                        return;
                      }
                    });
                  }
                });
                return collectionColumn;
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

  const getOptions = (options: string[]) => {
    return options.map((option: string) => {
      return {
        label: option,
        value: option,
        added: false,
      };
    });
  };

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const columnDefFormation: any = [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Object.values(tableFieldConfiguration.fields).forEach((item: any) => {
      columnDefFormation.push({
        accessorKey: item.key,
        header: (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
            }}
          >
            {item.name}
            <Typography variant="h2" color={themeConfig.PRIMARY_MAIN_COLOR}>
              {item.mandatory ? '*' : ''}
            </Typography>
          </div>
        ),
        Edit: ({ cell, row }: any) => {
          if (
            item.type === 'nonDependencydropdown' ||
            item.type === 'dependencydropdown'
          ) {
            const options =
              item.type === 'dependencydropdown'
                ? getDependencyDropdownOptions(item.key, row.index)
                : item.value;
            return (
              <AddSearchableDropdown
                key={item.key}
                addOption={true}
                options={options ? getOptions(options) : []}
                onChange={(e: any) => {
                  const columnName = item.key;
                  const addedNewOption = Array.isArray(e) ? true : false;
                  if (addedNewOption) {
                    if (item.type === 'nonDependencydropdown') {
                      const filterNewOption = e.filter(
                        (item: {
                          label: string;
                          value: string;
                          added: boolean;
                        }) => item.added
                      );
                      const listOfOptions = item.value;
                      dispatch(
                        updateNewDropdownOption({
                          payload: {
                            documentDetails: documentDetails,
                            options: [
                              ...listOfOptions,
                              filterNewOption[0].value,
                            ],
                            newOptions: filterNewOption[0].value,
                            documentId: selectedPage.selectedDocumentTypeId,
                            fieldName: item.key,
                            fieldKey: `${selectedPage.documentTypeName}@collection@${tableFieldConfiguration.key}`,
                            fieldType: item.type,
                          },
                          type: 'nonDependencydropdownOption',
                        })
                      );
                      return;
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
                        fieldkey: item.key as unknown as string,
                        selectedDocumentId: selectedPage.selecteddocumentId,
                        selectedDocumentTypeId:
                          selectedPage.selectedDocumentTypeId,
                        newValue: filterNewOption[0].value,
                        row: row.index,
                        currentPageNumber: selectedPage.currentPage,
                      });
                      dispatch(
                        updateNewDropdownOption({
                          payload: {
                            documentDetails: documentDetails,
                            documentId: selectedPage.selectedDocumentTypeId,
                            newValue: updatedValue,
                          },
                          type: 'dependencydropdownOption',
                        })
                      );
                      return;
                    }
                  }
                  const value = e.target.value;
                  const fieldChangedId = {
                    documentId: tableData['docId'],
                    type: 'collection',
                    collectionId: tableData['key'],
                    columnIndex: columnName,
                    rowIndex: row.index,
                    pageSpecific: tableData['pageSpecific'],
                    pageNumber: tableData['pageNumber'],
                  };
                  dispatch(
                    updateFileFieldDetails({
                      fieldChangedId,
                      documentDetails,
                      value,
                      fileFieldsError,
                    })
                  );
                }}
                handleClick={() => {
                  dispatch(
                    updateFieldFocus({
                      fieldFocus: tableData.pageSpecific
                        ? `${selectedPage.currentPage}@collection@${tableData.key}`
                        : `collection@${tableData.key}`,
                      documentDetails: documentDetails,
                      multipartField: `cell@${row.index}@${item.key}`,
                      focusFieldDocumentTypeId:
                        selectedPage.selectedDocumentTypeId,
                      focusFieldDocumentId: selectedPage.selecteddocumentId,
                      focusFieldPageSpecific: tableData.pageSpecific,
                    })
                  );
                }}
                placeholder={item.name}
                value={cell.getValue()}
                focus={
                  selectedPage.fieldOnFocus.focusElementRow === row.index &&
                  selectedPage.fieldOnFocus.focusElementKey === item.key
                    ? true
                    : false
                }
                error={
                  fileFieldsError[selectedPage.selecteddocumentId]
                    ? tableData.pageSpecific
                      ? fileFieldsError[selectedPage.selecteddocumentId][
                          `${selectedPage.currentPage}@${item.key}`
                        ]['error']
                      : fileFieldsError[selectedPage.selecteddocumentId][
                          item.key
                        ]['error']
                    : false
                }
                readOnly={
                  item['readOnly'] ? true : verifiedDocument ? true : false
                }
              />
            );
          } else {
            const normalizedType = (item.type || '').toLowerCase();
            const isDateType = normalizedType.startsWith('date');
            
            // Date field handling
            if (isDateType) {
              const dateErrors =
                fileFieldsError[selectedPage.selecteddocumentId]
                  ? tableData.pageSpecific
                    ? fileFieldsError[selectedPage.selecteddocumentId][
                        `${selectedPage.currentPage}@${item.key}`
                      ] || {}
                    : fileFieldsError[selectedPage.selecteddocumentId][
                        item.key
                      ] || {}
                  : {};
              
              return (
                <CollectionDateInput
                  cellValue={cell.getValue() || ''}
                  fieldFormat={item.fieldFormat || 'MM/DD/YYYY'}
                  itemKey={item.key}
                  rowIndex={row.index}
                  tableData={tableData}
                  selectedPage={selectedPage}
                  documentDetails={documentDetails}
                  fileFieldsError={fileFieldsError}
                  verifiedDocument={verifiedDocument}
                  itemReadOnly={item['readOnly'] || false}
                  dispatch={dispatch}
                  errors={dateErrors}
                />
              );
            }
            
            // Non-date input fields
            return (
              <Input
                sx={{ padding: '2px' }}
                name={item.key}
                size="small"
                value={cell.getValue() || ''}
                type={item.type}
                onChange={(e) => {
                  const fieldChangedId = {
                    documentId: tableData['docId'],
                    type: 'collection',
                    collectionId: tableData['key'],
                    columnIndex: item.key,
                    rowIndex: row.index,
                    pageSpecific: tableData['pageSpecific'],
                    pageNumber: tableData['pageNumber'],
                  };
                  dispatch(
                    updateFileFieldDetails({
                      fieldChangedId,
                      documentDetails,
                      value: e.target.value,
                      fileFieldsError,
                    })
                  );
                }}
                required={item.mandatory}
                focused={
                  selectedPage.fieldOnFocus.focusElementRow === row.index &&
                  selectedPage.fieldOnFocus.focusElementKey === item.key
                    ? true
                    : false
                }
                error={
                  fileFieldsError[selectedPage.selecteddocumentId]
                    ? tableData.pageSpecific
                      ? fileFieldsError[selectedPage.selecteddocumentId][
                          `${selectedPage.currentPage}@${item.key}`
                        ]?.['error']
                      : fileFieldsError[selectedPage.selecteddocumentId][
                          item.key
                        ]?.['error']
                    : false
                }
                InputProps={{ 
                  readOnly: item['readOnly'] ? true : verifiedDocument ? true : false 
                }}
                onClick={() => {
                  dispatch(
                    updateFieldFocus({
                      fieldFocus: tableData.pageSpecific
                        ? `${selectedPage.currentPage}@collection@${tableData.key}`
                        : `collection@${tableData.key}`,
                      documentDetails: documentDetails,
                      multipartField: `cell@${row.index}@${item.key}`,
                      focusFieldDocumentTypeId:
                        selectedPage.selectedDocumentTypeId,
                      focusFieldDocumentId: selectedPage.selecteddocumentId,
                      focusFieldPageSpecific: tableData.pageSpecific,
                    })
                  );
                }}
              />
            );
          }
        },
        muiTableBodyCellProps: {
          sx: { padding: 0, margin: 0 },
        },
        enableEditing: true,
      });
    });

    // columnDefFormation.unshift({
    //   accessorKey: '+',
    //   header: <div></div>,
    //   Footer: () => (
    //     <Tooltip title={'Add New Row'}>
    //       <IconButton onClick={() => addNewRow(item)}>
    //         <AddCircleOutlinedIcon
    //           sx={{ color: themeConfig.PRIMARY_MAIN_COLOR }}
    //         />
    //       </IconButton>
    //     </Tooltip>
    //   ),
    //   size: 10,
    //   enableEditing: false,
    // });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rowDef: any = [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    tableData.field.forEach((data: any) => {
      const { tableRow, rowNumber } = data;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const columnRef: any = {};
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      tableRow.forEach((item: any) => {
        columnRef[item['key']] = item['normalized_value'];
      });
      rowDef.push({ ...columnRef, rowNumber: rowNumber });
    });
    setColumnDefs(columnDefFormation);
    setTableRowData(rowDef);
  }, [
    tableData,
    tableFieldConfiguration,
    fileFieldsError,
    verifiedDocument,
    dependencyDropdownJson,
    selectedPage,
    documentDetails,
  ]);

  const table = useMaterialReactTable({
    columns: columnDefs,
    data: tableRowData,
    enableColumnOrdering: false,
    enableKeyboardShortcuts: true,
    enableColumnActions: false,
    enableBottomToolbar: false,
    enableRowOrdering: true,
    editDisplayMode: 'table',
    positionActionsColumn: 'last',
    enablePagination: false,
    enableFilters: false,
    enableCellActions: false,
    enableEditing: true,
    enableSorting: false,
    enableToolbarInternalActions: false,
    enableTopToolbar: true,
    enableStickyHeader: true,
    debugCells: true,
    enableRowActions: true,
    getRowId: (row) => row.id,
    muiTableBodyRowProps: (row) => ({
      onClick: (event: any) => {
        if (event.target.cellIndex) {
          const columnName =
            row.table.getAllColumns()[event.target.cellIndex + 1].id;
          dispatch(
            updateFieldFocus({
              fieldFocus: `collection@${tableData.key}`,
              documentDetails: documentDetails,
              multipartField: `cell@${row.row.index}@${columnName}`,
              focusFieldDocumentTypeId: selectedPage.selectedDocumentTypeId,
              focusFieldDocumentId: selectedPage.selecteddocumentId,
              focusFieldPageSpecific: tableData.pageSpecific,
            })
          );
        }
      },
      onChange: (event: any) => {
        const columnName = event.target.name;
        const value = event.target.value;
        const fieldChangedId = {
          documentId: tableData['docId'],
          type: 'collection',
          collectionId: tableData['key'],
          columnIndex: columnName,
          rowIndex: row.row.index,
          pageSpecific: tableData['pageSpecific'],
          pageNumber: tableData['pageNumber'],
        };
        dispatch(
          updateFileFieldDetails({
            fieldChangedId,
            documentDetails,
            value,
            fileFieldsError,
          })
        );
      },
      // sx: { cursor: 'grab' },
    }),
    muiRowDragHandleProps: ({ row, table }) => ({
      onDoubleClick: () => {
        dispatch(
          updateFieldFocus({
            fieldFocus: `collection@${tableData.key}`,
            documentDetails: documentDetails,
            multipartField: `row@${row.index}`,
            focusFieldDocumentTypeId: selectedPage.selectedDocumentTypeId,
            focusFieldDocumentId: selectedPage.selecteddocumentId,
            focusFieldPageSpecific: tableData.pageSpecific,
          })
        );
      },
      onDragEnd: () => {
        const fieldChangedId = {
          documentId: tableData['docId'],
          type: 'collection',
          collectionId: tableData['key'],
          columnIndex: '',
          rowIndex: 0,
          pageSpecific: tableData['pageSpecific'],
          pageNumber: selectedPage.currentPage,
        };
        // console.log('fieldChanged', fieldChangedId);
        const { draggingRow, hoveredRow }: any = table.getState();
        if (orientation === 'horizontal') {
          const updateTableData = Array.from(tableData.field);
          updateTableData.splice(
            hoveredRow.index,
            0,
            updateTableData.splice(draggingRow.index, 1)[0]
          );
          const updateRowIndex = updateTableData.map(
            (item: any, index: number) => {
              return { ...item, rowNumber: index + 1 };
            }
          );
          dispatch(
            updateCollectionRow({
              fieldChangedId,
              documentDetails,
              value: updateRowIndex,
              mode: 'delete',
            })
          );
        }
      },
    }),

    muiTableContainerProps: {
      sx: {
        width: 'auto',
        overflowY: 'scroll',
        height: tableHeight === 0 ? '68vh' : `${100 - (tableHeight + 30)}vh`,
        overflow: 'scroll',
      },
    },
    renderRowActions: (row) => {
      return (
        <Box sx={{ display: 'flex', gap: '0.5rem' }}>
          <Tooltip title="Delete">
            <IconButton
              color="error"
              size="small"
              onClick={() => {
                const fieldChangedId = {
                  documentId: tableData['docId'],
                  type: 'collection',
                  collectionId: tableData['key'],
                  columnIndex: '',
                  rowIndex: 0,
                  pageSpecific: tableData['pageSpecific'],
                  pageNumber: selectedPage.currentPage,
                };
                const updateTableField = tableData.field.filter(
                  (rowData: any, rowIndex: number) => {
                    if (rowIndex !== row.row.index) {
                      return rowData;
                    }
                  }
                );
                dispatch(
                  updateCollectionRow({
                    fieldChangedId,
                    documentDetails,
                    value: updateTableField,
                    mode: 'delete',
                  })
                );
              }}
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </Box>
      );
    },
    renderTopToolbar: () => {
      return (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div>
            <Tooltip title="Collapse Table">
              <IconButton
                size="small"
                onClick={() => {
                  const invertToggle =
                    !selectedPage.collectionOpened[`${item}`];
                  dispatch(
                    updateCollectionOpen({
                      collectionOpened: {
                        ...selectedPage.collectionOpened,
                        [item]: invertToggle,
                      },
                    })
                  );
                }}
              >
                {selectedPage.collectionOpened[`${item}`] ? (
                  <KeyboardArrowUpIcon fontSize="small" />
                ) : (
                  <KeyboardArrowDownIcon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>
          </div>
          <Tooltip title={'Add New Row'}>
            <IconButton onClick={() => addNewRow(item)}>
              <AddCircleOutlinedIcon
                fontSize="small"
                sx={{ color: themeConfig.PRIMARY_MAIN_COLOR }}
              />
            </IconButton>
          </Tooltip>
        </div>
      );
    },
  });

  return <MaterialReactTable table={table} />;
};

export default FileTable;
