export default function ExcelValuesValidator(data: any): boolean {
    // Accepts either a single object or an array of objects and validates
    // that keys and values meet basic expectations.

    const propertyNameVariations = new Set<string>([
        'field_key', 'fieldKey', 'fieldkey', 'FIELD_KEY', 'FieldKey', 'Fieldkey',
        'field_name', 'fieldName', 'fieldname', 'FIELD_NAME', 'FieldName', 'Fieldname', 'field Name', 'field name', 'Field Name', 'field_Name', 'Field_Name',
        'field_type', 'fieldType', 'fieldtype', 'FIELD_TYPE', 'FieldType', 'Fieldtype',
        'multipart_key', 'multipartKey', 'multipartkey', 'MULTIPART_KEY', 'MultipartKey', 'Multipartkey',
        'multipart_name', 'multipartName', 'multipartname', 'MULTIPART_NAME', 'MultipartName',
        'collection_key', 'collectionKey', 'collectionkey', 'COLLECTION_KEY', 'CollectionKey',
        'collection_name', 'collectionName', 'collectionname', 'COLLECTION_NAME', 'CollectionName'
    ]);

    const validateObject = (obj: Record<string, any>): boolean => {
        if (typeof obj !== 'object' || obj === null) {
            console.error('Invalid item: expected object but got', typeof obj);
            return false;
        }

        const keys = Object.keys(obj);
        if (keys.length === 0) {
            console.error('Object has no keys:', obj);
            return false;
        }

        // Keys must be non-empty and match allowed variations
        for (const key of keys) {
            if (typeof key !== 'string' || key.trim().length === 0) {
                console.error('Empty key found in item:', obj);
                return false;
            }
            if (!propertyNameVariations.has(key)) {
                console.error('Unexpected key found:', key, 'in', obj);
                return false;
            }
        }

        // Values must be present (not null/undefined/empty string)
        const values = Object.values(obj);
        for (const value of values) {
            if (value === undefined || value === null) {
                console.error('Empty value found in item:', obj);
                return false;
            }
            if (typeof value === 'string' && value.trim().length === 0) {
                console.error('Empty string value found in item:', obj);
                return false;
            }
        }

        return true;
    };

    // If a single object is provided, validate it directly
    if (!Array.isArray(data)) {
        if (typeof data === 'object' && data !== null) {
            return validateObject(data as Record<string, any>);
        }
        console.error('Invalid data format: expected object or array but got', typeof data);
        return false;
    }

    // If an array is provided, each element must be a valid object
    if (data.length === 0) {
        console.error('Empty array provided to validator');
        return false;
    }

    for (const item of data) {
        if (!validateObject(item as Record<string, any>)) {
            return false;
        }
    }

    return true;
}
