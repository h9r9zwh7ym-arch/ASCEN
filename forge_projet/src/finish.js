// ================= FINIR LA SEMAINE =================
// Les cercles de muscles encore ouverts (weekStats) : ce qu'il faut pour les fermer, avec tes favoris et ce que tu fais
// souvent. Proposé dans « Modifier », de deux façons : dans la séance du jour, ou une séance à part.
const FIN_ADD = 3, FIN_MIN = 15, FIN_SETS = 5;   // ajouts à une séance : 3 exercices et 15 min au plus ; séries d'un même exercice

// bien travaillé en principal hier ou aujourd'hui (4 séries ou plus) : il récupère. Une ou deux séries ne l'écartent pas,
// et avoir seulement aidé un autre muscle ne compte pas.
const FIN_REST = 4;
function finTired(){
  return memo("finTired"+todayISO(), ()=>{
    const from = addDaysISO(todayISO(), -1), n = {};
    for(let i=S.sessions.length-1; i>=0 && S.sessions[i].date>=from; i--) S.sessions[i].exos.forEach(ex=>{ const d = EXO_MAP[ex.exoId]; if(d && !isStretch(d)) n[d.muscles[0]] = (n[d.muscles[0]]||0) + ex.sets.filter(s=>s.done).length; });
    return new Set(Object.keys(n).filter(m=>n[m]>=FIN_REST));
  });
}
// ce qu'une série donne à chaque muscle : le même calcul que l'anneau (muscleSets)
const finGive = (d, m)=>{ const k = d.muscles.indexOf(m); return k<0 || isStretch(d) ? 0 : goalValue(d)*(k ? .5 : 1); };
// Où en sera chaque muscle dimanche, avec la séance `base` ([{ exoId, sets }]) et celles prévues d'ici là.
// tplId : la séance que `base` remplace ; si c'est la prochaine prévue, faite en avance, elle ne compte pas deux fois.
// noPlan : sans compter les séances prévues
function finState(base, tplId, noPlan){
  const have = {}, need = {}, mine = weekStats().mine, today = todayISO(), put = l=>l.forEach(e=>{ const d = EXO_MAP[e.exoId]; if(d) d.muscles.forEach(m=>{ if(m in have) have[m] += e.sets*finGive(d, m); }); });
  mine.forEach(z=>{ have[z.id] = z.sets; need[z.id] = z.need; });
  put(base);
  let early = !!tplId && (plannedTemplate(today)||{}).id!==tplId;
  if(!noPlan) weekPlannedDays().forEach(iso=>{ if(iso===today) return; const t = plannedTemplate(iso); if(early && t.id===tplId){ early = false; return; } put(t.exos); });
  return { have, need, mine };
}
// favoris d'abord, puis ce que tu fais le plus ; ce que tu sautes ou remplaces souvent passe en dernier
function finScore(d, n, open){
  const h = exoHabits()[d.id], tired = finTired();
  return (isIncluded(d.id) ? 5 : 0) + Math.min(4, (h ? h.done : 0)*.5) + Math.min(0, exoAffinity(d.id))*2 + goalValue(d)*2 - Math.max(0, n-4)
    + d.muscles.slice(1).reduce((t, m)=>t + (open.has(m) ? 1.5 : 0) - (tired.has(m) ? .5 : 0), 0) + (S.goals.level==="debutant" && d.level===1 ? 1 : 0);
}
// base : la séance à compléter ; sans elle, une séance à part. Rend { list:[{ exoId, sets, more, fin }], muscles, min } ou null.
// more : séries en plus sur un exercice déjà dans la séance ; fin : le muscle visé
function finPlan(base, tplId){
  if(!finOn() || !S.sessions.length || deloadActive()) return null;
  const alone = !base, cur = base||[], { have, need, mine } = finState(cur, tplId), tired = finTired(), emph = S.goals.emphasis||{};
  const pool = engineExos(), used = new Set(cur.map(e=>e.exoId)), fams = new Set(cur.map(e=>EXO_MAP[e.exoId]).filter(Boolean).map(exoFamily));
  const max = alone ? sessionSize() : FIN_ADD, cap = alone ? Infinity : FIN_MIN, list = [], muscles = [], none = new Set(tired); let min = 0;
  // l'anneau arrondit à la demi-série : à moins d'un quart du compte, il est fermé
  const gap = m=>need[m]-have[m] > .25 ? need[m]-have[m] : 0;
  while(list.length<max){
    const open = new Set(mine.map(z=>z.id).filter(m=>gap(m)>0));
    // tes priorités, puis les cercles les plus près d'être fermés
    const m = [...open].filter(x=>!none.has(x)).sort((a, b)=>(emph[b]==="prioriser")-(emph[a]==="prioriser") || gap(a)-gap(b))[0];
    if(!m) break;
    const sets = d=>Math.ceil(gap(m)/finGive(d, m)-1e-6);
    const own = cur.find(e=>{ const d = EXO_MAP[e.exoId]; return d && d.muscles[0]===m && finGive(d, m)>0 && sets(d)<=2 && e.sets+sets(d)<=FIN_SETS+1 && !list.some(x=>x.exoId===e.exoId); });
    let d = own && EXO_MAP[own.exoId], n = d && sets(d);
    if(!d){
      let best = -Infinity;
      pool.forEach(e=>{ if(e.muscles[0]!==m || used.has(e.id) || !finGive(e, m)) return; const k = sets(e), sc = finScore(e, k, open) - (fams.has(exoFamily(e)) ? 3 : 0); if(sc>best){ best = sc; d = e; n = Math.max(2, Math.min(FIN_SETS, k)); } });
      if(!d){ none.add(m); continue; }
    }
    const t = n*(40+d.restSec)*paceFactor()/60;
    if(list.length && min+t>cap){ none.add(m); continue; }
    min += t; used.add(d.id); fams.add(exoFamily(d));
    d.muscles.forEach(x=>{ if(x in have) have[x] += n*finGive(d, x); });
    list.push({ exoId:d.id, sets:n, more:!!own, fin:m }); if(!muscles.includes(m)) muscles.push(m);
  }
  if(!list.length) return null;
  // comme dans une séance de l'app : gainage et mollets à la fin
  const late = x=>PATTERN_LATE[EXO_MAP[x.exoId].pattern]||0;
  return { list:list.map((x, i)=>[x, i]).sort((a, b)=>late(a[0])-late(b[0]) || a[1]-b[1]).map(x=>x[0]), muscles, min:Math.max(1, Math.round(min)) };
}
const finWhy = m=>`pour ${leMuscle(m)}`;
// la ligne d'un ajout dans l'éditeur : ce qu'il finit
const finTxt = x=>x.fin ? `${nb(x.sets, "série")}, ${finWhy(x.fin)}` : x.finN>0 && x.sets>x.finN ? `${nb(x.sets, "série")}, dont ${x.finN} ${finWhy(x.finM)}` : "";
// un cercle encore ouvert que l'app ne propose pas : dire pourquoi (il récupère, ou une séance prévue s'en charge)
// others : d'autres muscles sont proposés ; sinon, une semaine simplement déjà prévue ne mérite pas de remarque
function finNote(base, tplId, others){
  if(!finOn() || !S.sessions.length || deloadActive()) return "";
  const all = finState(base||[], tplId), now = finState(base||[], tplId, true), tired = finTired(), open = (st, m)=>st.need[m]-st.have[m]>.25, ids = all.mine.map(z=>z.id);
  const rest = ids.filter(m=>open(all, m) && tired.has(m)), plan = others ? ids.filter(m=>open(now, m) && !open(all, m)) : [], out = [];
  if(rest.length) out.push(rest.length>3 ? `Pour finir la semaine, ${rest.length} muscles récupèrent encore.` : `Pour finir la semaine : ${listFr(rest.map(leMuscle))} ${rest.length>1 || rest[0]!=="dos" ? "récupèrent" : "récupère"} encore.`);
  if(plan.length) out.push(`Déjà au programme d'ici dimanche : ${plan.length>3 ? `${plan.length} muscles` : listFr(plan.map(leMuscle))}.`);
  return out.join(" ");
}
// les deux choix, dans « Modifier » (et « Ajuster » pour la séance proposée) ; rien s'il ne manque rien
function finRowsHTML(base, tplId){
  const add = base.length ? finPlan(base, tplId) : null, solo = finPlan(null);
  if(!add){ const n = base.length ? finNote(base, tplId) : ""; return n ? `<div class="te-sec">Pour finir la semaine</div><p class="te-hint fin-note">${esc(n)}</p>` : ""; }
  const note = finNote(base, tplId, true), row = (a, ic, t, s)=>`<button class="row tap" data-a="${a}">${ic}<span class="grow"><span class="t">${t}</span><span class="s">${esc(s)}</span></span></button>`;
  return `<div class="te-sec">Pour finir la semaine</div><div class="group fin-rows">
    ${row("finAdd", sfIcon("sparkles", "orange"), "Ajouter à ma séance", `${capFr(listFr(add.muscles.map(mName)))}, +${add.min}\u00a0min`)}
    ${solo ? row("finSession", sfIcon("stopwatch", "green"), "Faire une séance à part", `${nb(solo.list.length, "exercice")}, ${tplMinutes({ exos:solo.list })}\u00a0min`) : ""}</div>${note ? `<p class="te-hint fin-note">${esc(note)}</p>` : ""}`;
}
const draftBase = draft=>draft.exos.map(e=>({ exoId:e.exoId, sets:e.sets.length }));

