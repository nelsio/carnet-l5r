import { fireEvent, screen } from "@testing-library/react";

/** Bouton « Dés du Carnet » en haut du lanceur : allumé (aria-pressed) = le Carnet lance, éteint = vrais dés (lot 67, annexe 67.2). */
export const diceButton = () => screen.getByRole("button", { name: "Dés du Carnet" });
/** Choisit qui lance : un clic seulement si le bouton n'est pas déjà dans l'état voulu. */
export const chooseDice = (name: "Carnet" | "Vrais dés") => {
  const button = diceButton();
  if ((button.getAttribute("aria-pressed") === "true") !== (name === "Carnet")) fireEvent.click(button);
};
