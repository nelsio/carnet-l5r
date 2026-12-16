/**
 * Lot 63, v2.35.0 (annexe 63.3) : choix des dés en haut du lanceur, plus dans l'en-tête.
 * Lot 67, v2.38.1 (annexe 67.3) : un seul bouton « Dés du Carnet », allumé quand le Carnet lance.
 * Lot 68, v2.38.2 (annexe 68.4) : le bouton passe dans le pied de jet, au-dessus de Lancer, avec une aide visible.
 */
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Character } from "@carnet/core";
import { memoryStorage } from "../../src/storage";
import { App } from "../../src/ui/App";
import kakita from "../fixtures/kakita-v1.json";
import { renderApp as renderLocale } from "../helpers/render";
import { diceButton } from "../helpers/dice";
import { VIEW } from "../helpers/views";

async function renderApp(prefs: { diceRoller?: boolean } = {}) {
  const storage = memoryStorage();
  await storage.prefs.set(prefs);
  await storage.library.put({ id: "kakita", character: structuredClone(kakita) as Character, mode: "edit", updatedAt: "2026-11-28T10:00:00.000Z" });
  const view = render(<App storage={storage} rng={() => 5} />);
  await screen.findByRole("heading", { level: 1, name: /Kakita/ });
  return { storage, view };
}
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const roller = () => within(screen.getByRole("dialog", { name: "Lanceur de dés" }));
const toAttack = () => {
  click(VIEW.aid);
  click("Combat");
  click(/^Attaque · Katana/);
};

const bar = () => within(screen.getByTestId("rollbar"));

describe("Bouton Dés du Carnet dans le pied de jet (annexes 67.2, 68.1)", () => {
  it("D1 : dans le pied, allumé par défaut, dé à six faces, libellé fixe ; P2 : plus rien à côté de « Escarmouche »", async () => {
    await renderApp();
    click(VIEW.aid);
    click("Combat");
    click(/^Attaque · Katana/);
    const button = bar().getByRole("button", { name: "Dés du Carnet" });
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(button).not.toHaveAttribute("title");
    expect(button.querySelector("svg.d6")).not.toBeNull();
    const head = document.querySelector(".rhead") as HTMLElement;
    expect(within(head).getByText("Escarmouche")).toBeInTheDocument();
    expect(within(head).queryByRole("button")).toBeNull();
  });

  it("P3 : l'aide dit qui lance et suit l'état ; vrais dés sans suite : rien à noter", async () => {
    await renderApp();
    toAttack();
    expect(bar().getByText("Le Carnet lance pour toi")).toHaveClass("rb-who");
    fireEvent.click(diceButton());
    expect(bar().getByText("Tu lances aux vrais dés, note le total")).toHaveClass("rb-who");
    expect(bar().queryByText("Le Carnet lance pour toi")).toBeNull();
    click("Enquête");
    click(/^Remarquer un détail/);
    expect(bar().getByText("Tu lances aux vrais dés", { selector: ".rb-who" })).toBeInTheDocument();
    expect(bar().getByText(/le Carnet n'a pas besoin du total\.$/)).toBeInTheDocument();
  });

  it("P5 : le focus reste sur le bouton après le clic, dans les deux sens", async () => {
    await renderApp();
    toAttack();
    diceButton().focus();
    fireEvent.click(diceButton());
    expect(diceButton()).toHaveFocus();
    expect(bar().getByRole("button", { name: "Noter le résultat" })).toBeInTheDocument();
    fireEvent.click(diceButton());
    expect(diceButton()).toHaveFocus();
    expect(bar().getByRole("button", { name: "Lancer 5g3" })).toBeInTheDocument();
  });

  it("D2 : un clic l'éteint → bloc « Ton jet aux vrais dés », plus de bouton Lancer ; un second clic le rallume", async () => {
    await renderApp();
    toAttack();
    expect(roller().getByRole("button", { name: "Lancer 5g3" })).toBeInTheDocument();
    fireEvent.click(diceButton());
    expect(diceButton()).toHaveAttribute("aria-pressed", "false");
    expect(diceButton()).toHaveTextContent(/^Dés du Carnet$/);
    expect(roller().getByRole("group", { name: "Ton jet aux vrais dés" })).toBeInTheDocument();
    expect(roller().queryByRole("button", { name: /^Lancer/ })).toBeNull();
    fireEvent.click(diceButton());
    expect(diceButton()).toHaveAttribute("aria-pressed", "true");
    expect(roller().getByRole("button", { name: "Lancer 5g3" })).toBeInTheDocument();
    expect(roller().queryByRole("group", { name: "Ton jet aux vrais dés" })).toBeNull();
  });

  it("D3 : préférence enregistrée sous la même clé et relue au rechargement", async () => {
    const { storage, view } = await renderApp();
    toAttack();
    fireEvent.click(diceButton());
    await vi.waitFor(async () => expect(await storage.prefs.get()).toMatchObject({ diceRoller: false }));
    view.unmount();
    render(<App storage={storage} rng={() => 5} />);
    await screen.findByRole("heading", { level: 1, name: /Kakita/ });
    toAttack();
    expect(diceButton()).toHaveAttribute("aria-pressed", "false");
  });

  it("D4 : rien dans l'en-tête", async () => {
    await renderApp();
    const header = within(document.querySelector("header.top") as HTMLElement);
    expect(header.queryByRole("button", { name: /Lanceur de dés|Dés du Carnet/ })).toBeNull();
  });
});

describe("En anglais (annexes 63.2, 67.2, 68.3)", () => {
  it("D6 : « Carnet dice », aide visible dans le pied", async () => {
    const storage = memoryStorage();
    await storage.library.put({ id: "kakita", character: structuredClone(kakita) as Character, mode: "edit", updatedAt: "2026-11-28T10:00:00.000Z" });
    renderLocale(<App storage={storage} rng={() => 5} />, { locale: "en" });
    await screen.findByRole("heading", { level: 1, name: /Kakita/ });
    act(() => fireEvent.click(screen.getByRole("button", { name: "L5R Assistant" })));
    act(() => fireEvent.click(screen.getByRole("button", { name: "Combat" })));
    act(() => fireEvent.click(screen.getByRole("button", { name: /^Attack · Katana/ })));
    const button = bar().getByRole("button", { name: "Carnet dice" });
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(bar().getByText("The Carnet rolls for you")).toBeInTheDocument();
    act(() => fireEvent.click(button));
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(bar().getByText("You roll real dice, enter the total")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Dice roller/ })).toBeNull();
  });
});
