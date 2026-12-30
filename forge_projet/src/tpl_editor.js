// ================= ÉDITEUR DE SÉANCES ENREGISTRÉES & PROGRAMME DE LA SEMAINE =================
// Un seul éditeur pour toutes les séances : celle du jour (`today` : ses exercices, puis on choisit si c'est pour
// aujourd'hui seulement), une séance de Mes séances (nom, exercices, jours) ou une nouvelle. `lite` : seulement le nom
// et les jours, pour enregistrer une séance déjà faite. Chaque exercice est une ligne ; la toucher déplie ses réglages.
// Le programme de la semaine génère plusieurs séances d'un coup et les place.

// ---------- une ligne d'exercice : séries et charge ----------
// ce qu'une séance enregistrée garde d'un exercice (w : charge choisie ; absente, l'app choisit : « Auto »)
const planExo = x=>x.w>0 ? { exoId:x.exoId, sets:x.sets, w:x.w } : { exoId:x.exoId, sets:x.sets };
function planCtlHTML(x, i){
  const d = EXO_MAP[x.exoId], b = (a, k, t, l, off)=>`<button data-a="${a}" data-i="${i}" data-d="${k}" aria-label="${l}, ${esc(d.n)}"${off ? " disabled" : ""}>${t}</button>`;
  return `<div class="pl-ctl"><div class="pl-r"><span>Séries</span><div class="mini-step">${b("tplEdSets", -1, "−", "Une série de moins", x.sets<=1)}<span><b>${x.sets}</b></span>${b("tplEdSets", 1, "+", "Une série de plus", x.sets>=10)}</div></div>
    ${loadableTypeOf(d) ? `<div class="pl-r"><span>Charge</span><div class="mini-step">${b("tplEdLoad", -1, "−", "Charge plus légère", !(x.w>0))}<span>${x.w>0 ? loadableTypeOf(d)==="bands" ? esc(bandLabel(x.w)) : `<b>${fmtDec(x.w)}</b> kg` : "Auto"}</span>${b("tplEdLoad", 1, "+", "Charge plus lourde")}</div></div>` : ""}
    <button class="pl-rm" data-a="tplEdRemove" data-i="${i}" aria-label="Retirer ${esc(d.n)}">Retirer l'exercice</button></div>`;
}
const planTxt = x=>`${nb(x.sets, "série")}${loadableTypeOf(EXO_MAP[x.exoId]) ? `, ${x.w>0 ? fmtLoad(EXO_MAP[x.exoId], x.w) : "charge auto"}` : ""}`;
// « Auto » : le premier toucher prend la charge du moment ; sous la plus légère, retour à « Auto »
function planLoad(x, dir){
  const d = EXO_MAP[x.exoId];
  if(!(x.w>0)){ if(dir<0) return; const w = suggestForExo(d, x.sets).weight; if(w>0) x.w = w; return; }
  const v = stepWeightValue(d, x.w, dir);
  if(dir<0 && (v===x.w || !(v>0))) delete x.w; else x.w = v;
}

let tplEdit = null; // { id, n, days, exos:[{exoId,sets,w?}], open (l'exercice déplié), today, tplId, fromCustom, lite, dirty }

