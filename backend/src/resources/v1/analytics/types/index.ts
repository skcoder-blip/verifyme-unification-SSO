import { Types } from 'mongoose';

export type DoctypeAccuracyT = {
  project: Types.ObjectId;
  docType: string;
  date: Date;
  avg_accuracy: number;
  frequency: number;
};

export type FieldAccuracyT = {
  project: Types.ObjectId;
  docType: string;
  fieldName: string;
  date: Date;
  avg_accuracy: number;
  frequency: number;
};

export type FileAccuracyT = {
  project: Types.ObjectId;
  date: Date;
  avg_accuracy: number;
  frequency: number;
};

export type GetReportsPropsT = {
  projectId: string;
  docType?: string;
  startDate: string;
  endDate: string;
  limit?: string;
  page?: string;
};
