// ================= PICTOGRAMMES DES EXERCICES =================
// Silhouettes au trait (24×24, trait « currentColor ») : une par famille de mouvement.
// La tête est un disque plein ; le reste est tracé en lignes arrondies.
const PICTO_PATHS = {
  squat:    { h:[13,4.3], d:"M12.6 6.6 10 12l5.3.8-.9 6.2M11.4 8.6l5.8 1.1M8.5 19h8" },
  lunge:    { h:[11,4.2], d:"M11 6.6v5.9l4.8.4v6.1M11 12.5l-3.4 4.1-3.6.4M11 8.4l2.6 3.2M4 19h14" },
  hinge:    { h:[5.6,7.4], d:"M7.5 8.6 15 11.2l-.3 7.8M15 11.2l3 7.8M9 9.2v6M5.8 15.2h6.4M5.8 14v2.4M12.2 14v2.4" },
  bench:    { h:[4.6,13.8], d:"M6.6 14.6h10.6l2.6 4.6M9 14.6V8.4M6 8.4h6M6 7.2v2.4M12 7.2v2.4M4 17.4h15M6 17.4V21M17 17.4V21" },
  fly:      { h:[12,4.4], d:"M12 6.8v8.4M12 9C9.6 9 7.4 8 5.4 5.8M12 9c2.4 0 4.6-1 6.6-3.2M4.4 4.8l2 2M17.6 6.8l2-2M12 15.2l-2.4 4.8M12 15.2l2.4 4.8" },
  pushup:   { h:[4.6,9.6], d:"M6.5 10.6 20 15.6M8.6 11.4v5.6M3.5 18.4h17" },
  dips:     { h:[12,4.4], d:"M12 6.8v7.4M10.4 7.8 7.4 11M13.6 7.8l3 3.2M4 11h5M15 11h5M12 14.2l-1.4 5M12 14.2l3 3.6" },
  overhead: { h:[12,7.6], d:"M12 10v5.8M12 15.8l-2.4 5M12 15.8l2.4 5M10.6 10.6 8.2 3.6M13.4 10.6l2.4-7M5 3.6h14M5 2.4v2.4M19 2.4v2.4" },
  raise:    { h:[12,4.4], d:"M12 6.8v7.6M12 14.4l-2.4 5.6M12 14.4l2.4 5.6M12 8.6H5M12 8.6h7M5 7v3.2M19 7v3.2" },
  row:      { h:[5.2,8], d:"M7.2 9.2 14.6 11.2l.2 7.6M14.6 11.2l3 7.6M8.8 9.8 12 7.4l-.2 5M10.2 12.6h3.2M3.5 19h17" },
  hang:     { h:[12,6.4], d:"M3.5 3h17M8 3l2.6 5.2M16 3l-2.6 5.2M12 8.8v6.4M12 15.2l-1 5.6M12 15.2l1 5.6" },
  curl:     { h:[9.6,4.4], d:"M9.6 6.8v7.6M9.6 14.4l-2.2 5.6M9.6 14.4l2.2 5.6M9.8 8.4l1.4 4.4 4-3.8M13.8 7.6l2.8 2.8" },
  triceps:  { h:[9.4,6.8], d:"M9.4 9.2v6M9.4 15.2l-2 5.6M9.4 15.2l2 5.6M10.8 9.4l2.4-6 2.6 4.6M14.8 8.8l2-2" },
  bridge:   { h:[4.4,15.6], d:"M6.4 16.4 12.6 12l4.6.4 1.4 5.8M3 18.6h18M9 14.4l-1 4.2" },
  plank:    { h:[5,10.6], d:"M6.8 11.6 20 14.6M8.2 12v5h3M20 14.6l.4 3.2M3.5 18.4h17.5" },
  crunch:   { h:[5.6,11.6], d:"M7.2 13.4 12.2 17.4l3.6-5 3.2 5.2M3.5 18.6h17M8 11.8l2.4 1.4" },
  calf:     { h:[11,4.2], d:"M11 6.6v7.6M11 14.2v4.6l1.6 1.6M11 8.4l2.8 3.2M8 21h8M18 18v-6M16.2 13.8 18 12l1.8 1.8" },
  cardio:   { h:[12,4.4], d:"M12 6.8v6.8M12 8.4 7.4 4M12 8.4 16.6 4M12 13.6l-4.2 6.2M12 13.6l4.2 6.2M3.6 9.4h2M18.4 9.4h2" },
  carry:    { h:[12,4.2], d:"M12 6.6v7.6M12 14.2l-2.8 6M12 14.2l2.6 5.8M12 8.4l-3.6 5M12 8.4l3.6 5M6.6 13.6h3.6M13.8 13.6h3.6" },
};

// Famille de mouvement de chaque exercice (repli : famille déduite du pattern).
const PICTO_OF = {
  pompes:"pushup", pompes_genoux:"pushup", pompes_surelevees:"pushup", pompes_declinees:"pushup", pompes_diamant:"pushup", pompes_larges:"pushup", pompe_pike:"pushup",
  dips_banc:"dips",
  squat_pdc:"squat", squat_gobelet:"squat", squat_barre:"squat", goblet_squat_kb:"squat", squat_elastique:"squat", squat_sumo_haltere:"squat", squat_saute:"squat", chaise_murale:"squat", band_walk:"squat", thruster_haltere:"overhead",
  squat_bulgare_pdc:"lunge", fentes_avant:"lunge", fentes_arriere:"lunge", fentes_marchees:"lunge", fentes_laterales:"lunge", fentes_halteres:"lunge", step_up:"lunge",
  pont_fessier:"bridge", pont_fessier_uni:"bridge", pont_fessier_elastique:"bridge", hip_thrust_barre:"bridge", hip_thrust_haltere:"bridge",
  rdl_halteres:"hinge", rdl_uni_haltere:"hinge", deadlift_barre:"hinge", rdl_barre:"hinge", deadlift_kb:"hinge", kb_sumo_deadlift:"hinge", swing_kb:"hinge", superman:"plank",
  planche:"plank", planche_laterale:"plank", mountain_climbers:"plank", bird_dog:"plank", gainage_creux:"crunch", dead_bug:"crunch", crunch:"crunch", releve_jambes:"crunch",
  burpees:"cardio", jumping_jacks:"cardio",
  mollets_pdc:"calf", mollets_uni_pdc:"calf", mollets_halteres:"calf",
  tractions:"hang", tractions_suppination:"hang", suspension_barre:"hang", releve_genoux_suspendu:"hang",
  dc_haltere:"bench", dc_incline_haltere:"bench", dc_barre:"bench", dc_incline_barre:"bench", dc_serre_barre:"bench", floor_press_haltere:"bench", squeeze_press:"bench", pullover_haltere:"bench",
  ecarte_couche:"fly", ecarte_incline:"fly", ecarte_sol:"fly", ecarte_elastique_pect:"fly",
  rowing_uni_haltere:"row", rowing_deux_halteres:"row", rowing_barre:"row", rowing_uni_kb:"row", renegade_row:"row", tirage_elastique:"row",
  dev_epaules_haltere:"overhead", militaire_barre:"overhead", arnold_press:"overhead", kb_overhead_press:"overhead", dev_epaules_elastique:"overhead",
  elevations_laterales:"raise", elevations_frontales:"raise", oiseau_haltere:"raise", ecarte_elastique:"raise", face_pull_elastique:"raise",
  curl_biceps:"curl", curl_marteau:"curl", curl_concentre:"curl", curl_incline:"curl", curl_barre:"curl", curl_biceps_elastique:"curl", curl_poignets:"curl",
  extension_triceps_nuque:"triceps", kickback_triceps:"triceps", extension_triceps_allonge:"triceps", barre_front:"triceps", extension_triceps_elastique:"triceps",
  shrugs_halteres:"carry", marche_fermier:"carry", kb_fermier:"carry",
  // v2.2
  roue_abdo_genoux:"plank", roue_abdo_debout:"plank", dips_barres:"dips", releve_genoux_barres:"dips", l_sit:"dips",
  rowing_sangles:"row", pompes_sangles:"pushup", squat_sangles:"squat", curl_sangles:"curl", fallout_sangles:"plank",
  rowing_inverse_barre:"row", tractions_scapulaires:"hang", corde_a_sauter:"cardio",
  // v1.7
  pompes_archer:"pushup", planche_commando:"plank", russian_twist:"crunch", flutter_kicks:"crunch", montees_genoux:"cardio", fentes_sautees:"lunge",
  ytw_sol:"raise", marche_ours:"plank", rowing_appui_banc:"row", squat_bulgare_halteres:"lunge", curl_zottman:"curl", mollets_assis_haltere:"calf",
  woodchopper_haltere:"overhead", front_squat_barre:"squat", fente_arriere_barre:"lunge", shrugs_barre:"carry", good_morning_barre:"hinge",
  halo_kb:"overhead", fente_goblet_kb:"lunge", swing_kb_uni:"hinge", tirage_vertical_elastique:"hang", pallof_press:"plank",
  souleve_elastique:"hinge", kickback_fessier_elastique:"plank", tractions_negatives:"hang", releve_jambes_suspendu:"hang",
  // v3.0
  dips_chaise:"dips", extension_triceps_sol:"plank", pompes_hindoues:"pushup", rowing_table:"row", montees_chaise:"lunge", nordic_curl:"hinge",
  // v3.1 : étirements
  // 4.0 : Pilates, poids du corps, étirements
  pilates_cent:"crunch", enroule_pilates:"crunch", cercles_jambe:"crunch", teaser_pilates:"crunch", nage_pilates:"plank", coquillage:"bridge", elevation_jambe_cote:"bridge",
  kickback_quadrupedie:"plank", crunch_velo:"crunch", fente_croisee:"lunge", pompes_mur:"pushup", planche_touches:"plank",
  etir_pigeon:"lunge", etir_papillon:"bridge", etir_cou:"raise", etir_torsion:"bridge", etir_chien:"plank", etir_dorsaux:"hinge", etir_lateral:"raise", etir_biceps:"curl", etir_livre:"plank",
  etir_ischios:"hinge", etir_quadriceps:"lunge", etir_fessiers:"bridge", etir_mollets:"calf", etir_pectoraux:"fly", etir_enfant:"plank", etir_epaules:"raise", etir_triceps:"triceps", etir_avantbras:"curl", etir_psoas:"lunge", etir_cobra:"plank", etir_chat_vache:"plank",
};
const PICTO_BY_PATTERN = { squat:"squat", hinge:"hinge", push:"pushup", pull:"row", lunge:"lunge", core:"plank", calf:"calf" };

