import { Types } from 'mongoose';
import { IProjectDoc } from '../project/project.model';
import * as analyticRepo from './analytics.repo';
import { FieldAccuracyT, GetReportsPropsT } from './types';
import * as projectRepo from '../project/project.repo';
import { logger } from '../../../libraries/logger';
import { AppError } from '../../../libraries/error-handling';
import httpStatus from 'http-status';
import { AccessTokenPayload } from '../user/types';
import { generateDateList } from '../common/helper';
import { IOrganization } from '../organization/organization.model';

const extractAiFields = (project: IProjectDoc) => {
  const aiFields: {
    fieldKey: string;
    type: string;
    docType: string;
    key: string;
  }[] = [];
  project.projectConfiguration.forEach((docTypeConfig) => {
    docTypeConfig.fieldsConfiguration.forEach((fieldsConfig) => {
      fieldsConfig.fields.forEach((field) => {
        if (field.isAIBuildIn) {
          aiFields.push({
            fieldKey: field.key,
            type: fieldsConfig.type,
            docType: docTypeConfig.docType,
            key: fieldsConfig.type !== 'single' ? fieldsConfig.key : '',
          });
        }
      });
    });
  });
  return aiFields;
};

const generatePipelineForFieldAccuracy = (
  projectId: string,
  docType: string,
  type: string,
  fieldKey: string,
  key: string,
  startDate: Date,
  endDate: Date
) => {
  const aggregationPipeline = [
    {
      $match: {
        projectId: new Types.ObjectId(projectId),
        status: 'completed',
        completedAt: {
          $gte: new Date(startDate),
          $lt: new Date(endDate),
        },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$completedAt' },
        },
        files: { $push: '$$ROOT' },
      },
    },
    {
      $unwind: '$files',
    },
    {
      $unwind: '$files.document',
    },
    {
      $match: {
        'files.document.docType': docType,
      },
    },
    {
      $lookup: {
        from: 'pages',
        localField: 'files.document._id',
        foreignField: 'docId',
        as: 'pages',
      },
    },
    {
      $unwind: '$pages',
    },
    {
      $lookup: {
        from: 'fields',
        localField: 'pages._id',
        foreignField: 'pageId',
        as: 'fields',
      },
    },
    {
      $unwind: '$fields',
    },
    {
      $project: {
        _id: 1,
        date: '$_id',
        field: '$fields',
        type: type,
        key: key,
        fieldKey: fieldKey,
      },
    },
    {
      $facet: {
        single: [
          {
            $match: {
              type: 'single',
              'field.type': 'single',
              'field.single_value.key': fieldKey,
            },
          },
          {
            $group: {
              _id: '$date',
              frequencyCountForAIField: { $sum: 1 },
              nonEditedFieldCount: {
                $sum: {
                  $cond: [{ $eq: ['$field.single_value.efficiency', 1] }, 1, 0],
                },
              },
            },
          },
        ],
        multipart: [
          {
            $match: {
              type: 'multipart',
              'field.type': 'multipart',
              'field.key': key,
            },
          },
          {
            $unwind: '$field.multipart_values',
          },
          {
            $match: {
              'field.multipart_values.key': fieldKey,
            },
          },
          {
            $group: {
              _id: '$date',
              frequencyCountForAIField: { $sum: 1 },
              nonEditedFieldCount: {
                $sum: {
                  $cond: [
                    { $eq: ['$field.multipart_values.efficiency', 1] },
                    1,
                    0,
                  ],
                },
              },
            },
          },
        ],
        collection: [
          {
            $match: {
              type: 'collection',
              'field.type': 'collection',
              'field.key': key,
            },
          },
          {
            $unwind: '$field.collection_values.collection_rows',
          },
          {
            $unwind: '$field.collection_values.collection_rows.tableRow',
          },
          {
            $match: {
              'field.collection_values.collection_rows.tableRow.key': fieldKey,
            },
          },
          {
            $group: {
              _id: '$date',
              frequencyCountForAIField: { $sum: 1 },
              nonEditedFieldCount: {
                $sum: {
                  $cond: [
                    {
                      $eq: [
                        '$field.collection_values.collection_rows.tableRow.efficiency',
                        1,
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },
            },
          },
        ],
      },
    },
    {
      $project: {
        results: {
          $concatArrays: ['$single', '$multipart', '$collection'],
        },
      },
    },
    {
      $unwind: '$results',
    },
    {
      $group: {
        _id: '$results._id',
        frequencyCountForAIField: {
          $sum: '$results.frequencyCountForAIField',
        },
        nonEditedFieldCount: { $sum: '$results.nonEditedFieldCount' },
      },
    },
    {
      $project: {
        _id: 0,
        date: '$_id',
        avg_accuracy: {
          $cond: [
            { $eq: ['$frequencyCountForAIField', 0] },
            0,
            {
              $divide: ['$nonEditedFieldCount', '$frequencyCountForAIField'],
            },
          ],
        },
        frequency: '$frequencyCountForAIField',
      },
    },
    {
      $sort: { date: 1 },
    },
    {
      $addFields: {
        project: new Types.ObjectId(projectId),
        docType: docType,
        fieldName: fieldKey,
      },
    },
  ];
  return aggregationPipeline;
};

const generatePipelineForFileAndDoctype = (
  projectId: string,
  startDate: Date,
  endDate: Date
) => {
  return [
    {
      $match: {
        projectId: new Types.ObjectId(projectId),
        status: 'completed',
        completedAt: { $gte: new Date(startDate), $lt: new Date(endDate) },
      },
    },
    {
      $project: {
        completedAt: {
          $dateToString: {
            format: '%Y-%m-%d',
            date: '$completedAt',
          },
        },
        accuracyData: {
          $mergeObjects: [
            {
              file: '$accuracy.file_accuracy',
            },
            {
              $arrayToObject: {
                $objectToArray: '$accuracy.documentType_accuracy',
              },
            },
          ],
        },
      },
    },
    {
      $project: {
        completedAt: 1,
        accuracyData: {
          $objectToArray: '$accuracyData',
        },
      },
    },
    {
      $unwind: '$accuracyData',
    },
    {
      $group: {
        _id: {
          completedAt: '$completedAt',
          key: '$accuracyData.k',
        },
        totalAccuracy: {
          $sum: {
            $multiply: [
              '$accuracyData.v.accuracy',
              '$accuracyData.v.frequency',
            ], // Access the values
          },
        },
        totalFrequency: { $sum: '$accuracyData.v.frequency' },
      },
    },
    {
      $project: {
        _id: 0,
        completedAt: '$_id.completedAt',
        key: '$_id.key', // Dynamic key from the accuracy object
        avg_accuracy: {
          $cond: {
            if: { $eq: ['$totalFrequency', 0] },
            then: 0,
            else: { $divide: ['$totalAccuracy', '$totalFrequency'] },
          },
        },
        frequency: '$totalFrequency',
      },
    },
    {
      $group: {
        _id: '$completedAt',
        fileAccuracies: {
          $push: {
            key: '$key',
            avg_accuracy: '$avg_accuracy',
            frequency: '$frequency',
          },
        },
      },
    },
    {
      $project: {
        completedAt: '$_id',
        fileAccuracies: 1,
      },
    },
  ];
};

const clearPreviousRecordsAggregate = async (
  projectId: string,
  startDate: Date,
  endDate: Date
) => {
  const removeFileAggreage = analyticRepo.clearCurrentDateFileAggregate(
    projectId,
    startDate,
    endDate
  );
  const removeDoctypeAggregate = analyticRepo.clearCurrentDateDoctypeAggregate(
    projectId,
    startDate,
    endDate
  );
  const removeFieldsAggregate = analyticRepo.clearCurrentDateFieldsAggregate(
    projectId,
    startDate,
    endDate
  );

  await Promise.all([
    removeFileAggreage,
    removeDoctypeAggregate,
    removeFieldsAggregate,
  ]);
};

const calculateFieldLevelAccuracy = async (
  aiFields: { fieldKey: string; type: string; docType: string; key: string }[],
  projectId: string,
  dateArray: Date[]
) => {
  const fieldDataArr: FieldAccuracyT[] = [];
  for (
    let aiFieldIndex = 0;
    aiFieldIndex < aiFields.length;
    aiFieldIndex += 1
  ) {
    const { fieldKey, type, key, docType } = aiFields[aiFieldIndex];

    console.time(`${fieldKey}-${type}-${key}-${docType}`);

    for (let dateIndex = 0; dateIndex < dateArray.length; dateIndex += 1) {
      const startDate = new Date(dateArray[dateIndex]);
      const endDate = new Date(dateArray[dateIndex]);
      endDate.setDate(endDate.getDate() + 1);

      const aggregationPipeline = generatePipelineForFieldAccuracy(
        projectId,
        docType,
        type,
        fieldKey,
        key,
        startDate,
        endDate
      );
      const result = await analyticRepo.aggregateFilesForAccuracy(
        aggregationPipeline
      );

      fieldDataArr.push(...result);
    }
    console.timeEnd(`${fieldKey}-${type}-${key}-${docType}`);
  }

  console.log('fieldArr', fieldDataArr);
  await analyticRepo.storeFieldAccuracy(fieldDataArr);
};

const calculateDateLevelAccuracy = async () => {
  const projects = await analyticRepo.getAllProjects();
  console.log(projects);
  for (const project of projects) {
    const currentDate = new Date();
    currentDate.setDate(currentDate.getDate() - 1);
    let minDate;
    let maxDate;
    const aiFields = extractAiFields(project);
    console.log('done', aiFields.length);

    const fileAggregate = await analyticRepo.getLastestAggregateForFile(
      project.id,
      'desc'
    );
    console.log('fileAggregate', fileAggregate);
    if (fileAggregate) {
      minDate = fileAggregate.date.toISOString();
      maxDate = new Date().toISOString();
    } else {
      const firstCompletedFile = await analyticRepo.getOneFile(
        project.id,
        'completed',
        'asc'
      );

      const lastCompletedFile = await analyticRepo.getOneFile(
        project.id,
        'completed',
        'desc'
      );
      minDate = firstCompletedFile?.completedAt?.toISOString();
      maxDate = lastCompletedFile?.completedAt?.toISOString();
    }

    const dateArray = generateDateList(minDate, maxDate);

    if (dateArray.length >= 2) {
      await clearPreviousRecordsAggregate(
        project.id,
        dateArray[0],
        dateArray[1]
      );
      console.time('fieldsExecutionTime');
      await calculateFieldLevelAccuracy(aiFields, project.id, dateArray);
      console.timeEnd('fieldsExecutionTime');

      const pipeline = generatePipelineForFileAndDoctype(
        project.id,
        dateArray[0],
        dateArray[dateArray.length - 1]
      );
      console.time('fileExecutionTime');
      const result = await analyticRepo.aggregateFilesForAccuracy(pipeline);
      console.timeEnd('fileExecutionTime');

      const docTypeAccuracyArray = [];
      const fileAccuracyArray = [];
      for (let index = 0; index < result.length; index += 1) {
        const dateLevelAccuracy = result[index];

        for (const accuracy of dateLevelAccuracy.fileAccuracies) {
          if (accuracy.key === 'file') {
            fileAccuracyArray.push({
              project: new Types.ObjectId(project.id),
              date: dateLevelAccuracy.completedAt,
              avg_accuracy: accuracy.avg_accuracy,
              frequency: accuracy.frequency,
            });
          } else {
            docTypeAccuracyArray.push({
              project: new Types.ObjectId(project.id),
              date: dateLevelAccuracy.completedAt,
              docType: accuracy.key,
              avg_accuracy: accuracy.avg_accuracy,
              frequency: accuracy.frequency,
            });
          }
        }
      }

      await analyticRepo.storeFileAccuracy(fileAccuracyArray);
      await analyticRepo.storeDoctypeAccuracy(docTypeAccuracyArray);
      await projectRepo.updateProject(
        {
          _id: project.id,
          isDeleted: false,
        },
        {
          $set: { calculatedAggregateDate: currentDate },
        }
      );
    }
  }
};

const getAccuracyReports = async (
  query: GetReportsPropsT,
  user: AccessTokenPayload
) => {
  const { projectId, docType, startDate, endDate } = query;

  const response = await projectRepo.getProject({
    _id: projectId,
    isDeleted: false,
  });

  if (!response) {
    logger.error('Project not found');
    throw new AppError(
      'Bad Request',
      'project not found',
      httpStatus.BAD_REQUEST
    );
  }

  const orgId = (user.organizationIds as IOrganization[]).filter(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (org: any) => org._id.toString() === response.organizationId._id.toString()
  );

  if (!orgId.length) {
    logger.error(`User dont have access for the given project - ${projectId}`);
    throw new AppError(
      'Bad Request',
      `User dont have access for the given project - ${projectId}`,
      httpStatus.BAD_REQUEST
    );
  }
  const countCompletedDocumentsPipeline = [
    {
      $match: {
        projectId: new Types.ObjectId(projectId),
        status: 'completed',
        completedAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate),
        },
      },
    },
    {
      $project: {
        completedAt: {
          $dateToString: {
            format: '%Y-%m',
            date: '$completedAt',
          },
        },
      },
    },
    {
      $group: {
        _id: '$completedAt',
        count: {
          $sum: 1,
        },
      },
    },
    {
      $sort: {
        _id: 1,
      },
    },
  ];

  let dateLevelFileAccuracy = [];

  const matchStage: { project: object; date: object; docType?: string } = {
    project: new Types.ObjectId(projectId),
    date: { $gte: new Date(startDate), $lte: new Date(endDate) },
  };

  const fileAccuracyPipeline = [
    {
      $match: matchStage,
    },
    {
      $group: {
        _id: null,
        overallFrequency: {
          $sum: '$frequency',
        },
        overallAccuracy: {
          $sum: {
            $multiply: ['$avg_accuracy', '$frequency'],
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        accuracy: {
          $divide: ['$overallAccuracy', '$overallFrequency'],
        },
      },
    },
  ];

  const fileAccuracy = await analyticRepo.aggregateFilesAccuracyModel(
    fileAccuracyPipeline
  );

  if (docType) {
    matchStage.docType = docType;
  }

  const dateLevelFileAccuracyPipeline = [
    {
      $match: matchStage,
    },
    {
      $group: {
        _id: {
          yearOfMonth: {
            $dateToString: {
              format: '%Y-%m',
              date: '$date',
            },
          },
        },
        totalFrequency: {
          $sum: '$frequency',
        },
        weightedAccuracySum: {
          $sum: { $multiply: ['$avg_accuracy', '$frequency'] },
        },
      },
    },
    {
      $sort: {
        '_id.yearOfMonth': 1,
      },
    },
    {
      $project: {
        _id: 0,
        month: '$_id.yearOfMonth',
        frequency: '$totalFrequency',
        accuracy: {
          $cond: {
            if: { $gt: ['$totalFrequency', 0] },
            then: { $divide: ['$weightedAccuracySum', '$totalFrequency'] },
            else: 0,
          },
        },
      },
    },
  ];

  let docTypeAccuracy = [];
  if (docType) {
    const doctypeAccuracyPipeline = [
      {
        $match: matchStage,
      },
      {
        $group: {
          _id: null,
          overallFrequency: {
            $sum: '$frequency',
          },
          overallAccuracy: {
            $sum: {
              $multiply: ['$avg_accuracy', '$frequency'],
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          accuracy: {
            $divide: ['$overallAccuracy', '$overallFrequency'],
          },
        },
      },
    ];
    dateLevelFileAccuracy = await analyticRepo.aggregateDoctypeAccuracyModel(
      dateLevelFileAccuracyPipeline
    );
    docTypeAccuracy = await analyticRepo.aggregateDoctypeAccuracyModel(
      doctypeAccuracyPipeline
    );
  } else {
    dateLevelFileAccuracy = await analyticRepo.aggregateFilesAccuracyModel(
      dateLevelFileAccuracyPipeline
    );
  }

  const dateLevelFieldAccuracyPipeline = [
    {
      $match: matchStage,
    },
    {
      $lookup: {
        from: 'verifyme_projects',
        localField: 'project',
        foreignField: '_id',
        as: 'projectDetails',
      },
    },
    {
      $unwind: {
        path: '$projectDetails',
      },
    },
    {
      $group: {
        _id: {
          project: '$projectDetails.name',
          fieldName: '$fieldName',
          docType: '$docType',
        },
        totalFrequency: {
          $sum: '$frequency',
        },
        weightedAccuracySum: {
          $sum: { $multiply: ['$avg_accuracy', '$frequency'] },
        },
      },
    },
    {
      $project: {
        _id: 0,
        project: '$_id.project',
        docType: '$_id.docType',
        fieldName: '$_id.fieldName',
        frequency: '$totalFrequency',
        avg_accuracy: {
          $cond: {
            if: { $gt: ['$totalFrequency', 0] },
            then: { $divide: ['$weightedAccuracySum', '$totalFrequency'] },
            else: 0,
          },
        },
      },
    },
    {
      $sort: {
        docType: 1,
        fieldName: 1,
      },
    },
  ];

  const dateLevelFieldAccuracy = await analyticRepo.aggregateFieldAccuracyModel(
    dateLevelFieldAccuracyPipeline
  );

  const completedCount = await analyticRepo.aggregateFilesForAccuracy(
    countCompletedDocumentsPipeline
  );

  return {
    filesCompleted: completedCount,
    file: {
      ...fileAccuracy[0],
    },
    doctype: {
      ...docTypeAccuracy[0],
    },
    dateLevelAccuracy: {
      file: dateLevelFileAccuracy,
      field: dateLevelFieldAccuracy,
    },
    calculatedDate: response.calculatedAggregateDate,
  };
};

export { calculateDateLevelAccuracy, getAccuracyReports };
