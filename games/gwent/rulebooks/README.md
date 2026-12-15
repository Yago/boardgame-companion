# Livrets — Gwent

« GWENT : Le Jeu de Cartes Légendaire », édition Gigamic / No Loading Games. Livrets FR officiels de Gigamic, récupérés le 2026-12-14 sur la fiche du jeu (voir [Éditions possédées et politique des Livrets](../../../docs/adr/0010-editions-et-livrets.md)).

| Fichier | Contenu | Pages | Source |
| --- | --- | --- | --- |
| `rules.pdf` | Livret de règles (`GWENT_Rulebook_FR_compressed.pdf`) | 12 | https://www.gigamic.com/index.php?controller=attachment&id_attachment=622 |
| `game-modes.pdf` | Modes de jeu, c'est-à-dire les Variantes (`GWENT-GameModes_FR_compressed.pdf`) | 8 | https://www.gigamic.com/index.php?controller=attachment&id_attachment=623 |

**Couche texte : aucune.** Les deux fichiers sont des scans d'images : `pdftotext` sort 0 mot et `pdffonts` ne liste aucune police. La retranscription se fera par lecture visuelle des pages, puis relecture humaine, quand Gwent sera ajouté avec les skills ([ADR 0009](../../../docs/adr/0009-catalogue-skills.md)).
