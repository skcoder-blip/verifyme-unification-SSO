import { Model, model, PopulatedDoc, Schema, Types } from 'mongoose';
import { COLLECTIONS_NAMES } from '../../common';
import { IProject } from '../../project/project.model';

export interface IFileAccuracy {
  project: PopulatedDoc<IProject>;
  date: Date;
  avg_accuracy: number;
  frequency: number;
}

interface IFileAccuracyModel extends Model<IFileAccuracyDoc> {}
interface IFileAccuracyDoc extends IFileAccuracy, Document {}

const fileAccuracySchema = new Schema<IFileAccuracyDoc, IFileAccuracyModel>(
  {
    project: {
      type: Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    avg_accuracy: {
      type: Number,
      required: true,
      default: 0,
    },
    frequency: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const FileAccuracy = model(COLLECTIONS_NAMES.FILE_ACCURACY, fileAccuracySchema);

export default FileAccuracy;
