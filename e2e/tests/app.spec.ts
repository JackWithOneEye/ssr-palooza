import {
  breadcrumbs,
  confirmDialog,
  expect,
  expectPath,
  list,
  menu,
  names,
  open,
  panel,
  path,
  query,
  row,
  rowLink,
  rows,
  seed,
  sql,
  test,
} from "./fixtures";
import type { Page } from "@playwright/test";

const fill = async (page: Page, panelName: string, name: string, description: string) => {
  await panel(page, panelName).getByLabel("Name").fill(name);
  await panel(page, panelName).getByLabel("Description").fill(description);
};
const save = (page: Page, panelName: string) =>
  panel(page, panelName).getByRole("button", { name: "SAVE" });

/** Holds every write back, so a test can look at the page while it is running. */
async function delayWrites(page: Page, ms: number) {
  await page.route("**/*", async (route) => {
    if (route.request().method() !== "GET") {
      await new Promise((resolve) => setTimeout(resolve, ms));
    }
    await route.continue();
  });
}

test.describe("pages", () => {
  test("home redirects to the dashboard, which links to the list", async ({ page }) => {
    await open(page, "/");
    await expectPath(page, "/dashboard");
    await page.getByRole("link", { name: "Frameworks" }).click();
    await expectPath(page, "/frameworks");
    await expect(list(page)).toBeVisible();
  });

  test("unknown routes give a 404 page", async ({ page }) => {
    for (const url of ["/nope", "/movies"]) {
      const response = await open(page, url);
      expect(response.status(), url).toBe(404);
      await expect(page.getByText(/not found/i).first()).toBeVisible();
    }
  });

  test("title and meta description", async ({ page }) => {
    for (const url of ["/dashboard", "/frameworks", "/frameworks/1", "/frameworks/1/edit"]) {
      await open(page, url);
      await expect(page).toHaveTitle("LISTS!");
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", "just lists");
    }
  });

  test("follows the system's light and dark setting", async ({ page }) => {
    const look = async (scheme: "light" | "dark") => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.waitForTimeout(400); // colour transitions
      return page.evaluate(() => {
        const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
        const over = (colour: string, base: number[]) => {
          canvas.fillStyle = `rgb(${base.join(",")})`;
          canvas.fillRect(0, 0, 1, 1);
          canvas.fillStyle = colour;
          canvas.fillRect(0, 0, 1, 1);
          return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3);
        };
        const background = (element: Element | null): number[] =>
          element ? over(getComputedStyle(element).backgroundColor, background(element.parentElement)) : [255, 255, 255];
        const luminance = (rgb: number[]) => {
          const [r, g, b] = rgb.map((v) => {
            const c = v / 255;
            return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const contrast = (element: Element) => {
          const base = background(element);
          const [a, b] = [luminance(over(getComputedStyle(element).color, base)), luminance(base)];
          return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        };
        const text = [...document.querySelectorAll("body *")].filter(
          (element) =>
            element.getClientRects().length > 0 &&
            /AngolaJS|legacy code|^Name$|^Description$|^Frameworks$|frameworks loaded|^MENU$|^LISTS!$|^Home$/.test(
              [...element.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim(),
            ),
        );
        return {
          body: luminance(background(document.querySelector('section[aria-label="Frameworks"]')!.parentElement)),
          panel: luminance(background(document.querySelector('section[aria-label="Frameworks"] h2, section[aria-label="Frameworks"] h5, section[aria-label="Frameworks"] [role=heading], section[aria-label="Frameworks"] h3'))),
          checked: text.length,
          unreadable: text
            .map((element) => [element.textContent!.trim().slice(0, 30), Math.round(contrast(element) * 10) / 10] as const)
            .filter(([, ratio]) => ratio < 4.5),
        };
      });
    };
    await open(page, "/frameworks/1");
    const dark = await look("dark");
    const light = await look("light");
    expect(dark.checked).toBeGreaterThan(8);
    expect(dark.body).toBeLessThan(0.1);
    expect(dark.panel).toBeLessThan(0.1);
    expect(light.body).toBeGreaterThan(0.7);
    expect(light.panel).toBeGreaterThan(0.7);
    expect(dark.unreadable, "dark text with too little contrast").toEqual([]);
    expect(light.unreadable, "light text with too little contrast").toEqual([]);
  });

  test("every page is complete in the server's HTML", async ({ request }) => {
    const html = async (url: string) => (await request.get(url)).text();
    for (const url of ["/frameworks", "/frameworks/1", "/frameworks/1/edit", "/frameworks/new", "/frameworks/filter"]) {
      const body = await html(url);
      for (const { name } of seed) expect(body, `${url}: ${name}`).toContain(name);
      expect(body, url).toMatch(/6(<!--.*?-->)*\s*frameworks loaded/);
    }
    expect(await html("/frameworks/1")).toMatch(/aria-label="?Framework"?[ >]/);
    expect(await html("/frameworks/1/edit")).toMatch(/aria-label="Edit Framework"/);
    expect(await html("/frameworks/999999")).toContain("Framework not found");
    const filtered = await html("/frameworks?name=swo");
    expect(filtered).toMatch(/data-framework-id="?6"?/);
    expect(filtered).not.toMatch(/data-framework-id="?1"?/);
  });
});

test.describe("frame", () => {
  test("menu opens, navigates and closes", async ({ page }) => {
    await open(page, "/dashboard");
    const openMenu = async () => {
      await page.getByRole("button", { name: "MENU", exact: true }).click();
      await expect(menu(page)).toBeInViewport();
    };
    const expectClosed = () => expect(menu(page)).not.toBeInViewport();

    await expectClosed();
    await openMenu();
    await expect(menu(page).getByRole("link")).toHaveText(["Dashboard", "Frameworks"]);
    await expect(menu(page).getByText("Movies")).toBeVisible();
    await expect(menu(page).getByText("People")).toBeVisible();
    await expect(menu(page).getByRole("link", { name: "Dashboard" })).toHaveAttribute("aria-current", "page");

    await menu(page).getByRole("link", { name: "Frameworks" }).click();
    await expectPath(page, "/frameworks");
    await expectClosed();

    await openMenu();
    await expect(menu(page).getByRole("link", { name: "Frameworks" })).toHaveAttribute("aria-current", "page");
    await expect(menu(page).getByRole("link", { name: "Dashboard" })).not.toHaveAttribute("aria-current", "page");
    await menu(page).getByRole("button", { name: "Close menu" }).click();
    await expectClosed();

    await openMenu();
    await page.keyboard.press("Escape");
    await expectClosed();

    await openMenu();
    await page.mouse.click(1100, 500);
    await expectClosed();
    await expectPath(page, "/frameworks");

    await openMenu();
    await menu(page).getByRole("link", { name: "Dashboard" }).click();
    await expectPath(page, "/dashboard");
    await expectClosed();
  });

  test("breadcrumbs name the open panel and lead back", async ({ page }) => {
    const cases = [
      ["/frameworks", ["Home", "Frameworks"]],
      ["/frameworks/1", ["Home", "Frameworks", "Framework"]],
      ["/frameworks/1/edit", ["Home", "Frameworks", "Edit Framework"]],
      ["/frameworks/new", ["Home", "Frameworks", "New Framework"]],
      ["/frameworks/filter", ["Home", "Frameworks", "Filter"]],
      ["/frameworks/999999", ["Home", "Frameworks", "Not found"]],
    ] as const;
    for (const [url, trail] of cases) {
      await open(page, url);
      await expect(breadcrumbs(page).locator("a, [aria-current=page]"), url).toHaveText([...trail]);
      await expect(breadcrumbs(page).locator("[aria-current=page]"), url).toHaveText(trail.at(-1)!);
    }
    // They also follow navigation inside the app.
    await open(page, "/frameworks");
    await rowLink(page, 2).click();
    await expect(breadcrumbs(page).locator("[aria-current=page]")).toHaveText("Framework");
    await breadcrumbs(page).getByRole("link", { name: "Frameworks" }).click();
    await expectPath(page, "/frameworks");
    await expect(panel(page, "Framework")).toHaveCount(0);
    await expect(breadcrumbs(page).locator("[aria-current=page]")).toHaveText("Frameworks");
    await breadcrumbs(page).getByRole("link", { name: "Home" }).click();
    await expectPath(page, "/dashboard");
  });

  test("only the last panel's heading is underlined", async ({ page }) => {
    const underlined = (name: string) =>
      panel(page, name)
        .getByRole("heading")
        .first()
        .evaluate((element) => {
          const style = getComputedStyle(element);
          const alpha = style.borderBottomColor.match(/(?:,|\/)\s*([\d.]+)\)$/);
          const visible = !(style.borderBottomColor.startsWith("rgba") || style.borderBottomColor.includes("/")) || Number(alpha?.[1]) > 0;
          return parseFloat(style.borderBottomWidth) >= 2 && visible;
        });
    await open(page, "/frameworks");
    await expect.poll(() => underlined("Frameworks")).toBe(true);
    await rowLink(page, 1).click();
    await expect(panel(page, "Framework")).toBeVisible();
    await expect.poll(() => underlined("Framework")).toBe(true);
    await expect.poll(() => underlined("Frameworks")).toBe(false);
    await panel(page, "Framework").getByRole("link", { name: "BACK" }).click();
    await expect.poll(() => underlined("Frameworks")).toBe(true);
  });
});

test.describe("list and detail", () => {
  test("shows all rows by name with a count", async ({ page }) => {
    await sql`INSERT INTO frameworks (name, description, ispoop) VALUES ('bootstrap', 'lower case', false)`;
    await open(page, "/frameworks");
    await expect.poll(() => names(page)).toEqual([1, 7, 2, 3, 4, 5, 6]);
    await expect(list(page).getByText("7 frameworks loaded")).toBeVisible();
    await expect(row(page, 1)).toContainText("AngolaJS");
    await expect(row(page, 1)).toContainText("legacy code");
    await expect(row(page, 1)).toContainText("💩");
    await expect(row(page, 2)).not.toContainText("💩");
  });

  test("a click opens an item, highlights it, and a second click closes it", async ({ page }) => {
    const background = (id: number) =>
      row(page, id).evaluate((element) => {
        const link = element.querySelector("a")!;
        return [element, link, ...link.querySelectorAll("*")].map((e) => getComputedStyle(e).backgroundColor).join();
      });
    await sql`INSERT INTO frameworks (id, name, description, ispoop) VALUES (11, 'Zzz', 'id contains 1', false)`;
    await open(page, "/frameworks");
    await rowLink(page, 1).click();
    await expectPath(page, "/frameworks/1");
    const detail = panel(page, "Framework");
    await expect(detail.getByRole("heading")).toHaveText("AngolaJS");
    await expect(detail).toContainText("legacy code");
    await expect(detail.getByRole("checkbox")).toBeChecked();
    await expect(rowLink(page, 1)).toHaveAttribute("aria-current", "true");
    await expect(list(page).locator('a[aria-current="true"]')).toHaveCount(1);
    await expect.poll(async () => (await background(1)) !== (await background(11))).toBe(true);

    await rowLink(page, 2).click();
    await expectPath(page, "/frameworks/2");
    await expect(detail.getByRole("heading")).toHaveText("Cockout.js");
    await expect(detail.getByRole("checkbox")).not.toBeChecked();
    await expect(rowLink(page, 1)).not.toHaveAttribute("aria-current", "true");

    await rowLink(page, 2).click();
    await expectPath(page, "/frameworks");
    await expect(detail).toHaveCount(0);

    await rowLink(page, 3).click();
    await expect(detail.getByRole("heading")).toHaveText("Eww.js");
    await detail.getByRole("link", { name: "BACK" }).click();
    await expectPath(page, "/frameworks");
    await expect(detail).toHaveCount(0);
  });

  test("URLs open directly, and Back and Forward work", async ({ page }) => {
    await open(page, "/frameworks/5");
    await expect(panel(page, "Framework").getByRole("heading")).toHaveText("SolidPoopJS");
    await expect(rowLink(page, 5)).toHaveAttribute("aria-current", "true");
    await panel(page, "Framework").getByRole("link", { name: "EDIT" }).click();
    await expectPath(page, "/frameworks/5/edit");
    await expect(panel(page, "Edit Framework").getByLabel("Name")).toHaveValue("SolidPoopJS");
    await page.goBack();
    await expectPath(page, "/frameworks/5");
    await expect(panel(page, "Framework").getByRole("heading")).toHaveText("SolidPoopJS");
    await expect(panel(page, "Edit Framework")).toHaveCount(0);
    await page.goForward();
    await expectPath(page, "/frameworks/5/edit");
    await expect(panel(page, "Edit Framework").getByLabel("Name")).toHaveValue("SolidPoopJS");

    await open(page, "/frameworks/3/edit");
    await page.waitForTimeout(500); // the page must survive hydration
    await expect(panel(page, "Edit Framework").getByLabel("Name")).toHaveValue("Eww.js");
    await expect(list(page)).toBeVisible();
    await open(page, "/frameworks/new");
    await expect(panel(page, "New Framework").getByLabel("Name")).toHaveValue("");

    await open(page, "/frameworks");
    await rowLink(page, 1).click();
    await expect(panel(page, "Framework")).toBeVisible();
    await page.goBack();
    await expectPath(page, "/frameworks");
    await expect(panel(page, "Framework")).toHaveCount(0);
  });

  test("missing and malformed IDs open a not-found panel", async ({ page }) => {
    test.setTimeout(90_000);
    for (const id of ["999999", "abc", "1abc", "1.5", "-1", "0", "99999999999", "1%20"]) {
      for (const suffix of ["", "/edit"]) {
        const url = `/frameworks/${id}${suffix}`;
        const response = await open(page, url);
        expect(response.status(), url).toBe(404);
        await expect(panel(page, "Not found"), url).toContainText("Framework not found");
        await expect(list(page).getByText("6 frameworks loaded"), url).toBeVisible();
        await expect(list(page).locator('a[aria-current="true"]'), url).toHaveCount(0);
      }
    }
    await panel(page, "Not found").getByRole("link", { name: "BACK" }).click();
    await expectPath(page, "/frameworks");
    await expect(panel(page, "Not found")).toHaveCount(0);

    // An item that disappears while the list is open.
    await sql`DELETE FROM frameworks WHERE id = 2`;
    await rowLink(page, 2).click();
    await expect(panel(page, "Not found")).toContainText("Framework not found");
  });
});

test.describe("create and edit", () => {
  test("creates an item", async ({ page }) => {
    await open(page, "/frameworks");
    await list(page).getByRole("link", { name: "ADD" }).click();
    await expectPath(page, "/frameworks/new");
    await fill(page, "New Framework", "  Brand <b>&amp; \"new\"</b> ", "Größe 💩 'quoted'\nsecond line");
    await panel(page, "New Framework").getByLabel("💩?").check();
    await save(page, "New Framework").click();
    await expectPath(page, "/frameworks/7");
    await expect(panel(page, "Framework").getByRole("heading")).toHaveText('Brand <b>&amp; "new"</b>');
    await expect(panel(page, "Framework").getByRole("checkbox")).toBeChecked();
    await expect.poll(() => names(page)).toEqual([1, 7, 2, 3, 4, 5, 6]);
    await expect(list(page).getByText("7 frameworks loaded")).toBeVisible();
    await expect(rowLink(page, 7)).toHaveAttribute("aria-current", "true");
    const created = (await rows())[6];
    expect({ ...created, description: created.description.replace("\r\n", "\n") }).toEqual({
      id: 7,
      name: 'Brand <b>&amp; "new"</b>',
      description: "Größe 💩 'quoted'\nsecond line",
      ispoop: true,
    });

    await list(page).getByRole("link", { name: "ADD" }).click();
    await expect(panel(page, "New Framework").getByLabel("Name")).toHaveValue("");
    await panel(page, "New Framework").getByRole("link", { name: "CANCEL" }).click();
    await expectPath(page, "/frameworks");
    expect(await rows()).toHaveLength(7);
  });

  test("edits an item and updates the list", async ({ page }) => {
    await open(page, "/frameworks/1");
    await panel(page, "Framework").getByRole("link", { name: "EDIT" }).click();
    const edit = panel(page, "Edit Framework");
    await expect(edit.getByLabel("Name")).toHaveValue("AngolaJS");
    await expect(edit.getByLabel("Description")).toHaveValue("legacy code");
    await expect(edit.getByLabel("💩?")).toBeChecked();
    await expect(rowLink(page, 1)).toHaveAttribute("aria-current", "true");
    await fill(page, "Edit Framework", "Zangular", "still legacy");
    await edit.getByLabel("💩?").uncheck();
    await save(page, "Edit Framework").click();
    await expectPath(page, "/frameworks/1");
    await expect(panel(page, "Framework").getByRole("heading")).toHaveText("Zangular");
    await expect(panel(page, "Framework")).toContainText("still legacy");
    await expect(panel(page, "Framework").getByRole("checkbox")).not.toBeChecked();
    await expect.poll(() => names(page)).toEqual([2, 3, 4, 5, 6, 1]);
    await expect(row(page, 1)).toContainText("still legacy");
    await expect(row(page, 1)).not.toContainText("💩");
    expect(await rows()).toEqual([
      { id: 1, name: "Zangular", description: "still legacy", ispoop: false },
      ...seed.slice(1),
    ]);

    // A second edit starts from the saved values, and CANCEL drops the changes.
    await panel(page, "Framework").getByRole("link", { name: "EDIT" }).click();
    await expect(edit.getByLabel("Name")).toHaveValue("Zangular");
    await expect(edit.getByLabel("💩?")).not.toBeChecked();
    await edit.getByLabel("Name").fill("nope");
    await edit.getByRole("link", { name: "CANCEL" }).click();
    await expectPath(page, "/frameworks/1");
    await expect(panel(page, "Framework").getByRole("heading")).toHaveText("Zangular");
    expect((await rows())[0].name).toBe("Zangular");
  });

  test("the row's EDIT opens the form and switches between items", async ({ page }) => {
    await open(page, "/frameworks");
    await row(page, 4).getByRole("link", { name: "EDIT" }).click();
    await expectPath(page, "/frameworks/4/edit");
    await expect(panel(page, "Edit Framework").getByLabel("Name")).toHaveValue("R***t");
    await row(page, 6).getByRole("link", { name: "EDIT" }).click();
    await expectPath(page, "/frameworks/6/edit");
    await expect(panel(page, "Edit Framework").getByLabel("Name")).toHaveValue("Swolte");
    await expect(panel(page, "Edit Framework").getByLabel("💩?")).not.toBeChecked();
    await expect(rowLink(page, 6)).toHaveAttribute("aria-current", "true");
  });

  test("blank values are rejected", async ({ page }) => {
    for (const [url, name] of [["/frameworks/new", "New Framework"], ["/frameworks/1/edit", "Edit Framework"]] as const) {
      await open(page, url);
      await expect(panel(page, name).getByLabel("Name")).toHaveAttribute("required");
      await expect(panel(page, name).getByLabel("Description")).toHaveAttribute("required");
      await fill(page, name, "", "");
      await save(page, name).click();
      await page.waitForTimeout(300);
      expect(path(page)).toBe(url);
      // Spaces pass the browser's check, so the server has to refuse them.
      for (const [a, b] of [["   ", "text"], ["text", "   "]]) {
        await fill(page, name, a, b);
        await save(page, name).click();
        await expect(panel(page, name).getByRole("alert")).toHaveText("Name and description are required.");
        await expect(panel(page, name).getByLabel("Name")).toHaveValue(a);
        await expect(save(page, name)).toBeEnabled();
      }
      expect(await rows()).toEqual(seed);
    }
  });

  test("SAVE and DELETE are disabled while saving, and a double click saves once", async ({ page }) => {
    await open(page, "/frameworks/new");
    await fill(page, "New Framework", "Once", "only");
    await delayWrites(page, 1200);
    await save(page, "New Framework").click();
    await expect(save(page, "New Framework")).toBeDisabled({ timeout: 900 });
    await save(page, "New Framework").click({ force: true, timeout: 500 }).catch(() => {});
    await expectPath(page, "/frameworks/7");
    expect(await rows()).toHaveLength(7);

    await panel(page, "Framework").getByRole("link", { name: "EDIT" }).click();
    await panel(page, "Edit Framework").getByLabel("Name").fill("Twice");
    await save(page, "Edit Framework").click();
    await expect(save(page, "Edit Framework")).toBeDisabled({ timeout: 900 });
    await expect(panel(page, "Edit Framework").getByRole("button", { name: "DELETE" })).toBeDisabled({ timeout: 300 });
    await expectPath(page, "/frameworks/7");
    expect((await rows())[6].name).toBe("Twice");
  });

  test("saving an item that was deleted meanwhile opens the not-found panel", async ({ page }) => {
    await open(page, "/frameworks/3/edit");
    await sql`DELETE FROM frameworks WHERE id = 3`;
    await panel(page, "Edit Framework").getByLabel("Name").fill("ghost");
    await save(page, "Edit Framework").click();
    await expect(panel(page, "Not found")).toContainText("Framework not found");
    expect(await rows()).toHaveLength(5);
  });
});

test.describe("delete", () => {
  test("from the edit panel, after confirmation", async ({ page }) => {
    await open(page, "/frameworks/2/edit");
    const button = panel(page, "Edit Framework").getByRole("button", { name: "DELETE" });
    await button.click();
    await expect(confirmDialog(page)).toBeVisible();
    await expect(confirmDialog(page)).toContainText("Cockout.js");
    await confirmDialog(page).getByRole("button", { name: "Cancel" }).click();
    await expect(confirmDialog(page)).toBeHidden();
    await button.click();
    await expect(confirmDialog(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(confirmDialog(page)).toBeHidden();
    await page.waitForTimeout(300);
    expect(await rows()).toHaveLength(6);
    expect(path(page)).toBe("/frameworks/2/edit");

    await button.click();
    await confirmDialog(page).getByRole("button", { name: "Delete" }).click();
    await expectPath(page, "/frameworks");
    await expect(panel(page, "Edit Framework")).toHaveCount(0);
    await expect(confirmDialog(page)).toBeHidden();
    await expect.poll(() => names(page)).toEqual([1, 3, 4, 5, 6]);
    await expect(list(page).getByText("5 frameworks loaded")).toBeVisible();
    expect(await rows()).toEqual(seed.filter(({ id }) => id !== 2));
  });

  test("from a row, keeping another open item open", async ({ page }) => {
    await open(page, "/frameworks/1");
    await row(page, 5).getByRole("button", { name: "DELETE" }).click();
    await expect(confirmDialog(page)).toContainText("SolidPoopJS");
    await confirmDialog(page).getByRole("button", { name: "Cancel" }).click();
    await expect(confirmDialog(page)).toBeHidden();
    expect(await rows()).toHaveLength(6);

    await row(page, 5).getByRole("button", { name: "DELETE" }).click();
    await confirmDialog(page).getByRole("button", { name: "Delete" }).click();
    await expect.poll(() => names(page)).toEqual([1, 2, 3, 4, 6]);
    expect(path(page)).toBe("/frameworks/1");
    await expect(panel(page, "Framework").getByRole("heading")).toHaveText("AngolaJS");

    await row(page, 1).getByRole("button", { name: "DELETE" }).click();
    await expect(confirmDialog(page)).toContainText("AngolaJS");
    await confirmDialog(page).getByRole("button", { name: "Delete" }).click();
    await expectPath(page, "/frameworks");
    await expect(panel(page, "Framework")).toHaveCount(0);
    await expect(list(page).getByText("4 frameworks loaded")).toBeVisible();
    expect((await rows()).map(({ id }) => id)).toEqual([2, 3, 4, 6]);
  });
});

test.describe("filter", () => {
  const filter = (page: Page) => panel(page, "Filter");
  const submit = (page: Page) => filter(page).getByRole("button", { name: "SUBMIT" }).click();

  test("filters and sorts by every field", async ({ page }) => {
    await open(page, "/frameworks");
    await list(page).getByRole("link", { name: "Filter" }).click();
    await expectPath(page, "/frameworks/filter");
    await expect(filter(page).getByLabel("Order by")).toHaveValue("name");

    await filter(page).getByLabel("Name").fill("JS");
    await submit(page);
    await expect.poll(() => names(page)).toEqual([1, 2, 3, 5]);
    await expect.poll(() => query(page)).toMatchObject({ name: "JS" });
    await expectPath(page, "/frameworks/filter");
    await expect(list(page).getByText("4 frameworks loaded")).toBeVisible();

    await filter(page).getByLabel("💩?").selectOption({ label: "yes" });
    await submit(page);
    await expect.poll(() => names(page)).toEqual([1]);
    await expect(list(page).getByText("1 framework loaded")).toBeVisible();
    await expect.poll(() => query(page)).toMatchObject({ name: "JS", isPoop: "true" });

    await filter(page).getByLabel("💩?").selectOption({ label: "no" });
    await filter(page).getByLabel("Name").fill("");
    await filter(page).getByLabel("Description").fill("RICH");
    await submit(page);
    await expect.poll(() => names(page)).toEqual([6]);

    await filter(page).getByRole("button", { name: "RESET" }).click();
    await expect.poll(() => names(page)).toEqual([1, 2, 3, 4, 5, 6]);
    await expect.poll(() => query(page)).toEqual({});
    await expect(filter(page).getByLabel("Description")).toHaveValue("");
    await expect(filter(page).getByLabel("💩?")).toHaveValue("");

    await sql`UPDATE frameworks SET name = 'aaa' WHERE id = 6`;
    await open(page, "/frameworks/filter");
    await expect.poll(() => names(page)).toEqual([6, 1, 2, 3, 4, 5]);
    await filter(page).getByLabel("Order by").selectOption({ label: "ID" });
    await submit(page);
    await expect.poll(() => names(page)).toEqual([1, 2, 3, 4, 5, 6]);
    await expect.poll(() => query(page)).toMatchObject({ orderBy: "id" });
    await filter(page).getByLabel("Order by").selectOption({ label: "Name" });
    await submit(page);
    await expect.poll(() => names(page)).toEqual([6, 1, 2, 3, 4, 5]);

    await list(page).getByRole("link", { name: "Filter" }).click();
    await expectPath(page, "/frameworks");
    await expect(filter(page)).toHaveCount(0);
  });

  test("special characters and unknown values are harmless", async ({ page }) => {
    await sql`INSERT INTO frameworks (name, description, ispoop) VALUES ('100%_\\', 'it''s', false)`;
    for (const [search, expected] of [
      ["name=%25", [7]],
      ["name=_", [7]],
      ["name=%5C", [7]],
      ["description='", [7]],
      ["name=***", [4]],
      ["orderBy=drop&isPoop=maybe", [7, 1, 2, 3, 4, 5, 6]],
      ["orderBy=&name=&description=&isPoop=", [7, 1, 2, 3, 4, 5, 6]],
    ] as const) {
      await open(page, `/frameworks/filter?${search}`);
      await expect.poll(() => names(page), search).toEqual([...expected]);
    }
    await open(page, "/frameworks/filter?name=zzz");
    await expect(list(page).getByText("0 frameworks loaded")).toBeVisible();
  });

  test("the filter survives opening, editing, creating and deleting", async ({ page }) => {
    const kept = { name: "js", orderBy: "id" };
    await open(page, "/frameworks/filter?name=js&orderBy=id");
    await expect(filter(page).getByLabel("Name")).toHaveValue("js");
    await expect(filter(page).getByLabel("Order by")).toHaveValue("id");
    await rowLink(page, 1).click();
    await expectPath(page, "/frameworks/1");
    await expect.poll(() => query(page)).toMatchObject(kept);
    await panel(page, "Framework").getByRole("link", { name: "EDIT" }).click();
    await expectPath(page, "/frameworks/1/edit");
    await panel(page, "Edit Framework").getByLabel("Name").fill("Edited.js");
    await save(page, "Edit Framework").click();
    await expectPath(page, "/frameworks/1");
    await expect.poll(() => query(page)).toMatchObject(kept);
    await expect.poll(() => names(page)).toEqual([1, 2, 3, 5]);

    await list(page).getByRole("link", { name: "ADD" }).click();
    await fill(page, "New Framework", "New.js", "x");
    await save(page, "New Framework").click();
    await expectPath(page, "/frameworks/7");
    await expect.poll(() => query(page)).toMatchObject(kept);
    await expect.poll(() => names(page)).toEqual([1, 2, 3, 5, 7]);

    await row(page, 7).getByRole("button", { name: "DELETE" }).click();
    await confirmDialog(page).getByRole("button", { name: "Delete" }).click();
    await expectPath(page, "/frameworks");
    await expect.poll(() => query(page)).toMatchObject(kept);
    await expect.poll(() => names(page)).toEqual([1, 2, 3, 5]);

    await page.getByRole("button", { name: "MENU", exact: true }).click();
    await menu(page).getByRole("link", { name: "Frameworks" }).click();
    await expect.poll(() => names(page)).toEqual([2, 1, 3, 4, 5, 6]);
    await expect.poll(() => query(page)).toEqual({});
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("list, detail, filter, create and edit work", async ({ page }) => {
    await page.goto("/frameworks");
    await expect(row(page, 1)).toBeVisible();
    await rowLink(page, 1).click();
    await expectPath(page, "/frameworks/1");
    await expect(panel(page, "Framework").getByRole("heading")).toHaveText("AngolaJS");
    await panel(page, "Framework").getByRole("link", { name: "EDIT" }).click();
    await panel(page, "Edit Framework").getByLabel("Name").fill("No script");
    await panel(page, "Edit Framework").getByLabel("💩?").uncheck();
    await save(page, "Edit Framework").click();
    await expectPath(page, "/frameworks/1");
    await expect(panel(page, "Framework").getByRole("heading")).toHaveText("No script");
    expect((await rows())[0]).toEqual({ id: 1, name: "No script", description: "legacy code", ispoop: false });

    await list(page).getByRole("link", { name: "ADD" }).click();
    await fill(page, "New Framework", "Plain form", "posted");
    await save(page, "New Framework").click();
    await expectPath(page, "/frameworks/7");
    await expect(row(page, 7)).toContainText("Plain form");
    expect((await rows())[6]).toEqual({ id: 7, name: "Plain form", description: "posted", ispoop: false });

    await list(page).getByRole("link", { name: "Filter" }).click();
    await panel(page, "Filter").getByLabel("Name").fill("plain");
    await panel(page, "Filter").getByRole("button", { name: "SUBMIT" }).click();
    await expect(list(page).locator("[data-framework-id]")).toHaveCount(1);
    await expect(row(page, 7)).toBeVisible();
  });

  test("blank values are rejected", async ({ page }) => {
    for (const [url, name] of [["/frameworks/new", "New Framework"], ["/frameworks/1/edit", "Edit Framework"]] as const) {
      await page.goto(url);
      await fill(page, name, "   ", "text");
      await save(page, name).click();
      await expect(panel(page, name).getByRole("alert")).toHaveText("Name and description are required.");
      await expect(list(page).getByText("6 frameworks loaded")).toBeVisible();
    }
    expect(await rows()).toEqual(seed);
  });
});
