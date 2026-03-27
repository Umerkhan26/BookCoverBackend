import type { Request } from 'express';

/** Default page size for admin list APIs (users, orders, cover ideas, etc.). */
export const DEFAULT_API_PAGE_LIMIT = 10;
/** Maximum allowed `limit` query value for those APIs. */
export const MAX_API_PAGE_LIMIT = 100;

export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ParsePaginationOptions {
  defaultPage?: number;
  defaultLimit?: number;
  maxLimit?: number;
}

/**
 * Reads `?page=` and `?limit=` from the query string with sane defaults and bounds.
 */
export function parsePaginationQuery(
  req: Request,
  options?: ParsePaginationOptions,
): PaginationParams {
  const defaultPage = options?.defaultPage ?? 1;
  const defaultLimit = options?.defaultLimit ?? DEFAULT_API_PAGE_LIMIT;
  const maxLimit = options?.maxLimit ?? MAX_API_PAGE_LIMIT;

  let page = parseInt(String(req.query.page ?? defaultPage), 10);
  if (Number.isNaN(page) || page < 1) {
    page = 1;
  }

  let limit = parseInt(String(req.query.limit ?? defaultLimit), 10);
  if (Number.isNaN(limit) || limit < 1) {
    limit = defaultLimit;
  }
  limit = Math.min(limit, maxLimit);

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

export function buildPaginationMeta(
  total: number,
  page: number,
  limit: number,
): PaginationMeta {
  const totalPages = Math.max(1, Math.ceil(total / limit) || 1);
  return { total, page, limit, totalPages };
}
