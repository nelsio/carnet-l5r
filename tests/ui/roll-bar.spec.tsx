/** Lot 65, v2.37.0 (annexe 65.5) : pied de jet fixe, enchaînements, Fin du round, plus de défilement automatique. */
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Character } from "@carnet/core";
import { memoryStorage } from "../../src/storage";
import { App } from "../../src/ui/App";
import kakita from "../fixtures/kakita-v1.json";
import { VIEW } from "../helpers/views";
import { spendVoid } from "../helpers/void";

const base = (patch: Partial<Character> = {}) => ({ ...(structuredClone(kakita) as Character), ...patch });
/** Kakita R4 : attaque au katana en Action simple (effet `simpleAttack`). */
const simple = () => base({ schoolId: "kakita-bushi", insightRank: 4 });

async function renderApp(character: Character = base(), rng = () => 9, prefs?: { diceRoller: boolean }) {
  const storage = memoryStorage();
  if (prefs) await storage.prefs.set(prefs);
  await storage.library.put({ id: "kakita", character, mode: "edit", updatedAt: "2026-11-29T10:00:00.000Z" });
  render(<App storage={storage} rng={rng} />);
  await screen.findByRole("heading", { level: 1, name: /Kakita/ });
}
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const roller = () => within(screen.getByRole("dialog", { name: "Lanceur de dés" }));
const bar = () => within(screen.getByTestId("rollbar"));
const card = (label: RegExp) => fireEvent.click(screen.getAllByRole("button", { name: label })[0]!);
const lancer = () => fireEvent.click(bar().getByRole("button", { name: /^Lancer \d+g\d+$/ }));
const targetTn = (n: number) => fireEvent.change(roller().getByRole("spinbutton", { name: "ND d'armure cible" }), { target: { value: String(n) } });
const toCombat = () => {
  click(VIEW.aid);
  click("Combat");
};
const next = (name: RegExp) => bar().queryByRole("button", { name });
const endRound = () => bar().queryByRole("button", { name: "Fin du round" });

