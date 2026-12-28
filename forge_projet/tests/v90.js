// 2.22.0 : le mouvement des anneaux (tête lumineuse, impact, ordre des fêtes) et plus de question après une série.
// node tests/v90.js dist/forge.html [film]   (film : captures successives dans OUT_DIR/v90)
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const OUT = path.join(process.env.OUT_DIR || path.join(__dirname, 'out'), 'v90'); fs.mkdirSync(OUT, { recursive: true });
const APP = 'file://' + path.resolve(process.argv[2]), FILM = process.argv[3] === 'film';
(async () => {
  const b = await chromium.launch(), wait = ms => new Promise(r => setTimeout(r, ms)); let bad = 0;
  const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ASSERT: ') + m + (c ? '' : ' : ' + JSON.stringify(x))); if (!c) bad++; };
  const seed = () => { if (localStorage.getItem('__v90')) return; localStorage.setItem('__v90', '1');
    const iso = k => { const d = new Date(); d.setDate(d.getDate() - k); return d.toLocaleDateString('sv'); };
    const ex = (exoId, n, reps) => ({ exoId, sets: Array.from({ length: n }, () => ({ reps, weight: 12, done: true })) }), S0 = k => ({ id: 's' + k, date: iso(k), durationSec: 2400, name: 'Haut', exos: [ex('dc_haltere', 3, 10), ex('rowing_deux_halteres', 2, 10)] });
    localStorage.setItem('forge.v1', JSON.stringify({ meta: { onboarded: true, lastBackup: iso(0), backupSessions: 9 }, profile: {}, settings: { theme: 'dark', deloadTips: false, flow: 'classic' }, sessions: [21, 18, 15, 12, 9].map(S0), goals: { daysPerWeek: 1, level: 'intermediaire' },
      templates: [{ id: 'A', n: 'Haut', days: [0, 1, 2, 3, 4, 5, 6], since: iso(30), exos: [{ exoId: 'dc_haltere', sets: 3 }, { exoId: 'rowing_deux_halteres', sets: 2 }] }], equipment: { owned: { bodyweight: true, dumbbells: true, bench: true }, weights: { dumbbells: [10, 12, 14] } } })); };
  const open = async o => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, ...o }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.addInitScript(seed); await p.goto(APP); await p.waitForSelector('#splash', { state: 'detached', timeout: 15000 }); await wait(1900);
    await p.evaluate(() => { window.__fx = []; const n = {}; new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(e => { if (!e.querySelectorAll) return; const t = Math.round(performance.now() - (window.__t0 || 0));
      const s = [...e.querySelectorAll('*'), e].map(x => x.getAttribute && x.getAttribute('class')).filter(c => /ring-(flash|wave|shock|burst)/.test(c || '')); if (s.length) window.__fx.push({ t, flash: s.filter(c => /flash/.test(c)).length, burst: s.some(c => /burst/.test(c)), wave: s.some(c => /wave/.test(c)) }); }))).observe(document.documentElement, { childList: true, subtree: true }); });
    await p.evaluate(() => document.querySelector('.hero-go').click()); await wait(1400); return p; };
  // valide la série et regarde ce qui se joue, image par image
  const valid = p => p.evaluate(async () => { window.__fx.length = 0; window.__t0 = performance.now(); document.querySelector('#focusRegion .validate').click(); let tips = 0, last = 0;
    while (performance.now() - window.__t0 < 1000) { await new Promise(requestAnimationFrame); const g = document.querySelector('#liveRing'); if (g && g.children[2].querySelector('circle')) { tips++; last = performance.now() - window.__t0; } }
    return { tips, last: Math.round(last), left: document.querySelector('#liveRing').children[2].childElementCount, fx: window.__fx.slice(), q: /Tu aurais pu|Comment c/.test(document.querySelector('#focusRegion').innerText), ef: document.querySelectorAll('.ef-opts button').length }; });
  const size = p => p.evaluate(() => Math.round(document.querySelector('#liveRing').getBoundingClientRect().width)), skip = async p => { await p.evaluate(() => document.querySelector('.sx-skip').click()); await wait(800); };
  const film = async (p, n, ts) => { if (!FILM) return; await p.evaluate(() => { document.querySelector('#focusRegion .validate').click(); }); const t0 = Date.now(); for (const t of ts) { await wait(Math.max(0, t - (Date.now() - t0))); await p.screenshot({ path: `${OUT}/${n}_${String(t).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 70 }); } };

  const p = await open(), R0 = await size(p); await p.evaluate(() => { S.draft.exos[0].sets.forEach(s => { s.reps = 9; s.weight = 12; }); }); const a = await valid(p); await wait(700); const R1 = await size(p);
  ok(a.tips > 5 && a.left === 0, 'une tête lumineuse mène l\'arc, puis s\'éteint', a);
  ok(a.fx.length === 1 && a.fx[0].flash === 1 && a.fx[0].wave && !a.fx[0].burst && a.fx[0].t >= 330 && a.fx[0].t < 650, 'série : un seul impact, sur son segment, à l\'arrivée', a.fx);
  ok(!a.q && !a.ef, 'au repos : plus aucune question', a);
  ok(Math.abs(R0 - R1) <= 1, 'l\'anneau garde sa taille entre la série et le repos', [R0, R1]);
  if (FILM) await p.screenshot({ path: OUT + '/repos.png' });
  await skip(p); await valid(p); await skip(p); const c = await valid(p);
  ok(c.fx.length === 1 && c.fx[0].flash === 3 && !c.fx[0].burst, 'exercice fini : ses trois segments s\'allument l\'un après l\'autre', c.fx);
  await skip(p); await p.evaluate(() => { S.draft.exos[1].sets[0].reps = 30; S.draft.exos[1].sets[0].weight = 14; }); const r = await valid(p);
  ok(r.fx.some(x => x.burst) && r.fx.some(x => x.flash === 1), 'record : l\'impact et la grande fête', r.fx);
  await skip(p); const z = await valid(p);
  ok(z.fx.some(x => x.burst) && z.fx.some(x => x.flash === 3), 'dernière série : l\'anneau de la séance se ferme en fête', z.fx);
  await p.evaluate(() => { window.__fx.length = 0; }); if (FILM) { for (let i = 0; i < 9; i++) { await p.screenshot({ path: `${OUT}/fin_${i}.jpg`, type: 'jpeg', quality: 70 }); await wait(230); } } else await wait(3800);
  const e = await p.evaluate(() => ({ cel: !!document.querySelector('.cel-page'), fx: window.__fx }));
  ok(e.cel && e.fx.length >= 2 && e.fx.some(x => x.burst), 'fin de séance : le jour rejoint la semaine, la semaine bouclée est fêtée', e);
  ok(!p.errs.length, 'aucune erreur', p.errs); await p.context().close();

  const q = await open({ reducedMotion: 'reduce' }), m = await valid(q);
  ok(!m.tips && !m.fx.length && !q.errs.length, 'mouvement réduit : ni tête lumineuse, ni impact', m); await q.context().close();
  if (FILM) { const f = await open(); await film(f, 'serie', [40, 130, 220, 310, 380, 450, 560, 700, 900]); await f.context().close(); }
  console.log(bad ? 'ERRORS: ' + bad : '=== NO ERRORS ==='); await b.close(); process.exit(bad ? 1 : 0);
})();
