APP_VERSION 2.29.2 · cache sw.js forge-v129 · mis à jour le 28 décembre 2026. Refonte « anneaux » livrée en quatre fois (2.15 à 2.18 : ascension réglable ; anneaux et nouvel accueil ; séance et écran de fin ; Progrès et Profil) : conception dans `docs/superpowers/specs/2026-12-24-ascen-anneaux-design.md`. Les anciennes sections « 4.0 » et les versions 2.x forment une seule lignée : 4.0 était un nom de travail, `APP_VERSION` (`src/init.js`) fait foi.

# Passation ASCEN (anciennement Forge)

App web de suivi de musculation à domicile pour iPhone, un seul fichier HTML, pour Yannick Wahler (« YaYa »). Ce document décrit l'état actuel, pas son histoire.

## 1. Propriétaire et règles

- **Langue** : français partout (interface, réponses, commits), tutoiement de l'utilisateur dans l'app et avec YaYa. Réponses courtes : YaYa demande souvent « 2-3 lignes ».
- **Cible** : usage solo sur iPhone, Safari / app installée sur l'écran d'accueil (iOS 18+, iOS 26). Chromium sert au développement, WebKit (Playwright) fait foi pour les tests.
- **100 % local** : pas de backend, pas de compte, aucune requête réseau sortante (CSP `connect-src 'self'`). Données dans localStorage + copie IndexedDB.
- **Véracité des exercices** : consignes d'exécution et de sécurité fondées sur des repères techniques reconnus (dos neutre, alignement, amplitude contrôlée). Jamais de consigne inventée ou risquée ; en cas de doute, rester conservateur. Une anecdote de l'ascension doit être vraie. Les modèles chiffrés (force, stimulus, désentraînement, semaine allégée) citent leurs sources dans les feuilles « Comment c'est calculé ».
- **Copyright** : `COPYRIGHT` (`init.js`).
- **Méthode** :
  - lire le code concerné avant de modifier ; pas de réécriture gratuite ; un changement à la fois ;
  - pour les demandes « tâche minimale » : grep ciblé, ne toucher à rien d'autre, ni doc ni sous-agent ;
  - maquette (Artifact) avant code pour tout changement visuel important ; attendre la validation ;
  - reconstruire, lancer les tests concernés, ne jamais affirmer un rendu non vérifié ;
  - chaque livraison : incrémenter `APP_VERSION` et `CACHE` (sw.js racine), build, commit, push ;

**2.25.0** : « Séances créées par l'app » (`settings.appPicks`, Profil, Mes séances ; avant « Suggestions de l'app » dans Pendant la séance) coupe tout ce que l'app compose : proposition, express, sur mesure, programme de la semaine, muscles oubliés (`proposalOk`, `home.js` ; un programme importé reste possible). L'anneau Muscles (2.26.0) demande 5 séries à un muscle « Prioriser » et 2 aux autres ; sans priorité, 3 à tous ; « À éviter » n'est pas attendu (`ringMuscles`, `rings.js` ; `weekStats` rend `musGoal`, `musTop`, `mine` avec `need`). Anneau de séance : arcs `hs`/`hv` (`--h1`, `--h2`), la part que l'exercice en cours va remplir (en circuit, sa série du tour).

**2.27.0** : verre dépoli commun (`--verre-2`, `--verre-3`, `--verre-f2`) pour ce qui flotte : barre du haut défilée, messages, bouton du bas (`.sheet-ft`, posé sur la liste), menus et fenêtres, ligne soulevée. `fold(el, open, done)` (`fx.js`) : le seul mouvement pour déplier, replier ou retirer un bloc. `segs`/`segRow`/`segSet` (`view_profil.js`) : choix en segments. Muscles (`openMuscles`) a sa page, avec la carte. Images de profil : `AVATARS` (dégradé et signe blanc). « Ton pourquoi » est retiré.

**2.28.0** : en séance, `pager` (`live.js`) mène le passage d'un exercice à l'autre : `pagerDrag` (le doigt), `pagerRun` (ressort), `pagerIn` (tout changement par `focusAnimDir`). L'exercice, la ligne et les réglages glissent ; l'anneau (`Ring.mix`) et le bouton restent en place. Le nouvel écran est réel dès le lâcher, l'ancien n'est qu'une copie (`.sx-peek`). Lancement : `launchVeil` fige l'accueil dans une copie qui s'efface, `ringOpen` ouvre l'anneau. Une ligne soulevée (`sortDrag.on`) coupe le geste qui ferme les feuilles.

