# Journal des modifications

Toutes les évolutions notables du Carnet de Rokugan sont notées ici.

Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et le projet respecte le [versionnement sémantique](https://semver.org/lang/fr/). Le détail de chaque version est dans l'annexe correspondante de la spécification ([`HANDOFF.md`](HANDOFF.md), dossier `spec/annexes/`).

## [Non publié]

## [2.38.2] - 2026-12-16

### Modifié
- Le bouton Dés du Carnet passe juste au-dessus de Lancer, avec une ligne qui dit qui lance ; son fond suit celui du lanceur en thème sombre.

### Technique
- Tests : bouton dans le pied de jet, aligné à droite au-dessus de Lancer et de Noter (360, 390 et 1280 px), aide selon l'état, focus gardé après le clic, contrastes sur le fond de page.

### Documentation
- Guide : place du bouton Dés du Carnet ; captures du lanceur, de l'assistant et du README mises à jour.

## [2.38.1] - 2026-12-16

### Modifié
- La bascule FR | EN prend le dessin des onglets. Le choix des dés devient un bouton Dés du Carnet, allumé quand le Carnet lance les dés.

### Technique
- Icône de dé à six faces ; icône globe retirée.
- Tests : bouton Dés du Carnet (état, info-bulle, une ligne avec le contexte à 360 et 390 px), repère de la bascule de langue, contrastes sur le rail creusé.

### Documentation
- Guide : bouton Dés du Carnet ; captures du lanceur, de l'en-tête et du README mises à jour.

## [2.38.0] - 2026-11-29

### Modifié
- Lanceur : sur une attaque, Augm. gratuites remplace Augm. libres (les annonces passent par les manœuvres) ; réglages rares sous Plus d'options (mémorisé) ; compteurs −/+ pour le ND et les augmentations.
- Attaque : les augmentations gratuites paient d'abord les manœuvres annoncées, sans monter le ND.

### Technique
- Composant `Stepper` (compteur −/+) ; préférence `rollerMore`.
- Tests : Plus d'options (repli, étiquettes, préférence), compteurs, attaque sans Augm. libres, hauteur du lanceur replié (E2E bureau et 360 px).

### Documentation
- Guide : Augm. gratuites, Plus d'options et compteurs ; captures du lanceur et du README mises à jour.

## [2.37.0] - 2026-11-29

### Ajouté
- Après une attaque réussie, un bouton enchaîne directement sur les dégâts ; après les dégâts, Fin du round, ou une deuxième attaque si ton école en fait une action simple.

### Modifié
- Lanceur : ND final, Lancer et résultat restent en bas du lanceur, toujours à l'écran ; sur ordinateur le lanceur suit le défilement.
- Mobile : la feuille du lanceur ne défile plus seule après un jet.

### Technique
- Tests : pied de jet, enchaînements, compteur d'attaques du round, lanceur collant (E2E bureau et mobile), contrastes du pied.

### Documentation
- Guide : pied de jet et enchaînements ; captures du lanceur mises à jour.

## [2.36.0] - 2026-11-29

### Modifié
- Lanceur : chaque action reprend les réglages de son dernier jet ; bouton Réinitialiser.

### Technique
- Tests : réglages gardés par action, ND cible commun, Réinitialiser.

### Documentation
- Guide : paragraphe « D'un jet à l'autre » ; capture du lanceur mise à jour.

## [2.35.0] - 2026-11-28

### Modifié
- Le choix Dés : Carnet ou Vrais dés est en haut du lanceur ; le bouton Lanceur de dés quitte l'en-tête.

### Technique
- Tests : la bascule du lanceur remplace le bouton d'en-tête ; prototype des lots 63 à 66 dans `reference/`.

### Documentation
- Guide : bascule des dés dans le lanceur ; captures de la fiche et des vrais dés mises à jour.

## [2.34.0] - 2026-11-14

### Ajouté
- Lanceur de dés masqué : note le total de tes vrais dés pour l'Initiative, les attaques et la Défense totale ; le Carnet affiche ton Initiative, met à jour ton ND d'armure et pré-remplit les dégâts.

### Modifié
- Lanceur de dés masqué : les derniers jets restent affichés ; un total noté à la main y porte « ✎ ».

### Documentation
- Guide : « Ton jet aux vrais dés », avec une capture annotée.

## [2.33.0] - 2026-11-14

### Modifié
- Assistant L5R : le panneau Posture est réduit au menu, aux modificateurs de la posture et au ND d'armure, et Dépenser du Vide est replié ; une flèche les ouvre, réglage mémorisé. Les cases cochées restent visibles dans l'en-tête.

### Documentation
- Guide : Posture et Dépenser du Vide repliables ; captures de l'Assistant et de l'Escarmouche mises à jour.

## [2.32.5] - 2026-11-12

### Modifié
- Bibliothèque : les boutons Depuis une photo… et Ouvrir la Forge ont le même fond plein que Nouvelle fiche.

### Corrigé
- Étiquette « mémorisé » des sorts : elle retrouve ses marges intérieures (une règle du mémo de règles les annulait).

### Retiré
- La pastille Règles L5R 4e du pied de page et son mémo.

### Documentation
- Guide : le pied de page ne mentionne plus la pastille Règles L5R 4e ; captures de l'écran d'accueil et des sorts mises à jour.

## [2.32.4] - 2026-11-08

### Documentation
- Le guide existe en anglais (`docs/GUIDE-en.md`), avec ses illustrations en anglais. Le README anglais pointe vers lui.
- Les illustrations du guide sont plus petites et recadrées : le guide est deux fois plus court à faire défiler. Elles suivent le thème clair ou sombre de GitHub.

### Modifié
- En anglais, les liens « Guide », « Read the guide » et « User guide » ouvrent le guide anglais.

### Corrigé
- Lanceur d'attaque en anglais : le champ des augmentations annoncées s'appelle « Extra Raises », et non plus « Free Raises » comme le champ des augmentations gratuites.

### Technique
- `npm run guide-shots` produit les captures en clair et en sombre, et en anglais avec `-- en`.
- Nouveau contrôle `check-guides` dans `npm run lint` : parité des deux guides, liens, ancres et images.

## [2.32.3] - 2026-11-07

### Modifié
- Le choix de la langue devient une bascule FR | EN en haut à droite de l'en-tête, séparée des boutons d'action. Sur téléphone, elle se place au bout de la rangée de boutons.

### Documentation
- Guide et captures mis à jour pour la nouvelle bascule de langue.

## [2.32.2] - 2026-11-06

### Documentation
- Le README est de nouveau en français par défaut ; la version anglaise est dans `README-en.md`.
- Guide d'utilisation réorganisé : « Le Carnet en 5 minutes » en tête, une section par tâche, le détail des règles replié, toute la magie dans une section Shugenja.
- Le guide prend l'allure d'un rouleau de Rokugan : illustrations sur papier washi, sceaux numérotés en kanji expliqués sous chaque image, titres et épigraphes dans l'esprit de l'Empire d'émeraude.

### Technique
- Script `npm run guide-shots` : captures annotées du guide, générées depuis le build (hors CI).

## [2.32.1] - 2026-11-06

### Corrigé
- Le formulaire **Contact** est actif : la clé Web3Forms est renseignée.

## [2.32.0] - 2026-11-06

### Ajouté
- **Contacter l'auteur** : le bouton **Contact** du pied de page ouvre un formulaire de message privé (nom, email facultatifs, sujet, message), envoyé par mail via Web3Forms. Aucune adresse mail dans le Carnet, aucune donnée de fiche envoyée. Les bugs restent sur les Issues GitHub, lien sous le bouton Envoyer.
- Validation avant l'envoi, compteur de caractères, message conservé en cas d'échec ou de fermeture de la fenêtre, envoi impossible hors ligne.

### Modifié
- Fenêtres d'import : le focus reste dans la fenêtre et revient au bouton d'origine à la fermeture.

### Technique
- Anti-spam côté client : case piège, 3 s minimum après l'ouverture, 60 s entre deux envois. Formulaire désactivé tant que la clé Web3Forms vaut « A_REMPLACER ».

### Documentation
- Section « Contact / Feedback » dans les deux README ; procédure de la clé Web3Forms dans l'annexe 56.

## [2.31.1] - 2026-11-06

### Documentation
- Le README est désormais en anglais ; la version française est dans `README-fr.md`.
- Les deux README signalent l'interface en français et en anglais.
- Liens de comparaison des versions 2.31.0 et 2.31.1 en fin de journal.

## [2.31.0] - 2026-11-06

### Ajouté
- Les 40 écoles, leurs techniques, les maîtrises et la table de bataille sont traduites en anglais.
- Modèles de fiche en anglais dans la Bibliothèque.

### Modifié
- En anglais, choisir une école écrit son nom anglais dans la fiche.
- Un sort saisi avec un mot-clé anglais (Craft, Defense…) reçoit l'augmentation gratuite de l'école.

### Technique
- Les textes anglais des catalogues sont une surcouche des données françaises : un texte absent s'affiche en français.

## [2.30.1] - 2026-11-06

### Sécurité
- Outils de développement : `minimatch`, utilisé par ESLint, passe de 10.2.6 à 11.0.5 (déni de service, GHSA-g3hv-75wg-m249). L'application elle-même n'est pas concernée.

## [2.30.0] - 2026-11-06

### Ajouté
- Règles en anglais : anneaux, blessures, ND, postures, manœuvres et explications de l'Assistant suivent la langue choisie.
- **Une fiche saisie en anglais fonctionne comme une fiche française** : techniques d'école et maîtrises reconnaissent les noms anglais des compétences (Stealth, Courtier, Perform…), des spécialisations et des mots-clés d'arme.

### Modifié
- En anglais, une nouvelle fiche s'appelle « New samurai » et l'armure choisie dans la liste du livre prend son nom anglais.

### Technique
- Le moteur renvoie des codes plutôt que des phrases ; l'interface les met en forme dans la langue choisie. Table complète des compétences de la 4e, en français et en anglais.

## [2.29.0] - 2026-11-06

### Ajouté
- **Interface en anglais.** Le Carnet s'affiche dans la langue du navigateur ; le bouton **FR/EN** de l'en-tête permet de changer. Les fiches ne sont pas modifiées.
- En anglais : réserves en notation `XkY`, distances en pieds. Le grimoire du portail reste en français.

### Technique
- `npm run screenshots -- en` produit les captures anglaises dans `docs/img/en/`.

## [2.28.5] - 2026-11-05

### Technique
- Tous les textes de l'interface sont regroupés dans un dictionnaire. Rien ne change à l'écran.
- CI : un seul run par PR (plus de doublon sur les branches de lot) et 20 minutes au plus par run.

## [2.28.4] - 2026-11-05

### Technique
- Les textes de l'interface commencent à être regroupés dans un dictionnaire, en préparation de la version anglaise. Rien ne change à l'écran.

## [2.28.3] - 2026-11-05

### Technique
- L'état de l'application est découpé par domaine. Rien ne change à l'écran.

## [2.28.2] - 2026-11-04

### Technique
- La fiche est découpée en un fichier par bloc. Rien ne change à l'écran.

## [2.28.1] - 2026-11-04

### Technique
- Les tests sont rangés par fonctionnalité.

## [2.28.0] - 2026-11-04

### Ajouté
- Assistant L5R : le bouton **i** à côté du titre Actions masque les explications des actions, pour les joueurs habitués. Seule l'action choisie garde la sienne. Réglage mémorisé sur l'appareil.

### Technique
- Publication : une ancienne version publiée en retard ne devient plus la « dernière release » à télécharger.
- Tests de la vue compacte : interface, préférence, et de bout en bout à 1280 et 390 px.

### Documentation
- Guide : « Masquer les explications des actions ».

## [2.27.3] - 2026-11-03

### Corrigé
- Barre d'état : les niveaux de blessure ne sont plus coupés (Égrat., Grav., HdC). Le nom complet s'affiche au survol.

### Modifié
- Sur un écran moyen (tablette, petit portable), la piste des blessures prend sa propre ligne au-dessus des tuiles.

### Technique
- Les lecteurs d'écran annoncent le nom complet de chaque niveau de la piste.
- Test de bout en bout de la piste sous Chromium et WebKit, de 700 à 1280 px.

## [2.27.2] - 2026-11-03

### Documentation
- La spécification est découpée en fichiers par section (dossier `spec/`) ; `HANDOFF.md` devient un index.

## [2.27.1] - 2026-11-02

### Modifié
- Sur ordinateur, les étapes de chaque façon de commencer s'affichent en liste, comme sur mobile : plus lisibles.
- Nouvel ordre des façons de commencer : fiche papier, Forge, fiche vierge.

## [2.27.0] - 2026-11-02

### Ajouté
- Importer un personnage depuis une fiche papier : le Carnet fournit un prompt, ton IA lit tes photos, tu colles sa réponse et tu vérifies avant d'importer.

## [2.26.2] - 2026-11-02

### Modifié
- Le rappel des règles ne s'affiche plus en bas de chaque écran : il se déplie depuis **Règles L5R 4e**, dans le pied de page.

## [2.26.1] - 2026-11-02

### Modifié
- Installé sur l'écran d'accueil, le Carnet s'appelle désormais « Carnet L5R ».

## [2.26.0] - 2026-11-02

### Modifié
- La Forge du portail est compatible : son export JSON s'importe dans le Carnet avec **Importer un JSON**. Fin de la pastille « JSON pas encore compatible ».

## [2.25.2] - 2026-11-01

### Modifié
- Le Carnet se trouve mieux dans les moteurs de recherche : titre, description, plan du site et courte présentation en bas de l'adresse web.
- Nouvelle image d'aperçu quand on partage l'adresse.

## [2.25.1] - 2026-11-01

### Modifié
- Le portail s'appelle désormais **Les chroniques de Rokugan** et n'est plus présenté comme le site de ta campagne.

## [2.25.0] - 2026-10-31

### Modifié
- L'onglet **Aide de jeu** s'appelle désormais **Assistant L5R** (« Assistant » dans la barre du bas sur mobile). Rien d'autre ne change : situations, jets et fiches restent les mêmes.

## [2.24.1] - 2026-10-31

### Ajouté
- L'adresse web compte les visites avec GoatCounter, sans cookie. Tes fiches et le nom de tes personnages ne sont jamais envoyés, et le fichier `carnet-l5r.html` ne compte rien (voir [Confidentialité](README.md#confidentialité)).

## [2.24.0] - 2026-10-31

### Ajouté
- Le Carnet s'installe comme une application et s'ouvre hors ligne depuis son adresse web.

## [2.23.2] - 2026-10-31

### Modifié
- Menu Ressources : le portail apparaît sous son nom, **L'Empire d'Émeraude** (« Portail de campagne · Clans, règles, aides de jeu »).

## [2.23.1] - 2026-10-31

### Modifié
- Aperçu du lien (titre, description, image) quand on partage l'adresse du Carnet.

## [2.23.0] - 2026-10-31

### Ajouté
- Rouleaux & invocations, en Edit : **autocomplétion du nom** d'un sort depuis le grimoire chargé. Dès deux lettres, jusqu'à huit sorts proposés (nom français ou anglais, élément, maîtrise, ND, mots-clés) ; ↑ ↓, Entrée ou clic remplit le sort, Échap ferme. L'effet et « Mémorisé » ne changent jamais, et un nom absent du grimoire reste accepté.
- Avant de remplacer des valeurs déjà saisies, une confirmation les liste : **Remplacer**, **Compléter les vides** ou **Annuler**.
- Sans grimoire chargé, une ligne « charger le grimoire » sous le nom de chaque sort, sans ouvrir le panneau.

### Modifié
- Éditeur de sort : Nom, Élément et Maîtrise sur leur propre ligne.

## [2.22.0] - 2026-10-30

### Ajouté
- Rouleaux & invocations, en Edit : **Ajouter depuis le grimoire**. Sur ton clic, le Carnet télécharge la liste des sorts du grimoire de la campagne (environ 110 Ko, rien n'est envoyé) et la garde dans le navigateur, disponible hors ligne. Recherche par nom français ou anglais, filtre par élément, ajout au clavier ou à la souris : nom, élément, maîtrise, portée, zone, durée, mots-clés et augmentations sont remplis ; l'effet et « Mémorisé » restent à toi. Le fichier est lu comme du texte, jamais exécuté, et les sorts de Mahō et de Kihō ne sont jamais chargés.
- État du grimoire à droite des boutons (date, nombre de sorts, **Actualiser**, ou grimoire injoignable).

### Modifié
- **Ajouter les sorts universels** remplit Sentir, Communier et Invoquer depuis le grimoire quand il est chargé.

## [2.21.4] - 2026-10-30

### Modifié
- Liens des sorts : le grimoire s'ouvre filtré sur l'élément du sort (« Sentir » ou « Invoquer » n'y donnent plus qu'un résultat).

## [2.21.3] - 2026-10-30

### Sécurité
- Outil de captures du README : `sharp` passe de 0.33.5 à 0.35.5 (failles de libvips, libheif et librsvg). L'application elle-même n'est pas concernée.

## [2.21.2] - 2026-10-30

### Modifié
- Accueil : Fiche vierge proposée en premier ; la Forge indique que son export JSON n'est pas encore compatible. Pastille « JSON pas encore compatible » sur la Forge (Bibliothèque vide, carte « Un nouveau personnage ? », menu Ressources), avec la marche à suivre en attendant : créer le personnage sur la Forge, puis le recopier dans une fiche vierge. Les liens vers la Forge restent en place.

## [2.21.1] - 2026-10-30

### Corrigé
- Safari (et Firefox) : les menus déroulants riches (Techniques d'école, Anneau, Posture, Vide, Bonus de jet) affichaient tout le contenu des options collé bout à bout. En liste native, chaque option montre maintenant un libellé simple : nom, puis classe pour les écoles, kanji puis nom pour les Anneaux. La description de la posture et du Vide reste affichée sous le sélecteur.
- Safari : le champ fermé des sélecteurs perd l'habillage système et s'aligne sur les autres champs (hauteur 40 px, fond, chevron aux couleurs du thème).

## [2.21.0] - 2026-10-30

### Ajouté
- Menu **Ressources** : section « Le Carnet » avec la version et quatre liens vers le dépôt : guide d'utilisation, nouveautés, signaler un problème, page du projet.
- Pied de page sur tous les écrans : nom, version (lien vers les nouveautés), puis Guide, Signaler un bug et Projet. Sur mobile, les liens passent sous le nom, au-dessus de la barre d'onglets.
- Bibliothèque vide : lien « Première visite ? Lire le guide » sous les deux options de départ.

Simples liens ouverts dans un nouvel onglet : le Carnet ne fait toujours aucune requête réseau.

## [2.20.2] - 2026-10-30

### Modifié
- Documentation : README raccourci avec captures, guide détaillé dans docs/GUIDE.md, crédits dans docs/CREDITS.md.

## [2.20.1] - 2026-10-30

### Corrigé
- Bibliothèque vide : les deux options (Forger sur le portail, Fiche vierge) alignent leurs étapes et leurs boutons ; les six cases d'étapes ont la même taille, même quand une description passe sur deux lignes.

## [2.20.0] - 2026-10-30

### Ajouté
- Le nom du clan, dans l'en-tête, ouvre la page du clan sur le portail de la campagne (8 Grands Clans).
- Bloc Rouleaux & invocations : lien « Grimoire » dans le titre et, pour chaque sort, un lien qui ouvre le grimoire du portail avec le nom du sort en recherche.
- Aide de jeu : encadré de liens vers le portail, au-dessus du lanceur (sous les actions sur mobile) : Mémento de combat en Combat ; Étiquette & coutumes et Bushido & honneur en Cour.

## [2.19.0] - 2026-10-30

### Ajouté
- Bouton **Ressources** dans l'en-tête, sur tous les écrans : liens vers le portail de la campagne (portail, page du clan de la fiche, Forge de personnage, Grimoire, Mémento de combat, Bushido & honneur, Étiquette & coutumes). Menu déroulant sur bureau, panneau glissant depuis le bas sur mobile. Simples liens ouverts dans un nouvel onglet : aucune requête réseau.
- Bibliothèque vide : deux façons de commencer, **Forger sur le portail** ou **Fiche vierge**, chacune en trois étapes ; lien « Découvrir la campagne ».
- Cartes **Modèles de personnage** (type, nom, clan et Rang lus dans la fiche) : **Utiliser** crée et ouvre une fiche, **JSON** télécharge le fichier.
- Bibliothèque avec fiches : carte « Un nouveau personnage ? » sous la liste (Forge, fiche vierge, modèles).

### Modifié
- Le bouton « Nouvelle fiche » quitte l'en-tête de la liste pour la carte « Un nouveau personnage ? ».
- « Créer mon personnage » devient « Nouvelle fiche vierge » ; la ligne « Modèles de fiche (JSON) » est remplacée par les cartes de modèles.

## [2.18.0] - 2026-10-30

### Ajouté
- Points d'Insight calculés dans le bloc Identité : Anneaux × 10 plus les rangs de compétence, avec le Rang d'Insight correspondant (`125 · Rang 1`).
- Champ facultatif « Bonus d'Insight (MJ) » (`insightBonus` dans le JSON) pour les points accordés hors calcul.
- Étiquette d'avertissement quand le Rang d'Insight saisi diffère du calcul ; le rang saisi reste celui de tous les calculs.

## [2.17.0] - 2026-10-30

### Ajouté
- Modèles de fiche **shugenja** (Tamori) et **courtisan** (Doji) dans la Bibliothèque, à côté du modèle bushi.
- Modèles de bonus de jet par source (avantage, désavantage, technique, autre) : des formes d'effet sans nom, à compléter.

### Modifié
- Le lanceur de dés est affiché par défaut ; un joueur qui l'avait masqué le retrouve affiché une fois.
- Panneau « Dépenser du Vide » en menu déroulant, comme le panneau Posture : choisir une dépense ne dépense rien, un bouton la confirme ou l'annule.
- En escarmouche, les sorts d'un shugenja passent avant les attaques (groupes « Sorts » puis « Attaques »).
- Bloc Armes en modification : une carte par arme, champs lisibles en entier sur mobile ; « Force de l'arc » pour les armes à distance seulement.
- Bloc Identité : valeurs au même corps que les autres blocs, Initiative à la couleur des réserves.
- Bouton « + Technique / kata » (les sorts ont leur bloc).

### Corrigé
- Min et Moy. centrés verticalement à côté de Max dans le lanceur, même avec l'étiquette « 9+ ».

### Retiré
- Catalogue nommé des bonus de jet (Force de la Terre, Aspect dérangeant, Seuil de douleur bas) ; les bonus déjà créés restent dans les fiches.
- Champ « Dés lancés ± » du lanceur ; les augmentations de dégâts de l'attaque s'affichent en étiquette.

## [2.16.0] - 2026-10-30

### Modifié
- Listes déroulantes stylées dans les navigateurs qui le permettent (Chrome, Edge, Chrome Android) : menu surélevé aux couleurs du thème, option choisie à la couleur du clan. Ailleurs, la liste native reste.
- Choix d'un Anneau (affinité, élément d'un sort, Anneau du jet) avec le kanji dans un ensō à la couleur de l'Anneau, et ses Traits.
- Techniques d'école groupées par clan, avec la classe et la technique de rang 1 de chaque école.
- Panneau Posture : un menu déroulant remplace les boutons ; chaque posture montre ses effets en étiquettes et sa description, et celle de la posture choisie reste affichée sous le menu. Le bouton « i » du panneau disparaît.

## [2.15.0] - 2026-10-30

### Modifié
- Bloc Anneaux de la fiche à l'encre et au pinceau : liseré en coup de pinceau, valeur de l'Anneau dans un ensō, kanji de l'Anneau en filigrane (土 水 火 風 空), à la couleur de chaque Anneau dans les deux thèmes.

## [2.14.0] - 2026-10-30

### Modifié
- Couleurs en jetons : fond sombre réchauffé (anthracite chaud), surfaces surélevées (`--surface-2`) pour le lanceur mobile, l'import et les éditeurs de la barre d'état.
- Accent de clan lisible : tout texte en couleur de clan utilise une teinte assombrie (clair) ou éclaircie (sombre), au moins 4,5:1 pour les onze accents.
- Couleurs d'état indépendantes du clan : danger (blessure, erreur), réussite et avertissement (augmentations au-delà du Vide, conflit de fichier lié). Un personnage Scorpion indemne n'a plus l'air blessé.
- Les boutons pleins à la couleur du clan portent un texte lisible dans les deux thèmes.

### Ajouté
- Android : barre de Chrome à la couleur du thème, contrôles natifs assortis, aucun flash du mauvais thème au chargement.
- Tests de contraste et lint des couleurs littérales (N1 à N12).

## [2.13.3] - 2026-10-30

### Corrigé
- Valeurs de dégâts toujours affichées en `XgY` (fiche, aide de jeu, lanceur), même saisies ou stockées en `XkY` ; catalogue d'armes livré en `g`.
- Suppression depuis le bloc Identité : même confirmation que dans la Bibliothèque (« Supprimer définitivement », « Annuler »).
- En consultation, les boutons sans effet (« Réussi » / « Raté » d'un sort, « Réussi » de la méditation) ne sont plus affichés.
- « Rang d'Insight » remplace « Rang (Insight) » dans le bloc Identité.

## [2.13.2] - 2026-10-29

### Ajouté
- Fichiers du dépôt : licence MIT, guide de contribution, code de conduite, politique de sécurité, ce journal.
- Modèles d'issue (bug, règle à vérifier, idée) et de PR, mises à jour Dependabot mensuelles, `.editorconfig`.
- Badges CI, release et licence dans le README ; section « Contribuer ».

## [2.13.1] - 2026-10-28

### Modifié
- Le bouton Bibliothèque reste affiché à côté du sceau.

## [2.13.0] - 2026-10-28

### Ajouté
- Nom de l'outil dans l'en-tête : sceau 帳 qui ouvre la Bibliothèque, surtitre.
- Titre d'onglet qui suit la fiche ouverte, favicon.

## [2.12.0] - 2026-10-28

### Ajouté
- Emplacements de sorts par élément dans la barre d'état.
- Sorts utilisables en combat.

## [2.11.0] - 2026-10-28

### Ajouté
- Situation Magie et lanceur de sort.

## [2.10.0] - 2026-10-28

### Ajouté
- Écoles de shugenja et leurs techniques.

## [2.9.0] - 2026-10-28

### Ajouté
- Bloc Rouleaux & invocations sur la fiche.

## [2.8.0] - 2026-10-25

### Ajouté
- Bloc Armure sur la fiche.

### Modifié
- Retouches d'interface.

## [2.7.0] - 2026-10-25

### Ajouté
- Bataille de masse.

## [2.6.0] - 2026-10-25

### Modifié
- Vocabulaire aligné sur l'édition française du livre.

## [2.5.0] - 2026-10-25

### Ajouté
- Récupération : « Nouvelle journée », Méditation, multiplicateur de blessures.

## [2.4.0] - 2026-10-25

### Ajouté
- Maîtrises de compétence.
- Catalogue d'armures.

## [2.3.0] - 2026-10-25

### Ajouté
- Combat complet : posture Centre, restrictions de posture, Vide en combat, encaissement des dégâts.

## [2.2.0] - 2026-10-24

### Corrigé
- Règles vérifiées sur le livre (Feinte, Centre, Vide, duel, catalogue d'armes, maîtrises de compétences martiales).

### Modifié
- Retouches d'interface.

## [2.1.2] - 2026-10-24

### Modifié
- Statistiques deviennent une vue à part.
- Les quatre onglets de situation tiennent sur une ligne à 360 px.

## [2.1.1] - 2026-10-24

### Ajouté
- Carte « Nouveau round » entre l'Initiative et la Posture.

### Corrigé
- Test du fichier lié rendu robuste.

## [2.1.0] - 2026-10-24

### Ajouté
- Techniques des courtisans et de Shosuro (12 écoles).
- Situation Cour, spécialisation choisie au lanceur.

## [2.0.0] - 2026-10-21

### Ajouté
- Techniques d'école bushi (14 écoles) : effets automatiques et à cocher, mots-clés d'arme, rappels.

### Modifié
- Format de fiche v2, avec migration automatique des fiches v1.

## [1.1.0] - 2026-10-20

### Ajouté
- Règle des dix dés du livre, maîtrise au rang 7.
- Détails repliables « i », éditeur d'armure depuis la barre d'état, option « Lanceur de dés ».

### Modifié
- Boutons d'en-tête en icônes sur mobile.

## [1.0.0] - 2026-10-18

### Ajouté
- Fiche de personnage et aide aux jets Roll & Keep par situation, bureau et mobile.
- Bibliothèque locale (IndexedDB), import et export JSON avec fusion, fichier lié.
- Bonus de jet : techniques, avantages et désavantages.
- Publication sur GitHub Pages et en release (fichier HTML unique).

[Non publié]: https://github.com/nelsio/carnet-l5r/compare/v2.32.4...HEAD
[2.32.4]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.32.4
[2.32.3]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.32.3
[2.32.2]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.32.2
[2.32.1]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.32.1
[2.32.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.32.0
[2.31.1]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.31.1
[2.31.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.31.0
[2.30.1]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.30.1
[2.30.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.30.0
[2.29.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.29.0
[2.28.5]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.28.5
[2.28.4]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.28.4
[2.28.3]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.28.3
[2.28.2]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.28.2
[2.28.1]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.28.1
[2.28.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.28.0
[2.27.3]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.27.3
[2.27.2]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.27.2
[2.27.1]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.27.1
[2.27.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.27.0
[2.26.2]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.26.2
[2.26.1]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.26.1
[2.26.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.26.0
[2.25.2]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.25.2
[2.25.1]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.25.1
[2.25.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.25.0
[2.24.1]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.24.1
[2.24.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.24.0
[2.23.2]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.23.2
[2.23.1]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.23.1
[2.23.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.23.0
[2.22.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.22.0
[2.21.4]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.21.4
[2.21.3]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.21.3
[2.21.2]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.21.2
[2.21.1]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.21.1
[2.21.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.21.0
[2.20.2]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.20.2
[2.20.1]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.20.1
[2.20.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.20.0
[2.19.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.19.0
[2.18.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.18.0
[2.17.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.17.0
[2.16.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.16.0
[2.15.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.15.0
[2.14.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.14.0
[2.13.3]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.13.3
[2.13.2]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.13.2
[2.13.1]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.13.1
[2.13.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.13.0
[2.12.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.12.0
[2.11.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.11.0
[2.10.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.10.0
[2.9.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.9.0
[2.8.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.8.0
[2.7.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.7.0
[2.6.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.6.0
[2.5.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.5.0
[2.4.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.4.0
[2.3.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.3.0
[2.2.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.2.0
[2.1.2]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.1.2
[2.1.1]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.1.1
[2.1.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.1.0
[2.0.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v2.0.0
[1.1.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v1.1.0
[1.0.0]: https://github.com/nelsio/carnet-l5r/releases/tag/v1.0.0
