// Généré pour le dépôt : dossiers de sortie et navigateur configurables (voir tests/README.md)
const OUT_ROOT = process.env.OUT_DIR || require('path').join(__dirname, 'out'); require('fs').mkdirSync(OUT_ROOT, { recursive: true });
// 2.18.0 : Progrès (le gain de force, la courbe à parcourir, les 12 dernières semaines en anneaux, zones, records),
// Toutes les séances, le Profil en sept lignes, et les petits défauts (cibles, contrastes, retours à la ligne).
// Parties au choix : node tests/v86.js dist/forge.html progres,courbe,debut,seances,profil,details
const __pw = require('playwright'); const path = require('path'); const fs = require('fs');
const OUT = path.join(OUT_ROOT, 'v86'); fs.mkdirSync(OUT, { recursive: true });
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
    if (localStorage.getItem('__v86')) return; localStorage.setItem('__v86', '1');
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
  const T = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, ' ').trim() : null; }, sel);
  const act = (p, sel) => p.evaluate(s => { const b = document.querySelector(s); if (!b) throw new Error('introuvable : ' + s); b.click(); }, sel);
  const TOP = '#overlay .sheet:not(.sheet-kept):not(.nav-leaving)';
  const V = '#v-progress ';

  // ---------- 1. Progrès ----------
  const progres = async () => {
    const p = await open({}); await tab(p, 'progress'); await p.shot('progres');
    const r = await p.evaluate(() => { const v = document.querySelector('#v-progress'), t = e => e.innerText.replace(/\s+/g, ' ').trim(), box = e => e.getBoundingClientRect(), W = [...v.querySelectorAll('.pg-weeks button')], pts = strengthSeries(26);
      return { val: t(v.querySelector('.pg-force .pg-v')), want: pctTxt(pts[pts.length - 1].v), size: parseFloat(getComputedStyle(v.querySelector('.pg-force .pg-v')).fontSize), leg: t(v.querySelector('.pg-leg')),
        h2: [...v.querySelectorAll('h2')].map(t), seg: !!v.querySelector('.seg'), weeks: W.length, tops: new Set(W.map(b => Math.round(box(b).top))).size, small: W.filter(b => box(b).width < 44 || box(b).height < 44).length, on: W.map((b, i) => b.getAttribute('aria-pressed') === 'true' ? i : -1).filter(i => i >= 0),
        lab: W[10].getAttribute('aria-label'), rings: W.filter(b => b.querySelector('svg.ring path')).length, note: t(v.querySelector('.pg-wk')), zones: [...v.querySelectorAll('.pg-zone')].map(t), bars: [...v.querySelectorAll('.pg-zone i')].map(e => Math.round(box(e).width / box(e.parentElement).width * 100)),
        recs: [...v.querySelectorAll('.pg-recs .row')].map(t), rows: [...v.querySelectorAll('.pg-more .row')].map(t), chev: new Set([...v.querySelectorAll('.pg-more .chev')].map(e => Math.round(box(e).right))).size, wide: document.documentElement.scrollWidth - innerWidth, curveTop: Math.round(box(v.querySelector('#pgCurve')).bottom) }; });
    log('Progrès :', JSON.stringify(r));
    if (r.val.replace(/\s/g, '') !== r.want.replace(/\s/g, '') || !/^\+\d+/.test(r.val) || r.size < 60) fail('le gain de force en très grand');
    if (r.leg !== 'de force depuis le 24 août') fail('depuis quand : la première séance');
    if (r.seg) fail('plus d\'onglets Résumé | Historique');
    if (r.h2.join('|') !== 'Tes 12 dernières semaines|Où tu progresses|Derniers records') fail('trois sections, dans cet ordre');
    if (r.weeks !== 12 || r.tops !== 2 || r.small || r.rings !== 12) fail('12 semaines en petits anneaux, 6 par ligne, 44 px au moins');
    if (r.on.join() !== '11' || r.note !== 'Cette semaine 1 séance, 15 séries, 3 muscles sur 10') fail('la semaine en cours, choisie et décrite');
    if (r.lab !== 'Du 14 au 20 décembre : 3 séances, 45 séries, 7 muscles sur 10') fail('chaque semaine a un nom pour le lecteur d\'écran');
    if (r.zones.length < 2 || r.zones.length > 4 || r.zones.some(z => !/^\S.* [+−]?\d+ ?%$/.test(z)) || Math.max(...r.bars) !== 100) fail('les zones et leur gain');
    if (r.recs.length < 1 || r.recs.length > 3 || !/× \d+ kg$/.test(r.recs[0])) fail('les derniers records, la valeur à droite');
    if (r.rows.length !== 4 || r.rows[0] !== 'Toutes les séances 52' || r.rows[1] !== 'Exercice par exercice' || !/^Trophées \d+ sur \d+$/.test(r.rows[2]) || !/^Mon ascension \S+/.test(r.rows[3])) fail('quatre lignes : séances, exercices, trophées, ascension');
    if (r.wide > 0 || r.chev !== 1) fail('rien ne dépasse, les flèches alignées à droite');
    // toucher une semaine : son détail, sans changer d'écran
    await act(p, V + '.pg-weeks button:nth-child(11)'); await wait(200);
    const w = await p.evaluate(() => ({ note: document.querySelector('.pg-wk').innerText.replace(/\s+/g, ' ').trim(), on: [...document.querySelectorAll('.pg-weeks button')].findIndex(b => b.getAttribute('aria-pressed') === 'true'), n: document.querySelectorAll('.pg-weeks [aria-pressed="true"]').length }));
    log('Semaine d\'avant :', JSON.stringify(w)); if (w.on !== 10 || w.n !== 1 || w.note !== 'Du 14 au 20 décembre 3 séances, 45 séries, 7 muscles sur 10') fail('toucher une semaine : son détail');
    // les zones ouvrent Ta force, qui revient à Progrès ; un record ouvre son exercice ; les trophées s'ouvrent
    await act(p, V + '[data-v="force"]'); await wait(700); const f = await T(p, V + 'h1'); await act(p, V + '.back-link'); await wait(700); const b = await T(p, V + 'h1');
    await act(p, V + '.pg-recs .row'); await wait(700); const x = await T(p, TOP + ' .sheet-hd'); await p.evaluate(() => closeSheet()); await wait(450);
    await act(p, V + '[data-a="openTrophies"]'); await wait(700); const tr = await T(p, TOP + ' .sheet-hd'); await p.evaluate(() => closeSheet()); await wait(450);
    log('Ouverts :', JSON.stringify([f, b, x, tr])); if (f !== 'Ta force' || b !== 'Progrès' || !x || !/Trophées/.test(tr || '')) fail('zones, records et trophées s\'ouvrent');
    await p.context().close();
    // ascension désactivée ; petit écran, grand texte, sombre
    const sizes = await Promise.all([[{ settings: { ascLevel: 'off', theme: 'dark' } }, 320, 568], [{}, 430, 932]].map(async ([o, width, height]) => { const q = await open(o, { viewport: { width, height } }); await tab(q, 'progress'); if (width === 320) await q.evaluate(() => { document.documentElement.style.fontSize = '21px'; }); await wait(300);
      await q.shot(`progres_${width}`); const z = await q.evaluate(() => { const v = document.querySelector('#v-progress'); const cut = [...v.querySelectorAll('*')].filter(e => !e.closest('svg') && !e.children.length && e.textContent.trim() && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible').map(e => e.className + ' ' + e.textContent.trim().slice(0, 20));
        return { wide: document.documentElement.scrollWidth - innerWidth, out: [...v.querySelectorAll('.content *')].filter(e => !e.closest('svg') && e.id !== 'pgCurve' && e.getBoundingClientRect().right > innerWidth + 1).map(e => e.className).slice(0, 4), cut, rows: v.querySelectorAll('.pg-more .row').length, small: [...v.querySelectorAll('.pg-weeks button')].filter(b => b.getBoundingClientRect().width < 43.5).length }; }); await q.context().close(); return z; }));
    log('320 grand texte, 430 :', JSON.stringify(sizes)); if (sizes.some(z => z.wide > 0 || z.out.length || z.cut.length || z.small)) fail('rien de coupé ni de trop petit, 320 px en grand texte et 430 px');
    if (sizes[0].rows !== 3) fail('ascension désactivée : pas de ligne « Mon ascension »');
  };

  // ---------- 2. la courbe ----------
  const courbe = async () => {
    const p = await open({}); await tab(p, 'progress');
    const see = () => p.evaluate(() => { const c = document.querySelector('#pgCurve'), l = c.querySelector('.pg-cur'), d = c.querySelector('.pg-dot'); return { v: document.querySelector('.pg-v').innerText.replace(/\s/g, ''), leg: document.querySelector('.pg-leg').innerText.trim(), cur: !!l && getComputedStyle(l).display !== 'none', x: Math.round(+d.getAttribute('cx')) }; });
    const box = await p.evaluate(() => { const r = document.querySelector('#pgCurve').getBoundingClientRect(); return { l: r.left, w: r.width, y: r.top + r.height / 2, role: document.querySelector('#pgCurve').getAttribute('role'), lab: document.querySelector('#pgCurve').getAttribute('aria-label'), ta: getComputedStyle(document.querySelector('#pgCurve')).touchAction, axis: document.querySelector('.pg-ax').innerText.replace(/\s+/g, ' ').trim() }; });
    const a = await see(); await p.mouse.move(box.l + box.w * .3, box.y); await p.mouse.down(); await wait(80); const b = await see(); await p.mouse.move(box.l + box.w * .6, box.y, { steps: 5 }); await wait(80); const c = await see(); await p.shot('courbe');
    await p.mouse.up(); await wait(120); const d = await see();
    log('Courbe :', JSON.stringify(box), JSON.stringify([a, b, c, d]));
    const n = s => parseInt(s.replace('−', '-'), 10);
    if (box.role !== 'img' || !/^Force : \+\d+\s?% depuis le 24 août$/.test(box.lab)) fail('la courbe se lit en une phrase');
    if (box.ta !== 'pan-y') fail('la page défile encore quand le doigt part de la courbe');
    if (box.axis !== '24 août cette semaine') fail('l\'axe : le début et cette semaine');
    if (a.cur || !b.cur || !/^semaine du \d+/.test(b.leg) || n(b.v) >= n(a.v)) fail('le doigt sur la courbe : la valeur de cette semaine-là');
    if (!(c.x > b.x) || n(c.v) < n(b.v)) fail('le doigt avance : le point suit');
    if (d.cur || d.v !== a.v || d.leg !== a.leg) fail('le doigt levé : retour au gain total');
    // une force en baisse garde son signe ; stable : pas de signe
    const low = await p.evaluate(() => { const o = strengthSeries, out = []; for (const v of [92, 100]) { window.strengthSeries = n => o(n).map((x, i, l) => Object.assign({}, x, { v: 100 + (v - 100) * i / (l.length - 1) })); renderView('progress'); out.push(document.querySelector('.pg-v').innerText.replace(/\s/g, '') + ' ' + document.querySelector('.pg-leg').innerText.trim()); } window.strengthSeries = o; renderView('progress'); return out; });
    log('Baisse, stable :', JSON.stringify(low)); if (low[0] !== '−8% de force depuis le 24 août' || low[1] !== '0% de force en plus depuis le 24 août') fail('force en baisse ou stable');
    await p.context().close();
    // mouvement réduit : tout est là tout de suite
    const q = await open({}, { reducedMotion: 'reduce' }); await q.evaluate(() => switchTab('progress')); await wait(60); const still = await q.evaluate(() => ({ v: document.querySelector('.pg-v').innerText.replace(/\s/g, ''), an: document.querySelector('#v-progress').getAnimations({ subtree: true }).filter(a => a.playState === 'running').length }));
    log('Mouvement réduit :', JSON.stringify(still)); if (still.v !== a.v || still.an) fail('mouvement réduit : l\'état final, sans animation'); await q.context().close();
  };

  // ---------- 3. les débuts ----------
  const debut = async () => {
    const look = async o => { const p = await open(o); await tab(p, 'progress'); const r = await p.evaluate(() => { const v = document.querySelector('#v-progress'), t = e => e ? e.innerText.replace(/\s+/g, ' ').trim() : null; return { es: !!v.querySelector('.empty-state, .es-t, .es-cta'), curve: !!v.querySelector('#pgCurve'), wait: t(v.querySelector('.pg-wait')), h2: [...v.querySelectorAll('h2')].map(t), weeks: v.querySelectorAll('.pg-weeks button').length, rows: v.querySelectorAll('.pg-more .row').length }; }); await p.shot('debut_' + (o.n || 'x')); await p.context().close(); return r; };
    const [none, one, three, off] = await Promise.all([look({ weeks: 0, thisWeek: false, n: '0' }), look({ weeks: 0, n: '1' }), look({ weeks: 3, n: '3' }), look({ settings: { trend: false }, n: 'off' })]);
    log('Aucune séance :', JSON.stringify(none)); log('Une séance :', JSON.stringify(one)); log('Trois semaines :', JSON.stringify(three)); log('Force coupée :', JSON.stringify(off));
    if (!none.es || none.curve || none.weeks) fail('aucune séance : une invitation, rien de vide');
    if (one.curve || one.wait !== 'Encore 2 séances avec un même exercice, et ta courbe de force apparaît.' || one.weeks) fail('une séance : ce qui manque avant la courbe, pas de semaines vides');
    if (!three.curve || three.weeks !== 4 || three.h2.includes('Où tu progresses') || three.h2[0] !== 'Tes premières semaines') fail('trois semaines : la courbe et quatre anneaux, pas de zones encore à zéro');
    if (off.curve || off.wait || off.h2.includes('Où tu progresses') || off.weeks !== 12) fail('Progression de force coupée : ni courbe ni zones');
  };

  // ---------- 4. Toutes les séances, Exercice par exercice ----------
  const seances = async () => {
    const p = await open({}); await tab(p, 'progress'); await act(p, V + '[data-a="progView"]'); await wait(700); await p.shot('seances');
    const h = await p.evaluate(() => { const v = document.querySelector('#v-history'); return { tab: currentTab, h1: v.querySelector('h1').innerText, back: (v.querySelector('.back-link') || {}).innerText, seg: !!v.querySelector('.seg'), cal: !!v.querySelector('.hc-card'), rows: v.querySelectorAll('.hs-row').length, bar: (document.querySelector('.tabbtn.on') || {}).innerText }; });
    await act(p, '#v-history [data-a="histStats"]'); await wait(700); const s = await p.evaluate(() => ({ tab: currentTab, h1: document.querySelector('#v-progress h1').innerText, back: document.querySelector('#v-progress .back-link').getAttribute('aria-label'), chart: !!document.querySelector('#v-progress #histChart .cc-bar'), hab: !!document.querySelector('#v-progress .habits') })); await p.shot('statistiques');
    await act(p, V + '.back-link'); await wait(600); const b1 = await p.evaluate(() => currentTab); await act(p, '#v-history .back-link'); await wait(600); const b2 = await p.evaluate(() => [currentTab, document.querySelector('#v-progress h1').innerText].join());
    log('Toutes les séances :', JSON.stringify(h), '· Statistiques :', JSON.stringify(s), '· retours :', b1, b2);
    if (h.tab !== 'history' || h.h1 !== 'Toutes les séances' || !/Progrès/.test(h.back || '') || h.seg || !h.cal || h.rows < 3 || !/Progrès/.test(h.bar)) fail('Toutes les séances : calendrier, liste, retour à Progrès');
    if (s.h1 !== 'Statistiques' || !/Toutes les séances/.test(s.back) || !s.chart || !s.hab) fail('Statistiques : le graphique et les habitudes');
    if (b1 !== 'history' || b2 !== 'progress,Progrès') fail('retours : Statistiques → Toutes les séances → Progrès');
    // glisser depuis le bord gauche ramène aussi à Progrès, et l'onglet Progrès touché depuis l'historique aussi
    await act(p, V + '[data-a="progView"]'); await wait(500);
    const sw = await p.evaluate(async () => { const el = document.querySelector('#v-history h1'), ev = (t, x) => { const o = new Touch({ identifier: 1, target: el, clientX: x, clientY: 300 }); el.dispatchEvent(new TouchEvent(t, { bubbles: true, cancelable: true, touches: t === 'touchend' ? [] : [o], changedTouches: [o] })); };
      ev('touchstart', 5); for (const x of [20, 90, 180, 280]) { ev('touchmove', x); await new Promise(r => setTimeout(r, 16)); } ev('touchend', 300); await new Promise(r => setTimeout(r, 700)); return { tab: currentTab, act: document.querySelectorAll('.view.active').length, ghosts: document.querySelectorAll('.nav-ghost').length, on: document.querySelector('.view.active').id }; });
    log('Glissé :', JSON.stringify(sw)); if (sw.tab !== 'progress' || sw.on !== 'v-progress' || sw.act !== 1 || sw.ghosts) fail('glisser depuis le bord : retour à Progrès');
    await act(p, V + '[data-v="exos"]'); await wait(700); const x = await p.evaluate(() => ({ h1: document.querySelector('#v-progress h1').innerText, h2: [...document.querySelectorAll('#v-progress h2')].map(e => e.innerText.trim()), tn: document.querySelectorAll('#v-progress .tn-li').length })); await p.shot('exercices');
    log('Exercices :', JSON.stringify(x)); if (x.h1 !== 'Exercice par exercice' || !x.tn || x.h2[0] !== 'Avant et maintenant') fail('Exercice par exercice : avant et maintenant, puis la liste');
    await p.context().close();
  };

  // ---------- 5. Profil ----------
  const profil = async () => {
    const p = await open({ more: { body: [{ d: '2026-12-20', kg: 72.5 }] } }); await tab(p, 'profil'); await p.shot('profil');
    const r = await p.evaluate(() => { const v = document.querySelector('#v-profil'); return { rows: [...v.querySelectorAll('.group .row')].map(x => [x.querySelector('.t').innerText.trim(), (x.querySelector('.val') || { innerText: '' }).innerText.trim()].join(' : ')), groups: v.querySelectorAll('.group').length, btn: v.querySelectorAll('button').length, last: [...v.querySelectorAll('button')].pop().innerText.trim(), sw: v.querySelectorAll('.switch').length, who: (v.querySelector('[data-a="editName"]') || { getAttribute() {} }).getAttribute('aria-label'), over: v.scrollHeight - v.clientHeight }; });
    log('Profil :', JSON.stringify(r));
    if (r.rows.join('|') !== 'Objectif : 3 par semaine|Mes séances : 2|Mon matériel : |Ascension : Discrète|Apparence : Clair|Pendant la séance : En circuit|Sauvegarde : hier') fail('sept lignes, dans cet ordre');
    if (r.groups !== 3 || r.btn !== 9 || r.sw || r.last !== 'À propos' || !/Camille/.test(r.who || '') || r.over > 0) fail('trois groupes, À propos en bas, tout sur un écran');
    const sheet = async (sel, n) => { await act(p, sel); await wait(700); const s = await p.evaluate(T => { const s = document.querySelector(T); return s ? { t: s.querySelector('.sheet-hd .t').innerText.trim(), rows: [...s.querySelectorAll('.row')].filter(r => r.querySelector('.t')).map(r => r.querySelector('.t').innerText.trim()), back: /Retour/.test(s.querySelector('.sheet-hd').innerText) } : null; }, TOP); if (n) await p.shot(n); return s; };
    const o = await sheet('#v-profil [data-a="openObjectif"]', 'objectif'); log('Objectif :', JSON.stringify(o));
    if (!o || o.t !== 'Objectif' || o.rows.join('|') !== 'Séances par semaine|Mes préférences|Objectifs et défis|Poids du corps|Motivation') fail('Objectif : le rythme, puis quatre lignes');
    const kids = {}; for (const [k, a] of [['pref', 'openGoals'], ['obj', 'openTargets'], ['body', 'openBody'], ['motiv', 'openMotivation']]) { kids[k] = await sheet(TOP + ` [data-a="${a}"]`, 'objectif_' + k); await act(p, TOP + ' [data-a="sheetBack"]'); await wait(700); kids[k + 'Back'] = await T(p, TOP + ' .sheet-hd .t'); }
    log('Depuis Objectif :', JSON.stringify(Object.fromEntries(Object.entries(kids).map(([k, v]) => [k, v && v.t ? [v.t, v.back, v.rows.length] : v]))));
    if (!kids.pref || kids.pref.t !== 'Mes préférences' || !kids.obj || kids.obj.t !== 'Objectifs et défis' || !kids.body || !kids.motiv || ['pref', 'obj', 'body', 'motiv'].some(k => !kids[k].back || kids[k + 'Back'] !== 'Objectif')) fail('chaque ligne d\'Objectif s\'ouvre et revient');
    // chaque « Retour » remonte d'une étape, sans repasser deux fois par la même
    await sheet(TOP + ' [data-a="openTargets"]'); await act(p, TOP + ' [data-a="newTarget"]'); await wait(700); await act(p, TOP + ' .pick-row [data-a="pickerTap"]'); await wait(700);
    const trail = [await T(p, TOP + ' .sheet-hd .t')]; for (let i = 0; i < 6 && await p.$(TOP + ' .sheet-hd .te-cancel'); i++) { await act(p, TOP + ' .sheet-hd .te-cancel'); await wait(700); trail.push(await T(p, TOP + ' .sheet-hd .t')); }
    log('Retours :', JSON.stringify(trail)); if (trail.slice(1).join('|') !== 'Objectif sur quel exercice ?|Objectifs et défis|Objectif') fail('retours : le choix, la liste, Objectif');
    // un objectif ajouté depuis là revient sur « Objectifs et défis », avec sa ligne
    await sheet(TOP + ' [data-a="openTargets"]'); await act(p, TOP + ' [data-a="newTarget"]'); await wait(700); const pk = await T(p, TOP + ' .sheet-hd'); await act(p, TOP + ' .pick-row [data-a="pickerTap"]'); await wait(700);
    await act(p, '#tgSave'); await wait(900); const nt = await p.evaluate(T => ({ t: (document.querySelector(T + ' .sheet-hd .t') || {}).innerText, n: document.querySelectorAll(T + ' .tg-row').length, s: S.targets.length }), TOP); await p.shot('objectif_ajoute'); await p.evaluate(() => { while (sheetShown() && sheetStack.length) sheetBack(); closeSheet(); }); await wait(500);
    log('Objectif ajouté :', pk, JSON.stringify(nt)); if (!/^Retour/.test(pk || '') || nt.s !== 1 || nt.n !== 1 || nt.t !== 'Objectifs et défis') fail('un objectif ajouté : on revient à la liste, il y est');
    const d = await p.evaluate(() => { const b = document.querySelector('#v-profil [data-a="openObjectif"]'); b.click(); return new Promise(r => setTimeout(() => { document.querySelector('#overlay [data-a="stepDays"][data-d="1"]').click(); setTimeout(() => { const n = S.goals.daysPerWeek; closeSheet(); setTimeout(() => r([n, document.querySelector('#v-profil .group .val').innerText]), 600); }, 200); }, 700)); });
    log('Un jour de plus :', JSON.stringify(d)); if (d.join() !== '4,4 par semaine') fail('le nombre de séances se règle dans Objectif');
    const eq = await sheet('#v-profil [data-a="openEquip"]', 'materiel'); const ex = await sheet(TOP + ' [data-a="openExoPrefs"]', 'exercices_pref'); await act(p, TOP + ' [data-a="sheetBack"]'); await wait(700); const eb = await T(p, TOP + ' .sheet-hd .t'); await p.evaluate(() => closeSheet()); await wait(500);
    log('Matériel :', eq && [eq.t, eq.rows[0]], ex && [ex.t, ex.back], eb); if (!eq || eq.t !== 'Mon matériel' || eq.rows[0] !== 'Mes exercices' || !ex || ex.t !== 'Mes exercices' || !ex.back || eb !== 'Mon matériel') fail('Mon matériel ouvre Mes exercices, et on y revient');
    const pf = await sheet('#v-profil [data-a="openSessionPrefs"]', 'pendant'); log('Pendant la séance :', JSON.stringify(pf));
    if (!pf || pf.t !== 'Pendant la séance' || ['Enchaînement', 'Temps de repos', 'Échauffement', 'Étirements en fin de séance', 'Sons', 'Clics de l\'interface', 'Vibrations', 'Semaine allégée', 'Suggestions de l\'app'].some(x => !pf.rows.includes(x))) fail('Pendant la séance réunit l\'enchaînement, le repos, les sons et les vibrations');
    const fl = await p.evaluate(T => { document.querySelector(T + ' [data-a="setFlow"][data-v="classic"]').click(); return new Promise(r => setTimeout(() => { const f = S.settings.flow, on = document.querySelector('#overlay [data-a="setFlow"][data-v="classic"]').getAttribute('aria-pressed'); closeSheet(); setTimeout(() => r([f, on, [...document.querySelectorAll('#v-profil .row')].find(x => /Pendant/.test(x.innerText)).querySelector('.val').innerText]), 600); }, 300)); }, TOP);
    log('Enchaînement :', JSON.stringify(fl)); if (fl.join() !== 'classic,true,Un par un') fail('un exercice à la fois : réglé, et dit dans la ligne');
    const sv = await sheet('#v-profil [data-a="openData"]'); if (!sv || sv.t !== 'Sauvegarde') fail('Sauvegarde'); await p.evaluate(() => closeSheet()); await wait(400);
    const ab = await sheet('#v-profil [data-a="openAbout"]'); if (!ab || ab.t !== 'À propos') fail('À propos'); await p.context().close();
    // rappel de sauvegarde : dit dans la ligne, avec un point sur l'onglet
    const q = await open({ more: { meta: { onboarded: true, recapSeen: '2026-11' } } }); await tab(q, 'profil'); const due = await q.evaluate(() => ({ v: [...document.querySelectorAll('#v-profil .row')].pop().querySelector('.val').className, dot: !!document.querySelector('.tb-dot') })); log('Jamais sauvegardé :', JSON.stringify(due)); if (!/due/.test(due.v) || !due.dot) fail('sauvegarde à faire : la ligne et le point'); await q.context().close();
  };

  // ---------- 6. les petits défauts ----------
  // une cible : la zone qui répond au doigt, à 21 px du centre dans chaque direction (une cible voisine compte aussi)
  const targets = p => p.evaluate(() => {
    const layer = document.querySelector('#overlay.open .sheet:not(.sheet-kept):not(.nav-leaving), #overlay.open .center-modal') || document.querySelector('.view.active'), bad = [];
    const HIT = 'button,a[href],[role=button],[role=slider],label,input,summary'; const vis = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 4 && r.height > 4 && c.visibility !== 'hidden' && !e.disabled; };
    for (const b of layer.querySelectorAll(HIT)) { if (!vis(b) || b.parentElement.closest('button')) continue; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); if (r.width >= 43.5 && r.height >= 43.5) continue;
      const x = r.left + r.width / 2, y = r.top + r.height / 2, on = (dx, dy) => { const X = x + dx, Y = y + dy; if (X < 1 || Y < 1 || X > innerWidth - 1 || Y > innerHeight - 1) return true; const e = document.elementFromPoint(X, Y); return !!e && !!e.closest(HIT); };
      const miss = [r.height < 43.5 && !on(0, -21) && 'haut', r.height < 43.5 && !on(0, 21) && 'bas', r.width < 43.5 && !on(-21, 0) && 'gauche', r.width < 43.5 && !on(21, 0) && 'droite'].filter(Boolean);
      if (miss.length) bad.push(`${b.className || b.tagName} ${b.dataset.a || ''} ${Math.round(r.width)}×${Math.round(r.height)} (${miss})`); }
    return [...new Set(bad)]; });
  const details = async () => {
    const p = await open({ more: { targets: [{ id: 't1', exoId: 'dc_haltere', kind: 'kg', value: 24, start: 10, createdAt: '2026-11-01' }] } }), bad = {};
    const at = async (n, f) => { if (f) await p.evaluate(f); await wait(650); const l = await targets(p); if (l.length) bad[n] = l; };
    await at('accueil'); for (const t of ['progress', 'history', 'profil']) await at(t, `switchTab('${t}')`);
    for (const v of ['force', 'exos', 'stats', 'muscles']) { await p.evaluate(v => ACT.progressGo({ v }), v); await at('progres ' + v); }
    for (const f of ['openObjectif', 'openGoals', 'openTargets', 'openMotivation', 'openBody', 'openEquip', 'openExoPrefs', 'openSessionPrefs', 'openAppearance', 'openAscLevel', 'openData', 'openAbout', 'openMyTpls', 'openWeek', 'openHero', 'chooseSession', 'openTrophies'])
      { await p.evaluate(() => { if (sheetShown()) closeSheet(); }); await wait(420); await at(f, `ACT.${f}({}, null)`); }
    await p.evaluate(() => closeSheet()); await wait(420); await at('détail', `ACT.openSessionDetail({ id: 'lundi' })`); await p.evaluate(() => closeSheet()); await wait(420); await at('fiche', `ACT.showExoInfo({ id: 'dc_haltere' })`); await p.evaluate(() => closeSheet()); await wait(420); await at('courbe d\'un exercice', `ACT.openExoChart({ id: 'dc_haltere' })`);
    await p.context().close(); log('Cibles trop petites :', JSON.stringify(bad, null, 1)); const n = Object.values(bad).flat().length; if (n) fail(`${n} cibles de moins de 44 px`);
    // l'ancien onglet « Objectifs et défis » gardé en mémoire (mise à jour en cours de route) : on rouvre Progrès, tout court
    { const q = await open({}); await q.addInitScript(k => localStorage.setItem(k, JSON.stringify({ tab: 'progress', st: 0, pt: 'medals', at: Date.now() })), await q.evaluate(() => RESUME_KEY)); await q.reload(); await q.waitForSelector('#splash', { state: 'detached', timeout: 15000 }); await wait(600);
      const r = await q.evaluate(() => ({ tab: currentTab, pt: progressTab, h1: (document.querySelector('.view.active .lt') || {}).textContent, more: !!document.querySelector('.pg-more') })); log('Reprise :', JSON.stringify(r)); if (r.tab !== 'progress' || r.pt !== 'overview' || !r.more) fail('reprise sur un onglet qui n\'existe plus'); await q.context().close(); }
    // rien de coupé dans les feuilles à 320 px, texte normal puis agrandi
    { const q = await open({ more: { body: [{ d: '2026-12-20', kg: 72.5 }] } }, { viewport: { width: 320, height: 568 } }), cut = {}; await tab(q, 'profil');
      for (const px of [17, 20]) { await q.evaluate(px => { document.documentElement.style.fontSize = px + 'px'; }, px);
        for (const f of ['', 'openObjectif', 'openTargets', 'openSessionPrefs', 'openEquip', 'openData']) { if (f) await q.evaluate(f => ACT[f]({}), f); await wait(f ? 600 : 100);
          const c = await q.evaluate(() => { const L = document.querySelector('#overlay.open .sheet') || document.querySelector('.view.active'); return [...L.querySelectorAll('.t,.val,.chip,.s,.ph-name')].filter(e => e.offsetWidth && !e.querySelector('.chip-x') && (e.scrollWidth > e.clientWidth + 1 || /…/.test(e.innerText) || e.scrollHeight > e.clientHeight + 6)).map(e => e.innerText.trim().slice(0, 24)); });
          if (c.length) cut[px + ' ' + (f || 'profil')] = c; if (f) { await q.evaluate(() => closeSheet()); await wait(380); } } }
      log('Textes coupés à 320 px :', JSON.stringify(cut)); if (Object.keys(cut).length) fail('rien de coupé à 320 px'); await q.context().close(); }
    // les derniers records : le nom de l'exercice en entier, même à 320 px
    { const q = await open({}, { viewport: { width: 320, height: 568 } }); await tab(q, 'progress'); const c = await q.evaluate(() => [...document.querySelectorAll('.pg-recs .t')].filter(e => e.scrollHeight > e.clientHeight + 6).map(e => e.innerText)); log('Records coupés à 320 px :', JSON.stringify(c)); if (c.length) fail('noms des records entiers'); await q.context().close(); }
    // calendrier : jours à venir lisibles, résumé du mois sur une ligne à 320 px
    for (const theme of ['light', 'dark']) { const q = await open({ settings: { theme } }, { viewport: { width: 320, height: 568 } }); await tab(q, 'history'); if (theme === 'light') await q.shot('seances_320');
      const c = await q.evaluate(() => { const L = s => { const m = s.match(/[\d.]+/g).map(Number).slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * m[0] + .7152 * m[1] + .0722 * m[2]; }; const f = document.querySelector('.hc-n.fut'), a = L(getComputedStyle(f).color), b = L(getComputedStyle(document.querySelector('.hc-card')).backgroundColor), s = document.querySelector('.hc-title span'), g = document.createRange(); g.selectNodeContents(s);
        return { k: +((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(2), lines: new Set([...g.getClientRects()].map(r => Math.round(r.top))).size, txt: s.innerText, wide: document.documentElement.scrollWidth - innerWidth }; });
      log('Calendrier', theme, ':', JSON.stringify(c)); if (c.k < 4.5) fail(`jours à venir lisibles (${theme} : ${c.k})`); if (c.lines !== 1 || c.wide > 0) fail('résumé du mois sur une ligne à 320 px'); await q.context().close(); }
  };

  const parts = { progres, courbe, debut, seances, profil, details };
  const run = ONLY.length ? ONLY : Object.keys(parts);
  for (const k of run) { try { await parts[k](); } catch (e) { errors.push(`ASSERT: ${k} : ` + String(e.message || e).split('\n')[0]); } }
  await browser.close();
  errors.forEach(e => log(e)); log(errors.length ? 'ERRORS: ' + errors.length : '=== NO ERRORS ===');
  process.exit(errors.length ? 1 : 0);
})();
