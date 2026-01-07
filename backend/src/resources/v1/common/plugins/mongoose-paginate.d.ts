// mongoose-paginate.d.ts
import { Document, Model, Schema } from 'mongoose';

declare module 'mongoose' {
  interface PaginateOptions {
    select?: object | string;
    sort?: object | string;
    populate?: object | string;
    lean?: boolean;
    leanWithId?: boolean;
    offset?: number;
    page?: number;
    limit?: number;
    customLabels?: {
      totalDocs?: string;
      limit?: string;
      page?: string;
      nextPage?: string;
      prevPage?: string;
      totalPages?: string;
      pagingCounter?: string;
      meta?: string;
    };
    collation?: {
      locale: string;
      strength: number;
    };
    [customOption: string]: unknown;
  }

  interface PaginateResult<T> {
    docs: T[];
    totalDocs: number;
    limit: number;
    totalPages: number;
    page?: number;
    nextPage?: number | null;
    prevPage?: number | null;
    pagingCounter: number;
    hasPrevPage: boolean;
    hasNextPage: boolean;
    meta?: unknown;
  }

  interface PaginateModel<T extends Document> extends Model<T> {
    paginate(
      query?: unknown,
      options?: PaginateOptions,
      callback?: (err: unknown, result: PaginateResult<T>) => void
    ): Promise<PaginateResult<T>>;
  }

  function model<T extends Document>(
    name: string,
    schema?: Schema<T>,
    collection?: string,
    skipInit?: boolean
  ): PaginateModel<T>;
}

export type PaginateOptions = mongoose.PaginateOptions;
export type PaginateResult<T> = mongoose.PaginateResult<T>;
export type PaginateModel<T extends mongoose.Document> = mongoose.PaginateModel<T>;