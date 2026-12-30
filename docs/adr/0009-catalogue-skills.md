---
status: accepted
date: 2026-12-14
type: grilling
depends_on: [0002-sources-officielles, 0003-pipeline-extraction, 0007-modele-contenu, 0008-contrat-outil-partie, 0010-editions-et-livrets]
---

# Catalogue des skills « ajouter un jeu »

## Question

Quels skills permettent d'ajouter un nouveau Jeu de bout en bout (sourcing, extraction, rédaction de la Synthèse et des Règles complètes, visuels, chapitrage vidéo, outils), comment sont-ils découpés et enchaînés, et quel est le critère de réussite mesuré sur Gwent ?

## Answer

Décidé avec l'utilisateur le 2026-12-14.

**Organisation des skills**
- Versionnés dans le repo, dans `.claude/skills/`. On les écrit avec le skill `writing-for-agents`.
- Chaque phase tient dans une session d'agent et se relance seule.
- Chaque phase accepte un **périmètre** : le jeu entier, ou une Extension ou une Variante précise.

| Ordre | Skill | Produit | Point d'arrêt humain |
|---|---|---|---|
| — | `add-game` | Orchestrateur. Modes « jeu entier » et « ajouter une Extension / Variante » | — |
| 1 | `source-game` | Édition, Livrets avec provenance, vidéos → squelette `game.ts` | ✋ confirmation de l'édition et des Livrets |
| 2 | `extract-rulebook` | Texte `pymupdf4llm` + pages rendues en PNG, dans un dossier de travail hors repo. Lecture visuelle si le Livret est un scan | — |
| 3 | `write-reference` | Fiches YAML + visuels WebP. Le glossaire des Symboles d'abord | — |
| 4 | `write-rules` | Règles complètes en `<Block>`, puis Synthèse dérivée du texte validé | ✋ relecture des Règles complètes contre le Livret, avant la Synthèse |
| 5 | `chapter-video` | Chapitres YouTube s'ils existent, sinon déduits de la transcription et alignés sur les Blocs | — |
| 6 | `build-tools` | Proposition d'Outils, puis code dans `tools/` (`useSessionToolState`) | ✋ choix des Outils avant de coder |

La Synthèse, la Référence et les chapitres sont validés par le contrôle strict au build, puis relus en fin de parcours.

**Critère de réussite sur Gwent**
- Gwent est ajouté uniquement via `add-game`, avec des interventions humaines limitées aux 3 points d'arrêt.
- Le build passe avec le contrôle strict (typecheck, contrôle du contenu, tests unitaires des Outils).
- La fumée e2e (dans `bun run test`) passe aussi pour Gwent. _Ajouté par [Stratégie de tests](0013-strategie-tests.md)._
- Toute correction faite hors des skills entraîne une correction du skill concerné.

**À régler par l'auteur de `chapter-video`** : comment récupérer la transcription YouTube (non vérifié). Secours : saisie manuelle.

