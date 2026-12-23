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
