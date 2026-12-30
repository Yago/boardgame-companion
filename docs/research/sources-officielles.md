# Sources officielles : règles FR et vidéos

> Recherche faite le 2026-12-14. Tous les liens ont été testés à cette date : les PDF répondent HTTP 200 en `application/pdf`, les vidéos YouTube ont le statut `OK`.
> Pour savoir si un PDF est « texte » ou « scanné », on en a extrait le texte **sans OCR** (`lit parse --no-ocr`). Si l'extraction renvoie 0 mot, c'est qu'il n'y a pas de couche texte.
> Les durées et le nombre de chapitres viennent de la page YouTube de chaque vidéo (`lengthSeconds`, `chapterRenderer`).
> Aucun fichier n'a été ajouté au dépôt : ce document ne donne que des URL.

## Synthèse

| Jeu | Éditeur de la VF | PDF FR officiel téléchargeable ? | Format | Ludochrono |
|---|---|---|---|---|
| 7 Wonders Duel (+ Pantheon, Agora) | Repos Production (Asmodee) | **Oui**, sur rprod.com, pour le jeu de base et les deux extensions | PDF texte | **Oui**, pour les 3 boîtes |
| Gwent : Le Jeu de Cartes Légendaire | No Loading Games / Gigamic | **Oui**, sur gigamic.com (règles + modes de jeu) | **PDF sans couche texte**, OCR nécessaire | **Non** |
| Citadelles Duel | Z-Man Games (Asmodee) | **Non** chez l'éditeur. Une copie existe chez un revendeur (Play-in) | PDF texte | **Oui** |
| Parks | Matagot (VO Keymaster Games) | **Non** chez Matagot. Une copie de la VF 1re édition existe chez Play-in. La VO 2e édition est chez Keymaster | PDF texte | Seulement un « ClipCut » de 3 min |
| Rebirth | Lucky Duck Games (VO Mighty Boards) | **Oui**, sur luckyduckgames.com | PDF texte | **Oui** |

---

## 1. 7 Wonders Duel (Repos Production)

Sources primaires : la page du jeu https://www.rprod.com/fr/games/7-wonders-duel et ses pages d'extension https://www.rprod.com/fr/games/7-wonders-duel/pantheon et https://www.rprod.com/fr/games/7-wonders-duel/agora.
Les fichiers sont hébergés sur le CDN Asmodee (`cdn.svc.asmodee.net/production-rprod/...`).

> `rprod.com` bloque `curl` (erreur 403), mais la page s'ouvre dans un navigateur ou avec WebFetch. Les URL de CDN ci-dessous, elles, se téléchargent directement.

### Règles FR

| Boîte | URL (officielle) | Format | Taille |
|---|---|---|---|
| Jeu de base | https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/7wonders-duel/fr/7du-rules-fr-1599056130lyX89.pdf | PDF texte (~3 000 mots) | 6,6 Mo |
| Aide de jeu (symboles) | https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/7wonders-duel/fr/7du-helpsheet-fr-modif-15992106210hddA.pdf | PDF texte | 1,2 Mo |
| Extension **Pantheon** | https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/7wonders-duel-pantheon/fr/7dpa-rules-fr-1624535212Z5igQ.pdf | PDF texte (~2 300 mots) | 4,8 Mo |
| Extension **Agora** | https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/7wonders-duel-agora/fr/7dag-rules-fr-1624535760uABke.pdf | PDF texte (~2 850 mots) | 5,6 Mo |

Goodies officiels, facultatifs :

- Merveille promo « La Messe d'Essen » : https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/7wonders-duel/fr/7wd-messe-rules-fr-1614250167shEOu.pdf (PDF texte)
- Merveille promo « La Statue de la Liberté » : https://cdn.svc.asmodee.net/production-rprod/storage/games/7-wonders-duel/goodies/7du-goodies-rules-statue-of-liberty-wonder-card-fr-compressed-1684146257qmZxI.pdf. Ce PDF n'a presque pas de texte extractible (52 mots sans OCR) : c'est surtout de l'image.
- Carte Complot promo Agora « Tu quoque fili », multilingue : https://cdn.svc.asmodee.net/production-rprod/storage/extensions/7WD-agora/7dag-rules-tu-quoque-fili-16121957087iXC4.pdf
- Carnets de score : jeu de base https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/7wonders-duel/7du-scorepad-1599056650rUAyE.pdf et Pantheon https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/7wonders-duel-pantheon/7dpa-scorepad-15990582666WZjE.pdf

