## Annexe 63 — Lot 63 : bascule des dés dans le lanceur (v2.35.0)

Premier des quatre lots du handoff « lanceur repensé après une partie réelle » (`handoff-lots-63-66.md`, demande du 26/11/2026, prototype `reference/prototype-lanceur.html`). Le choix « lanceur affiché / vrais dés » quitte l'en-tête pour le lanceur, là où le joueur en a besoin.

### 63.1 Interface

- Première ligne du lanceur (`Roller.tsx`, `.rhead`) : le contexte (« Escarmouche ») à gauche ; à droite, la bascule **Dés : Carnet | Vrais dés** (`.dicesw`, groupe nommé « Dés », boutons `aria-pressed`). Elle est aussi affichée au-dessus de « Choisis une action. ».
- Même dessin que la bascule de langue (annexe 58) : bouton pressé `ink` sur `accent-pale`, bordure d'accent ; boutons de 36 px de haut sur mobile. CSS : bloc « Lot 63 » de `styles.css`, repris du prototype.
- `Header.tsx` : bouton « Lanceur de dés : affiché / masqué » retiré, avec l'icône de dé et la propriété `pressed` de `HeaderButton` (plus rien ne s'en servait) ; style `.theme-btn.on` retiré. L'en-tête garde Bibliothèque, Thème, Ressources et la bascule de langue.
- Préférence inchangée : champ `showDiceRoller`, clé `prefs.diceRoller`, Carnet par défaut. Le panneau Bataille (« Lancer 1d10 ») et la carte Initiative suivent la préférence comme avant.

### 63.2 Textes

`roller.diceSource` : `label` « Dés » / « Dice », `tool` « Carnet » / « Carnet », `real` « Vrais dés » / « Real dice ». `header.diceRoller` supprimé.

### 63.3 Tests

- `tests/ui/dice-switch.spec.tsx` : D1 bascule visible, « Carnet » pressé par défaut ; D2 « Vrais dés » sur une attaque → bloc « Ton jet aux vrais dés », plus de Lancer, et retour ; D3 préférence enregistrée et relue ; D4 plus de bouton « Lanceur de dés » dans l'en-tête ; D6 anglais.
- `tests/helpers/dice.ts` : `chooseDice`, `diceButton` ; repris dans `app.spec.tsx` (E15, Q13), `slots.spec.tsx`, `battle.spec.tsx`. `manual-roll.spec.tsx` n'attend plus le bouton d'en-tête : les préférences sont appliquées avant l'ouverture de la fiche.
- E2E : `manual-roll.spec.ts` et `storage.spec.ts` (E15) passent par la bascule, une fois l'action choisie (sur mobile, la feuille du bas est fermée avant) ; D5 dans MR15 (360 et 390 px : bascule visible dans la feuille, boutons de 36 px au moins) ; `mobile.spec.ts` H7 compte trois boutons ronds dans l'en-tête (D4 à 360 px).
- `header.spec.tsx` H1 : trois `.theme-btn`. Les tests qui cherchaient la rangée de dés par son nom « Dés » la ciblent par `.dice` (même nom que la bascule) : `library.spec.tsx`, `manual-roll.spec.tsx`, e2e `import-export.spec.ts` (E4) et `mobile.spec.ts` (M5).

### 63.4 Documentation

- `docs/GUIDE.md` et `docs/GUIDE-en.md` : § 4, sceau du Lanceur de dés retiré de la capture `04-fiche` (cinq sceaux) et de la liste mobile ; § 6, « La bascule **Dés : Carnet | Vrais dés**, en haut du lanceur… » ; capture `06-lanceur` recadrée depuis la bascule, qui y prend le premier sceau (six sceaux).
- `scripts/guide-shots.mjs` : `06b-vrais-des` passe par la bascule ; dans `04-fiche`, le sceau de Ressources passe en haut à droite (sinon il touchait celui de la vue).
- Captures régénérées : `04-fiche`, `04-fiche-mobile`, `06-lanceur`, `12-en-tete` (en-tête plus court), fr et en, clair et sombre ; captures du README (`npm run screenshots`). Les autres captures, qui ne changent qu'au rendu des polices près, sont gardées telles quelles.

### 63.5 Écarts

- Clé `roller.diceSource` au lieu de `roller.dice` : `roller.dice` existe déjà (« Dés », nom de la rangée de dés du résultat).
- Mobile : la croix de fermeture de la feuille (`.sheet-head .close`, 34 px de haut) débordait sur la ligne de la bascule et en recouvrait « Vrais dés », dans le prototype aussi ; `.rhead` lui réserve 34 px à droite sous 720 px.
- Le sceau du Lanceur de dés était sur la capture `04-fiche` (§ 4), pas sur `12-en-tete` (§ 12), qui ne fait que raccourcir.
- Sceau de la bascule sur `06-lanceur` et non sur `06b-vrais-des` : la bascule est en haut du lanceur, le bloc des vrais dés en bas ; les deux dans `06b` portaient sa hauteur de 515 à 1 379 px.
