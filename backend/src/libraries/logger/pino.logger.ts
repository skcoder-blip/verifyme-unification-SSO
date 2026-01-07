import rTracer from 'cls-rtracer';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import { DestinationStream, Logger as PinoLoggerImpl, pino } from 'pino';
import { Logger, LOG_LEVELS } from './definition';

dayjs.extend(utc);
export default class PinoLogger implements Logger {
  readonly #logger: PinoLoggerImpl;

  private dayjs: dayjs.Dayjs;

  constructor(
    private level: LOG_LEVELS,
    private prettyPrintEnabled: boolean,
    private destStream?: DestinationStream | string
  ) {
    this.dayjs = dayjs.utc();
    this.#logger = pino({
      level,
      transport: prettyPrintEnabled
        ? {
            target: 'pino-pretty',
            options: {
              colorize: true,
              sync: true,
              translateTime: 'SYS:standard',
            },
          }
        : undefined,
      timestamp: () => `, "time":"${this.dayjs.format()}"`,
    });
  }

  debug(
    message: string,
    metadata?: {
      correlationId: string;
      name: string;
    }
  ): void {
    if (metadata) {
      if (metadata.correlationId) {
        this.#logger.debug(metadata, message);
      } else {
        const requestId = rTracer.id();
        this.#logger.debug({ ...metadata, correlationId: requestId }, message);
      }
    } else {
      const requestId = rTracer.id();
      this.#logger.debug({ correlationId: requestId }, message);
    }
  }

  error(
    message: string,
    metadata?: {
      correlationId: string;
      name: string;
      error: Record<string, unknown>;
    }
  ): void {
    if (metadata) {
      if (metadata.correlationId) {
        this.#logger.error(metadata, message);
      } else {
        const requestId = rTracer.id();
        this.#logger.error({ ...metadata, correlationId: requestId }, message);
      }
    } else {
      const requestId = rTracer.id();
      this.#logger.error({ correlationId: requestId }, message);
    }
  }

  info(
    message: string,
    metadata?: {
      correlationId: string;
      name: string;
    }
  ): void {
    if (metadata) {
      if (metadata.correlationId) {
        this.#logger.info(metadata, message);
      } else {
        const requestId = rTracer.id();
        this.#logger.info({ ...metadata, correlationId: requestId }, message);
      }
    } else {
      const requestId = rTracer.id();
      this.#logger.info({ correlationId: requestId }, message);
    }
  }

  warning(
    message: string,
    metadata?: {
      correlationId: string;
      name: string;
    }
  ): void {
    if (metadata) {
      if (metadata.correlationId) {
        this.#logger.warn(metadata, message);
      } else {
        const requestId = rTracer.id();
        this.#logger.warn({ ...metadata, correlationId: requestId }, message);
      }
    } else {
      const requestId = rTracer.id();
      this.#logger.warn({ correlationId: requestId }, message);
    }
  }
}
