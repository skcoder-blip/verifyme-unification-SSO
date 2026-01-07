import express from 'express';
import {
  validateProcessedApi,
  validateFileUpdateStatus,
  validateFileQueueUpdateStatus,
} from './file.validator';
import { ProcessedFileReq, ProcessedFileRes } from './types';
import {
  getProcessedDocuments,
  updateFileConsumedStatus,
  updateFileQueueStatus,
} from './file.service';
import config from '../../../../config/config';
import { auth } from '../../../../middleware';
import { validateApiKey } from '../../../../middleware/validateApiKey';
import {getPendingFiles} from './file.repo';

const defineFileRoutes = (expressApp: express.Application) => {
  const fileRouter = express.Router();

  fileRouter.post(
    '/processed/:projectId',
    validateProcessedApi,
    validateApiKey,
    async (req: ProcessedFileReq, res: ProcessedFileRes) => {
      try {
        const { projectId } = req.params;
        const data = await getProcessedDocuments(projectId, req.body);

        if (data.file.length) {
          return res.status(200).send({
            file: data.file,
            hasMoreDocuments:
              data.file.length === Number(config.PROCESSED_FILE_COUNT),
          });
        }
        return res.status(409).send({
          message: 'No documents found',
          hasMoreDocuments: false,
        });
      } catch (error) {
        // next(error);
        return res.status(500).send({
          message: `error: ${error}`,
          hasMoreDocuments: false,
        });
      }
    }
  );

  fileRouter.put(
    '/update-status/:fileId/:projectId',
    auth('fileupdate'),
    validateFileUpdateStatus,
    async (req, res, next) => {
      try {
        const { fileId, projectId } = req.params;
        const { consumedStatus } = req.body;

        await updateFileConsumedStatus({ fileId, projectId, consumedStatus });

        res.status(201).send({
          message: 'File status updated successfully',
        });
      } catch (error) {
        next(error);
      }
    }
  );


  fileRouter.put(
    '/update-file-queue/:projectId',
    auth('updateBulkFileStatus'),
    validateFileQueueUpdateStatus,
    async (req, res, next) => {
      try {
        const { projectId } = req.params;
        const { fromStatus, toStatus, fileIds } = req.body;

        await updateFileQueueStatus({
          fileIds,
          projectId,
          fromStatus,
          toStatus,
          userId: res.locals.user._id,
        });

        res.status(201).send({
          message: 'File status updated successfully',
        });
      } catch (error) {
        next(error);
      }
    }
  );

  fileRouter.get(
    '/get-pending-files/:projectId',
    async (req, res, next) => {
      try {
        const { projectId } = req.params;
        console.log("projectId", projectId);
        const data = await getPendingFiles(projectId);
        res.status(200).send(data);
      } catch (error) {
        next(error);
      }
    }
  );

  expressApp.use('/verifyme-api/v1/files', fileRouter);
};

export default defineFileRoutes;
