// 2.29.1 : la goutte de la barre des menus ne sort jamais de la barre, même d'un bout à l'autre, au toucher comme au glissé.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); let bad = 0;
  const ok = (c, m, d) => { console.log((c ? '✓ ' : '✗ ASSERT: ') + m + (d !== undefined ? ' : ' + JSON.stringify(d) : '')); if (!c) bad++; };
  for (const width of [320, 390, 430]) {
    const c = await b.newContext({ viewport: { width, height: 844 }, hasTouch: true, isMobile: true }), p = await c.newPage(); p.on('pageerror', e => ok(false, e.message));
    await p.addInitScript(() => localStorage.setItem('forge.v1', JSON.stringify({ meta: { onboarded: true }, settings: { name: 'Y' }, sessions: [], goals: { daysPerWeek: 3 } })));
    await p.goto('file://' + path.resolve(process.argv[2] || 'dist/forge.html')); await p.waitForSelector('#splash', { state: 'detached' }); await p.waitForTimeout(900);
    const cdp = await c.newCDPSession(p), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    // bords réels de la goutte peinte (::before compris), image par image
    const rec = () => p.evaluate(() => { const bar = document.querySelector('.tabbar'), d = document.querySelector('.tab-l'), W = d.offsetWidth; window.__r = { out: 0, max: 0, n: 0, path: [] }; window.__go = 1;
      const f = () => { const B = bar.getBoundingClientRect(), D = d.getBoundingClientRect(), s = getComputedStyle(d, '::before'), m = new DOMMatrix(s.transform), ox = parseFloat(s.transformOrigin), k = D.width / W, l = D.left + (ox - ox * m.a) * k, r = l + W * m.a * k;
        __r.out = Math.max(__r.out, B.left - l, r - B.right); __r.max = Math.max(__r.max, (r - l) / W); __r.path.push(Math.round((l + r) / 2)); __r.n++; if (window.__go) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    const stop = () => p.evaluate(() => { window.__go = 0; const b = document.querySelector('.tabbtn.on').getBoundingClientRect(), a = __r.path, end = a[a.length - 1]; return { out: +__r.out.toFixed(1), max: +__r.max.toFixed(2), n: __r.n, pose: Math.abs(end - (b.left + b.right) / 2) < 1.5, retour: Math.max(...a.map(x => end > a[0] ? x - end : end - x)) }; });
    const mid = id => p.evaluate(id => { const r = document.querySelector(`.tabbtn[data-id="${id}"]`).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, id);
    for (const [id, n] of [['profil', 'gauche → droite'], ['today', 'droite → gauche'], ['progress', 'un cran']]) {
      const [x, y] = await mid(id); await rec(); await T('touchStart', x, y); await p.waitForTimeout(50); await T('touchEnd'); await p.waitForTimeout(1000); const r = await stop();
      ok(r.out <= 0 && r.retour <= 2 && r.pose, `${width} px, ${n} : dans la barre, sans rebond`, r); if (id !== 'progress') ok(r.max > 1.04, `${width} px, ${n} : la goutte s'étire encore un peu`, r.max);
    }
    const [x0, y0] = await mid('progress'); await rec(); await T('touchStart', x0, y0); for (const to of [width - 8, 8, width - 8]) { for (let i = 1; i <= 7; i++) { await T('touchMove', x0 + (to - x0) * i / 7, y0); await p.waitForTimeout(12); } await p.waitForTimeout(90); } await T('touchEnd'); await p.waitForTimeout(900);
    const g = await stop(); ok(g.out <= 0 && g.pose, `${width} px, glissé vite d'un bord à l'autre : dans la barre`, g);
    await c.close();
  }
  await b.close(); console.log(bad ? 'ERRORS: ' + bad : '=== NO ERRORS ==='); process.exit(bad ? 1 : 0);
})();
