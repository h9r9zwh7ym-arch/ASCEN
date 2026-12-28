// Généré pour le dépôt : dossiers de sortie et navigateur configurables (voir tests/README.md)
const OUT_ROOT = process.env.OUT_DIR || require('path').join(__dirname, 'out'); require('fs').mkdirSync(OUT_ROOT, { recursive: true });
// v3.9 : motivation — joker de série (une semaine vide par mois pardonnée), progrès concrets en fin
// de séance (comparés à il y a un mois)
const __pw = require('playwright'); const path = require('path'); const fs = require('fs');
const OUT = path.join(OUT_ROOT, 'v38'); fs.mkdirSync(OUT, { recursive: true });
const APP = 'file://' + path.resolve(process.argv[2]);
(async () => {
  const wk = process.env.ENGINE === 'webkit';
  const browser = await (wk ? __pw.webkit.launch() : __pw.chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }));
  const errors = []; const fail = m => errors.push('ASSERT: ' + m);
  const log = (...a) => console.log(`[${wk ? 'webkit' : 'chromium'}]`, ...a);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, timezoneId: 'Europe/Zurich', hasTouch: wk, isMobile: wk });
  const page = await ctx.newPage(); page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
  await page.addInitScript(() => { if (sessionStorage.getItem('seeded') || localStorage.getItem('__seeded')) return; sessionStorage.setItem('seeded', '1'); localStorage.setItem('__seeded', '1'); // sessionStorage peut manquer au rechargement (Chromium chargé)
    localStorage.setItem('forge.v1', JSON.stringify({ meta: { onboarded: true }, equipment: { owned: { dumbbells: true, bench: true } } })); });
  await page.goto(APP); await page.waitForSelector('#splash', { state: 'detached', timeout: 9000 }); await page.waitForTimeout(500);
  const shot = n => page.screenshot({ path: `${OUT}/${wk ? 'wk_' : ''}${n}.png` }), wait = ms => page.waitForTimeout(ms);

  // 1. joker : semaines relatives à aujourd'hui (0 = cette semaine, 1 = la précédente…)
  const streak = await page.evaluate(() => {
    const mk = weeksAgo => weeksAgo.map((w, i) => { const d = addDaysISO(weekKey(todayISO()), -7 * w + 1); return { id: 'w' + w + '_' + i, date: d, exos: [{ exoId: 'pompes', sets: [{ reps: 10, done: true }] }] }; });
    const run = weeksAgo => { S.sessions = mk(weeksAgo).sort((a, b) => a.date < b.date ? -1 : 1); save(); return { n: currentStreakWeeks(), max: maxStreakWeeksEver(), recent: !!streakInfo().recent }; };
    return {
      plain: run([0, 1, 2, 3]),            // 4 semaines pleines
      oneGap: run([0, 1, 3, 4]),           // 1 trou : pardonné → 4
      twoGaps: run([0, 2, 4, 5]),          // 2 trous à moins d'un mois : le 2e casse → 2 (0 + joker 1 + 2)
      farGaps: run([0, 2, 3, 4, 5, 7, 8]), // trous espacés de 5 semaines : 2 jokers → 7
      double: run([0, 3, 4]),              // 2 semaines vides d'affilée : cassé → 1
      lastWeekEmpty: run([2, 3]),          // semaine en cours vide, précédente vide, joker → 2 (en danger)
    };
  });
  log('Streaks:', JSON.stringify(streak));
  const exp = { plain: 4, oneGap: 4, twoGaps: 2, farGaps: 7, double: 1, lastWeekEmpty: 2 };
  for (const k in exp) if (streak[k].n !== exp[k]) fail(`série ${k} : ${streak[k].n} au lieu de ${exp[k]}`);
  if (streak.plain.recent || !streak.oneGap.recent) fail('joker récent signalé');
  if (streak.double.max < 2) fail('record de série');
  await page.evaluate(() => { S.sessions = []; renderView('today'); });
  const pill = await page.evaluate(() => { const mk = w => ({ id: 'p' + w, date: addDaysISO(weekKey(todayISO()), -7 * w + 1), exos: [{ exoId: 'pompes', sets: [{ reps: 10, done: true }] }] });
    S.sessions = [mk(3), mk(2), mk(0)]; save(); renderView('today'); return document.querySelector('.hm-week').textContent.replace(/\s+/g, ' ').trim(); });
  // 2.16.0 : le joker reste tu ; 2.29.0 : le centre des anneaux dit où en est la semaine
  log('Week rings:', pill); if (/joker/.test(pill) || /affilée/.test(pill) || !/\d+\s?% ?de ta semaine/.test(pill)) fail('semaine : le pourcentage au centre, sans joker');

  // 2. progrès concrets en fin de séance
  await page.evaluate(() => {
    const d = n => addDaysISO(todayISO(), -n);
    S.sessions = [
      { id: 'o1', date: d(30), exos: [{ exoId: 'dc_haltere', sets: [{ reps: 10, weight: 10, done: true }] }, { exoId: 'pompes', sets: [{ reps: 12, done: true }] }, { exoId: 'planche', sets: [{ reps: 40, done: true }] }] },
      { id: 'o2', date: d(6), exos: [{ exoId: 'dc_haltere', sets: [{ reps: 10, weight: 12, done: true }] }] }];
    save(); switchTab('today');
    S.custom = { exos: [{ exoId: 'dc_haltere', sets: 1 }, { exoId: 'pompes', sets: 1 }, { exoId: 'planche', sets: 1 }] }; ACT.startCustom();
  }); await wait(4400);
  await page.evaluate(() => { const l = document.querySelector('#launch'); if (l) l.click(); }); await wait(500);
  await page.evaluate(() => { const e = S.draft.exos; e[0].sets[0].weight = 14; e[0].sets[0].reps = 10; e[1].sets[0].reps = 15; e[2].sets[0].reps = 40;
    e.forEach(x => x.sets.forEach(s => { s.done = true; })); finalizeSession(); }); await wait(1600);
  const prog = await page.evaluate(() => [...document.querySelectorAll('.cel-gains .cel-row')].map(e => e.innerText.replace(/\s+/g, ' ').trim()));
  await shot('01_celebration');
  log('Progress lines:', JSON.stringify(prog));
  if (prog.length !== 2 || !/Développé couché haltères.*\+2 kg$/.test(prog.find(t => /Développé/.test(t)) || '') || !/Pompes.*\+3 rép\.$/.test(prog.find(t => /Pompes/.test(t)) || '')) fail('mieux que la dernière fois (charge +2 kg, pompes +3)');
  if (prog.some(t => /Planche/.test(t))) fail('pas de ligne sans progrès');
  await page.evaluate(() => closeSheet()); await wait(400);


  await browser.close();
  errors.forEach(e => log(e)); log(errors.length ? 'ERRORS: ' + errors.length : '=== NO ERRORS ===');
  process.exit(errors.length ? 1 : 0);
})();
