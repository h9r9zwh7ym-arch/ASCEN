// 2.28.0 : déplacer un exercice ne tire plus la feuille ; en séance, l'exercice suivant suit le doigt ; le lancement est continu.
// node tests/v99.js dist/forge.html
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const OUT = path.join(process.env.OUT_DIR || path.join(__dirname, 'out'), 'v99'); fs.mkdirSync(OUT, { recursive: true });
const APP = 'file://' + path.resolve(process.argv[2]);
(async () => {
  const b = await chromium.launch(), wait = ms => new Promise(r => setTimeout(r, ms)); let bad = 0;
  const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ASSERT: ') + m + (c ? '' : ' : ' + JSON.stringify(x))); if (!c) bad++; };
  const seed = o => { if (localStorage.getItem('__v99')) return; localStorage.setItem('__v99', '1');
    const iso = k => { const d = new Date(); d.setDate(d.getDate() - k); return d.toLocaleDateString('sv'); }, ex = (exoId, n) => ({ exoId, sets: Array.from({ length: n }, () => ({ reps: 10, weight: 12, done: true })) });
    localStorage.setItem('forge.v1', JSON.stringify({ meta: { onboarded: true, lastBackup: iso(0), backupSessions: 9 }, profile: {}, settings: { theme: o.theme || 'light', liveDark: !o.clair, flow: o.flow || 'circuit', warmup: false, name: 'Yaya', deloadTips: false }, sessions: [{ id: 's', date: iso(9), durationSec: 2400, name: 'Haut', exos: [ex('dc_haltere', 4)] }], goals: { daysPerWeek: 3 },
      templates: [{ id: 'A', n: 'Haut', days: [0, 1, 2, 3, 4, 5, 6], since: iso(30), exos: ['dc_haltere', 'curl_biceps', 'planche', 'rowing_deux_halteres'].map(exoId => ({ exoId, sets: 3 })) }], equipment: { owned: { bodyweight: true, dumbbells: true, bench: true }, weights: { dumbbells: [10, 12, 14] } } })); };
  const one = async (name, o) => {
    const c = await b.newContext({ viewport: { width: o.w || 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, ...(o.ctx || {}) }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(seed, o); await p.goto(APP); await p.waitForSelector('#splash', { state: 'detached', timeout: 15000 }); await wait(1500);
    const cdp = await c.newCDPSession(p), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), still = !!o.ctx, W = o.w || 390, X = k => Math.round(W * k);
    const drag = async (x0, y0, x1, y1, n) => { for (let i = 1; i <= n; i++) { await T('touchMove', x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); await wait(16); } };
    // 1. déplacer un exercice dans une feuille : seule la ligne bouge
    await p.evaluate(() => { switchTab('profil'); openTplEditor('A'); }); await wait(800);
    const R = await p.evaluate(() => [...document.querySelectorAll('.te-row')].map(r => { const q = r.getBoundingClientRect(); return { x: q.x + 130, y: q.y + q.height / 2 }; }));
    await T('touchStart', R[0].x, R[0].y); await wait(420); await drag(R[0].x, R[0].y, R[0].x, R[2].y + 8, 14); await wait(250);
    const s = await p.evaluate(() => ({ sheet: Math.round(new DOMMatrix(getComputedStyle(document.querySelector('.sheet')).transform).m42), on: !!document.querySelector('.lifted'), scrim: +getComputedStyle(document.querySelector('#overlay .scrim')).opacity })); await p.screenshot({ path: `${OUT}/${name}_glisser.png` }); await T('touchEnd'); await wait(700);
    const s2 = await p.evaluate(() => ({ open: !!document.querySelector('#overlay.show .te-row'), o: tplEdit && tplEdit.exos.map(e => e.exoId)[2] })); ok(s.on && s.sheet === 0 && s.scrim === 1 && s2.open && s2.o === 'dc_haltere', name + ' : déplacer un exercice ne tire pas la page', { s, s2 });
    const hd = await p.evaluate(() => { const r = document.querySelector('.sheet-hd').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + 10 }; }); await p.evaluate(() => { tplEdit.dirty = false; }); await T('touchStart', hd.x, hd.y); await drag(hd.x, hd.y, hd.x, hd.y + 400, 10); await T('touchEnd'); await wait(600);
    ok(await p.evaluate(() => !document.querySelector('#overlay.show')), name + ' : la feuille se ferme toujours en la tirant vers le bas');
    // 2. le lancement : rien n'est coupé net, l'anneau voyage
    await p.evaluate(() => { closeSheet(); switchTab('today'); }); await wait(1600);
    const L = await p.evaluate(async () => { const h = document.querySelector('#homeRing').getBoundingClientRect(), out = []; ACT.startTemplate({ id: 'A' }); const t0 = performance.now(); let g = 0; while (performance.now() - t0 < 1500) { const r = document.querySelector('#liveRing').getBoundingClientRect(), G = document.querySelector('.launch-ghost'); if (G) g++; out.push([performance.now() - t0, r.x + r.width / 2, r.y + r.height / 2, r.width, G ? +getComputedStyle(G).opacity : 0]); await new Promise(requestAnimationFrame); }
      return { d0: Math.hypot(out[0][1] - h.x - h.width / 2, out[0][2] - h.y - h.height / 2), g, first: out[0][4], n: new Set(out.map(q => Math.round(q[2] * 2))).size, left: document.querySelectorAll('.launch-ghost').length, segs: Object.keys(liveRing.cur).filter(k => /^v\d+t$/.test(k)).length, old: ['vt', 'mt'].some(k => liveRing.cur[k]) }; });
    ok((still ? L.g === 0 : L.d0 < 6 && L.g > 4 && L.first > .9 && L.n > 6) && !L.left && !L.old && L.segs > 1, name + ' : au lancement, l\'accueil s\'efface pendant que l\'anneau rejoint sa place', L); await p.screenshot({ path: `${OUT}/${name}_seance.png` });
    // 3. changer d'exercice au doigt
    const pos = () => p.evaluate(() => { const c = document.querySelector('.focus-card'), g = document.querySelector('.sx-peek .sx-ex'), x = e => e ? Math.round(e.getBoundingClientRect().x) : null, r = document.querySelector('#liveRing').getBoundingClientRect(); return { a: x(c.querySelector('.sx-ex')), g: x(g), gt: g && g.querySelector('.sx-name').textContent, ring: Math.round(r.x), i: liveFocusIdx, ids: document.querySelectorAll('#liveRing').length, go: x(c.querySelector('.sx-go')) }; });
    const p0 = await pos(); await T('touchStart', X(.84), 420); await drag(X(.84), 420, X(.46), 420, 12); const p1 = await pos(); await p.screenshot({ path: `${OUT}/${name}_suivant.png` });
    ok(p1.g != null && /Curl/.test(p1.gt) && p1.g > p1.a && p1.a < p0.a - 80 && p1.ring === p0.ring && p1.go === p0.go && p1.ids === 1 && p1.i === 0, name + ' : l\'exercice suivant suit le doigt, l\'anneau et le bouton restent en place', { p0, p1 });
    await T('touchEnd'); const mv = await p.evaluate(async () => { const xs = []; const t0 = performance.now(); while (performance.now() - t0 < 700) { xs.push(Math.round(document.querySelector('.focus-card .sx-ex').getBoundingClientRect().x)); await new Promise(requestAnimationFrame); } return { n: new Set(xs).size, end: xs[xs.length - 1], back: xs.some((x, i) => i && x > xs[i - 1] + 1), t: document.querySelector('.focus-card .sx-name').textContent, i: liveFocusIdx, peek: document.querySelectorAll('.sx-peek').length }; });
    ok(mv.i === 1 && /Curl/.test(mv.t) && mv.end === p0.a && !mv.peek && !mv.back && (still ? mv.n <= 3 : mv.n > 5), name + ' : il se pose d\'un seul mouvement', mv);
    // petit geste : retour ; geste interrompu : tout revient
    await T('touchStart', 200, 420); await drag(200, 420, 165, 420, 12); await wait(200); await T('touchEnd'); await wait(700); const bk = await pos(); ok(bk.i === 1 && bk.a === p0.a && bk.g == null, name + ' : un petit geste revient en place', bk);
    // vers l'arrière, puis valider pendant que ça glisse encore
    const nb = await p.evaluate(() => { const r = document.querySelector('.sx-c .bs-val').getBoundingClientRect(), g = document.querySelector('.focus-card .sx-go .btn').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, gx: g.x + g.width / 2, gy: g.y + g.height / 2 }; });
    // le glissé part du grand chiffre, puis un vrai toucher sur le bouton
    await T('touchStart', nb.x, nb.y); await drag(nb.x, nb.y, nb.x + W * .32, nb.y, 8); await T('touchEnd'); await wait(still ? 500 : 200); await T('touchStart', nb.gx, nb.gy); await wait(50); await T('touchEnd'); await wait(200); const vq = await p.evaluate(() => S.draft.exos.map(e => e.sets.filter(q => q.done).length)); ok(vq[0] === 1 && vq[1] === 0, name + ' : on peut valider sans attendre la fin du mouvement', vq);
    // après le repos, l'exercice suivant arrive avec le même mouvement
    await wait(1700); await p.evaluate(() => { const k = document.querySelector('[data-a="restSkip"]'); if (k) k.click(); }); await wait(900); const af = await pos(); ok(af.i === (o.flow === 'classic' ? 0 : 1) && af.a === p0.a && af.g == null && af.ids === 1, name + ' : après le repos, tout est en place', af);
    ok(!errs.length, name + ' : aucune erreur', errs); await c.close(); };
  await Promise.all([one('sombre', {}), one('clair', { clair: true, flow: 'classic' }), one('petit', { w: 320 }), one('reduit', { ctx: { reducedMotion: 'reduce' } })].map(x => x.catch(e => ok(false, 'arrêt', e.message.slice(0, 300)))));
  console.log(bad ? 'ERRORS: ' + bad : '=== NO ERRORS ==='); await b.close(); process.exit(bad ? 1 : 0);
})();
