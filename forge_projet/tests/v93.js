// 2.23.0 : dans une séance enregistrée, le nombre de séries et la charge de chaque exercice se règlent et s'enregistrent ;
// la charge choisie est celle de la séance. « Auto » : l'app choisit, comme avant.
const path = require('path'), { chromium } = require('playwright'), APP = 'file://' + path.resolve(process.argv[2]), OUT = process.env.OUT_DIR || require('os').tmpdir();
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await c.newPage(), w = ms => p.waitForTimeout(ms); let bad = 0;
  p.on('pageerror', e => { console.log('✗ ASSERT: erreur', e.message); bad++; }); const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ASSERT: ') + m + ' ' + JSON.stringify(x)); if (!c) bad++; };
  await p.addInitScript(() => { if (localStorage.getItem('forge.v1')) return; const iso = k => { const d = new Date(); d.setDate(d.getDate() - k); return d.toLocaleDateString('sv'); };
    localStorage.setItem('forge.v1', JSON.stringify({ meta: { onboarded: true, lastBackup: '2099-01-01' }, profile: {}, settings: { theme: 'light', liveDark: false }, goals: { daysPerWeek: 3 },
      sessions: [6, 3].map(k => ({ id: 's' + k, date: iso(k), durationSec: 1800, name: 'Haut', exos: [{ exoId: 'dc_haltere', sets: [1, 2, 3].map(() => ({ reps: 9, weight: 12, done: true })) }] })),
      templates: [{ id: 'A', n: 'Haut', days: [0, 1, 2, 3, 4, 5, 6], since: '2026-01-01', exos: [{ exoId: 'dc_haltere', sets: 3 }, { exoId: 'pompes', sets: 3 }, { exoId: 'curl_biceps', sets: 3 }] }], equipment: { owned: { bodyweight: true, dumbbells: true, bench: true }, weights: { dumbbells: [8, 10, 12, 14, 16] } } })); });
  await p.goto(APP); await p.waitForSelector('#splash', { state: 'detached', timeout: 15000 }); await w(1500);
  const lignes = () => p.evaluate(() => [...document.querySelectorAll('#overlay .te-list .row')].map(r => r.querySelector('.s').innerText.replace(/\s+/g, ' ').trim()));
  const tap = async (i, a, d) => { await p.evaluate(i => { const r = document.querySelectorAll('#overlay .te-list > .row')[i]; if (!r.classList.contains('open')) r.querySelector('[data-a="planOpen"]').click(); }, i); await w(200); await p.evaluate(s => document.querySelector(s).click(), `#overlay .te-list .row:nth-child(${i + 1}) [data-a="${a}"][data-d="${d}"]`); await w(700); };
  await p.evaluate(() => ACT.tplOpenEditor({ id: 'A' })); await w(700);
  const l0 = await lignes(); ok(l0.join(' / ') === '3 séries, charge auto / 3 séries / 3 séries, charge auto', 'séries et charge par exercice, « Auto » au départ', l0);
  await tap(0, 'tplEdSets', 1); await tap(0, 'tplEdLoad', 1); const l1 = await lignes(); ok(l1[0] === '4 séries, 12 kg', 'la charge part de la dernière', l1);
  await tap(0, 'tplEdLoad', 1); await tap(0, 'tplEdLoad', 1); await tap(2, 'tplEdLoad', 1); const l2 = await lignes(); ok(l2[0] === '4 séries, 16 kg' && /kg$/.test(l2[2]), 'par haltères possédés', l2);
  await tap(0, 'tplEdLoad', 1); const l3 = await lignes(); ok(l3[0] === '4 séries, 16 kg', 'pas plus lourd que ton matériel', l3);
  for (let i = 0; i < 6; i++) await tap(2, 'tplEdLoad', -1); const l4 = await lignes(); ok(l4[2] === '3 séries, charge auto', 'en dessous du plus léger : « Auto »', l4);
  for (const width of [390, 320]) { await p.setViewportSize({ width, height: 844 }); await w(300);
    const g = await p.evaluate(() => { const bs = [...document.querySelectorAll('#overlay .te-list .mini-step button')]; return { petit: bs.filter(b => b.offsetHeight < 34 || b.offsetWidth < 36).length, coupe: [...document.querySelectorAll('#overlay .te-list .mini-step>span')].filter(s => s.scrollWidth > s.offsetWidth + 1).length,
      bord: bs.filter(b => b.getBoundingClientRect().right > b.closest('.te-list').getBoundingClientRect().right - 8).length }; }); ok(!g.petit && !g.coupe && !g.bord, 'boutons au doigt, rien de coupé (' + width + ' px)', g); }
  await p.setViewportSize({ width: 390, height: 844 }); await w(300);
  await p.screenshot({ path: OUT + '/v93_editeur.png' });
  await p.tap('#tplEdSaveBtn'); await w(900); const t = await p.evaluate(() => ({ t: S.templates[0].exos, c: S.custom.exos })); ok(JSON.stringify(t.t) === JSON.stringify([{ exoId: 'dc_haltere', sets: 4, w: 16 }, { exoId: 'pompes', sets: 3 }, { exoId: 'curl_biceps', sets: 3 }]), 'enregistré', t.t);
  await p.evaluate(() => { persistNow(); if (document.querySelector('#overlay.open')) closeSheet(); }); await w(500);
  const brut = await p.evaluate(() => localStorage.getItem('forge.v1')); ok(/"w":16/.test(brut), 'écrit sur le téléphone', /"w":16/.test(brut));
  await p.addInitScript(x => { if (!/"w":16/.test(localStorage.getItem('forge.v1') || '')) localStorage.setItem('forge.v1', x); }, brut);   // Chromium chargé perd parfois le stockage au rechargement
  await p.reload(); await p.waitForSelector('#splash', { state: 'detached', timeout: 15000 }); await w(1500);
  await p.evaluate(() => ACT.tplOpenEditor({ id: 'A' })); await w(700); const l5 = await lignes(); ok(l5[0] === '4 séries, 16 kg', 'toujours là après avoir relancé l\'app', l5); await p.evaluate(() => ACT.tplEdCancel()); await w(500); await p.evaluate(() => closeSheet()); await w(500);
  // la modifier depuis l'accueil : mêmes réglages
  await p.evaluate(() => { ACT.heroEdit(); }); await w(700); const h = await p.evaluate(() => [...document.querySelectorAll('#overlay .te-list .row .s')].map(e => e.innerText.replace(/\s+/g, ' ').trim())); ok(h[0] === '4 séries, 16 kg', 'depuis l\'accueil aussi', h);
  await p.screenshot({ path: OUT + '/v93_accueil.png' });
  await tap(0, 'tplEdLoad', -1); await p.evaluate(() => ACT.tplEdSave()); await w(600); const q = await p.evaluate(() => /aujourd'hui seulement/.test(document.querySelector('#overlay').innerText)); ok(q, 'changer la charge compte comme une modification', q);
  await p.evaluate(() => ACT.tplEdResume()); await w(500); await tap(0, 'tplEdLoad', 1); await p.evaluate(() => ACT.tplEdSave()); await w(700);
  // la séance
  await p.evaluate(() => document.querySelector('.hero-go').click()); await w(1500);
  const s = await p.evaluate(() => S.draft.exos.map(e => [e.exoId, e.sets.map(x => x.weight), e.sets[0].reps, e.note])); ok(s[0][1].join() === '16,16,16,16' && !/kg/.test(s[0][3] || ''), 'la séance part avec tes séries et ta charge', s); ok(s[1][1].every(x => x == null) && s[2][1].every(x => x > 0), 'les autres comme avant', s);
  // copie de secours abîmée : une charge invalide est ignorée
  const m = await p.evaluate(() => { const f = v => { const d = JSON.parse(JSON.stringify(S)); d.templates[0].exos[0].w = v; return normalizeState(d).templates[0].exos[0].w; }; return [f('<b>'), f(-3), f(14)]; }); ok(JSON.stringify(m) === '[null,null,14]', 'sauvegarde : charge vérifiée', m);
  console.log(bad ? 'ERRORS: ' + bad : '=== NO ERRORS ==='); await b.close(); process.exit(bad ? 1 : 0);
})();
