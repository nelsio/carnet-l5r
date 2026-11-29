import { fireEvent, screen } from "@testing-library/react";

/** Ouvre « Plus d'options » du lanceur s'il est replié (annexe 66.2) ; `name` : début du nom du chevron, « More options » en anglais. */
export function openMore(name = "Plus d'options") {
  const fold = screen.getByRole("button", { name: new RegExp(`^${name}`) });
  if (fold.getAttribute("aria-expanded") === "false") fireEvent.click(fold);
  return fold;
}
