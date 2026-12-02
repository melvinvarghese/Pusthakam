import { expect, test } from "@playwright/test";

test("first-run setup opens with its library name and language controls", async ({ page }) => {
  await page.goto("/?preview=setup");
  await expect(page.getByRole("heading", { name: "Set up your library" })).toBeVisible();
  await expect(page.getByLabel("Language", { exact: true })).toBeVisible();
  await expect(page.getByRole("textbox", { name: /library name/i })).toBeVisible();
});

test("catalogue opens records from the synthetic library", async ({ page }) => {
  await page.goto("/?preview#/catalogue");
  await expect(page.getByRole("searchbox", { name: "Search the catalogue" })).toBeVisible();
  await page.getByRole("link", { name: "Balyakalasakhi", exact: true }).click({ timeout: 10_000 });
  await expect(page.getByRole("heading", { name: "Balyakalasakhi" })).toBeVisible();
  await expect(page.getByText("004217", { exact: true }).first()).toBeVisible();
});
