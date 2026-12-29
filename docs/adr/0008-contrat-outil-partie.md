---
status: accepted
date: 2026-12-14
type: grilling
depends_on: [0006-choix-stack]
---

# Contrat d'un Outil et de la Partie, et outils de 7WD

## Question

Comment un Outil sur mesure se branche sur l'app (enregistrement, lien avec les Extensions activées), comment la Partie est stockée localement et réinitialisée, et quels outils 7 Wonders Duel doit avoir (en partant des outils coûts et points de l'ancienne app) ?

## Answer

Décidé avec l'utilisateur le 2026-12-14. Règle transverse : **toute la nomenclature du code est en anglais**, URLs comprises (`/7-wonders-duel/rules/turn`). L'interface et le contenu restent en français. Les noms de code de chaque terme sont dans CONTEXT.md (Jeu → `Game`, Partie → `Session`, Outil → `Tool`, Joueur → `Player`…).

**Déclaration d'un Outil**
- Dans `game.ts` : `{ id, name /* libellé FR */, component, requires?: ExpansionId[] }`.
- Le code vit dans `games/<slug>/tools/`.
- Un Outil qui exige une Extension n'apparaît que si elle est active dans la Partie.

**Contrat `game-kit`**
- `useSession()` donne les Extensions et Variantes actives et les Joueurs de la Partie du jeu courant.
- `useSessionToolState(initial)` donne un état propre à l'Outil, persisté automatiquement dans la Partie. L'Outil ne connaît pas le stockage.

**Partie (`Session`)**
- Une Partie en cours **par Jeu**, stockée en localStorage via zustand `persist`.
- Demande `navigator.storage.persist()` au premier lancement.
- Contenu : Extensions, Variantes, Joueurs (saisis une fois, partagés par les Outils), état de chaque Outil.
- « Nouvelle partie » remet à zéro l'état des Outils. Elle garde les Extensions, les Variantes et les Joueurs.

**Outils 7 Wonders Duel** : on porte les deux outils de l'ancienne app.
- **Calculateur de points** : 10 catégories.
  - Lignes Dieux (Pantheon) et Politiciens (Agora) affichées selon les Extensions actives.
  - Noms issus des Joueurs de la Partie.
- **Calculateur de coûts** : production de chaque joueur, ressources à prix fixe, ressources voulues, pièces.

Corrections appliquées à [Modèle de contenu d'un Jeu](0007-modele-contenu.md) pour passer les noms en anglais.

## Révision du 2026-12-15

Précisions apportées en construisant la Partie (issue #9) :
- La déclaration d'un Outil porte aussi `version` : `{ id, name, version, component, requires? }`. Un état stocké sous une autre version est remis à l'état initial de l'Outil, comme prévu par [Stratégie de tests](0013-strategie-tests.md).
- Une Extension se déclare dans `game.ts` avec `{ id, name, color }` : `color` est le fond de son badge, dans l'en-tête du Jeu et sur ses Blocs.

## Révision du 2026-12-22

Précisions apportées en construisant les deux Outils de 7 Wonders Duel (issue #11) :
- Le `component` d'un Outil est chargé à la demande : `lazy(() => import("./tools/<id>.tsx"))`. Node exécute `game.ts` pour la configuration de Vite et ne sait pas charger un `.tsx`. L'onglet Outils fournit la frontière `Suspense`.
- L'onglet affiche un Outil à la fois, choisi par des pastilles et gardé dans l'URL (`/<jeu>/tools?tool=<id>`). Sans `tool`, ou avec un id inconnu ou masqué, c'est le premier Outil.
- Les noms des Joueurs se saisissent dans l'Outil Points et servent aussi dans Coûts.
- **Points** : avec Pantheon, les Grands Temples (5, 12 ou 21 points) prennent la place des Guildes, en plus de la ligne Divinités. La ligne « Politiciens » s'appelle « Sénat », le terme du Livret d'Agora : ce sont les points des Chambres contrôlées. Une ligne masquée ne compte pas, mais garde sa saisie.
- **Coûts** : l'Outil couvre le commerce, le prix fixe et les Décrets « −1 » d'Agora. Il ne couvre ni les productions au choix (cartes jaunes, Merveilles), ni les réductions de ressources (Architecture, Maçonnerie, autres Décrets) : on retire soi-même ces ressources de celles voulues, et l'Outil le rappelle.

## Révision du 2026-12-29

Précision apportée en ajoutant Agora à 7 Wonders Duel (issue #52) :
- **Coûts** : l'Outil couvre aussi les quatre Décrets « Coût réduit » d'Agora (cartes jaunes, rouges et vertes, Merveilles), que la révision du 2026-12-22 laissait à retirer soi-même. Avec Agora, on choisit à chaque achat « Aucun », « Carte jaune, rouge ou verte » ou « Merveille ». L'Outil ignore le symbole qui fait payer le moins et l'affiche : une ressource, ou tout le coût en pièces d'une carte, jamais celui d'une Merveille. À égalité, il ignore la ressource. Les productions au choix, Architecture et Maçonnerie restent à retirer soi-même. L'état de l'Outil change de forme : sa `version` passe à 2.
