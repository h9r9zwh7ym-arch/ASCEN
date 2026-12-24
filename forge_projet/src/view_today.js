// ================= VUE : AUJOURD'HUI =================
// Avant la séance : deux sections — « Proposée » (moteur, avec choix du type de séance)
// et « Ma séance » (composée par l'utilisateur, avec modèles réutilisables).
// Pendant la séance : mode focus, un exercice à la fois.

let liveFocusIdx = 0;
let focusAnimDir = null;
let valRoll = {};       // sens du défilement du chiffre modifié (+/−)
let restReady = false;  // le repos vient de se terminer
let customEdit = false; // carte du jour : « Modifier » rend la liste éditable (séries, retrait, ajout, enregistrement)
let heroSnap = null;     // la séance telle qu'avant « Modifier » / « Ajuster » : « Annuler » y revient
function editSnap(){ if(!customEdit) heroSnap = { custom: clone(S.custom) }; }

function fmtDuration(sec){
  if(sec<60) return `${sec} s`;
  const m = Math.round(sec/60);
  if(m<60) return `${m} min`;
  return `${Math.floor(m/60)} h ${String(m%60).padStart(2,"0")}`;
}
function musclesLabel(def){ return def.muscles.map(m=>MUSCLE_MAP[m].n).join(" · "); }

function renderToday(){
  const draft = getOrCreateDraft();
  liveFocusIdx = Math.min(liveFocusIdx, Math.max(0, draft.exos.length-1));
  return draft.startedAt ? renderTodayLive(draft) : renderTodayPreview(draft);
}

// ---------- prochain cap (réglage Motivation) ----------
// Une seule ligne, la plus proche d'être atteinte : on se motive davantage quand l'arrivée est en vue.
function bestSetEver(exoId, def){
  return memo("bse:"+exoId, ()=>{ let b = null;
    for(const s of S.sessions){ const ex = s.exos.find(e=>e.exoId===exoId); if(!ex) continue;
      for(const st of ex.sets){ if(!st.done || !(st.reps>0)) continue;
        const sc = kgType(def) && st.weight ? estimated1RM(st.weight, st.reps) : st.reps;
        if(!b || sc>b.sc) b = { sc, r:st.reps, w:st.weight||0 }; } }
    return b; });
}
// En bas de « Ma semaine » : une alerte de force, le record à battre dans la séance prête, ou le trophée presque
// gagné.
function nextGoal(){
  const da = S.settings.trend!==false && typeof detrainAlerts==="function" ? detrainAlerts()[0] : null;
  // un muscle qui perd vraiment de la force (plus de 3 semaines sans séance) reste l'alerte la plus importante
  if(da && da.losing && da.pct>0) return { ic:"warn", pct:null, warn:true, act:'data-a="progressGo" data-v="force"', t:`${da.label} : ${da.m.days} jours sans séance, force estimée −${da.pct} %` };
  // un muscle délaissé : l'indice de force va baisser (ou baisse déjà), comme l'alerte d'une montre de sport
  if(da) return { ic:da.losing ? "warn" : "clock", pct:null, warn:da.losing, act:'data-a="progressGo" data-v="force"',
    t: da.losing ? `${da.label} : ${da.m.days} jours sans séance, l'indice commence à baisser` : `${da.label} : ${da.m.days} jours sans séance, l'indice baisse dans ${nb(da.left,"jour")}` };
  // le record à battre dans la séance prête (composée ou prévue aujourd'hui)
  if(!sessionsToday().length){
    const ids = (S.custom.exos.length ? S.custom.exos : (plannedTemplate()||{exos:[]}).exos).map(e=>e.exoId);
    for(const id of ids){ const def = EXO_MAP[id]; if(!def || isStretch(def) || !kgType(def)) continue;
      const b = bestSetEver(id, def); if(!b || !b.w) continue;
      return { ic:"bolt", pct:null, act:`data-a="showExoInfo" data-id="${id}"`, t:`Record à battre aujourd'hui · ${def.n} : ${b.r} × ${fmtDec(b.w)} kg` }; }
  }
  // un trophée presque gagné (au moins 60 % du chemin vers le palier suivant)
  let best = null;
  if(typeof MEDALS!=="undefined") MEDALS.forEach(m=>{ if(m.secret) return; const p = medalProgress(m);
    if(p.next==null || p.pct<.6 || p.pct>=1) return; if(!best || p.pct>best.p.pct) best = { m, p }; });
  if(best){ const { m, p } = best, rest = p.next - p.v;
    return { ic:"trophy", pct:p.pct, act:`data-a="showMedal" data-id="${m.id}"`,
      t:`Trophée « ${m.n} » (${TIERS[p.t+1].n.toLowerCase()}) : encore ${fmtMedalVal(m, rest)} ${medalUnit(m, rest)}` }; }
  return null;
}
function nextGoalHTML(){
  if(S.settings.nextGoal===false) return "";
  const g = nextGoal(); if(!g) return "";
  const ring = g.pct==null ? "" : `<span class="gl-ring" style="--p:${Math.round(g.pct*100)}" aria-hidden="true"></span>`;
  return `<button class="goal-line ${g.warn?"warn":""}" ${g.act}><span class="gl-ic">${ii(g.ic)}</span><span class="gl-t"><small>${g.warn ? "À surveiller" : "Prochain cap"}</small>${esc(g.t)}</span>${ring}</button>`;
}
// dose d'un exercice : « 3 × 8–12 reps », « 3 × 30 s », étirements en secondes
function tplDose(exoId, sets){
  const d = EXO_MAP[exoId]; if(!d) return "";
  if(isStretch(d)) return `${d.repsMin===d.repsMax ? d.repsMin : d.repsMin+"–"+d.repsMax} s${d.uni ? " · chaque côté" : ""}`;
  return `${sets} × ${d.repsMin===d.repsMax ? d.repsMin : d.repsMin+"–"+d.repsMax}${isTimed(d) ? " s" : " rép."}`;
}
function propDose(ex){
  const def = EXO_MAP[ex.exoId], r = ex.targetReps, rl = r[0]===r[1] ? `${r[0]}` : `${r[0]}–${r[1]}`;
  return isStretch(def) ? `${rl} s${def.uni ? " · chaque côté" : ""}` : `${ex.targetSets} × ${rl}${isTimed(def) ? " s" : " rép."}${ex.sets[0]&&ex.sets[0].weight?" · "+fmtLoad(def, ex.sets[0].weight):""}`;
}
let freshIds = new Set(); // exercices qui viennent d'être ajoutés : animation d'apparition
function exoRowHTML(def, sub, i, actions, app){
  const fresh = freshIds.has(def.id);
  return `<div class="row stagger ${fresh?"fresh":""}" style="--i:${Math.min(i+2,14)}">
    <button class="row-main" data-a="showExoInfo" data-id="${def.id}" aria-label="${esc(def.n)} : voir la fiche">
      <span class="xwrap">${exoIcon(def)}<span class="info-dot" aria-hidden="true">i</span></span>
      <div class="grow"><div class="t">${esc(def.n)}${app?' <span class="app-badge" title="Ajouté par l\'app">'+icon("sparkle")+'</span>':""}</div><div class="s">${sub}</div></div>
    </button>${actions}
  </div>`;
}
function catLabel(def){ const c = EXO_CATS.find(c=>c.id===exoCategory(def)); return c ? c.n : ""; }