Object.assign(ACT, {
  finAdd(){
    const ed = qs("#tplEdBody") && tplEdit, exos = ed ? ed.exos : S.draft.exos, p = finPlan(ed ? ed.exos : draftBase(S.draft), ed ? ed.tplId : null); if(!p) return;
    p.list.forEach(x=>{
      const d = EXO_MAP[x.exoId], old = x.more && exos.find(e=>e.exoId===x.exoId), cool = exos.findIndex(isStretchEntry), at = cool<0 ? exos.length : cool;
      if(ed){
        if(old) Object.assign(old, { sets:old.sets+x.sets, finN:(old.finN||0)+x.sets, finM:x.fin, fresh:true });
        else exos.splice(at, 0, { exoId:x.exoId, sets:x.sets, fin:x.fin, fresh:true });
      }
      else if(old){ const s = old.sets[old.sets.length-1]; for(let k=0; k<x.sets; k++) old.sets.push({ ...s }); old.targetSets = old.sets.length; }
      else { const e = entryAt(exos, d, at, x.sets); e.why = capFr(finWhy(x.fin)); exos.splice(at, 0, e); freshIds.add(d.id); }
    });
    sfx("open");
    if(ed){ ed.dirty = true; refreshTplEditor(); } else { save(); renderView("today"); }
  },
  // la séance à part s'ouvre dans l'éditeur : rien n'est remplacé avant « Enregistrer », « Annuler » revient en arrière
  finSession(){
    const p = finPlan(null); if(!p) return;
    const prev = qs("#tplEdBody") && tplEdit ? tplEdit : null;
    openTplEditor(null, { today:true, n:"Fin de semaine", exos:p.list.map(x=>({ exoId:x.exoId, sets:x.sets, fin:x.fin })), finish:true });
    tplEdit.dirty = false; tplEdit.prev = prev; sfx("open");
  },
});
