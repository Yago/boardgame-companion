# Couverture des Livrets — Gwent

Une ligne par page de Livret (index de page du PDF, comme `page={N}`) : les Blocs et les Fiches qui la couvrent, ou la raison de son absence. Toute PR qui ajoute, déplace ou retire du contenu met ce tableau à jour. « Manque » veut dire que des règles de la page ne sont pas encore dans l'app.

État au 2026-12-29 : `rules.pdf` et `game-modes.pdf` sont retranscrits ; les Fiches `symbols`, `factions`, `unit-abilities`, `special-cards`, `weather` et `leaders` (14 Chefs sur 25) sont écrites, les quatre Sections ont leurs Blocs de base et ceux des cinq Variantes. Les Règles complètes sont validées (voir [Validations](#validations)) et tous les Blocs ont leur Synthèse ; restent à écrire, d'après photos (#78), les 11 autres Chefs et l'étoile noire.

Catégories de Fiches :

- `symbols` (Symboles) : positions, Force, Force de Héros, Passive, étoile blanche, emplacements du plateau ;
- `factions` (Factions) : les cinq factions, avec leur thème (p. 8) et leur capacité (p. 9) ;
- `unit-abilities` (Capacités des Unités) : 11 capacités ;
- `special-cards` (Cartes Spéciales) : Sonnerie de la charge, Leurre, Mardrome, Incinération ;
- `weather` (Cartes Météo) : 5 cartes ;
- `leaders` (Chefs) : `rules.pdf` en cite trois, `game-modes.pdf` douze, ces trois compris, avec leur effet en Solo seulement. Sur les 25 de la boîte, 14 ont un texte officiel et leur Fiche : `eredin-king-of-the-wild-hunt`, `eredin-bringer-of-death`, `eredin-breacc-glas`, `emhyr-the-relentless`, `foltest-king-of-temeria`, `foltest-lord-commander-of-the-north`, `foltest-son-of-medell`, `foltest-the-siegemaster`, `foltest-the-steel-forged`, `arnjolf-the-patricide`, `crach-wild-boar-of-the-sea`, `eist-king-of-cintra`, `harald-the-cripple`, `king-bran-the-unifier` ; **Manque** (#78) pour les 11 autres, d'après photos : Envahisseur du Nord, Empereur du Nilfgaard, La Flamme Blanche, Sa Majesté impériale (Nilfgaard), Destructeur de Mondes, Commandant des Cavaliers Pourpres (Monstres), La Pâquerette des vallées, L'espoir des Aen Seidhe, La Belle, Reine de Dol Blathanna, Elfe de sang pur (Scoia'tael).

Les erreurs probables, les divergences et les questions des deux Livrets sont dans [rulebooks/README.md](rulebooks/README.md#erreurs-probables-de-rulespdf), les décisions sous [Validations](#validations). Ce qui n'y est pas tranché garde le texte imprimé.

## Livret de règles (`rules.pdf`)

| Page | Contenu                                                                     | Couverture                                                                                                                                                                                                                                                                                                                           |
| ---- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1    | Couverture                                                                  | Exclue : pas de règle                                                                                                                                                                                                                                                                                                                |
| 2    | Présentation, choix de la faction, composition du deck, matériel par joueur | `introduction`, `deck-building`, `player-components`                                                                                                                                                                                                                                                                                 |
| 3    | Rythme du jeu, gagner, disposition du plateau                               | `game-flow`, `winning`, `board-layout` ; Fiches `melee`, `ranged`, `siege`, `discard-pile`, `leader-slot`, `horn-slot`                                                                                                                                                                                                               |
| 4    | Cartes Chef, Carte Unité, Héros, capacités                                  | `leader-cards`, `unit-cards`, `heroes`, `unit-card-abilities` ; Fiches `strength`, `hero-strength`, `passive`, `melee-or-ranged`, `king-bran-the-unifier` (carte montrée en anglais)                                                                                                                                                 |
| 5    | Cartes Spéciales, deck de réserve, jetons gemmes                            | `special-cards`, `reserve-deck`, `gem-tokens`, `board-layout` (pose des gemmes)                                                                                                                                                                                                                                                      |
| 6    | Début de partie, tour de jeu, résolution d'une manche, règle d'or           | `first-player`, `starting-hand`, `turn-options`, `round-end`, `golden-rule`                                                                                                                                                                                                                                                          |
| 7    | Jouer une carte, cartes défaussées, tenir le score, fin de partie           | `playing-a-card`, `discarded-cards`, `score-track`, `game-end`                                                                                                                                                                                                                                                                       |
| 8    | Initiation : decks préconstruits, thèmes des factions                       | **Manque** (#78) : Fiche `symbols` : `Étoile noire`, sans visuel tant que le Livret ne la montre pas (sa règle est dans `white-star` et `starter-decks`) ; écrits : `starter-decks` ; Fiches `monsters`, `nilfgaard`, `northern-realms`, `scoiatael`, `skellige` (thèmes ; leur `page` est la 9, celle de la capacité), `white-star` |
| 9    | Capacités des factions, capacités des Cartes Unité (5 sur 11)               | Fiches `monsters`, `nilfgaard`, `northern-realms`, `scoiatael`, `skellige` ; Fiches `agile`, `commanders-horn-ability`, `medic`, `morale-boost`, `muster`                                                                                                                                                                            |
| 10   | Capacités des Cartes Unité (6 sur 11), Cartes Spéciales                     | Fiches `tight-bond`, `scorch-row`, `spy`, `summon-avenger`, `berserker`, `mardrome-ability` ; Fiches `commanders-horn-card`, `decoy`, `mardrome-card`, `scorch-card`                                                                                                                                                                 |
| 11   | Cartes Météo, FAQ                                                           | `multiple-effects`, `multiple-weather`, `continuous-effects` ; Fiches `tight-bond` (exemple), `scorch-card` (Pirate du Clan Dimun), `biting-frost`, `impenetrable-fog`, `torrential-rain`, `skellige-storm`, `clear-weather`, `eredin-bringer-of-death`, `emhyr-the-relentless`                                                      |
| 12   | Matériel, crédits                                                           | `components` ; crédits exclus                                                                                                                                                                                                                                                                                                        |

### Noms qui sont les nôtres

Le Livret imprime ces pictogrammes sans les nommer. Les noms des Fiches suivent le glossaire de [rulebooks/README.md](rulebooks/README.md#glossaire-des-pictogrammes) : « Combat rapproché ou à distance », « Force », « Force de Héros ». Ceux des emplacements reprennent la légende du plateau (p. 3) : « Pile de défausse », « Emplacement de la Carte Chef », « Emplacement de la Sonnerie de la charge ». Le flocon qui marque la zone Météo du plateau n'a pas sa Fiche : c'est le pictogramme de `biting-frost`, qui le dit.

Le Livret donne le même nom à une capacité et à une carte, « Sonnerie de la charge » et « Mardrome » : les Fiches ajoutent « (capacité) » et « (carte) ».

### Ce qui ne vient pas du Livret

Marqué dans le texte des Fiches et des Blocs. Les sources sont dans [docs/research/gwent-cartes-en-ligne.md](../../docs/research/gwent-cartes-en-ligne.md).

- « Carte d'Aide » : la carte de la boîte, lue sur une photo. `summon-avenger` (la carte se cherche dans le deck de réserve et se joue immédiatement).
- « D'après la version anglaise » : photos de cartes et articles de l'éditeur, règles anglaises de la 1re édition. `berserker` et `summon-avenger` (cartes amenées, avec leur nom anglais), `scorch-card` (le Pirate du Clan Dimun ne se défausse pas lui-même).
- Cartes Chef françaises, lues sur des photos : `emhyr-the-relentless` (complétée par la FAQ du Livret), `foltest-the-siegemaster`, `eredin-king-of-the-wild-hunt`.
- « Traduit de la carte anglaise » : photos de l'éditeur. Les dix autres Fiches `leaders`, sauf `eredin-bringer-of-death`, qui vient de la FAQ du Livret. « Nom français à vérifier » : nom du jeu vidéo, pour quatre Foltest et `eredin-breacc-glas`. Nom français non trouvé : `crach-wild-boar-of-the-sea`, `eist-king-of-cintra`.
- Règles anglaises, entretien avec l'auteur du Solo et « notre lecture » : la liste, décision par décision, est sous [Validations](#validations).

### Ce que le Livret ne montre pas

À régler avec des photos de la boîte (#78 pour les Cartes Chef et l'étoile noire) :

- les Cartes Chef : seul King Bran est montré, en anglais ; Eredin et Emhyr ne sont que cités, les autres sont absents. Photographier d'abord les 11 Chefs sans Fiche et Eredin Le Mortifère (carte non vue : Active ou Passive, carte jouée ou reprise en main), puis les dix traduits de l'anglais, pour leur nom et leur texte français ;
- les cartes d'Aide des cinq factions (2 par faction), dont aucune n'est montrée ;
- une carte à étoile noire de Skellige, pour la Fiche « Étoile noire » ;
- les cartes du deck de réserve, et celles qui les amènent : leur nom français, pour remplacer les noms anglais de `berserker` et `summon-avenger` ;
- les cartes à Rassemblement : quelles sont les « cartes spécifiées » ;
- le Pirate du Clan Dimun, pour le pictogramme d'Incinération qu'il porte ;
- le côté 100 d'un jeton de score et les deux faces du jeton pièce de monnaie ;
- un Héros français, pour le mot de son bandeau (« HÉRO » p. 4, « Héros » dans le texte).

## Modes de jeu (`game-modes.pdf`)

Les Blocs portent la `variant` indiquée, avec `rulebook="game-modes"` et leur `page`. Les clarifications de capacités vont dans des Blocs : elles changent, dans une seule Variante, l'effet de Fiches de base qui restent telles quelles. Ce Livret n'a aucun pictogramme nouveau : ceux qu'il imprime ont leur catégorie dans le tableau de `rules.pdf`.

| Page | Contenu                                                                       | Couverture                                                                                                                                                                                                                                                                                                                                         |
| ---- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Couverture                                                                    | Exclue : pas de règle                                                                                                                                                                                                                                                                                                                              |
| 2    | Avancé ; Tournois                                                             | Variante `advanced` : `advanced-deck` ; Variante `tournament` : `tournament-decks` (trois decks, composition, choix du premier deck), `tournament-match` (deux parties sur trois, changement de deck)                                                                                                                                              |
| 3    | Chacun pour soi                                                               | Variante `free-for-all` : `free-for-all-start` (3 à 5 joueurs, premier joueur), `free-for-all-turns` (sens du jeu, fin de manche), `free-for-all-next-round` (premier joueur des manches suivantes), `free-for-all-abilities` (clarification des capacités), `free-for-all-scoring` (points par manche, points à gagner)                           |
| 4    | 2 VS 2                                                                        | Variante `two-vs-two` : `two-vs-two-teams` (équipes, factions, main), `two-vs-two-board` (plateau, défausse et gemmes communes, Force), `two-vs-two-turns` (ordre des tours, passer), `two-vs-two-abilities` (clarification des capacités ; Emhyr var Emreis La Flamme Blanche y est cité sans `<Symbol>`, sa Fiche `leaders` étant reportée, #78) |
| 5    | Gwent Solo : mise en place, déroulement                                       | Variante `solo` : `solo-decks` (factions, decks, cartes Météo retirées), `solo-leader-cards` (Chefs, gemmes), `solo-first-player` (premier joueur, main de départ), `solo-turns` (tour de l'adversaire), `solo-round-end` (calcul de la Force, gemme perdue) ; nom de l'auteur du mode exclu : pas de règle                                        |
| 6    | Gwent Solo : construction de deck, Chef, capacités des cartes de l'adversaire | Variante `solo` : `solo-deck-building` (option construction de deck), `solo-leader-option` (option Chef), `solo-card-abilities` (7 capacités des cartes de l'adversaire)                                                                                                                                                                           |
| 7    | Gwent Solo : capacités des factions, Chefs des Monstres et de Nilfgaard       | Variante `solo` : `solo-faction-abilities` (Royaumes du Nord, Scoia'tael), `solo-leader-abilities` (Chefs de l'adversaire : 3 Monstres, 4 Nilfgaard ; ceux dont la Fiche `leaders` est reportée, #78, sont cités sans `<Symbol>`)                                                                                                                  |
| 8    | Gwent Solo : Chefs de Scoia'tael et de Skellige                               | Variante `solo` : `solo-leader-abilities` (Chefs de l'adversaire : 2 Scoia'tael, 3 Skellige ; la `page` du Bloc est la 7, où la liste commence) ; mentions légales exclues                                                                                                                                                                         |

### Ce que ce Livret ne montre pas

À régler avec les photos des Cartes Chef déjà demandées plus haut :

- l'effet normal des Chefs cités qui n'ont pas de Fiche `leaders`, dont le Livret ne donne que l'effet en Solo ; en priorité Eredin Destructeur de Mondes, dont la 2e édition anglaise échange l'effet avec celui d'Eredin Le Mortifère ;
- les Chefs absents de la liste et sans Fiche `leaders` ;
- le nom français d'« Arnjolf The Patricide », imprimé en anglais, et de « King Bran ».

## Vidéos de règles

- `d9nO2dAG-Fg` (jeu entier) : chapitres YouTube, plus 6 déduits de la transcription (1:01, 1:19, 1:28, 1:38, 3:41 et 4:01) ; approuvés par l'utilisateur le 2026-12-29, deux temps recalés ensuite sur le premier mot (1:29 → 1:28, 3:39 → 3:41).
  - Erreur à 3:26 (Froid Mordant) et à 7:17 (Pluie Torrentielle) : la Force est « réduite de 1 », la rangée de siège passe de 14 à 12 ; Livret, p. 11 : elle est réduite **à** 1.

## Validations

- Règles complètes relues contre le Livret le 2026-12-29 : jeu entier, soit les 49 Blocs des quatre Sections, les cinq Variantes comprises.
- Lectures acceptées le 2026-12-29 : jeu entier. « 2e éd. » est la 2e édition anglaise, avec sa page ; « 1re éd. », les règles anglaises de la 1re. Dans le contenu, « la FAQ » est celle du Livret (p. 11) : la FAQ officielle de BoardGameGeek n'a pas pu être lue.
  - Erreurs du Livret, corrigées et signalées dans le texte :
    - A. « Maximum 22 Cartes Unités » (p. 2) : minimum. Appui : `game-modes.pdf` p. 2, 1re éd. p. 2, 2e éd. p. 16. Bloc `deck-building`.
    - B. « Ils doivent le faire une carte à la fois » (p. 6) : peuvent. Appui : 1re éd., 2e éd. p. 6. Bloc `starting-hand`.
    - C. Skellige, « troisième tour » (p. 9) : troisième manche. Appui : 1re éd. p. 9, 2e éd. p. 16. Fiche `skellige`.
    - D. « 1 carte Leader seulement » (`game-modes.pdf` p. 2) : Carte Chef. Appui : même carte, mot resté en anglais. Bloc `tournament-decks`.
  - Jeu de base :
    - E. Une carte Météo touche les deux camps. 2e éd. p. 11 et 18 (présenté comme notre lecture ; la source a été trouvée ensuite). Fiches `biting-frost`, `impenetrable-fog`, `torrential-rain`, `skellige-storm`.
    - F. Médecin : la défausse de son joueur. 2e éd. p. 17. Fiche `medic`.
    - G. Espion : la défausse du joueur chez qui il est posé. 2e éd. p. 13. Fiche `spy`.
    - H. Incinération (rangée) : les Héros comptent dans les 10, sans être défaussés. Notre lecture. Fiche `scorch-row`.
    - I. Skellige : deux Unités non-Héros (Livret), capacités appliquées (2e éd. p. 16), nouveau tirage si une autre carte sort (notre lecture). L'article de l'éditeur sur Skellige dit le contraire sur les deux derniers points. Fiche `skellige`.
    - J. Première manche à égalité : le même joueur commence la suivante. 2e éd. p. 13. Bloc `round-end`.
    - K. Cartes échangées au départ : remélangées après les deux échanges. 2e éd. p. 6 (présenté comme notre lecture ; la source a été trouvée ensuite). Bloc `starting-hand`.
    - L. L'adversaire a passé : on peut encore utiliser son Chef. Notre lecture. Bloc `turn-options`.
    - M. Main vide : Chef si possible, sinon passer. Notre lecture. Bloc `turn-options`.
    - N. Égalité entre deux Nilfgaard : chacun retire une gemme. Notre lecture. Fiche `nilfgaard`.
    - O. Deux Scoia'tael : on lance la pièce. Notre lecture. Fiche `scoiatael`.
  - Modes à plusieurs :
    - P. Avancé et Tournois : Héros compris dans les 22 Unités et les 130 de Force (notre lecture), deck de réserve exclu. La 2e éd. (p. 19) n'exclut la réserve que du total de Force, et en Avancé seulement ; pour les 22 cartes et pour Tournois, c'est notre lecture. Blocs `advanced-deck`, `tournament-decks`.
    - Q. Chacun pour soi : ni plateau, points sur papier (2e éd. p. 23), ni gemmes (notre lecture). Bloc `free-for-all-start`.
    - R. Chacun pour soi, égalité en tête à la dernière manche : partie nulle. 2e éd. p. 23. Bloc `free-for-all-scoring`.
    - S. Chacun pour soi, plusieurs joueurs ont marqué le plus : tirage au sort entre eux. Notre lecture. Bloc `free-for-all-next-round`.
    - T. Chacun pour soi, Incinération (rangée) : calculée séparément pour chaque adversaire. Notre lecture. Bloc `free-for-all-abilities`.
    - U. 2 VS 2 : l'équipe choisit lequel de ses joueurs commence. 2e éd. p. 22 (dans un exemple). Bloc `two-vs-two-turns`.
    - V. 2 VS 2, Sonnerie de la charge : la carte et la capacité, qui ne double toujours pas sa propre unité. Notre lecture. Bloc `two-vs-two-abilities`.
    - W. 2 VS 2, Leurre sur l'unité du coéquipier : dans la main de celui qui joue le Leurre. Notre lecture. Bloc `two-vs-two-abilities`.
  - Gwent Solo :
    - X. Les deux factions sont différentes. 2e éd. p. 24. Bloc `solo-decks`.
    - Y. Météo de l'adversaire : une autre carte dans le même tour, là où le Livret (p. 5) et l'article de l'éditeur disent un autre tour. 2e éd. p. 24. Bloc `solo-turns`.
    - Z. Option construction de deck : pas de Météo dans le deck du joueur (2e éd. p. 24) ; l'adversaire garde les siennes et Temps Dégagé reste permis (notre lecture). Bloc `solo-deck-building`.
    - AA. Sonnerie, égalité complète : le joueur choisit la ligne. 2e éd. p. 25. Bloc `solo-card-abilities`.
    - AB. Leurre : la carte cachée entre en jeu avant le calcul de la Force. Notre lecture, tirée de l'entretien avec l'auteur : il parle de cartes révélées en fin de manche qui portent un coup fatal, sans citer le Leurre ni le calcul. Bloc `solo-card-abilities`.
    - AC. Pile de Chefs : inutile sans l'option Chef. Notre lecture. Bloc `solo-leader-cards`.
    - AD. Emhyr La Flamme Blanche : jusqu'à la fin de la partie. 2e éd. p. 26. Bloc `solo-leader-abilities`.
    - AE. Harald : on mélange ensuite le deck. 2e éd. p. 27. Bloc `solo-leader-abilities`.
    - AF. King Bran : moitié arrondie vers le bas. 2e éd. p. 27. Bloc `solo-leader-abilities`.
  - Tout autre point flou : non tranché, le contenu garde le texte imprimé. Par exemple, un Chef par coéquipier ou non en 2 VS 2, et une partie nulle en Tournois.
- Présentation acceptée le 2026-12-29 : jeu entier.
  - `starter-decks` suit `deck-building` et ses Blocs de Variante ; `playing-a-card` et les Blocs sur les cartes passent avant `round-end`.
  - Un Bloc de Variante qui remplace une règle de base commence par « Remplace … ». Masquer les Blocs remplacés : #79. La figure de `board-layout` est masquée en Chacun pour soi ; sa légende reste.
  - Le renvoi de `round-end` vers les capacités de fin de manche, absent du Livret, est gardé.
- Cartes Chef, accepté le 2026-12-29 : 14 Fiches d'après un texte officiel, 4 en français et 10 traduites de l'anglais et signalées comme telles ; les 11 autres et l'étoile noire attendent des photos (#78).
- Lecture acceptée le 2026-12-29 : jeu entier.
  - AG. Une Météo fait passer à 1 une Unité de Force 0, comme la Vache. 2e éd. p. 18 (« Sets the Strength of all Units to 1 »). Remplace, le 2026-12-30, une première lecture qui la laissait à 0. Fiches `biting-frost`, `impenetrable-fog`, `torrential-rain`, `skellige-storm`, Outil `strength`.
  - AH. Le Leurre reste à 0 malgré la Météo, le Moral regonflé et la Sonnerie : c'est une Carte Spéciale, ces effets visent les Unités (p. 5, 9 à 11). Notre lecture, acceptée le 2026-12-30. Fiche `decoy` ; il ne se saisit pas dans l'Outil `strength`.
- Outils choisis le 2026-12-29 : jeu entier, Manches (`rounds`), Force (`strength`) ; cas construits validés. Écarté : un vérificateur de deck pour Avancé et Tournois, car il faudrait saisir toutes ses cartes, et cela se fait avant la partie.
  - `rounds` : premier Outil, affiché par défaut ; calcule le gagnant de la manche, les gemmes restantes et la fin de partie, ou les points en Chacun pour soi ; on saisit la Force totale de chaque camp à chaque manche, et qui joue Nilfgaard ; deux équipes en 2 VS 2, vous et « Adversaire » en Solo, avec la Force relevée après l'effet du Chef ; ne couvre pas qui commence, les cartes piochées ou gardées, les parties d'un Tournoi ; n'exige aucune Extension. Sans saisie : 2 gemmes chacun, ou 0 point.
  - Dans les cas de `rounds`, les nombres sont les Forces totales d'une manche, dans l'ordre des camps ; personne ne joue Nilfgaard sauf mention. « Modes » est `game-modes.pdf`.
  - `rounds`, « Livret Modes de jeu, p. 3 : Chacun pour soi à 4, un joueur dépasse 2 de ses 3 adversaires (40, 30, 20, 50) » → 2, 1, 0 et 3 points ; règle : Modes p. 3.
  - `rounds`, « construit : 34 à 28 » → gemmes 2 et 1, la partie continue ; règle : p. 6.
  - `rounds`, « construit : 34-28, puis 30-12 » → le premier gagne, pas de 3e manche ; règle : p. 7.
  - `rounds`, « construit : 34-28, 20-25, 40-31 » → le premier gagne, gemmes 1 et 0 ; règle : p. 7.
  - `rounds`, « construit : 30-30, puis 25-25 » → partie à égalité ; règle : p. 7.
  - `rounds`, « construit : 30-30, le premier joue Nilfgaard » → il gagne la manche, gemmes 2 et 1 ; règle : p. 9.
  - `rounds`, « construit : 30-30, deux Nilfgaard » → gemmes 1 et 1 ; règle : lecture N ; Modes p. 4 en 2 VS 2.
  - `rounds`, « construit : Chacun pour soi, 30-30-10 » → 1, 1 et 0 point ; règle : Modes p. 3.
  - `rounds`, « construit : Chacun pour soi, 30-30-10, le deuxième joue Nilfgaard » → 1, 2 et 0 points ; règle : Modes p. 3.
  - `rounds`, « construit : Chacun pour soi, 30-30-10, les deux premiers jouent Nilfgaard » → 2, 2 et 0 points ; règle : Modes p. 3.
  - `rounds`, « construit : Chacun pour soi à 3, 30-20-10 deux fois » → 4, 2 et 0 : le premier gagne ; règle : Modes p. 3.
  - `rounds`, « construit : Chacun pour soi à 3, 30-20-10, 20-30-10, puis 30-20-10 » → 5, 4 et 0 : le premier gagne ; règle : 2e éd. p. 23.
  - `rounds`, « construit : Chacun pour soi à 3, 30-20-10, 20-30-10, puis 20-20-10 » → 4, 4 et 0 : partie nulle ; règle : 2e éd. p. 23 (lecture R).
  - `strength` : calcule la Force de chaque unité d'une ligne et le total de la ligne ; on saisit chaque unité (Force imprimée, nombre d'exemplaires, Héros ou non, capacité), puis si une Météo et une carte Sonnerie s'appliquent ; ne couvre pas les Chefs King Bran et Eredin Bréacc Glas, ni deux unités à capacité Sonnerie sur la même ligne ; pour Foltest Maître du siège, on coche la Sonnerie ; n'exige aucune Extension. Sans saisie : 0.
  - Ordre des effets de `strength` : Météo, Lien étroit, Moral regonflé, puis Sonnerie.
  - `strength`, « Livret, p. 11 : 3 Liens étroits de Force 4 » → 12 chacun, total 36 ; règle : p. 11.
  - `strength`, « Livret, p. 11 : 3 Liens étroits de Force 4 sous la Météo » → 3 chacun, total 9 ; règle : p. 11.
  - `strength`, « Livret, p. 11 : 3 Liens étroits de Force 4, un Moral regonflé de Force 5 et la carte Sonnerie » → 26 chacun et 10, total 88 ; règle : p. 11.
  - `strength`, « Livret, p. 11 : 3 Liens étroits de Force 4, un Moral regonflé de Force 5 et la carte Sonnerie, sous la Météo » → 8 chacun et 2, total 26 ; règle : p. 11.
  - `strength`, « construit : 2 Morals regonflés de Force 4 et une unité de 6 » → 5, 5 et 8, total 18 ; règle : p. 9.
  - `strength`, « construit : capacité Sonnerie sur une unité de 2, avec une 5 et une 6 » → 2, 10 et 12, total 24 ; règle : p. 9.
  - `strength`, « construit : capacité Sonnerie sur une unité de 2, avec une 5 et une 6, et la carte Sonnerie » → 4, 10 et 12, total 26 ; règle : p. 9 et 10.
  - `strength`, « construit : Héros de 10 et Moral regonflé de 3, avec Météo et carte Sonnerie » → 10 et 2, total 12 ; règle : p. 4 et 11.
  - `strength`, « construit : une unité de Force 0 et une unité de 5 sous la Météo » → 1 et 1, total 2 ; règle : lecture AG.
  - `strength`, « 2e édition anglaise, p. 14 et 15 : l'exemple tour par tour » → totaux 5, 20, 40, 56, 14 et 24 ; règle : 2e éd. p. 14 et 15.
- Cas construits ajoutés pendant la construction, validés le 2026-12-30 :
  - `rounds`, « construit : 28-34, le premier joue Nilfgaard » → gemmes 1 et 2 ; règle : Nilfgaard ne gagne que les égalités, p. 9.
  - `rounds`, « construit : 34 et un champ vide, puis 34 et un 0 saisi » → la manche n'est pas comptée (gemmes 2 et 2), puis elle l'est (2 et 1) ; règle : une manche se compte quand tous les totaux sont connus, p. 6.
  - `rounds`, « construit : manche 1 incomplète, manche 2 saisie » → aucune des deux n'est comptée, gemmes 2 et 2 ; règle : la suite dépend de la manche 1, p. 6 et 7.
  - `rounds`, « construit : une manche saisie après la fin de la partie » (34-28, 30-12, 10-40) → le premier gagne, gemmes 2 et 0, la 3e manche est masquée ; règle : la partie finit dès qu'un camp n'a plus de gemme, p. 7.
  - `rounds`, « construit : Chacun pour soi, de 3 à 4 joueurs puis retour à 3 » (30-20-10 deux fois) → 0 point chacun tant que le 4e total manque ; avec 40 pour le 4e à la manche 1, 2, 1, 0 et 3 points ; de retour à 3, 4, 2 et 0 ; règle : un point par adversaire présent dépassé, Modes p. 3.
  - `rounds`, « construit : deux Variantes incompatibles, aucun score » (Chacun pour soi, 2 VS 2 et Gwent Solo, deux à deux) → aucun champ, un message demande de n'en garder qu'une ; règle : nombres de joueurs différents, Modes p. 3, 4 et 5.
  - `strength`, « construit : la capacité d'un Héros agit sur les autres unités » (Héros de 10 et une unité de 5) → 10 et 6, total 16 avec Moral regonflé ; 10 et 10, total 20 avec la capacité Sonnerie ; règle : ces capacités touchent toutes les autres unités de la rangée, p. 9, et seul le Héros n'est pas affecté, p. 4.
  - `strength`, « construit : deux groupes de Lien étroit de noms différents » (3 de Force 4 et 2 de Force 5) → 12 et 10 chacune, total 56 ; règle : seuls comptent les alliés du même nom, p. 10.
  - `strength`, « construit : 2 exemplaires sans Lien étroit » (Force 5) → 5 chacune, total 10 ; règle : p. 4 et 10.
  - `strength`, « construit : une unité de Force 0 avec un Moral regonflé et la carte Sonnerie » (Moral regonflé de Force 3) → 2 et 6, total 8 ; règle : p. 9 et 10.
  - `strength`, « construit : une unité incomplète ne compte pas, sa capacité non plus » (un Moral regonflé ou une capacité Sonnerie sans Force, ou un Moral regonflé de Force 4 sans exemplaire, avec une unité de 5) → « – » et 5, total 5 ; règle : aucune, choix d'affichage.
  - `strength`, « construit : une seule unité à capacité Sonnerie, en un exemplaire » → la capacité ne peut plus être choisie pour une autre unité, et le nombre d'exemplaires passe à 1 ; règle : aucune, deux unités à capacité Sonnerie sont hors de ce que l'Outil couvre.
