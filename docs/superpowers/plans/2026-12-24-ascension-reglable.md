# Ascension réglable et message coupé : plan d'implémentation

> **Pour qui exécute :** SOUS-COMPÉTENCE REQUISE : `superpowers:executing-plans` (exécution dans la session, choix du projet : pas de sous-agents). Les étapes se cochent (`- [ ]`).

**But :** l'ascension passe à trois niveaux (Désactivée, Discrète par défaut, Complète), et les messages flottants de la séance ne sortent plus de l'écran.

**Architecture :** une seule fonction, `ascLevel()`, décide partout. Chaque écran demande le niveau au moment du rendu ; le moteur `ascent()` ne change pas, donc rien n'est perdu quand on désactive. La ligne d'altitude de la séance est supprimée, pas masquée.

**Outils :** JS sans framework, `forge_projet/build.sh`, tests Playwright (`forge_projet/tests`).

**Spec :** `docs/superpowers/specs/2026-12-24-ascen-anneaux-design.md`, § 4.3 et étape 1 du § 5.

## Contraintes globales
- Français, tutoiement, pas de texte d'instruction.
- `S.settings.ascLevel` : `off`, `discrete`, `complete` ; toute autre valeur vaut `discrete`.
- Textes exacts :
  - Désactivée : « Aucune trace dans l'app : ni montagne, ni altitude, ni sommet. »
  - Discrète : « Une ligne dans Progrès et une ligne en fin de séance. Rien ailleurs. »
  - Complète : « Le paysage sous ta séance à l'accueil, et en fin de séance. »
  - Pied : « Tes sommets sont gardés, même si tu la désactives. »
- Cibles de 44 px au moins, texte de 13 px au moins, coupure « Réduire les animations ».
- Un envoi est une mise en ligne : rien ne part sans la suite Chromium entière.

## Points à surveiller
1. Une séance commencée avec l'ancienne version, reprise après la mise à jour : elle s'ouvre et se termine normalement (tâche 2).
2. Une sauvegarde ancienne, ou un réglage illisible (nombre, objet, mot inconnu) : Discrète, sans erreur (tâche 1).
3. Un sommet atteint en Discrète ou Désactivée : pas de « Voir le sommet », mais il est bien dans Mon ascension ensuite (tâche 3).
4. Désactiver depuis Mon ascension : la fermeture ramène à l'app, jamais à l'écran disparu (tâche 4).
5. Un message long, petit écran (320 px) et grande taille de texte : entier, dans l'écran (tâche 5).

## Fichiers
| Fichier (`forge_projet/`) | Rôle |
|---|---|
| `src/core.js` | `ascLevel()`, valeur par défaut |
| `src/view_ascent.js` | ligne de fin, réglage, ligne « Affichage », annonce au lancement ; perd le bloc « séance en cours » |
| `src/view_today.js` | carte « Cette semaine » sans paysage hors Complète ; séance sans ligne d'altitude |
| `src/trophies.js` | fin de séance selon le niveau |
| `src/motion.js` | perd le vol de l'altitude |
| `src/view_progress.js`, `src/view_profil.js` | une ligne chacun ; À propos |
| `src/fx.js` | `floatText` reste dans l'écran |
| `src/style.css` | styles ajoutés et retirés |
| `tests/v83.js` | nouvelle suite de cette étape |

---

### Tâche 1 : le niveau, l'accueil et Progrès

**Fichiers :** `src/core.js`, `src/view_today.js`, `src/view_progress.js`, `src/view_ascent.js`, `src/style.css`, `tests/v83.js`

**Produit :** `ASC_LEVELS = ["off","discrete","complete"]` ; `ascLevel(): "off"|"discrete"|"complete"` ; `weekAscHTML(): string` (le bouton `.wk-asc`).

