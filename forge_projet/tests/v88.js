// Généré pour le dépôt : dossiers de sortie et navigateur configurables (voir tests/README.md)
const OUT_ROOT = process.env.OUT_DIR || require('path').join(__dirname, 'out'); require('fs').mkdirSync(OUT_ROOT, { recursive: true });
// 2.20.0 : les pages qu'on ouvre depuis Progrès, en mots simples et dans le même style. Tes exercices (au début → maintenant),
// la page d'un exercice (record, courbe à parcourir), le détail d'une séance (séries regroupées), Muscles, Statistiques.
// Parties au choix : node tests/v88.js dist/forge.html mots,exercices,exercice,detail,muscles,stats,taille
const __pw = require('playwright'); const path = require('path'); const fs = require('fs');
const OUT = path.join(OUT_ROOT, 'v88'); fs.mkdirSync(OUT, { recursive: true });
const APP = 'file://' + path.resolve(process.argv[2]), ONLY = (process.argv[3] || '').split(',').filter(Boolean);
(async () => {
  const wk = process.env.ENGINE === 'webkit';
  const browser = await (wk ? __pw.webkit.launch() : __pw.chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }));
  const errors = []; const fail = m => errors.push('ASSERT: ' + m);
  const log = (...a) => console.log(`[${wk ? 'webkit' : 'chromium'}]`, ...a);
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // jeudi 24 décembre 2026 à midi ; weeks semaines d'historique (3 séances chacune), charges qui montent ; une séance cette semaine
  const seed = o => {
    const R = Date, off = R.parse('2026-12-24T12:00:00') - R.now();
    window.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
    if (localStorage.getItem('__v88')) return; localStorage.setItem('__v88', '1');
    const W = o.weeks ?? 17, iso = k => new R(2026, 11, 21 + k).toLocaleDateString('sv'), ss = [];
    const ex = (exoId, n, reps, weight, pr) => ({ exoId, sets: Array.from({ length: n }, (_, i) => Object.assign({ reps, weight, done: true }, pr && !i ? { pr: true } : {})) });
    const S0 = (id, date, w, pr) => ({ id, date, durationSec: 2700, name: 'Haut du corps', exos: [ex('dc_haltere', 5, 10, 10 + 2 * Math.floor(w / 4), pr), ex('rowing_deux_halteres', 5, 10, 10 + 2 * Math.floor(w / 5)), ex('squat_gobelet', 5, 10, 12 + 2 * Math.floor(w / 6))] });
    for (let w = W; w >= 1; w--) for (const j of [0, 3, 5]) ss.push(S0(`p${w}${j}`, iso(j - 7 * w), W - w, (W - w) % 4 === 0 && j === 0));
    if (o.thisWeek !== false) ss.push(S0('lundi', iso(0), W, false));
    const e = (exoId, sets) => ({ exoId, sets }), T = [{ id: 'A', n: 'Haut du corps', days: [0], since: '2026-10-01', exos: [e('dc_haltere', 5), e('rowing_deux_halteres', 5)] }, { id: 'B', n: 'Bas du corps', days: [3], since: '2026-10-01', exos: [e('squat_gobelet', 5)] }];
    localStorage.setItem('forge.v1', JSON.stringify(Object.assign({ meta: { onboarded: true, lastBackup: '2026-12-23', recapSeen: '2026-11', backupSessions: ss.length }, profile: {}, settings: Object.assign({ name: 'Camille', theme: 'light', deloadTips: false }, o.settings),
      sessions: ss, templates: T, goals: { daysPerWeek: 3, level: 'intermediaire' }, equipment: { owned: { bodyweight: true, dumbbells: true, bench: true }, weights: { dumbbells: [8, 10, 12, 14, 16, 18, 20, 22] } } }, o.more))); };
  const open = async (o, view) => {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, timezoneId: 'Europe/Zurich', hasTouch: wk, isMobile: wk }, view || {}));
    const page = await ctx.newPage(); page.on('pageerror', e => errors.push(`PAGEERROR (${JSON.stringify(o)}): ` + e.message));
    await page.addInitScript(seed, o); await page.goto(APP); await page.waitForSelector('#splash', { state: 'detached', timeout: 15000 }); await wait(500);
    page.shot = n => page.screenshot({ path: `${OUT}/${wk ? 'wk_' : ''}${n}.png` }); return page;
  };
  const tab = async (p, id) => { await p.evaluate(id => switchTab(id), id); await wait(1300); };
  const act = (p, sel) => p.evaluate(s => { const b = document.querySelector(s); if (!b) throw new Error('introuvable : ' + s); b.click(); }, sel);
  const V = '#v-progress ', SHEET = '#overlay .sheet';
  const read = (p, sel) => p.evaluate(s => [...document.querySelectorAll(s)].map(e => e.innerText.replace(/\s+/g, ' ').trim()), sel);

  // ---------- 1. les mots : rien qui demande une explication, peu de texte, pas de carte dans une carte ----------
  const PAGES = [['exos', `switchTab('progress'); ACT.progressTab({ v: 'exos', instant: true })`, 65, V + '.content'], ['muscles', `switchTab('progress'); ACT.progressTab({ v: 'muscles', instant: true })`, 55, V + '.content'],
    ['stats', `switchTab('progress'); ACT.progressTab({ v: 'stats', instant: true })`, 65, V + '.content'], ['detail', `ACT.openSessionDetail({ id: 'lundi' })`, 60, SHEET], ['exercice', `ACT.openExoChart({ id: 'dc_haltere' })`, 85, SHEET]];
  const JARGON = /désentraînement|surcharge|stimulus|1\s?RM|tonnage|sous le seuil|zone de progrès|indice|calibrage|productif|estimé/i;
  const mots = async () => {
    for (const [n, js, max, root] of PAGES) { const p = await open({ settings: { theme: 'dark' } }); await p.evaluate(js); await wait(1300); await p.shot('mots_' + n);
      const r = await p.evaluate(s => { const e = document.querySelector(s), t = e.innerText; return { n: t.split(/\s+/).filter(Boolean).length, t, cards: e.querySelectorAll('.chart-card').length }; }, root);
      const j = r.t.match(JARGON); log(n, r.n, 'mots', j ? 'jargon : ' + j[0] : ''); if (j) fail(`${n} : le mot « ${j[0] } »`); if (r.n > max) fail(`${n} : ${r.n} mots, ${max} au plus`); if (r.cards) fail(`${n} : encore des cartes`); await p.context().close(); }
  };

  // ---------- 2. Tes exercices ----------
  const exercices = async () => {
    const p = await open({}); await tab(p, 'progress'); await act(p, V + '.pg-zones'); await wait(800);
    const r = { h1: await read(p, V + 'h1'), h2: await read(p, V + 'h2'), rows: await read(p, V + '.ex-row') }; log('Exercices :', JSON.stringify(r));
    if (r.h1[0] !== 'Tes exercices') fail('« Où tu progresses » ouvre Tes exercices');
    if (r.rows.length !== 3 || new Set(r.rows).size !== 3) fail('chaque exercice une seule fois');
    if (!r.rows.some(t => /Au début 10 × 10 kg 10 × 18 kg \+8 kg$/.test(t))) fail('au début, maintenant, et la différence en kilos');
    if (!r.h2.every(t => /^\S.* \+\d+ ?%$/.test(t))) fail('rangés par zone, avec le même gain que sur Progrès');
    await act(p, V + '.ex-row'); await wait(700); if (!(await p.$(SHEET + ' .ex-hero'))) fail('un exercice ouvre sa page');
    await p.evaluate(() => { closeSheet(); S.settings.thenNow = false; save(); renderView('progress'); }); await wait(400);
    const off = await read(p, V + '.ex-row'); if (off.length !== 3 || off.some(t => /Au début|\+8/.test(t))) fail('réglage « Avant et maintenant » coupé : plus de comparaison');
    // poids du corps, minuté, une seule séance ; un exercice inconnu ne casse rien
    await p.evaluate(() => { S.settings.thenNow = true; const mk = (id, k, exos) => ({ id, date: addDaysISO(todayISO(), -k), exos }), st = (reps, n) => Array.from({ length: n }, () => ({ reps, done: true }));
      S.sessions = [mk('a', 20, [{ exoId: 'pompes', sets: st(8, 3) }, { exoId: 'planche', sets: st(30, 2) }, { exoId: 'disparu', sets: st(3, 1) }]), mk('b', 2, [{ exoId: 'pompes', sets: st(12, 3) }, { exoId: 'planche', sets: st(45, 2) }, { exoId: 'squat_gobelet', sets: st(9, 1) }])]; sessionTouched(); save(); renderView('progress'); }); await wait(400);
    const bw = await read(p, V + '.ex-row'); log('Sans charge :', JSON.stringify(bw));
    if (bw.length !== 3 || !bw.some(t => /Au début 8 rép\. 12 rép\. \+4 rép\.$/.test(t)) || !bw.some(t => /Au début 30 s 45 s \+15 s$/.test(t)) || bw.some(t => /NaN|undefined/.test(t))) fail('poids du corps et temps : en répétitions et en secondes');
    await p.context().close();
  };

  // ---------- 3. la page d'un exercice ----------
  const exercice = async () => {
    const p = await open({}); await p.evaluate(() => ACT.openExoChart({ id: 'dc_haltere' })); await wait(900); await p.shot('exercice');
    const v = () => read(p, SHEET + ' .ex-hero .pg-v,' + SHEET + ' .ex-hero .pg-leg'), a = await v(), next = await read(p, SHEET + ' .ex-next'), last = await read(p, SHEET + ' .ex-last .row'); log('Exercice :', JSON.stringify([a, next, last.slice(0, 2)]));
    if (!/^18 kg$/.test(a[0]) || !/^ton record : 10 rép\., le \d+ \S+$/.test(a[1])) fail('le record en grand, en kilos soulevés');
    if (!/^Prochaine fois/.test(next[0] || '')) fail('la prochaine cible en une ligne');
    if (last.length < 3 || last.length > 6 || !/5 séries de 10 rép\. 18 kg$/.test(last[0])) fail('les dernières séances : une ligne chacune, séries regroupées');
    const b = await p.evaluate(() => { const r = document.querySelector('#overlay .pg-curve').getBoundingClientRect(); return [r.left + 21, r.top + 60]; });
    await p.mouse.move(b[0], b[1]); await p.mouse.down(); await wait(80); const c = await v(); await p.mouse.up(); await wait(80); const d = await v();
    log('Doigt :', JSON.stringify([c, d])); if (c[0] !== '10 kg' || !/^10 rép\., le 24 août/.test(c[1])) fail('le doigt lit la première séance'); if (d.join() !== a.join()) fail('levé, le record revient');
    // une seule séance : pas de courbe vide
    await p.evaluate(() => { closeSheet(); S.sessions = S.sessions.slice(-1); sessionTouched(); save(); }); await wait(500); await p.evaluate(() => ACT.openExoChart({ id: 'dc_haltere' })); await wait(700);
    if (await p.$(SHEET + ' .pg-curve')) fail('une seule séance : pas de courbe'); await p.context().close();
  };

  // ---------- 4. le détail d'une séance ----------
  const detail = async () => {
    const p = await open({}); await p.evaluate(() => { const s = S.sessions[S.sessions.length - 1]; s.exos[0].sets = [[10, 16], [10, 16], [10, 16], [9, 20, true], [8, 20]].map(([reps, weight, pr]) => Object.assign({ reps, weight, done: true }, pr ? { pr } : {})); sessionTouched(); save(); ACT.openSessionDetail({ id: 'lundi' }); }); await wait(800); await p.shot('detail');
    const r = { nums: await read(p, SHEET + ' .dt-nums > *'), ex: await read(p, SHEET + ' .dt-ex'), btn: await read(p, SHEET + ' .btn') }; log('Détail :', JSON.stringify(r));
    if (r.nums.length !== 3 || !/^45 min/.test(r.nums[0]) || !/^15 séries/.test(r.nums[1])) fail('durée, séries, kilos');
    if (!/Record 3 séries de 10 rép\. 16 kg 9 et 8 rép\. 20 kg$/.test(r.ex[0]) || !/5 séries de 10 rép\. \d+ kg$/.test(r.ex[1])) fail('les séries regroupées par charge');
    if (r.btn.length !== 1 || r.btn[0] !== 'Refaire cette séance') fail('un seul bouton');
    await act(p, SHEET + ' [data-a="detailMore"]'); await wait(500); const m = await read(p, '.as-btn'); log('•••', m.join(' | '));
    if (m[0] !== 'Modifier' || !m.includes('Supprimer') || m[m.length - 1] !== 'Annuler') fail('le reste derrière •••');
    await p.evaluate(() => [...document.querySelectorAll('.as-btn')].find(b => b.innerText === 'Annuler').click()); await wait(500); if (!(await p.$(SHEET + ' .dt-nums'))) fail('Annuler revient au détail');
    await act(p, SHEET + ' [data-a="detailMore"]'); await wait(500); await act(p, '.as-btn'); await wait(600); if (!(await p.$('.he-exo'))) fail('Modifier ouvre la modification'); await p.context().close();
  };

  // ---------- 5. Muscles : les mêmes chiffres que l'anneau ----------
  const muscles = async () => {
    const p = await open({}); await p.evaluate(() => { switchTab('progress'); ACT.progressTab({ v: 'muscles', instant: true }); }); await wait(1300); await p.shot('muscles');
    const r = await p.evaluate(() => { const v = document.querySelector('#v-progress'), bar = v.querySelector('.wv-row.ok i'), t = document.createElement('i'); t.style.color = 'var(--c3)'; document.body.append(t); const c3 = getComputedStyle(t).color; t.remove();
      return { val: v.querySelector('.pg-v').innerText.trim(), leg: v.querySelector('.pg-leg').innerText.trim(), mus: weekStats().mus, ok: v.querySelectorAll('.wv-row.ok').length, rows: v.querySelectorAll('.wv-row').length, bar: getComputedStyle(bar).backgroundColor, z: getComputedStyle(v.querySelector('.mm-z.on')).fill, c3 }; }); log('Muscles :', JSON.stringify(r));
    if (!r.val.startsWith(String(r.mus)) || r.ok !== r.mus || r.rows !== 10) fail('autant de muscles que dans l\'anneau'); if (r.bar !== r.c3 || r.z !== r.c3) fail('la couleur de l\'anneau Muscles'); await p.context().close();
  };

  // ---------- 6. Statistiques ----------
  const stats = async () => {
    const p = await open({}); await p.evaluate(() => { switchTab('progress'); ACT.progressTab({ v: 'stats', instant: true }); }); await wait(900); await p.shot('stats');
    const r = { k: await read(p, V + '.hist-kpi'), nums: await read(p, V + '.dt-nums > *'), seg: await read(p, V + '.seg button'), hab: (await read(p, V + '.habits .row')).length }; log('Stats :', JSON.stringify(r));
    if (!/^52 séances depuis le 24 août$/.test(r.k[0]) || r.nums.length !== 3) fail('le total, puis temps, séries et kilos'); if (r.seg.join('|') !== '3 mois|1 an|Tout' || r.hab > 3) fail('trois périodes, trois habitudes');
    await act(p, V + '[data-v="3m"]'); await wait(1200); const k = await read(p, V + '.hist-kpi'); if (!/^\d+ séances sur 3 mois$/.test(k[0]) || k[0] === r.k[0]) fail('la période change le total'); await p.context().close();
  };

  // ---------- 7. petits écrans, clair et sombre : rien ne dépasse, cibles de 44 px, textes lisibles ----------
  const taille = async () => {
    for (const [w, theme] of [[320, 'light'], [390, 'dark'], [844, 'light']]) for (const [n, js, , root] of PAGES) { const p = await open({ settings: { theme } }, { viewport: { width: w, height: w === 844 ? 390 : 700 } }); await p.evaluate(js); await wait(1300); if (w === 320) await p.shot('petit_' + n);
      const r = await p.evaluate(s => { const e = document.querySelector(s), W = innerWidth, out = [], small = [], low = [];
        const L = c => { const v = c.match(/[\d.]+/g).map(Number).slice(0, 3).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
        const bg = x => { for (; x; x = x.parentElement) { const c = getComputedStyle(x).backgroundColor; if (/^rgb\(/.test(c)) return c; } return 'rgb(255, 255, 255)'; };
        e.querySelectorAll('*').forEach(x => { const b = x.getBoundingClientRect(); if (!b.width || x.closest('svg')) return; if (b.right > W + 1 || b.left < -1) out.push(x.className); if (x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).overflow === 'hidden' && x.innerText) out.push('coupé ' + x.className);
          if (x.matches('button.row,.btn,.lnk') && b.height < 43.5) small.push(x.className + Math.round(b.height));
          if (x.matches('.icon-btn')) for (const d of [-21, 21]) { const h = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2 + d); if (!h || h.closest('button') !== x) small.push(x.className + ' ' + d); }
          if ([...x.childNodes].some(k => k.nodeType === 3 && k.data.trim())) { const a = L(getComputedStyle(x).color), c = L(bg(x)), k = (Math.max(a, c) + .05) / (Math.min(a, c) + .05); if (k < 4.4 && /^rgb\(/.test(getComputedStyle(x).color)) low.push(x.className + ' ' + k.toFixed(1)); } }); return { out: [...new Set(out)], small: [...new Set(small)], low: [...new Set(low)] }; }, root);
      if (r.out.length || r.small.length || r.low.length) fail(`${n} en ${w} ${theme} : ${JSON.stringify(r)}`); await p.context().close(); }
  };

  const parts = { mots, exercices, exercice, detail, muscles, stats, taille };
  for (const [n, f] of Object.entries(parts)) if (!ONLY.length || ONLY.includes(n)) { try { await f(); } catch (e) { fail(`${n} : ${e.message.split('\n')[0]}`); } }
  await browser.close();
  errors.forEach(e => log(e)); log(errors.length ? 'ERRORS: ' + errors.length : '=== NO ERRORS ===');
  process.exit(errors.length ? 1 : 0);
})();
