import { apps, landingPage } from "../apps";
import { expect, list, open, panel, row, rows, test } from "./fixtures";

test("the landing page links to every frontend", async ({ page }) => {
  await open(page, landingPage);
  const links = page.getByRole("main").getByRole("link");
  await expect(links).toHaveCount(Object.keys(apps).length);
  for (let i = 0; i < Object.keys(apps).length; i++) {
    await open(page, landingPage);
    await links.nth(i).click();
    await expect(page).toHaveURL(new RegExp(`^${Object.values(apps)[i]}/dashboard/?$`));
    await expect(page).toHaveTitle("LISTS!");
  }
});

test("a row created in one app shows up in all the others", async ({ page }) => {
  test.setTimeout(120_000);
  for (const [author, authorURL] of Object.entries(apps)) {
    await open(page, `${authorURL}/frameworks/new`);
    await panel(page, "New Framework").getByLabel("Name").fill(`made in ${author}`);
    await panel(page, "New Framework").getByLabel("Description").fill("shared");
    await panel(page, "New Framework").getByRole("button", { name: "SAVE" }).click();
    await expect(panel(page, "Framework")).toBeVisible();
    const { id } = (await rows()).at(-1)!;
    for (const [reader, readerURL] of Object.entries(apps)) {
      await open(page, `${readerURL}/frameworks`);
      await expect(row(page, id), `${author} -> ${reader}`).toContainText(`made in ${author}`);
    }
  }
  await expect(list(page).getByText("13 frameworks loaded")).toBeVisible();
});
