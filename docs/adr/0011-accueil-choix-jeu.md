---
status: accepted
date: 2026-12-14
type: prototype
depends_on: []
---

# Accueil et choix du jeu

## Question

À quoi ressemble l'écran d'accueil sur mobile : comment choisir un Jeu parmi la bibliothèque, comment reprendre une Partie en cours (une par Jeu), et comment on passe de l'accueil à la navigation d'un Jeu (variante A de [Squelette d'onglets et navigation mobile](0005-squelette-onglets.md)) ?

## Answer

Variante retenue par l'utilisateur le 2026-12-14 : **A, « Liste + parties en cours »**.

Prototype (source primaire) sur la branche jetable `prototype/accueil` (commit 5705e67, partie de `prototype/squelette-onglets`), dans `apps/web/src/prototype/home/`. Lancer `bun run dev` dans `apps/web`, puis ouvrir `?variant=A|B|C`.

- **Accueil = écran de lancement**, titré « Mes jeux ». L'app ne rouvre pas automatiquement le dernier jeu.
- **Bandeau « Parties en cours »** en tête : une carte défilante par Jeu qui a une Partie en cours.
  - Contenu de la carte : couverture, nom, Joueurs, date de dernière activité, Extensions et Variantes actives, action « Reprendre ».
  - Le bandeau est masqué quand aucune Partie n'est en cours, ou pendant un filtrage.
- **Bibliothèque** : liste de tous les Jeux.
  - Chaque ligne : vignette, nom, nombre de joueurs et durée, badge « EN COURS » s'il y a une Partie.
  - Champ de filtre par nom, collant en haut au défilement.
- **Passage vers un Jeu** : un tap ouvre la navigation de la variante A ([Squelette d'onglets et navigation mobile](0005-squelette-onglets.md)), à l'onglet Règles. Une flèche ← dans l'en-tête du Jeu ramène à l'accueil.
- **Ce que ça implique pour le modèle** :
  - le manifeste `game.ts` déclare une couverture ou vignette, le nombre de joueurs et la durée ;
  - la Partie enregistre sa date de dernière activité.
  - Le visuel de la couverture (illustration ou dégradé) relève de [Identité visuelle](0012-identite-visuelle.md).

> Précisé le 2026-12-23 (issue #41) : la liste à vignettes de la bibliothèque devient une suite de grandes cartes carrées, une par Jeu, avec la Couverture en fond et le nom, le nombre de joueurs et la durée par-dessus. Le filtre par nom ne change pas.
