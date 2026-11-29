## Annexe 65 — Lot 65 : pied de jet fixe, sans défilement (v2.37.0)

Troisième des quatre lots du handoff « lanceur repensé après une partie réelle » (`handoff-lots-63-66.md`, demande du 26/11/2026, prototype `reference/prototype-lanceur.html`). Mesure de départ (v2.34.0, Kakita Haruto, Attaque · Katana) : sur bureau 1280 × 800, **Lancer** à 1 050 px et le résultat à 1 300 px, sous le bas de l'écran ; sur mobile, il fallait fermer la feuille pour passer aux dégâts.

### 65.1 Pied de jet

- Bloc `.rollbar` collé en bas du lanceur (`position: sticky; bottom: 0`), dernier enfant du panneau, sur bureau comme sur mobile (`RollBar`, `src/ui/components/Roller.tsx`).
- Ligne principale (`.rb-main`) : **ND final** (`.rb-tn`, absent sans ND ; « Bats le total adverse » sur un jet en opposition, le champ « Total adverse » reste dans le corps), puis **Lancer {réserve}** (`.rb-go`) ; aux vrais dés, le champ **Total** et **Noter** (nom accessible « Noter le résultat ») sur les jets dont le total sert à la suite (annexe 62.2), sinon « Lance {réserve} aux vrais dés : le Carnet n'a pas besoin du total. ».
- Le bloc « Ton jet aux vrais dés » du corps ne garde que son titre et la liste « sert à la suite » (`aria-describedby` du champ), juste au-dessus du pied. La ligne Min · Moy. · Max · Réussite reste sous la réserve ; la ligne ND final détaillée reste dans le corps jusqu'au lot 66.
- Résultat (`.rb-out`, dans une région `aria-live="polite"`) après un jet de l'action affichée : verdict compact (`.verdict`, 20 px ; « Tu l'emportes 23 / 5 » sur un jet en opposition), dés en petit (`.minidice`, gardés `k`, explosés `x`, tirages en info-bulle), ligne de notes : « saisi à la main », Akodo R5, manœuvres perdues, dés pré-remplis sur les dégâts, marge à battre, bonus de Défense totale.
- Restent dans le corps, sous les options : augmentations à appliquer, manœuvres réussies, Feinte, Désarmement, marge (« tu aurais pu annoncer… »), sort lancé. « Derniers jets » : 5 lignes sur bureau, 3 sur mobile (CSS).
- **Enchaînements** (`.nexts`), qui choisissent l'action par `select` sans fermer la feuille mobile ; l'action reprend ses réglages (lot 64) :
  - attaque réussie (Akodo R5 compris) avec dégâts liés : « {Dégâts · arme} {réserve} → » (nom accessible « Enchaîner : {Dégâts · arme} »), réserve avec les dés pré-remplis ;
  - attaque ratée, ou réussie sans dégâts liés (Lutte), ou jet de dégâts lié à une attaque, en escarmouche : « {Attaque · arme} → » (« Deuxième attaque : … ») si l'attaque est une action simple (`isSimpleAttack`) et que moins de deux attaques ont été jouées ce round, puis **Fin du round** ;
  - rien sur les jets sans attaque (compétences, Défense totale, Initiative).
- `UiState.attacksThisRound` : +1 à chaque jet (lancé ou noté) d'une attaque hors correction d'un total noté ; remis à 0 par « Nouveau round », par une nouvelle Initiative, par « Nouvelle journée » et au changement de fiche.
- **Fin du round** = `newRound`. Sur bureau, le pied affiche « Round suivant : Vide en armure et Défense totale effacés. Choisis ta prochaine action. » à la place du verdict, jusqu'au jet suivant ; sur mobile, la feuille se ferme et un toast « Round suivant » s'affiche 1,8 s (`.toast`, `role="status"`, rendu par `Aid`). Le focus va au titre « Actions » de la liste.

### 65.2 Bureau : lanceur collant

- Au-dessus de 860 px, `.aid-side` est collant sous la barre d'état (`top: calc(var(--status-h) + 12px)`), lien « Mémento de combat » compris ; le lanceur défile en interne (`overflow-y: auto`, `overscroll-behavior: contain`).
- `--status-h` : hauteur de la barre d'état, posée sur `<html>` par `StatusBar` (`ResizeObserver`), 64 px par défaut.
- Hauteur maximale du lanceur recalculée au défilement et au redimensionnement (`Aid`) : place visible sous le haut du lanceur, moins 12 px, 240 px au moins. Le pied reste ainsi à l'écran avant que la page ait défilé.
- Changer d'action remet le défilement interne du lanceur en haut.

### 65.3 Mobile

