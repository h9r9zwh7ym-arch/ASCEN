// Généré pour le dépôt : dossiers de sortie et navigateur configurables (voir tests/README.md)
const OUT_ROOT = process.env.OUT_DIR || require('path').join(__dirname, 'out'); require('fs').mkdirSync(OUT_ROOT, { recursive: true });
// 2.19.0 : la barre d'onglets en verre dépoli (une capsule qui flotte, la page passe dessous, la goutte suit l'onglet et le doigt).
// Parties au choix : node tests/v87.js dist/forge.html forme,lisible,geste,place,repli
const __pw = require('playwright'); const path = require('path'); const fs = require('fs');
const OUT = path.join(OUT_ROOT, 'v87'); fs.mkdirSync(OUT, { recursive: true });
const APP = 'file://' + path.resolve(process.argv[2]), ONLY = (process.argv[3] || '').split(',').filter(Boolean);
(async () => {
  const wk = process.env.ENGINE === 'webkit';
  const browser = await (wk ? __pw.webkit.launch() : __pw.chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }));
  const errors = []; const fail = m => errors.push('ASSERT: ' + m);
  const log = (...a) => console.log(`[${wk ? 'webkit' : 'chromium'}]`, ...a);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const seed = o => { if (localStorage.getItem('__v87')) return; localStorage.setItem('__v87', '1');
    const iso = k => { const d = new Date(); d.setDate(d.getDate() - k); return d.toLocaleDateString('sv'); }, ex = (exoId, weight) => ({ exoId, sets: [1, 2, 3, 4].map(() => ({ reps: 10, weight, done: true })) });
    const ss = Array.from({ length: 24 }, (_, i) => ({ id: 's' + i, date: iso(60 - 2.5 * i | 0), durationSec: 2700, name: 'Haut du corps', exos: [ex('dc_haltere', 10 + (i >> 3) * 2), ex('squat_gobelet', 12 + (i >> 3) * 2)] }));
    localStorage.setItem('forge.v1', JSON.stringify({ meta: { onboarded: true, lastBackup: iso(1), backupSessions: ss.length, recapSeen: iso(0).slice(0, 7) }, profile: {}, settings: { name: 'Camille', theme: o.theme || 'light', deloadTips: false }, sessions: ss,
      goals: { daysPerWeek: 3, level: 'intermediaire' }, equipment: { owned: { bodyweight: true, dumbbells: true, bench: true }, weights: { dumbbells: [8, 10, 12, 14, 16, 18, 20] } } })); };
  // safe : la marge du trait d'accueil d'un iPhone (34 px), simulée
  const open = async (o = {}, view) => {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true }, view || {}));
    const page = await ctx.newPage(); page.on('pageerror', e => errors.push(`PAGEERROR (${JSON.stringify(o)}): ` + e.message));
    page.cdp = wk ? null : await ctx.newCDPSession(page);
    if (page.cdp && o.safe) await page.cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 0, bottom: o.safe } });
    if (page.cdp && o.media) await page.cdp.send('Emulation.setEmulatedMedia', { features: o.media });
    if (o.init) await page.addInitScript(o.init);
    await page.addInitScript(seed, { theme: o.theme }); await page.goto(APP); await page.waitForSelector('#splash', { state: 'detached', timeout: 15000 }); await wait(500);
    page.shot = n => page.screenshot({ path: `${OUT}/${wk ? 'wk_' : ''}${n}.png` }); return page;
  };
  const bar = p => p.evaluate(() => { const t = document.querySelector('.tabbar'), r = t.getBoundingClientRect(), s = getComputedStyle(t), g = t.querySelector('.tab-l'), gr = g && g.getBoundingClientRect(), b = t.querySelector('.tabbtn.on').getBoundingClientRect();
    return { l: r.left, r: innerWidth - r.right, b: innerHeight - r.bottom, top: r.top, h: r.height, rad: parseFloat(s.borderTopLeftRadius), blur: s.backdropFilter || s.webkitBackdropFilter || '', a: +((s.backgroundColor.match(/[\d.]+/g) || [])[3] ?? 1),
      drop: gr ? Math.round(Math.abs((gr.left + gr.right) / 2 - (b.left + b.right) / 2)) : null, tab: currentTab, small: [...t.querySelectorAll('.tabbtn')].filter(e => { const x = e.getBoundingClientRect(); return x.width < 44 || x.height < 44; }).length }; });

  // ---------- 1. une capsule de verre qui flotte ----------
  const forme = async () => {
    for (const [w, h, safe] of [[390, 844, 34], [320, 568, 0], [430, 932, 34], [1024, 900, 0]]) {
      const p = await open({ safe }, { viewport: { width: w, height: h } }), b = await bar(p); log(`Barre ${w} :`, JSON.stringify(b));
      if (b.l < 8 || Math.abs(b.l - b.r) > 1 || b.b < 5 || b.b > 30) fail(`${w} px : la barre flotte, à l'écart des bords (${b.l}, ${b.r}, ${b.b})`);
      if (w > 600 && b.h && innerW(b, w) > 500) fail('grand écran : la capsule reste compacte');
      if (b.rad < b.h / 2 - 4) fail(`${w} px : une capsule arrondie`);
      if (!/blur\(/.test(b.blur) || b.a > .75) fail(`${w} px : du verre dépoli (${b.blur}, voile ${b.a})`);
      if (b.drop === null || b.drop > 1) fail(`${w} px : la goutte est sous l'onglet ouvert`);
      if (b.small) fail(`${w} px : onglets d'au moins 44 px`);
      await p.tap('.tabbtn[data-id="profil"]'); await wait(900); const c = await bar(p); if (c.tab !== 'profil' || c.drop === null || c.drop > 1) fail(`${w} px : la goutte rejoint Profil (${c.tab}, ${c.drop})`);
      await p.evaluate(() => switchTab('history')); await wait(900); const d = await bar(p); if (d.drop === null || d.drop > 1) fail(`${w} px : Toutes les séances, la goutte est sous Progrès`);
      if (w === 390) await p.shot('barre'); await p.context().close(); }
  };
  const innerW = (b, w) => w - b.l - b.r;

  // ---------- 2. lisible quel que soit ce qui défile dessous ----------
  const lisible = async () => { const res = {};
    for (const theme of ['light', 'dark']) { const p = await open({ theme, safe: 34 }), box = await p.evaluate(() => { const r = document.querySelector('.tabbar').getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; });
      const ink = await p.evaluate(() => [...document.querySelectorAll('.tabbtn')].map(b => getComputedStyle(b.querySelector('.tl')).color));
      await p.evaluate(() => { const d = document.createElement('div'); d.id = 'fond'; d.style.cssText = 'position:fixed;inset:0;z-index:29'; document.body.appendChild(d); document.querySelectorAll('.tabbtn>*').forEach(e => { e.style.visibility = 'hidden'; }); });
      for (const c of ['#000000', '#FFFFFF', '#F0562B', '#6D5DF0', '#169C8E']) { await p.evaluate(c => { document.getElementById('fond').style.background = c; }, c); await wait(80);
        const url = 'data:image/png;base64,' + (await p.screenshot({ clip: box })).toString('base64');
        const k = await p.evaluate(async ({ url, ink }) => { const i = new Image(); i.src = url; await i.decode(); const cv = document.createElement('canvas'); cv.width = i.width; cv.height = i.height; const g = cv.getContext('2d'); g.drawImage(i, 0, 0);
          const L = v => { const f = [...v].slice(0, 3).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
          return Math.min(...ink.map((c, n) => { const a = L(c.match(/[\d.]+/g).map(Number)), b = L(g.getImageData(Math.round(i.width * (n + .5) / ink.length), Math.round(i.height * .7), 1, 1).data); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); })); }, { url, ink });
        res[theme + c] = +k.toFixed(2); if (k < 4.5) fail(`${theme} : onglets lisibles sur ${c} (${k.toFixed(2)})`); }
      await p.context().close(); }
    log('Contrastes :', JSON.stringify(res));
  };

  // ---------- 3. la goutte se traîne du doigt ; un toucher simple marche toujours ----------
  const geste = async () => { if (wk) return;
    const p = await open({ safe: 34 }), at = async (type, x, y) => p.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' || type === 'touchCancel' ? [] : [{ x, y }] });
    const mid = id => p.evaluate(id => { const r = document.querySelector(`.tabbtn[data-id="${id}"]`).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, id);
    const drag = async (from, to, end = 'touchEnd') => { const [x0, y] = await mid(from), [x1] = await mid(to); await at('touchStart', x0, y); for (let i = 1; i <= 12; i++) { await at('touchMove', x0 + (x1 - x0) * i / 12, y); await wait(16); }
      await wait(260); const live = await p.evaluate(() => { const g = document.querySelector('.tab-l').getBoundingClientRect(); return (g.left + g.right) / 2; }); await at(end); await wait(900); return Math.abs(live - x1); };
    const far = await drag('today', 'profil'), a = await bar(p); log('Glissé jusqu\'à Profil :', far.toFixed(1), JSON.stringify(a)); if (far > 6) fail('la goutte suit le doigt'); if (a.tab !== 'profil' || a.drop > 1) fail('relâcher sur Profil l\'ouvre');
    await p.tap('.tabbtn[data-id="progress"]'); await wait(700); if ((await bar(p)).tab !== 'progress') fail('après un glissé, un toucher simple ouvre l\'onglet');
    await drag('progress', 'today', 'touchCancel'); const c = await bar(p); if (c.tab !== 'progress' || c.drop > 1) fail('geste interrompu : la goutte revient, rien ne change (' + c.tab + ')');
    // le bord gauche de la barre n'est pas le « retour » des écrans
    await p.evaluate(() => switchTab('history')); await wait(900); const y = (await mid('today'))[1]; await at('touchStart', 18, y); for (let i = 1; i <= 10; i++) { await at('touchMove', 18 + i * 20, y); await wait(16); }
    const back = await p.evaluate(() => !!navDrag && navDrag.on); await at('touchEnd'); await wait(900); const e = await bar(p); log('Depuis le bord :', back, e.tab, e.drop); if (back) fail('glisser la goutte depuis le bord ne ferme pas l\'écran');
    if (e.drop > 1) fail('la goutte se pose sur l\'onglet ouvert');
    await p.context().close();
    // « Réduire les animations » : la goutte change de place d'un coup
    const q = await open({}, { reducedMotion: 'reduce' }), t = await q.evaluate(() => { switchTab('profil'); const g = document.querySelector('.tab-l').getBoundingClientRect(), b = document.querySelector('.tabbtn.on').getBoundingClientRect(); return Math.abs((g.left + g.right) - (b.left + b.right)) / 2; }); if (t > 1) fail('animations réduites : la goutte se pose directement (' + t + ')'); 
    { const [x, y] = await q.evaluate(() => { const r = document.querySelector('.tabbtn.on').getBoundingClientRect(); return [r.left + r.width / 2, r.top + 20]; }); await q.mouse.move(x, y); await q.mouse.down(); await wait(60);
      const m = await q.evaluate(() => [document.querySelector('.tabbar').classList.contains('held'), getComputedStyle(document.querySelector('.tab-l'), '::before').transform]); await q.mouse.up(); log('Doigt posé, animations réduites :', JSON.stringify(m)); if (!m[0] || m[1] !== 'none') fail('animations réduites : la goutte ne gonfle pas'); }
    await q.context().close();
  };

  // ---------- 4. rien ne reste caché dessous ----------
  const place = async () => {
    for (const [w, h, safe] of [[390, 844, 34], [320, 568, 0]]) { const p = await open({ safe }, { viewport: { width: w, height: h } }), out = {};
      for (const id of ['today', 'progress', 'history', 'profil']) { await p.evaluate(id => switchTab(id), id); await wait(900);
        out[id] = await p.evaluate(async () => { const v = document.querySelector('.view.active'); v.scrollTop = 1e6; await new Promise(r => setTimeout(r, 120)); const top = document.querySelector('.tabbar').getBoundingClientRect().top;
          const low = Math.max(...[...v.querySelectorAll('button,a,.row,p,span')].filter(e => e.offsetWidth && e.getClientRects().length).map(e => e.getBoundingClientRect().bottom)); return Math.round(top - low); });
        if (out[id] < 8) fail(`${w} px, ${id} : le bas de la page reste au-dessus de la barre (${out[id]})`); }
      // la page passe bien derrière la barre (pas de fond plein dessous)
      const under = await p.evaluate(async () => { switchTab('progress'); await new Promise(r => setTimeout(r, 700)); const v = document.querySelector('.view.active'); v.scrollTop = 0; return Math.round(v.getBoundingClientRect().bottom - innerHeight); }); if (under < 0) fail(`${w} px : la page descend jusqu'en bas de l'écran`);
      const t = await p.evaluate(async () => { toast('Retiré : Pompes', null, () => {}); await new Promise(r => setTimeout(r, 500)); return Math.round(document.querySelector('.tabbar').getBoundingClientRect().top - document.querySelector('#toast').getBoundingClientRect().bottom); }); if (t < 4) fail(`${w} px : le message au-dessus de la barre (${t})`);
      const live = await p.evaluate(async () => { document.body.classList.add('live-focus'); await new Promise(r => setTimeout(r, 600)); const r = document.querySelector('.tabbar').getBoundingClientRect(); document.body.classList.remove('live-focus'); return Math.round(innerHeight - r.top); }); if (live > 0) fail(`${w} px : en séance, la barre sort de l'écran (${live})`);
      log(`Place ${w} :`, JSON.stringify(out), under, t, live); await p.context().close(); }
    // iOS 26 : la page s'arrête 34 px avant le bas de l'écran ; la capsule reste entière, et le bas a la couleur de la page
    const c = await open({ safe: 34, init: "Object.defineProperty(navigator,'standalone',{get:()=>true})" }, { viewport: { width: 390, height: 810 }, screen: { width: 390, height: 844 } });
    const g = await c.evaluate(async () => { legacyStatusBar = () => false; syncVGap(); syncStatusBar(); await new Promise(r => setTimeout(r, 300)); const r = document.querySelector('.tabbar').getBoundingClientRect(), v = document.querySelector('.view.active'); v.scrollTop = 1e6;
      return { gap: getComputedStyle(document.documentElement).getPropertyValue('--vgap').trim(), over: Math.round(r.bottom - innerHeight), screen: Math.round(844 - r.bottom), page: getComputedStyle(document.body).backgroundColor, root: getComputedStyle(document.documentElement).backgroundColor, pad: parseFloat(getComputedStyle(v).paddingBottom), need: Math.round(v.getBoundingClientRect().bottom - r.top) }; });
    log('iOS 26 :', JSON.stringify(g)); if (g.gap !== '34px' || g.over > 0 || g.screen > 44) fail('iOS 26 : la capsule reste entière, près du bas'); if (g.page !== g.root) fail('iOS 26 : le bas de l\'écran a la couleur de la page'); if (g.pad < g.need) fail('iOS 26 : la page se termine au-dessus de la barre'); await c.context().close();
  };

  // ---------- 5. sans verre : iPhone qui réduit la transparence ----------
  const repli = async () => { if (wk) return;
    for (const theme of ['light', 'dark']) { const p = await open({ theme, media: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] }), b = await bar(p); log('Transparence réduite', theme, ':', b.blur, b.a); if (b.a < 1 || /blur/.test(b.blur)) fail(`${theme} : transparence réduite, une barre unie`); await p.context().close(); }
  };

  const parts = { forme, lisible, geste, place, repli };
  const run = ONLY.length ? ONLY : Object.keys(parts);
  await Promise.all(run.map(async k => { try { await parts[k](); } catch (e) { errors.push(`ASSERT: ${k} : ` + String(e.message || e).split('\n')[0]); } }));
  await browser.close();
  errors.forEach(e => log(e)); log(errors.length ? 'ERRORS: ' + errors.length : '=== NO ERRORS ===');
  process.exit(errors.length ? 1 : 0);
})();