Remarque : l'extraction de texte colle parfois les mots entre eux (ex. « Ledébutnelaissepas… »). Il faudra un nettoyage ou une relecture si l'on extrait automatiquement le texte pour l'onglet « règles complètes ».

Copie chez un revendeur, pour info : https://media.play-in.com/pdf/rules_games/7_wonders_duel_-_extension_agora_regles_fr.pdf. Les copies Play-in ajoutent un bandeau publicitaire « Achetez le jeu… sur play-in.com » : préférer la source Repos.

### Vidéos FR

| Vidéo | Chaîne | Durée | Chapitres | URL |
|---|---|---|---|---|
| **LudoChrono - 7 Wonders Duel** (2016) | Ludovox | 5 min 10 s | non | https://www.youtube.com/watch?v=wcHPgvhQWvQ |
| **LudoChrono - 7 Wonders Duel : Pantheon** (2018) | Ludovox | 4 min 37 s | non | https://www.youtube.com/watch?v=u8S4yKMaX3U |
| **Ludochrono - 7 Wonders Duel – Agora** (2021) | Ludovox | 4 min 32 s | non | https://www.youtube.com/watch?v=RyKDr-Wy_GE |
| TUTO VIDEO - 7 Wonders Duel (officiel éditeur, 2022) | Repos Production | 8 min 20 s | **oui (9)** | https://www.youtube.com/watch?v=VjTToH-E8MQ |
| 7 WONDERS DUEL - Le Tutoriel (officiel, 2018) | asmodee France | 9 min 07 s | non | https://www.youtube.com/watch?v=7XTQgcifuzo |
| Règles de Panthéon en moins de 2 minutes | Je vous explique les règles | 2 min 13 s | oui (10) | https://www.youtube.com/watch?v=eva3VTw0_10 |

Les Ludochrono n'ont pas de chapitres YouTube. Si l'application veut des chapitres, il faudra les définir à la main (horodatages maison), ou utiliser le tuto Repos, qui est chapitré.

---

## 2. Gwent : quel produit physique ?

### Ambiguïté : trois « Gwent » différents

