import { FilterQuery, LeanDocument, ObjectId, PipelineStage, Types } from 'mongoose';
import { GetFileSchemaT } from '../review.validator';
import { File, IFileDoc } from './file.model';
import {
  AddCommentsToFileSchemaT,
  CreateFileSchemaT,
  UpdateFileSchemaT,
} from './file.validator';
import { QueryFileOptions } from '../types';
import config from '../../../../config/config';
import { IProjectDoc } from '../../project/project.model';
import { IUserDoc } from '../../user/user.model';
import { PaginateOptions } from '../../common/plugins/mongoose-paginate';

const fileGet = async ({ fileId }: GetFileSchemaT) =>
  await File.findOne({ _id: fileId, isDeleted: false }).lean().populate('projectId', 'organizationId');


const fileCreate = async (file: CreateFileSchemaT) => await File.create(file);

const fileUpdate = async (file: UpdateFileSchemaT) =>
  await File.updateOne({ _id: file.id }, file);


const fileDocumentUpdate = async ({ fileId, updateDocument }: {
  fileId: string, updateDocument: {
    docType_id: Types.ObjectId | null;
    docType: string;
    isUserVerified: boolean;
    _id: string;
  }[]
}) =>
  await File.updateOne({ _id: fileId }, { document: updateDocument })

const fileUpdateStatus = async (
  fileId: string,
  data: { isConsumed?: boolean; status?: string }
) => await File.updateOne({ _id: fileId }, data);

const fileUpdateQueueStatus =
  async ({ fileIds, fromStatus, toStatus, timeOfRequest, userId }: { fileIds: string[], fromStatus: string, toStatus: string, timeOfRequest: number, userId: string }) => {
    await File.updateMany(
      { _id: { $in: fileIds } },
      {
        $set: { status: toStatus },
        $addToSet: {
          activityTracker: {
            activityStartTime: new Date(timeOfRequest),
            activityEndTime: new Date(timeOfRequest),
            end_type: 'fromQueueListUpdate',
            User: new Types.ObjectId(userId),
            from_status: fromStatus,
            to_status: toStatus,
          },
        }
      }
    );
  }

const fileDocumentCreate = async ({
  fileId,
  updateDocument,
  index,
}: {
  fileId: string;
  updateDocument: {
    docType_id: Types.ObjectId | null;
    docType: string;
    isUserVerified: boolean;
  };
  index: number;
}) =>
  await File.findOneAndUpdate(
    { _id: fileId },
    { $push: { document: { $each: [updateDocument], $position: index } } },
    { new: true }
  );

const fileUpdatePdfPath = async ({ fileId, pdfPath }: { fileId: string, pdfPath: string }) =>
  await File.updateOne({ _id: fileId }, { $set: { pdf_path: pdfPath } })

const fileUpdates = async (
  file: LeanDocument<IFileDoc & { _id: ObjectId }>
) => {
  if (file.status === 'completed') {
    return await File.updateOne(
      { _id: file._id },
      {
        $set: {
          status: file.status,
          completedAt: file.completedAt,
          mark_for_review_by: file.mark_for_review_by,
          submitted_by: file.submitted_by,
          activityTracker: file.activityTracker,
          latest_status_set_by: file.latest_status_set_by,
          totalTAT: file.totalTAT,
          totalActivityTime: file.totalActivityTime,
        },
      }
    );
  } else {
    return await File.updateOne(
      { _id: file._id },
      {
        $set: {
          status: file.status,
          completedAt: file.completedAt,
          mark_for_review_by: file.mark_for_review_by,
          submitted_by: file.submitted_by,
          activityTracker: file.activityTracker,
          latest_status_set_by: file.latest_status_set_by,
        },
      }
    );
  }
};

const queryReviewFile = async (
  filter: FilterQuery<IFileDoc>,
  options: PaginateOptions & { sort?: { [key: string]: 1 | -1 } }
) => {
  let result;
  if (typeof File.paginate === 'function') {
    result = await File.paginate(filter, {
      ...options,
      select:
        'name isConsumed completedAt createdAt updatedAt latest_status_set_by',
      populate: {
        path: 'latest_status_set_by',
        select: 'display_name',
      },
    });
  } else {
    result = { docs: [], page: 0, limit: 0, totalPages: 0, totalDocs: 0 };
  }
  return result;
};

