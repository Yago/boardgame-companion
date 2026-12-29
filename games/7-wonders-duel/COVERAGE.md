# Couverture des Livrets — 7 Wonders Duel

Une ligne par page de Livret (index de page du PDF, comme `page={N}`) : les Blocs et les Fiches qui la couvrent, ou la raison de son absence. Toute PR qui ajoute, déplace ou retire du contenu met ce tableau à jour. « Manque » veut dire que des règles de la page ne sont pas encore dans l'app.

État au 2026-12-29.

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
| 18   | Liste des cartes sans chaînage                       | `card-list`                                                                                                                                                                                                 |
| 19   | Liste des cartes avec chaînage                       | `card-list`                                                                                                                                                                                                 |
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

Les Règles complètes, validées, et les Synthèses sont écrites pour les quatre Sections ; restent les Fiches des Complots (#73). Nouvelles catégories de Fiches : `senate` (Sénat et Sénateurs, écrite), `decrees` (Décrets, écrite ; leurs noms sont les nôtres, le Livret n'en donne pas) et `conspiracies` (Complots), à écrire. Le Livret décrit les effets des Complots par pictogramme, sans dire quelle carte porte lequel.

| Page | Contenu                                                                     | Couverture                                                                                                                                                                                                                                                                                  |
| ---- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Couverture                                                                  | Exclue : pas de règle                                                                                                                                                                                                                                                                       |
| 2    | Matériel, aperçu                                                            | `agora-components`, `agora-goal`                                                                                                                                                                                                                                                            |
| 3    | Cartes Sénateur et Complot, jetons Décret                                   | `senator-cards`, `conspiracy-cards`, `decree-tokens` ; Fiches `senator-cost`, `current-age`, `either-player`. **Manque** (#73) : Fiches `conspiracies` ; une seule carte Complot est nommée, « Coup de Théâtre »                                                                            |
| 4    | Cubes Influence, plateau Sénat                                              | `influence-cubes`, `senate-board` (avec les points et la face du Décret de chaque Chambre, qui ne sont que sur l'image) ; Fiche `influence-cube`                                                                                                                                            |
| 5    | Merveilles, jetons Progrès et Militaire, carnet de score, carte Aide de jeu | `agora-wonders-progress` (avec le logo de l'extension, sans Fiche : il ne sert qu'à trier le matériel après la partie), `agora-military-tokens`, `agora-score-pad` ; Fiches `curia-julia`, `knossos`, `corruption`, `organized-crime`, `placement-token`, `removal-token` (effets p. 16-17) |
| 6    | Mise en place                                                               | `agora-setup` ; Fiches `decree-face-up`, `decree-face-down`                                                                                                                                                                                                                                 |
| 7    | Mise en place, vue d'ensemble                                               | `agora-setup` ; piste militaire en image : `agora-military`                                                                                                                                                                                                                                 |
| 8    | Structure de cartes de chaque Âge                                           | `agora-age-structure`, `agora-end-of-age`                                                                                                                                                                                                                                                   |
| 9    | Déroulement, recruter un Sénateur, Politicien                               | `agora-game-flow`, `recruit-senator`, `politician` ; Fiches `senator-cost`, `left-section`, `center-section`, `right-section` (nombre d'actions au Sénat)                                                                                                                                   |
| 10   | Placement et Déplacement d'Influence                                        | `senate-actions` ; Fiches `place-influence`, `move-influence` (précisions), `left-section`, `center-section`, `right-section` (répartition des cubes)                                                                                                                                       |
| 11   | Comploteur, préparer et déclencher un Complot                               | `conspirator`, `prepare-conspiracy`, `trigger-conspiracy` ; Fiches `conspirator-effect`, `plot`                                                                                                                                                                                             |
| 12   | Résumé des actions, contrôler une Chambre, Suprématie Politique             | `agora-player-turn`, `chamber-control`, `political-supremacy`                                                                                                                                                                                                                               |
| 13   | Fin de partie, Agora avec Pantheon                                          | `agora-game-end`, `agora-scoring`, `agora-with-pantheon` ; Fiche `senate-control`. La structure avec les deux Extensions n'est que sur la carte Aide de jeu, absente du Livret                                                                                                              |
| 14   | Effets des Sénateurs, Décrets (8 sur 16)                                    | Fiches `left-section`, `center-section`, `right-section`, `conspirator-effect`, `current-age`, `either-player`, `decree-yellow-cost`, `decree-red-cost`, `decree-green-cost`, `decree-wonder-cost`, `decree-blue-coins`, `decree-green-coins`, `decree-yellow-coins`, `decree-red-coins`    |
| 15   | Décrets (8 sur 16)                                                          | Fiches `decree-wonder-coins`, `decree-brown-discount`, `decree-grey-discount`, `decree-blue-cards`, `decree-shield`, `decree-discard`, `decree-chaining`, `decree-conspirator`                                                                                                              |
| 16   | Effets des Merveilles                                                       | Fiches `curia-julia`, `knossos`                                                                                                                                                                                                                                                             |
| 17   | Effets des jetons Progrès, Complots et jetons Militaire                     | **Manque** (#73) : Fiches `conspiracies` (2 effets). Bloc `agora-military` ; Fiches écrites : `corruption`, `organized-crime`, `placement-token`, `removal-token`, `place-influence`, `move-influence`, `remove-influence`                                                                  |
| 18   | Effets des Complots                                                         | **Manque** (#73) : Fiches `conspiracies` (7 effets), avec la lecture C des Validations                                                                                                                                                                                                      |
| 19   | Effets des Complots                                                         | **Manque** (#73) : Fiches `conspiracies` (6 effets) ; point D des Validations : texte imprimé, sans trancher                                                                                                                                                                                |
| 20   | FAQ en ligne, crédits                                                       | Exclue : pas de règle                                                                                                                                                                                                                                                                       |

## Aide de jeu (`helpsheet.pdf`)

Exclue : ses 2 pages résument le Livret de base, qui fait foi.

## Merveille promo La Messe d'Essen (`messe-essen.pdf`)

| Page | Contenu              | Couverture                                 |
| ---- | -------------------- | ------------------------------------------ |
| 1    | La Messe d'Essen     | Fiche `messe-essen`                        |
| 2    | Traduction anglaise  | Exclue : traduction anglaise de la page 1  |
| 3    | Traduction allemande | Exclue : traduction allemande de la page 1 |

## Vidéos de règles

- `RyKDr-Wy_GE` (Extension Agora) : chapitres déduits de la transcription, le 2026-12-29.

## Validations

- Règles complètes relues contre le Livret le 2026-12-29 : Extension Agora.
- Lectures acceptées le 2026-12-29 : Extension Agora. Ni le Livret ni la FAQ de l'éditeur ne répondent ; le contenu les marque « notre lecture ».
  - A. Un cube Influence déplacé révèle un Décret face cachée : Fiche `move-influence`.
  - B. « Ignorer 1 symbole du coût » en Pièces (p. 14) : tout le coût en Pièces. Fiches `decree-yellow-cost`, `decree-red-cost`, `decree-green-cost`.
  - C. « Carte placée en fin de structure » (p. 18) : la rangée du haut, même recouverte. À écrire dans la Fiche du Complot concerné, qui manque encore.
  - D. Un Décret face cachée déplacé par un Complot (p. 19) est-il révélé ? Non tranché : le contenu garde le texte imprimé.
  - E. Le Mausolée, Hadès et La Messe d'Essen ne peuvent pas donner un Sénateur : Fiches `mausoleum`, `hades`, `messe-essen`.
  - F. Paquet d'Âge III avec Pantheon et Agora : selon Pantheon d'abord, puis ajouter les 3 Sénateurs. Bloc `agora-setup`.
- Outils choisis le 2026-12-29 : Extension Agora, Coûts (`costs`, modifié) ; cas construits validés. Points (`points`) vérifié pour Agora et laissé tel quel : la ligne Sénat et le départage aux cartes bleues suivent déjà le Livret (p. 13). Aucun nouvel Outil.
  - `costs` : calcule aussi le symbole à ignorer pour payer le moins avec un Décret « Coût réduit » (p. 14), et l'affiche ; on saisit en plus, à chaque achat et seulement avec Agora, « Aucun », « Carte jaune, rouge ou verte » ou « Merveille » ; ne couvre pas les productions au choix, Architecture et Maçonnerie (à retirer soi-même avant), le chaînage, l'argent rendu par Économie, le coût d'un Sénateur ; n'exige aucune Extension.
  - Règles des cas, p. 14 : pour une carte jaune, rouge ou verte, 1 ressource ou tout le coût en pièces (lecture B) ; pour une Merveille, 1 ressource, jamais les pièces. À égalité, la ressource plutôt que les pièces : avec Économie, l'adversaire récupère l'argent des achats. Bruno achète, et ne produit que ce qui est écrit.
  - `costs`, « construit : Fortifications (2 Pierres, 1 Argile, 1 Papyrus), Bruno produit 2 Pierres et Antoine 1 Argile » → 5 sans Décret, 2 avec celui des cartes, Argile ignorée.
  - `costs`, « construit : Atelier de siège (3 Bois, 1 Verre), Antoine produit 2 Bois » → 14 sans Décret, 10 avec celui des cartes, 1 seul Bois ignoré.
  - `costs`, « construit : Prétoire (8 pièces) » → 8 sans Décret, 0 avec celui des cartes, tout le coût en pièces ignoré.
  - `costs`, « construit : Caravansérail (2 pièces, 1 Verre, 1 Papyrus), Antoine produit 1 Verre » → 7 sans Décret, 4 avec celui des cartes, Verre ignoré.
  - `costs`, « construit : Forum (3 pièces, 1 Argile) » → 5 sans Décret, 2 avec celui des cartes, pièces ignorées.
  - `costs`, « construit : Forum (3 pièces, 1 Argile), Antoine produit 1 Argile » → 6 sans Décret, 3 avec celui des cartes, Argile ignorée.
  - `costs`, « construit : Bibliothèque (1 Pierre, 1 Bois, 1 Verre), Bruno produit 1 Pierre et 1 Verre, Antoine 2 Pierres » → 2 sans Décret, 0 avec celui des cartes, Bois ignoré.
  - `costs`, « construit : Curia Julia (1 ressource de chaque), Antoine produit 1 Verre » → 11 sans Décret, 8 avec celui des Merveilles, Verre ignoré.
  - `costs`, « construit : Merveille fictive (1 Argile, 3 pièces) » → 5 sans Décret, 3 avec celui des Merveilles, Argile ignorée.
  - `costs`, « construit : Fortifications (2 Pierres, 1 Argile, 1 Papyrus), Bruno produit 2 Pierres et a le Décret −1 marron, Antoine produit 1 Argile et 1 Papyrus » → 5 sans Décret « Coût réduit », 2 avec celui des cartes, Papyrus ignoré.
  - `costs`, « construit : Atelier de siège (3 Bois, 1 Verre), Bruno a le Bois à prix fixe, Antoine produit 2 Bois » → 5 sans Décret, 3 avec celui des cartes, Verre ignoré.
  - `costs`, « construit : Haras (1 Argile, 1 Bois), Bruno produit tout » → 0 sans Décret, 0 avec celui des cartes, rien à ignorer.
  - `costs`, « construit : Fortifications avec le Décret des cartes, puis Agora désactivée » (mêmes productions que le premier cas) → 5 : sans Agora, le Décret est sans effet.
