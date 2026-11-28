/** En-tête (HANDOFF annexe E.19, G) : sceau de l'outil, surtitre, sous-titre d'école, titre d'onglet. */
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Character } from "@carnet/core";
import { EXAMPLES } from "../../src/rules/example";
import { memoryStorage } from "../../src/storage";
import { App } from "../../src/ui/App";
import kakita from "../fixtures/kakita-v1.json";

const SEAL = "Carnet de Rokugan — ouvrir la bibliothèque";
const base = (patch: Partial<Character> = {}) => ({ ...(structuredClone(kakita) as Character), ...patch });

async function renderApp(character: Character | null = base(), mode: "edit" | "readonly" = "edit") {
  const storage = memoryStorage();
  if (character) await storage.library.put({ id: "kakita", character, mode, updatedAt: "2026-10-28T10:00:00.000Z" });
  const view = render(<App storage={storage} rng={() => 5} />);
  if (character) await screen.findByRole("heading", { level: 1, name: new RegExp(character.name.slice(0, 5)) });
  else await screen.findByRole("heading", { name: "Pas encore de personnage ?" });
  return view;
}
const header = () => document.querySelector("header.top")!;
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const exampleCharacter = () => EXAMPLES[0]!.build();

describe("Sceau et surtitre (G.3)", () => {
  it("H1 : fiche ouverte : sceau 帳 cliquable, surtitre « Carnet de Rokugan | Clan », bouton Bibliothèque gardé", async () => {
    await renderApp();
    const seal = screen.getByRole("button", { name: SEAL });
    expect(seal).toHaveTextContent("帳");
    expect(seal).toHaveAttribute("title", "Carnet de Rokugan — Bibliothèque");
    expect(header().querySelector(".eyebrow")).toHaveTextContent(/^Carnet de RokuganClan de la Grue$/);
    expect(header().querySelector(".eyebrow .sep")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("button", { name: "Bibliothèque" })).toHaveClass("theme-btn");
    // Bibliothèque, Thème, Ressources (annexe L.2) ; la langue est à part (annexe 58), le choix des dés dans le lanceur (annexe 63.1).
    expect(header().querySelectorAll(".theme-btn")).toHaveLength(3);
  });

  it.each([SEAL, "Bibliothèque"])("H2 : « %s » ouvre la Bibliothèque", async (name) => {
    await renderApp();
    fireEvent.click(screen.getByRole("button", { name }));
    expect(await screen.findByRole("heading", { name: "Bibliothèque" })).toBeInTheDocument();
  });

  it("H3 : sans personnage : sceau décoratif, titre et sous-titre de l'outil, pas de surtitre", async () => {
    await renderApp(null);
    const seal = header().querySelector(".seal")!;
    expect(seal.tagName).toBe("SPAN");
    expect(seal).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Carnet de Rokugan");
    expect(screen.getByText("Compagnon de campagne · L5R 4e")).toBeInTheDocument();
    expect(header().querySelector(".eyebrow")).toBeNull();
  });

  it("H6 : clan inconnu ou vide : surtitre « Carnet de Rokugan » seul, sans séparateur", async () => {
    await renderApp(base({ clan: "" }));
    expect(header().querySelector(".eyebrow")).toHaveTextContent(/^Carnet de Rokugan$/);
    expect(header().querySelector(".eyebrow .sep")).toBeNull();
  });

  it("H11 : consultation : sceau cliquable, badge « Consultation » inchangé", async () => {
    await renderApp(base(), "readonly");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Consultation");
    fireEvent.click(screen.getByRole("button", { name: SEAL }));
    expect(await screen.findByRole("heading", { name: "Bibliothèque" })).toBeInTheDocument();
  });
});

describe("Titre d'onglet (G.3)", () => {
  it("H8 : « Nom · Carnet de Rokugan », suit un renommage, « Carnet de Rokugan » après fermeture", async () => {
    await renderApp();
    expect(document.title).toBe("Kakita Haruto · Carnet de Rokugan");
    fireEvent.click(screen.getByRole("button", { name: "Edit : Identité & réputation" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Nom" }), { target: { value: "Kakita Ryoku" } });
    expect(document.title).toBe("Kakita Ryoku · Carnet de Rokugan");
    fireEvent.click(screen.getByRole("button", { name: SEAL }));
    await screen.findByRole("heading", { name: "Bibliothèque" });
    expect(document.title).toBe("Carnet de Rokugan – Fiche de personnage et assistant de jets L5R 4e édition");
  });
});

describe("En-tête (E.19 S8, S9)", () => {
  it("E33 : fiche d'exemple : sous-titre « École de bushi Kakita · Rang 1 »", async () => {
    await renderApp(exampleCharacter());
    expect(screen.getByText("École de bushi Kakita · Rang 1")).toBeInTheDocument();
  });

  it("sans école affichée : « Rang N » (rang d'école saisi)", async () => {
    await renderApp(base({ school: "", schoolRank: 2 }));
    expect(document.querySelector(".who .sub")).toHaveTextContent(/^Rang 2$/);
  });

  it("E34 : choisir Hiruma, renommer, puis choisir Kakita : nom Hiruma, texte saisi gardé, nom Kakita", async () => {
    await renderApp(base({ school: "", schoolId: "" }));
    click("Edit : Identité & réputation");
    const identity = within(screen.getByTestId("block-identity"));
    const schoolName = () => identity.getByRole("textbox", { name: "École (nom affiché)" });
    const techniques = () => identity.getByRole("combobox", { name: "Techniques d'école" });
    fireEvent.change(techniques(), { target: { value: "hiruma-bushi" } });
    expect(schoolName()).toHaveValue("École de bushi Hiruma");
    fireEvent.change(schoolName(), { target: { value: "École Hiruma (variante)" } });
    expect(schoolName()).toHaveValue("École Hiruma (variante)");
    fireEvent.change(techniques(), { target: { value: "kakita-bushi" } });
    expect(schoolName()).toHaveValue("École de bushi Kakita");
    // « — Aucune » ne vide pas le champ.
    fireEvent.change(techniques(), { target: { value: "" } });
    expect(schoolName()).toHaveValue("École de bushi Kakita");
  });

  it("le bouton « Associer » remplit aussi le nom affiché", async () => {
    await renderApp(base({ school: "bushi Hiruma", schoolId: "" }));
    click("Associer");
    expect(screen.getByText("École de bushi Hiruma · Rang 1")).toBeInTheDocument();
  });
});
