import { FilterQuery } from "mongoose";
import { Apikey, IApikeyDoc } from "./apiKey.model";

const getAPIKey = async(filter: FilterQuery<IApikeyDoc>) => 
    await Apikey.findOne(filter).exec();

const createApiKey = async ({
  createdBy,
  description,
  key,
  name,
  organizationId,
}: {
  createdBy: string;
  key: string;
  name: string;
  description: string | undefined;
  organizationId: string;
}) =>
  await Apikey.create({
    name,
    key,
    description: description ?? null,
    createdBy,
    organizationId,
  });
  

export {getAPIKey, createApiKey}