import { JobsOptions, Queue } from 'bullmq';

export const addJobToQueue = async <T>(
  queue: Queue<unknown, unknown, string>,
  data: T,
  jobName: string,
  jobOptions: JobsOptions | undefined
) => await queue.add(jobName, data, jobOptions);
