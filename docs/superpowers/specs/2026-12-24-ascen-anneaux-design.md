# ASCEN, nouvelle version : les anneaux

Direction validée le 24 décembre 2026, sur la base d'un audit et d'une maquette cliquable.
Maquette de référence (privée, lisible par son propriétaire) : artifact `43bfcc23-20dd-44f8-b100-1bd456a27175`.
Elle fait foi pour les textes, les proportions et les mouvements ; ce document fait foi pour les règles.

## 1. Intention

L'app est solide mais brouillonne. On ne sait pas où toucher, l'utile est noyé, et on y revient peu.
Mesuré sur 46 séances d'exemple, écran de 390 × 844 :

| | Avant | Visé |
|---|---|---|
| Accueil | 24 zones à toucher, 113 mots, 2,2 écrans | 3 zones, 24 mots, 1 écran |
| Séance | avancée dans un trait de 4 px | un grand anneau |
| Fin de séance | 106 mots, rien sur la semaine | la semaine d'abord |
| Ascension | 3 endroits, aucun réglage | 3 niveaux, discrète par défaut |

**But :** ouvrir l'app et comprendre sa semaine en une seconde, lancer sa séance d'un geste, finir avec l'envie de revenir.

### Objectifs
1. Un seul objet visuel, l'anneau, du début à la fin : semaine, séance, fin, historique.
2. Un seul bouton plein par écran.
3. L'ascension ne passe jamais devant l'entraînement, et peut disparaître.
4. Ne rien perdre : chaque fonction actuelle garde une place, plus loin si elle sert peu.

### Hors sujet
- Changer le moteur (propositions, progression, force, records, trophées) ou le stockage.
- Compte, synchronisation, réseau : l'app reste 100 % locale.
- Une application Apple Watch, un niveau XP, un bouton Partager en fin de séance.

### Ce qui serait un échec, même si tout marche
- Copier les anneaux d'Activité d'Apple (forme, couleurs ou sens). Apple l'interdit et ce n'est pas le but.
- Un anneau impossible à fermer, ou qui se vide quand on fait une séance.
- Perdre une séance, un réglage ou un sommet au passage à la nouvelle version.
- Une séance plus lente à saisir qu'aujourd'hui.

## 2. Contraintes

- JS sans framework, un seul fichier HTML (`build.sh`), politique `connect-src 'self'`, police du système.
- iPhone d'abord : zones de sécurité `--sat` / `--sab`, cibles de 44 px, texte de 13 px au moins, animations coupées par « Réduire les animations ».
- Règles de `forge_projet/HANDOFF.md` : tutoiement, pas de texte d'instruction, pas d'information en double, glisser-déposer intouchable, vibration seulement sur les validations.
- Toute modification de `S` passe par `save()`. Tout nouveau champ de séance doit entrer dans `packSession`.
- La branche de travail est la branche par défaut du dépôt : **un envoi est une mise en ligne**. Rien ne part sans ses tests.

Deux règles du HANDOFF changent, avec accord : « un seul orange » devient « la couleur est réservée aux résultats », et les boutons deviennent noirs (blancs sur fond sombre).

## 3. Approches

### Pour l'ensemble
| | Avantage | Limite |
|---|---|---|
| A. Retoucher les écrans actuels | rapide | l'empilement reste, donc le problème aussi |
| **B. Nouvelle couche visuelle sur le moteur actuel, une étape à la fois** | on garde ce qui est solide ; chaque étape est utilisable seule | les écrans sont hétérogènes entre deux étapes |
| C. Tout réécrire | table rase | des mois, et un risque réel sur les données |

**Retenu : B.**

### Pour l'ascension
| | Avantage | Limite |
|---|---|---|
| A. Un interrupteur | évident | tout ou rien ; la demande est « plusieurs réglages » |
| **B. Trois niveaux nommés** | une seule question, trois réponses claires | moins fin que C |
| C. Un interrupteur par écran | très fin | quatre réglages à comprendre |

**Retenu : B**, Discrète par défaut.

### Pour les couleurs des anneaux
**Trois couleurs** par défaut (chaque anneau se reconnaît), « Orange seul » en option dans Apparence.

## 4. Conception

### 4.1 Couleur et boutons
« La couleur est réservée à tes résultats. » Le reste est noir, blanc ou gris.