function openTplEditor(id, preset){
  const t = id && S.templates.find(x=>x.id===id);
  tplEdit = t ? { id:t.id, n:t.n, days:(t.days||[]).slice(), exos:clone(t.exos) } : { id:null, n:"", days:[], exos:[] };
  if(preset) Object.assign(tplEdit, clone(preset));
  tplEdit.dirty = !!(preset && preset.exos && preset.exos.length && !t);
  renderTplEditor();
}
// une nouvelle séance : ses exercices d'abord, puis l'éditeur (`today` : pour la faire maintenant)
function composeNew(o){
  tplMark();
  openPicker({ title:"Choisir des exercices", multi:true, exclude:new Set(), onDone:ids=>{
    openTplEditor(null, { exos:ids.map(id=>({ exoId:id, sets:EXO_MAP[id].sets||3 })), ...o }); } });
}
function tplEdTakenDays(){
  const taken = {};
  S.templates.forEach(t=>{ if(t.id!==tplEdit.id) (t.days||[]).forEach(d=>taken[d]=t.n); });
  return taken;
}
function tplEdBodyHTML(){
  const e = tplEdit, taken = tplEdTakenDays(), stolen = e.days.filter(d=>taken[d]);
  const rows = e.exos.map((x, i)=>{
    const d = EXO_MAP[x.exoId]; if(!d) return ""; const on = e.open===x.exoId;
    return `<div class="row te-row${x.fresh ? " fresh" : ""}${on ? " open" : ""}"><button class="row-main" data-a="planOpen" data-id="${d.id}" aria-expanded="${on}">${exoIcon(d)}<span class="grow"><span class="t">${esc(d.n)}</span><span class="s">${esc(finTxt(x) || planTxt(x))}</span></span><span class="sec-chev${on ? " open" : ""}">${icon("chev")}</span></button>${on ? planCtlHTML(x, i) : ""}</div>`;
  }).join("");
  e.exos.forEach(x=>delete x.fresh);
  const sum = e.exos.length ? `<span class="te-sum">environ ${tplMinutes(e)} min</span>` : "";
  const name = `<div class="te-sec">Nom</div>
    <div class="num-field txt te-name"><input id="tplEdName" type="text" maxlength="40" placeholder="Ex. Haut du corps" value="${esc(e.n)}" autocomplete="off" enterkeyhint="done"></div>`;
  const days = `<div class="te-sec">Jours prévus</div>
    <div class="te-days" role="group" aria-label="Jours prévus">${JOURS_COURTS.map((j, i)=>{ const on = e.days.includes(i);
      return `<button class="${on ? "on" : ""}${taken[i] ? " taken" : ""}" data-a="tplEdDay" data-d="${i}" aria-pressed="${on}" aria-label="${JOURS[(i+1)%7]}${taken[i] ? `, déjà ${esc(taken[i])}` : ""}">${j.charAt(0)}</button>`; }).join("")}</div>
    ${stolen.length ? `<div class="te-hint">${ii("warn","warn")} ${stolen.map(d=>JOURS[(d+1)%7]).join(", ")}\u00a0: remplacera « ${esc(taken[stolen[0]])} ».</div>` : ""}`;
  if(e.lite) return `${name}${days}<div class="te-sec te-sec-row"><span>${nb(e.exos.length, "exercice")}</span>${sum}</div>
      <div class="te-lite">${e.exos.map(x=>EXO_MAP[x.exoId] ? `<span>${esc(EXO_MAP[x.exoId].n)} <b>${x.sets}×${x.w>0 ? " "+esc(fmtLoad(EXO_MAP[x.exoId], x.w)) : ""}</b></span>` : "").join("")}</div>`;
  const why = e.finish ? finNote(null, null, true) : "", fin = e.today && !e.finish ? finRowsHTML(e.exos, e.tplId) : why ? `<p class="te-hint fin-note">${esc(why)}</p>` : "";   // les cercles à fermer (finish.js) ; « Compléter » sinon
  return `${e.today ? "" : name}
    <div class="te-sec te-sec-row"><span>Exercices</span>${sum}</div>
    ${e.exos.length ? `<div class="group builder te-list" data-sort="tpl">${rows}</div>` : ""}
    <div class="group te-add"><button class="row tap" data-a="tplEdAdd">${sfIcon("plus", "blue")}<span class="grow t">Ajouter un exercice</span></button>${appPicksOn() && !fin.includes("finAdd") && !e.finish ? `<button class="row tap" data-a="tplEdFill">${sfIcon("sparkles", "orange")}<span class="grow t">Compléter pour moi</span></button>` : ""}</div>
    ${fin}
    ${e.today ? "" : days}
    ${e.id ? `<div class="te-end"><button class="lnk" data-a="tplEdDuplicate">Dupliquer</button><button class="lnk te-del" data-a="tplEdDelete">Supprimer</button></div>` : ""}`;
}
// glisser une ligne de l'éditeur : nouvel ordre des exercices
SORTS.tpl = (i, j)=>{ if(!tplEdit) return; const a = tplEdit.exos, [x] = a.splice(i, 1); a.splice(j, 0, x); tplEdit.dirty = true; refreshTplEditor(); };
function renderTplEditor(){
  openSheet(`<div class="sheet-hd te-hd">
      <button class="te-cancel" data-a="tplEdCancel">Annuler</button>
      <span class="t">${tplEdit.lite ? "Enregistrer la séance" : tplEdit.today && tplEdit.n ? esc(tplEdit.n) : tplEdit.id || tplEdit.today ? "Modifier la séance" : "Nouvelle séance"}</span>
      <span class="te-spacer"></span>
    </div>
    <div class="sheet-body" id="tplEdBody">${tplEdBodyHTML()}</div>`,
    { tall:!tplEdit.lite, footer:`<button class="btn" id="tplEdSaveBtn" data-a="tplEdSave" ${tplEdit.exos.length?"":"disabled"}>Enregistrer</button>` });
  bindTplEdName();
}
function refreshTplEditor(){
  const b = qs("#tplEdBody"); if(!b) return renderTplEditor();
  const st = b.scrollTop;
  b.innerHTML = tplEdBodyHTML(); b.scrollTop = st;
  const s = qs("#tplEdSaveBtn"); if(s) s.disabled = !tplEdit.exos.length;
  bindTplEdName();
}
function bindTplEdName(){
  const inp = qs("#tplEdName");
  if(inp) inp.addEventListener("input", ()=>{ tplEdit.n = inp.value; tplEdit.dirty = true; });
}

