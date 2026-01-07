import express, { NextFunction } from 'express';
// import { auth } from '../../../middleware';
import {
  AddCommentReq,
  AddCommentRes,
  FileActivityValidatorReq,
  FileActivityValidatorRes,
  FileGetHistoryReq,
  FileGetHistoryRes,
  FileInactivityActionReq,
  FileInactivityActionRes,
  GetFileReq,
  GetFileRes,
  PushFileReq,
  PushFileRes,
  UpdateFileReq,
  UpdateFileRes,
  ViewCommentReq,
  ViewCommentRes,
} from './types';
import httpStatus from 'http-status';
import * as reviewService from './review.service';
import { auth } from '../../../middleware';
import { getFileForViewFromList, getUpdateFileInactivityAction } from './file/file.service';
import { validateGetFileId } from './review.validator';
import { validateApiKey } from '../../../middleware/validateApiKey';
import JsonValidator from './review.json.validator';

export default function defineReviewRoute(expressApp: express.Application) {
  const reviewRouter = express.Router();

  reviewRouter.post(
    '/push-file/:projectId',
    validateApiKey,
    async (req: PushFileReq, res: PushFileRes, next: NextFunction) => {
      try {
        const { projectId } = req.params;
        const val:boolean = JsonValidator(req.body);
        

        const pushFileServiceResponse = await reviewService.acceptFileToQueue(
          req.body,
          projectId
        );

        res.status(httpStatus.OK).send({ message: pushFileServiceResponse });
      } catch (error) {
        next(error);
      }
    }
  );

  reviewRouter.put(
    '/autosave-file/:fileId',
    auth('update-file-details'),
    async (req: UpdateFileReq, res: UpdateFileRes, next: NextFunction) => {
      try {
        const { fileId } = req.params;
        const updateFileServiceResponse = await reviewService.updateFile(
          req.body,
          fileId,
          res.locals.user,
          true
        );

        res.status(httpStatus.OK).send({ message: updateFileServiceResponse });
      } catch (error) {
        next(error);
      }
    }
  );

  reviewRouter.put(
    '/update-file/:fileId',
    auth('update-file-details'),
    async (req: UpdateFileReq, res: UpdateFileRes, next: NextFunction) => {
      try {
        const { fileId } = req.params;
        const updateFileServiceResponse = await reviewService.updateFile(
          req.body,
          fileId,
          res.locals.user,
          false
        );

        res.status(httpStatus.OK).send({ message: updateFileServiceResponse });
      } catch (error) {
        next(error);
      }
    }
  );

  reviewRouter.post(
    '/addComments/:fileId',
    auth('add-commments-file'),
    validateGetFileId,
    async (req: AddCommentReq, res: AddCommentRes, next: NextFunction) => {
      try {
        const { fileId } = req.params;
        const addComment = await reviewService.addCommentsTofile(
          req.body,
          fileId,
          res.locals.user
        );

        res.status(httpStatus.OK).send({ message: addComment });
      } catch (error) {
        next(error);
      }
    }
  );

  reviewRouter.get(
    '/viewComments/:fileId',
    auth('view-comments-file'),
    validateGetFileId,
    async (req: ViewCommentReq, res: ViewCommentRes, next: NextFunction) => {
      try {
        const { fileId } = req.params;
        const fileCommentsList = await reviewService.viewCommentsFile({
          fileId,
          userDetails: res.locals.user,
        });

        res.status(httpStatus.OK).send({ data: fileCommentsList });
      } catch (error) {
        console.log(error);
        next(error);
      }
    }
  );

  reviewRouter.get(
    '/:fileId',
    auth('viewFile'),
    validateGetFileId,
    async (req: GetFileReq, res: GetFileRes, next: NextFunction) => {
      try {
        const { fileId } = req.params;
        const getFileData = await reviewService.getFileDetails({
          fileId: fileId,
          userDetails: res.locals.user,
        });
        res.status(httpStatus.OK).send({ data: getFileData });
      } catch (error) {
        console.log(error);
        next(error);
      }
    }
  );

  reviewRouter.get(
    '/:projectId/accessValidator/:fileId/',
    auth('access-validator-file'),
    async (
      req: FileActivityValidatorReq,
      res: FileActivityValidatorRes,
      next
    ) => {
      try {
        const { projectId, fileId } = req.params;
        const updateFileActivity = await reviewService.updateFileActivityCache(
          projectId,
          fileId,
          res.locals.user
        );
        if (updateFileActivity) {
          res
            .status(httpStatus.OK)
            .send({ message: 'Accessing file timing increased successfully' });
        }
      } catch (error) {
        console.log(error);
        next(error);
      }
    }
  );

  reviewRouter.post(
    '/:projectId/:actionType/:fileId',
    auth('inactivity-action-file'),
    async (
      req: FileInactivityActionReq,
      res: FileInactivityActionRes,
      next: NextFunction
    ) => {
      try {
        const { projectId, actionType, fileId } = req.params;
        const { qcCompletedTime, qcStartedTime, status } = req.body;

        const getNextFileId = await getUpdateFileInactivityAction({
          actionType: actionType,
          projectId: projectId,
          fileId: fileId,
          user: res.locals.user,
          qcCompletedTime: qcCompletedTime,
          qcStartedTime: qcStartedTime,
          status: status,
        });

        res.status(httpStatus.OK).send(getNextFileId);
      } catch (err) {
        console.log(err);
        next(err);
      }
    }
  );

  reviewRouter.get(
    '/:projectId/file-activity-history/:fileId',
    auth('file-activity-history'),
    async (
      req: FileGetHistoryReq,
      res: FileGetHistoryRes,
      next: NextFunction
    ) => {
      try {
        const { fileId } = req.params;
        const fileHistory = await reviewService.getFileHistory({
          fileId: fileId,
        });
        res.status(httpStatus.OK).send({ data: fileHistory });
      } catch (err) {
        next(err);
      }
    }
  );

  reviewRouter.get(
    '/:projectId/view-file-from-list/:fileId',
    auth('viewFileFromList'),
    async (req, res, next) => {
      try{
      const {projectId, fileId} = req.params;

      const checkFileAvailable = await getFileForViewFromList({fileId: fileId, projectId: projectId, userId: res.locals.user._id})

      if(checkFileAvailable.file === null){
        res.status(httpStatus.OK).send({ data: false }); 
        return;
      }

      res.status(httpStatus.OK).send({ data: true });

      }catch(err){
        next(err)
      }
     
    }
  );

  expressApp.use('/verifyme-api/v1/review', reviewRouter);
}
