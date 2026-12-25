// ================= PROGRÈS =================
// La preuve que ça marche, du plus grand au plus petit : le gain de force, sa courbe à parcourir du doigt, les 12
// dernières semaines en petits anneaux, les zones qui avancent, les derniers records ; puis le détail, en lignes.

const PG_WEEKS = 12;
const pgDay = iso=>{ const d = parseISO(iso), y = d.getFullYear(); return `${d.getDate()===1 ? "1er" : d.getDate()} ${MOIS_LONG[d.getMonth()]}${y!==parseISO(todayISO()).getFullYear() ? " "+y : ""}`; };
// « Du 14 au 20 décembre », « Du 30 novembre au 6 décembre »
function pgSpan(key){
  const end = addDaysISO(key, 6), a = pgDay(key), b = pgDay(end);
  return `Du ${key.slice(0, 7)===end.slice(0, 7) ? a.split(" ")[0] : a} au ${b}`;
}

// ---------- la force ----------
// une valeur par semaine depuis les débuts (un an au plus)
function pgSeries(){
  const weeks = Math.floor(daysBetween(weekKey(firstSessionDate()), todayISO())/7)+1;
  return strengthSeries(Math.max(2, Math.min(52, weeks)));
}
const pgLeg = v=>`de force${Math.round(v-100)===0 ? " en plus" : ""} depuis le ${pgDay(firstSessionDate())}`;
function pgForceHTML(){
  if(S.settings.trend===false) return "";
  const pts = pgSeries();
  if(pts.length<2){
    // il faut 3 séances d'un même exercice, et deux semaines pour tracer une ligne
    const cnt = {}; S.sessions.forEach(s=>new Set(s.exos.filter(e=>e.sets.some(x=>x.done)).map(e=>e.exoId)).forEach(id=>cnt[id] = (cnt[id]||0)+1));
    const n = Math.min(3, Math.max(0, ...Object.values(cnt)));
    return `<div class="pg-start"><span class="tr-dots" aria-hidden="true">${[0, 1, 2].map(i=>`<i class="${i<n ? "on" : ""}" style="--k:${i}"></i>`).join("")}</span>
      <p class="pg-wait">${n>=3 ? "Ta courbe de force apparaît la semaine prochaine." : n ? `Encore ${nb(3-n, "séance")} avec un même exercice, et ta courbe de force apparaît.` : "Fais 3 séances avec un même exercice, et ta courbe de force apparaît."}</p></div>`;
  }
  const v = pts[pts.length-1].v, p = Math.round(v-100);
  return `<div class="pg-force"><div class="pg-v" data-count="${Math.abs(p)}" data-pre="${p>0 ? "+" : p<0 ? "−" : ""}" data-unit="%" data-thin="1">${uHTML(pctTxt(v))}</div><p class="pg-leg">${pgLeg(v)}</p></div>
    <div id="pgCurve" class="pg-curve" role="img" aria-label="Force : ${pctTxt(v)} depuis le ${pgDay(firstSessionDate())}"></div>
    <div class="pg-ax" aria-hidden="true"><span>${pgDay(pts[0].wk)}</span><span>cette semaine</span></div>`;
}
// La courbe : lissée sans dépasser les points (cubique monotone). Le doigt posé dessus lit chaque point (show(i)) ;
// levé, on revient au bilan (show(null)). Sert à la force (Progrès) et à la page d'un exercice.
function pgCurve(box, V, hi, lo, show){
  const L = box.clientWidth || Math.min(640, innerWidth), n = V.length, id = box.id+"G", H = 132, gl = 20, gr = 24, top = 14, bot = 6;
  const dx = (L-gl-gr)/(n-1), P = V.map((v, i)=>[gl+i*dx, top+(hi-v)/((hi-lo)||1)*(H-top-bot)]), sl = P.slice(1).map((p, i)=>(p[1]-P[i][1])/dx);
  const m = P.map((_, i)=>i===0 ? sl[0] : i===n-1 ? sl[n-2] : sl[i-1]*sl[i]<=0 ? 0 : 2*sl[i-1]*sl[i]/(sl[i-1]+sl[i])), f = x=>x.toFixed(1);
  let d = `M${f(P[0][0])} ${f(P[0][1])}`;
  for(let i = 1; i<n; i++) d += `C${f(P[i-1][0]+dx/3)} ${f(P[i-1][1]+m[i-1]*dx/3)} ${f(P[i][0]-dx/3)} ${f(P[i][1]-m[i]*dx/3)} ${f(P[i][0])} ${f(P[i][1])}`;
  const e = P[n-1];
  box.innerHTML = `<svg class="pg-fade" viewBox="0 0 ${L} ${H}" aria-hidden="true"><defs><linearGradient id="${id}" class="pg-grad" x1="0" x2="0" y1="0" y2="1"><stop class="a" offset="0"/><stop class="b" offset="1"/></linearGradient></defs><path class="pg-area" fill="url(#${id})" d="${d}L${f(e[0])} ${H}L${gl} ${H}Z"/></svg>
    <svg viewBox="0 0 ${L} ${H}" aria-hidden="true"><line class="pg-cur" y1="0" y2="${H}" hidden/><path class="pg-line" d="${d}" pathLength="1"/><circle class="pg-dot" r="7" cx="${f(e[0])}" cy="${f(e[1])}"/></svg>`;
  const cur = qs(".pg-cur", box), dot = qs(".pg-dot", box);
  const at = i=>{
    const end = i==null, k = end ? n-1 : i, x = P[k][0];
    cur.toggleAttribute("hidden", end); cur.setAttribute("x1", x); cur.setAttribute("x2", x); dot.setAttribute("cx", x); dot.setAttribute("cy", P[k][1]);
    box.classList.remove("draw"); show(i); };
  let on = false;
  const mv = ev=>at(ringClamp(Math.round((ev.clientX-box.getBoundingClientRect().left-gl)/dx), 0, n-1)), off = ()=>{ if(on){ on = false; at(null); } };
  box.onpointerdown = ev=>{ on = true; mv(ev); }; box.onpointermove = ev=>{ if(on) mv(ev); };
  box.onpointerup = box.onpointerleave = box.onpointercancel = off;
}
// Tracée une fois par version des données, quand Progrès est vraiment à l'écran.
let pgDrawn = -1;
function pgDraw(root){
  const box = qs("#pgCurve", root); if(!box) return;
  const L = box.clientWidth || Math.min(640, innerWidth), pts = pgSeries(), n = pts.length; if(n<2) return;
  if(box._w!==L || box._d!==DATA_VER){
    box._w = L; box._d = DATA_VER;
    const V = pts.map(p=>p.v), val = qs(".pg-v", root), leg = qs(".pg-leg", root);
    pgCurve(box, V, Math.max(...V, 110), Math.min(...V, 100), i=>{ const end = i==null, k = end ? n-1 : i;
      val._count = null; val.innerHTML = uHTML(pctTxt(V[k])); leg.textContent = end ? pgLeg(V[k]) : `semaine du ${pgDay(pts[k].wk)}`; });
  }
  if(currentTab!=="progress" || PROG_SUB[progressTab] || pgDrawn===DATA_VER) return;
  pgDrawn = DATA_VER; if(reducedMotion()) return;
  box.classList.add("draw"); animateCounts(qs(".pg-force", root));
}
window.addEventListener("resize", ()=>{ if(currentTab==="progress") pgDraw(qs("#v-progress")); });

