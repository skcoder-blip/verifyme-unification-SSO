import { axiosPrivate } from '../../../lib/axios';

const BASE_URL_NON_DEPENDENCY_DROPDOWN = `upload-non-dependencies-dropdown`;

type UploadNonDependencyDropdownT = {
    projectId?: string;
    docType: string;
    fieldKey: string;
    fieldName: string;
    dropdownValues: string[];
    projectDocumentTypeId?: string;
};

type UploadNonDependencyDropdownResT = {
    error: boolean;
    message: string;
    dropdownId?: string;
};

export const uploadNonDependencyDropdownApi = async (
    data: UploadNonDependencyDropdownT
) => {
    console.log('Uploading Non-Dependency Dropdown Data:', data);
    const response = await axiosPrivate.post<
        UploadNonDependencyDropdownT,
        UploadNonDependencyDropdownResT
    >(`projects/${BASE_URL_NON_DEPENDENCY_DROPDOWN}`, data);

    return response;
};