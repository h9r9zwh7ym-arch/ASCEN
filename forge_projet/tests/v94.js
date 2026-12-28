// 2.23.0 : les trophées s'ouvrent sans à-coup : rien de lourd pendant que la page glisse, jamais de médaille vide,
// la fiche répond tout de suite, les vignettes ne changent pas d'aspect sous les yeux, et tout toucher rapide est encaissé.
const path = require('path'), { chromium } = require('playwright'), APP = 'file://' + path.resolve(process.argv[2]);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(), w = ms => p.waitForTimeout(ms); let bad = 0;
  p.on('pageerror', e => { console.log('✗ ASSERT: erreur', e.message); bad++; }); const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ASSERT: ') + m + ' ' + JSON.stringify(x)); if (!c) bad++; };
  await p.addInitScript(() => { window.__gl = 0; const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { if (/webgl/.test(t) && !this._vu) { this._vu = 1; window.__gl++; } return g.call(this, t, ...a); };
    if (localStorage.getItem('forge.v1')) return; const iso = k => { const d = new Date(); d.setDate(d.getDate() - k); return d.toLocaleDateString('sv'); }, ss = []; for (let k = 120; k > 0; k -= 3) ss.push({ id: 's' + k, date: iso(k), durationSec: 2400, name: 'Haut', exos: ['dc_haltere', 'pompes'].map(e => ({ exoId: e, sets: [1, 2, 3].map(() => ({ reps: 10, weight: e === 'pompes' ? null : 12, done: true })) })) });
    localStorage.setItem('forge.v1', JSON.stringify({ meta: { onboarded: true, lastBackup: '2099-01-01' }, profile: {}, settings: { theme: 'light' }, goals: { daysPerWeek: 3 }, sessions: ss, templates: [], equipment: { owned: { bodyweight: true, dumbbells: true, bench: true } } })); });
  await p.goto(APP); await p.waitForSelector('#splash', { state: 'detached', timeout: 15000 }); await w(2500);
  // une médaille est visible si son dessin l'est, ou si la 3D a déjà été dessinée
  await p.evaluate(() => { window.__vide = 0; const f = () => { [['#t3dStage'], ['#t3dBig']].forEach(([s]) => { const h = document.querySelector(s); if (!h) return; const d = h.querySelector('.t3d-fallback'), cv = h.querySelector('canvas'); const vu = (d && +getComputedStyle(d).opacity > .05) || (cv && T3D.ctx && T3D.ctx.renderer.info.render.frame > 0 && cv.width > 0); if (!vu) window.__vide++; }); requestAnimationFrame(f); }; f(); });
  await p.evaluate(() => { window.__t0 = performance.now(); ACT.openTrophies(); window.__open = performance.now() - __t0; }); const calme = await p.evaluate(() => new Promise(r => setTimeout(() => r({ moteur: !!T3D.ctx, script: !!window.FORGE_THREE, ms: Math.round(window.__open) }), 330)));
  ok(!calme.moteur && !calme.script && calme.ms < 250, 'rien de lourd pendant que la page glisse', calme);
  // la fiche s'ouvre au toucher, même si la 3D n'est pas prête
  const f = await p.evaluate(async () => { const t = performance.now(); document.querySelector('.trophies-body [data-a=showMedal]').click(); while (!document.querySelector('.t3d-full') && performance.now() - t < 3000) await new Promise(requestAnimationFrame); return { ms: Math.round(performance.now() - t), nom: (document.querySelector('.t3d-name') || {}).textContent }; });
  ok(f.ms < 200 && f.nom, 'fiche ouverte au toucher', f);
  await p.waitForSelector('#t3dBig.live', { timeout: 20000 }); await w(500); const g = await p.evaluate(() => ({ canvas: !!document.querySelector('#t3dBig canvas'), id: T3D.ctx.id, detail: T3D.ctx.detail })); ok(g.canvas && g.id === g.detail, 'puis la médaille en 3D', g);
  await p.evaluate(() => t3dClose()); await p.waitForSelector('#t3dStage.live', { timeout: 20000 }); await w(400); const s = await p.evaluate(() => ({ id: T3D.ctx.id, f: t3dFeatured().id, full: !!document.querySelector('.t3d-full') })); ok(s.id === s.f && !s.full, 'fermée : la carte retrouve sa médaille', s);
  // « Tous les trophées » : la carte qui part garde sa médaille, les vignettes ne changent pas
  const n = await p.evaluate(async () => { ACT.allMedals(); for (let i = 0; i < 12; i++) { await new Promise(requestAnimationFrame); const cv = [...document.querySelectorAll('canvas.t3d-canvas')].find(c => c !== T3D.ctx.canvas); if (cv) { const x = cv.getContext('2d'), d = x && x.getImageData(0, 0, cv.width, cv.height).data; let k = 0; if (d) for (let j = 3; j < d.length; j += 4) if (d[j] > 40) k++; return { copie: k }; } } return { copie: -1 }; });
  ok(n.copie > 500, 'pendant le passage, la médaille reste dessinée', n);
  await w(3500); const v = await p.evaluate(() => ({ svg: document.querySelectorAll('.medal-card .medal-svg').length, img: document.querySelectorAll('img.medal-3d').length, gl: window.__gl })); ok(v.svg > 20 && !v.img && v.gl <= 2, 'vignettes stables, un seul moteur 3D', v);
  // touchers rapides : ouvrir, fermer, rouvrir une autre
  await p.evaluate(async () => { const z = ms => new Promise(r => setTimeout(r, ms)), l = [...document.querySelectorAll('.medal-card')]; for (let i = 0; i < 5; i++) { l[i].click(); await z(120 + i * 90); t3dClose(); await z(60); } l[2].click(); }); await w(3500);
  const r = await p.evaluate(() => ({ n: document.querySelectorAll('.t3d-full').length, live: !!document.querySelector('#t3dBig.live'), id: T3D.ctx.id, detail: T3D.ctx.detail, nom: document.querySelector('.t3d-name').textContent, attendu: document.querySelectorAll('.medal-card')[2].innerText.split('\n')[0] })); ok(r.n === 1 && r.live && r.id === r.detail && r.nom === r.attendu, 'touchers rapides : la bonne fiche', r);
  const x = await p.evaluate(() => window.__vide); ok(x === 0, 'jamais de médaille vide', x);
  console.log(bad ? 'ERRORS: ' + bad : '=== NO ERRORS ==='); await b.close(); process.exit(bad ? 1 : 0);
})();
