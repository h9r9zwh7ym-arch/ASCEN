// ================= REWIND : le bilan animé (mois / année) =================
// On rembobine la période, puis une phrase dit ce qu'elle a été, et quelques écrans la racontent. Rien n'est figé :
// le ton (premier mois, plus gros mois, reprise, mois calme…) décide de la phrase et de la musique ; chaque écran
// donne une note à ce qu'il a à montrer, les plus marquants sont gardés (2 à 8 selon le nombre de séances), le plus
// fort passe en dernier. « Revoir » en montre d'autres. La couleur dit de quoi on parle, comme les anneaux : orange
// les séances, violet le temps, turquoise les muscles et la force.
// Toucher à droite pour avancer, à gauche pour revenir, maintenir pour mettre en pause, glisser vers le bas pour fermer.
let rw = null;

// ---------- données ----------
// la période, et la précédente ramenée au même nombre de jours quand celle-ci est encore en cours
function rwSpan(kind, key){
  const from = kind==="year" ? key+"-01-01" : key+"-01", last = kind==="year" ? key+"-12-31" : addDaysISO(recapNextKey("month", key)+"-01", -1), t = todayISO();
  return { from, last, to: t<last ? t : last, live: t>=from && t<last };
}
function rewindData(kind, key){
  const st = recapStats(kind, key), sp = rwSpan(kind, key), pk = recapPrevKey(kind, key);
  const list = S.sessions.filter(s=>s.date.startsWith(key)), before = S.sessions.filter(s=>s.date<sp.from);
  const tail = kind==="year" ? 5 : 8, prev = before.filter(s=>s.date.startsWith(pk) && (!sp.live || s.date.slice(tail)<=sp.to.slice(tail)));
  const sets = {}, wd = [0,0,0,0,0,0,0], hours = [];
  list.forEach(s=>{
    wd[parseISO(s.date).getDay()]++;
    if(startHour(s)!=null){ const d = new Date(s.startedAt); hours.push({ h:d.getHours()+d.getMinutes()/60, d:parseISO(s.date).getDay() }); }
    s.exos.forEach(ex=>{ const c = ex.sets.filter(x=>x.done).length, def = EXO_MAP[ex.exoId]; if(c && def && !isStretch(def)) sets[ex.exoId] = (sets[ex.exoId]||0)+c; });
  });
  const top = Object.keys(sets).sort((a, b)=>sets[b]-sets[a]).map(id=>({ def:EXO_MAP[id], n:sets[id] }));
  // meilleurs records de la période : plus forte charge par exercice
  const prs = {};
  list.forEach(s=>s.exos.forEach(ex=>ex.sets.forEach(x=>{ if(!x.pr) return; const d = EXO_MAP[ex.exoId]; if(!d) return;
    const cur = prs[ex.exoId]; if(!cur || (x.weight||0)>(cur.weight||0) || ((x.weight||0)===(cur.weight||0) && x.reps>cur.reps)) prs[ex.exoId] = { def:d, weight:x.weight, reps:x.reps }; })));
  // un trophée n'apparaît qu'une fois, à son meilleur palier de la période
  const best = {};
  Object.keys(S.medals||{}).forEach(id=>{ const m = MEDAL_MAP[id]; if(m) Object.entries(S.medals[id].d||{}).forEach(([k, iso])=>{ if(iso && localISO(new Date(iso)).startsWith(key) && (!best[id] || +k>best[id].tier)) best[id] = { m, tier:+k }; }); });
  const medalList = Object.values(best).sort((a, b)=>(b.m.secret ? 9 : b.tier)-(a.m.secret ? 9 : a.tier));
  return Object.assign(st, sp, { kind, key, list, before, prev, top, hours, wd, prs:Object.values(prs).sort((a, b)=>(b.weight||0)-(a.weight||0)), medalList });
}
function tonnageCompare(kg){
  const refs = [[6000,"éléphant","éléphants"],[1200,"voiture","voitures"],[300,"piano à queue","pianos à queue"],[80,"machine à laver","machines à laver"]];
  const r = refs.find(([w])=>kg>=w*1.5) || refs[refs.length-1], n = Math.max(1, Math.round(kg/r[0]));
  return n>=2 ? `${fmtNum(n)} ${r[2]}` : `un ${r[1]}`;
}

// ---------- le ton : ce que la période a été, en une phrase ----------
function rwTone(d){
  const n = d.n, p = d.prev.length;
  if(!d.before.length) return "debut";
  if(!d.before.some(s=>s.date.startsWith(recapPrevKey(d.kind, d.key)))) return "retour";
  const len = d.kind==="year" ? 4 : 7, per = {}; d.before.forEach(s=>{ const k = s.date.slice(0, len); per[k] = (per[k]||0)+1; });
  const all = Object.values(per); d.bestBefore = Math.max(...all);
  if(all.length>=(d.kind==="year" ? 1 : 2) && n>d.bestBefore) return "sommet";
  return !p || n>=p*1.2 ? "hausse" : n<=p*.8 ? "calme" : "regulier";
}
// la musique : l'année a la sienne ; un mois calme, ou régulier sans atteindre l'objectif, a la plus douce
function rwMood(d, tone){ return d.kind==="year" ? "annee" : !d.n || tone==="calme" || (tone==="regulier" && d.n<3*(S.goals.daysPerWeek||3)) ? "doux" : "elan"; }
function rwHeadline(d, tone){
  const y = d.kind==="year", pn = y ? String(+d.key-1) : MOIS_LONG[parseISO(recapPrevKey("month", d.key)+"-01").getMonth()];
  const day = iso=>{ const x = parseISO(iso); return `${x.getDate()===1 ? "1er" : x.getDate()}\u00a0${MOIS_LONG[x.getMonth()]}`; }, p = d.prev.length;
  const vs = d.n===p ? `${nb(d.n, "séance")}, comme en ${pn}.` : p ? `${nb(d.n, "séance")}, contre ${p} en ${pn}${d.live ? " à la même date" : ""}.` : `${nb(d.n, "séance")}.`;
  if(tone==="debut") return [`Tout a commencé le ${day(d.list[0].date)}.`, d.n>1 ? `${nb(d.n, "séance")} depuis ta toute première.` : "Ta toute première séance."];
  if(tone==="retour"){ const w = Math.floor(daysBetween(d.before[d.before.length-1].date, d.list[0].date)/7); return ["Tu as repris.", `${nb(d.n, "séance")} après ${w} semaines de pause.`]; }
  if(tone==="sommet") return [y ? "Ta plus grosse année." : "Ton plus gros mois.", `${nb(d.n, "séance")}. Ton record était de ${d.bestBefore}.`];
  if(tone==="hausse") return ["Tu as accéléré.", vs];
  if(tone==="calme") return [y ? "Une année plus calme." : "Un mois plus calme.", vs];
  return ["Tu as tenu le rythme.", vs];
}

