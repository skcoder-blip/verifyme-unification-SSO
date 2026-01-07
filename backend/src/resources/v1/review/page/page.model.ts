import { Schema, Document, Model, Types, model } from 'mongoose';
import { COLLECTIONS_NAMES } from '../../common';

interface IImage {
  url_path: string;
  height: string;
  width: string;
}

interface IPageEditHistory {
  userid: Types.ObjectId;
  action_type: 'reorder' | 'rotate' | 'doc change';
  value_before_change: string;
  value_after_change: string;
}

interface IPage {
  main_image: IImage;
  preview_image: IImage;
  rotation_deg: number;
  docId: Types.ObjectId;
  fileId: Types.ObjectId;
  pageNumber: number;
  display_order: number;
  page_edit_history: IPageEditHistory[];
}

const ImageSchema: Schema = new Schema({
  url_path: { type: String, required: true },
  height: { type: String, required: true },
  width: { type: String, required: true },
});

const PageEditHistorySchema: Schema = new Schema({
  userid: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  action_type: {
    type: String,
    enum: ['reorder', 'rotate', 'doc change'],
    required: true,
  },
  value_before_change: { type: String, required: true },
  value_after_change: { type: String, required: true },
});

interface IPagesDoc extends IPage, Document {}
interface IPageModel extends Model<IPagesDoc> {}

const PageSchema: Schema = new Schema<IPagesDoc, IPageModel>({
  main_image: ImageSchema,
  preview_image: ImageSchema,
  rotation_deg: { type: Number, required: true },
  docId: { type: Schema.Types.ObjectId, required: true },
  fileId: { type: Schema.Types.ObjectId, ref: 'File', required: true },
  pageNumber: { type: Number, required: true },
  display_order: { type: Number, required: true },
  page_edit_history: [PageEditHistorySchema],
},{timestamps:true});

PageSchema.index({ fileId: 1 });
PageSchema.index({ docId: 1 });

const Page = model<IPagesDoc, IPageModel>(COLLECTIONS_NAMES.PAGE, PageSchema);

export { Page, IPagesDoc, IPage, IPageEditHistory };