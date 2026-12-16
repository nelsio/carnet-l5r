## Annexe 67 — Lot 67 : bascules FR | EN et Dés du Carnet redessinées (v2.38.1)

Handoff `handoff-bascules.md`, demande du 16/12/2026 : le dessin des bascules **FR | EN** (lot 58, annexe 58) et **Dés : Carnet | Vrais dés** (lot 63, annexe 63) montrait deux demi-pilules collées plutôt qu'un réglage, et l'état actif (fond pâle, texte gris) se lisait mal, surtout en thème sombre. Choix retenu : option A, **onglets en creux** ; pour les dés, un **bouton actif / inactif** avec une icône de dé à six faces. Prototype : `reference/prototype-bascules.html` (carte « A · Onglets en creux »). Les annexes 58 et 63 restent figées ; celle-ci les remplace pour le dessin, le comportement ne change pas.

### 67.1 Langue : FR | EN en onglets en creux

- Même dessin que les onglets Fiche | Assistant | Statistiques : rail creusé (`--sunk`), la langue choisie posée en relief (`--surface`, ombre et filet `--line`) par un repère `::before` qui glisse (`translate`, 0,18 s, coupé par `prefers-reduced-motion`). Texte actif `--ink`, inactif `--muted`.
- `Header.tsx` : même groupe qu'au lot 58 (place, `role="group"`, `aria-label`, `lang` et `aria-pressed` par bouton, aucun enregistrement au clic sur la langue active). L'index de la langue active est posé sur le groupe en variable CSS `--i` (0 français, 1 anglais).
- Icône globe retirée de la bascule ; `ICONS.globe` supprimée (plus d'usage).
- Bureau : coin haut droit de l'en-tête, même centre vertical qu'au lot 58 (`top:19px`, 67.5) ; `.who{padding-right}` passe de 112 à 96 px (bascule plus étroite sans globe), vérifié par L5 avec le nom long des tests.
- Mobile : au bout de la rangée de boutons ronds, boutons de 34 px dans un rail de 3 px, soit 40 px comme les boutons ronds (L6).

### 67.2 Dés : un bouton « Dés du Carnet »

- La bascule à deux boutons devient **un seul bouton à état** (`.dicebtn`, `aria-pressed`) : icône de dé à six faces (face 5), libellé fixe « Dés du Carnet » / « Carnet dice », petit interrupteur à droite (`.knob`). **Allumé = le Carnet lance** (`showDiceRoller: true`, défaut) ; **éteint = vrais dés**. Le libellé ne change pas avec l'état ; l'info-bulle (`title`) dit l'état : « Le Carnet lance les dés » / « Tu lances aux vrais dés ».
- Allumé : texte `--ink`, dé `--accent-ink`, piste `--accent-fill`, curseur à droite ; éteint : texte `--muted`, piste grise, curseur à gauche.
- Reste sur la ligne du contexte (« Escarmouche »), sans retour à la ligne (`.rhead` sans `flex-wrap`), à 360 px compris ; sur mobile, 38 px de haut et la réserve de 34 px à droite pour la croix de la feuille (lot 63) est gardée.
- Préférence, défaut, panneau Bataille et carte Initiative inchangés (même champ `showDiceRoller`, même clé `prefs.diceRoller`).
- Textes : `roller.diceSource.label`, `onHint`, `offHint` ; `tool` et `real` supprimés.

### 67.3 Tests

- UI (`tests/ui/dice-switch.spec.tsx`) : D1 bouton allumé par défaut, dé `svg.d6`, info-bulle ; D2 un clic l'éteint (bloc « Ton jet aux vrais dés », plus de Lancer), libellé inchangé, un second clic le rallume ; D3 préférence relue au rechargement ; D4 rien dans l'en-tête ; D6 « Carnet dice » en anglais. Le helper `chooseDice` ne clique que si l'état change ; `app.spec`, `slots.spec` et `battle.spec` l'utilisent tel quel.
- Langue (`tests/ui/i18n-en.spec.tsx`) : L1 à L4 inchangés ; L9 `--i` vaut 0 en français, 1 en anglais ; B2 plus d'icône globe (aussi vérifié en E2E par L6).
- E2E : D5 bouton de 36 px au moins et B1 contexte et bouton sur la même ligne à 360 et 390 px, sans défilement horizontal (MR15, `manual-roll.spec.ts`) ; E15 (`storage.spec.ts`) éteint le bouton et le relit éteint après rechargement.
- Couleurs (`tests/colors.spec.ts`, B3), tous clans, deux thèmes : `--ink` et `--muted` sur `--sunk` ≥ 4,5:1 ; `--accent-ink`, `--accent-fill` et piste éteinte sur `--sunk` ≥ 3:1. L8 ne garde que l'encre sur accent pâle (onglet actif sur mobile, toujours utilisé) ; le cas `--muted` sur `--surface` de l'ancienne bascule est retiré.

### 67.4 Documentation

Guide §6 (« Dés de l'outil ou vrais dés ? ») en français et en anglais ; légende de la capture §12 (« celle qui est en relief est active »). Captures `01-accueil`, `04-fiche`, `04-fiche-mobile`, `06-lanceur`, `12-en-tete` (fr et en, clair et sombre) et celles du README régénérées (`npm run guide-shots`, `npm run screenshots`) ; `06b-vrais-des` ne cadre pas le bouton et reste telle quelle, les autres captures ne changent que par le rendu des polices.

### 67.5 Écarts

- **Piste éteinte à 55 % d'encre** au lieu de 45 % : avec 45 %, la piste n'atteint que 2,7:1 sur `--sunk` en clair (3,4:1 en sombre) ; 55 % donne 3,5:1 et 4,5:1. Le texte inactif `--muted` passe 4,5:1 sur `--sunk` : pas de repli `color-mix` nécessaire.
- **Clés `roller.diceSource.*`** et non `roller.dice.*` : `roller.dice` est déjà le libellé « Dés » de la rangée de dés (piège noté au lot 63).
- **Icône `D6Icon`** dans `src/ui/components/icons.tsx` (icônes partagées en composants, comme `Chevron` et `ResetIcon`) plutôt qu'une entrée `ICONS.d6` : la table `ICONS` est locale à `Header.tsx`.
- **Mobile : `.lang-switch{position:relative}`** et non `static` : le repère `::before` est positionné en absolu et doit garder la bascule pour conteneur (le prototype fait de même).
- **Bureau : `top:19px`** au lieu de 22 px : le rail fait 34 px de haut (28 px au lot 58) ; à 22 px, sans fiche, il dépassait de 0,1 px la moitié haute de l'en-tête (L5). 19 px garde le centre vertical du lot 58 (36 px).
- **B1 compare les centres verticaux** (à 2 px près) plutôt que les `top` : le contexte (texte) et le bouton (38 px) n'ont pas la même hauteur, la ligne est alignée au centre.
