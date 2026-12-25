// Généré pour le dépôt : dossiers de sortie et navigateur configurables (voir tests/README.md)
const OUT_ROOT = process.env.OUT_DIR || require('path').join(__dirname, 'out'); require('fs').mkdirSync(OUT_ROOT, { recursive: true });
// 2.17.0 : la séance (l'anneau du jour, le chiffre au centre, la validation, le repos, l'exercice tenu, l'échauffement)
// et l'écran de fin (l'anneau rejoint la semaine, gains et records, une seule action).
// Parties au choix : node tests/v85.js dist/forge.html anneau,serie,repos,tenu,menu,fin,passages
const __pw = require('playwright'); const path = require('path'); const fs = require('fs');
const OUT = path.join(OUT_ROOT, 'v85'); fs.mkdirSync(OUT, { recursive: true });
const APP = 'file://' + path.resolve(process.argv[2]), ONLY = (process.argv[3] || '').split(',').filter(Boolean);
(async () => {
  const wk = process.env.ENGINE === 'webkit';
  const browser = await (wk ? __pw.webkit.launch() : __pw.chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }));
  const errors = []; const fail = m => errors.push('ASSERT: ' + m);
  const log = (...a) => console.log(`[${wk ? 'webkit' : 'chromium'}]`, ...a);
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // un jeudi à midi, l'horloge avance ; lundi : une séance de 17 séries ; jeudi 10 séries (squat, rowing, pompes, planche) et samedi 17 prévues
  const seed = o => {
    const R = Date, off = R.parse('2026-12-24T12:00:00') - R.now();
    window.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
    if (localStorage.getItem('__v85')) return; localStorage.setItem('__v85', '1');
    const ex = (exoId, n) => ({ exoId, sets: Array.from({ length: n }, () => ({ reps: 10, weight: 12, done: true })) });
    const S0 = (id, date, name, n, more) => Object.assign({ id, date, durationSec: 2400, name, exos: [ex('dc_haltere', n - 9), ex('rowing_deux_halteres', 5), ex('squat_gobelet', 4)] }, more);
    const iso = k => { const d = new R(2026, 11, 21 + k); return d.toLocaleDateString('sv'); };
    const ss = []; if (o.history !== 'none') { for (let w = 6; w >= 1; w--) for (const j of [0, 3, 5]) ss.push(S0(`p${w}${j}`, iso(j - 7 * w), 'Haut du corps', 15)); }
    if (o.history !== 'none' && o.week !== 'empty') ss.push(S0('lundi', iso(0), 'Haut du corps', 17, { tplId: 'A' }));
    (o.extra || []).forEach(([k, n, tplId], i) => ss.push(S0('x' + i, iso(k), 'Bas du corps', n, { tplId })));
    const e = (exoId, sets) => ({ exoId, sets }), T = [
      { id: 'A', n: 'Haut du corps', days: [0], since: '2026-10-01', exos: [e('dc_haltere', 5), e('rowing_deux_halteres', 4), e('squat_gobelet', 4), e('pompes', 4)] },
      { id: 'B', n: 'Bas du corps', days: [3], since: '2026-10-01', exos: [e('squat_gobelet', 3), e('rowing_deux_halteres', 3), e('pompes', 2), e('planche', 2)] },
      { id: 'C', n: 'Tout le corps', days: [5], since: '2026-10-01', exos: [e('dc_haltere', 5), e('squat_gobelet', 4), e('rowing_deux_halteres', 4), e('pompes', 4)] }];
    if (o.missed) T.push({ id: 'M', n: 'Jambes', days: [1], since: '2026-10-01', exos: [e('squat_gobelet', 4)] });
    localStorage.setItem('forge.v1', JSON.stringify({ meta: Object.assign({ onboarded: true, lastBackup: '2026-12-24', recapSeen: '2026-11', backupSessions: ss.length }, o.meta), profile: {}, settings: Object.assign({ name: 'Camille', theme: 'light', deloadTips: false }, o.settings),
      sessions: ss, templates: o.templates === false ? [] : T, goals: { daysPerWeek: o.goal || 3, level: 'intermediaire' }, equipment: { owned: { bodyweight: true, dumbbells: true, bench: true }, weights: { dumbbells: [8, 10, 12, 14, 16, 18, 20] } } })); };
  const open = async (o, view) => {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, timezoneId: 'Europe/Zurich', hasTouch: wk, isMobile: wk }, view || {}));
    const page = await ctx.newPage(); page.on('pageerror', e => errors.push(`PAGEERROR (${JSON.stringify(o)}): ` + e.message));
    await page.addInitScript(seed, o); await page.goto(APP); await page.waitForSelector('#splash', { state: 'detached', timeout: 15000 }); await wait(o.settle || 1900);
    page.shot = n => page.screenshot({ path: `${OUT}/${wk ? 'wk_' : ''}${n}.png` }); return page;
  };
  const txt = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, ' ').trim() : null; }, sel);
  const SHEET = '#overlay .sheet:not(.sheet-kept):not(.nav-leaving)';
  const close = async page => { await page.evaluate(() => closeSheet()); await wait(450); };

  const live = async (o, view) => { const p = await open(o, view); await p.evaluate(() => document.querySelector('.hero-go').click()); await wait(1300); return p; };
  const act = (p, sel) => p.evaluate(s => { const b = document.querySelector(s); if (!b) throw new Error('introuvable : ' + s); b.click(); }, sel);
  // valide la série en cours ; skip : passe aussi le repos
  const valid = async (p, skip) => { await act(p, '#focusRegion .validate'); if (skip) { await wait(120); await act(p, '#focusRegion .sx-skip'); await wait(120); } };
  // ce que l'écran de séance montre, d'un coup d'œil
  const look = p => p.evaluate(() => {
    const t = s => { const e = document.querySelector('#v-today ' + s); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; }, v = document.querySelector('#v-today'), box = e => e.getBoundingClientRect();
    const hit = [...v.querySelectorAll('button,[role=slider]')].filter(b => b.offsetParent && !b.disabled), ring = box(document.querySelector('#liveRing'));
    const go = [...v.querySelectorAll('.sx-go .btn')].filter(b => { const c = getComputedStyle(b).backgroundColor.match(/[\d.]+/g).map(Number); return (c[3] ?? 1) > .9 && (c[0] + c[1] + c[2] < 60 || c[0] + c[1] + c[2] > 740); });
    return { head: t('.sx-x'), centre: t('.sx-c'), line: t('.sx-line'), steps: t('.sx-steps'), go: t('.sx-go'), solid: go.length, hits: hit.length, small: hit.filter(b => box(b).height < 43.5 || box(b).width < 43.5).map(b => b.className + ' ' + Math.round(box(b).width) + 'x' + Math.round(box(b).height)),
      over: v.scrollHeight - v.clientHeight, wide: document.documentElement.scrollWidth - innerWidth, bottom: Math.round(innerHeight - box(document.querySelector('.sx-go')).bottom), ring: Math.round(ring.width), square: Math.abs(ring.width - ring.height) < 1,
      arcs: [...document.querySelectorAll('#liveRing path')].map(x => x.dataset.k).sort().join(' ') }; });
  const kids = p => p.evaluate(() => Object.fromEntries(Object.entries(liveRing.cur).map(([k, x]) => [k, +((x.b - x.a)).toFixed(3)])));

  // ---------- 1. l'anneau de la séance ----------
  const anneau = async () => {
    const p = await live({});
    const r = await p.evaluate(() => { const s = (n, d) => Array.from({ length: n }, (_, i) => ({ reps: 10, done: i < d })), D = { exos: [{ sets: s(3, 1) }, { sets: s(3, 0) }, { sets: s(2, 2) }] };
      const f = o => Object.entries(o).filter(([k]) => k.endsWith('f')).map(([k, x]) => [k, x.c, +(x.b - x.a).toFixed(3)]); S.settings.flow = 'circuit'; const circuit = ringLive(D, 1); S.settings.flow = 'classic'; const classic = ringLive(D, 0, .5); delete S.settings.flow; return { circuit: f(circuit), classic: f(classic) }; });
    log('Anneau, en circuit :', JSON.stringify(r.circuit)); log('Anneau, un exercice à la fois, au repos :', JSON.stringify(r.classic));
    const outer = l => l.find(x => x[1] === 'c1'), inner = l => l.filter(x => x[1] === 'c2');
    if (outer(r.circuit)[2] !== .375 || outer(r.classic)[2] !== .375) fail('dehors : les séries de la séance (3 sur 8)');
    if (inner(r.circuit).length !== 3 || inner(r.circuit).filter(x => x[2] > .05).length !== 2) fail('en circuit, dedans : un segment par exercice du tour (2 faits sur 3)');
    if (inner(r.classic).length !== 3 || inner(r.classic).filter(x => x[2] > .05).length !== 1) fail('sinon : un segment par série de l\'exercice (1 sur 3)');
    if (!r.classic.some(([k, c, v]) => k === 'rf' && c === 'cn' && v === .5)) fail('au repos : le temps qui reste, au centre, en gris');
    // relancée en pleine séance : l'anneau est tout de suite au bon endroit
    await valid(p, true); await valid(p, true); await wait(900); const a = await kids(p); await p.reload(); await p.waitForSelector('#splash', { state: 'detached', timeout: 15000 }); await p.waitForFunction(() => typeof liveRing !== 'undefined' && liveRing && liveRing.cur, null, { timeout: 8000 }); await wait(900); const b = await kids(p);
    log('Relancée :', JSON.stringify(a), '→', JSON.stringify(b)); const o1 = Object.entries(a).find(([k]) => /^s\d+f$/.test(k)), o2 = Object.entries(b).find(([k]) => /^s\d+f$/.test(k));
    if (!o1 || !o2 || Math.abs(o1[1] - .2) > .01 || Math.abs(o2[1] - .2) > .01) fail('2 séries sur 10, avant et après avoir relancé l\'app');
    await p.context().close();
  };

  // ---------- 2. une série ----------
  const serie = async () => {
    const p = await live({}); const a = await look(p); log('Série :', JSON.stringify(a)); await p.shot('serie');
    if (a.head !== 'Exercice 1 sur 4 Squat gobelet') fail('en haut : le numéro de l\'exercice et son nom');
    // l'app propose déjà une répétition de plus que la dernière fois
    if (a.centre !== 'Série 1 sur 3 11 rép. × 12 kg') fail('au centre : la série, le chiffre, la charge');
    if (a.line !== 'La dernière fois : 10 × 12 kg +1 rép.') fail('sous l\'anneau : la dernière fois et l\'écart, rien d\'autre');
    if (a.go !== 'Valider la série' || a.solid !== 1) fail('un seul bouton plein : « Valider la série »');
    if (a.ring < 260 || !a.square) fail('l\'anneau est la plus grande chose de l\'écran (260 px au moins)');
    if (a.hits > 8 || a.small.length) fail(`8 touches au plus, toutes d'au moins 44 px (${a.hits} ; ${a.small})`);
    if (a.over > 0 || a.wide > 0 || a.bottom < 10) fail('rien ne défile, le bouton reste à l\'écran');
    // − et + : le chiffre roule, l'écart s'affiche
    await act(p, '.sx-steps [data-a="stepReps"][data-d="1"]'); await wait(1000); const b = await look(p); log('+1 :', JSON.stringify([b.centre, b.line]));
    if (!/ 12 rép/.test(b.centre) || b.line !== 'La dernière fois : 10 × 12 kg +2 rép.') fail('+1 : 12 au centre et « +2 rép. » à côté de la dernière fois');
    await act(p, '.sx-steps [data-a="stepWeight"][data-d="1"]'); await wait(1000); const c = await look(p); log('+2 kg :', JSON.stringify([c.centre, c.line]));
    if (!/× 14 kg/.test(c.centre) || !/\+2 kg$/.test(c.line)) fail('charge au-dessus : « +2 kg »');
    // glisser vers le haut sur le chiffre
    const n = await p.evaluate(() => { const r = document.querySelector('.sx-c .bs-val[data-f="reps"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await p.mouse.move(n.x, n.y); await p.mouse.down(); await p.mouse.move(n.x, n.y - 100, { steps: 6 }); await p.mouse.up(); await wait(1000); const d = await look(p); log('Glissé :', d.centre);
    if (!/ 14 rép/.test(d.centre)) fail('glisser sur le chiffre : deux crans de plus');
    await p.context().close();
    // petits écrans, grand texte, élastique, poids du corps, long nom avec une note
    const sizes = await Promise.all([[320, 568], [375, 667], [430, 932]].map(async ([width, height]) => { const q = await live({}, { viewport: { width, height } }), r = await look(q); await q.shot('serie_' + width); await q.context().close(); return [width, r.over, r.wide, r.bottom, r.ring, r.small.length]; }));
    log('Écrans (largeur, dépasse, à droite, sous le bouton, anneau, trop petites) :', JSON.stringify(sizes));
    if (sizes.some(([, o, w, bot, ring, sm]) => o > 0 || w > 0 || bot < 6 || ring < 150 || sm)) fail('320, 375 et 430 px : la séance tient sur un écran');
    const q = await live({}, { viewport: { width: 375, height: 667 } });
    const kinds = await q.evaluate(async () => { const out = {}, set = (id, sets, note) => { S.draft.exos[0] = { exoId: id, sets, note }; S.draft.exos[1].sets.forEach(s => { s.done = false; }); liveFocusIdx = 0; refreshFocusRegion(); const t = s => { const e = document.querySelector('#v-today ' + s); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; }, v = document.querySelector('#v-today'); return [t('.sx-c'), t('.sx-line'), t('.sx-steps'), v.scrollHeight - v.clientHeight, [...document.querySelectorAll('.sx-c > *,.sx-line')].some(e => e.scrollWidth > e.clientWidth + 1)]; };
      const band = EXOS.find(e => loadableTypeOf(e) === 'bands' && !isTimed(e)), long = EXOS.filter(e => kgType(e) && !isTimed(e)).sort((x, y) => y.n.length - x.n.length)[0]; const st = (o, n) => Array.from({ length: n || 3 }, () => Object.assign({ reps: 12, done: false }, o));
      out.bands = set(band.id, st({ weight: 2 })); out.pdc = set('pompes', st({})); out.long = set(long.id, st({ weight: 22.5, reps: 120 }, 6), 'Tu peux passer à une charge plus lourde dès que toutes tes séries atteignent le haut de la fourchette.'); return out; });
    log('Élastique :', JSON.stringify(kinds.bands), '· poids du corps :', JSON.stringify(kinds.pdc), '· long :', JSON.stringify(kinds.long)); await q.shot('serie_longue');
    if (!/12 rép\., légère$/.test(kinds.bands[0]) || !/Élastique/.test(kinds.bands[2])) fail('élastique : son niveau au centre, sans kilos');
    if (!/12 répétitions$/.test(kinds.pdc[0]) || !/Première fois/.test(kinds.pdc[1])) fail('poids du corps : « répétitions », et « Première fois »');
    if (Object.values(kinds).some(k => k[3] > 0 || k[4])) fail('long nom, note, grands nombres : rien ne dépasse ni ne se coupe');
    await q.context().close();
  };

  // ---------- 3. valider, puis le repos ----------
  const repos = async () => {
    const p = await live({}); await act(p, '.sx-steps [data-a="stepReps"][data-d="1"]'); await valid(p); await wait(500);
    const g = await look(p), k = await kids(p); log('Validée :', JSON.stringify([g.centre, k])); await p.shot('gain');
    if (!/Record|\+1 rép\./.test(g.centre)) fail('la série vient d\'être validée : le gain en grand, au centre');
    if (Math.abs((Object.entries(k).find(([x]) => /^s\d+f$/.test(x)) || [0, 0])[1] - .1) > .03) fail('l\'anneau avance d\'une série sur dix');
    await wait(2000); const r = await look(p), rk = await kids(p); log('Repos :', JSON.stringify(r), JSON.stringify(rk)); await p.shot('repos');
    if (!/^Ensuite Rowing/.test(r.head) || !/Série 1 sur 3, 11 × 12 kg/.test(r.head)) fail('au repos, en haut : ce qui vient ensuite');
    if (!/^Repos \d:\d\d/.test(r.centre) || !/Record|\+1 rép\./.test(r.centre)) fail('au centre : le décompte, et ce qui vient d\'être gagné');
    if (!(rk.rf > .8 && rk.rf < 1)) fail('le repos se vide dans le même anneau');
    if (r.go !== '−15 Passer le repos +15' || r.solid) fail('au repos : −15, « Passer le repos », +15, sans bouton noir');
    if (r.over > 0 || r.small.length || r.bottom < 10) fail(`le repos tient sur un écran (${r.small})`);
    const ef = await p.evaluate(() => { const b = [...document.querySelectorAll('.ef-opts button')]; b[1].click(); return { q: document.querySelector('.sx-line').innerText.trim(), l: b.map(x => x.innerText.trim()), on: b.map(x => x.getAttribute('aria-pressed')).join(), v: S.draft.exos[0].sets[0].effort }; });
    log('Ressenti :', JSON.stringify(ef)); if (ef.q !== 'Tu aurais pu en faire encore' || ef.l.join('|') !== '0|1 ou 2|3 ou plus' || ef.on !== 'false,true,false' || ef.v !== 2) fail('« Tu aurais pu en faire encore » : 0, 1 ou 2, 3 ou plus');
    const t0 = await p.evaluate(() => restState.endAt); await act(p, '.sx-go [data-d="15"]'); const t1 = await p.evaluate(() => restState.endAt); if (t1 - t0 !== 15000) fail('+15 : quinze secondes de plus');
    await act(p, '.sx-skip'); await wait(900); const n = await look(p), nk = await kids(p); log('Série suivante :', JSON.stringify([n.head, n.centre, n.go]), JSON.stringify(nk));
    if (!/Exercice 2 sur 4 Rowing/.test(n.head) || nk.rf || !/Valider/.test(n.go)) fail('repos passé : l\'exercice suivant, sans l\'anneau du repos');
    // le repos va au bout : « C'est reparti », puis la série suivante
    await valid(p); await wait(1500); await p.evaluate(() => { restState.endAt = Date.now() + 500; }); await wait(700); const o = await look(p); await wait(1500); const z = await look(p); log('Au bout :', o.centre, '→', z.head);
    if (!/C'est reparti/.test(o.centre) || !/Exercice 3 sur 4 Pompes/.test(z.head)) fail('à zéro : « C\'est reparti », puis l\'exercice suivant');
    await p.context().close();
    // sans animation : les mêmes états, posés directement
    const q = await live({}, { reducedMotion: 'reduce' }); await valid(q); await wait(150); const qk = await kids(q); log('Sans animation :', JSON.stringify(qk)); if (Math.abs((Object.entries(qk).find(([x]) => /^s\d+f$/.test(x)) || [0, 0])[1] - .1) > .001) fail('mouvement réduit : l\'anneau est tout de suite à sa place'); await q.context().close();
  };

  // ---------- 4. exercice tenu, échauffement ----------
  const tenu = async () => {
    const p = await live({}); await p.evaluate(() => { ACT.focusJump({ idx: '3' }); }); await wait(500); const a = await look(p); log('Tenu :', JSON.stringify(a)); await p.shot('tenu');
    if (!/Planche/.test(a.head) || !/secondes/.test(a.centre) || a.go !== 'Lancer le chrono') fail('exercice tenu : les secondes au centre, « Lancer le chrono »');
    if (!await p.evaluate(() => !!document.querySelector('.sx-steps .dur-dial'))) fail('la règle des secondes reste');
    await act(p, '.hold-go'); await wait(400); const b = await look(p); await p.evaluate(() => { hold.phase = 'hold'; hold.t0 = Date.now() - 10000; hold.target = 40; refreshFocusRegion(); }); await wait(500); const c = await look(p), k = await kids(p); log('Chrono :', b.centre, '→', c.centre, c.go, JSON.stringify(k)); await p.shot('chrono');
    if (!/position/.test(b.centre) || !/0:(29|30)/.test(c.centre) || c.go !== 'S\'arrêter' || !(k.rf > .7 && k.rf < .76)) fail('le chrono se vide dans l\'anneau (30 s sur 40)');
    await act(p, '.hold-stop'); await wait(300); const s = await p.evaluate(() => S.draft.exos[3].sets[0]); log('Arrêté :', JSON.stringify(s)); if (!s.done || s.reps < 9 || s.reps > 12 || s.goal !== 40) fail('« S\'arrêter » garde le temps tenu et le but'); await p.context().close();
    const w = await live({ settings: { warmup: true } }); const e = await look(w); log('Échauffement :', JSON.stringify(e)); await w.shot('echauffement');
    if (!/^Échauffement/.test(e.head) || !/1 sur 4 0:30/.test(e.centre) || e.solid !== 1 || !/^Passer/.test(e.steps) || !/^Ensuite : [A-Z]/.test(e.line) || e.over > 0) fail('échauffement : le mouvement, le temps dans l\'anneau, « Lancer » et « Passer »');
    await act(w, '[data-a="warmGo"]'); await wait(2300); const f = await look(w), fk = await kids(w); log('Lancé :', f.centre, JSON.stringify(fk)); if (!/0:2\d/.test(f.centre) || !(fk.rf < .97 && fk.rf > .8)) fail('échauffement lancé : le temps se vide'); await act(w, '[data-a="warmSkip"]'); await wait(700); if (!/Exercice 1 sur 4/.test((await look(w)).head)) fail('« Passer » : le premier exercice'); await w.context().close();
  };

  // ---------- 5. ••• ----------
  const menu = async () => {
    const p = await live({}); await valid(p, true); await wait(300); await act(p, '.sx-menu'); await wait(500); const m = await p.evaluate(() => [...document.querySelectorAll('#overlay .menu-list > *')].map(b => b.innerText.replace(/\s+/g, ' ').trim())); log('••• :', JSON.stringify(m)); await p.shot('menu');
    if (m.length > 7 || !m.some(x => /technique/i.test(x)) || !m.some(x => /Remplacer/.test(x)) || !m.some(x => /^Séries/.test(x)) || !m.some(x => /Corriger/.test(x)) || !m.some(x => /exercices de la séance/i.test(x))) fail('••• : technique, remplacer, séries, corriger, les exercices de la séance');
    await p.evaluate(() => [...document.querySelectorAll('#overlay .menu-list button')].find(b => /Corriger/.test(b.innerText)).click()); await wait(600); const c = await p.evaluate(() => document.querySelector('#overlay .sheet').innerText.replace(/\s+/g, ' ')); log('Corriger :', c.slice(0, 120)); if (!/Squat gobelet/.test(c)) fail('corriger : la série qui vient d\'être faite, même si l\'exercice a changé'); await p.context().close();
  };

  // ---------- 6. la fin ----------
  const finish = async p => { await p.evaluate(() => { S.draft.exos.forEach((e, i) => e.sets.forEach((s, j) => { if (i || j) { s.done = true; if (i === 1) s.reps = 12; } })); S.draft.startedAt = new Date(Date.now() - 38 * 60e3).toISOString(); restState && stopRestTimer(); liveFocusIdx = 0; refreshFocusRegion(); }); await wait(300); await valid(p); await wait(3900); };
  const end = p => p.evaluate(() => { const c = document.querySelector('.cel-page'); if (!c) return null; const t = s => { const e = c.querySelector(s); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; }, b = [...c.querySelectorAll('button')].filter(x => x.offsetParent), g = c.querySelector('.cel-ft .btn').getBoundingClientRect(), r = c.querySelector('#celRing').getBoundingClientRect();
    return { title: t('h1'), sub: t('.cel-sub'), centre: t('.cel-c'), figs: t('.hm-m'), gains: t('.cel-gains'), asc: t('.cel-asc1'), btns: b.map(x => x.innerText.replace(/\s+/g, ' ').trim()), bottom: Math.round(innerHeight - g.bottom), ring: Math.round(r.width), wide: document.documentElement.scrollWidth - innerWidth }; });
  const fin = async () => {
    const p = await live({}); await finish(p); const e = await end(p); log('Fin :', JSON.stringify(e)); await p.shot('fin');
    if (!e) return fail('la dernière série ouvre l\'écran de fin');
    if (e.title !== 'Séance terminée' || !/^Bas du corps, 38 min, .*kg soulevés$/.test(e.sub)) fail('le titre, puis la séance, la durée et les kilos sur une ligne');
    if (!/2\/3/.test(e.centre) || e.figs !== 'Séances 2/3 Séries 27/44 Muscles 7/10' && !/Séances 2\/3 Séries 27\/44 Muscles \d+\/10/.test(e.figs)) fail('les anneaux de la semaine ont avancé : 2 séances sur 3, 27 séries sur 44');
    if (!/^Mieux que la dernière fois/.test(e.gains) || !/Rowing.*\+6 rép\./.test(e.gains)) fail('les gains : +6 rép. au rowing');
    if (!/^Ascension \+/.test(e.asc)) fail('discrète : une ligne pour l\'ascension');
    if (e.btns.join('|') !== 'Terminé' || e.bottom < 10 || e.ring < 180 || e.wide > 0) fail(`une seule action, « Terminé » (${e.btns.join(', ')})`);
    await act(p, '.cel-ft .btn'); await wait(1500); const h = await p.evaluate(() => ({ open: !!document.querySelector('.cel-page'), t: document.querySelector('.hm-t') && document.querySelector('.hm-t').innerText, note: ACT.openSessionDetail({ id: S.sessions[S.sessions.length - 1].id }) })); await wait(500); const det = await p.evaluate(() => { const s = document.querySelector('#overlay .sheet'); return { note: !!s.querySelector('textarea'), save: [...s.querySelectorAll('.btn')].some(b => /Ajouter à Mes séances/.test(b.innerText)) }; }); log('Après :', JSON.stringify(h), JSON.stringify(det));
    if (h.open || !/Plus qu'une séance/.test(h.t || '')) fail('« Terminé » : retour à l\'accueil, la semaine à jour'); if (!det.note) fail('la note se trouve dans le détail de la séance'); await p.context().close();
    // semaine bouclée ; séance libre (peut rejoindre Mes séances depuis son détail) ; ascension désactivée ; petit écran
    const q = await live({ extra: [[1, 17]], settings: { ascLevel: 'off', theme: 'dark' } }, { viewport: { width: 320, height: 568 } }); await finish(q); const f = await end(q); log('Bouclée :', JSON.stringify(f)); await q.shot('fin_320_sombre');
    if (!f || f.title !== 'Semaine bouclée' || f.asc || f.bottom < 6 || f.wide > 0) fail('troisième séance : « Semaine bouclée » ; ascension désactivée : aucune trace'); await q.context().close();
    const s = await open({ templates: false }); await s.evaluate(() => { S.custom = { exos: [{ exoId: 'pompes', sets: 1 }, { exoId: 'squat_gobelet', sets: 1 }] }; ACT.startCustom(); }); await wait(900); await valid(s, true); await valid(s); await wait(3200); const u = await end(s); await s.evaluate(() => { closeSheet(); ACT.openSessionDetail({ id: S.sessions[S.sessions.length - 1].id }); }); await wait(700); await act(s, '#overlay [data-a="detailMore"]'); await wait(500); const sv = await s.evaluate(() => [...document.querySelectorAll('.as-btn')].some(b => /Ajouter à Mes séances/.test(b.innerText))); log('Séance libre :', u && u.title, sv); if (!sv) fail('une séance libre s\'ajoute à Mes séances depuis son détail'); await s.context().close();
  };

  // ---------- 7. l'anneau passe d'un écran à l'autre ----------
  const passages = async () => {
    const p = await open({}); const pos = s => p.evaluate(q => { const e = document.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(); return { y: Math.round(r.top + r.height / 2), w: Math.round(r.width) }; }, s);
    const home = await pos('#homeRing'); await act(p, '.hero-go'); await wait(60); const a = await pos('#liveRing'); await wait(1300); const b = await pos('#liveRing'); const over = await p.evaluate(() => !!document.querySelector('#launch') || [...document.querySelectorAll('#mo *')].length); log('Accueil → séance :', JSON.stringify([home, a, b]), over);
    if (!a || Math.abs(a.y - home.y) > 70 || a.y === b.y && a.w === b.w) fail('« Commencer » : l\'anneau de l\'accueil glisse jusqu\'à sa place dans la séance'); if (over) fail('rien ne reste posé sur l\'écran');
    await finish(p); await wait(300); const c = await pos('#celRing'); await act(p, '.cel-ft .btn'); await wait(60); const d = await pos('#homeRing'); await wait(1300); const e = await pos('#homeRing'); log('Fin → accueil :', JSON.stringify([c, d, e])); if (!c || !d || Math.abs(d.y - c.y) > 90 || !e || e.w !== home.w) fail('« Terminé » : l\'anneau de la fin revient à l\'accueil'); await p.context().close();
  };

  const parts = { anneau, serie, repos, tenu, menu, fin, passages };
  for (const k of ONLY.length ? ONLY : Object.keys(parts)) { try { await parts[k](); } catch (e) { fail(`${k} : ${e.message.split('\n')[0]}`); } }
  await browser.close();
  errors.forEach(e => log(e)); log(errors.length ? 'ERRORS: ' + errors.length : '=== NO ERRORS ==='); process.exit(errors.length ? 1 : 0);
})();
