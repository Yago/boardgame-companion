---
status: accepted
date: 2026-12-14
type: grilling
depends_on: [0003-pipeline-extraction, 0005-squelette-onglets, 0006-choix-stack]
---

# Modèle de contenu d'un Jeu

## Question

Comment est stocké et structuré le contenu d'un Jeu : format source, lien entre Synthèse, Règles complètes et onglet de référence (symboles), insertion des Extensions et des Variantes (sections ajoutées ou modifiées), visuels, Livret embarqué (avec provenance, éventuellement en VO), chapitres de Vidéo de règles et indexation pour la recherche ?

## Answer

Décidé avec l'utilisateur le 2026-12-14. Nouveaux termes dans CONTEXT.md : **Fiche**, **Symbole**. La Section **Aperçu** est ajoutée.

**Structure d'un package de jeu**

```
games/<slug>/
  game.ts                 manifeste typé par game-kit
  rules/<section>.mdx    une Section = un fichier MDX
  reference/<category>.yaml   Fiches, validées par Zod
  assets/                 visuels WebP optimisés à l'extraction (Vite ne fait que copier)
  rulebooks/              un PDF par boîte (base + chaque Extension), sa retranscription .md et README.md (provenance)
  tools/                  Outils React
```

**Règles**

- **Sections communes**, dans cet ordre : `overview` (Aperçu : but du jeu, matériel, vue d'ensemble), `setup`, `turn`, `end`. Les Sections propres à un jeu sont déclarées dans `game.ts`.
- **Bloc** : `<Block id="…" title="…" page={N} expansion="…" | variant="…" rulebook="…">` contient `<Summary>…</Summary>` puis le texte des Règles complètes. Les deux niveaux sont obligatoires. `title` est le nom français du Bloc (ex. « Chaînage »), affiché dans les deux niveaux et repris par la recherche (ajouté par l'issue #2). `page` est l'index de page du fichier PDF (1 = première page), pas le numéro imprimé : c'est la page que vise le saut de PDF.js.
- **Extensions et Variantes** : elles n'ajoutent que des Blocs, jamais de remplacement. Une modification d'une règle de base devient un Bloc marqué, placé juste après le Bloc de base concerné.

**Référence et Symboles**

- **Fiche** (YAML) : `id`, `image`, `name`, `summary` (Synthèse), `details` (Règles complètes), `expansion` facultative.
- `<Symbol id="…" />` affiche l'icône de la Fiche au fil du texte. Un tap ouvre la Fiche dans l'onglet Référence.

**Manifeste `game.ts`**

- Méta, Sections, Extensions, Variantes, Outils.
- **Livrets** : un par boîte, avec fichier, langue et provenance. `page` vise par défaut le Livret de l'Extension du Bloc, sinon le Livret de base. `rulebook` force un autre Livret.
- **Vidéos** : chapitres par vidéo (horodatage, libellé, Bloc lié facultatif). Le lien ▶ d'un Bloc en est dérivé.

**Build**

- **Contrôle de cohérence strict** : le build échoue si un id est en double, si un Symbole, une Extension ou une Variante cité n'existe pas, si un chapitre vise un Bloc inexistant, ou si un Bloc n'a pas ses deux niveaux.
- **Index MiniSearch extrait au build** :
  - une entrée par Bloc et par niveau, plus une par Fiche ;
  - le nom du Symbole substitué à la balise ;
  - l'Extension ou la Variante portée par chaque entrée, pour filtrer selon la Partie.

Pas d'ADR : ces choix restent réversibles tant qu'il n'y a que deux jeux.

> Noms passés en anglais le 2026-12-14 (règle « code en anglais » issue de [Contrat d'un Outil et de la Partie](0008-contrat-outil-partie.md)).

> Précisé le 2026-12-16 (issue #7) : l'`image` d'une Fiche est le nom d'un fichier de `assets/` du Jeu (ex. `clay.webp`). Les catégories de Fiches sont déclarées dans `game.ts` (`reference: [{ id, name, entries }]`, `id` = nom du fichier `reference/<id>.yaml`, chargé à la demande). L'ancre d'une Fiche est `/<slug>/reference#<id>`, et c'est là que mène un tap sur un Symbole. Règles du contrôle (`game-kit check`) : `block-levels`, `unknown-expansion`, `unknown-variant`, `unknown-symbol`, `missing-image`, `duplicate-id`, `invalid-entry`.

> Précisé le 2026-12-16 (issue #8) : l'index de recherche est extrait par `@workspace/game-kit/search` (`searchDocuments`, `buildSearchIndex` et les options MiniSearch partagées, qui servent aussi à le recharger dans l'app). Le plugin Vite `searchIndex()` de `apps/web/vite.config.ts` le construit au build pour chaque Jeu du registre, depuis `rules/*.mdx` et `reference/*.yaml`, en un fichier `search-index` par Jeu, chargé à la demande et précaché. Les `<Figure>` (même leur `alt`) et les `import` ne sont pas indexés. Une Fiche est une seule entrée : un résultat de Fiche mène aux Règles complètes si les termes trouvés ne figurent que dans `details`, sinon à la Synthèse.
> Précisé le 2026-12-16 (issue #12) : les Livrets sont déclarés dans `game.ts` (`rulebooks: [{ id, name, file, url, language, source, retrieved, expansion? }]`) : `file` est le nom du PDF dans `rulebooks/`, `url` le charge à la demande (`() => import("./rulebooks/<file>?url")`), `language` un code BCP 47, `source` et `retrieved` (`AAAA-MM-JJ`) sa provenance, `expansion` l'Extension qu'il couvre. Le `page` d'un Bloc vise le Livret dont l'`expansion` est celle du Bloc ; un Bloc sans Extension vise le premier Livret sans `expansion` (le Livret de base, déclaré en premier, avant l'aide de jeu). Il n'y a pas de repli : un Bloc d'Extension sans Livret pour son Extension est une erreur. Le renvoi « p. N » mène à la visionneuse PDF.js `/<slug>/rulebooks/<id>?page=N`. Règles du contrôle ajoutées : `missing-rulebook` (le `file` d'un Livret n'existe pas dans `rulebooks/`) et `invalid-page` (`page` qui n'est pas un entier ≥ 1, qui ne vise aucun Livret ou qui dépasse son nombre de pages, lu dans le PDF).

> Révisé le 2026-12-16 (issue #10) : un visuel de base peut contredire une Extension active (dans 7 Wonders Duel, la structure d'Âge I sans les emplacements des jetons Mythologie, ou les Guildes ajoutées à l'Âge III, que Pantheon remplace par des Grands Temples). Un visuel seulement incomplet reste affiché. `<Figure>` prend donc un attribut facultatif `hiddenWith`, qui liste les ids des Extensions qui le masquent, séparés par des espaces (`hiddenWith="pantheon"`). La `<Figure>` ne s'affiche pas tant qu'une de ces Extensions est active dans la Partie (`isFigureShown`, à côté d'`isBlockShown`). C'est la seule exception à « une Extension n'ajoute que des Blocs » : le texte d'un Bloc de base ne change jamais, et le visuel propre à l'Extension va dans son Bloc, placé juste après. La règle `unknown-expansion` du contrôle vérifie aussi les ids de `hiddenWith`.

> Précisé le 2026-12-23 (issue #41) : chaque Jeu déclare sa Couverture dans `game.ts` (`cover: { file, url }`), un champ obligatoire, sans rendu de repli : `file` est le nom d'un WebP de `assets/`, `url` le charge à la demande (`() => import("./assets/<file>?url")`), car Node exécute `game.ts` et ne peut pas importer une image. Sa provenance est dans `assets/README.md`. Règle du contrôle ajoutée : `missing-cover` (le `file` de la Couverture n'existe pas dans `assets/`).

> Précisé le 2026-12-23 (issue #42) : `cover` accepte un champ facultatif `position`, une valeur CSS `object-position` (ex. `"50% 65%"`) : le point de cadrage de la Couverture dans l'en-tête du Jeu, plus large que haut, qui la rogne. Sans lui, l'image est centrée. L'accueil, où la Couverture est carrée, ne l'utilise pas.

> Révisé le 2026-12-23 (issue #15) : la Fiche est le seul emplacement des effets d'un élément nommé (Merveille, jeton, Guilde, Divinité…). Un Bloc explique la mécanique et renvoie aux Fiches. Les Règles complètes sont donc complètes sur l'ensemble Blocs + Fiches. Une Fiche gagne `page`, comme un Bloc, et un Markdown léger (gras, italique, listes, `<Symbol>`) dans ses deux niveaux (#45). Un `<Symbol>` figure là où le Livret imprime un pictogramme, et le nom reste écrit dans la phrase. La liste des cartes d'un Livret est un Bloc en tableaux, sans une Fiche par carte. Chaque Jeu tient `games/<slug>/COVERAGE.md` : une ligne par page de Livret, avec les Blocs et Fiches qui la couvrent ou la raison de son exclusion.

> Précisé le 2026-12-23 (issue #51) : les Vidéos de règles sont déclarées dans `game.ts` (`videos: [{ youtubeId, name, channel, duration, chapters: [{ time, name, block? }] }]`), un champ obligatoire, `[]` si le Jeu n'en a pas. `youtubeId` est l'identifiant YouTube, `duration` et `time` sont en secondes entières, `block` est l'id du Bloc lié. L'onglet s'ouvre à un moment donné par son URL, `/<slug>/video?video=<youtubeId>&t=<secondes>` : les chapitres et le lien ▶ des Blocs passent par elle, et une valeur invalide est ignorée. Le lecteur est une iframe `youtube-nocookie.com`, remontée à chaque saut. Si plusieurs chapitres visent le même Bloc, son lien ▶ mène au premier, dans l'ordre de déclaration. Règles du contrôle ajoutées : `unknown-block` (le `block` d'un chapitre n'est l'id d'aucun Bloc du Jeu) et `invalid-chapter-time` (`time` n'est pas un entier compris entre 0 inclus et `duration` exclue).

> Précisé le 2026-12-23 (issue #45) : une Fiche accepte un `page` facultatif, l'index de page du PDF comme pour un Bloc. Elle affiche le même lien « p. N » et suit la même règle de Livret (`rulebookFor`), sans repli. Ses textes `summary` et `details` sont du MDX, avec la grammaire et les composants des Sections, compilés au build : paragraphes, gras, italique, listes à puces et numérotées, `<Symbol id="…" />` (une Fiche de n'importe quelle catégorie du Jeu). Les caractères `{` et `<` y sont donc spéciaux. Contrôle : `invalid-page` couvre le `page` des Fiches, `unknown-symbol` leurs `<Symbol>`, et un texte que l'analyseur MDX refuse est une `invalid-entry` ; chaque message nomme la Fiche. L'index de recherche stocke ces textes sans leur syntaxe, avec la même extraction que les Blocs. Dans la Référence, un visuel carré (largeur et hauteur du fichier égales) s'affiche en 48 × 48 px à côté du nom ; tout autre visuel s'affiche sous le nom, dans ses proportions, sans être agrandi, sur 192 px de haut au plus et sans dépasser la carte. Ses dimensions sont lues dans le fichier au build, pour que la page ne bouge pas sous une ancre.

> Précisé le 2026-12-23 (issue #54) : une Fiche accepte un `rulebook` facultatif, l'id du Livret de `game.ts` que vise son `page`. Il l'emporte sur `expansion`, qui ne décide alors plus que de l'affichage de la Fiche ; sans lui, la règle de Livret ne change pas. Il n'y a pas de repli : un id inconnu ne donne aucun Livret (`rulebookFor`). Règle du contrôle ajoutée : `unknown-rulebook` (le `rulebook` d'une Fiche, avec ou sans `page`, n'est l'id d'aucun Livret du Jeu) ; `invalid-page` vérifie la page contre le Livret désigné. `rulebook` sur un Bloc reste prévu, mais n'est pas codé : aucun Bloc n'en a besoin.

> Précisé le 2026-12-23 (issue #50) : les Sections et les textes des Fiches acceptent les tableaux Markdown (syntaxe GFM). Le plugin `remark-gfm` est le même dans le `parser` de game-kit, que lisent le contrôle et l'index de recherche, et dans la compilation MDX de l'app : un `<Symbol>` inconnu dans une cellule est une erreur `unknown-symbol`, et l'index sépare le texte de deux cellules voisines. Un tableau plus large que son Bloc défile horizontalement dans son propre cadre, y compris au clavier, et une ombre sur le bord droit signale les colonnes restantes ; la page ne défile jamais horizontalement.

> Révisé le 2026-12-29 (issue #72) : les Variantes ont le même traitement que les Extensions, en trois changements. Un Bloc accepte un `rulebook` facultatif, l'id du Livret que vise son `page`, avec la règle des Fiches : il l'emporte sur `expansion` pour le choix du Livret, sans repli, et ne change rien à l'affichage du Bloc. Une Fiche accepte un `variant` facultatif : elle n'apparaît dans la Référence et dans la recherche que si la Variante est active, avec son badge ; avec `expansion` et `variant`, les deux doivent être actives. `hiddenWith` liste des ids d'Extensions et de Variantes, mélangés : la `<Figure>` est masquée dès que l'une d'elles est active. `variant` ne choisit jamais le Livret : une page du Livret propre à une Variante se désigne par `rulebook`. Règles du contrôle, sans nouvelle règle : `unknown-rulebook` couvre aussi le `rulebook` d'un Bloc, avec ou sans `page`, et `invalid-page` vérifie sa page contre ce Livret ; `unknown-variant` couvre aussi le `variant` d'une Fiche ; `unknown-expansion` refuse un id de `hiddenWith` qui n'est ni une Extension ni une Variante du Jeu. Cette note remplace deux points antérieurs : `rulebook` sur un Bloc « n'est pas codé » (issue #54), et `hiddenWith` limité aux ids d'Extensions (issue #10).
