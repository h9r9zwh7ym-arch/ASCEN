const OUT_ROOT = process.env.OUT_DIR || require('path').join(__dirname, 'out'); require('fs').mkdirSync(OUT_ROOT, { recursive: true });
// Passe de vérification : contraste AA du texte orange et gris, vraies cibles de 44 pt (contrôles segmentés,
// calendrier, boutons − / +, puces défilantes), derniers records sans doublon, claviers des champs, import de
// programme borné (fichier « null », 1 000 000 000 séries), fin de séance protégée (double appui, séance
// oubliée ouverte), vignettes 3D après les animations de fin de séance, CSS mort retiré.
const __pw = require('playwright'); const path = require('path'); const fs = require('fs');
const OUT = path.join(OUT_ROOT, 'v60'); fs.mkdirSync(OUT, { recursive: true });
const APP = 'file://' + path.resolve(process.argv[2]);
(async () => {
  const wk = process.env.ENGINE === 'webkit';
  const browser = await (wk ? __pw.webkit.launch() : __pw.chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }));
  const errors = []; const fail = m => errors.push('ASSERT: ' + m);
  const log = (...a) => console.log(`[${wk ? 'webkit' : 'chromium'}]`, ...a);
  const seed = () => { if (sessionStorage.getItem('s') || localStorage.getItem('__seeded')) return; sessionStorage.setItem('s', 1); localStorage.setItem('__seeded', '1'); const ss = [];
    for (let k = 60; k >= 2; k -= 2) { const d = new Date(); d.setDate(d.getDate() - k);
      ss.push({ id: 's' + k, date: d.toLocaleDateString('sv'), durationSec: 2400, name: 'Haut du corps', exos: [{ exoId: 'dc_haltere', sets: [0, 1, 2].map(j => ({ reps: 10, weight: 8 + Math.floor((60 - k) / 10) * 2, done: true, pr: k <= 6 && !j })) }, { exoId: 'squat_gobelet', sets: [0, 1].map(j => ({ reps: 12, weight: 12 + (k <= 4 ? 2 : 0), done: true, pr: k === 4 && !j })) }] }); }
    localStorage.setItem('forge.v1', JSON.stringify({ meta: { onboarded: true, backupNudgeAt: Date.now(), lastBackup: new Date().toLocaleDateString('sv') }, settings: { name: 'Yannick' },
      equipment: { owned: { dumbbells: true, bench: true }, weights: { dumbbells: [8, 10, 12, 14, 16, 18, 20, 22] } }, sessions: ss })); };
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, timezoneId: 'Europe/Zurich', hasTouch: wk, isMobile: wk });
  const page = await ctx.newPage(); page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
  await page.addInitScript(seed); await page.goto(APP); await page.waitForSelector('#splash', { state: 'detached', timeout: 15000 }); await page.waitForTimeout(800);
  const wait = ms => page.waitForTimeout(ms), shot = n => page.screenshot({ path: `${OUT}/${wk ? 'wk_' : ''}${n}.png` });
  // contraste (WCAG) entre deux couleurs CSS calculées
  await page.evaluate(() => { window.__cr = (a, b) => { const L = c => { const m = c.match(/[\d.]+/g).map(Number).slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * m[0] + .7152 * m[1] + .0722 * m[2]; };
    const x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    window.__hit = (el, dy, dx) => { const r = el.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2 + (dx || 0), r.top + r.height / 2 + dy); return !!h && (h === el || el.contains(h)); }; });

  // 1. contraste : texte orange et gris secondaire sur le fond gris de l'app (≥ 4,5:1)
  const cr = await page.evaluate(() => { const bg = getComputedStyle(document.body).backgroundColor, t = document.createElement('i'); document.body.appendChild(t);
    t.style.color = 'var(--tint-ink)'; const ink = getComputedStyle(t).color; t.style.color = 'var(--label2)'; const l2 = getComputedStyle(t).color; t.remove(); return { ink: __cr(ink, bg), label2: __cr(l2, bg) }; });
  log('Contrast on page background:', JSON.stringify(cr)); if (cr.ink < 4.5 || cr.label2 < 4.5) fail('contraste du texte orange / gris secondaire');

  // 2. cibles de 44 pt réelles : contrôle segmenté (petit, Statistiques), cases du calendrier, boutons − / +
  await page.evaluate(() => { switchTab('progress'); ACT.progressTab({ v: 'stats' }); }); await wait(700);
  const seg = await page.evaluate(() => { const b = document.querySelector('[data-seg="histRange"] button:not(.on)'), r = b.getBoundingClientRect(), all = document.querySelector('[data-seg="histRange"] button:not(.on)');
    return { h: Math.round(r.height), up: __hit(b, -19), down: __hit(b, 19), span: !!b.querySelector('span'), color: __cr(getComputedStyle(all).color, getComputedStyle(all.parentElement).backgroundColor === 'rgba(0, 0, 0, 0)' ? '#fff' : getComputedStyle(document.body).backgroundColor) }; });
  log('Segmented:', JSON.stringify(seg)); if (!seg.up || !seg.down || !seg.span) fail('contrôle segmenté : cible de 44 pt');
  await page.evaluate(() => switchTab('history')); await wait(600);
  const cal = await page.evaluate(() => { if (!document.querySelector('.hc-on')) ACT.histNav({ d: -1 }); /* début de mois sans séance */ const b = document.querySelector('.hc-on'); return { up: __hit(b, -21), side: __hit(b, 0, 21) }; });
  log('Calendar day:', JSON.stringify(cal)); if (!cal.up || !cal.side) fail('jour du calendrier : cible de 44 pt');
  await page.evaluate(() => openObjectif()); await wait(600);
  const step = await page.evaluate(() => { const b = document.querySelector('#overlay .mini-step button'); return { up: __hit(b, -21), down: __hit(b, 21) }; });
  log('Stepper:', JSON.stringify(step)); if (!step.up || !step.down) fail('boutons − / + : cible de 44 pt');
  await page.evaluate(() => closeSheet()); await wait(400);
  await page.evaluate(() => { switchTab('today'); openPicker({ title: 'x', multi: true, onDone: () => {} }); }); await wait(800);
  const chip = await page.evaluate(() => { const c = document.querySelector('#pickerCats .chip:not(.on)'); return { up: __hit(c, -19), down: __hit(c, 19) }; });
  log('Picker chip:', JSON.stringify(chip)); if (!chip.up || !chip.down) fail('puces défilantes : cible de 44 pt');
  await page.evaluate(() => closeSheet()); await wait(400);

  // 4. saisie : clavier du prénom, équipement perso borné et sans doublon, Entrée qui ajoute
  await page.evaluate(() => ACT.editName()); await wait(500);
  const nm = await page.evaluate(() => { const i = document.querySelector('#nameInput'); return { cap: i.getAttribute('autocapitalize'), key: i.getAttribute('enterkeyhint'), corr: i.getAttribute('autocorrect'), align: getComputedStyle(i).textAlign }; });
  log('Name field:', JSON.stringify(nm)); if (nm.cap !== 'words' || nm.key !== 'done' || nm.corr !== 'off' || nm.align !== 'left') fail('champ du prénom');
  await page.evaluate(() => closeSheet()); await wait(400);
  await page.evaluate(() => openEquip()); await wait(600);
  await page.fill('#customEquipName', '  Gilet   lesté  '); await page.press('#customEquipName', 'Enter'); await wait(300);   // Entrée ajoute, espaces nettoyés
  await page.fill('#customEquipName', 'GILET LESTÉ'); await page.evaluate(() => ACT.addCustomEquip()); await wait(300);        // doublon (casse ignorée)
  await page.evaluate(() => { document.querySelector('#customEquipName').value = 'Planche '.repeat(10); ACT.addCustomEquip(); }); await wait(300);  // 80 caractères (collés)
  const eq = await page.evaluate(() => ({ names: S.equipment.custom.map(c => c.n), max: document.querySelector('#customEquipName').maxLength }));
  log('Custom equipment:', JSON.stringify(eq));
  if (eq.names.length !== 2 || eq.names[0] !== 'Gilet lesté' || eq.names[1].length > 40 || eq.max !== 40) fail('équipement perso : Entrée, longueur, doublon');
  await page.evaluate(() => closeSheet()); await wait(400);

  // 5. import de programme : fichiers abîmés refusés sans erreur, tailles bornées, nettoyé au chargement
  const imp = await page.evaluate(() => { const r1 = importProgramJSON('null'), r2 = importProgramJSON('[1,2]');
    const t0 = performance.now(); const r3 = importProgramJSON(JSON.stringify({ sessions: [{ nom: { x: 1 }, exercices: [{ nom: 'Pompes', series: 1e9, reps: '8-12', poids: '12,5' }, null, { name: 'Squat gobelet', sets: '4' }] }] }));
    const ms = performance.now() - t0, d = buildSessionFromImported(S.importedProgram[0]);
    const st = normalizeState({ sessions: [], importedProgram: { a: 1 } }), st2 = normalizeState({ sessions: [], importedProgram: [{ name: 'A', exercises: [{ name: 'Pompes', sets: 99 }] }] });
    const out = { r1: r1.ok, r2: r2.ok, r3: r3.ok, ms: Math.round(ms), sets: d.exos.map(e => e.sets.length), w: d.exos[0] && d.exos[0].sets[0].weight, name: typeof S.importedProgram[0].nom,
      obj: st.importedProgram.length, old: st2.importedProgram[0] && st2.importedProgram[0].exercices[0].series };
    S.importedProgram = []; save(); return out; });
  log('Import:', JSON.stringify(imp));
  if (imp.r1 || imp.r2 || !imp.r3 || imp.ms > 500 || imp.sets.join() !== '10,4' || imp.w !== 12.5 || imp.name !== 'string' || imp.obj !== 0 || imp.old !== 10) fail('import de programme borné');

  // 6. fin de séance : double appui sans erreur, séance oubliée arrêtée à la dernière série
  await page.evaluate(() => { switchTab('today'); S.custom = { exos: [{ exoId: 'squat_gobelet', sets: 2 }] }; ACT.startCustom(); }); await wait(4600);
  await page.evaluate(() => { const l = document.querySelector('#launch'); if (l) l.click(); }); await wait(600);
  await page.click('.focus-card [data-a="validateSet"]'); await wait(400);
  const fin = await page.evaluate(async () => { const h = Date.now() - 10 * 3600e3; S.draft.startedAt = new Date(h).toISOString(); S.draft.lastSetAt = h + 3600e3;
    S.draft.exos.forEach(e => e.sets.forEach(s => { s.done = true; })); stopRestTimer();
    const id = S.draft.id; ACT.finishSession(); ACT.finishSession(); finalizeSession(); ACT.validateSet({ exi: '0' });
    await new Promise(r => setTimeout(r, 300)); const s = S.sessions.find(x => x.id === id);
    return { n: S.sessions.filter(x => x.id === id).length, dur: s && s.durationSec, trois: !!window.FORGE_THREE }; });
  log('Finish:', JSON.stringify(fin));
  if (fin.n !== 1 || !(fin.dur >= 3600 && fin.dur <= 3700) || fin.trois) fail('fin de séance : double appui, séance oubliée, aucun moteur 3D pendant les animations');
  await wait(2500); await shot('01_finish');
  await page.evaluate(() => closeSheet()); await wait(500);

  // 8. navigation iOS : le sous-écran entre par la droite et repart à droite ; retour en glissant depuis le
  // bord gauche (geste suivi, annulé s'il est court et lent), même geste dans une feuille ouverte depuis une autre
  await page.evaluate(() => { switchTab('progress'); ACT.progressTab({ v: 'overview' }); }); await wait(500);
  await page.evaluate(() => { document.querySelector('#v-progress').scrollTop = 250; }); await wait(150);
  await page.click('.pg-more [data-a="progressTab"][data-v="exos"]'); await wait(150);
  const push = await page.evaluate(() => ({ g: document.querySelectorAll('.nav-ghost').length, x: new DOMMatrix(getComputedStyle(document.querySelector('#v-progress')).transform).m41 }));
  await wait(600);
  const pushed = await page.evaluate(() => ({ tab: progressTab, g: document.querySelectorAll('.nav-ghost, .nav-dim').length, tf: document.querySelector('#v-progress').style.transform, keep: progScroll }));   // keep : position du Résumé au toucher (le clic y fait défiler)
  log('Push:', JSON.stringify(push), JSON.stringify(pushed));
  if (!(push.g === 1 && push.x > 5) || pushed.tab !== 'exos' || pushed.g || pushed.tf) fail('sous-écran poussé par la droite');
  if (!wk) {
    const cdp = await ctx.newCDPSession(page);
    const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    const swipe = async (x1, steps, ms) => { await touch('touchStart', 6, 420); for (let i = 1; i <= steps; i++) { await touch('touchMove', 6 + (x1 - 6) * i / steps, 420); await wait(ms); } await touch('touchEnd'); await wait(700); };
    await swipe(60, 8, 35); const short = await page.evaluate(() => ({ tab: progressTab, g: document.querySelectorAll('.nav-ghost, .nav-dim').length }));
    await swipe(300, 8, 20); const full = await page.evaluate(() => ({ tab: progressTab, g: document.querySelectorAll('.nav-ghost, .nav-dim').length, top: document.querySelector('#v-progress').scrollTop }));
    log('Edge swipe: short', JSON.stringify(short), '| full', JSON.stringify(full));
    if (short.tab !== 'exos' || short.g || full.tab !== 'overview' || full.g || !(pushed.keep > 0) || Math.abs(full.top - pushed.keep) > 1) fail('retour en glissant depuis le bord gauche');
    // 2.33.1 : un glissé normal d'un quart d'écran revient, même si iOS interrompt le geste ; ramené vers la gauche, il s'annule
    const part = async (xs, end) => { await page.evaluate(() => { switchTab('progress'); progSet('exos'); }); await wait(400); await touch('touchStart', 6, 420); for (const x of xs) { await touch('touchMove', x, 420); await wait(45); }
      await cdp.send('Input.dispatchTouchEvent', { type: end, touchPoints: [] }); await wait(700); return page.evaluate(() => progressTab); };
    const go = Array.from({ length: 10 }, (_, i) => 16 + i * 10), q = { quart: await part(go, 'touchEnd'), coupe: await part(go, 'touchCancel'), ramene: await part([40, 80, 130, 160, 120, 70, 30], 'touchEnd') };
    log('Quart d\'écran :', JSON.stringify(q));
    if (q.quart !== 'overview' || q.coupe !== 'overview' || q.ramene !== 'exos') fail('un quart d\'écran suffit pour revenir');
    await page.evaluate(() => { switchTab('today'); openPicker({ title: 'x', multi: true, onDone: () => {} }); }); await wait(700);
    await page.evaluate(() => document.querySelector('.pick-row .info-btn').click()); await wait(700);
    const fiche = await page.evaluate(() => ({ t: document.querySelector('#overlay .sheet-hd .t').textContent, body: document.querySelectorAll('#overlay .sheet .cue, #overlay .sheet .exo-stage').length }));
    await swipe(300, 8, 20); const back = await page.evaluate(() => ({ picker: !!document.querySelector('#pickerSearch'), sheets: document.querySelectorAll('#overlay .sheet').length }));
    log('Sheet: fiche', JSON.stringify(fiche), '→ back', JSON.stringify(back));
    if (fiche.t !== 'Fiche exercice' || !fiche.body || !back.picker || back.sheets !== 1) fail('feuille : fiche poussée et retour au geste');
    await page.evaluate(() => closeSheet()); await wait(400);
  }

  // 7. CSS mort retiré (anciennes barres de séance, planning de semaine, pastilles d'accueil)
  const css = await page.evaluate(() => [...document.styleSheets].map(s => { try { return [...s.cssRules].map(r => r.cssText).join('\n'); } catch (e) { return ''; } }).join('\n'));
  const dead = ['.ls-chip', '.week-plan', '.hero-picts', '.set-dots', '.celebrate-ring', '.focus-nav', '.stat-pills', '.region-bar'].filter(c => css.includes(c));
  log('Dead CSS left:', dead.join(' ') || 'none'); if (dead.length) fail('CSS mort : ' + dead.join(' '));

  await browser.close();
  errors.forEach(e => log(e)); log(errors.length ? 'ERRORS: ' + errors.length : '=== NO ERRORS ===');
  process.exit(errors.length ? 1 : 0);
})();
