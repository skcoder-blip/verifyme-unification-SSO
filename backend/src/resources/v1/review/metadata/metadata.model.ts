import mongoose, { Schema, Document, Types, Model } from "mongoose";
import { COLLECTIONS_NAMES } from "../../common";

interface IProjectMetadata extends Document {
    projectId: Types.ObjectId;
    metadata: Map<string, string[]>;
    setMetadata(key: string, value: string): void;
}


const ProjectMetadataSchema = new Schema<IProjectMetadata>({
    projectId: { type: Schema.Types.ObjectId, ref: COLLECTIONS_NAMES.PROJECT, required: true },
    metadata: {
        type: Object,
        default: {}
    }
})


interface IProjectMetadataDoc extends IProjectMetadata, Document { }
interface IProjectMetadataModel extends Model<IProjectMetadata> {
    setMetadata(key: string, value: string): void,
}

ProjectMetadataSchema.methods.setMetadata = function (this: IProjectMetadata, key: string, value: string) {

    const values = this.metadata.get(key);

    if (!values) {
        const valueSet = new Set<string>();
        valueSet.add(value);
        this.metadata.set(key, [...valueSet]);
    } else {
        const valueSet = new Set<string>(values);
        valueSet.add(value);
        this.metadata.set(key, [...valueSet]);
    }
}

const ProjectMetadataModel = mongoose.model<IProjectMetadataDoc, IProjectMetadataModel>(COLLECTIONS_NAMES.PROJECT_METADATA, ProjectMetadataSchema);

export default ProjectMetadataModel;