**Sons (2.28.0)** : `data_sounds.js` embarque trois prises ElevenLabs (offre gratuite : pas d'usage commercial) : une note de marimba qui sert d'instrument (`mallet`), l'arpège d'exercice terminé, le clic. Le reste est synthétisé et prend le relais si elles manquent.

**2.29.1** : la goutte de la barre n'a plus de rebond et ne dépasse jamais les bouts (`dropAt`, `dropGo`) ; pastille claire pour les sélecteurs, boutons − + en capsules, durées sans « environ ». `v103`.

**2.29.0, chiffres justes** : départ de l'indice de force = meilleure des 3 premières séances d'un exercice (2 avant : +33 % pour deux débuts trop légers), gainage exclu ; l'ascension garde l'ancien calcul (`strengthAt(iso, true)`). `v102`.

**2.29.0, verre liquide** (`glass.js`) : `glPress/glStep` déforment les commandes (`GL_SEL`) par `scale` et `translate`, jamais `transform` ; `segDrag` glisse la pastille de `.seg` et `.sg` ; `openPop` ouvre un menu depuis son bouton. Verre pour les commandes seulement, pas pour le contenu. Safari ne permet pas la réfraction.

## 2. Cap design de YaYa

Règles voulues, et l'écart éventuel avec le code actuel (« Écart : »).
- **Sobre, proche des apps Apple** (Forme, Réglages, Santé). Écart : aucun majeur ; quelques écrans riches (Mon ascension, Rewind) restent plus démonstratifs.
- **Pas de textes d'instruction** (« Touche pour… », « Glisse pour… »). Écart : les feuilles « Comment ça marche » et l'onboarding gardent du texte, voulu ; à surveiller à chaque ajout.
- **Jamais de doublon d'information** : une info à un seul endroit. Écart : aucun connu (chasse aux doublons faite sur accueil, Progrès, Profil).
- **La couleur est réservée aux résultats** (2.16.0) : trois couleurs d'anneaux (séances, séries, muscles : `--c1` à `--c3`), jamais dans un texte. L'action principale et l'état actif sont noirs (blancs en sombre) ; vert = validation ; rouge = suppression. « Orange seul » (Apparence) garde une seule couleur.
- **3 tailles de texte**. Écart : le code a une échelle iOS de 10 tailles (`--fs-lt` à `--fs-cap2`) et ~30 tailles en px dans des blocs spécifiques (scène, séance, médailles).
- **Multiples de 8 px**. Écart : les jetons sont en multiples de 4 (`--sp-1` 4 … `--sp-8` 32) ; beaucoup de 10/12/14 px en dur.
- **Marge latérale 20 px**. Écart : `--gutter` vaut 16 px.
- **Contrôles segmentés iOS** : `segHTML` + `settleSegs` (curseur glissant). Conforme.
- **Chips et tuiles à bordure d'accent quand sélectionnées**. Écart : sélection en aplat (`.chip.on` = `--tint` plein ; puces de type et filtres du sélecteur en encre `--label`) ; listes cochées en orange.
- **Pas de swipe entre onglets**. Conforme (seuls gestes : carte d'exercice, retour par le bord, glisser pour fermer).
- **Rebond léger uniquement sur la barre d'onglets** (`tabPop`). Écart : ~55 courbes à dépassement ailleurs (`favPop`, `ckPop`, `badgePop`, ressort des feuilles et interrupteurs, `caLand`, `ascPop`…).
- **Glisser-déposer des exercices intouchable** (`[data-sort]`, `SORTS`, ui_shell.js ; éditeur et liste du jour). Conforme.

## 3. Build, tests, livraison

```sh
cd forge_projet
sh build.sh            # dist/forge.html + copie ../index.html (racine), ascent-scenes.js copié à côté
NO_MINIFY=1 sh build.sh  # sans minification (profilage, noms lisibles)
sh tests/run.sh        # tout : chromium + webkit, audits de mise en page, génération, hors ligne, perf, singe
sh tests/run.sh webkit # un seul moteur
```
- Un test seul : `CHROMIUM_PATH=/opt/pw-browsers/chromium NODE_PATH=tests/node_modules node tests/v57.js $PWD/dist/forge.html` ; WebKit : `ENGINE=webkit PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers …`.
- Suites (`SUITES` de run.sh) : smoke, test2, focus, v12 → v88 (sans v18, v68 ; `tests/README.md` les décrit). Utiles : v16 séance, v35 états abîmés, v54 budget de choix, v57 Progrès et liste du Profil, v59 couleurs interdites, v60 robustesse, v69-v70 saisie au geste et gainage. Outils : `audit.js`, `gen_audit.js`, `offline.js`, `perf2.js`, `monkey.js`.
- Écriture 400 ms après `save()` : `persistNow()` avant de lire localStorage en test.
- Livrer : `APP_VERSION` (`src/init.js`) et `CACHE` (`/sw.js` à la racine, `forge-vNN`) incrémentés à chaque livraison, puis build, commit, push sur la branche de travail.
- GitHub Pages sert la racine du dépôt ; `forge_projet/dist/` n'est pas versionné.

## 4. Architecture

**Ordre de concaténation** (build.sh, ne pas changer à la légère) : `style.css`, puis `data_equipment.js data_exercises.js data_pictos.js data_rigs.js data_ascent.js data_ascent_story.js core.js engine.js ui_shell.js sfx.js fx.js timer.js charts.js musclemap.js trophies.js end.js rings.js home.js view_today.js live.js tailor.js tpl_editor.js onboarding.js view_history.js recap.js rewind.js view_progress.js progress_home.js strength.js challenges.js ascent.js view_ascent.js view_profil.js init.js`. `data_ascent.js` avant `core.js` (le chargement lit `ASC_DATA`). En-tête de page (CSP, script de thème) écrit dans build.sh entre apostrophes shell : les `'self'` y sont écrits `'\''self'\''`.

**Fichiers clés** : `core.js` (état, stockage, dates, agrégats mémoïsés), `engine.js` (propositions, double progression `suggestForExo`, `startWeight`), `ui_shell.js` (onglets, feuilles, dispatcher, glisser-déposer, navigation poussée), `sfx.js`, `fx.js`, `timer.js` (repos, chrono), vues `view_*.js`, `tpl_editor.js`, `onboarding.js` ; logique `strength.js`, `challenges.js`, `ascent.js`, `trophies.js`, `recap.js`, `rewind.js`, `musclemap.js`, `charts.js`.

**Conventions**
- Actions : `data-a="nom"` → `ACT.nom(dataset, élément, event)` via `runAction` (erreurs notées dans `ERR_LOG`, 20 dernières ; vue redessinée). `data-c` pour `change` d'un input. Chaque module enrichit `ACT` par `Object.assign`. Une fonction déclarée plus tard l'emporte (hissage) : vérifier qu'elle n'est pas redéfinie ailleurs avant de la modifier. `ONCE_ACTS` protège du double appui les actions qui enregistrent.
- État `S` : `equipment`, `prefs` (favoris = `included`, exclus), `goals` (`daysPerWeek`, `level`, `exoCount`, `senior`…), `sessions`, `draft` (séance du jour / en cours, `warm`, `beats`), `custom` (Ma séance, `planDate`, `pendingDays`, `oneOff`), `templates` (Mes séances, `days`, `since`), `importedProgram`, `medals`, `targets`, `challenges`, `body`, `deload`, `deloadLog`, `ascent` (`pauses`, `seen`, `descSeen`, `intro`), `settings` (dont `ascLevel` : `off`, `discrete` par défaut, `complete` ; toujours lu par `ascLevel()`), `meta`.
- Réglages (`S.settings`) : `theme` (auto/light/dark), `unit`, `todayTab`, `name`, `sound`, `uiSound`, `haptic`, `stretching`, `warmup`, `rest` (court/normal/long), `flow`, `liveDark`, `beat`, `nextGoal`, `trend`, `appPicks`, `deloadTips`, `thenNow`, `ui`. Booléens actifs par défaut testés en `!== false` ; `normalizeState` garde les clés inconnues.
- Rendu : `renderView(id)` reconstruit l'onglet (réutilisé si `el._ver === DATA_VER`) ; `changed()` = save + rendu (différé si une feuille est ouverte) ; `renderViewAnimated` pour les vrais changements d'écran ; `renderTodaySoft` pour l'accueil après une action ; `afterRenderView` (dessin de la courbe de force, anneaux de l'accueil, grimpeur du paysage) ; `prerenderStaleViews` au calme. En séance, `refreshFocusRegion` / `patchFocusSteps` ne touchent que la carte.
- Mémoïsation : `memo(clé, fn)` invalidé par `DATA_VER` (incrémenté par `save()`), `sessionSummary` par séance marquée `markStored`, `PACK_CACHE` du format compact.

**Règles à ne pas casser**
- Toute modification de `S` passe par `save()` (sinon caches périmés) ; `save({derived:true})` pour un recalcul (paliers de trophées).
- Modifier une séance déjà enregistrée : appeler `sessionTouched(s)`.
- Dates en heure locale : `localISO`, `todayISO`, `addDaysISO`, `parseISO`, jamais `toISOString()` pour une date (UTC décale d'un jour en Suisse). Seuls `startedAt`/`completedAt` sont en ISO UTC.
- Ouvrir feuilles et modales par `openSheet` / `openModal` / `actionSheet` (un seul `#overlay`, compteur `overlayGen`, pile `sheetStack`). Cibler les boutons de fermeture précisément dans les tests (le voile partage `closesheet`).
- Identifiants insérés dans `data-id` : validés par `normalizeState` (`/^[A-Za-z0-9_.:-]{1,64}$/`). Textes saisis : toujours échappés. Fichiers importés : `parseUntrusted`.

## 5. Stockage et renommage Forge → ASCEN

Seul le nom affiché a changé. **Aucune migration n'existe** : tous les identifiants internes gardent « forge ». Les changer ferait perdre les données de l'iPhone (localStorage et IndexedDB sont lus par nom) et casserait le cache hors ligne.

| Identifiant | Nom actuel | Exposé à l'utilisateur ? | Migré ? |
|---|---|---|---|
| État principal (localStorage) | `forge.v1` (`STORAGE_KEY`) | non | non |
| Image du paysage de l'accueil (ascension « Complète ») | `forge.v1.strip` (`ASC_STRIP_KEY`, JPEG ~30 Ko) | non | non |
| Thème avant premier rendu | `forge.v1.theme` (absent si thème auto) | non | non |
| Données illisibles mises de côté | `forge.v1.illisible.<horodatage>` (la plus récente gardée) | non (message seulement) | non |
| Copie avant restauration | `forge.v1.avant-restauration` | non | non |
| Base IndexedDB | base `forge`, magasin `state`, clé `main` (gzip `ArrayBuffer`, `savedAt`) | non | non |
| Cache du service worker | `forge-v63` (`CACHE`, sw.js ; les autres caches sont supprimés à l'activation) | non | non |
| Scènes de l'ascension | `ascent-scenes.js`, `window.ASC_SCENES` | non | — |
| Build | `forge_projet/`, `dist/forge.html` → `../index.html` | non | non |
| Sauvegarde | `ascen-sauvegarde.json` (nom fixe ; `shareOrDownload` : partage iOS, sinon téléchargement ; iOS peut garder l'ancien et ajouter « 2 », une app web ne peut pas écraser un fichier : ne pas le promettre à l'écran), `{app:"ASCEN", format:1, version, exportedAt, data}` | oui | — |
| Export tableur | `ascen-historique-<date>.csv` | oui | — |
| Images partagées | `ascen-bilan-<clé>.png`, `ascen-sommet-<clé>.png` | oui | — |

- La réinitialisation efface toutes les clés `forge.v1` et `forge.v1.*`, puis IndexedDB (copie de secours d'abord, pour qu'un autre onglet ne la reprenne pas).
- Les anciennes sauvegardes (Forge, `app:"FORGE"` ou JSON brut) sont lues : la restauration ne vérifie pas `app`. Elle accepte `{data:…}` ou l'état direct, du moment qu'il contient `sessions` (lisible) ou `zs` (compact) ; puis `normalizeState`.
- Format compact : `fmt:2`, historique dans `zs` (`packSession` / `unpackSession`, ~2,5× plus léger ; `st.goal` en 4e champ d'une série, `o.b` = séries battues). Une liste `sessions` non vide reste prioritaire.
- Risque d'un changement de clé : historique vide au lancement (ancienne clé orpheline), copie IDB ignorée. Si voulu un jour : lire l'ancienne, écrire la nouvelle, ne supprimer qu'après relecture, idem pour IndexedDB.

## 6. Design system actuel (`:root` de style.css)

Toutes les couleurs, polices et rayons partent de `:root` (clair), redéfinis sous `@media (prefers-color-scheme:dark) :root:not([data-theme="light"])` et `:root[data-theme="dark"]`.

- **Fonds et textes** : clair `--bg #FFFFFF`, `--bg2 #F4F4F6` (cartes), `--bg3 #E6E6EA`, `--label #0B0B0C`, `--label2 #5C5C63`, `--label3 #85858C`. Sombre `--bg #000000`, `--bg2 #151517`, `--bg3 #29292C`, `--label #FFFFFF`, `--label2 #A5A5AC` ; une feuille y est un cran plus claire (`.sheet`).
- **Action** : `--tint` = encre (`#0B0B0C` / `#FFFFFF`), `--on-tint` dessus. **Anneaux** : `--c1` séances (orange), `--c2` séries (violet), `--c3` muscles (vert d'eau) ; `--p1` à `--p3` = leur fond à 22 % ; « Orange seul » : `:root[data-rings="orange"]`. `--ember` : l'orange d'avant, gardé pour l'ascension.
- **Système** : `--green #1E7A35` / `#30D158`, `--red #D70015` / `#FF453A`, `--blue #0066CC` / `#409CFF`, `--purple`, `--switch #34C759` / `#30D158` (interrupteurs, convention iOS).
- **Métaux** : `--bronze`, `--silver`, `--gold`, `--plat`, `--diam` (trophées).
- **Régions** (`--r-push/pull/legs/core`) : encore définies, mais `.r-push`… pointent sur `--tint` : les régions ne colorent plus rien.
- **Polices** : système uniquement. `--display`/`--sans` = SF Pro, `--num` = SF Pro Rounded (`ui-rounded`). Aucune police embarquée.
- **Texte** : échelle iOS en rem (base 17 px, jusqu'à 21 px avec Dynamic Type via `applyTextSize`) : `--fs-lt` 34, `--fs-t1` 28, `--fs-t2` 22, `--fs-t3` 20, `--fs-body` 17, `--fs-callout` 16, `--fs-sub` 15, `--fs-foot` 13, `--fs-cap` 12, `--fs-cap2` 11. Graisses 400–700. Texte des graphiques ≥ 11 px.
- **Espacements** : `--sp-1` 4, `--sp-2` 8, `--sp-3` 12, `--sp-4` 16, `--sp-5` 20, `--sp-6` 24, `--sp-8` 32 ; `--gutter` 16.
- **Rayons** : `--r-ctl` 12, `--r-btn` 28 (pilule), `--r-card` 24, `--r-hero` 28 (carte de la séance, feuilles), `--r-pill`. Pas d'ombre sur les cartes (`--shadow:none`).
- **Boutons** : `.btn` 56 px de haut, aplat `--tint`, texte blanc, un seul primaire par écran ; `.secondary` (teinté), `.tertiary` (gris), `.ghost` (texte). Lignes de liste `.row` 52 px min.
- **Zones de sécurité** : uniquement `var(--sat)` / `var(--sab)` ; en bas, `--tb-t` est la place prise par la barre d'onglets, marges comprises : tout ce qui se pose au-dessus s'en sert. Feuilles limitées à `calc(100% - var(--sat) - 10px)`. Barre d'état : bandeau fixe `#sbar` (`syncStatusBar`).
- **Cibles 44 pt** : zone agrandie par `::before` centré (attention : `overflow:hidden` la coupe). − / + de séance 40 px (zone 44).
- **Usage des couleurs** : anneaux et leurs points de légende, rien d'autre. Un choix exclusif (puces, nombres, jours) s'affiche en encre. Le vert reste pour « fait / réussi » et les interrupteurs ; le rouge pour la suppression et le désentraînement.

## 7. Écrans

**Onglets** : Aujourd'hui, Progrès, Profil (`TABS`). « Toutes les séances » (`history`) est une vue sans onglet (`bar:false`), atteinte par une ligne de Progrès (`progView`, `navView`, `tabOf`). Toucher l'onglet actif remonte en haut (Progrès revient à son premier écran). En séance (`body.live-focus`), la barre d'onglets s'efface.

**Pages ouvertes depuis Progrès (2.20.0)** : l'utilisateur les trouvait incompréhensibles et hors du thème. Règle : une page répond à une question, en kilos et répétitions réels, sans jargon (indice, stimulus, 1RM, tonnage, désentraînement : `v88` les interdit à l'écran). « Ta force » et « Exercice par exercice » sont devenus une seule page, **Tes exercices** (`exosPaneHTML` ; `progressTab({ v:"force" })` y mène encore). Outils communs : `topSet` (la série la plus lourde, puis la plus longue), `setGain`, `setLines` (« 5 séries de 10 rép. … 18 kg »), `dtNums` (trois chiffres sans cadre), `pgCurve(box, valeurs, haut, bas, show)` (la courbe au doigt, pour la force et pour un exercice). Muscles lit `weekStats()`, comme l'anneau. Détail d'une séance : un bouton, le reste dans `detailMore` (•••). Le statut d'entraînement ne sert plus qu'aux conseils et à « D'où viennent les pourcentages » (`strengthHow`).

**Mouvement des anneaux (2.22.0)** : dans `rings.js`, une tête lumineuse mène chaque arc qui avance (`drawTips`), puis `hit(clés)` joue l'impact (arc éclairé, onde, anneau qui encaisse) et `burst()` la grande fête. En séance, `RING_HIT` (340 ms, `ringPush`) sépare la validation de l'impact ; le gain (`.sx-gain`, `sxHit`) apparaît au même instant : changer l'un demande de changer l'autre. Gradation voulue : série = son segment, exercice fini = tous ses segments, record et séance finie = `burst`. Rien en mouvement réduit.
**Plus de question après une série (2.22.0)** : demandé par l'utilisateur, qui n'y répondait jamais. `st.effort` des anciennes séances reste lu par les calculs.
**Barre d'état (2.22.0)** : iOS 26 ignore theme-color et lit la couleur de l'élément fixe touché en haut au milieu, à 4 px (WebKit, `LocalFrameView::fixedContainerEdges`). Le voile d'une feuille laissait une barre grise. `#sbtop` (14 px dont 5 visibles, plus de 10 px obligatoires, z-index au-dessus de tout) est toujours ce qu'il lit : ne rien poser devant.
**Compteurs − / + (2.22.0)** : viser `.mini-step>span`, jamais `.mini-step span` : l'onde du toucher ajoutait un `<span>` dans le bouton et recevait le nombre à la place du compteur.
**Séries et charge par exercice (2.23.0)** : une séance enregistrée garde `exos[].sets` et, si l'utilisateur en choisit une, `exos[].w` (kg). Sans `w`, « Auto » : l'app choisit la charge et la fait monter. Avec `w`, la séance part à cette charge et l'app n'y touche plus. Commandes communes à l'éditeur et à l'accueil : `planCtlHTML`, `planLoad`, `planExo` (`tpl_editor.js`).
**Trophées (2.24.0)** : médailles dessinées (`medalSVG`), plus de 3D ni de Three.js (demande de YaYa : ne pas le remettre). `trophyCardHTML` met le dernier trophée en avant, `showMedalModal` ouvre la fiche avec « Retour ».
**Pictogrammes (2.21.0)** : l'utilisateur voyait des membres désarticulés et des pieds « n'importe où ». `bodyD` (data_pictos.js) dessine des capsules qui partagent leur cercle à chaque articulation ; le même dessin sert à la tuile et à la fiche animée. Le liseré du bras part de zéro à l'épaule ; la tête passe devant les bras. Le côté du corps (`legSide`) vient de `face` et `sup` dans la pose : il décide du sens des genoux et des pieds. **Allongé sur le dos ou ventre vers le haut = `sup:1`**, sinon les pieds partent à l'envers. `heel:1` : talons qui montent, pointe au sol. La tuile est cadrée serré sur le corps et n'affiche pas le sol. Planche de contrôle : afficher `exoPicto` de tous les `EXOS` et la regarder après toute modification de pose.

**Barre d'onglets (2.19.0)** : une capsule de verre dépoli qui flotte, reprise de Zeste 2.6 à la demande de l'utilisateur. `.tab-l`, la goutte, se place par `--i` (`placeDrop`) et se traîne du doigt (`tabDrop`, ui_shell.js) : relâcher ouvre l'onglet dessous. Voile (`--verre`) à 52 % en clair et 70 % en sombre, flou de 9 px : c'est la limite, plus transparent les onglets passent sous 4,5:1 (`v87.js`). Fond uni si l'iPhone réduit la transparence. Chromium sans carte graphique laisse le texte presque net sur 18 px au bas du verre, même sur une page vide : défaut du navigateur de test, pas de l'app. Pour retirer le flou : `backdrop-filter` de `.tabbar`.

**Aujourd'hui, accueil** (`home.js`, `renderTodayPreview` ; anneaux : `rings.js`). Un écran sans défilement, cinq zones à toucher au plus :
- **La semaine** (`homeWeekHTML`, `weekStats`) : un constat en titre (`weekTitle`), les anneaux (séances en segments, minutes sur le temps voulu, muscles à 3 séries ou plus sur 10), au centre le pourcentage de la semaine, moyenne des trois anneaux (`weekPct`, 2.29.2 ; le joker faussait « semaines d'affilée », retiré en 2.29.0 ; il ne sert plus qu'au trophée Régularité), les trois comptes. Toucher ouvre **« Ma semaine »** (`openWeek`) : 7 jours (`planDay`), les trois comptes expliqués, un petit anneau par muscle, « Prochain cap » (`nextGoal`).
- **La séance** (`heroCardHTML`, `heroKind` : `custom` composée, `planned` prévue aujourd'hui, `next` la prochaine, `compose` rien, `proposal` celle de l'app) : nom, durée, mouvements en images. Sur la carte : « Changer » (`chooseSession` : toutes mes séances, celle du jour cochée, puis les autres façons) et « Commencer ». Toucher ouvre sa feuille (`openHero`) : exercices et « Modifier » ou « Ajuster ». Une action n'est jamais à deux endroits.
- **Un conseil au plus** (`homeTip`, une ligne dans la carte, sa feuille par `openTip`) : semaine allégée, séance manquée, Rewind, force en baisse.
- **« Commencer »**, seul bouton plein (gris si la séance du jour est faite ou prévue un autre jour).
- **Un seul éditeur** (`tpl_editor.js`, 2.24.0) pour la séance du jour, une séance de Mes séances et une nouvelle (`composeNew`). Une ligne par exercice, une seule dépliée à la fois (séries, charge, retirer), glisser pour l'ordre. Mode `today` : à « Enregistrer », « Pour aujourd'hui seulement » ou « Aussi pour les prochaines fois ». Seule la proposition de l'app se règle encore sur l'accueil (`propAdjust`). Le paysage de l'ascension (`weekAscHTML`) vient sous la séance en « Complète » seulement.
- « Mes séances » est dans le Profil (`openMyTpls`), une ligne par séance qui ouvre l'éditeur (Dupliquer et Supprimer y sont), le rappel de sauvegarde aussi (point sur l'onglet, `tabDots`).
- **Anneaux** (`rings.js`) : `Ring(svg)` dessine et anime une scène d'arcs nommés (`ringWeek`) ; le fond de chaque arc est de sa couleur, un segment ne touche jamais l'autre. `homeRingDraw` part de ce qui a été vu la dernière fois.

**Séance en cours** (`live.js`, préfixe CSS `sx-`, noir forcé sauf `liveDark === false`) : un seul gabarit, `sxScreen`, pour la série, le repos, l'exercice tenu et l'échauffement.
- La séance s'ouvre tout de suite (plus de compte à rebours) : l'anneau de l'accueil glisse à sa place (`ringFly`).
- En haut : « Terminer » (Enregistrer et terminer / Abandonner, rattrapable 5 s / Continuer), temps écoulé, « ••• » (fiche, remplacer, nombre de séries, corriger les séries faites, liste des exercices, enchaînement, « Valider sans chrono » pour un exercice tenu). Puis la silhouette animée (toucher = fiche, où est l'étoile des favoris), « Exercice 2 sur 4 », le nom.
- **L'anneau** (`ringLive`, `#liveRing`) : dehors les séries de la séance, dedans celles de l'exercice (ou les exercices du tour en circuit). Au centre `.sx-c` : la série, le chiffre (à glisser, `VAL_PX` 46 px/cran), la charge. Dessous, `sxLineHTML` : « La dernière fois : 10 × 12 kg » et l'écart en pastille ; puis − / + et « Valider la série ». Tout tient sans défiler dès 320 × 568.
- Valider : l'anneau avance et le centre dit « Record », l'écart ou « Série faite » (`liveGain`, 1,1 s ; 1,7 s pour un record), puis le même anneau décompte le repos (−15 / Passer le repos / +15, réserve 0 / 1 ou 2 / 3 ou plus). Durée selon `restFor`, enchaînement selon `restAdvance`.
- Exercice tenu : règle des secondes (`mountDurDial`, `DUR_PX` 22 px par 5 s, 15 s minimum), « Lancer le chrono », 3-2-1, décompte dans l'anneau, validation automatique ; « S'arrêter » garde le temps tenu et `st.goal`. Échauffement (`warmPlan`, `WARM_MOVES`) : un mouvement à la fois, même anneau.

**Fin de séance** (`end.js`, `showCelebration(session, { gains, before, from, ups, hits, won })`, page `cel-page`) : « Séance terminée » ou « Semaine bouclée », une ligne de résumé, l'anneau de la séance devient celui de la semaine puis les trois avancent, « Mieux que la dernière fois » (`sessionGains`, calculé avant d'ajouter la séance), ce qui vient d'être gagné (objectif, défi, trophée), l'ascension selon son niveau (`ascCelHTML` / `ascLineHTML` / rien), « Terminé ». La note et « Ajouter à Mes séances » sont dans le détail de la séance (Progrès, toucher la séance). Le noir de la séance reste jusqu'à « Terminé » (classe `cel-on`).

**Progrès** (`progress_home.js`, `progHomeHTML`), du plus grand au plus petit :
- **La force** : le gain depuis la première séance en grand (`.pg-v`), sa courbe (`pgDraw`, une valeur par semaine, un an au plus) à parcourir du doigt (levé, le gain total revient), tracée une fois par version des données. Pas encore calculable : « Encore 2 séances avec un même exercice… ».
- **Tes 12 dernières semaines** : un petit anneau par semaine (`ringMini`), toucher en dit le détail dessous (`pgWeek`).
- **Où tu progresses** : les zones (`strengthZones`, caché tant que rien n'a bougé) → **Tes exercices** (`exoTileHTML`) : une tuile par exercice avec la charge actuelle en grand, le gain depuis le début et une petite courbe ; filtre par séance (`exFilter`). « Derniers records » retiré en 2.24.0.
- **Quatre lignes** : Toutes les séances, Exercice par exercice (« Avant et maintenant » en tête), Trophées, Mon ascension (absente si désactivée).
- Écrans poussés (`PROG_SUB`, `navGo`, glisser depuis le bord gauche pour revenir, position conservée). Muscles s'ouvre depuis « Voir la carte du corps » dans « Ma semaine ». Statistiques revient à Toutes les séances.
- **Toutes les séances** (`renderHistory`) : un mois à la fois, calendrier ‹ › (`histNav`), pastilles des jours (toucher = séance), « Rewind de <mois> », Statistiques, liste des séances ; détail avec note, « Ajouter à Mes séances », Modifier (`histEdit`, copie, « Ignorer les modifications ? »), supprimer (annulable).

**Profil** (`renderProfil`) : prénom et image à droite du titre (`editName`), sept lignes en trois groupes, À propos en bas. La liste exacte est vérifiée par v57 et v86.
- **Objectif** (`openObjectif`) : séances par semaine, temps par semaine (`goals.weekMinutes`, 30 min à 15 h par pas de 15 ; sans choix, `weekMinGoal` = séances × durée habituelle) ; Mes préférences (`openGoals`), Objectifs et défis (`openTargets`, `#tgList`), Poids du corps, Motivation. **Mes séances** (`openMyTpls`). **Mon matériel** (`openEquip`), avec Mes exercices (favoris, exclus).
- **Ascension** (`openAscLevel`). **Apparence** (thème, couleurs des anneaux, séance en sombre). **Pendant la séance** (`openSessionPrefs`) : enchaînement, repos, échauffement, étirements, sons, clics, vibrations, semaine allégée, suggestions.
- **Sauvegarde** (`openData`) : sauvegarder, installer, restaurer, exporter CSV, programme IA, stockage, réinitialiser en rouge.
- Une ligne qui ouvre quelque chose s'écrit avec `kvRow(attributs, nom, valeur)` (`ui_shell.js`) : le nom reste entier, la valeur passe à la ligne. Une feuille ouverte depuis une autre a « Retour » (`sheetBackHead`).

**Mon ascension** (`openAscent`, feuille haute) : scène réelle recadrée sous la voie, HUD, carte « prochain objectif » (nom, distance, délai `ascEtaLine`), « Cette semaine », liste Vitesse, Étapes, Itinéraire, Carnet de route, Trophées, Pause, Affichage (chaque ligne pousse son écran ; Affichage = le réglage du Profil), bouton ⓘ « Comment ça marche ». Toucher la montagne ouvre une bulle (`ascBubble`). Le grimpeur rejoue la montée depuis la dernière visite. Moteur `ascent()` recalculé depuis l'historique : 13 montagnes (Moléson → Everest, puis 2e tour), jamais modifié par le niveau d'affichage (désactiver ne perd rien), vitesse = effort × régularité × force, camps toutes les 2–3 séances, semaine sans séance = camp précédent puis « Retour en force » ×2, 2 pauses par trimestre.

**Feuilles communes** : fiche exercice (`showExoInfo`, étoile favori, « Ajouter » selon le contexte), choix d'exercices (`openPicker` : recherche avec alias, Tes habituels, Favoris ; `pickerAsk`), éditeur de séance, programme de la semaine, onboarding, Rewind, bilan image, trophée 3D, toasts avec « Annuler » 5 s.

**Choix actés** : l'éditeur complet ne sert qu'à modifier une séance enregistrée ; trophées dans Progrès (2.18.0) ; 158 exercices proposés (`EXOS`), 18 retirés gardés dans `EXOS_ALL`, fusions `EXO_MERGED`.

## 8. Haptique, sons, animations

**Haptique** (fx.js)
- Safari iOS ignore `navigator.vibrate` ; seule la bascule d'un `<input type="checkbox" switch>` natif par un vrai toucher fait vibrer (iOS 18+). Un `.click()` en JavaScript est bloqué.
- Motif : `hxBtn(cls, attrs, html)` rend `<label class=… role="button" tabindex="0" data-a=…>html<input type="checkbox" switch class="hx" tabindex="-1" aria-hidden="true"></label>`. Le dispatcher ignore le clic relayé dont la cible est `.hx` (pas de double déclenchement) ; Entrée / Espace sur un label `role=button|switch` lance l'action. CSS : `.hx` hors écran, `label.btn` non sélectionnable.
- Branché sur : Valider la série (×2), Valider sans chrono, Lancer le chrono (`holdStart`, le bouton remet son input après mise à jour du texte), S'arrêter (pas « Annuler » de la préparation), Ajouter un exercice (×2). Pas sur la barre d'onglets, ni sur la navigation, la fermeture ou « Passer le repos » (règle : la vibration confirme une validation importante).
- Réglage Profil « Vibrations » (`S.settings.haptic`, actif par défaut, `hapticOn()`). Désactivé, `hxBtn` rend un `<button>` normal. L'interrupteur du réglage lui-même (`hapticSwitch()`) porte l'input natif quand il est coupé, donc l'activer vibre ; le couper ne vibre pas.
- `haptic(ms)` est un no-op (`USE_LEGACY_VIBRATE = false`) gardé pour Android ; appelé à de nombreux endroits (glisser, chiffres, camps, lancement).
- `navigator.vibrate` direct restant : `timer.js` (fin du repos `[120,60,120]`, 3 dernières secondes `10`), hors du drapeau.

**Sons** (sfx.js, Web Audio synthétisé, gamme de do majeur, compresseur en sortie, réverbération partagée `buildReverb` pour les sons musicaux, contexte créé au lâcher du doigt, recréé après > 20 s d'absence, `audioSession.type = "ambient"`)
- Réglages : `sound` (tout) et `uiSound` (clics d'interface, liste `UI_SOUNDS`), anti-rafale.
- Interface (`pop` : glissé de sinus + « toc » feutré `tok`, même famille que l'ouverture des menus) : `tick`, `step` (+/−, molettes), `seg` (segments, puces : écouteur en phase de capture), `toggle` (monte à l'activation avec un reflet de marimba, descend à la coupure), `open` / `close` (dépliage, à ne pas toucher : YaYa les aime), `swipe`, `remove`, `fav`.
- Séance : `set` (marimba « tic-ding »), `beat`, `exo`, `pr` (souffle, cuivres `brass`, `thump`, `sparkle`), `restTick`, `restEnd`, `count`/`go`, `complete` (fanfare de cors `horn` « ta-ta-DAAAM », timbale `timpani`, nappe, cloches ; tenue avec vibrato de 1,25 s), `medal` 1,9 s après si trophée. Ascension : `ascClimb`, `ascCamp`, `ascCampBig`, `ascDown`, `ascSummit`, `ascPlant`. Rewind : bus par diapo (`SFX_BUS`, `rwMute`, `rwDuck`, `rwPad`).
- Contrôle : rendu `OfflineAudioContext` (remplacer `AC`, `SFX_OUT`, `SFX_BUS`) ; crêtes ≈ 0,1–0,16 interface, ≈ 0,48 fin de séance.

**Animations** (langage : départ vif, arrivée `cubic-bezier(.2,.8,.2,1)`)
- Signatures : chiffres qui défilent (`animateCounts`, `data-count`, `data-from`), courbes qui se tracent (`fsDraw`, Tonnage), grimpeur qui avance (`caStep`, `wkClimb`/`wkSeen`), coche de série (`ckPop`/`ckDraw`, `savedFresh`).
- Navigation : fondu + 12 px entre onglets (cascade `.enter` à la première visite seulement), écrans poussés (`navSlide`, `.sheet-kept`), feuilles à ressort, `sh-in`, `morphHeight`/`animateCollapse`, `settleSegs`, `pane-in`.
- Rebonds : `tabPop` (onglet actif), `favPop`, `ckPop`, `badgePop`, `tgBump`, `readyBump`, toast, `ascPop`, `caLand`, `caBadge`, `smPop`, confettis.
- Séance : `valRoll`, anneau (`Ring.to`, ressort coupé en mouvement réduit), `ringFly` entre l'accueil, la séance et la fin, `sxPop` sur l'écart.
- Autres : exercices en SMIL (`exoAnimSVG`, `data_rigs.js`), Rewind, sommet (`ascShowSummit`).
- **Réduire les animations** : `reducedMotion()` (fx.js) et blocs `@media (prefers-reduced-motion:reduce)` dans style.css ; images fixes pour les exercices, Rewind et sommet abrégés, barre « Cette semaine » posée directement. Toute nouvelle animation doit avoir sa coupure.

## 9. Décisions prises à ne pas rouvrir

- 100 % local, aucune requête sortante, pas de compte ni de synchronisation.
- Identifiants internes « forge » conservés (voir § 5).
- Trois onglets ; Toutes les séances sous Progrès ; pas de swipe entre onglets.
- Pas d'écran de lancement (`startApp` direct) ; mises à jour du service worker silencieuses (pas de « Mise à jour prête »).
- Ascension discrète par défaut (demande du propriétaire, décembre 2026) : elle ne reprend pas de place à l'accueil ni en séance ; la semaine sans séance n'est annoncée au lancement qu'en « Complète ».
- Pas de niveau XP : l'ascension le remplace. Pas de « Bilan de la semaine » ni de bouton Partager en fin de séance (refusés).
- Pas de saisie au clavier des répétitions et de la charge en séance : glisser ou − / +. Gainage : 15 s minimum, la dernière durée est reproposée, pas de raccourcis.
- Trois couleurs réservées aux anneaux (ou « Orange seul » au choix), le reste en encre ; police système ; pas de capitales décoratives.
- Une seule façon de créer une séance ; « Programme de la semaine » reste.
- Pas de mode une main, pas de Siri, pas d'export Calendrier.
- Retour haptique seulement sur les validations ; jamais déclenché par un événement automatique.
- Paliers de trophées non gagnés verrouillés (pas d'aperçu).
- Budget de choix par écran (v54) : avant d'ajouter un bouton, dire ce qu'il remplace.

## 10. Bugs connus et « pas fait »

- `timer.js` appelle `navigator.vibrate` directement (fin de repos, 3 dernières secondes), sans passer par `USE_LEGACY_VIBRATE` ni le réglage « Vibrations » : sans effet sur iPhone, mais vibre sur Android même réglage coupé. À confirmer puis faire passer par `haptic()`.
- Le réglage « Vibrations » ne coupe pas `haptic()` (déjà no-op) ; il ne concerne que les boutons à switch.
- Tests en échec indépendants des dernières versions : v38 (joker selon la date du jour), v39 WebKit (retour sur un onglet sans reconstruction), v47 (propositions guidées par le stimulus). v46 et v14 peuvent dépasser leur délai quand d'autres scripts tournent en parallèle.
- Écarts avec le cap design (§ 2) : échelle de texte, multiples de 8, marge 20 px, sélections à bordure, rebonds hors barre d'onglets.
- Pas fait : espaces insécables automatiques avant « : ; ! ? » ; redessin de la carte des muscles ; vérification de chaque exercice auprès d'une source nommée (NSCA/ACSM) ; essai systématique sur un vrai iPhone (gestes, haptique, zones de sécurité).

## 11. Pièges rencontrés

- `toISOString()` pour une date locale décale d'un jour (UTC) : utiliser `localISO`.
- `closeSheet()` nettoie l'overlay 300 ms plus tard : `overlayGen` évite d'effacer la feuille suivante.
- Voile et boutons partagent `data-a="closesheet"` : cibler `.sheet-hd [data-a="closesheet"]` dans les tests.
- `icon()` sans règle CSS = SVG de 300×150 qui intercepte les clics.
- `box-shadow: inset …, var(--shadow)` avec `--shadow:none` rend la règle invalide.
- `overflow:hidden` coupe aussi la zone de toucher agrandie par `::before`.
- Chromium fige le premier cycle SMIL inséré dans une feuille masquée : `smilKick`.
- Blob refusé par WebKit en navigation privée et pendant `pagehide` : IndexedDB en `ArrayBuffer`, compression sans Blob (`gz`/`gunz`).
- Tout nouveau champ de séance doit entrer dans le format compact (`packSession`), sinon il se perd.
- iOS 26 colore la barre d'état d'après l'élément fixe en haut : bandeau `#sbar`, bulle cachée à `top:-400px`, `syncStatusBar(undefined, true)` pour forcer la relecture.
- Geste qui s'échappe d'une feuille : document décalé ; `position:fixed`, `overscroll-behavior:none`, `resetDocScroll()`.
- `.asc-body` en colonne flexible écrasait un enfant `overflow:hidden` à 0 px : `flex-shrink:0`.
- Un minuteur d'entrée par écran (`markEnter`), sinon cascade rejouée.
- Pas de `requestIdleCallback` sur Safari : prévoir un repli par `setTimeout` (init.js).
- Safari écrit « 0.5 » en `fr-CH` : formater en `fr-FR`.
- Deux onglets ouverts : écoute de `storage` ; un recalcul dérivé ne doit pas écraser l'écriture de l'autre (`persistDerived`, `adoptNewerStored`).
- GitHub Pages renvoie des etag différents d'un serveur à l'autre : ne pas s'en servir pour annoncer une mise à jour.
- `isNewPR` comparait un 1RM arrondi : faux records ; comparer `e1rm` exact.
- Remplacer un bouton haptique pendant son clic : différer (`setTimeout 0`).
- Chemin Chromium non fourni à `tests/run.sh` : toute la partie Chromium échoue avec « Error ».

Ancienne version complète de ce document : commit 8ffd2ac (`git show 8ffd2ac:forge_projet/HANDOFF.md`).
