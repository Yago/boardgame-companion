---
status: accepted
date: 2026-12-14
type: research
depends_on: []
---

# Pipeline d'extraction des livrets

## Question

Avec quels outils et quelle méthode transformer un livret PDF en texte structuré (titres, listes, tableaux) et en visuels exploitables (symboles, illustrations de mise en place), et quelle qualité obtient-on sur les livrets de 7 Wonders Duel et de Gwent ? Quelles étapes doivent rester manuelles ?

## Answer

Détail : [docs/research/pipeline-extraction.md](../research/pipeline-extraction.md).

- **Corpus testé** : copie Play-in des règles FR de 7WD, livret Gwent en anglais (revendeur), manuel « Gwynt » CDPR. Le manuel Gwynt correspond au mini-jeu de The Witcher 3 : il est hors sujet.
- **Texte** :
  - Quand le PDF a une couche texte, `pymupdf4llm` donne le meilleur Markdown (titres, listes, tableaux). Il inverse parfois l'ordre de lecture sur les mises en page à deux colonnes.
  - liteparse colle les mots sur la police condensée de 7WD.
- **Perte majeure** : les pictogrammes dans le texte disparaissent. Seule la lecture visuelle de la page par Claude (rendu à 300 dpi) en récupère le sens.
- **Visuels** :
  - Les icônes de 7WD sont en raster basse définition (23 à 41 px). Celles de Gwent sont correctes, avec des icônes de rangée vectorielles.
  - Les mises en place se font par rendu de page puis recadrage (mutool/pdftoppm + magick).
- **Pipeline recommandé** :
  1. Diagnostic du PDF.
  2. Squelette avec `pymupdf4llm`.
  3. Rendu des pages en PNG.
  4. Claude page par page (image + texte) produit le MDX de chaque Onglet, avec un glossaire d'icônes.
  5. Recadrage des visuels.
  6. Synthèse rédigée à partir du MDX validé.
  7. Relecture humaine.
- **Reste manuel** : choix de la source, validation des icônes et des tableaux, arbitrage des erreurs du livret, découpage éditorial, redessin SVG éventuel.
- **Incertitudes** :
  - Livret Gwent FR scanné : OCR `fra` ou lecture par Claude, non testé.
  - Fiabilité de la vision sur les petites icônes.
  - docling/marker non testés (à réévaluer pour les scans).
  - `pymupdf4llm` est sous AGPL : outil local seulement, jamais embarqué dans l'app.
- **Écarts avec [Sources officielles des 5 jeux](0002-sources-officielles.md)** : cette recherche n'a trouvé ni le PDF FR éditeur de 7WD (rprod.com, en texte) ni les PDF Gigamic de Gwent (scannés). Le test sur le Gwent FR scanné reste à faire.
