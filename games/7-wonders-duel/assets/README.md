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

## Fiches `senate`

Les 15 visuels de [`reference/senate.yaml`](../reference/senate.yaml).

- **Livret** : [`rulebooks/agora.pdf`](../rulebooks/agora.pdf) (Extension Agora), pages du tableau.
- **Source** : https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/7wonders-duel-agora/fr/7dag-rules-fr-1624535760uABke.pdf
- **Récupéré le** : 2026-12-14.

Les pages sont rendues à 600 dpi, car la plupart de ces pictogrammes sont vectoriels. Un recadrage trop bas pour être carré est prolongé en haut et en bas par ses lignes de bord (`-virtual-pixel edge`), sans toucher au pictogramme. Les deux pièces sont détourées par un cercle, qui retire la carte et le texte voisins.

| Fichier                   | Page | Recadrage           | Cadre carré         |
| ------------------------- | ---- | ------------------- | ------------------- |
| `left-section.webp`       | 14   | `440x350+360+580`   | `440x440+0-20`      |
| `center-section.webp`     | 14   | `440x350+843+580`   | `440x440+0-20`      |
| `right-section.webp`      | 14   | `440x350+1326+580`  | `440x440+0-20`      |
| `place-influence.webp`    | 17   | `336x336+168+1984`  | `336x336+0+0`       |
| `move-influence.webp`     | 17   | `380x380+164+2412`  | `380x380+0+0`       |
| `remove-influence.webp`   | 17   | `240x240+164+2890`  | `240x240+0+0`       |
| `plot.webp`               | 14   | `320x320+1150+1264` | `320x320+0+0`       |
| `influence-cube.webp`     | 17   | `240x240+270+2032`  | `240x240+0+0`       |
| `decree-face-up.webp`     | 6    | `148x148+650+2144`  | `148x148+0+0`       |
| `decree-face-down.webp`   | 6    | `140x140+1850+2136` | `140x140+0+0`       |
| `either-player.webp`      | 15   | `216x144+302+3578`  | `216x216+0-36`      |
| `senate-control.webp`     | 13   | `134x66+1204+1087`  | `134x134+0-34`      |
| `senator-cost.webp`       | 9    | `144x144+162+2156`  | cercle `71,71 71,3` |
| `current-age.webp`        | 14   | `144x144+522+3534`  | cercle `71,73 71,4` |
| `conspirator-effect.webp` | 14   | `860x340+640+1254`  | non carré           |

Depuis `games/7-wonders-duel/` :

```bash
T=$(mktemp -d)
pdftoppm -r 600 -f <page> -l <page> -singlefile -png rulebooks/agora.pdf "$T/render"

# Pictogramme carré
magick "$T/render.png" -crop <recadrage> +repage -virtual-pixel edge -set option:distort:viewport <cadre> -filter point -distort SRT 0 +repage -filter Lanczos -resize 240x240 "$T/visual.png"

# Pièce
magick "$T/render.png" -crop <recadrage> +repage \( -size 144x144 xc:black -fill white -draw "circle <cercle>" \) -alpha off -compose CopyOpacity -composite -resize 120x120 "$T/visual.png"

# conspirator-effect
magick "$T/render.png" -crop <recadrage> +repage -resize 430x "$T/visual.png"

cwebp -quiet -q 80 "$T/visual.png" -o assets/<fichier>
```

## Fiches `decrees`

Les 16 visuels de [`reference/decrees.yaml`](../reference/decrees.yaml), un par jeton Décret. Même Livret, même source et même date que les Fiches `senate`.

| Fichier                      | Page | Recadrage           |
| ---------------------------- | ---- | ------------------- |
| `decree-yellow-cost.webp`    | 14   | `336x336+456+2116`  |
| `decree-red-cost.webp`       | 14   | `336x336+896+2116`  |
| `decree-green-cost.webp`     | 14   | `336x336+1336+2116` |
| `decree-wonder-cost.webp`    | 14   | `384x384+200+2796`  |
| `decree-blue-coins.webp`     | 14   | `448x448+304+3332`  |
| `decree-green-coins.webp`    | 14   | `448x448+672+3332`  |
| `decree-yellow-coins.webp`   | 14   | `448x448+1036+3332` |
| `decree-red-coins.webp`      | 14   | `448x448+1404+3332` |
| `decree-wonder-coins.webp`   | 15   | `416x416+188+400`   |
| `decree-brown-discount.webp` | 15   | `360x360+672+860`   |
| `decree-grey-discount.webp`  | 15   | `360x360+1100+860`  |
| `decree-blue-cards.webp`     | 15   | `312x312+180+1732`  |
| `decree-shield.webp`         | 15   | `352x352+220+2344`  |
| `decree-discard.webp`        | 15   | `336x336+208+2934`  |
| `decree-chaining.webp`       | 15   | `384x384+212+3344`  |
| `decree-conspirator.webp`    | 15   | `400x400+188+3828`  |

Depuis `games/7-wonders-duel/` :

```bash
T=$(mktemp -d)
pdftoppm -r 600 -f <page> -l <page> -singlefile -png rulebooks/agora.pdf "$T/render"
magick "$T/render.png" -crop <recadrage> +repage -resize 240x240 "$T/visual.png"
cwebp -quiet -q 80 "$T/visual.png" -o assets/<fichier>
```

## Fiches Agora de `wonders`, `progress-tokens` et `military`

Les 6 visuels des Merveilles, jetons Progrès et jetons Militaire d'Agora. Même Livret, même source et même date que les Fiches `senate`. Les coins arrondis sont détourés, pour retirer le fond de la page. Les Merveilles sont montrées entières, et pas seulement leur bande d'effets, car elles ont aussi un effet dans le coin supérieur gauche.

