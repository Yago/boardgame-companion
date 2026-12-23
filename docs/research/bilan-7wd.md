# Bilan de 7 Wonders Duel

> Clos le 2026-12-23, une fois #45 à #51, #54 et #63 fusionnées. Ce document sert de source aux skills (#16, #17).

## Où en est 7WD

Le jeu de base et Pantheon sont complets. Agora est le seul manque connu (#52).

- **Règles** : quatre Sections, 52 Blocs, dont les tableaux de la liste des cartes (p. 18-19).
- **Référence** : 97 Fiches en dix catégories, dont 21 pour Pantheon et une pour la Merveille promo.
- **Autour** : Outils Points et Coûts, recherche, Livrets, Vidéo, hors-ligne, Partie.
- **Couverture** : chaque page des Livrets de base et Pantheon a ses Blocs ou ses Fiches, ou une raison d'être exclue. Détail dans [COVERAGE.md](../../games/7-wonders-duel/COVERAGE.md).

Un premier état des lieux avait trouvé les pages d'effets, la liste des cartes et presque toute la Référence manquantes. L'intake de la factory avait réduit #7, #10 et #12 à une première tranche, et ces issues avaient été fermées à la fusion sans issue pour le reste. L'intake ouvre maintenant une issue de suite quand il réduit un périmètre : #50 a ainsi donné #63.

## Parité avec l'ancienne app

Référence : https://github.com/Yago/7-wonders-duel-guide. Hors Agora, traitée par #52. Les listes d'éléments ont été comparées nom par nom.

| Ancienne app                                          | Aujourd'hui                                                                       | État |
| ----------------------------------------------------- | --------------------------------------------------------------------------------- | ---- |
| Mise en place, Âges I à III                           | Section Mise en place, structure dans Tour de jeu                                 | ✅   |
| Construire un bâtiment, une Merveille, défausser      | Section Tour de jeu                                                               | ✅   |
| Grand Temple, Panthéon, jetons Mythologie et Offrande | Blocs Pantheon                                                                    | ✅   |
| Victoires civile, militaire, scientifique             | Section Fin & décompte                                                            | ✅   |
| Symboles des bâtiments (12)                           | Fiches Ressources, symboles courants, effets des cartes, science et chaînage (45) | ✅   |
| Jetons Progrès : base (10), Pantheon (3)              | 13 Fiches                                                                         | ✅   |
| Guildes (7)                                           | 7 Fiches                                                                          | ✅   |
| Merveilles : base (12), Pantheon (2)                  | 14 Fiches                                                                         | ✅   |
| Merveille promo « Messe » (Essen)                     | Fiche `messe-essen`, avec son propre Livret                                       | ✅   |
| Dieux et Porte (16)                                   | 16 Fiches                                                                         | ✅   |
| Compteur de points                                    | Outil Points                                                                      | ✅   |
| Compteur de coûts                                     | Outil Coûts                                                                       | ✅   |

Agora, pour mémoire (#52) : Complots, Sénateurs, Décrets, 2 Merveilles, 2 jetons Progrès, suprématie politique et trois pages de tour de jeu.

## Méthode réelle

1. **Livrets** : PDF de l'éditeur et provenance dans `rulebooks/README.md`.
2. **Retranscription** : squelette `pymupdf4llm`, puis lecture visuelle de chaque page. Le `.md` est mot pour mot, avec `<!-- page N -->` et un glossaire des pictogrammes. Tout le reste en dépend : rédaction, revue, numéros de page.
3. **Sections** : une ou deux par PR, dans l'ordre du Livret. Règles complètes d'abord, puis Synthèse.
4. **Visuels** : pages rendues à 300 dpi (`pdftoppm -r 300`), recadrées (`magick`), 1200 px de large au plus, puis WebP qualité 80 (`cwebp -q 80`).
5. **Écarts avec l'ancienne app** : listés dans la PR et tranchés par le Livret. Les ambiguïtés remontent à l'utilisateur.
6. **Relecture** : phrase par phrase contre la retranscription, page par page.
7. **Extension** : des Blocs insérés juste après le Bloc de base concerné, sans toucher au texte de base.
8. **Fiches** : une à deux familles par PR, chacune avec son visuel et sa page du Livret. `details` suit le texte du Livret, `summary` le reformule pour la table.
9. **Liste des cartes** : des tableaux par Âge dans un Bloc, une fois les Fiches écrites, car les effets y sont des `<Symbol>`.

## Pièges

- **Un texte sans visuels ne suffit pas.** La première livraison a été renvoyée pour cela (#22). Les visuels font partie de la rédaction, pas d'une étape suivante. Les illustrations d'ambiance ne sont pas reprises.
- **Une Extension peut contredire un visuel de base.** `hiddenWith` le masque, et le visuel de l'Extension va dans son Bloc (#33). Un visuel seulement incomplet reste affiché.
- **Une Synthèse peut oublier l'essentiel.** Celle des Divinités ne donnait d'abord aucun effet, alors que c'est ce qu'on cherche à table (#33).
- **Les pages d'effets se perdent.** Les descriptions de symboles et la liste des cartes, en fin de Livret, n'entrent dans aucune Section commune. Il faut les affecter dès le départ.
- **Les effets n'ont qu'un emplacement, la Fiche.** Ceux de Pantheon, d'abord écrits dans les Blocs, ont dû être déplacés (#49).
- **Les pages de cartes sont illisibles en texte.** Coûts, effets et chaînages (p. 18-19) sont des pictogrammes : seule la lecture visuelle les donne, à vérifier carte par carte.
- **Les images du PDF sont petites et en CMJN.** Environ 80 px pour un jeton Progrès, 50 × 134 px pour une Merveille. ImageMagick inverse les couleurs d'un JPEG CMJN extrait : passer par `pdfimages -png` ou par le rendu de la page.
- **Un recadrage peut couper un pictogramme.** Certains sont déjà coupés dans le PDF. Regarder chaque visuel agrandi avant de pousser : #46 a demandé deux corrections pour cela.
- **Un tableau se mesure à trois largeurs.** Tester 320, 390 et 1280 px : sur grand écran, la colonne d'un Bloc ne fait que 512 px (#50).
- **Une Synthèse trop courte peut changer la règle.** « Produit à chaque tour… et vous rejouez » laissait croire qu'on rejoue à chaque tour (#48).
- **Une Fiche de base peut devenir fausse avec une Extension.** Relire les Fiches de base concernées en ajoutant une Extension (voir la Balance, plus bas).
- **Les issues de contenu d'un même Jeu se gênent.** Elles modifient toutes `game.ts` et `COVERAGE.md`. Lancées en parallèle, trois ont fini en conflit, et chaque conflit coûte un round complet : les enchaîner par « blocked by ».
- **`page` est l'index du PDF**, pas le numéro imprimé.
- **Une issue trop grosse est tronquée.** Une issue de contenu couvre au plus une Section, une Extension par type de contenu, ou une à deux familles de Fiches.
- **Un relevé de vidéo se vérifie.** Le tuto Repos a 9 chapitres, pas 10 comme noté dans [sources-officielles.md](sources-officielles.md).

## Contrôles

- `game-kit check` : ids, Symboles, Extensions, images, numéros de page. Il ne voit pas une page oubliée.
- `COVERAGE.md` : une ligne par page de Livret, tenue à jour par chaque PR de contenu.
- Revue du contenu contre la retranscription, puis contre le PDF pour les tableaux et les pictogrammes.
- Outils : calculs purs, testés sur les exemples chiffrés du Livret. Les cas construits sont signalés dans la PR pour relecture.
- `bun run test` (fumée Playwright comprise) et `bun run build`. À la clôture, `factory/checks.sh` relancé sans le cache Turbo sur `main` (e2db12d) passe : 205 tests Vitest et 50 tests Playwright.

## Limites assumées

- Outil Coûts : les productions au choix et les réductions (Architecture, Maçonnerie…) se déduisent à la main. L'ancienne app ne les gérait pas non plus.
- Agora reste activable sans règles jusqu'à #52 : ses lignes dans les Outils et son Livret servent déjà.
- Vidéo : jeu de base seulement.

## Reste à corriger

Relevé par les revues, sans bloquer la clôture. À traiter dans des issues à part.

- Fiche Balance : elle attribue le symbole au seul jeton Loi, alors qu'Ishtar le donne aussi avec Pantheon. Elle rappelle aussi la règle des paires, sans objet avec le seul jeu de base.
- `minerva-example.webp` est coupée en bas.
- Liste des cartes, sur téléphone : le nom de la carte sort de l'écran quand on défile jusqu'au chaînage.
- `<Symbol>` : un lecteur d'écran annonce le nom deux fois, et le pictogramme peut rester seul en fin de ligne.
- Vidéo : les liens entre chapitres et Blocs viennent des titres, sans visionnage, et la lecture n'a pas été essayée sur un vrai téléphone.
- Aucun test ne vérifie les coûts et les effets de la liste des cartes.
