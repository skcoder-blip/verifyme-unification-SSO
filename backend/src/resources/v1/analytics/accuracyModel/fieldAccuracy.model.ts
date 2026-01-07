import mongoose, { Model, model, PopulatedDoc, Schema } from 'mongoose';
import { COLLECTIONS_NAMES } from '../../common';
import paginate from 'mongoose-paginate-v2';
import { Document } from 'mongoose';
import { IProjectDoc } from '../../project/project.model';

interface IFieldAccuracy {
  project: PopulatedDoc<IProjectDoc>;
  docType: string;
  fieldName: string;
  date: Date;
  avg_accuracy: number;
  frequency: number;
}

interface IFieldAccuracyDoc extends IFieldAccuracy, Document {}
interface IFieldAccuracyModel extends Model<IFieldAccuracyDoc> {}

const fieldAccuracySchema = new Schema<IFieldAccuracyDoc, IFieldAccuracyModel>({
  project: {
    type: Schema.Types.ObjectId,
    ref: COLLECTIONS_NAMES.PROJECT,
  },
  docType: {
    type: String,
    required: true,
  },
  fieldName: {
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
  },
});

fieldAccuracySchema.plugin(paginate);

const FieldAccuracy = model<
  IFieldAccuracyDoc,
  mongoose.PaginateModel<IFieldAccuracyDoc>
>(COLLECTIONS_NAMES.FIELD_ACCURACY, fieldAccuracySchema);

export default FieldAccuracy;
