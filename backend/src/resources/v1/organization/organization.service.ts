
import { GetOrgsSchemaT } from "./organization.validator";
import * as organizationRepo from './organization.repo';




const getOrganizations = async ({
  limit,
  page,
  sortBy,
  q: search,
}: GetOrgsSchemaT) =>
  !!search && search.length
    ? await organizationRepo.queryOrg(
        {
          isDeleted: false,
          $or: [
            { name: { $regex: search.trim(), $options: 'i' } },
            { description: { $regex: search.trim(), $options: 'i' } },
          ],
        },
        { limit, page, sortBy }
      )
    : await organizationRepo.queryOrg(
        { isDeleted: false },
        { limit, page, sortBy }
      );


export {
    getOrganizations
}