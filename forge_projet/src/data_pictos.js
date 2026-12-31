// ================= PICTOGRAMMES ET ANIMATIONS DES EXERCICES =================
// Un seul dessin par exercice : la silhouette articulée de data_rigs.js (départ A, fin B). Le pictogramme est une de ces
// poses, figée ; la fiche fait passer la même silhouette de l'une à l'autre (SVG natif, sans image).

// ---------- matériel tenu ----------
// Haltère (deux gros disques, deux petits), disque de barre vu de côté, barre vue de face, kettlebell, élastique : le même
// dessin sert au pictogramme et à l'animation.
// barre fixe (pas une charge) ; une seule charge tenue à deux mains (dessinée entre les mains)
const NO_LOAD = new Set(["rowing_inverse_barre"]);
const ONE_LOAD = new Set(["pullover_haltere","squat_sumo_haltere","swing_kb","goblet_squat_kb","squat_gobelet","fente_goblet_kb","extension_triceps_nuque","deadlift_kb","halo_kb"]);
function loadKind(def){ if(NO_LOAD.has(def.id)) return null; if((RIGS[def.id]||{}).band==="assist") return "bands"; const t = typeof loadableTypeOf==="function" ? loadableTypeOf(def) : null; return t==="dumbbells" || t==="barbell" || t==="kettlebell" || t==="bands" ? t : null; }
// main (W, W2) ou milieu des deux mains (M)
const handAt = (f, k)=> k==="M" ? [(f.W[0]+f.W2[0])/2, (f.W[1]+f.W2[1])/2] : f[k];
// la charge n'est que dans la main qui travaille : une main en appui (banc, sol) n'en tient pas
const loadHands = (def, two, rig)=>{
  if(ONE_LOAD.has(def.id)) return ["M"];
  if(rig && rig.only) return [rig.only];
  const c = (rig && rig.contacts) || [];
  if(def.id!=="renegade_row" && c.includes("W2") && !c.includes("W")) return ["W"];
  if(def.id!=="renegade_row" && c.includes("W") && !c.includes("W2")) return ["W2"];
  return two ? ["W","W2"] : ["W"];
};
// roue abdominale : jante, et deux rayons qui tournent quand elle roule (rayon 1,15 : WR dans data_rigs.js)
const WHEEL_R = 1.15, WHEEL_SPOKES = "M0 0V-1.05M0 0L.91 .52M0 0L-.91 .52";
const rrD = (x, y, w, h, r)=>`M${x+r} ${y}h${w-2*r}a${r} ${r} 0 0 1 ${r} ${r}v${h-2*r}a${r} ${r} 0 0 1 ${-r} ${r}h${2*r-w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2*r-h}a${r} ${r} 0 0 1 ${r} ${-r}z`;
const DB_SHAPE = rrD(-1.6, -1.5, 1.05, 3, .36)+rrD(.55, -1.5, 1.05, 3, .36)+rrD(-2.3, -.92, .9, 1.84, .32)+rrD(1.4, -.92, .9, 1.84, .32)+rrD(-1, -.36, 2, .72, .1);
const KB_SHAPE = "M-.82 1.15L-1.02 .2Q-1.08 -.42 -.45 -.42H.45Q1.08 -.42 1.02 .2L.82 1.15", KB_BALL = "M-.95 3.7A1.62 1.62 0 1 1 .95 3.7Z";
const PLATE_R = 2.3;
// orientation de l'haltère : perpendiculaire à l'avant-bras, ou dans son axe (prise marteau)
// hold "cup" : tenu à deux mains par un disque, il pend sous les mains ; "line" : dans le prolongement des avant-bras ;
// "flat" : toujours à l'horizontale
const dbDrop = rig=>rig.hold && rig.hold!=="flat" ? 1.75 : 0;
function dbAngle(f, w, e, grip, hold){ if(hold==="cup") return 90; if(hold==="flat") return 0; if(w==="M"){ w = "W"; e = "E"; } if(hold==="line") grip = "v"; const a = Math.atan2(f[w][1]-f[e][1], f[w][0]-f[e][0])/RAD; return grip==="v" ? a : a+90; }
// élastique : où il va depuis la main. rig.band : un point fixe [x, y], "hands" (d'une main à l'autre), "knees" (autour
// des cuisses), "assist" (de la barre fixe sous les tibias) ; sinon il est tenu sous les pieds
function bandD(rig, f, k){
  const r = v=>v.toFixed(2), b = rig.band, P = (a, c)=>`M${r(a[0])} ${r(a[1])}L${r(c[0])} ${r(c[1])}`;
  if(b==="knees"){
    const u = lerpP(f.P, f.K, .78), v = lerpP(f.P, f.K2, .78);
    if(f.S || Math.hypot(u[0]-v[0], u[1]-v[1])>1.6) return P(u, v);
    const a = Math.atan2(f.K[1]-f.P[1], f.K[0]-f.P[0])+Math.PI/2, x = Math.cos(a)*1.25, y = Math.sin(a)*1.25; return P([u[0]-x, u[1]-y], [u[0]+x, u[1]+y]);
  }
  if(b==="hands") return P(f.W, f.W2);
  if(b==="assist") { const q = mixP(f.K, f.F, .62); return P([q[0], 1.2], q); }
  return P(f[k], Array.isArray(b) ? b : k==="W" ? f.F : f.F2);
}
const bandHands = (rig, hands)=>typeof rig.band==="string" ? ["W"] : hands;
// barre vue de face (mains écartées) : la barre dépasse des mains, un gros et un petit disque à chaque bout
function barPath(f){
  const dx = f.W2[0]-f.W[0], dy = f.W2[1]-f.W[1], l = Math.hypot(dx, dy) || 1, ux = dx/l, uy = dy/l, r = v=>v.toFixed(2);
  const a = [f.W[0]-ux*3.1, f.W[1]-uy*3.1], b = [f.W2[0]+ux*3.1, f.W2[1]+uy*3.1], pl = (p, k, h)=>{ const c = [p[0]+ux*k, p[1]+uy*k]; return `M${r(c[0]-uy*h)} ${r(c[1]+ux*h)}L${r(c[0]+uy*h)} ${r(c[1]-ux*h)}`; };
  return `M${r(a[0])} ${r(a[1])}L${r(b[0])} ${r(b[1])}${pl(a, 1.35, 1.75)}${pl(b, -1.35, 1.75)}${pl(a, .45, .95)}${pl(b, -.45, .95)}`;
}
// barre vue de côté : le disque du premier plan. Sur le haut du dos ou devant les épaules, il s'écarte un peu de la tête
function plateAt(f, H, k){ const d = Math.hypot(f.W[0]-H[0], f.W[1]-H[1]) || 1, need = HEAD_R*headK(k)+PLATE_R*.72*k, m = d<need ? need/d : 1; return [H[0]+(f.W[0]-H[0])*m, H[1]+(f.W[1]-H[1])*m]; }
// pose figée (pictogramme) : à la couleur du texte, détourée de la couleur de la tuile (--tile) ; k : épaisseur du dessin
// back : derrière le corps ; mid : devant le corps, sous la main ; front : devant tout
function loadStatic(def, rig, f, two, k){
  const kind = loadKind(def), out = { mid:"", front:"" }, r = v=>v.toFixed(2), G2 = PIC_GAP*2*k; if(!kind) return out;
  const hands = loadHands(def, two, rig), line = (d, w)=>`<path class="pk" d="${d}" stroke-width="${r(w*k+G2)}"/><path d="${d}" fill="none" stroke="currentColor" stroke-width="${r(w*k)}" stroke-linecap="round"/>`;
  if(kind==="bands"){ out.mid = bandHands(rig, hands).map(h=>line(bandD(rig, f, h), rig.band==="knees" ? .95 : .62)).join(""); return out; }
  if(kind==="barbell"){
    if(two && !ONE_LOAD.has(def.id)) out.mid = line(barPath(f), .92);
    else { const c = plateAt(f, headAt(f, k), k); out.front = `<g transform="translate(${r(c[0])} ${r(c[1])}) scale(${r(k)})"><circle class="pkf" r="${PLATE_R+PIC_GAP}"/><circle r="${PLATE_R}" fill="currentColor"/><circle class="pk" r="1.42" stroke-width=".34"/><circle class="pkf" r=".44"/></g>`; }
    return out;
  }
  hands.forEach(h=>{ const e = h==="W2" ? "E2" : "E", p = handAt(f, h), at = `translate(${r(p[0])} ${r(p[1])})`;
    if(kind==="kettlebell"){ out.mid += `<g transform="${at} scale(${r(k)})"><path class="pkf pk" d="${KB_BALL}" stroke-width="${PIC_GAP*2}"/><path class="pk" d="${KB_SHAPE}" stroke-width="${.66+PIC_GAP*2}"/><path d="${KB_SHAPE}" fill="none" stroke="currentColor" stroke-width=".66"/><path d="${KB_BALL}" fill="currentColor"/></g>`; return; }
    const t = `transform="${at} rotate(${dbAngle(f, h, e, rig.grip, rig.hold).toFixed(1)}) scale(${r(k*.94)}) translate(${dbDrop(rig)} 0)"`;
    out.mid += `<g ${t}><path class="pkf pk" d="${DB_SHAPE}" stroke-width="${PIC_GAP*2}" stroke-linejoin="round"/><path d="${DB_SHAPE}" fill="currentColor"/></g>`;
  });
  return out;
}
// ---------- pictogramme ----------
// Cadre carré autour du corps, de la charge et du décor. Un grand cadre (debout, allongé) réduit le dessin : le corps est
// alors épaissi d'autant (k), pour que tous les pictogrammes aient le même poids côte à côte.
function envBox(d, add){
  let x = 0, y = 0; (d.match(/[a-zA-Z][^a-zA-Z]*/g) || []).forEach(t=>{ const c = t[0], n = (t.slice(1).match(/-?\d*\.?\d+/g) || []).map(Number), rel = c===c.toLowerCase();
    if(/h/i.test(c)) n.forEach(v=>{ x = rel ? x+v : v; add(x, y, .55); });
    else if(/v/i.test(c)) n.forEach(v=>{ y = rel ? y+v : v; add(x, y, .55); });
    else if(!/z/i.test(c)) for(let i=0;i+1<n.length;i+=2){ x = rel ? x+n[i] : n[i]; y = rel ? y+n[i+1] : n[i+1]; add(x, y, .55); } });
}
function pictoBox(def, rig, f, two, env, k){
  const b = [99, 99, -99, -99], add = (x, y, m)=>{ b[0] = Math.min(b[0], x-m); b[1] = Math.min(b[1], y-m); b[2] = Math.max(b[2], x+m); b[3] = Math.max(b[3], y+m); };
  ["N","P","K","F","E","W","K2","F2","E2","W2","T","T2"].forEach(j=>{ if(f[j]) add(f[j][0], f[j][1], (/^[FTW]/.test(j) ? .66 : /^[NP]/.test(j) ? 1.2 : .92)*k); });
  const H = headAt(f, k); add(H[0], H[1], HEAD_R*headK(k)); if(env) envBox(env, add);
  const kind = loadKind(def), two2 = two && !ONE_LOAD.has(def.id);
  if(kind && kind!=="bands") loadHands(def, two, rig).forEach(h=>{ let p = handAt(f, h); if(kind==="kettlebell") add(p[0], p[1]+1.7*k, 2.1*k); else if(kind==="barbell"){ if(two2) (barPath(f).match(/-?[\d.]+ -?[\d.]+/g) || []).forEach(q=>{ q = q.split(" ").map(Number); add(q[0], q[1], .5*k); }); else { p = plateAt(f, H, k); add(p[0], p[1], PLATE_R*k); } } else { const a = dbAngle(f, h, h==="W2" ? "E2" : "E", rig.grip, rig.hold)*RAD, q = dbDrop(rig)*k; add(p[0]+Math.cos(a)*q, p[1]+Math.sin(a)*q, 2.2*k); } });
  if(kind==="bands" && Array.isArray(rig.band)) add(rig.band[0], rig.band[1], .5);
  if(rig.wheel) add(f.W[0], f.W[1], (WHEEL_R+.25)*k);
  const s = Math.max(15, b[2]-b[0]+.5, b[3]-b[1]+.5);
  return { s, v:[(b[0]+b[2]-s)/2, (b[1]+b[3]-s)/2, s, s].map(v=>v.toFixed(2)).join(" ") };
}
const PICTO_CACHE = new Map();
function exoPicto(def){
  if(!def) def = EXO_MAP.squat_pdc;
  if(PICTO_CACHE.has(def.id)) return PICTO_CACHE.get(def.id);
  const rd = RIGS[def.id] || {}, rig = animRig(def), f = rig.frames[rd.icon==="A" ? 0 : rd.icon==="mid" ? ANIM_FRAMES>>1 : rd.icon!==undefined ? rd.icon : ANIM_FRAMES];
  // le sol n'apprend rien à cette taille : seul le matériel (banc, barre, mur…) reste
  const env = (rig.env||FLOOR).split(FLOOR).join(""), two = Math.hypot(f.W[0]-f.W2[0], f.W[1]-f.W2[1])>.6;
  let k = 1, box; for(let i=0;i<3;i++){ box = pictoBox(def, rig, f, two, env, k); k = Math.max(1, Math.min(f.S ? 1.2 : 1.34, box.s/16.6)); }
  const ld = loadStatic(def, rig, f, two, k), c = r=>`cx="${f.W[0].toFixed(2)}" cy="${f.W[1].toFixed(2)}" r="${(r*k).toFixed(2)}"`;
  if(rig.wheel) ld.front += `<circle class="pkf" ${c(WHEEL_R+.65)}/><circle ${c(WHEEL_R+.2)} fill="currentColor"/><circle class="pkf" ${c(.4)}/>`;
  const svg = `<svg class="picto" viewBox="${box.v}" aria-hidden="true">${bodyStatic(f, rig.flat, ld, k, env ? `<path d="${env}" fill="none" stroke="currentColor" stroke-width="${(1.05*k).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>` : "", rig.top)}</svg>`;
  PICTO_CACHE.set(def.id, svg);
  return svg;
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

// ---------- silhouette ----------
// Chaque membre est une capsule qui s'affine (hanche → cheville, épaule → poignet) ; deux segments voisins partagent le
// même cercle à l'articulation : aucun angle ni trou possible. La tête est un disque détaché du buste, toujours à la même
// distance. Trois calques : membres du fond (atténués), corps (tronc, jambe), bras de devant. Le liseré du bras part de
// zéro à l'épaule et s'ouvre vers le coude : le bras se lit devant le buste sans jamais s'en détacher.
const BODY_R = { hip:1.22, knee:.92, ankle:.66, toe:.5, sho:.92, elb:.74, wri:.62, chest:1.42, waist:1.1, hipF:1, shoF:.98 };
const HEAD_R = 1.66, FLOOR = "M1.5 21h21", PIC_GAP = .38;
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
const legD = (p, r, m, e, t, hip, k)=>{ const an = p[e==="F" ? "a" : "a2"] || p[e], R = BODY_R; return capD(r, p[m], hip*k, R.knee*k)+capD(p[m], an, R.knee*k, R.ankle*k)+(p[t] ? capD(an, p[t], R.ankle*k, R.toe*k) : ""); };
const armD = (r, e, w, k)=>capD(r, e, BODY_R.sho*k, BODY_R.elb*k)+capD(e, w, BODY_R.elb*k, BODY_R.wri*k);
const armHaloD = (r, e, w, g, k)=>capD(r, e, (BODY_R.sho-.12)*k, BODY_R.elb*k+g)+capD(e, w, BODY_R.elb*k+g, BODY_R.wri*k+g);
// point d'attache du bras, un peu sous la base du cou (dans la poitrine)
const shoulderAt = (p, second)=>p.S ? mixP(second ? p.S2 : p.S, p.P, .1) : mixP(p.N, p.P, .13);
// la tête grossit moins que le corps quand le dessin s'épaissit
const headK = k=>1+(k-1)*.5;
// centre de la tête, à distance constante du buste (sauf cou raccourci : haussement d'épaules, buste vu de face penché)
function headAt(p, k){
  const l = Math.hypot(p.H[0]-p.N[0], p.H[1]-p.N[1]) || 1, u = [(p.H[0]-p.N[0])/l, (p.H[1]-p.N[1])/l], o = p.S ? p.N : shoulderAt(p);
  const d = l<BONE_L.head-.1 ? null : p.S ? (BODY_R.shoF+PIC_GAP)*k+HEAD_R*headK(k)-.5 : (BODY_R.chest+PIC_GAP)*k+HEAD_R*headK(k);
  return d===null ? [p.N[0]+u[0]*l, p.N[1]+u[1]*l] : [o[0]+u[0]*d, o[1]+u[1]*d];
}
// contours des calques ; g : largeur du liseré, k : épaisseur du dessin
function bodyD(p, L, g, k){
  k = k||1; const R = BODY_R, sh = shoulderAt(p), sh2 = shoulderAt(p, true);
  if(L.front){ const q = mixP(p.Q, p.Q2, .08), q2 = mixP(p.Q2, p.Q, .08), c = mixP(p.N, p.P, .3);
    return { far:"", body:capD(sh, q, R.shoF*k, R.hipF*k)+capD(sh2, q2, R.shoF*k, R.hipF*k)+capD(sh, sh2, R.shoF*k, R.shoF*k)+capD(c, p.P, 1.25*k, 1.1*k)+legD(p, p.Q2, "K2", "F2", "T2", R.hipF, k),
      // de face : la seconde jambe est détourée comme un bras, les deux jambes ne se collent jamais
      leg:legD(p, p.Q, "K", "F", "T", R.hipF, k), legHalo:capD(p.Q, p.K, (R.hipF-.14)*k, R.knee*k+g)+capD(p.K, p.F, R.knee*k+g, R.ankle*k+g)+(p.T ? capD(p.F, p.T, R.ankle*k+g, R.toe*k+g) : ""),
      arm:armD(sh, p.E, p.W, k)+armD(sh2, p.E2, p.W2, k), halo:armHaloD(sh, p.E, p.W, g, k)+armHaloD(sh2, p.E2, p.W2, g, k) }; }
  const waist = mixP(p.N, p.P, .62), leg2 = L.legs2 ? legD(p, p.P, "K2", "F2", "T2", R.hip, k) : "", arm2 = L.arms2 ? armD(sh, p.E2, p.W2, k) : "";
  const body = capD(sh, waist, R.chest*k, R.waist*k)+capD(waist, p.P, R.waist*k, R.hip*k)+legD(p, p.P, "K", "F", "T", R.hip, k);
  // flat : les deux côtés du corps sont à la même distance (planche latérale vue de face) → même teinte
  return L.flat ? { far:"", body:body+leg2, arm:arm2+armD(sh, p.E, p.W, k), halo:armHaloD(sh, p.E, p.W, g, k)+(L.arms2 ? armHaloD(sh, p.E2, p.W2, g, k) : "") }
    : { far:leg2+arm2, body, arm:armD(sh, p.E, p.W, k), halo:armHaloD(sh, p.E, p.W, g, k) };
}
// pose figée (petites tuiles) : liseré de la couleur de la tuile (--tile) ; la charge passe sous la main qui la tient,
// le disque d'une barre vue de côté devant tout ; la tête n'est cachée que si le bras passe devant (top : bras levé contre l'oreille)
function bodyStatic(p, flat, load, k, env, top){
  const D = bodyD(p, bodyLimbs(p, flat), PIC_GAP*k, k), H = headAt(p, k), c = r=>`cx="${H[0].toFixed(2)}" cy="${H[1].toFixed(2)}" r="${r.toFixed(2)}"`, hr = HEAD_R*headK(k);
  const head = `<circle class="pkf pkh" ${c(hr+PIC_GAP*k)}/><circle ${c(hr)} fill="currentColor"/>`, arm = `<path class="pkf" d="${D.halo}"/>${load.mid}<path d="${D.arm}" fill="currentColor"/>${load.front}`;
  // décor et membres du fond : un seul gris, même là où ils se croisent
  return `${D.far || env ? `<g opacity=".38">${env}${D.far ? `<path d="${D.far}" fill="currentColor"/>` : ""}</g>` : ""}<path d="${D.body}" fill="currentColor"/>${D.leg ? `<path class="pkf" d="${D.legHalo}"/><path d="${D.leg}" fill="currentColor"/>` : ""}${top ? head+arm : arm+head}`;
}
// ---------- squelette ----------
// Les poses sont écrites en angles d'os : le corps est reconstruit avec des longueurs fixes (cinématique directe) et
// l'animation fait tourner les articulations, aucun membre ne change de longueur. Les points d'appui (pieds au sol, mains
// sur la barre ou au sol) restent en place : le membre en appui est résolu en cinématique inverse (deux segments).
const BONE_L = { head:2.75, trunk:5.6, thigh:4.2, shin:4.2, uarm:3.0, farm:3.1 };
const LIMBS = [ ["P","K","F","thigh","shin"], ["P","K2","F2","thigh","shin"], ["N","E","W","uarm","farm"], ["N","E2","W2","uarm","farm"] ];
const bAng = (a,b,fb)=>{ const dx = b[0]-a[0], dy = b[1]-a[1]; return Math.hypot(dx,dy)<0.35 ? fb : Math.atan2(dy,dx); };
const lerpA = (a,b,t)=>{ const d = ((b-a)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI; return a+d*t; };
const lerpP = (a,b,t)=>[a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t];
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
  const A = rigSolve(rd.A), B = rigSolve(rd.B), front = !!(rd.A.front || rd.B.front);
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
  return { env:rd.env || FLOOR, dur:rd.dur, grip:rd.grip, band:rd.band, hold:rd.hold, top:!!rd.top, only:rd.only, frames, A:frames[0], B:frames[ANIM_FRAMES], contacts:both.map(c=>c[2]), wheel:!!rd.wheel, flat:!!rd.flat };
}
function animRig(def){
  if(!ANIM_CACHE.has(def.id)) ANIM_CACHE.set(def.id, rigFromData(def, RIGS[def.id] || RIGS.squat_pdc));
  return ANIM_CACHE.get(def.id);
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
  const r2 = v=>v.toFixed(2), K = 1.06, HD = new Map(F.map(f=>[f, headAt(f, K)]));
  const two = Math.hypot(F[0].W[0]-F[0].W2[0], F[0].W[1]-F[0].W2[1])>.6;
  // matériel : suit la main (translation) et l'avant-bras (rotation, angles déroulés sans saut de 360°)
  const kind = loadKind(def), hands = loadHands(def, two, rig), side = kind==="barbell" && !(two && !ONE_LOAD.has(def.id));
  const unwrap = arr=>{ for(let i=1;i<arr.length;i++){ while(arr[i]-arr[i-1]>180) arr[i] -= 360; while(arr[i]-arr[i-1]<-180) arr[i] += 360; } return arr; };
  const followAt = (pt, inner)=>`<g transform="translate(${r2(pt(F[0])[0])} ${r2(pt(F[0])[1])})">${animT("translate", f=>r2(pt(f)[0])+" "+r2(pt(f)[1]))}${inner}</g>`, follow = (k, inner)=>followAt(f=>handAt(f, k), inner);
  // halo : même forme, plus épaisse, pour découper le liseré dans les calques du dessous
  const H = (w, halo)=>(w+(halo ? .72 : 0)).toFixed(2);
  const loadSVG = halo=>{
    if(!kind) return "";
    if(kind==="bands") return bandHands(rig, hands).map(k=>`<path${halo ? "" : ` class="ea-band"`} d="${bandD(rig, F[0], k)}" stroke-width="${H(rig.band==="knees" ? .95 : .62, halo)}">${anim("d", f=>bandD(rig, f, k))}</path>`).join("");
    // barre vue de côté : le disque passe devant tout, il découpe aussi le bras
    if(side) return followAt(f=>plateAt(f, HD.get(f), K), halo ? `<circle r="${PLATE_R+.36}"/>` : `<circle class="ea-load" r="${PLATE_R}"/><circle class="ea-groove" r="1.42"/><circle class="ea-hole" r=".44"/>`);
    if(kind==="barbell") return `<path${halo ? "" : ` class="ea-bar"`} d="${barPath(F[0])}" stroke-width="${H(.92, halo)}">${anim("d", barPath)}</path>`;
    return hands.map(k=>{ const e = k==="W2" ? "E2" : "E";
      if(kind==="kettlebell") return follow(k, halo ? `<path d="${KB_BALL}" stroke-width=".72"/><path d="${KB_SHAPE}" fill="none" stroke-width="1.4"/>` : `<path class="ea-handle" d="${KB_SHAPE}"/><path class="ea-load" d="${KB_BALL}"/>`);
      const ang = unwrap(seq.map(f=>dbAngle(f, k, e, rig.grip, rig.hold)));
      return follow(k, `<g transform="rotate(${ang[0].toFixed(1)})">${reduce ? "" : `<animateTransform attributeName="transform" type="rotate" values="${ang.map(a=>a.toFixed(1)).join(";")}" keyTimes="${kt}" dur="${dur}" repeatCount="indefinite"/>`}<path${halo ? "" : ` class="ea-load"`} transform="scale(.94) translate(${dbDrop(rig)} 0)" d="${DB_SHAPE}"${halo ? ` stroke-width=".76"` : ""}/></g>`);
    }).join("");
  };
  // la roue suit les mains et tourne de la distance parcourue (elle roule, elle ne glisse pas)
  const wheelSVG = halo=>!rig.wheel ? "" : halo ? follow("W", `<circle r="${WHEEL_R+.5}"/>`) : (()=>{
    const rot = seq.map(f=>(f.W[0]-F[0].W[0])/WHEEL_R/RAD);
    return follow("W", `<circle class="ea-wheel" r="${WHEEL_R}"/><g>${reduce ? "" : `<animateTransform attributeName="transform" type="rotate" values="${rot.map(a=>a.toFixed(1)).join(";")}" keyTimes="${kt}" dur="${dur}" repeatCount="indefinite"/>`}<path class="ea-spokes" d="${WHEEL_SPOKES}"/></g><circle class="ea-load" r=".38"/>`);
  })();
  const floor = /21h21/.test(rig.env||FLOOR);
  const shadow = floor ? `<ellipse class="ea-shadow" cx="${r2(F[0].P[0])}" cy="21.2" rx="3.6" ry=".6">${anim("cx", f=>r2(f.P[0]))}</ellipse>` : "";
  // calques : le fond (membres éloignés), le corps (buste, jambe), le premier plan (bras, charge), la tête ; chaque calque
  // est découpé par un liseré autour de ce qui passe devant lui (masques : marche sur n'importe quel fond)
  const L = bodyLimbs(F, rig.flat), gap = PIC_GAP, id = "ea"+(++EA_UID), D = new Map(F.map(f=>[f, bodyD(f, L, gap, K)]));
  const layer = (k, cls)=>`<path${cls ? ` class="${cls}"` : ""} d="${D.get(F[0])[k]}">${anim("d", f=>D.get(f)[k])}</path>`;
  const head = halo=>`<circle${halo ? "" : ` class="ea-head"`} cx="${r2(HD.get(F[0])[0])}" cy="${r2(HD.get(F[0])[1])}" r="${(HEAD_R*headK(K)+(halo ? gap : 0)).toFixed(2)}">${anim("cx", f=>r2(HD.get(f)[0]))}${anim("cy", f=>r2(HD.get(f)[1]))}</circle>`;
  const box = `x="-12" y="-12" width="48" height="48"`;
  const mask = (mid, list)=>`<mask id="${id}${mid}" maskUnits="userSpaceOnUse" ${box}><rect ${box} fill="#fff"/><g fill="#000" stroke="#000" stroke-width="0" stroke-linecap="round" stroke-linejoin="round">${list}</g></mask>`;
  const arm = `<g class="ea-body"${side ? ` mask="url(#${id}l)"` : ""}>${layer("arm")}</g>`;
  return `<svg class="exo-anim" viewBox="0 0 24 24" aria-label="Animation du mouvement">
    <defs>${mask("t", layer("halo")+loadSVG(true)+wheelSVG(true)+head(true))}${mask("h", rig.top ? layer("halo")+loadSVG(true) : head(true))}${side ? mask("l", loadSVG(true)) : ""}${L.front ? mask("g", layer("legHalo")) : ""}</defs>
    ${shadow}<path class="ea-env" d="${rig.env||FLOOR}"/>
    ${D.get(F[0]).far ? `<g class="ea-body ea-far">${layer("far")}</g>` : ""}
    <g class="ea-body" mask="url(#${id}t)">${L.front ? `<g mask="url(#${id}g)">${layer("body", "ea-torso")}</g>${layer("leg")}` : layer("body", "ea-torso")}</g>
    ${rig.top ? `<g mask="url(#${id}h)">${head(false)}</g>` : ""}<g${rig.top ? "" : ` mask="url(#${id}h)"`}>${wheelSVG(false)}${side ? arm+loadSVG(false) : loadSVG(false)+arm}</g>
    ${rig.top ? "" : head(false)}
  </svg>`;
}
