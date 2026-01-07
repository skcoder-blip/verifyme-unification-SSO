import { CreateApiKeySchemaT } from "./apikey.validator";
import { AccessTokenPayload } from "../user/types";
import { getOrgById } from "../organization/organization.repo";
import { logger } from "../../../libraries/logger";
import { AppError } from "../../../libraries/error-handling";
import httpStatus from "http-status";
import { enqueueJob } from "../auditLog/helper/createJob";
import { randomUUID } from 'crypto';
import { createApiKey } from "./apiKey.repo";

const createApiKeyForOrg = async (
  { name, organizationId, description }: CreateApiKeySchemaT,
  user: AccessTokenPayload
) => {
  const apikey = randomUUID();
  const orgExists = await getOrgById(organizationId);

  if (orgExists) {
    if (orgExists.isDeleted) {
      logger.error(
        `trying to create api-key for delete org | orgId - ${organizationId} | user - ${user.userId} `,
        {
          name: 'Api-key',
        }
      );
      throw new AppError(
        'not-found',
        'Organization not found',
        httpStatus.NOT_FOUND
      );
    }

    await enqueueJob({
      actionType: 'CREATE',
      timestamp: new Date(),
      userId: user.userId,
      orgIds: organizationId,
      entityType: 'API Key',
      meta: {
        apiKeyName: name,
      },
    });

    await createApiKey({
      key: apikey,
      createdBy: user.userId,
      name,
      organizationId,
      description,
    });
  }
};

export { createApiKeyForOrg };