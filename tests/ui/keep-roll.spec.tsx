/** Lot 64, v2.36.0 (annexe 64.5) : réglages du dernier jet gardés par action, ND cible commun, Réinitialiser. */
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CharacterSchema, type Character } from "@carnet/core";
import { memoryStorage } from "../../src/storage";
import { App } from "../../src/ui/App";
import { initialState, reducer, type AppState } from "../../src/ui/store";
import perso from "../../reference/perso-test-shugenja.json";
import kakita from "../fixtures/kakita-v1.json";
import { renderApp as renderLocale } from "../helpers/render";
import { VIEW } from "../helpers/views";
import { openMore } from "../helpers/more";

const base = () => structuredClone(kakita) as Character;

async function renderApp(character: Character = base(), rng = () => 5) {
  const storage = memoryStorage();
  await storage.library.put({ id: "kakita", character, mode: "edit", updatedAt: "2026-11-29T10:00:00.000Z" });
  await storage.library.put({ id: "autre", character: { ...base(), name: "Doji Autre" }, mode: "edit", updatedAt: "2026-11-29T09:00:00.000Z" });
  render(<App storage={storage} rng={rng} />);
  await screen.findByRole("heading", { level: 1, name: /Kakita/ });
}
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const roller = () => within(screen.getByRole("dialog", { name: "Lanceur de dés" }));
const spin = (name: string | RegExp) => roller().getByRole("spinbutton", { name });
const setSpin = (name: string | RegExp, value: number) => fireEvent.change(spin(name), { target: { value: String(value) } });
const tag = () => roller().queryByText("dernier jet");
const reset = () => roller().getByRole("button", { name: /^Réinitialiser les réglages de/ });
const card = (label: RegExp) => fireEvent.click(screen.getAllByRole("button", { name: label })[0]!);
const toCombat = () => {
  click(VIEW.aid);
  click("Combat");
};
/** Nombre d'Augmentations des dégâts annoncées (compteur de la manœuvre). */
const damageRaises = () => roller().getByRole("button", { name: "Ajouter Augmentation des dégâts" }).parentElement?.querySelector("b")?.textContent;
/** Attaque · Katana réglée : ND cible 25, 1 Augmentation des dégâts, 1 augmentation gratuite. */
const setAttack = () => {
  card(/^Attaque · Katana/);
  setSpin("ND d'armure cible", 25);
  click("Ajouter Augmentation des dégâts");
  setSpin(/Augm\. gratuites/, 1);
};