- Plus d'appel à `scrollIntoView` après un lancer : le résultat apparaît dans le pied, déjà à l'écran. Plus aucun défilement automatique.
- Le bouton `.rollbtn` collant est remplacé par le pied, sur toute la largeur de la feuille (fond `--surface-2`, marge `env(safe-area-inset-bottom)`). Boutons d'enchaînement de 40 px de haut.
- Changer d'action (bouton d'enchaînement) remet la feuille en haut.

### 65.4 Textes

`roller.bar` : `tn` « ND final » / « Final TN », `note` « Noter » / « Record », `realOnly(pool)`, `next(label, pool)` et `nextLabel(label)` (« Enchaîner : … » / « Next: … »), `again(label)` et `againLabel(label)` (« Deuxième attaque : … » / « Second attack: … »), `endRound` « Fin du round » / « End of round », `roundDone`, `roundToast` « Round suivant » / « Next round ». Le bouton Noter garde « Noter le résultat » (`roller.manualRoll.note`) comme nom accessible.

### 65.5 Tests

- `tests/ui/roll-bar.spec.tsx` : pied (ND final, un seul Lancer, verdict compact, dés en petit) ; E4 attaque réussie avec 1 Augmentation des dégâts → « Dégâts · Katana 6g2 → », feuille mobile ouverte, 6g2 ; échec → Fin du round seule ; E4b dégâts d'une attaque en action complexe ; E4c Kakita R4 (action simple) : deuxième attaque une fois, « Nouveau round » remet le compteur, une correction ne compte pas ; E4d Fin du round sur bureau (Vide en armure effacé, message, focus sur « Actions »), sur mobile (feuille fermée, toast 1,8 s), absent en duel ; rien sur l'Initiative ; E5 `scrollIntoView` jamais appelé ; E6 vrais dés (Total et Noter dans le pied, Entrée, texte sur une compétence) ; E7 opposition ; E8 Min · Moy. · Max hors du pied.
- `tests/colors.spec.ts` E8 : encre, texte secondaire, réussite et échec sur `--surface` et `--surface-2` ≥ 4,5:1, dé explosé ≥ 3:1, deux thèmes.
- `tests/e2e/roll-bar.spec.ts` : E1 1280 × 800, Attaque · Katana puis dernière carte de la liste → Lancer et verdict à l'écran, page immobile ; E2 1024 × 700 : défilement interne, pied visible, retour en haut au changement d'action ; E3 et E4 à 360 et 390 px : verdict visible, Dégâts enchaînés sans fermer la feuille.
- Repris : `app.spec.tsx` (dé explosé), `library.spec.tsx`, `manual-roll.spec.tsx` (champ dans le pied, notes), `mobile.spec.ts` M5, `manual-roll.spec.ts` MR15 et MR16, `smoke.spec.ts`, `import-export.spec.ts`.

### 65.6 Documentation

- `docs/GUIDE.md` et `docs/GUIDE-en.md`, § 6 : paragraphe « Le pied de jet » (enchaînements, Fin du round, feuille mobile qui ne défile plus seule), sceau 8 sur « Dégâts · Katana → », Noter dans le pied.
- Captures du guide `06-lanceur` et `06b-vrais-des` refaites (fr, en, clair, sombre) ; `scripts/guide-shots.mjs` capture le lanceur du bureau entier, pied à sa place (hauteur maximale et positions collantes neutralisées pour la prise de vue). Les autres captures, qui ne changent qu'au rendu des polices près, sont gardées.
- Captures du README (`npm run screenshots`) : `combat.png` et `mobile.png`, où le pied apparaît.

### 65.7 Écarts

- Hauteur du lanceur sur bureau calculée en JS (65.2) : le `max-height: calc(100dvh - var(--status-h) - 24px)` du handoff laissait le pied sous l'écran tant que la page n'avait pas défilé (le lanceur commence sous les onglets) et ne comptait pas le lien Mémento. La règle CSS reste en repli.
- Lutte réussie : aucun jet de Force n'existe dans les actions de l'escarmouche, donc pas de bouton d'enchaînement ; le pied propose Fin du round.
- Deuxième attaque et Fin du round : escarmouche seulement (le handoff ne le disait que pour Fin du round). Le bouton vers les dégâts reste en duel (Frappe → Dégâts).
- Dés en petit : les tirages d'un dé explosé passent en info-bulle (« 9 + 4 ») ; la spec v2.x les affichait sous le total.
- Manœuvres réussies dans le corps, perdues dans le pied : la ligne de notes n'en liste que les perdues, comme le handoff.
- Guide : la mobilité est décrite au § 6 (le § 7 du guide porte sur la magie).
- Pas de « réussite n % » sous le ND final du pied (présent sur le schéma du handoff) : la chance reste sur la ligne Min · Moy. · Max, comme demandé le 26/11.