> Révisé le 2026-12-23 (issue #15) : avant Gwent, les skills ajoutent l'Extension Agora de 7 Wonders Duel (#52). C'est le seul essai du mode « ajouter une Extension », car Gwent n'a que des Variantes. Les skills tiennent `COVERAGE.md` à jour ([Modèle de contenu](0007-modele-contenu.md)) et partent du [bilan de 7WD](../research/bilan-7wd.md).

> Précisé le 2026-12-23 (issue #16) : chaque validation humaine est datée dans un fichier versionné, sous `## Validations` : l'édition et les Livrets dans `games/<slug>/rulebooks/README.md`, les Règles complètes dans `games/<slug>/COVERAGE.md`, avec leur périmètre. La reprise d'un ajout se déduit de ces fichiers. `add-game` lance chaque lot dans son propre contexte d'agent et tient lui-même les questions et les points d'arrêt, car un sous-agent ne peut pas interroger l'utilisateur. Au point d'arrêt de `write-rules`, `game-kit check` est forcément rouge : une erreur `block-levels` « il manque la Synthèse » par nouveau Bloc, et aucune autre. Aucun texte provisoire ne la fait taire.

> Précisé le 2026-12-23 (issue #17) : `chapter-video` et `build-tools` complètent le catalogue. Leur fin se lit dans `games/<slug>/COVERAGE.md`, avec le périmètre et la date, même quand il n'y a rien à faire : ni `videos: []` ni `tools: []` ne distinguent « rien à faire » de « pas encore fait ». Sous `## Vidéos de règles`, une ligne par Vidéo donne la source de ses chapitres, ou une ligne dit qu'il n'y a aucune Vidéo. Sous `## Validations`, une ligne date le choix des Outils, « aucun » compris, suivie de la description de chaque Outil retenu et de ses cas de test avec leur résultat attendu : chaque Outil est écrit dans un nouveau contexte d'agent, qui les relit là. Les cas de test construits sont validés au même point d'arrêt : il y en a toujours trois.

> Essai du 2026-12-23 (issue #17), qui règle le point « À régler par l'auteur de `chapter-video` » : la transcription YouTube se récupère avec `yt-dlp`. La saisie manuelle reste le secours.
>
> - **Vidéo** : `wcHPgvhQWvQ` (LudoChrono - 7 Wonders Duel, 310 s), sans chapitres YouTube (`--print "%(chapters)j"` rend `NA`) ni sous-titres manuels.
> - **Version** : yt-dlp 2026.03.17.
> - **Commande** : `yt-dlp --skip-download --write-subs --write-auto-subs --sub-langs "fr-orig,fr" --sub-format json3 -o "%(id)s.%(ext)s" "https://www.youtube.com/watch?v=wcHPgvhQWvQ"`
> - **Résultat** : deux fichiers de sous-titres automatiques en français, `fr` et `fr-orig`, au contenu identique et horodatés au mot. Leur lecture a donné les 13 chapitres ci-dessous, chaque lien étant comparé au texte du Bloc. Ils ne sont pas ajoutés à `game.ts`.
>
> | Temps (s) | Chapitre | Bloc |
> |---|---|---|
> | 0 | Introduction | — |
> | 23 | Trois façons de gagner | `goal` |
> | 54 | Structure des cartes de chaque Âge | `age-structure` |
> | 77 | Tour de jeu | `player-turn` |
> | 101 | Choix des Merveilles | `wonder-selection` |
> | 123 | Lire une carte | `age-cards` |
> | 141 | Cartes vertes et jetons Progrès | `science` |
> | 165 | Cartes militaires | `military` |
> | 186 | Production, commerce et bâtiments bleus | — |
> | 211 | Payer le coût d'un Bâtiment | `resource-cost` |
> | 239 | Chaînage | `chaining` |
> | 247 | Fin de partie et décompte | `game-end` |
> | 292 | Conclusion | — |
>
> - **Limites vues** : les mots sont parfois déformés ou perdus (« coûpt », « phas visibles », « pour l' 3 » pour « l'Âge 3 »), et la vidéo elle-même simplifie les règles. La transcription situe donc les sujets, sans jamais servir de source de règle. Une phrase commence souvent au milieu d'une ligne de sous-titre : son temps exact vient du décalage de son premier mot (`tOffsetMs`). Les temps viennent du texte, sans écoute de la vidéo. Un seul essai a été fait : YouTube peut refuser la requête, et une vidéo peut n'avoir aucun sous-titre.

> Révisé le 2026-12-29 (issue #52), après l'ajout de l'Extension Agora, premier essai du mode « ajouter une Extension » :
>
> - Le premier point d'arrêt porte aussi sur le choix des Vidéos, daté dans `games/<slug>/rulebooks/README.md`.
> - Quand le Livret ne tranche pas, la lecture que l'utilisateur accepte est datée sous `## Validations` dans `games/<slug>/COVERAGE.md`, et marquée « notre lecture » dans le contenu. Ce qui vient de la FAQ de l'éditeur est marqué à part.
> - Une ligne `**Manque** (#<issue>)` est reportée par l'utilisateur : elle ne bloque aucune phase. Les Complots d'Agora attendent ainsi des photos (#73).
> - Le choix des Outils note aussi ceux qui ont été vérifiés et laissés tels quels.

> Révisé le 2026-12-30 (issue #18), après l'ajout de Gwent, premier essai du mode « Jeu entier » :
>
> - Une question se compare à toutes les sources officielles (FAQ, version originale, édition plus récente, articles de l'éditeur) avant d'être présentée. La marque du contenu dit laquelle a répondu.
> - Le premier point d'arrêt porte aussi sur les Variantes, datées dans `games/<slug>/rulebooks/README.md`.
> - Un Bloc de Variante qui remplace une règle de base commence par « Remplace … ».
> - Les cas des Outils couvrent aussi la saisie et l'état de la Partie, pour éviter un arrêt de plus.
> - Lancées par `add-game`, les phases lui laissent le build et les tests de la racine.
