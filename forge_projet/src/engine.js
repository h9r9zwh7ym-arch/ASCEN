// ================= MOTEUR DE SUGGESTION (100% local, aucun appel réseau) =================
const SESSION_SIZE = { court:4, moyen:6, long:8 };
// nombre d'exercices d'une séance proposée : choisi par l'utilisateur, sinon selon la durée
// la proposition du jour suit les réglages (matériel, niveau, taille) tant qu'elle n'est ni
// commencée ni issue d'un programme importé
function regenerateDraftIfIdle(){
  if(!S.draft || S.draft.startedAt || S.draft.source==="imported" || S.draft.tailored) return;
  S.draft = generateEngineSession(S.draft.type||"auto"); save();
}
// ---------- ce que vaut une série selon l'objectif ----------
// Une série ne fait pas le même travail selon l'objectif. Pour prendre du muscle, ce qui compte est la
// tension près de l'échec : une charge (haltères, barre, kettlebell) la donne à coup sûr ; le poids du corps
// aussi quand il est assez dur (pompes, tractions, dips : Schoenfeld 2015, charges ≥ 30 % efficaces près de
// l'échec), un peu moins en moyenne ; un gainage tenu sollicite peu l'hypertrophie, le cardio presque pas.
// Pour la force, la charge lourde compte encore plus. Pour l'endurance et le tonus, tout compte pleinement.
// Utilisé par le stimulus de la semaine, l'ascension (mètres gagnés) et le choix des exercices.
const GOAL_VALUE = {
  hypertrophie:{ loaded:1, band:.8, bodyweight:.85, plyo:.6, hold:.5, cardio:.35 },
  force:       { loaded:1, band:.6, bodyweight:.7,  plyo:.5, hold:.4, cardio:.25 },
  endurance:   { loaded:1, band:1,  bodyweight:1,   plyo:1,  hold:.9, cardio:1 },
};
function exoKind(def){
  if(def._kind) return def._kind;
  let k;
  if(isStretch(def)) k = "stretch";
  else if(def.muscles[0]==="cardio") k = "cardio";
  else if(isTimed(def)) k = "hold";
  else { const t = loadableTypeOf(def); k = t==="barbell" || t==="dumbbells" || t==="kettlebell" ? "loaded" : t==="bands" ? "band" : def.muscles.includes("cardio") ? "plyo" : "bodyweight"; }
  return (def._kind = k);
}
function goalValue(def, goal){
  const k = exoKind(def); if(k==="stretch") return 0;
  return (GOAL_VALUE[goal || S.goals.overall] || GOAL_VALUE.hypertrophie)[k] ?? 1;
}
// la règle, dite simplement (fiches « Comment c'est calculé »)
function goalValueText(){
  const g = S.goals.overall, v = GOAL_VALUE[g] || GOAL_VALUE.hypertrophie, f = x=>String(x).replace(".", ",");
  if(g==="endurance") return "Avec ton objectif d'endurance, toutes les séries comptent pleinement, y compris le cardio et le gainage.";
  return `Avec ton objectif (${g==="force" ? "force" : "prise de muscle"}), chaque série est pondérée : charge ${f(v.loaded)}, poids du corps ${f(v.bodyweight)}, élastique ${f(v.band)}, sauts ${f(v.plyo)}, gainage ${f(v.hold)}, cardio ${f(v.cardio)}.`;
}
// valeur d'une série faite : ½ si elle était facile (3 répétitions ou plus en réserve), × l'objectif
function setValue(def, st){ return st.done ? (st.effort===1 ? .5 : 1)*goalValue(def) : 0; }
function sessionSize(){ return Math.max(2, Math.min(10, S.goals.exoCount || SESSION_SIZE[S.goals.sessionLength] || 6)); }
// exercices adaptés au niveau : un débutant ne se voit pas proposer d'exercice avancé
// (il reste libre de le choisir lui-même dans la liste)
function levelOK(e){ return S.goals.level!=="debutant" || e.level<3; }
// exercices de force proposés par l'app (les étirements ont leur propre bloc, voir stretchBlock)
function engineExos(){ const all = availableExos().filter(e=>!isStretch(e)), ok = all.filter(levelOK); return ok.length>=4 ? ok : all; }

function normName(s){
  return (s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g," ").trim();
}

// ---------- stimulus de la semaine (4.0) ----------
// Les propositions visent aussi les muscles sous le seuil de progrès : moins de 4 séries pondérées
// sur 7 jours (Progrès > Muscles, repères de Pelland et al.). Manque à combler de 0 (seuil atteint)
// à 1 (rien cette semaine) ; au-delà de 10 séries, un léger malus (le muscle a déjà beaucoup donné).
function stimDeficit(muscleId){
  try{
    if(!S.sessions.length) return 0;
    const r = muscleVolume(7).find(x=>x.id===muscleId); if(!r) return 0;
    return r.sets>=STIM.high ? -.5 : Math.max(0, STIM.min-r.sets)/STIM.min;
  }catch(e){ return 0; }
}
// muscles sous le seuil que la séance fait travailler en principal (pour l'expliquer)
function stimTargets(exos){
  try{
    const vol = muscleVolume(7), low = new Map(vol.filter(r=>r.sets<STIM.min).map(r=>[r.id, r]));
    // rien fait depuis 7 jours : tout est sous le seuil, le dire n'apprend rien
    if(!S.sessions.length || low.size===vol.length) return [];
    const out = []; exos.forEach(e=>{ const r = low.get(e.muscles[0]); if(r && !out.includes(r)) out.push(r); });
    return out.map(r=>({ id:r.id, n:r.n, sets:r.sets }));
  }catch(e){ return []; }
}
function stimTargetsText(t){
  // nom entier du muscle dans une phrase (« ischio-jambiers », pas « ischios »)
  return t.length ? `En priorité cette semaine : ${t.slice(0,3).map(r=>`${((MUSCLE_MAP[r.id]||r).n).toLowerCase()} (${fmtDec(r.sets)} ${r.sets>=2?"séries":"série"} sur ${STIM.min})`).join(", ")}.` : "";
}
// score d'un groupe musculaire : plus il a été délaissé récemment, plus il est prioritaire ;
// un muscle sous le seuil de la semaine gagne jusqu'à 4 points, sauf s'il récupère encore
function muscleScore(muscleId){
  const days = daysSinceTrained(muscleId);
  const emph = S.goals.emphasis[muscleId] || "normal";
  let w = emph==="prioriser" ? 1.6 : emph==="eviter" ? 0.25 : 1;
  let score = (Math.min(days,10) + 4*stimDeficit(muscleId)) * w;
  if(days<2) score *= 0.2; // récupération : fortement déprioritisé si travaillé hier ou aujourd'hui
  if(typeof plannedSoonMuscles==="function" && plannedSoonMuscles().has(muscleId)) score *= 0.45;   // prévu demain
  return score;
}