function pictoKey(def){ return PICTO_OF[def.id] || PICTO_BY_PATTERN[def.pattern] || "squat"; }
// pictogramme propre à chaque exercice : la pose de fin du squelette animé (mêmes proportions,
// même mouvement que la fiche), en trait plus épais pour les petites tailles. Repli : famille.
// ---------- matériel tenu (4.0) ----------
// Haltère (deux disques de part et d'autre de la prise), disque de barre (anneau), kettlebell (boule
// pendue sous la main), élastique (trait tendu vers son point d'attache). Le même dessin sert au
// pictogramme et à l'animation : on reconnaît d'un coup d'œil un curl aux haltères d'un curl à l'élastique.
const BAND_ANCHOR = { ecarte_elastique:"hands", ecarte_elastique_pect:"hands", tirage_elastique:"front", face_pull_elastique:"front", pallof_press:"front", tirage_vertical_elastique:"top", pont_fessier_elastique:"none", band_walk:"none", kickback_fessier_elastique:"none" };
// barre fixe (pas une charge) ; une seule charge tenue à deux mains (dessinée entre les mains)
const NO_LOAD = new Set(["rowing_inverse_barre"]);
const ONE_LOAD = new Set(["woodchopper_haltere","pullover_haltere","squat_sumo_haltere","swing_kb","goblet_squat_kb","squat_gobelet","fente_goblet_kb","extension_triceps_nuque","deadlift_kb","halo_kb","thruster_haltere"]);
function loadKind(def){ if(NO_LOAD.has(def.id)) return null; const t = typeof loadableTypeOf==="function" ? loadableTypeOf(def) : null; return t==="dumbbells" || t==="barbell" || t==="kettlebell" || t==="bands" ? t : null; }
// main (W, W2) ou milieu des deux mains (M)
const handAt = (f, k)=> k==="M" ? [(f.W[0]+f.W2[0])/2, (f.W[1]+f.W2[1])/2] : f[k];
// la charge n'est que dans la main qui travaille : une main en appui (banc, sol) n'en tient pas
const loadHands = (def, two, rig)=>{
  if(ONE_LOAD.has(def.id)) return ["M"];
  const c = (rig && rig.contacts) || [];
  if(def.id!=="renegade_row" && c.includes("W2") && !c.includes("W")) return ["W"];
  if(def.id!=="renegade_row" && c.includes("W") && !c.includes("W2")) return ["W2"];
  return two ? ["W","W2"] : ["W"];
};
// roue abdominale : jante, et deux rayons qui tournent quand elle roule (rayon 1,15 : WR dans data_rigs.js)
const WHEEL_R = 1.15, WHEEL_SPOKES = "M0 0V-1.05M0 0L.91 .52M0 0L-.91 .52";
const DB_SHAPE = "M-1.3 -1.05V1.05M1.3 -1.05V1.05M-1.3 0H1.3", KB_SHAPE = "M-.95 .85C-.95 -.75 .95 -.75 .95 .85";
// angle de l'haltère : perpendiculaire à l'avant-bras (prise marteau : dans son axe)
function dbAngle(f, w, e, grip){ if(w==="M"){ w = "W"; e = "E"; } const a = Math.atan2(f[w][1]-f[e][1], f[w][0]-f[e][0])/RAD; return grip==="v" ? a : a+90; }
function bandAnchor(def, f, A, k){
  const m = BAND_ANCHOR[def.id] || "feet";
  if(m==="none") return null;
  if(m==="hands") return k==="W" ? f.W2 : null;
  if(m==="top") return [A[k][0], .8];
  if(m==="front"){ const d = [A[k][0]-A.N[0], A[k][1]-A.N[1]], l = Math.hypot(d[0], d[1]) || 1; return [Math.max(1, Math.min(23, A[k][0]+d[0]/l*3)), Math.max(1, Math.min(22, A[k][1]+d[1]/l*3))]; }
  return k==="W" ? f.F : f.F2;
}
// barre vue de face (mains écartées) : la barre dépasse des mains, un disque à chaque bout
function barPath(f){
  const dx = f.W2[0]-f.W[0], dy = f.W2[1]-f.W[1], l = Math.hypot(dx, dy) || 1, ux = dx/l, uy = dy/l, r = v=>v.toFixed(2);
  const a = [f.W[0]-ux*2.6, f.W[1]-uy*2.6], b = [f.W2[0]+ux*2.6, f.W2[1]+uy*2.6], pl = (p, k)=>{ const c = [p[0]+ux*k, p[1]+uy*k]; return `M${r(c[0]-uy*1.7)} ${r(c[1]+ux*1.7)}L${r(c[0]+uy*1.7)} ${r(c[1]-ux*1.7)}`; };
  return `M${r(a[0])} ${r(a[1])}L${r(b[0])} ${r(b[1])}${pl(a, .5)}${pl(b, -.5)}`;
}
// pose figée (pictogramme) : traits à la couleur du texte, détourés de la couleur de la tuile (--rc)
// pour rester lisibles quand la charge passe devant le corps (kettlebell le long des jambes…)
function loadStatic(def, rig, f, two, sw){
  const kind = loadKind(def), out = { back:"", front:"" }; if(!kind) return out;
  const r = v=>v.toFixed(2), hands = loadHands(def, two, rig);
  if(kind==="bands"){ out.back = hands.map(k=>{ const a = bandAnchor(def, f, rig.A, k); return a ? `<path d="M${r(f[k][0])} ${r(f[k][1])}L${r(a[0])} ${r(a[1])}" stroke="currentColor" stroke-width="${sw*.42}" stroke-linecap="round" opacity=".7"/>` : ""; }).join(""); return out; }
  if(kind==="barbell"){
    if(two && !ONE_LOAD.has(def.id)){ const d = barPath(f); out.front = `<path class="pk" d="${d}" stroke-width="${(sw*.5+.7).toFixed(2)}"/><path d="${d}" stroke="currentColor" stroke-width="${(sw*.5).toFixed(2)}" stroke-linecap="round"/>`; }
    else {
      // barre sur le dos (squat) : le disque se décale vers l'arrière pour ne pas disparaître sous la tête
      const dh = Math.hypot(f.W[0]-f.H[0], f.W[1]-f.H[1]), k = dh<3.6 ? (3.6-dh)/(dh||1) : 0, c = [f.W[0]+(f.W[0]-f.H[0])*k, f.W[1]+(f.W[1]-f.H[1])*k];
      out.back = `<circle cx="${r(c[0])}" cy="${r(c[1])}" r="2.1" fill="none" stroke="currentColor" stroke-width="${sw*.5}"/><circle cx="${r(c[0])}" cy="${r(c[1])}" r=".6" fill="currentColor"/>`;
    }
    return out;
  }
  out.front = hands.map(k=>{ const e = k==="W2" ? "E2" : "E", p = handAt(f, k), x = r(p[0]), y = r(p[1]);
    if(kind==="kettlebell") return `<g transform="translate(${x} ${y})"><circle class="pkf" cy="1.9" r="1.85"/><path d="${KB_SHAPE}" fill="none" stroke="currentColor" stroke-width="${sw*.4}"/><circle cy="1.9" r="1.5" fill="currentColor"/></g>`;
    const t = `translate(${x} ${y}) rotate(${dbAngle(f, k, e, rig.grip).toFixed(1)})`;
    return `<path class="pk" transform="${t}" d="${DB_SHAPE}" stroke-width="${(sw*.5+.7).toFixed(2)}"/><path transform="${t}" d="${DB_SHAPE}" stroke="currentColor" stroke-width="${(sw*.5).toFixed(2)}" stroke-linecap="round"/>`;
  }).join("");
  return out;
}
// cadre d'un pictogramme : carré serré autour du corps, de la charge et du décor, pour rester lisible en petit
function envBox(d, add){
  let x = 0, y = 0; (d.match(/[a-zA-Z][^a-zA-Z]*/g) || []).forEach(t=>{ const c = t[0], n = (t.slice(1).match(/-?\d*\.?\d+/g) || []).map(Number), rel = c===c.toLowerCase();
    if(/h/i.test(c)) n.forEach(v=>{ x = rel ? x+v : v; add(x, y, .55); });
    else if(/v/i.test(c)) n.forEach(v=>{ y = rel ? y+v : v; add(x, y, .55); });
    else if(!/z/i.test(c)) for(let i=0;i+1<n.length;i+=2){ x = rel ? x+n[i] : n[i]; y = rel ? y+n[i+1] : n[i+1]; add(x, y, .55); } });
}
function pictoBox(def, rig, f, two, env){
  const b = [99, 99, -99, -99], add = (x, y, m)=>{ b[0] = Math.min(b[0], x-m); b[1] = Math.min(b[1], y-m); b[2] = Math.max(b[2], x+m); b[3] = Math.max(b[3], y+m); };
  ["N","P","K","F","E","W","K2","F2","E2","W2","T","T2"].forEach(k=>{ if(f[k]) add(f[k][0], f[k][1], k==="N" || k==="P" ? 1.45 : .95); });
  add(f.H[0], f.H[1], HEAD_R); envBox(env, add);
  const kind = loadKind(def);
  if(kind && kind!=="bands") loadHands(def, two, rig).forEach(k=>{ const p = handAt(f, k); if(kind==="kettlebell") add(p[0], p[1]+1.9, 2); else add(p[0], p[1], kind==="barbell" ? (two ? 3.6 : 3.4) : 2.5); });
  if(kind==="bands") loadHands(def, two, rig).forEach(k=>{ const q = bandAnchor(def, f, rig.A, k); if(q) add(q[0], q[1], .5); });
  if(rig.wheel) add(f.W[0], f.W[1], WHEEL_R);
  const s = Math.max(15, b[2]-b[0]+.8, b[3]-b[1]+.8);
  return [(b[0]+b[2]-s)/2, (b[1]+b[3]-s)/2, s, s].map(v=>v.toFixed(2)).join(" ");
}
const PICTO_CACHE = new Map();
function exoPicto(def){
  if(!def) return pictoSVG("squat");
  if(PICTO_CACHE.has(def.id)) return PICTO_CACHE.get(def.id);
  let svg;
  try{
    if(typeof RIGS==="undefined" || !RIGS[def.id]) throw 0;
    const rig = animRig(def), rd = RIGS[def.id], f = rd.icon==="A" ? rig.A : rd.icon==="mid" ? rig.frames[rig.frames.length>>1] : rig.B;
    // le sol n'apprend rien à cette taille : seul le matériel (banc, barre, mur…) reste
    const env = (rig.env||FLOOR).split(FLOOR).join(""), two = Math.hypot(f.W[0]-f.W2[0], f.W[1]-f.W2[1])>.6, ld = loadStatic(def, rig, f, two, 2.3);
    if(rig.wheel) ld.front += `<circle class="pkf" cx="${f.W[0].toFixed(2)}" cy="${f.W[1].toFixed(2)}" r="${WHEEL_R+.5}"/><circle cx="${f.W[0].toFixed(2)}" cy="${f.W[1].toFixed(2)}" r="${WHEEL_R}" fill="currentColor"/>`;
    svg = `<svg class="picto" viewBox="${pictoBox(def, rig, f, two, env)}" aria-hidden="true">${env ? `<path d="${env}" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" opacity=".34"/>` : ""}${ld.back}${bodyStatic(f, rig.flat, ld.front)}</svg>`;
  }catch(e){ svg = pictoSVG(pictoKey(def)); }
  PICTO_CACHE.set(def.id, svg);
  return svg;
}
function pictoSVG(key){
  const p = PICTO_PATHS[key] || PICTO_PATHS.squat;
  return `<svg class="picto" viewBox="0 0 24 24" aria-hidden="true"><circle cx="${p.h[0]}" cy="${p.h[1]}" r="2.1" fill="currentColor"/><path d="${p.d}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

// ---- code couleur par zone du corps (couleur + pictogramme + libellé : jamais la couleur seule) ----
const REGIONS = {
  push: { n:"Poussée",          muscles:["pect","epaules","triceps"] },
  pull: { n:"Tirage",           muscles:["dos","biceps","avantbras"] },
  legs: { n:"Jambes",           muscles:["quadriceps","ischios","fessiers","mollets"] },
  core: { n:"Gainage & cardio", muscles:["abdos","cardio"] },
};
const REGION_OF_MUSCLE = {};
Object.keys(REGIONS).forEach(r=>REGIONS[r].muscles.forEach(m=>REGION_OF_MUSCLE[m]=r));
function regionOf(def){ return def._region || (def._region = REGION_OF_MUSCLE[def.muscles[0]] || "core"); }

// tuile d'exercice : pictogramme sur fond de la couleur de zone
function exoIcon(def, size){
  const k = size||""; def._ico = def._ico || {};
  return def._ico[k] || (def._ico[k] = `<span class="xico r-${regionOf(def)} ${k}" title="${esc(REGIONS[regionOf(def)].n)}">${exoPicto(def)}</span>`);
}

// ================= EXERCICES ANIMÉS (fiche technique) =================
// Silhouette articulée (tête, cou, bassin, genoux, pieds, coudes, mains) décrite par deux
// positions : départ (A) et fin du mouvement (B). L'animation SVG native (SMIL) passe de
// l'une à l'autre en boucle, sans script ni image. Vue de profil sauf mention contraire.
const FLOOR = "M1.5 21h21";
const STAND = { H:[12,4.2], N:[12,7], P:[12,12.6], K:[12.2,16.8], F:[12,20.8] };
const ANIM_POSES = {
  squat:    { env:FLOOR, A:{ ...STAND, E:[14.4,8.8], W:[17,9.2] },
                         B:{ H:[13.4,8.8], N:[12.9,11.4], P:[8.8,15.4], K:[13.8,15.9], F:[12,20.8], E:[15.6,12.2], W:[18.3,12.4] } },
  lunge:    { env:FLOOR, A:{ ...STAND, K:[12.9,16.8], F:[13.2,20.8], K2:[11.4,16.8], F2:[11,20.8], E:[12.4,10], W:[12.5,13] },
                         B:{ H:[12,7.4], N:[12,10.2], P:[12,15.2], K:[16,15.9], F:[16.4,20.8], K2:[10.6,19.8], F2:[7,20.6], E:[12.4,13.2], W:[12.5,16] } },
  hinge:    { env:FLOOR, A:{ H:[12,4.2], N:[12,7], P:[11.4,12.6], K:[11.8,16.8], F:[11.8,20.8], E:[12.1,10], W:[12.2,13.2] },
                         B:{ H:[18.6,9.8], N:[16.2,10.4], P:[10.4,12.6], K:[11.6,16.8], F:[11.8,20.8], E:[16.3,13.4], W:[16.4,16.4] } },
  bench:    { env:"M4.5 16.2h13.5M6.5 16.2V21M16 16.2V21M1.5 21h21", A:{ H:[5.4,14.2], N:[7.8,14.8], P:[14.4,15], K:[17.6,12.4], F:[19.6,20.8], E:[10.4,17.2], W:[9.4,12.6] },
                         B:{ H:[5.4,14.2], N:[7.8,14.8], P:[14.4,15], K:[17.6,12.4], F:[19.6,20.8], E:[8.6,10.4], W:[8.4,6.2] } },
  fly:      { env:FLOOR, A:{ ...STAND, K:[10.9,16.8], F:[10.5,20.8], K2:[13.1,16.8], F2:[13.5,20.8], E:[7.4,8.2], W:[4.2,8.8], E2:[16.6,8.2], W2:[19.8,8.8] },
                         B:{ ...STAND, K:[10.9,16.8], F:[10.5,20.8], K2:[13.1,16.8], F2:[13.5,20.8], E:[9.8,8.4], W:[11.4,7.2], E2:[14.2,8.4], W2:[12.6,7.2] } },
  pushup:   { env:FLOOR, A:{ H:[4.8,11.2], N:[6.9,12.5], P:[13.6,15.6], K:[17.1,17.8], F:[20.6,20], E:[7.1,16.4], W:[7.3,20.6] },
                         B:{ H:[4.8,16.4], N:[6.9,17.3], P:[13.6,18.6], K:[17.1,19.4], F:[20.6,20], E:[10.2,16], W:[7.3,20.6] } },
  dips:     { env:"M8 11.8h8.5", A:{ H:[12,3.6], N:[12,6.4], P:[12,12.2], K:[13,15.4], F:[11.6,18.2], E:[12.6,9.2], W:[12.9,11.8] },
                         B:{ H:[12,7.2], N:[12,10], P:[12,15.6], K:[13,18.8], F:[11.6,21.4], E:[9.2,10.8], W:[12.9,11.8] } },
  overhead: { env:FLOOR, A:{ ...STAND, K:[10.9,16.8], F:[10.5,20.8], K2:[13.1,16.8], F2:[13.5,20.8], E:[8.4,10.4], W:[8.3,7.2], E2:[15.6,10.4], W2:[15.7,7.2] },
                         B:{ ...STAND, K:[10.9,16.8], F:[10.5,20.8], K2:[13.1,16.8], F2:[13.5,20.8], E:[8.7,4.8], W:[9.3,1.8], E2:[15.3,4.8], W2:[14.7,1.8] } },
  raise:    { env:FLOOR, A:{ ...STAND, K:[10.9,16.8], F:[10.5,20.8], K2:[13.1,16.8], F2:[13.5,20.8], E:[10.6,10], W:[10.3,13.2], E2:[13.4,10], W2:[13.7,13.2] },
                         B:{ ...STAND, K:[10.9,16.8], F:[10.5,20.8], K2:[13.1,16.8], F2:[13.5,20.8], E:[8.2,7.4], W:[4.8,7.6], E2:[15.8,7.4], W2:[19.2,7.6] } },
  row:      { env:FLOOR, A:{ H:[5.8,8.2], N:[8.2,9.8], P:[14.8,11.8], K:[14.4,16.2], F:[15.2,20.8], E:[8.6,13.4], W:[8.8,16.6] },
                         B:{ H:[5.8,8.2], N:[8.2,9.8], P:[14.8,11.8], K:[14.4,16.2], F:[15.2,20.8], E:[12.6,8.6], W:[10.2,12.4] } },
  hang:     { env:"M3 2.6h18", A:{ H:[12,7], N:[12,9.6], P:[12,15.2], K:[11.4,18.4], F:[12,21.6], E:[9.4,6.2], W:[8.6,2.6], E2:[14.6,6.2], W2:[15.4,2.6] },
                         B:{ H:[12,1.6], N:[12,4.4], P:[12,10], K:[11.4,13.2], F:[12,16.4], E:[7.4,5], W:[8.6,2.6], E2:[16.6,5], W2:[15.4,2.6] } },
  curl:     { env:FLOOR, A:{ ...STAND, E:[12.3,9.9], W:[12.6,13.2] }, B:{ ...STAND, E:[12.3,9.9], W:[15.4,7.6] } },
  triceps:  { env:FLOOR, A:{ ...STAND, E:[13.4,3.2], W:[10.2,5.4] }, B:{ ...STAND, E:[13.4,3.2], W:[13.8,0.4] } },
  bridge:   { env:FLOOR, A:{ H:[4.2,18.6], N:[6.5,19], P:[12,20], K:[15.8,15], F:[18.4,20.8], E:[8.4,20.4], W:[10.6,20.6] },
                         B:{ H:[4.2,18.6], N:[6.5,19], P:[12,13.8], K:[16.4,13.2], F:[18.4,20.8], E:[8.4,20.4], W:[10.6,20.6] } },
  plank:    { env:FLOOR, A:{ H:[4.8,12.2], N:[6.9,13.4], P:[13.6,15.6], K:[17.1,17.6], F:[20.6,20], E:[7.1,20.6], W:[10.4,20.6] },
                         B:{ H:[4.8,12.6], N:[6.9,13.7], P:[13.6,14.6], K:[17.1,17.2], F:[20.6,20], E:[7.1,20.6], W:[10.4,20.6] } },
  crunch:   { env:FLOOR, A:{ H:[4.2,18.2], N:[6.5,19], P:[12.2,20], K:[15.6,15], F:[18.8,20.8], E:[6.6,15.8], W:[4.6,16.8] },
                         B:{ H:[7.4,13.8], N:[8.8,16.2], P:[12.2,20], K:[15.6,15], F:[18.8,20.8], E:[9.8,13], W:[7.4,12.6] } },
  calf:     { env:"M7 20.8h10", A:{ ...STAND, E:[12.3,10], W:[12.4,13.2] },
                         B:{ H:[12,2.8], N:[12,5.6], P:[12,11.2], K:[12.2,15.4], F:[12.6,19.6], E:[12.3,8.6], W:[12.4,11.8] } },
  cardio:   { env:FLOOR, A:{ ...STAND, K:[11.4,16.8], F:[11.2,20.8], K2:[12.6,16.8], F2:[12.8,20.8], E:[10.6,10], W:[10.4,13], E2:[13.4,10], W2:[13.6,13] },
                         B:{ H:[12,3.6], N:[12,6.4], P:[12,12], K:[9.6,16.2], F:[7.8,20.2], K2:[14.4,16.2], F2:[16.2,20.2], E:[8.6,4.4], W:[7,1.6], E2:[15.4,4.4], W2:[17,1.6] } },
  carry:    { env:FLOOR, A:{ ...STAND, K:[13.4,16.6], F:[14.6,20.8], K2:[11,16.8], F2:[9.8,20.8], E:[12.2,10], W:[12.3,13.4] },
                         B:{ ...STAND, K:[11,16.8], F:[9.8,20.8], K2:[13.4,16.6], F2:[14.6,20.8], E:[12.2,10], W:[12.3,13.4] } },
};
// ---- variantes par exercice ----
// Deux exercices voisins (pompes classiques, sur les genoux, diamant, archer…) partageaient la
// même animation. Chaque variante part d'une pose de base et remplace les articulations qui
// changent réellement (genoux au sol, pieds surélevés, bras tendu, saut, appui sur une chaise…),
// avec son décor (banc, chaise, mur, table) et son tempo (explosif, lent, maintien).
const ENV_BENCH_L = "M3 14.4h7.4M4.2 14.4V21M9.2 14.4V21", ENV_BENCH_R = "M15 13.8h7.4M16.2 13.8V21M21.2 13.8V21";
const ENV_CHAIR_BACK = "M13 12.4h6.4M13.8 12.4V21M18.8 12.4V21M18.8 12.4V5.8", ENV_BOX = "M13.2 18.4h7M14 18.4V21M19.4 18.4V21";
const PUSH_DOWN = { H:[4.8,16.4], N:[6.9,17.3], P:[13.6,18.6], K:[17.1,19.4], F:[20.6,20] };
const LIE = { H:[4.2,19.2], N:[6.4,19.9], P:[12.6,20.2], K:[16.6,20.3], F:[20.8,20.4] };
const ANIM_VARIANT = {
  // --- pompes ---
  pompes_genoux:   { base:"pushup", A:{ H:[5,11.8], N:[7.1,13], P:[12.6,16.8], K:[15.8,20.4], F:[19.6,17], E:[7.2,16.6] }, B:{ H:[5,16.4], N:[7.1,17.4], P:[12.6,19], K:[15.8,20.4], F:[19.6,17], E:[10.2,16.2] } },
  pompes_surelevees:{ base:"pushup", env:ENV_BENCH_L, A:{ H:[4.8,5], N:[6.9,6.3], P:[13.8,14.6], K:[17.2,17.8], F:[20.6,20.8], E:[7,10.4], W:[6.8,14.4] }, B:{ H:[5,10.2], N:[7.2,11.4], P:[14,16.4], K:[17.3,18.8], F:[20.6,20.8], E:[10.4,10.8], W:[6.8,14.4] } },
  pompes_declinees:{ base:"pushup", envOnly:true, env:"M1.5 21h21M15 10.6h7.4M16.2 10.6V21M21.2 10.6V21", A:{ H:[4.8,11.4], N:[6.9,12.5], P:[13.8,11.6], K:[17.6,11], F:[21.4,10.4], E:[7.1,16.4], W:[7.3,20.6] }, B:{ H:[4.8,16.6], N:[6.9,17.3], P:[13.8,14.2], K:[17.6,12.4], F:[21.4,10.4], E:[10.2,16], W:[7.3,20.6] } },
  pompes_diamant:  { base:"pushup", env:"M8.4 20.4l1-1.1 1 1.1", A:{ E:[8.8,16.6], W:[9.4,20.6] }, B:{ ...PUSH_DOWN, E:[12.6,17], W:[9.4,20.6] } },
  pompes_larges:   { base:"pushup", A:{ E:[5.2,16.2], W:[3.4,20.6] }, B:{ ...PUSH_DOWN, E:[6.6,15], W:[3.4,20.6] } },
  pompes_archer:   { base:"pushup", A:{ E2:[4.6,16.6], W2:[2.2,20.6] }, B:{ H:[5.6,16.2], N:[7.6,17.2], P:[14,18.6], K:[17.3,19.4], F:[20.6,20], E:[10.6,16], W:[7.3,20.6], E2:[4.8,19], W2:[2.2,20.6] } },
  pompe_pike:      { base:"pushup", A:{ H:[8.6,15.8], N:[9.4,13.6], P:[13.2,8.8], K:[16.4,14.8], F:[19.4,20.8], E:[8.6,17.2], W:[7.8,20.6] }, B:{ H:[7.6,19], N:[9,17.2], P:[13.2,9.8], K:[16.4,15.2], F:[19.4,20.8], E:[11,17.4], W:[7.8,20.6] } },
  pompes_hindoues: { base:"pushup", dur:3, A:{ H:[8.6,15.8], N:[9.4,13.6], P:[13.2,8.8], K:[16.4,14.8], F:[19.4,20.8], E:[8.6,17.2], W:[7.8,20.6] }, B:{ H:[5.2,12.8], N:[7,14.6], P:[13.8,19.2], K:[17.2,20], F:[20.6,20.6], E:[7.2,17.6], W:[7.3,20.6] } },
  planche_commando:{ base:"plank", B:{ H:[4.8,11.2], N:[6.9,12.5], P:[13.6,15.5], K:[17.1,17.8], F:[20.6,20], E:[7.1,16.4], W:[7.3,20.6] } },
  extension_triceps_sol:{ base:"plank", A:{ H:[4.8,12.8], N:[6.9,14], P:[13.6,16.2], K:[17.1,18], F:[20.6,20.2], E:[7.1,20.6], W:[3.8,20.6] }, B:{ H:[4.6,10.6], N:[6.7,11.8], P:[13.6,15], K:[17.1,17.6], F:[20.6,20.2], E:[5.6,16.2], W:[3.8,20.6] } },
  mountain_climbers:{ base:"pushup", dur:1.1, A:{ H:[4.8,11.2], N:[6.9,12.5], P:[13.6,15.6], E:[7.1,16.4], W:[7.3,20.6] }, B:{ H:[4.8,11.2], N:[6.9,12.5], P:[13.6,15.6], K:[10.8,16.6], F:[12.8,19.8], K2:[17.1,17.8], F2:[20.6,20], E:[7.1,16.4], W:[7.3,20.6] } },
  // --- v3.4 : prises et positions propres à chaque exercice ---
  squat_barre:     { base:"squat", A:{ E:[10,9.4], W:[11.2,7.2] }, B:{ E:[11.6,13.8], W:[12.6,11.6] } },
  front_squat_barre:{ base:"squat", A:{ E:[14.8,8.4], W:[13,7.4] }, B:{ E:[15.8,12.4], W:[14,11.8] } },
  squat_elastique: { base:"squat", env:"M10.4 20.8h3.6", A:{ E:[13.4,9.6], W:[13.2,7.4] }, B:{ E:[14.6,13.4], W:[14.2,11.4] } },
  band_walk:       { base:"squat", dur:1.4, env:"M9.8 16.6h4.4", A:{ H:[12,5.6], N:[12,8.4], P:[12,13.6], K:[9.6,16.8], F:[8.4,20.8], K2:[14.4,16.8], F2:[15.6,20.8], E:[10.4,11.4], W:[10.2,14.2], E2:[13.6,11.4], W2:[13.8,14.2] }, B:{ H:[12,5.6], N:[12,8.4], P:[12,13.6], K:[10.6,16.8], F:[10.4,20.8], K2:[13.4,16.8], F2:[13.6,20.8], E:[10.4,11.4], W:[10.2,14.2], E2:[13.6,11.4], W2:[13.8,14.2] } },
  squat_sangles:   { base:"squat", env:"M16.6 1.5v6.2", A:{ ...STAND, K2:[13.6,16.6], F2:[15.6,19.6], E:[14.2,8.6], W:[16.6,7.6] }, B:{ H:[12.4,8.8], N:[12.2,11.4], P:[9.2,15.2], K:[13,15.6], F:[12,20.8], K2:[13.2,16.2], F2:[18,17.4], E:[14.4,11.2], W:[16.6,9.6] } },
  fentes_marchees: { base:"lunge", A:{ H:[10.4,4.2], N:[10.4,7], P:[10.4,12.6], K:[11.3,16.8], F:[11.6,20.8], K2:[9.8,16.8], F2:[9.4,20.8], E:[10.8,10], W:[10.9,13] }, B:{ H:[13.6,7.4], N:[13.6,10.2], P:[13.6,15.2], K:[17.6,15.9], F:[18,20.8], K2:[12.2,19.8], F2:[8.6,20.6], E:[14,13.2], W:[14.1,16] } },
  squat_bulgare_halteres:{ like:"squat_bulgare_pdc" },
  fente_arriere_barre:{ like:"fentes_arriere", A:{ E:[11.8,9.4], W:[12.6,7.2] }, B:{ E:[8.8,12.6], W:[9.6,10.4] } },
  fente_goblet_kb: { like:"fentes_arriere", A:{ E:[14.4,10], W:[14.2,8.4] }, B:{ E:[11.4,13.2], W:[11.2,11.6] } },
  kickback_fessier_elastique:{ base:"plank", A:{ H:[4.6,12.4], N:[6.8,13.4], P:[14.4,13.4], K:[14.4,20.4], F:[18.8,20.8], E:[6.8,17], W:[6.8,20.6] }, B:{ H:[4.6,12.4], N:[6.8,13.4], P:[14.4,13.4], K:[17.8,11.4], F:[20.8,8], K2:[14.4,20.4], F2:[18.8,20.8], E:[6.8,17], W:[6.8,20.6] } },
  kb_sumo_deadlift:{ base:"hinge", A:{ H:[12,4.2], N:[12,7], P:[12,12.6], K:[9,16.8], F:[7.4,20.8], K2:[15,16.8], F2:[16.6,20.8], E:[11.4,10], W:[12,14.2], E2:[12.6,10], W2:[12,14.2] }, B:{ H:[12,8.2], N:[12,11], P:[12,15], K:[7.8,16.4], F:[7.4,20.8], K2:[16.2,16.4], F2:[16.6,20.8], E:[11.2,14.4], W:[12,18.4], E2:[12.8,14.4], W2:[12,18.4] } },
  renegade_row:    { base:"pushup", A:{ H:[4.8,11.2], N:[6.9,12.5], P:[13.6,15.6], K:[17.1,17.8], F:[20.6,20], E:[7.1,16.4], W:[7.3,20.6], E2:[7.1,16.4], W2:[7.3,20.6] }, B:{ H:[4.8,11.2], N:[6.9,12.5], P:[13.6,15.6], K:[17.1,17.8], F:[20.6,20], E:[10,12.6], W:[8,16.6], E2:[7.1,16.4], W2:[7.3,20.6] } },
  rowing_inverse_barre:{ like:"rowing_table", env:"M1.5 8.6h16.5M2.4 8.6V21M17.2 8.6V21" },
  rowing_sangles:  { base:"row", envOnly:true, env:"M1.5 21h21M5.4 1.5 8.6 7.4", A:{ H:[17.4,7.2], N:[16,9.4], P:[13.2,14], K:[10.8,17.4], F:[8.4,20.8], E:[12.4,8.6], W:[8.8,7.6] }, B:{ H:[14.3,5.6], N:[13.6,8.2], P:[12,13.4], K:[10.2,17], F:[8.4,20.8], E:[15.6,9.6], W:[11.4,7.6] } },
  curl_sangles:    { like:"rowing_sangles", B:{ H:[14.3,5.6], N:[13.6,8.2], P:[12,13.4], K:[10.2,17], F:[8.4,20.8], E:[11.4,8.4], W:[13.4,6.2] } },
  rowing_appui_banc:{ base:"row", envOnly:true, env:"M1.5 21h21M6 11.6L14.6 16.4H18M8.6 13V21M16.6 16.4V21", A:{ H:[4.8,9.4], N:[7,10.6], P:[13.8,14.4], K:[16.6,16.6], F:[19.4,20.8], E:[7.4,14.2], W:[7.6,17.8] }, B:{ H:[4.8,9.4], N:[7,10.6], P:[13.8,14.4], K:[16.6,16.6], F:[19.4,20.8], E:[10.8,11], W:[8.6,13.8] } },
  curl_incline:    { base:"curl", envOnly:true, env:"M1.5 21h21M8 3.8L11.6 14.4H16.2M15.4 14.4V21M11.8 14.4V21", A:{ H:[8.8,5.6], N:[9.8,8.2], P:[12,13.6], K:[16.2,13.4], F:[16.8,20.8], E:[9.4,11.8], W:[9.2,15.2] }, B:{ H:[8.8,5.6], N:[9.8,8.2], P:[12,13.6], K:[16.2,13.4], F:[16.8,20.8], E:[9.4,11.8], W:[12,9.6] } },
  // --- gainage au sol ---
  bird_dog:        { base:"plank", A:{ H:[4.6,12.4], N:[6.8,13.4], P:[14.4,13.4], K:[14.4,20.4], F:[18.8,20.8], E:[6.8,17], W:[6.8,20.6] }, B:{ H:[4.6,12.2], N:[6.8,13.4], P:[14.4,13.4], K:[18.6,13.2], F:[22.4,13.4], K2:[14.4,20.4], F2:[18.8,20.8], E:[3.8,12.8], W:[1,12.6], E2:[6.8,17], W2:[6.8,20.6] } },
  superman:        { base:"plank", A:{ ...LIE, H:[3.8,19.4], E:[2.6,20.4], W:[0.6,20.4] }, B:{ H:[4.4,16.8], N:[6.4,18], P:[13,20.2], K:[17,19.6], F:[21,17.6], E:[3,17.2], W:[1,16.4] } },
  planche_laterale:{ base:"plank", dur:3.6, A:{ H:[4.8,12], N:[7.2,13.2], P:[13.2,16.4], K:[16.8,18.4], F:[20.6,20.4], E:[7.4,20.6], W:[3.8,20.6], E2:[7.6,9.6], W2:[7.8,6.6] }, B:{ H:[4.8,12.4], N:[7.2,13.6], P:[13.2,17.6], K:[16.8,19.2], F:[20.6,20.4], E:[7.4,20.6], W:[3.8,20.6], E2:[7.6,10], W2:[7.8,7] } },
  // --- abdos ---
  releve_jambes:   { base:"crunch", A:{ ...LIE, E:[7,20.4], W:[9.6,20.6] }, B:{ ...LIE, K:[13.6,15.2], F:[14.4,10.2], E:[7,20.4], W:[9.6,20.6] } },
  dead_bug:        { base:"crunch", A:{ ...LIE, K:[12.8,15.2], F:[16.8,15.2], E:[6.6,16.2], W:[6.8,12.6] }, B:{ ...LIE, K:[16.8,18.8], F:[21,19.4], K2:[12.8,15.2], F2:[16.8,15.2], E:[6.6,16.2], W:[6.8,12.6], E2:[4.4,17], W2:[1.6,17.6] } },
  gainage_creux:   { base:"crunch", dur:3.6, A:{ H:[5,16.8], N:[6.8,18.4], P:[12.6,20.2], K:[16.6,19], F:[20.6,17.6], E:[4.2,16.4], W:[1.8,15.4] }, B:{ H:[5,16.4], N:[6.8,18.1], P:[12.6,20.2], K:[16.6,18.7], F:[20.6,17.2], E:[4.2,16], W:[1.8,15] } },
  russian_twist:   { base:"crunch", dur:1.8, A:{ H:[10.4,9.4], N:[11,12], P:[13.6,19.6], K:[17.2,15.6], F:[20.6,17.4], E:[10.6,14.6], W:[9.2,16.2] }, B:{ H:[10.6,9.4], N:[11.2,12], P:[13.6,19.6], K:[17.2,15.6], F:[20.6,17.4], E:[14.4,14.2], W:[16.2,15.2] } },
  flutter_kicks:   { base:"crunch", dur:.9, A:{ ...LIE, K:[16.6,19], F:[20.8,17.2], K2:[16.6,19.8], F2:[20.8,19.6], E:[7,20.4], W:[9.6,20.6] }, B:{ ...LIE, K:[16.6,19.8], F:[20.8,19.6], K2:[16.6,19], F2:[20.8,17.2], E:[7,20.4], W:[9.6,20.6] } },
  // --- jambes ---
  squat_saute:     { base:"squat", dur:1.6, A:{ H:[12,2.6], N:[12,5.4], P:[12,11], K:[12.2,15.1], F:[12.6,19], E:[13.6,8], W:[14.8,5.8] } },
  chaise_murale:   { base:"squat", env:"M8.6 1.5V21", dur:3.6, A:{ H:[9.8,5.6], N:[9.8,8.4], P:[9.8,13.8], K:[14.8,13.8], F:[14.8,20.8], E:[12,11.4], W:[14.2,13.2] }, B:{ H:[9.8,5.9], N:[9.8,8.7], P:[9.8,13.9], K:[14.8,13.9], F:[14.8,20.8], E:[12,11.6], W:[14.2,13.3] } },
  squat_gobelet:   { base:"squat", A:{ E:[13.6,9.8], W:[13.2,7.8] }, B:{ E:[15.2,13.2], W:[14.8,11.2] } },
  goblet_squat_kb: { base:"squat", A:{ E:[13.6,9.8], W:[13.2,7.8] }, B:{ E:[15.2,13.2], W:[14.8,11.2] } },
  squat_sumo_haltere:{ base:"squat", A:{ H:[12,4.2], N:[12,7], P:[12,12.6], K:[9,16.8], F:[7.4,20.8], K2:[15,16.8], F2:[16.6,20.8], E:[11.4,10], W:[12,14.4], E2:[12.6,10], W2:[12,14.4] }, B:{ H:[12,7.6], N:[12,10.4], P:[12,15.4], K:[7.6,16], F:[7.4,20.8], K2:[16.4,16], F2:[16.6,20.8], E:[11.2,13.4], W:[12,17.2], E2:[12.8,13.4], W2:[12,17.2] } },
  fentes_avant:    { base:"lunge", A:{ K:[12.2,16.8], F:[12.2,20.8], K2:[11.8,16.8], F2:[11.8,20.8] } },
  fentes_arriere:  { base:"lunge", A:{ H:[13,4.2], N:[13,7], P:[13,12.6], K:[13.2,16.8], F:[13,20.8], K2:[12.8,16.8], F2:[12.8,20.8], E:[13.4,10], W:[13.5,13] }, B:{ H:[10,7.4], N:[10,10.2], P:[10,15.2], K:[13.6,15.9], F:[13.4,20.8], K2:[8.2,19.8], F2:[4.6,20.6], E:[10.4,13.2], W:[10.5,16] } },
  fentes_sautees:  { base:"lunge", dur:1.6, A:{ H:[12,3], N:[12,5.8], P:[12,11.2], K:[9.4,14.4], F:[9,18.6], K2:[14.6,14.8], F2:[15.2,19], E:[13.6,8.6], W:[15,10.6] } },
  fentes_laterales:{ base:"lunge", A:{ H:[12,4.2], N:[12,7], P:[12,12.6], K:[10.4,16.8], F:[9.6,20.8], K2:[13.6,16.8], F2:[14.4,20.8], E:[11.2,10.4], W:[12,13.2] }, B:{ H:[10.6,7.2], N:[10.6,10], P:[9.8,15.2], K:[6.8,16.6], F:[5.4,20.8], K2:[13.8,18.2], F2:[17.8,20.8], E:[11.2,13.2], W:[12.4,15.2] } },
  montees_chaise:  { base:"lunge", env:ENV_BOX, A:{ H:[10.4,4.2], N:[10.4,7], P:[10.6,12.6], K:[15,14.2], F:[15.8,18.4], K2:[10.6,16.8], F2:[10.4,20.8], E:[10.8,10], W:[10.9,13] }, B:{ H:[16,2.6], N:[16,5.2], P:[16,10.6], K:[16.2,14.6], F:[16,18.4], K2:[17.4,14.8], F2:[17.6,18.4], E:[16.2,8], W:[16.3,11] } },
  step_up:         { base:"lunge", env:ENV_BOX, A:{ H:[10.4,4.2], N:[10.4,7], P:[10.6,12.6], K:[15,14.2], F:[15.8,18.4], K2:[10.6,16.8], F2:[10.4,20.8], E:[10.8,10], W:[10.9,13] }, B:{ H:[16,2.6], N:[16,5.2], P:[16,10.6], K:[16.2,14.6], F:[16,18.4], K2:[17.4,14.8], F2:[17.6,18.4], E:[16.2,8], W:[16.3,11] } },
  squat_bulgare_pdc:{ base:"lunge", env:ENV_BENCH_R, A:{ H:[11,4.4], N:[11,7.2], P:[11.4,12.8], K:[9.4,16.8], F:[9,20.8], K2:[15,15.2], F2:[18.6,13.8] }, B:{ H:[11.6,7.6], N:[11.4,10.4], P:[12,15.6], K:[8.2,16.4], F:[9,20.8], K2:[14.2,19.4], F2:[18.6,13.8] } },
  pont_fessier_uni:{ base:"bridge", A:{ K2:[16.6,17.4], F2:[20.6,15.6] }, B:{ K2:[19.4,12.6], F2:[23,11.4] } },
  hip_thrust_haltere:{ base:"bridge", env:"M1.5 16.4h6M2.6 16.4V21M6.6 16.4V21", A:{ H:[3.2,13.8], N:[5.4,15.6], P:[11,19.6], K:[15.4,15.2], F:[17.6,20.8], E:[7.6,17.4], W:[10.2,18.6] }, B:{ H:[3.2,13.6], N:[5.4,15.6], P:[11.6,14.2], K:[15.8,13.8], F:[17.6,20.8], E:[8,14.2], W:[11,13.8] } },
  hip_thrust_barre:{ base:"bridge", env:"M1.5 16.4h6M2.6 16.4V21M6.6 16.4V21", A:{ H:[3.2,13.8], N:[5.4,15.6], P:[11,19.6], K:[15.4,15.2], F:[17.6,20.8], E:[7.6,17.4], W:[10.2,18.6] }, B:{ H:[3.2,13.6], N:[5.4,15.6], P:[11.6,14.2], K:[15.8,13.8], F:[17.6,20.8], E:[8,14.2], W:[11,13.8] } },
  mollets_uni_pdc: { base:"calf", A:{ K2:[13.6,15.8], F2:[15.4,17.8] }, B:{ K2:[13.6,14.4], F2:[15.4,16.4] } },
  nordic_curl:     { base:"hinge", env:"M15 20.8h6", dur:3.2, A:{ H:[13.8,6], N:[14,8.8], P:[14.2,14.4], K:[14.4,20.4], F:[19.6,20.6], E:[12.6,11.4], W:[12.2,13.6] }, B:{ H:[4.6,18.6], N:[6.8,17.6], P:[11.4,15.4], K:[14.4,20.4], F:[19.6,20.6], E:[6,20.2], W:[4.4,20.6] } },
  swing_kb:        { base:"hinge", dur:1.4, B:{ H:[12,4.2], N:[12,7], P:[11.6,12.6], K:[11.8,16.8], F:[11.8,20.8], E:[15.8,8.6], W:[19.4,8.6] }, A:{ H:[18.6,9.8], N:[16.2,10.4], P:[10.4,12.6], K:[11.6,16.8], F:[11.8,20.8], E:[14,14.4], W:[11.6,16.8] } },
  rdl_uni_haltere: { base:"hinge", B:{ K2:[6.6,12.2], F2:[2.8,11.2] } },
  // --- développé, écarté, pull-over : banc incliné, au sol, bras au-dessus de la tête ---
  dc_incline_haltere:{ base:"bench", envOnly:true, env:"M1.5 21h21M6 11.6L14.6 16.4H18M8.6 13V21M16.6 16.4V21", A:{ H:[6.2,9.6], N:[8.4,11], P:[14.4,15], K:[17.6,12.4], F:[19.6,20.8], E:[11.2,13.8], W:[10.4,9.4] }, B:{ H:[6.2,9.6], N:[8.4,11], P:[14.4,15], K:[17.6,12.4], F:[19.6,20.8], E:[9.8,6.8], W:[9.4,3.2] } },
  dc_incline_barre:{ base:"bench", envOnly:true, env:"M1.5 21h21M6 11.6L14.6 16.4H18M8.6 13V21M16.6 16.4V21", A:{ H:[6.2,9.6], N:[8.4,11], P:[14.4,15], K:[17.6,12.4], F:[19.6,20.8], E:[11.2,13.8], W:[10.4,9.4] }, B:{ H:[6.2,9.6], N:[8.4,11], P:[14.4,15], K:[17.6,12.4], F:[19.6,20.8], E:[9.8,6.8], W:[9.4,3.2] } },
  ecarte_incline:{ base:"bench", envOnly:true, env:"M1.5 21h21M6 11.6L14.6 16.4H18M8.6 13V21M16.6 16.4V21", A:{ H:[6.2,9.6], N:[8.4,11], P:[14.4,15], K:[17.6,12.4], F:[19.6,20.8], E:[11.6,12.2], W:[13.8,13.6] }, B:{ H:[6.2,9.6], N:[8.4,11], P:[14.4,15], K:[17.6,12.4], F:[19.6,20.8], E:[10.4,7], W:[9.6,3.8] } },
  floor_press_haltere:{ base:"bench", envOnly:true, env:"M1.5 21h21", A:{ H:[4.2,18.8], N:[6.5,19.5], P:[13,20], K:[16.6,15.4], F:[19.4,20.8], E:[9.6,20.4], W:[9,16.2] }, B:{ H:[4.2,18.8], N:[6.5,19.5], P:[13,20], K:[16.6,15.4], F:[19.4,20.8], E:[8.4,15.4], W:[8.2,11] } },
  ecarte_sol:      { base:"bench", envOnly:true, env:"M1.5 21h21", A:{ H:[4.2,18.8], N:[6.5,19.5], P:[13,20], K:[16.6,15.4], F:[19.4,20.8], E:[9.8,19.6], W:[12.6,20.2] }, B:{ H:[4.2,18.8], N:[6.5,19.5], P:[13,20], K:[16.6,15.4], F:[19.4,20.8], E:[7.8,15.2], W:[7.4,11.4] } },
  ecarte_couche:   { base:"bench", A:{ E:[11,15.6], W:[13.6,16.4] }, B:{ E:[8.8,10.6], W:[8.4,6.6] } },
  pullover_haltere:{ base:"bench", A:{ E:[3.4,12.2], W:[1,14.6] }, B:{ E:[7.8,10.4], W:[8.4,6.6] } },
  extension_triceps_allonge:{ base:"bench", A:{ E:[8,9], W:[5.2,11.6] }, B:{ E:[8,9], W:[7.8,4.2] } },
  barre_front:     { base:"bench", A:{ E:[8,9], W:[5.2,11.6] }, B:{ E:[8,9], W:[7.8,4.2] } },
  // --- debout : élévations, tirages et presses à l'élastique ---
  elevations_frontales:{ base:"curl", A:{ E:[12.4,10], W:[12.6,13.2] }, B:{ E:[15.4,7.6], W:[18.8,7.4] } },
  oiseau_haltere:  { base:"row", A:{ E:[8,13.4], W:[8,16.6] }, B:{ E:[10.6,8], W:[10.2,5] } },
  face_pull_elastique:{ base:"curl", env:"M21.8 6.2v3.2", A:{ E:[15.6,8], W:[19,8] }, B:{ E:[9.6,7.4], W:[13.2,5.6] } },
  pallof_press:    { base:"curl", env:"M21.8 8v3", dur:3, A:{ E:[13.6,11], W:[14.6,9.6] }, B:{ E:[16,9.4], W:[19.6,9.4] } },
  extension_triceps_elastique:{ base:"curl", env:"M14.6 1.5v3", A:{ E:[12.6,10.2], W:[15.2,9.2] }, B:{ E:[12.6,10.2], W:[12.9,13.6] } },
  tirage_vertical_elastique:{ base:"hang", env:"M12 1.2v1.6", A:{ H:[12,5.8], N:[12,8.6], P:[12.4,14.2], K:[12.6,20.4], F:[17.4,20.8], E:[9.8,5], W:[9.2,1.8], E2:[14.2,5], W2:[14.8,1.8] }, B:{ H:[12,5.8], N:[12,8.6], P:[12.4,14.2], K:[12.6,20.4], F:[17.4,20.8], E:[9,9.6], W:[9.2,6.6], E2:[15,9.6], W2:[14.8,6.6] } },
  thruster_haltere:{ base:"overhead", dur:2, A:{ H:[13.4,8.8], N:[12.9,11.4], P:[8.8,15.4], K:[13.8,15.9], F:[12,20.8], K2:[13.8,15.9], F2:[12,20.8], E:[14.6,12.8], W:[14,10.4], E2:[14.6,12.8], W2:[14,10.4] }, B:{ ...STAND, K2:[12.2,16.8], F2:[12,20.8], E:[13,4.4], W:[13.4,1.4], E2:[13,4.4], W2:[13.4,1.4] } },
  woodchopper_haltere:{ base:"overhead", A:{ H:[11.6,5.4], N:[11.8,8.2], P:[12,13.2], K:[10.2,16.8], F:[9.6,20.8], K2:[13.8,16.8], F2:[14.4,20.8], E:[9.4,12.4], W:[7.6,15.4], E2:[10,12.4], W2:[7.6,15.4] }, B:{ H:[12.2,4.2], N:[12,7], P:[12,12.6], K:[10.8,16.8], F:[9.6,20.8], K2:[13.4,16.8], F2:[14.4,20.8], E:[14.6,5], W:[16.8,2.4], E2:[14.2,5.4], W2:[16.8,2.4] } },
  halo_kb:         { base:"overhead", A:{ E:[9.6,7.2], W:[8.8,4.4], E2:[10.8,7.8], W2:[8.8,4.4] }, B:{ E:[14.4,7.2], W:[15.2,4.4], E2:[13.2,7.8], W2:[15.2,4.4] } },
  // --- soulevés depuis le sol, haussements ---
  deadlift_barre:  { base:"hinge", B:{ H:[16.8,11], N:[15,11.8], P:[9.8,13.4], K:[13.4,16.2], F:[11.8,20.8], E:[15.2,14.8], W:[15,18.2] } },
  deadlift_kb:     { base:"hinge", B:{ H:[16.8,11], N:[15,11.8], P:[9.8,13.4], K:[13.4,16.2], F:[11.8,20.8], E:[15.2,14.8], W:[15,18.2] } },
  good_morning_barre:{ base:"hinge", A:{ E:[13.8,8.4], W:[12.8,6.8] }, B:{ E:[18,12.4], W:[16.8,10.6] } },
  shrugs_halteres: { base:"carry", A:{ ...STAND, E:[12.3,10], W:[12.4,13.2] }, B:{ H:[12,4.2], N:[12,6.1], P:[12,12.6], K:[12.2,16.8], F:[12,20.8], E:[12.3,9.1], W:[12.4,12.3] } },
  shrugs_barre:    { base:"carry", A:{ ...STAND, E:[12.3,10], W:[12.4,13.2] }, B:{ H:[12,4.2], N:[12,6.1], P:[12,12.6], K:[12.2,16.8], F:[12,20.8], E:[12.3,9.1], W:[12.4,12.3] } },
  mollets_assis_haltere:{ base:"calf", env:"M5.6 14.4h7M6.4 14.4V21M11.8 14.4V21", A:{ H:[10.4,5.4], N:[10.6,8.2], P:[11,14.2], K:[16,14.2], F:[16,20.8], E:[13.6,12.8], W:[15.4,13.6] }, B:{ H:[10.4,5.4], N:[10.6,8.2], P:[11,14.2], K:[16,13.2], F:[16.3,20], E:[13.6,11.8], W:[15.4,12.6] } },
  // --- gainage dynamique ---
  roue_abdo_genoux:{ base:"plank", dur:3, A:{ H:[6.4,12.8], N:[8.6,13.6], P:[14.2,14.4], K:[15.6,20.4], F:[19.4,20.8], E:[8.4,17], W:[8.4,19.6] }, B:{ H:[3.8,16.4], N:[6,17], P:[12.6,18.2], K:[15.6,20.4], F:[19.4,20.8], E:[3.2,18.4], W:[2,19.6] } },
  roue_abdo_debout:{ base:"plank", dur:3.2, A:{ H:[8.4,16], N:[9.4,14.2], P:[13.6,9.8], K:[16.6,15.2], F:[19.4,20.8], E:[9,17.4], W:[8.8,19.6] }, B:{ H:[3,17.8], N:[5.2,17.8], P:[13.2,18.6], K:[16.4,19.6], F:[19.4,20.8], E:[2.6,19], W:[1.2,19.6] } },
  fallout_sangles: { base:"plank", dur:3, A:{ H:[9.8,5.4], N:[10.6,8], P:[12.8,13.2], K:[14.4,17], F:[15.8,20.8], E:[13.4,9.6], W:[14.6,11.4] }, B:{ H:[6.2,9.4], N:[8,11.2], P:[12.4,15.4], K:[14.2,18], F:[15.8,20.8], E:[5,8.6], W:[2.6,7.2] } },
  marche_ours:     { base:"plank", dur:1.6, A:{ H:[4.6,12.4], N:[6.8,13.4], P:[14.4,12.6], K:[15.4,17.6], F:[19,20.8], E:[6.8,17], W:[6.8,20.6] }, B:{ H:[4.2,12.4], N:[6.4,13.4], P:[14,12.6], K:[12.6,17.4], F:[16.2,20.8], K2:[15.4,17.6], F2:[19,20.8], E:[4.8,17], W:[4,20.6], E2:[6.8,17], W2:[6.8,20.6] } },
  ytw_sol:         { base:"plank", A:{ ...LIE, H:[3.8,19.4], E:[2.6,20.2], W:[0.6,20.2] }, B:{ ...LIE, H:[3.8,18.8], N:[6.2,19.6], E:[3,17.6], W:[1,16.4] } },
  // --- étirements : mouvement lent vers la position, puis maintien ---
  etir_ischios:    { base:"hinge", dur:5, A:{ ...STAND, E:[12.2,10], W:[12.3,13.2] }, B:{ H:[15.6,13.8], N:[14.8,11.8], P:[10.4,12.4], K:[11.4,16.8], F:[11.8,20.8], E:[14.2,15.4], W:[13.2,18.8] } },
  etir_quadriceps: { base:"curl", dur:5, A:{ ...STAND, K2:[12.4,16.6], F2:[10.6,19.2], E:[13.6,9.8], W:[15.4,11.4], E2:[11.4,10], W2:[10.8,13] }, B:{ ...STAND, K2:[12.4,16.8], F2:[9.6,12.8], E:[13.6,9.8], W:[15.4,11.4], E2:[10.6,10.4], W2:[9.8,12.8] } },
  etir_fessiers:   { base:"crunch", dur:5, A:{ ...LIE, K:[15.2,15.6], F:[18.6,20.6], K2:[17.4,16.8], F2:[15.4,15.2], E:[7,20.4], W:[9.6,20.6] }, B:{ ...LIE, K:[13.8,14.6], F:[17.4,17.8], K2:[16,15.6], F2:[14,14], E:[9.4,17.6], W:[12.6,15.6] } },
  etir_mollets:    { base:"calf", env:"M20.6 2v19", dur:5, A:{ H:[16.2,4.8], N:[15.6,7.4], P:[12.8,12.6], K:[14.6,16.6], F:[15.2,20.8], K2:[10.8,16.8], F2:[8.4,20.8], E:[18,8.4], W:[20.4,8.6] }, B:{ H:[17,5.6], N:[16.4,8.2], P:[13.4,13], K:[15.8,16.4], F:[15.2,20.8], K2:[11.2,17], F2:[8.4,20.8], E:[18.4,9.4], W:[20.4,9.2] } },
  etir_pectoraux:  { base:"curl", env:"M17.4 1.5V21", dur:5, A:{ ...STAND, E:[14.6,7.4], W:[17.2,5.4] }, B:{ H:[11,4.6], N:[11.2,7.4], P:[11.8,12.8], K:[12.2,16.8], F:[12,20.8], E:[14.2,8], W:[17.2,5.4] } },
  etir_enfant:     { base:"plank", dur:5, A:{ H:[13,9], N:[13.2,11.8], P:[14.6,17.8], K:[10.4,20.4], F:[15.8,20.6], E:[11.4,14.6], W:[10.6,17.4] }, B:{ H:[6.8,18.6], N:[9.2,17.6], P:[15,18.2], K:[10.4,20.4], F:[15.8,20.6], E:[5.2,19.2], W:[2.2,20.2] } },
  etir_epaules:    { base:"curl", dur:4.6, A:{ ...STAND, E:[13.4,10], W:[13.6,13.2], E2:[10.6,10], W2:[10.4,13.2] }, B:{ ...STAND, E:[9.6,8.6], W:[6.8,8.6], E2:[13.2,10.4], W2:[10.6,8.6] } },
  etir_triceps:    { base:"curl", dur:4.6, A:{ ...STAND, E:[13.8,5.6], W:[15.4,3], E2:[10.6,10], W2:[10.4,13.2] }, B:{ ...STAND, E:[13.2,2.6], W:[11.6,7.2], E2:[10.2,5], W2:[12.4,2.8] } },
  etir_avantbras:  { base:"curl", dur:4, A:{ ...STAND, E:[15.2,8.8], W:[18.6,8.8], E2:[13.6,11], W2:[17.6,9.8] }, B:{ ...STAND, E:[15.2,8.8], W:[18.6,8.8], E2:[13.8,11.4], W2:[18.4,11] } },
  etir_psoas:      { base:"lunge", dur:5, A:{ H:[11,5.6], N:[11,8.4], P:[11.2,14], K:[15.4,14.6], F:[15.6,20.8], K2:[8.8,20.4], F2:[4.6,20.6], E:[11.6,11.4], W:[12.4,14.4] }, B:{ H:[11.8,6.8], N:[11.8,9.6], P:[12.4,15.4], K:[16.2,15], F:[15.6,20.8], K2:[9.6,20.4], F2:[5.2,20.6], E:[12.6,12.6], W:[13.4,15.6] } },
  etir_cobra:      { base:"plank", dur:4.6, A:{ ...LIE, H:[4,19.4], E:[7.4,17.6], W:[6.6,20.6] }, B:{ H:[4.6,13.4], N:[6.4,15.4], P:[13,20], K:[17,20.3], F:[21,20.4], E:[6.9,17.8], W:[6.6,20.6] } },
  etir_chat_vache: { base:"plank", dur:4, A:{ H:[4.2,11.4], N:[6.8,13.8], P:[14.4,14], K:[14.4,20.4], F:[18.8,20.8], E:[6.8,17], W:[6.8,20.6] }, B:{ H:[5.6,16.2], N:[6.8,13], P:[14.4,13.2], K:[14.4,20.4], F:[18.8,20.8], E:[6.8,17], W:[6.8,20.6] } },
  // --- tirage ---
  rowing_uni_haltere:{ base:"row", env:"M3.5 15.4h6.5M4.5 15.4V21M9 15.4V21", A:{ E2:[6.6,12.6], W2:[6.4,15.4] }, B:{ E2:[6.6,12.6], W2:[6.4,15.4] } },
  rowing_table:    { base:"row", env:"M1.5 8.6h16.5M2.4 8.6V21M17.2 8.6V21", A:{ H:[4.4,13], N:[6.4,13.8], P:[13.6,17.6], K:[17.4,19.2], F:[21,20.6], E:[5.8,11.2], W:[5.4,8.8] }, B:{ H:[4.4,11], N:[6.6,11.2], P:[13.8,16], K:[17.4,18.4], F:[21,20.6], E:[9.4,10.6], W:[5.4,8.8] } },
  releve_genoux_suspendu:{ base:"hang", B:{ H:[12,7], N:[12,9.6], P:[12,15.2], K:[15.4,12.4], F:[18,16.2], E:[9.4,6.2], W:[8.6,2.6], E2:[14.6,6.2], W2:[15.4,2.6] } },
  releve_jambes_suspendu:{ base:"hang", B:{ H:[12,7], N:[12,9.6], P:[12,15.2], K:[16.6,14.2], F:[21.2,13.4], E:[9.4,6.2], W:[8.6,2.6], E2:[14.6,6.2], W2:[15.4,2.6] } },
  suspension_barre:{ base:"hang", dur:3.6, B:{ H:[12,6.6], N:[12,9.2], P:[12,14.8], K:[11.4,18], F:[12,21.2], E:[9.2,5.8], W:[8.6,2.6], E2:[14.8,5.8], W2:[15.4,2.6] } },
  tractions_scapulaires:{ base:"hang", B:{ H:[12,5.8], N:[12,8.4], P:[12,14], K:[11.4,17.2], F:[12,20.4], E:[9,5.6], W:[8.6,2.6], E2:[15,5.6], W2:[15.4,2.6] } },
  tractions_negatives:{ base:"hang", dur:4.2 },
  // --- bras ---
  curl_marteau:    { base:"curl", grip:"v" },
  curl_concentre:  { base:"curl", env:"M8 15.6h8M9 15.6V21M15 15.6V21", A:{ H:[9.4,6.4], N:[10,9], P:[11,15.2], K:[15.6,15.6], F:[16,20.8], E:[14.4,14.2], W:[14.6,17.6] }, B:{ H:[9.4,6.4], N:[10,9], P:[11,15.2], K:[15.6,15.6], F:[16,20.8], E:[14.4,14.2], W:[12.8,10.8] } },
  kickback_triceps:{ base:"row", A:{ E:[11.2,11.2], W:[10.8,15] }, B:{ E:[11.2,11.2], W:[15,10.4] } },
  dips_chaise:     { base:"dips", env:ENV_CHAIR_BACK, A:{ H:[11.2,4.4], N:[11.4,7.2], P:[11.4,12.6], K:[6.4,12.8], F:[4.4,20.8], E:[13,9.6], W:[13.6,12.4] }, B:{ H:[11.4,8], N:[11.6,10.8], P:[11.6,16.2], K:[6.4,15.2], F:[4.4,20.8], E:[15.8,9.8], W:[13.6,12.4] } },
  dips_banc:       { base:"dips", env:"M13 12.4h7M13.8 12.4V21M19.4 12.4V21", A:{ H:[11.2,4.4], N:[11.4,7.2], P:[11.4,12.6], K:[6.4,12.8], F:[4.4,20.8], E:[13,9.6], W:[13.6,12.4] }, B:{ H:[11.4,8], N:[11.6,10.8], P:[11.6,16.2], K:[6.4,15.2], F:[4.4,20.8], E:[15.8,9.8], W:[13.6,12.4] } },
  l_sit:           { base:"dips", dur:3.6, B:{ H:[12,3.8], N:[12,6.6], P:[12,12.2], K:[8.2,12.4], F:[4.6,12.6], E:[12.6,9.2], W:[12.9,11.8] } },
  releve_genoux_barres:{ base:"dips", B:{ K:[9.2,11.4], F:[8.4,15.4] } },
  // --- cardio ---
  burpees:         { base:"cardio", dur:1.8, A:{ H:[12,2.6], N:[12,5.4], P:[12,11], K:[12,15.1], F:[12,19.2], K2:[12,15.1], F2:[12,19.2], E:[9.4,3.6], W:[8.2,1.2], E2:[14.6,3.6], W2:[15.8,1.2] }, B:{ H:[4.8,11.2], N:[6.9,12.5], P:[13.6,15.6], K:[17.1,17.8], F:[20.6,20], K2:[17.1,17.8], F2:[20.6,20], E:[7.1,16.4], W:[7.3,20.6], E2:[7.1,16.4], W2:[7.3,20.6] } },
  montees_genoux:  { base:"cardio", dur:.9, A:{ ...STAND, K:[14.8,12.8], F:[14,17], K2:[12,16.8], F2:[12,20.8], E:[13.8,9.6], W:[15.2,7.6], E2:[10.4,10], W2:[9.6,12.6] }, B:{ ...STAND, K:[12,16.8], F:[12,20.8], K2:[14.8,12.8], F2:[14,17], E:[10.4,10], W:[9.6,12.6], E2:[13.8,9.6], W2:[15.2,7.6] } },
  corde_a_sauter:  { base:"cardio", dur:.7, A:{ ...STAND, K2:[12,16.8], F2:[12,20.8], E:[10.2,10.4], W:[8.8,13.2], E2:[13.8,10.4], W2:[15.2,13.2] }, B:{ H:[12,2.8], N:[12,5.6], P:[12,11.2], K:[12.2,15.4], F:[12.4,19.2], K2:[12.2,15.4], F2:[12.4,19.2], E:[10.2,9], W:[8.8,11.8], E2:[13.8,9], W2:[15.2,11.8] } },
};
function animPose(def){
  let v = ANIM_VARIANT[def.id];
  // like : reprend une autre variante (même mouvement, autre prise ou charge) et la complète
  if(v && v.like && ANIM_VARIANT[v.like]){ const l = ANIM_VARIANT[v.like]; v = { ...l, ...v, A:{ ...(l.A||{}), ...(v.A||{}) }, B:{ ...(l.B||{}), ...(v.B||{}) }, env:v.env||l.env, envOnly:v.envOnly||l.envOnly }; }
  const base = ANIM_POSES[(v && v.base) || pictoKey(def)] || ANIM_POSES.squat;
  if(!v) return base;
  const A = { ...base.A, ...(v.A||{}) };
  // une variante qui ne décrit que le départ garde la fin de la pose de base, et inversement
  const B = { ...base.B, ...(v.B||{}) };
  // envOnly : le décor de la variante remplace celui de la base (banc incliné, au sol…)
  return { env:v.envOnly ? v.env : [base.env||FLOOR, v.env].filter(Boolean).join(""), A, B, dur:v.dur, grip:v.grip };
}
// ---------- silhouette (v7) : un corps d'un seul tenant ----------
// Chaque membre est une capsule qui s'affine (hanche → cheville, épaule → poignet) ; deux segments voisins partagent le
// même cercle à l'articulation : aucun angle ni trou possible. Trois calques : membres du fond (atténués), corps (tronc,
// cou, jambe, tête), bras de devant. Le liseré du bras part de zéro à l'épaule et s'ouvre vers le coude : le bras se lit
// devant le buste sans jamais s'en détacher.
const BODY_R = { hip:1.2, knee:.9, ankle:.64, toe:.5, sho:.88, elb:.7, wri:.56, chest:1.42, waist:1.14, neck:.64, hipF:1.02, shoF:.95 };
const HEAD_R = 1.68;
const mixP = (a, b, t)=>[a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t];
// contour d'un segment entre deux cercles ; toujours la même suite de commandes, pour que l'animation puisse l'interpoler
function capD(a, b, ra, rb){
  const dx = b[0]-a[0], dy = b[1]-a[1], d = Math.max(Math.hypot(dx, dy), Math.abs(ra-rb)+.02), t = Math.atan2(dy, dx), q = Math.acos((ra-rb)/d);
  const at = (c, r, s)=>`${(c[0]+Math.cos(t+s*q)*r).toFixed(2)} ${(c[1]+Math.sin(t+s*q)*r).toFixed(2)}`, A = ra.toFixed(2), B = rb.toFixed(2);
  return `M${at(a, ra, 1)}A${A} ${A} 0 ${ra>rb ? 1 : 0} 1 ${at(a, ra, -1)}L${at(b, rb, -1)}A${B} ${B} 0 ${rb>ra ? 1 : 0} 1 ${at(b, rb, 1)}Z`;
}
// quels membres du fond dessiner (un membre confondu avec celui de devant sur tout le mouvement est retiré)
function bodyLimbs(F, flat){
  const fr = Array.isArray(F) ? F : [F], front = !!fr[0].S, off = (a, b)=>fr.some(f=>Math.hypot(f[a][0]-f[b][0], f[a][1]-f[b][1])>.35);
  return { front, flat:!!flat, legs2:!front && (off("K", "K2") || off("F", "F2")), arms2:!front && (off("E", "E2") || off("W", "W2")) };
}
const legD = (p, r, m, e, t, hip)=>{ const an = p[e==="F" ? "a" : "a2"] || p[e], R = BODY_R; return capD(r, p[m], hip, R.knee)+capD(p[m], an, R.knee, R.ankle)+(p[t] ? capD(an, p[t], R.ankle, R.toe) : ""); };
const armD = (r, e, w)=>capD(r, e, BODY_R.sho, BODY_R.elb)+capD(e, w, BODY_R.elb, BODY_R.wri);
const armHaloD = (r, e, w, g)=>capD(r, e, BODY_R.sho-.12, BODY_R.elb+g)+capD(e, w, BODY_R.elb+g, BODY_R.wri+g);
// point d'attache du bras, un peu sous la base du cou (dans la poitrine)
const shoulderAt = (p, second)=>p.S ? mixP(second ? p.S2 : p.S, p.P, .1) : mixP(p.N, p.P, .13);
// contours des calques (neck : le cou, redessiné par-dessus le liseré de la tête) ; g : largeur du liseré
function bodyD(p, L, g){
  const R = BODY_R, sh = shoulderAt(p), sh2 = shoulderAt(p, true), neck = capD(p.N, p.H, R.neck, R.neck);
  if(L.front) return { neck, far:"", body:capD(sh, mixP(p.Q, p.Q2, .1), R.shoF, R.hipF)+capD(sh2, mixP(p.Q2, p.Q, .1), R.shoF, R.hipF)+capD(sh, sh2, R.shoF, R.shoF)+capD(p.N, p.P, 1.2, 1.2)+neck+legD(p, p.Q, "K", "F", "T", R.hipF)+legD(p, p.Q2, "K2", "F2", "T2", R.hipF),
    arm:armD(sh, p.E, p.W)+armD(sh2, p.E2, p.W2), halo:armHaloD(sh, p.E, p.W, g)+armHaloD(sh2, p.E2, p.W2, g) };
  const waist = mixP(p.N, p.P, .62), leg2 = L.legs2 ? legD(p, p.P, "K2", "F2", "T2", R.hip) : "", arm2 = L.arms2 ? armD(sh, p.E2, p.W2) : "";
  const body = capD(sh, waist, R.chest, R.waist)+capD(waist, p.P, R.waist, R.hip)+neck+legD(p, p.P, "K", "F", "T", R.hip);
  // flat : les deux côtés du corps sont à la même distance (planche latérale vue de face) → même teinte
  return L.flat ? { neck, far:"", body:body+leg2, arm:arm2+armD(sh, p.E, p.W), halo:armHaloD(sh, p.E, p.W, g)+(L.arms2 ? armHaloD(sh, p.E2, p.W2, g) : "") }
    : { neck, far:leg2+arm2, body, arm:armD(sh, p.E, p.W), halo:armHaloD(sh, p.E, p.W, g) };
}
// pose figée (petites tuiles) : liseré de la couleur de la tuile (--tile) ; la charge passe sous la main qui la tient
const PIC_GAP = .4;
function bodyStatic(p, flat, load){
  const D = bodyD(p, bodyLimbs(p, flat), PIC_GAP), c = r=>`cx="${p.H[0].toFixed(2)}" cy="${p.H[1].toFixed(2)}" r="${r.toFixed(2)}"`;
  // la tête passe devant les bras et la charge : jamais cachée ; son liseré n'entaille pas le cou (redessiné dessus)
  return `${D.far ? `<path d="${D.far}" fill="currentColor" opacity=".42"/>` : ""}<path d="${D.body}" fill="currentColor"/><path class="pkf" d="${D.halo}"/>${load||""}<path d="${D.arm}" fill="currentColor"/><circle class="pkf pkh" ${c(HEAD_R+PIC_GAP)}/><path d="${D.neck}" fill="currentColor"/><circle ${c(HEAD_R)} fill="currentColor"/>`;
}
// ---------- squelette (v3.5) ----------
// Les poses A et B décrivent des positions d'articulations ; les animer en faisant glisser ces
// positions en ligne droite étirait ou raccourcissait les membres (103 exercices sur 155 avaient
// un bras, une cuisse ou le tronc qui changeait de longueur). Désormais chaque pose est lue comme
// des ANGLES d'os, le corps est reconstruit avec des longueurs fixes (cinématique directe), et
// l'animation fait tourner les articulations. Les points d'appui (pieds au sol, mains sur la
// barre ou au sol, bassin sur le banc) restent en place : le membre en appui est résolu en
// cinématique inverse (deux segments), du côté où il était plié dans le dessin d'origine.
const BONE_L = { head:2.75, trunk:5.6, thigh:4.2, shin:4.2, uarm:3.0, farm:3.1 };
const LIMBS = [ ["P","K","F","thigh","shin"], ["P","K2","F2","thigh","shin"], ["N","E","W","uarm","farm"], ["N","E2","W2","uarm","farm"] ];
const jp = (P,k)=>P[k]||P[k.replace("2","")];
const dir = a=>[Math.cos(a), Math.sin(a)];
const bAng = (a,b,fb)=>{ const dx = b[0]-a[0], dy = b[1]-a[1]; return Math.hypot(dx,dy)<0.35 ? fb : Math.atan2(dy,dx); };
function poseAngles(P){
  const t = bAng(jp(P,"P"), jp(P,"N"), -Math.PI/2), o = { t, h:bAng(jp(P,"N"), jp(P,"H"), t) };
  LIMBS.forEach(([r,m,e])=>{ const u = bAng(jp(P,r), jp(P,m), r==="N" ? t+Math.PI : Math.PI/2); o[m] = u; o[e] = bAng(jp(P,m), jp(P,e), u); });
  return o;
}
const lerpA = (a,b,t)=>{ const d = ((b-a)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI; return a+d*t; };
const lerpP = (a,b,t)=>[a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t];
function fkPose(g){
  const add = (p,a,l)=>{ const d = dir(a); return [p[0]+d[0]*l, p[1]+d[1]*l]; };
  const P = [0,0], N = add(P, g.t, BONE_L.trunk), o = { P, N, H:add(N, g.h, BONE_L.head) };
  LIMBS.forEach(([r,m,e,l1,l2])=>{ o[m] = add(o[r], g[m], BONE_L[l1]); o[e] = add(o[m], g[e], BONE_L[l2]); });
  return o;
}
// cinématique inverse à deux segments : l'articulation du milieu reste du côté de « hint »
function ik2(R, T, L1, L2, hint){
  const dx = T[0]-R[0], dy = T[1]-R[1], d = Math.max(Math.abs(L1-L2)+.05, Math.min(L1+L2-.02, Math.hypot(dx,dy)));
  const a = Math.atan2(dy,dx), b = Math.acos(Math.max(-1, Math.min(1, (L1*L1+d*d-L2*L2)/(2*L1*d))));
  const m1 = [R[0]+Math.cos(a+b)*L1, R[1]+Math.sin(a+b)*L1], m2 = [R[0]+Math.cos(a-b)*L1, R[1]+Math.sin(a-b)*L1];
  const pick = Math.hypot(m1[0]-hint[0], m1[1]-hint[1]) <= Math.hypot(m2[0]-hint[0], m2[1]-hint[1]) ? m1 : m2;
  const ea = Math.atan2(T[1]-pick[1], T[0]-pick[0]);
  return [pick, [pick[0]+Math.cos(ea)*L2, pick[1]+Math.sin(ea)*L2]];
}
// jambe en appui : le genou plie toujours vers l'avant du corps, quel que soit l'angle écrit dans la pose
const kneeBend = (P, K, F)=>((K[0]-P[0])*(F[1]-K[1])-(K[1]-P[1])*(F[0]-K[0]))/(BONE_L.thigh*BONE_L.shin);
function ikLeg(R, T, hint, side){
  const s = ik2(R, T, BONE_L.thigh, BONE_L.shin, hint); if(kneeBend(R, s[0], s[1])*side>=0) return s;
  return ik2(R, T, BONE_L.thigh, BONE_L.shin, [R[0]+s[1][0]-s[0][0], R[1]+s[1][1]-s[0][1]]);
}
const ANIM_FRAMES = 8, ANIM_CACHE = new Map();
let EA_UID = 0;
// pose écrite en angles (data_rigs.js) → positions ; extrémités posées résolues en cinématique inverse
// vue de face : épaules et hanches écartées (les bras partaient du cou, les jambes d'un seul point)
const SHOULDER_W = 1.55, HIP_W = .85;
const rootOf = (o, r, second)=>o.S ? (r==="N" ? (second ? o.S2 : o.S) : (second ? o.Q2 : o.Q)) : o[r];
function frontRoots(o, t){
  const px = Math.cos(t+Math.PI/2), py = Math.sin(t+Math.PI/2);
  o.S = [o.N[0]-px*SHOULDER_W, o.N[1]-py*SHOULDER_W]; o.S2 = [o.N[0]+px*SHOULDER_W, o.N[1]+py*SHOULDER_W];
  o.Q = [o.P[0]-px*HIP_W, o.P[1]-py*HIP_W]; o.Q2 = [o.P[0]+px*HIP_W, o.P[1]+py*HIP_W];
}
function rigSolve(p){
  const R = Math.PI/180, pin = Object.assign({}, p.pin||{}), face = p.face||1;
  const ang = { K:p.K, F:p.F, E:p.E, W:p.W };
  // second membre : identique au premier sauf mention contraire (angles et appui)
  ang.K2 = p.K2!==undefined ? p.K2 : p.K; ang.F2 = p.F2!==undefined ? p.F2 : p.F;
  ang.E2 = p.E2!==undefined ? p.E2 : p.E; ang.W2 = p.W2!==undefined ? p.W2 : p.W;
  if(!pin.F2 && pin.F && p.K2===undefined && p.F2===undefined) pin.F2 = pin.F;
  if(!pin.W2 && pin.W && p.E2===undefined && p.W2===undefined) pin.W2 = pin.W;
  const add = (q,a,l)=>[q[0]+Math.cos(a)*l, q[1]+Math.sin(a)*l];
  const o = { P:p.P.slice() };
  // nk : cou raccourci (haussement d'épaules : les épaules montent vers les oreilles)
  o.N = add(o.P, p.t*R, p.tl || BONE_L.trunk); o.tl = p.tl || BONE_L.trunk; o.H = add(o.N, (p.h!==undefined ? p.h : p.t)*R, p.nk || BONE_L.head); o.nk = p.nk || BONE_L.head;
  if(p.front) frontRoots(o, p.t*R);
  LIMBS.forEach(([r,m,e,l1,l2])=>{
    const leg = r==="P", u = ang[m]!==undefined ? ang[m] : 90, l = ang[e]!==undefined ? ang[e] : 90, root = rootOf(o, r, m.endsWith("2"));
    o[m] = add(root, u*R, BONE_L[l1]); o[e] = add(o[m], l*R, BONE_L[l2]);
    if(pin[e]){
      // genou vers l'avant, coude vers l'arrière, sauf angle donné
      const hint = ang[m]!==undefined ? o[m] : add(root, (leg ? (face>0 ? 30 : 150) : (face>0 ? 150 : 30))*R, BONE_L[l1]);
      o[m] = (leg && !p.front ? ikLeg(root, pin[e], hint, legSide(p)) : ik2(root, pin[e], BONE_L[l1], BONE_L[l2], hint)); o[e] = o[m][1]; o[m] = o[m][0];
    }
  });
  o.pin = pin;
  return o;
}
// ---------- pieds ----------
// Vu d'un côté donné, le devant de la jambe est toujours du même côté du tibia, quelle que soit la pose : « side » vaut +1
// (corps qui regarde vers la droite) ou -1, pour les deux jambes et tout le mouvement.
const FOOT_L = 1.4;
const legSide = p=>(p.sup ? -1 : 1)*(p.face||1);
const smooth01 = x=>{ x = Math.max(0, Math.min(1, x)); return x*x*(3-2*x); };
// pointe (T) et cheville dessinée (a). En l'air : cheville détendue. Au sol : à plat si le tibia est dressé, sur la pointe,
// talon levé, si la jambe est couchée face au sol, dessus du pied posé si le genou l'est aussi. grounds : hauteurs d'appui.
function footAt(K, F, side, grounds, kneel, heel){
  const l = Math.hypot(F[0]-K[0], F[1]-K[1]) || 1, sv = [(F[0]-K[0])/l, (F[1]-K[1])/l], d = [side*sv[1], -side*sv[0]], at = (q, v, k)=>[q[0]+v[0]*k, q[1]+v[1]*k];
  // jambe couchée face au sol : pointe tendue, sinon le pied traverserait le sol
  const pt = smooth01((d[1]-.1)/.5)*(.55+.45*smooth01((F[1]-14)/5)), u = [d[0]*(.86-.7*pt)+sv[0]*(.5+.5*pt), d[1]*(.86-.7*pt)+sv[1]*(.5+.5*pt)], n = Math.hypot(u[0], u[1]) || 1;
  const air = at(F, [u[0]/n, u[1]/n], FOOT_L); let T = air, a = F;
  const gy = grounds.length ? grounds.reduce((b, y)=>Math.abs(y-F[1])<Math.abs(b-F[1]) ? y : b) : null;
  if(gy!==null){
    const h = Math.max(0, gy-F[1]), w = heel ? 1 : 1-smooth01(h/3.4), steep = smooth01((sv[1]-.3)/.4), dy = Math.min(h, FOOT_L*.95);
    const flat = [F[0]+side*Math.sqrt(FOOT_L*FOOT_L-dy*dy), F[1]+dy];
    const low = d[1]<=0 ? air : kneel ? [F[0]+(sv[0]<0 ? -1 : 1)*FOOT_L, gy] : at(F, sv, -.3), lowA = d[1]>0 && !kneel ? at(F, d, -.95) : F;
    T = lerpP(air, lerpP(low, flat, steep), w); a = lerpP(F, lerpP(lowA, F, steep), w);
  }
  if(T[1]>21) T = [T[0], 21];
  return [T, a];
}
function rigFromData(def, rd){
  const base = animPose(def), A = rigSolve(rd.A), B = rigSolve(rd.B), front = !!(rd.A.front || rd.B.front);
  // angles de chaque os, membres mesurés depuis leur racine (épaule ou hanche en vue de face)
  const angles = o=>{ const g = { t:bAng(o.P, o.N, -Math.PI/2) }; g.h = bAng(o.N, o.H, g.t);
    LIMBS.forEach(([r,m,e])=>{ const root = rootOf(o, r, m.endsWith("2")); g[m] = bAng(root, o[m], Math.PI/2); g[e] = bAng(o[m], o[e], g[m]); }); return g; };
  const side = front ? 0 : legSide(rd.A), gA = angles(A), gB = angles(B), both = LIMBS.filter(([,,e])=>A.pin[e] && B.pin[e]);
  // arc : le bassin tourne autour d'un point fixe (genou posé, pieds) au lieu d'aller en ligne droite : le membre
  // en appui garde sa longueur sans se plier au milieu du mouvement
  const arc = rd.arc, polar = q=>[Math.atan2(q[1]-arc[1], q[0]-arc[0]), Math.hypot(q[0]-arc[0], q[1]-arc[1])];
  const pA = arc && polar(A.P), pB = arc && polar(B.P);
  const hipAt = t=>{ if(!arc) return lerpP(A.P, B.P, t); const a = lerpA(pA[0], pB[0], t), r = pA[1]+(pB[1]-pA[1])*t; return [arc[0]+Math.cos(a)*r, arc[1]+Math.sin(a)*r]; };
  const frame = t=>{
    const g = {}; Object.keys(gA).forEach(k=>g[k] = lerpA(gA[k], gB[k], t));
    const add = (q,a,l)=>[q[0]+Math.cos(a)*l, q[1]+Math.sin(a)*l];
    const f = { P:hipAt(t) }; f.N = add(f.P, g.t, A.tl+(B.tl-A.tl)*t); f.H = add(f.N, g.h, A.nk+(B.nk-A.nk)*t);
    if(front) frontRoots(f, g.t);
    LIMBS.forEach(([r,m,e,l1,l2])=>{ const root = rootOf(f, r, m.endsWith("2")); f[m] = add(root, g[m], BONE_L[l1]); f[e] = add(f[m], g[e], BONE_L[l2]); });
    both.forEach(([r,m,e,l1,l2])=>{ const root = rootOf(f, r, m.endsWith("2")), T = lerpP(A.pin[e], B.pin[e], t); const s = r==="P" && !front ? ikLeg(root, T, f[m], side) : ik2(root, T, BONE_L[l1], BONE_L[l2], f[m]); f[m] = s[0]; f[e] = s[1]; });
    // roue abdominale : bras tendus jusqu'à la poignée, la roue posée au sol devant les épaules
    if(rd.wheel){
      const L = BONE_L.uarm+BONE_L.farm-.06, y = A.pin.W[1], dy = y-f.N[1], dx = Math.sqrt(Math.max(0, L*L-dy*dy)), face = rd.A.face||1;
      const s = ik2(f.N, [f.N[0]+face*dx, y], BONE_L.uarm, BONE_L.farm, f.E); f.E = f.E2 = s[0]; f.W = f.W2 = s[1];
    }
    return f;
  };
  const ease = x=>x*x*(3-2*x), frames = [];
  for(let i=0;i<=ANIM_FRAMES;i++) frames.push(frame(ease(i/ANIM_FRAMES)));
  // pieds : hauteurs d'appui = appuis donnés par les poses (heel : talons qui montent, la pointe reste au sol)
  [["K","F","T","a"],["K2","F2","T2","a2"]].forEach(([m, e, tk, ak], i)=>{
    const g = rd.heel ? [G] : [A, B].filter(o=>o.pin[e]).map(o=>o.pin[e][1]).concat(frames.some(f=>f[m][1]>19.2 && f[e][1]>19.8) ? [G] : []);
    // de face : pieds légèrement ouverts, s'ils sont posés
    if(front){ if(A.pin[e] && B.pin[e] && Math.abs(Math.sin(gA.t))>.7) frames.forEach(f=>{ f[tk] = [f[e][0]+(i ? .7 : -.7), Math.min(21, f[e][1]+.1)]; }); return; }
    const kneel = A[m][1]>19.2 && A[e][1]>19.2;
    frames.forEach(f=>{ const r = footAt(f[m], f[e], side, g, kneel, rd.heel); f[tk] = r[0]; f[ak] = r[1]; });
  });
  return { env:rd.env || FLOOR, dur:rd.dur || base.dur, grip:rd.grip || base.grip, frames, A:frames[0], B:frames[ANIM_FRAMES], anchor:"P", contacts:both.map(c=>c[2]), two:true, wheel:!!rd.wheel, flat:!!rd.flat };
}
function animRig(def){
  if(ANIM_CACHE.has(def.id)) return ANIM_CACHE.get(def.id);
  if(typeof RIGS!=="undefined" && RIGS[def.id]){ const rig = rigFromData(def, RIGS[def.id]); ANIM_CACHE.set(def.id, rig); return rig; }
  const pose = animPose(def), A = pose.A, B = pose.B;
  const gA = poseAngles(A), gB = poseAngles(B);
  const mv = k=>{ const a = jp(A,k), b = jp(B,k); return Math.hypot(a[0]-b[0], a[1]-b[1]); };
  // point d'ancrage : le bassin s'il ne bouge pas (assis, allongé, debout sur place), sinon le
  // point d'appui le plus immobile (pieds, mains à la barre, genoux au sol)
  const anchor = mv("P")<.3 ? "P" : ["F","F2","W","W2","K","K2"].reduce((b,k)=>mv(k)<mv(b)-.05 ? k : b, "F");
  // membres en appui : leur extrémité ne bouge (presque) pas entre le départ et la fin
  const contacts = LIMBS.filter(([,m,e])=>e!==anchor && mv(e)<.45 && (A[e] || !A[m] || e==="F" || e==="W"));
  const frame = t=>{
    const g = {}; Object.keys(gA).forEach(k=>g[k] = lerpA(gA[k], gB[k], t));
    const f = fkPose(g), target = lerpP(jp(A,anchor), jp(B,anchor), t), src = f[anchor];
    Object.keys(f).forEach(k=>{ f[k] = [f[k][0]+target[0]-src[0], f[k][1]+target[1]-src[1]]; });
    contacts.forEach(([r,m,e,l1,l2])=>{ const T = lerpP(jp(A,e), jp(B,e), t); const [mid, end] = ik2(f[r], T, BONE_L[l1], BONE_L[l2], f[m]); f[m] = mid; f[e] = end; });
    return f;
  };
  const ease = x=>x*x*(3-2*x);
  const frames = []; for(let i=0;i<=ANIM_FRAMES;i++) frames.push(frame(ease(i/ANIM_FRAMES)));
  const rig = { env:pose.env, dur:pose.dur, grip:pose.grip, frames, A:frames[0], B:frames[ANIM_FRAMES], anchor, contacts:contacts.map(c=>c[2]) };
  ANIM_CACHE.set(def.id, rig);
  return rig;
}
// Animation de la fiche : le mouvement au rythme d'une vraie répétition (montée 40 %, court temps
// d'arrêt, descente 40 %, temps d'arrêt), la position d'arrivée en filigrane (on voit où aller),
// une ombre au sol qui suit le corps et le matériel tenu (haltère, disque, kettlebell, élastique).
function exoAnimSVG(def){
  const rig = animRig(def);
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const F = rig.frames, n = F.length-1, dur = (rig.dur || (isTimed(def) ? 3.6 : 2.4)) + "s";
  const seq = F.concat([F[n]], F.slice(0,-1).reverse(), [F[0]]);
  const times = F.map((_,i)=>i/n*.4).concat([.5], F.slice(0,-1).map((_,j)=>.5+(j+1)/n*.4), [1]);
  const kt = times.map(t=>t.toFixed(3)).join(";");
  const anim = (attr, fn)=> reduce ? "" : `<animate attributeName="${attr}" values="${seq.map(fn).join(";")}" keyTimes="${kt}" dur="${dur}" repeatCount="indefinite"/>`;
  const animT = (type, fn)=> reduce ? "" : `<animateTransform attributeName="transform" type="${type}" values="${seq.map(fn).join(";")}" keyTimes="${kt}" dur="${dur}" repeatCount="indefinite"/>`;
  const r2 = v=>v.toFixed(2);
  const pose = animPose(def), two = rig.two ? Math.hypot(F[0].W[0]-F[0].W2[0], F[0].W[1]-F[0].W2[1])>.6 : !!(pose.A.W2 || pose.B.W2);
  // matériel : suit la main (translation) et l'avant-bras (rotation, angles déroulés sans saut de 360°)
  const kind = loadKind(def), hands = loadHands(def, two, rig);
  const unwrap = arr=>{ for(let i=1;i<arr.length;i++){ while(arr[i]-arr[i-1]>180) arr[i] -= 360; while(arr[i]-arr[i-1]<-180) arr[i] += 360; } return arr; };
  const follow = (k, inner)=>`<g transform="translate(${r2(handAt(F[0],k)[0])} ${r2(handAt(F[0],k)[1])})">${animT("translate", f=>r2(handAt(f,k)[0])+" "+r2(handAt(f,k)[1]))}${inner}</g>`;
  // halo : même forme, plus épaisse, pour découper le liseré dans les calques du dessous
  const H = (w, halo)=>(w+(halo ? .7 : 0)).toFixed(2);
  const loadSVG = halo=>!kind ? "" : kind==="bands"
    ? (halo ? "" : hands.map(k=>{ const pt = f=>bandAnchor(def, f, rig.A, k); if(!pt(F[0])) return ""; const d = f=>{ const a = pt(f); return `M${r2(f[k][0])} ${r2(f[k][1])}L${r2(a[0])} ${r2(a[1])}`; };
        return `<path class="ea-band" d="${d(F[0])}">${anim("d", d)}</path>`; }).join(""))
    : hands.map(k=>{ const e = k==="W2" ? "E2" : "E";
        if(kind==="barbell") return two && k!=="M" ? (k==="W" ? `<path${halo ? "" : ` class="ea-bar"`} d="${barPath(F[0])}" stroke-width="${H(1.05, halo)}">${anim("d", barPath)}</path>` : "")
          : follow(k, halo ? `<circle r="2.6"/>` : `<circle class="ea-plate" r="2"/><circle class="ea-load" r=".55"/>`);
        if(kind==="kettlebell") return follow(k, halo ? `<circle cy="1.9" r="1.85"/><path d="${KB_SHAPE}" fill="none" stroke-width="1.85"/>` : `<path class="ea-handle" d="${KB_SHAPE}"/><circle class="ea-load" cy="1.9" r="1.35"/>`);
        const ang = unwrap(seq.map(f=>dbAngle(f, k, e, rig.grip)));
        return follow(k, `<g transform="rotate(${ang[0].toFixed(1)})">${reduce ? "" : `<animateTransform attributeName="transform" type="rotate" values="${ang.map(a=>a.toFixed(1)).join(";")}" keyTimes="${kt}" dur="${dur}" repeatCount="indefinite"/>`}<path${halo ? "" : ` class="ea-db"`} d="${DB_SHAPE}" stroke-width="${H(1.15, halo)}"/></g>`);
      }).join("");
  // la roue suit les mains et tourne de la distance parcourue (elle roule, elle ne glisse pas)
  const wheelSVG = halo=>!rig.wheel ? "" : halo ? follow("W", `<circle r="${WHEEL_R+.5}"/>`) : (()=>{
    const rot = seq.map(f=>(f.W[0]-F[0].W[0])/WHEEL_R/RAD);
    return follow("W", `<circle class="ea-wheel" r="${WHEEL_R}"/><g>${reduce ? "" : `<animateTransform attributeName="transform" type="rotate" values="${rot.map(a=>a.toFixed(1)).join(";")}" keyTimes="${kt}" dur="${dur}" repeatCount="indefinite"/>`}<path class="ea-spokes" d="${WHEEL_SPOKES}"/></g><circle class="ea-load" r=".38"/>`);
  })();
  const floor = /21h21/.test(rig.env||FLOOR);
  const shadow = floor ? `<ellipse class="ea-shadow" cx="${r2(F[0].P[0])}" cy="21.2" rx="3.6" ry=".6">${anim("cx", f=>r2(f.P[0]))}</ellipse>` : "";
  // calques : le fond (membres éloignés), le corps (buste, jambe, tête), le premier plan (bras, charge) ;
  // chaque calque est découpé par un liseré autour de ce qui passe devant lui (masques : marche sur
  // n'importe quel fond, dégradé de la fiche compris)
  const L = bodyLimbs(F, rig.flat), gap = .36, id = "ea"+(++EA_UID), D = new Map(F.map(f=>[f, bodyD(f, L, gap)]));
  const layer = (k, cls)=>`<path${cls ? ` class="${cls}"` : ""} d="${D.get(F[0])[k]}">${anim("d", f=>D.get(f)[k])}</path>`;
  const head = halo=>`<circle${halo ? "" : ` class="ea-head"`} cx="${r2(F[0].H[0])}" cy="${r2(F[0].H[1])}" r="${(HEAD_R+(halo ? gap : 0)).toFixed(2)}">${anim("cx", f=>r2(f.H[0]))}${anim("cy", f=>r2(f.H[1]))}</circle>`;
  const box = `x="-12" y="-12" width="48" height="48"`;
  const mask = (mid, list)=>`<mask id="${id}${mid}" maskUnits="userSpaceOnUse" ${box}><rect ${box} fill="#fff"/><g fill="#000" stroke="#000" stroke-width="0" stroke-linecap="round" stroke-linejoin="round">${list}</g></mask>`;
  // la tête découpe les bras et la charge ; les bras et la charge découpent le corps
  return `<svg class="exo-anim" viewBox="0 0 24 24" aria-label="Animation du mouvement">
    <defs>${mask("t", layer("halo")+loadSVG(true)+wheelSVG(true))}${mask("h", head(true))}</defs>
    ${shadow}<path class="ea-env" d="${rig.env||FLOOR}"/>
    ${D.get(F[0]).far ? `<g class="ea-body ea-far">${layer("far")}</g>` : ""}
    <g class="ea-body" mask="url(#${id}t)">${layer("body", "ea-torso")}</g>
    <g mask="url(#${id}h)">${wheelSVG(false)}${loadSVG(false)}<g class="ea-body">${layer("arm")}</g></g>
    <g class="ea-body">${layer("neck")}</g>${head(false)}
  </svg>`;
}

