# Livrets — 7 Wonders Duel

Livrets FR officiels de Repos Production, en PDF texte, récupérés le 2026-12-14 (le 2026-12-23 pour `messe-essen.pdf`) sur le CDN Asmodee (voir [Sources officielles des 5 jeux](../../../docs/adr/0002-sources-officielles.md)). Chaque PDF a sa retranscription `.md` du même nom : c'est la référence de la lens `reviewer-content` de la software factory. Les Livrets sont déclarés dans [`game.ts`](../game.ts) (`rulebooks`), avec cette provenance : l'app les ouvre dans sa visionneuse, et `game-kit check` vérifie leurs fichiers et les `page` des Blocs et des Fiches.

| Fichier           | Boîte                            | Pages | Source                                                                                                                           |
| ----------------- | -------------------------------- | ----- | -------------------------------------------------------------------------------------------------------------------------------- |
| `base.pdf`        | Jeu de base                      | 20    | https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/7wonders-duel/fr/7du-rules-fr-1599056130lyX89.pdf           |
| `pantheon.pdf`    | Extension Pantheon               | 16    | https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/7wonders-duel-pantheon/fr/7dpa-rules-fr-1624535212Z5igQ.pdf |
| `agora.pdf`       | Extension Agora                  | 20    | https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/7wonders-duel-agora/fr/7dag-rules-fr-1624535760uABke.pdf    |
| `helpsheet.pdf`   | Aide de jeu (jeu de base)        | 2     | https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/7wonders-duel/fr/7du-helpsheet-fr-modif-15992106210hddA.pdf |
| `messe-essen.pdf` | Merveille promo La Messe d'Essen | 3     | https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/7wonders-duel/fr/7wd-messe-rules-fr-1614250167shEOu.pdf     |

L'aide de jeu publiée par l'éditeur est une version annotée (« modif ») : un passage barré et le tableau des Âges barré d'une croix rouge. Les annotations sont retranscrites telles quelles.

## Conventions de retranscription

- Méthode : squelette `pymupdf4llm` puis lecture visuelle de chaque page ([Pipeline d'extraction des livrets](../../../docs/adr/0003-pipeline-extraction.md)). La retranscription a été relue contre le PDF. Pour `agora.pdf`, l'ordre de lecture, les pictogrammes et les illustrations ont été comparés page par page aux images du PDF le 2026-12-23.
- `<!-- page N -->` ouvre chaque page. N est l'**index de page du PDF** (1 = première page du fichier), pas le numéro imprimé : c'est la page que vise `page={N}` d'un Bloc.
- Le texte est celui du Livret, mot pour mot, fautes comprises. Seuls l'ordre de lecture des colonnes et des encadrés est rétabli et le bruit d'OCR des illustrations retiré.
- Titres en `##` / `###`, listes, tableaux Markdown ; italique pour les précisions, gras pour les mises en avant du Livret ; encadrés en citation `>`.
- Pictogrammes au fil du texte : `[Symbole : Nom]`, avec les noms du glossaire ci-dessous. Jetons et cartes illustrés : `[Jeton Progrès : Nom]`, `[Carte : Nom]`. Illustrations : `[Illustration : description courte]`. Annotations de l'éditeur : `[Annotation : …]`.

## Glossaire des pictogrammes

- **Ressources** : Argile, Bois, Pierre (ressources brutes, cartes marron) ; Verre, Papyrus (produits manufacturés, cartes grises).
- **Points et monnaie** : Points de victoire (couronne de laurier), Pièce, Bouclier.
- **Symboles scientifiques** : Sphère armillaire, Balance, Cadran solaire, Pilon et mortier, Fil à plomb, Plume, Roue.
- **Symboles de chaînage** : Amphore, Tonneau, Masque, Temple, Soleil, Goutte, Colonne, Lune, Cible, Casque, Fer à cheval, Épée, Tour, Lyre, Engrenage, Livre, Lampe.
- **Effets** : Rejouer (deux flèches en cercle), défausse, carte marron / grise détruite.
- Les termes propres à une Extension sont ajoutés par sa retranscription, sur le même modèle.

## Validations

- Édition et Livrets confirmés le 2026-12-23 : Extension Agora, édition française Repos Production 2020 (`agora.pdf`).
- Vidéo de règles choisie le 2026-12-23 : Extension Agora, « Ludochrono - 7 Wonders Duel – Agora » de Ludovox (`RyKDr-Wy_GE`), seule.
