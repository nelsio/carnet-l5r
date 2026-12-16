/** Chevron vers le bas, couleur du texte ; tourné de 180° par le CSS quand la zone qu'il commande est ouverte (lot 61). */
export function Chevron() {
  return (
    <svg className="chev" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Flèche circulaire de « Réinitialiser » (lot 64). */
export function ResetIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 8a5 5 0 1 0 1.6-3.7M3 2.5v3h3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Dé à six faces (face 5) du bouton « Dés du Carnet » (lot 67, annexe 67.2). */
export function D6Icon() {
  return (
    <svg className="d6" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="3.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <g fill="currentColor">
        <circle cx="8.3" cy="8.3" r="1.6" />
        <circle cx="15.7" cy="8.3" r="1.6" />
        <circle cx="12" cy="12" r="1.6" />
        <circle cx="8.3" cy="15.7" r="1.6" />
        <circle cx="15.7" cy="15.7" r="1.6" />
      </g>
    </svg>
  );
}
