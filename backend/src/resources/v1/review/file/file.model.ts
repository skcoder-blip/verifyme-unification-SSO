import mongoose, { Schema, Document, Model, Types, model } from 'mongoose';
import { COLLECTIONS_NAMES } from '../../common';
import paginate from 'mongoose-paginate-v2';

interface IChildFile extends Document {
  fileId: Types.ObjectId;
}

interface IDocument extends Document {
  docType_id: Types.ObjectId | null ;
  docType: string;
  isUserVerified: boolean;
  isDeleted: boolean;
}

interface ICommentHistory extends Document {
  name: string;
  role: string;
  comments: string;
  comment_posted: Date;
}

interface IActivityTracker {
  activityStartTime: Date;
  activityEndTime: Date;
  User: Types.ObjectId;
  from_status: string;
  to_status: string;
  end_type: 'timeout' | 'skip' | 'regular' | 'back';
}

interface IFile extends Document {
  name: string;
  status: 'pending' | 'mark_for_review' | 'parked' | 'completed';
  pdf_path: string;
  projectId: Types.ObjectId;
  metadata: Record<string, string>;
  accuracy: {
    file_accuracy: Record<string, number>;
    documentType_accuracy: Record<string, number>;
  };
  isDeleted: boolean;
  isConsumed: boolean;
  priority: boolean;
  totalActivityTime: number;
  totalTAT: number;
  completedAt?: Date | null;
  child_files: IChildFile[];
  parent_file?: string[];
  document: IDocument[];
  commentHistory?: ICommentHistory[] | [];
  activityTracker?: IActivityTracker[];
  latest_status_set_by?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  submitted_by: Types.ObjectId;
  mark_for_review_by: Types.ObjectId;
}

const ChildFileSchema = new Schema({
  type: Schema.Types.ObjectId,
});

interface IFileDoc extends IFile, Document {}
interface IFileModel extends Model<IFileDoc> {}

const DocumentSchema = new Schema({
  docType: { type: String, required: true },
  docType_id: { type: Schema.Types.Mixed,default: null },
  isUserVerified: { type: Boolean, required: true, default: false },
  isDeleted: {type: Boolean, default: false}
});

const CommentHistorySchema = new Schema({
  name: { type: String, required: true },
  role: { type: String, required: true },
  comments: { type: String, required: true },
  comment_posted: { type: Date, required: true },
});

const ActivityTrackerSchema = new Schema({
  activityStartTime: { type: Date, required: true },
  activityEndTime: { type: Date, required: true },
  User: {
    type: Schema.Types.ObjectId,
    ref: COLLECTIONS_NAMES.USER,
    required: true,
  },
  from_status: { type: String, required: true },
  to_status: { type: String, required: true },
  end_type: {
    type: String,
    enum: ['timeout', 'skip', 'regular', 'back','fromQueueListUpdate'],
    required: true,
  },
});

const accuracySchema = new Schema({
  file_accuracy: { type: Schema.Types.Mixed },
  documentType_accuracy: { type: Schema.Types.Mixed },
});

const FileSchema = new Schema<IFileDoc, IFileModel>(
  {
    name: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'mark_for_review', 'parked', 'completed'],
      required: true,
    },
    pdf_path: { type: String, default: '' },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: COLLECTIONS_NAMES.PROJECT,
      required: true,
    },
    metadata: { type: Schema.Types.Mixed, required: true },
    isDeleted: { type: Boolean, required: true, default: false },
    isConsumed: { type: Boolean, required: true, default: false },
    priority: { type: Boolean, required: true, default: false },
    completedAt: { type: Date, default: null },
    parent_file: { type: Schema.Types.ObjectId },
    child_files: [ChildFileSchema],
    document: [DocumentSchema],
    commentHistory: [CommentHistorySchema],
    activityTracker: [ActivityTrackerSchema],
    latest_status_set_by: {
      type: Schema.Types.ObjectId,
      ref: COLLECTIONS_NAMES.USER,
    },
    submitted_by: { type: Schema.Types.ObjectId, ref: COLLECTIONS_NAMES.USER },
    mark_for_review_by: {
      type: Schema.Types.ObjectId,
      ref: COLLECTIONS_NAMES.USER,
    },
    accuracy: accuracySchema,
    totalActivityTime: { type: Number },
    totalTAT: { type: Number },
  },
  { timestamps: true }
);

FileSchema.plugin(paginate);

FileSchema.index({ name: 1 });
FileSchema.index({ status: 1 });
FileSchema.index({ projectId: 1 });
FileSchema.index({ projectId: 1, status: 1 });
FileSchema.index({ projectId: 1, status: 1, completedAt: 1 });
FileSchema.index({ 'document.docType': 1 });
FileSchema.index({ projectId: 1, status: 1, isDeleted: 1 });
FileSchema.index(
  { projectId: 1, status: 1, 'metadata.*': 1, isDeleted: 1 },
  { sparse: true }
);

const File = model<IFileDoc, mongoose.PaginateModel<IFileDoc>>(
  COLLECTIONS_NAMES.FILE,
  FileSchema
);

export { File, IFileDoc, IFile, IActivityTracker, IDocument };
