# Choix de stack : Vite SPA vs Astro vs TanStack Start

> Recherche du 2026-12-14. Ce document sert d'entrée à une session de « grilling » : il compare les options et en recommande une, mais ne tranche pas.
> Versions relevées sur le registre npm (`registry.npmjs.org/<pkg>`) le 2026-12-14. Les sources sont citées après chaque affirmation. Les points marqués **[inférence]** sont des déductions, pas des faits documentés.

## 1. Rappel du besoin

PWA personnelle, en français, pensée d'abord pour le mobile. Pour chaque jeu :

- une synthèse des règles et les règles complètes, réparties en onglets (MD/MDX) ;
- le livret PDF officiel intégré ;
- une vidéo YouTube de règles avec chapitres (pas besoin qu'elle marche hors ligne) ;
- des outils React interactifs propres à chaque jeu (calculateurs de score ou de coût) ;
- l'état de la partie en cours sauvegardé sur l'appareil.

Pour l'ensemble de l'app :

- une recherche plein texte côté client sur toutes les règles ;
- un fonctionnement hors ligne complet une fois l'app installée.

On part sur environ 5 jeux, puis davantage. L'existant est un monorepo bun + turbo issu du template shadcn Vite :

- `apps/web` : Vite 8, React 19, Tailwind 4 via `@tailwindcss/vite`, TS 6 ;
- `packages/ui` : shadcn, exporté sous `@workspace/ui/components/*` et `@workspace/ui/globals.css`.

## 2. Versions actuelles (npm, 2026-12-14)

| Paquet | Dernière version | Date | Remarque |
|---|---|---|---|
| vite | 8.4.2 | 2026-12-08 | |
| vite-plugin-pwa | 2.0.0 | 2026-10-03 | peer `vite ^3…^8`, `workbox-build ^7.4.1` |
| workbox-build | 7.4.1 | 2026-05-04 | |
| @serwist/vite / serwist | 9.6.0 | 2026-11-25 | alternative à Workbox, peer `vite >=5` |
| astro | 7.5.1 | 2026-12-11 | dépend de `vite ^8.4.2` |
| @astrojs/react | 7.1.10 | 2026-12-10 | React 17 à 19 |
| @astrojs/mdx | 8.2.0 | 2026-12-10 | |
| @vite-pwa/astro | 2.0.5 | 2026-11-28 | peer `astro ^5 \|\| ^6 \|\| ^7` |
| astro-pagefind | 2.0.1 | 2026-07-03 | peer astro jusqu'à ^7 |
| @astrojs/vercel | 12.0.1 | 2026-12-10 | inutile en sortie 100 % statique |
| @tanstack/react-router | 1.171.0 | 2026-12-05 | |
| @tanstack/react-start | 1.170.1 | 2026-12-05 | peer `vite >=8.0.0` ; stable depuis 1.169 |
| @tanstack/router-plugin | 1.170.1 | 2026-12-05 | |
| @mdx-js/rollup | 3.1.1 | 2025-08-29 | |
| @content-collections/core | 0.15.5 | 2026-12-02 | toujours en 0.x |
| @content-collections/vite | 0.3.2 | 2026-12-02 | peer `vite ^6 \|\| ^7 \|\| ^8` |
| @content-collections/mdx | 0.2.2 | 2025-03-10 | pas de release depuis 21 mois |
| velite | 0.4.0 | 2026-06-17 | autre option de collections typées |
| pagefind | 1.6.0 | 2026-11-01 | |
| @orama/orama / @orama/stemmers | 3.1.18 | 2025-12-19 | pas de release depuis 1 an |
| flexsearch | 0.8.212 | 2025-09-06 | |
| minisearch | 7.2.0 | 2025-09-16 | |
| zustand | 5.1.0 | 2026-11-06 | |
| idb-keyval | 6.3.0 | 2026-07-08 | |
| shadcn (CLI) | 4.24.1 | 2026-12-04 | |
| tailwindcss / @tailwindcss/vite | 4.3.5 | 2026-11-06 | |
| react | 19.3.1 | 2026-10-14 | |
| typescript | 7.0.2 | 2026-07-08 | le repo est en `~6.0.2` |

Les trois options tournent sur Vite 8, comme le repo actuel. Astro 7 embarque sa propre dépendance `vite ^8.4.2`, et TanStack Start exige `vite >=8`.

## 3. Critère par critère

### 3.1 Hors ligne / service worker

**Contraintes communes (Workbox, utilisé par vite-plugin-pwa et @vite-pwa/astro) :**

- Le `globPatterns` par défaut se limite à `**/*.{js,css,html}`. Si on le surcharge, il faut garder `html`, sinon on obtient une erreur `non-precached-url` ([vite-pwa : static assets](https://vite-pwa-org.netlify.app/guide/static-assets)).
- `maximumFileSizeToCacheInBytes` vaut **2 MiB** par défaut. Un fichier plus gros est exclu du precache, et le plugin lève une **erreur** quand cet avertissement apparaît ([vite-pwa FAQ](https://vite-pwa-org.netlify.app/guide/faq)). On peut relever la limite, mais un livret PDF fait souvent plus de 2 MiB, et le precache se télécharge en entier à l'installation et à chaque mise à jour du SW qui le touche. **[inférence]** Avec 5 jeux puis 20, tout précacher (PDF et images haute définition compris) gonfle vite l'installation à plusieurs dizaines de Mo.
- **Piste commune aux trois options [inférence]** :
  - précacher le shell, le JS, le CSS, le texte des règles et l'index de recherche ;
  - charger les PDF et les grosses images en *runtime caching* (CacheFirst) ;
  - ajouter un bouton « Rendre ce jeu disponible hors ligne » qui fait `caches.open().addAll([...])` sur les assets du jeu.

  Cette stratégie ne dépend pas du framework.
- **Quotas** : Chrome accorde jusqu'à environ 60 % du disque, Safari (iOS 17+) environ 60 % aussi, y compris pour les web apps ajoutées à l'écran d'accueil. `navigator.storage.persist()` évite l'éviction LRU ([MDN : quotas et éviction](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)). Safari supprime les données écrites par script d'une origine restée **7 jours sans interaction**. MDN ne dit pas que les apps installées sur l'écran d'accueil y échappent : point à vérifier.

**Option 1, Vite SPA + vite-plugin-pwa : c'est le cas nominal.**

- Le plugin est conçu pour Vite et supporte Vite 8 depuis la 1.3.0 (release du 2026-05-05).
- La 2.0.0 n'est qu'un saut de peer-dep sur `@vite-pwa/assets-generator` ([release notes](https://github.com/vite-pwa/vite-plugin-pwa/releases)).
- En SPA, on précache `index.html`, et `navigateFallback` sert toutes les routes hors ligne. Rien d'autre à configurer.

**Option 2, Astro + @vite-pwa/astro : intégration officielle** ([doc](https://vite-pwa-org.netlify.app/frameworks/astro)).

- Particularités :
  - il faut importer `virtual:pwa-register` ou `virtual:pwa-info` à la main dans le layout, car Astro n'injecte pas de script ;
  - `navigateFallback` pointe vers une page, `/404` par exemple ;
  - un mode `experimental.directoryAndTrailingSlashHandler` existe pour les URL `/page/` → `index.html`.
- Astro produit une MPA : une page HTML par route. **[inférence]** Il faut donc précacher toutes les pages HTML générées, ce qui reste léger (du texte). Le risque est classique : les trailing slashes, ou une page oubliée qui ne marche pas hors ligne.

**Option 3, TanStack Start : point faible.**

- L'issue [TanStack/router#4988](https://github.com/TanStack/router/issues/4988) « vite-plugin-pwa incompatible with tanstack start production builds » est **toujours ouverte**. Le dernier commentaire mainteneur date du 2026-07-15 : le support de l'Environment API de Vite dans vite-plugin-pwa ([vite-pwa#786](https://github.com/vite-pwa/vite-plugin-pwa/issues/786)) est encore ouvert, et le plugin génère le SW depuis un hook `closeBundle` non-SSR.
- Un contournement documenté existe en mode SPA (`closeBundleOrder: 'pre'`, etc.), mais il ne règle pas la compatibilité générale.
- Côté plugin, les issues suivantes sont ouvertes : [#902](https://github.com/vite-pwa/vite-plugin-pwa/issues/902) (SW non généré quand le build client a `ssr: true`), [#940](https://github.com/vite-pwa/vite-plugin-pwa/issues/940) (SW généré une fois par environnement avec Vite 8 / Nitro) et [#917](https://github.com/vite-pwa/vite-plugin-pwa/issues/917) (exemples Start).
- Les docs Start (prerender, SPA mode) ne parlent pas de PWA. Il faudrait sans doute écrire le SW à la main ou passer par Serwist en `injectManifest` **[inférence, non testé]**.

### 3.2 Recherche plein texte côté client (français, accents)

| Moteur | Français | Accents | Forme de l'index | Fit |
|---|---|---|---|---|
| **Pagefind** 1.6 | stemming adapté selon `lang="fr"` de la page ([doc multilingue](https://pagefind.app/docs/multilingual/)) | gérés par le stemmer **[inférence]** | indexe le **HTML construit** ; l'index est découpé en fragments chargés à la demande | idéal pour une sortie HTML statique (Astro). En SPA, passer par la [Node API](https://pagefind.app/docs/node-api/) : `addCustomRecord({url, content, language:'fr'})` ou `addHTMLFile` au build |
| **Orama** 3.1 | `@orama/stemmers` exporte `./french` (README du paquet : 30 langues) | le tokenizer applique `replaceDiacritics` (source `components/tokenizer/diacritics.js`) | index JS en mémoire, sérialisable | bon, mais aucune release depuis 2025-12 |
| **FlexSearch** 0.8 | `lang/fr` fournit des stop-words et un stemmer par suffixes (`src/lang/fr.js`) | à configurer via l'encoder | en mémoire, très rapide | API complexe, docs inégales |
| **MiniSearch** 7.2 | pas de stemmer intégré : on branche le sien via `processTerm` (README) | à faire soi-même (`normalize('NFD')` + suppression des diacritiques) | en mémoire, JSON sérialisable | simple, petit, robuste, sans dépendances |

Notes :

- **[inférence]** Le corpus reste petit (quelques dizaines de pages de règles par jeu). Un index en mémoire (MiniSearch ou Orama) construit **au build** depuis les sources MD/MDX, émis en JSON et précaché, convient à toutes les options et marche hors ligne sans configuration particulière.
- Pagefind charge ses fragments (`/pagefind/*`) à la demande. Pour un usage hors ligne garanti, il faut ajouter `pagefind/**` aux `globPatterns` **[inférence]**.
- Pagefind est le plus « clé en main » sous Astro (`astro-pagefind`, peer astro ^7) et donne des extraits surlignés. Il n'apporte rien de décisif face à un index JSON fait maison sur un corpus aussi petit.

### 3.3 shadcn + Tailwind 4, fit monorepo

- `shadcn init --monorepo` gère les templates **Next.js, Vite, TanStack Start, React Router, Astro** ([doc monorepo](https://ui.shadcn.com/docs/monorepo)).
- **Option 1** : c'est le setup actuel. Aucun changement.
- **Option 2** :
  - shadcn documente `init -t astro --monorepo`. Les imports passent par `@workspace/ui/components/*` et le layout importe `@workspace/ui/globals.css` ([doc Astro](https://ui.shadcn.com/docs/installation/astro)).
  - Limite propre aux islands : les composants React ne partagent ni contexte ni providers entre islands. L'état partagé passe par **Nano Stores** ([recette Astro](https://docs.astro.build/en/recipes/sharing-state-islands/)).
  - **[inférence]** Les composants shadcn à portail ou contexte (Dialog, Sheet, Toaster/Sonner, Tooltip provider, thème) doivent vivre *dans* l'island qui les utilise. Pour une UI très applicative (onglets, tiroirs, calculateurs), on finit par mettre des islands `client:load` presque partout.
- **Option 3** : template officiel shadcn et Vite 8, donc un fit monorepo équivalent à l'option 1.

### 3.4 DX d'écriture du contenu (collections typées, frontmatter)

- **Astro, le plus intégré** ([content collections](https://docs.astro.build/en/guides/content-collections/)) :
  - loaders `glob()` et `file()` (MD, MDX, JSON, YAML, TOML) ;
  - schéma Zod 4 via `astro/zod`, avec types générés, `getCollection()` / `getEntry()` et `render()` ;
  - MDX supporté via `@astrojs/mdx` (pas dans les *live collections*, sans intérêt ici) ;
  - optimisation d'images intégrée ;
  - un composant React importé dans un MDX n'est hydraté qu'avec une directive `client:*`.
- **Vite SPA ou Start** : deux voies.
  - `@mdx-js/rollup` seul : un fichier MDX = un module React. Le frontmatter passe par `remark-frontmatter` + `remark-mdx-frontmatter`, sans validation de schéma.
  - **Content Collections** (`@content-collections/vite`, peer Vite 8) : `defineCollection` avec schéma, `transform`, import typé `allXxx` depuis `content-collections` (README du paquet). Mais le cœur est en **0.x** et `@content-collections/mdx` n'a pas bougé depuis 2025-03. Alternative : Velite 0.4.
  - **[inférence]** Autre voie possible : `import.meta.glob('/content/**/*.mdx', { eager: true })` + validation Zod maison du frontmatter exporté. C'est zéro dépendance et assez de typage pour 5 à 20 jeux.

### 3.5 PDF et images hors ligne

- **Limite de precache** : voir 3.1 (2 MiB par fichier par défaut). La stratégie recommandée (runtime cache + téléchargement par jeu) ne dépend pas du framework.
- **Affichage d'un PDF sur iOS** : un PDF dans un `<iframe>` ou `<embed>` sur Safari iOS n'affiche souvent que la première page, et ce bug est ancien (voir le [bug WebKit 253671](https://bugs.webkit.org/show_bug.cgi?id=253671) et de nombreux fils Apple). Contournements :
  - rendu via **PDF.js** (`pdfjs-dist`), au prix du poids et des performances sur les gros fichiers ;
  - ou lien d'ouverture native (Quick Look).

  **[non vérifié]** Le comportement en mode standalone n'a pas été testé. Ce point concerne les trois options de la même façon.
- **Images** : Astro optimise au build (`astro:assets`). Côté Vite, il faut ajouter un plugin, par exemple `vite-imagetools`, ou préparer les images à la main. Avantage modéré pour Astro.

### 3.6 Persistance de l'état local

- Identique sur le fond pour les trois options : `localStorage` (5 MiB par origine) ou IndexedDB, via `idb-keyval` ou `zustand/middleware` `persist` ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)). Penser à `navigator.storage.persist()`.
- **SPA (options 1 et 3)** : l'état React survit à la navigation, et un store global (zustand) suffit.
- **Astro** : chaque navigation recharge la page, donc remonte les islands, sauf avec `<ClientRouter />` et `transition:persist`, qui garde l'instance de l'island. La doc prévient que « not all state can be preserved » et que les scripts inline peuvent se réexécuter ([view transitions](https://docs.astro.build/en/guides/view-transitions/)). **[inférence]** En pratique, il faut réhydrater depuis le stockage à chaque page, ce qui est faisable mais demande plus de discipline.

### 3.7 Déploiement statique (Vercel)

- **Option 1** : sortie `dist/` statique. Pour les liens profonds, ajouter un rewrite `"/(.*)" → "/index.html"` dans `vercel.json` ([Vercel : Vite](https://vercel.com/docs/frameworks/frontend/vite)). Hors ligne, c'est le SW qui sert le fallback.
- **Option 2** : `output: 'static'` par défaut, sans adapter, avec un HTML par route. Le déploiement statique Vercel est trivial.
- **Option 3** :
  - le prerender (`prerender.enabled`, `crawlLinks`, `autoStaticPathsDiscovery`) produit du HTML statique ([doc prerender](https://tanstack.com/start/latest/docs/framework/react/guide/static-prerendering)) ;
  - les routes paramétrées (`/jeux/$slug`) ne sont pas découvertes automatiquement : il faut `crawlLinks` depuis une page qui les lie, ou une liste `pages` ;
  - le SPA mode produit `/_shell.html` avec un rewrite catch-all ([doc SPA mode](https://tanstack.com/start/latest/docs/framework/react/guide/spa-mode)) ;
  - le build passe par Nitro, ce qui ajoute une couche serveur inutile pour un site 100 % statique.

### 3.8 Maturité (fin 2026)

- **Vite + TanStack Router** :
  - Vite 8 est mûr ;
  - TanStack Router 1.x est stable depuis longtemps (1.171) ;
  - vite-plugin-pwa est l'outil de référence, maintenu, mais son rythme est lent (Environment API en attente depuis 2025-02).
- **Astro 7** :
  - framework mature, avec des releases mineures régulières (7.1 en juillet, puis 7.2, 7.3, 7.4, et 7.5 le 2026-12-10) ([blog Astro](https://astro.build/blog/)) ;
  - les content collections sont le cœur du produit ;
  - @vite-pwa/astro suit les versions (2.0.5, novembre 2026).
- **TanStack Start** :
  - 1.0 stable annoncée le **2026-10-13**, il y a deux mois ([blog TanStack](https://tanstack.com/blog/tanstack-start-1-0)) ;
  - selon le guide de migration, la 1.169 est la première version stable ;
  - l'écosystème PWA n'est pas encore aligné (3.1).

## 4. Synthèse

| Critère | 1. Vite SPA | 2. Astro + islands | 3. TanStack Start |
|---|---|---|---|
| Hors ligne / SW | ★★★ cas nominal de vite-plugin-pwa | ★★☆ intégration officielle, MPA à précacher | ★☆☆ incompatibilité ouverte (#4988) |
| Recherche FR | ★★★ index JSON (MiniSearch/Orama) ; Pagefind via Node API | ★★★ Pagefind natif, ou index JSON | ★★★ comme l'option 1 |
| shadcn / monorepo | ★★★ déjà en place | ★★☆ OK, mais contexte cloisonné par island | ★★★ |
| Contenu typé | ★★☆ via Content Collections (0.x) ou glob + Zod | ★★★ natif, Zod, images | ★★☆ comme l'option 1 |
| PDF / images | ★★☆ | ★★★ optimisation d'images intégrée | ★★☆ |
| État local | ★★★ SPA, store global | ★★☆ remontage des islands à chaque page | ★★★ |
| Déploiement Vercel | ★★★ (1 rewrite) | ★★★ | ★★☆ (Nitro, découverte des routes) |
| Maturité | ★★★ | ★★★ | ★★☆ (stable depuis 2 mois) |
| Coût de migration | nul | moyen (nouvelle app Astro dans `apps/`) | moyen |

## 5. Recommandation (à challenger)

**Option 1 : garder la SPA Vite**, avec :

- TanStack Router (routes typées par fichiers, `/jeux/$slug/$onglet`) ;
- vite-plugin-pwa en `generateSW` (ou `injectManifest` si on veut un bouton « télécharger ce jeu ») ;
- contenu MDX par jeu chargé via `import.meta.glob` (ou Content Collections), avec un schéma Zod du frontmatter ;
- index de recherche MiniSearch (ou Orama pour le stemming FR prêt à l'emploi) généré au build et précaché ;
- état de partie dans zustand + `persist`.

Pourquoi :

- C'est une *app* (outils interactifs, état, onglets, hors ligne) plus qu'un *site de contenu*. Le modèle SPA colle au besoin.
- Le SW est le chemin le mieux balisé.
- Pas de migration.

**Alternative sérieuse : Astro**, si l'on donne plus de poids :

- à l'écriture de contenu (collections Zod natives, images optimisées, Pagefind clé en main) ;
- au fait que la majorité des écrans sont des règles statiques.

Le prix : l'état est cloisonné entre islands, la navigation est MPA (ou passe par ClientRouter avec ses subtilités), et la PWA est un peu moins directe.

**TanStack Start est à écarter pour l'instant.** Son apport (SSR, server functions) est inutile pour une app statique, et la compatibilité PWA n'est pas résolue à date.

## 6. Questions ouvertes pour le grilling

1. Les PDF doivent-ils être disponibles hors ligne **d'office**, ou seulement **à la demande par jeu** ? Cela change la stratégie de precache et la taille d'installation.
2. Sur iPhone, le PDF doit-il s'afficher **dans l'app** (PDF.js, lourd) ou par ouverture native ?
3. Quel poids donner à la DX d'écriture face à la DX applicative ? Le contenu sera-t-il écrit à la main, ou généré et assisté ?
4. Content Collections (0.x, mdx peu maintenu), Velite, ou `import.meta.glob` + Zod maison ?
5. Recherche : quelle granularité (page, section, paragraphe) ? Faut-il un deep link vers une ancre d'onglet ? Pagefind est fort sur les extraits, un index maison donne plus de contrôle.
6. Les apps iOS installées sur l'écran d'accueil sont-elles exemptées de l'éviction Safari à 7 jours ? Non confirmé par MDN, à vérifier côté WebKit.
7. Faut-il mettre à jour TypeScript ? 7.0 est sorti, le repo est en 6.0 ; hors périmètre ici.

## Sources principales

- vite-plugin-pwa : [static assets](https://vite-pwa-org.netlify.app/guide/static-assets), [FAQ](https://vite-pwa-org.netlify.app/guide/faq), [Astro](https://vite-pwa-org.netlify.app/frameworks/astro), [releases](https://github.com/vite-pwa/vite-plugin-pwa/releases), issues [#786](https://github.com/vite-pwa/vite-plugin-pwa/issues/786), [#902](https://github.com/vite-pwa/vite-plugin-pwa/issues/902), [#940](https://github.com/vite-pwa/vite-plugin-pwa/issues/940)
- TanStack : [Start 1.0](https://tanstack.com/blog/tanstack-start-1-0), [static prerendering](https://tanstack.com/start/latest/docs/framework/react/guide/static-prerendering), [SPA mode](https://tanstack.com/start/latest/docs/framework/react/guide/spa-mode), [issue #4988](https://github.com/TanStack/router/issues/4988)
- Astro : [content collections](https://docs.astro.build/en/guides/content-collections/), [partage d'état entre islands](https://docs.astro.build/en/recipes/sharing-state-islands/), [view transitions](https://docs.astro.build/en/guides/view-transitions/), [blog](https://astro.build/blog/)
- shadcn : [monorepo](https://ui.shadcn.com/docs/monorepo), [Astro](https://ui.shadcn.com/docs/installation/astro)
- Pagefind : [multilingue](https://pagefind.app/docs/multilingual/), [Node API](https://pagefind.app/docs/node-api/)
- Code source des paquets npm inspecté : `@orama/stemmers@3.1.18` (README, exports `./french`), `@orama/orama@3.1.18` (`tokenizer/diacritics.js`), `flexsearch@0.8.212` (`src/lang/fr.js`), `minisearch@7.2.0` (README, `processTerm`), `@content-collections/core@0.15.5` (README)
- [MDN : quotas de stockage et éviction](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
- [Vercel : Vite](https://vercel.com/docs/frameworks/frontend/vite)