// enregistrer la séance du jour : pour aujourd'hui, ou aussi pour les prochaines fois
function tplEdToday(e){
  const t = e.tplId && S.templates.find(x=>x.id===e.tplId), exos = e.exos.map(planExo);
  const put = ()=>{ S.custom = { exos:clone(exos), name:e.n||null, planDate:todayISO(), ...(t ? { tplId:t.id } : {}) }; S.settings.todayTab = "custom"; propAdjust = false; tplEdit = null; closeSheet(); save(); if(currentTab!=="today") switchTab("today"); renderTodaySoft(); sfx("set"); };
  // séance de fin de semaine, ou seulement des ajouts pour finir : pour aujourd'hui, sans question ; ta séance enregistrée ne change pas
  const own = e.exos.filter(x=>!x.fin).map(x=>x.finN ? { ...x, sets:x.sets-x.finN } : x);
  if(e.finish || (own.length<e.exos.length || e.exos.some(x=>x.finN)) && exoSig(own)===e.sig0){
    const was = clone(S.custom), tab = S.settings.todayTab; put();
    toast(e.finish ? "Séance prête" : "Ajouté pour aujourd'hui", "check", ()=>{ if(S.draft && S.draft.startedAt) return; S.custom = was; S.settings.todayTab = tab; save(); renderTodaySoft(); }); return;
  }
  if(t && !e.dirty){ tplEdit = null; closeSheet(); return; }
  if(t && exoSig(t.exos)===exoSig(exos)) return put();
  actionSheet({ label:"Garder les modifications", msg:t ? `Ces changements de « ${esc(t.n)} » valent\u00a0:` : "Cette séance vaut\u00a0:",
    actions:[{ t:"Pour aujourd'hui seulement", run:()=>put() },
      t ? { t:"Aussi pour les prochaines fois", run:()=>{ t.exos = clone(exos); put(); toast(`« ${t.n} » mise à jour`, "check"); } }
        : { t:"Aussi pour les prochaines fois", run:()=>{ put(); openTplEditor(null, { n:S.custom.name||"", exos:S.custom.exos.map(planExo), fromCustom:true, lite:true }); } }],
    cancel:"Continuer à modifier", cancelA:"tplEdResume" });
}

