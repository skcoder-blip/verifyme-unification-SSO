/* eslint-disable @typescript-eslint/no-explicit-any */
import { Job, Worker } from 'bullmq';
import {
  QUEUE_NAME,
  AUDIT_ACTIONS,
  ENTITY,
  ROLES,
} from '../../common/constant';
import { logger } from '../../../../libraries/logger';
import config from '../../../../config/config';
import { inspect } from 'util';
import { AppError } from '../../../../libraries/error-handling';
import httpStatus from 'http-status';
import * as auditRepo from '../auditlog.repo';
import * as userRepo from '../../user/user.repo';
import * as projectRepo from '../../project/project.repo';
import * as orgRepo from '../../organization/organization.repo';
import { IOrganization } from '../../organization/organization.model';
import { IAuditLog } from '../auditlog.model';

const auditLogWorker = () => {
  const auditLogJobWorker = new Worker(
    QUEUE_NAME.AUDIT_LOG,
    async (job: Job) => {
      try {
        const { actionType, user, entityType, meta = {} } = job.data;
        let jobData = {};
        let currentUser = null;
        let forUser = null;
        let orgList = '';
        let role = '';
        if (user) {
          currentUser = await userRepo.getUser({ _id: user });
          if (currentUser) {
            currentUser.display_name =
              currentUser.display_name.charAt(0).toUpperCase() +
              currentUser.display_name.slice(1);
          }
        }
        if (meta.userId) {
          forUser = await userRepo.getUser({ _id: meta.userId });
          if (forUser) {
            forUser.display_name =
              forUser.display_name.charAt(0).toUpperCase() +
              forUser.display_name.slice(1);
          }
        }
        if (meta.orgIds && meta.orgIds.length) {
          const result = await Promise.all(
            meta.orgIds.map((orgId: string) => {
              return orgRepo.getOrgById(orgId);
            })
          );
          if (result.length) {
            orgList = result.map((org: IOrganization) => org.name).join(',');
          }
        }
        if (meta.role) {
          if (meta.role === ROLES.ORG_ADMIN) {
            role = meta.role.replace(meta.role, 'Org admin');
          } else if (meta.role === ROLES.QC_LEAD) {
            role = meta.role.replace(meta.role, 'QC Lead');
          } else if (meta.role === ROLES.QC_ANALYST) {
            role = meta.role.replace(meta.role, 'QC Analyst');
          }
        }

        switch (actionType) {
          case AUDIT_ACTIONS.OTHER: 
            if (entityType === ENTITY.AUTH) {
              jobData = {
                ...job.data,
                meta: {
                  description: `${currentUser?.display_name} has logged in.`,
                },
              };
            }
            if(entityType === ENTITY.QC_SCREEN){
              jobData = {
                ...job.data,
              }
            }
            break;  
          case AUDIT_ACTIONS.CREATE:
            if (entityType === ENTITY.PROJECT) {
              jobData = {
                ...job.data,
                meta: {
                  description: `${currentUser?.display_name} has created a new project name ${meta.projectName}`,
                  byUser: currentUser?.display_name,
                  projectName: meta.projectName,
                },
              };
            }
            if (entityType === ENTITY.USER) {
              jobData = {
                ...job.data,
                meta: {
                  description: `${currentUser?.display_name} has created a new user,${meta.userName},for the role ${role} in the following organization:${orgList}.`,
                  byUser: currentUser?.display_name,
                  newUser: meta.userName,
                  role: meta.role,
                  organizations: orgList,
                },
              };
            }
            if (entityType === ENTITY.DOCUMENT_TYPE) {
              jobData = {
                ...job.data,
                meta: {
                  description: `${currentUser?.display_name} has created a new doctype: ${meta.name}.`,
                },
              };
            }
            break;
          case AUDIT_ACTIONS.DELETE:
            if (entityType === ENTITY.PROJECT) {
              const project = await projectRepo.getProject({
                _id: meta.project,
                isDeleted: true,
              });
              jobData = {
                ...job.data,
                meta: {
                  description: `${currentUser?.display_name} has deleted ${project?.name} project`,
                  deletedProject: project?.name,
                },
              };
            }
            if (entityType === ENTITY.USER) {
              jobData = {
                ...job.data,
                meta: {
                  description: `${currentUser?.display_name} has deleted the user,${forUser?.display_name},belonging to organization ${orgList}.`,
                  byUser: currentUser?.display_name,
                  deletedUser: forUser?.display_name,
                  associatedOrganization: orgList,
                },
              };
            }
            if (entityType === ENTITY.DOCUMENT_TYPE) {
              jobData = {
                ...job.data,
                meta: {
                  description: `${currentUser?.display_name} has deleted ${meta.name} doctype.`,
                },
              };
            }
            break;
          case AUDIT_ACTIONS.UPDATE:
            if (entityType === ENTITY.PROJECT) {
              const prevProject = meta.prevProject;
              const updatedProject = meta.updatedProject;
              let message = `${currentUser?.display_name}`;

              if (prevProject.name !== updatedProject.name) {
                message += ` has changed project name from ${prevProject.name} to ${updatedProject.name},`;
              }
              if (prevProject.description !== updatedProject.description) {
                message += ` has changed project description,`;
              }
              if (
                prevProject.projectConfig.length >
                updatedProject.projectConfig.length
              ) {
                const set = new Set(updatedProject.projectConfig.doctype);
                const doctype = prevProject.projectConfig.doctype
                  .filter((doc: string) => !set.has(doc))
                  .join(',');

                message += ` has removed the following doctype ${doctype} from ${prevProject.name} project.`;
              }
              if (
                prevProject.projectConfig.length <
                updatedProject.projectConfig.length
              ) {
                const set = new Set(prevProject.projectConfig.doctype);
                const doctype = updatedProject.projectConfig.doctype
                  .filter((doc: string) => !set.has(doc))
                  .join(',');

                message += ` has added the following doctype ${doctype} to ${prevProject.name} project.`;
              }
              if (
                prevProject.assignedUser.length >
                updatedProject.assignedUser.length
              ) {
                const set = new Set(updatedProject.assignedUser.user);
                const filterUser = prevProject.assignedUser.user
                  .filter((user: string) => !set.has(user))
                  .join(',');

                message += ` has unassigned the following users ${filterUser} from ${prevProject.name} project.`;
              }
              if (
                prevProject.assignedUser.length <
                updatedProject.assignedUser.length
              ) {
                const set = new Set(prevProject.assignedUser.user);
                const filterUser = updatedProject.assignedUser.user
                  .filter((user: string) => !set.has(user))
                  .join(',');

                message += ` has assigned the following users ${filterUser} to ${prevProject.name} project.`;
              }

              if (message === currentUser?.display_name) {
                message = '';
              }

              jobData = {
                ...job.data,
                meta: {
                  description: message,
                },
              };
            }
            if (entityType === ENTITY.USER) {
              let message = `${currentUser?.display_name}`;
              let orgNames = '';
              console.log('meta', meta);

              if (meta.prevUserDetails.name !== meta.updatedUserDetails.name) {
                message += ` has updated the user name from ${meta.prevUserDetails.name} to ${meta.updatedUserDetails.name}`;
              }

              if (meta.prevUserDetails.role !== meta.updatedUserDetails.role) {
                message += ` has change user the role of the user ${meta.prevUserDetails.name} from ${meta.prevUserDetails.role} to ${meta.updatedUserDetails.role}`;
              }

              if (
                meta.prevUserDetails.orgs.length >
                meta.updatedUserDetails.orgs.length
              ) {
                const set = new Set(meta.updatedUserDetails.orgs);
                orgNames = meta.prevUserDetails.orgs
                  .filter((org: string) => !set.has(org))
                  .join(',');

                message += ` has removed the following organization: ${orgNames} for the user ${meta.prevUserDetails.name}.`;
              }
              if (
                meta.prevUserDetails.orgs.length <
                meta.updatedUserDetails.orgs.length
              ) {
                const set = new Set(meta.prevUserDetails.orgs);
                orgNames = meta.updatedUserDetails.orgs
                  .filter((org: string) => !set.has(org))
                  .join(',');

                message += ` has added the following organization: ${orgNames} for the user ${meta.prevUserDetails.name}.`;
              }

              if (currentUser?.display_name === message) {
                message = '';
              }
              jobData = {
                ...job.data,
                meta: {
                  description: message,
                },
              };
            }
            if (entityType === ENTITY.DOCUMENT_TYPE) {
              let message = `${currentUser?.display_name}`;

              if (meta.changes.docType) {
                const { from, to } = meta.changes.docType;
                message += ` has change the doctype name from ${from} to ${to}.`;
              }
              if (meta.changes.description) {
                message += ` has updated the description for ${meta.name}.`;
              }

              if (meta.changes.fieldsConfiguration) {
                message += ` has updated the following changes:
                `;
                meta.changes.fieldsConfiguration.forEach((field: any) => {
                  const index = field.index;
                  const type = meta.fieldsConfiguration[index].type;
                  Object.keys(field.changes).forEach((change) => {
                    if (change === 'fields') {
                      field.changes[change].forEach((fieldItem: any) => {
                        Object.keys(fieldItem.changes).forEach(
                          (fieldChange) => {
                            message += `- changed field ${fieldChange} from ${fieldItem.changes[fieldChange].from} to ${fieldItem.changes[fieldChange].to} for type ${type}
                            `;
                          }
                        );
                      });
                    } else {
                      message += `- changed ${change} from ${field.changes[change].from} to ${field.changes[change].to} for type ${type}
                      `;
                    }
                  });
                });
              }

              jobData = {
                ...job.data,
                meta: {
                  description: message,
                },
              };
            }
            if (entityType === ENTITY.PROJECT_DOCUMENT_TYPE) {
              let message = `${currentUser?.display_name}`;

              if (meta.changes.docType) {
                const { from, to } = meta.changes.docType;
                message += ` has change the doctype name from ${from} to ${to}.`;
              }
              if (meta.changes.description) {
                message += ` has updated the description for ${meta.name}.`;
              }

              if (meta.changes.fieldsConfiguration) {
                message += ` has updated the following changes:
                `;
                meta.changes.fieldsConfiguration.forEach((field: any) => {
                  const index = field.index;
                  const type = meta.fieldsConfiguration[index].type;
                  Object.keys(field.changes).forEach((change) => {
                    if (change === 'fields') {
                      field.changes[change].forEach((fieldItem: any) => {
                        Object.keys(fieldItem.changes).forEach(
                          (fieldChange) => {
                            message += `- changed field ${fieldChange} from ${fieldItem.changes[fieldChange].from} to ${fieldItem.changes[fieldChange].to} for type ${type}
                            `;
                          }
                        );
                      });
                    } else {
                      message += `- changed ${change} from ${field.changes[change].from} to ${field.changes[change].to} for type ${type}
                      `;
                    }
                  });
                });
              }

              jobData = {
                ...job.data,
                meta: {
                  description: message,
                },
              };
            }
            break;
          case AUDIT_ACTIONS.RESET_PASSWORD: {
            if (entityType === ENTITY.USER) {
              jobData = {
                ...job.data,
                meta: {
                  description: `${currentUser?.display_name} has reset the password for ${meta.userName}`,
                },
              };
            }
            break;
          }
          case AUDIT_ACTIONS.RESTORE: {
            if (entityType === ENTITY.USER) {
              jobData = {
                ...job.data,
                meta: {
                  description: `${currentUser?.display_name} has restore the user ${meta.userName}.`,
                },
              };
            }
            break;
          }
          case AUDIT_ACTIONS.VERIFY_EMAIL: {
            if (entityType === ENTITY.AUTH) {
              jobData = {
                ...job.data,
                meta: {
                  description: `${currentUser?.display_name} has verified the email.`,
                },
              };
            }
            break;
          }
          default:
            jobData = { ...job.data };
        }
        console.log('jobdata', jobData);
        await auditRepo.addAuditAction(jobData as IAuditLog);
      } catch (error) {
        logger.error(`Error in event ${job.data} :: ${inspect(error)}`, {
          name: 'auditLogWorker',
        });
        throw new AppError(
          'Bad Gateway',
          'Service unavailable',
          httpStatus.SERVICE_UNAVAILABLE
        );
      }
    },
    {
      connection: {
        host: config.REDIS_HOST,
        password: config.REDIS_PASSWORD,
        port: config.REDIS_PORT,
      },
      concurrency: 1,
    }
  );

  auditLogJobWorker.on('completed', (job) => {
    logger.info('Audit log job is completed', {
      name: 'auditLogWorker',
      jobName: job.name,
    });
  });

  auditLogJobWorker.on('failed', (job) => {
    if (job) {
      logger.error(`audit log job is failed`, {
        name: 'auditLogWorker',
        jobName: job.name,
      });
    } else {
      logger.error(`audit log job failed`, {
        name: 'auditLogWorker',
        jobName: 'no job found',
      });
    }
  });
};

export default auditLogWorker;
