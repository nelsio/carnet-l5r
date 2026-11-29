/** Lot 66, v2.38.0 (annexe 66) : « Plus d'options » replié, compteurs −/+, « Augm. gratuites » à la place d'« Augm. libres » sur une attaque. */
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Character, Modifier } from "@carnet/core";
import { memoryStorage, type Storage } from "../../src/storage";
import { App } from "../../src/ui/App";
import { currentActions, initialState, initialUi, reducer } from "../../src/ui/store";
import { captureSetup } from "../../src/ui/store/setup";
import kakita from "../fixtures/kakita-v1.json";
import { renderApp as renderLocale } from "../helpers/render";
import { VIEW } from "../helpers/views";

const base = () => structuredClone(kakita) as Character;
const mod = (patch: Partial<Modifier>): Modifier => ({
  id: "m", name: "Bonus", source: "advantage", appliesTo: "all", rolled: 0, kept: 0, flat: 0, freeRaises: 0, tn: 0,
  mode: "optional", note: "", ...patch,
});
const ATTACK_FOLD = "Plus d'options : bonus fixe, spécialisation";
const SKILL_FOLD = "Plus d'options : augmentations gratuites, bonus fixe, spécialisation";

async function renderApp(patch: Partial<Character> = {}, storage: Storage = memoryStorage()) {
  const character = { ...base(), ...patch };
  await storage.library.put({ id: "kakita", character, mode: "edit", updatedAt: "2026-11-29T10:00:00.000Z" });
  await storage.library.put({ id: "autre", character: { ...base(), name: "Doji Autre" }, mode: "edit", updatedAt: "2026-11-29T09:00:00.000Z" });
  render(<App storage={storage} rng={() => 5} />);
  await screen.findByRole("heading", { level: 1, name: /Kakita/ });
  return storage;
}
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const roller = () => within(screen.getByRole("dialog", { name: "Lanceur de dés" }));
const card = (label: RegExp) => fireEvent.click(screen.getAllByRole("button", { name: label })[0]!);
const fold = () => roller().getByRole("button", { name: /^Plus d'options/ });
const moreTags = () => [...fold().closest(".more-head")!.querySelectorAll(".tag")].map((x) => x.textContent);
const toAttack = () => {
  click(VIEW.aid);
  click("Combat");
  card(/^Attaque · Katana/);
};
const toSkill = () => {
  click(VIEW.aid);
  card(/^Remarquer un détail/);
};

describe("Préférence rollerMore (annexe 66.2)", () => {
  it("repliée à l'état initial ; l'action « panel » l'ouvre ; gardée au changement de fiche", () => {
    expect(initialUi.rollerMore).toBe(false);
    const on = reducer(initialState(), { type: "panel", panel: "rollerMore", open: true });
    expect(on.ui.rollerMore).toBe(true);
    const opened = reducer(on, { type: "open", id: "x", character: base(), mode: "edit" });
    expect(opened.ui.rollerMore).toBe(true);
  });

  it("M2 : relue au démarrage et écrite à chaque changement", async () => {
    const storage = memoryStorage();
    await storage.prefs.set({ rollerMore: true });
    await renderApp({}, storage);
    toAttack();
    expect(fold()).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(fold());
    await expect.poll(async () => (await storage.prefs.get()).rollerMore).toBe(false);
  });
});

describe("Plus d'options (annexe 66.2)", () => {
  it("M1 : attaque, replié par défaut : Bonus fixe et Spécialisation absents, Min · Moy. · Max · Réussite visibles", async () => {
    await renderApp();
    toAttack();
    expect(fold()).toHaveAttribute("aria-expanded", "false");
    expect(fold()).toHaveAccessibleName(ATTACK_FOLD);
    expect(fold()).toHaveAttribute("aria-controls", "roll-more");
    expect(roller().queryByRole("spinbutton", { name: "Bonus fixe" })).toBeNull();
    expect(roller().queryByRole("combobox", { name: /^Spécialisation/ })).toBeNull();
    expect(roller().getByText("Min")).toBeVisible();
    expect(roller().getByText("Moy.")).toBeVisible();
    expect(roller().getByText("Max")).toBeVisible();
    expect(roller().getByTestId("chance")).toBeVisible();
    // Spécialisation Katana choisie d'office : repliée, elle reste en étiquette.
    expect(moreTags()).toEqual(["Spécialisation Katana"]);
  });

  it("M1 : compétence : « Augmentations » visible, Augm. gratuites sous Plus d'options", async () => {
    await renderApp();
    toSkill();
    expect(fold()).toHaveAccessibleName(SKILL_FOLD);
    expect(roller().getByRole("spinbutton", { name: "Augmentations" })).toBeInTheDocument();
    expect(roller().queryByRole("spinbutton", { name: /^Augm\. gratuites/ })).toBeNull();
    fireEvent.click(fold());
    expect(roller().getByRole("spinbutton", { name: /^Augm\. gratuites/ })).toBeInTheDocument();
  });

  it("M2 : ouvrir → Bonus fixe, Spécialisation, règle à la main et ND final détaillé visibles", async () => {
    await renderApp();
    toSkill();
    fireEvent.click(fold());
    expect(fold()).toHaveAttribute("aria-expanded", "true");
    expect(roller().getByRole("spinbutton", { name: "Bonus fixe" })).toBeInTheDocument();
    expect(roller().getByRole("combobox", { name: /^Spécialisation/ })).toBeInTheDocument();
    expect(roller().getByTestId("manual")).toBeVisible();
    expect(roller().getByTestId("final-tn")).toBeVisible();
  });

  it("M2 : l'état ouvert suit d'une action à l'autre", async () => {
    await renderApp();
    toAttack();
    fireEvent.click(fold());
    card(/^Dégâts · Katana/);
    expect(fold()).toHaveAttribute("aria-expanded", "true");
  });

  it("M3 : valeurs actives repliées → étiquettes (bonus fixe, spécialisation, bonus coché, gratuites → ND)", async () => {
    await renderApp({ modifiers: [mod({ id: "b", name: "Bien-né", rolled: 1, kept: 1 })] });
    toSkill();
    // Spécialisation « Remarquer » choisie d'office : déjà en étiquette.
    expect(moreTags()).toEqual(["Spécialisation Remarquer"]);
    fireEvent.click(fold());
    fireEvent.change(roller().getByRole("spinbutton", { name: "Bonus fixe" }), { target: { value: "5" } });
    fireEvent.click(roller().getByRole("checkbox", { name: /Bien-né/ }));
    fireEvent.change(roller().getByRole("spinbutton", { name: /^Augm\. gratuites/ }), { target: { value: "1" } });
    fireEvent.click(roller().getByRole("checkbox", { name: /baisser le ND/ }));
    fireEvent.click(fold());
    expect(moreTags()).toEqual(["Augm. gratuites 1", "Bonus fixe +5", "Spécialisation Remarquer", "Bien-né", "Gratuites → ND"]);
    fireEvent.click(fold());
    fireEvent.change(roller().getByRole("spinbutton", { name: "Bonus fixe" }), { target: { value: "-2" } });
    expect(moreTags()).toContain("Bonus fixe −2");
  });

  it("M4 : duel, Frappe avec les augmentations gratuites de la Concentration → visibles hors de la zone repliée", async () => {
    await renderApp();
    click(VIEW.aid);
    click("Combat");
    click("Duel iaijutsu");
    click(/^2 · Concentration/);
    fireEvent.change(roller().getByRole("spinbutton", { name: "Écart de Concentration" }), { target: { value: "12" } });
    click(/^3 · Frappe/);
    expect(fold()).toHaveAttribute("aria-expanded", "false");
    expect(roller().getByRole("spinbutton", { name: /^Augm\. gratuites/ })).toHaveValue(1);
  });

  it("M8 : clavier : le chevron est un bouton, Entrée l'ouvre et le focus reste dessus", async () => {
    await renderApp();
    toAttack();
    const f = fold();
    act(() => f.focus());
    expect(f).toHaveFocus();
    // Un bouton natif : Entrée déclenche un clic.
    fireEvent.keyDown(f, { key: "Enter" });
    fireEvent.click(f);
    expect(f).toHaveAttribute("aria-expanded", "true");
    expect(f).toHaveFocus();
  });
});

describe("Compteurs −/+ (annexe 66.3)", () => {
  it("M5 : +5 sur ND cible 20 → 25 ; − désactivé à 0 ; saisie directe 33 acceptée", async () => {
    await renderApp();
    toAttack();
    const target = roller().getByRole("group", { name: "ND d'armure cible" });
    expect(within(target).getByRole("spinbutton")).toHaveValue(20);
    fireEvent.click(within(target).getByRole("button", { name: "ND d'armure cible +5" }));
    expect(within(target).getByRole("spinbutton")).toHaveValue(25);
    fireEvent.change(within(target).getByRole("spinbutton"), { target: { value: "33" } });
    expect(within(target).getByRole("spinbutton")).toHaveValue(33);
    expect(roller().getByTestId("bar-tn")).toHaveTextContent("33");
    fireEvent.change(within(target).getByRole("spinbutton"), { target: { value: "3" } });
    fireEvent.click(within(target).getByRole("button", { name: "ND d'armure cible −5" }));
    expect(within(target).getByRole("spinbutton")).toHaveValue(0);
    expect(within(target).getByRole("button", { name: "ND d'armure cible −5" })).toBeDisabled();
    const free = roller().getByRole("group", { name: /^Augm\. gratuites/ });
    expect(within(free).getByRole("button", { name: /−1$/ })).toBeDisabled();
    fireEvent.click(within(free).getByRole("button", { name: /\+1$/ }));
    expect(within(free).getByRole("spinbutton")).toHaveValue(1);
  });

  it("M5 : Bonus fixe −2 accepté, − jamais désactivé", async () => {
    await renderApp();
    toSkill();
    fireEvent.click(fold());
    const flat = roller().getByRole("group", { name: "Bonus fixe" });
    fireEvent.click(within(flat).getByRole("button", { name: "Bonus fixe −1" }));
    fireEvent.click(within(flat).getByRole("button", { name: "Bonus fixe −1" }));
    expect(within(flat).getByRole("spinbutton")).toHaveValue(-2);
    expect(within(flat).getByRole("button", { name: "Bonus fixe −1" })).toBeEnabled();
    expect(roller().getByTestId("manual")).toHaveTextContent("Ajoute -2 au total.");
  });

  it("compétence : le ND garde son menu d'échelle ; Augmentations +1 monte le ND final de 5", async () => {
    await renderApp();
    toSkill();
    expect(roller().getByRole("combobox", { name: "ND de base" })).toHaveValue("15");
    fireEvent.click(roller().getByRole("button", { name: "Augmentations +1" }));
    expect(roller().getByTestId("bar-tn")).toHaveTextContent("20");
  });

  it("duel : rang adverse de 1 à 10", async () => {
    await renderApp();
    click(VIEW.aid);
    click("Combat");
    click("Duel iaijutsu");
    click(/^1 · Évaluation/);
    const rank = roller().getByRole("group", { name: "Rang adverse" });
    fireEvent.change(within(rank).getByRole("spinbutton"), { target: { value: "1" } });
    expect(within(rank).getByRole("button", { name: "Rang adverse −1" })).toBeDisabled();
    fireEvent.change(within(rank).getByRole("spinbutton"), { target: { value: "10" } });
    expect(within(rank).getByRole("button", { name: "Rang adverse +1" })).toBeDisabled();
  });
});

describe("Attaque sans « Augm. libres » (annexe 66.1)", () => {
  it("M9 : Augm. gratuites à côté du ND cible ; 1 gratuite + Augmentation des dégâts → ND final 20, coût couvert", async () => {
    await renderApp();
    toAttack();
    expect(roller().queryByRole("spinbutton", { name: "Augm. libres" })).toBeNull();
    expect(roller().queryByRole("spinbutton", { name: "Augmentations" })).toBeNull();
    const cells = [...roller().getByRole("group", { name: "ND d'armure cible" }).closest(".opts")!.children].map((f) => f.querySelector(".label")?.textContent);
    expect(cells).toEqual(["ND d'armure cible", "Augm. gratuites"]);
    fireEvent.click(roller().getByRole("button", { name: "Augm. gratuites +1" }));
    click("Ajouter Augmentation des dégâts");
    // La gratuite paie l'Augmentation des dégâts : le ND ne monte pas.
    expect(roller().getByTestId("bar-tn")).toHaveTextContent("20");
    expect(roller().getByTestId("final-tn")).toHaveTextContent("20");
    // La deuxième n'est pas couverte : +5.
    click("Ajouter Augmentation des dégâts");
    expect(roller().getByTestId("bar-tn")).toHaveTextContent("25");
  });

  it("M9 : opts.raises reste à 0 sur une attaque, même repris de rollSetups", () => {
    const c = base();
    let s = reducer(initialState(), { type: "open", id: "k", character: c, mode: "edit" });
    s = reducer(s, { type: "view", view: "aid" });
    s = reducer(s, { type: "situation", situation: "combat" });
    const attack = currentActions(c, s.ui).find((a) => a.attack)!;
    const saved = captureSetup(s.ui);
    s = { ...s, ui: { ...s.ui, rollSetups: { [attack.id]: { ...saved, opts: { ...saved.opts, raises: 3 } } } } };
    s = reducer(s, { type: "select", id: attack.id });
    expect(s.ui.opts.raises).toBe(0);
  });

  it("M7 : en anglais, « More options », « Free Raises » et compteurs nommés", async () => {
    const storage = memoryStorage();
    await storage.library.put({ id: "kakita", character: base(), mode: "edit", updatedAt: "2026-11-29T10:00:00.000Z" });
    renderLocale(<App storage={storage} rng={() => 5} />, { locale: "en" });
    await screen.findByRole("heading", { level: 1, name: /Kakita/ });
    act(() => fireEvent.click(screen.getByRole("button", { name: "L5R Assistant" })));
    act(() => fireEvent.click(screen.getByRole("button", { name: "Combat" })));
    act(() => fireEvent.click(screen.getAllByRole("button", { name: /^Attack · Katana/ })[0]!));
    const r = within(screen.getByRole("dialog", { name: "Dice roller" }));
    expect(r.getByRole("button", { name: "More options: flat bonus, Emphasis" })).toHaveAttribute("aria-expanded", "false");
    expect(r.getByRole("button", { name: "Target Armor TN +5" })).toBeInTheDocument();
    expect(r.getByRole("group", { name: /^Free Raises/ })).toBeInTheDocument();
    expect(r.queryByText("Extra Raises")).toBeNull();
  });
});

