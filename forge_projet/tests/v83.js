// Généré pour le dépôt : dossiers de sortie et navigateur configurables (voir tests/README.md)
const OUT_ROOT = process.env.OUT_DIR || require('path').join(__dirname, 'out'); require('fs').mkdirSync(OUT_ROOT, { recursive: true });
// 2.15.0 : l'ascension à trois niveaux (Désactivée, Discrète par défaut, Complète) sur chaque écran, son réglage
// (Profil, Mon ascension), et les messages flottants de la séance qui restent dans l'écran.
// Parties au choix : node tests/v83.js dist/forge.html niveau,seance,fin,reglage,messages
const __pw = require('playwright'); const path = require('path'); const fs = require('fs'); const http = require('http');
const OUT = path.join(OUT_ROOT, 'v83'); fs.mkdirSync(OUT, { recursive: true });
const APP = path.resolve(process.argv[2]), DIST = path.dirname(APP), ONLY = (process.argv[3] || '').split(',').filter(Boolean);
(async () => {
  const wk = process.env.ENGINE === 'webkit';
  const browser = await (wk ? __pw.webkit.launch() : __pw.chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }));
  const errors = []; const fail = m => errors.push('ASSERT: ' + m);
  const log = (...a) => console.log(`[${wk ? 'webkit' : 'chromium'}]`, ...a);
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // servie en http (et pas en file://) : l'app ne va chercher les scènes de l'ascension que là. Un serveur par page,
  // pour compter ce que chacune demande (service worker compris).
  const servers = [];
  const serve = () => new Promise(ok => {
    const hits = [], TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
    const srv = http.createServer((q, r) => { const f = q.url === '/' ? path.basename(APP) : path.basename(q.url.split('?')[0]); hits.push(f);
      fs.readFile(path.join(DIST, f === 'index.html' ? path.basename(APP) : f), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
    srv.listen(0, '127.0.0.1', () => { servers.push(srv); ok({ url: `http://localhost:${srv.address().port}/`, hits }); }); });

  // 20 séances en 40 jours ; `level` absent = aucun réglage enregistré (qui utilise déjà l'app)
  const seed = o => { if (localStorage.getItem('__v83')) return; localStorage.setItem('__v83', '1');
    const day = k => { const d = new Date(); d.setDate(d.getDate() - k); return d.toLocaleDateString('sv'); };
    const set = (reps, weight) => ({ reps, weight, done: true }), ss = [];
    if (o.history === 'week-off') { // trois semaines tenues, puis la semaine dernière sans séance
      const mon = (new Date().getDay() + 6) % 7; for (let w = 4; w >= 2; w--) for (const j of [0, 2, 4]) ss.push({ id: `w${w}${j}`, date: day(mon + 7 * w - j), durationSec: 2400, exos: [{ exoId: 'dc_haltere', sets: Array.from({ length: 15 }, () => set(10, 12)) }] });
    } else if (o.history === 'beat') { // record ancien, puis une dernière fois plus légère : la battre n'est pas un record
      ss.push({ id: 'old', date: day(40), durationSec: 2400, exos: [{ exoId: 'dc_haltere', sets: [set(12, 20)] }] });
      ss.push({ id: 'last', date: day(3), durationSec: 2400, exos: [{ exoId: 'dc_haltere', sets: Array.from({ length: 5 }, () => set(8, 12)) }] });
    } else for (let k = 40; k >= 2; k -= 2) ss.push({ id: 's' + k, date: day(k), durationSec: 2400, name: 'Haut du corps', exos: [{ exoId: 'dc_haltere', sets: [0, 1, 2].map(() => set(10, 10 + Math.floor((40 - k) / 10) * 2)) }, { exoId: 'squat_gobelet', sets: [0, 1, 2].map(() => set(12, 12)) }] });
    const settings = { name: 'Camille' }; if ('level' in o) settings.ascLevel = o.level;
    const st = { meta: { onboarded: true, backupNudgeAt: Date.now(), lastBackup: day(0) }, settings, sessions: ss, equipment: { owned: { dumbbells: true, bench: true }, weights: { dumbbells: [8, 10, 12, 14, 16, 18, 20] } } };
    // séance commencée avec la version d'avant : une série faite sur trois
    if (o.draft) st.draft = { id: 'enCours', date: day(0), startedAt: new Date(Date.now() - 600e3).toISOString(), source: 'custom', exos: [{ exoId: 'dc_haltere', sets: [{ reps: 10, weight: 12, done: true }, { reps: 10, weight: 12, done: false }, { reps: 10, weight: 12, done: false }] }] };
    localStorage.setItem('forge.v1', JSON.stringify(st)); };
  const open = async (o, view) => {
    const { url, hits } = await serve();
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, timezoneId: 'Europe/Zurich', hasTouch: wk, isMobile: wk }, view || {}));
    const page = await ctx.newPage(); page.on('pageerror', e => errors.push(`PAGEERROR (${JSON.stringify(o)}): ` + e.message));
    await page.addInitScript(seed, o); await page.goto(url); await page.waitForSelector('#splash', { state: 'detached', timeout: 15000 }); await wait(700);
    page.hits = hits; page.t0 = Date.now(); page.shot = n => page.screenshot({ path: `${OUT}/${wk ? 'wk_' : ''}${n}.png` }); return page;
  };
  const txt = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null; }, sel);
  const tab = async (page, id) => { await page.evaluate(id => switchTab(id), id); await wait(500); };
  const TRACE = /montagne|altitude|sommet|camp \d/i;

  // ---------- 1. le niveau décide de l'accueil et de Progrès ----------
  const niveau = async () => {
    const look = async page => { await tab(page, 'today');
      const r = await page.evaluate(() => { const v = document.querySelector('#v-today'); return { level: ascLevel(), asc: !!v.querySelector('.wk-asc'), scene: !!v.querySelector('.wk-scene'), days: !!v.querySelector('.hm-week #homeRing path'), foot: v.querySelector('.hm-m').textContent.replace(/\s+/g, ' ').trim() }; });
      await tab(page, 'progress');
      r.row = await page.evaluate(() => { const l = [...document.querySelectorAll('#v-progress .prog-more .row')].pop(); return l.querySelector('.t').textContent + '|' + (l.querySelector('.val') || { textContent: '' }).textContent; });
      return r; };
    const [def, comp, off] = await Promise.all([open({}), open({ level: 'complete' }), open({ level: 'off' })]);
    const d = await look(def), c = await look(comp), o = await look(off);
    log('Discrète :', JSON.stringify(d)); log('Complète :', JSON.stringify(c)); log('Désactivée :', JSON.stringify(o));
    const ROW = /^Mon ascension\|[^|]+, \d[\d\s]*\sm$/;
    if (d.level !== 'discrete' || d.asc || d.scene || !d.days || !/^Séances\d\/3/.test(d.foot) || !ROW.test(d.row)) fail('sans réglage : Discrète, les anneaux sans montagne, une ligne dans Progrès');
    if (!c.asc || !c.scene || !c.days || !ROW.test(c.row)) fail('Complète : le paysage sous la séance, la même ligne dans Progrès');
    if (o.level !== 'off' || o.asc || o.scene || !o.days || /ascension/i.test(o.row)) fail('Désactivée : rien à l\'accueil ni dans Progrès');
    await def.click('#v-progress .prog-more [data-a="openAscent"]'); await def.waitForSelector('.asc-body', { timeout: 5000 }).catch(() => {});
    if (await txt(def, '.sheet-hd .t') !== 'Mon ascension') fail('la ligne de Progrès ouvre Mon ascension');
    await def.evaluate(() => closeSheet());
    // aucune trace dans les trois onglets
    for (const id of ['today', 'progress', 'profil']) { await tab(off, id); const t = await txt(off, '#v-' + id); if (TRACE.test(t)) fail(`Désactivée : « ${t.match(TRACE)[0]} » dans l'onglet ${id}`); }
    // un réglage illisible (autre version, fichier modifié) : Discrète
    const odd = await Promise.all(['x', 3, {}, null].map(level => open({ level }).then(async p => { const l = await p.evaluate(() => ascLevel()); await p.context().close(); return l; })));
    log('Réglages illisibles :', odd.join(', ')); if (odd.some(l => l !== 'discrete')) fail('un réglage illisible vaut Discrète');
    // les scènes (695 Ko) : gardées pour le hors-ligne, jamais demandées quand l'ascension est désactivée
    await wait(Math.max(0, 9500 - (Date.now() - off.t0)));
    const n = p => p.hits.filter(f => f === 'ascent-scenes.js').length; log('Scènes demandées :', n(def), 'en Discrète,', n(off), 'désactivée');
    if (!n(def) || n(off)) fail('scènes : demandées en Discrète, jamais désactivée');
    await Promise.all([def, comp, off].map(p => p.context().close()));
    // la ligne de Progrès se lit en entier pour chacune des 13 montagnes, même sur le plus petit écran
    const cut = await Promise.all([[320, 0], [390, 0], [320, 21]].map(async ([width, rem]) => { const p = await open({}, { viewport: { width, height: 700 } }); await tab(p, 'progress');
      const r = await p.evaluate(rem => { if (rem) document.documentElement.style.fontSize = rem + 'px'; const real = ascent(), oa = window.ascent, bad = [];
        for (const k of ASC_ORDER) { window.ascent = () => Object.assign({}, real, { key: k, wait: true }); renderView('progress'); const row = document.querySelector('#v-progress .prog-more [data-a="openAscent"]'), t = row.querySelector('.t'), v = row.querySelector('.val'), b = row.getBoundingClientRect();
          const g = document.createRange(); g.selectNodeContents(t); const h = g.getClientRects().length; if (h !== 1 || t.scrollWidth > t.clientWidth + 1 || v.scrollWidth > v.clientWidth + 1 || v.getBoundingClientRect().right > b.right) bad.push(ASC_DATA[k].n); }
        window.ascent = oa; return { bad, n: ASC_ORDER.length }; }, rem); await p.context().close(); return `${width}${rem ? ' grand texte' : ''} : ${r.bad.length} sur ${r.n} ${r.bad.join(', ')}`; }));
    log('Ligne coupée', JSON.stringify(cut)); if (cut.some(c => !/ : 0 sur 13 $/.test(c))) fail('Progrès : « Mon ascension » et sa valeur entières');
  };

  // ---------- 2. la séance : pas de ligne d'altitude, à aucun niveau ----------
  const seance = async () => {
    await Promise.all(['discrete', 'complete', 'off'].map(async level => {
      const page = await open({ level }); await page.evaluate(() => { S.custom = { exos: [{ exoId: 'dc_haltere', sets: 3 }] }; ACT.startCustom(); }); await page.waitForSelector('.validate', { state: 'visible', timeout: 9000 }); await wait(500);
      const strip = () => page.evaluate(() => !!document.querySelector('#liveAsc, .lv-asc, .float-txt.asc') || /altitude/i.test(document.querySelector('#v-today').textContent));
      const a = await strip(); await page.evaluate(() => ACT.validateSet({ exi: '0' })); await wait(250); const b = await strip();
      log('Séance', level, ':', a, b); if (a || b) fail(`séance en ${level} : aucune ligne d'altitude`);
      await page.context().close(); }));
    // une séance commencée avant la mise à jour se reprend et se termine
    const page = await open({ draft: true }); await page.waitForSelector('.validate', { state: 'visible', timeout: 9000 }).catch(() => {});
    const before = await page.evaluate(() => S.sessions.length); await page.evaluate(() => ACT.validateSet({ exi: '0' })); await wait(400); await page.evaluate(() => { ACT.restSkip && ACT.restSkip(); }); await wait(300); await page.evaluate(() => ACT.validateSet({ exi: '0' }));
    await page.waitForSelector('.cel', { timeout: 6000 }).catch(() => {});
    const r = await page.evaluate(() => { const s = S.sessions[S.sessions.length - 1]; return { n: S.sessions.length, sets: s.exos[0].sets.length, cel: !!document.querySelector('.cel') }; });
    log('Séance reprise :', JSON.stringify(r)); if (r.n !== before + 1 || r.sets !== 3 || !r.cel) fail('une séance commencée avant la mise à jour se termine normalement');
    await page.context().close();
  };

  // ---------- 3. la fin de séance ----------
  const fin = async () => {
    const finish = async page => { const id = await page.evaluate(() => { const exos = ['dc_haltere', 'squat_gobelet', 'rowing_haltere'].map(id => ({ exoId: id, sets: [1, 2, 3, 4, 5].map(() => ({ reps: 10, weight: 14, done: true })) }));
        S.draft = { id: 'live' + Date.now(), date: todayISO(), startedAt: new Date(Date.now() - 2400e3).toISOString(), source: 'custom', exos }; finalizeSession(); return S.sessions[S.sessions.length - 1].id; }); await wait(900);
      return page.evaluate(id => { const c = document.querySelector('.cel-page'), l = c.querySelector('.cel-asc1'); return { line: l ? l.textContent.replace(/\s+/g, ' ').trim() : null, block: !!c.querySelector('.cel-asc'), btn: c.querySelector('.cel-ft .btn').textContent.trim(), summit: !!(ascent().log[id] || {}).summit, summits: ascent().summits.length, txt: c.textContent }; }, id); };
    // à quelques mètres du sommet : la prochaine séance l'atteint
    const near = page => page.evaluate(() => { closeSheet(); let g = 0; while (g++ < 400) { const a = ascent(); if (a.wait || a.top - a.alt < 12) break; S.sessions.push({ id: 'x' + g, date: todayISO(), durationSec: 900, exos: [{ exoId: 'pompes', sets: [1, 2].map(() => ({ reps: 10, done: true })) }] }); save(); } return ascent().summits.length; });
    await Promise.all(['discrete', 'complete', 'off'].map(async level => {
      const page = await open({ level }), a = await finish(page); await page.shot(`fin_${level}`); await wait(500); const before = await near(page); await wait(600); const b = await finish(page); await page.shot(`fin_${level}_sommet`);
      log(level, ':', JSON.stringify(Object.assign({}, a, { txt: undefined })), '→', before, JSON.stringify(Object.assign({}, b, { txt: undefined })));
      if (!b.summit || b.summits !== before + 1) return fail(`${level} : le test n'atteint pas le sommet`);
      if (level === 'discrete') { if (!/^Ascension ?\+\d+ m vers (le |la |l')/.test(a.line || '') || a.block || a.btn !== 'Terminé') fail('Discrète : une ligne « +N m vers … »'); if (!/^Ascension ?Sommet (du |de la |de l').+ atteint$/.test(b.line || '') || b.block || b.btn !== 'Terminé') fail('Discrète : le sommet annoncé sur la même ligne'); }
      if (level === 'complete') { if (!a.block || a.line) fail('Complète : le bloc Mon ascension'); if (!b.block || b.btn !== 'Voir le sommet') fail('Complète : « Voir le sommet »'); }
      if (level === 'off') { if ([a, b].some(x => x.block || x.line || x.btn !== 'Terminé' || TRACE.test(x.txt) || /ascension/i.test(x.txt))) fail('Désactivée : rien en fin de séance'); }
      await page.context().close(); }));
  };

  // ---------- 4. le réglage ----------
  const reglage = async () => {
    const TXT = { off: ['Désactivée', "Aucune trace dans l'app : ni montagne, ni altitude, ni sommet."], discrete: ['Discrète', 'Une ligne dans Progrès et une ligne en fin de séance. Rien ailleurs.'], complete: ['Complète', "Le paysage sous ta séance à l'accueil, et en fin de séance."] };
    const page = await open({}); const alt0 = await page.evaluate(() => { const a = ascent(); return [a.alt, a.summits.length].join(); });
    const row = () => page.evaluate(() => { const r = [...document.querySelectorAll('#v-profil .group .row')].map(x => [x.querySelector('.t').textContent, (x.querySelector('.val') || {}).textContent]), i = r.findIndex(x => x[0] === 'Ascension'); return i < 0 ? null : { val: r[i][1], prev: r[i - 1][0], next: r[i + 1][0] }; });
    await tab(page, 'profil'); const r0 = await row(); log('Profil :', JSON.stringify(r0)); await page.shot('profil');
    if (!r0 || r0.val !== 'Discrète' || r0.prev !== 'Apparence' || r0.next !== 'Motivation') { fail('Profil : la ligne « Ascension »'); await page.context().close(); return; }
    await page.click('#v-profil [data-a="openAscLevel"]'); await wait(600);
    const sheet = await page.evaluate(() => ({ t: document.querySelector('.sheet-hd .t').textContent, opts: [...document.querySelectorAll('.sheet [role="radio"]')].map(b => ({ v: b.dataset.v, on: b.getAttribute('aria-checked'), h: b.getBoundingClientRect().height, t: b.textContent.replace(/\s+/g, ' ').trim() })), group: !!document.querySelector('.sheet [role="radiogroup"][aria-label]'), all: document.querySelector('.sheet-body').textContent }));
    log('Feuille :', JSON.stringify(sheet.opts)); await page.shot('reglage');
    if (sheet.t !== 'Ascension' || !sheet.group || sheet.opts.map(o => o.v).join() !== 'off,discrete,complete' || sheet.opts.filter(o => o.on === 'true').map(o => o.v).join() !== 'discrete' || sheet.opts.some(o => o.h < 44)) fail('feuille : trois choix, Discrète cochée');
    if (sheet.opts.some(o => !o.t.includes(TXT[o.v][0]) || !o.t.includes(TXT[o.v][1])) || !sheet.all.includes('Tes sommets sont gardés, même si tu la désactives.')) fail('feuille : textes');
    const pick = async v => { await page.click(`.sheet [role="radio"][data-v="${v}"]`); await wait(250); return page.evaluate(() => ({ lvl: S.settings.ascLevel, on: [...document.querySelectorAll('.sheet [role="radio"][aria-checked="true"]')].map(b => b.dataset.v).join() })); };
    const home = async () => { await page.evaluate(() => closeSheet()); await wait(500); const v = await row(); await tab(page, 'today'); const asc = await page.evaluate(() => !!document.querySelector('#v-today .wk-asc')); await tab(page, 'profil'); await page.click('#v-profil [data-a="openAscLevel"]'); await wait(500); return { asc, val: v && v.val }; };
    const p1 = await pick('complete'), h1 = await home(), p2 = await pick('off'), h2 = await home(), p3 = await pick('discrete'), h3 = await home();
    log('Choix :', JSON.stringify([p1, h1, p2, h2, p3, h3]));
    if (p1.lvl !== 'complete' || p1.on !== 'complete' || !h1.asc || h1.val !== 'Complète') fail('choisir Complète montre le paysage');
    if (p2.lvl !== 'off' || p2.on !== 'off' || h2.asc || h2.val !== 'Désactivée') fail('choisir Désactivée l\'enlève');
    if (p3.lvl !== 'discrete' || h3.asc || h3.val !== 'Discrète' || await page.evaluate(() => { const a = ascent(); return [a.alt, a.summits.length].join(); }) !== alt0) fail('réactiver retrouve l\'altitude et les sommets');
    // gardé après un rechargement
    await page.evaluate(() => { closeSheet(); persistNow(); }); await wait(400);
    // À propos : la section suit le niveau
    const about = async () => { await page.evaluate(() => ACT.openAbout()); await wait(400); const t = await txt(page, '.about-body'); await page.evaluate(() => closeSheet()); await wait(400); return /Mon ascension/.test(t); };
    const a1 = await about(); await page.evaluate(() => { S.settings.ascLevel = 'off'; save(); }); const a2 = await about(); if (!a1 || a2) fail('À propos : « Mon ascension » sauf désactivée');
    await page.evaluate(() => { S.settings.ascLevel = 'discrete'; save(); changed(); });
    // depuis Mon ascension : « Affichage »
    const fromAsc = async () => { await page.evaluate(() => ACT.openAscent()); await page.waitForSelector('.asc-rows', { timeout: 6000 }); await wait(700); const l = await page.evaluate(() => { const r = [...document.querySelectorAll('.asc-rows .asc-row')].pop(); r.scrollIntoView({ block: 'center' }); return r.querySelector('.t').textContent + '|' + r.querySelector('.val').textContent; }); await page.click('.asc-rows [data-a="openAscLevel"]'); await wait(700); return l; };
    const l1 = await fromAsc(); await pick('complete'); await page.click('.sheet:not(.sheet-kept) [data-a="sheetBack"]'); await wait(700);
    const back = await page.evaluate(() => { const r = [...document.querySelectorAll('.sheet:not(.sheet-kept):not(.nav-leaving) .asc-rows .asc-row')].pop(); return r ? r.querySelector('.val').textContent : null; });
    await page.evaluate(() => closeSheet()); await wait(500);
    log('Mon ascension :', l1, '→', back); if (l1 !== 'Affichage|Discrète' || back !== 'Complète') fail('Mon ascension › Affichage, à jour au retour');
    await fromAsc(); await pick('off');
    const hd = await page.evaluate(() => ({ back: !!document.querySelector('.sheet:not(.sheet-kept) [data-a="sheetBack"]'), close: !!document.querySelector('.sheet:not(.sheet-kept) .sheet-hd [data-a="closesheet"]'), kept: document.querySelectorAll('.sheet-kept').length }));
    await page.click('.sheet-hd [data-a="closesheet"]'); await wait(700);
    const left = await page.evaluate(() => document.querySelector('#overlay').classList.contains('open'));
    log('Désactivée depuis Mon ascension :', JSON.stringify(hd), left); if (hd.back || !hd.close || hd.kept || left) fail('désactiver depuis Mon ascension : on revient à l\'app');
    await page.context().close();
    // semaine sans séance : annoncée au lancement en Complète seulement
    const seen = await Promise.all(['complete', 'discrete', 'off'].map(async level => { const p = await open({ level, history: 'week-off' }); await wait(2600); const t = await txt(p, '#toast'); await p.context().close(); return t || ''; }));
    log('Au lancement :', JSON.stringify(seen)); if (!/^Semaine sans séance/.test(seen[0]) || /Semaine sans séance/.test(seen[1] + seen[2])) fail('semaine sans séance : annoncée en Complète seulement');
  };

  // ---------- 5. les messages de la séance restent dans l'écran ----------
  const messages = async () => {
    await Promise.all([[390, 0], [320, 0], [320, 21]].map(async ([width, rem]) => {
      const page = await open({ history: 'beat' }, { viewport: { width, height: 700 } }); if (rem) await page.evaluate(n => { document.documentElement.style.fontSize = n + 'px'; }, rem);
      await page.evaluate(() => { S.custom = { exos: [{ exoId: 'dc_haltere', sets: 5 }] }; ACT.startCustom(); }); await page.waitForSelector('.validate', { state: 'visible', timeout: 9000 }); await wait(600);
      const seen = [];
      for (let i = 0; i < 5; i++) {
        seen.push(await page.evaluate(async i => { const st = S.draft.exos[0].sets[i]; st.reps = 9; st.weight = 12; ACT.validateSet({ exi: '0' });
          // (2.17.0 : l'annonce est au centre de l'anneau ; elle ne touche pas ses segments)
          await new Promise(r => setTimeout(r, 450)); const g = document.querySelector('.sx-gain'), ring = document.querySelector('#liveRing').getBoundingClientRect(); if (!g || !g.offsetParent) return null;
          const R = ring.width / 2, box = [...g.children].map(e => { const n = document.createRange(); n.selectNodeContents(e); return n.getBoundingClientRect(); }), cx = ring.left + R, cy = ring.top + R;
          return { t: g.innerText.replace(/\s+/g, ' ').trim(), far: +Math.max(...box.flatMap(r => [[r.left, r.top], [r.right, r.top], [r.left, r.bottom], [r.right, r.bottom]].map(([x, y]) => Math.hypot(x - cx, y - cy) / R))).toFixed(2) }; }, i));
        if (!i) await page.shot(`message_${width}${rem ? '_grand' : ''}`);
        await wait(200); await page.evaluate(() => { if (S.draft && ACT.restSkip) ACT.restSkip(); }); await wait(500);
      }
      log(`Messages ${width} px${rem ? ' grand texte' : ''} :`, JSON.stringify(seen));
      if (seen.some(s => !s || !/que la dernière fois$|^Record /.test(s.t) || s.far > .7)) fail(`message entier dans l'écran (${width} px${rem ? ', grand texte' : ''})`);
      await page.context().close(); }));
  };

  const PARTS = { niveau, seance, fin, reglage, messages };
  for (const k of Object.keys(PARTS)) if (!ONLY.length || ONLY.includes(k)) try { await PARTS[k](); } catch (e) { errors.push(`ERROR (${k}): ` + String(e.message).split('\n')[0]); }
  servers.forEach(s => { s.closeAllConnections && s.closeAllConnections(); s.close(); });
  await browser.close();
  errors.forEach(e => log(e)); log(errors.length ? 'ERRORS: ' + errors.length : '=== NO ERRORS ===');
  process.exit(errors.length ? 1 : 0);
})();
