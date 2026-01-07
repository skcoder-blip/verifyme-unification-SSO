import httpStatus from 'http-status';
import { AppError } from '../../../libraries/error-handling';
import { logger } from '../../../libraries/logger';
import { hasOrgAccess } from '../user/user.service';
import * as reportRepo from './report.repo';
import { ReportT } from './types';
import { IProjectDoc } from '../project/project.model';
import * as projectRepo from '../project/project.repo';
import { isValidDate } from '../common/helper';

type QueryParamsT = {
  orgIds?: string;
  limit?: string;
  page?: string;
  startDate: string;
  endDate: string;
};

const generateReport = async (
  projectList: IProjectDoc[] | never[],
  responseObj: ReportT[],
  startDate?: string,
  endDate?: string
) => {
  const matchStage: Record<string, unknown> = {
    projectId: {
      $in: projectList.map((project) => project._id),
    },
  };

  if (startDate && endDate) {
    matchStage.completedAt = {
      $gte: new Date(startDate),
      $lte: new Date(endDate),
    };
  }

  const aggregationPipeline = [
    { $match: matchStage },
    {
      $project: {
        projectId: 1,
        activityTracker: 1,
        completedAt: 1,
        createdAt: 1,
        totalActivityTime: 1,
        totalTAT: 1,
        status: 1,
      },
    },
    {
      $group: {
        _id: '$projectId',
        totalVolumes: { $sum: 1 },
        completedDocuments: {
          $sum: {
            $cond: [{ $eq: ['$status', 'completed'] }, 1, 0],
          },
        },
        totalActivityTime: { $sum: '$totalActivityTime' },
        totalTAT: { $sum: '$totalTAT' },
      },
    },
    {
      $project: {
        _id: 1,
        totalVolumes: 1,
        volumesCompleted: '$completedDocuments',
        avgActivityTime: {
          $cond: [
            { $gt: ['$completedDocuments', 0] },
            { $divide: ['$totalActivityTime', '$completedDocuments'] },
            0,
          ],
        },
        avgTAT: {
          $cond: [
            { $gt: ['$completedDocuments', 0] },
            { $divide: ['$totalTAT', '$completedDocuments'] },
            0,
          ],
        },
      },
    },
  ];

  const result = await reportRepo.aggregateFilesForProject(aggregationPipeline);

  let response = [];
  if (result.length) {
    response = projectList.map((project) => {
      const index = result.findIndex(
        (ele) => ele._id.toString() === project._id.toString()
      );
      if (index !== -1) {
        return {
          ...result[index],
          projectName: project.name,
          organization: project.organizationId.name,
        };
      } else {
        return {
          projectName: project.name,
          organization: project.organizationId.name,
          totalVolumes: 0,
          volumesCompleted: 0,
          avgTAT: 0,
          avgActivityTime: 0,
        };
      }
    });
  } else {
    response = projectList.map((project) => {
      return {
        projectName: project.name,
        organization: project.organizationId.name,
        totalVolumes: 0,
        volumesCompleted: 0,
        avgTAT: 0,
        avgActivityTime: 0,
      };
    });
  }

  return response;
};

export const getProjectReports = async (
  queryParams: QueryParamsT,
  userId: string
) => {
  const { orgIds, limit, page, startDate, endDate } = queryParams;
  const orgIdsArr = orgIds?.split(',') || [];
  for (let i = 0; i < orgIdsArr.length; i += 1) {
    if (!(await hasOrgAccess(userId, orgIdsArr[i]))) {
      logger.error('User does not have access to the given organization');
      throw new AppError(
        'Forbidden',
        `User does not have access to the org - ${orgIdsArr[i]}`,
        httpStatus.FORBIDDEN
      );
    }
  }

  if (startDate && endDate) {
    if (!isValidDate(startDate) || !isValidDate(endDate)) {
      logger.error('Invalid date format');
      throw new AppError(
        'Bad Request',
        'Invalid date format',
        httpStatus.BAD_REQUEST
      );
    }
  }

  const projectList = await projectRepo.queryProject(
    {
      isDeleted: false,
      assignedUsers: { $in: [userId] },
      organizationId: { $in: orgIdsArr },
    },
    { limit, page, populate: 'organizationId' }
  );

  const responseObj: ReportT[] = [];

  const reports = await generateReport(
    projectList.docs,
    responseObj,
    startDate,
    endDate
  );

  return reports;
};