- [ ] **Écrire `tests/v83.js`** (même modèle que v57, page servie en http par un petit serveur Node sur `dist/` pour compter les demandes de `ascent-scenes.js`). Assertions :
  - sans réglage : `ascLevel()==="discrete"` ; accueil sans `.wk-asc` ni `.wk-scene`, avec 7 `.wk-day` et « N sur 3 séances » ; `.prog-more .row` finit par « Mon ascension », valeur `/^.+, \d[\d\s]* m$/`, et l'ouvre
  - `ascLevel` valant `"x"`, `3`, `{}` ou `null` dans `forge.v1` : `discrete`, aucune erreur
  - `complete` : `.wk-asc` présent, 7 jours, même ligne dans Progrès
  - `off` : ni `.wk-asc` ni « Mon ascension », et le texte des trois onglets sans `/montagne|altitude|sommet|camp \d/i` ; aucune demande de `ascent-scenes.js` après 9 s (au moins une en `discrete`)
- [ ] **Lancer** `node tests/v83.js dist/forge.html` : échec attendu, `ascLevel is not defined`
- [ ] **Coder** `ascLevel()` à côté de `appPicksOn()`, `ascLevel:"discrete"` dans `defaultState().settings` ; extraire `weekAscHTML()` de `weekCardHTML()` et ne l'appeler qu'en `complete` ; ligne `openAscent` (icône `mountain`) à la fin de `progLinksHTML()` sauf `off` ; `ascPrefetch()` rend la main en `off` ; sans paysage, `.wk-week` n'a pas de filet en haut
- [ ] **Relancer** : `NO ERRORS`
- [ ] **Commit** « Ascension : trois niveaux, accueil et Progrès »

### Tâche 2 : la séance sans ligne d'altitude

**Fichiers :** `src/view_ascent.js`, `src/view_today.js`, `src/motion.js`, `src/style.css`, `tests/v83.js`, `tests/v51.js`, `tests/v52.js`

- [ ] **Tester** dans v83 : aux trois niveaux, `#liveAsc` absent, et aucune `.float-txt.asc` après une série ; un `draft` commencé (`startedAt`, une série faite) injecté dans `forge.v1` se rouvre, se valide et se termine sans erreur
- [ ] **Lancer** : échec attendu, `#liveAsc` présent en `complete`
- [ ] **Retirer** `ascLive`, `ascLiveMemo`, `liveAscPrev`, `liveSetsLeft`, `liveAscHTML`, `liveAscAfter` et leurs appels ; `gainR`, `gainFont` et le vol de l'altitude dans `moCapture` / `moCelebrate` ; `.lv-asc*`, `.float-txt.asc`, `laUp`, `laCamp`, `.mo-num`. Vérifier par recherche qu'aucun nom ne reste
- [ ] **Adapter** v51 et v52 : enlever les contrôles de la bande d'altitude, garder ceux du moteur et de la fin de séance (en `complete`)
- [ ] **Relancer** v83, v51, v52 : `NO ERRORS`
- [ ] **Commit** « Séance : plus de ligne d'altitude »

### Tâche 3 : la fin de séance

**Fichiers :** `src/view_ascent.js`, `src/trophies.js`, `src/style.css`, `tests/v83.js`

**Consomme :** `ascLevel()`. **Produit :** `ascLineHTML(sessionId: string): string`.

- [ ] **Tester** dans v83, après une vraie séance :
  - `discrete` : une `.cel-asc1` au texte `/^Ascension\+\d+ m vers (le |la |l')/`, pas de `.cel-asc`, bouton « Terminé »
  - sommet atteint en `discrete` : `/^AscensionSommet (du|de la|de l').+ atteint$/`, bouton « Terminé », et `ascent().summits` compte ce sommet
  - `off` : ni l'un ni l'autre, et le texte de `.cel` sans `/ascension|sommet|altitude/i`
  - `complete` : `.cel-asc` présent, « Voir le sommet » quand il est atteint