/** Simule l'écran mobile (≤ 720 px) pour `window.matchMedia`. */
function mobile() {
  vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("max-width"), media: q, addEventListener() {}, removeEventListener() {} }));
}
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("Pied de jet (annexe 65.1)", () => {
  it("ND final et Lancer dans le pied ; après le jet, verdict compact et dés en petit", async () => {
    await renderApp();
    toCombat();
    card(/^Attaque · Katana/);
    targetTn(20);
    expect(bar().getByTestId("bar-tn")).toHaveTextContent("20");
    lancer();
    expect(bar().getByText(/^Réussite/, { selector: ".verdict" })).toHaveTextContent(/Réussite \d+ \/ 20 \(\+\d+\)/);
    expect(document.querySelectorAll(".rb-out .minidice span").length).toBeGreaterThan(0);
    // Le bouton Lancer pleine largeur du corps a disparu : un seul « Lancer ».
    expect(roller().getAllByRole("button", { name: /^Lancer/ })).toHaveLength(1);
  });

  it("E4 : attaque réussie avec 1 Augmentation des dégâts → « Dégâts · Katana 6g2 → », clic → Dégâts, feuille ouverte, 6g2", async () => {
    mobile();
    await renderApp();
    toCombat();
    card(/^Attaque · Katana/);
    targetTn(5);
    click("Ajouter Augmentation des dégâts");
    lancer();
    const go = next(/^Enchaîner : Dégâts · Katana$/);
    expect(go).toHaveTextContent("Dégâts · Katana 6g2 →");
    fireEvent.click(go!);
    expect(roller().getByRole("heading", { level: 2 })).toHaveTextContent("Dégâts · Katana");
    expect(screen.getByRole("dialog", { name: "Lanceur de dés" })).toHaveClass("open");
    expect(roller().getByTestId("pool")).toHaveTextContent("6g2");
    expect(endRound()).toBeNull();
  });

  it("E4 : attaque ratée → pas d'enchaînement vers les dégâts, « Fin du round »", async () => {
    await renderApp(base(), () => 0);
    toCombat();
    card(/^Attaque · Katana/);
    targetTn(60);
    lancer();
    expect(bar().getByText(/^Échec/, { selector: ".verdict" })).toBeInTheDocument();
    expect(next(/^Enchaîner/)).toBeNull();
    expect(endRound()).toBeInTheDocument();
  });

  it("E4b : dégâts lancés, attaque en action complexe → seulement « Fin du round »", async () => {
    await renderApp();
    toCombat();
    card(/^Attaque · Katana/);
    targetTn(5);
    lancer();
    fireEvent.click(next(/^Enchaîner : Dégâts · Katana$/)!);
    lancer();
    expect(endRound()).toBeInTheDocument();
    expect(next(/^Deuxième attaque/)).toBeNull();
  });

  it("E4c : attaque en action simple → deuxième attaque proposée une fois ; Nouveau round remet le compteur à 0", async () => {
    await renderApp(simple());
    toCombat();
    card(/^Attaque · Katana/);
    targetTn(5);
    lancer();
    fireEvent.click(next(/^Enchaîner : Dégâts · Katana$/)!);
    lancer();
    const again = next(/^Deuxième attaque : Attaque · Katana$/);
    expect(again).toHaveTextContent("Attaque · Katana →");
    expect(endRound()).toBeInTheDocument();
    fireEvent.click(again!);
    expect(roller().getByRole("heading", { level: 2 })).toHaveTextContent("Attaque · Katana");
    // Réglages repris (lot 64) : même ND cible, 2 appuis.
    expect(roller().getByRole("spinbutton", { name: "ND d'armure cible" })).toHaveValue(5);
    lancer();
    fireEvent.click(next(/^Enchaîner : Dégâts · Katana$/)!);
    lancer();
    expect(next(/^Deuxième attaque/)).toBeNull();
    expect(endRound()).toBeInTheDocument();
    // Nouveau round : la deuxième attaque redevient possible.
    click("Nouveau round");
    card(/^Attaque · Katana/);
    lancer();
    fireEvent.click(next(/^Enchaîner : Dégâts · Katana$/)!);
    lancer();
    expect(next(/^Deuxième attaque/)).toBeInTheDocument();
  });

  it("E4c : une correction de total noté (lot 62) ne compte pas comme une attaque", async () => {
    await renderApp(simple(), () => 9, { diceRoller: false });
    toCombat();
    card(/^Attaque · Katana/);
    targetTn(5);
    const note = (n: number) => {
      fireEvent.change(bar().getByRole("spinbutton", { name: "Total obtenu aux dés" }), { target: { value: String(n) } });
      fireEvent.click(bar().getByRole("button", { name: "Noter le résultat" }));
    };
    note(2);
    note(3);
    // Raté puis corrigé : toujours une seule attaque, la deuxième reste proposée.
    expect(next(/^Deuxième attaque : Attaque · Katana$/)).toBeInTheDocument();
  });

  it("E4d bureau : « Fin du round » = Nouveau round (Vide en armure effacé), message dans le pied, focus sur « Actions »", async () => {
    await renderApp(base(), () => 0);
    toCombat();
    const armor = () => screen.getByTestId("armor-tn").textContent;
    const before = armor();
    spendVoid("armor");
    expect(armor()).not.toBe(before);
    card(/^Attaque · Katana/);
    targetTn(60);
    lancer();
    fireEvent.click(endRound()!);
    expect(bar().getByText("Round suivant : Vide en armure et Défense totale effacés. Choisis ta prochaine action.")).toBeInTheDocument();
    expect(bar().queryByText(/^Échec/, { selector: ".verdict" })).toBeNull();
    expect(armor()).toBe(before);
    expect(document.activeElement).toHaveTextContent("Actions");
    // Un nouveau jet remplace le message.
    lancer();
    expect(bar().queryByText(/^Round suivant/)).toBeNull();
  });

  it("E4d mobile : feuille fermée et toast « Round suivant » 1,8 s", async () => {
    mobile();
    await renderApp(base(), () => 0);
    toCombat();
    card(/^Attaque · Katana/);
    targetTn(60);
    lancer();
    vi.useFakeTimers();
    fireEvent.click(endRound()!);
    expect(screen.getByRole("dialog", { name: "Lanceur de dés" })).not.toHaveClass("open");
    expect(screen.getByRole("status")).toHaveTextContent("Round suivant");
    act(() => vi.advanceTimersByTime(1800));
    expect(screen.queryByText("Round suivant", { selector: ".toast" })).toBeNull();
  });

  it("E4d : pas de « Fin du round » en duel", async () => {
    await renderApp(base(), () => 0);
    toCombat();
    click("Duel iaijutsu");
    card(/^3 · Frappe/);
    targetTn(60);
    lancer();
    expect(endRound()).toBeNull();
  });

  it("rien sur un jet sans attaque (compétence, Initiative)", async () => {
    await renderApp();
    toCombat();
    card(/^Initiative/);
    lancer();
    expect(bar().getByText("initiative")).toBeInTheDocument();
    expect(endRound()).toBeNull();
    expect(next(/^Enchaîner/)).toBeNull();
  });

  it("E5 : mobile, le résultat n'est plus amené à l'écran par scrollIntoView", async () => {
    mobile();
    const spy = vi.fn();
    Element.prototype.scrollIntoView = spy;
    await renderApp();
    toCombat();
    card(/^Attaque · Katana/);
    lancer();
    expect(spy).not.toHaveBeenCalled();
  });

  it("E6 : vrais dés → Total et Noter dans le pied sur une attaque, Entrée valide ; texte « n'a pas besoin du total » sur une compétence", async () => {
    await renderApp(base(), () => 9, { diceRoller: false });
    toCombat();
    card(/^Attaque · Katana/);
    targetTn(20);
    const field = bar().getByRole("spinbutton", { name: "Total obtenu aux dés" });
    expect(bar().getByRole("button", { name: "Noter le résultat" })).toHaveTextContent(/^Noter$/);
    fireEvent.change(field, { target: { value: "31" } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(bar().getByText(/^Réussite/, { selector: ".verdict" })).toHaveTextContent("Réussite 31 / 20 (+11)");
    expect(field).toHaveValue(null);
    // La liste « sert à la suite » reste dans le corps, au-dessus du pied.
    expect(roller().getByRole("group", { name: "Ton jet aux vrais dés" })).not.toContainElement(field);
    click("Enquête");
    card(/^Remarquer un détail/);
    expect(bar().getByText(/^Lance \d+g\d+ aux vrais dés : le Carnet n'a pas besoin du total\.$/)).toBeInTheDocument();
    expect(bar().queryByRole("spinbutton")).toBeNull();
  });

  it("E7 : jet en opposition → total adverse dans le corps, « Bats le total adverse » dans le pied", async () => {
    await renderApp();
    click(VIEW.aid);
    click("Déplacement");
    card(/^Se déplacer discrètement/);
    expect(bar().getByText("Bats le total adverse")).toBeInTheDocument();
    expect(bar().queryByRole("spinbutton")).toBeNull();
    fireEvent.change(roller().getByRole("spinbutton", { name: "Total adverse" }), { target: { value: "5" } });
    lancer();
    expect(bar().getByTestId("opposed-verdict")).toHaveTextContent("Tu l'emportes");
  });

  it("E8 : Min / Moy. / Max / Réussite restent sous la réserve, hors du pied", async () => {
    await renderApp();
    toCombat();
    card(/^Attaque · Katana/);
    expect(roller().getByTestId("chance")).toBeInTheDocument();
    expect(screen.getByTestId("rollbar")).not.toContainElement(roller().getByTestId("chance"));
  });
});
