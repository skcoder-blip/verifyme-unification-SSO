const data = [
    {
        "field_key": "patient_name",
        "field_name": "Name",
        "field_type": "short_text"
    },
    {
        "field_key": "address 1",
        "field_name": "Address 1",
        "field_type": "short_text",
        "multipart_key": "address",
        "multipart_name": "Address"
    },
    {
        "field_key": " address 2",
        "field_name": "Address 2",
        "field_type": "short_text",
        "multipart_key": "address",
        "multipart_name": "Address"
    },
    {
        "field_key": "address 3",
        "field_name": "Address 3",
        "field_type": "short_text",
        "multipart_key": "address",
        "multipart_name": "Address"
    },
    {
        "field_key": "phone",
        "field_name": "Phone No",
        "field_type": "short_text",
        "collection_key": "phone_123",
        "collection_name": "phone_no"
    }
]
formatFile(data)
type Field = {
    field_key: string;
    field_name: string;
    field_type: string;
}
type Multipart = {
    multipart_key: string;
    multipart_name: string;
    fields: Field[];
}
type Collection = {
    collection_key: string;
    collection_name: string;
    fields: Field[];
}

const baseFields = [
    'field_key',
    'field_name',
    'field_type',
    'multipart_key',
    'multipart_name',
    'collection_key',
    'collection_name'
];
function generateVariations(base: string): string[] {
    const parts = base.split('_');
    const camel =
        parts[0] +
        parts
            .slice(1)
            .map(p => p.charAt(0).toUpperCase() + p.slice(1))
            .join('');

    return [
        base,
        camel,
        base.toLowerCase(),
        base.toUpperCase(),
        parts.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(''),
        parts
            .map((p, i) =>
                i === 0
                    ? p.charAt(0).toUpperCase() + p.slice(1)
                    : p.charAt(0).toLowerCase() + p.slice(1)
            )
            .join('')
    ];
}

const propertyNameMap: Record<string, string[]> = {};
baseFields.forEach(field => {
    propertyNameMap[field] = generateVariations(field);
});
// console.log(propertyNameMap);
export default function formatFile(jsonObject: any) {
    const singleFields: Field[] = [];
    const multipartGroups = new Map<string, Multipart>();
    const collectionGroups = new Map<string, Collection>();

    jsonObject.forEach((item: any) => {

        const field_type = item['field_type'] || item['fieldType'] || item['fieldtype'] || item['FIELD_TYPE'] || item['FieldType'] || item['Fieldtype'] || undefined;
        const field_name = item['field_name'] || item['fieldName'] || item['fieldname'] || item['FIELD_NAME'] || item['FieldName'] || item['Fieldname'] || item['field Name'] || item['field name'] || item['field_ Name'] || item['field_ name'] || item['field_Name'] || item['field_name'] || item['Field Name'] || item['Field name'] || item['Field_ Name'] || item['Field_ name'] || item['Field_Name'] || item['Field_name'] || undefined;
        const field_key = item['field_key'] || item['fieldKey'] || item['fieldkey'] || item['FIELD_KEY'] || item['FieldKey'] || item['Fieldkey'] || item['field Key'] || item['field key'] || item['field_ Key'] || item['field_ key'] || item['field_Key'] || item['field_key'] || item['field Key'] || item['field key'] || item['field_ Key'] || item['field_ key'] || item['field_Key'] || item['field_key'] || undefined;
        const multipart_key = item['multipart_key'] || item['multipartKey'] || item['multipartkey'] || item['MULTIPART_KEY'] || item['MultipartKey'] || item['Multipartkey'] || item['multipart Key'] || item['multipart key'] || item['multipart_ Key'] || item['multipart_ key'] || item['multipart_Key'] || item['multipart_key'] || item['multipart Key'] || item['multipart key'] || item['multipart_ Key'] || item['multipart_ key'] || item['multipart_Key'] || item['multipart_key'] || undefined;
        const multipart_name = item['multipart_name'] || item['multipartName'] || item['multipartname'] || item['MULTIPART_NAME'] || item['MultipartName'] || item['Multipartname'] || item['multipart Name'] || item['multipart name'] || item['multipart_ Name'] || item['multipart_ name'] || item['multipart_Name'] || item['multipart_name'] || undefined;
        const collection_key = item['collection_key'] || item['collectionKey'] || item['collectionkey'] || item['COLLECTION_KEY'] || item['CollectionKey'] || item['Collectionkey'] || item['collection Key'] || item['collection key'] || item['collection_ Key'] || item['collection_ key'] || item['collection_Key'] || item['collection_key'] || undefined;
        const collection_name = item['collection_name'] || item['collectionName'] || item['collectionname'] || item['COLLECTION_NAME'] || item['CollectionName'] || item['Collectionname'] || item['collection Name'] || item['collection name'] || item['collection_ Name'] || item['collection_ name'] || item['collection_Name'] || item['collection_name'] || undefined;

        const field: Field = {
            field_key: field_key,
            field_name: field_name,
            field_type: field_type,
        };

        if (multipart_key === undefined && collection_key === undefined) {
            singleFields.push(field);
        }

        if (multipart_key !== undefined) {
            if (!multipartGroups.has(multipart_key)) {
                multipartGroups.set(multipart_key, {
                    multipart_key: multipart_key,
                    multipart_name: multipart_name,
                    fields: []
                });
            }
            multipartGroups.get(multipart_key)!.fields.push(field);
        }

        if (collection_key !== undefined) {
            if (!collectionGroups.has(collection_key)) {
                collectionGroups.set(collection_key, {
                    collection_key: collection_key,
                    collection_name: collection_name,
                    fields: []
                });
            }
            collectionGroups.get(collection_key)!.fields.push(field);
        }
    });

    const response = {
        Single: singleFields,
        Multipart: Array.from(multipartGroups.values()),
        Collection: Array.from(collectionGroups.values())
    };

    return response;
}