| | Sombre | Clair | Sens |
|---|---|---|---|
| Orange | `#FA6A3C` | `#F0562A` | séances |
| Violet | `#8B7CF8` | `#6F5CF0` | séries |
| Turquoise | `#25B0A2` | `#0FA396` | muscles |

Les textes ne prennent jamais ces couleurs. Le bouton principal est noir sur clair, blanc sur sombre.

### 4.2 L'anneau
Repère : cadre de −140 à 140. Rayon et épaisseur : extérieur 128/22, intermédiaire 106/10, intérieur 91/10, repos 92/6.

- **Semaine** (lundi à dimanche, `weekKey`)
  - Orange : un segment par séance de l'objectif (`S.goals.daysPerWeek`). Au-delà de l'objectif, l'anneau reste plein et le chiffre continue (4/3).
  - Violet : séries validées sur séries prévues, étirements exclus. Prévues = faites + séries des séances qui restent (séance du jour, puis séances placées dans la semaine, sinon la moyenne des 6 dernières). Recalculé à chaque séance : une séance écourtée ne rend pas l'anneau impossible à fermer.
  - Turquoise : muscles ayant au moins 3 séries depuis lundi, sur les 10 de `VOL_GROUPS`, avec le même comptage que `muscleVolume`.
  - Centre : semaines d'affilée (`streakInfo().n`). C'est le seul compte de ce genre dans l'app.
- **Séance** : orange = toute la séance ; violet = les exercices du tour en circuit, sinon les séries de l'exercice.
- **Mouvement signature** : « Commencer » ouvre le segment du jour, qui devient l'anneau de la séance. À la fin, il se referme dans son segment, puis violet et turquoise avancent. Des graduations jaillissent quand un anneau se ferme ou sur un record.