// ---------- les semaines ----------
let pgSel = null;   // la semaine touchée (sinon, celle en cours)
function pgWeekKeys(){
  const cur = weekKey(todayISO()), n = Math.min(PG_WEEKS, Math.floor(daysBetween(weekKey(firstSessionDate()), cur)/7)+1);
  return Array.from({ length:Math.max(1, n) }, (_, i, L=Math.max(1, n))=>addDaysISO(cur, -7*(L-1-i)));
}
const pgWeekSum = s=>s.n ? `${nb(s.n, "séance")}, ${nb(s.sets, "série")}, ${nb(s.mus, "muscle")} sur ${VOL_GROUPS.length}` : "Aucune séance";
const pgWeekHTML = key=>`<b>${key===weekKey(todayISO()) ? "Cette semaine" : pgSpan(key)}</b> <span>${pgWeekSum(weekStats(key))}</span>`;
function pgWeeksHTML(){
  const keys = pgWeekKeys(), now = keys[keys.length-1]; if(keys.length<2) return "";   // la première semaine est déjà sur l'accueil
  if(!keys.includes(pgSel)) pgSel = now;
  return `<h2 class="sh">${keys.length<PG_WEEKS ? "Tes premières semaines" : `Tes ${PG_WEEKS} dernières semaines`}</h2>
    <div class="pg-weeks">${keys.map(k=>`<button data-a="pgWeek" data-k="${k}" aria-pressed="${k===pgSel}" aria-label="${k===now ? "Cette semaine" : pgSpan(k)} : ${pgWeekSum(weekStats(k))}">${ringMini(weekStats(k))}</button>`).join("")}</div>
    <p class="pg-wk" aria-live="polite">${pgWeekHTML(pgSel)}</p>`;
}

