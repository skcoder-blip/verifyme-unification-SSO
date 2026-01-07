import {
  Schema,
  Model,
  model,
  Document,
  PaginateModel,
  ObjectId,
} from 'mongoose';
import { COLLECTIONS_NAMES } from '../../common';

interface IDependencyDropdown extends Document {
  projectFieldsIds: string[];
  path: Record<string, string>;
  value: object;
  projectId: ObjectId;
  projectDocumentTypeId: ObjectId;
  isDeleted: boolean;
}

interface IDependencyDropdownDoc extends IDependencyDropdown, Document {}
interface IDependencyDropdownDocModel extends Model<IDependencyDropdownDoc> {}

export const dependencyDropdownDocSchema = new Schema<
  IDependencyDropdownDoc,
  IDependencyDropdownDocModel
>({
  projectFieldsIds: [{ type: String }],
  path: { type: Object },
  value: { type: Schema.Types.Mixed, required: true },
  projectId: { type: Schema.Types.ObjectId },
  projectDocumentTypeId: { type: Schema.Types.ObjectId },
  isDeleted: { type: Boolean, required: true, default: false },
},{minimize: false});

const DependencyDropdown: PaginateModel<IDependencyDropdown> = model<
  IDependencyDropdown,
  PaginateModel<IDependencyDropdown>
>(COLLECTIONS_NAMES.DEPENDENCY_DROPDOWN, dependencyDropdownDocSchema);

export { DependencyDropdown, IDependencyDropdownDoc };
