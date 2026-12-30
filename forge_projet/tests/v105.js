// 2.34.1 : retour en glissant : l'écran retrouvé arrive une seule fois (signalé : il sautait à gauche puis glissait à nouveau) ;
// « Ma semaine » sans « Prochain cap ».
const { chromium } = require('playwright'); const APP = 'file://' + process.argv[2]; const fs = require('fs');
const OUT = (process.env.OUT_DIR || __dirname + '/out') + '/v105'; fs.mkdirSync(OUT, { recursive: true });
const errors = []; const ok = (c, t, d) => { const m = t + (d === undefined ? '' : ' : ' + JSON.stringify(d)); if (c) console.log('✓ ' + m); else { errors.push(m); console.log('✗ ASSERT: ' + m); } };
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), c = await b.newContext({ viewport: { width: 428, height: 926 }, hasTouch: true, isMobile: true }), p = await c.newPage(); p.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  await p.addInitScript(() => { const D = n => { const d = new Date(Date.now() - n * 864e5); return d.toLocaleDateString('sv'); }, s = n => Array.from({ length: n }, () => ({ reps: 10, weight: 12, done: true }));
    localStorage.setItem('forge.v1', JSON.stringify({ meta: { onboarded: true, backupNudgeAt: Date.now() }, settings: { theme: 'light' }, goals: { daysPerWeek: 2 }, equipment: { owned: { dumbbells: true, bench: true }, weights: { dumbbells: [8, 10, 12] } }, templates: [{ id: 'T', n: 'Bras', exos: [{ exoId: 'curl_marteau', sets: 3 }] }], sessions: Array.from({ length: 10 }, (_, i) => ({ id: 's' + i, date: D(40 - 4 * i), durationSec: 1600, exos: [{ exoId: 'dc_haltere', sets: s(4) }] })) })); });
  await p.goto(APP); await p.waitForSelector('#splash', { state: 'detached', timeout: 9000 }); await p.waitForTimeout(600); const cdp = await c.newCDPSession(p), w = ms => p.waitForTimeout(ms);
  const T = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: 500 }] });
  // suit l'écran affiché image par image ; après s'être approché de sa place, il ne doit plus jamais s'en éloigner
  const swipe = async (to, sel) => { await p.evaluate(sel => { window.__x = []; window.__on = 1; (function f() { if (!window.__on) return; const q = document.querySelector(sel), e = q && (q.closest('.sheet') || q); __x.push(e ? +e.getBoundingClientRect().left.toFixed(1) : null); requestAnimationFrame(f); })(); }, sel);
    await T('touchStart', 6); for (let i = 1; i <= 8; i++) { await T('touchMove', 6 + (to - 6) * i / 8); await w(16); } await T('touchEnd'); await w(30);
    const pose = await p.evaluate(() => { const x = e => e ? new DOMMatrix(e.style.transform || 'none').e : null; return { sous: x(document.querySelector('.nav-under')), dessus: x(document.querySelector('.nav-top')), l: innerWidth }; }); await w(1300);
    return p.evaluate(() => { window.__on = 0; const x = __x.filter(v => v != null), rest = x[x.length - 1], far = x.map(v => Math.abs(v - rest)), i = far.indexOf(Math.max(...far)); let near = Infinity, back = 0; far.slice(i).forEach(v => { near = Math.min(near, v); back = Math.max(back, v - near); }); return { rest, loin: far[i], retour: +back.toFixed(1), tr: [...document.querySelectorAll('#overlay .sheet')].map(e => e.style.transition + e.style.transform).join('') }; }).then(r => ({ ...r, pose })); };
  // Safari rejouait le trajet depuis la place du doigt : elle ne doit plus être notée une fois le doigt levé
  const fini = (r, back) => r.pose.sous !== null && (back ? Math.abs(r.pose.sous) < 1 && r.pose.dessus > r.pose.l * .9 : Math.abs(r.pose.dessus) < 1) && !r.tr;
  await p.evaluate(() => ACT.openWeek()); await w(900); const wk = await p.innerText('#overlay .wk-body'); await p.screenshot({ path: OUT + '/semaine.png' });
  ok(!/Prochain|Record à battre|À surveiller/i.test(wk) && /Objectif de la semaine/.test(wk), 'Ma semaine : plus de « Prochain cap »');
  await p.click('#overlay [data-a="openObjectif"]'); await w(900);
  const a = await swipe(260, '#overlay .wk-body'); ok(a.loin > 30 && a.retour < 1.5 && fini(a, 1), 'Objectif → Ma semaine : arrive une seule fois', a);
  await p.click('#overlay [data-a="openObjectif"]'); await w(900);
  const n = await swipe(50, '#overlay #objBody'); ok(n.loin > 15 && n.retour < 1.5 && fini(n, 0) && await p.evaluate(() => sheetStack.length === 1), 'geste à peine amorcé : Objectif revient, une seule fois', n);
  await p.evaluate(() => { closeSheet(); switchTab('progress'); progSet('exos'); }); await w(700);
  const g = await swipe(260, '#v-progress'); ok(g.retour < 1.5 && fini(g, 1), 'Tes exercices → Progrès : arrive une seule fois', g);
  // 2.35.0 : Tes exercices rangés par ce qu'ils disent ; le doigt glisse d'une semaine à l'autre
  await p.evaluate(() => { const D = n => addDaysISO(todayISO(), -n), st = (reps, weight) => [1, 2].map(() => ({ reps, ...(weight ? { weight } : {}), done: true })), mk = (k, exos) => ({ id: 'z' + k, date: D(k), durationSec: 1500, exos });
    S.sessions = [mk(40, [{ exoId: 'pompes', sets: st(8) }, { exoId: 'planche', sets: st(40) }, { exoId: 'curl_marteau', sets: st(10, 10) }, { exoId: 'fentes_avant', sets: st(12) }]), ...[12, 8].map(k => mk(k, [{ exoId: 'pompes', sets: st(16) }, { exoId: 'fentes_avant', sets: st(10) }])), mk(3, [{ exoId: 'pompes', sets: st(16) }, { exoId: 'planche', sets: st(45) }, { exoId: 'curl_marteau', sets: st(10, 10) }, { exoId: 'fentes_avant', sets: st(10) }, { exoId: 'superman', sets: st(13) }])]; sessionTouched(); ACT.progressTab({ v: 'exos', instant: true }); }); await w(500);
  const gr = await p.evaluate(() => [...document.querySelectorAll('#v-progress .xt-h')].map(h => h.innerText + ':' + [...h.nextElementSibling.querySelectorAll('.xt')].map(e => e.dataset.id).join('+')).join(' '));
  ok(gr === 'En progrès:pompes+planche Stables:curl_marteau En baisse:fentes_avant Fait une seule fois:superman', 'les quatre groupes, le plus gros gain d\'abord', gr);
  await p.evaluate(() => ACT.progressTab({ v: 'overview', instant: true })); await w(500); await p.evaluate(() => document.querySelector('.pg-weeks').scrollIntoView({ block: 'center' })); await w(200);
  const bx = await p.locator('.pg-weeks').boundingBox(), F = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: bx.y + 50 }] });
  const nW = await p.locator('.pg-weeks button').count(); const cw = await p.evaluate(() => document.querySelector('.pg-weeks button').offsetWidth);
  await F('touchStart', bx.x + cw * (nW - .5)); for (let i = nW - 1; i >= 1; i--) { await F('touchMove', bx.x + cw * (i + .5)); await w(20); } await F('touchEnd'); await w(200);
  const sel = await p.evaluate(() => ({ i: [...document.querySelectorAll('.pg-weeks button')].findIndex(b => b.getAttribute('aria-pressed') === 'true'), t: document.querySelector('.pg-wk b').innerText, tab: currentTab + progressTab })); ok(sel.i === 1 && /^Du /.test(sel.t) && sel.tab === 'progressoverview', 'glisser sur les barres change de semaine', sel);
  await b.close(); console.log(errors.length ? 'ERRORS: ' + errors.length + '\n' + errors.join('\n') : '=== NO ERRORS ==='); process.exit(errors.length ? 1 : 0);
})();