// ---------- programme de la semaine ----------
const WEEK_SPLITS = {
  2: [["full","Corps complet A",0],["full","Corps complet B",3]],
  3: [["full","Corps complet A",0],["full","Corps complet B",2],["full","Corps complet C",4]],
  4: [["haut","Haut du corps A",0],["bas","Bas du corps A",1],["haut","Haut du corps B",3],["bas","Bas du corps B",4]],
  5: [["push","Poussée",0],["pull","Tirage",1],["bas","Jambes",2],["haut","Haut du corps",4],["bas","Bas du corps",5]],
  6: [["push","Poussée A",0],["pull","Tirage A",1],["bas","Jambes A",2],["push","Poussée B",3],["pull","Tirage B",4],["bas","Jambes B",5]],
};
let wizardN = 3;
function openWeekWizard(){
  wizardN = Math.min(6, Math.max(2, S.goals.daysPerWeek||3));
  renderWeekWizard();
}
// sous-titre du type de séance, sauf s'il répète le nom (« Haut du corps A » / « Haut du corps »)
function wzSub(name, type){ return name.toLowerCase().startsWith(type.toLowerCase()) ? "" : `<div class="s">${esc(type)}</div>`; }
function weekWizardBody(){
  const split = WEEK_SPLITS[wizardN];
  const clash = S.templates.filter(t=>(t.days||[]).some(d=>split.some(s=>s[2]===d)));
  return `<div class="te-sec">Jours d'entraînement par semaine</div>
    <div class="wz-n">${[2,3,4,5,6].map(n=>`<button class="${n===wizardN?"on":""}" data-a="wizardN" data-v="${n}">${n}</button>`).join("")}</div>
    <div class="te-sec">Ta semaine</div>
    <div class="group wz-list">${split.map(([type,name,day],i)=>{
      const t = SESSION_TYPE_MAP[type];
      return `<div class="row wz-row" style="--k:${i}"><span class="wz-day">${JOURS_COURTS[day]}</span><div class="grow"><div class="t">${esc(name)}</div>${wzSub(name, t.n)}</div></div>`;
    }).join("")}</div>
    ${clash.length?`<div class="te-hint">${ii("warn","warn")}<span>${clash.map(t=>`« ${esc(t.n)} »`).join(clash.length>2?", ":" et ").replace(/, ([^,]*)$/, " et $1")} ${clash.length>1?"occupent":"occupe"} déjà ces jours : ${clash.length>1?"elles restent":"elle reste"} dans Mes séances, sans jour prévu.</span></div>`:""}`;
}
function renderWeekWizard(){
  openSheet(`<div class="sheet-hd"><span class="t">Programme de la semaine</span><button class="icon-btn" data-a="closesheet" aria-label="Fermer">${icon("close")}</button></div>
    <div class="sheet-body" id="wzBody">${weekWizardBody()}</div>`,
    { tall:true, footer:`<button class="btn" data-a="wizardCreate"><svg class="spk" viewBox="0 0 24 24">${ICONS.sparkle}</svg> Créer mes ${wizardN} séances</button>` });
}