// La séance proposée en cours d'ajustement (« Ajuster ») : type de séance, nombre d'exercices, remplacer ou retirer
// un exercice, en ajouter un, autre proposition
let propAdjust = false;
function proposalPaneHTML(draft){
  const imported = draft.source==="imported";
  const types = imported ? "" : `<div class="type-scroll">${SESSION_TYPES.map(t=>`<button class="type-chip ${draft.type===t.id?"on":""}" data-a="setType" data-v="${t.id}">${t.n}</button>`).join("")}</div>`;
  if(!draft.exos.length) return `${types}${emptyHTML("toolbox", "Aucun exercice possible", "Aucun exercice disponible pour ce type de séance avec ton matériel. Choisis un autre type ou complète ton matériel dans Profil.")}`;
  const rowOf = (ex,i)=>exoRowHTML(EXO_MAP[ex.exoId], propDose(ex), i,
    `<button class="icon-btn" aria-label="Remplacer ${esc((EXO_MAP[ex.exoId]||{}).n||"")}" data-a="swapExoOpen" data-idx="${i}">${icon("swap")}</button>
     <button class="icon-btn" aria-label="Retirer ${esc((EXO_MAP[ex.exoId]||{}).n||"")}" data-a="removeExo" data-idx="${i}">${icon("close")}</button>`);
  const main = mainExos(draft), mainN = main.length;
  // exercices de force, puis (si le réglage est actif) le bloc d'étirements dans sa propre section
  const rows = draft.exos.map((ex,i)=>isStretchEntry(ex) ? "" : rowOf(ex,i)).join("");
  const coolRows = draft.exos.map((ex,i)=>isStretchEntry(ex) ? rowOf(ex,i) : "").join("");
  freshIds = new Set();
  return `<div class="group prop-list adj">${rows}</div>
    <div class="exo-count">
      <div class="ec-t"><b>${mainN}</b> exercice${mainN>1?"s":""} · ${main.reduce((t,e)=>t+e.sets.length,0)} séries · ≈ ${estimateMinutes(draft)} min</div>
      <div class="mini-step"><button aria-label="Un exercice de moins" data-a="draftCount" data-d="-1" ${mainN<=1?"disabled":""}>−</button><span>${mainN}</span><button aria-label="Un exercice de plus" data-a="draftCount" data-d="1" ${draft.exos.length>=10?"disabled":""}>+</button></div>
    </div>
    ${!imported && mainN < Math.min(sessionSize(), draft.resolvedType==="core"?5:10) ? `<div class="ec-limit">Ton matériel limite ce type de séance à ${mainN} exercice${mainN>1?"s":""}. Le « + » ajoute un exercice d'un autre groupe.</div>` : ""}
    ${types}
    ${coolRows ? `<div class="cool-h">${ii("leaf")}<span>Étirements · retour au calme</span></div><div class="group cool-group">${coolRows}</div>` : ""}
    <div class="btnrow">
      <button class="btn tertiary sm" data-a="addExoOpen">${icon("plus")} Ajouter</button>
      ${imported?"":`<button class="btn tertiary sm" data-a="regenSession">${icon("repeat")} Autre proposition</button>`}
    </div>`;
}

// ---------- séances enregistrées & planning ----------
let openTpls = new Set();   // séances enregistrées dépliées

function tplRegion(t){
  const c = {};
  t.exos.forEach(e=>{ const d=EXO_MAP[e.exoId]; if(d) c[regionOf(d)]=(c[regionOf(d)]||0)+e.sets; });
  return Object.keys(c).sort((a,b)=>c[b]-c[a])[0] || "core";
}
function tplMinutes(t){ return estimateMinutes({ exos:t.exos.map(e=>({ exoId:e.exoId, sets:new Array(e.sets).fill(0) })) }); }
function daysLabel(days){ return days.slice().sort().map(d=>JOURS_COURTS[d]).join(" · "); }


// ---------- le paysage de l'ascension (« Complète ») ----------
// La vraie scène de la montagne (view_ascent.js : chargée après l'affichage, puis gardée en image), où l'on en est
// et la jauge vers le prochain camp (toucher = Mon ascension).
function weekAscHTML(){
  const a = ascent(), D = ASC_DATA[a.key], nc = a.nextCamp, doneToday = sessionsToday().length;
  const c0 = nc ? (a.camps[a.passed-1] || [a.start])[0] : 0;
  const pct = a.wait ? Math.min(1, a.series/Math.max(1, a.nextReq)) : nc ? Math.max(0, Math.min(1, (a.alt-c0)/Math.max(1, nc[0]-c0))) : Math.max(0, Math.min(1, a.done));
  // la ligne sous le nom : le retour en force (séance qui compte double), sinon ce que la séance du jour peut
  // faire atteindre, sinon la distance au prochain camp (une seule ligne, plus de « Prochain cap » qui la répète)
  const promise = !doneToday ? ascTodayPromise(a) : null;
  const where = a.comeback && !doneToday ? `Retour en force : séance ×${String(ASC_BACK).replace(".", ",")} jusqu'à ${ascM(a.comeback)}`
    : promise ? (a.wait ? `Dès aujourd'hui : ${ASC_DATA[a.next].n}` : promise.summit ? "Sommet à ta portée aujourd'hui" : `${nc[1]} à ta portée aujourd'hui`)
    : !S.sessions.length ? "Ta première séance lance l'ascension"
    : a.wait ? `Au sommet ${ascDu(a.key)}` : nc ? `${nc[1]} dans ${ascM(nc[0]-a.alt)}` : `Sommet dans ${ascM(D.top-a.alt)}`;
  // animation signature n° 3 : de retour sur l'accueil après une séance, la carte part de là où on l'avait
  // laissée (barre et altitude) et le grimpeur avance (wkClimb, une fois la carte visible)
  wkNow = { key:a.key, alt:a.alt, pct, camp:nc ? nc[1] : "" };
  if(!wkSeen || wkSeen.key!==a.key || a.alt<wkSeen.alt-.5) wkSeen = wkNow;
  const climb = a.alt>wkSeen.alt+.5, via = climb && wkSeen.camp!==wkNow.camp;
  return `<button class="wk-asc" data-a="openAscent" aria-label="Mon ascension : ${esc(D.n)}, ${fmtNum(a.alt)} mètres. ${esc(where)}">
      ${ascStripHTML(a)}
      <span class="wk-row"><span class="wk-n"><b>${esc(D.n)}</b><small${promise || (a.comeback && !doneToday) ? ' class="wk-hot"' : ""}>${esc(where)}</small></span><span class="wk-alt"${climb ? ` data-climb="${Math.round(a.alt)}" data-from="${Math.round(wkSeen.alt)}" data-unit="m"` : ""}>${fmtNum(climb ? wkSeen.alt : a.alt)} m</span><span class="chev">${icon("chev")}</span></span>
      <span class="wk-bar"><i style="width:${((climb ? wkSeen.pct : pct)*100).toFixed(1)}%"${climb ? ` data-to="${(pct*100).toFixed(1)}"${via ? ` data-via="1"` : ""}` : ""}></i></span>
    </button>`;
}
let wkSeen = null, wkNow = null; // { key, alt, pct, camp } : ce que la carte a montré / montre maintenant
function wkClimb(el){
  const bar = qs(".wk-bar i[data-to]", el); if(!bar) return;
  const alt = qs(".wk-alt", el), now = wkNow, t0 = Date.now();
  const go = ()=>{
    if(!bar.isConnected) return;
    wkSeen = now;
    const to = bar.dataset.to+"%";
    alt.dataset.count = alt.dataset.climb; // le défilement ne part que maintenant (pas au rendu, sous la fin de séance)
    if(reducedMotion()){ bar.style.width = to; animateCounts(alt.parentElement); return; }
    bar.classList.add("climb"); alt.classList.add("climb"); animateCounts(alt.parentElement);
    sfx("ascClimb", .9);
    if(bar.dataset.via){
      // un camp franchi : la barre va au bout, puis repart vers le camp suivant
      bar.style.width = "100%";
      setTimeout(()=>{ if(!bar.isConnected) return; bar.classList.remove("climb"); bar.style.width = "0%"; void bar.offsetWidth; bar.classList.add("climb"); bar.style.width = to; sfx("ascCamp"); }, 700);
    } else bar.style.width = to;
    setTimeout(()=>alt.classList.remove("climb"), 1700);
  };
  // la carte doit être réellement vue : onglet Aujourd'hui, rien par-dessus (fin de séance), app au premier plan
  const seen = ()=>currentTab==="today" && !document.hidden && !qs("#overlay.open") && !(S.draft && S.draft.startedAt);
  const wait = ()=>{
    if(!bar.isConnected) return;
    if(Date.now()-t0>300000){ wkSeen = now; bar.style.width = bar.dataset.to+"%"; alt.textContent = fmtNum(+alt.dataset.climb)+" m"; return; }
    if(!seen()){ setTimeout(wait, 400); return; }
    // revérifié au moment de partir : la fin de séance peut s'ouvrir pendant le court délai (l'animation se
    // jouait alors cachée dessous)
    const later = ()=>setTimeout(()=>{ if(seen()) go(); else wait(); }, 350);
    if(!window.IntersectionObserver){ later(); return; }
    const io = new IntersectionObserver(es=>{ if(es.some(x=>x.isIntersecting)){ io.disconnect(); later(); } }, { threshold:.6 });
    io.observe(bar.parentElement);
  };
  if(reducedMotion()) go(); else wait();   // rien ne bouge : inutile d'attendre que la carte soit vue
}
function tplCardHTML(t, i){
  const open = openTpls.has(t.id), region = tplRegion(t), loaded = S.custom.tplId===t.id;
  const list = open ? tplBodyHTML(t) : "";
  return `<div class="tpl-card2 r-${region} ${open?"open":""} ${loaded?"loaded":""} stagger" data-id="${t.id}" style="--i:${Math.min(i+1,10)}">
    <button class="tc-head" data-a="toggleTpl" data-id="${t.id}" aria-expanded="${open}">
      <span class="tc-bar"></span>
      <span class="tc-main">
        <span class="tc-name">${esc(t.n)}${loaded?' <span class="tc-tag">aujourd\'hui</span>':""}</span>
        <span class="tc-more"><span>
          <span class="tc-days">${(t.days||[]).length ? (t.days||[]).slice().sort().map(d=>`<span>${JOURS_COURTS[d]}</span>`).join("") : `<em>pas de jour fixe</em>`}</span>
        </span></span>
      </span>
      <span class="tc-picts">${t.exos.slice(0,3).map(e=>EXO_MAP[e.exoId]?exoIcon(EXO_MAP[e.exoId],"xs"):"").join("")}</span>
      <span class="sec-chev ${open?"open":""}">${icon("chev")}</span>
    </button>
    <div class="clp">${list}</div>
  </div>`;
}
function tplBodyHTML(t){
  return `<div class="tc-list">${t.exos.map(e=>{ const d=EXO_MAP[e.exoId]; return d?`<button class="tc-exo" data-a="showExoInfo" data-id="${d.id}">${exoIcon(d,"sm")}<span class="tc-n">${esc(d.n)}</span><span class="tc-s">${e.sets}×</span></button>`:""; }).join("")}</div>
    <div class="tc-actions">
      <button class="btn sm" data-a="startTemplate" data-id="${t.id}">${icon("play")} Commencer</button>
      <button class="btn secondary sm" data-a="tplOpenEditor" data-id="${t.id}">${icon("edit")} Modifier</button>
      <button class="btn secondary sm icon-only" aria-label="Plus d'options" data-a="templateMenu" data-id="${t.id}">•••</button>
    </div>`;
}

// Profil, Mes séances : toutes, toujours ; chaque carte se déplie sur ses exercices. Modifier, dupliquer, supprimer
// ou générer un programme depuis cette feuille y ramène (tplMark au départ, tplLeave à l'arrivée).
let tplBack = false;
function tplMark(){ tplBack = !!qs("#overlay .my-tpls"); }
function tplLeave(ids){ if(!tplBack){ closeSheet(); return; } tplBack = false; ACT.openMyTpls({ ids }); }
function tplListHTML(){ return `<div class="tpl-list">${S.templates.map(tplCardHTML).join("")}</div>`; }
function templatesHTML(){
  if(!S.templates.length){
    return `<div class="tpl-section stagger" style="--i:5">
      <div class="tpl-empty">
        <div class="te-ico">${sfIcon("calPlan","red","lg")}</div>
        <div class="te-t">Mes séances</div>
        <div class="te-s">Compose une séance à l'accueil : enregistrée, elle t'attendra ici.</div>
        ${appPicksOn() ? `<button class="btn secondary sm" data-a="weekWizard"><svg class="spk" viewBox="0 0 24 24">${ICONS.sparkle}</svg> Programme de la semaine</button>` : ""}
      </div>
    </div>`;
  }
  return `<div class="tpl-section stagger" style="--i:5">
    ${tplListHTML()}
    ${appPicksOn() ? `<button class="tpl-add wp-wizard" data-a="weekWizard"><svg class="spk" viewBox="0 0 24 24">${ICONS.sparkle}</svg><span>Programme de la semaine</span></button>` : ""}
  </div>`;
}

// Enregistrer ou non la séance composée : enregistrée, elle rejoint « Mes séances » et, avec des jours, le planning
function pendingDaysLabel(){ return (S.custom.pendingDays||[]).slice().sort().map(d=>JOURS[(d+1)%7]).join(", "); }
// glisser une ligne de Ma séance : nouvel ordre (la séance reste en édition)
SORTS.custom = (i, j)=>ACT.customMove({ idx:i, d:j-i });
// la séance du jour vient-elle de Mes séances, et en diffère-t-elle ?
function customTpl(){ return S.custom.tplId && S.templates.find(x=>x.id===S.custom.tplId) || null; }
const exoSig = list=>JSON.stringify(list.map(e=>[e.exoId, e.sets]));
function customDiffers(t){ return !!t && exoSig(t.exos)!==exoSig(S.custom.exos); }
function saveRowHTML(){
  // déjà dans Mes séances : le choix (aujourd'hui seulement ou aussi les prochaines fois) se fait à « OK »
  if(customTpl()) return "";
  const pend = S.custom.pendingDays && S.custom.pendingDays.length;
  return `<button class="save-row" data-a="saveTemplateOpen">${sfIcon("bookmarkG","indigo")}<span class="grow"><span class="t">${pend?`Prévoir pour le ${pendingDaysLabel()}`:"Ajouter à Mes séances"}</span></span><span class="chev">${icon("chev")}</span></button>`;
}
// Ma séance en cours de modification : la liste (séries, ordre, retrait), ajouter, compléter, enregistrer
function customPaneHTML(){
  const rows = S.custom.exos.map((e,i)=>{
    const def = EXO_MAP[e.exoId]; if(!def) return "";
    const actions = `<div class="mini-step">
        <button aria-label="Moins de séries" data-a="customSets" data-idx="${i}" data-d="-1">−</button><span>${e.sets}×</span><button aria-label="Plus de séries" data-a="customSets" data-idx="${i}" data-d="1">+</button>
      </div>
      <button class="icon-btn" aria-label="Retirer ${esc(def.n)}" data-a="customRemove" data-idx="${i}">${icon("close")}</button>`;
    return exoRowHTML(def, `${catLabel(def)} · ${MUSCLE_MAP[def.muscles[0]].n}`, i, actions, e.app);
  }).join("");
  freshIds = new Set();
  return `<div class="group builder" data-sort="custom">${rows}</div>
    <div class="btnrow">
      <button class="btn tertiary sm" data-a="customAddOpen">${icon("plus")} Ajouter</button>
      ${appPicksOn() ? `<button class="btn tertiary sm" data-a="customFill"><svg class="spk" viewBox="0 0 24 24">${ICONS.sparkle}</svg> Compléter</button>` : ""}
    </div>
    ${saveRowHTML()}`;
}

