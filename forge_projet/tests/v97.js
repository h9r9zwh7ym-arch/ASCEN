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
  // 2.26.0 : une priorité demande 5 séries, les autres muscles 2, ceux à éviter rien (la séance du jour : 4 séries de pecs et de biceps)
  r = await mus({ pect: 'prioriser', mollets: 'eviter' }); const need = await r.p.evaluate(() => Object.fromEntries(weekStats().mine.map(z => [z.id, z.need])));
  ok(need.pect === 5 && need.dos === 2 && !('mollets' in need) && r.goal === 9, '5 séries pour une priorité, 2 pour les autres, sans ceux à éviter', need);
  const cnt = await r.p.evaluate(() => weekStats().mine.filter(z => z.sets >= z.need).map(z => z.id)); ok(!cnt.includes('pect') && cnt.includes('biceps') && cnt.includes('triceps') && r.mus === cnt.length, 'quatre séries : pas assez pour une priorité, assez pour les autres', cnt);
  await r.p.evaluate(() => ACT.openWeek()); await wait(700); const w = await r.p.evaluate(() => ({ n: document.querySelectorAll('.wm').length, first: document.querySelector('.wm').innerText, segs: document.querySelector('.wm').getAttribute('aria-label'), t: document.querySelector('.wk-body').innerText }));
  ok(w.n === 9 && /Pecs/.test(w.first) && /4 séries sur 5/.test(w.segs) && /5 séries pour tes priorités, 2 pour les autres/.test(w.t), 'Ma semaine : les priorités d\'abord, avec leur objectif', w); await shot(r.p, 'semaine');
  await r.p.evaluate(() => { const e = id => ({ exoId: id, sets: Array.from({ length: 6 }, () => ({ reps: 10, weight: 12, done: true })) }), s = S.sessions[S.sessions.length - 1]; s.exos = []; const seen = new Set(); VOL_GROUPS.forEach(([m]) => { if (m === 'mollets') return; const d = EXOS.find(x => x.muscles[0] === m && !isStretch(x)); s.exos.push(e(d.id)); if (m === 'pect' || m === 'abdos') s.exos.push(e(d.id)); }); changed(); });
  const full = await r.p.evaluate(() => { const s = weekStats(); return [s.mus, s.musGoal, ringWeek(s).mf.b]; }); ok(full.join() === '9,9,1', 'tout fait sauf les mollets à éviter : l\'anneau est fermé', full);
  await r.p.evaluate(() => { closeSheet(); switchTab('progress'); ACT.progressTab({ v: 'muscles' }); }); await wait(700);
  const mm = await r.p.evaluate(() => ({ v: document.querySelector('#v-progress .pg-v').textContent, n: document.querySelectorAll('.wv-row').length })); ok(mm.v === '9/9' && mm.n === 10, 'carte du corps : même chiffre, tous les muscles listés', mm); await shot(r.p, 'carte');
  ok(!r.p.errs.length, 'aucune erreur', r.p.errs); await r.p.context().close();

  // 2. les séances créées par l'app
  const p = await open(), offers = () => p.evaluate(() => { ACT.chooseSession(); const t = document.querySelector('#overlay .cs-body').innerText; closeSheet(); return t; });
  const a0 = await offers(); ok(/Laisse l'app choisir/.test(a0) && /express/.test(a0) && /sur mesure/.test(a0), 'au départ, l\'app propose', a0); await wait(500);
  await p.evaluate(() => { ACT.todayMode({ v: 'proposal' }); switchTab('profil'); }); await wait(500);
  await p.click('[data-a="openMyTpls"]'); await wait(700); const row = await p.$('.my-tpls [data-a="toggleAppPicks"]'); ok(!!row, 'l\'interrupteur est dans Profil, Mes séances'); const opt = () => p.evaluate(() => ({ n: document.querySelectorAll('#appOpts .row').length, h: document.querySelector('#appOpts').offsetHeight })); const o1 = await opt(); if (row) { await row.click(); await wait(600); const o2 = await opt(); await row.click(); await wait(600); const o3 = await opt(); await p.click('#appOpts [data-a="setSessionLength"][data-v="long"]'); const len = await p.evaluate(() => S.goals.sessionLength + document.querySelector('#appOpts [data-a="stepExoCount"]+span').textContent); ok(o1.n === 2 && !o2.n && !o2.h && o3.n === 2 && o3.h > 80 && len === 'long8', 'durée et nombre d\'exercices suivent l\'interrupteur', [o1, o2, o3, len]); }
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
