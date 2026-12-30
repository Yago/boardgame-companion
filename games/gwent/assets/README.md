# Images — Gwent

## `cover.webp`

La Couverture du Jeu (`cover` dans [`game.ts`](../game.ts)) : la face avant de la boîte française, à plat, recadrée sous le titre et sans cadre, non retouchée (1200 × 642 px, sRGB). Les Livrets ne montrent pas cette illustration, et l'utilisateur a choisi de la prendre sur internet le 2026-12-29.

- **Image** : https://www.gigamic.com/3926/gwent-le-jeu-de-cartes-legendaire.jpg (JPEG, 1408 × 1408 px).
- **Page** : https://www.gigamic.com/jeux-a-deux/1244-gwent-le-jeu-de-cartes-legendaire-612735308612.html (Gigamic, éditeur de la version française).
- **Récupéré le** : 2026-12-29.

Recadrage (ImageMagick) et conversion (libwebp), depuis `games/gwent/` :

```bash
T=$(mktemp -d)
curl -sSL -o "$T/box.jpg" https://www.gigamic.com/3926/gwent-le-jeu-de-cartes-legendaire.jpg
magick "$T/box.jpg" -crop 1408x753+0+655 +repage -resize '1200x>' "$T/cover.png"
cwebp -quiet -q 80 "$T/cover.png" -o assets/cover.webp
```

## Fiches `factions`

Les 5 visuels de [`reference/factions.yaml`](../reference/factions.yaml) : le symbole de la faction dans son rond de couleur, sans les pointes des Cartes Chef. Même Livret, même source, même date et mêmes commandes « Rond » que la section suivante, sans retouche. Les Fiches de [`reference/leaders.yaml`](../reference/leaders.yaml) reprennent ces fichiers : chaque Chef a le symbole de sa faction.

| Fichier                | Page | Recadrage        | Centre      | Rayon |
| ---------------------- | ---- | ---------------- | ----------- | ----- |
| `monsters.webp`        | 8    | `76x76+262+680`  | `37.9,37.9` | 35.6  |
| `nilfgaard.webp`       | 8    | `76x76+262+803`  | `37.5,37.9` | 36.4  |
| `northern-realms.webp` | 8    | `76x76+262+927`  | `37.7,38`   | 35.6  |
| `scoiatael.webp`       | 8    | `76x76+262+1050` | `38,38.1`   | 35.6  |
| `skellige.webp`        | 8    | `76x76+262+1186` | `37.4,37.8` | 35.8  |

## Fiches `symbols`, `weather`, `unit-abilities` et `special-cards`

Les 31 visuels de [`reference/symbols.yaml`](../reference/symbols.yaml), [`reference/weather.yaml`](../reference/weather.yaml), [`reference/unit-abilities.yaml`](../reference/unit-abilities.yaml) et [`reference/special-cards.yaml`](../reference/special-cards.yaml).

- **Livret** : [`rulebooks/rules.pdf`](../rulebooks/rules.pdf) (Livret de règles), pages des tableaux.
- **Source** : https://www.gigamic.com/index.php?controller=attachment&id_attachment=622
- **Récupéré le** : 2026-12-14.

