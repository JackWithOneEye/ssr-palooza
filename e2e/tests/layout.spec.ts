import type { Page } from "@playwright/test";
import { apps } from "../apps";
import { confirmDialog, expect, menu, open, panel, resetDatabase, row, sql, test } from "./fixtures";

const { "svelte-kit": baseline, ...others } = apps;

/** What a page looks like, apart from its colours: one line per visible text, form control and box. */
const snapshot = (page: Page) =>
  page.evaluate(() => {
    const lines = new Set<string>();
    const round = (rect: DOMRect) =>
      [rect.x, rect.y, rect.width, rect.height].map((value) => Math.round(value)).join(" ");
    const visible = (color: string) => color !== "transparent" && !/(, 0\)|\/ 0\))$/.test(color);
    // An open modal covers the page, so only the modal is compared.
    const modal = [...document.querySelectorAll("dialog[open], [role=dialog]")].find((e) => e.getClientRects().length);
    const elements = (modal?.parentElement ?? document.body).querySelectorAll<HTMLElement>("*");
    for (const element of elements) {
      if (modal && !modal.contains(element)) continue;
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height || style.visibility === "hidden" || element.closest("option, script, style")) continue;
      if (rect.width <= 1 && rect.height <= 1) continue; // text for screen readers only
      const texts = [...element.childNodes].filter((node) => node.nodeType === 3 && node.textContent!.trim());
      const control = element.matches("input, select, textarea");
      if (texts.length || (control && !element.matches("[type=checkbox]"))) {
        const range = document.createRange();
        if (texts.length && !control) {
          range.setStartBefore(texts[0]);
          range.setEndAfter(texts.at(-1)!);
        }
        const text = control ? element.tagName : texts.map((node) => node.textContent).join("").replace(/\s+/g, " ").trim();
        const font = [style.fontSize, style.fontWeight, style.letterSpacing, style.fontFamily.split(",")[0], style.textDecorationLine];
        lines.add(`text "${text}" at ${round(control ? rect : range.getBoundingClientRect())}, ${font.join(" ")}`);
      }
      if (element.matches("[type=checkbox]")) lines.add(`checkbox at ${round(rect)}`);
      const borders = (["Top", "Right", "Bottom", "Left"] as const).map((side) =>
        visible(style[`border${side}Color`]) ? parseFloat(style[`border${side}Width`]) : 0,
      );
      const radius = style.borderRadius;
      if (borders.some(Boolean)) lines.add(`border ${borders.join(" ")} at ${round(rect)}, radius ${radius}`);
      if (visible(style.backgroundColor)) lines.add(`background at ${round(rect)}, radius ${radius}`);
    }
    return [...lines].sort();
  });

const save = (page: Page, name: string) => panel(page, name).getByRole("button", { name: "SAVE" }).click();

const views: Record<string, (page: Page, app: string) => Promise<unknown>> = {
  dashboard: (page, app) => open(page, `${app}/dashboard`),
  "unknown page": (page, app) => open(page, `${app}/nope`),
  list: (page, app) => open(page, `${app}/frameworks`),
  detail: (page, app) => open(page, `${app}/frameworks/1`),
  edit: (page, app) => open(page, `${app}/frameworks/1/edit`),
  create: (page, app) => open(page, `${app}/frameworks/new`),
  filter: (page, app) => open(page, `${app}/frameworks/filter?name=js`),
  "long list": async (page, app) => {
    await resetDatabase();
    await sql`
      INSERT INTO frameworks (name, description, ispoop)
      SELECT 'Item ' || i, repeat('many words ', i * 4) || repeat('x', i * 5), i % 2 = 0 FROM generate_series(1, 25) i`;
    await open(page, `${app}/frameworks/31`);
  },
  "not found": (page, app) => open(page, `${app}/frameworks/abc`),
  "rejected form": async (page, app) => {
    await open(page, `${app}/frameworks/1/edit`);
    await panel(page, "Edit Framework").getByLabel("Name").fill("   ");
    await save(page, "Edit Framework");
    await expect(panel(page, "Edit Framework").getByRole("alert")).toBeVisible();
  },
  menu: async (page, app) => {
    await open(page, `${app}/frameworks`);
    await page.getByRole("button", { name: "MENU", exact: true }).click();
    await expect(menu(page)).toBeInViewport();
  },
  "delete dialog": async (page, app) => {
    await open(page, `${app}/frameworks/1`);
    await row(page, 1).getByRole("button", { name: "DELETE" }).click();
    await expect(confirmDialog(page)).toBeVisible();
  },
};

for (const [width, height] of [
  [1280, 800],
  [1920, 1080],
]) {
  for (const [view, show] of Object.entries(views)) {
    test(`${view} at ${width}x${height} is laid out like SvelteKit`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.setViewportSize({ width, height });
      const look = async (app: string) => {
        await show(page, app);
        await page.mouse.move(width - 1, height - 1);
        await page.waitForTimeout(500); // transitions
        return snapshot(page);
      };
      const expected = await look(baseline);
      expect(expected.length).toBeGreaterThan(3);
      for (const [name, app] of Object.entries(others)) {
        expect.soft(await look(app), name).toEqual(expected);
      }
    });
  }
}
