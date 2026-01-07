import { Request, Response } from "express";
import { CreateProjectsSchemaT, DeleteProjectParamsSchemaT, GetProjectParamsSchemaT, GetProjectsSchemaT, UpdateProjectSchemaT } from "../project.validator";
import { PaginateResult } from '../../common/plugins/mongoose-paginate';
import { IProjectDoc } from "../project.model";
import { AccessTokenPayload } from "../../user/types";
import { IDocumentTypeSupport } from "../../documentType/documentType.model";


export interface IProjectDashboardDoc extends IProjectDoc {
    fileCount: {
        pending: number,
        inreview: number,
        completed: number
    }
}

export interface IProjectWithConfiguration extends Omit<IProjectDoc, "projectConfiguration"> {
    projectConfiguration: IDocumentTypeSupport
}

export type GetProjectsReq = Request<never, never, never, GetProjectsSchemaT>
export type GetProjectsRes = Response<
    PaginateResult<Record<string, never>>,
    {
        user: AccessTokenPayload
    }
>;

export type CreateProjectReq = Request<never, never, CreateProjectsSchemaT, never>;
export type CreateProjectRes = Response<
    {
        message: string,
        data: IProjectDoc
    },
    {
        user: AccessTokenPayload
    }
>;

export type DeleteProjectReq = Request<
    DeleteProjectParamsSchemaT,
    never,
    never,
    never
>;

export type DeleteProjectRes = Response<{
    message: string
}>;


export type UpdateProjectReq = Request<never, never, UpdateProjectSchemaT, never>;
export type UpdateProjectRes = Response<
    {
        message: string
    },
    {
        user: AccessTokenPayload
    }
>


export type GetProjectReq = Request<never, never, GetProjectParamsSchemaT, never>;
export type GetProjectRes = Response<IProjectDoc | null>


export type GetProjectConfigurationReq = Request<never, never, GetProjectParamsSchemaT, never>;
export type GetProjectConfigurationRes = Response<IProjectWithConfiguration | null>


export type UpdateProjectConfigurationReq = Request<never, never, IDocumentTypeSupport, never>
export type UpdateProjectConfigurationRes = Response<{
    message: string
}>
