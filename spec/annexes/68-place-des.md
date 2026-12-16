## Annexe 68 — Lot 68 : bouton Dés du Carnet au-dessus de Lancer (v2.38.2)

Handoff `handoff-place-des.md`, demande du 16/12/2026 : le bouton **Dés du Carnet** (lot 67, annexe 67.2) était en haut du lanceur, loin du geste qu'il change (**Lancer**, ou **Total** + **Noter** aux vrais dés, dans le pied de jet de l'annexe 65). Choix retenu parmi trois propositions : option A, **une ligne au-dessus de Lancer**. Deuxième demande : en thème sombre, le fond du bouton (`--sunk`, `#1c1e21`) était un noir qui n'existe nulle part ailleurs dans le lanceur. Prototype : `reference/prototype-place-des.html` (carte « A · Ligne au-dessus »). L'annexe 67 reste figée ; celle-ci la remplace pour la place et le fond du bouton.

### 68.1 Place : une ligne en tête du pied de jet

- Le bouton quitte `.rhead`, qui ne garde que le contexte (« Escarmouche »). Il devient le premier enfant de `.rollbar`, dans une ligne `.rb-top` : à gauche une aide courte (`.rb-who`) qui dit qui lance, à droite le bouton, au-dessus du bord droit de **Lancer** ou de **Noter**.
- Sur mobile étroit, l'aide passe sur deux lignes ; le bouton ne se coupe jamais (`flex:none`, `white-space:nowrap`).
- La ligne s'affiche partout où le pied s'affiche, y compris aux vrais dés sur un jet sans suite (phrase « Lance {réserve} aux vrais dés : le Carnet n'a pas besoin du total. » inchangée dans `.rb-main`). Sans action choisie, il n'y a pas de pied, donc pas de bouton.
- L'info-bulle (`title`) du lot 67 est retirée : l'aide est écrite à côté.
- Comportement inchangé : même `aria-pressed`, même action `diceRoller`, même préférence `prefs.diceRoller`, allumé par défaut ; panneau Bataille et carte Initiative inchangés. Le pied n'est pas remonté au clic (même clé `a.id`) : le focus reste sur le bouton pendant que Lancer et Total + Noter s'échangent.

### 68.2 CSS

- `.dicebtn` passe de `--sunk` à `--bg`, le fond de la ligne Min / Moy. / Max et des compteurs −/+ ; la piste éteinte se mêle à `--bg` au lieu de `--sunk`.
- Ajouts : `.rb-top` (flex, calé à droite, `gap:8px`), `.rb-who` (`margin-right:auto`, 12 px, `--muted`), `.rollbar .rb-top + .rb-main{margin-top:8px}`.
- Les règles `.rhead` du lot 67 (flex, réserve de 34 px pour la croix de la feuille sur mobile) sont retirées : elles ne servaient qu'à loger le bouton à côté du contexte. Le bouton garde 38 px de haut sur mobile.

### 68.3 Textes

- `roller.diceSource.onHint` : « Le Carnet lance pour toi » / « The Carnet rolls for you ».
- `roller.diceSource.offHint` : « Tu lances aux vrais dés, note le total » / « You roll real dice, enter the total ».
- `roller.diceSource.offHintFree` (nouvelle clé) : « Tu lances aux vrais dés » / « You roll real dice », aux vrais dés quand le jet n'a pas de total à noter (68.6).

### 68.4 Tests

- UI (`tests/ui/dice-switch.spec.tsx`) : D1 bouton dans le pied, allumé par défaut, sans info-bulle, et P2 plus aucun bouton dans `.rhead` ; D2 et D3 inchangés sur le bouton, D3 rouvre une attaque après le rechargement ; P3 l'aide suit l'état (« Le Carnet lance pour toi », puis « Tu lances aux vrais dés, note le total », puis « Tu lances aux vrais dés » sur Remarquer un détail) ; P5 le focus reste sur le bouton après chaque clic ; D4 inchangé ; D6 en anglais, aide visible. Le helper `diceButton` cherche toujours par nom.
- E2E (`tests/e2e/manual-roll.spec.ts`) : P1 à 360, 390 (MR15) et 1280 px, bouton dans `.rollbar`, bas du bouton au-dessus du haut de Lancer, bords droits à 2 px près, sans défilement horizontal ; P4 même alignement au-dessus de Noter aux vrais dés ; D5 (36 px au moins sur mobile) gardé. B1 (contexte et bouton sur la même ligne) retiré.
- Lot 65 revérifié (`tests/e2e/roll-bar.spec.ts`) : E1, E2, E3 verts avec le pied plus haut ; E15 (`storage.spec.ts`) vert.
- M5 (`tests/e2e/mobile.spec.ts`, iPhone 13) : feuille défilée tout en bas, le pied plus haut pousse « Ajouter Augmentation des dégâts » hors de la feuille, et `click()` de Playwright la faisait défiler pour l'atteindre. Le clic est désormais envoyé à l'élément (`dispatchEvent`) : la mesure ne porte que sur l'application, qui garde bien le défilement.
- Couleurs (`tests/colors.spec.ts`, B3), tous clans, deux thèmes : le cas du lot 67 est coupé en deux. Bascule FR | EN : `--ink` et `--muted` sur `--sunk` ≥ 4,5:1. Bouton Dés du Carnet : `--ink` et `--muted` (libellé, aide) sur `--bg` ≥ 4,5:1 ; `--accent-ink`, `--accent-fill` et piste éteinte sur `--bg` ≥ 3:1. Les cas `--accent-ink` et `--accent-fill` sur `--sunk`, propres au bouton, sont retirés.

### 68.5 Documentation

Guide §6 (« Dés de l'outil ou vrais dés ? ») et légende 一 de la capture du lanceur, en français et en anglais. Captures `05-assistant`, `06-lanceur`, `06b-vrais-des` (fr et en, clair et sombre) et `combat`, `mobile` du README régénérées ; les autres captures ne changeaient que par le rendu des polices et restent telles quelles. Dans `06-lanceur`, la marque 一 encadre toute la ligne `.rb-top` (aide comprise) ; dans `06b-vrais-des`, les marques 一 (Total) et 二 (Noter) passent en haut à gauche et en bas à droite pour ne pas couvrir l'interrupteur juste au-dessus. Prototype déplacé dans `reference/`.

### 68.6 Écarts

- **Piste éteinte à 55 % d'encre** et non 45 % comme dans la note : sur `--bg`, 45 % ne donne que 2,8:1 en thème clair ; 55 % passe 3:1 dans tous les clans et les deux thèmes (même écart qu'en 67.5).
- **Clés `roller.diceSource.*`** et non `roller.dice.*` (piège déjà noté en 67.5).
- **Aide « Tu lances aux vrais dés »** (`offHintFree`) aux vrais dés sur un jet sans suite : « note le total » y contredirait la phrase du pied, « le Carnet n'a pas besoin du total ».
- **`.rhead` garde sa classe** sur le conteneur du contexte (comme le prototype), sans règle CSS propre.
- **Icône `D6Icon`** gardée (composant de `icons.tsx`, 67.5) au lieu du `<svg>{ICONS.d6}</svg>` de la note.
