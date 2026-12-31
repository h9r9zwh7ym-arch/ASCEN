const OUT_ROOT = process.env.OUT_DIR || require('path').join(__dirname, 'out'); require('fs').mkdirSync(OUT_ROOT, { recursive: true });
// 3.0.0 : Rewind — le ton et les écrans changent selon la période et les résultats, « Revoir » en montre d'autres,
// aucun texte ne déborde, la musique tombe sur la mesure (rythme à la fin du rembobinage, écrans sur les barres,
// vraie fin sur le dernier écran), la question, le son coupé
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const http = require('http');
const OUT = path.join(OUT_ROOT, 'v105'); fs.mkdirSync(OUT, { recursive: true });
const APP = path.resolve(process.argv[2]), DIST = path.dirname(APP);
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--autoplay-policy=no-user-gesture-required'] });
  const errors = []; const fail = m => errors.push('ASSERT: ' + m); const log = (...a) => console.log('[chromium]', ...a); const wait = ms => new Promise(r => setTimeout(r, ms));
  // servie en http : la musique ne se charge pas depuis file://
  const hits = [], TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mp3': 'audio/mpeg' };
  const srv = http.createServer((q, r) => { const f = q.url === '/' ? path.basename(APP) : path.basename(q.url.split('?')[0]); hits.push(f);
    fs.readFile(path.join(DIST, f), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const URL0 = `http://localhost:${srv.address().port}/`;
  const NOW = new Date('2026-06-28T20:00:00');
  // n séances par mois (de janvier à juin 2026), charges qui montent
  const seed = ([months, settings]) => { if (localStorage.getItem('forge.v1')) return; const ss = []; let k = 0;
    Object.entries(months).forEach(([m, n]) => { for (let i = 0; i < n; i++) { const d = `2026-${m}-${String(1 + Math.floor(i * 27 / Math.max(n, 1))).padStart(2, '0')}`, st = new Date(d + 'T18:20:00').getTime(), w = 10 + Math.floor(k / 5) * 2; k++;
      const mk = (id, c, reps, weight) => ({ exoId: id, sets: Array.from({ length: c }, () => ({ reps, weight, done: true, pr: k % 5 === 1 })) });
      ss.push({ id: 's' + k, date: d, startedAt: st, durationSec: 2700 + (k % 4) * 600, name: 'Haut du corps', exos: [mk('dc_haltere', 4, 10, w), mk('squat_gobelet', 3, 12, w), mk('rowing_buste', 3, 10, w), ...(k % 3 ? [mk('curl_biceps', 2, 12, 8)] : [])] }); } });
    localStorage.setItem('forge.v1', JSON.stringify({ meta: { onboarded: true, backupNudgeAt: Date.now(), lastBackup: '2026-06-27' }, settings: Object.assign({ name: 'Camille' }, settings), sessions: ss, equipment: { owned: { dumbbells: true, bench: true }, weights: { dumbbells: [8, 10, 12, 14, 16, 18, 20, 22] } } })); };
  const open = async (months, settings, view) => { const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/Zurich', serviceWorkers: 'block' }, view || {})); const page = await ctx.newPage();
    page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message)); await page.clock.setFixedTime(NOW); await page.addInitScript(seed, [months, settings || {}]); await page.goto(URL0); await page.waitForSelector('#splash', { state: 'detached', timeout: 15000 }); return page; };

  // 1. le ton et la phrase suivent la période ; plus il y a de séances, plus il y a d'écrans ; toujours les mêmes à la réouverture
  const CASES = { debut: [{ '06': 4 }, /^Tout a commencé/], sommet: [{ '03': 6, '04': 7, '05': 8, '06': 13 }, /plus gros mois/], retour: [{ '02': 9, '06': 5 }, /repris/], hausse: [{ '03': 14, '05': 6, '06': 10 }, /accéléré/], calme: [{ '04': 12, '05': 12, '06': 5 }, /plus calme/], regulier: [{ '03': 13, '04': 10, '05': 11, '06': 11 }, /tenu le rythme/], une: [{ '06': 1 }, /commencé/] };
  await Promise.all(Object.entries(CASES).map(async ([name, [months, re]]) => {
    const page = await open(months, { sound: false });
    const r = await page.evaluate(() => { const ids = t => rwSlides('month', '2026-06', t).slides.map(s => s.id), a = rwSlides('month', '2026-06'), txt = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent.trim().replace(/\s+/g, ' '); };
      return { tone: a.tone, mood: a.mood, head: txt(a.slides[1].html), ids: a.slides.map(s => s.id), same: ids(0).join() === ids(0).join(), takes: new Set([0, 1, 2, 3, 4].map(t => ids(t).join())).size }; });
    log(name, JSON.stringify(r)); const want = name === 'une' ? 'debut' : name, k = r.ids.length - 4;
    if (r.tone !== want || !re.test(r.head) || !r.same || new Set(r.ids).size !== r.ids.length) fail(`ton « ${name} »`);
    if (name === 'calme' && r.mood !== 'doux') fail('musique douce pour un mois calme');
    if (name === 'une' ? k > 1 : k < 2 || k > 5) fail(`nombre d'écrans (${name}) : ${k}`);
    if (['sommet', 'regulier'].includes(name) && r.takes < 3) fail(`« Revoir » ne change pas assez (${name})`);
    // chaque écran possible, sur petit et grand téléphone : rien ne dépasse, rien n'est vide ou NaN
    for (const [w, h] of [[320, 568], [430, 932]]) { await page.setViewportSize({ width: w, height: h });
      const bad = await page.evaluate(async () => { document.documentElement.classList.add('t'); const st = document.createElement('style'); st.textContent = '#rewind *,#rewind *::before{animation:none!important;transition:none!important}.rw-slide .r{opacity:1!important}.rw-w i{transform:none!important}'; document.head.appendChild(st);
        const out = []; for (const [kind, key] of [['month', '2026-06'], ['year', '2026']]) { openRewind(kind, key); rw.paused = true; const d = rewindData(kind, key); d.r = rwRand('x'); const all = [rw.slides[1], rw.slides[2], ...Object.entries(RW_SCENES).map(([id, f]) => { const x = f(d); return x && Object.assign(x, { id }); }).filter(Boolean), rw.slides[rw.slides.length - 1]];
          for (const s of all) { rw.slides = [rw.slides[0], s, rw.slides[0]]; rw.i = 0; rwGo(1); document.querySelectorAll('.rw-slide.out').forEach(x => x.remove()); document.querySelectorAll('[data-to]').forEach(el => { el.textContent = RW_FMT[el.dataset.k](+el.dataset.to); el.removeAttribute('data-to'); });
            await new Promise(r => requestAnimationFrame(r)); document.querySelectorAll('.rw-num span').forEach(el => 0);
            const box = document.querySelector('.rw-in'); if (/NaN|undefined|null|Infinity/.test(box.textContent)) out.push(`${kind} ${s.id} : ${box.textContent.slice(0, 60)}`);
            box.querySelectorAll('.rw-num,.rw-head,.rw-label,.rw-note,.rw-name,.rw-huge,.rw-row,.rw-opt,.rw-facts>div,.rw-ft,.rw-cal,.rw-wks,.rw-year,.rw-tri,.rw-meds,.rw-card,.rw-actions,.rw-ask').forEach(e => { const b = e.getBoundingClientRect(); if (b.left < -1 || b.right > innerWidth + 1 || b.top < 40 || b.bottom > innerHeight + 1 || e.scrollWidth > e.clientWidth + 2) out.push(`${kind} ${s.id} ${e.className} [${Math.round(b.left)},${Math.round(b.top)},${Math.round(b.right)},${Math.round(b.bottom)}] ${e.scrollWidth}/${e.clientWidth}`); }); }
          closeRewind(); document.querySelectorAll('#rewind').forEach(x => x.remove()); } st.remove(); return out; });
      if (bad.length) fail(`${name} ${w}×${h} : ${bad.slice(0, 6).join(' | ')}`); }
    await page.context().close(); }));

  // 2. la musique : bon morceau, rythme qui entre quand la date est rembobinée, écrans changés sur une barre de mesure
  const page = await open(CASES.sommet[0]);
  await page.evaluate(() => { document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); audioReady(); openRecap(); }); await wait(1300);
  if (!hits.includes('rewind-elan.mp3') || !hits.includes('rewind-fx.mp3')) fail('musique préchargée à l\'ouverture de la feuille'); if (hits.includes('rewind-doux.mp3') || hits.includes('rewind-annee.mp3')) fail('une seule musique demandée');
  // Date figée : les horloges audio et d'animation, elles, avancent
  const mus = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)), out = { bars: [], fx: [] }; const f0 = window.rwFx; window.rwFx = (n, d) => { out.fx.push(rw.slides[rw.i].id + ':' + n); return f0(n, d); };
    document.querySelector('.rw-cover').click(); let last = 0; const t0 = performance.now();
    while (rw && performance.now() - t0 < 16500) { if (rw.i !== last) { last = rw.i; out.bars.push(+rwBarNow().toFixed(2)); } await sl(8); }
    out.vol = +rw.out.g.gain.value.toFixed(2); rwDuck(true); await sl(500); out.duck = +rw.out.g.gain.value.toFixed(2); rwDuck(false); document.querySelector('[data-a="rwMute"]').click(); await sl(600); out.mute = +rw.out.g.gain.value.toFixed(2); document.querySelector('[data-a="rwMute"]').click();
    rwGo(rw.slides.length - 1); await sl(2600); out.end = rw.out.end; out.endBar = +rwBarNow().toFixed(1); out.loop = rw.out.src.loop; rwGo(rw.i - 1); await sl(300); out.back = !rw.out.end; closeRewind(); await sl(50); out.closed = rw === null && rwKept === null; window.rwFx = f0; return out; });
  log('Musique :', JSON.stringify(mus));
  const off = b => Math.abs(b - Math.round(b)); if (mus.bars.length < 3 || Math.abs(mus.bars[0] - 3) > .06 || mus.bars.some(b => off(b) > .06)) fail('écrans calés sur la mesure : ' + mus.bars.join(' '));
  if (!mus.fx.includes('intro:tape') || !mus.fx.includes('phrase:hit') || !mus.fx.includes('seances:swish')) fail('sons courts'); if (mus.duck > .3 || mus.mute > .02 || mus.vol < .5) fail('pause et son coupé'); if (!mus.end || mus.loop || mus.endBar < 22 || !mus.back || !mus.closed) fail('fin du morceau');

  // 3. la question : on touche une réponse, la bonne s'éclaire ; « Revoir autrement » montre d'autres écrans
  const quiz = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)); openRewind('month', '2026-06'); const d = rewindData('month', '2026-06'); d.r = rwRand('q'); d.top = [{ def: EXO_MAP.dc_haltere, n: 40 }, { def: EXO_MAP.squat_gobelet, n: 30 }, { def: EXO_MAP.curl_biceps, n: 9 }];
    const s = Object.assign(RW_SCENES.devine(d), { id: 'devine' }); rw.slides.splice(1, 0, s); rwGo(1); await sl(900); document.querySelector('.rw-opt:not(.ok)').click(); await sl(100);
    const o = { shown: !!document.querySelector('.rw-opts.shown'), ask: document.querySelector('.rw-ask').textContent, still: rw.i }; const a = rw.slides.map(x => x.id).join(); rwGo(rw.slides.length - 1); await sl(400); const img = document.querySelector('#rwImg'); o.img = img.src.startsWith('data:image/png'); document.querySelector('[data-a="rwReplay"]').click(); await sl(300); o.take = rw.take; o.other = rw.slides.map(x => x.id).join() !== a; closeRewind(); return o; });
  log('Question :', JSON.stringify(quiz)); if (!quiz.shown || !/Presque/.test(quiz.ask) || quiz.still !== 1 || !quiz.img || quiz.take !== 1 || !quiz.other) fail('question ou « Revoir »');
  await browser.close(); srv.close(); errors.forEach(e => log(e)); log(errors.length ? 'ERRORS: ' + errors.length : '=== NO ERRORS ==='); process.exit(errors.length ? 1 : 0);
})();