const fileAccuracyCalculation = async (
  fileId: string,
  accuracy: {
    file_accuracy: { accuracy: number; frequency: number };
    documentType_accuracy: Record<
      string,
      { accuracy: number; frequency: number }
    >;
  }
) => {
  return await File.updateOne(
    { _id: fileId },
    {
      $set: {
        accuracy: accuracy,
      },
    }
  );
};

const queryCompletedFile = async (
  filter: FilterQuery<IFileDoc>,
  options: PaginateOptions & { sort?: { [key: string]: 1 | -1 } }
) => {
  let result;
  if (typeof File.paginate === 'function') {
    result = await File.paginate(filter, {
      ...options,
      select:
        'name isConsumed completedAt createdAt updatedAt latest_status_set_by',
      populate: {
        path: 'latest_status_set_by',
        select: 'display_name',
      },
    });
  } else {
    result = { docs: [], page: 0, limit: 0, totalPages: 0, totalDocs: 0 };
  }
  return result;
};

const fileQuerySelect = async (
  fileId: string,
  selectField: string,
  populate: string
) =>
  await File.findOne({ _id: fileId })
    .populate(populate, 'display_name email')
    .select(selectField);

const fileAddComment = async (
  comment: AddCommentsToFileSchemaT,
  fileId: string
) =>
  await File.findOneAndUpdate(
    { _id: fileId },
    { $push: { commentHistory: comment } },
    { new: true }
  );


const fileViewComment = async (fileId: string) =>
  await File.findOne({ _id: fileId }).select('commentHistory');

const queryFile = async (
  filter: FilterQuery<IFileDoc>,
  queryOptions?: QueryFileOptions
): Promise<IFileDoc[] | null> => {
  const query = File.find(filter);

  queryOptions &&
    queryOptions.selectFields &&
    query.select(queryOptions.selectFields);
  queryOptions && queryOptions.limit && query.limit(queryOptions.limit);
  queryOptions && queryOptions.sortBy && query.sort(queryOptions.sortBy);
  const response = await query.exec();
  return response;
};

const countFiles = async (filter: FilterQuery<IFileDoc>): Promise<number> => {
  const response = await File.countDocuments(filter).exec();
  return response;
};

const aggregateFiles = async (pipeline: PipelineStage[]) =>
  await File.aggregate(pipeline).exec();

const getProccessedFile = async (
  query: object,
  attributes: Record<string, number>
) => {
  try {
    const result = await File.find(query)
      .select(attributes)
      .populate<{ projectId: IProjectDoc }>('projectId', 'name')
      .populate<{ submitted_by: IUserDoc }>('submitted_by', 'email')
      .limit(Number(config.PROCESSED_FILE_COUNT))
      .sort({ createdAt: -1 })
      .exec();
    return result;
  } catch (error) {
    console.log('errror', error);
    return null;
  }
};

const updateProcessedDocumentsStatus = async (
  docs: (Omit<
    Omit<
      IFileDoc & {
        _id: Types.ObjectId;
      },
      'projectId'
    > & {
      projectId: IProjectDoc;
    },
    'submitted_by'
  > & {
    submitted_by: IUserDoc;
  })[],
  query: object,
  status: boolean
) =>
  await File.updateMany(
    {
      _id: { $in: docs.map((doc) => doc._id) },
      ...query,
    },
    {
      isConsumed: status,
    }
  );


const getPendingFiles = async (projectId: string) => {
  const aggregate = [
    { $match: { status: 'pending', projectId: new Types.ObjectId(projectId) } },
    { $group: { _id: '$projectId', docs: { $push: '$$ROOT' } } },
    { $match: { _id: { $ne: null } } },
    { $project: { _id: 0, docs: 1 } }
  ];
  const result = await File.aggregate(aggregate);
  return result;
}

export {
  fileCreate,
  fileGet,
  fileUpdate,
  fileUpdatePdfPath,
  fileAddComment,
  fileQuerySelect,
  queryFile,
  queryCompletedFile,
  countFiles,
  aggregateFiles,
  fileUpdates,
  queryReviewFile,
  fileUpdateStatus,
  fileAccuracyCalculation,
  fileViewComment,
  fileDocumentUpdate,
  fileDocumentCreate,
  getProccessedFile,
  updateProcessedDocumentsStatus,
  fileUpdateQueueStatus,
  getPendingFiles,
};
