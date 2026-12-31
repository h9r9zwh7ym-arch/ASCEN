APP_VERSION 3.0.1 · cache sw.js forge-v144 · 31 décembre 2026

# ASCEN : l'essentiel

App web d'un seul fichier, pour une seule personne, sur iPhone (Safari, installée). Version longue de ce document : `git show 0a90b87:forge_projet/HANDOFF.md`.

## Règles
- Français, tutoiement, réponses courtes. Lire le code avant de modifier, un changement à la fois.
- 100 % local : ni compte, ni serveur, ni requête sortante.
- Sobre, proche d'Apple. Pas de texte d'instruction, pas de doublon, un seul bouton principal par écran, pas de jargon (`v88`). Avant d'ajouter un bouton, dire ce qu'il remplace (`v54`).
- Couleurs réservées aux anneaux, le reste en noir et blanc. Verre dépoli pour les commandes, pas pour le contenu.
- Toute animation a sa version « Réduire les animations ». Vibration seulement sur une validation.
- Consignes d'exercice et chiffres : sources réelles, jamais inventés.
- Le glisser-déposer des exercices (`[data-sort]`) doit toujours marcher.

## Livrer
1. Augmenter `APP_VERSION` (`src/init.js`) et `CACHE` (`/sw.js`).
2. `sh build.sh`, puis `sh tests/run.sh chromium`. Un test seul : `node tests/v57.js $PWD/dist/forge.html`.
3. Commit et push : la branche par défaut est en ligne aussitôt (GitHub Pages).

`v67`, `v85` et `v30` échouent de temps en temps (délais du navigateur de test). Première fois : `npm install` dans `vendor/` et `tests/`.

## Ne jamais casser
- **Noms « forge »** (`forge.v1`, base IndexedDB `forge`) : les changer efface l'historique.
- Toute modification de `S` passe par `save()` ; d'une séance enregistrée, par `sessionTouched(s)`.
- Nouveau champ de séance : l'ajouter à `packSession` / `unpackSession`, sinon il se perd.
- Dates locales : `localISO`, `todayISO`, jamais `toISOString()`.
- Les anciennes sauvegardes doivent toujours se restaurer.
- Textes saisis échappés (`esc`), fichiers importés lus par `parseUntrusted`.
- L'altitude gagnée ne bouge pas : l'ascension garde l'ancien calcul de force (`strengthAt(iso, true)`).

## S'y retrouver (`src/`)
- `core.js` état et stockage, `engine.js` charges et propositions, `ui_shell.js` onglets, feuilles, glisser-déposer.
- `home.js` et `rings.js` accueil et anneaux, `live.js` séance, `end.js` fin, `progress_home.js` et `view_progress.js` Progrès, `view_profil.js` Profil, `tpl_editor.js` éditeur, `strength.js` force, `glass.js` verre.
- Réglages (2.34.0) : Objectif = rythme, but et niveau, muscles, défis, poids, semaine allégée. Mes séances = séances, programme par IA, interrupteurs ; durée et nombre d'exercices n'y apparaissent que si les séances de l'app sont activées. Pendant la séance = tout ce qui agit en séance, sombre et comparaison compris. Un réglage sans effet visible ne reste pas.
- Progrès (2.35.0) : la force, la régularité (12 petits anneaux datés : on doit voir quels cercles ont été fermés, les barres ont été refusées), puis des lignes ; pas d'exercices sur cette page (demandé). Tes exercices = une liste rangée par En progrès, Stables, En baisse, Fait une seule fois ; la courbe est dans la page de l'exercice.
- Barre des menus (2.36.0, `ui_shell.js`) : la goutte se soulève, s'étire, rebondit, et plie les icônes et noms sous son bord (demande de l'utilisateur ; Safari n'a pas de vraie réfraction). Un état et quatre ressorts (`dropStep`), un dessin (`dropLook`) ; lâchée ou touchée, trajet calculé d'avance (`dropGo`). Elle ne doit jamais sortir de la barre (`DROP_IN`, v103).
- `finish.js` finir la semaine : ce qui ferme les cercles, dans « Modifier » (ajouté à la séance du jour, ou séance à part). Un muscle n'est écarté que s'il a fait 4 séries hier ou aujourd'hui, ou si une séance prévue le finit, et l'écran le dit toujours (finNote). Son interrupteur (settings.finWeek, Profil, Mes séances) est indépendant des séances créées par l'app (settings.appPicks).
- Rewind (3.0.0, `rewind.js`, `recap.js`) : pas une suite fixe. Les scènes, leur ordre, le ton et la musique viennent des données (période forte, calme, reprise, année) ; une scène sans chiffre intéressant n'est pas montrée. Musiques et effets ElevenLabs dans `vendor/rewind/*.mp3` (offre payante), copiés à la racine par `build.sh` (3.0.1 : jouées par de vrais instruments, piano, basse, batterie et cordes ; les anciennes, au synthé, faisaient « cheap »), chargés à l'ouverture ; sans eux, le Rewind marche en silence.
- Pictogrammes (3.0.0, `data_pictos.js` le dessin, `data_rigs.js` les poses) : tête détachée, même épaisseur pour toutes les icônes (`k`), haltère et kettlebell à forme fixe, disque plein vu de profil, membres du fond et décor en gris. L'icône et l'animation partagent les mêmes formes. Un exercice sans pose dans `RIGS` n'a pas de dessin (`v17`, `v34`, `v89`).
- Un bouton `data-a="nom"` appelle `ACT.nom`. Fenêtres : `openSheet`, `openModal`, `actionSheet`, `openPop`.

## Décidé, ne pas rouvrir
- Trois onglets, sans glisser de l'un à l'autre. Ascension discrète par défaut.
- Centre des anneaux : pourcentage de la semaine. Pas de « semaines d'affilée ».
- Trophées sans 3D. Pas de question après une série, de niveau XP, de « Ton pourquoi », ni de bilan de la semaine.
- Muscles : 5 séries pour une priorité, 2 pour les autres, 3 sans priorité ; « À éviter » ne compte pas.
- Pilates : ces cinq exercices restent au catalogue (demandé, pour un proche). Un exercice retiré va dans `EXO_RETIRED`, jamais effacé : l'historique le garde.
- Sons : huit prises ElevenLabs faites avec l'offre gratuite (pas d'usage commercial) : marimba, note feutrée (séries et exercice terminé, volontairement discrets), clic, record, fin de séance, fin du repos, départ, trophée ; toutes en do majeur ou accordées dessus. Le reste est synthétisé et prend le relais si elles manquent.

## Pièges iPhone
- La barre d'état prend la couleur de l'élément fixe tout en haut : ne rien poser devant `#sbtop`.
- `navigator.vibrate` est ignoré : seule une vraie bascule `<input switch>` touchée du doigt vibre (`hxBtn`).
- Une app web ne peut ni écraser un fichier, ni déformer l'image derrière un verre.
- Pas de `requestIdleCallback`. IndexedDB en `ArrayBuffer`, pas en Blob. Nombres en `fr-FR`.
- `closeSheet()` finit 300 ms plus tard ; `overflow:hidden` coupe la zone de toucher agrandie.
- Pictogrammes : allongé sur le dos = `sup:1`, sinon les pieds partent à l'envers. Regarder toute la planche après un changement.
