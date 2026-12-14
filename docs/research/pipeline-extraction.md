# Pipeline d'extraction : livret de règles PDF → texte structuré + visuels

> Recherche menée le 14/12/2026 sur macOS (Apple Silicon). Les PDF ont été téléchargés et traités **hors du dépôt** (scratchpad temporaire) ; aucun PDF ni image n'est versionné ici.

## TL;DR

- **Les trois PDF testés ont une vraie couche texte** (InDesign, polices embarquées avec table Unicode). Pas besoin d'OCR. Le texte brut est fiable à environ 99 % : quand un mot manque, c'est en général le livret lui-même qui a l'erreur (voir « Certaines » absent dans le Gwynt FR).
- **Le vrai problème, ce sont les pictogrammes dans le texte.** Ils disparaissent dans *tous* les extracteurs de texte (« ces Bâtiments produisent des ressources : » suivi de rien ; « Sets the Strength of all units to 1 » sans l'icône de rangée qui dit *quelles* unités). Ces informations portent du sens pour les règles. Seule une **lecture visuelle** (Claude sur l'image de la page) les récupère.
- **La structure (titres, listes) est bien reconstruite par `pymupdf4llm`**. `liteparse` reconnaît aussi les titres, mais il **colle les mots** sur 7 Wonders Duel. Le **ordre de lecture** se casse sur les mises en page à deux colonnes avec encadrés (« FIN D'UN ÂGE » arrive avant « 3. Construire une Merveille »).
- **Visuels** :
  - 7 Wonders Duel : symboles en **raster basse définition** (23 à 41 px, environ 150 ppi). On peut les extraire, mais ils sont flous au-delà de la taille d'origine.
  - Gwent (édition boîte, EN) : icônes de capacités en raster 151 px (environ 290 ppi, correct). Les **icônes de rangées en ligne sont vectorielles** et peuvent être rendues nettes à n'importe quelle résolution.
  - Illustrations de mise en place : **rendu de la page à 300–600 dpi puis recadrage**. C'est la seule méthode fiable, parce que la mise en place est une composition de dizaines d'objets, pas une image unique.
- **Pipeline recommandé** : `pdftotext`/`pymupdf4llm` pour le squelette texte, puis **Claude (vision, page par page, plus des recadrages à 300 dpi pour les pages denses)** pour réécrire en MDX avec les icônes, puis `mutool`/`pdftoppm` + `magick` pour les visuels, puis **relecture humaine obligatoire** contre le PDF.

## Corpus testé

| Fichier (local, non versionné) | Origine | Pages | Remarques |
|---|---|---|---|
| `7wd_fr.pdf`, 7 Wonders Duel, règles FR (Repos Production) | Lien « Télécharger le PDF des règles » de la fiche Play-in : `https://media.play-in.com/pdf/rules_games/7_wonders_duel_regles_fr.pdf` | 20, format carré 538 pt | InDesign CC 2015, **retouché par ilovepdf.com** : Play-in a ajouté un bandeau « Achetez le jeu… sur play-in.com » en page 1. Ce n'est pas le fichier vierge de l'éditeur, je n'ai pas trouvé de PDF FR sur un domaine Repos Production ou Asmodee. 1 687 occurrences d'images. |
| `gwent_retail_en.pdf`, *GWENT: The Legendary Card Game*, livret de la boîte (EN) | `https://cdn.xzone.cz/downloads/GWENT_Retail_Rulebook_EN_Localization.pdf` (revendeur tchèque) | 12 | InDesign 2025, 78 Mo (fond parchemin 2345×3512 px sur chaque page). PDF balisé, mais seulement avec des balises `P` et `Figure`, sans titres. Hébergé chez un tiers : son caractère officiel n'est pas confirmé. |
| `gwent_tw3_fr.pdf`, « GWYNT règles du jeu » (FR) | CDN officiel CD Projekt RED : `https://cdn-l-thewitcher.cdprojektred.com/media/TW3/Pdf/GwentManuals/fr-Manual-Gwent-ONLINE.pdf` | 6 | Règles du Gwynt de *The Witcher 3* (livret du jeu de cartes fourni avec certaines éditions du jeu vidéo), **pas** le jeu de société 2025. Seule version FR officielle trouvée en ligne. |

**Gwent en français** : l'édition FR du jeu de société (*Gwent : Le Jeu de cartes Légendaire*, No Loading Games, distribuée par Gigamic, sortie le 17/10/2025 d'après la presse) contient deux livrets en français. Je n'ai trouvé **aucun PDF FR téléchargeable** : rien sur gigamic.com dans les résultats, rien chez les revendeurs. Il faudra donc scanner ou photographier le livret de la boîte, ou partir du PDF EN et traduire. Si on scanne, l'OCR redevient nécessaire (voir « Points ouverts »).