// ---------- sélecteur d'exercices (recherche, filtre musculaire, multi-sélection) ----------
let picker = null;
function openPicker(opts){
  picker = Object.assign({ multi:false, selected:[], exclude:new Set(), q:"", muscle:null, cat:null }, opts);
  renderPickerSheet();
}
function renderPickerSheet(){
  const owned = new Set(availableExos().map(exoCategory));
  const favN = S.prefs.included.filter(id=>EXO_MAP[id] && !EXO_RETIRED.has(id)).length;
  const cats = [["","Tout le matériel"]].concat(favN ? [["fav","Favoris"]] : []).concat(EXO_CATS.filter(c=>owned.has(c.id)).map(c=>[c.id, c.n])).map(([id,n])=>`<button class="chip cat ${id==="fav"?"fav":""} ${(picker.cat||"")===id?"on":""}" data-a="pickerCat" data-v="${id}">${id==="fav"?ii("star"):""}${esc(n)}</button>`).join("");
  const chips = [["","Tous les muscles"]].concat(MUSCLES.map(m=>[m.id,m.n])).map(([id,n])=>`<button class="chip ${(picker.muscle||"")===id?"on":""}" data-a="pickerMuscle" data-v="${id}">${esc(n)}</button>`).join("");
  openSheet(`<div class="sheet-hd${picker.onCancel?" te-hd":""}">${picker.onCancel?`<button class="te-cancel" data-a="pickerCancel">${icon("chev")}<span>Retour</span></button>`:""}<span class="t">${esc(picker.title)}</span>${picker.onCancel?`<span class="te-spacer"></span>`:`<button class="icon-btn" data-a="closesheet" aria-label="Fermer">${icon("close")}</button>`}</div>
    <div class="picker-top">
      <label class="search">${icon("search")}<input id="pickerSearch" type="search" placeholder="Rechercher un exercice" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></label>
      <div class="chip-scroll" id="pickerCats">${cats}</div>
      <div class="chip-scroll" id="pickerChips" style="margin-top:8px">${chips}</div>
    </div>
    <div class="sheet-body" id="pickerList">${pickerListHTML()}</div>`,
    { tall:true, child:!!picker.child, footer: picker.multi ? `${picker.sets ? `<div class="pk-sets"><span>Séries par exercice</span><div class="mini-step"><button data-a="pickerSets" data-d="-1" aria-label="Une série de moins">−</button><span>${picker.sets}</span><button data-a="pickerSets" data-d="1" aria-label="Une série de plus">+</button></div></div>` : ""}<button class="btn" id="pickerDone" data-a="pickerDone" disabled>Ajouter</button>` : null,
      restore:renderPickerSheet, onBack:picker.onCancel || null });
  if(picker.child){ picker.back = true; picker.child = false; } if(picker.back) sheetBackHead();
  const inp = qs("#pickerSearch");
  // recherche : une seule reconstruction de la liste par image, même en tapant vite
  let pending = 0;
  if(inp){ inp.value = picker.q; inp.addEventListener("input", ()=>{ picker.q = inp.value; if(pending) return;
    pending = requestAnimationFrame(()=>{ pending = 0; const l = qs("#pickerList"); if(l && picker) l.innerHTML = pickerListHTML(); }); }); }
  // retour depuis une fiche : on retrouve la liste là où on l'avait laissée
  const list = qs("#pickerList"); if(list && picker.scroll) list.scrollTop = picker.scroll;
  refreshPickerFooter();
}
renderPickerSheet.isPicker = true;
// d'où la fiche d'un exercice a été ouverte : c'est là que « Ajouter » doit agir
function infoContext(){
  if(picker && sheetStack.some(f=>f && f.isPicker)) return "picker";
  if(S.draft && S.draft.startedAt) return "live";
  if(S.settings.todayTab==="proposal" && S.draft && currentTab==="today") return "proposal";
  return "custom";
}
function infoAddButton(id, small){
  const ctx = infoContext(), cls = small ? "chip" : "btn";
  if(ctx==="picker"){
    if(picker.exclude && picker.exclude.has(id)) return small ? "" : `<button class="btn tertiary" disabled>Déjà dans la séance</button>`;
    if(!picker.multi) return `<button class="${cls}" data-a="infoAdd" data-id="${id}">${small?"Choisir":"Choisir cet exercice"}</button>`;
    const on = picker.selected.includes(id);
    return `<button class="${cls} ${on&&!small?"tertiary":""}" data-a="infoAdd" data-id="${id}">${on?(small?"Retirer":"Retirer de la sélection"):(small?"+ Ajouter":"Ajouter à la sélection")}</button>`;
  }
  const list = ctx==="custom" ? S.custom.exos : S.draft.exos;
  if(list.some(x=>x.exoId===id)) return small ? "" : `<button class="btn tertiary" disabled>${ctx==="custom"?"Déjà dans Ma séance":"Déjà dans la séance"}</button>`;
  const lbl = ctx==="live" ? "Ajouter à la séance en cours" : ctx==="proposal" ? "Ajouter à la séance proposée" : "Ajouter à Ma séance";
  return `<button class="${cls}" data-a="infoAdd" data-id="${id}">${small?"+ Ajouter":lbl}</button>`;
}
// dose conseillée selon l'objectif : « 3 × 8–12 » ou « 3 × 20–45 s »
function exoDose(e){ const [a,b] = repRangeForGoal(e); return `${e.sets} × ${a}–${b}${isTimed(e) ? " s" : " rép."}`; }
function pickerListHTML(){
  const q = normName(picker.q);
  const muscleOrder = {}; MUSCLES.forEach((m,i)=>muscleOrder[m.id]=i);
  const favOnly = picker.cat==="fav";
  const pool = availableExos().filter(e=>!picker.exclude.has(e.id)
    && (!picker.muscle || e.muscles.includes(picker.muscle))
    && (!picker.cat || (favOnly ? isIncluded(e.id) : exoCategory(e)===picker.cat))
    && (!q || normName(e.n+" "+e.aka+" "+(EXO_ALIAS[e.id]||"")).includes(q) || e.muscles.some(m=>normName(MUSCLE_MAP[m].n).includes(q))));
  if(!pool.length) return emptyHTML("search", "Aucun résultat", "Vérifie l'orthographe ou essaie un autre mot.");
  // favoris en tête (sans recherche ni filtre de matériel) : ils restent aussi dans leur catégorie
  const favs = favOnly || picker.cat ? [] : pool.filter(e=>isIncluded(e.id)).sort((a,b)=>a.n.localeCompare(b.n,"fr"));
  const favBlock = favs.length ? `<div class="pick-h fav">${sfIcon("star","yellow","sm")} Favoris <span class="pick-n">${favs.length}</span></div><div class="group">${favs.map(e=>pickRowHTML(e)).join("")}</div>` : "";
  // tes habituels : les exercices que tu fais le plus ces deux derniers mois, en tête (loi de Hick : on choisit
  // d'abord parmi quelques exercices connus, le catalogue complet reste en dessous)
  const ids = new Set(pool.map(e=>e.id)), hab = q || picker.cat ? [] : habitualExos().filter(id=>ids.has(id) && !isIncluded(id)).slice(0, 6).map(id=>EXO_MAP[id]);
  const habBlock = hab.length ? `<div class="pick-h hab">${sfIcon("history","blue","sm")} Habituels <span class="pick-n">${hab.length}</span></div><div class="group">${hab.map(e=>pickRowHTML(e)).join("")}</div>` : "";
  // remplacement : les meilleurs équivalents en tête, avec la dose déjà calculée (charge convertie)
  const sug = !q && !picker.cat && picker.suggest ? picker.suggest.filter(x=>ids.has(x.e.id)) : [];
  const sugBlock = sug.length ? `<div class="pick-h sug">${sfIcon("sparkles","orange","sm")} Suggestions <span class="pick-n">${sug.length}</span></div><div class="group">${sug.map(x=>pickRowHTML(x.e, `<b class="dose">${esc(x.dose)}</b> · ${esc(x.why)}`)).join("")}</div>` : "";
  return sugBlock + favBlock + habBlock + EXO_CATS.map(c=>{
    const list = pool.filter(e=>exoCategory(e)===c.id).sort((a,b)=>muscleOrder[a.muscles[0]]-muscleOrder[b.muscles[0]] || a.n.localeCompare(b.n,"fr"));
    if(!list.length) return "";
    let lastM = null;
    return `<div class="pick-h">${sfIcon(EQUIP_GLYPH[c.id]||"wrench", "gray","sm")} ${esc(c.n)} <span class="pick-n">${list.length}</span></div><div class="group">${list.map(e=>{
      const m = e.muscles[0], sub = m!==lastM ? `<div class="pick-m">${esc(MUSCLE_MAP[m].n)}</div>` : ""; lastM = m;
      return sub + pickRowHTML(e);
    }).join("")}</div>`;
  }).join("");
}
// ---------- remplacement intelligent ----------
// Les meilleurs équivalents d'un exercice de la séance : même muscle principal, de préférence même mouvement
// et même nature (chargé, poids du corps…), une autre famille (s'il est remplacé, c'est souvent que le
// matériel est pris ou que le mouvement gêne), ton matériel, tes habitudes ; la note du moteur départage.
function smartReplacements(draft, idx, n){
  const cur = EXO_MAP[draft.exos[idx].exoId]; if(!cur) return [];
  const inS = new Set(draft.exos.map(e=>e.exoId));
  const pool = availableExos().filter(e=>!inS.has(e.id) && isStretch(e)===isStretch(cur) && (isStretch(cur) || e.muscles[0]===cur.muscles[0]));
  const scored = pool.map(e=>{
    let sc = (isStretch(e) ? 0 : scoreExo(e)) + (e.pattern===cur.pattern ? 2.5 : 0) + (exoKind(e)===exoKind(cur) ? 2.5 : 0) + (gearOf(e)===gearOf(cur) ? .5 : 0)
      - (exoFamily(e)===exoFamily(cur) ? 1.5 : 0) + (levelOK(e) ? 0 : -3);
    return { e, sc };
  }).sort((a,b)=>b.sc - a.sc).slice(0, n || 3);
  return scored.map(({ e })=>{
    const x = replacementEntry(draft, idx, e);
    const why = e.pattern===cur.pattern && exoKind(e)===exoKind(cur) ? "même mouvement" : e.pattern===cur.pattern ? "même mouvement, autre matériel" : exoKind(e)===exoKind(cur) ? "même muscle, même matériel" : "même muscle";
    const hab = (exoHabits()[e.id] || {}).done>=2 ? " · ton habituel" : "";
    return { e, dose:propDose(x), why:why + hab };
  });
}
// l'entrée du remplaçant : charge et répétitions comme d'habitude ; jamais fait et la charge du remplacé
// connue : charge convertie (même effort relatif, d'après les repères de départ des deux mouvements)
function replacementEntry(draft, idx, e){
  const x = entryAt(draft.exos, e, idx), old = draft.exos[idx], cur = EXO_MAP[old.exoId];
  const w0 = old.pw || (old.sets[0] && old.sets[0].weight), t0 = cur && kgType(cur), t1 = kgType(e);
  if(w0 && t0 && t1 && START_KG[t0] && START_KG[t1] && !recentPerformances(e.id, 1).length){
    const target = w0 * START_KG[t1][startKind(e)] / START_KG[t0][startKind(cur)];
    const owned = (S.equipment.weights[t1] || []).slice().sort((a,b)=>a-b), below = owned.filter(w=>w<=target+.001);
    const w = owned.length ? (below.length ? below[below.length-1] : owned[0]) : t1==="barbell" ? Math.max(20, Math.round(target/2.5)*2.5) : Math.max(1, Math.round(target));
    x.sets.forEach(st=>{ if(!st.done) st.weight = w; }); x.pw = w;
  }
  return x;
}
// exercices les plus faits sur les 60 derniers jours (au moins 2 séances), du plus fréquent au moins fréquent
function habitualExos(){
  return memo("habitual:"+todayISO(), ()=>{
    const from = addDaysISO(todayISO(), -60), c = {};
    S.sessions.forEach(s=>{ if(s.date<from) return; new Set(s.exos.map(ex=>ex.exoId)).forEach(id=>{ c[id] = (c[id]||0) + 1; }); });
    return Object.keys(c).filter(id=>c[id]>=2 && EXO_MAP[id]).sort((a, b)=>c[b]-c[a]);
  });
}
function pickRowHTML(e, sub){
  const on = picker.selected.includes(e.id), fav = isIncluded(e.id);
  return `<div class="row pick-row ${on?"on":""}" data-id="${e.id}">
    <button class="row-main" data-a="pickerTap" data-id="${e.id}">
      ${exoIcon(e)}
      <div class="grow"><div class="t">${fav?`<span class="fav-mark" aria-label="Favori">${ii("star")}</span>`:""}${esc(e.n)}</div><div class="s">${sub || `<b class="dose">${exoDose(e)}</b> · ${musclesLabel(e)}`}</div></div>
    </button>
    <button class="info-btn" aria-label="Fiche de ${esc(e.n)}" data-a="pickerInfo" data-id="${e.id}">i</button>
    ${picker.multi?`<button class="pick-check" aria-label="Sélectionner" data-a="pickerTap" data-id="${e.id}">${on?icon("check"):""}</button>`:""}
  </div>`;
}
// un exercice peut figurer deux fois (favoris ou habituels, et sa catégorie) : toutes ses lignes suivent
function pickerSyncRows(id, on){
  qsa(`.pick-row[data-id="${id}"]`).forEach(row=>{ row.classList.toggle("on", on); const c = qs(".pick-check",row); if(c) c.innerHTML = on ? icon("check") : ""; });
}
function refreshPickerFooter(){
  const b = qs("#pickerDone"); if(!b) return;
  const n = picker.selected.length;
  b.disabled = !n;
  b.textContent = n ? `Ajouter ${n} exercice${n>1?"s":""}` : "Ajouter";
}

