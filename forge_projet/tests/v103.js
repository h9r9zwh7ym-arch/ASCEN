// 2.36.0 : la goutte de la barre des menus vit comme celle d'iOS 26 (soulevée, étirée, tremblote en se posant), sans jamais sortir
// de la barre, même d'un bout à l'autre : son dépassement ne grandit pas avec la distance.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); let bad = 0;
  const ok = (c, m, d) => { console.log((c ? '✓ ' : '✗ ASSERT: ') + m + (d !== undefined ? ' : ' + JSON.stringify(d) : '')); if (!c) bad++; };
  for (const width of [320, 390, 430]) {
    const c = await b.newContext({ viewport: { width, height: 844 }, hasTouch: true, isMobile: true }), p = await c.newPage(); p.on('pageerror', e => ok(false, e.message));
    await p.addInitScript(() => localStorage.setItem('forge.v1', JSON.stringify({ meta: { onboarded: true }, settings: { name: 'Y' }, sessions: [], goals: { daysPerWeek: 3 } })));
    await p.goto('file://' + path.resolve(process.argv[2] || 'dist/forge.html')); await p.waitForSelector('#splash', { state: 'detached' }); await p.waitForTimeout(900);
    const cdp = await c.newCDPSession(p), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    const rec = () => p.evaluate(() => { const bar = document.querySelector('.tabbar'), d = document.querySelector('.tab-l'), W = d.offsetWidth, H = d.offsetHeight; window.__r = { bord: 99, dehors: -99, plie: 0, max: 0, min: 9, haut: 0, tire: 0, loupe: 0, path: [] }; window.__go = 1; const B0 = bar.getBoundingClientRect();
      const f = () => { const D = d.getBoundingClientRect(), B = bar.getBoundingClientRect(), r = __r; r.bord = Math.min(r.bord, D.left, innerWidth - D.right, B.left, innerWidth - B.right, innerHeight - D.bottom); r.dehors = Math.max(r.dehors, B.left - D.left, D.right - B.right); r.max = Math.max(r.max, D.width / W); r.min = Math.min(r.min, D.width / W); r.haut = Math.max(r.haut, D.height / H);
        r.tire = Math.max(r.tire, Math.abs((B.left + B.right) - (B0.left + B0.right)) / 2); document.querySelectorAll('.tabbtn svg').forEach(e => { r.loupe = Math.max(r.loupe, e.getBoundingClientRect().width / 25); }); document.querySelectorAll('.tabbtn .tl').forEach(e => { r.plie = Math.max(r.plie, Math.abs(new DOMMatrix(getComputedStyle(e).transform).c)); }); r.path.push((D.left + D.right) / 2); if (window.__go) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    const stop = () => p.evaluate(() => { window.__go = 0; const b = document.querySelector('.tabbtn.on').getBoundingClientRect(), a = __r.path, end = a[a.length - 1], bar = document.querySelector('.tabbar'), o = {}; for (const k of ['bord', 'dehors', 'plie', 'max', 'min', 'haut', 'tire', 'loupe']) o[k] = +__r[k].toFixed(2);
      const left = [bar, ...bar.querySelectorAll('.tab-l,svg,.tl')].some(e => e.style.transform || e.style.scale || e.style.translate || e.getAnimations().length) || /held|drag|fly/.test(bar.className);
      return { ...o, retour: +Math.max(...a.map(x => end > a[0] ? x - end : end - x)).toFixed(1), pose: Math.abs(end - (b.left + b.right) / 2) < 1 && !left }; });
    const mid = id => p.evaluate(id => { const r = document.querySelector(`.tabbtn[data-id="${id}"]`).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, id);
    for (const [id, n] of [['profil', 'gauche → droite'], ['today', 'droite → gauche'], ['progress', 'un cran']]) {
      const [x, y] = await mid(id); await rec(); await T('touchStart', x, y); await p.waitForTimeout(50); await T('touchEnd'); await p.waitForTimeout(1000); const r = await stop();
ok(r.pose && r.bord >= 4 && r.dehors <= 0 && r.retour <= 9, `${width} px, ${n} : posée juste, loin du bord de l'écran, petit rebond`, r); ok(r.max > 1.1 && r.min < .995 && r.haut > 1.08 && r.loupe > 1.08 && r.plie > .1, `${width} px, ${n} : elle se soulève, s'étire, puis s'écrase, et plie ce qu'elle survole`);
    }
    const [x0, y0] = await mid('progress'); await rec(); await T('touchStart', x0, y0); for (const to of [width - 8, 8, width - 8]) { for (let i = 1; i <= 7; i++) { await T('touchMove', x0 + (to - x0) * i / 7, y0); await p.waitForTimeout(12); } await p.waitForTimeout(90); } await T('touchEnd'); await p.waitForTimeout(900);
    const g = await stop(); ok(g.bord >= 4 && g.dehors <= 0 && g.pose, `${width} px, glissé vite d'un bord à l'autre : jamais hors de l'écran`, g); ok(g.tire > 1, `${width} px : tirée au bout, elle entraîne la barre`);
    // touchers en rafale, en plein trajet : aucun saut
    await rec(); for (const id of ['today', 'profil', 'today', 'progress']) { const [x, y] = await mid(id); await T('touchStart', x, y); await p.waitForTimeout(30); await T('touchEnd'); await p.waitForTimeout(90); } await p.waitForTimeout(1100);
    const q = await stop(), saut = await p.evaluate(() => Math.max(...__r.path.slice(1).map((x, i) => Math.abs(x - __r.path[i]))) / document.querySelector('.tab-l').offsetWidth); ok(q.pose && q.bord >= 4 && q.dehors <= 0 && saut < .75, `${width} px, touchers en rafale : elle repart d'où elle est`, [q, +saut.toFixed(2)]);
    await c.close();
  }
  await b.close(); console.log(bad ? 'ERRORS: ' + bad : '=== NO ERRORS ==='); process.exit(bad ? 1 : 0);
})();
