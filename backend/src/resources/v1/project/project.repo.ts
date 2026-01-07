import { IProjectDoc, Project } from './project.model';
import { FilterQuery, LeanDocument, PipelineStage } from 'mongoose';
import { PaginateOptions } from '../common/plugins/mongoose-paginate';
import { CreateProjectsSchemaT } from './project.validator';
import { IOrganizationDoc } from '../organization/organization.model';
import { IUserDoc } from '../user/user.model';
import { DependencyDropdown } from './dependencyDropdown/dependencyDropdown.model';
import { IDocumentTypeSupport } from '../documentType/types';

const getProject = async (
  filter: FilterQuery<IProjectDoc>
): Promise<IProjectDoc | null> => {
  const response = await Project.findOne(filter)
    .populate<{ assignedUsers: IUserDoc[] }>('assignedUsers')
    .populate<{ organizationId: IOrganizationDoc[] }>('organizationId')
    .exec();

  return response;
};

const getProjectById = async (projectId: string) =>
  await Project.findOne({ _id: projectId }).lean().exec();

const updatedProjectConfiguration = async ({
  projectId,
  updateProjectConfiguration,
}: {
  projectId: string;
  updateProjectConfiguration: LeanDocument<IDocumentTypeSupport>[];
}) =>
  await Project.updateOne(
    { _id: projectId },
    { $set: { projectConfiguration: updateProjectConfiguration } }
  )
    .lean()
    .exec();


const queryProject = async (
  filter: FilterQuery<IProjectDoc>,
  options: PaginateOptions & { sort?: { [key: string]: 1 | -1 } }
) => {
  let result;
  if (typeof Project.paginate === 'function') {
    result = await Project.paginate(filter, options);
  } else {
    result = { docs: [], page: 0, limit: 0, totalPages: 0, totalDocs: 0 };
  }

  if (result.docs.length > 0) {
    await Promise.all(
      result.docs.map((doc) =>
        doc.populate<{
          organizationId: IOrganizationDoc[];
          assignedUsers: IUserDoc[];
        }>(['organizationId', 'assignedUsers'])
      )
    );
  }
  return result;
};

const createProject = async (data: CreateProjectsSchemaT) =>
  await Project.create(data);

const updateProject = async (where: object, query: object, options?: object) =>
  await Project.updateOne(where, query, options).lean().exec();

const aggregateProjects = async (pipeline: PipelineStage[]) =>
  await Project.aggregate(pipeline).exec();

const uploadDependencyDropdownFields = async (data: {
  projectFieldsIds: string[];
  path: Record<string, string[]>;
  value: object;
  projectId: string;
  projectDocumentTypeId: string;
}) => {
  const dropdown = await DependencyDropdown.insertMany({
    projectFieldsIds: data.projectFieldsIds,
    path: data.path,
    value: data.value,
    projectId: data.projectId,
    projectDocumentTypeId: data.projectDocumentTypeId,
  });

  return dropdown;
};

const uploadNonDependencyDropdownFields = async (data: {
  projectFieldsIds: string[];
  path: Record<string, string>;
  value: Record<string, string>;
  projectId: string;
  projectDocumentTypeId: string;
}) => {
  const { NonDependencyDropdown } = await import('./dependencyDropdown/nonDependencyDropdown.model');

  const dropdown = await NonDependencyDropdown.insertMany([{
    projectFieldsIds: data.projectFieldsIds,
    path: data.path,
    value: data.value,
    projectId: data.projectId,
    projectDocumentTypeId: data.projectDocumentTypeId,
  }]);

  return dropdown;
};

const getNonDependencyDropdownValues = async (
  projectId: string,
  projectDocumentTypeId: string
) => {
  const { NonDependencyDropdown } = await import('./dependencyDropdown/nonDependencyDropdown.model');

  const dropdownValues = await NonDependencyDropdown.find({
    projectId: projectId,
    projectDocumentTypeId: projectDocumentTypeId,
    isDeleted: false,
  })
    .lean()
    .exec();

  return dropdownValues;
};



export {
  getProject,
  queryProject,
  createProject,
  updateProject,
  aggregateProjects,
  uploadDependencyDropdownFields,
  uploadNonDependencyDropdownFields,
  getNonDependencyDropdownValues,
  getProjectById,
  updatedProjectConfiguration,
};
