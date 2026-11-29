## Annexe 66 — Lot 66 : moins de choix à l'écran (v2.38.0)

Dernier des quatre lots du handoff « lanceur repensé après une partie réelle » (`handoff-lots-63-66.md`, demande du 26/11/2026, prototype `reference/prototype-lanceur.html`) : trop de champs à l'écran, « Augm. libres » perçu comme un doublon d'« Augm. gratuites ».

### 66.1 Ce qui reste visible

- Attaque : réserve et origine, étiquettes (augmentations de l'attaque, techniques appliquées), Min · Moy. · Max · Réussite, **ND d'armure cible** et **Augm. gratuites** (compteurs), case(s) de Vide, techniques à cocher, manœuvres (+ zone du Coup ciblé, quadrupède), avertissements, Plus d'options, derniers jets, pied.
- Compétence : ND (menu d'échelle) et **Augmentations** (compteur), Vide, techniques, Plus d'options. Dégâts : étiquettes, Vide, Plus d'options. Sort : panneau de sort inchangé (annexe F.5), au-dessus de Plus d'options.
- **« Augm. libres » disparaît des attaques.** Les annonces passent par les manœuvres ; `select()` force `opts.raises` à 0 sur une attaque, même repris de `rollSetups` ou d'un ancien état. Clé `roller.raisesFree` supprimée.
- **Les augmentations gratuites paient les manœuvres** (`freeCover`, `src/ui/rolls.ts`) : sur une attaque, les gratuites saisies et celles des techniques couvrent d'abord le coût des manœuvres annoncées, sans monter le ND ; le reste s'applique après coup ou se convertit en baisse du ND (F8). `calledRaises` reçoit ce total et ne compte que la part non couverte. Exemple : ND cible 20, 1 gratuite, Augmentation des dégâts → ND final 20 ; une deuxième Augmentation des dégâts → 25. Les autres jets gardent la règle B10 : les gratuites s'ajoutent à celles annoncées, sans changer le ND.

### 66.2 « Plus d'options »

- Ligne `.more` sous les options : libellé, étiquettes des valeurs actives repliées, chevron `.fold` (lot 61) au bout. Nom accessible : « Plus d'options : bonus fixe, spécialisation » (« augmentations gratuites, » en tête hors attaque), `aria-expanded`, `aria-controls="roll-more"`.
- Zone `#roll-more` (`hidden` replié) : Augm. gratuites (hors attaque), Bonus fixe, Spécialisation, Bonus de jet, Cible au corps à corps, gratuites → ND, ligne « lancer à la main », ND final détaillé, note des augmentations de dégâts et explication des manœuvres choisies.
- Étiquettes repliées : « Augm. gratuites {n} », « Bonus fixe {±n} », « Spécialisation {nom} », nom de chaque bonus de jet coché (d'office compris), « Cible au corps à corps », « Gratuites → ND ».
- Hors de la zone : Vide, bonus de Centre proposé (le round qui suit un Centre), Évaluation gagnée et écart de Concentration en duel ; les gratuites de la Concentration arrivent sur la Frappe, une attaque, où Augm. gratuites est visible.
- Préférence `UiState.rollerMore` / `Prefs.rollerMore` (absente = replié), action `panel` avec `panel: "rollerMore"`, gardée d'une fiche à l'autre (`kept()`), relue au démarrage (`useLibrary`).

### 66.3 Compteurs −/+

- Composant `Stepper` (`src/ui/components/Stepper.tsx`, `.step`) : bouton −, `NumberField` saisissable (toute valeur entière dans les bornes), bouton +. Pas de 5 pour le ND d'armure cible, 1 pour le reste. Groupe `role="group"` nommé par le libellé, boutons « {libellé} −{pas} » / « +{pas} ».
- Utilisé pour : ND d'armure cible (0 au moins), rang adverse (1 à 10), dégâts subis de « Rester concentré » (0 au moins), Augmentations, Augm. gratuites (0 au moins), Bonus fixe (sans minimum). Le ND des compétences garde son menu d'échelle ; sorts (augmentations d'incantation) et jets en opposition inchangés.
- Mobile : boutons de 44 px de large, champ de 42 px de haut (CSS « Lot 66 »).

### 66.4 Textes

`roller.more` : `title` « Plus d'options » / « More options », `label(attack)`, `tags.free(n)` « Augm. gratuites {n} » / « Free Raises {n} », `tags.flat(n)` « Bonus fixe {±n} » / « Flat bonus {±n} », `tags.emphasis(name)` « Spécialisation {nom} » / « Emphasis {name} », `tags.freeToTn` « Gratuites → ND » / « Free → TN ». `roller.stepper.minus` / `plus` (« {libellé} −{pas} »). Termes anglais alignés sur `en.ts` : « Free Raises », « Emphasis », « TN ».

### 66.5 Tests

- `tests/ui/roller-more.spec.tsx` : préférence (état initial, action `panel`, changement de fiche, relue et écrite) ; M1 attaque repliée (Bonus fixe et Spécialisation absents, Min · Moy. · Max · Réussite visibles, spécialisation d'office en étiquette) et compétence (Augmentations visible, gratuites repliées) ; M2 ouverture et suivi d'une action à l'autre ; M3 étiquettes ; M4 Frappe du duel ; M5 compteurs (ND cible +5, saisie 33, − désactivé à 0, Bonus fixe −2) ; compétence (menu d'échelle, Augmentations +1) ; rang adverse 1 à 10 ; M8 clavier ; M9 attaque sans Augm. libres, 1 gratuite + Augmentation des dégâts → ND 20, `opts.raises` à 0 repris de `rollSetups` ; M7 anglais.
- `tests/e2e/roller-more.spec.ts` : M6 bureau (lanceur replié ≤ 75 % de sa hauteur ouverte, préférence relue au rechargement), M8 clavier, M6 mobile 360 px (feuille de la première attaque sans défilement interne, bouton + de 44 px).
- Repris : `app.spec.tsx` (E13, spécialisation), `combat.spec.tsx` (L11, F8), `keep-roll.spec.tsx` (K8), `manual-roll.spec.tsx` (MR3, MR8), `modifiers.spec.tsx`, `schools.spec.tsx` (Akodo 5, E21, Shosuro), `i18n-en.spec.tsx` (G8) ; E2E `schools.spec.ts` (E21), `mobile.spec.ts` (M5 ouvre Plus d'options pour avoir de quoi défiler). Aide `tests/helpers/more.ts` (`openMore`).

### 66.6 Documentation

- `docs/GUIDE.md` et `docs/GUIDE-en.md`, § 6 : sceau 5 « Augm. gratuites », sceau 9 « Plus d'options », paragraphe « Moins de choix à l'écran ».
- Captures du guide `06-lanceur` (sceaux 5 et 9) et `06b-vrais-des` (cadrage à partir de « Ton jet aux vrais dés », le ND final détaillé étant replié), fr et en, clair et sombre ; `sizes.json`. Captures du README `combat.png` et `mobile.png`, fr et en.

### 66.7 Écarts

- Gratuites qui paient les manœuvres (66.1) : le handoff disait `calledRaises` inchangé, mais son cas M9 (1 gratuite + Augmentation des dégâts → ND 20) et le prototype demandent que les gratuites couvrent l'annonce. Retenu pour les attaques seulement ; les compétences gardent B10.
- M6 : la zone repliée de la fiche Bushi (bonus fixe, spécialisation, ligne à la main, ND final) ne fait que 30 % du lanceur ouvert ; le seuil de 60 % du handoff n'est pas atteignable sans replier les manœuvres. Le test vérifie ≤ 75 %, et la feuille mobile à 360 px sans défilement interne.
- Exception « pré-rempli par le Carnet » : les gratuites de la Concentration vont sur la Frappe, qui est une attaque ; Augm. gratuites y est déjà visible, aucune règle à part.
- Bonus de jet cochés d'office : en étiquette quand c'est replié, comme un bonus coché à la main (« rien ne disparaît en silence »).
- Note « dépasse ton Vide » et « augmentations annoncées » : restent dans le corps, au-dessus de Plus d'options (avertissements).