### 4.3 Ascension, trois niveaux
Réglage `S.settings.ascLevel` : `off`, `discrete` (par défaut, y compris pour qui utilise déjà l'app), `complete`. Toute autre valeur vaut `discrete`.

| | Désactivée | Discrète | Complète |
|---|---|---|---|
| Accueil | rien | rien | le paysage |
| Séance | rien | rien | rien |
| Fin de séance | rien | une ligne : « +59 m vers le Titlis » | le bloc actuel et « Voir le sommet » |
| Progrès | rien | une ligne « Mon ascension » | la même ligne |
| Au lancement | rien | rien | l'annonce d'une semaine sans séance |
| Scènes (695 Ko) | jamais demandées | gardées pour le hors-ligne | idem |
| À propos | rien | « Comment ça marche », sources | idem |

- Textes du réglage :
  - Désactivée : « Aucune trace dans l'app : ni montagne, ni altitude, ni sommet. »
  - Discrète : « Une ligne dans Progrès et une ligne en fin de séance. Rien ailleurs. »
  - Complète : « Le paysage sous ta séance à l'accueil, et en fin de séance. »
  - En bas : « Tes sommets sont gardés, même si tu la désactives. »
- Le calcul ne change pas : l'altitude vient de l'historique, donc réactiver l'ascension retrouve tout.
- La ligne d'altitude pendant la séance disparaît à tous les niveaux.
- Le réglage s'ouvre depuis Profil › Ascension, et depuis Mon ascension › Affichage.
- Désactiver depuis Mon ascension ferme cet écran : on ne revient pas à un écran qui n'existe plus.

### 4.4 Accueil
Un écran, sans défilement. Le titre est un constat (« Encore 2 séances »), avec les jours prévus dessous. Puis les anneaux, trois chiffres, et la carte de la séance avec « Commencer ».
- Toucher les anneaux ouvre « Ma semaine ». Toucher la carte ouvre la liste des exercices, avec « Choisir une autre séance » et « Modifier ».
- Un conseil (semaine allégée, séance manquée) tient en une ligne dans la carte, un seul à la fois.
- Séance du jour faite : la carte montre la suivante, « Commencer maintenant » passe en gris.
- Aucune séance : titre « Ta première séance », centre « Semaine 1 » plutôt qu'un zéro.
- En Complète, le paysage vient sous la carte.

### 4.5 Séance (sur fond noir)
En haut « Terminer », le temps, « ••• ». Puis la silhouette animée et le nom, l'anneau avec un chiffre énorme, « La dernière fois : 9 × 24 kg » et l'écart (« +1 rép. »), − et +, « Valider la série ».
- Validation : le gain ou « Record », puis le repos se décompte dans le même anneau.
- Repos : « Tu aurais pu en faire encore » 0, 1 ou 2, 3 ou plus ; −15, « Passer le repos », +15.
- Exercice tenu : chrono dans l'anneau.
- « ••• » : technique, remplacer, ajouter une série, corriger une série, changer d'exercice.
- Restent : glisser sur le chiffre, circuit par défaut, vibration à la validation, échauffement.

### 4.6 Fin de séance
« Séance terminée » ou « Semaine bouclée », une ligne de résumé, les anneaux qui avancent, « Mieux que la dernière fois » avec les records, « Terminé ». Trophées, objectifs et défis gagnés restent annoncés, sous les gains. 

### 4.7 Progrès
Le gain de force en très grand, la courbe à parcourir du doigt, les 12 dernières semaines en petits anneaux, les 4 zones, les 3 derniers records, puis des lignes : Toutes les séances, Exercice par exercice, Trophées, Mon ascension.

### 4.8 Profil
Sept lignes : Objectif, Mes séances, Mon matériel, Ascension, Apparence, Pendant la séance, Sauvegarde. À propos en bas de page.

### 4.9 Où va chaque chose
| Aujourd'hui | Demain |
|---|---|
| Semaine allégée, séance manquée | une ligne dans la carte de séance |
| Mes séances, programme de la semaine | Profil › Mes séances |
| Mes exercices (favoris, exclus) | Profil › Mon matériel |
| Rappel de sauvegarde | Profil, avec un point sur l'onglet |
| Muscles des 7 derniers jours | l'anneau turquoise, détail dans « Ma semaine » |
| Avant et maintenant, tous les exercices | Progrès › Exercice par exercice |
| Historique, statistiques, bilan du mois | Progrès › Toutes les séances |
| Trophées | Progrès › Trophées |
| Objectifs, défis, poids du corps, motivation | Profil › Objectif |
| Sons, vibrations, échauffement, repos | Profil › Pendant la séance |

## 5. Ordre des livraisons
Chaque étape est testée puis envoyée seule. On peut s'arrêter après n'importe laquelle.

1. **Ascension réglable**, et le message « Mieux que la dernière fois » coupé par le bord de l'écran.
2. **Les anneaux** et le nouvel accueil, avec la nouvelle règle de couleur.
3. **La séance** et l'écran de fin.
4. **Progrès et Profil**, avec les défauts plus petits : 20 cibles de moins de 44 px, jours à venir trop pâles en clair, résumé du mois qui passe à la ligne.

À l'étape 1, l'accueil et le Profil gardent leur forme actuelle : la carte « Cette semaine » perd seulement son paysage hors du niveau Complète, et le Profil gagne une ligne.

## 6. Vérification
- Une suite de tests par étape, et la mise à jour des suites qui décrivaient l'ancien écran.
- Captures en clair et en sombre à 320, 390 et 430 px, marges de l'iPhone comprises.
- Chromium ici ; WebKit quand il est disponible. Un essai sur l'iPhone reste nécessaire, et doit être annoncé comme tel.

## 7. Choix faits sans que la maquette les montre
À redire à l'étape concernée, pour correction éventuelle.
- Fin de séance : la note et « Ajouter à Mes séances » passent dans le détail de la séance.
- Le réglage « Séance en sombre » reste, pour qui l'a coupé.
- Mes exercices (favoris, exclus) rejoint Mon matériel.
- Première semaine : « Semaine 1 » au centre des anneaux plutôt qu'un zéro.
- Ascension en Discrète : l'annonce « Semaine sans séance : retour au camp » au lancement ne s'affiche plus.

## 8. Laissé au constructeur
- Le découpage en fonctions et en fichiers (un module pour l'anneau paraît naturel).
- La réutilisation des ressorts de `motion.js` plutôt que ceux de la maquette.
- Les noms des classes, et le nettoyage du CSS devenu inutile à chaque étape.
- Les limites de nombre de choix par écran dans v54, à baisser quand l'écran s'allège.
