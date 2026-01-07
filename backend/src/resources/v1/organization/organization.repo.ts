import { IOrganizationDoc,Organization,IOrganization } from "./organization.model";
import { FilterQuery,ProjectionType } from "mongoose";
import { PaginateOptions } from "../common/plugins/mongoose-paginate";


const getOrg = async (
  filter: FilterQuery<IOrganizationDoc> | undefined,
  projection?: ProjectionType<IOrganizationDoc> | null | undefined
) => await Organization.findOne(filter, projection).exec();


const queryOrg = async (
  filter: FilterQuery<IOrganization>,
  options: PaginateOptions
) =>
  typeof Organization.paginate === 'function'
    ? await Organization.paginate(filter, options)
    : { results: [], page: 0, limit: 0, totalPages: 0, totalResults: 0 };


const getOrgById = async(orgId: string) => await Organization.findById(orgId).exec();

export {
    getOrg,
    queryOrg,
    getOrgById
}