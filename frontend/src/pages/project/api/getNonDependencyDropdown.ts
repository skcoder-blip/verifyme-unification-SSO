import { axiosPrivate } from '../../../lib/axios';

const BASE_URL = `/projects`;

export type GetNonDependencyDropdownValuesReq = {
    projectId: string;
    docType: string;
};

export type NonDependencyDropdownFieldData = {
    _id: string;
    key: string;
    name: string;
    type: string;
    value: string[]; // Array of dropdown values
    fieldConfigKey: string;
    fieldConfigName: string;
};

export type GetNonDependencyDropdownValuesRes = {
    error: boolean;
    message: string;
    data: NonDependencyDropdownFieldData[];
    count: number;
};

export const getNonDependencyDropdownValues = async (
    params: GetNonDependencyDropdownValuesReq
) => {
    const response = await axiosPrivate.post<GetNonDependencyDropdownValuesRes>(
        `${BASE_URL}/get-non-dependencies-dropdown`,
        {
            docType: params.docType,
            projectId: params.projectId,
        }
    );

    console.log('Non-dependency dropdown values from DB:', response.data);
    return response.data;
};