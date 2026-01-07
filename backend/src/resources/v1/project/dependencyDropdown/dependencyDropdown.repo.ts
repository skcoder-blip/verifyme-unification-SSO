import { Types } from "mongoose";
import { DependencyDropdown } from "./dependencyDropdown.model";

const getDependencyDropdownJson = async (projectId:string,documentTypeId:string) => (
    await DependencyDropdown.find({projectId:projectId,projectDocumentTypeId: documentTypeId}) 
)

const updateDependencyDropdownJson = async ({
  projectId,
  documentTypeId,
  updatedJsonValue,
}: {
  projectId: Types.ObjectId;
  documentTypeId: string;
  updatedJsonValue: unknown;
}) => {
  await DependencyDropdown.findOne(
    { projectId: projectId, projectDocumentTypeId: documentTypeId },
    { $set: { value: updatedJsonValue } }
  );
};


export { getDependencyDropdownJson, updateDependencyDropdownJson };   