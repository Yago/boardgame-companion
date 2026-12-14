---
status: todo
mode: hitl
blocked_by: []
---

# Préparation des sources et du déploiement

## Objectif

Réunir ce dont les tranches suivantes ont besoin, pour qu'aucune ne bloque en route.

## Critères d'acceptation

- [ ] Les PDF FR des Livrets 7WD (base, Pantheon, Agora) sont déposés dans `games/7-wonders-duel/rulebooks/` (sources : [Sources officielles des 5 jeux](../adr/0002-sources-officielles.md)).
- [ ] Le scan FR de Gwent (Gigamic) est déposé à la main (son téléchargement est bloqué par le serveur) dans un emplacement noté ici.
- [ ] L'agent vérifie si le scan Gwent a une couche texte et consigne le résultat dans [Éditions possédées et politique des Livrets](../adr/0010-editions-et-livrets.md).
- [ ] Un projet Vercel est créé et lié au dépôt (commande ou procédure notée ici).
