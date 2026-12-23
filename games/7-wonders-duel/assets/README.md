# Images — 7 Wonders Duel

## `cover.webp`

La Couverture du Jeu (`cover` dans [`game.ts`](../game.ts)) : l'illustration de la boîte, sans titre ni cadre, entière et non retouchée (1127 × 1127 px, sRGB).

- **Livret** : [`rulebooks/base.pdf`](../rulebooks/base.pdf) (Jeu de base), page 1, image 0 de `pdfimages -list -f 1 -l 1`.
- **Source** : https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/7wonders-duel/fr/7du-rules-fr-1599056130lyX89.pdf
- **Récupéré le** : 2026-12-14.

Extraction (Poppler) et conversion (libwebp), depuis `games/7-wonders-duel/` :

```bash
T=$(mktemp -d)
pdfimages -f 1 -l 1 -png rulebooks/base.pdf "$T/cover"
cwebp -q 80 "$T/cover-000.png" -o assets/cover.webp
```

L'image du PDF est un JPEG CMYK. Ne pas la convertir avec ImageMagick : les couleurs sortent inversées, et trop saturées avec `-negate`. `pdfimages -png` donne un PNG sRGB fidèle au rendu de la page par `pdftoppm`.