1. **Le jeu retenu : *GWENT : Le Jeu de Cartes Légendaire*** (VO *Gwent: The Legendary Card Game*).
   - Éditeur : **No Loading Games**, studio canadien (https://www.noloadinggames.com). Le jeu est sous licence CD Projekt RED, qui signe les illustrations.
   - VF : **distribuée par Gigamic**, sortie en France le 17/10/2025. Il a été conçu pour les 10 ans de *The Witcher 3*.
   - Contenu : 5 factions (Monstres, Nilfgaard, Royaumes du Nord, Scoia'tael, **Skellige**), de 1 à 5 joueurs, environ 20 à 25 min. La boîte contient deux livrets : les « Règles » (duel à 2 joueurs) et les « Modes de jeu » (deck contraint, tournoi, solo, multijoueur).
   - Fiche officielle : https://www.gigamic.com/jeux-a-deux/1244-gwent-le-jeu-de-cartes-legendaire-612735308612.html
2. **Les anciens paquets physiques de CD Projekt RED** (manuel « GWYNT – règles du jeu », 4 factions, **sans Skellige**). PDF FR officiel : https://cdn-l-thewitcher.cdprojektred.com/media/TW3/Pdf/GwentManuals/fr-Manual-Gwent-ONLINE.pdf (6 pages, PDF texte). Ce manuel n'est **pas** celui du produit Gigamic. *Non vérifié* : il semble s'agir des paquets de cartes vendus avec certaines éditions physiques de *The Witcher 3* (2015-2016).
3. ***Gwent: The Witcher Card Game*** (CDPR, 2017-2020), un jeu vidéo autonome qui a des règles différentes. **Hors sujet**.

→ **Hypothèse retenue : le produit n° 1.** Il faut le confirmer avec l'utilisateur, par exemple en vérifiant que sa boîte est bien celle de Gigamic / No Loading Games, avec Skellige et un plateau.

### Extensions

Il n'existe **pas d'extension de règles** à ce jour. Gigamic et No Loading Games ne vendent que des **accessoires** :

- packs « Cartes Ballades » foil, un par faction (Monstres, Nilfgaard, Royaumes du Nord, Scoia'tael, Skellige) ;
- protège-cartes et tapis de jeu.

Ludum précise que les packs foil n'ajoutent ni mode ni règle.
Exemple de fiche : https://www.gigamic.com/accessoires/1338-gwent-cartes-ballades-scoia-tael-0612735447168.html

### Règles FR (officielles, Gigamic)

| Document | URL | Nom du fichier servi | Format |
|---|---|---|---|
| Livret de règles | https://www.gigamic.com/index.php?controller=attachment&id_attachment=622 | `GWENT_Rulebook_FR_compressed.pdf` (1,9 Mo) | **Pas de couche texte** (0 mot sans OCR) : OCR nécessaire, et l'OCR produit des erreurs (« 11 est » au lieu de « Il est », accents perdus) |
| Modes de jeu | https://www.gigamic.com/index.php?controller=attachment&id_attachment=623 | `GWENT-GameModes_FR_compressed.pdf` (1,3 Mo) | Pas de couche texte non plus |

Les deux PDF sont directement téléchargeables, sans compte. L'URL passe par un contrôleur PrestaShop (`index.php?controller=attachment`), pas par un nom de fichier stable. Pour l'embarquer dans l'application, mieux vaut garder cette URL que copier le fichier.

Pour comparaison, la VO anglaise est consultable en HTML (source non officielle) sur https://rulespal.com/gwent/rulebook.

> Complété le 2026-12-30 (issue #18) :
>
> - **Édition confirmée** par l'utilisateur : la boîte Gigamic de 2025, avec ses deux livrets.
> - **2e édition anglaise** (2026, un seul livret de 28 pages, sans couche texte) : https://cdn.shopify.com/s/files/1/0595/2611/9514/files/Gwent-rulebook-2nd-edition.pdf?v=1778680348. Elle règle plusieurs points flous de la 1re et donne un exemple chiffré du calcul de Force (p. 14 et 15).
> - **FAQ officielle** : sur BoardGameGeek, qui refuse les requêtes automatiques. Elle n'a pas été lue.
> - Les autres sources et les questions tranchées sont dans `games/gwent/rulebooks/README.md`.

### Vidéos FR

Il n'existe **pas de Ludochrono Gwent** à la date du 2026-12-14 (aucun résultat sur YouTube). Voici les alternatives :

| Vidéo | Chaîne | Durée | Chapitres | URL |
|---|---|---|---|---|
| **Gwent - Règles et Tours de Jeu** (vidéo mise en avant sur la fiche Gigamic) | Renard Ludique | 11 min 31 s | **oui (7)** | https://www.youtube.com/watch?v=d9nO2dAG-Fg |
| GWENT Règles & Avis | TU JOUES OU QUOI !!! | 14 min 36 s | oui (4) | https://www.youtube.com/watch?v=A0zjno5p27U |
| Gwent: The Legendary Card Game - Présentation, règles et avis (fiche Gigamic) | Les 2 Pions | 32 min 33 s | oui (4) | https://www.youtube.com/watch?v=NVrzIWBldsM |
| Gwent (Le jeu de société) - Présentation & Avis (fiche Gigamic, plutôt un avis) | Ludi Kwak | 7 min 10 s | non | https://www.youtube.com/watch?v=zQXcQlBzE28 |

Hors périmètre : la vidéo « LE GWYNT EN 5 MINUTES » de Lily Konjo (2022, https://www.youtube.com/watch?v=648PX5ltACo) date d'avant le produit Gigamic. Elle porte sans doute sur le mini-jeu ou sur les paquets CDPR. Il existe aussi un tutoriel complet en anglais, chapitré : Meeple University, 15 min 55 s, https://www.youtube.com/watch?v=RaHoZx7pN4c.

---

## 3. Citadelles Duel (Z-Man Games)

> Le nom exact est **« Citadelles Duel »** (avec un s), VO *Citadels Duel*. Auteurs : Guillaume Montiage et Manuel Rozoy. Le jeu est sorti à Essen fin octobre 2026 (Play-in annonce le 23/10/2026). Ce n'est pas un jeu Edge Studio. Edge éditait le Citadelles classique.

- Fiche éditeur VO : https://www.zmangames.com/game/citadels-duel/. Elle ne propose **aucun téléchargement de règles**.
- Fiche Asmodee France : https://www.asmodee.fr/products/citadelles-duel. Studio indiqué : Z-Man Games. Elle ne propose **aucun PDF de règles**.
- Il n'y a **pas d'extension** connue.

### Règles FR

- **Pas de PDF FR chez l'éditeur** (vérifié sur Z-Man et Asmodee FR).
- Copie chez un revendeur : https://media.play-in.com/pdf/rules_games/6aa3ad5a3e9764.11038175.pdf (3,8 Mo). C'est un PDF texte d'environ 3 300 mots, intitulé « Livret de règles ». Il porte la mention « Traduction : Hervé Daubet » et les crédits Z-Man. Comme pour les autres copies Play-in, un bandeau « Achetez le jeu… sur play-in.com » est ajouté. Le contenu semble être le livret officiel, mais l'**hébergement n'est pas officiel**.
- Le livret papier contient un QR code vers une vidéo explicative. Selon Gus&Co, ce QR code ne menait au départ qu'à l'annonce du jeu (https://gusandco.net/2026/12/08/citadelles-duel-avis/).

### Vidéos FR

| Vidéo | Chaîne | Durée | Chapitres | URL |
|---|---|---|---|---|
| **Ludochrono - Citadelles Duel** (30/10/2026) | Ludovox | 7 min 57 s | non | https://www.youtube.com/watch?v=g2pQ0nNsX7o |
| Citadelles Duel : Règles Express en 9 minutes | Les Joueurs Du Dimanche | 9 min 11 s | oui (6) | https://www.youtube.com/watch?v=hJsDuCHv84M |
| ON JOUE À CITADELLES DUEL ! Règles + Partie + Avis | La zone de jeu de Gaëllou Simply et Chico | 42 min 49 s | oui (5) | https://www.youtube.com/watch?v=Ex8rKSNKb4A |

---

## 4. Parks (Keymaster Games / Matagot)

### Éditions et extensions

| Produit | VF (Matagot) | Remarques |
|---|---|---|
| Parks, 1re édition | Oui (2020), fiche Matagot plus en ligne | Règles v1.1 |
| Extension **Nightfall** | Oui (2020) : https://www.matagot.com/fr/family-games/272-379-parks-nightfall.html | La fiche ne propose aucun PDF (`attachments: []`) |
| Extension **Wildlife** | Oui selon Ludum (2023). Frogames vend une version anglaise « publiée par Matagot pour l'international » | Aucun PDF FR trouvé |
| **Parks 2nd Edition** | Oui, sortie le 20/11/2026 : https://www.matagot.com/fr/family-games/1154-1384-parks-2nd-edition.html | Selon Play-in, les meilleures idées des extensions sont intégrées au jeu de base. Aucun PDF sur la fiche |

**À clarifier avec l'utilisateur : quelle édition possède-t-il, la 1re ou la 2e ?** Les règles diffèrent.

### Règles

- **Matagot ne met aucun PDF en ligne** pour Parks : les fiches Nightfall et 2nd Edition n'ont pas de pièce jointe.
- VF de la 1re édition, en copie chez un revendeur : https://media.play-in.com/pdf/rules_games/parks_regles_fr.pdf (15,3 Mo). PDF texte d'environ 5 200 mots, « Règles du jeu version 1.1 », avec la mention « Édité en France en 2020 par les Éditions Matagot ». Bandeau Play-in ajouté.
- VO de la 2e édition, officielle chez Keymaster : https://cdn.shopify.com/s/files/1/1898/8501/files/Parks-2nd-Edition-1.1-Rules_Online.pdf?v=1787923030 (18,8 Mo, en anglais), liée depuis https://keymaster.fun/pages/how-to-play-parks. `keymastergames.com` redirige désormais vers `keymaster.fun`.
- Nightfall, Wildlife et 2e édition en VF : **aucun PDF FR trouvé**.

### Vidéos FR

Il n'existe **pas de vrai Ludochrono Parks**. Ludovox a seulement publié un format court « ClipCut » :

| Vidéo | Chaîne | Durée | Chapitres | URL |
|---|---|---|---|---|
| Ludochrono - ClipCut: Parks (2020, format condensé) | Ludovox | 3 min 16 s | oui (5) | https://www.youtube.com/watch?v=u5M2D1T5NtE |
| Les règles du jeu de société PARKS - Pitexplique #31 | Jupito Games | 15 min 02 s | oui (5) | https://www.youtube.com/watch?v=K5sWx0seYFg |
| [Comment... Y JOUER ?] Parks - Mise en place et règle du jeu | Y jouer | 8 min 20 s | oui (6) | https://www.youtube.com/watch?v=dzOxBqNxP6w |
| [Règles] Parks - Alors, on y joue comment ? (vidéo de la fiche Play-in) | Pug And Play | 13 min 40 s | non | https://www.youtube.com/watch?v=-pmpkW5QL08 |
| Comment Jouer à PARKS NIGHTFALL – Règles + Critique (Québec) | On Joue-Tu? | 13 min 10 s | oui (8) | https://www.youtube.com/watch?v=u4b2VSYy4C4 |

Il n'y a pas de vidéo de règles en français pour Wildlife ni pour la 2e édition. Les vidéos officielles Keymaster sont en anglais :

- Nightfall, 8 min 45 s : https://www.youtube.com/watch?v=W9dLM30YHBg
- Wildlife, 8 min 00 s : https://www.youtube.com/watch?v=QJk2LefMQRY
- Parks 2e édition, par Watch It Played, 27 min 19 s, 42 chapitres : https://www.youtube.com/watch?v=8DkRRgSAoNM

---

## 5. Rebirth (Reiner Knizia ; Mighty Boards / Lucky Duck Games)

- VO : **Mighty Boards** (2024-2025). Une « 2nd Edition » est sortie mi-2026 : selon les revendeurs, le jeu est inchangé et seuls les châteaux sont plus petits.
- VF : **Lucky Duck Games**, fiche https://luckyduckgames.com/france/game/1124-2162-rebirth-fr
- Plateau double face : Écosse (mode classique) et Irlande (mode avancé, avec ses propres règles). Pas de mode solo officiel.
- Il n'y a **pas d'extension** connue.

### Règles

| Document | URL | Format |
|---|---|---|
| **Livret FR officiel** (Lucky Duck Games) | https://luckyduckgames.com/france/index.php?controller=attachment&id_attachment=1637 | fichier `Rebirth_Rulebook_FR_web.pdf` (4,7 Mo), **PDF texte** (~4 600 mots). Couvre le mode classique (Écosse) et l'Irlande. Le titre est espacé lettre par lettre dans l'extraction (« L I V R E T D E RÈG L E S ») |
| Livret VO anglais (Mighty Boards) | https://mighty-boards.com/landingpages/rulebooks/rebirth_rulebook.pdf (raccourci : https://mighty-boards.com/rebirth-rulebook) | PDF, 6 Mo |

### Vidéos FR

| Vidéo | Chaîne | Durée | Chapitres | URL |
|---|---|---|---|---|
| **Ludochrono - Rebirth** (11/12/2025) | Ludovox | 6 min 27 s | non | https://www.youtube.com/watch?v=Ge5kaaghCNg |
| Rebirth - Règles et Tours de Jeu | Renard Ludique | 10 min 13 s | oui (7) | https://www.youtube.com/watch?v=TGPpdkGdU6I |
| Rebirth - Règles du jeu complètes (Écosse + Irlande) | No Time No Game | 24 min 59 s | **oui (16)** | https://www.youtube.com/watch?v=joJoaxKY9sc |
| REBIRTH Vidéorègle 4K (#915) | Videoregles.net (Yahndrev) | 44 min 23 s | oui (31) | https://www.youtube.com/watch?v=Ogu6Nvo_61k |
| Les règles de REBIRTH « en moins de 4 minutes » (8 min 26 s en réalité) | Je vous explique les règles | 8 min 26 s | oui (21) | https://www.youtube.com/watch?v=s8vE-htTpNw |

---

## Incertitudes restantes

1. **Gwent** : le produit retenu (No Loading Games / Gigamic, 2025) reste à confirmer avec l'utilisateur. Le lien entre le manuel CDPR « Gwynt » et les paquets vendus avec *The Witcher 3* n'est pas vérifié.
2. **Gwent** : les PDF FR n'ont pas de couche texte. Pour remplir l'onglet « règles complètes », il faudra un OCR avec relecture, ou une saisie manuelle.
3. **Citadelles Duel** et **Parks** : aucun PDF FR n'est hébergé par l'éditeur. Les seules copies trouvées sont chez Play-in (revendeur, avec un bandeau ajouté). Il faut décider si on les embarque, si on garde seulement le lien, ou si on scanne nos propres livrets.
4. **Parks** : l'édition (1re ou 2e) reste à confirmer. Pas de PDF FR pour Nightfall, Wildlife ni la 2e édition. La disponibilité de Wildlife en VF n'est pas non plus certaine (Ludum dit « français », Frogames dit « anglais, international »).
5. **Ludochrono** : il n'en existe pas pour Gwent, ni de vrai pour Parks (seulement un ClipCut de 3 min). Les Ludochrono n'ont pas de chapitres YouTube : les chapitres de l'application seront à créer à la main.
6. **Stabilité des URL** : les URL Asmodee contiennent un horodatage et un suffixe aléatoire. Les URL Gigamic et Lucky Duck passent par un `id_attachment`. Elles peuvent changer si l'éditeur remplace le fichier : prévoir de vérifier régulièrement que les liens fonctionnent.
7. Les durées et le nombre de chapitres sont ceux du 2026-12-14. La langue des vidéos a été déduite du titre, de la chaîne et des sous-titres disponibles, pas d'une écoute.
