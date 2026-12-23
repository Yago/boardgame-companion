# Couverture des Livrets — 7 Wonders Duel

Une ligne par page de Livret (index de page du PDF, comme `page={N}`) : les Blocs et les Fiches qui la couvrent, ou la raison de son absence. Toute PR qui ajoute, déplace ou retire du contenu met ce tableau à jour. « Manque » veut dire que des règles de la page ne sont pas encore dans l'app.

État au 2026-12-23.

## Jeu de base (`base.pdf`)

| Page | Contenu                                              | Couverture                                                                                                                                                                                                  |
| ---- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Couverture                                           | Exclue : pas de règle                                                                                                                                                                                       |
| 2    | Bienvenue                                            | `introduction`                                                                                                                                                                                              |
| 3    | Matériel, aperçu et but du jeu                       | `components`, `goal`                                                                                                                                                                                        |
| 4    | Éléments de jeu                                      | `wonder-card`, `military-tokens`, `progress-tokens`, `conflict-pawn`, `game-board`, `coins`                                                                                                                 |
| 5    | Cartes Âge et Guilde, coût des cartes                | `age-cards`, `card-cost`                                                                                                                                                                                    |
| 6    | Préparation                                          | `board`                                                                                                                                                                                                     |
| 7    | Sélection des Merveilles, un paquet par Âge          | `wonder-selection`, `age-decks`                                                                                                                                                                             |
| 8    | Construire, coût en ressources, production, commerce | `building`, `resource-cost`, `trade`                                                                                                                                                                        |
| 9    | Exemples de commerce, coût en pièces, chaînages      | `trade`, `coin-cost`, `coin-and-resource-cost`, `chaining`                                                                                                                                                  |
| 10   | Déroulement, structure, tour de jeu, actions 1 et 2  | `game-flow`, `age-structure`, `player-turn`, `build-building`, `discard` ; Fiche `play-again`                                                                                                               |
| 11   | Construire une Merveille, fin d'un Âge               | `build-wonder`, `end-of-age`                                                                                                                                                                                |
| 12   | Militaire, science, suprématies                      | `military`, `science`, `military-supremacy`, `scientific-supremacy` ; Fiche `scales`                                                                                                                        |
| 13   | Fin de partie, victoire civile                       | `game-end`, `civilian-victory`, `tie-break` ; crédits exclus                                                                                                                                                |
| 14   | Effets des jetons Militaire et Progrès               | Fiches `looting`, `agriculture`, `architecture`, `economy`, `law`, `masonry`, `mathematics`, `philosophy`, `strategy`, `theology`, `urbanism`                                                               |
| 15   | Effets des cartes Âge                                | Fiches de `reference/` : `resources.yaml`, `common-symbols.yaml` (sauf `play-again`), `card-effects.yaml`, `science.yaml` (sauf `scales`), `chaining.yaml`                                                  |
| 16   | Effets des Guildes                                   | Fiches `shipowners-guild`, `builders-guild`, `merchants-guild`, `magistrates-guild`, `tacticians-guild`, `scientists-guild`, `moneylenders-guild`                                                           |
| 17   | Effets des Merveilles                                | Fiches `play-again`, `circus-maximus`, `colossus`, `great-lighthouse`, `hanging-gardens`, `great-library`, `mausoleum`, `piraeus`, `pyramids`, `sphinx`, `statue-of-zeus`, `temple-of-artemis`, `via-appia` |
| 18   | Liste des cartes sans chaînage                       | **Manque** (#50)                                                                                                                                                                                            |
| 19   | Liste des cartes avec chaînage                       | **Manque** (#50)                                                                                                                                                                                            |
| 20   | Structure des cartes de chaque Âge                   | `age-structure`                                                                                                                                                                                             |

## Extension Pantheon (`pantheon.pdf`)

| Page | Contenu                                                   | Couverture                                                                                                                             |
| ---- | --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Couverture                                                | Exclue : pas de règle                                                                                                                  |
| 2    | Matériel, aperçu                                          | `pantheon-components`                                                                                                                  |
| 3    | Cartes Divinité, Porte, Grand Temple                      | `divinity-cards`, `gate-card`, `grand-temple-cards`                                                                                    |
| 4    | Plateau Panthéon, jetons Mythologie et Offrande           | `pantheon-board`, `mythology-tokens`, `offering-tokens`                                                                                |
| 5    | Jeton Serpent, pion Minerve, Merveilles et jetons Progrès | `snake-token`, `minerva-pawn`, `pantheon-wonders-progress`                                                                             |
| 6    | Préparation de l'Âge I                                    | `pantheon-setup-age-1`                                                                                                                 |
| 7    | Préparation des Âges II et III                            | `pantheon-setup-age-2`, `pantheon-setup-age-3`                                                                                         |
| 8    | Cartes cachées, Grand Temple                              | `pantheon-hidden-cards`, `grand-temple`                                                                                                |
| 9    | Activer une carte du Panthéon                             | `pantheon-activation`                                                                                                                  |
| 10   | Fin de partie                                             | `pantheon-scoring` ; crédits exclus                                                                                                    |
| 11   | Divinités mésopotamiennes et phéniciennes                 | Fiches `enki`, `ishtar`, `nisaba`, `astarte`, `baal`, `tanit`                                                                          |
| 12   | Divinités grecques et égyptiennes                         | Fiches `aphrodite`, `hades`, `zeus`, `anubis`, `isis`, `ra`                                                                            |
| 13   | Divinités romaines                                        | Fiches `mars`, `minerva`, `neptune` ; image de l'exemple de Minerve : `minerva-pawn`                                                   |
| 14   | Porte, Sanctuaire, Théâtre Divin                          | Fiches `gate`, `sanctuary`, `divine-theater`                                                                                           |
| 15   | Mysticisme, Poliorcétique, Ingénierie                     | Fiches `mysticism`, `poliorcetics`, `engineering`                                                                                      |
| 16   | FAQ                                                       | Fiches `enki`, `ishtar`, `nisaba`, `anubis`, `ra`, `minerva`, `neptune`, `engineering` ; Blocs `divinity-cards`, `pantheon-activation` |

## Extension Agora (`agora.pdf`)

**Manque** : les 20 pages (#52). Le tableau par page est créé avec le contenu.

## Aide de jeu (`helpsheet.pdf`)

Exclue : ses 2 pages résument le Livret de base, qui fait foi.

## Merveille promo La Messe d'Essen (`messe-essen.pdf`)

| Page | Contenu              | Couverture                                 |
| ---- | -------------------- | ------------------------------------------ |
| 1    | La Messe d'Essen     | Fiche `messe-essen`                        |
| 2    | Traduction anglaise  | Exclue : traduction anglaise de la page 1  |
| 3    | Traduction allemande | Exclue : traduction allemande de la page 1 |
