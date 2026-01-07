import MetadataProject from "./metadata.model";
import { CreateProjectMetadataSchemaT } from "./metadata.validator";

const getProjectMetadata = async (projectId: string) => {
    const project = await MetadataProject.findOne({ projectId: projectId });
    return project;
}

const createProjectMetadata = async (data: CreateProjectMetadataSchemaT) =>
    await MetadataProject.create(data);


const updateProjectMetadata = async (projectId: string, metadata: Map<string, string[]>) =>
    await MetadataProject.updateOne({ projectId }, { metadata }).exec();


const updateProjectMeta = async (projectId: string, metadata: Record<string, string>) => {
    const project = await getProjectMetadata(projectId)

    Object.keys(metadata).map((key) => {
        project?.setMetadata(key, metadata[key]);
    })
}

const updateMetadata = async (projectId: string, query: object) =>
    await MetadataProject.updateOne(
        { projectId: projectId },
        { $addToSet: query }
    )

export {
    createProjectMetadata,
    getProjectMetadata,
    updateProjectMetadata,
    updateProjectMeta,
    updateMetadata
}
