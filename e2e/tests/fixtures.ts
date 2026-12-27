import { test as base, expect, type Page } from "@playwright/test";
import postgres from "postgres";

export const sql = postgres(
  process.env.DATABASE_URL ?? "postgres://admin:admin@127.0.0.1:5432/palooza",
  { max: 1, onnotice: () => {} },
);

export type Row = { id: number; name: string; description: string; ispoop: boolean };

export const seed: Row[] = [
  { id: 1, name: "AngolaJS", description: "legacy code", ispoop: true },
  { id: 2, name: "Cockout.js", description: "MVVM", ispoop: false },
  { id: 3, name: "Eww.js", description: "ewwwwwwwwwwww", ispoop: false },
  { id: 4, name: "R***t", description: "Vi***al D*M", ispoop: true },
  { id: 5, name: "SolidPoopJS", description: "signals", ispoop: false },
  { id: 6, name: "Swolte", description: "Rich Harris... what a mensch", ispoop: false },
];

export const rows = () => sql<Row[]>`SELECT id, name, description, ispoop FROM frameworks ORDER BY id`;

export async function resetDatabase() {
  await sql`TRUNCATE frameworks RESTART IDENTITY`;
  await sql`INSERT INTO frameworks ${sql(
    seed.map(({ name, description, ispoop }) => ({ name, description, ispoop })),
  )}`;
}

/** Every test starts from the seed rows and fails on uncaught errors in the page. */
export const test = base.extend<{ cleanRun: void }>({
  cleanRun: [
    async ({ page }, use) => {
      await resetDatabase();
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
      page.on("console", (message) => {
        // Chromium logs every 404 and 422 response, including the ones the tests ask for.
        if (message.type() === "error" && !/status of (404|400|422)/.test(message.text())) {
          errors.push(`console: ${message.text()}`);
        }
      });
      await use();
      expect(errors, "errors in the browser").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

/** Opens a page and waits until its scripts have loaded. */
export async function open(page: Page, path: string) {
  const response = await page.goto(path, { waitUntil: "networkidle" });
  return response!;
}

export const panel = (page: Page, name: string) =>
  page.locator(`section[aria-label="${name}"]`);
export const list = (page: Page) => panel(page, "Frameworks");
export const row = (page: Page, id: number) => list(page).locator(`[data-framework-id="${id}"]`);
export const rowLink = (page: Page, id: number) =>
  row(page, id).getByRole("link").filter({ hasNotText: /^\s*EDIT\s*$/ });
export const names = (page: Page) =>
  list(page)
    .locator("[data-framework-id]")
    .evaluateAll((elements) => elements.map((element) => Number(element.getAttribute("data-framework-id"))));
export const confirmDialog = (page: Page) => page.getByRole("dialog", { name: "Delete framework?" });
export const menu = (page: Page) => page.getByRole("dialog", { name: "Menu" });
export const breadcrumbs = (page: Page) => page.getByRole("navigation", { name: "Breadcrumbs" });

export const path = (page: Page) => {
  const url = new URL(page.url());
  return url.pathname.replace(/(.)\/$/, "$1");
};
export const query = (page: Page) =>
  Object.fromEntries([...new URL(page.url()).searchParams].filter(([, value]) => value !== ""));

export async function expectPath(page: Page, expected: string) {
  await expect.poll(() => path(page)).toBe(expected);
}