// combien de fois d'affilée (jusqu'à 5) l'exercice revient quand son muscle travaille : une séance sans ce
// muscle ne compte pas (sinon, une séance de jambes suffisait à oublier que les mêmes pompes revenaient sans cesse)
function exoStreak(exoId){
  return memo("streak:"+exoId+todayISO(), ()=>{
    const m = (EXO_MAP[exoId]||{ muscles:[] }).muscles[0]; let n = 0;
    for(let i=S.sessions.length-1, k=0; i>=0 && n<5 && k<12; i--, k++){
      const l = S.sessions[i].exos; if(l.some(e=>e.exoId===exoId)) n++;
      else if(l.some(e=>EXO_MAP[e.exoId] && EXO_MAP[e.exoId].muscles[0]===m)) break;
    }
    return n; });
}
function recencyPenalty(exoId){
  // pénalise un exercice utilisé dans les 2 dernières séances, pour varier ; au-delà, chaque séance de plus
  // d'affilée pèse un peu plus (sans quoi un exercice très bien noté revenait indéfiniment)
  const last = S.sessions.slice(-2).filter(s=>s.exos.some(e=>e.exoId===exoId)).length;
  return last*2.5 + Math.max(0, exoStreak(exoId)-2)*1.5;
}

function scoreExo(exo){
  const primary = exo.muscles[0];
  let score = muscleScore(primary);
  exo.muscles.slice(1).forEach(m=>score += muscleScore(m)*0.3);
  if(isIncluded(exo.id)) score += 3;
  // niveau : les débutants privilégient les exercices accessibles, les avancés les plus exigeants
  const lv = S.goals.level;
  if(lv==="debutant") score += exo.level===1 ? 1.5 : 0;
  else if(lv==="intermediaire" && exo.level===1) score -= 0.7;   // versions allégées (pompes genoux…) : plutôt pour débuter
  else if(lv==="avance") score += exo.level===3 ? 1 : exo.level===1 ? -1 : 0;
  score -= recencyPenalty(exo.id);
  score += (goalValue(exo)-1)*2.5;   // ce qui sert l'objectif passe devant (cardio : −1,6 pour prendre du muscle)
  score += exoAffinity(exo.id);      // tes habitudes : fait souvent, ou au contraire sauté / remplacé
  return score;
}

// fourchette de l'objectif ; sur les exercices chargés, elle suit tes répétitions habituelles si tu
// travailles nettement plus lourd ou plus léger (coach.js)
function repRangeForGoal(exo){
  let [a, b] = goalRange(exo); const p = coachProfile(), k = p.repShift && kgType(exo) && !isTimed(exo) ? p.repShift : 0;
  // débutant ou 65 ans et plus : jamais de séries très lourdes (6 répétitions au moins, en technique propre)
  const floor = (S.goals.level==="debutant" || S.goals.senior) && kgType(exo) && !isTimed(exo) ? 6 : 3;
  if(a<floor){ b = Math.max(b, floor+2); a = floor; }
  if(!k) return [a, b];
  const a2 = Math.max(floor, a+k); return [a2, Math.max(a2+2, b+k)];
}

function loadableTypeOf(exo){
  if(exo._load!==undefined) return exo._load;
  return (exo._load = exo.equip.find(id=>EQUIP_MAP[id] && EQUIP_MAP[id].loadable) || null);
}

// charge « réelle » en kg (les élastiques ont des niveaux de résistance, pas des kilos)
function kgType(def){ const t = def && loadableTypeOf(def); return t && t!=="bands" ? t : null; }
function fmtLoad(def, w){ if(w==null || w==="") return ""; return loadableTypeOf(def)==="bands" ? "élastique "+bandLabel(w).toLowerCase() : fmtDec(w)+" kg"; }
function loadSuffix(def, w){ if(w==null || w==="" || !w) return ""; return loadableTypeOf(def)==="bands" ? " · "+fmtLoad(def, w) : " × "+fmtLoad(def, w); }
function nextWeight(exo, current){
  const type = loadableTypeOf(exo);
  if(!type) return null;
  const owned = (S.equipment.weights[type]||[]).slice().sort((a,b)=>a-b);
  if(owned.length){
    const higher = owned.find(w=>w>current+0.001);
    return higher!==undefined ? higher : owned[owned.length-1];
  }
  const inc = DEFAULT_INCREMENT[type]||2.5;
  return round1(current+inc);
}

