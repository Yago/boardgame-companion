---
status: accepted
date: 2026-12-14
type: prototype
depends_on: []
---

# Squelette d'onglets et navigation mobile

## Question

À quoi ressemble la navigation d'un Jeu sur mobile : quels onglets communs, comment basculer entre Synthèse et Règles complètes, où activer les Extensions de la Partie, où placer la recherche, la Vidéo de règles et les Outils, et comment rejoindre le Livret ?

## Answer

Variante retenue par l'utilisateur le 2026-12-14 : **A, « Onglets en bas »**.

Prototype (source primaire) sur la branche jetable `prototype/squelette-onglets` (commit a9b6d45), dans `apps/web/src/prototype/game-nav/`. Lancer `bun run dev` dans `apps/web`, puis ouvrir `?variant=A|B|C`.

- **Barre d'onglets en bas**, commune à tous les jeux : **Règles · Référence · Outils · Vidéo**.
- **Règles** : des Sections en pastilles défilantes (Mise en place · Tour de jeu · Fin & décompte). Un jeu peut ajouter des Sections.
- **Bascule globale Synthèse / Règles complètes** en haut des onglets Règles et Référence. On lit un seul niveau à la fois, et chaque Bloc existe dans les deux niveaux.
- **Référence** : symboles, types de cartes, jetons. La bascule de niveau s'y applique aussi.
- **Partie** : fenêtre ouverte depuis l'en-tête, avec l'activation des Extensions (et des Variantes) et l'accès au Livret complet.
  - L'en-tête affiche les badges des Extensions actives.
  - Les Blocs d'une Extension sont signalés par un badge de couleur.
- **Recherche** : icône dans l'en-tête, recherche en plein écran.
  - Chaque résultat indique son Onglet, son niveau (Synthèse ou Règles complètes) et son Extension éventuelle.
  - Choisir un résultat ouvre le bon onglet, au bon niveau, à la position du Bloc.
- **Vidéo** : lecteur intégré avec la liste des chapitres. Chaque Bloc porte un lien horodaté (▶ 1:35) qui ouvre l'onglet Vidéo au bon moment.
- **Livret** : renvoi « p. N » sur chaque Bloc, qui ouvre le lecteur PDF embarqué à la page voulue.
- **Outils** : un onglet qui liste les Outils du jeu.

Nouveaux termes dans CONTEXT.md : **Section** et **Bloc**. Onglet est redéfini comme les 4 entrées du bas.

Non tranché ici, laissé à d'autres tickets :
- Accueil et choix du jeu : dans le brouillard.
- Disposition interne d'un Outil : « Contrat d'un Outil et de la Partie ».
