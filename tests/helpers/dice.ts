import { fireEvent, screen, within } from "@testing-library/react";

/** Bascule « Dés : Carnet | Vrais dés » en haut du lanceur (lot 63, annexe 63.1). */
export const diceSwitch = () => within(screen.getByRole("group", { name: "Dés" }));
export const diceButton = (name: "Carnet" | "Vrais dés") => diceSwitch().getByRole("button", { name });
export const chooseDice = (name: "Carnet" | "Vrais dés") => fireEvent.click(diceButton(name));