// ---------- progression : « double progression » guidée par le ressenti ----------
// Repères (ACSM 2009, confirmés par la mise à jour 2026) : on progresse d'abord en
// répétitions dans la fourchette, puis on augmente la charge (2 à 10 %) quand on dépasse
// le haut de la fourchette ; les répétitions en réserve (RIR, Helms/Zourdos 2016)
// servent à moduler : « 0 en réserve » = on consolide, « 3+ en réserve » = on accélère.
// Variante plus difficile pour les exercices au poids du corps (pas de charge à ajouter).
const HARDER = {
  pompes_mur:["pompes_genoux"], pompes_genoux:["pompes"], pompes_surelevees:["pompes"], pompes:["pompes_declinees"],
  pompes_larges:["pompes_declinees"], pompes_diamant:["pompes_declinees"],
  squat_pdc:["squat_bulgare_pdc","squat_saute"], fentes_avant:["squat_bulgare_pdc"], fentes_arriere:["squat_bulgare_pdc"], fente_croisee:["squat_bulgare_pdc"],
  pont_fessier:["pont_fessier_uni"], tractions_negatives:["tractions"], tractions_elastique:["tractions"], releve_genoux_suspendu:["releve_jambes_suspendu"],
  crunch:["releve_buste","releve_jambes"], crunch_inverse:["releve_jambes"], planche:["planche_commando"], enroule_pilates:["teaser_pilates"],
  dips_chaise:["dips_barres"], montees_chaise:["squat_bulgare_pdc"],
};
function harderVariant(exo){
  const list = HARDER[exo.id]; if(!list) return null;
  const id = list.find(x=>EXO_MAP[x] && !EXO_RETIRED.has(x) && hasEquip(S.equipment, EXO_MAP[x].equip) && !S.prefs.excluded.includes(x));
  return id ? EXO_MAP[id] : null;
}
// ressenti d'une performance : 1 = facile (3+ en réserve), 2 = correct, 3 = à fond ; 0 = non renseigné
function perfEffort(ex){ const d = ex.sets.filter(s=>s.done); for(let i=d.length-1;i>=0;i--) if(d[i].effort) return d[i].effort; return 0; }
function recentPerformances(exoId, n){
  return memo("rp:"+exoId+":"+n, ()=>{
    const out = [];
    for(let i=S.sessions.length-1;i>=0 && out.length<n;i--){
      const ex = S.sessions[i].exos.find(x=>x.exoId===exoId);
      if(ex && ex.sets.some(st=>st.done)) out.push({ session:S.sessions[i], exo:ex });
    }
    return out;
  });
}
function lowerWeight(exo, current){
  const type = loadableTypeOf(exo); if(!type) return current;
  const owned = (S.equipment.weights[type]||[]).slice().sort((a,b)=>a-b);
  if(owned.length){ const lower = owned.slice().reverse().find(w=>w<current-0.001); return lower!==undefined ? lower : current; }
  return Math.max(0, round1(current-(DEFAULT_INCREMENT[type]||2.5)));
}
// Première fois : un point de départ réaliste (charge par haltère, ou barre entière) selon le
// type de mouvement et le niveau, ramené au poids possédé le plus proche en dessous. Avant :
// la plus petite charge possédée, voire 1 kg — l'utilisateur devait tout remonter à la main.
const START_KG = {
  dumbbells:{ small:5, press:10, pull:10, legs:12, core:6 },
  kettlebell:{ small:8, press:12, pull:12, legs:16, core:8 },
  barbell:{ small:20, press:30, pull:30, legs:40, core:20 },
};
function startKind(exo){
  const m = exo.muscles[0];
  return ["biceps","triceps","avantbras","mollets"].includes(m) || /elevations|oiseau|ecarte|pull_over|face_pull|shrug/.test(exo.id) ? "small"
    : ["squat","hinge","lunge"].includes(exo.pattern) ? "legs" : exo.pattern==="pull" ? "pull" : exo.pattern==="core" ? "core" : "press";
}
function startWeight(exo, type){
  const tbl = START_KG[type]; if(!tbl) return null;
  const kind = startKind(exo);
  // ta force réelle d'abord (tes autres exercices chargés, même type de mouvement), sinon le niveau déclaré
  const pf = typeof strengthFactor==="function" ? strengthFactor(kind) : null;
  const lv = pf || (S.goals.level==="debutant" ? .8 : S.goals.level==="avance" ? 1.3 : 1)*(S.goals.senior ? .85 : 1);
  const target = tbl[kind]*lv;
  const owned = (S.equipment.weights[type]||[]).slice().sort((a,b)=>a-b);
  if(!owned.length) return type==="barbell" ? Math.max(20, Math.round(target/5)*5) : Math.max(1, Math.round(target));
  const below = owned.filter(w=>w<=target+0.001);
  return below.length ? below[below.length-1] : owned[0];
}
// pre : séries déjà prévues avant cet exercice sur son muscle principal (fatigue, coach.js)
function suggestForExo(exo, setsN, deload, pre){
  const [rMin,rMax] = repRangeForGoal(exo);
  const n = setsN || exo.sets, timed = isTimed(exo);
  const type = loadableTypeOf(exo);
  let weight = null;
  if(type){
    const owned = (S.equipment.weights[type]||[]).slice().sort((a,b)=>a-b);
    weight = type==="bands" ? (owned.length ? owned[0] : 1) : startWeight(exo, type);
  }
  const mid = Math.round((rMin+rMax)/2);
  let reps = new Array(n).fill(timed ? rMin : mid), note = null, harder = null;
  const [last, prev] = recentPerformances(exo.id, 2);
  if(!last) return { targetReps:[rMin,rMax], weight, reps, note: type ? "Première séance : choisis une charge qui te laisse 2 à 3 répétitions en réserve." : null };

  const done = last.exo.sets.filter(st=>st.done);
  // fatigue : la dernière fois et aujourd'hui, selon la place de l'exercice dans la séance. Les répétitions
  // sont jugées « à frais » (une fin de séance n'est pas un échec), et l'objectif suit la place du jour.
  const m = exo.muscles[0], fT = fatigueFactor(pre||0, m), fOf = p=>{ const i = p.session.exos.indexOf(p.exo); return i>0 ? fatigueFactor(preFatigue(p.session, i), m) : 1; };
  const fL = fOf(last), preL = (()=>{ const i = last.session.exos.indexOf(last.exo); return i>0 ? preFatigue(last.session, i) : 0; })();
  const prof = coachProfile();
  const lastReps = i => Math.max(1, Math.round(((done[Math.min(i, done.length-1)]||{}).reps || mid)/fL*fT));
  const top = last.exo.targetReps ? last.exo.targetReps[1] : rMax, bottom = last.exo.targetReps ? last.exo.targetReps[0] : rMin;
  // aller au bout de ses séries, quand c'est ta façon de faire, ne bloque plus la progression
  let effort = perfEffort(last.exo); if(effort===3 && prof.failure) effort = 2;
  const fresh = (st, f)=>(st.reps||0)/f;
  const hitTopOf = (p, f, t)=>p.exo.sets.filter(st=>st.done).every(st=>fresh(st, f)>=t-.25);
  const hitTop = hitTopOf(last, fL, top), nearTop = done.every(st=>fresh(st, fL)>=top-1);
  const rawMissed = done.some(st=>(st.reps||0) < bottom);
  const missed = done.some(st=>fresh(st, fL) < bottom-.25);
  const tiredMiss = rawMissed && !missed;
  const prevMissed = prev && prev.exo.sets.filter(st=>st.done).some(st=>fresh(st, fOf(prev)) < (prev.exo.targetReps ? prev.exo.targetReps[0] : rMin)-.25);
  // jour sans : la dernière fois nettement sous la précédente (force estimée −7 % ou plus, fatigue
  // comprise) alors que la précédente était réussie. Un mauvais jour ne fait pas baisser la charge.
  const bestE = (p, f)=>Math.max(0, ...p.exo.sets.filter(st=>st.done && st.reps>0).map(st=>estimated1RM(st.weight||0, (st.reps||0)/f)));
  const offDay = !!(type && kgType(exo) && prev && !prevMissed && bestE(prev, fOf(prev))>0 && bestE(last, fL) < .93*bestE(prev, fOf(prev)));
  const lo = Math.max(1, Math.round(rMin*fT));
  // rythme appris : plus vite si tu montes souvent la charge toi-même, plus lentement si tu la gardes plus légère
  const goUp = (hitTop && effort!==3) || (effort===1 && nearTop) || (prof.pace>0 && nearTop && effort!==3);
  const slowOK = prof.pace>=0 || effort===1 || (prev && hitTopOf(prev, fOf(prev), prev.exo.targetReps ? prev.exo.targetReps[1] : rMax));

  const gap = daysBetween(last.session.date, todayISO());
  // Longue pause sur CET exercice : la force ne baisse que si le MUSCLE lui-même n'a pas travaillé depuis
  // 3 semaines (McMaster 2013, Bosquet 2013 ; même règle que l'indice de force). S'il a travaillé avec
  // d'autres exercices entre-temps, on garde la charge et on reprend en bas de la fourchette. Avant : un
  // exercice fait de temps en temps perdait un cran à chaque fois (10 → 8 → 6 kg en pleine forme).
  const idle = gap>=21, detrained = idle && daysSinceTrained(m)>=21;
  if(type){
    const lastW = Math.max(0, ...done.map(st=>st.weight||0)) || weight;
    weight = lastW;
    if(detrained){
      // après 3 semaines sans travailler ce muscle : on repart un cran plus léger, sans pression
      weight = lowerWeight(exo, lastW); reps = new Array(n).fill(mid);
      note = `Reprise après ${gap} jours : charge légèrement réduite.`;
    } else if(idle){
      reps = new Array(n).fill(lo);
      note = `Dernière fois il y a ${gap} jours : même charge, ${lo} répétitions pour commencer.`;
    } else if(goUp && slowOK){
      const nw = nextWeight(exo, lastW);
      if(nw>lastW+0.001){
        weight = nw; reps = new Array(n).fill(lo);
        note = type==="bands" ? `Fourchette dépassée : passe à l'élastique ${bandLabel(nw).toLowerCase()} et reprends à ${rMin} répétitions.` : `Fourchette dépassée : passe à ${fmtDec(nw)} kg et reprends à ${rMin} répétitions.`;
      } else {
        reps = reps.map((_,i)=>Math.min(rMax+4, lastReps(i)+1));
        note = type==="bands" ? "Élastique le plus résistant atteint : ajoute une répétition ou descends plus lentement (3 s)." : "Charge maximale atteinte : ajoute une répétition ou descends plus lentement (3 s).";
      }
    } else if(missed && offDay){
      reps = new Array(n).fill(lo);
      note = "La dernière séance était un jour sans. La charge reste la même.";
    } else if(missed && (effort===3 || prevMissed)){
      const lw = lowerWeight(exo, lastW);
      weight = lw; reps = new Array(n).fill(lo);
      note = lw<lastW ? `Charge réduite à ${fmtLoad(exo, lw)} pour retrouver une exécution propre.` : "Même charge : concentre-toi sur l'exécution.";
    } else if(missed){
      reps = new Array(n).fill(lo);
      note = "Même charge : consolide tes répétitions.";
    } else {
      const add = effort===3 ? 0 : 1;
      reps = reps.map((_,i)=>Math.max(lo, Math.min(rMax, lastReps(i)+add)));
      if(add && reps.some((r,i)=>r>lastReps(i))) note = "Objectif : une répétition de plus par série.";
      else if(effort===3) note = "Dernière séance à l'échec : même objectif, en soignant l'exécution.";
    }
  } else {
    // poids du corps et exercices chronométrés : progression par les répétitions / les secondes
    // exercice tenu : on repropose la dernière durée telle quelle (l'app s'en souvient), sauf après une longue pause
    const step = timed ? 5 : 1, cap = timed ? 600 : rMax+6;
    const add = detrained ? -step : idle ? 0 : timed || effort===3 ? 0 : effort===1 ? step*2 : step;
    reps = reps.map((_,i)=>Math.max(lo, Math.min(cap, lastReps(i)+add)));
    // exercice tenu arrêté avant la fin la dernière fois : on repart du temps réellement tenu (au cran de 5 s, 15 s minimum)
    if(timed && done.some(st=>st.goal>(st.reps||0))) reps = reps.map((_,i)=>{ const d = done[Math.min(i, done.length-1)]||{}; return d.goal>(d.reps||0) ? Math.max(15, Math.floor((d.reps||0)/5)*5) : lastReps(i); });
    if(detrained){
      note = `Reprise après ${gap} jours : objectif légèrement réduit.`;
    } else if(idle){
      note = timed ? `Dernière fois il y a ${gap} jours : même durée.` : `Dernière fois il y a ${gap} jours : même objectif.`;
    } else if(hitTop && effort!==3){
      const h = harderVariant(exo);
      if(h){ harder = h.id; note = `Exercice maîtrisé : passe à «\u00a0${h.n}\u00a0» pour continuer à progresser.`; }
      else if(add) note = timed ? `Objectif : ${step} secondes de plus par série.` : "Objectif : une répétition de plus par série.";
    } else if(add){
      note = timed ? `Objectif : ${add} s de plus par série.` : `Objectif : ${nb(add, "répétition")} de plus par série.`;
    }
  }
  // la fatigue explique l'écart : on le dit simplement (une phrase, la plus utile)
  if(gap<21){
    const r0 = reps[0], u = timed ? " s" : " répétitions", generic = !note || /^(Objectif :|Dernière séance à l'échec)/.test(note);
    if(tiredMiss && type && weight>=Math.max(0, ...done.map(st=>st.weight||0)) && !/^Fourchette dépassée/.test(note||""))
      note = `La dernière fois, cet exercice suivait ${nb(Math.round(preL), "série")} pour ${musclePoss(m)}. La baisse venait de la fatigue : même charge.`;
    else if(fT<fL-.06 && generic) note = `Après ${nb(Math.round(pre), "série")} pour ${musclePoss(m)}, ${r0}${u} suffisent aujourd'hui.`;
    else if(fT>fL+.06 && generic) note = `Placé plus tôt que la dernière fois : vise ${r0}${u}.`;
  }
  // semaine allégée : même charge (pas de progression), 2 répétitions de moins (10 s pour un exercice
  // tenu), aucune série à fond. On réduit le volume et l'effort, pas la charge (consensus Delphi, Bell 2023)
  if(deload){
    harder = null;
    if(type && gap<21){ const lw = Math.max(0, ...done.map(st=>st.weight||0)); if(lw) weight = lw; }
    reps = reps.map((_,i)=>Math.max(timed ? rMin : Math.max(1, rMin-2), lastReps(i) - (timed ? 10 : 2)));
    note = timed ? "Semaine allégée : 10 s de moins, sans aller à l'échec." : `Semaine allégée : ${type ? "même charge, " : ""}2 répétitions de moins, sans aller à l'échec.`;
  }
  return { targetReps:[rMin,rMax], weight, reps, note, harder };
}

function buildSetsFor(exo, suggestion){
  const midReps = Math.round((suggestion.targetReps[0]+suggestion.targetReps[1])/2);
  const sets = [];
  for(let i=0;i<exo.sets;i++){
    const r = suggestion.reps ? suggestion.reps[Math.min(i, suggestion.reps.length-1)] : midReps;
    sets.push({ reps:r, weight:suggestion.weight, done:false });
  }
  return sets;
}

function stepWeightValue(exo, current, dir){
  const type = loadableTypeOf(exo);
  if(!type) return current;
  const owned = (S.equipment.weights[type]||[]).slice().sort((a,b)=>a-b);
  if(owned.length){
    const idx = owned.findIndex(w=>Math.abs(w-current)<0.001);
    if(idx>=0){ const ni=idx+dir; return (ni>=0&&ni<owned.length) ? owned[ni] : current; }
    if(dir>0){ const higher = owned.find(w=>w>current); return higher!==undefined?higher:current; }
    const lower = owned.slice().reverse().find(w=>w<current);
    return lower!==undefined?lower:current;
  }
  const inc = DEFAULT_INCREMENT[type]||2.5;
  return Math.max(0, round1(current+dir*inc));
}

// ---------- types de séance ----------
const UPPER = ["pect","dos","epaules","biceps","triceps","avantbras"];
const LOWER = ["quadriceps","ischios","fessiers","mollets"];
const SESSION_TYPES = [
  { id:"auto", n:"Auto", muscles:null },
  { id:"full", n:"Corps complet", muscles:null },
  { id:"haut", n:"Haut du corps", muscles:UPPER },
  { id:"bas",  n:"Bas du corps", muscles:LOWER },
  { id:"push", n:"Poussée", muscles:["pect","epaules","triceps"] },
  { id:"pull", n:"Tirage", muscles:["dos","biceps","avantbras"] },
  { id:"bras", n:"Bras", muscles:["biceps","triceps","avantbras"] },
  { id:"core", n:"Gainage & cardio", muscles:["abdos","cardio"] },
  { id:"pilates", n:"Pilates & sol", muscles:["abdos","fessiers","dos"], floor:true },
];
const SESSION_TYPE_MAP = {}; SESSION_TYPES.forEach(t=>SESSION_TYPE_MAP[t.id]=t);

// « Auto » choisit un type selon la récupération : on évite de retravailler une
// zone sollicitée il y a moins de 2 jours. Seul compte le travail ciblé (muscle principal d'un exercice) :
// les burpees ou la planche commando d'une séance de gainage touchent un peu les bras et les jambes, et
// les compter relançait une séance de gainage chaque jour, indéfiniment.
// À 5 séances par semaine et plus : haut et bas du corps en alternance, plutôt que tout le corps chaque fois.
function daysSinceTargeted(muscleId){
  return memo("dsg:"+muscleId+todayISO(), ()=>{
    for(let i=S.sessions.length-1;i>=0;i--){
      const s = S.sessions[i];
      if(s.exos.some(ex=>{ const def = EXO_MAP[ex.exoId]; return def && def.muscles[0]===muscleId && !isStretch(def) && ex.sets.some(st=>st.done); })) return daysBetween(s.date, todayISO());
    }
    return 999;
  });
}
function resolveAutoType(){
  const since = ms => Math.min(...ms.map(daysSinceTargeted));
  const dUp = since(UPPER), dLow = since(LOWER), upRecent = dUp<2, lowRecent = dLow<2;
  if(lowRecent && !upRecent) return { type:"haut", reason:"Jambes travaillées récemment : séance haut du corps." };
  if(upRecent && !lowRecent) return { type:"bas", reason:"Haut du corps travaillé récemment : séance jambes." };
  if(upRecent && lowRecent) return { type:"core", reason:"Tout le corps a travaillé récemment : séance de gainage plus légère." };
  if((S.goals.daysPerWeek||3)>=5) return dLow>dUp ? { type:"bas", reason:"5 séances par semaine ou plus : haut et bas du corps en alternance." }
    : { type:"haut", reason:"5 séances par semaine ou plus : haut et bas du corps en alternance." };
  return { type:"full", reason:"Bonne récupération : séance complète, axée sur les muscles les moins travaillés." };
}

function poolForType(typeId){
  const t = SESSION_TYPE_MAP[typeId];
  const base = engineExos();
  if(!t || !t.muscles) return base;
  // Pilates & sol : au poids du corps, sur un tapis, sans sauts ni cardio
  if(t.floor) return base.filter(e=>e.equip.every(q=>q==="bodyweight") && !e.muscles.includes("cardio") && ["core","hinge","lunge"].includes(e.pattern) && t.muscles.includes(e.muscles[0]));
  const primary = base.filter(e=>t.muscles.includes(e.muscles[0]));
  if(primary.length>=3) return primary;
  return base.filter(e=>e.muscles.some(m=>t.muscles.includes(m)));
}

// famille d'un exercice (« pompes », « squat », « rowing »…) : deux variantes du même
// mouvement dans une séance font doublon, on préfère varier quand c'est possible
function exoFamily(e){ return e.id.split("_")[0]; }

// ---------- plan de séance (v3.4) ----------
// Chaque type de séance suit un plan d'emplacements, du plus exigeant au plus léger : on
// commence par les mouvements polyarticulaires (jambes, poussée, tirage), puis les
// compléments, et le gainage et les mollets ferment la séance. Un emplacement = mouvements
// acceptés (p) et muscles principaux visés (m). Avant, un cycle fixe de mouvements ignorait
// les muscles déjà couverts : trois exercices de pectoraux et aucun d'épaules en « Haut du corps ».
const Q = ["quadriceps"], HIP = ["fessiers","ischios"], PEC = ["pect"], SH = ["epaules"], BACK = ["dos"];
const SESSION_PLANS = {
  full: [ {p:["squat","lunge"],m:Q}, {p:["push"],m:PEC}, {p:["hinge"],m:HIP}, {p:["pull"],m:BACK}, {p:["core"]},
          {p:["push"],m:SH}, {p:["lunge","squat"]}, {p:["pull"],m:["biceps","epaules","dos"]}, {p:["calf"]}, {p:["push"],m:["triceps"]} ],
  haut: [ {p:["push"],m:PEC}, {p:["pull"],m:BACK}, {p:["push"],m:SH}, {p:["pull"],m:BACK}, {p:["push"],m:["triceps"]},
          {p:["pull"],m:["biceps"]}, {p:["pull"],m:["epaules"]}, {p:["push"],m:PEC}, {p:["pull","core"],m:["avantbras"]}, {p:["pull"],m:["biceps"]} ],
  bas:  [ {p:["squat"],m:Q}, {p:["hinge"],m:HIP}, {p:["lunge"]}, {p:["hinge"],m:HIP}, {p:["calf"]}, {p:["core"]},
          {p:["squat","lunge"]}, {p:["hinge"]}, {p:["core"]}, {p:["calf"]} ],
  push: [ {p:["push"],m:PEC}, {p:["push"],m:SH}, {p:["push"],m:PEC}, {p:["push"],m:["triceps"]}, {p:["push"],m:SH}, {p:["push"],m:["triceps"]},
          {p:["push"],m:PEC}, {p:["core"]} ],
  pull: [ {p:["pull"],m:BACK}, {p:["pull"],m:BACK}, {p:["pull"],m:["biceps"]}, {p:["pull"],m:["epaules"]}, {p:["pull"],m:["biceps"]},
          {p:["pull","core"],m:["avantbras"]}, {p:["hinge"]}, {p:["core"]} ],
  bras: [ {m:["biceps"]}, {m:["triceps"]}, {m:["biceps"]}, {m:["triceps"]}, {m:["avantbras"]}, {m:["biceps"]}, {m:["triceps"]}, {p:["core"]} ],
  core: [ {p:["core"],m:["abdos"]}, {p:["core"],m:["cardio"]}, {p:["core"],m:["abdos"]}, {p:["core"]}, {p:["core"],m:["cardio","abdos"]}, {p:["core"]} ],
  pilates: [ {p:["core"],m:["abdos"]}, {p:["hinge"],m:["fessiers"]}, {p:["core"],m:["dos"]}, {p:["core"],m:["abdos"]}, {p:["hinge","lunge"],m:["fessiers"]},
          {p:["core"],m:["abdos"]}, {p:["hinge"]}, {p:["core"]}, {p:["core"],m:["abdos"]}, {p:["hinge"]} ],
};
// fin de séance : gainage, mollets (et cardio) passent après les gros mouvements
const PATTERN_LATE = { core:2, calf:1 };

// avoid : exercices de la proposition précédente, fortement pénalisés pour que
// « Autre proposition » change vraiment. Le léger aléa départage les ex æquo.
function pickExosForSession(n, pool, avoid, typeId, scores){
  pool = pool || engineExos();
  avoid = avoid || new Set();
  const base = {};
  pool.forEach(e=>{
    let sc = (scores ? scores.get(e.id) : scoreExo(e)) + Math.random()*1.2 - (avoid.has(e.id)?6:0);
    base[e.id] = sc;
  });
  const chosen = [], used = new Set(), muscleN = {}, patN = {};
  // variété : même famille, même muscle principal ou même mouvement déjà présents
  const adj = (e, slotI)=>{
    const fams = chosen.filter(c=>exoFamily(c)===exoFamily(e)).length;
    let sc = base[e.id] - fams*4.5 - (muscleN[e.muscles[0]]||0)*2.2 - (patN[e.pattern]||0)*0.6;
    if(slotI<3 && e.muscles.length>=3) sc += 0.8;       // en tête : les exercices qui font travailler plusieurs muscles
    return sc;
  };
  const take = e=>{ chosen.push(e); used.add(e.id); muscleN[e.muscles[0]] = (muscleN[e.muscles[0]]||0)+1; patN[e.pattern] = (patN[e.pattern]||0)+1; };
  const plan = SESSION_PLANS[typeId] || SESSION_PLANS.full;
  const soon = typeof plannedSoonMuscles==="function" ? plannedSoonMuscles() : new Set();
  plan.forEach((slot, i)=>{
    if(chosen.length>=n) return;
    if(slot.m && slot.m.every(m=>soon.has(m))) return;   // muscles de la séance prévue demain : on les laisse reposer
    const cand = pool.filter(e=>!used.has(e.id) && (!slot.p || slot.p.includes(e.pattern)) && (!slot.m || slot.m.includes(e.muscles[0])));
    if(!cand.length) return;
    take(cand.reduce((b,x)=>adj(x,i)>adj(b,i)?x:b));
  });
  // plan épuisé ou matériel limité : les meilleurs restants, toujours en variant
  while(chosen.length<n){
    const rest = pool.filter(e=>!used.has(e.id));
    if(!rest.length) break;
    take(rest.reduce((b,x)=>adj(x,99)>adj(b,99)?x:b));
  }
  // ordre de la séance : gros mouvements d'abord, gainage et mollets à la fin
  // (Pilates : on garde l'alternance abdos / fessiers / dos du plan)
  if(typeId==="pilates") return chosen;
  return chosen.map((e,i)=>({ e, k:(PATTERN_LATE[e.pattern]||0)*100 + i })).sort((a,b)=>a.k-b.k).map(x=>x.e);
}

// Le moteur des propositions (séance du jour, « Autre proposition ») réfléchit comme la séance sur mesure :
// chaque exercice est noté (ta semaine, ta récupération, ton objectif, tes habitudes, la séance prévue
// demain), le plan de séance est tiré des dizaines de fois, chaque séance est notée en entier (équilibre
// poussée/tirage et genou/hanche, muscles déjà servis, doublons, changements de matériel, durée), et la
// meilleure est affinée exercice par exercice. Pilates : l'ordre du plan compte, un seul tirage.
const ENGINE_TRIES = 36;
function engineSpec(typeId){
  const zone = ["full","haut","bas","bras","push","pull","core"].includes(typeId) ? typeId : "full";
  return { kind:"renfo", zone, equip:"all", len:["court","moyen","long"].includes(S.goals.sessionLength) ? S.goals.sessionLength : "moyen" };
}
function engineSearch(n, pool, avoid, typeId){
  avoid = avoid || new Set();
  if(typeId==="pilates" || typeof tailorScore!=="function" || pool.length<=n) return { exos:pickExosForSession(n, pool, avoid, typeId), tries:1, refined:0, ms:0 };
  const t0 = performance.now(), spec = engineSpec(typeId), ctx = tailorContext(); ctx.avoid = avoid;
  const scores = new Map(pool.map(e=>[e.id, scoreExo(e)]));
  let best = null;
  for(let k=0; k<ENGINE_TRIES; k++){
    const exos = pickExosForSession(n, pool, avoid, typeId, scores), sc = tailorScore(spec, exos, ctx);
    if(!best || sc.v>best.s.v) best = { exos, s:sc };
  }
  const base = new Map(pool.map(e=>[e, scores.get(e.id) - (avoid.has(e.id) ? 6 : 0)]));
  const ref = tailorRefine(spec, pool, best, ctx, base);
  return { exos:tailorOrder(spec, ref.exos), tries:ENGINE_TRIES, refined:ref.tested, ms:Math.max(1, Math.round(performance.now() - t0)), spec, ctx };
}
// charge choisie dans la séance enregistrée (w) : elle remplace celle que l'app propose. Les répétitions suivent :
// même charge que la dernière fois, une de plus ; plus lourd, le bas de la fourchette ; plus léger, le milieu.
function fixLoad(exo, sug, w, dl){
  if(!(w>0) || !loadableTypeOf(exo) || sug.weight===w) return sug;
  const [last] = recentPerformances(exo.id, 1), [a, b] = sug.targetReps, done = last ? last.exo.sets.filter(s=>s.done) : [], lw = Math.max(0, ...done.map(s=>s.weight||0));
  const at = i=>(done[Math.min(i, done.length-1)]||{}).reps||a;
  const reps = dl || !lw ? sug.reps : sug.reps.map((_, i)=>w===lw ? Math.min(b+4, at(i)+1) : w>lw ? a : Math.round((a+b)/2));
  return Object.assign({}, sug, { weight:w, reps, note:dl ? sug.note : null, harder:null });
}
function sessionEntryFor(exo, setsN, pre, w){
  // semaine allégée : environ 40 % de séries en moins (3 → 2, 5 → 3), jamais moins de 2
  const dl = typeof deloadActive==="function" && deloadActive() && !isStretch(exo);
  const n0 = setsN || exo.sets, n = dl ? Math.max(2, Math.min(n0, Math.round(n0*.6))) : n0;
  const sug = fixLoad(exo, suggestForExo(exo, n, dl, pre), w, dl);
  const e = { exoId:exo.id, targetSets:n, targetReps:sug.targetReps, note:sug.note, sets:buildSetsFor(Object.assign({},exo,{sets:n}),sug) };
  if(kgType(exo) && sug.weight>0 && !(w>0)) e.pw = sug.weight;   // charge proposée (apprentissage du rythme)
  if(sug.harder) e.harder = sug.harder;
  if(dl) e.deload = true;
  return e;
}

// gainage : une séance légère, mais une vraie. Les abdos ont souvent déjà leur compte de la semaine, et chaque
// exercice tombait à 2 séries (10 min) : on monte jusqu'à la moitié de la durée choisie, 4 séries au plus.
function coreSets(exos, sets){
  const out = sets.slice(), goal = (SESSION_MIN[S.goals.sessionLength] || 40)*30/paceFactor();
  const sec = ()=>exos.reduce((t,e,i)=>t + out[i]*(40 + e.restSec), 0);
  while(sec()<goal){ const i = out.indexOf(Math.min(...out)); if(i<0 || out[i]>=4) break; out[i]++; }
  return out;
}

function generateEngineSession(typeId, avoid){
  typeId = typeId || "auto";
  let resolved = typeId, reason = null;
  if(typeId==="auto"){ const r = resolveAutoType(); resolved = r.type; reason = r.reason; }
  const n = sessionSize();
  const core = resolved==="core", found = engineSearch(core ? Math.min(n,6) : n, poolForType(resolved), avoid, resolved), exos = found.exos;
  const stim = stimTargets(exos);
  const session = {
    id: uid(), date: todayISO(), source:"engine", type:typeId, resolvedType:resolved, reason, stim:stim.length ? stimTargetsText(stim) : null,
    startedAt:null, completedAt:null,
    exos: entriesInOrder((sets=>exos.map((exo, i)=>[exo, sets[i]]))(core ? coreSets(exos, profileSets(exos)) : profileSets(exos))),
    tries:found.tries, refined:found.refined, cpuMs:found.ms
  };
  // la raison de chaque choix, comme pour la séance sur mesure
  if(found.ctx && typeof tailorWhy==="function"){ const used = new Set();
    session.exos.forEach((x, i)=>{ let w = tailorWhy(found.spec, exos[i], i, exos, found.ctx); if(used.has(w)) w = `Cible ${leMuscle(exos[i].muscles[0])}`; used.add(w); x.why = w; }); }
  if(S.settings.stretching) session.exos.push(...stretchBlock(session));
  return session;
}

// ---------- étirements (retour au calme) ----------
// 2 à 3 étirements en fin de séance (celles de l'app et les tiennes), pour les muscles qui viennent de travailler
// (réglage « Étirements en fin de séance » du Profil). Toujours placés après les exercices.
function stretchBlock(session){
  const pool = EXOS.filter(e=>isStretch(e) && !isExcluded(e.id));
  if(!pool.length) return [];
  const worked = focusMuscles(session), chosen = [];
  const take = e=>{ if(e && !chosen.includes(e) && chosen.length<3) chosen.push(e); };
  worked.forEach(m=>take(pool.find(e=>e.muscles[0]===m && !chosen.includes(e)) || pool.find(e=>e.muscles.includes(m) && !chosen.includes(e))));
  // séance de gainage ou peu de correspondances : mobilité du dos
  ["etir_chat_vache","etir_enfant","etir_ischios"].forEach(id=>{ if(chosen.length<2) take(pool.find(e=>e.id===id)); });
  return chosen.map(e=>sessionEntryFor(e));
}
function isStretchEntry(ex){ return isStretch(EXO_MAP[ex.exoId]); }
function mainExos(session){ return session.exos.filter(ex=>!isStretchEntry(ex)); }
// réglage modifié : la proposition du jour (pas encore commencée) est mise à jour tout de suite
function applyStretchSetting(){
  const d = S.draft;
  if(!d || d.startedAt || d.source!=="engine") return;
  d.exos = mainExos(d);
  if(S.settings.stretching) d.exos.push(...stretchBlock(d));
}

// Séance express (v4.0) : les jours sans envie, 3 exercices variés (tout le corps) × 2 séries,
// repos de 45 s au plus : une dizaine de minutes pour garder l'habitude (et la série de semaines).
function buildExpressSession(){
  let exos = pickExosForSession(3, poolForType("full"), undefined, "full");
  if(exos.length<3) exos = engineExos().filter(e=>!isStretch(e)).slice(0,3);
  return { id: uid(), date: todayISO(), source:"engine", type:"auto", resolvedType:"full", name:"Séance express", express:true,
    startedAt:null, completedAt:null, exos: entriesInOrder(exos.map(exo=>[exo, 2])) };
}
function buildCustomSession(entries, name){
  return {
    id: uid(), date: todayISO(), source:"custom", name: name||null, startedAt:null, completedAt:null,
    exos: entriesInOrder(entries.filter(e=>EXO_MAP[e.exoId]).map(e=>[EXO_MAP[e.exoId], e.sets, e.w]))
  };
}

// durée estimée : ~40 s d'effort par série + le repos prévu
function estimateMinutes(session){
  const sec = session.exos.reduce((t,ex)=>{
    const def = EXO_MAP[ex.exoId]; if(!def) return t;
    return t + ex.sets.length*(40+def.restSec);
  },0);
  // ton rythme réel (pauses, transitions) : la durée affichée suit tes dernières séances
  const k = typeof paceFactor==="function" ? paceFactor() : 1;
  return Math.max(5, Math.round(sec*k/60/5)*5);
}
function focusMuscles(session){
  const count = {};
  session.exos.forEach(ex=>{ const d=EXO_MAP[ex.exoId]; if(d && !isStretch(d)) count[d.muscles[0]]=(count[d.muscles[0]]||0)+ex.sets.length; });
  return Object.keys(count).sort((a,b)=>count[b]-count[a]);
}

function resolveExoRef(ref){
  if(ref.id && EXO_MAP[ref.id]) return EXO_MAP[ref.id];
  const target = normName(ref.nom||ref.name||ref.id||"");
  if(!target) return null;
  let found = EXOS.find(e=>normName(e.n)===target || normName(e.id)===target || (e.aka && normName(e.aka)===target));
  if(found) return found;
  found = EXOS.find(e=>normName(e.n).includes(target) || target.includes(normName(e.n)));
  return found||null;
}

// programme importé (fichier d'une IA, sauvegarde, ancienne version) : forme et tailles bornées. Un
// fichier mal formé ne doit ni planter l'app, ni la geler (« series » : 1 000 000 000), ni grossir le stockage.
function cleanImportedProgram(list){
  if(!Array.isArray(list)) return [];
  const txt = (v, n)=>typeof v==="string" || typeof v==="number" ? String(v).slice(0, n) : "";
  return list.filter(s=>s && typeof s==="object").slice(0, 20).map(s=>{
    const ex = Array.isArray(s.exercices) ? s.exercices : Array.isArray(s.exercises) ? s.exercises : [];
    return { nom:txt(s.nom!=null ? s.nom : s.name, 60), exercices:ex.filter(r=>r && typeof r==="object").slice(0, 20).map(r=>{
      const o = { nom:txt(r.nom!=null ? r.nom : r.name, 80) };
      if(r.id!=null) o.id = txt(r.id, 64);
      const n = parseInt(r.series!=null ? r.series : r.sets, 10); if(n>0) o.series = Math.min(10, n);
      if(typeof r.reps==="string") o.reps = r.reps.slice(0, 12); else if(isFinite(r.reps) && r.reps>0) o.reps = Math.min(100, Math.round(r.reps));
      const w = parseFloat(String(r.poids!=null ? r.poids : r.weight!=null ? r.weight : "").replace(",", ".")); if(isFinite(w) && w>0 && w<=500) o.poids = w;
      return o; }) };
  });
}
function buildSessionFromImported(prog){
  const warnings = [];
  const exos = [];
  (prog && Array.isArray(prog.exercices) ? prog.exercices : []).forEach(ref=>{
    const exo = resolveExoRef(ref);
    if(!exo){ warnings.push(`Exercice inconnu ignoré : « ${ref.nom||ref.id||"?"} »`); return; }
    const setsN = Math.min(10, Math.max(1, parseInt(ref.series, 10) || exo.sets || 3));
    let reps = [exo.repsMin, exo.repsMax];
    if(typeof ref.reps==="string" && ref.reps.includes("-")){
      const [a,b] = ref.reps.split("-").map(x=>parseInt(x,10));
      if(a>0 && b>=a && b<=100) reps=[a,b];
    } else if(typeof ref.reps==="number"){ reps=[ref.reps,ref.reps]; }
    const weight = ref.poids!=null ? ref.poids : null;
    const mid = Math.round((reps[0]+reps[1])/2);
    const sets = [];
    for(let i=0;i<setsN;i++) sets.push({reps:mid,weight,done:false,rpe:null});
    exos.push({ exoId:exo.id, targetSets:setsN, targetReps:reps, note:null, sets });
  });
  return { id:uid(), date:todayISO(), source:"imported", startedAt:null, completedAt:null,
    name: (prog && prog.nom)||null, exos, warnings };
}

function getOrCreateDraft(){
  // une séance démarrée reste active même si minuit passe pendant l'entraînement
  // une séance importée n'arrive jamais d'elle-même : seulement si on vient de la choisir (useImported)
  if(S.draft && (S.draft.startedAt || S.draft.date===todayISO() && (S.draft.source!=="imported" || S.draft.pick))) return S.draft;
  S.draft = generateEngineSession();
  save();
  return S.draft;
}

// typeId : type de séance voulu ; sans typeId on garde le type actuel et on varie les exercices
function regenerateDraft(typeId){
  const prev = S.draft;
  const avoid = !typeId && prev ? new Set(prev.exos.map(e=>e.exoId)) : null;
  S.draft = generateEngineSession(typeId || (prev&&prev.type) || "auto", avoid);
  save();
  return S.draft;
}

// ---------- export / import IA externe ----------
function buildExportPrompt(){
  const eq = S.equipment;
  const ownedList = EQUIP_TYPES.filter(e=>e.always||eq.owned[e.id]).map(e=>{
    if(e.loadable && (eq.weights[e.id]||[]).length) return `${e.n} (${eq.weights[e.id].join(", ")} ${e.unit})`;
    return e.n;
  });
  const emphasisLines = Object.entries(S.goals.emphasis).filter(([,v])=>v!=="normal")
    .map(([m,v])=>`${MUSCLE_MAP[m]?.n||m} : ${v==="prioriser"?"à prioriser":"à éviter/limiter"}`);
  const excluded = S.prefs.excluded.map(id=>EXO_MAP[id]?.n).filter(Boolean);
  const included = S.prefs.included.map(id=>EXO_MAP[id]?.n).filter(Boolean);
  const recent = S.sessions.slice(-8).map(s=>{
    const lines = s.exos.map(ex=>{
      const def = EXO_MAP[ex.exoId]; if(!def) return null;
      const done = ex.sets.filter(st=>st.done);
      if(!done.length) return null;
      const detail = done.map(st=>`${st.reps||"?"}x${st.weight!=null?st.weight+"kg":"pdc"}`).join(", ");
      return `  - ${def.n} : ${detail}`;
    }).filter(Boolean).join("\n");
    return `${fmtDate(s.date)}${s.durationSec?" ("+Math.round(s.durationSec/60)+" min)":""}\n${lines}`;
  }).join("\n");

  return `Voici mon profil d'entraînement (app ASCEN). Peux-tu me proposer un programme de musculation adapté ?

MATÉRIEL DISPONIBLE :
${ownedList.map(x=>"- "+x).join("\n")||"- (aucun renseigné)"}

OBJECTIF PRINCIPAL : ${S.goals.overall}
FRÉQUENCE VISÉE : ${S.goals.daysPerWeek} séances / semaine
${emphasisLines.length? "GROUPES MUSCULAIRES CIBLÉS :\n"+emphasisLines.map(x=>"- "+x).join("\n") : ""}
${excluded.length? "EXERCICES EXCLUS (blessure, préférence) :\n"+excluded.map(x=>"- "+x).join("\n") : ""}
${included.length? "EXERCICES À PRIVILÉGIER :\n"+included.map(x=>"- "+x).join("\n") : ""}

HISTORIQUE RÉCENT :
${recent||"(aucune séance enregistrée pour l'instant)"}

RÉPONSE ATTENDUE : réponds UNIQUEMENT avec un fichier JSON respectant exactement ce format (les noms d'exercices doivent être en français, proches de la terminologie usuelle) :
{
  "sessions": [
    { "nom": "Séance 1", "exercices": [
      { "nom": "Squat barre", "series": 4, "reps": "6-8", "poids": 60 },
      { "nom": "Développé couché haltères", "series": 3, "reps": "8-12" }
    ] }
  ]
}
Le champ "poids" est facultatif (ASCEN peut le calculer automatiquement). Propose entre 2 et 4 séances.`;
}

function importProgramJSON(text){
  let data;
  try{ data = parseUntrusted(text); }catch(e){ return { ok:false, error:"Ce fichier n'est pas un programme valide. Demande à l'IA de respecter le format indiqué." }; }
  const sessions = cleanImportedProgram(data && typeof data==="object" ? (Array.isArray(data) ? data : data.sessions) : null);
  if(!sessions.length){
    return { ok:false, error:"Ce fichier n'est pas un programme valide. Demande à l'IA de respecter le format indiqué." };
  }
  const warnings = [];
  sessions.forEach(s=>{
    const built = buildSessionFromImported(s);
    if(built.warnings) warnings.push(...built.warnings);
  });
  S.importedProgram = sessions;
  useImported(0);
  return { ok:true, count:sessions.length, warnings };
}
// une séance du programme importé, choisie pour aujourd'hui : elle passe en tête (retirée une fois faite)
function useImported(i){
  const p = S.importedProgram, [x] = p.splice(i, 1); if(!x) return; p.unshift(x);
  if(!(S.draft && S.draft.startedAt)){ S.draft = buildSessionFromImported(x); S.draft.pick = true; S.settings.todayTab = "proposal"; }
  save();
}

// « Compléter avec l'app » : ajoute des exercices à une séance composée à la main,
// en visant les muscles et les mouvements que la séance ne couvre pas encore.
function suggestComplement(existingIds, n){
  const have = existingIds.map(id=>EXO_MAP[id]).filter(Boolean);
  const coveredMuscles = new Set(have.map(e=>e.muscles[0]));
  // muscles qui travaillent déjà en renfort (les triceps au développé couché) : un complément les évite aussi
  const helped = new Set(have.flatMap(e=>e.muscles.slice(1)));
  const coveredPatterns = new Set(have.map(e=>e.pattern));
  const fams = new Set(have.map(exoFamily));
  const pool = engineExos().filter(e=>!existingIds.includes(e.id));
  const jitter = {}; pool.forEach(e=>jitter[e.id]=Math.random()*1.2);
  const out = [];
  while(out.length<n && pool.length){
    let best=null, bestScore=-Infinity;
    pool.forEach(e=>{
      if(out.includes(e)) return;
      const sc = scoreExo(e) + jitter[e.id] - (coveredMuscles.has(e.muscles[0])?5:0) - (helped.has(e.muscles[0])?1.5:0) - (coveredPatterns.has(e.pattern)?2:0) - (fams.has(exoFamily(e))?3:0);
      if(sc>bestScore){ bestScore=sc; best=e; }
    });
    if(!best) break;
    out.push(best);
    coveredMuscles.add(best.muscles[0]); best.muscles.slice(1).forEach(m=>helped.add(m)); coveredPatterns.add(best.pattern); fams.add(exoFamily(best));
  }
  return out;
}
