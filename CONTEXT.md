# Boardgame Companion

Compagnon de table, en français, pour se remettre rapidement dans un jeu de plateau après une longue pause : règles consultables et recherchables, vidéos de règles, et outils utiles pendant ou à la fin d'une partie.

## Language

Le nom de code indique l'identifiant anglais utilisé dans le code. Les listes _Avoid_ portent sur le vocabulaire français.

### Contenu d'un jeu

**Jeu**:
Un jeu de plateau couvert par l'application, avec son contenu de règles, ses outils et ses extensions.
Code : `Game`
_Avoid_: Titre, boîte

**Couverture**:
L'illustration de la boîte d'un jeu, sans son titre ni son cadre, qui représente ce jeu dans l'application. Chaque jeu en a une seule.
Code : `Cover`
_Avoid_: Vignette, image de boîte, visuel

**Extension**:
Module officiel d'un jeu, activable ou non pour une partie, qui ajoute ou modifie des règles et des outils.
Code : `Expansion`
_Avoid_: Add-on, module, DLC

**Variante**:
Façon alternative de jouer avec le même matériel (ex. les modes de jeu de Gwent), choisie pour une partie comme une Extension, mais sans rien posséder en plus.
Code : `Variant`
_Avoid_: Mode de jeu, mode, règle optionnelle

**Synthèse**:
Version condensée des règles, pensée pour la reprise : le déroulé, les exceptions et le décompte qu'on oublie après une pause.
Code : `Summary`
_Avoid_: Résumé, aide-mémoire, cheat sheet

**Règles complètes**:
Retranscription intégrale et retravaillée du livret officiel, découpée en onglets, sans rien omettre.
Code : `FullRules`
_Avoid_: Règles détaillées, manuel

**Livret**:
Le PDF des règles correspondant à la boîte possédée, embarqué dans l'application comme référence de secours. C'est la copie de l'éditeur si elle existe, sinon la meilleure copie disponible, avec sa provenance.
Code : `Rulebook`
_Avoid_: PDF, notice

**Onglet**:
Une entrée de premier niveau d'un jeu : Règles, Référence, Outils, Vidéo. Le même squelette d'onglets est partagé par tous les jeux.
Code : `Tab`
_Avoid_: Page, chapitre

**Section**:
Une subdivision de l'onglet Règles. Tous les jeux partagent quatre sections communes, Aperçu, Mise en place, Tour de jeu, Fin & décompte, et chaque jeu peut en ajouter.
Code : `Section`
_Avoid_: Sous-onglet, chapitre, partie

**Bloc**:
Une unité de règle (ex. « Chaînage ») qui existe en deux niveaux, Synthèse et Règles complètes. Un bloc peut être apporté par une Extension ou une Variante, et renvoyer à un chapitre de la Vidéo de règles et à une page du Livret.
Code : `Block`
_Avoid_: Paragraphe, règle, article

**Fiche**:
Une entrée de l'onglet Référence (symbole, type de carte, jeton, Divinité…), avec un visuel et un texte dans chacun des deux niveaux. Une fiche peut renvoyer à une page du Livret.
Code : `ReferenceEntry`
_Avoid_: Entrée, carte, item

**Symbole**:
Un pictogramme du jeu, décrit par une Fiche et citable au fil du texte des règles.
Code : `Symbol`
_Avoid_: Icône, picto

**Vidéo de règles**:
Une vidéo externe qui explique un jeu (ex. Ludo Chrono), découpée en chapitres horodatés reliés aux onglets.
Code : `RulesVideo`
_Avoid_: Tuto, vidéo

### Pendant la partie

**Outil**:
Un utilitaire interactif propre à un jeu (calculateur de points, de coûts…), conçu sur mesure pour ce jeu.
Code : `Tool`
_Avoid_: Widget, utilitaire, helper

**Partie**:
Une occurrence en cours d'un jeu sur l'appareil, une seule par jeu : extensions et variantes activées, joueurs, état des outils. Elle est conservée localement pour la reprendre.
Code : `Session`
_Avoid_: Session, match

**Joueur**:
Une personne autour de la table, nommée une fois dans la Partie et reconnue par tous les Outils.
Code : `Player`
_Avoid_: Participant, utilisateur
