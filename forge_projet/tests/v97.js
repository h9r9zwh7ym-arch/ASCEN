// 2.25.0 : séances de l'app désactivables partout, anneau Muscles selon tes priorités, part de l'exercice en cours sur l'anneau.
// node tests/v97.js dist/forge.html
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const OUT = path.join(process.env.OUT_DIR || path.join(__dirname, 'out'), 'v97'); fs.mkdirSync(OUT, { recursive: true });
const APP = 'file://' + path.resolve(process.argv[2]);
(async () => {
  const b = await chromium.launch(), wait = ms => new Promise(r => setTimeout(r, ms)); let bad = 0;
  const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ASSERT: ') + m + (c ? '' : ' : ' + JSON.stringify(x))); if (!c) bad++; };
  const seed = o => { if (localStorage.getItem('__v97')) return; localStorage.setItem('__v97', '1');
    const iso = k => { const d = new Date(); d.setDate(d.getDate() - k); return d.toLocaleDateString('sv'); };
    const ex = (exoId, n) => ({ exoId, sets: Array.from({ length: n }, () => ({ reps: 10, weight: 12, done: true })) }), S0 = k => ({ id: 's' + k, date: iso(k), durationSec: 2400, name: 'Haut', exos: [ex('dc_haltere', 4), ex('curl_biceps', 4)] });
    localStorage.setItem('forge.v1', JSON.stringify({ meta: { onboarded: true, lastBackup: iso(0), backupSessions: 9 }, profile: {}, settings: { theme: o.theme || 'light', deloadTips: false, flow: o.flow || 'classic', liveDark: false }, sessions: [15, 0].map(S0), goals: { daysPerWeek: 3, level: 'intermediaire', emphasis: o.emphasis || {} },
      templates: [{ id: 'A', n: 'Haut', days: [], since: iso(30), exos: [{ exoId: 'dc_haltere', sets: 3 }, { exoId: 'curl_biceps', sets: 3 }, { exoId: 'planche', sets: 2 }] }], equipment: { owned: { bodyweight: true, dumbbells: true, bench: true }, weights: { dumbbells: [10, 12, 14] } } })); };
  const open = async (o = {}) => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.addInitScript(seed, o); await p.goto(APP); await p.waitForSelector('#splash', { state: 'detached', timeout: 15000 }); await wait(1200); return p; };
  const shot = (p, n) => p.screenshot({ path: `${OUT}/${n}.png` });

  // 1. l'anneau Muscles
  const mus = async emphasis => { const p = await open({ emphasis }), r = await p.evaluate(() => { const s = weekStats(), m = ringWeek(s).mf; return { mus: s.mus, goal: s.musGoal, full: +(m.b).toFixed(3), home: [...document.querySelectorAll('#v-today .hm-f b')].pop().textContent, aria: document.querySelector('.hm-week').getAttribute('aria-label') }; }); r.p = p; return r; };
  let r = await mus({}); ok(r.goal === 10 && r.full < 1, 'sans priorité : les dix muscles', [r.mus, r.goal]); await r.p.context().close();
  r = await mus({ mollets: 'eviter', abdos: 'eviter' }); ok(r.goal === 8, 'un muscle à éviter ne compte plus', [r.mus, r.goal]); await r.p.context().close();
  r = await mus({ pect: 'prioriser', biceps: 'prioriser', mollets: 'eviter' });
  ok(r.mus === 2 && r.goal === 2 && r.full === 1 && r.home === '2/2' && /2 muscles sur 2/.test(r.aria), 'priorités toutes travaillées : l\'anneau est fermé', { ...r, p: 0 });
  await r.p.evaluate(() => ACT.openWeek()); await wait(700); const w = await r.p.evaluate(() => ({ n: document.querySelectorAll('.wm').length, t: document.querySelector('.wk-body').innerText }));
  ok(w.n === 2 && /2\s*\/2/.test(w.t) && /prioritaires/.test(w.t), 'Ma semaine : seulement ces muscles', w); await shot(r.p, 'semaine');
  await r.p.evaluate(() => { closeSheet(); switchTab('progress'); ACT.progressTab({ v: 'muscles' }); }); await wait(700);
  const mm = await r.p.evaluate(() => ({ v: document.querySelector('#v-progress .pg-v').textContent, n: document.querySelectorAll('.wv-row').length })); ok(mm.v === '2/2' && mm.n === 10, 'carte du corps : même chiffre, tous les muscles listés', mm);
  ok(!r.p.errs.length, 'aucune erreur', r.p.errs); await r.p.context().close();
  r = await mus({ avantbras: 'prioriser' }); ok(r.goal === 10, 'seulement un muscle que l\'anneau ne suit pas : les dix restent', r.goal); await r.p.context().close();

  // 2. les séances créées par l'app
  const p = await open(), offers = () => p.evaluate(() => { ACT.chooseSession(); const t = document.querySelector('#overlay .cs-body').innerText; closeSheet(); return t; });
  const a0 = await offers(); ok(/Laisse l'app choisir/.test(a0) && /express/.test(a0) && /sur mesure/.test(a0), 'au départ, l\'app propose', a0); await wait(500);
  await p.evaluate(() => { ACT.todayMode({ v: 'proposal' }); switchTab('profil'); }); await wait(500);
  await p.click('[data-a="openMyTpls"]'); await wait(700); const row = await p.$('.my-tpls [data-a="toggleAppPicks"]'); ok(!!row, 'l\'interrupteur est dans Profil, Mes séances');
  if (row) { await row.click(); await wait(400); } ok(!(await p.$('.my-tpls [data-a="weekWizard"]')), 'le programme automatique disparaît aussitôt'); await shot(p, 'mes_seances');
  await p.evaluate(() => { closeSheet(); switchTab('today'); }); await wait(600);
  const a1 = await offers(); await wait(500); ok(!/Laisse|express|sur mesure|Autre proposition/.test(a1) && /Haut/.test(a1) && /Composer/.test(a1), 'désactivées : seulement tes séances', a1);
  const h = await p.evaluate(() => ({ mode: homeMode(), hero: document.querySelector('.hero').className })); ok(h.mode === 'custom' && !/proposal/.test(h.hero), 'l\'accueil ne montre plus de séance de l\'app', h);
  await p.evaluate(() => ACT.chooseSession()); await wait(600); await shot(p, 'choisir'); ok(!p.errs.length, 'aucune erreur', p.errs); await p.context().close();

  // 3. la part de l'exercice en cours
  for (const flow of ['classic', 'circuit']) {
    const q = await open({ flow, theme: flow === 'circuit' ? 'light' : 'dark' }); await q.evaluate(() => ACT.startTemplate({ id: 'A' })); await wait(1800);
    const sc = () => q.evaluate(() => { const c = liveRing.cur, f = x => x ? [x.a, x.b].map(v => +v.toFixed(3)) : null; return { hs: f(c.hs), hv: f(c.hv), n: liveCounts(S.draft).total, below: (() => { const g = document.querySelector('#liveRing').children[1], i = [...g.children].map(e => e.dataset.k); return i.indexOf('hs') < i.findIndex(k => /f$/.test(k)); })() }; });
    let s = await sc(), n = flow === 'circuit' ? 1 : 3;
    ok(s.hs && s.hs[0] === 0 && Math.abs(s.hs[1] - n / s.n) < .003 && s.hv && s.below, flow + ' : la part à venir part du début', s); await shot(q, flow + '_0');
    await q.evaluate(() => document.querySelector('#focusRegion .validate').click()); await wait(500); s = await sc(); ok(!s.hs || !s.hv, flow + ' : elle s\'efface pendant la validation', s);
    await wait(2600); await shot(q, flow + '_repos'); await q.evaluate(() => { const k = document.querySelector('.sx-skip'); if (k) k.click(); }); await wait(1200); s = await sc();
    ok(s.hs && Math.abs(s.hs[0] - 1 / s.n) < .003 && Math.abs(s.hs[1] - (flow === 'circuit' ? 2 : 3) / s.n) < .003, flow + ' : elle suit la série faite', s); await shot(q, flow + '_1');
    ok(!q.errs.length, 'aucune erreur', q.errs); await q.context().close();
  }
  console.log(bad ? 'ERRORS: ' + bad : '=== NO ERRORS ==='); await b.close(); process.exit(bad ? 1 : 0);
})();
