---
status: todo
mode: afk
blocked_by: [01-tranche-verticale]
---

# Identité « Étagère » et navigation

## Objectif

Poser l'identité visuelle retenue et le squelette de navigation complet, sur le contenu existant.

## Critères d'acceptation

- [ ] Thème clair « Étagère » : crème, brun, accent orange, cartes et pilules arrondies, grotesque grasse ([Identité visuelle](../adr/0012-identite-visuelle.md) ; prototype sur la branche `prototype/identite-visuelle`).
- [ ] Accueil « Mes jeux » : bandeau « Parties en cours » et liste filtrable ([Accueil et choix du jeu](../adr/0011-accueil-choix-jeu.md)).
- [ ] En-tête du Jeu teinté par l'`accent` de `game.ts`, avec les chiffres clés déclarés au manifeste (joueurs · durée · âge) et la flèche de retour.
- [ ] Barre d'onglets Règles · Référence · Outils · Vidéo, Sections en pastilles, bascule globale Synthèse/Règles complètes, URL profondes en anglais ([Squelette d'onglets](../adr/0005-squelette-onglets.md)).
- [ ] Playwright installé ; `bun run e2e` lance un premier scénario de fumée sur `vite preview`, paramétré sur le registre des Jeux.