// ---------- séance en cours ----------
// Refonte (séance) : un écran sombre, une chose à la fois. En haut le nom et le chrono, « Terminer » ;
// la barre (un segment par exercice) ouvre la liste de la séance ; l'altitude en dessous. Changer
// d'exercice : glisser la carte, toucher « À suivre » ou un exercice de la liste.
// séries validées meilleures que la même série la dernière fois (hors records, qui ont déjà le leur) ; l'altitude
// en direct et la fin de séance comptent les mêmes
function draftBeats(draft){
  if(S.settings.beat===false) return 0;
  return draft.exos.reduce((t,ex)=>{ const def = EXO_MAP[ex.exoId]; if(!def || isStretch(def)) return t;
    return t + ex.sets.filter((st,si)=>{ if(!st.done || st.pr) return false; const ref = beatRef(ex.exoId, si); return !!ref && daysBetween(ref.date, todayISO())<21 && beatCmp(def, st, ref)>0; }).length; }, 0);
}
function finalizeSession(){
  const draft = S.draft; if(!draft) return;   // double appui sur « Terminer » : une seule fin de séance
  // l'anneau de la séance et la semaine d'avant : l'écran de fin (end.js) part d'eux
  const svg = qs("#liveRing"), from = svg && liveRing && currentTab==="today" ? { scene:liveRing.cur, rect:svg.getBoundingClientRect() } : null, before = weekStats();
  // séance restée ouverte (oubliée, plus de 30 min sans série validée) : elle s'arrête à la dernière série,
  // sinon la durée (et les statistiques) compterait toute la nuit
  const end = Date.now(), start = Date.parse(draft.startedAt), last = +draft.lastSetAt || 0;
  const stop = last && last>start && end-last>30*60e3 ? last+60e3 : end;
  draft.completedAt = new Date(stop).toISOString();
  draft.durationSec = isFinite(start) ? Math.max(0, Math.round((stop-start)/1000)) : 0;
  delete draft.lastSetAt; delete draft.warm;
  draft.exos = draft.exos.filter(ex=>ex.sets.some(s=>s.done));
  // rangés dans l'ordre où ils ont été faits : la fatigue de chaque exercice se lit dans cet ordre (coach.js)
  draft.exos.sort((a, b)=>(a.first ?? 1e9)-(b.first ?? 1e9));
  // séries meilleures que la même série la dernière fois (comptées avant d'ajouter la séance)
  if(S.settings.beat!==false) draft.beats = draftBeats(draft);
  // étirements : gardés à part (nom et secondes tenues), hors séries, volume et muscles travaillés
  const cool = draft.exos.filter(isStretchEntry);
  if(cool.length){
    draft.stretches = cool.map(ex=>({ exoId:ex.exoId, sec:ex.sets.filter(s=>s.done).reduce((t,s)=>t+(s.reps||0),0) }));
    draft.exos = draft.exos.filter(ex=>!isStretchEntry(ex));
    if(!draft.exos.length && !draft.name) draft.name = "Étirements";
  }
  const gains = sessionGains(draft);
  S.sessions.push(markStored(compactSession(clone(draft))));
  setTimeout(()=>{ if(typeof autoBackup==="function") autoBackup(); }, 1500);   // fichier de sauvegarde réécrit (si choisi)
  if(draft.source==="imported" && S.importedProgram.length) S.importedProgram.shift();
  S.draft = null;
  liveFocusIdx = 0;
  stopRestTimer();
  // la séance composée a été faite : le constructeur repart à vide
  S.custom = { exos:[] };
  const won = checkChallenges(); // avant les trophées : « Défis relevés » compte la réussite
  const ups = checkMedals();
  const hits = checkTargets();
  save();
  scrollTodayTop();
  renderViewAnimated("today");
  showCelebration(draft, { gains, before, from, ups, hits, won });
}

// changer d'écran (aperçu ↔ séance en cours) repart du haut de la page
function scrollTodayTop(){ const v = qs("#v-today"); if(v) v.scrollTop = 0; }
// Accueil après une action (nouvelle proposition, séance chargée, vidée ou enregistrée…) : l'écran
// est reconstruit mais seul le bloc sous le sélecteur s'anime — sa hauteur suit et le nouveau
// contenu arrive en fondu (glissé du côté de la section quand elle change). Le reste de l'accueil
// ne bouge pas. Avant : toute la cascade d'entrée se rejouait, comme un rechargement de la page.
function renderTodaySoft(){
  const v = qs("#v-today");
  if(!v || !v.firstChild || currentTab!=="today" || reducedMotion()){ renderView("today"); return; }
  const modeOf = p=>p ? (p.classList.contains("custom") ? "custom" : "proposal") : "";
  const old = qs(".seg-pane", v), h0 = old ? old.offsetHeight : 0, m0 = modeOf(old);
  renderView("today");
  const pane = qs(".seg-pane", v); if(!pane || !pane.animate) return;
  const m1 = modeOf(pane), dx = m0 && m0!==m1 ? (m1==="proposal" ? 28 : -28) : 0, h1 = pane.offsetHeight;
  try{
    pane.animate([{ opacity:0, transform:dx ? `translateX(${dx}px)` : "translateY(8px)" }, { opacity:1, transform:"none" }], { duration:320, easing:"cubic-bezier(.2,.8,.2,1)" });
    if(old && Math.abs(h1-h0)>2){
      pane.style.overflow = "hidden";
      const a = pane.animate([{ height:h0+"px" }, { height:h1+"px" }], { duration:380, easing:"cubic-bezier(.32,.72,0,1)" });
      a.onfinish = a.oncancel = ()=>{ pane.style.overflow = ""; };
    }
  }catch(e){}
}

// ---------- planning : séances enregistrées assignées à des jours ----------
function openPlanDaySheet(day){
  const cur = S.templates.find(t=>(t.days||[]).includes(day));
  const label = JOURS[(day+1)%7];
  const rows = S.templates.map(t=>`<button class="row tap" data-a="planSet" data-d="${day}" data-id="${t.id}">
      ${cur&&cur.id===t.id ? `<span class="xico done">${icon("check")}</span>` : (EXO_MAP[(t.exos[0]||{}).exoId] ? `<span class="xico r-${tplRegion(t)}">${exoPicto(EXO_MAP[t.exos[0].exoId])}</span>` : `<span class="xico">${icon("bookmark")}</span>`)}
      <div class="grow"><div class="t">${esc(t.n)}</div><div class="s">${nb(t.exos.length, "exercice")} · ${nb(t.exos.reduce((a,e)=>a+e.sets,0), "série")}</div></div>
    </button>`).join("");
  openSheet(`<div class="sheet-hd"><span class="t">Le ${label}</span><button class="icon-btn" data-a="closesheet" aria-label="Fermer">${icon("close")}</button></div>
    <div class="sheet-body">
      ${cur ? `<div class="pd-cur r-${tplRegion(cur)}"><span class="tc-bar-s"></span><div class="grow"><div class="pd-k">Prévu le ${label}</div><div class="pd-t">${esc(cur.n)}</div></div>
        <button class="btn secondary sm" data-a="tplOpenEditor" data-id="${cur.id}">${icon("edit")} Modifier</button></div>` : ""}
      ${S.templates.length ? `<p class="body" style="margin-bottom:12px">${cur?"Changer pour une autre séance :":`Laquelle de Mes séances veux-tu faire chaque ${label} ?`}</p><div class="group">${rows}</div>
        ${cur?`<div class="btnrow"><button class="btn ghost" data-a="planSet" data-d="${day}">Ne rien prévoir le ${label}</button></div>`:""}`
      : emptyHTML("bookmarkG", "Mes séances est vide", "Compose une séance : tu pourras la garder pour ce jour.", "", "padding:24px 20px")}
      <div class="btnrow"><button class="btn ${S.templates.length?"secondary":""}" data-a="planNew" data-d="${day}">${icon("plus")} Composer une séance pour le ${label}</button></div>
    </div>`, { child:true, restore:()=>openPlanDaySheet(day) });
  sheetBackHead();
}
// À l'ouverture (et quand on planifie le jour même) : charge la séance prévue aujourd'hui dans « Ma séance »
function applyPlannedSession(force){
  if(S.draft && S.draft.startedAt) return false;
  const t = plannedTemplate();
  if(!t) return false;
  if(!force && S.custom.planDate===todayISO()) return false; // déjà chargée aujourd'hui (et peut-être modifiée)
  if(sessionsToday().some(s=>s.tplId===t.id)) return false;
  S.custom = { exos: clone(t.exos), name: t.n, tplId: t.id, planDate: todayISO() };
  S.settings.todayTab = "custom";
  save();
  return true;
}

// ---------- glisser la carte pour changer d'exercice ----------
let swipe = null;
let suppressClicksUntil = 0;
document.addEventListener("pointerdown", e=>{
  const card = e.target.closest && e.target.closest(".focus-card:not(.sx-warm)");
  // la règle des secondes et le chiffre glissable ont leur propre geste
  if(card && e.target.closest(".dur-dial, .bs-val[data-f]")) return;
  if(!card || !S.draft || !S.draft.startedAt || (e.pointerType==="mouse" && e.button!==0)) return;
  swipe = { card, x:e.clientX, y:e.clientY, dx:0, active:false, id:e.pointerId, t:performance.now(), pts:[] };
});
document.addEventListener("pointermove", e=>{
  if(!swipe || e.pointerId!==swipe.id) return;
  const dx = e.clientX-swipe.x, dy = e.clientY-swipe.y;
  if(!swipe.active){
    if(Math.abs(dx)>10 && Math.abs(dx)>Math.abs(dy)*1.3){ swipe.active = true; swipe.card.classList.add("dragging"); }
    else { if(Math.abs(dy)>10) swipe = null; return; }
  }
  const n = S.draft.exos.length;
  const edge = n<2;
  swipe.dx = edge ? dx*0.25 : dx;
  swipe.pts.push([dx, performance.now()]); if(swipe.pts.length>8) swipe.pts.shift();
  swipe.card.style.transform = `translateX(${swipe.dx}px)`;
});
function endSwipe(e){
  if(!swipe || (e.pointerId!=null && e.pointerId!==swipe.id)) return;
  const s = swipe; swipe = null;
  if(!s.active) return;
  suppressClicksUntil = Date.now()+350;
  // app mise en arrière-plan : la carte revient. Un pointercancel, lui, arrive souvent sur iPhone pendant un
  // glissé vif (le système croit à un défilement) : le geste compte comme un lâcher, sinon la carte repartait
  const cancel = e.type==="ascen:suspend";
  // vitesse sur les 100 dernières ms (un glissé court et vif n'a que quelques points), sinon depuis le début
  const now = performance.now(), win = s.pts.filter(q=>now-q[1]<=100), a = win[0], b = s.pts[s.pts.length-1];
  const vRec = a && b && b[1]>a[1] ? (b[0]-a[0])/(b[1]-a[1]) : 0, vAll = s.dx/Math.max(1, now-s.t);
  const v = Math.abs(vRec) > Math.abs(vAll) ? vRec : vAll, n = S.draft.exos.length;
  const go = cancel || n<2 ? 0 : (s.dx<-60 || (v<-0.4 && s.dx<-16)) ? 1 : (s.dx>60 || (v>0.4 && s.dx>16)) ? -1 : 0;
  s.card.classList.remove("dragging");
  if(go){
    s.card.classList.add(go>0?"fly-l":"fly-r");
    sfx("swipe");
    haptic(8);
    setTimeout(()=>{ liveFocusIdx = (liveFocusIdx+go+n)%n; focusAnimDir = go>0?"r":"l"; refreshFocusRegion(); }, 170);
  } else {
    s.card.classList.add("snap");
    s.card.style.transform = "";
    setTimeout(()=>s.card.classList.remove("snap"), 350);
  }
}
document.addEventListener("pointerup", endSwipe);
document.addEventListener("pointercancel", endSwipe);
document.addEventListener("ascen:suspend", endSwipe);

