import type { FrameworksQuery } from '../types/framework';

const MAX_ID = 2147483647;

/** The ID in a path, or `undefined` when it is not a positive Postgres `integer` written with digits only. */
export function parseId(value: unknown): number | undefined {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return undefined;
  const id = Number(value);
  return id >= 1 && id <= MAX_ID ? id : undefined;
}

export const FILTER_KEYS = ['orderBy', 'name', 'description', 'isPoop'] as const;

/** The non-empty filter values of a query string. */
export function filterQuery(query: Record<string, unknown>): FrameworksQuery {
  const result: FrameworksQuery = {};
  for (const key of FILTER_KEYS) {
    const value = query[key];
    if (typeof value === 'string' && value !== '') result[key] = value;
  }
  return result;
}

export const REQUIRED_MESSAGE = 'Name and description are required.';

export const FLASH_COOKIE = 'framework-form';

/** `path` with the filter values as its query string. */
export function withFilter(path: string, filter: FrameworksQuery) {
  const search = new URLSearchParams(filter as Record<string, string>).toString();
  return search ? `${path}?${search}` : path;
}
