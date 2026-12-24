// Généré pour le dépôt : dossiers de sortie et navigateur configurables (voir tests/README.md)
const OUT_ROOT = process.env.OUT_DIR || require('path').join(__dirname, 'out'); require('fs').mkdirSync(OUT_ROOT, { recursive: true });
// 2.16.0 : les anneaux de la semaine et le nouvel accueil (un écran, trois zones, un bouton plein), « Ma semaine »,
// la feuille de la séance, Mes séances et le rappel de sauvegarde dans le Profil, la couleur réservée aux résultats.
// Parties au choix : node tests/v84.js dist/forge.html calcul,anneaux,accueil,feuilles,conseils,couleur
const __pw = require('playwright'); const path = require('path'); const fs = require('fs');
const OUT = path.join(OUT_ROOT, 'v84'); fs.mkdirSync(OUT, { recursive: true });
const APP = 'file://' + path.resolve(process.argv[2]), ONLY = (process.argv[3] || '').split(',').filter(Boolean);
(async () => {
  const wk = process.env.ENGINE === 'webkit';
  const browser = await (wk ? __pw.webkit.launch() : __pw.chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }));
  const errors = []; const fail = m => errors.push('ASSERT: ' + m);
  const log = (...a) => console.log(`[${wk ? 'webkit' : 'chromium'}]`, ...a);
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // un jeudi à midi, l'horloge avance ; lundi : une séance de 17 séries ; jeudi 20 séries et samedi 17 séries prévues
  const seed = o => {
    const R = Date, off = R.parse('2026-12-24T12:00:00') - R.now();
    window.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
    if (localStorage.getItem('__v84')) return; localStorage.setItem('__v84', '1');
    const ex = (exoId, n) => ({ exoId, sets: Array.from({ length: n }, () => ({ reps: 10, weight: 12, done: true })) });
    const S0 = (id, date, name, n, more) => Object.assign({ id, date, durationSec: 2400, name, exos: [ex('dc_haltere', n - 9), ex('rowing_deux_halteres', 5), ex('squat_gobelet', 4)] }, more);
    const iso = k => { const d = new R(2026, 11, 21 + k); return d.toLocaleDateString('sv'); };
    const ss = []; if (o.history !== 'none') { for (let w = 6; w >= 1; w--) for (const j of [0, 3, 5]) ss.push(S0(`p${w}${j}`, iso(j - 7 * w), 'Haut du corps', 15)); }
    if (o.history !== 'none' && o.week !== 'empty') ss.push(S0('lundi', iso(0), 'Haut du corps', 17, { tplId: 'A' }));
    (o.extra || []).forEach(([k, n, tplId], i) => ss.push(S0('x' + i, iso(k), 'Bas du corps', n, { tplId })));
    const e = (exoId, sets) => ({ exoId, sets }), T = [
      { id: 'A', n: 'Haut du corps', days: [0], since: '2026-10-01', exos: [e('dc_haltere', 5), e('rowing_deux_halteres', 4), e('squat_gobelet', 4), e('pompes', 4)] },
      { id: 'B', n: 'Bas du corps', days: [3], since: '2026-10-01', exos: [e('squat_gobelet', 5), e('rowing_deux_halteres', 5), e('dc_haltere', 5), e('pompes', 5)] },
      { id: 'C', n: 'Tout le corps', days: [5], since: '2026-10-01', exos: [e('dc_haltere', 5), e('squat_gobelet', 4), e('rowing_deux_halteres', 4), e('pompes', 4)] }];
    if (o.missed) T.push({ id: 'M', n: 'Jambes', days: [1], since: '2026-10-01', exos: [e('squat_gobelet', 4)] });
    localStorage.setItem('forge.v1', JSON.stringify({ meta: Object.assign({ onboarded: true, lastBackup: '2026-12-24', recapSeen: '2026-11', backupSessions: ss.length }, o.meta), profile: {}, settings: Object.assign({ name: 'Camille', theme: 'light', deloadTips: false }, o.settings),
      sessions: ss, templates: o.templates === false ? [] : T, goals: { daysPerWeek: o.goal || 3, level: 'intermediaire' }, equipment: { owned: { bodyweight: true, dumbbells: true, bench: true }, weights: { dumbbells: [8, 10, 12, 14, 16, 18, 20] } } })); };
  const open = async (o, view) => {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, timezoneId: 'Europe/Zurich', hasTouch: wk, isMobile: wk }, view || {}));
    const page = await ctx.newPage(); page.on('pageerror', e => errors.push(`PAGEERROR (${JSON.stringify(o)}): ` + e.message));
    await page.addInitScript(seed, o); await page.goto(APP); await page.waitForSelector('#splash', { state: 'detached', timeout: 15000 }); await wait(o.settle || 1900);
    page.shot = n => page.screenshot({ path: `${OUT}/${wk ? 'wk_' : ''}${n}.png` }); return page;
  };
  const txt = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, ' ').trim() : null; }, sel);
  const SHEET = '#overlay .sheet:not(.sheet-kept):not(.nav-leaving)';
  const close = async page => { await page.evaluate(() => closeSheet()); await wait(450); };

  // ---------- 1. ce que la semaine compte ----------
  const calcul = async () => {
    const stats = async o => { const p = await open(o, null), r = await p.evaluate(() => { const w = weekStats(); return { n: w.n, goal: w.goal, sets: w.sets, planned: w.planned, mus: w.mus, streak: w.streak, zones: w.zones.filter(z => z.sets).map(z => z.id + ':' + z.sets).join(' ') }; }); await p.context().close(); return r; };
    const [base, short, closed, more, first, noplan] = await Promise.all([stats({}), stats({ extra: [[3, 11, 'B']] }), stats({ extra: [[3, 11, 'B'], [5, 17, 'C']] }), stats({ extra: [[1, 12], [2, 12], [3, 12]] }), stats({ history: 'none' }), stats({ templates: false })]);
    log('Semaine :', JSON.stringify(base)); log('Séance écourtée :', JSON.stringify(short), '· finie :', JSON.stringify(closed)); log('Au-delà :', JSON.stringify(more)); log('Première fois :', JSON.stringify(first)); log('Sans jours prévus :', JSON.stringify(noplan));
    if (base.n !== 1 || base.goal !== 3 || base.sets !== 17 || base.planned !== 54 || base.streak !== 7) fail('semaine : 1 séance sur 3, 17 séries sur 54 (20 jeudi, 17 samedi), 7 semaines');
    if (short.sets !== 28 || short.planned !== 45) fail('séance écourtée (11 séries au lieu de 20) : 28 sur 45, l\'anneau reste possible à fermer');
    if (closed.n !== 3 || closed.sets !== closed.planned) fail('objectif atteint : toutes les séries prévues sont faites');
    if (more.n !== 4 || more.sets !== more.planned) fail('au-delà de l\'objectif : 4 séances, anneau plein');
    if (first.n !== 0 || first.sets !== 0 || !(first.planned >= 30) || first.streak !== 0) fail('première fois : rien de fait, des séries prévues quand même');
    if (!(noplan.planned >= 17 + 2 * 12 && noplan.planned <= 17 + 2 * 25)) fail('sans jours prévus : les séances qui restent comptent comme les dernières');
    // 3 séries pour qu'un muscle compte : 8 de développé, 5 de rowing, 4 de squat depuis lundi (le secondaire compte à moitié)
    const p = await open({}); const m = await p.evaluate(() => { const w = weekStats(), all = muscleSets(weekKey(todayISO()), addDaysISO(weekKey(todayISO()), 6)); return { mus: w.mus, by: w.zones.filter(z => z.sets >= 3).length, same: JSON.stringify(all.map(z => z.sets)) === JSON.stringify(w.zones.map(z => z.sets)), pect: w.zones.find(z => z.id === 'pect').sets, seven: muscleVolume(7).find(z => z.id === 'pect').sets }; });
    log('Muscles :', JSON.stringify(m)); if (m.mus !== m.by || !m.same || !(m.pect >= 4) || !(m.seven >= m.pect)) fail('muscles : comptés depuis lundi, à partir de 3 séries, comme « Muscles »');
    await p.context().close();
  };

  // ---------- 2. le dessin des anneaux ----------
  const anneaux = async () => {
    const seg = page => page.evaluate(() => { const v = document.querySelector('#homeRing'), k = s => v.querySelectorAll(`[data-k${s}]`).length, len = s => { const e = v.querySelector(`[data-k="${s}"]`); return e ? Math.round(e.getTotalLength()) : 0; };
      return { tracks: [...v.querySelectorAll('[data-k]')].filter(e => /^s\d+t$/.test(e.dataset.k)).length, full: [...v.querySelectorAll('[data-k]')].filter(e => /^s\d+f$/.test(e.dataset.k) && e.getAttribute('d')).length, sets: len('vf') / len('vt'), mus: len('mf') / len('mt'), any: k(''), size: Math.round(v.getBoundingClientRect().width), b: Math.round(document.querySelector('.hm-c b').getBoundingClientRect().height), square: Math.abs(v.getBoundingClientRect().width - v.getBoundingClientRect().height) < 1 }; });
    const [a, b, c, one] = await Promise.all([open({}), open({ extra: [[3, 11, 'B'], [5, 17, 'C']] }), open({}, { reducedMotion: 'reduce' }), open({ goal: 1, week: 'empty' })]);
    const A = await seg(a), B = await seg(b), C = await seg(c), O = await seg(one); log('Anneaux :', JSON.stringify(A), '· bouclée :', JSON.stringify(B), '· sans animation :', JSON.stringify(C), '· objectif 1 :', JSON.stringify(O));
    if (A.tracks !== 3 || A.full !== 1 || Math.abs(A.sets - 17 / 54) > .03) fail('trois segments, un plein, 17 séries sur 54');
    if ([A, B, C, O].some(x => x.size < 240 || !x.square || x.b < 40)) fail(`les anneaux se voient : au moins 240 px à 390 de large (${A.size}), un grand chiffre au centre (${A.b})`);
    if (B.full !== 3 || B.sets < .99) fail('semaine bouclée : tous les segments pleins, l\'anneau des séries fermé');
    if (C.tracks !== 3 || C.full !== 1) fail('« Réduire les animations » : les anneaux sont posés directement');
    if (O.tracks !== 1 || O.full !== 0) fail('objectif d\'une séance : un seul segment, vide');
    // au retour d'une séance, l'anneau part de là où on l'avait laissé
    const mv = await a.evaluate(async () => { const s = clone(S.sessions[S.sessions.length - 1]); s.id = 'neuve'; s.date = todayISO(); S.sessions.push(s); save(); renderView('today'); const at = () => document.querySelector('#homeRing [data-k="vf"]').getTotalLength(); await new Promise(r => setTimeout(r, 60)); const x = at(); await new Promise(r => setTimeout(r, 1800)); return [x, at()]; });
    log('Après une séance :', mv.map(Math.round).join(' → ')); if (!(mv[1] > mv[0] + 20)) fail('après une séance, l\'anneau avance sous les yeux');
    await a.shot('anneaux'); await Promise.all([a, b, c, one].map(p => p.context().close()));
  };

  // ---------- 3. l'accueil : un écran, trois zones, un bouton ----------
  const accueil = async () => {
    const look = page => page.evaluate(() => { const v = document.querySelector('#v-today'), vis = e => { const r = e.getBoundingClientRect(); return r.width && r.height; }, q = s => { const e = v.querySelector(s); return e ? e.innerText.replace(/\s+/g, ' ').trim() : null; };
      const go = v.querySelector('.hero-go'), tb = document.querySelector('.tabbar').getBoundingClientRect().top, act = [...v.querySelectorAll('button,a,[role=button]')].filter(vis);
      return { title: q('.hm-t'), sub: q('.hm-s'), centre: q('.hm-c'), nums: q('.hm-m'), hero: q('.hero-title'), meta: q('.hero-meta'), go: go && go.innerText, solid: go && !go.classList.contains('sec'), zones: act.length, small: act.filter(e => e.getBoundingClientRect().height < 44).length, words: v.innerText.split(/\s+/).filter(Boolean).length, over: v.scrollHeight - v.clientHeight, wide: document.documentElement.scrollWidth - innerWidth, ring: Math.round(v.querySelector('#homeRing').getBoundingClientRect().width), goBottom: Math.round(tb - go.getBoundingClientRect().bottom) }; });
    const pages = await Promise.all([open({}), open({ extra: [[3, 20, 'B']] }), open({ extra: [[3, 20, 'B'], [5, 17, 'C']] }), open({ history: 'none', templates: false }), open({ templates: false }), open({ goal: 1, week: 'empty' }), open({ week: 'empty' })]);
    const [base, done, closed, first, noplan, one, fresh] = await Promise.all(pages.map(look));
    log('Accueil :', JSON.stringify(base)); log('Séance faite :', JSON.stringify(done)); log('Bouclée :', JSON.stringify(closed)); log('Première fois :', JSON.stringify(first)); log('Sans jours :', JSON.stringify(noplan)); log('Une par semaine :', JSON.stringify(one)); log('Lundi :', JSON.stringify(fresh));
    if (base.title !== 'Encore 2 séances' || base.sub !== "Aujourd'hui et samedi" || base.centre !== "7 semaines d'affilée" || base.nums !== `Séances 1/3 Séries 17/54 Muscles ${(base.nums.match(/Muscles (\d+)/) || [])[1]}/10`) fail('accueil : ce qui reste, les jours, les semaines d\'affilée, trois chiffres');
    if (base.hero !== 'Bas du corps' || !/^4 exercices, environ \d+ min$/.test(base.meta) || base.go !== 'Commencer' || !base.solid) fail('accueil : la séance du jour et « Commencer »');
    if (base.zones !== 3 || base.small) fail(`accueil : trois zones à toucher d'au moins 44 px (${base.zones}, ${base.small} trop petites)`);
    if (base.over > 0 || base.words > 32 || base.goBottom < 8) fail('accueil : un seul écran, peu de mots, le bouton au-dessus des onglets');
    if (done.title !== "Plus qu'une séance" || done.sub !== 'Samedi' || done.hero !== 'Tout le corps' || !/^Samedi, 4 exercices/.test(done.meta) || done.go !== 'Commencer maintenant' || done.solid) fail('séance faite : la carte montre la suivante, bouton gris');
    if (closed.title !== 'Semaine bouclée' || closed.sub !== 'Prochaine séance lundi') fail('objectif atteint : « Semaine bouclée », prochaine séance lundi');
    if (first.title !== 'Ta première séance' || first.centre !== 'Semaine 1' || first.zones > 3) fail('première fois : « Ta première séance », « Semaine 1 » plutôt qu\'un zéro');
    if (noplan.title !== 'Encore 2 séances' || noplan.sub !== 'Il reste 4 jours') fail('sans jours prévus : combien de jours il reste');
    if (one.title !== 'Une séance cette semaine' || fresh.title !== '3 séances cette semaine') fail('semaine pas commencée : l\'objectif en toutes lettres');
    await pages[0].shot('accueil'); await pages[1].shot('accueil_faite'); await pages[3].shot('accueil_premiere');
    await Promise.all(pages.map(p => p.context().close()));
    // petits et grands écrans : rien ne dépasse, le bouton reste visible
    const sizes = await Promise.all([[320, 568], [375, 667], [430, 932]].map(async ([width, height]) => { const p = await open({}, { viewport: { width, height } }), r = await look(p); await p.shot(`accueil_${width}`); await p.context().close(); return [width, r.over, r.wide, r.goBottom, r.ring]; }));
    log('Écrans (largeur, dépasse en bas, à droite, marge sous le bouton, anneau) :', JSON.stringify(sizes)); if (sizes.some(([, over, wide, bot]) => over > 0 || wide > 0 || bot < 4)) fail('320, 375 et 430 px : l\'accueil tient sur un écran');
    if (sizes.some(([, , , , ring]) => ring < 120)) fail('petit écran : l\'anneau reste lisible');
    // texte agrandi : l'écran défile, rien n'est coupé sur le côté
    const big = await open({}, { viewport: { width: 375, height: 667 } }); await big.evaluate(() => { document.documentElement.style.fontSize = '23px'; renderView('today'); }); await wait(300); const bl = await look(big); if (bl.wide > 0) fail('texte agrandi : rien ne dépasse sur le côté'); await big.shot('accueil_grand_texte'); await big.context().close();
  };

  // ---------- 4. les feuilles : ma semaine, la séance, Mes séances ----------
  const feuilles = async () => {
    const page = await open({});
    await page.click('#v-today [data-a="openWeek"]'); await wait(600);
    const w = await page.evaluate(s => { const e = document.querySelector(s); return { t: e.querySelector('.sheet-hd .t').textContent, days: [...e.querySelectorAll('.wk-day')].map(d => ['done', 'missed', 'plan'].find(c => d.classList.contains(c)) || '-').join(' '), mus: e.querySelectorAll('.wm').length, rows: [...e.querySelectorAll('.wd b')].map(x => x.textContent.replace(/\s/g, '')).join(' '), txt: e.innerText }; }, SHEET);
    log('Ma semaine :', JSON.stringify([w.t, w.days, w.mus, w.rows])); await page.shot('semaine');
    if (w.t !== 'Ma semaine' || w.days !== 'done - - plan - plan -' || w.mus !== 10 || !/^1\/3 17\/54 \d+\/10$/.test(w.rows)) fail('Ma semaine : sept jours, trois comptes, dix muscles');
    await page.click(SHEET + ' .wk-day >> nth=1'); await wait(700);
    if (!/mardi/i.test(await txt(page, SHEET + ' .sheet-hd'))) fail('toucher un jour libre : y placer une séance'); await page.click(SHEET + ' [data-a="sheetBack"], ' + SHEET + ' [data-a="closesheet"]'); await wait(700);
    if (await txt(page, SHEET + ' .sheet-hd .t') !== 'Ma semaine') fail('retour à Ma semaine'); await page.click(SHEET + ' .wk-day >> nth=0'); await wait(700);
    if (!/Haut du corps/.test(await txt(page, SHEET))) fail('toucher un jour fait : le détail de la séance'); await close(page);
    // la feuille de la séance
    await page.click('#v-today [data-a="openHero"]'); await wait(600); await page.shot('seance');
    const h = await page.evaluate(s => { const e = document.querySelector(s); return { t: e.querySelector('.sheet-hd .t').textContent, rows: e.querySelectorAll('.hl-row').length, btns: [...e.querySelectorAll('.hs-act button')].map(b => b.innerText).join('|') }; }, SHEET);
    log('La séance :', JSON.stringify(h)); if (h.t !== 'Bas du corps' || h.rows !== 4 || h.btns !== 'Commencer|Choisir une autre séance|Modifier') fail('feuille de la séance : la liste et trois actions');
    await page.click(SHEET + ' .hl-row >> nth=1'); await wait(700); await page.evaluate(() => sheetBack()); await wait(700); if (await txt(page, SHEET + ' .sheet-hd .t') !== 'Bas du corps') fail('retour de la fiche d\'un exercice à la séance');
    await page.click(SHEET + ' [data-a="chooseSession"]'); await wait(700); if (!/Choisir une séance/.test(await txt(page, SHEET))) fail('choisir une autre séance'); await page.click(SHEET + ' [data-a="csTemplate"][data-id="C"]'); await wait(900);
    if (await txt(page, '#v-today .hero-title') !== 'Tout le corps' || await page.evaluate(() => document.querySelector('#overlay').classList.contains('show'))) fail('la séance choisie est sur l\'accueil');
    // modifier : la liste prend l'écran, OK rend les anneaux
    await page.click('#v-today [data-a="openHero"]'); await wait(600); await page.click(SHEET + ' .hs-act [data-a="heroEdit"]'); await wait(800); await page.shot('modifier');
    let ed = await page.evaluate(() => ({ list: document.querySelectorAll('#v-today .group.builder[data-sort="custom"] .row').length, ring: !!document.querySelector('#homeRing'), ok: (document.querySelector('#v-today .hero-mod.on') || {}).innerText })); log('Modifier :', JSON.stringify(ed));
    if (ed.list !== 4 || ed.ring || ed.ok !== 'OK') fail('modifier : la liste éditable prend tout l\'écran'); await page.click('#v-today .hero-mod.on'); await wait(700);
    if (!await page.evaluate(() => !!document.querySelector('#homeRing') && !document.querySelector('#v-today .builder'))) fail('OK : retour aux anneaux');
    // Mes séances : dans le Profil
    await page.evaluate(() => switchTab('profil')); await wait(500); await page.click('#v-profil [data-a="openMyTpls"]'); await wait(700); await page.shot('mes_seances');
    if (await page.evaluate(s => document.querySelectorAll(s + ' .tpl-card2').length, SHEET) !== 3) fail('Mes séances : la liste, dans le Profil');
    await page.click(SHEET + ' [data-a="toggleTpl"][data-id="B"]'); await wait(500); await page.click(SHEET + ' [data-a="templateMenu"][data-id="B"]'); await wait(600); await page.click('#overlay [data-a="duplicateTemplate"]'); await wait(700);
    await page.evaluate(() => { if (document.querySelector('#overlay').classList.contains('show')) closeSheet(); }); await wait(400); if (await page.evaluate(() => S.templates.length) !== 4) fail('Mes séances : dupliquer');
    await page.evaluate(() => { closeSheet(); switchTab('today'); }); await wait(600); await page.click('#v-today .hero-go'); await wait(1500); if (!await page.evaluate(() => !!(S.draft && S.draft.startedAt))) fail('« Commencer » lance la séance'); await page.context().close();
  };

  // ---------- 5. un conseil à la fois, le rappel de sauvegarde ----------
  const conseils = async () => {
    const tip = page => page.evaluate(() => [...document.querySelectorAll('#v-today .hero-tip')].map(e => e.innerText.replace(/\s+/g, ' ').trim()));
    const [none, missed, why, rec, save] = await Promise.all([open({}), open({ missed: true, extra: [], templates: true, settings: { why: 'Monter les escaliers sans souffler' } }), open({ week: 'empty', settings: { why: 'Monter les escaliers sans souffler' } }), open({ meta: { recapSeen: '' } }), open({ meta: { lastBackup: '2026-12-01', backupSessions: 5 } })]);
    const jeudi = await tip(none); if (jeudi.length) fail('pas de conseil quand il n\'y en a pas');
    // séance manquée mardi : proposée seulement s'il n'y a rien de prévu aujourd'hui
    await missed.evaluate(() => { S.templates.find(t => t.id === 'B').days = []; S.custom = { exos: [] }; save(); renderView('today'); }); await wait(300); const m = await tip(missed); log('Conseils :', JSON.stringify({ jeudi, manquée: m, pourquoi: await tip(why) }));
    if (m.length !== 1 || m[0] !== 'Séance manquée : Jambes') fail('séance manquée : une ligne dans la carte, un seul conseil'); await missed.shot('conseil');
    if (await missed.evaluate(() => document.querySelector('#v-today').scrollHeight - document.querySelector('#v-today').clientHeight) > 0) fail('avec un conseil, l\'accueil tient toujours sur un écran');
    await missed.click('#v-today .hero-tip'); await wait(600); await missed.click(SHEET + ' [data-a="missCatchUp"]'); await wait(900); if (await txt(missed, '#v-today .hero-title') !== 'Jambes' || (await tip(missed)).some(t => /manquée/.test(t))) fail('rattraper : la séance manquée devient celle du jour');
    const wt = await tip(why); if (wt.length !== 1 || !/Monter les escaliers/.test(wt[0])) fail('après quelques jours sans séance : ton pourquoi, en une ligne'); await why.click('#v-today .hero-tip'); await wait(600); if (!await why.$(SHEET + ' [data-a="startExpress"]')) fail('ton pourquoi ouvre la séance express');
    // sauvegarde : un point sur l'onglet Profil, le rappel dans Sauvegarde
    const dot = async p => p.evaluate(() => { const b = document.querySelector('.tabbtn[data-id="profil"]'); return !!b.querySelector('.tb-dot') + '|' + (b.getAttribute('aria-label') || ''); });
    log('Sauvegarde :', await dot(none), '/', await dot(save)); if (await dot(none) !== 'false|' || !/^true\|Profil, sauvegarde conseillée$/.test(await dot(save))) fail('sauvegarde : un point sur l\'onglet Profil');
    await save.evaluate(() => { switchTab('profil'); ACT.openData(); }); await wait(600); if (!await save.$(SHEET + ' [data-a="backupLater"]')) fail('le rappel est dans Sauvegarde'); await save.click(SHEET + ' [data-a="backupLater"]'); await wait(500); if (await dot(save) !== 'false|') fail('« Plus tard » : le point disparaît');
    await Promise.all([none, missed, why, rec, save].map(p => p.context().close()));
  };

  // ---------- 6. la couleur est réservée aux résultats ----------
  const couleur = async () => {
    const look = page => page.evaluate(() => { const rgb = c => (c.match(/[\d.]+/g) || []).map(Number), L = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; }, ratio = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
      const go = getComputedStyle(document.querySelector('#v-today .hero-go')), bg = rgb(go.backgroundColor).slice(0, 3), col = [...document.querySelectorAll('#v-today *')].filter(e => e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())).map(e => rgb(getComputedStyle(e).color).slice(0, 3)).filter(c => Math.max(...c) - Math.min(...c) > 24);
      return { go: +ratio(bg, rgb(go.color).slice(0, 3)).toFixed(1), grey: Math.max(...bg) - Math.min(...bg) < 12, colored: col.length, c2: getComputedStyle(document.querySelector('#homeRing [data-k="vf"]')).stroke }; });
    const [light, dark] = await Promise.all([open({}), open({ settings: { theme: 'dark' } })]); const l = await look(light), d = await look(dark); log('Couleurs :', JSON.stringify({ clair: l, sombre: d })); await dark.shot('accueil_sombre');
    for (const x of [l, d]) if (x.go < 7 || !x.grey || x.colored) fail('bouton noir ou blanc bien lisible, aucun texte en couleur');
    // les coches se lisent sur l'aplat de l'action, blanc en sombre : jour fait, exercice choisi, sommet atteint
    const tick = (page, sel, box) => page.evaluate(([sel, box]) => { const e = document.querySelector(sel); if (!e) return 'absent'; const n = c => (c.match(/[\d.]+/g) || []).map(Number).slice(0, 3), f = n(getComputedStyle(e).color), b = n(getComputedStyle(e, box || null).backgroundColor); return Math.max(...f.map((v, i) => Math.abs(v - b[i]))); }, [sel, box]);
    const ticks = async page => { await page.evaluate(() => ACT.openWeek()); await wait(600); const day = await tick(page, SHEET + ' .wk-day.done .wk-o'); await close(page); await page.evaluate(() => ACT.customAddOpen()); await wait(600); await page.click(SHEET + ' .pick-row .pick-check >> nth=0'); await wait(400); const pick = await tick(page, SHEET + ' .pick-row.on .pick-check', '::before'); await close(page);
      const top = await page.evaluate(() => { const d = document.createElement('div'); d.className = 'st-i top past'; d.innerHTML = '<span class="st-node"></span>'; document.body.append(d); d.id = '__t'; return 1; }) && await tick(page, '#__t .st-node'); await page.evaluate(() => document.querySelector('#__t').remove()); return [day, pick, top]; };
    const T = await Promise.all([ticks(light), ticks(dark)]); log('Coches :', JSON.stringify(T)); if (T.flat().some(v => !(v > 150))) fail('coche lisible sur son fond, en clair et en sombre');
    await light.evaluate(() => { switchTab('profil'); openAppearance(); }); await wait(600); await light.click(SHEET + ' [data-a="setRings"][data-v="orange"]'); await wait(300); await light.shot('apparence');
    const s = await light.evaluate(() => ({ v: S.settings.rings, on: [...document.querySelectorAll('[data-a="setRings"]')].map(b => b.getAttribute('aria-checked')).join(), attr: document.documentElement.dataset.rings })); await close(light); await light.evaluate(() => switchTab('today')); await wait(400); const o = await look(light); log('Orange seul :', JSON.stringify(s), o.c2);
    if (s.v !== 'orange' || s.on !== 'false,true' || s.attr !== 'orange' || o.c2 === l.c2) fail('« Orange seul » dans Apparence change les anneaux'); await Promise.all([light, dark].map(p => p.context().close()));
  };

  const parts = { calcul, anneaux, accueil, feuilles, conseils, couleur };
  for (const k of ONLY.length ? ONLY : Object.keys(parts)) { try { await parts[k](); } catch (e) { fail(`${k} : ${e.message.split('\n')[0]}`); } }
  await browser.close();
  errors.forEach(e => log(e)); log(errors.length ? 'ERRORS: ' + errors.length : '=== NO ERRORS ==='); process.exit(errors.length ? 1 : 0);
})();