Chaque page du PDF est une seule image de 980 × 1453 px (150 ppp) : les recadrages sont pris dedans, sans rendu, et les pictogrammes sont petits (6 px de large pour l'étoile blanche). Ils sont agrandis à 144 × 144 px, sans détail de plus, pour que la compression et le contour des ronds restent nets.

Sur le plateau et la carte, le pictogramme garde le fond imprimé, bois ou bord noir :

| Fichier             | Page | Recadrage        |
| ------------------- | ---- | ---------------- |
| `melee.webp`        | 3    | `48x48+494+914`  |
| `ranged.webp`       | 3    | `48x48+494+981`  |
| `siege.webp`        | 3    | `48x48+494+1046` |
| `discard-pile.webp` | 3    | `32x32+725+1053` |
| `leader-slot.webp`  | 3    | `30x30+253+1053` |
| `horn-slot.webp`    | 3    | `28x28+334+1057` |
| `white-star.webp`   | 4    | `8x8+328+940`    |

Les ronds sont détourés par un cercle (centre et rayon en pixels du recadrage). Sur la carte de la page 4, un trait de légende mord sur deux d'entre eux : il est recouvert avant le recadrage par les lignes de pixels voisines (morceau copié, puis sa destination).

| Fichier                        | Page | Recadrage        | Centre      | Rayon | Retouche                       |
| ------------------------------ | ---- | ---------------- | ----------- | ----- | ------------------------------ |
| `strength.webp`                | 4    | `54x54+328+643`  | `27,26.5`   | 26    | `18x4+325+666` vers `+325+671` |
| `melee-or-ranged.webp`         | 4    | `42x42+334+710`  | `21,21`     | 20    | `13x3+331+724` vers `+331+720` |
| `passive.webp`                 | 4    | `36x36+363+380`  | `18.2,18.2` | 17    |                                |
| `biting-frost.webp`            | 11   | `76x76+112+219`  | `37.9,38`   | 36.8  |                                |
| `impenetrable-fog.webp`        | 11   | `76x76+112+307`  | `37.9,38`   | 36.8  |                                |
| `torrential-rain.webp`         | 11   | `76x76+112+395`  | `37.9,38`   | 36.8  |                                |
| `skellige-storm.webp`          | 11   | `76x76+112+485`  | `37.9,38`   | 36.8  |                                |
| `clear-weather.webp`           | 11   | `76x76+112+572`  | `37.9,38`   | 36.8  |                                |
| `agile.webp`                   | 9    | `76x76+112+856`  | `37.9,38`   | 36.8  |                                |
| `commanders-horn-ability.webp` | 9    | `76x76+112+944`  | `37.9,38`   | 36.8  |                                |
| `medic.webp`                   | 9    | `76x76+112+1034` | `37.9,38`   | 36.8  |                                |
| `morale-boost.webp`            | 9    | `76x76+112+1122` | `37.9,38`   | 36.8  |                                |
| `muster.webp`                  | 9    | `76x76+112+1211` | `37.9,38`   | 36.8  |                                |
| `tight-bond.webp`              | 10   | `76x76+113+219`  | `37.9,38`   | 36.8  |                                |
| `scorch-row.webp`              | 10   | `76x76+113+316`  | `37.9,38`   | 36.8  |                                |
| `spy.webp`                     | 10   | `76x76+113+414`  | `37.9,38`   | 36.8  |                                |
| `summon-avenger.webp`          | 10   | `76x76+113+512`  | `37.9,38`   | 36.8  |                                |
| `berserker.webp`               | 10   | `76x76+113+618`  | `37.9,38`   | 36.8  |                                |
| `mardrome-ability.webp`        | 10   | `76x76+113+715`  | `37.9,38`   | 36.8  |                                |
| `commanders-horn-card.webp`    | 10   | `76x76+113+898`  | `37.9,38`   | 36.8  |                                |
| `decoy.webp`                   | 10   | `76x76+113+996`  | `37.9,38`   | 36.8  |                                |
| `mardrome-card.webp`           | 10   | `76x76+113+1099` | `37.9,38`   | 36.8  |                                |
| `scorch-card.webp`             | 10   | `76x76+113+1211` | `37.9,38`   | 36.8  |                                |

`hero-strength.webp` (page 4) a des pointes : le papier autour est retiré par remplissage depuis un coin, pas par un cercle.

Depuis `games/gwent/`, avec `<côté>` la largeur du recadrage, et `<cx>`, `<cy>`, `<r>` le centre et le rayon multipliés par 576 / `<côté>` :

```bash
T=$(mktemp -d)
pdfimages -f <page> -l <page> -png rulebooks/rules.pdf "$T/page"

# Fond imprimé
magick "$T/page-000.png" -crop <recadrage> +repage -filter Lanczos -resize 144x144 +repage "$T/visual.png"

# Rond ; la parenthèse avec -composite seulement pour une retouche
magick "$T/page-000.png" \( +clone -crop <morceau> +repage \) -geometry <destination> -composite -crop <recadrage> +repage -filter Lanczos -resize 576x576 "$T/large.png"
magick "$T/large.png" \( -size 576x576 xc:black -fill white -draw "circle <cx>,<cy> <cx>,<cy - r>" \) -alpha off -compose CopyOpacity -composite -resize 144x144 +repage "$T/visual.png"

# hero-strength
magick "$T/page-000.png" -crop 144x144+684+1015 +repage -filter Lanczos -resize 576x576 -bordercolor '#efe5e1' -border 4 -alpha set -fuzz 14% -fill none -draw 'alpha 0,0 floodfill' -shave 4x4 -resize 144x144 +repage "$T/visual.png"

cwebp -quiet -q 80 "$T/visual.png" -o assets/<fichier>
```

## Visuels des Sections

Les 8 visuels des Blocs de [`rules/overview.mdx`](../rules/overview.mdx), [`rules/setup.mdx`](../rules/setup.mdx) et [`rules/end.mdx`](../rules/end.mdx). Même Livret, même source et même date que la section précédente. Les cartes montrées sont en anglais dans le Livret.

`<Figure>` affiche un fichier au tiers de sa taille en pixels. Les recadrages, pris dans l'image native de la page, sont donc agrandis environ trois fois, sans détail de plus, pour s'afficher à peu près à leur taille imprimée.

| Fichier                       | Page | Recadrage          | Largeur |
| ----------------------------- | ---- | ------------------ | ------- |
| `board-layout.webp`           | 3    | `591x438+197+686`  | 1200    |
| `leader-card.webp`            | 4    | `187x260+682+150`  | 561     |
| `leader-faction-symbols.webp` | 4    | `346x70+246+232`   | 1038    |
| `unit-card.webp`              | 4    | `440x326+110+625`  | 1200    |
| `hero-marks.webp`             | 4    | `172x202+667+1014` | 430     |
| `special-cards.webp`          | 5    | `584x368+204+459`  | 1200    |
| `gem-tokens.webp`             | 5    | `110x130+77+1232`  |         |
| `score-track.webp`            | 7    | `454x217+262+679`  | 1200    |

`gem-tokens.webp` est détouré par deux polygones : le cadre imprimé de l'encart touche les gemmes.

Depuis `games/gwent/` :

```bash
T=$(mktemp -d)
pdfimages -f <page> -l <page> -png rulebooks/rules.pdf "$T/page"

magick "$T/page-000.png" -crop <recadrage> +repage -filter Lanczos -resize <largeur>x "$T/visual.png"

# gem-tokens
magick "$T/page-000.png" -crop 110x130+77+1232 +repage -filter Lanczos -resize 400% "$T/large.png"
magick "$T/large.png" \( -size 440x520 xc:black -fill white -draw "polygon 182,18 291,64 331,166 322,200 262,193 180,240 142,293 76,268 34,166 73,64" -draw "polygon 262,192 380,236 417,336 377,445 268,482 163,440 121,340 161,240" \) -alpha off -compose CopyOpacity -composite -trim +repage -resize 75% "$T/visual.png"

cwebp -quiet -q 80 "$T/visual.png" -o assets/<fichier>
```