- [ ] **Lancer** : échec attendu, `.cel-asc` présent en `discrete`
- [ ] **Coder** `ascLineHTML` : `""` sans gain (moins d'un mètre) ; en attente au sommet, « Au sommet du … ». Dans `showCelebration`, le bloc, `summit` et `moved` ne comptent qu'en `complete` ; la ligne vient après « Mieux que la dernière fois », avant la note
- [ ] **Relancer** : `NO ERRORS`
- [ ] **Commit** « Fin de séance : une ligne d'ascension en Discrète »

### Tâche 4 : le réglage

**Fichiers :** `src/view_ascent.js`, `src/view_profil.js`, `src/style.css`, `tests/v83.js`

**Produit :** actions `openAscLevel`, `setAscLevel` (`data-v`) ; `ASC_LEVEL_TXT: { [niveau]: [titre, texte] }`.

- [ ] **Tester** dans v83 :
  - Profil : ligne « Ascension », valeur « Discrète », entre Apparence et Motivation
  - la feuille « Ascension » a 3 `[role=radio]` d'au moins 44 px, un seul coché, les textes exacts et le pied
  - choisir « Complète » coche, enregistre, et l'accueil montre le paysage une fois la feuille fermée ; « Désactivée » l'enlève ; revenir à « Discrète » retrouve le même nombre de sommets et la même altitude
  - Mon ascension : dernière ligne « Affichage » ; y choisir « Complète » puis « Retour » montre la nouvelle valeur ; y choisir « Désactivée » remplace « Retour » par la croix, et fermer laisse `#overlay` sans `.open`
  - À propos : section « Mon ascension » absente en `off`, présente sinon
  - au lancement, après une semaine sans séance : le message s'affiche en `complete`, pas en `discrete` ni en `off`
- [ ] **Lancer** : échec attendu, pas de ligne « Ascension »
- [ ] **Coder** la feuille avec `prefsSheet`, un aperçu de téléphone par niveau (repris de `regAsc` dans la maquette, avec les couleurs de l'app) ; passer de `off` à un autre niveau relance `ascPrefetch()` ; en `off`, vider la pile avec `sheetStackPop()` et remettre la croix ; `ascRefreshSheet` met aussi « Affichage » à jour ; `ascDescentNotice` ne parle qu'en `complete`
- [ ] **Relancer** : `NO ERRORS`
- [ ] **Commit** « Réglage Ascension dans le Profil et Mon ascension »

### Tâche 5 : les messages restent dans l'écran

**Fichiers :** `src/fx.js`, `src/style.css`, `tests/v83.js`

- [ ] **Tester** dans v83, à 320 et 390 px, texte normal et `html{font-size:21px}` : une séance de 5 séries dont chacune bat la dernière fois ; à chaque validation, le rectangle de `.float-txt` tient entre 8 et `innerWidth - 8`
- [ ] **Lancer** : échec attendu à la première série (bord gauche négatif)
- [ ] **Coder** dans `floatText` : une fois l'élément dans la page, borner `left` pour laisser 12 px de chaque côté selon `offsetWidth` ; `max-width: calc(100vw - 24px)` et retour à la ligne permis au-delà
- [ ] **Relancer** : `NO ERRORS`
- [ ] **Commit** « Les messages de la séance ne sortent plus de l'écran »

### Tâche 6 : livrer

**Fichiers :** `tests/v50.js` à `v58.js` et suivants, `tests/run.sh`, `tests/README.md`, `src/init.js`, `../sw.js`, `HANDOFF.md`

- [ ] **Mettre à jour les anciennes suites** : celles qui testent la montagne partent en `ascLevel:'complete'` ; v57 attend « Ascension » dans le Profil et « Mon ascension » dans Progrès ; v50 et v62, « Affichage » dans Mon ascension. Ne jamais retirer un contrôle qui a encore un sens
- [ ] **Captures** à 320, 390 et 430 px, clair et sombre, aux trois niveaux : accueil, réglage, fin, Progrès. Les regarder
- [ ] **Suite Chromium entière**, comparée à celle lancée avant les changements : aucun échec nouveau
- [ ] `APP_VERSION` 2.15.0, `CACHE` `forge-v113`, `HANDOFF.md` (§ 1, 6, 7, 9), v83 dans `run.sh` et `tests/README.md`
- [ ] **Construire, commit, envoyer** sur `claude/new-session-wotw1c`
