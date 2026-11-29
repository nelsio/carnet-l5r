/** Lot 65, v2.37.0 (annexe 65.5) : pied de jet fixe, lanceur collant sur bureau, plus de défilement automatique. */
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { VIEW } from "../helpers/views";

const pageUrl = pathToFileURL(resolve("dist/carnet-l5r.html")).href;

/** Modèle Bushi (Kakita Haruto), escarmouche. */
async function skirmish(page: Page) {
  await page.goto(pageUrl);
  await page.getByRole("button", { name: "Utiliser le modèle Bushi" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Kakita Haruto" })).toBeVisible();
  await page.getByRole("button", { name: VIEW.aid, exact: true }).click();
  await page.getByRole("button", { name: "Combat", exact: true }).click();
}

const sheet = (page: Page) => page.locator(".panel.roller");
const go = (page: Page) => sheet(page).getByRole("button", { name: /^Lancer \d+g\d+/ });
/** Défilement de la page (pas celui du lanceur). */
const pageScroll = (page: Page) => page.evaluate(() => window.scrollY);

test.describe("bureau", () => {
  test("E1 : 1280 × 800, dernière carte de la liste → Lancer dans la fenêtre ; E3 : verdict aussi, sans défilement", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await skirmish(page);
    // Mesure de départ du handoff : Attaque · Katana, Lancer à 1 050 px en v2.34.0 ; désormais à l'écran, page non défilée.
    await page.getByRole("button", { name: /^Attaque · Katana/ }).click();
    const y0 = await pageScroll(page);
    await expect(go(page)).toBeInViewport({ ratio: 1 });
    await go(page).click();
    await expect(sheet(page).locator(".rb-out .verdict")).toBeInViewport({ ratio: 1 });
    expect(await pageScroll(page)).toBe(y0);
    const cards = page.locator(".actions button.act");
    await cards.last().click();
    const y = await pageScroll(page);
    await expect(go(page)).toBeInViewport({ ratio: 1 });
    await go(page).click();
    await expect(sheet(page).locator(".rb-out .verdict")).toBeInViewport({ ratio: 1 });
    expect(await pageScroll(page)).toBe(y);
  });

  test("E2 : 1024 × 700, attaque avec manœuvres : le lanceur défile en interne, le pied reste visible", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 700 });
    await skirmish(page);
    await page.getByRole("button", { name: /^Attaque · Katana/ }).click();
    const { scroll, client } = await sheet(page).evaluate((e) => ({ scroll: e.scrollHeight, client: e.clientHeight }));
    expect(scroll).toBeGreaterThan(client);
    await expect(go(page)).toBeInViewport({ ratio: 1 });
    await sheet(page).evaluate((e) => { e.scrollTop = 0; });
    await expect(go(page)).toBeInViewport({ ratio: 1 });
    // Changer d'action remet le défilement interne en haut.
    await sheet(page).evaluate((e) => { e.scrollTop = e.scrollHeight; });
    await page.getByRole("button", { name: /^Défense totale/ }).click();
    expect(await sheet(page).evaluate((e) => e.scrollTop)).toBe(0);
  });
});

for (const width of [360, 390]) {
  test.describe(`mobile ${width} px`, () => {
    test.use({ viewport: { width, height: 800 }, hasTouch: true });

    test("E3, E4 : verdict visible après Lancer ; attaque réussie → Dégâts sans fermer la feuille", async ({ page }) => {
      await skirmish(page);
      await page.getByRole("button", { name: /^Attaque · Katana/ }).click();
      await sheet(page).getByRole("spinbutton", { name: "ND d'armure cible" }).fill("0");
      await go(page).click();
      await expect(sheet(page).locator(".rb-out .verdict")).toBeInViewport({ ratio: 1 });
      const next = sheet(page).getByRole("button", { name: "Enchaîner : Dégâts · Katana" });
      await expect(next).toBeInViewport({ ratio: 1 });
      await next.click();
      await expect(sheet(page)).toHaveClass(/open/);
      await expect(sheet(page).getByRole("heading", { level: 2 })).toHaveText("Dégâts · Katana");
      expect(await sheet(page).evaluate((e) => e.scrollTop)).toBe(0);
      await go(page).click();
      await expect(sheet(page).locator(".rb-out .verdict")).toBeInViewport({ ratio: 1 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  });
}