## Outils testés

Outils installés : `lit` (liteparse 2.0.0, déjà présent), `poppler` 26.12 et `mupdf-tools` 1.28.7 (installés avec `brew install poppler mupdf-tools`), `pymupdf4llm` 2.2 (dans un venv Python 3.12 jetable), ImageMagick, et la lecture PDF native de Claude Code (outil `Read`).

| Outil | Sortie | Titres / listes | Espaces et mots | Ordre de lecture | Tableaux | Icônes dans le texte | Vitesse |
|---|---|---|---|---|---|---|---|
| `pdftotext` (poppler) | texte brut | Non (texte plat), puces « • » conservées | **Parfait** | Bon en colonne simple ; légendes d'illustrations éparpillées | Non (`-layout` garde l'alignement spatial, utile pour les listes de cartes) | Perdues | instantané |
| `lit parse --format markdown` (liteparse) | Markdown | Bons `#`/`##` | **Mauvais sur 7WD** : mots collés (« 7Wonders Duelestunjeupour2joueurs… »), à cause de la police condensée *Cafeteria* aux espaces étroites. Correct sur Gwent. Tout passe en gras. | Fusionne parfois deux colonnes dans un même paragraphe | Faux tableaux sur les mises en page en grille | Perdues | environ 0,1 s par document |
| `pymupdf4llm.to_markdown` | Markdown | **Les meilleurs** : hiérarchie `#`, `##`, `####` cohérente avec le livret, listes `-` propres | Parfait | Inversions sur les pages à deux colonnes avec encadrés (« FIN D'UN ÂGE » avant « 3. Construire une Merveille », « CRÉDITS » avant « Victoire civile ») | **Vrais tableaux Markdown** sur Gwent (capacités, FAQ), avec quelques en-têtes coupés (« Speci \| al Card Abilities ») | Perdues. Ajoute aussi du bruit OCR « picture text » sur les logos. | quelques secondes |
| `mutool convert -F html/stext` | HTML / XML avec boîtes englobantes | Tailles de police exploitables | Parfait | idem pdftotext | Non | Perdues | instantané |
| **Claude, outil `Read` sur le PDF** | Image de chaque page (environ 750 px de côté ici) | Lecture humaine de la mise en page | Parfait | **Correct** : comprend les colonnes et les encadrés | Reconstruit les tableaux | **Lues** : identifie bois, pierre, argile, les icônes de rangée, etc. | 20 pages max par appel ; coût en tokens visuels |
| Claude sur **recadrage à 300 dpi** | Image PNG | n/a | n/a | n/a | Oui | **Lisible même sur la « Liste des cartes » de 7WD** (coûts en ressources, chaînages) | un appel par zone |
| docling, marker | non testés | n/a | n/a | n/a | n/a | n/a | n/a |

**docling / marker non testés.** Les deux demandent Python ≥ 3.10 et des modèles ML. marker dépend de PyTorch, et les poids de ses modèles sont sous licence restreinte pour l'usage commercial. Leur apport (analyse de mise en page et OCR par modèles) vise surtout les PDF scannés ou très complexes. Ici, la couche texte est déjà bonne et le point bloquant (le sens des icônes) n'est pas résolu par ces outils. Le coût d'installation ne se justifie donc pas pour ces deux livrets. À réévaluer pour un livret **scanné** (Gwent FR photographié).

**Licence :** PyMuPDF / pymupdf4llm sont sous **AGPL-3.0** (ou licence commerciale Artifex). Pour un usage local en script de build ou dans un skill, sans distribuer le code, ce n'est pas bloquant, mais il ne faut pas l'embarquer dans l'app.

## Qualité obtenue par livret

### 7 Wonders Duel (FR)

- **Texte** : complet. Les 4 927 mots de `pdftotext` couvrent tout le livret, y compris les « Précisions », les exemples en italique et les crédits.
- **Structure** : `pymupdf4llm` retrouve tous les titres de section (MATÉRIEL, PRÉPARATION, CONSTRUIRE…, DESCRIPTION DES SYMBOLES, avec les sous-titres par jeton Progrès et par Guilde). Il manque le titre « Loi », fusionné dans le paragraphe : `liteparse` le retrouve, `pymupdf4llm` non.
- **Pertes de sens** :
  - Les listes de ressources par type de carte (« produisent des ressources : [icônes] ») et les symboles scientifiques sont à reconstituer.
  - Les numéros de la page « Préparation » (1. à 5. sur l'illustration) se retrouvent en vrac dans le texte.
  - Les pages 18 et 19 (« Liste des cartes ») sont **inexploitables en texte** : on n'obtient que les noms des cartes et quelques chiffres orphelins. Les coûts, effets et chaînages sont tous des icônes. Avec un recadrage à 300 dpi, Claude les lit (exemple vérifié : Guilde des Bâtisseurs = coût 2 pierres, 1 argile, 1 bois, 1 verre ; effet Merveille + 2 PV). Il faudra quand même vérifier à la main, carte par carte.
- **Visuels** : environ 1 700 occurrences d'images, pour la plupart en raster CMJN avec masque alpha séparé (`smask`). `pdfimages` les sort séparément ; `mutool extract -r -a` dédoublonne par objet (651 fichiers) et fusionne l'alpha. Les icônes (ressources, symboles scientifiques, jetons Progrès, PV) mesurent **23 à 41 px à environ 150 ppi** : utilisables à 24–32 px CSS, **floues au-delà**. Un rendu à 600 dpi ne les améliore pas, puisque la source est raster. L'illustration de mise en place (page 6) est une composition d'environ 50 images et 140 tracés vectoriels : **rendu de la page puis recadrage**.

### Gwent, livret de la boîte (EN)

- **Texte** : complet. Le titre « How about **[logo GWENT]** a round of Gwent? » perd le logo, et les puces apparaissent comme « d » (glyphe décoratif).
- **Structure** : bonne avec `pymupdf4llm`. Les tableaux de capacités (factions, unités, cartes spéciales, météo, FAQ) sortent en tableaux Markdown, à corriger à la marge.
- **Pertes de sens critiques** : les icônes de rangée **dans le texte**. « Sets the Strength of all [⚔ corps à corps] units to 1 » devient « all units » dans tous les extracteurs, alors qu'elles distinguent Givre, Brouillard, Pluie et Tempête de Skellige. « represented by their range icon ( ) » perd aussi son icône. Le schéma du plateau numéroté (page 3) donne une liste de légendes sans le dessin.
- **Visuels** :
  - Les icônes de capacités (rondes) sont en raster 151×151 à environ 290 ppi, nettes jusqu'à environ 2× leur taille imprimée.
  - Les **icônes de rangée en ligne sont des tracés vectoriels** (`mutool trace` : 37 `fill_path` en page 11, aucune image correspondante). On peut les rendre nettes à 600 dpi ou les exporter en SVG avec `mutool convert -F svg`, mais l'export SVG sort la page entière : il faut ensuite isoler les tracés voulus.
  - Le fond parchemin pleine page (2345×3512) gonfle le fichier : à exclure.

### Gwynt (FR, CD Projekt RED, The Witcher 3)

- Texte et structure : excellents avec `pymupdf4llm` (titres soulignés reconnus, listes, appendice des capacités).
- La phrase « Cartes d'unités sont des **héros** » n'est **pas une erreur d'extraction** : le mot « Certaines » manque dans le PDF lui-même (vérifié sur l'image de la page). Une **relecture humaine contre le PDF reste donc indispensable** pour décider de corriger ou non.
- Le schéma « Configuration du champ de bataille » devient une ligne de libellés (« JOUEUR 1 Combat de siège Combat à distance… »).

## Pipeline recommandé

```
PDF officiel (hors dépôt, ou stockage d'assets séparé)
 │
 ├─ 1. Diagnostic         pdfinfo · pdffonts · pdfimages -list · lit is-complex
 │                        → couche texte ? raster/vecteur ? taille ?
 ├─ 2. Squelette texte    pymupdf4llm → draft.md  (+ pdftotext -layout en référence)
 ├─ 3. Rendu des pages    pdftoppm -r 150 (vue d'ensemble) ; -r 300 pour les pages denses
 ├─ 4. Réécriture IA      Claude lit page par page : image + draft.md
 │                        → MDX par onglet (Matériel, Mise en place, Tour, Fin de partie,
 │                          Symboles…), icônes remplacées par des composants <Icon name="bois"/>
 │                        → table de correspondance icône → nom (glossaire du jeu)
 ├─ 5. Visuels            a) mutool extract -r -a → icônes raster (filtrer les masques, dédoublonner)
 │                        b) mutool draw -r 600 + magick -crop → icônes vectorielles, schémas, mise en place
 │                        c) (option) redessin SVG des icônes floues
 ├─ 6. Synthèse           Claude rédige la version courte à partir du MDX validé (pas du PDF)
 └─ 7. Relecture humaine  diff MDX ↔ PDF, section par section ; case « vérifié » par onglet
```

Commandes de référence (testées) :

```bash
pdfinfo regles.pdf; pdffonts regles.pdf; pdfimages -list regles.pdf
python -I to_md.py regles.pdf draft.md         # pymupdf4llm.to_markdown(src, ignore_images=True)
pdftotext -layout regles.pdf draft.layout.txt
pdftoppm -r 150 -png regles.pdf pages/p        # ou: lit screenshot regles.pdf -o pages --dpi 150
mutool draw -r 300 -o p18.png regles.pdf 18
magick p18.png -crop 700x700+1520+450 p18_guildes.png
mutool extract -r -a regles.pdf                # images dédoublonnées, alpha fusionné (+ polices)
mutool trace regles.pdf 11 | grep -c fill_path # présence de vectoriel sur la page
```

## Ce qu'un skill Claude Code devrait automatiser, et ce qui reste manuel

**À automatiser (skill `rulebook-import` par exemple)**

1. Diagnostic du PDF (couche texte, polices, inventaire des images, poids) et rapport « faut-il OCR / où sont les icônes ».
2. Génération du squelette `draft.md` (pymupdf4llm) et rendu des pages en PNG, dans un dossier **ignoré par git** (`.cache/rulebooks/<jeu>/`).
3. Découpage du travail page par page (20 pages max par lecture PDF de Claude) : pour chaque page, Claude compare l'image et le texte, puis produit le MDX de l'onglet concerné en signalant chaque icône rencontrée.
4. Construction d'un **glossaire d'icônes** par jeu (`icons.json` : id, libellé FR, fichier source, page) et remplacement systématique dans le MDX.
5. Extraction automatique des icônes raster (mutool extract, filtrage des `smask` et des doublons par hash, rejet du fond), puis proposition d'une planche contact à valider.
6. Recadrage des schémas : Claude propose les boîtes de recadrage (à partir de l'image de la page ou des blocs `lit --extract-blocks`), le script les applique à 300–600 dpi et exporte en WebP/AVIF optimisé pour la PWA.
7. Liste de contrôle de couverture : chaque titre du `draft.md` doit se retrouver dans un onglet MDX (garde-fou « rien d'omis »).
8. Rédaction de la synthèse courte **à partir du MDX validé**.

**À garder manuel**

- **Choix et provenance du PDF** : version FR officielle, édition et errata. Le PDF 7WD testé a été modifié par le revendeur, et il n'existe pas de PDF Gwent FR.
- **Validation de chaque icône interprétée** (surtout les listes de cartes et les coûts) et des tableaux reconstitués.
- **Arbitrage des erreurs du livret** (exemple : « Certaines » manquant) et des ambiguïtés de règles. Ne jamais laisser l'IA « corriger » une règle en silence.
- **Découpage éditorial en onglets** et ton de la synthèse (l'IA propose, l'humain tranche).
- **Choix des visuels** (quels schémas garder, recadrage final) et **redessin éventuel en SVG** des icônes 7WD trop basse définition.
- **Droits** : images et textes de l'éditeur pour un usage personnel uniquement. Ne pas publier l'app avec ces assets sans autorisation.
- Pour Gwent FR : **scan ou photo du livret de la boîte**, puis OCR (Tesseract n'a que `eng` installé localement : ajouter `fra`) ou lecture visuelle directe par Claude.

## Points ouverts / incertitudes

- **Gwent FR (jeu de société)** : aucun PDF trouvé. À confirmer auprès de Gigamic ou No Loading Games, sinon il faudra scanner. Le PDF EN testé vient d'un revendeur (xzone.cz) : il est probablement le fichier d'impression, mais ce n'est pas confirmé.
- **7WD** : je n'ai pas trouvé de PDF FR « propre » sur un domaine éditeur (Repos Production / Asmodee). Le fichier Play-in porte un bandeau publicitaire, et la date de modification (2019) laisse penser qu'il peut ne pas intégrer d'éventuels errata récents.
- **Fiabilité de la vision sur les petites icônes** : vérifiée à la main seulement sur quelques recadrages (Guildes, ressources, rangées Gwent). La lecture page entière à environ 750 px est limite pour les chiffres dans les icônes : il faut prévoir des recadrages à 300 dpi.
- **docling / marker** non mesurés : leur ordre de lecture pourrait être meilleur que celui de pymupdf4llm sur les pages à deux colonnes, sans résoudre les icônes.
- **Synchronisation texte et image dans l'outil `Read`** : dans cette session, Claude Code n'a affiché que les images des pages. L'API documente pourtant une extraction texte et image page par page. Le skill devrait donc fournir lui-même le texte extrait (`draft.md`) pour fiabiliser l'orthographe et les nombres.

## Sources

- Claude, PDF support : chaque page est convertie en image et le texte est extrait, 600 pages max par requête (100 si contexte < 1M), environ 1 568 tokens visuels max par page. https://platform.claude.com/docs/en/build-with-claude/pdf-support
- docling, analyse de mise en page, ordre de lecture, tableaux, OCR, Python ≥ 3.10 : https://github.com/docling-project/docling
- marker, Markdown/JSON/HTML, extraction d'images, mode `--use_llm`, PyTorch, licence des poids : https://github.com/datalab-to/marker
- PyMuPDF / pymupdf4llm, licence AGPL-3.0 ou commerciale Artifex (métadonnées du paquet 2.2) : https://pymupdf.readthedocs.io/en/latest/pymupdf4llm/index.html
- Fiche Play-in 7 Wonders Duel (lien PDF des règles FR) : https://www.play-in.com/fr/produit/201529/7-wonders-duel
- Manuel Gwynt FR (CD Projekt RED) : https://cdn-l-thewitcher.cdprojektred.com/media/TW3/Pdf/GwentManuals/fr-Manual-Gwent-ONLINE.pdf
- Livret Gwent retail EN : https://cdn.xzone.cz/downloads/GWENT_Retail_Rulebook_EN_Localization.pdf
- Édition FR Gigamic de Gwent (sortie, contenu de la boîte) : https://gamewave.fr/the-witcher-3-wild-hunt/the-witcher-la-version-physique-du-jeu-gwent-bientot-entre-les-mains-des-francais/ et https://www.xboxygen.com/Tests/342599-test-gwent-le-jeu-de-cartes-legendaire-un-bon-jeu-de-societe-pour-les-fans-de-the-witcher
- Mesures locales : `pdfinfo`, `pdffonts`, `pdfimages -list`, `mutool trace`, `lit` 2.0.0, `pymupdf4llm` 2.2 sur les trois PDF ci-dessus (sorties conservées hors dépôt).
