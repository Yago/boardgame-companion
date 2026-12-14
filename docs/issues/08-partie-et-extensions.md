---
status: todo
mode: afk
blocked_by: [02-identite-et-navigation]
---

# Partie et Extensions

## Objectif

Mettre en place la Partie persistée et l'activation des Extensions.

## Critères d'acceptation

- [ ] Magasin zustand persisté en localStorage, une Partie par Jeu, `navigator.storage.persist()` demandé ([Contrat d'un Outil et de la Partie](../adr/0008-contrat-outil-partie.md)).
- [ ] `useSession()` et `useSessionToolState(initial)` dans `game-kit` ; Joueurs partagés entre Outils.
- [ ] « Nouvelle partie » ne réinitialise que les Outils.
- [ ] Chaque Outil déclare une version d'état ; en cas d'écart, seul son état est remis à zéro.
- [ ] Fenêtre Partie : activation des Extensions, qui filtre les Blocs affichés.
- [ ] Tests unitaires du magasin : Nouvelle partie, écart de version, Joueurs conservés.
