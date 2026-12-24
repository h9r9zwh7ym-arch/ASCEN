# Étape 3 : la séance et l'écran de fin (2.17.0)

**But :** l'anneau du jour s'ouvre pour la séance, se remplit à chaque série, sert de chrono, puis rejoint la semaine à la fin.
**Conception :** `docs/superpowers/specs/2026-12-24-ascen-anneaux-design.md` §4.5 et §4.6. **Prérequis :** étape 2 (`rings.js`, `weekStats`, `homeRingDraw`).
**Contraintes :** tout le code en `forge_projet/src`, une seule action pleine par écran, mouvement réduit = état final direct, aucune donnée existante modifiée (`draft`, `restState`, `hold`, `warm` gardent leur forme).

## Points à surveiller
- Repos fini pendant que l'app est en arrière-plan, ou app relancée en pleine séance : l'anneau repart du bon état.
- Élastiques (pas de kilos), poids du corps, exercices tenus, étirements, échauffement : chacun son texte au centre.
- Longs noms d'exercice, note du coach, 320 × 568 et grand texte : rien de coupé, le bouton reste visible.
- Double appui sur « Valider », dernière série, exercice ajouté après la fin.

## Tâches
- [x] **1. `ringLive`** (`rings.js`) : `ringLive(draft, idx, rest)` → scène. Extérieur = segment du jour ouvert en cercle (`s{n}t/f`, séries faites / total) ; intérieur violet = séries de l'exercice, ou exercices du tour en circuit ; `rt/rf` = repos ou chrono. Test : `v85 anneau`.
- [x] **2. `live.js`** (nouveau, sorti de `view_today.js`) : l'écran de séance. En haut Terminer, temps, •••. Silhouette, « Exercice 2 sur 4 », nom. Anneau et chiffre au centre (`.bs-val[data-f]`, glisser gardé). Ligne « La dernière fois : 9 × 24 kg » et l'écart. − et + en capsules, règle des secondes pour les exercices tenus. Un bouton. Test : `v85 serie`, `v85 tenu`.
- [x] **3. Validation et repos** : l'anneau avance, le centre dit « Record », l'écart ou « Série faite » (1,1 s ; 1,7 s pour un record), puis décompte le repos. Ressenti en trois choix, −15, « Passer le repos », +15. Test : `v85 repos`.
- [x] **4. Fin de séance** (`trophies.js`) : titre, résumé en une ligne, anneaux qui avancent, gains et records, annonces gagnées, ascension selon le niveau, « Terminé ». La note et « Ajouter à Mes séances » passent dans le détail de la séance. Test : `v85 fin`.
- [x] **5. Passages** (`motion.js`) : l'anneau glisse de l'accueil à la séance, de la séance à la fin, de la fin à l'accueil ; les scènes en gouttes orange sont retirées. Test : `v85 passages`.
- [x] **6. Livrer** : suites adaptées, captures, batterie complète, version, HANDOFF, envoi.
