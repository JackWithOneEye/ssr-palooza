import type { FrameworksQuery } from "./db";

export type SearchParams = Record<string, string | string[] | undefined>;

export function parseId(value: unknown) {
  if (typeof value !== "string" || !/^\d+$/.test(value)) return undefined;
  const id = Number(value);
  return id >= 1 && id <= 2147483647 ? id : undefined;
}

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

export function parseFilter(searchParams: SearchParams): FrameworksQuery {
  const isPoop = first(searchParams.isPoop);
  return {
    orderBy: first(searchParams.orderBy) === "id" ? "id" : "name",
    name: first(searchParams.name) || undefined,
    description: first(searchParams.description) || undefined,
    isPoop: isPoop === "true" ? true : isPoop === "false" ? false : undefined,
  };
}

/** The query string to keep on links inside /frameworks, with its leading "?". */
export function toSearch(searchParams: SearchParams) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    for (const item of [value ?? []].flat()) params.append(key, item);
  }
  const search = params.toString();
  return search ? `?${search}` : "";
}
