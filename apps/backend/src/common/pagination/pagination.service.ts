import { Injectable } from '@nestjs/common';

import type {
  Pagination,
  PaginationParams,
  PaginatedResult,
} from '@socialstation/contracts';

export interface PaginationOptions {
  page: number;
  limit: number;
  skip: number;
  take: number;
}

@Injectable()
export class PaginationService {
  private readonly defaultPage = 1;
  private readonly defaultLimit = 10;
  private readonly maxLimit = 100;

  createOptions(params: PaginationParams = {}): PaginationOptions {
    const page = this.normalizePage(params.page);
    const limit = this.normalizeLimit(params.limit);

    return {
      page,
      limit,
      skip: (page - 1) * limit,
      take: limit,
    };
  }

  createMetadata(page: number, limit: number, total: number): Pagination {
    const totalPages = Math.ceil(total / limit);

    return {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    };
  }

  createResult<T>(
    items: T[],
    total: number,
    options: PaginationOptions,
  ): PaginatedResult<T> {
    return {
      items,
      pagination: this.createMetadata(options.page, options.limit, total),
    };
  }

  private normalizePage(value?: number): number {
    if (!Number.isFinite(value) || !value || value < 1) {
      return this.defaultPage;
    }

    return Math.floor(value);
  }

  private normalizeLimit(value?: number): number {
    if (!Number.isFinite(value) || !value || value < 1) {
      return this.defaultLimit;
    }

    return Math.min(Math.floor(value), this.maxLimit);
  }
}
