// 2.30.0 : fin du repos, on reste sur l'exercice choisi pendant le repos ; « Modifier » propose de finir la semaine
// (dans la séance du jour, ou une séance à part), avec tes favoris et ce que tu fais souvent, juste de quoi fermer les cercles.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const OUT = path.join(process.env.OUT_DIR || path.join(__dirname, 'out'), 'v104'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(); let bad = 0;
  const ok = (c, m, d) => { console.log((c ? '✓ ' : '✗ ASSERT: ') + m + (d !== undefined ? ' : ' + JSON.stringify(d) : '')); if (!c) bad++; };
  // un jeudi : la semaine est entamée, quel que soit le jour où le test tourne
  const open = async (width, dark) => {
    const c = await b.newContext({ viewport: { width, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, colorScheme: dark ? 'dark' : 'light', timezoneId: 'Europe/Zurich' }), p = await c.newPage(); p.on('pageerror', e => ok(false, e.message));
    await p.clock.install({ time: new Date('2026-12-17T10:00:00+01:00') });
    await p.addInitScript(() => { if (localStorage.getItem('forge.v1')) return;
      const set = (n, w) => Array.from({ length: n }, () => ({ reps: 10, weight: w, done: true })), S = (id, date, exos) => ({ id, date, durationSec: 2400, exos });
      const past = ['2026-11-24', '2026-12-01', '2026-12-08'].map((d, i) => S('p' + i, d, [{ exoId: 'curl_marteau', sets: set(3, 10) }, { exoId: 'squat_gobelet', sets: set(3, 14) }]));
      localStorage.setItem('forge.v1', JSON.stringify({ meta: { onboarded: true, backupNudgeAt: Date.now() }, settings: { todayTab: 'custom' }, goals: { daysPerWeek: 3, overall: 'hypertrophie' }, equipment: { owned: { dumbbells: true, bench: true }, weights: { dumbbells: [8, 10, 12, 14, 16, 18] } },
        templates: [{ id: 'T', n: 'Haut du corps', days: [3], since: '2026-11-01', exos: [{ exoId: 'dc_haltere', sets: 3 }, { exoId: 'rowing_uni_haltere', sets: 2 }] }, { id: 'J', n: 'Jambes', days: [5], since: '2026-11-01', exos: [{ exoId: 'squat_gobelet', sets: 4 }] }],
        sessions: [...past, S('lundi', '2026-12-14', [{ exoId: 'dc_haltere', sets: set(1, 12) }, { exoId: 'squat_gobelet', sets: set(1, 14) }])] })); });
    await p.goto('file://' + path.resolve(process.argv[2] || 'dist/forge.html')); await p.waitForSelector('#splash', { state: 'detached' }); await p.waitForTimeout(900);
    return p;
  };
  const p = await open(390), w = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a), shot = n => p.screenshot({ path: path.join(OUT, n + '.png') });

  // ---- le plan ----
  const plan = await ev(() => { const base = S.custom.exos, r = finPlan(base, 'T'), a = finPlan(null), st = finState(base, 'T'), q = l => l.map(x => [x.exoId, x.sets, x.fin, x.more]);
    return { exos: base.map(e => e.exoId), add: q(r.list), min: r.min, solo: q(a.list), quad: st.have.quadriceps, own: r.list.filter(x => x.more).every(x => base.some(e => e.exoId === x.exoId)) }; });
  ok(plan.exos.join() === 'dc_haltere,rowing_uni_haltere', 'la séance prévue est chargée', plan.exos);
  ok(plan.add.length > 0 && plan.add.length <= 3 && plan.min <= 15, 'au plus 3 ajouts et 15 min', plan);
  ok(plan.quad >= 3 && !plan.add.some(x => x[2] === 'quadriceps'), 'la séance prévue samedi compte déjà', plan.quad);

  const closed = await ev(() => { const a = finPlan(null), s = finState(a.list), t = {}; a.list.forEach(x => t[x.fin] = +(s.need[x.fin] - s.have[x.fin]).toFixed(2)); return t; });
  ok(Object.values(closed).every(v => v <= .25), 'les cercles visés se ferment', closed);
  const rules = await ev(() => { const has = id => finPlan(null).list.some(x => x.exoId === id), biceps = () => (finPlan(null).list.find(x => x.fin === 'biceps') || {}).exoId, o = {};
    S.goals.emphasis = { biceps: 'prioriser' }; save(); o.habit = biceps() === 'curl_marteau';
    const other = engineExos().find(e => e.muscles[0] === 'biceps' && e.id !== 'curl_marteau').id;
    S.prefs.included = [other]; save(); o.fav = biceps() === other; S.prefs.included = [];
    S.prefs.excluded = ['curl_marteau']; save(); o.excl = !has('curl_marteau'); S.prefs.excluded = [];
    S.goals.emphasis = { biceps: 'eviter' }; save(); o.avoid = !biceps(); S.goals.emphasis = { mollets: 'prioriser' }; save(); o.top = finPlan(S.custom.exos, 'T').list.some(x => x.fin === 'mollets'); S.goals.emphasis = {};
    S.sessions.push({ id: 'hier', date: '2026-12-16', durationSec: 600, exos: [{ exoId: 'curl_marteau', sets: [{ reps: 10, weight: 10, done: true }] }] }); S.goals.emphasis = { biceps: 'prioriser' }; save(); o.peu = !!biceps(); const h = S.sessions[S.sessions.length - 1].exos[0]; h.sets = Array.from({ length: 4 }, () => ({ ...h.sets[0] })); save(); o.rest = !biceps() && /biceps récupèrent/.test(finNote(null, null, true)); S.sessions.pop(); S.goals.emphasis = {}; save();
    S.settings.finWeek = false; save(); o.off = finPlan(null) === null; S.settings.finWeek = true; S.settings.appPicks = false; save(); o.sansApp = !!finPlan(null) && !!finPlan(S.custom.exos, 'T'); S.settings.appPicks = true; save(); return o; });
  for (const k in rules) ok(rules[k], 'règle ' + k);

  // signalé : épaules 2 sur 5 travaillées hier, ischios 0 sur 2, et seul le soulevé de terre était proposé
  const ep = await ev(() => { const keep = [S.sessions, S.templates, S.goals.emphasis], o = {}, r = date => { S.sessions = [{ id: 'e', date, durationSec: 600, exos: [{ exoId: 'elevations_laterales', sets: Array.from({ length: 2 }, () => ({ reps: 10, weight: 8, done: true })) }] }]; save(); return finPlan(null).list.map(x => x.fin).sort().join(); };
    S.goals.emphasis = Object.fromEntries(VOL_GROUPS.map(([id]) => [id, id === 'epaules' ? 'prioriser' : id === 'ischios' ? 'normal' : 'eviter'])); S.templates = []; o.hier = r('2026-12-16'); o.jour = r('2026-12-17');
    S.templates = [{ id: 'V', n: 'E', days: [4], since: '2026-11-01', exos: [{ exoId: 'elevations_laterales', sets: 4 }] }]; o.prevu = r('2026-12-15'); o.dit = finNote(null, null, true); [S.sessions, S.templates, S.goals.emphasis] = keep; save(); return o; });
  ok(ep.hier === 'epaules,ischios' && ep.jour === ep.hier, 'peu de séries hier ou aujourd\'hui : le muscle est proposé', ep);
  ok(ep.prevu === 'ischios' && ep.dit === 'Déjà au programme d\'ici dimanche : les épaules.', 'laissé à une séance prévue : c\'est dit', ep);

  // ---- ajouter à la séance ----
  const rows = () => ev(() => [...document.querySelectorAll('.fin-rows .row')].map(e => e.innerText.replace(/\s+/g, ' ').trim()));
  await ev(() => ACT.heroEdit()); await w(800); const r = await rows(); await shot('modifier');
  ok(r.length === 2 && /^Ajouter à ma séance .*\+\d+ min$/.test(r[0]) && /^Faire une séance à part \d exercices?, \d+ min$/.test(r[1]), 'deux choix dans Modifier', r);
  ok(await ev(() => !document.querySelector('#overlay [data-a="tplEdFill"]')), 'ils remplacent « Compléter pour moi »');
  await p.click('#overlay [data-a="finAdd"]'); await w(500); await shot('ajoute');
  const ed = await ev(() => tplEdit.exos.length); await p.click('#tplEdSaveBtn'); await w(800); await shot('accueil');
  const sv = await ev(() => ({ n: S.custom.exos.length, tpl: S.templates[0].exos.length, set0: S.templates[0].exos.map(e => e.sets), sheet: document.querySelector('#overlay').classList.contains('open'), clean: !S.custom.exos.some(e => e.fin || e.finN), toast: document.querySelector('#toast').innerText }));
  ok(ed > 2 && sv.n === ed && sv.tpl === 2 && sv.set0.join() === '3,2' && !sv.sheet && sv.clean, 'ajouté pour aujourd\'hui, séance enregistrée intacte', sv);
  await p.click('.t-undo'); await w(500); ok(await ev(() => S.custom.exos.length) === 2, 'Annuler remet la séance');

  // ---- une séance à part ----
  await ev(() => ACT.heroEdit()); await w(800); await p.click('#overlay [data-a="finSession"]'); await w(800); await shot('a-part');
  const n = await ev(() => tplEdit.exos.length); await p.click('#overlay .te-cancel'); await w(500);
  ok(await ev(() => tplEdit && tplEdit.n) === 'Haut du corps', 'Annuler revient à la séance');
  await p.click('#overlay [data-a="finSession"]'); await w(700); await p.click('#tplEdSaveBtn'); await w(800);
  const so = await ev(() => ({ n: S.custom.exos.length, name: S.custom.name, tpl: S.custom.tplId || null, sheet: document.querySelector('#overlay').classList.contains('open') }));
  ok(so.n === n && so.name === 'Fin de semaine' && !so.tpl && !so.sheet, 'la séance à part est prête', so);

  // ---- séance proposée et page Muscles ----
  await ev(() => { S.settings.todayTab = 'proposal'; save(); renderView('today'); ACT.propAdjust(); }); await w(700); await shot('ajuster');
  if (await p.$('#v-today [data-a="finAdd"]')) { const k = await ev(() => S.draft.exos.reduce((t, e) => t + e.sets.length, 0)); await p.click('#v-today [data-a="finAdd"]'); await w(500); ok(await ev(() => S.draft.exos.reduce((t, e) => t + e.sets.length, 0)) > k, 'ajouté à la séance proposée'); }
  await ev(() => { ACT.propAdjust(); switchTab('progress'); ACT.progressTab({ v: 'muscles' }); }); await w(800);
  await p.click('#v-progress [data-a="finSession"]'); await w(800); await p.click('#tplEdSaveBtn'); await w(900);
  ok(await ev(() => currentTab === 'today' && S.custom.name === 'Fin de semaine'), 'depuis Muscles, on arrive sur l\'accueil');

  // ---- « Choisir une séance » : finir la semaine, même après la séance du jour ----
  await ev(() => { S.custom = { exos: [] }; S.settings.todayTab = 'custom'; save(); renderView('today'); window.__n = S.sessions.length; S.sessions.push({ id: 'auj', date: todayISO(), durationSec: 900, exos: [{ exoId: 'dc_haltere', sets: [{ reps: 10, weight: 12, done: true }] }] }); save(); renderView('today'); ACT.chooseSession(); }); await w(800); await shot('choisir');
  ok(/^Finir la semaine \d exercices?, \d+ min$/.test(await ev(() => (document.querySelector('.cs-body [data-a="finSession"]') || { innerText: '' }).innerText.replace(/\s+/g, ' ').trim())), 'proposé dans « Choisir une séance » après la séance du jour');
  await p.click('.cs-body [data-a="finSession"]'); await w(700); ok(await ev(() => tplEdit && tplEdit.n) === 'Fin de semaine', 'il ouvre la séance'); await p.click('#overlay .te-cancel'); await w(600);
  await ev(() => { S.sessions[S.sessions.length - 1].exos = ['dc_haltere', 'rowing_uni_haltere', 'squat_gobelet', 'curl_marteau'].map(exoId => ({ exoId, sets: Array.from({ length: exoId === 'rowing_uni_haltere' ? 4 : 1 }, () => ({ reps: 10, weight: 10, done: true })) })); S.goals.emphasis = Object.fromEntries(VOL_GROUPS.map(([id]) => [id, id === 'dos' ? 'prioriser' : 'eviter'])); save(); ACT.chooseSession(); }); await w(700); await shot('recupere');
  ok(await ev(() => !document.querySelector('.cs-body [data-a="finSession"]') && document.querySelector('.fin-note').textContent) === 'Pour finir la semaine : le dos récupère encore.', 'muscles qui récupèrent : c\'est dit');
  await ev(() => { closeSheet(); S.sessions.length = __n; S.goals.emphasis = {}; save(); }); await w(500);

  // ---- sans les séances de l'app : l'aide reste, avec son propre interrupteur ----
  const seen = async () => { await ev(() => ACT.chooseSession()); await w(600); const c = await ev(() => document.querySelector('.cs-body').innerText); await ev(() => closeSheet()); await w(500); await ev(() => ACT.heroEdit()); await w(700); const m = await ev(() => ({ rows: document.querySelectorAll('.fin-rows .row').length, fill: !!document.querySelector('#overlay [data-a="tplEdFill"]') })); await ev(() => closeSheet()); await w(500); return { fin: /Finir la semaine/.test(c), app: /express|sur mesure|Laisse l'app/.test(c), ...m }; };
  const was = await ev(() => { const c = { name: S.custom.name, n: S.custom.exos.length, plan: !!finPlan(S.custom.exos) }; window.__c = S.custom; S.custom = { exos: S.templates[0].exos.map(e => ({ ...e })), name: 'Haut du corps', tplId: 'T' }; save(); return c; }); console.log('avant :', JSON.stringify(was));
  const flip = async a => { await ev(() => ACT.openMyTpls({})); await w(700); await p.click('.my-tpls [data-a="' + a + '"]'); await w(400); await shot('reglages'); await ev(() => closeSheet()); await w(500); };
  await flip('toggleAppPicks'); const aide1 = await seen(); ok(aide1.fin && !aide1.app && aide1.rows === 2 && !aide1.fill, 'propositions coupées : « Finir la semaine » reste, seul', aide1);
  await flip('toggleFinWeek'); const aide2 = await seen(); ok(!aide2.fin && !aide2.app && aide2.rows === 0, 'son interrupteur la coupe', aide2);
  await flip('toggleAppPicks'); await flip('toggleFinWeek'); const aide3 = await seen(); ok(aide3.fin && aide3.app && aide3.rows === 2, 'tout rallumé', aide3);
  await ev(() => { S.custom = window.__c; save(); renderView('today'); });

  // ---- programme importé : jamais d'office sur l'accueil ----
  const imp = await ev(() => { const P = [{ nom: '', exercices: [{ nom: 'Pompes', series: 3 }] }, { nom: 'B', exercices: [{ nom: 'Squat gobelet', series: 3 }] }], t = () => { renderView('today'); return document.querySelector('.hero-title').textContent; }, o = {};
    S.settings.todayTab = 'proposal'; S.importedProgram = cleanImportedProgram(P); S.draft = buildSessionFromImported(S.importedProgram[0]); save(); o.old = t();   // l'état laissé par la 2.30.0
    S.settings.appPicks = false; S.draft = buildSessionFromImported(S.importedProgram[0]); o.off = homeMode(); S.settings.appPicks = true;
    ACT.impUse({ i: '1' }); o.pick = t(); o.first = S.importedProgram[0].nom; S.draft.date = '2026-12-16'; o.next = t(); o.kept = S.importedProgram.length;
    const r = importProgramJSON(JSON.stringify({ sessions: P })); o.imp = r.ok && t(); S.importedProgram = []; S.draft = null; save(); return o; });
  ok(imp.old !== 'Séance importée' && imp.off === 'custom', 'elle ne s\'impose plus', imp); ok(imp.pick === 'B' && imp.first === 'B' && imp.next !== 'B' && imp.kept === 2, 'choisie dans Profil : pour aujourd\'hui seulement'); ok(imp.imp === 'Séance importée', 'un programme qu\'on vient d\'importer s\'affiche');
  await w(500);

  // ---- le repos ne ramène plus ----
  await ev(() => { S.settings.warmup = false; S.custom = { exos: ['dc_haltere', 'rowing_uni_haltere', 'squat_gobelet', 'curl_marteau'].map(exoId => ({ exoId, sets: 2 })) }; S.settings.todayTab = 'custom'; save(); renderView('today'); ACT.startCustom(); }); await w(1500);
  await ev(() => { if (S.draft.warm) warmFinish(); }); await w(500);
  const rest = async (view, how) => { await ev(() => { liveFocusIdx = 0; S.draft.exos.forEach(e => e.sets.forEach(s => { s.done = false; })); stopRestTimer(); refreshFocusRegion(); ACT.validateSet({ exi: '0' }); }); await w(300);
    await ev(view); await w(700); await ev(how); await w(2600); return ev(() => ({ i: liveFocusIdx, rest: !!restState, exi: (document.querySelector('#focusRegion .focus-card') || { dataset: {} }).dataset.exi })); };
  const end = () => { restState.endAt = Date.now() + 200; }, skip = () => ACT.restSkip();
  for (const [m, h] of [['à zéro', end], ['« Passer »', skip]]) for (const flow of ['circuit', 'classic']) {
    await ev(f => { S.settings.flow = f; }, flow);
    const a = await rest(() => { ACT.focusJump({ idx: (liveFocusIdx + 1) % S.draft.exos.length }); ACT.focusJump({ idx: (liveFocusIdx + 1) % S.draft.exos.length }); }, h); ok(a.i === 2 && !a.rest && a.exi === '2', `${flow}, ${m} : on reste sur l'exercice choisi`, a);
    const z = await rest(() => {}, h); ok(z.i === (flow === 'circuit' ? 1 : 0) && !z.rest, `${flow}, ${m}, sans bouger : l'enchaînement habituel`, z);
  }
  await ev(() => { S.settings.flow = 'circuit'; });
  const f = await rest(() => { S.draft.exos[2].sets.forEach(s => { s.done = true; }); ACT.focusJump({ idx: (liveFocusIdx + 1) % S.draft.exos.length }); ACT.focusJump({ idx: (liveFocusIdx + 1) % S.draft.exos.length }); }, end); ok(f.i === 1, 'exercice regardé déjà fini : on passe au suivant', f);
  // un vrai glissé du doigt pendant le repos
  await ev(() => { liveFocusIdx = 0; S.draft.exos.forEach(e => e.sets.forEach(s => { s.done = false; })); stopRestTimer(); refreshFocusRegion(); ACT.validateSet({ exi: '0' }); }); await w(1800);
  const cdp = await p.context().newCDPSession(p), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  for (let k = 0; k < 2; k++) { await T('touchStart', 330, 420); for (let x = 310; x > 60; x -= 25) { await T('touchMove', x, 420); await w(16); } await T('touchEnd'); await w(900); }
  const s1 = await ev(() => liveFocusIdx); await ev(end); await w(2600); ok(s1 === 2 && await ev(() => liveFocusIdx) === 2, 'glissé au doigt pendant le repos : on y reste', s1); await shot('repos-fini');

  // ---- « Exercices de la séance » : séries, ordre, retrait ----
  const reset = () => ev(() => { closeSheet(); stopRestTimer(); S.draft.exos.forEach(e => e.sets.forEach(s => { s.done = false; })); liveFocusIdx = 0; save(); refreshFocusRegion(); });
  const list = () => ev(() => ({ o: S.draft.exos.map(e => e.exoId), f: S.draft.exos[liveFocusIdx].exoId, rest: restState && S.draft.exos[restState.exoIdx].exoId, src: restState && restState.src && S.draft.exos[restState.src.exi].exoId }));
  const drag = async (i, j) => { const r = await ev(() => [...document.querySelectorAll('.ov-body [data-sort] > .row')].map(e => { const b = e.getBoundingClientRect(); return b.top + b.height / 2; })); const y0 = r[i], y1 = r[j] + (j > i ? 8 : -8);
    await T('touchStart', 150, y0); await w(420); for (let k = 1; k <= 8; k++) { await T('touchMove', 150, y0 + (y1 - y0) * k / 8); await w(16); } await w(80); await T('touchEnd'); await w(900); };
  await reset(); await w(600); await ev(() => ACT.openOverview()); await w(700); await shot('liste');
  await p.click('.ov-body .ov-more >> nth=1'); await w(600);
  await p.click('.ov-body [data-a="ovSets"][data-d="1"]'); await p.click('.ov-body [data-a="ovSets"][data-d="1"]'); await w(200); await shot('liste-ouverte');
  let st = await ev(() => ({ n: S.draft.exos[1].sets.length, t: document.querySelectorAll('.ov-body .ov-row .s')[1].textContent, open: document.querySelectorAll('.ov-body .pl-ctl').length })); ok(st.n === 4 && st.t === '0/4 séries' && st.open === 1, 'séries réglées dans la liste', st);
  for (let k = 0; k < 3; k++) await p.click('.ov-body [data-a="ovSets"][data-d="-1"]'); ok(await ev(() => S.draft.exos[1].sets.length === 1 && document.querySelector('.ov-body [data-a="ovSets"][data-d="-1"]').disabled), 'jamais moins d\'une série');
  await p.click('.ov-body .ov-more >> nth=1'); await w(600); ok(await ev(() => !document.querySelector('.ov-body .pl-ctl')), 'la ligne se referme');
  await drag(2, 0); let l = await list(); ok(l.o.join() === 'squat_gobelet,dc_haltere,rowing_uni_haltere,curl_marteau' && l.f === 'squat_gobelet', 'déplacé au doigt, la séance démarre par le premier', l); await shot('liste-ordre');
  ok(await ev(() => !!document.querySelector('.ov-body')), 'la liste reste ouverte');
  // pendant un repos : le repos et l'exercice affiché suivent leur exercice
  await ev(() => { closeSheet(); ACT.validateSet({ exi: '0' }); ACT.openOverview(); }); await w(900); await drag(0, 2); l = await list();
  ok(l.o.join() === 'dc_haltere,rowing_uni_haltere,squat_gobelet,curl_marteau' && l.f === 'squat_gobelet' && l.rest === 'squat_gobelet' && l.src === 'squat_gobelet', 'pendant un repos : tout suit', l);
  await ev(() => ACT.removeExoOverview({ idx: '0' })); await w(200); l = await list(); ok(l.o.length === 3 && l.f === 'squat_gobelet' && l.rest === 'squat_gobelet', 'retirer un exercice d\'avant ne change pas l\'exercice affiché', l);
  await p.click('.t-undo'); await w(400); l = await list(); ok(l.o[0] === 'dc_haltere' && l.f === 'squat_gobelet', 'Annuler le remet', l);
  // exercice terminé : il garde sa place, et le suivant est celui du nouvel ordre
  await reset(); await w(500); await ev(() => { S.draft.exos[0].sets[0].done = true; S.draft.exos[0].sets.length = 2; ACT.validateSet({ exi: '0' }); ACT.openOverview(); }); await w(900); await drag(2, 0); l = await list();
  ok(l.o[0] === 'dc_haltere' && l.o[1] === 'curl_marteau' && l.f === 'curl_marteau' && l.rest === 'curl_marteau', 'terminé : le suivant est celui du nouvel ordre', l);
  await ev(end); await w(2600); ok((await list()).f === 'curl_marteau', 'et le repos fini, on y est');
  await p.click('.ov-body [data-a="jumpFromOverview"] >> nth=1'); await w(700); ok(await ev(() => !document.querySelector('#overlay').classList.contains('open')), 'toucher une ligne y va toujours');

  // ---- petit écran, sombre ----
  const q = await open(320, true); await q.evaluate(() => ACT.heroEdit()); await q.waitForTimeout(800); await q.screenshot({ path: path.join(OUT, 'modifier-320.png') });
  ok(await q.evaluate(() => [...document.querySelectorAll('.fin-rows .row')].every(e => e.scrollWidth <= e.clientWidth + 1)), '320 px : rien ne dépasse');
  await b.close(); console.log(bad ? 'ERRORS: ' + bad : '=== NO ERRORS ==='); process.exit(bad ? 1 : 0);
})();
