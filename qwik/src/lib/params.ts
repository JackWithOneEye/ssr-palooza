import type { FrameworkInput, FrameworksQueryParams } from "./db";

export const filterParams = ["orderBy", "name", "description", "isPoop"];

export function parseId(id: string | undefined) {
  if (!id || !/^\d+$/.test(id)) {
    return undefined;
  }
  const value = Number(id);
  return value >= 1 && value <= 2147483647 ? value : undefined;
}

export function parseQuery(query: URLSearchParams): FrameworksQueryParams {
  const isPoop = query.get("isPoop");
  return {
    orderBy: query.get("orderBy") === "id" ? "id" : "name",
    filter: {
      name: query.get("name") || undefined,
      description: query.get("description") || undefined,
      isPoop:
        isPoop === "true" ? true : isPoop === "false" ? false : undefined,
    },
  };
}

/** The submitted values as typed, and the trimmed framework if it is complete. */
export function parseForm(data: Record<string, unknown>) {
  const text = (value: unknown) => (typeof value === "string" ? value : "");
  const form: FrameworkInput = {
    name: text(data.name),
    description: text(data.description),
    isPoop: data.isPoop === "on",
  };
  const framework = {
    ...form,
    name: form.name.trim(),
    description: form.description.trim(),
  };
  return {
    form,
    framework: framework.name && framework.description ? framework : undefined,
  };
}

export const blankMessage = "Name and description are required.";


/** The page's query string without Qwik's own parameters. */
export function listSearch(url: URL) {
  const search = new URLSearchParams(url.search);
  for (const key of [...search.keys()]) {
    if (/^q(action|data|func|loaders)$/.test(key)) {
      search.delete(key);
    }
  }
  const value = search.toString();
  return value ? `?${value}` : "";
}
