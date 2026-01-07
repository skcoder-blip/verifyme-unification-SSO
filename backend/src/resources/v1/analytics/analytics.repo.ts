/* eslint-disable @typescript-eslint/no-explicit-any */
import { Project } from '../project/project.model';
import { Fields } from '../review/fields/fields.model';
import { File } from '../review/file/file.model';
import { Page } from '../review/page/page.model';
import DoctypeAccuracy from './accuracyModel/doctypeAccuracy.model';
import FieldAccuracy from './accuracyModel/fieldAccuracy.model';
import FileAccuracy from './accuracyModel/fileAccuracy.model';
import { DoctypeAccuracyT, FieldAccuracyT, FileAccuracyT } from './types';

const getAllProjects = async () =>
  await Project.find({
    isDeleted: false,
  }).exec();

const getOneFile = async (
  projectId: string,
  status: string,
  sort: 'asc' | 'desc'
) =>
  await File.findOne({ projectId, status })
    .sort({ completedAt: sort })
    .limit(1)
    .exec();

const getLastestAggregateForFile = async (
  projectId: string,
  sort: 'asc' | 'desc'
) =>
  await FileAccuracy.findOne({ project: projectId })
    .sort({ date: sort })
    .limit(1)
    .exec();

const getPagesForFiles = async (pageId: string) =>
  await Page.find({ docId: pageId }).exec();

const getFieldsForPages = async (pageId: string) =>
  await Fields.find({ pageId }).exec();

const storeFileAccuracy = async (data: FileAccuracyT[]) =>
  await FileAccuracy.bulkWrite(
    data.map((doc) => {
      return {
        insertOne: { document: doc },
      };
    })
  );

const storeDoctypeAccuracy = async (data: DoctypeAccuracyT[]) =>
  await DoctypeAccuracy.bulkWrite(
    data.map((doc) => {
      return {
        insertOne: { document: doc },
      };
    })
  );

const storeFieldAccuracy = async (data: FieldAccuracyT[]) =>
  await FieldAccuracy.bulkWrite(
    data.map((doc) => {
      return {
        insertOne: { document: doc },
      };
    })
  );

const getFileAccuracyByDate = async (date: string) => {
  return await FileAccuracy.find({ date: date }).exec();
};

const aggregateFilesForAccuracy = async (pipeline: any[]) =>
  await File.aggregate(pipeline).exec();

const aggregateFilesAccuracyModel = async (pipeline: any[]) =>
  await FileAccuracy.aggregate(pipeline).exec();

const aggregateDoctypeAccuracyModel = async (pipeline: any[]) =>
  await DoctypeAccuracy.aggregate(pipeline).exec();

const aggregateFieldAccuracyModel = async (pipeline: any[]) =>
  await FieldAccuracy.aggregate(pipeline).exec();

const clearCurrentDateFileAggregate = async (
  projectId: string,
  startDate: Date,
  endDate: Date
) =>
  await FileAccuracy.deleteMany({
    project: projectId,
    date: { $gte: new Date(startDate), $lt: new Date(endDate) },
  }).exec();

const clearCurrentDateDoctypeAggregate = async (
  projectId: string,
  startDate: Date,
  endDate: Date
) =>
  await DoctypeAccuracy.deleteMany({
    project: projectId,
    date: { $gte: new Date(startDate), $lt: new Date(endDate) },
  }).exec();

const clearCurrentDateFieldsAggregate = async (
  projectId: string,
  startDate: Date,
  endDate: Date
) =>
  await FieldAccuracy.deleteMany({
    project: projectId,
    date: { $gte: new Date(startDate), $lt: new Date(endDate) },
  }).exec();

export {
  getPagesForFiles,
  getFieldsForPages,
  storeFileAccuracy,
  storeDoctypeAccuracy,
  getAllProjects,
  getFileAccuracyByDate,
  storeFieldAccuracy,
  aggregateFilesForAccuracy,
  aggregateFilesAccuracyModel,
  aggregateDoctypeAccuracyModel,
  aggregateFieldAccuracyModel,
  getOneFile,
  getLastestAggregateForFile,
  clearCurrentDateFileAggregate,
  clearCurrentDateDoctypeAggregate,
  clearCurrentDateFieldsAggregate,
};