// ---------- briques des écrans ----------
// un nombre qui défile, à la taille de l'écran ; k : comment l'écrire
const RW_FMT = { n:v=>fmtNum(v), d:v=>fmtDec(v), h:v=>fmtHours(v), p:v=>`+${fmtNum(v)}` };
function rwNum(v, unit, k, cls){ k = k||"n"; const t = k==="h" && v>=3600 ? `${Math.floor(v/3600)} h 00` : RW_FMT[k](v), u = unit||"", side = u.length<=4; // unité courte à côté du nombre, mot en dessous ; les minutes gardent leur place pendant que ça défile
  return `<div class="rw-num ${cls||""}" style="--n:${(t.length+(u && side ? u.length*.28+.2 : 0)).toFixed(2)}"><span data-to="${v}" data-k="${k}">${RW_FMT[k](0)}</span>${u ? `<small class="${side ? "" : "w"}">${u}</small>` : ""}</div>`; }
const rwWords = (t, d)=>t.split(" ").map((w, i)=>`<span class="rw-w"><i style="--d:${(d+i*.08).toFixed(2)}s">${esc(w)}</i></span>`).join(" ");
const rwName = def=>esc(def.n.replace(/\s*\([^)]*\)/g, ""));
const rwUp = (d, cls, html)=>`<div class="${cls} r" style="--d:${(+d).toFixed(2)}s">${html}</div>`;
const rwDay = iso=>{ const x = parseISO(iso); return `${x.getDate()===1 ? "1er" : x.getDate()} ${MOIS[x.getMonth()]}`; };
const rwSet = x=>x.weight && kgType(x.def) ? `${x.reps} × ${fmtLoad(x.def, x.weight)}` : `${x.reps}${repU(x.def)}`;
// hasard reproductible : le même bilan se déroule pareil à chaque ouverture ; « Revoir » change la donne
function rwRand(str){ let h = 2166136261; for(let i=0;i<str.length;i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return ()=>{ h ^= h<<13; h ^= h>>>17; h ^= h<<5; return (h>>>0)/4294967296; }; }

// ---------- les écrans possibles ----------
// d → null (rien à montrer), ou { s : note, c : couleur, w : durée voulue (s), html, top : peut finir le bilan en beauté }
const RW_SCENES = {
  temps(d){
    if(d.dur<1800) return null;
    const h = d.dur/3600, y = d.kind==="year", step = [1, 2, 5, 10, 20, 50].find(s=>h/s<=9) || 100, lvl = 34+44*Math.min(1, h/(y ? 120 : 14)), m = Math.round(d.dur/5400), f = Math.round(d.dur/7200);
    const ticks = Array.from({ length:Math.floor(h/step) }, (_, i)=>`<i style="bottom:${((i+1)*step/h*100).toFixed(1)}%;--d:${(.5+i*.1).toFixed(2)}s"><small>${(i+1)*step} h</small></i>`).join("");
    return { s:50+Math.min(12, h), c:"violet", w:5.2, html:`<div class="rw-level" style="--h:${lvl.toFixed(0)}%"><b></b>${ticks}</div>
      ${rwUp(.1, "rw-label", "Temps d'entraînement")}${rwNum(d.dur, "", "h")}
      ${m>=2 ? rwUp(1.5, "rw-note", d.r()<.5 || f<2 ? `La durée de ${m} matchs de foot.` : `La durée de ${f} longs films.`) : ""}` };
  },
  tonnage(d){
    if(d.volume<300) return null;
    const p = Math.max(2, Math.min(6, Math.round(Math.log10(d.volume)*1.25))), side = Array.from({ length:p }, (_, k)=>`<i style="--k:${k};--s:${1-k*.12}"></i>`).join("");
    return { s:d.volume>=1500 ? 54 : 34, c:"ink", w:5.2, cls:"mid", html:`<div class="rw-bell" aria-hidden="true"><span class="l">${side}</span><span class="g">${side}</span></div>
      ${rwUp(.1, "rw-label", "Tu as soulevé")}${rwNum(Math.round(d.volume), "kg")}${rwUp(1.5, "rw-note", `Autant que ${tonnageCompare(d.volume)}.`)}` };
  },
  force(d){
    const pts = []; for(let w = weekKey(d.from); w<=d.to; w = addDaysISO(w, 7)){ const e = addDaysISO(w, 6), at = e>d.to ? d.to : e, v = strengthAt(at); if(v) pts.push([at, v.index]); }
    const a0 = strengthAt(addDaysISO(d.from, -1)); if(a0) pts.unshift([d.from, a0.index]);
    if(pts.length<3) return null;
    const a = pts[0][1], b = pts[pts.length-1][1], g = Math.round((b/a-1)*100); if(g<2) return null;
    const lo = Math.min(...pts.map(p=>p[1])), hi = Math.max(...pts.map(p=>p[1])), X = i=>(i/(pts.length-1)*100).toFixed(2), Y = v=>(46-(v-lo)/Math.max(1, hi-lo)*40).toFixed(2);
    const line = pts.map((p, i)=>`${i ? "L" : "M"}${X(i)} ${Y(p[1])}`).join("");
    return { s:62+Math.min(28, g*2.5), top:1, c:"teal", w:5.4, html:`${rwUp(.1, "rw-label", "Ta force")}${rwNum(g, "%", "p")}
      ${rwUp(1.4, "rw-note", d.kind==="year" ? "Gagnés cette année." : `Gagnés en ${MOIS_LONG[parseISO(d.from).getMonth()]}.`)}
      <div class="rw-curve"><svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path class="a" d="${line}V60H0Z"/><path class="l" d="${line}" pathLength="1"/></svg><b style="top:${(Y(b)/60*100).toFixed(1)}%"></b></div>` };
  },
  progres(d){
    let best = null;
    d.top.slice(0, 14).forEach(({ def })=>{
      const pts = exoSeries(def.id).pts.filter(p=>p.s.date<=d.to), i = pts.findIndex(p=>p.s.date>=d.from); if(i<0 || pts.length-i<3) return;
      const a = pts[i].top, b = topSet(def, pts.slice(-3).map(p=>p.top)), kg = kgType(def), v = x=>kg && x.weight ? x.weight*(1+(x.reps||0)/30) : x.reps||0, q = v(a) ? v(b)/v(a) : 0, g = setGain(def, a, b);
      if(g && g.d>0 && q>=1.05 && (!best || q>best.q)) best = { def, a, b, q, w:kg && b.weight!==a.weight };
    });
    if(!best) return null;
    const u = best.w ? "kg" : repU(best.def).trim(), v = x=>best.w ? round1(x.weight||0) : x.reps||0;
    return { s:62+Math.min(26, (best.q-1)*70), top:1, c:"teal", w:5.6, cls:"mid", html:`${rwUp(.1, "rw-label", "Ta plus belle progression")}
      ${rwUp(.25, "rw-fig", exoAnimSVG(best.def))}${rwUp(.4, "rw-name", rwName(best.def))}
      <div class="rw-ft">${rwUp(.7, "rw-from", `${fmtDec(v(best.a))}`)}${rwUp(.9, "rw-arr", `<svg viewBox="0 0 40 16"><path d="M1 8h36M30 1l7 7-7 7"/></svg>`)}${rwNum(v(best.b), u, "d", "to")}</div>` };
  },
  record(d){
    const n = sessionsPRs(d.list); if(!n || !d.prs.length) return null;
    return { s:56+Math.min(26, n*5), top:1, c:"orange", w:5.4, html:`${rwNum(n, n>1 ? "records" : "record", "n", "sm")}
      <div class="rw-rows">${d.prs.slice(0, 4).map((p, i)=>rwUp(.5+i*.14, "rw-row", `<span class="rw-pic">${exoPicto(p.def)}</span><span class="t">${rwName(p.def)}</span><b>${rwSet(p)}</b>`)).join("")}</div>` };
  },
  devine(d){
    const t = d.top; if(!t.length || d.n<2) return null;
    if(t.length<3 || t[0].n===t[1].n) return { s:52, c:"ink", w:5.2, cls:"mid", html:`${rwUp(.1, "rw-label", "Ton exercice du moment")}${rwUp(.25, "rw-fig", exoAnimSVG(t[0].def))}${rwUp(.45, "rw-name", rwName(t[0].def))}${rwUp(.6, "rw-note", `${nb(t[0].n, "série")}.`)}` };
    const o = t.slice(0, 3).map(x=>({ x, k:d.r() })).sort((a, b)=>a.k-b.k).map(o=>o.x);
    return { s:72, c:"ink", w:8.4, guess:1, html:`${rwUp(.1, "rw-ask", "Quel exercice as-tu fait le plus ?")}
      <div class="rw-opts">${o.map((x, i)=>`<button class="rw-opt r${x===t[0] ? " ok" : ""}" data-a="rwGuess" style="--d:${(.35+i*.12).toFixed(2)}s"><span class="rw-pic">${exoPicto(x.def)}</span><span class="t">${rwName(x.def)}</span><b>${nb(x.n, "série")}</b></button>`).join("")}</div>` };
  },
  muscles(d){
    const z = muscleSets(d.from, d.to).filter(x=>x.sets>=1).sort((a, b)=>b.sets-a.sets); if(z.length<3) return null;
    const lv = {}; z.forEach(x=>{ lv[x.id] = .3+.7*x.sets/z[0].sets; });
    return { s:55, c:"teal", w:5.4, cls:"mid", html:`${rwUp(.1, "rw-label", "Les plus travaillés")}<div class="rw-body">${muscleMapSVG(lv, null, { mono:true, caps:false, label:"Muscles travaillés" })}</div>
      <div class="rw-tri">${z.slice(0, 3).map((x, i)=>rwUp(.9+i*.14, "", `<b>${esc(x.n)}</b><small>${fmtDec(x.sets)} séries</small>`)).join("")}</div>` };
  },
  cercles(d){
    const ks = []; for(let w = weekKey(d.from); w<=d.to; w = addDaysISO(w, 7)) if(w>=d.from || d.kind==="year") ks.push(w);
    const st = ks.map(k=>weekStats(k)), full = st.filter(s=>s.n && weekPct(s)>=100).length; if(!full) return null;
    const y = d.kind==="year";
    return { s:60+24*full/ks.length, top:1, c:"ink", w:5.6, html:`${rwNum(full, full>1 ? "semaines" : "semaine", "n", "sm")}${rwUp(.4, "rw-note", "avec tes trois cercles fermés.")}
      <div class="rw-wks${y ? " y" : ""}${!y && ks.length>4 ? " five" : ""}">${st.map((s, i)=>`<span class="${s.n && weekPct(s)>=100 ? "ok" : ""}" style="--d:${(.5+i*(y ? .025 : .16)).toFixed(2)}s">${ringMini(s)}</span>`).join("")}</div>` };
  },
  horloge(d){
    const H = d.hours; if(H.length<4) return null;
    const near = (a, b)=>Math.min(Math.abs(a-b), 24-Math.abs(a-b)), n = c=>H.filter(x=>near(x.h, c)<=1).length, c = H.map(x=>x.h).sort((a, b)=>n(b)-n(a))[0], on = H.filter(x=>near(x.h, c)<=1), share = on.length/H.length;
    const base = on.map(x=>x.h).sort((a, b)=>a-b)[on.length>>1], hr = Math.round(base)%24, best = d.wd.indexOf(Math.max(...d.wd)), P = (h, r)=>{ const a = h/24*TAU-Math.PI/2; return [(r*Math.cos(a)).toFixed(1), (r*Math.sin(a)).toFixed(1)]; };
    const ticks = Array.from({ length:24 }, (_, i)=>{ const [a, b] = P(i, 96), [x, y] = P(i, i%6 ? 90 : 84); return `<path d="M${a} ${b}L${x} ${y}"/>`; }).join("");
    const dots = H.slice(-60).map((x, i)=>{ const [a, b] = P(x.h, 72-(i%4)*9); return `<circle cx="${a}" cy="${b}" r="4.4" style="--d:${(.5+i*Math.min(.06, 1.4/H.length)).toFixed(2)}s"/>`; }).join("");
    return { s:48+(share>=.5 ? 12 : 0), c:"violet", w:5.4, cls:"mid", html:`${rwUp(.1, "rw-label", hr>=5 && hr<12 ? "Tu es du matin" : hr>=18 || hr<5 ? "Tu es du soir" : "Ton heure")}
      <div class="rw-dial"><svg viewBox="-100 -100 200 200" aria-hidden="true"><g class="tk">${ticks}</g><g class="pt">${dots}</g></svg>${rwUp(.9, "", `${hr}<small>h</small>`)}</div>
      ${rwUp(1.2, "rw-note", d.wd[best]>=2 ? `Souvent le ${JOURS[best]}.` : "Ton heure préférée.")}` };
  },
  longue(d){
    const L = d.list.filter(s=>s.durationSec>600 && s.durationSec<4*3600).sort((a, b)=>b.durationSec-a.durationSec); if(L.length<4) return null;
    const s = L[0], med = L[L.length>>1].durationSec; if(s.durationSec<med*1.2) return null;
    const v = sessionVolume(s);
    return { s:46+Math.min(14, (s.durationSec/med-1)*20), c:"orange", w:5, html:`${rwUp(.1, "rw-label", "Ta plus longue séance")}${rwNum(s.durationSec, "", "h")}
      <div class="rw-facts">${[["Jour", capFr(fmtDate(s.date, "long"))], s.name && ["Séance", esc(s.name)], ["Séries", sessionSetCount(s)], v>=100 && ["Soulevé", `${fmtNum(v)} kg`]].filter(Boolean).map((x, i)=>rwUp(.7+i*.12, "", `<span>${x[0]}</span><b>${x[1]}</b>`)).join("")}</div>` };
  },
  trophees(d){
    const M = d.medalList; if(!M.length) return null;
    return { s:52+Math.min(22, M.length*4), top:1, c:"ink", w:5.4, cls:"mid", html:`${rwUp(.1, "rw-label", M.length>1 ? `${M.length} trophées gagnés` : "Un trophée gagné")}<div class="rw-med1">${medalHTML(M[0].m, M[0].tier, "big")}</div>${rwUp(.7, "rw-name", esc(M[0].m.n))}
      ${M.length>1 ? `<div class="rw-meds">${M.slice(1, 5).map((x, i)=>rwUp(.9+i*.12, "", `${medalHTML(x.m, x.tier)}<small>${esc(x.m.n)}</small>`)).join("")}</div>` : ""}` };
  },
  nouveaux(d){
    if(!d.before.length) return null;
    const old = new Set(); d.before.forEach(s=>s.exos.forEach(e=>{ if(e.sets.some(x=>x.done)) old.add(e.exoId); }));
    const N = d.top.filter(x=>!old.has(x.def.id)); if(!N.length) return null;
    return { s:42+Math.min(16, N.length*4), c:"orange", w:5, html:`${rwNum(N.length, N.length>1 ? "nouveaux exercices" : "nouvel exercice", "n", "sm")}
      <div class="rw-rows">${N.slice(0, 4).map((x, i)=>rwUp(.5+i*.14, "rw-row", `<span class="rw-pic">${exoPicto(x.def)}</span><span class="t">${rwName(x.def)}</span>`)).join("")}</div>` };
  },
  versus(d){
    const P = d.prev; if(P.length<2 || d.n<=P.length) return null;
    const sum = (l, f)=>l.reduce((t, s)=>t+f(s), 0), rows = [["Séances", P.length, d.n, fmtNum], ["Temps", sum(P, s=>s.durationSec||0), d.dur, fmtHours], ["Séries", sum(P, sessionSetCount), d.nSets, fmtNum]].filter(r=>r[2]>r[1] && r[1]>0); if(rows.length<2) return null;
    const pn = d.kind==="year" ? String(+d.key-1) : capFr(MOIS_LONG[parseISO(recapPrevKey("month", d.key)+"-01").getMonth()]), cn = d.kind==="year" ? d.key : capFr(MOIS_LONG[parseISO(d.from).getMonth()]);
    return { s:54, c:"orange", w:5.4, html:`${rwUp(.1, "rw-label big", `${cn} face à ${/^\d/.test(pn) ? pn : pn.toLowerCase()}`)}<div class="rw-vs">${rows.map(([n, a, b, f], i)=>rwUp(.3+i*.18, "", `<span>${n}</span>
      <i class="a" style="--w:${Math.round(a/b*100)}%;--d:${.5+i*.18}s"><em>${f(a)}</em></i><i class="b" style="--w:100%;--d:${.65+i*.18}s"><em>${f(b)}</em></i>`)).join("")}</div>` };
  },
  // année : le mois le plus chargé
  mois(d){
    if(d.kind!=="year") return null;
    const v = d.bars.map(b=>b.v), mx = Math.max(...v); if(v.filter(Boolean).length<3 || v.filter(x=>x===mx).length>1) return null;
    const k = v.indexOf(mx);
    return { s:68, c:"orange", w:5.2, html:`${rwUp(.1, "rw-label", "Ton plus gros mois")}${rwUp(.2, "rw-huge", capFr(MOIS_LONG[k]))}${rwUp(.5, "rw-note", `${mx} séances.`)}
      <div class="rw-bars">${d.bars.map((b, i)=>`<div class="${i===k ? "on" : ""}"><span style="--h:${Math.max(2, Math.round(b.v/mx*100))}%;--k:${i}"></span><small>${b.l}</small></div>`).join("")}</div>` };
  },
};
// toujours là, juste après la phrase : toutes les séances, à leur date
function rwAllSessions(d){
  const on = new Set(d.list.map(s=>s.date)); let grid;
  if(d.kind==="month"){ const f = (parseISO(d.from).getDay()+6)%7, n = +d.last.slice(8); let k = 0;
    grid = `<div class="rw-cal">${["L","M","M","J","V","S","D"].map(x=>`<small>${x}</small>`).join("")}${"<i class=\"pad\"></i>".repeat(f)}${Array.from({ length:n }, (_, i)=>{ const x = on.has(`${d.key}-${String(i+1).padStart(2, "0")}`); return `<i class="${x ? "on" : ""}" style="--d:${(.5+(x ? k++ : 0)*Math.min(.09, 1.4/on.size)).toFixed(2)}s">${i+1}</i>`; }).join("")}</div>`;
  } else grid = `<div class="rw-year">${Array.from({ length:12 }, (_, m)=>{ const mm = String(m+1).padStart(2, "0"), n = new Date(+d.key, m+1, 0).getDate(); return `<div>${Array.from({ length:n }, (_, i)=>`<i class="${on.has(`${d.key}-${mm}-${String(i+1).padStart(2, "0")}`) ? "on" : ""}" style="--d:${(.4+m*.09+i*.008).toFixed(2)}s"></i>`).join("")}<small>${"JFMAMJJASOND"[m]}</small></div>`; }).join("")}</div>`;
  return { id:"seances", c:"orange", w:5.4, html:`${rwNum(d.n, d.n>1 ? "séances" : "séance")}${grid}` };
}
function sessionsPRs(list){ return list.reduce((t, s)=>t+sessionPRCount(s), 0); }

// ---------- le scénario ----------
// take : 0 à l'ouverture, +1 à chaque « Revoir » (les écrans déjà vus passent après les autres)
function rwSlides(kind, key, take, seen){
  const d = rewindData(kind, key), t = todayISO(); take = take||0; seen = seen||{}; d.r = rwRand(kind+key+take);
  const intro = { id:"intro", intro:true, c:"reel", w:4.4, html:`<div class="rw-date" id="rwDate">${rwDay(d.live ? t : t<d.last ? d.last : t)}</div><div class="rw-sub" id="rwSub">On rembobine</div>` };
  if(!d.n) return { d, mood:rwMood(d), slides:[intro, { id:"vide", c:"ink", w:99, html:`<div class="rw-head" style="--w:8">${rwWords("Aucune séance sur cette période.", .1)}</div>` }] };
  const tone = rwTone(d), [h, sub] = rwHeadline(d, tone), y = kind==="year";
  const mood = rwMood(d, tone);
  const slides = [intro, { id:"phrase", hit:1, c:"orange", w:4.6, cls:"bot", html:`<div class="rw-head" style="--w:${Math.max(...h.split(" ").map(w=>w.length))}">${rwWords(h, .05)}</div>${rwUp(.9, "rw-note", esc(sub))}` }, rwAllSessions(d)];
  const pool = Object.entries(RW_SCENES).map(([id, f])=>{ const x = f(d); return x && Object.assign(x, { id, k:x.s+d.r()*18-(seen[id]||0)*40 }); }).filter(Boolean).sort((a, b)=>b.k-a.k);
  const max = d.n<2 ? 1 : d.n<3 ? 2 : d.n<6 ? 3 : d.n<10 ? 4 : y && d.n>=20 ? 7 : 5, pick = pool.slice(0, max);
  // le plus marquant à la fin ; les autres dans un ordre tiré au sort, jamais deux fois la même couleur de suite si possible
  const last = pick.filter(x=>x.top).sort((a, b)=>b.s-a.s)[0] || null, rest = pick.filter(x=>x!==last).map(x=>({ x, r:d.r() })).sort((a, b)=>a.r-b.r).map(o=>o.x);
  let c = "orange"; while(rest.length){ const i = Math.max(0, rest.findIndex(x=>x.c!==c)); const x = rest.splice(i, 1)[0]; slides.push(x); c = x.c; }
  if(last){ last.hit = 1; slides.push(last); }
  // une période déjà loin : pas de rendez-vous pour un mois passé
  const old = daysBetween(d.last, t)>14, nx = old ? (y ? `C'était ${key}.` : `C'était ${MOIS_LONG[parseISO(d.from).getMonth()]}.`) : y ? `Place à ${+key+1}.` : `Rendez-vous en ${MOIS_LONG[parseISO(recapNextKey("month", key)+"-01").getMonth()]}.`;
  slides.push({ id:"fin", c:"ink", outro:true, cls:"mid", html:`${rwUp(.05, "rw-label big", d.live && daysBetween(t, d.last)>3 ? "À suivre." : nx)}
    <div class="rw-card"><img id="rwImg" alt="Résumé ${esc(recapTitle(kind, key))}"></div>
    <div class="rw-actions r" style="--d:.5s"><button class="btn" data-a="rwShare">Partager l'image</button><button class="btn secondary" data-a="rwReplay">Revoir autrement</button></div>` });
  return { d, mood, tone, slides };
}

// ---------- musique et sons ----------
// Trois morceaux (ElevenLabs), choisis selon le ton, tous coupés pour que le rythme entre à la mesure 3 : on le cale sur
// la fin du rembobinage. Les écrans changent sur une barre de mesure (rwSnap). Le morceau boucle tant que le bilan
// dure, puis saute à sa vraie fin sur le dernier écran. Hors ligne sans le fichier : le bilan se déroule sans son.
const RW_MUS = { elan:{ bpm:110, intro:8, loop:[11, 19], end:27 }, doux:{ bpm:90, intro:6, loop:[11, 19], end:21 }, annee:{ bpm:100, intro:8, loop:[11, 19], end:23 } }, RW_DROP = 3, RW_VOL = .55;
// sons courts, dans un seul fichier : [début, durée, niveau]
const RW_FX = { tape:[.05, 2.6, .5], hit:[2.8, 1.5, .55], swish:[4.5, .8, .16], rise:[5.5, 1.7, .3], riseAt:1.25 };
let rwKept = null;   // le morceau décodé, gardé pour « Revoir »
const rwBar = ()=>240/RW_MUS[rw.mood].bpm;
const rwFile = f=>fetch(f).then(x=>{ if(!x.ok) throw new Error(f); return x.arrayBuffer(); });
const rwDecode = b=>new Promise((ok, ko)=>AC.decodeAudioData(b, ok, ko));
// demandé dès l'ouverture de la feuille du bilan : le service worker garde le fichier, le bilan s'ouvre en musique
function rwPrefetch(kind, key){ if(!soundOn() || !/^http/.test(location.protocol)) return; const d = rewindData(kind, key), m = rwMood(d, d.n ? rwTone(d) : ""); ["rewind-fx.mp3", `rewind-${m}.mp3`].forEach(f=>fetch(f).catch(()=>{})); }
async function rwLoad(r){
  if(!soundOn() || !/^http/.test(location.protocol) || !audioReady()) return;
  const k = rwKept && rwKept.mood===r.mood ? rwKept : { mood:r.mood };
  try{
    if(!k.fx) k.fx = await rwFile("rewind-fx.mp3").then(rwDecode);
    if(rw!==r) return; r.snd = k; if(rw.slides[rw.i].intro) rwTape();
    if(!k.buf) k.buf = await rwFile(`rewind-${r.mood}.mp3`).then(rwDecode);
    if(rw===r){ rwKept = k; rwMusicStart(); }
  }catch(e){}
}
// sortie de la musique : filtre (étouffée pendant le rembobinage et la pause) puis volume
function rwOut(){
  if(rw.out && rw.out.ac===AC) return rw.out;
  const lp = AC.createBiquadFilter(), g = AC.createGain(); lp.type = "lowpass"; lp.frequency.value = 18000; g.gain.value = rw.mute ? 0 : RW_VOL; lp.connect(g); g.connect(AC.destination);
  return rw.out = { ac:AC, lp, g, src:null };
}
// joue le morceau à partir d'une mesure ; l'ancienne lecture s'efface en même temps
function rwPlay(bar, when, fade){
  const o = rwOut(), M = RW_MUS[rw.mood], b = rwBar(), src = AC.createBufferSource(), g = AC.createGain(), end = bar>=M.end-5;
  src.buffer = rw.snd.buf; if(!end){ src.loop = true; src.loopStart = M.loop[0]*b; src.loopEnd = M.loop[1]*b; }
  g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(1, when+fade); src.connect(g); g.connect(o.lp);
  if(o.src){ o.sg.gain.cancelScheduledValues(when); o.sg.gain.setValueAtTime(1, when); o.sg.gain.linearRampToValueAtTime(0, when+Math.max(.05, fade)); o.src.stop(when+Math.max(.05, fade)+.05); }
  src.start(when, bar*b); Object.assign(o, { src, sg:g, t0:when-bar*b, end });
}
const rwBarNow = ()=>(AC.currentTime-rw.out.t0)/rwBar();
const rwPlaying = ()=>!!(rw && rw.out && rw.out.src && rw.out.ac===AC && AC.state==="running");
// au départ : la musique prend le bilan en marche, au bon endroit de la mesure
function rwMusicStart(){
  if(!rw || !rw.snd || !rw.snd.buf || document.hidden) return;
  const o = rwOut(), now = AC.currentTime+.04, sl = rw.slides[rw.i], left = sl.intro ? Math.max(0, rw.dur-rw.t)/1000 : 0;
  o.lp.frequency.cancelScheduledValues(0); o.lp.frequency.setValueAtTime(left ? 420 : 18000, now); if(left) o.lp.frequency.exponentialRampToValueAtTime(18000, now+left);
  if(sl.outro) return; rwPlay(Math.max(0, RW_DROP-left/rwBar()), now, left ? .5 : .15);
}
// durée d'un écran (ms) : la barre de mesure la plus proche de la durée voulue
function rwSnap(w){ if(!rwPlaying() || rw.out.end) return w*1000; const b = rwBar(), p = rwBarNow(); let t = Math.round(p+w/b); if((t-p)*b<w*.68) t++; return (t-p)*b*1000; }
// dernier écran : à la prochaine barre de mesure, la fin du morceau (même place dans la grille de 4 mesures)
function rwMusicEnd(){
  if(!rwPlaying() || rw.out.end) return;
  const M = RW_MUS[rw.mood], b = rwBar(), p = rwBarNow(), n = p-Math.floor(p)<.04 ? Math.floor(p) : Math.ceil(p), a = M.end-5;
  rwPlay(a+(((n-a)%4)+4)%4, Math.max(AC.currentTime+.01, rw.out.t0+n*b), .04);
}
function rwFx(name, delay){
  if(!rw || rw.mute || !rw.snd || !rw.snd.fx || !AC || AC.state!=="running" || document.hidden) return;
  if(!rw.bus){ rw.bus = AC.createGain(); rw.bus.connect(SFX_OUT); }
  const [at, dur, v] = RW_FX[name], src = AC.createBufferSource(), g = AC.createGain(), late = Math.max(0, -(delay||0)); if(late>dur) return;
  src.buffer = rw.snd.fx; g.gain.value = v; src.connect(g); g.connect(rw.bus); src.start(AC.currentTime+Math.max(0, delay||0), at+late, dur-late);
}
// changer d'écran coupe ce qui était prévu sur le précédent
function rwCut(){ if(!rw || !rw.bus) return; const b = rw.bus; rw.bus = null; try{ b.gain.setTargetAtTime(0, AC.currentTime, .06); setTimeout(()=>{ try{ b.disconnect(); }catch(e){} }, 500); }catch(e){} }
function rwTape(){ if(!reducedMotion()) rwFx("tape", (RW_TAPE.wait-rw.t)/1000); }
// pause (doigt maintenu) : la musique s'éloigne, et revient au relâché
function rwDuck(on){
  if(!rw || !rw.out) return;
  try{ const t = AC.currentTime; rw.out.g.gain.setTargetAtTime(rw.mute ? 0 : on ? RW_VOL*.35 : RW_VOL, t, .1); rw.out.lp.frequency.cancelScheduledValues(t); rw.out.lp.frequency.setTargetAtTime(on ? 500 : 18000, t, .1); }catch(e){}
}
function rwSilence(){ rwCut(); if(rw && rw.out && rw.out.src) try{ const { g, src } = rw.out; g.gain.setTargetAtTime(0, AC.currentTime, .09); src.stop(AC.currentTime+.6); }catch(e){} }

// ---------- lecteur ----------
const RW_TAPE = { wait:300, run:2300 };
// les trois anneaux du fond se déplacent d'un écran à l'autre : [x, y (% de l'écran), taille, rotation]
const RW_POSES = [[34, -30, 1.15, 70], [-40, 26, 1.5, 200], [44, 34, 1.3, 320], [-34, -34, 1.6, 420], [0, 46, 1.9, 560], [48, 0, 1.45, 660]];
function openRewind(kind, key, take, seen){
  kind = kind==="year" ? "year" : "month"; key = recapKeyOK(kind, key) ? key : recapDefault(kind);
  closeSheet(); if(rw){ cancelAnimationFrame(rw.raf); rwSilence(); }
  seen = seen||{}; const { slides, mood, tone } = rwSlides(kind, key, take, seen);
  let el = qs("#rewind"); if(el) el.remove();
  el = document.createElement("div"); el.id = "rewind"; el.setAttribute("role","dialog"); el.setAttribute("aria-label","Rewind");
  const arc = (r, w, a, k)=>`<g class="o${k}"><path d="${ringArc(r, 0, a)}" stroke-width="${w}"/></g>`;
  el.innerHTML = `<div class="rw-orb" aria-hidden="true"><svg viewBox="-150 -150 300 300">${arc(128, 24, .8, 1)}${arc(97, 24, .62, 2)}${arc(66, 24, .72, 3)}</svg></div>
    <div class="rw-stage-wrap" id="rwStage"></div>
    <div class="rw-top"><div class="rw-prog">${slides.map(()=>`<span><i></i></span>`).join("")}</div>
      ${soundOn() ? `<button class="rw-x" data-a="rwMute" aria-label="Couper le son" aria-pressed="false">${icon("speaker")}</button>` : ""}<button class="rw-x" data-a="rwClose" aria-label="Fermer">${icon("close")}</button></div>`;
  document.body.appendChild(el);
  rw = { kind, key, slides, mood, tone, take:take||0, seen, i:-1, t:0, dur:0, last:0, paused:false, mute:false, raf:0, el };
  requestAnimationFrame(()=>el.classList.add("show"));
  recapMarkSeen(kind, key); save();
  rwGo(0); rwLoad(rw);
  rw.raf = requestAnimationFrame(rwTick);
  bindRewindGestures(el);
}
function rwGo(i){
  if(!rw) return;
  i = Math.max(0, Math.min(rw.slides.length-1, i));
  const sl = rw.slides[i], was = rw.slides[rw.i], stage = qs("#rwStage", rw.el), back = i<rw.i;
  // déjà sur cet écran (toucher à la fin, double toucher) : rien à refaire
  if(i===rw.i && qs(".rw-slide:not(.out)", stage)) return;
  // tous les écrans encore affichés s'en vont : avec des touchers rapides, le précédent n'était
  // pas toujours le premier du conteneur, et les écrans finissaient par se superposer
  qsa(".rw-slide:not(.out)", stage).forEach(old=>{ old.classList.add("out", back ? "back" : "fwd"); setTimeout(()=>old.remove(), 420); });
  const n = document.createElement("div");
  n.className = `rw-slide s-${sl.id}${back ? " from-back" : ""}${sl.hit ? " hit" : ""}`;
  n.innerHTML = `<div class="rw-in ${sl.cls||""}">${sl.html}</div>`;
  stage.appendChild(n);
  rw.el.dataset.bg = sl.c; rw.el.classList.remove("landed"); rw.i = i; rw.t = 0; if(!sl.intro && !sl.outro) rw.seen[sl.id] = 1;
  const orb = qs(".rw-orb", rw.el), p = sl.intro ? [0, 0, .66, 0] : sl.outro ? [0, -4, 1.7, 900] : RW_POSES[(i-1)%RW_POSES.length];
  orb.style.transform = `translate(${p[0]}vw,${p[1]}vh) scale(${p[2]}) rotate(${p[3]}deg)`;
  qsa(".rw-prog span", rw.el).forEach((s, k)=>{ s.classList.toggle("done", k<i); s.classList.toggle("cur", k===i); qs("i", s).style.transform = `scaleX(${k<i ? 1 : 0})`; });
  // musique : passer le rembobinage la fait partir tout de suite ; revenir de la fin la relance
  rwCut();
  if(rw.snd && rw.snd.buf && !sl.intro && !sl.outro && (!rw.out || rw.out.ac!==AC || !rw.out.src || rw.out.end || (was && was.intro && rwPlaying() && rwBarNow()<RW_DROP-.08))) rwMusicStart();
  if(sl.outro) rwMusicEnd();
  rw.dur = sl.intro ? RW_MUS[rw.mood].intro*60000/RW_MUS[rw.mood].bpm : rwSnap(sl.w);
  requestAnimationFrame(()=>n.classList.add("in"));
  rwCounts(n);
  if(sl.intro){ rwRewindDate(n); rwTape(); return; }
  rwFx(sl.hit ? "hit" : "swish", 0);
  // une montée juste avant l'écran le plus marquant
  const nx = rw.slides[i+1]; if(nx && nx.hit) rwFx("rise", rw.dur/1000-RW_FX.riseAt);
  if(sl.outro){ const img = qs("#rwImg", n); if(img) requestAnimationFrame(()=>{ if(rw && img.isConnected) img.src = drawRecap(rw.kind, rw.key).toDataURL("image/png"); }); if(rw.tone!=="calme") confettiBurst(null, innerHeight*.25, 70); }
}
function rwTick(now){
  if(!rw) return;
  const dt = rw.last ? Math.min(100, now-rw.last) : 0; rw.last = now;
  const sl = rw.slides[rw.i];
  if(!rw.paused && !sl.outro){
    rw.t += dt;
    const bar = qs(`.rw-prog span:nth-child(${rw.i+1}) i`, rw.el);
    if(bar) bar.style.transform = `scaleX(${Math.min(1, rw.t/rw.dur).toFixed(4)})`;
    if(sl.guess && !sl.done && rw.t>rw.dur*.62) rwReveal(null);
    if(rw.t>=rw.dur) rwGo(rw.i+1);
  }
  rw.raf = requestAnimationFrame(rwTick);
}
function closeRewind(){
  if(!rw) return;
  cancelAnimationFrame(rw.raf);
  rwSilence(); rwKept = null;
  const el = rw.el; rw = null;
  el.classList.remove("show"); el.classList.add("closing");
  setTimeout(()=>el.remove(), 350);
}
// la question : la réponse s'affiche au toucher, ou toute seule si on ne touche rien
function rwReveal(btn){
  const sl = rw.slides[rw.i], box = qs(".rw-slide:not(.out) .rw-opts", rw.el); if(!box || box.classList.contains("shown")) return;
  sl.done = true; box.classList.add("shown"); const good = btn && btn.classList.contains("ok"), ask = qs(".rw-slide:not(.out) .rw-ask", rw.el);
  if(btn){ btn.classList.add("mine"); if(ask) ask.textContent = good ? "Bien vu !" : "Presque ! C'était celui-ci."; sfx(good ? "exo" : "step", false); rw.t = 0; rw.dur = rwSnap(3.2); }
  else if(ask) ask.textContent = "C'était celui-ci.";
}
// compteurs animés (data-to ; data-k : l'écriture)
function rwCounts(root){
  const reduce = reducedMotion();
  qsa("[data-to]", root).forEach(el=>{
    const to = parseFloat(el.dataset.to), f = RW_FMT[el.dataset.k||"n"];
    if(reduce){ el.textContent = f(to); return; }
    const t0 = performance.now()+220, dur = 1300;
    (function step(t){ const p = Math.max(0, Math.min(1, (t-t0)/dur)), e = 1-Math.pow(1-p, 4); el.textContent = f(p<1 ? (el.dataset.k==="h" ? to*e : Math.floor(to*e)) : to); if(p<1 && el.isConnected) requestAnimationFrame(step); })(performance.now());
  });
}
// le rembobinage : la date recule jour par jour jusqu'au début de la période, puis son nom s'affiche
function rwRewindDate(root){
  const dateEl = qs("#rwDate", root), sub = qs("#rwSub", root), reduce = reducedMotion(), kind = rw.kind, key = rw.key, el = rw.el, name = S.settings.name;
  const sp = rwSpan(kind, key), start = todayISO()<sp.from ? sp.from : todayISO(), total = Math.max(1, daysBetween(sp.from, start)), t0 = performance.now()+RW_TAPE.wait, dur = reduce ? 0 : RW_TAPE.run;
  el.classList.add("rewinding");
  (function step(t){
    if(!dateEl.isConnected || root.classList.contains("out")){ el.classList.remove("rewinding"); return; }
    const p = dur ? Math.max(0, Math.min(1, (t-t0)/dur)) : 1, e = p<.5 ? 2*p*p : 1-Math.pow(-2*p+2, 2)/2;
    dateEl.textContent = rwDay(addDaysISO(start, -Math.round(total*e)));
    if(p<1){ requestAnimationFrame(step); return; }
    el.classList.remove("rewinding");
    dateEl.textContent = kind==="year" ? key : recapTitle(kind, key).split(" ")[0];
    if(sub) sub.textContent = name ? `Voici ${kind==="year" ? "ton année" : "ton mois"}, ${name}.` : `Voici ${kind==="year" ? "ton année" : "ton mois"}.`;
    el.classList.add("landed");
  })(performance.now());
}
function bindRewindGestures(el){
  let down = null, holdT = 0;
  el.addEventListener("pointerdown", e=>{
    if((e.target.closest && e.target.closest("button,a"))) return;
    down = { x:e.clientX, y:e.clientY, t:performance.now() };
    holdT = setTimeout(()=>{ if(rw){ rw.paused = true; el.classList.add("paused"); rwDuck(true); } }, 220);
  });
  el.addEventListener("pointermove", e=>{
    if(!down) return;
    const dy = e.clientY-down.y;
    if(dy>12){ clearTimeout(holdT); el.style.transform = `translateY(${dy}px) scale(${1-Math.min(dy,300)/2400})`; el.style.transition = "none"; }
  });
  const up = e=>{
    if(!down || !rw) return; clearTimeout(holdT);
    const dy = e.clientY-down.y, dx = e.clientX-down.x, held = performance.now()-down.t > 220;
    el.style.transition = ""; el.style.transform = "";
    const was = rw.paused; rw.paused = false; el.classList.remove("paused"); if(was) rwDuck(false);
    down = null;
    if(dy>110){ closeRewind(); return; }
    if(held && was) return; // on relâche après une pause
    if(Math.abs(dx)>60){ rwGo(rw.i + (dx<0 ? 1 : -1)); return; }
    if(e.clientX < innerWidth*0.3) rwGo(rw.i-1); else if(!rw.slides[rw.i].outro) rwGo(rw.i+1);
  };
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", ()=>{ clearTimeout(holdT); down = null; if(rw){ if(rw.paused) rwDuck(false); rw.paused = false; el.classList.remove("paused"); } el.style.transform = ""; });
}
document.addEventListener("keydown", e=>{
  if(!rw) return;
  if(e.key==="Escape") closeRewind();
  else if(e.key==="ArrowRight") rwGo(rw.i+1);
  else if(e.key==="ArrowLeft") rwGo(rw.i-1);
});
Object.assign(ACT, {
  // la période vient du bouton, sinon du bilan ouvert ; une clé ne sert que pour sa propre période
  // (avant : « mois » + la clé d'un bilan annuel ouvert juste avant faisait planter le lecteur)
  openRewind(d){
    const r = typeof recap!=="undefined" && recap ? recap : null, kind = (d && d.kind) || (r ? r.kind : "month");
    openRewind(kind, (d && d.key) || (r && r.kind===kind ? r.key : undefined));
  },
  rwClose(){ closeRewind(); },
  // d'autres écrans, dans un autre ordre
  rwReplay(){ if(rw) openRewind(rw.kind, rw.key, rw.take+1, rw.seen); },
  rwGuess(d, el){ if(rw) rwReveal(el); },
  rwMute(d, el){ if(!rw) return; rw.mute = !rw.mute; el.classList.toggle("off", rw.mute); el.setAttribute("aria-pressed", rw.mute); el.setAttribute("aria-label", rw.mute ? "Remettre le son" : "Couper le son"); rwDuck(false); if(rw.mute) rwCut(); },
  rwShare(){ if(!rw) return; recap = { kind:rw.kind, key:rw.key }; ACT.recapShare(); },
});
