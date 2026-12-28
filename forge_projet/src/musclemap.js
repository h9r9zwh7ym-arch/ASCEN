// ================= CARTE DES MUSCLES (v3.6) =================
// Deux silhouettes stylisées (face, dos) ; chaque muscle est une zone qui prend la couleur de sa
// région (poussée, tirage, jambes, gainage) avec une intensité de 0 à 1. Utilisée dans la fiche
// d'un exercice (principal plein, secondaires atténués) et dans Progrès (séries de la semaine,
// en une seule teinte : l'intensité dit combien, sans légende qui mêle mouvements et muscles).
// Chaque zone porte data-tip : touchée, elle affiche son nom et sa valeur (bulle des graphiques).
const MM_SHAPES = (()=>{
  const e = (cx, cy, rx, ry, a)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${a ? ` transform="rotate(${a} ${cx} ${cy})"` : ""}/>`;
  const pair = (cx, dx, cy, rx, ry, a)=>e(cx-dx, cy, rx, ry, a ? -a : 0)+e(cx+dx, cy, rx, ry, a||0);
  const F = 30, B = 90; // centres des deux silhouettes
  return {
    // parties neutres (tête, cou, bassin, mains, pieds, genoux)
    base: [
      e(F,8.6,5.4,6), `<rect x="${F-2.4}" y="13.6" width="4.8" height="4" rx="1.6"/>`, `<path d="M${F-6} 50 H${F+6} L${F+7.6} 57 H${F-7.6} Z"/>`,
      pair(F,16.4,54.6,2.1,2.6), pair(F,4.8,78.6,3,2.4), pair(F,4.6,98.4,3,1.7), pair(F,4.6,88.4,2.7,8.2),
      e(B,8.6,5.4,6), `<rect x="${B-2.4}" y="13.6" width="4.8" height="4" rx="1.6"/>`,
      pair(B,16.4,54.6,2.1,2.6), pair(B,4.8,78.4,3,2.2), pair(B,4.6,98.4,3,1.7),
    ].join(""),
    front: {
      epaules:    pair(F,10.4,21.6,4.2,4.6),
      pect:       `<path d="M${F-.6} 20.4C${F-4} 19 ${F-8.6} 19.6 ${F-9} 23.4C${F-9.2} 28 ${F-5} 30.6 ${F-.6} 29.4Z"/><path d="M${F+.6} 20.4C${F+4} 19 ${F+8.6} 19.6 ${F+9} 23.4C${F+9.2} 28 ${F+5} 30.6 ${F+.6} 29.4Z"/>`,
      biceps:     pair(F,12.8,32,3,6.4,-10),
      avantbras:  pair(F,14.8,44.4,2.6,6.6,-12),
      abdos:      `<rect x="${F-5.2}" y="31" width="10.4" height="18.4" rx="3.4"/>`,
      quadriceps: pair(F,4.8,66,4.4,11,4),
      mollets:    "",
    },
    back: {
      dos:        `<path d="M${B} 15.8C${B-5.4} 16.4 ${B-9.6} 19.2 ${B-9.6} 24C${B-9.6} 32 ${B-5.8} 41 ${B} 45.6C${B+5.8} 41 ${B+9.6} 32 ${B+9.6} 24C${B+9.6} 19.2 ${B+5.4} 16.4 ${B} 15.8Z"/>`,
      epaules:    pair(B,10.8,21.8,4,4.4),
      triceps:    pair(B,12.8,32,3,6.4,-10),
      avantbras:  pair(B,14.8,44.4,2.6,6.6,-12),
      fessiers:   pair(B,4.6,53.4,4.8,5.2),
      ischios:    pair(B,4.8,67.4,4.2,9.6,4),
      mollets:    pair(B,4.8,88,3.2,8,3),
    },
  };
})();
// intensités : { muscleId: 0..1 } ; tips : { muscleId: texte de la bulle } (facultatif)
function muscleMapSVG(levels, tips, opts){
  opts = opts||{};
  const zone = (id, shape)=>{
    if(!shape) return "";
    const v = Math.max(0, Math.min(1, levels[id]||0)), r = REGION_OF_MUSCLE[id] || "core";
    const tip = tips && tips[id] ? ` data-tip="${esc(tips[id])}"` : "";
    return `<g class="mm-z r-${r} ${v>0 ? "on" : ""}" style="--v:${v.toFixed(2)}"${tip}>${shape}</g>`;
  };
  const side = (k)=>Object.keys(MM_SHAPES[k]).map(id=>zone(id, MM_SHAPES[k][id])).join("");
  return `<svg class="mm ${opts.mono ? "mono" : ""} ${opts.cls||""}" viewBox="0 0 120 ${opts.caps===false ? 102 : 109}" role="img" aria-label="${esc(opts.label||"Carte des muscles")}">
    <g class="mm-base">${MM_SHAPES.base}</g>${side("front")}${side("back")}
    ${opts.caps===false ? "" : `<text x="30" y="107.5" class="mm-cap">face</text><text x="90" y="107.5" class="mm-cap">dos</text>`}
  </svg>`;
}
// fiche d'un exercice : muscle principal plein, secondaires atténués
function exoMuscleMap(def){
  const lv = {}; def.muscles.forEach((m,i)=>{ if(m!=="cardio") lv[m] = Math.max(lv[m]||0, i===0 ? 1 : .42); });
  const tips = {}; def.muscles.forEach((m,i)=>{ if(MUSCLE_MAP[m]) tips[m] = MUSCLE_MAP[m].n + (i===0 ? " · principal" : " · secondaire"); });
  return muscleMapSVG(lv, tips, { cls:"mm-exo", label:"Muscles travaillés : "+def.muscles.map(m=>MUSCLE_MAP[m] ? MUSCLE_MAP[m].n : m).join(", ") });
}
// Muscles (depuis Ma semaine) : les mêmes chiffres que l'anneau Muscles, sur le corps puis muscle par muscle.
function mmLevel(sets){ return sets>0 ? .4 + .6*Math.min(1, sets/STIM.high) : 0; }
function weekMuscleMapHTML(){
  const w = weekStats(), rows = w.zones.slice().sort((a, b)=>b.sets-a.sets), max = Math.max(STIM.high, ...rows.map(r=>r.sets)), lv = {}, tips = {}, n = v=>`${fmtDec(v)} série${v>=2 ? "s" : ""}`;
  rows.forEach(r=>{ lv[r.id] = mmLevel(r.sets); tips[r.id] = `${r.n} : ${n(r.sets)}`; });
  return `<div class="pg-force"><div class="pg-v">${w.mus}<em>/${w.musGoal}</em></div><p class="pg-leg">muscles travaillés cette semaine</p></div>
    <div class="mm-card">${muscleMapSVG(lv, tips, { cls:"mm-week", mono:true, label:"Muscles travaillés cette semaine" })}</div>
    <div class="wv-list">${rows.map(r=>`<div class="wv-row${r.sets>=((w.mine.find(z=>z.id===r.id)||{}).need||MUSCLE_MIN) ? " ok" : ""}"><span class="wv-n">${esc(r.n)}</span><span class="wv-track"><i style="width:${(r.sets/max*100).toFixed(0)}%"></i></span><span class="wv-v">${r.sets ? n(r.sets) : "–"}</span></div>`).join("")}</div>
    ${stimLagging().length && appPicksOn() ? `<div class="btnrow"><button class="btn secondary" data-a="stimSession">Séance pour les muscles oubliés</button></div>` : ""}
    <button class="lnk" data-a="stimHow">Comment c'est compté</button>`;
}
// muscles en retard cette semaine (sous le seuil, sans les « rien fait depuis 7 jours » généralisés)
function stimLagging(){
  if(!S.sessions.length) return [];
  const rows = weekVolume(), low = rows.filter(r=>r.sets<STIM.min);
  return low.length===rows.length ? [] : low;
}
Object.assign(ACT, {
  // « Composer une séance pour ces muscles » : des exercices pour les muscles en retard qui ont
  // récupéré (pas travaillés hier ou aujourd'hui), ajoutés à Ma séance, puis direction l'accueil
  stimSession(){
    const lag = stimLagging(), ready = lag.filter(r=>daysSinceTrained(r.id)>=2);
    if(!ready.length){ toast(lag.length ? "Ces muscles récupèrent encore : reviens demain" : "Tous tes muscles ont assez travaillé", "check"); return; }
    const ids = new Set(ready.map(r=>r.id)), have = S.custom.exos.map(e=>e.exoId);
    const pool = engineExos().filter(e=>ids.has(e.muscles[0]) && !have.includes(e.id));
    // un exercice par muscle d'abord (le mieux noté), puis un second pour les plus en retard
    const pick = [], byScore = pool.slice().sort((a,b)=>scoreExo(b)-scoreExo(a));
    // les plus en retard d'abord, autant de muscles que d'exercices dans une séance
    ready.sort((a,b)=>a.sets-b.sets).splice(sessionSize());
    ready.forEach(r=>{ const e = byScore.find(x=>x.muscles[0]===r.id && !pick.includes(x)); if(e) pick.push(e); });
    for(const r of ready){ if(pick.length>=Math.min(sessionSize(), 6)) break; const e = byScore.find(x=>x.muscles[0]===r.id && !pick.includes(x) && exoFamily(x)!==exoFamily(pick.find(p=>p.muscles[0]===r.id)||x)); if(e) pick.push(e); }
    if(!pick.length){ toast("Aucun exercice disponible avec ton matériel pour ces muscles"); return; }
    pick.forEach(e=>{ S.custom.exos.push({ exoId:e.id, sets:e.sets, app:true }); freshIds.add(e.id); });
    S.settings.todayTab = "custom"; save();
    switchTab("today"); changed();
    toast(`${nb(pick.length, "exercice")} pour ${ready.slice(0,3).map(r=>r.n.toLowerCase()).join(", ")} dans Ma séance`, "sparkle");
  },
  stimHow(){
    const rows = weekVolume(), under = rows.filter(r=>r.sets<STIM.min).map(r=>r.n), twice = rows.filter(r=>r.freq>=2).length;
    openSheet(`<div class="sheet-hd"><span class="t">Comment c'est compté</span><button class="icon-btn" data-a="closesheet" aria-label="Fermer">${icon("close")}</button></div><div class="sheet-body how-body">
      <h3>Ce qui est compté</h3>
      <p>Chaque série terminée compte <b>1</b> pour le muscle principal et <b>½</b> pour les muscles secondaires, comme les triceps au développé couché. ${goalValueText()} Les étirements ne comptent pas.</p><p>Touche un muscle pour voir sa moyenne sur les 4 dernières semaines.</p>
      <h3>Les repères</h3>
      <p>Un muscle compte dans l'anneau à partir de <b>${weekStats().musTop ? `${MUSCLE_TOP} séries</b> si tu le priorises, <b>${MUSCLE_LOW}</b> sinon` : `${MUSCLE_MIN} séries</b>`}. À partir de <b>${STIM.min} séries</b> par semaine, le gain de muscle devient mesurable. Au-delà de <b>${STIM.high} séries</b>, il continue mais ralentit. Pour la force seule, environ 3 séries par semaine suffisent.</p>
      <h3>Ta semaine</h3>
      <p>${under.length && under.length<rows.length ? `À renforcer : ${under.slice(0,4).map(n=>esc(n.toLowerCase())).join(", ")}. ` : ""}${twice} muscle${twice>1?"s":""} sur ${rows.length} travaillé${twice>1?"s":""} au moins 2 jours cette semaine. Répartir les séries sur 2 jours est légèrement plus efficace.</p>
      <h3>Sources</h3>
      <ul class="how-src">
        <li><a href="https://sportrxiv.org/index.php/server/preprint/view/460" target="_blank" rel="noopener">Pelland et al. 2024 : volume, fréquence et gains de force et de muscle (méta-régression, 67 études)</a></li>
        <li><a href="https://rke.abertay.ac.uk/en/publications/exploring-the-dose-response-relationship-between-estimated-resist/" target="_blank" rel="noopener">Robinson et al. 2024, Sports Medicine : plus on s'arrête loin de l'échec, moins le muscle grossit (méta-régression)</a></li>
        <li><a href="https://pubmed.ncbi.nlm.nih.gov/15947721/" target="_blank" rel="noopener">Hubal et al. 2005, Med Sci Sports Exerc : la réponse à l'entraînement varie beaucoup d'une personne à l'autre</a></li>
      </ul>
      <p class="hr-note">Ce sont des moyennes. Chaque personne réagit différemment.</p>
    </div>`, { tall:true });
  },
});
