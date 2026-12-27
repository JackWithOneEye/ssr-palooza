/** A framework ID: digits only, from 1 to the largest Postgres `integer`. Anything else is `null`. */
export function parseId(value: string | undefined) {
  if (!value || !/^\d+$/.test(value)) return null;
  const id = Number(value);
  return id >= 1 && id <= 2147483647 ? id : null;
}
