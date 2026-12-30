// 2.27.0 : images de profil, dépliage et glisser-déposer animés, verre dépoli, Mes préférences et Muscles, plus de « Ton pourquoi ».
// node tests/v98.js dist/forge.html
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const OUT = path.join(process.env.OUT_DIR || path.join(__dirname, 'out'), 'v98'); fs.mkdirSync(OUT, { recursive: true });
const APP = 'file://' + path.resolve(process.argv[2]);
(async () => {
  const b = await chromium.launch(), wait = ms => new Promise(r => setTimeout(r, ms)); let bad = 0;
  const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ASSERT: ') + m + (c ? '' : ' : ' + JSON.stringify(x))); if (!c) bad++; };
  const seed = o => { if (localStorage.getItem('__v98')) return; localStorage.setItem('__v98', '1');
    const iso = k => { const d = new Date(); d.setDate(d.getDate() - k); return d.toLocaleDateString('sv'); }, ex = (exoId, n) => ({ exoId, sets: Array.from({ length: n }, () => ({ reps: 10, weight: 12, done: true })) });
    localStorage.setItem('forge.v1', JSON.stringify({ meta: { onboarded: true, lastBackup: iso(0), backupSessions: 9 }, profile: {}, settings: { theme: o.theme || 'light', name: 'Yaya', avatar: 'sommet', why: 'Rando', deloadTips: false }, sessions: [{ id: 's', date: iso(9), durationSec: 2400, name: 'Haut', exos: [ex('dc_haltere', 4)] }], goals: { daysPerWeek: 3, level: 'intermediaire', emphasis: { pect: 'prioriser' } },
      templates: [{ id: 'A', n: 'Haut', days: [], since: iso(30), exos: ['dc_haltere', 'curl_biceps', 'planche', 'rowing_deux_halteres'].map(exoId => ({ exoId, sets: 3 })) }], equipment: { owned: { bodyweight: true, dumbbells: true, bench: true }, weights: { dumbbells: [10, 12, 14] } } })); };
  const open = async (o = {}) => { const c = await b.newContext({ viewport: { width: o.w || 390, height: 844 }, deviceScaleFactor: 2, ...(o.ctx || {}) }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.addInitScript(seed, o); await p.goto(APP); await p.waitForSelector('#splash', { state: 'detached', timeout: 15000 }); await wait(900); p.shot = n => p.screenshot({ path: `${OUT}/${n}.png` }); return p; };
  const one = async (name, o) => { const p = await open(o);
    // profil
    await p.evaluate(() => { switchTab('profil'); ACT.editName(); }); await wait(500);
    const av = await p.evaluate(() => { document.querySelector('.av-opt[data-v="nuit"]').click(); return { n: document.querySelectorAll('.av-opt').length, big: !!document.querySelector('.av-big svg'), v: S.settings.avatar }; }); ok(av.n === 10 && av.big && av.v === 'nuit', name + ' : image de profil, avec un grand aperçu', av); await wait(300); await p.shot(name + '_profil');
    // mes préférences
    await p.evaluate(() => { closeSheet(); ACT.openGoals(); }); await wait(600); await p.shot(name + '_preferences');
    const g = await p.evaluate(() => { const B = document.querySelector('#goalsBody'); return { chips: B.querySelectorAll('.chips').length, segs: B.querySelectorAll('.sg').length, fit: B.scrollHeight <= B.clientHeight + 1, over: B.scrollWidth > B.clientWidth + 1, m: (B.querySelector('[data-a="openMuscles"]') || {}).innerText, sq: [...B.querySelectorAll('.sg button')].some(x => x.scrollWidth > x.clientWidth + 1) }; });
    ok(!g.chips && g.segs === 1 && !g.over && !g.sq && !g.m && (o.w || g.fit), name + ' : préférences sur un écran, un seul style de choix', g);
    const s = await p.evaluate(() => { document.querySelector('#goalsBody [data-a="setLevel"][data-v="avance"]').click(); document.querySelector('#goalsBody [data-a="setSenior"]').click(); return [S.goals.level, S.goals.senior, document.querySelector('#goalsBody [data-a="setLevel"].on').dataset.v]; }); ok(s.join() === 'avance,true,avance', name + ' : chaque choix est gardé', s);
    // muscles
    await p.evaluate(() => { closeSheet(); ACT.openObjectif(); }); await wait(700); ok(/1 priorité/.test(await p.innerText('#objBody [data-a="openMuscles"]')), name + ' : Muscles, dans Objectif'); await p.click('#objBody [data-a="openMuscles"]'); await wait(700);
    const mu = await p.evaluate(() => { const q = document.querySelector('.em-body'); if (!q) return null; q.querySelector('[data-a="setEmphasis"][data-id="mollets"][data-v="eviter"]').click(); q.querySelector('[data-a="setEmphasis"][data-id="biceps"][data-v="prioriser"]').click(); q.querySelector('[data-a="setEmphasis"][data-id="pect"][data-v="normal"]').click(); return { e: S.goals.emphasis, rows: q.querySelectorAll('.em-row').length, map: !!q.querySelector('.mm'), over: q.scrollWidth > q.clientWidth + 1, cut: [...q.querySelectorAll('.em-row .t,.em-row button')].filter(x => x.scrollWidth > x.clientWidth + 1).map(x => x.innerText) }; });
    ok(mu && mu.rows === 11 && mu.map && !mu.over && !mu.cut.length && mu.e.mollets === 'eviter' && mu.e.biceps === 'prioriser' && (mu.e.pect || 'normal') === 'normal', name + ' : trois choix clairs par muscle', mu); await wait(400); await p.shot(name + '_muscles');
    // « Ton pourquoi »
    await p.evaluate(() => { closeSheet(); ACT.openSessionPrefs(); }); await wait(500); const w = await p.evaluate(() => ({ t: document.querySelector('#overlay .prefs-body').innerText, tip: (homeTip() || {}).k })); ok(!/pourquoi/i.test(w.t) && w.tip !== 'why', name + ' : plus de « Ton pourquoi »', w);
    // l'éditeur : dépliage
    await p.evaluate(() => { closeSheet(); openTplEditor('A'); }); await wait(700);
    const f = await p.evaluate(async () => { const H = () => Math.round(document.querySelector('.te-list').getBoundingClientRect().height), row = document.querySelectorAll('.te-row')[0], h0 = H(); row.querySelector('.row-main').click(); const hs = []; const t0 = performance.now(); while (performance.now() - t0 < 600) { await new Promise(requestAnimationFrame); hs.push(H()); } return { h0, h1: hs[hs.length - 1], mid: new Set(hs).size, same: row.isConnected && row.classList.contains('open') }; });
    ok(f.h1 > f.h0 + 80 && f.same && (o.ctx ? f.mid <= 2 : f.mid > 4), name + ' : l\'exercice se déplie en douceur', f); await p.shot(name + '_editeur');
    await p.evaluate(() => document.querySelectorAll('.te-row')[1].querySelector('.row-main').click()); await wait(600);
    const o1 = await p.evaluate(() => ({ open: [...document.querySelectorAll('.te-row')].map(r => +r.classList.contains('open')).join(''), ctl: document.querySelectorAll('.pl-ctl').length })); ok(o1.open === '0100' && o1.ctl === 1, name + ' : un seul exercice déplié', o1);
    await p.evaluate(() => document.querySelectorAll('.te-row')[1].querySelector('.row-main').click()); await wait(500);
    // glisser-déposer
    const box = i => p.evaluate(i => { const r = document.querySelectorAll('.te-row')[i].getBoundingClientRect(); return { x: r.x + 120, y: r.y + r.height / 2, h: r.height }; }, i), A = await box(0), C = await box(2);
    await p.mouse.move(A.x, A.y); await p.mouse.down(); await wait(450); await p.mouse.move(A.x, A.y + 20, { steps: 4 }); await p.mouse.move(A.x, C.y + 6, { steps: 10 }); await wait(350); await p.shot(name + '_glisser');
    const L = await p.evaluate(() => { const r = document.querySelector('.lifted'); if (!r) return null; const c = getComputedStyle(r); return { scale: +c.scale || 1, glass: c.backdropFilter || c.webkitBackdropFilter }; }); ok(L && L.scale > 1 && /blur/.test(L.glass), name + ' : la ligne soulevée est en verre, un peu plus grande', L);
    await p.mouse.up(); const land = await p.evaluate(() => { const r = document.querySelector('.landing'); return r ? +getComputedStyle(r).zIndex : 0; }); ok(land >= 5 || !!o.ctx, name + ' : elle se pose au-dessus des autres', land); await wait(700);
    const ord = await p.evaluate(() => ({ o: tplEdit.exos.map(e => e.exoId).join(), left: document.querySelectorAll('.lifted,.landing,.sorting').length })); ok(ord.o === 'curl_biceps,planche,dc_haltere,rowing_deux_halteres' && !ord.left, name + ' : l\'ordre est gardé', ord);
    // retirer
    await p.evaluate(() => document.querySelectorAll('.te-row')[1].querySelector('.row-main').click()); await wait(500); await p.evaluate(() => document.querySelector('.pl-rm').click()); await wait(600); const rm = await p.evaluate(() => [tplEdit.exos.length, document.querySelectorAll('.te-row').length]); ok(rm.join() === '3,3', name + ' : retirer un exercice referme sa place', rm);
    // verre : le bouton du bas flotte sur la liste, qui se lit jusqu'au bout
    const v = await p.evaluate(async () => { const B = document.querySelector('#tplEdBody'), F = document.querySelector('.sheet-ft'); B.scrollTop = 1e5; await new Promise(r => setTimeout(r, 100)); const last = [...B.children].pop().getBoundingClientRect(), f = F.getBoundingClientRect(); return { under: B.getBoundingClientRect().bottom > f.top + 10, clear: last.bottom <= f.top + 1, glass: getComputedStyle(F).backdropFilter }; }); ok(v.under && v.clear && /blur/.test(v.glass), name + ' : bouton du bas en verre, rien de caché dessous', v);
    await p.evaluate(() => { closeSheet(); switchTab('today'); }); await wait(500); await p.evaluate(() => ACT.tailorOpen({})); await wait(700);
    const tl = await p.evaluate(async () => { const F = document.querySelector('#overlay .sheet-ft'); if (!F) return null; const B = F.parentElement.querySelector('.sheet-body'); B.scrollTop = 1e5; await new Promise(r => setTimeout(r, 100)); const kids = [...B.children].filter(k => k.offsetHeight); return { gap: Math.round(F.getBoundingClientRect().top - kids.pop().getBoundingClientRect().bottom), ft: F.offsetHeight }; }); ok(tl && tl.gap >= 0, name + ' : adapter la séance, rien de caché sous le bouton', tl); await p.shot(name + '_adapter');
    ok(!p.errs.length, name + ' : aucune erreur', p.errs); await p.context().close(); };
  await Promise.all([one('clair', {}), one('sombre', { theme: 'dark' }), one('petit', { w: 320 }), one('reduit', { ctx: { reducedMotion: 'reduce' } })].map(x => x.catch(e => ok(false, 'arrêt', e.message.slice(0, 300)))));
  console.log(bad ? 'ERRORS: ' + bad : '=== NO ERRORS ==='); await b.close(); process.exit(bad ? 1 : 0);
})();