describe("Réglages gardés par action (annexe 64.1)", () => {
  it("K1 : attaque réglée, Lancer, Dégâts puis retour → ND 25, manœuvre et augm. gratuite reprises, étiquette « dernier jet »", async () => {
    await renderApp(base(), () => 9);
    toCombat();
    setAttack();
    expect(tag()).toBeNull();
    click(/^Lancer \d+g\d+$/);
    card(/^Dégâts · Katana/);
    card(/^Attaque · Katana/);
    expect(spin("ND d'armure cible")).toHaveValue(25);
    expect(spin(/Augm\. gratuites/)).toHaveValue(1);
    expect(damageRaises()).toBe("1");
    expect(tag()).toHaveAttribute("title", "Réglages repris du dernier jet de cette action");
    // L'étiquette disparaît dès qu'on change un réglage.
    setSpin(/Augm\. gratuites/, 0);
    expect(tag()).toBeNull();
  });

  it("K2 : re-cliquer la carte de l'action choisie ne remet rien à zéro", async () => {
    await renderApp();
    toCombat();
    setAttack();
    card(/^Attaque · Katana/);
    expect(spin(/Augm\. gratuites/)).toHaveValue(1);
    expect(damageRaises()).toBe("1");
  });

  it("K3 : ND d'armure cible commun à toutes les attaques", async () => {
    await renderApp();
    toCombat();
    card(/^Attaque · Katana/);
    setSpin("ND d'armure cible", 25);
    card(/^Attaque · Wakizashi/);
    expect(spin("ND d'armure cible")).toHaveValue(25);
    expect(spin(/Augm\. gratuites/)).toHaveValue(0);
  });

  it("K4 : point de Vide coché puis Lancer → décoché au retour, rien de dépensé en plus", async () => {
    await renderApp();
    toCombat();
    card(/^Attaque · Katana/);
    const voidBox = () => roller().getByRole("checkbox", { name: /point de Vide/i });
    fireEvent.click(voidBox());
    click(/^Lancer \d+g\d+$/);
    const voidCount = () => screen.getByText(/^Points de Vide \d+\/\d+$/).textContent;
    const left = voidCount();
    card(/^Dégâts · Katana/);
    card(/^Attaque · Katana/);
    expect(voidBox()).not.toBeChecked();
    expect(voidCount()).toBe(left);
  });

  it("K5 : sur les dégâts, les dés de l'attaque priment ; un ancien +1g0 ne revient jamais", async () => {
    await renderApp(base(), () => 9);
    toCombat();
    card(/^Attaque · Katana/);
    click("Ajouter Augmentation des dégâts");
    // ND 20 + 5 = 25, 5g3 à 9 = 27 : réussite.
    click(/^Lancer \d+g\d+$/);
    card(/^Dégâts · Katana/);
    expect(roller().getByTestId("attack-raises")).toHaveTextContent("+1g0 · augmentations de l'attaque");
    click(/^Lancer \d+g\d+$/);
    card(/^Attaque · Katana/);
    card(/^Dégâts · Katana/);
    expect(roller().queryByTestId("attack-raises")).toBeNull();
  });

  it("K6 : Réinitialiser → valeurs par défaut, ND cible 20, sans étiquette, bouton désactivé, focus sur le titre", async () => {
    await renderApp(base(), () => 9);
    toCombat();
    card(/^Attaque · Katana/);
    expect(reset()).toBeDisabled();
    setAttack();
    click(/^Lancer \d+g\d+$/);
    card(/^Dégâts · Katana/);
    card(/^Attaque · Katana/);
    expect(reset()).toBeEnabled();
    fireEvent.click(reset());
    expect(spin("ND d'armure cible")).toHaveValue(20);
    expect(spin(/Augm\. gratuites/)).toHaveValue(0);
    expect(damageRaises()).toBe("0");
    expect(tag()).toBeNull();
    expect(reset()).toBeDisabled();
    expect(document.activeElement).toBe(roller().getByRole("heading", { level: 2, name: "Attaque · Katana" }));
    // L'entrée gardée est supprimée : revenir sur l'attaque ne reprend rien.
    card(/^Attaque · Wakizashi/);
    card(/^Attaque · Katana/);
    expect(spin(/Augm\. gratuites/)).toHaveValue(0);
  });

  it("K6 : le ND cible seul suffit à activer Réinitialiser sur une attaque", async () => {
    await renderApp();
    toCombat();
    card(/^Attaque · Katana/);
    setSpin("ND d'armure cible", 25);
    expect(reset()).toBeEnabled();
  });

  it("K7 : « Nouveau round » garde les réglages ; changer de fiche les efface", async () => {
    await renderApp();
    toCombat();
    setAttack();
    click("Nouveau round");
    card(/^Attaque · Wakizashi/);
    card(/^Attaque · Katana/);
    expect(spin(/Augm\. gratuites/)).toHaveValue(1);
    // Retour à la bibliothèque, autre fiche, puis Kakita : rien de gardé.
    click("Bibliothèque");
    fireEvent.click(await screen.findByRole("button", { name: /Ouvrir Kakita/ }));
    await screen.findByRole("heading", { level: 1, name: /Kakita/ });
    toCombat();
    card(/^Attaque · Katana/);
    expect(spin(/Augm\. gratuites/)).toHaveValue(0);
    expect(spin("ND d'armure cible")).toHaveValue(20);
  });

  it("K8 : compétence (Athlétisme) → ND 20 et spécialisation repris", async () => {
    const c = base();
    c.skills.find((s) => s.name === "Athlétisme")!.emphases = ["Escalade"];
    await renderApp(c);
    click(VIEW.aid);
    click("Déplacement");
    card(/^Courir, grimper, sauter/);
    fireEvent.change(roller().getByRole("combobox", { name: "ND de base" }), { target: { value: "20" } });
    openMore();
    fireEvent.change(roller().getByRole("combobox", { name: /^Spécialisation/ }), { target: { value: "Escalade" } });
    click(/^Lancer \d+g\d+$/);
    click("Combat");
    click("Déplacement");
    card(/^Courir, grimper, sauter/);
    expect(roller().getByRole("combobox", { name: "ND de base" })).toHaveValue("20");
    expect(roller().getByRole("combobox", { name: /^Spécialisation/ })).toHaveValue("Escalade");
    expect(tag()).toBeInTheDocument();
  });

  it("K9 : duel, la Frappe prend les augmentations gratuites de la Concentration malgré une valeur gardée", async () => {
    await renderApp();
    toCombat();
    click("Duel iaijutsu");
    card(/^3 · Frappe/);
    setSpin(/Augm\. gratuites/, 3);
    card(/^2 · Concentration/);
    setSpin("Écart de Concentration", 12);
    card(/^3 · Frappe/);
    expect(spin(/Augm\. gratuites/)).toHaveValue(1);
  });
});

