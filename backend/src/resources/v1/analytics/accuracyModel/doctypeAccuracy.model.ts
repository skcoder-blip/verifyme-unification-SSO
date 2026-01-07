import { Model, model, PopulatedDoc, Schema } from 'mongoose';
import { COLLECTIONS_NAMES } from '../../common';
import { IProject } from '../../project/project.model';

export interface IDoctypeAccuracy {
  project: PopulatedDoc<IProject>;
  docType: string;
  date: Date;
  avg_accuracy: number;
  frequency: number;
}

interface IDoctypeModel extends Model<IDoctypeDoc> {}
interface IDoctypeDoc extends IDoctypeAccuracy, Document {}

const docTypeAccuracySchema = new Schema<IDoctypeDoc, IDoctypeModel>({
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
  },
  docType: {
    type: String,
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
});

const DoctypeAccuracy = model<IDoctypeDoc>(
  COLLECTIONS_NAMES.DOCTYPE_ACCURACY,
  docTypeAccuracySchema
);

export default DoctypeAccuracy;
