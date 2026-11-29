## Annexe 64 — Lot 64 : garder le dernier jet, Réinitialiser (v2.36.0)

Deuxième des quatre lots du handoff « lanceur repensé après une partie réelle » (`handoff-lots-63-66.md`, demande du 26/11/2026, prototype `reference/prototype-lanceur.html`). Entre deux jets, le lanceur remettait tout à zéro ; on rejoue pourtant souvent la même attaque, avec les mêmes augmentations, contre un ennemi au même ND.

### 64.1 Règle

- Choisir une action reprend **les réglages de son dernier jet**, ou de son dernier passage si on l'a quittée sans lancer. Une action jamais réglée part des valeurs par défaut. **Réinitialiser** les efface.
- Gardés, par action (`ui.rollSetups[actionId]`, type `RollSetup`) : ND de l'échelle (`opts.tn`, actions à ND fixe hors sorts), augmentations (`raises`), augmentations gratuites (`free`), bonus fixe (`flat`), spécialisation (`emphasis`, `emphasisName`), manœuvres et leurs variantes (`maneuvers`, `calledZone`, `quadruped`), bonus de jet et techniques cochés et leurs valeurs (`modifierToggles`, `techToggles`, `techInputs`), options de sort (`castRaises`, `spellElement`, `spellOptions`), tir sur cible au corps à corps et gratuites converties en ND (`meleeTarget`, `freeToTn`).
- Communs à toutes les actions : ND d'armure cible (`opts.targetTN`) et rang adverse en duel (`opts.opponentRank`), comme avant.
- Jamais gardés : dépenses de Vide (`voidPoint`, `voidSkill`, `voidSpend`), autre Anneau Agasha (`spellRing`), bonus de Centre, total adverse, dégâts subis (`damageTaken`) ; sur une action de dégâts, `extraRolled`, `disarm` et `flat`, qui viennent de l'attaque (`pendingDamage`). Les augmentations gratuites de la Concentration priment sur la Frappe.
- Durée : la session. Effacé au changement de fiche (`kept()` ne garde pas `rollSetups`) ; gardé par « Nouveau round », « Nouvelle journée », le changement de situation ou de type de combat.
- Options devenues impossibles (manœuvre retirée, bonus de jet supprimé, spécialisation effacée de la fiche) : ignorées à la reprise, sans message.

### 64.2 Mise en œuvre

- `src/ui/store/setup.ts` : `captureSetup` (réglages actuels), `rememberSetup` (action quittée), `defaultSetup` (valeurs par défaut de l'action, Concentration comprise), `restoreSetup` (reprise filtrée), `sameSetup`, `keptShown`, `resetAvailable`, `resetSetup`.
- `select()` : enregistre l'action quittée, part des valeurs par défaut, applique le dernier jet, puis les dégâts en attente et la Concentration. Re-choisir l'action affichée ne remet rien à zéro. `selectFirst()` (vue, situation, type de combat) enregistre aussi l'action quittée avant de la désélectionner.
- `rolled()` : enregistre les réglages du jet sous l'identifiant de l'action, lancé ou noté aux vrais dés.
- Action `resetRoll` : réglages de l'action choisie remis aux valeurs par défaut, entrée supprimée ; sur une attaque, ND d'armure cible à 20.
- `UiState.keptSetup` : réglages repris au choix de l'action quand ils diffèrent des valeurs par défaut.

### 64.3 Interface

- Ligne du titre (`.rtitle`) : nom de l'action à gauche ; à droite (`.rkeep`), l'étiquette **dernier jet** (`.tag`, info-bulle « Réglages repris du dernier jet de cette action ») tant que les réglages repris n'ont pas changé, puis **Réinitialiser** (`.resetbtn`, flèche circulaire, nom accessible « Réinitialiser les réglages de {action} »).
- Réinitialiser est désactivé quand tout est aux valeurs par défaut, ND cible compris sur une attaque. Après un clic, le bouton se désactive : le focus passe au titre `h2` (`tabIndex={-1}`).
- CSS : bloc « Lot 64 » de `styles.css`, repris du prototype ; bouton de 36 px de haut sur mobile.

### 64.4 Textes

`roller.keep` : `tag` « dernier jet » / « last roll », `title` « Réglages repris du dernier jet de cette action » / « Settings from this action's last roll », `reset` « Réinitialiser » / « Reset », `resetLabel(action)` « Réinitialiser les réglages de {action} » / « Reset the settings of {action} ».

### 64.5 Tests

- `tests/ui/keep-roll.spec.tsx` : K1 attaque réglée, Lancer, Dégâts, retour → réglages et étiquette repris, étiquette retirée au premier changement ; K2 re-cliquer la carte ; K3 ND cible commun ; K4 point de Vide jamais repris ; K5 dés de l'attaque prioritaires sur les dégâts ; K6 Réinitialiser (valeurs par défaut, ND 20, bouton désactivé, focus au titre) ; K7 « Nouveau round » garde, changement de fiche efface ; K8 compétence (ND, spécialisation), spécialisation effacée, sort (augmentations d'incantation reprises, Agasha jamais), manœuvre retirée ; K9 Concentration prioritaire sur la Frappe ; K10 anglais.
- `tests/ui/schools.spec.tsx` E18 : la technique cochée est reprise au retour sur l'attaque, Réinitialiser la décoche.

### 64.6 Documentation

- `docs/GUIDE.md` et `docs/GUIDE-en.md`, § 6 : paragraphe « D'un jet à l'autre » ; capture `06-lanceur` refaite avec une augmentation gratuite reprise, sceau 2 sur « dernier jet · Réinitialiser » (sept sceaux).
- Captures du README (`npm run screenshots`) : `combat.png` et `mobile.png`, où le bouton Réinitialiser apparaît. Les autres captures du guide, qui ne changent qu'au rendu des polices près, sont gardées telles quelles.
- `scripts/guide-shots.mjs` : `06-lanceur` lance l'attaque, passe par les dégâts et y revient ; le sceau de la bascule passe en haut à gauche pour ne pas couvrir l'étiquette.

### 64.7 Écarts

- `selectFirst()` enregistre l'action quittée : la spec ne le disait que pour `select()`, mais sans cela changer de situation perdait les réglages.
- ND de l'échelle gardé seulement pour les actions à ND fixe hors sorts : ailleurs (ND d'armure, opposition, sorts, dégâts), `opts.tn` ne sert pas.
- Étiquette « dernier jet » : réglages repris gardés dans `keptSetup` et comparés aux réglages courants, plutôt qu'un drapeau effacé par chaque action de réglage. Un bonus de jet remis dans son état de départ compte comme non modifié.
- Techniques d'école perdues : leurs cases gardées restent dans `techToggles` mais ne s'affichent plus et n'agissent pas.
- Capture `06-lanceur` : augmentation gratuite plutôt que ND cible 30, pour garder une attaque réussie sur la capture.
