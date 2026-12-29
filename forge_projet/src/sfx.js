// ================= SONS =================
// Marimba, arpège et clic enregistrés (data_sounds.js), le reste synthétisé avec Web Audio : courts, doux et
// accordés entre eux (gamme de do majeur), pour accompagner les animations.
// Le contexte audio n'existe qu'après un premier toucher (règle de Safari iOS) ;
// avant cela, et si les sons sont coupés dans le Profil, sfx() ne fait rien.

let AC = null, SFX_OUT = null, NOISE = null, SFX_WET = null;
// bus de sortie temporaire (le Rewind y joue les sons d'une diapo pour pouvoir les couper net) ;
// son envoi vers la réverbération passe par le même bus, coupé en même temps
let SFX_BUS = null, SFX_BUS_WET = null;
function sfxDest(){ return SFX_BUS || SFX_OUT; }
function sfxWet(){ return SFX_BUS_WET || SFX_WET; }
// Réverbération douce, comme une pièce calme : réponse synthétisée (souffle stéréo qui s'éteint
// en ~1,4 s et s'assombrit en s'éteignant). Seuls les sons musicaux (cloches, accords) y sont
// envoyés, en petite quantité ; les « toc » de l'interface restent secs et précis.
// La réponse est calculée une seule fois (au calme, après le démarrage) et gardée : recréer le contexte audio
// (retour d'arrière-plan) ne la recalcule pas, et le premier toucher ne paie pas ce calcul.
let IR_DATA = null;
function reverbData(sr){
  if(IR_DATA && IR_DATA.sr===sr) return IR_DATA.ch;
  const len = Math.floor(sr*1.4), ch = [];
  for(let c=0;c<2;c++){
    const d = new Float32Array(len); let lp = 0;
    for(let i=0;i<len;i++){
      const t = i/sr, k = 0.55 - 0.45*Math.min(1, t/1.1); // filtre qui se ferme : la queue s'assombrit
      lp += k*((Math.random()*2-1) - lp);
      d[i] = lp*Math.pow(1-i/len, 2.2)*(t<0.012 ? t/0.012 : 1);
    }
    ch.push(d);
  }
  IR_DATA = { sr, ch }; return ch;
}
function buildReverb(){
  const sr = AC.sampleRate, ch = reverbData(sr), ir = AC.createBuffer(2, ch[0].length, sr);
  ch.forEach((d, c)=>ir.copyToChannel(d, c));
  const conv = AC.createConvolver(); conv.buffer = ir;
  const send = AC.createGain(); send.gain.value = 0.32;
  send.connect(conv); return { send, conv };
}
// iOS : les sons d'ASCEN se mélangent à la musique au lieu de l'interrompre (et ne sont
// plus coupés quand une autre app reprend la main sur l'audio).
try{ if(navigator.audioSession) navigator.audioSession.type = "ambient"; }catch(e){}
function buildAudio(){
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if(!Ctx) return false;
  try{ if(AC && AC.state!=="closed") AC.close(); }catch(e){}
  try{
    AC = new Ctx();
    const comp = AC.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 4;
    SFX_OUT = AC.createGain(); SFX_OUT.gain.value = 0.9;
    SFX_OUT.connect(comp); comp.connect(AC.destination);
    try{ const r = buildReverb(); r.conv.connect(comp); SFX_WET = r.send; }catch(e){ SFX_WET = null; }
    loadSamples();
    NOISE = null; // les buffers sont recréés avec le nouveau contexte
  }catch(e){ AC = null; return false; }
  return true;
}
function audioReady(){
  if(!AC || AC.state==="closed") if(!buildAudio()) return false;
  if(AC.state!=="running") AC.resume().catch(()=>{});
  return true;
}
function playSilent(){ try{ const b = AC.createBuffer(1,1,22050), src = AC.createBufferSource(); src.buffer = b; src.connect(AC.destination); src.start(0); }catch(e){} }
// Le contexte audio se met en pause (écran verrouillé, appli en arrière-plan, appel,
// autre appli qui joue du son) et iOS le laisse parfois bloqué en « interrupted » :
// à chaque geste on le relance, et s'il ne repart pas on en crée un neuf.
let reviveTimer = null, audioStale = false, audioHiddenAt = 0;
// Le contexte se crée au lâcher du doigt (touchend, clic), pas au premier contact : un geste (glisser pour
// revenir, faire défiler) ne commence jamais par ce calcul. Au contact, on ne fait que relancer un contexte existant.
document.addEventListener("pointerdown", ()=>{ if(soundOn() && AC && !audioStale) wakeAudio(); }, { passive:true, capture:true });
["touchend","click","keydown"].forEach(ev=>document.addEventListener(ev, ()=>{
  if(!soundOn()) return;
  // après une longue absence, iOS peut rendre un contexte « en marche » mais muet :
  // on repart d'un contexte neuf au premier geste (coût négligeable)
  if(audioStale){ audioStale = false; if(AC) buildAudio(); }
  if(!audioReady()) return;
  playSilent();
  if(AC.state!=="running" && !reviveTimer){
    reviveTimer = setTimeout(()=>{
      reviveTimer = null;
      if(AC && AC.state!=="running"){ buildAudio(); if(AC){ AC.resume().catch(()=>{}); playSilent(); } }
    }, 250);
  }
}, { passive:true, capture:true }));
function wakeAudio(){ if(AC && AC.state!=="running" && AC.state!=="closed") AC.resume().catch(()=>{}); }
document.addEventListener("visibilitychange", ()=>{
  if(document.hidden){
    // en arrière-plan : on suspend proprement (sinon iOS l'interrompt à sa façon, parfois sans retour)
    audioHiddenAt = Date.now();
    if(AC && AC.state==="running") AC.suspend().catch(()=>{});
  } else {
    if(audioHiddenAt && Date.now()-audioHiddenAt > 20000) audioStale = true;
    audioHiddenAt = 0; wakeAudio();
  }
});
window.addEventListener("pageshow", wakeAudio);
window.addEventListener("focus", wakeAudio);

