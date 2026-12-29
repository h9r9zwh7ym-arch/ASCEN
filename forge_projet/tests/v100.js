// 2.28.0 : vrais sons (marimba, clic) embarqués, joués à la bonne hauteur, sans réseau, avec la synthèse en secours.
// node tests/v100.js dist/forge.html
const path = require('path'), { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); let bad = 0; const errs = [], net = [];
  const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ASSERT: ') + m + (c ? '' : ' : ' + JSON.stringify(x))); if (!c) bad++; };
  p.on('pageerror', e => errs.push(e.message)); p.on('request', r => { if (/^http/.test(r.url())) net.push(r.url()); });
  await p.addInitScript(() => localStorage.setItem('forge.v1', JSON.stringify({ meta: { onboarded: true }, settings: { sound: true }, sessions: [] })));
  await p.goto('file://' + path.resolve(process.argv[2])); await p.waitForSelector('#splash', { state: 'detached', timeout: 15000 }); await p.mouse.click(5, 5); await p.waitForTimeout(700);
  ok(await p.evaluate(() => Object.keys(SMP_SRC).every(k => SMP[k] && SMP[k].buf)), 'les sons embarqués sont prêts après le premier toucher');
  // chaque son rendu hors ligne : hauteur, départ, niveau
  const r = await p.evaluate(async () => { const out = {}, keep = [AC, SFX_OUT, SFX_WET, NOISE];
    for (const n of ['set', 'beat', 'exo', 'tick', 'step', 'seg', 'toggle', 'restEnd', 'restTick', 'count', 'medal', 'complete', 'pr', 'go']) { const o = new OfflineAudioContext(1, 44100 * 3, 44100); AC = o; NOISE = null; SFX_WET = null; SFX_OUT = o.createGain(); SFX_OUT.connect(o.destination); SFX[n](true); const d = (await o.startRendering()).getChannelData(0); let pk = 0; for (const v of d) pk = Math.max(pk, Math.abs(v)); let on = d.findIndex(v => Math.abs(v) > pk * .1), end = d.length - 1; while (end && Math.abs(d[end]) < pk * .02) end--;
      const g = f => { let a = 0, c = 0; for (let i = on; i < on + 2600; i++) { a += d[i] * Math.cos(2 * Math.PI * f * i / 44100); c += d[i] * Math.sin(2 * Math.PI * f * i / 44100); } return Math.hypot(a, c); }; let best = 0, bf = 0; for (let f = 150; f < 2500; f += 5) { const q = g(f); if (q > best) { best = q; bf = f; } }
      out[n] = { pk: +pk.toFixed(2), on: Math.round(on / 44.1), end: Math.round(end / 44.1), f: bf }; }
    [AC, SFX_OUT, SFX_WET, NOISE] = keep; return out; });
  console.log(JSON.stringify(r));
  ok(Math.abs(r.set.f - 523) < 12 && r.set.on < 12 && r.set.pk > .05 && r.set.end < 700, 'série validée : un do juste, immédiat et court', r.set);
  ok(['set', 'beat', 'exo'].every(n => r[n].pk < .2 && r[n].pk < r.restEnd.pk / 2), 'séries et exercice terminé : discrets, bien plus doux que la fin du repos', r);
  ok(Object.values(r).every(x => x.pk > .02 && x.pk < 1), 'aucun son muet ni saturé', r);
  ok(['tick', 'step', 'seg'].every(n => r[n].end < 160 && r[n].on < 15), 'les clics de l\'interface sont secs', r);
  const fb = await p.evaluate(async () => { const k = SMP; SMP = {}; let e = null; try { ['set', 'exo', 'tick', 'restEnd'].forEach(n => SFX[n]()); } catch (x) { e = x.message; } SMP = k; return e; }); ok(!fb, 'sans les sons embarqués, la synthèse prend le relais', fb);
  ok(!net.length && !errs.length, 'aucune requête, aucune erreur', { net, errs });
  console.log(bad ? 'ERRORS: ' + bad : '=== NO ERRORS ==='); await b.close(); process.exit(bad ? 1 : 0);
})();
