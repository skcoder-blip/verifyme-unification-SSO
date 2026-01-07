import * as projectMetadataRepo from './metadata.repo';
import { logger } from '../../../../libraries/logger';

const getProjectMetadata = async (projectId: string) => {
    const project = await projectMetadataRepo.getProjectMetadata(projectId);

    if (!project) {
        // throw new AppError('Not Found', `projectId ${projectId} is not found`, httpStatus.NOT_FOUND,r true);
        return {
            message: `Metadata not found for project ${projectId}`,
            data: []
        }

    }

    logger.info(`Retrieved Project Metadata for project ${projectId}`);
    return {
        message: `Retreived metadata for project ${projectId}`,
        data: project.metadata
    };
}



const createProjectMetadata = async ({
    projectId,
    metadata
}: {
    projectId: string,
    // eslint-disable-next-line
    metadata: Record<string, any>
}) => {

    const projectMetadataExists = await projectMetadataRepo.getProjectMetadata(projectId);

    if (!projectMetadataExists) {
        await projectMetadataRepo.createProjectMetadata({
            projectId: projectId.toString(),
            metadata: {}
        });

        logger.info(`Created project metadadta for project ${projectId}`);
    }

    const refinedMetadata = validateMetadata(metadata);

    await projectMetadataRepo.updateMetadata(projectId, refinedMetadata);

    logger.info(`Updated project metadata for project ${projectId}`);
}

const validateMetadata = (metadata: Record<string, string>): Record<string, string> => {

    const inputMetadata = metadata
    const refinedMetadata: Record<string, string> = {};

    Object.keys(inputMetadata).forEach((key) => {
        if (typeof inputMetadata[key] === "string") {
            refinedMetadata[`metadata.${key}`] = inputMetadata[key]
        }
    });

    return refinedMetadata;
}

export { createProjectMetadata, getProjectMetadata }