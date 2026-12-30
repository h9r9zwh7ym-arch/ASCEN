// 2.24.0 : anneau « Minutes » et son objectif réglable, un seul endroit par action pour choisir et modifier une séance,
// un seul éditeur (lignes qui se déplient), trophées sans 3D, plus de « Derniers records », « Tes exercices » en tuiles.
const path = require('path'), { chromium } = require('playwright'), APP = 'file://' + path.resolve(process.argv[2]), OUT = process.env.OUT_DIR || path.join(__dirname, 'out'); require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, timezoneId: 'Europe/Zurich' }), p = await c.newPage(), w = ms => p.waitForTimeout(ms); let bad = 0; p.setDefaultTimeout(8000);
  p.on('pageerror', e => { console.log('✗ ASSERT: erreur', e.message); bad++; }); const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ASSERT: ') + m + ' ' + JSON.stringify(x)); if (!c) bad++; };
  const part = async (n, f) => { try { await f(); } catch (e) { ok(false, n, String(e).split('\n')[0]); } await p.evaluate(() => { try { tplEdit = null; closeSheet(); } catch (e) {} }).catch(() => {}); await w(600); };
  const reqs = []; p.on('request', r => reqs.push(r.url()));
  await p.addInitScript(() => { if (localStorage.getItem('forge.v1')) return; const iso = k => { const d = new Date(); d.setDate(d.getDate() - k); return d.toLocaleDateString('sv'); }, wd = (new Date().getDay() + 6) % 7;
    const T = [['tp1', 'Haut du corps', ['dc_haltere', 'rowing_deux_halteres', 'pompes'], [wd]], ['tp2', 'Jambes', ['squat_gobelet', 'fentes_halteres'], []], ['tp3', 'Bras', ['curl_biceps', 'dc_haltere'], []]], ss = [];
    for (let k = 60, i = 0; k > 7; k -= 3, i++) { const t = T[i % 2]; ss.push({ id: 's' + k, date: iso(k), durationSec: 2400, name: t[1], tplId: t[0], exos: t[2].map(e => ({ exoId: e, sets: [1, 2, 3].map(() => ({ reps: 10, weight: e === 'pompes' ? null : 10 + ((60 - k) / 12 | 0) * 2, done: true })) })) }); }
    localStorage.setItem('forge.v1', JSON.stringify({ meta: { onboarded: true, lastBackup: iso(1) }, profile: {}, settings: { theme: 'light', trend: true }, goals: { daysPerWeek: 3 }, sessions: ss, templates: T.map(t => ({ id: t[0], n: t[1], days: t[3], exos: t[2].map(e => ({ exoId: e, sets: 3 })) })), equipment: { owned: { bodyweight: true, dumbbells: true, bench: true }, weights: { dumbbells: [6, 8, 10, 12, 14, 16, 18, 20] } } })); });
  await p.goto(APP); await p.waitForSelector('#splash', { state: 'detached', timeout: 15000 }); await w(1200);
  const txt = s => p.evaluate(s => { const e = document.querySelector(s); return e && e.innerText.replace(/\s+/g, ' ').trim(); }, s);

  await part('anneau', async () => {
    ok(/Minutes 0\/120/.test(await txt('.hm-m')) && !/Séries/.test(await txt('.hm-m')), 'accueil : minutes à la place des séries (3 séances × 40 min)', await txt('.hm-m'));
    await p.evaluate(() => ACT.openObjectif()); await w(600); const t0 = await txt('#objBody');
    await p.click('[data-a="stepTime"][data-d="1"]'); await p.click('[data-a="stepTime"][data-d="1"]'); await w(700); const t1 = await txt('#objBody'), g = await p.evaluate(() => S.goals.weekMinutes);
    ok(/Temps par semaine/.test(t0) && /2 h/.test(t0) && /2 h 30/.test(t1) && g === 150, 'objectif de temps réglable', [t0.slice(0, 60), g]);
    await p.evaluate(() => closeSheet()); await w(500); ok(/0\/150/.test(await txt('.hm-m')), 'l’accueil suit', await txt('.hm-m'));
    const n = await p.evaluate(() => { const s = JSON.parse(JSON.stringify(S)), f = v => { const d = JSON.parse(JSON.stringify(s)); d.goals.weekMinutes = v; return normalizeState(d).goals.weekMinutes; }; return [f('<b>'), f(-4), f(9999), f(90)]; }); ok(JSON.stringify(n) === '[null,30,900,90]' , 'sauvegarde : objectif vérifié', n);
    const m = await p.evaluate(() => { S.sessions.push({ id: 'x', date: todayISO(), durationSec: 2700, name: 'Test', exos: [{ exoId: 'pompes', sets: [{ reps: 10, done: true }] }] }); save(); changed(); const w = weekStats(), sc = ringWeek(w); const r = [w.min, w.minGoal, +sc.vf.b.toFixed(2)]; S.sessions.pop(); save(); changed(); return r; }); ok(m.join() === '45,150,0.3', 'l’anneau avance avec le temps', m);
    await p.evaluate(() => ACT.openWeek()); await w(600); const s = await txt('#overlay .wk-body'); ok(/Temps 0 min\/2 h 30/.test(s) && !/Séries/.test(s), '« Ma semaine »', s.slice(0, 160));
  });
  await part('choisir', async () => {
    const h = await p.evaluate(() => [...document.querySelectorAll('#v-today .hero button')].map(b => b.innerText.replace(/\s+/g, ' ').trim())); ok(h.filter(x => x === 'Changer').length === 1 && h.filter(x => x === 'Commencer').length === 1, 'carte : Changer, Commencer', h);
    await p.tap('.hero [data-a="openHero"]'); await w(700); const d = await p.evaluate(() => [...document.querySelectorAll('#overlay .btn')].map(b => b.innerText.trim())); ok(d.join() === 'Modifier', 'détail : une seule action, rien de répété', d);
    await p.evaluate(() => closeSheet()); await w(500); await p.tap('.hero [data-a="chooseSession"]'); await w(700);
    const l = await p.evaluate(() => [...document.querySelectorAll('#overlay .cs-row')].map(r => [r.querySelector('.t').innerText, r.getAttribute('aria-current')])); ok(l.slice(0, 3).map(x => x[0]).join() === 'Haut du corps,Jambes,Bras' && l[0][1] === 'true' && !l[1][1], 'toutes mes séances, celle du jour cochée', l);
    await p.screenshot({ path: OUT + '/v95_choisir.png' }); await p.tap('#overlay .cs-row[data-id="tp2"]'); await w(900); ok(await txt('.hero-title') === 'Jambes', 'un toucher et c’est la séance du jour', await txt('.hero-title'));
    await p.evaluate(() => ACT.loadTemplate({ id: 'tp1' })); await w(700);
  });
  const rows = () => p.evaluate(() => [...document.querySelectorAll('#overlay .te-list>.row')].map(r => r.querySelector('.t').innerText + ' | ' + r.querySelector('.s').innerText));
  await part('éditeur', async () => {
    await p.evaluate(() => ACT.openMyTpls()); await w(700); const l = await p.evaluate(() => ({ r: [...document.querySelectorAll('#overlay .tpl-row')].map(r => r.innerText.replace(/\s+/g, ' ')), b: [...document.querySelectorAll('#overlay .sheet-body button')].length, acc: document.querySelectorAll('#overlay .tpl-card2, #overlay .tc-actions').length }));
    ok(l.r.length === 3 && !l.acc && l.b <= 13, 'Mes séances : une ligne par séance', l); await p.screenshot({ path: OUT + '/v95_mes.png' });
    await p.tap('#overlay .tpl-row[data-id="tp1"]'); await w(700); const r0 = await rows(), hh = await p.evaluate(() => [...document.querySelectorAll('#overlay .te-list>.row')].map(r => r.offsetHeight)); ok(r0.length === 3 && Math.max(...hh) <= 78 && await p.evaluate(() => !document.querySelector('#overlay .pl-ctl')), 'éditeur : lignes courtes', [r0, hh]);
    await p.screenshot({ path: OUT + '/v95_editeur.png' }); await p.tap('#overlay .te-list>.row:nth-child(1) [data-a="planOpen"]'); await w(500); await p.evaluate(() => { document.querySelector('[data-a="tplEdSets"][data-d="1"]').click(); }); await w(300); await p.evaluate(() => { document.querySelector('[data-a="tplEdLoad"][data-d="1"]').click(); }); await w(500);
    const r1 = await rows(); ok(/4 séries, \d+ kg/.test(r1[0]), 'séries et charge dans la ligne', r1); await p.screenshot({ path: OUT + '/v95_ouvert.png' });
    await p.tap('#overlay .te-list>.row:nth-child(2) [data-a="planOpen"]'); await w(500); ok(await p.evaluate(() => document.querySelectorAll('#overlay .pl-ctl').length) === 1, 'une seule ligne ouverte', 1);
    const act = await p.evaluate(() => ['tplEdDuplicate', 'tplEdDelete'].map(a => document.querySelectorAll('#overlay [data-a="' + a + '"]').length)); ok(act.join() === '1,1', 'dupliquer et supprimer dans l’éditeur', act);
    await p.evaluate(() => ACT.tplEdSave()); await w(900); const t = await p.evaluate(() => [S.templates[0].exos[0], S.custom.exos[0], !!document.querySelector('#overlay .my-tpls')]); ok(t[0].sets === 4 && t[0].w > 0 && t[1].sets === 4 && t[2], 'enregistré, la séance du jour suit, retour à la liste', t);
  });
  await part('accueil', async () => {
    await p.tap('.hero [data-a="openHero"]'); await w(600); await p.evaluate(() => document.querySelector('#overlay .hs-act .btn').click()); await w(700); ok(await p.evaluate(() => !!document.querySelector('#tplEdBody') && !document.querySelector('.home.editing')), 'accueil : le même éditeur', 1);
    await p.evaluate(() => { document.querySelector('[data-a="planOpen"]').click(); }); await w(300); await p.evaluate(() => document.querySelector('[data-a="tplEdSets"][data-d="1"]').click()); await w(400); await p.evaluate(() => ACT.tplEdSave()); await w(700); const q = await txt('#overlay'); ok(/aujourd'hui seulement/i.test(q) && /prochaines fois/i.test(q), 'aujourd’hui seulement ou aussi les prochaines fois', q);
    await p.evaluate(() => [...document.querySelectorAll('#overlay button')].find(b => /seulement/.test(b.innerText)).click()); await w(700); const r = await p.evaluate(() => [S.custom.exos[0].sets, S.templates[0].exos[0].sets]); ok(r.join() === '5,4', 'seule la séance du jour change', r);
  });
  await part('trophées', async () => {
    await p.evaluate(() => ACT.openTrophies()); await w(1500); await p.screenshot({ path: OUT + '/v95_trophees.png' }); await p.evaluate(() => document.querySelector('.trophies-body [data-a="showMedal"]').click()); await w(1200); await p.screenshot({ path: OUT + '/v95_trophee.png' });
    const r = await p.evaluate(() => ({ canvas: document.querySelectorAll('canvas:not(.confetti)').length, svg: !!document.querySelector('.medal-modal .medal-svg'), t3: typeof T3D })); ok(!r.canvas && r.svg && r.t3 === 'undefined' && !reqs.some(u => /three/.test(u)), 'aucune 3D, aucun moteur chargé', r);
  });
  await part('progrès', async () => {
    await p.evaluate(() => switchTab('progress')); await w(900); ok(!/Derniers records/.test(await txt('#v-progress')), 'plus de « Derniers records »', 1); await p.evaluate(() => ACT.progressTab({ v: 'exos' })); await w(900);
    const f = () => p.evaluate(() => [...document.querySelectorAll('#v-progress .xt')].map(t => t.innerText.replace(/\s+/g, ' ').trim())); const a = await f(), chips = await p.evaluate(() => [...document.querySelectorAll('#v-progress .xt-chips button')].map(b => b.innerText)); ok(a.length === 5 && /18 kg/.test(a.find(x => /couché/.test(x))) && !a.some(x => /début|%/.test(x)), 'une tuile par exercice, la charge en grand', a); ok(chips.join() === 'Tous,Haut du corps,Jambes', 'tri par séance', chips);
    await p.screenshot({ path: OUT + '/v95_exos.png' }); await p.evaluate(() => [...document.querySelectorAll('#v-progress .xt-chips button')][2].click()); await w(500); const j = await f(); ok(j.length === 2 && /Squat|Fentes/.test(j[0]), 'une séance, ses exercices', j);
    for (const width of [390, 320]) { await p.setViewportSize({ width, height: 844 }); await w(400); const o = await p.evaluate(() => [...document.querySelectorAll('#v-progress .xt *')].filter(e => e.getBoundingClientRect().right > e.closest('.xt').getBoundingClientRect().right + 1).length + (document.documentElement.scrollWidth > innerWidth ? 1 : 0)); ok(!o, 'rien ne dépasse (' + width + ' px)', o); }
    await p.setViewportSize({ width: 390, height: 844 }); await p.evaluate(() => document.querySelector('#v-progress .xt').click()); await w(700); ok(!!(await txt('#overlay .ex-body')), 'une tuile ouvre l’exercice', 1);
  });
  console.log(bad ? 'ERRORS: ' + bad : '=== NO ERRORS ==='); await b.close(); process.exit(bad ? 1 : 0);
})();
