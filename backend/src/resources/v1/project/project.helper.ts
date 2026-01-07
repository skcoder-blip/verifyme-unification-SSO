import { AppError } from "../../../libraries/error-handling";
import httpStatus from "http-status";
// import { projectRepo } from "./project.repo";
import { IDocumentTypeSupport } from "../documentType/documentType.model";
import { IFieldsConfiguration } from "../documentType/documentType.model";
import { IFields } from "../documentType/documentType.model";
import mongoose from "mongoose";
import { getProject } from "./project.repo";


export const getNonDependencyDropdownService = async (
    projectId: string,
    docType: string,
    fieldKey?: string
) => {
    // Validate projectId
    if (!projectId || !mongoose.Types.ObjectId.isValid(projectId)) {
        throw new AppError(
            'Bad request',
            'Valid projectId is required',
            httpStatus.BAD_REQUEST,
            true
        );
    }

    // Validate docType
    if (!docType) {
        throw new AppError(
            'Bad request',
            'docType is required',
            httpStatus.BAD_REQUEST,
            true
        );
    }

    // Get the project to verify it exists and get configuration
    const project = await projectRepo.getProjectById(projectId);

    if (!project) {
        throw new AppError(
            'Not found',
            'Project not found',
            httpStatus.NOT_FOUND,
            true
        );
    }

    // Find the document type configuration in the project
    const projectDocumentTypeConfig = project.projectConfiguration?.find(
        (config: IDocumentTypeSupport) => config.docType === docType
    );

    if (!projectDocumentTypeConfig) {
        throw new AppError(
            'Not found',
            `Document type ${docType} not found in project configuration`,
            httpStatus.NOT_FOUND,
            true
        );
    }

    // Extract all nonDependencydropdown fields from fieldsConfiguration
    const dropdownFields: any[] = [];

    if (projectDocumentTypeConfig.fieldsConfiguration) {
        projectDocumentTypeConfig.fieldsConfiguration.forEach((fieldConfig: IFieldsConfiguration) => {
            if (fieldConfig.fields && Array.isArray(fieldConfig.fields)) {
                fieldConfig.fields.forEach((field: IFields) => {
                    // Check if field is a nonDependencydropdown type
                    if (field.type === 'nonDependencydropdown' && !field.isDeleted) {
                        // If fieldKey is provided, filter by it
                        if (!fieldKey || field.key === fieldKey) {
                            dropdownFields.push({
                                _id: field._id?.toString(),
                                key: field.key,
                                name: field.name,
                                type: field.type,
                                value: field.value || [], // The dropdown values are in the value array
                                fieldConfigKey: fieldConfig.key,
                                fieldConfigName: fieldConfig.name,
                            });
                        }
                    }
                });
            }
        });
    }

    return {
        error: false,
        message: 'Non-dependency dropdown values retrieved successfully',
        data: dropdownFields,
        count: dropdownFields.length,
    };
};
