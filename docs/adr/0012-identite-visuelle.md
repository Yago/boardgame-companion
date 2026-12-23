---
status: accepted
date: 2026-12-14
type: prototype
depends_on: []
---

# Identité visuelle

## Question

Quelle identité visuelle pour l'app (typographie, couleurs, densité, mode sombre pour jouer le soir), et chaque Jeu a-t-il une déclinaison propre (couleur, illustration de couverture) déclarée dans son `game.ts` ?

## Answer

Direction **C « Étagère »**, d'après le langage visuel d'Overboard, avec l'**accent orange**. Cinq directions ont été prototypées (Databank, Codex, Étagère, Conte, Archive), puis C a été décliné en vert, bleu et cyan : l'orange est retenu.

- **Palette** : fond crème chaud `#fffbf2`, texte brun chocolat `#4a2717`, accent orange `#f2650f` et sa version pâle `#ffe8d6` pour les fonds d'éléments actifs. Bordures `#efe4d2`.
- **Typographie** : grotesque ronde et grasse (Figtree dans le prototype), titres en 800 avec un léger resserrement, pas de capitales forcées.
- **Formes** : cartes blanches très arrondies (≈1.25rem) à ombre douce brune ; pilules pour les boutons, la bascule Synthèse/Règles complètes (contrôle segmenté) et les Sections ; barre d'onglets flottante en pilule.
- **Accueil** : couvertures en portrait (format boîte), bouton « Reprendre » orange plein.
- **Déclinaison par Jeu** : chaque Jeu déclare une couleur (`accent`) dans son `game.ts`. Elle teinte l'en-tête plein de l'écran du Jeu (dégradé assombri, coins inférieurs arrondis) qui porte aussi un cartouche de chiffres clés (joueurs · durée · âge, à déclarer dans le manifeste). L'accent de l'app reste orange partout ailleurs. Une illustration de couverture par Jeu est attendue pour l'accueil (le prototype utilise un dégradé + initiales en repli).
- **Mode sombre** : une version sombre de C (même structure et même orange sur fond brun très foncé), au **choix manuel** dans l'app : Clair, Sombre ou Système. Le choix est une préférence de l'appareil, hors Partie.

Prototype (jetable, jamais fusionné) : branche `prototype/identite-visuelle` (8561df6), `apps/web/src/prototype/identity/`, `?variant=C`.

> Précisé le 2026-12-23 (issues #41 et #42) : la Couverture est l'illustration de la boîte sans titre ni cadre, une seule par Jeu, déclarée dans `game.ts` et obligatoire : le repli dégradé + initiales disparaît. Elle est carrée sur l'accueil, et non en portrait. Dans l'en-tête du Jeu, elle passe en fond sous un voile teinté par l'`accent`, sans changer la hauteur, avec un point de cadrage facultatif.
