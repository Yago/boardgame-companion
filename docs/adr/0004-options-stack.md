---
status: accepted
date: 2026-12-14
type: research
depends_on: []
---

# Options de stack pour une PWA de contenu

## Question

Pour une PWA mobile hors-ligne, riche en contenu (MDX/markdown en français), avec recherche plein texte côté client, des outils React interactifs et un état stocké localement : que valent la SPA Vite actuelle (+ vite-plugin-pwa), Astro (îlots React) et TanStack Start ? Comparer le hors-ligne, la recherche (Pagefind, Orama, FlexSearch…), l'intégration shadcn/Tailwind 4, le DX du contenu, l'embarquement des PDF et le déploiement statique.

## Answer

Détail : [docs/research/options-stack.md](../research/options-stack.md).

- Recommandation à challenger : **garder la SPA Vite**. Stack proposée : TanStack Router, vite-plugin-pwa, MDX via `import.meta.glob` ou Content Collections avec frontmatter Zod, index de recherche (MiniSearch/Orama) construit au build et mis en cache, état de Partie via zustand + `persist`.
- Alternative : Astro 7.5. Pour : collections natives, images, Pagefind. Contre : état cloisonné entre îlots, rechargement à chaque page.
- À écarter pour l'instant : TanStack Start. 1.0 récente, incompatibilité vite-plugin-pwa encore ouverte, SSR inutile ici.
- Constats valables pour toute option :
  - Workbox exclut par défaut du precache les fichiers de plus de 2 MiB. PDF et grosses images doivent être mis en cache à la demande (« rendre ce jeu dispo hors-ligne »).
  - Safari iOS affiche mal les PDF en iframe : prévoir PDF.js ou une ouverture native.
  - Recherche en français : stemming natif dans Pagefind, Orama et FlexSearch ; à écrire soi-même avec MiniSearch.
- Incertitudes :
  - Effacement des données iOS après 7 jours pour une PWA installée.
  - Rendu des PDF dans la PWA installée sur iOS.
  - Maturité de Content Collections (0.x).
  - Pagefind utilisable hors-ligne.
