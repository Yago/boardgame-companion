# Boardgame Companion — documentation


## Destination

Une spec prête à implémenter (architecture, modèle de contenu, squelette d'onglets, outils, skills), validée par deux jeux pilotes implémentés : **7 Wonders Duel** construit à la main sur le nouveau socle (point de comparaison avec l'ancienne app), puis **Gwent** ajouté uniquement via les skills (si on doit sortir des skills, c'est un défaut à corriger).

## Notes

- Domaine : compagnon de table pour jeux de plateau, glossaire dans [CONTEXT.md](../CONTEXT.md). Toute l'app est en français.
- Usage : mobile-first, PWA installable, hors-ligne (seules les vidéos restent en ligne).
- Contenu par Jeu : Synthèse + Règles complètes en onglets (rien d'omis) + Livret PDF embarqué en secours. Tout est lisible et **recherchable** dans l'app.
- Squelette d'onglets commun à tous les jeux, extensible par jeu.
- Extensions : modules activables par Partie.
- Vidéos de règles (Ludo Chrono…) : lecteur intégré + chapitres horodatés liés aux onglets.
- Outils : sur mesure par jeu (pas de bibliothèque générique).
- Partie : état sauvegardé localement sur l'appareil, sans compte.
- Stack : voir [Choix de stack et d'architecture](adr/0006-choix-stack.md) et [ADR 0001](adr/0001-spa-vite-et-un-package-par-jeu.md).
- Ancienne app de référence : https://github.com/Yago/7-wonders-duel-guide (Next 13, contenu markdown + i18next, outils `costs` et `points`, extensions Pantheon/Agora mélangées au jeu de base).
- Skills à consulter à chaque session : grilling, domain-modeling.
- Nomenclature du code **en anglais** (identifiants, composants, dossiers, URLs). Interface et contenu en français. Correspondance FR → EN dans CONTEXT.md.
- Organisation : décisions dans [adr/](adr/) (front matter `status`, `date`, `type`, `depends_on`), tickets d'exécution du pilote en [issues GitHub](https://github.com/Yago/boardgame-companion/issues) (labels `afk`/`hitl`, dépendances « blocked by » natives), rapports de recherche dans [research/](research/), glossaire dans [CONTEXT.md](../CONTEXT.md). Dépôt : https://github.com/Yago/boardgame-companion (public).

## Decisions so far

<!-- une ligne par ticket résolu : [titre](lien vers l'ADR) : résumé -->

- [Options de stack pour une PWA de contenu](adr/0004-options-stack.md) : SPA Vite recommandée (TanStack Router + vite-plugin-pwa + MDX), Astro en alternative, TanStack Start écarté ; PDF hors precache, PDF.js pour iOS.

- [Sources officielles des 5 jeux](adr/0002-sources-officielles.md) : PDF FR officiels en texte pour 7WD et Rebirth ; Gwent (Gigamic) seulement en scan ; Citadelles Duel et Parks sans PDF FR éditeur ; Ludochrono sauf Gwent et Parks, jamais chapitrés.

- [Pipeline d'extraction des livrets](adr/0003-pipeline-extraction.md) : pymupdf4llm pour le squelette + lecture visuelle page par page par Claude pour les pictogrammes, recadrage des visuels, relecture humaine ; scans (Gwent FR) non testés.

- [Éditions possédées et politique des Livrets](adr/0010-editions-et-livrets.md) : 7WD base + Pantheon + Agora, Gwent Gigamic (modes de jeu = Variantes), Parks VO 1re éd. ; Livret embarqué avec provenance, scans retranscrits par vision + relecture, VO traduite avec terme VO entre parenthèses.

- [Squelette d'onglets et navigation mobile](adr/0005-squelette-onglets.md) : variante A, barre du bas Règles · Référence · Outils · Vidéo, Sections en pastilles, bascule globale Synthèse/Règles complètes, fenêtre Partie (Extensions, Livret), recherche plein écran, Blocs liés à la Vidéo et au Livret.

- [Choix de stack et d'architecture](adr/0006-choix-stack.md) : SPA Vite + TanStack Router + vite-plugin-pwa ; un package par jeu (`games/<slug>`) derrière un contrat `packages/game-kit` et un registre explicite ; texte préchargé, médias par jeu ; MiniSearch ; PDF.js ; URL profonde ; Vercel.

- [Modèle de contenu d'un Jeu](adr/0007-modele-contenu.md) : `game.ts` typé + 1 MDX par Section avec `<Block>` (Synthèse + Règles complètes) + Fiches YAML de Référence citables via `<Symbol>` ; Extensions/Variantes = Blocs ajoutés ; Livret par boîte ; chapitres vidéo au manifeste ; contrôle strict et index extraits au build.

- [Contrat d'un Outil et de la Partie, et outils de 7WD](adr/0008-contrat-outil-partie.md) : Outils déclarés dans `game.ts` (`requires` facultatif), hooks `useSession` / `useSessionToolState` ; une Partie par Jeu en localStorage (zustand), Joueurs partagés, « Nouvelle partie » ne réinitialise que les Outils ; 7WD = Points + Coûts.

- [Catalogue des skills « ajouter un jeu »](adr/0009-catalogue-skills.md) : orchestrateur `add-game` + 6 phases (source, extract, reference, rules, video, tools) à périmètre paramétrable, 3 points d'arrêt humains ; réussite Gwent = skills seuls + build strict vert + fumée e2e verte.

- [Accueil et choix du jeu](adr/0011-accueil-choix-jeu.md) : variante A, accueil « Mes jeux » avec bandeau « Parties en cours » (Reprendre) puis liste filtrable de la bibliothèque ; ← dans l'en-tête du Jeu pour revenir.

- [Identité visuelle](adr/0012-identite-visuelle.md) : direction « Étagère » (d'après Overboard) — crème, brun, accent orange, cartes et pilules arrondies, grotesque grasse ; chaque Jeu déclare un `accent` qui teinte son en-tête ; mode sombre au choix manuel (Clair / Sombre / Système).

- [Stratégie de tests](adr/0013-strategie-tests.md) : Vitest sur les calculs purs des Outils (cas du Livret, sinon cas construits relus), le contrôleur de contenu (fixtures) et le magasin de Partie (état versionné par Outil, remis à zéro si écart) ; fumée Playwright sur tous les Jeux du registre, hors-ligne compris, dans `bun run test` ; build Vercel = typecheck + contrôle + unitaires.

- [Plan d'implémentation du pilote](adr/0014-plan-implementation.md) : tranche verticale puis règles d'abord, Outils, hors-ligne, bilan 7WD, skills, Agora puis Gwent via les skills ; tickets d'exécution en [issues GitHub](https://github.com/Yago/boardgame-companion/issues).

- [App privée derrière un mot de passe partagé](adr/0015-app-privee-mot-de-passe.md) : Routing Middleware Vercel sur toutes les URL, page de login autonome et cookie `bgc_access` signé (HMAC dérivé de `APP_PASSWORD`, un an) ; fermé par défaut ; `useCredentials` pour le hors-ligne ; dev et preview non protégés.

## Not yet specified

Rien : tout est décidé. L'exécution est suivie dans les [issues GitHub](https://github.com/Yago/boardgame-companion/issues) ; la software factory (`/factory run`) prend les issues `factory` dont les bloqueurs sont fermés.

## Out of scope

- Implémentation de Citadelle Duel, Parks et Rebirth : hors pilote. Leurs sources sont étudiées pour que le modèle leur convienne.
- Historique des parties : seule la Partie en cours est conservée.
- Comptes utilisateurs et synchronisation entre appareils.
- Multilingue : l'app est en français uniquement.
