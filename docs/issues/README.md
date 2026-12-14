# Pilote : tickets d'exécution

Issus de [Plan d'implémentation du pilote](../adr/0014-plan-implementation.md). Un ticket = une session d'agent. Un ticket est prêt quand tous les tickets de son `blocked_by` sont `done`.

Front matter de chaque ticket : `status: todo|doing|done`, `mode: afk|hitl` (agent seul ou avec l'utilisateur), `blocked_by: [noms de fichier sans extension]`.

- [Préparation des sources et du déploiement](00-preparation.md)
- [Tranche verticale : un Bloc de 7WD de bout en bout](01-tranche-verticale.md) — après 00
- [Identité « Étagère » et navigation](02-identite-et-navigation.md) — après 01
- [Contenu de base 7WD : Aperçu et Mise en place](03-contenu-apercu-mise-en-place.md) — après 02
- [Contenu de base 7WD : Tour de jeu](04-contenu-tour-de-jeu.md) — après 03
- [Contenu de base 7WD : Fin et décompte](05-contenu-fin-decompte.md) — après 04
- [Référence et Symboles de 7WD](06-reference-et-symboles.md) — après 03
- [Recherche plein écran](07-recherche.md) — après 05, 06
- [Partie et Extensions](08-partie-et-extensions.md) — après 02
- [Contenu des Extensions Pantheon et Agora](09-contenu-pantheon-agora.md) — après 05, 06, 08
- [Outils 7WD : Points et Coûts](10-outils-7wd.md) — après 08, 09
- [Vidéo de règles et Livret](11-video-et-livret.md) — après 05
- [Hors-ligne](12-hors-ligne.md) — après 07, 11
- [Mode sombre](13-mode-sombre.md) — après 02
- [Bilan de 7WD](14-bilan-7wd.md) — après 10, 12, 13
- [Skills, première partie : orchestrateur et contenu](15-skills-partie-1.md) — après 14
- [Skills, seconde partie : vidéo et Outils](16-skills-partie-2.md) — après 15
- [Gwent via `add-game`](17-gwent-via-add-game.md) — après 16
