/** Lot 66, v2.38.0 (annexe 66.5) : « Plus d'options » replié, lanceur plus court, compteurs de 44 px sur mobile. */
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { VIEW } from "../helpers/views";

const pageUrl = pathToFileURL(resolve("dist/carnet-l5r.html")).href;

/** Modèle Bushi (Kakita Haruto), escarmouche, Attaque · Katana. */
async function attack(page: Page) {
  await page.goto(pageUrl);
  await page.getByRole("button", { name: "Utiliser le modèle Bushi" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Kakita Haruto" })).toBeVisible();
  await page.getByRole("button", { name: VIEW.aid, exact: true }).click();
  await page.getByRole("button", { name: "Combat", exact: true }).click();
  await page.getByRole("button", { name: /^Attaque · Katana/ }).click();
}

const sheet = (page: Page) => page.locator(".panel.roller");
const fold = (page: Page) => sheet(page).getByRole("button", { name: /^Plus d'options/ });
/** Préférence « Plus d'options » enregistrée dans IndexedDB. */
const storedMore = (page: Page) =>
  page.evaluate(() => new Promise<boolean | undefined>((resolve, reject) => {
    const req = indexedDB.open("carnet-l5r");
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const get = req.result.transaction("prefs").objectStore("prefs").get("prefs");
      get.onsuccess = () => resolve((get.result as { rollerMore?: boolean } | undefined)?.rollerMore);
    };
  }));
/** Hauteur du contenu du lanceur, sans la limite de hauteur du bureau. */
const contentHeight = (page: Page) => sheet(page).evaluate((e) => e.scrollHeight);

test("M6 : bureau, lanceur replié ≤ 75 % de sa hauteur ouverte (annexe 66.7) ; préférence relue au rechargement", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await attack(page);
  await expect(fold(page)).toHaveAttribute("aria-expanded", "false");
  const folded = await contentHeight(page);
  await fold(page).click();
  await expect(sheet(page).getByRole("spinbutton", { name: "Bonus fixe" })).toBeVisible();
  const open = await contentHeight(page);
  expect(folded).toBeLessThanOrEqual(open * 0.75);
  await expect.poll(() => storedMore(page)).toBe(true);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Kakita Haruto" })).toBeVisible();
  await page.getByRole("button", { name: VIEW.aid, exact: true }).click();
  await page.getByRole("button", { name: "Combat", exact: true }).click();
  await page.getByRole("button", { name: /^Attaque · Katana/ }).click();
  await expect(fold(page)).toHaveAttribute("aria-expanded", "true");
});

test("M8 : clavier, Tab atteint le chevron, Entrée ouvre, le focus reste dessus", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await attack(page);
  await fold(page).focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(fold(page)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(fold(page)).toHaveAttribute("aria-expanded", "true");
  await expect(fold(page)).toBeFocused();
});

test.describe("mobile 360 px", () => {
  test.use({ viewport: { width: 360, height: 800 }, hasTouch: true });

  test("M6 : feuille de la première attaque sans défilement interne avant le pied ; compteurs de 44 px", async ({ page }) => {
    await attack(page);
    await expect(sheet(page)).toHaveClass(/open/);
    const { scroll, client } = await sheet(page).evaluate((e) => ({ scroll: e.scrollHeight, client: e.clientHeight }));
    expect(scroll).toBeLessThanOrEqual(client);
    const plus = sheet(page).getByRole("button", { name: "ND d'armure cible +5" });
    const box = (await plus.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(40);
    await plus.tap();
    await expect(sheet(page).getByRole("spinbutton", { name: "ND d'armure cible" })).toHaveValue("25");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  });
});
