import {
  Schema,
  Model,
  model,
  Document,
  PaginateModel,
  ObjectId,
} from 'mongoose';
import { COLLECTIONS_NAMES } from '../../common';

interface INonDependencyDropdown extends Document {
  isDeleted: boolean;
  projectFieldsIds: string[];
  path: Record<string, string>;
  value: Record<string, string>;
  projectId: ObjectId;
  projectDocumentTypeId: ObjectId;
}

interface INonDependencyDropdownDoc extends INonDependencyDropdown, Document { }
interface INonDependencyDropdownDocModel extends Model<INonDependencyDropdownDoc> { }

export const INonDependencyDropdownDocSchema = new Schema<
  INonDependencyDropdownDoc,
  INonDependencyDropdownDocModel
>({
  isDeleted: { type: Boolean, required: true, default: false },
  projectFieldsIds: [{ type: String }],
  path: { type: Object },
  value: { type: Object },
  projectId: { type: Schema.Types.ObjectId, required: false },
  projectDocumentTypeId: { type: Schema.Types.ObjectId, required: false },
});

const NonDependencyDropdown: PaginateModel<INonDependencyDropdown> = model<
  INonDependencyDropdown,
  PaginateModel<INonDependencyDropdown>
>(COLLECTIONS_NAMES.NONDEPENDENCY_DROPDOWN, INonDependencyDropdownDocSchema);

export { NonDependencyDropdown, INonDependencyDropdownDoc };
