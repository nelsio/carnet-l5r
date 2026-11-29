/** Lot 63, v2.35.0 (annexe 63.3) : bascule « Dés : Carnet | Vrais dés » en haut du lanceur, plus dans l'en-tête. */
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Character } from "@carnet/core";
import { memoryStorage } from "../../src/storage";
import { App } from "../../src/ui/App";
import kakita from "../fixtures/kakita-v1.json";
import { renderApp as renderLocale } from "../helpers/render";
import { chooseDice, diceButton } from "../helpers/dice";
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

describe("Bascule des dés dans le lanceur (annexe 63.1)", () => {
  it("D1 : visible dans le lanceur, « Carnet » pressé par défaut", async () => {
    await renderApp();
    click(VIEW.aid);
    click("Combat");
    expect(roller().getByRole("group", { name: "Dés" })).toBeInTheDocument();
    expect(diceButton("Carnet")).toHaveAttribute("aria-pressed", "true");
    expect(diceButton("Vrais dés")).toHaveAttribute("aria-pressed", "false");
    click(/^Attaque · Katana/);
    expect(roller().getByText("Escarmouche")).toBeInTheDocument();
    expect(diceButton("Carnet")).toHaveAttribute("aria-pressed", "true");
  });

  it("D2 : « Vrais dés » sur une attaque → bloc « Ton jet aux vrais dés », plus de bouton Lancer ; « Carnet » le rend", async () => {
    await renderApp();
    toAttack();
    expect(roller().getByRole("button", { name: "Lancer 5g3" })).toBeInTheDocument();
    chooseDice("Vrais dés");
    expect(roller().getByRole("group", { name: "Ton jet aux vrais dés" })).toBeInTheDocument();
    expect(roller().queryByRole("button", { name: /^Lancer/ })).toBeNull();
    chooseDice("Carnet");
    expect(roller().getByRole("button", { name: "Lancer 5g3" })).toBeInTheDocument();
    expect(roller().queryByRole("group", { name: "Ton jet aux vrais dés" })).toBeNull();
  });

  it("D3 : préférence enregistrée sous la même clé et relue au rechargement", async () => {
    const { storage, view } = await renderApp();
    toAttack();
    chooseDice("Vrais dés");
    await vi.waitFor(async () => expect(await storage.prefs.get()).toMatchObject({ diceRoller: false }));
    view.unmount();
    render(<App storage={storage} rng={() => 5} />);
    await screen.findByRole("heading", { level: 1, name: /Kakita/ });
    click(VIEW.aid);
    expect(diceButton("Vrais dés")).toHaveAttribute("aria-pressed", "true");
  });

  it("D4 : plus de bouton « Lanceur de dés » dans l'en-tête", async () => {
    await renderApp();
    const header = within(document.querySelector("header.top") as HTMLElement);
    expect(header.queryByRole("button", { name: /Lanceur de dés/ })).toBeNull();
    expect(header.queryByRole("group", { name: "Dés" })).toBeNull();
  });

});

describe("En anglais (annexe 63.2)", () => {
  it("D6 : « Dice : Carnet | Real dice »", async () => {
    const storage = memoryStorage();
    await storage.library.put({ id: "kakita", character: structuredClone(kakita) as Character, mode: "edit", updatedAt: "2026-11-28T10:00:00.000Z" });
    renderLocale(<App storage={storage} rng={() => 5} />, { locale: "en" });
    await screen.findByRole("heading", { level: 1, name: /Kakita/ });
    act(() => fireEvent.click(screen.getByRole("button", { name: "L5R Assistant" })));
    const group = within(screen.getByRole("group", { name: "Dice" }));
    expect(group.getByRole("button", { name: "Carnet" })).toHaveAttribute("aria-pressed", "true");
    act(() => fireEvent.click(group.getByRole("button", { name: "Real dice" })));
    expect(group.getByRole("button", { name: "Real dice" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByRole("button", { name: /Dice roller/ })).toBeNull();
  });
});
