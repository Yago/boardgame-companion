# Bilan de 7 Wonders Duel

> Première version du 2026-12-23, avant les issues #45 à #51 et #54. À compléter une fois ces issues fusionnées, pour clore #15. Ce document sert de source aux skills (#16, #17).

## Où en est 7WD

- **Fait** : les quatre Sections du jeu de base (p. 2-13 et 20 du Livret), tous les Blocs de Pantheon, les Outils Points et Coûts, la recherche, le Livret, le hors-ligne, la Partie.
- **Manque** : les effets des éléments (p. 14-17), la liste des cartes (p. 18-19), presque toute la Référence, la Vidéo, tout Agora. Détail par page dans [COVERAGE.md](../../games/7-wonders-duel/COVERAGE.md).
- **Cause** : l'intake de la factory a réduit #7, #10 et #12 à une première tranche. Ces issues ont été fermées à la fusion, sans issue pour le reste.

## Parité avec l'ancienne app

Référence : https://github.com/Yago/7-wonders-duel-guide. Hors Agora, traitée par #52.

| Ancienne app                                          | Aujourd'hui                                       | État                                              |
| ----------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------- |
| Mise en place, Âges I à III                           | Section Mise en place, structure dans Tour de jeu | ✅                                                |
| Construire un bâtiment, une Merveille, défausser      | Section Tour de jeu                               | ✅                                                |
| Grand Temple, Panthéon, jetons Mythologie et Offrande | Blocs Pantheon                                    | ✅                                                |
| Victoires civile, militaire, scientifique             | Section Fin & décompte                            | ✅                                                |
| Symboles des bâtiments (12)                           | 5 Fiches Ressources                               | ⏳ #46                                            |
| Jetons Progrès : base (10), Pantheon (3)              | Pantheon seulement, dans un Bloc                  | ⏳ #47, #49                                       |
| Guildes (7)                                           | –                                                 | ⏳ #47                                            |
| Merveilles : base (12), Pantheon (2)                  | Pantheon seulement, dans un Bloc                  | ⏳ #48, #49                                       |
| Merveille promo « Messe » (Essen)                     | –                                                 | ⏳ #54 (PDF de l'éditeur, hors des trois Livrets) |
| Dieux et Porte (16)                                   | Blocs Pantheon                                    | ⏳ Fiches : #49                                   |
| Compteur de points                                    | Outil Points                                      | ✅                                                |
| Compteur de coûts                                     | Outil Coûts                                       | ✅                                                |

Agora, pour mémoire (#52) : Complots, Sénateurs, Décrets, 2 Merveilles, 2 jetons Progrès, suprématie politique et trois pages de tour de jeu.

## Méthode réelle

1. **Livrets** : PDF de l'éditeur et provenance dans `rulebooks/README.md`.
2. **Retranscription** : squelette `pymupdf4llm`, puis lecture visuelle de chaque page. Le `.md` est mot pour mot, avec `<!-- page N -->` et un glossaire des pictogrammes. Tout le reste en dépend : rédaction, revue, numéros de page.
3. **Sections** : une ou deux par PR, dans l'ordre du Livret. Règles complètes d'abord, puis Synthèse.
4. **Visuels** : pages rendues à 300 dpi (`pdftoppm -r 300`), recadrées (`magick`), 1200 px de large au plus, puis WebP qualité 80 (`cwebp -q 80`).
5. **Écarts avec l'ancienne app** : listés dans la PR et tranchés par le Livret. Les ambiguïtés remontent à l'utilisateur.
6. **Relecture** : phrase par phrase contre la retranscription, page par page.
7. **Extension** : des Blocs insérés juste après le Bloc de base concerné, sans toucher au texte de base.

## Pièges

- **Un texte sans visuels ne suffit pas.** La première livraison a été renvoyée pour cela (#22). Les visuels font partie de la rédaction, pas d'une étape suivante. Les illustrations d'ambiance ne sont pas reprises.
- **Une Extension peut contredire un visuel de base.** `hiddenWith` le masque, et le visuel de l'Extension va dans son Bloc (#33). Un visuel seulement incomplet reste affiché.
- **Une Synthèse peut oublier l'essentiel.** Celle des Divinités ne donnait d'abord aucun effet, alors que c'est ce qu'on cherche à table (#33).
- **Les pages d'effets se perdent.** Les descriptions de symboles et la liste des cartes, en fin de Livret, n'entrent dans aucune Section commune. Il faut les affecter dès le départ.
- **Les effets n'ont qu'un emplacement, la Fiche.** Écrits dans les Blocs Pantheon, ils doivent maintenant être déplacés (#49).
- **Les pages de cartes sont illisibles en texte.** Coûts, effets et chaînages (p. 18-19) sont des pictogrammes : seule la lecture visuelle les donne, à vérifier carte par carte.
- **Les images du PDF sont petites et en CMJN.** Environ 80 px pour un jeton Progrès, 50 × 134 px pour une Merveille. ImageMagick inverse les couleurs d'un JPEG CMJN extrait : passer par `pdfimages -png` ou par le rendu de la page.
- **`page` est l'index du PDF**, pas le numéro imprimé.
- **Une issue trop grosse est tronquée.** Une issue de contenu couvre au plus une Section, une Extension par type de contenu, ou une à deux familles de Fiches.
- **Un relevé de vidéo se vérifie.** Le tuto Repos a 9 chapitres, pas 10 comme noté dans [sources-officielles.md](sources-officielles.md).

## Contrôles

- `game-kit check` : ids, Symboles, Extensions, images, numéros de page. Il ne voit pas une page oubliée.
- `COVERAGE.md` : une ligne par page de Livret, tenue à jour par chaque PR de contenu.
- Revue du contenu contre la retranscription, puis contre le PDF pour les tableaux et les pictogrammes.
- Outils : calculs purs, testés sur les exemples chiffrés du Livret. Les cas construits sont signalés dans la PR pour relecture.
- `bun run test` (fumée Playwright comprise) et `bun run build`.

## Limites assumées

- Outil Coûts : les productions au choix et les réductions (Architecture, Maçonnerie…) se déduisent à la main. L'ancienne app ne les gérait pas non plus.
- Agora reste activable sans règles jusqu'à #52 : ses lignes dans les Outils et son Livret servent déjà.
- Vidéo : jeu de base seulement.