/** État du store : fiche ouverte, Assistant L5R en Magie. */
function magicState(character: Character): AppState {
  let s = reducer(initialState(), { type: "open", id: "perso", character, mode: "edit" });
  s = reducer(s, { type: "view", view: "aid" });
  return reducer(s, { type: "situation", situation: "magic" });
}

describe("Sorts (annexe 64.1)", () => {
  it("K8 : augmentations de temps d'incantation reprises, autre Anneau (Agasha) jamais", () => {
    const character = CharacterSchema.parse(structuredClone(perso));
    let s = reducer(magicState(character), { type: "select", id: "spell-jade-strike" });
    s = reducer(s, { type: "option", patch: { castRaises: 2, spellRing: "fire" } });
    s = reducer(s, { type: "rolled", result: { dice: [], total: 30 }, tn: 10, raises: 2 });
    s = reducer(s, { type: "select", id: "spell-sentir" });
    expect(s.ui.opts.castRaises).toBe(0);
    s = reducer(s, { type: "select", id: "spell-jade-strike" });
    expect(s.ui.opts.castRaises).toBe(2);
    expect(s.ui.opts.spellRing).toBeNull();
    expect(s.ui.keptSetup).not.toBeNull();
    s = reducer(s, { type: "resetRoll" });
    expect(s.ui.opts.castRaises).toBe(0);
    expect(s.ui.rollSetups["spell-jade-strike"]).toBeUndefined();
  });

  it("K8 : spécialisation effacée de la fiche → ignorée à la reprise, sans message", () => {
    const c = base();
    const idx = c.skills.findIndex((x) => x.name === "Athlétisme");
    c.skills[idx]!.emphases = ["Escalade"];
    let s = reducer(initialState(), { type: "open", id: "kakita", character: c, mode: "edit" });
    s = reducer(s, { type: "view", view: "aid" });
    s = reducer(s, { type: "situation", situation: "movement" });
    s = reducer(s, { type: "select", id: "athletics" });
    s = reducer(s, { type: "option", patch: { emphasis: true, emphasisName: "Escalade", tn: 20 } });
    s = reducer(s, { type: "set", path: ["skills", idx, "emphases"], value: [] });
    s = reducer(s, { type: "situation", situation: "court" });
    s = reducer(s, { type: "situation", situation: "movement" });
    s = reducer(s, { type: "select", id: "athletics" });
    expect(s.ui.opts).toMatchObject({ emphasis: false, emphasisName: "", tn: 20 });
  });

  it("une manœuvre retirée de la fiche est ignorée à la reprise", () => {
    const c = base();
    let s = reducer(initialState(), { type: "open", id: "kakita", character: c, mode: "edit" });
    s = reducer(s, { type: "view", view: "aid" });
    s = reducer(s, { type: "situation", situation: "combat" });
    const attack = s.ui.selectedId!;
    s = reducer(s, { type: "maneuver", id: "ghost", count: 1 });
    s = reducer(s, { type: "maneuver", id: "dmg", count: 1 });
    s = reducer(s, { type: "situation", situation: "court" });
    s = reducer(s, { type: "situation", situation: "combat" });
    s = reducer(s, { type: "select", id: attack });
    expect(s.ui.maneuvers).toEqual({ dmg: 1 });
    // Sans action choisie, Réinitialiser ne fait rien.
    const none = { ...s, ui: { ...s.ui, selectedId: null } };
    expect(reducer(none, { type: "resetRoll" })).toBe(none);
  });
});

describe("En anglais (annexe 64.4)", () => {
  it("K10 : « last roll » et « Reset »", async () => {
    const storage = memoryStorage();
    await storage.library.put({ id: "kakita", character: base(), mode: "edit", updatedAt: "2026-11-29T10:00:00.000Z" });
    renderLocale(<App storage={storage} rng={() => 9} />, { locale: "en" });
    await screen.findByRole("heading", { level: 1, name: /Kakita/ });
    act(() => fireEvent.click(screen.getByRole("button", { name: "L5R Assistant" })));
    click("Combat");
    card(/^Attack · Katana/);
    const r = within(screen.getByRole("dialog", { name: "Dice roller" }));
    expect(r.getByRole("button", { name: "Reset the settings of Attack · Katana" })).toBeDisabled();
    fireEvent.change(r.getByRole("spinbutton", { name: /Free Raises/ }), { target: { value: "1" } });
    click(/^Roll \d+k\d+$/);
    card(/^Attack · Wakizashi/);
    card(/^Attack · Katana/);
    expect(r.getByText("last roll")).toHaveAttribute("title", "Settings from this action's last roll");
    expect(r.getByRole("button", { name: "Reset the settings of Attack · Katana" })).toHaveTextContent("Reset");
  });
});