function soundOn(){ return !(typeof S!=="undefined" && S.settings && S.settings.sound===false); }

// note : fréquence, départ (s, relatif), durée, options
function tone(f, t, dur, o){
  o = o||{};
  const t0 = AC.currentTime + t;
  const osc = AC.createOscillator(), g = AC.createGain();
  osc.type = o.type || "sine";
  osc.frequency.setValueAtTime(f, t0);
  if(o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t0+dur);
  const peak = o.gain==null ? 0.25 : o.gain, att = o.att || 0.006;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0+att);
  g.gain.exponentialRampToValueAtTime(0.0001, t0+dur);
  osc.connect(g);
  if(o.pan && AC.createStereoPanner){ const p = AC.createStereoPanner(); p.pan.value = o.pan; g.connect(p); p.connect(sfxDest()); }
  else g.connect(sfxDest());
  // envoi vers la réverbération (o.wet : 0 = sec) ; le gain de l'envoi est partagé, pas de nœud en plus
  const wet = sfxWet(); if(o.wet && wet) g.connect(wet);
  osc.start(t0); osc.stop(t0+dur+0.05);
}
// cloche : fondamentale + une copie à peine désaccordée (léger battement, plus vivant), partiels
// inharmoniques qui s'éteignent plus vite, et une frappe très brève (la mailloche) ; un peu de salle
function bell(f, t, dur, gain){
  tone(f, t, dur, { gain:gain*0.8, wet:1 });
  tone(f*1.0028, t, dur*0.9, { gain:gain*0.28, wet:1 });
  tone(f*2.76, t, dur*0.45, { gain:gain*0.32, wet:1 });
  tone(f*5.4, t, dur*0.18, { gain:gain*0.1 });
  tone(f*8.1, t, 0.03, { gain:gain*0.06, att:0.001 });
}
// nappe : note tenue (attaque lente, palier, relâche), doublée d'une copie à peine désaccordée
function pad(f, t, dur, gain){
  const t0 = AC.currentTime + t, g = AC.createGain(), att = Math.min(0.7, dur*0.3), rel = Math.min(1.4, dur*0.4);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(gain, t0+att);
  g.gain.setValueAtTime(gain, t0+dur-rel); g.gain.linearRampToValueAtTime(0, t0+dur);
  g.connect(sfxDest()); const wet = sfxWet(); if(wet) g.connect(wet);
  [1, 1.0035].forEach((k,i)=>{ const o = AC.createOscillator(); o.type = i ? "triangle" : "sine"; o.frequency.value = f*k; o.connect(g); o.start(t0); o.stop(t0+dur+0.05); });
}
// souffle filtré (whoosh)
function whoosh(t, dur, from, to, gain){
  if(!NOISE){
    NOISE = AC.createBuffer(1, AC.sampleRate*1, AC.sampleRate);
    const d = NOISE.getChannelData(0); for(let i=0;i<d.length;i++) d[i] = Math.random()*2-1;
  }
  const t0 = AC.currentTime + t;
  const src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  src.buffer = NOISE; f.type = "bandpass"; f.Q.value = 1.2;
  f.frequency.setValueAtTime(from, t0); f.frequency.exponentialRampToValueAtTime(to, t0+dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(gain||0.2, t0+dur*0.4); g.gain.exponentialRampToValueAtTime(0.0001, t0+dur);
  src.connect(f); f.connect(g); g.connect(sfxDest());
  src.start(t0); src.stop(t0+dur+0.05);
}

// « toc » feutré façon clavier iOS : un souffle très bref filtré (le contact) et un
// corps grave qui s'éteint en 40 ms. Légère variation de hauteur à chaque fois pour
// que la répétition ne fatigue pas l'oreille.
function tok(t, body, gain){
  // le clic enregistré, à peine plus haut ou plus bas à chaque fois
  if(sample("tap", ringTok(body)*(1+(Math.random()-.5)*.06), t, .3*(gain==null ? 1 : gain))) return;
  if(!NOISE){
    NOISE = AC.createBuffer(1, AC.sampleRate*1, AC.sampleRate);
    const d = NOISE.getChannelData(0); for(let i=0;i<d.length;i++) d[i] = Math.random()*2-1;
  }
  const v = 1 + (Math.random()-0.5)*0.08, t0 = AC.currentTime + t, g0 = gain==null ? 1 : gain;
  const src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  src.buffer = NOISE; f.type = "bandpass"; f.frequency.value = 2600*v; f.Q.value = 0.9;
  g.gain.setValueAtTime(0.16*g0, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0+0.014);
  src.connect(f); f.connect(g); g.connect(sfxDest());
  src.start(t0, Math.random()*0.5); src.stop(t0+0.03);
  tone((body||190)*v, t, 0.045, { gain:0.22*g0, to:(body||190)*0.6*v, att:0.002 });
}
const ringTok = body=>Math.max(.75, Math.min(1.5, (body||190)/200));
// lame de marimba : attaque franche, fondamentale ronde, partiel à ×4 très bref (le bois), un peu de salle
function mallet(f, t, dur, gain){
  if(sample("lame", f/NT.D5, t, gain*1.15, dur, 1)) return;
  tone(f, t, dur, { gain, att:0.002, wet:1 });
  tone(f*3.99, t, dur*0.16, { gain:gain*0.22, att:0.001 });
  tone(f*9.8, t, 0.02, { gain:gain*0.05, att:0.001 });
}
// cuivre doux : deux dents de scie à peine désaccordées, filtre qui s'ouvre à l'attaque puis se referme
function brass(f, t, dur, gain){
  const t0 = AC.currentTime + t, g = AC.createGain(), lp = AC.createBiquadFilter();
  lp.type = "lowpass"; lp.Q.value = 0.7;
  lp.frequency.setValueAtTime(f*1.2, t0); lp.frequency.exponentialRampToValueAtTime(f*7, t0+0.06); lp.frequency.exponentialRampToValueAtTime(f*2.2, t0+dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0+0.035); g.gain.exponentialRampToValueAtTime(gain*0.55, t0+dur*0.5); g.gain.exponentialRampToValueAtTime(0.0001, t0+dur);
  lp.connect(g); g.connect(sfxDest()); const wet = sfxWet(); if(wet) g.connect(wet);
  [1, 1.0045].forEach(k=>{ const o = AC.createOscillator(); o.type = "sawtooth"; o.frequency.value = f*k; o.connect(lp); o.start(t0); o.stop(t0+dur+0.05); });
}
// cor de fanfare : trois voix (dents de scie + carrée une octave dessous), attaque qui « monte » vers la note
// comme un vrai cuivre, filtre qui s'ouvre franchement puis se referme, vibrato qui arrive sur la tenue
function horn(f, t, dur, gain, pan){
  const t0 = AC.currentTime + t, g = AC.createGain(), lp = AC.createBiquadFilter();
  lp.type = "lowpass"; lp.Q.value = 1.1;
  lp.frequency.setValueAtTime(f*1.5, t0); lp.frequency.exponentialRampToValueAtTime(f*9, t0+0.08); lp.frequency.exponentialRampToValueAtTime(f*3.2, t0+Math.min(dur, 0.6)); lp.frequency.exponentialRampToValueAtTime(f*1.6, t0+dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0+0.045); g.gain.exponentialRampToValueAtTime(gain*0.7, t0+0.2);
  g.gain.setValueAtTime(gain*0.7, t0+dur*0.55); g.gain.exponentialRampToValueAtTime(0.0001, t0+dur);
  let out = g;
  if(pan && AC.createStereoPanner){ const p = AC.createStereoPanner(); p.pan.value = pan; g.connect(p); out = p; }
  lp.connect(g); out.connect(sfxDest()); const wet = sfxWet(); if(wet) out.connect(wet);
  const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = 5.2;
  lg.gain.setValueAtTime(0, t0); lg.gain.setValueAtTime(0, t0+0.25); lg.gain.linearRampToValueAtTime(f*0.004, t0+0.5);
  lfo.connect(lg); lfo.start(t0); lfo.stop(t0+dur+0.05);
  [[1,"sawtooth",1],[1.0038,"sawtooth",0.8],[0.5,"square",0.35]].forEach(([k,type,a])=>{
    const o = AC.createOscillator(), og = AC.createGain(); o.type = type;
    o.frequency.setValueAtTime(f*k*0.97, t0); o.frequency.exponentialRampToValueAtTime(f*k, t0+0.05);
    lg.connect(o.frequency); og.gain.value = a; o.connect(og); og.connect(lp); o.start(t0); o.stop(t0+dur+0.05);
  });
}
// timbale : sinus grave qui plonge à peine + peau (souffle grave filtré)
function timpani(f, t, gain){ tone(f, t, 1.1, { gain, to:f*0.94, att:0.004, wet:1 }); tone(f*1.5, t, 0.5, { gain:gain*0.25, att:0.004 }); whoosh(t, 0.12, 300, 160, gain*0.4); }
// « pop » de la même famille que l'ouverture/fermeture des menus : petit glissé de sinus + « toc » feutré
function pop(t, from, to, dur, gain, body){ const s = !!SMP.tap; if(!s) tone(from, t, dur, { gain, to, att:0.003 }); tok(t, body, s ? .75 : 0.45); }
// coup sourd (grosse caisse feutrée) : sinus qui plonge
function thump(t, gain){ tone(110, t, 0.45, { gain, to:42, att:0.003 }); tok(t, 120, 0.6); }
// pluie d'étincelles : petites cloches aiguës au hasard, de part et d'autre
function sparkle(t, n, gain){ const sc = [NT.E6, NT.G6, NT.A6, NT.C7]; for(let i=0;i<n;i++) tone(sc[i%sc.length]*(1+(Math.random()-.5)*0.004)*(i%3===2?2:1), t+i*0.045+Math.random()*0.02, 0.22, { gain:gain*(1-i/(n*1.4)), pan:(i%2?.5:-.5), wet:1, att:0.001 }); }
let lastTok = 0;
// ---------- sons enregistrés ----------
// Décodés une fois, au premier toucher (un AudioBuffer survit au contexte qui l'a créé). Le silence que l'encodage
// MP3 ajoute au début est sauté : le son part au toucher. Pas prêts ou illisibles : la synthèse joue à leur place.
let SMP = {}, smpAsked = false;
function loadSamples(){
  if(smpAsked || !AC) return; smpAsked = true;
  Object.entries(SMP_SRC).forEach(([k, b64])=>{ try{
    const bin = atob(b64), u = new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i] = bin.charCodeAt(i);
    AC.decodeAudioData(u.buffer, buf=>{ const d = buf.getChannelData(0); let pk = 0, i = 0; for(const v of d) pk = Math.max(pk, Math.abs(v)); while(i<d.length && Math.abs(d[i])<pk*.04) i++; SMP[k] = { buf, at:Math.max(0, i/buf.sampleRate-.001), k:1/(pk||1) }; }, ()=>{});
  }catch(e){} });
}
// un son enregistré : hauteur (1 = telle quelle), départ, niveau de crête, durée voulue
function sample(name, rate, t, gain, dur, wet){
  const s = SMP[name]; if(!s) return false;
  const t0 = AC.currentTime+t, src = AC.createBufferSource(), g = AC.createGain(); src.buffer = s.buf; src.playbackRate.value = rate;
  g.gain.setValueAtTime(gain*s.k, t0); if(dur){ g.gain.setValueAtTime(gain*s.k, t0+dur*.55); g.gain.exponentialRampToValueAtTime(.0001, t0+dur); }
  src.connect(g); g.connect(sfxDest()); const w = sfxWet(); if(wet && w) g.connect(w);
  src.start(t0, s.at); if(dur) src.stop(t0+dur+.03); return true;
}
// notes (Hz)
const NT = { C5:523.25, D5:587.33, E5:659.25, G5:783.99, A5:880, C6:1046.5, D6:1174.7, E6:1318.5, G6:1568, A6:1760, C7:2093 };
const SFX = {
  tick(){ pop(0, 360, 300, 0.05, 0.08, 200); },
  step(up){ pop(0, up ? 320 : 400, up ? 400 : 320, 0.05, 0.07, up ? 230 : 175); },
  open(){ tone(260, 0, 0.09, { gain:0.14, to:470, att:0.004 }); tok(0, 210, 0.5); },
  close(){ tone(430, 0, 0.08, { gain:0.12, to:240, att:0.004 }); tok(0, 170, 0.5); },
  seg(){ pop(0, 300, 430, 0.07, 0.1, 205); },
  swipe(){ whoosh(0, 0.2, 700, 2200, 0.18); },
  // série validée : un « tic-ding » de marimba, court (on l'entend 20 fois par séance)
  set(){ mallet(NT.G5, 0, 0.32, 0.2); mallet(NT.D6, 0.065, 0.42, 0.15); },
  // mieux que la dernière fois : la même chose, qui monte d'une note de plus
  beat(){ mallet(NT.G5, 0, 0.3, 0.18); mallet(NT.D6, 0.06, 0.34, 0.15); mallet(NT.G6, 0.12, 0.5, 0.13); },
  // exercice terminé : arpège qui monte et se pose sur une basse chaude
  exo(){ if(sample("arp", 4/3, 0, .3, 0, 1)) return;   // joué une quarte plus haut : do majeur, comme le reste
    [NT.C5, NT.E5, NT.G5, NT.C6].forEach((f,i)=>mallet(f, i*0.07, 0.5, 0.17)); tone(NT.C5/2, 0.2, 0.9, { gain:0.07, type:"triangle", att:0.03, wet:1 }); bell(NT.E6, 0.3, 0.9, 0.08); },
  // record : souffle qui monte, double coup de cuivre (da-DAAM) et étincelles
  pr(){
    if(sample("pr", 1, .12, .4, 0, 1)){ whoosh(0, 0.32, 600, 5000, 0.08); sparkle(0.36, 9, 0.07); return; }
    whoosh(0, 0.32, 600, 5000, 0.08);
    [NT.C5, NT.E5, NT.G5].forEach(f=>brass(f/2, 0.12, 0.16, 0.05));
    [NT.C5, NT.G5, NT.C6].forEach(f=>brass(f/2, 0.3, 0.9, 0.06));
    thump(0.3, 0.32); sparkle(0.36, 9, 0.07);
  },
  // fin de séance : coup sourd, accord ample qui s'ouvre (cuivres + nappe), cascade de cloches, souffle d'air
  // fin de séance : fanfare de cors « ta-ta-DAAAM » (sol, sol, puis accord de do ample), timbale,
  // nappe chaude dessous, et une pluie de cloches qui s'ouvre sur la tenue
  // enregistrée : l'arpège, tenu par la nappe et suivi des cloches
  complete(){
    const G4 = NT.G5/2, C4 = NT.C5/2, E4 = NT.E5/2;
    if(sample("fin", 1, 0, .44, 0, 1)){
      [C4/2, C4, G4].forEach((f,i)=>pad(f, 0.3+i*0.02, 2.2, 0.04));
      [NT.G5, NT.C6, NT.E6, NT.G6].forEach((f,i)=>bell(f, 0.7+i*0.09, 1.5, 0.06)); return;
    }
    horn(G4, 0, 0.16, 0.05, -0.15); horn(NT.D5, 0, 0.16, 0.03, 0.15);
    horn(G4, 0.17, 0.16, 0.05, -0.15); horn(NT.D5, 0.17, 0.16, 0.03, 0.15);
    timpani(C4/2, 0.36, 0.42);
    [[C4,-0.3],[E4,0.25],[G4,-0.1],[NT.C5,0.3],[NT.E5,-0.2]].forEach(([f,p],i)=>horn(f, 0.36+i*0.012, 1.25, i<3 ? 0.045 : 0.035, p));
    [C4/2, C4, NT.G5/2, NT.D5].forEach((f,i)=>pad(f, 0.38+i*0.02, 2.2, 0.04));
    [NT.G5, NT.C6, NT.E6, NT.G6, NT.C7].forEach((f,i)=>bell(f, 0.62+i*0.09, 1.6, 0.075));
    whoosh(0.5, 1.2, 1200, 8000, 0.035); sparkle(1.05, 8, 0.04);
  },
  medal(){ if(sample("medal", 1, 0, .4, 0, 1)) return;
    [NT.G5, NT.C6, NT.E6, NT.G6].forEach((f,i)=>bell(f, i*0.09, 0.9, 0.12)); tone(NT.C5, 0.27, 1.1, { gain:0.06, type:"triangle", att:0.04, wet:1 }); },
  count(){ if(SMP.lame) return mallet(NT.A5, 0, .2, .42); tone(NT.A5, 0, 0.16, { gain:0.42, type:"triangle" }); tone(NT.A5*2, 0, 0.08, { gain:0.14 }); }, // net : les chiffres se suivent vite
  go(){ if(sample("go", 1, 0, .2, 0, 1)) return;
    whoosh(0, 0.5, 400, 4000, 0.16); [NT.C5, NT.G5, NT.C6, NT.E6].forEach((f,i)=>tone(f, 0.05+i*0.03, 0.9, { gain:0.1, type:"triangle", att:0.02, wet:1 })); },
  restTick(){ if(SMP.lame) return mallet(NT.E5, 0, .2, .32); tone(NT.E5, 0, 0.12, { gain:0.28 }); tok(0, 330, 0.5); },
  restEnd(){ if(sample("rest", 1, 0, .5, 0, 1)) return;
    mallet(NT.A5, 0, .6, .34); mallet(NT.E6, .14, .7, .3); bell(NT.A5, 0, 1.2, .09); bell(NT.E6, .14, 1.2, .08); },
  remove(){ tone(170, 0, 0.12, { gain:0.3, to:95, att:0.003 }); tok(0, 140, 0.7); },
  // étoile des favoris : deux notes claires qui montent (retirer : le « close » habituel)
  fav(){ bell(NT.E6, 0, 0.45, 0.09); bell(NT.A6, 0.06, 0.6, 0.08); },
  // interrupteur : le « toc » monte quand on active, descend quand on coupe
  // interrupteur : « pop » rond qui monte quand on active (avec un reflet de marimba), plus grave quand on coupe
  toggle(on){ if(on){ pop(0, 300, 520, 0.08, 0.12, 220); mallet(NT.G6, 0.04, 0.16, 0.025); } else pop(0, 450, 260, 0.08, 0.11, 170); },
};
const UI_SOUNDS = new Set(["tick","step","open","close","seg","swipe","remove","toggle"]);
function sfx(name, arg){
  // app en arrière-plan : aucun son (il sortirait en retard, en rafale, au retour)
  if(!soundOn() || !SFX[name] || document.hidden) return;
  if(UI_SOUNDS.has(name)){
    if(S.settings.uiSound===false) return;              // clics de l'interface coupés à part
    const now = performance.now(); if(now-lastTok<60) return; lastTok = now; // jamais en rafale
  }
  if(!audioReady()) return;
  const play = ()=>{ try{ SFX[name](arg); }catch(e){} };
  if(AC.state==="running") return play();
  // contexte en pause (ex. fin de repos écran éteint puis rallumé) : on le relance puis on joue,
  // sauf si la relance arrive trop tard pour que le son ait encore du sens
  const t0 = performance.now();
  AC.resume().then(()=>{ if(performance.now()-t0<700) play(); }).catch(()=>{});
}

// petit « toc » uniquement quand on change une sélection (segments, filtres, interrupteurs) :
// ni les onglets, ni la navigation, ni les boutons ordinaires ne font de bruit.
// Phase de capture : on lit l'état *avant* l'action (en phase de bouillonnement, l'action avait déjà
// marqué le segment touché « .on », et le « toc » des sélecteurs ne se jouait jamais).
document.addEventListener("click", e=>{
  // interrupteur : le son dit l'état qu'il va prendre ; ceux des sons ont leur propre retour
  const sw = e.target.closest && e.target.closest(".switch");
  if(sw){ if(!sw.disabled && !/^toggle(Ui)?Sound$/.test(sw.dataset.a||"")) sfx("toggle", !sw.classList.contains("on")); return; }
  const b = e.target.closest && e.target.closest(".seg button:not(.on), .type-chip:not(.on), #pickerCats .chip, #pickerChips .chip, .te-days button, .chip[data-a^='toggle']");
  if(b && !b.disabled) sfx("seg");
}, true);
