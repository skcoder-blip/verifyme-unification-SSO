import httpStatus from 'http-status';
import { AppError } from '../../../libraries/error-handling';
import { timeStamp } from 'console';

export default function JsonValidator(data: any) {
    const time = new Date(); 
    console.log("Starting JSON Validation",Date.now());
    const ListOfErrorMessages: string[] = [];
    if (data?.documents === undefined) {
        ListOfErrorMessages.push(
            'bad-request',
            `Invalid JSON: Missing 'documents' property in root object`
        );
    }

    if (data?.documents !== undefined && !Array.isArray(data.documents)) {
        ListOfErrorMessages.push('bad-request', `Invalid JSON: 'documents' must be an array`);
    }

    if (Array.isArray(data?.documents)) {
        for (let i = 0; i < data.documents.length; i++) {
            if (data.documents[i]?.docType === undefined) {
                ListOfErrorMessages.push('bad-request', `Invalid JSON: Missing 'docType' property in documents[${i}]`);
            }
            if (data.documents[i]?.docType !== undefined && data.documents[i].docType.length === 0) {
                ListOfErrorMessages.push('bad-request', `Invalid JSON: 'docType' cannot be an empty string in documents[${i}]`);
            }
            if (data.documents[i]?.pages === undefined) {
                ListOfErrorMessages.push('bad-request', `Invalid JSON: Missing 'pages' property in documents[${i}]`);
            }

            if (data.documents[i]?.pages !== undefined && !Array.isArray(data.documents[i].pages)) {
                ListOfErrorMessages.push('bad-request', `Invalid JSON: 'pages' must be an array in documents[${i}]`);
            }
            if (data.documents[i]?.pages && Array.isArray(data.documents[i].pages) && data.documents[i].pages.length > 0) {
                for (let j = 0; j < data.documents[i].pages.length; j++) {
                    if (data.documents[i].pages[j]?.fields === undefined) {
                        ListOfErrorMessages.push('bad-request', `Invalid JSON: Missing 'fields' property in documents[${i}].pages[${j}]`);
                    }

                    if (data.documents[i].pages[j]?.fields !== undefined && !Array.isArray(data.documents[i].pages[j].fields)) {
                        ListOfErrorMessages.push('bad-request', `Invalid JSON: 'fields' must be an array in documents[${i}].pages[${j}]`);
                    }
                    if (data.documents[i].pages[j]?.fields && Array.isArray(data.documents[i].pages[j].fields) && data.documents[i].pages[j].fields.length > 0) {
                        for (let k = 0; k < data.documents[i].pages[j].fields.length; k++) {
                            if(data.documents[i].pages[j].fields[k]?.co_ordinate === undefined) {
                                ListOfErrorMessages.push('bad-request', `Invalid JSON: Missing 'co_ordinate' property in documents[${i}].pages[${j}].fields[${k}]`);
                            }
                            const coOrdinate = data.documents[i].pages[j].fields[k]?.co_ordinate;
                            if (coOrdinate !== undefined && coOrdinate !== null) {
                                if (!Array.isArray(coOrdinate)) {
                                    ListOfErrorMessages.push('bad-request', `Invalid JSON: 'co_ordinate' must be an array in documents[${i}].pages[${j}].fields[${k}]`);
                                } else if (coOrdinate.length > 0 && coOrdinate.length !== 4) {
                                    ListOfErrorMessages.push('bad-request', `Invalid JSON: 'co_ordinate' must have exactly 4 elements in documents[${i}].pages[${j}].fields[${k}]`);
                                }
                            }
                            if (data.documents[i].pages[j].fields[k]?.field_name === undefined) {
                                ListOfErrorMessages.push('bad-request', `Invalid JSON: Missing 'field_name' property in documents[${i}].pages[${j}].fields[${k}]`);
                            }
                            if (data.documents[i].pages[j].fields[k]?.field_name !== undefined && data.documents[i].pages[j].fields[k].field_name.length === 0) {
                                ListOfErrorMessages.push('bad-request', `Invalid JSON: 'field_name' cannot be an empty string in documents[${i}].pages[${j}].fields[${k}]`);
                            }
                            if (data.documents[i].pages[j].fields[k]?.field_value === undefined) {
                                ListOfErrorMessages.push('bad-request', `Invalid JSON: Missing 'field_value' property in documents[${i}].pages[${j}].fields[${k}]`);
                            }
                            if (data.documents[i].pages[j].fields[k]?.field_value !== undefined &&
                                ((typeof data.documents[i].pages[j].fields[k].field_value === 'string' && data.documents[i].pages[j].fields[k].field_value.length === 0) ||
                                    data.documents[i].pages[j].fields[k].field_value === null)) {
                                ListOfErrorMessages.push('bad-request', `Invalid JSON: 'field_value' cannot be an empty in documents[${i}].pages[${j}].fields[${k}]`);
                            }
                        }
                    }
                    if (data.documents[i].pages[j]?.page_image_base64 === undefined) {
                        ListOfErrorMessages.push('bad-request', `Invalid JSON: Missing 'page_image_base64' property in documents[${i}].pages[${j}]`);
                    }
                    if (data.documents[i].pages[j]?.page_image_base64 !== undefined && data.documents[i].pages[j].page_image_base64.length === 0) {
                        ListOfErrorMessages.push('bad-request', `Invalid JSON: 'page_image_base64' cannot be an empty string in documents[${i}].pages[${j}]`);
                    }
                    if (data.documents[i].pages[j]?.page_number === undefined) {
                        ListOfErrorMessages.push('bad-request', `Invalid JSON: Missing 'page_number' property in documents[${i}].pages[${j}]`);
                    }
                    // Optional
                    if (data.documents[i].pages[j]?.table_fields !== undefined) {
                        const tableFields = data.documents[i].pages[j].table_fields;
                        if (tableFields === null || typeof tableFields !== 'object' || Array.isArray(tableFields)) {
                            ListOfErrorMessages.push('bad-request', `Invalid JSON: 'table_fields' must be an object in documents[${i}].pages[${j}]`);
                        } else {
                            for (const [key, value] of Object.entries(tableFields as Record<string, any>)) {
                                if (!value || typeof value !== 'object') {
                                    ListOfErrorMessages.push('bad-request', `Invalid JSON: 'table_fields.${key}' must be an object in documents[${i}].pages[${j}]`);
                                }
                                if (value.table_data === undefined) {
                                    ListOfErrorMessages.push('bad-request', `Invalid JSON: Missing 'table_data' in documents[${i}].pages[${j}].table_fields.${key}`);
                                }
                                if (!Array.isArray(value.table_data)) {
                                    ListOfErrorMessages.push('bad-request', `Invalid JSON: 'table_data' must be an array in documents[${i}].pages[${j}].table_fields.${key}`);
                                } else if (value.table_data) {
                                    for (let l = 0; l < value.table_data.length; l++) {
                                        const row = value.table_data[l];
                                        if (!Array.isArray(row)) {
                                            ListOfErrorMessages.push('bad-request', `Invalid JSON: 'table_data[${l}]' must be an array in documents[${i}].pages[${j}].table_fields.${key}`);
                                        } else if (row) {
                                            for (let m = 0; m < row.length; m++) {
                                                const cell = row[m];
                                                if (!cell || typeof cell !== 'object') {
                                                    ListOfErrorMessages.push('bad-request', `Invalid JSON: cell at table_data[${l}][${m}] must be an object in documents[${i}].pages[${j}].table_fields.${key}`);
                                                } else {
                                                    const hasCellValue = cell?.cell_value !== undefined && cell?.cell_value !== null && `${cell.cell_value}`.length > 0;
                                                    const hasPair = cell?.field_name !== undefined && cell?.field_value !== undefined &&
                                                        cell?.field_name && cell?.field_value &&
                                                        `${cell.field_name}`.length > 0 && `${cell.field_value}`.length > 0;
                                                    if (!hasCellValue && !hasPair) {
                                                        ListOfErrorMessages.push('bad-request', `Invalid JSON: each cell must have 'cell_value' or both 'field_name' and 'field_value' in documents[${i}].pages[${j}].table_fields.${key}.table_data[${l}][${m}]`);
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    if (data?.file_metadata === undefined) {
        ListOfErrorMessages.push('bad-request', `Invalid JSON: Missing 'file_metadata' property in root object`);
    }
    if (data?.file_name === undefined) {
        ListOfErrorMessages.push('bad-request', `Invalid JSON: Missing 'file_name' property in root object`);
    }
    if (data?.file_name !== undefined && data.file_name.length === 0) {
        ListOfErrorMessages.push('bad-request', `Invalid JSON: 'file_name' cannot be an empty string in root object`);
    }
    if (data?.pdf_image_base64 === undefined) {
        ListOfErrorMessages.push('bad-request', `Invalid JSON: Missing 'pdf_image_base64' property in root object`);
    }
    if (data?.pdf_image_base64 !== undefined && data.pdf_image_base64.length === 0) {
        ListOfErrorMessages.push('bad-request', `Invalid JSON: 'pdf_image_base64' cannot be an empty string in root object`);
    }
    if (ListOfErrorMessages.length > 0) {
        // Filter out 'bad-request' and format all actual error messages as a numbered list
        const actualErrorMessages = ListOfErrorMessages.filter(msg => msg !== 'bad-request');
        const combinedMessage = actualErrorMessages
            .map((msg, index) => `${index + 1}. ${msg}`)
            .join(' ');
        
        throw new AppError(
            'bad-request',
            combinedMessage,
            httpStatus.BAD_REQUEST
        );
    }
    console.log("Ending JSON Validation", Date.now());
    return false;
}