| Fichier                | Page | Recadrage           | Rayon | Taille    |
| ---------------------- | ---- | ------------------- | ----- | --------- |
| `curia-julia.webp`     | 16   | `922x598+602+910`   | 74    | `461x`    |
| `knossos.webp`         | 16   | `922x598+602+2586`  | 74    | `461x`    |
| `corruption.webp`      | 5    | `416x416+606+1718`  | 208   | `240x240` |
| `organized-crime.webp` | 5    | `416x416+1104+1718` | 208   | `240x240` |
| `placement-token.webp` | 5    | `424x186+578+2679`  | 34    | `212x`    |
| `removal-token.webp`   | 5    | `500x220+1049+2661` | 34    | `250x`    |

Depuis `games/7-wonders-duel/`, avec `<l>x<h>` les dimensions du recadrage :

```bash
T=$(mktemp -d)
pdftoppm -r 600 -f <page> -l <page> -singlefile -png rulebooks/agora.pdf "$T/render"
magick "$T/render.png" -crop <recadrage> +repage \( -size <l>x<h> xc:black -fill white -draw "roundrectangle 0,0 <l-1>,<h-1> <rayon>,<rayon>" \) -alpha off -compose CopyOpacity -composite -resize <taille> "$T/visual.png"
cwebp -quiet -q 80 "$T/visual.png" -o assets/<fichier>
```

## Blocs Agora de `overview` et `setup`

Les visuels des Blocs Agora des Sections [`overview`](../rules/overview.mdx) et [`setup`](../rules/setup.mdx). Même Livret, même source et même date que les Fiches `senate`. Les pages sont rendues à 600 dpi, pour la netteté des légendes et des flèches, qui sont vectorielles.

| Fichier                       | Page | Recadrage             |
| ----------------------------- | ---- | --------------------- |
| `senator-cards.webp`          | 3    | `1840x760+145+1025`   |
| `conspiracy-cards.webp`       | 3    | `1740x800+220+2330`   |
| `decree-tokens.webp`          | 3    | `1460x530+290+3565`   |
| `influence-cubes.webp`        | 4    | `600x280+730+830`     |
| `senate-board.webp`           | 4    | `2040x1000+80+1680`   |
| `senate-chamber.webp`         | 4    | `1600x1080+360+3080`  |
| `agora-military-tokens.webp`  | 5    | `1040x250+550+2640`   |
| `agora-wonders-progress.webp` | 5    | deux, voir ci-dessous |
| `agora-setup-decrees.webp`    | 6    | `1700x740+330+2110`   |
| `agora-setup-board.webp`      | 7    | `2126x1692+0+440`     |
| `agora-setup-age-1.webp`      | 7    | `2126x1960+0+2070`    |

Depuis `games/7-wonders-duel/` :

```bash
T=$(mktemp -d)
pdftoppm -r 600 -f <page> -l <page> -singlefile -png rulebooks/agora.pdf "$T/render"
magick "$T/render.png" -crop <recadrage> +repage -resize '1200x>' "$T/visual.png"
cwebp -quiet -q 80 "$T/visual.png" -o assets/<fichier>
```

`agora-wonders-progress` réunit les Merveilles et les jetons Progrès, sans le texte qui les sépare :

```bash
magick "$T/render.png" -crop 1380x434+375+795 +repage "$T/wonders.png"
magick "$T/render.png" -crop 1380x440+375+1711 +repage "$T/progress.png"
magick "$T/wonders.png" "$T/progress.png" -append -resize '1200x>' "$T/visual.png"
```

La vue d'ensemble de la page 7 est coupée en deux, car elle serait illisible à la hauteur d'une `<Figure>`, et la moitié du bas se masque avec Pantheon. Au bord de la coupe, le haut de deux cubes, puis le repère 1 et les pointes de deux jetons, sont recouverts par un morceau du fond voisin :

```bash
# agora-setup-board
magick "$T/render.png" \( +clone -crop 100x46+290+2090 +repage \) -geometry +180+2090 -composite \( -clone 0 -crop 90x46+1925+2090 +repage \) -geometry +1840+2090 -composite -crop 2126x1692+0+440 +repage -resize '1200x>' "$T/visual.png"

# agora-setup-age-1
magick "$T/render.png" \( +clone -crop 440x80+410+2060 +repage \) -geometry +850+2060 -composite -crop 2126x1960+0+2070 +repage -resize '1200x>' "$T/visual.png"
```

## Blocs Agora de `turn` et `end`

Les visuels des Blocs Agora des Sections [`turn`](../rules/turn.mdx) et [`end`](../rules/end.mdx). Même Livret, même source, même date et mêmes commandes que les Blocs Agora de `overview` et `setup`. `agora-conflict-track` ne montre que la moitié droite de la piste, sans le repère 6 de la page.

| Fichier                        | Page | Recadrage            |
| ------------------------------ | ---- | -------------------- |
| `agora-conflict-track.webp`    | 7    | `1090x330+990+1222`  |
| `agora-structure-age-1.webp`   | 8    | `1470x850+335+720`   |
| `agora-structure-age-2.webp`   | 8    | `1470x850+335+1790`  |
| `agora-structure-age-3.webp`   | 8    | `1070x1110+530+2835` |
| `senate-actions-example.webp`  | 10   | `2056x826+70+3340`   |
| `prepare-conspiracy.webp`      | 11   | `420x820+1500+1470`  |
| `chamber-control-example.webp` | 12   | `1560x530+290+2680`  |
| `agora-score-pad.webp`         | 13   | `1890x810+130+810`   |