// ---------- zones, records, lignes ----------
function pgZonesHTML(){
  if(S.settings.trend===false || pgSeries().length<2) return "";
  const rows = strengthZones(), max = Math.max(1, ...rows.map(x=>Math.abs(x.v-100))); if(!rows.some(x=>x.v!==100)) return "";   // rien n'a encore bougé
  return `<h2 class="sh">Où tu progresses</h2><button class="pg-zones" data-a="progressTab" data-v="exos" aria-label="Où tu progresses : ${rows.map(x=>`${x.n} ${pctTxt(x.v)}`).join(", ")}. Voir le détail">${rows.map(x=>
    `<span class="pg-zone"><span>${x.n}</span><span class="pg-bar${x.v<100 ? " neg" : ""}"><i style="width:${(Math.abs(x.v-100)/max*100).toFixed(0)}%"></i></span><b>${pctTxt(x.v)}</b></span>`).join("")}</button>`;
}
function pgRecordsHTML(){
  const prs = recentPRs(3); if(!prs.length) return "";
  return `<h2 class="sh">Derniers records</h2><div class="group pg-recs">${prs.map(p=>`<button class="row tap" data-a="openExoChart" data-id="${p.def.id}">
      <span class="pg-pic">${exoPicto(p.def)}</span><span class="grow"><span class="t">${esc(p.def.n)}</span><span class="s">${capFr(fmtRelative(p.s.date))}</span></span><b class="val strong">${sxDose(p.def, p.st)}</b></button>`).join("")}</div>`;
}
function pgMoreHTML(){
  const a = ascLevel()!=="off" ? ascent() : null, D = a && ASC_DATA[a.key];
  return `<div class="group pg-more">${kvRow('data-a="progView" data-v="history"', "Toutes les séances", S.sessions.length)}
    ${kvRow('data-a="progressTab" data-v="exos"', "Tes exercices")}
    ${kvRow('data-a="openTrophies"', "Trophées", `${MEDALS.filter(m=>medalTier(m)).length} sur ${MEDALS.length}`)}
    ${a ? kvRow('data-a="openAscent"', "Mon ascension", `${esc(D.n)}, ${ascM(a.wait ? D.top : a.alt)}`) : ""}</div>`;
}
function progHomeHTML(){
  if(!S.sessions.length) return emptyHTML("chart", "Tes progrès commencent ici", "Force, semaines, records : tout s'affiche après ta première séance.", EMPTY_GO);
  return pgForceHTML()+pgWeeksHTML()+pgZonesHTML()+pgRecordsHTML()+pgMoreHTML();
}
Object.assign(ACT, {
  pgWeek(d, el){
    pgSel = d.k; const root = el.closest(".pg-weeks"); qsa("button", root).forEach(b=>b.setAttribute("aria-pressed", b===el));
    const p = qs(".pg-wk", root.parentElement); if(p) p.innerHTML = pgWeekHTML(d.k);
  },
});
