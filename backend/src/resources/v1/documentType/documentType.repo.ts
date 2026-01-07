import { FilterQuery } from "mongoose";
import { IDocumentTypeSupportDoc, DocumentTypeSupport, IDocumentTypeSupport } from "./documentType.model";
import { CreateDocumentTypeSchemaT } from "./documentType.validator";
import { PaginateOptions } from "../common/plugins/mongoose-paginate";

const getDocumentType = async (
    filter: FilterQuery<IDocumentTypeSupportDoc>
): Promise<IDocumentTypeSupportDoc | null> => await DocumentTypeSupport.findOne(filter).exec();

const getAllDocumentType = async (
    filter: FilterQuery<IDocumentTypeSupportDoc>
): Promise<IDocumentTypeSupportDoc[] | null> => await DocumentTypeSupport.find(filter).exec();

const createDocumentType = async (
    data: CreateDocumentTypeSchemaT
) => await DocumentTypeSupport.create(data);

const getAllDocumentTypePaginated = async (
    filter: FilterQuery<IDocumentTypeSupport>,
    options: PaginateOptions
) => {
    let result;
    if (typeof DocumentTypeSupport.paginate === "function") {
        result = await DocumentTypeSupport.paginate(filter, options)
    } else {
        result = { docs: [], page: 0, limit: 0, totalPages: 0, totalDocs: 0 };
    }

    return result;
}

const updateDocumentType = async (
    where: object,
    query: object,
    options?: object
) => await DocumentTypeSupport.updateOne(where, query, options).lean().exec();

export { getDocumentType, createDocumentType, getAllDocumentType, getAllDocumentTypePaginated, updateDocumentType }