import { Request, Response } from 'express';
import { ReportSchemaT } from '../report.validator';

export type ReportT = {
  projectName: string;
  volumesCompleted: number;
  totalVolumes: number;
  avgTAT: number;
  avgActivityTime: number;
};

export type GetReportReq = Request<never, never, never, ReportSchemaT>;
export type GetReportRes = Response<{
  message: string;
  docs: ReportT[] | null;
}>;
