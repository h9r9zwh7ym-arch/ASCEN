// Généré pour le dépôt : dossiers de sortie et navigateur configurables (voir tests/README.md)
const OUT_ROOT = process.env.OUT_DIR || require('path').join(__dirname, 'out'); require('fs').mkdirSync(OUT_ROOT, { recursive: true });
// 4.0 (progrès et intelligence) : records non confirmés qui s'estompent (un jour sans ne compte pas),
// forme de chaque séance et statut « Fatigue », séance prévue manquée à rattraper, régularité du mois,
// fin de séance qui montre ce qui a progressé, « Toi, il y a 3 mois »
const __pw = require('playwright'); const path = require('path'); const fs = require('fs');
const OUT = path.join(OUT_ROOT, 'v48'); fs.mkdirSync(OUT, { recursive: true });
const APP = 'file://' + path.resolve(process.argv[2]);
(async () => {
  const wk = process.env.ENGINE === 'webkit';
  const browser = await (wk ? __pw.webkit.launch() : __pw.chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }));
  const errors = []; const fail = m => errors.push('ASSERT: ' + m);
  const log = (...a) => console.log(`[${wk ? 'webkit' : 'chromium'}]`, ...a);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, timezoneId: 'Europe/Zurich', hasTouch: wk, isMobile: wk });
  const page = await ctx.newPage(); page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
  // 100 jours de développé couché qui passe de 10 à 14 kg (10 répétitions), une séance tous les 4 jours
  await page.addInitScript(() => { if (localStorage.getItem('__seed_v48')) return; localStorage.setItem('__seed_v48', '1');
    const iso = k => { const d = new Date(); d.setDate(d.getDate() - k); return d.toLocaleDateString('sv'); };
    const ss = []; for (let k = 100; k >= 4; k -= 4) ss.push({ id: 's' + k, date: iso(k), durationSec: 2400, exos: [{ exoId: 'dc_haltere', sets: [1, 2, 3].map(() => ({ reps: 10, weight: 10 + Math.round((100 - k) / 24), done: true })) }] });
    localStorage.setItem('forge.v1', JSON.stringify({ meta: { onboarded: true, backupNudgeAt: Date.now() }, equipment: { owned: { dumbbells: true, bench: true }, weights: { dumbbells: [8, 10, 11, 12, 13, 14, 16] } }, sessions: ss })); });
  await page.goto(APP); await page.waitForSelector('#splash', { state: 'detached', timeout: 9000 }); await page.waitForTimeout(700);
  const wait = ms => page.waitForTimeout(ms), shot = n => page.screenshot({ path: `${OUT}/${wk ? 'wk_' : ''}${n}.png` });

  // 1. « Avant et maintenant » : dans Exercice par exercice seulement (2.18.0), réglage
  const tn = await page.evaluate(() => { const l = thenVsNow(); return { n: l.length, first: l[0] && { id: l[0].def.id, label: l[0].label, then: l[0].then.txt, now: l[0].now.txt, pct: l[0].pct }, card: !!document.querySelector('#v-today .tn-card, #v-today .tn-list') }; });
  log('Then vs now:', JSON.stringify(tn));
  if (!tn.first || tn.first.id !== 'dc_haltere' || tn.first.label !== 'Il y a 3 mois' || !/^10 × 1[01] kg$/.test(tn.first.then) || tn.first.now !== '10 × 14 kg' || tn.first.pct < 25 || tn.card) fail('« Avant et maintenant »');
  await page.click('.tabbtn[data-id="progress"]'); await wait(700); const top = await page.evaluate(() => !!document.querySelector('#v-progress .tn-list')); await page.click('.pg-more [data-v="exos"]'); await wait(700);
  await page.evaluate(() => { const c = document.querySelector('#v-progress .tn-list'); document.querySelector('#v-progress').scrollTop = c.offsetTop - 160; }); await wait(300); await shot('01_then_now');
  const list = await page.evaluate(() => document.querySelectorAll('#v-progress .tn-list .tn-li').length);
  await page.evaluate(() => { S.settings.thenNow = false; save(); renderView('progress'); renderView('today'); });
  const off = await page.evaluate(() => !!document.querySelector('.tn-card, .tn-list'));
  await page.evaluate(() => { S.settings.thenNow = true; save(); renderView('progress'); });
  log('Progress list:', list, '| hidden when off:', !off); if (top || list < 1 || off) fail('liste dans Exercice par exercice et réglage');

  // 2. records non confirmés : un jour sans ne change rien, une baisse qui dure finit par se voir
  const fade = await page.evaluate(() => {
    const saved = S.sessions, sess = (k, w, r, eff) => ({ id: 'f' + k + '_' + w, date: addDaysISO(todayISO(), -k), exos: [{ exoId: 'dc_haltere', sets: [{ reps: r || 10, weight: w, done: true, effort: eff }] }] });
    const idx = list => { S.sessions = list; DATA_VER++; return strengthAt(todayISO()).index; };
    const ramp = [60, 57, 54, 50, 40, 30].map((k, i) => sess(k, [10, 10, 11, 12, 13, 14][i]));
    const a = idx(ramp.concat([sess(20, 14)])), oneBad = idx(ramp.concat([sess(20, 14), sess(3, 11)]));
    const peakThenLower = idx([60, 57, 54].map(k => sess(k, 10)).concat([sess(50, 16)], [30, 20, 10, 3].map(k => sess(k, 13))));
    S.sessions = saved; DATA_VER++;
    return { a, oneBad, peakThenLower, fade: [peakFade(2), Math.round(peakFade(5) * 1000) / 1000, peakFade(30)] };
  });
  log('Peaks:', JSON.stringify(fade));
  if (fade.oneBad !== fade.a || !(fade.peakThenLower > 140 && fade.peakThenLower < 158) || fade.fade.join() !== '1,0.955,0.85') fail('records qui s\'estompent, jour sans ignoré');

  // 3. forme des séances : 3 séances nettement sous la forme habituelle → « Fatigue », semaine allégée conseillée ;
  //    une séance faite exprès plus facilement (« 3 ou + » en réserve) ne compte pas
  const fat = await page.evaluate(() => {
    const saved = S.sessions, sess = (k, r, eff) => ({ id: 'g' + k, date: addDaysISO(todayISO(), -k), exos: [{ exoId: 'dc_haltere', sets: [1, 2, 3, 4].map(() => ({ reps: r, weight: 12, done: true, effort: eff })) }] });
    S.sessions = [33, 30, 27, 24, 21, 18, 15, 12].map(k => sess(k, 10)).concat([9, 6, 3].map(k => sess(k, 7, 3))); DATA_VER++;
    const r = { forms: S.sessions.slice(-3).map(s => Math.round(sessionForm(s).ratio * 100)), trend: formTrend(), status: trainingStatus(), advice: deloadAdvice() };
    S.sessions[S.sessions.length - 1].exos[0].sets.forEach(st => st.effort = 1); DATA_VER++;
    r.easy = sessionForm(S.sessions[S.sessions.length - 1]); r.trendEasy = formTrend();
    S.sessions = saved; DATA_VER++;
    return r;
  });
  log('Form:', JSON.stringify(fat));
  if (fat.forms.some(f => f >= 94) || !fat.trend || fat.status !== 'fatigue' || !fat.advice || fat.advice.kind !== 'fatigue' || fat.easy || fat.trendEasy) fail('forme des séances et fatigue');

  // 4. fin de séance (2.17.0) : ce qui dépasse la séance d'avant, par exercice ; rien un jour sans
  const wins = await page.evaluate(() => {
    const saved = S.sessions, mk = (k, w, r, n) => ({ id: 'w' + k + '_' + w, date: addDaysISO(todayISO(), -k), exos: [{ exoId: 'dc_haltere', sets: Array.from({ length: n || 3 }, () => ({ reps: r || 10, weight: w, done: true })) }] });
    const t = s => sessionGains(s).map(g => g.def.id + ':' + g.t + (g.rec ? ':record' : ''));
    S.sessions = [20, 16, 12].map(k => mk(k, 12)).concat([mk(2, 12, 10, 3)]); DATA_VER++;
    const heavy = mk(0, 14, 10, 2); heavy.exos[0].sets[0].pr = true; const good = t(heavy), more = t(mk(0, 12, 12, 3)), low = t(mk(0, 12, 7, 3)), mixed = t(mk(0, 10, 14, 3));
    S.sessions = saved; DATA_VER++;
    return { good, more, low, mixed };
  });
  log('Session gains:', JSON.stringify(wins));
  if (wins.good.join() !== 'dc_haltere:+2\u00a0kg:record' || wins.more.join() !== 'dc_haltere:+6\u00a0rép.' || wins.low.length || wins.mixed.length) fail('ce qui dépasse la dernière fois : charge, répétitions ; rien si c\'est en dessous');

  // 5. séance prévue manquée cette semaine : carte de rattrapage ; régularité du mois
  const wd = await page.evaluate(() => weekdayIdx(todayISO()));
  if (wd > 0) {
    await page.click('.tabbtn[data-id="today"]'); await wait(400);
    const miss = await page.evaluate(wd => { S.templates = [{ id: 'tm', n: 'Haut du corps', days: [wd - 1], exos: [{ exoId: 'dc_haltere', sets: 3 }], since: addDaysISO(todayISO(), -40) }];
      S.sessions = S.sessions.filter(s => s.date !== addDaysISO(todayISO(), -1)); save(); renderView('today');
      return { card: (document.querySelector('.hero-tip') || {}).textContent, m: missedPlanned() && missedPlanned().t.id, adh: monthPlanAdherence() }; }, wd);
    await page.evaluate(() => { document.querySelector('#v-today').scrollTop = 0; }); await wait(300); await shot('02_missed');
    await page.click('.hero-tip'); await wait(600); await page.click('.tip-body [data-a="missCatchUp"]'); await wait(700);
    const caught = await page.evaluate(() => ({ tpl: S.custom.tplId, mode: S.settings.todayTab, card: !!(homeTip() && homeTip().k === 'miss') }));
    await page.evaluate(() => { S.custom = { exos: [] }; save(); renderView('today'); }); await wait(200);
    await page.click('.hero-tip'); await wait(600); await page.click('.tip-body [data-a="missSkip"]'); await wait(700);
    const skipped = await page.evaluate(() => ({ card: !!(homeTip() && homeTip().k === 'miss'), m: missedPlanned() }));
    log('Missed:', JSON.stringify(miss), '| catch-up:', JSON.stringify(caught), '| skip:', JSON.stringify(skipped));
    // le 1er du mois, la séance manquée d'hier appartient au mois précédent : pas de bilan du mois à vérifier
    const firstOfMonth = await page.evaluate(() => todayISO().slice(8) === '01');
    if (!/Séance manquée\s: Haut du corps/.test(miss.card || '') || miss.m !== 'tm' || (!firstOfMonth && (!miss.adh || !(miss.adh.planned >= 1) || miss.adh.done > miss.adh.planned)) || caught.tpl !== 'tm' || caught.mode !== 'custom' || skipped.card || skipped.m) fail('rattrapage d\'une séance manquée');
    // (sous le mois, dans Toutes les séances)
    const reg = await page.evaluate(() => { switchTab('history'); return [...document.querySelectorAll('.hc-title span')].map(e => e.textContent).join(' | '); });
    log('Regularity:', reg); if (!firstOfMonth && !/ \| \d+ (des \d+ prévues|sur 1 prévue)$/.test(reg)) fail('séances prévues du mois');
  } else log('Monday: missed-session check skipped (nothing earlier this week)');

  // 6. la fin de séance affiche ces lignes (vraie séance)
  await page.evaluate(() => { switchTab('today'); S.templates = []; S.custom = { exos: [{ exoId: 'dc_haltere', sets: 3 }] }; save(); ACT.startCustom(); }); await wait(4400);
  await page.evaluate(() => { const l = document.querySelector('#launch'); if (l) l.click(); }); await wait(400);
  await page.evaluate(() => { S.draft.exos.forEach(ex => ex.sets.forEach(s => { s.weight = 16; s.reps = 10; s.done = true; })); stopRestTimer(); finalizeSession(); }); await wait(1600);
  const cel = await page.evaluate(() => (document.querySelector('.cel-gains') || {}).textContent || '');
  log('Celebration:', cel); if (!/^Mieux que la dernière fois/.test(cel) || !/\+\d+(,\d+)?\u00a0kg/.test(cel)) fail('la charge montée s\'affiche à la fin de la séance');
  await shot('03_celebration');

  await browser.close();
  errors.forEach(e => log(e)); log(errors.length ? 'ERRORS: ' + errors.length : '=== NO ERRORS ===');
  process.exit(errors.length ? 1 : 0);
})();