Object.assign(ACT, {
  // une séance faite rejoint « Mes séances » (depuis son détail)
  saveDoneSession(d){
    const s = S.sessions.find(x=>x.id===d.id); if(!s) return;
    openTplEditor(null, { n:sessionTitle(s), exos:s.exos.filter(e=>EXO_MAP[e.exoId]).map(e=>({ exoId:e.exoId, sets:Math.max(1, e.sets.filter(x=>x.done).length) })), lite:true });
  },
  tplOpenEditor(d){ tplMark(); openTplEditor(d.id); },
  tplNew(){ composeNew({}); },
  // une seule ligne dépliée à la fois
  planOpen(d, el){
    const shut = tplEdit.open===d.id, row = el && el.closest(".te-row"); tplEdit.open = shut ? "" : d.id; sfx("open");
    if(!row) return refreshTplEditor();
    const mark = (r, on)=>{ r.classList.toggle("open", on); const b = r.querySelector(".row-main"), c = r.querySelector(".sec-chev"); b.setAttribute("aria-expanded", on); c.classList.toggle("open", on); };
    row.parentElement.querySelectorAll(".pl-ctl").forEach(c=>{ mark(c.closest(".te-row"), false); fold(c, false, ()=>c.remove()); });
    if(shut) return;
    const i = tplEdit.exos.findIndex(x=>x.exoId===d.id); if(i<0) return;
    mark(row, true); row.insertAdjacentHTML("beforeend", planCtlHTML(tplEdit.exos[i], i));
    fold(row.lastElementChild, true, ()=>{ if(row.isConnected && row.classList.contains("open")) row.scrollIntoView({ block:"nearest", behavior:reducedMotion() ? "auto" : "smooth" }); });
  },
  tplEdDay(d){
    const k = +d.d, i = tplEdit.days.indexOf(k);
    if(i>=0) tplEdit.days.splice(i,1); else tplEdit.days.push(k);
    tplEdit.dirty = true; refreshTplEditor();
  },
  tplEdSets(d){
    const x = tplEdit.exos[+d.i]; x.sets = Math.max(1, Math.min(10, x.sets+parseInt(d.d,10)));
    tplEdit.dirty = true; sfx("step", parseInt(d.d,10)>0); refreshTplEditor();
  },
  tplEdLoad(d){ planLoad(tplEdit.exos[+d.i], +d.d); tplEdit.dirty = true; sfx("step", +d.d>0); refreshTplEditor(); },
  tplEdRemove(d, el){
    const row = el && el.closest(".row"), ed = tplEdit;
    if(!ed || (row && row.classList.contains("leaving"))) return;   // double toucher : une seule ligne retirée
    sfx("remove");
    // l'éditeur a pu être fermé ou supprimé pendant la sortie de la ligne
    const go = ()=>{ if(tplEdit!==ed) return; ed.exos.splice(+d.i,1); ed.dirty = true; refreshTplEditor(); };
    if(row){ row.classList.add("leaving"); fold(row, false, go); } else go();
  },
  tplEdAdd(){
    openPicker({ title:"Ajouter des exercices", multi:true, exclude:new Set(tplEdit.exos.map(x=>x.exoId)),
      onCancel:()=>renderTplEditor(),
      onDone:ids=>{
        ids.forEach(id=>{ const d = EXO_MAP[id]; tplEdit.exos.push({ exoId:id, sets:d.sets||3, fresh:true }); });
        tplEdit.dirty = true; renderTplEditor();
        setTimeout(()=>{ const b = qs("#tplEdBody"); if(b) b.scrollTo({ top:b.scrollHeight, behavior:"smooth" }); }, 350);
      } });
  },
  tplEdFill(){
    const have = tplEdit.exos.map(x=>x.exoId);
    const target = sessionSize();
    const add = suggestComplement(have, Math.min(4, Math.max(have.length?1:3, target-have.length)));
    if(!add.length){ toast("Aucun exercice disponible avec ton matériel"); return; }
    add.forEach(e=>tplEdit.exos.push({ exoId:e.id, sets:e.sets, fresh:true }));
    tplEdit.dirty = true; sfx("open"); refreshTplEditor();
    const t = stimTargets(add); if(t.length) toast(`Priorité aux muscles en retard : ${t.slice(0,2).map(r=>r.n.toLowerCase()).join(" et ")}`, "target");
  },
  tplEdCancel(){
    if(tplEdit && tplEdit.prev){ tplEdit = tplEdit.prev; renderTplEditor(); return; }   // séance de fin de semaine : retour à la tienne
    // la feuille d'enregistrement ne perd rien : les exercices restent dans Ma séance
    if(!tplEdit || !tplEdit.dirty || tplEdit.lite){ tplEdit = null; tplLeave(); return; }
    actionSheet({ label:"Modifications non enregistrées", msg:"Ce que tu as changé dans cette séance ne sera pas enregistré.",
      actions:[{ t:"Ignorer les modifications", a:"tplEdDiscard", danger:true }], cancel:"Continuer à modifier", cancelA:"tplEdResume" });
  },
  tplEdDiscard(){ tplEdit = null; tplLeave(); },
  tplEdResume(){ renderTplEditor(); },
  tplEdDuplicate(){
    const e = tplEdit; if(!e || !e.id) return; const i = S.templates.findIndex(t=>t.id===e.id), c = { id:uid(), n:`${(e.n||"").trim()||"Séance"} (copie)`.slice(0, 48), days:[], exos:e.exos.map(planExo) };
    S.templates.splice(i+1, 0, c); tplEdit = null; save(); changed(); tplLeave(c.id); toast("Séance dupliquée");
  },
  tplEdDelete(){ if(!tplEdit) return; const id = tplEdit.id; tplEdit = null; ACT.deleteTemplate({ id }); },
  tplEdSave(){
    const e = tplEdit; if(!e || !e.exos.length) return;
    if(e.today) return tplEdToday(e);
    const name = (e.n||"").trim() || `Séance ${S.templates.length+(e.id?0:1)}`;
    // un jour de la semaine ne porte qu'une seule séance
    S.templates.forEach(x=>{ if(x.id!==e.id) x.days = (x.days||[]).filter(k=>!e.days.includes(k)); });
    const exos = e.exos.map(planExo);
    let t = e.id && S.templates.find(x=>x.id===e.id);
    const days = e.days.slice().sort(), follows = t && S.custom.tplId===t.id && !customDiffers(t);
    if(t){ if(days.join()!==(t.days||[]).join()) t.since = todayISO(); t.n = name; t.days = days; t.exos = exos; }
    else { t = { id:uid(), n:name, days, exos, since:todayISO() }; S.templates.push(t); }
    // la séance du jour suit, sauf si elle a été changée pour aujourd'hui seulement
    if(e.fromCustom || follows){ S.custom.name = name; S.custom.tplId = t.id; S.custom.exos = clone(exos); }
    tplEdit = null;
    if(t.days.includes(weekdayIdx(todayISO())) && !(S.draft && S.draft.startedAt)) applyPlannedSession(true);
    const back = tplBack; save(); tplLeave(t.id); changed(); sfx("set");
    toast(t.days.length ? `« ${name} » : ${t.days.map(k=>JOURS_COURTS[k].toLowerCase()+".").join(" ")}` : `« ${name} » enregistrée`);
    if(back) setTimeout(()=>{ const c = qs(`#overlay .tpl-row[data-id="${t.id}"]`); if(c) c.classList.add("flash"); }, 380);
  },
  weekWizard(){ tplMark(); openWeekWizard(); },
  wizardN(d){ wizardN = +d.v; const b = qs("#wzBody"); if(b) b.innerHTML = weekWizardBody(); const f = qs('[data-a="wizardCreate"]'); if(f) f.innerHTML = `<svg class="spk" viewBox="0 0 24 24">${ICONS.sparkle}</svg> Créer mes ${wizardN} séances`; },
  wizardCreate(d){
    const split = WEEK_SPLITS[wizardN], days = split.map(s=>s[2]);
    S.templates.forEach(t=>{ t.days = (t.days||[]).filter(d=>!days.includes(d)); });
    const used = new Set(), made = [];
    split.forEach(([type,name,day])=>{
      const s = generateEngineSession(type, used);
      if(!s.exos.length) return;
      s.exos.forEach(x=>used.add(x.exoId));
      const n = S.templates.some(t=>t.n===name) ? `${name} (${JOURS_COURTS[day]})` : name;
      const t = { id:uid(), n, days:[day], since:todayISO(), exos:s.exos.map(x=>({ exoId:x.exoId, sets:x.sets.length })) };
      S.templates.push(t); made.push(t.id);
    });
    if(!made.length){ toast("Pas assez d'exercices avec ton matériel"); return; }
    S.goals.daysPerWeek = wizardN;
    if(!(S.draft && S.draft.startedAt)) applyPlannedSession(true);
    save(); tplLeave(made); if(currentTab==="today") renderTodaySoft(); else changed(); sfx("exo");
    toast(`${made.length} séances créées et planifiées`, "sparkle");
  },
  pickerCancel(){ const p = picker; if(p && p.onCancel) p.onCancel(); else closeSheet(); },
});
