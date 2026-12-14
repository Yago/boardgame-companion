---
status: accepted
date: 2026-12-14
type: grilling
depends_on: [0003-pipeline-extraction]
---

# Éditions possédées et politique des Livrets

## Question

Quelles éditions physiques des 5 jeux sont visées (confirmer Gwent = « GWENT : Le Jeu de Cartes Légendaire » Gigamic/No Loading Games, Parks 1re ou 2e édition, extensions possédées), et que fait-on quand le Livret FR n'est pas hébergé par l'éditeur (copie revendeur avec bandeau, VO seulement) ou n'est qu'un scan sans texte (Gwent) : embarquer, lier, scanner soi-même, OCR + relecture ? Voir [Sources officielles des 5 jeux](0002-sources-officielles.md).

## Answer

Décidé avec l'utilisateur le 2026-12-14.

**Éditions visées**
- **7 Wonders Duel** : base + Pantheon + Agora. Promos exclues. Livrets FR officiels en texte (rprod.com).
- **Gwent** : « GWENT : Le Jeu de Cartes Légendaire », édition Gigamic / No Loading Games.
  - Aucune Extension. Les modes de jeu sont des **Variantes** (nouveau terme dans CONTEXT.md).
  - Livret fourni par l'utilisateur : https://lodysseedescoccinelles.com/wp-content/uploads/2025/10/Gwent-rulebookQwent-gameModes.pdf
  - Le site bloque les téléchargements automatisés (o2switch « badbots », 403). Couche texte non vérifiée : l'utilisateur doit déposer le fichier à la main.
- **Parks** : édition anglaise 2019, donc 1re édition VO.
  - Le PDF Keymaster actuel est celui de la 2e édition : il ne correspond pas.
  - Le livret VO 1re édition est à retrouver quand Parks sera ajouté (hors pilote).

**Politique des Livrets**
- **Pas de PDF chez l'éditeur** : on embarque la meilleure copie disponible (revendeur ou scan de la boîte) et on note sa provenance.
- **Scan sans texte** : Claude retranscrit depuis les images des pages, puis relecture humaine. Pas d'OCR classique.
- **Livret en VO** : contenu traduit en français.
  - Termes de la VF quand ils sont connus.
  - Terme VO imprimé sur les cartes entre parenthèses.
  - Livret VO embarqué.
