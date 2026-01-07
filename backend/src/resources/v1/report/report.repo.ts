import { FilterQuery, PaginateOptions, PipelineStage } from 'mongoose';
import { IProject, Project } from '../project/project.model';
import { File, IFile } from '../review/file/file.model';
import { IOrganizationDoc } from '../organization/organization.model';

const getProjectsForOrg = async (
  filter: FilterQuery<IProject>,
  options: PaginateOptions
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
        doc.populate<{ organizationId: IOrganizationDoc[] }>('organizationId')
      )
    );
  }
  return result;
};

const getFilesForProject = async (filter: FilterQuery<IFile>) =>
  await File.find(filter).lean().exec();

const aggregateFilesForProject = async (pipeline: PipelineStage[]) =>
  await File.aggregate(pipeline).exec();

export { getProjectsForOrg, getFilesForProject, aggregateFilesForProject };
