---
status: accepted
date: 2026-12-16
type: grilling
depends_on: [0006-choix-stack, 0010-editions-et-livrets, 0013-strategie-tests]
---

# App privée derrière un mot de passe partagé

## Question

L'app embarque les visuels et les textes des Livrets. Comment empêcher qu'un inconnu y accède en production, sans comptes utilisateurs et sans casser l'installation ni le hors-ligne de la PWA ?

## Answer

**Pourquoi privée**

- Les images et textes de l'éditeur sont réservés à un usage personnel (voir [pipeline d'extraction, « Droits »](../research/pipeline-extraction.md)). L'app embarque ces assets (ADR 0010) : elle ne doit pas être publique.
- Le plan gratuit de Vercel (ADR 0006) ne permet pas de protéger la production par mot de passe : la protection est faite par l'app.

**Comment**

- Un **Routing Middleware Vercel** (`apps/web/middleware.ts`, en un seul fichier : Vercel ne livre pas les fichiers qu'il importe) contrôle chaque requête, sans `matcher` : pages, `/assets/*`, images, `manifest.webmanifest` et `sw.js`. Il s'exécute avant le système de fichiers et la réécriture vers `index.html`, donc aucun fichier n'est servi sans accès. Un écran de login dans l'app React est écarté : le bundle et les visuels resteraient téléchargeables.
- **Page de login HTML autonome + cookie** plutôt que l'authentification Basic : la PWA installée sur iOS gère mal les invites Basic. La page (`/login`) n'a ni script ni fichier de `dist/`.
- **Un seul mot de passe partagé**, la variable d'environnement Vercel `APP_PASSWORD`. Pas de stockage : le cookie `bgc_access` (`HttpOnly; Secure; SameSite=Lax`, un an) porte sa date d'expiration signée en HMAC-SHA-256 avec une clé dérivée de `APP_PASSWORD`. Changer le mot de passe invalide tous les cookies.
- Comparaison du mot de passe en temps constant (condensats SHA-256 puis OU exclusif cumulé), API Web seulement (runtime Edge, pas de `node:crypto`).
- **Fermé par défaut** : sans `APP_PASSWORD`, toute requête reçoit un `503`, page de login comprise.
- **Hors-ligne** : `useCredentials: true` dans vite-plugin-pwa ajoute `crossorigin="use-credentials"` au manifeste, pour qu'il soit chargé avec le cookie. Le service worker, installé après le login, sert ensuite l'app sans réseau.
- `vite dev` et `vite preview` ne passent pas par le middleware : le dev local et la fumée Playwright restent sans login. La logique est couverte par des tests Vitest dans `apps/web` (ADR 0013).

**Hors périmètre** : comptes individuels, déconnexion, limitation ou journalisation des tentatives.