Object.assign(ACT, {
  openMyTpls(d){
    openSheet(`<div class="sheet-hd"><span class="t">Mes séances</span><button class="icon-btn" data-a="closesheet" aria-label="Fermer">${icon("close")}</button></div>
      <div class="sheet-body home my-tpls">${templatesHTML()}</div>`, { tall:true, restore:()=>ACT.openMyTpls() });
    [].concat(d && d.ids || []).forEach((id, k)=>{ const c = qs(`#overlay .tpl-card2[data-id="${id}"]`); if(!c) return;
      if(!k) c.scrollIntoView({ block:"center" }); c.style.setProperty("--k", k); c.classList.add("pop-in"); setTimeout(()=>c.classList.remove("pop-in"), 1200); });
  },
  tplMenuClose(){ tplLeave(); },
  // ta séance ou celle de l'app (« Choisir une séance ») : seule la carte change, du côté choisi
  todayMode(d){
    if(S.settings.todayTab===d.v) return;
    S.settings.todayTab = d.v; propAdjust = false; customEdit = false; save(); sfx("swipe"); renderTodaySoft();
  },
  // « Modifier » : la liste devient éditable (séries, retrait, ajout, enregistrement) ; « OK » la referme
  heroEdit(){
    if(sheetShown()) closeSheet();   // « Modifier » vient de la feuille de la séance
    const t = customTpl();
    if(customEdit && customDiffers(t) && S.custom.oneOff!==exoSig(S.custom.exos)){
      return actionSheet({ label:"Garder les modifications", msg:`Tu as modifié « ${esc(t.n)} ». Ces changements valent :`,
        actions:[{ t:"Pour aujourd'hui seulement", run:()=>{ S.custom.oneOff = exoSig(S.custom.exos); save(); ACT.heroEditDone(); } },
          { t:"Aussi pour les prochaines fois", run:()=>{
            t.exos = S.custom.exos.map(e=>({ exoId:e.exoId, sets:e.sets })); delete S.custom.oneOff; save();
            ACT.heroEditDone();
            toast(`« ${t.n} » mise à jour dans Mes séances`, "check"); } }],
        cancel:"Annuler les modifications", cancelA:"heroRevert", cancelDanger:true });
    }
    // sans modèle à mettre à jour : les changements sont gardés, « Annuler » reste possible un instant
    const sn = heroSnap, changed = customEdit && sn && JSON.stringify(sn.custom)!==JSON.stringify(S.custom);
    ACT.heroEditDone();
    if(changed) toast("Séance modifiée", "check", ()=>{ S.custom = sn.custom; save(); heroRerender(); });
  },
  // « Annuler les modifications » (feuille d'actions de OK) : la séance revient à son état d'avant « Modifier »
  heroRevert(){
    closeSheet();
    const sn = heroSnap;
    if(sn){ if(sn.draft) S.draft = sn.draft; else S.custom = sn.custom; }
    heroSnap = null; customEdit = false; propAdjust = false; save(); sfx("close"); heroRerender();
  },
  // la séance prévue se modifie sur place, comme celle du jour (sa copie du jour devient éditable)
  heroEditPlanned(d){
    const t = S.templates.find(x=>x.id===d.id); if(!t) return;
    S.custom = { exos: clone(t.exos), name: t.n, tplId: t.id }; S.settings.todayTab = "custom"; customEdit = false; save(); closeSheet();
    ACT.heroEditDone();
  },
  heroEditDone(){
    if(!customEdit) editSnap(); else heroSnap = null;
    customEdit = !customEdit; sfx(customEdit ? "open" : "close"); heroRerender();
  },
  // « Choisir une autre séance » : trois familles bien distinctes, comme des sections iOS : tes séances
  // (Mes séances), celle que l'app propose, et ce qui se décide sur le moment (express, composer)
  chooseSession(){
    const prop = S.settings.todayTab==="proposal", draft = getOrCreateDraft();
    const cur = S.custom.exos.length ? S.custom.tplId : (plannedTemplate()||{}).id;   // ta séance du jour : pas deux fois
    const row = (a, ic, t, sub, extra)=>`<button class="row tap cs-row" data-a="${a}"${extra||""}>${ic}<div class="grow"><div class="t">${t}</div>${sub ? `<div class="s">${sub}</div>` : ""}</div></button>`;
    const mine = S.templates.filter(t=>t.id!==cur).map(t=>{ const d = EXO_MAP[(t.exos[0]||{}).exoId];
      return row("csTemplate", d ? exoIcon(d) : sfIcon("bookmarkG", "indigo"), esc(t.n), `${(t.days||[]).length ? daysLabel(t.days)+" · " : ""}${nb(t.exos.length, "exercice")} · ≈ ${tplMinutes(t)} min`, ` data-id="${t.id}"`); });
    if(prop && (S.custom.exos.length || plannedTemplate())) mine.unshift(row("csMine", sfIcon("bookmarkG", "indigo"), `Revenir à « ${esc(S.custom.exos.length ? (S.custom.name||"Ma séance") : plannedTemplate().n)} »`, ""));
    const app = [];
    if(prop && draft.source!=="imported") app.push(row("csRegen", sfIcon("sparkles", "orange"), draft.tailored ? "Autre séance sur mesure" : "Autre proposition", draft.tailored ? "Mêmes critères, d'autres exercices" : ""));
    else if(appPicksOn() && !prop) app.push(row("csApp", sfIcon("sparkles", "orange"), "Laisse l'app choisir"));
    app.push(row("csTailor", sfIcon("ruler", "purple"), "Séance sur mesure", "Choisis le type, la zone et la durée"));
    const now = [row("csExpress", sfIcon("stopwatch", "green"), "Séance express", "10 min · tout le corps"),
      row("csCompose", sfIcon("pencil", "blue"), "Composer moi-même")];
    const sec = (h, rows)=>rows.length ? `<h2 class="sh">${h}</h2><div class="group">${rows.join("")}</div>` : "";
    openSheet(`<div class="sheet-hd"><span class="t" id="ovTitle">Choisir une séance</span><button class="icon-btn" data-a="closesheet" aria-label="Fermer">${icon("close")}</button></div>
      <div class="sheet-body cs-body">${sec("Mes séances", mine)}${sec("Composée par l'app", app)}${sec("Sur le moment", now)}</div>`, { child:true, restore:()=>ACT.chooseSession() });
    sheetBackHead();
  },
  csTemplate(d){ ACT.loadTemplate({ id:d.id }); },
  csMine(){ closeSheet(); ACT.todayMode({ v:"custom" }); },
  csRegen(){ closeSheet(); ACT.regenSession(); },
  csApp(){ closeSheet(); ACT.todayMode({ v:"proposal" }); },
  csExpress(){ closeSheet(); ACT.startExpress(); },
  csTailor(){ ACT.tailorOpen({ child:true }); },
  csCompose(){ closeSheet(); customEdit = false; heroSnap = null; S.custom = { exos:[] }; S.settings.todayTab = "custom"; save(); renderTodaySoft(); ACT.customAddOpen(); },
  // la séance proposée : réglages fins dépliés ou repliés, sur place
  propAdjust(){
    const sn = heroSnap, changed = propAdjust && sn && sn.draft && JSON.stringify(sn.draft)!==JSON.stringify(S.draft);
    if(changed) setTimeout(()=>toast("Séance modifiée", "check", ()=>{ S.draft = sn.draft; save(); heroRerender(); }), 0);
    heroSnap = propAdjust ? null : { draft: clone(getOrCreateDraft()) };
    if(sheetShown()) closeSheet();
    propAdjust = !propAdjust; sfx(propAdjust ? "open" : "close"); heroRerender();
  },
  pickerCat(d){
    picker.cat = d.v || null;
    qsa("#pickerCats .chip").forEach(c=>c.classList.toggle("on", c.dataset.v===(d.v||"")));
    qs("#pickerList").innerHTML = pickerListHTML();
    qs("#pickerList").scrollTop = 0;
  },
  customFill(){
    editSnap();
    const have = S.custom.exos.map(e=>e.exoId);
    const target = sessionSize();
    const n = Math.max(have.length ? 1 : 3, target-have.length);
    const add = suggestComplement(have, Math.min(n, 4));
    if(!add.length){ toast("Aucun exercice disponible avec ton matériel"); return; }
    add.forEach(e=>{ S.custom.exos.push({ exoId:e.id, sets:e.sets, app:true }); freshIds.add(e.id); });
    customEdit = true; // la liste composée reste éditable jusqu'à « OK »
    save(); changed();
    // ce que l'app a visé : les muscles en retard sur la semaine, s'il y en a
    const t = stimTargets(add);
    toast(`${add.length} exercice${add.length>1?"s":""} ajouté${add.length>1?"s":""}${t.length ? ` · priorité : ${t.slice(0,2).map(r=>r.n.toLowerCase()).join(" et ")}, en retard cette semaine` : " par l'app"}`, "sparkle");
  },
  planDay(d){ openPlanDaySheet(+d.d); },
  planSet(d){
    const day = +d.d;
    S.templates.forEach(t=>{ t.days = (t.days||[]).filter(x=>x!==day); });
    if(d.id){ const t = S.templates.find(x=>x.id===d.id); if(t){ t.days.push(day); t.since = todayISO(); } }
    if(day===weekdayIdx(todayISO())) applyPlannedSession(true);
    // ouverte depuis « Ma semaine » : on y revient, le jour y est rempli
    save(); if(sheetStack.length){ dirtyOnClose = true; sheetBack(); } else { closeSheet(); changed(); }
    toast(d.id ? `Planifié le ${JOURS[(day+1)%7]}` : "Jour libéré");
  },
  templateMenu(d){
    const t = S.templates.find(x=>x.id===d.id); if(!t) return; tplMark();
    openModal(`<div class="tm-head r-${tplRegion(t)}"><span class="tc-bar"></span><div><div style="font-weight:700;font-size:calc(17rem/17)">${esc(t.n)}</div>
      <div class="hr-note" style="margin:2px 0 0">${nb(t.exos.length, "exercice")} · ${(t.days||[]).length?daysLabel(t.days):"aucun jour fixe"}</div></div></div>
      <div class="menu-list">
        <button data-a="startTemplate" data-id="${t.id}">${icon("play")}<span>Commencer maintenant</span></button>
        <button data-a="tplOpenEditor" data-id="${t.id}">${icon("edit")}<span>Modifier (exercices, jours, nom)</span></button>
        <button data-a="loadTemplate" data-id="${t.id}">${icon("repeat")}<span>Charger dans Ma séance</span></button>
        <button data-a="duplicateTemplate" data-id="${t.id}">${icon("bookmark")}<span>Dupliquer</span></button>
        <button class="danger" data-a="deleteTemplate" data-id="${t.id}">${icon("trash")}<span>Supprimer</span></button>
      </div>
      <button class="btn ghost" style="height:40px;margin-top:6px" data-a="tplMenuClose">Fermer</button>`);
  },
  toggleTpl(d, el){
    const open = !openTpls.has(d.id);
    if(open) openTpls.add(d.id); else openTpls.delete(d.id);
    const card = el && el.closest(".tpl-card2"), t = S.templates.find(x=>x.id===d.id);
    if(!card || !t) return changed();
    card.classList.toggle("open", open);
    el.setAttribute("aria-expanded", open);
    const ch = el.querySelector(".sec-chev"); if(ch) ch.classList.toggle("open", open);
    animateCollapse(qs(".clp", card), open, open ? tplBodyHTML(t) : null);
  },
  customMove(d){
    const i = +d.idx, j = i+parseInt(d.d,10), a = S.custom.exos;
    if(j<0 || j>=a.length) return;
    const [x] = a.splice(i, 1); a.splice(j, 0, x);
    save(); changed();
  },
  startTemplate(d){
    const t = S.templates.find(x=>x.id===d.id); if(!t) return;
    S.custom = { exos: clone(t.exos), name: t.n, tplId: t.id, planDate: todayISO() }; customEdit = false;
    closeSheet(); if(currentTab!=="today") switchTab("today");
    ACT.startCustom();
  },
  duplicateTemplate(d){
    const t = S.templates.find(x=>x.id===d.id); if(!t) return;
    const copy = { id:uid(), n:`${t.n} (copie)`, days:[], exos:clone(t.exos) };
    S.templates.splice(S.templates.indexOf(t)+1, 0, copy);
    openTpls.add(copy.id);
    save(); changed(); tplLeave(copy.id); toast("Séance dupliquée");
  },
  planNew(d){
    // même chemin que partout : on choisit les exercices, puis on enregistre la séance pour ce jour
    const day = +d.d, keep = !S.custom.tplId && S.custom.exos.length;
    if(keep){ S.custom.pendingDays = [day]; editSnap(); customEdit = true; } else { S.custom = { exos:[], pendingDays:[day] }; customEdit = false; }
    S.settings.todayTab = "custom"; closeSheet(); save();
    if(currentTab!=="today") switchTab("today"); else renderTodaySoft();
    if(!keep) ACT.customAddOpen();
  },
  pickerInfo(d){ const l = qs("#pickerList"); if(picker && l) picker.scroll = l.scrollTop; ACT.showExoInfo({ id:d.id }); },
  swapFromInfo(d){
    const idx = +d.idx;
    S.draft.exos[idx] = entryAt(S.draft.exos, EXO_MAP[d.id], idx);
    liveFocusIdx = idx; focusAnimDir = "r";
    closeSheet(); save(); refreshFocusRegion();
    toast(`Remplacé par ${EXO_MAP[d.id].n}`);
  },
  draftCount(d){
    // le nombre d'exercices ne concerne que la force : le bloc d'étirements reste à la fin
    const dir = parseInt(d.d,10), ex = S.draft.exos, main = mainExos(S.draft), firstCool = ex.findIndex(isStretchEntry);
    if(dir>0){
      if(main.length>=10) return;
      const add = suggestComplement(main.map(e=>e.exoId), 1)[0];
      if(!add){ toast("Aucun autre exercice disponible avec ton matériel"); return; }
      { const at = firstCool<0 ? ex.length : firstCool; ex.splice(at, 0, entryAt(ex, add, at)); } freshIds.add(add.id);
    } else {
      if(main.length<=1) return;
      ex.splice(ex.indexOf(main[main.length-1]), 1);
    }
    S.goals.exoCount = mainExos(S.draft).length; // retenu pour les prochaines propositions
    sfx("step", dir>0); save(); renderView("today");
  },
  setType(d){ regenerateDraft(d.v); renderTodaySoft(); },
  // exercice précédent / suivant de la séance en cours
  focusPrev(){ const n = S.draft ? S.draft.exos.length : 0; if(n>1){ liveFocusIdx = (liveFocusIdx-1+n)%n; focusAnimDir="l"; refreshFocusRegion(); } },
  focusNext(){ const n = S.draft ? S.draft.exos.length : 0; if(n>1){ liveFocusIdx = (liveFocusIdx+1)%n; focusAnimDir="r"; refreshFocusRegion(); } },
  warmGo(){ const W = S.draft && S.draft.warm; if(!W || W.end) return; W.end = Date.now() + W.moves[W.i][1]*1000; save(); sfx("go"); refreshFocusRegion(); },
  warmSkip(){ warmFinish(); sfx("swipe"); },
  startSession(){ if(S.draft.exos.length) liveStart(S.draft); },
  regenSession(d, el){
    // séance sur mesure : on relance la vraie réflexion avec les mêmes critères (et d'autres exercices)
    if(S.draft && S.draft.tailored && !S.draft.startedAt){ ACT.tailorGo({ spec:S.draft.tailored, avoid:new Set(S.draft.exos.map(e=>e.exoId)), from:el && el.closest && el.closest("button") }); return; }
    regenerateDraft(); renderTodaySoft();
    toast(S.draft && S.draft.tries>1 ? `Nouvelle proposition · ${S.draft.tries} combinaisons comparées` : "Nouvelle proposition");
    // l'icône du bouton fait un tour : on voit que c'est bien une autre proposition
    const ic = qs('#v-today [data-a="regenSession"] svg');
    if(ic && ic.animate && !reducedMotion()) try{ ic.animate([{ transform:"rotate(-360deg)" }, { transform:"none" }], { duration:600, easing:"cubic-bezier(.32,.72,0,1)" }); }catch(e){}
  },
  dropImported(){
    confirmSheet({ title:"Revenir à la suggestion automatique ?", html:"Le programme importé restera disponible pour une prochaine séance.", ok:"Revenir à l'auto", onOk:()=>{ S.draft = generateEngineSession(); liveFocusIdx=0; save(); renderTodaySoft(); } });
  },
  removeExo(d, el){
    if(!S.draft) return;
    const row = el && !S.draft.startedAt && el.closest(".row");
    if(row && row.classList.contains("leaving")) return;   // double toucher : une seule ligne retirée
    sfx("remove");
    if(S.draft.startedAt) closeSheet();
    const draft = S.draft, i = +d.idx;
    const go = ()=>{
      const [ex] = draft.exos.splice(i,1); if(!ex) return;
      if(liveFocusIdx>=draft.exos.length) liveFocusIdx = Math.max(0,draft.exos.length-1);
      changed();
      toast(`Retiré : ${EXO_MAP[ex.exoId] ? EXO_MAP[ex.exoId].n : "exercice"}`, null, ()=>{
        if(S.draft!==draft || draft.exos.includes(ex)) return;
        draft.exos.splice(Math.min(i, draft.exos.length), 0, ex); if(draft.startedAt) liveFocusIdx = Math.min(i, draft.exos.length-1); changed();
      });
    };
    if(row){ row.classList.add("leaving"); setTimeout(go, 220); } else go();
  },
  // en séance (souvent en fin de séance, « encore un exercice ») : le nombre de séries se choisit dans la feuille
  addExoOpen(){
    openPicker({ title:"Ajouter des exercices", multi:true, sets:3, exclude:new Set(S.draft.exos.map(e=>e.exoId)), onDone:ids=>{
      const n = picker && picker.sets || 3;
      ids.forEach(id=>S.draft.exos.push(entryAt(S.draft.exos, EXO_MAP[id], S.draft.exos.length, n)));
      completeShown = false;
      closeSheet(); changed();
    }});
  },
  pickerSets(d){ if(!picker) return; picker.sets = Math.max(1, Math.min(8, (picker.sets||3) + (+d.d||0))); const sp = qs(".pk-sets .mini-step span"); if(sp) sp.textContent = picker.sets; sfx("step", +d.d>0); },
  // nombre de séries d'un exercice en cours (menu « … ») : jamais moins que les séries déjà faites, ni que 1
  focusSets(d){
    const ex = S.draft && S.draft.exos[+d.exi]; if(!ex) return;
    const done = ex.sets.filter(s=>s.done).length;
    if(+d.d>0){ if(ex.sets.length>=12) return; const last = ex.sets[ex.sets.length-1]; ex.sets.push({ reps:last?last.reps:null, weight:last?last.weight:null, done:false }); }
    else { if(ex.sets.length<=Math.max(1, done)) return; const k = ex.sets.map(s=>s.done).lastIndexOf(false); if(k<0) return; ex.sets.splice(k, 1); }
    ex.targetSets = ex.sets.length; completeShown = false;
    sfx("step", +d.d>0); haptic(6); save(); refreshFocusRegion();
    const sp = qs('#overlay .fm-sets .mini-step span'); if(sp) sp.textContent = ex.sets.length;
    qsa('#overlay .fm-sets [data-a="focusSets"]').forEach(b=>{ b.disabled = +b.dataset.d<0 ? ex.sets.length<=Math.max(1, done) : ex.sets.length>=12; });
  },
  swapExoOpen(d){
    const idx = +d.idx;
    const cur = EXO_MAP[S.draft.exos[idx].exoId];
    // un étirement se remplace par un autre étirement (tous muscles), un exercice par un exercice du même muscle ;
    // en tête, les meilleurs équivalents (même mouvement, ton matériel, tes habitudes) avec leur dose
    openPicker({ title:"Remplacer "+cur.n, muscle:isStretch(cur) ? null : cur.muscles[0], cat:isStretch(cur) ? "stretch" : null, exclude:new Set(S.draft.exos.map(e=>e.exoId)),
      suggest:smartReplacements(S.draft, idx), onDone:ids=>{
      // une proposition de l'app remplacée : retenu (après deux fois, l'app le propose moins)
      if(S.draft.source==="engine"){ const sw = S.prefs.swapped || (S.prefs.swapped = {}); sw[cur.id] = Math.min(9, (sw[cur.id] || 0) + 1); }
      S.draft.exos[idx] = replacementEntry(S.draft, idx, EXO_MAP[ids[0]]);
      closeSheet(); changed();
    }});
  },
  pickerTap(d){
    if(!picker) return;
    if(!picker.multi){ picker.onDone([d.id]); return; }
    const i = picker.selected.indexOf(d.id);
    if(i>=0) picker.selected.splice(i,1); else picker.selected.push(d.id);
    pickerSyncRows(d.id, i<0);
    haptic(6);
    refreshPickerFooter();
  },
  pickerMuscle(d){
    picker.muscle = d.v || null;
    qsa("#pickerChips .chip").forEach(c=>c.classList.toggle("on", c.dataset.v===(d.v||"")));
    qs("#pickerList").innerHTML = pickerListHTML();
  },
  pickerDone(){ if(picker && picker.selected.length) picker.onDone(picker.selected.slice()); },
  // fermer le choix avec des exercices cochés : on demande, au lieu de perdre la sélection
  pickerAsk(){
    const l = qs("#pickerList"); if(l) picker.scroll = l.scrollTop;
    const p = picker, n = p.selected.length;
    actionSheet({ label:"Exercices choisis", msg:`${nb(n, "exercice")} ${n>1?"cochés":"coché"}.`,
      actions:[{ t:`Ajouter ${nb(n, "exercice")}`, run:()=>p.onDone(p.selected.slice()) }, { t:"Ignorer la sélection", danger:true, run:()=>{ if(picker===p) picker = null; } }],
      cancel:"Continuer à choisir", cancelA:"pickerResume" });
  },
  pickerResume(){ if(picker) renderPickerSheet(); else closeSheet(); },

  // --- Ma séance ---
  customAddOpen(){
    openPicker({ title:"Choisir des exercices", multi:true, exclude:new Set(S.custom.exos.map(e=>e.exoId)), onDone:ids=>{
      editSnap();
      if(typeof moFlipCapture==="function") moFlipCapture("#v-today .row");
      ids.forEach(id=>{ S.custom.exos.push({ exoId:id, sets:EXO_MAP[id].sets }); freshIds.add(id); });
      customEdit = true; // en train de composer : la liste reste éditable (séries, retrait, Compléter) jusqu'à « OK »
      closeSheet(); save(); changed();
    }});
  },
  customSets(d){
    const e = S.custom.exos[+d.idx];
    e.sets = Math.max(1, Math.min(10, e.sets+parseInt(d.d,10)));
    changed();
  },
  customRemove(d, el){
    const row = el && el.closest(".row");
    if(row && row.classList.contains("leaving")) return;   // double toucher : une seule ligne retirée
    sfx("remove");
    const i = +d.idx;
    const go = ()=>{
      if(typeof moFlipCapture==="function") moFlipCapture("#v-today .row");
      const [ex] = S.custom.exos.splice(i,1); if(!ex) return; changed();
      const list = S.custom.exos;
      toast(`Retiré : ${EXO_MAP[ex.exoId] ? EXO_MAP[ex.exoId].n : "exercice"}`, null, ()=>{ if(S.custom.exos!==list || list.includes(ex)) return; list.splice(Math.min(i, list.length), 0, ex); changed(); });
    };
    if(row){ row.classList.add("leaving"); setTimeout(go, 220); } else go();
  },
  customClear(){
    confirmSheet({ title:"Vider ma séance ?", html:"Les exercices choisis seront retirés. Mes séances ne changent pas.", ok:"Vider", danger:true,
      onOk:()=>{ S.custom = { exos:[] }; save(); renderTodaySoft(); } });
  },
  startExpress(){
    if(S.draft && S.draft.startedAt) return;
    const s = buildExpressSession(); if(!s.exos.length) return;
    tipClose();
    liveStart(s);
  },
  startCustom(){
    if(!S.custom.exos.length) return;
    const d = buildCustomSession(S.custom.exos, S.custom.name), planned = plannedTemplate();
    if(S.custom.tplId){ d.tplId = S.custom.tplId; d.planned = !!planned && planned.id===S.custom.tplId; }
    liveStart(d);
  },
  saveTemplateOpen(){
    // « Ma séance » s'enregistre via l'éditeur, pré-rempli (et relié à sa séance si elle en vient)
    openTplEditor(S.custom.tplId || null, { n:S.custom.name||"", exos:S.custom.exos.map(e=>({ exoId:e.exoId, sets:e.sets })), fromCustom:true, lite:true,
      ...(S.custom.tplId ? {} : { days:(S.custom.pendingDays||[]).slice() }) });
  },

  missCatchUp(d){
    const t = S.templates.find(x=>x.id===d.id); if(!t) return;
    S.custom = { exos: clone(t.exos), name: t.n, tplId: t.id, planDate: todayISO() };
    S.settings.todayTab = "custom"; t.exos.forEach(e=>freshIds.add(e.exoId));
    customEdit = false; tipClose(); save(); renderTodaySoft(); toast(`« ${t.n} » est prête`, "repeat");
  },
  // « Laisser passer » écarte toutes les séances manquées de la semaine (avant : une seule, la suivante réapparaissait)
  missSkip(){ const keys = missedAll().map(m=>m.iso+":"+m.t.id), from = addDaysISO(todayISO(), -14);
    S.meta.missSkips = (Array.isArray(S.meta.missSkips) ? S.meta.missSkips : []).filter(k=>k.slice(0,10)>=from).concat(keys);
    delete S.meta.missSkip; tipClose(); save(); changed(); },
  loadTemplate(d){
    const t = S.templates.find(x=>x.id===d.id); if(!t) return;
    S.custom = { exos: clone(t.exos), name: t.n, tplId: t.id }; S.settings.todayTab = "custom"; customEdit = false;
    t.exos.forEach(e=>freshIds.add(e.exoId));
    closeSheet(); save(); renderTodaySoft(); if(currentTab!=="today") switchTab("today"); toast(`« ${t.n} » est prête`);
  },
  deleteTemplate(d){
    const t = S.templates.find(x=>x.id===d.id); if(!t) return;
    confirmSheet({ title:`Supprimer « ${t.n} » ?`, html:"Elle sera retirée de Mes séances, avec ses jours prévus. L'historique ne change pas.", ok:"Supprimer", danger:true, onOk:()=>{
      const i = S.templates.indexOf(t), wasCustom = S.custom.tplId===d.id;
      S.templates = S.templates.filter(x=>x.id!==d.id);
      if(wasCustom) delete S.custom.tplId;
      save(); changed(); if(tplBack) tplLeave();
      toast(`« ${t.n} » supprimée`, "trash", ()=>{
        if(S.templates.some(x=>x.id===t.id)) return;
        S.templates.splice(Math.min(i, S.templates.length), 0, t); if(wasCustom) S.custom.tplId = t.id; save(); changed();
      });
    } });
  },

  // --- séance en cours ---
  // navigation en boucle : après le dernier exercice on revient au premier, et inversement
  focusJump(d){ const ni=+d.idx; focusAnimDir = ni>liveFocusIdx?"r":ni<liveFocusIdx?"l":null; liveFocusIdx=ni; refreshFocusRegion(); },
  jumpFromOverview(d){ const ni=+d.idx; focusAnimDir = ni>liveFocusIdx?"r":ni<liveFocusIdx?"l":null; liveFocusIdx=ni; closeSheet(); refreshFocusRegion(); },

  holdStart(d){
    const exi = +d.exi, ex = S.draft.exos[exi], st = ex.sets.find(s=>!s.done); if(!st) return;
    if(restState) stopRestTimer();
    hold = { exi, target: Math.max(5, st.reps||30), phase:"prep", t0: Date.now(), lastTick:3 };
    clearInterval(holdTimer); holdTimer = setInterval(holdTick, 100);
    sfx("restTick"); haptic(12); refreshFocusRegion();
  },
  holdStop(){
    if(!hold) return;
    if(hold.phase==="prep"){ clearInterval(holdTimer); hold = null; refreshFocusRegion(); return; }
    holdFinish((Date.now()-hold.t0)/1000);
  },
  setEffort(d, el){
    const src = restState && restState.src; if(!src) return;
    const st = S.draft.exos[src.exi] && S.draft.exos[src.exi].sets[src.si]; if(!st) return;
    const v = +d.v; st.effort = st.effort===v ? 0 : v;
    const box = el && el.closest(".ef-opts");
    if(box) qsa("button", box).forEach(b=>{ const on = +b.dataset.v===st.effort; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    sfx("seg"); haptic(6); save();
  },
  swapHarder(d){
    const i = +d.idx, ex = S.draft.exos[i]; if(!ex || !ex.harder || !EXO_MAP[ex.harder]) return;
    const h = EXO_MAP[ex.harder];
    const entry = entryAt(S.draft.exos, h, i, ex.sets.length);
    // les séries déjà faites restent acquises sur l'exercice d'origine
    if(ex.sets.some(s=>s.done)){ ex.sets = ex.sets.filter(s=>s.done); delete ex.harder; S.draft.exos.splice(i+1, 0, entry); liveFocusIdx = i+1; }
    else S.draft.exos[i] = entry;
    focusAnimDir = "r"; save(); refreshFocusRegion(); sfx("open");
    toast(`Place à « ${h.n} »`);
  },
  toggleFlow(){
    S.settings.flow = circuitMode() ? "classic" : "circuit"; save(); closeSheet();
    toast(circuitMode() ? "Après chaque repos : exercice suivant" : "Toutes les séries d'un exercice, puis le suivant");
    refreshFocusRegion();
  },
  favToggle(d, el){
    const on = toggleFavorite(d.id), n = EXO_MAP[d.id] ? EXO_MAP[d.id].n : "Exercice";
    if(el && el.classList.contains("fav-toggle")){ el.classList.toggle("on", on); el.setAttribute("aria-pressed", on); el.setAttribute("aria-label", on ? "Retirer des favoris" : "Ajouter aux favoris");
      el.classList.remove("pop"); if(on){ void el.offsetWidth; el.classList.add("pop"); } }
    haptic(10); sfx(on ? "fav" : "close"); closeModalIfMenu();
    toast(on ? `Ajouté aux favoris : ${n}` : `Retiré des favoris : ${n}`, "star");
    if(picker){ const l = qs("#pickerList"); if(l) l.innerHTML = pickerListHTML(); }
  },
  // « ••• » : ce qui sert rarement ; l'exercice affiché, ou celui qui vient d'être fait pendant le repos
  focusMenu(){
    if(!S.draft || !S.draft.exos.length) return;
    const src = restState && restState.src, i = Math.min(src && S.draft.exos[src.exi] ? src.exi : liveFocusIdx, S.draft.exos.length-1), ex = S.draft.exos[i], def = EXO_MAP[ex.exoId];
    // « Corriger » : l'exercice affiché s'il a des séries faites, sinon celui de la dernière série validée
    const dn = ex.sets.filter(s=>s.done).length, fix = dn ? i : lastDoneExo(), left = ex.sets.some(s=>!s.done);
    openModal(`<div class="tm-head">${exoIcon(def,"sm")}<div class="tm-n">${esc(def.n)}</div></div>
      <div class="menu-list">
        <button data-a="showExoInfo" data-id="${def.id}">${icon("search")}<span>Fiche et technique</span></button>
        ${left ? `<button data-a="swapExoOpen" data-idx="${i}">${icon("swap")}<span>Remplacer l'exercice</span></button>` : ""}
        <div class="fm-sets">${icon("repeat")}<span>Séries</span><div class="mini-step"><button data-a="focusSets" data-exi="${i}" data-d="-1" aria-label="Une série de moins" ${ex.sets.length<=Math.max(1, dn) ? "disabled" : ""}>−</button><span>${ex.sets.length}</span><button data-a="focusSets" data-exi="${i}" data-d="1" aria-label="Une série de plus" ${ex.sets.length>=12 ? "disabled" : ""}>+</button></div></div>
        ${isTimed(def) && left && !hold ? `<button data-a="validateSet" data-exi="${i}">${icon("check")}<span>Valider sans chrono</span></button>` : ""}
        ${fix>=0 ? `<button data-a="editDoneSets" data-exi="${fix}">${icon("edit")}<span>Corriger ${dn ? "les séries faites" : `« ${esc(EXO_MAP[S.draft.exos[fix].exoId].n)} »`}</span></button>` : ""}
        <button data-a="openOverview">${icon("list")}<span>Exercices de la séance</span></button>
        <button data-a="toggleFlow">${icon("repeat")}<span>${circuitMode() ? "Enchaîner : un exercice après l'autre" : "Enchaîner : toutes les séries d'abord"}</span></button>
      </div>
      <button class="btn ghost" style="height:40px;margin-top:6px" data-a="closesheet">Fermer</button>`);
  },
  openOverview(){ openSheet(`<div class="sheet-hd"><span class="t">Exercices de la séance</span><button class="icon-btn" data-a="closesheet" aria-label="Fermer">${icon("close")}</button></div><div class="sheet-body">${overviewBodyHTML()}</div>`); },
  removeExoOverview(d){
    const draft = S.draft, i = +d.idx, [ex] = draft.exos.splice(i,1); if(!ex) return;
    toast(`Retiré : ${EXO_MAP[ex.exoId] ? EXO_MAP[ex.exoId].n : "exercice"}`, null, ()=>{
      if(S.draft!==draft || draft.exos.includes(ex)) return;
      draft.exos.splice(Math.min(i, draft.exos.length), 0, ex); save(); refreshFocusRegion();
      const b = qs(".sheet-body"); if(b && qs("#overlay").classList.contains("open")) b.innerHTML = overviewBodyHTML();
    });
    if(liveFocusIdx>=S.draft.exos.length) liveFocusIdx = Math.max(0,S.draft.exos.length-1);
    save();
    refreshFocusRegion();
    const body = qs(".sheet-body");
    if(body) body.innerHTML = overviewBodyHTML();
  },

  addSetFocus(d){
    const ex = S.draft.exos[+d.exi];
    const last = ex.sets[ex.sets.length-1];
    ex.sets.push({ reps:last?last.reps:null, weight:last?last.weight:null, done:false, rpe:null });
    ex.targetSets = ex.sets.length;
    completeShown = false;
    closeSheet(); save(); refreshFocusRegion();
  },
  // un changement se reporte sur les séries suivantes non validées qui avaient la même valeur
  stepReps(d){
    const ex = S.draft.exos[+d.exi], st = ex.sets[+d.si], old = st.reps;
    const v = Math.max(0,(old||0)+parseInt(d.d,10));
    ex.sets.forEach((s,i)=>{ if(i>=+d.si && !s.done && s.reps===old) s.reps = v; });
    st.reps = v;
    valRoll = { f:"reps", d: parseInt(d.d,10)>0 ? "up" : "down" }; sfx("step", parseInt(d.d,10)>0);
    save(); if(!patchFocusSteps(+d.exi)) refreshFocusRegion();
  },
  stepWeight(d){
    const ex = S.draft.exos[+d.exi], def = EXO_MAP[ex.exoId], st = ex.sets[+d.si], old = st.weight;
    const v = stepWeightValue(def, old||0, parseInt(d.d,10));
    ex.sets.forEach((s,i)=>{ if(i>=+d.si && !s.done && s.weight===old) s.weight = v; });
    st.weight = v;
    valRoll = { f:"weight", d: parseInt(d.d,10)>0 ? "up" : "down" }; sfx("step", parseInt(d.d,10)>0);
    save(); if(!patchFocusSteps(+d.exi)) refreshFocusRegion();
  },

  validateSet(d, el){
    const exi = +d.exi;
    const ex = S.draft && S.draft.exos[exi], def = ex && EXO_MAP[ex.exoId];
    if(!def) return;   // séance déjà terminée (double appui) ou exercice disparu
    const si = ex.sets.findIndex(s=>!s.done);
    if(si<0) return;
    S.draft.lastSetAt = Date.now();
    if(el && el.closest && el.closest("#overlay")) closeSheet();   // « Valider sans chrono », depuis le menu
    const st = ex.sets[si]; liveLast = exi;
    // record : meilleur que l'historique ET que les séries déjà validées aujourd'hui
    const w = st.weight||0, r = st.reps||0;
    if(isLivePR(def, ex.sets.filter(s=>s.done), w, r)){
      st.pr = true;
      S.meta.prCount = (S.meta.prCount||0)+1;
    }
    // mieux que la même série la dernière fois : petit retour immédiat (le record a déjà le sien)
    const ref = !st.pr && S.settings.beat!==false && !isStretch(def) ? beatRef(ex.exoId, si) : null;
    const beat = !!ref && daysBetween(ref.date, todayISO())<21 && beatCmp(def, st, ref)>0;
    const tired = !beat && !!ref && daysBetween(ref.date, todayISO())<21 && !(ref.goal>ref.reps) && beatTired(def, st, ref, liveFatigue(S.draft, ex));
    // ordre réel des exercices (on peut passer de l'un à l'autre) : sert à mesurer la fatigue
    if(ex.first==null) ex.first = S.draft.seq = (S.draft.seq||0)+1;
    st.done = true;
    { const fin = ex.sets.every(s=>s.done), rest = S.draft.exos.some(e=>e.sets.some(s=>!s.done));
      // record > exercice terminé > mieux que la dernière fois > série (la fin de séance a son propre son)
      sfx(st.pr ? "pr" : fin || !rest ? "exo" : beat || tired ? "beat" : "set"); }
    haptic(st.pr ? [25, 40, 25] : beat || tired ? 20 : 18); // une vibration nette (deux pour un record)
    const over = !ex.sets.some(s=>!s.done), ni = nextUndone(exi);
    // l'anneau avance, le centre dit ce que la série vient de gagner (live.js), puis le repos prend la place
    const G = gainShow(def, st, { exi, si }, ref, st.pr ? "pr" : beat ? "beat" : tired ? "tired" : "", over);
    if(ni>=0){
      if(over) liveFocusIdx = ni;
      startRestTimer(S.draft.express ? Math.min(45, restFor(def)) : restFor(def), def.n, over ? ni : exi, over, { exi, si });
    } else stopRestTimer();
    save();
    refreshFocusRegion();
    if(st.pr && liveRing) liveRing.burst();
    // dernière série : l'annonce passée, la séance se termine toute seule (pas de bouton de plus)
    if(ni<0) setTimeout(()=>{ if(S.draft && S.draft.startedAt && !liveCounts(S.draft).left) finalizeSession(); }, G.until-Date.now());
  },

  showExoInfo(d){
    const e = EXO_MAP[d.id];
    if(!e) return;
    const region = regionOf(e);
    const opener = ()=>ACT.showExoInfo({ id:e.id });
    // le contexte se lit après l'empilement : on ouvre d'abord, puis on dessine le contenu
    openSheet(`<div class="sheet-hd"><span class="t">Fiche exercice</span></div><div class="sheet-body"></div>`, { child:true, restore:opener });
    const ctx = infoContext(), canBack = sheetCanGoBack();
    // l'étoile des favoris, toujours au même endroit : en haut à droite de la fiche
    const favBtn = `<button class="icon-btn fav-toggle ${isIncluded(e.id)?"on":""}" data-a="favToggle" data-id="${e.id}" aria-pressed="${isIncluded(e.id)}" aria-label="${isIncluded(e.id)?"Retirer des favoris":"Ajouter aux favoris"}">${ii("star")}</button>`;
    const hd = canBack ? `<button class="te-cancel" data-a="sheetBack">${icon("chev")}<span>Retour</span></button><span class="t">Fiche exercice</span><span class="hd-acts">${favBtn}</span>`
      : `<span class="t">Fiche exercice</span><span class="hd-acts">${favBtn}<button class="icon-btn" data-a="closesheet" aria-label="Fermer">${icon("close")}</button></span>`;
    const pr = exoPRs(e.id), last = lastPerformance(e.id);
    const live = S.draft && S.draft.startedAt;
    const cat = EXO_CATS.find(c=>c.id===exoCategory(e));
    // une seule carte, deux lignes à filets (comme le récapitulatif d'Apple Forme) : le conseil, puis ton historique
    const facts = `<div class="exo-facts">
        <div class="ef-row"><div><b>${e.sets} × ${e.repsMin}–${e.repsMax}</b><span>${isTimed(e)?"secondes":"répétitions"} conseillées</span></div>
          <div><b>${restFor(e)} s</b><span>de repos</span></div>
          <div><b>${e.uni?"1 côté":"2 côtés"}</b><span>${e.uni?"à la fois":"en même temps"}</span></div></div>
        ${pr.count ? `<div class="ef-row"><div><b>${pr.count}</b><span>séance${pr.count>1?"s":""}</span></div>
          <div><b>${pr.maxWeight?fmtLoad(e, pr.maxWeight):"–"}</b><span>record charge</span></div>
          <div><b>${last?fmtRelative(last.session.date):"–"}</b><span>dernière fois</span></div></div>`
        : `<div class="ef-note">${ii("sparkle")}<span>Première séance : commence léger pour trouver la bonne charge.</span></div>`}
      </div>`;
    const similar = availableExos().filter(x=>x.id!==e.id && x.muscles[0]===e.muscles[0]).slice(0,4);
    const liveIdx = live ? S.draft.exos.findIndex(x=>x.exoId===e.id) : -1;
    const simHTML = similar.length ? `<h2 class="sh">Même muscle principal</h2><div class="group">${similar.map(x=>`<div class="row">
        <button class="row-main" data-a="showExoInfo" data-id="${x.id}">${exoIcon(x)}<div class="grow"><div class="t">${esc(x.n)}</div><div class="s">${catLabel(x)}</div></div><span class="info-dot">i</span></button>
        ${liveIdx>=0 && ctx!=="picker" ? `<button class="chip" data-a="swapFromInfo" data-idx="${liveIdx}" data-id="${x.id}">Remplacer</button>` : infoAddButton(x.id, true)}
      </div>`).join("")}</div>` : "";
    const sheetEl = qs("#overlay .sheet");
    sheetEl.innerHTML = `<div class="sheet-grab"></div><div class="sheet-hd${canBack?" te-hd":""}">${hd}</div>
      <div class="sheet-body">
      <div class="exo-hero r-${region}">
        <div class="exo-stage r-${region}">${exoAnimSVG(e)}</div>
        <div class="nm">${esc(e.n)}</div>${e.aka ? `<div class="nm-aka">${esc(e.aka)}</div>` : ""}
        <div class="exo-tags"><span class="rtag r-${region}">${REGIONS[region].n}</span><span class="etag">${sfIcon(EQUIP_GLYPH[cat.id]||"wrench", "gray", "xs")} ${esc(cat.n)}</span>${e.equip.includes("bench")?`<span class="etag">+ banc</span>`:""}</div>
      </div>
      <div class="exo-muscle-chips">${e.muscles.map((m,i)=>`<span class="chip mchip ${i===0?"main":""}">${MUSCLE_MAP[m].n}${i===0?" <small>principal</small>":""}</span>`).join("")}</div>
      ${e.muscles.some(m=>m!=="cardio") ? `<div class="exo-mm">${exoMuscleMap(e)}</div>` : ""}
      ${facts}
      <h2 class="sh">Exécution</h2>
      <div class="cue-list">${e.cues.map((c,i)=>`<div class="cue-item" style="animation-delay:${i*0.07}s"><div class="cue-num">${i+1}</div><div class="cue-txt">${esc(c)}</div></div>`).join("")}</div>
      <div class="safety-box"><div class="lbl">Sécurité</div><div class="txt">${esc(e.safety)}</div></div>
      ${simHTML}
      <div class="btnrow col">
        ${infoAddButton(e.id)}
        ${pr.count ? `<button class="btn secondary" data-a="openExoChart" data-id="${e.id}">Voir ma progression</button>` : ""}
      </div>
      </div>`;
  },
  // « Ajouter » depuis une fiche : agit sur la séance d'où l'on vient (sélection de la liste,
  // séance en cours, séance proposée ou Ma séance), puis ramène à cette séance
  infoAdd(d){
    const id = d.id, def = EXO_MAP[id]; if(!def) return;
    const ctx = infoContext();
    if(ctx==="picker"){
      if(!picker.multi){ picker.onDone([id]); return; }
      const i = picker.selected.indexOf(id);
      if(i>=0) picker.selected.splice(i,1); else picker.selected.push(id);
      // retour à la liste (gardée telle quelle sous la fiche) : sélection visible et bouton « Ajouter n » à jour
      pickerSyncRows(id, i<0); refreshPickerFooter();
      while(sheetStack.length && !sheetStack[sheetStack.length-1].isPicker) sheetStackPop();
      sheetBack();
      toast(i>=0 ? "Retiré de la sélection" : "Ajouté à la sélection", "check");
      return;
    }
    if(ctx==="live" || ctx==="proposal"){
      if(S.draft.exos.some(x=>x.exoId===id)) return;
      S.draft.exos.push(entryAt(S.draft.exos, def, S.draft.exos.length));
      save(); closeSheet(); changed();
      toast(ctx==="live" ? "Ajouté à la séance en cours" : "Ajouté à la séance proposée", "check");
      return;
    }
    ACT.addToCustom({ id });
  },
  addToCustom(d){
    if(S.custom.exos.some(x=>x.exoId===d.id)) return;
    S.custom.exos.push({ exoId:d.id, sets:EXO_MAP[d.id].sets });
    freshIds.add(d.id);
    save(); closeSheet(); changed(); toast("Ajouté à Ma séance");
  },

  // « Terminer » : enregistrer, abandonner ou continuer, dans une seule feuille d'actions (tout fait : on enregistre)
  finishSession(){
    if(!S.draft) return;
    const c = liveCounts(S.draft);
    if(c.done && !c.left) return finalizeSession();
    finishSheet();
  },
  // abandon immédiat, mais rattrapable 5 s (« Annuler » dans le message)
  abandonNow(){
    const draft = S.draft, idx = liveFocusIdx; if(!draft) return;
    closeSheet(); S.draft = null; liveFocusIdx = 0; stopRestTimer(); save(); renderViewAnimated("today");
    toast("Séance abandonnée", "trash", ()=>{ if(S.draft && S.draft.startedAt) return; S.draft = draft; liveFocusIdx = idx; save(); renderViewAnimated("today"); });
  },
});
function finishSheet(){
  const c = liveCounts(S.draft);
  actionSheet({ label:"Terminer la séance", cancel:"Reprendre la séance", onYes:finalizeSession,
    msg: c.done ? `${nb(c.done, "série")} sur ${c.total} faite${c.done>1?"s":""}. Les séries non validées ne seront pas enregistrées.` : "Aucune série validée : il n'y a rien à enregistrer.",
    actions: [...(c.done ? [{ a:"confirmYes", t:"Enregistrer et terminer" }] : []), { a:"abandonNow", t:"Abandonner la séance", danger:true }] });
}
VIEWS.today = renderToday;

// ---------- corriger une série déjà validée (v4.0) ----------
// Répétitions et charge ajustables, ou validation annulée (la série redevient à faire). Le record
// de la série est recalculé avec la même règle qu'en direct.
function draftSetIsPR(ex, si){
  const st = ex.sets[si], def = EXO_MAP[ex.exoId];
  return !!def && isLivePR(def, ex.sets.filter((s,i)=>s.done && i<si), st.weight||0, st.reps||0);
}
function setPRFlag(ex, si){
  const st = ex.sets[si], was = !!st.pr, now = st.done && draftSetIsPR(ex, si);
  if(was!==now){ st.pr = now || undefined; if(!now) delete st.pr; S.meta.prCount = Math.max(0, (S.meta.prCount||0) + (now?1:-1)); }
}
function doneSetsBodyHTML(exi){
  const ex = S.draft && S.draft.exos[exi]; if(!ex) return "";
  const def = EXO_MAP[ex.exoId], lt = loadableTypeOf(def), unit = isTimed(def) ? "s" : "reps";
  const rows = ex.sets.map((s,si)=>!s.done ? "" : `<div class="row ds-row">
      <span class="ds-n">${si+1}</span>
      <div class="ds-f"><div class="mini-step"><button data-a="dsStep" data-exi="${exi}" data-si="${si}" data-f="reps" data-d="-1" aria-label="Moins de ${unit}">−</button><span>${s.reps||0}</span><button data-a="dsStep" data-exi="${exi}" data-si="${si}" data-f="reps" data-d="1" aria-label="Plus de ${unit}">+</button></div><small>${unit}</small></div>
      ${lt ? `<div class="ds-f"><div class="mini-step"><button data-a="dsStep" data-exi="${exi}" data-si="${si}" data-f="weight" data-d="-1" aria-label="Charge plus légère">−</button><span>${lt==="bands" ? esc(bandLabel(s.weight||1)).slice(0,6) : fmtDec(s.weight||0)}</span><button data-a="dsStep" data-exi="${exi}" data-si="${si}" data-f="weight" data-d="1" aria-label="Plus lourd">+</button></div><small>${lt==="bands"?"élastique":"kg"}</small></div>` : ""}
      ${s.pr ? `<span class="ds-pr" title="Record">${ii("bolt")}</span>` : ""}
      <button class="icon-btn ds-undo" data-a="dsUndo" data-exi="${exi}" data-si="${si}" aria-label="Annuler la validation de la série ${si+1}">${icon("undo")}</button>
    </div>`).join("");
  return `<div class="group">${rows || `<div class="row"><div class="grow s">Aucune série validée.</div></div>`}</div>`;
}
function openDoneSets(exi){
  const def = EXO_MAP[S.draft.exos[exi].exoId];
  openSheet(`<div class="sheet-hd"><span class="t">Séries faites · ${esc(def.n)}</span><button class="icon-btn" data-a="closesheet" aria-label="Fermer">${icon("close")}</button></div><div class="sheet-body" id="dsBody">${doneSetsBodyHTML(exi)}</div>`);
}
Object.assign(ACT, {
  editDoneSets(d){ if(S.draft && S.draft.exos[+d.exi]) openDoneSets(+d.exi); },
  dsStep(d){
    const exi = +d.exi, si = +d.si, ex = S.draft && S.draft.exos[exi]; if(!ex || !ex.sets[si] || !ex.sets[si].done) return;
    const st = ex.sets[si], def = EXO_MAP[ex.exoId], dir = parseInt(d.d,10);
    if(d.f==="reps") st.reps = Math.min(9999, Math.max(0, (st.reps||0)+dir*(isTimed(def) ? 5 : 1)));
    else st.weight = stepWeightValue(def, st.weight||0, dir);
    ex.sets.forEach((s,i)=>{ if(s.done && i>=si) setPRFlag(ex, i); });
    sfx("step", dir>0); save(); refreshFocusRegion();
    const b = qs("#dsBody"); if(b) b.innerHTML = doneSetsBodyHTML(exi);
  },
  dsUndo(d){
    const exi = +d.exi, si = +d.si, ex = S.draft && S.draft.exos[exi]; if(!ex || !ex.sets[si]) return;
    const st = ex.sets[si];
    if(st.pr){ S.meta.prCount = Math.max(0, (S.meta.prCount||0)-1); delete st.pr; }
    st.done = false; delete st.effort;
    ex.sets.forEach((s,i)=>{ if(s.done && i>si) setPRFlag(ex, i); });
    if(restState && restState.src && restState.src.exi===exi && restState.src.si===si) stopRestTimer();
    liveFocusIdx = exi; sfx("remove"); save(); refreshFocusRegion();
    const b = qs("#dsBody");
    if(!ex.sets.some(s=>s.done)) closeSheet(); else if(b) b.innerHTML = doneSetsBodyHTML(exi);
    toast(`Série ${si+1} à refaire`);
  },
});
