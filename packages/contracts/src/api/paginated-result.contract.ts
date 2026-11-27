import type { Pagination } from "./pagination.contract.js";

export interface PaginatedResult<T> {
  items: T[];
  pagination: Pagination;
}
