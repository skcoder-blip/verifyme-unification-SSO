import { Fields } from './fields.model';
import { Types } from 'mongoose';
import { IFieldAssociation } from './types';

const fieldsCreateBulk = async (fields: Record<string,unknown>[]) =>
  await Fields.insertMany(fields);

const fieldsGetByDocId = async (docId: string) =>
  await Fields.find({ docId: docId }).lean().exec();

const fieldsDeleteById = async ({fieldId}:{fieldId: string[]}) =>
  await Fields.updateMany({_id: {$in: fieldId}},{$set: {isDeleted: true}})

const fieldsUpdate = async (fields: IFieldAssociation[]) => {
  try {
    const updatePromises = fields.map(async (field) => {
      const fieldId = new Types.ObjectId(field.id);
      const existingDoc = await Fields.findById(fieldId);
      if (!existingDoc) {
        throw new Error(`Document with ID ${field._id} not found`);
      }

      await Fields.updateOne(
        { _id: fieldId },
        {
          $set: {
            single_value: field.single_value,
            multipart_values: field.multipart_values,
            collection_values: field.collection_values,
            isDeleted: field.isDeleted,
            pageNumber: field.pageNumber,
            pageId: field.pageId,
            docId: field.docId,
          },
        },
        { new: true }
      );
    });

    await Promise.all(updatePromises);
  } catch (err) {
    console.error('Error updating fields:', err);
    throw new Error('Page Updated Query Error');
  }
};

const getFieldsWithPageId = async (
  pageId: string,
  attributes: Record<string, number>
) => await Fields.find({ pageId: pageId }).select(attributes).exec();

export {
  fieldsCreateBulk,
  fieldsGetByDocId,
  fieldsUpdate,
  getFieldsWithPageId,
  fieldsDeleteById,
};
