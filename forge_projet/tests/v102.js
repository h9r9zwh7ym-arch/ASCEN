// 2.29.0 : des chiffres justes. Le centre des anneaux ne compte plus de semaines pardonnées ; le pourcentage de force
// ne gonfle ni avec des débuts trop légers, ni avec le gainage ; l'altitude déjà gagnée ne bouge pas.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 } }), errs = []; let bad = 0;
  const ok = (c, m, d) => { console.log((c ? '✓ ' : '✗ ASSERT: ') + m + (d !== undefined ? ' : ' + JSON.stringify(d) : '')); if (!c) bad++; };
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => localStorage.setItem('forge.v1', JSON.stringify({ meta: { onboarded: true }, settings: { name: 'Y' }, sessions: [], goals: { daysPerWeek: 3 } })));
  await p.goto('file://' + path.resolve(process.argv[2] || 'dist/forge.html')); await p.waitForSelector('#splash', { state: 'detached' }); await p.waitForTimeout(500);
  // 2.29.2 : au centre, la moyenne des trois anneaux ; 100 % seulement quand les trois sont fermés
  const pct = await p.evaluate(() => { const f = (n, min, mus) => weekPct({ n, goal: 2, min, minGoal: 60, mus, musGoal: 10 }); return [f(0, 0, 0), f(1, 29, 3), f(2, 60, 9), f(2, 60, 10), f(5, 200, 10), f(2, 0, 0)]; });
  ok(pct.join() === '0,42,96,100,100,33', 'moyenne des trois anneaux, plafonnée, 100 % une fois tous fermés', pct);
  const home = await p.evaluate(async () => { const mk = w => ({ id: 'p' + w, date: addDaysISO(weekKey(todayISO()), -7 * w), durationSec: 1500, exos: [{ exoId: 'pompes', sets: [{ reps: 10, done: true }] }] });
    const see = async l => { S.sessions = l.map(mk); save(); renderView('today'); const c = document.querySelector('.hm-c'), t = () => c.innerText.replace(/\s+/g, ' ').trim(), d = t(); await new Promise(r => setTimeout(r, 1900)); const v = document.querySelector('.hm-week'); return { d, c: t(), w: weekPct(weekStats()), all: v.getAttribute('aria-label').replace(/\s+/g, ' ') }; };
    return { vide: await see([2]), une: await see([2, 0]), rien: await see([]) }; });
  ok(home.vide.c === '0 % de ta semaine', 'semaine pas commencée : 0 %', home.vide.c);
  ok(home.une.w > 0 && home.une.c === home.une.w + ' % de ta semaine' && home.une.d === '0 % de ta semaine', 'après une séance : le chiffre monte avec les anneaux', home.une);
  ok(!/affilée|en tout/.test(home.une.all) && home.une.all.includes(home.une.w + ' % de ta semaine'), 'lu aussi par VoiceOver, sans total ni semaines d\'affilée');
  ok(home.rien.c === 'Semaine 1', 'première fois : « Semaine 1 »', home.rien.c);
  const cent = await p.evaluate(() => { const o = window.weekPct; window.weekPct = () => 100; S.sessions = [{ id: 'z', date: todayISO(), durationSec: 1500, exos: [{ exoId: 'pompes', sets: [{ reps: 10, done: true }] }] }]; save(); renderView('today'); homeRingNow(); const b = document.querySelector('.hm-c b'), r = { t: b.textContent, l: b.getBoundingClientRect().width / document.querySelector('#homeRing').getBoundingClientRect().width }; window.weekPct = o; return r; });
  ok(/^100/.test(cent.t) && cent.l < .56, '« 100 % » tient dans l\'anneau', cent);
  const f = await p.evaluate(() => { const run = (id, vals) => { S.sessions = vals.map(([w, r], i) => ({ id: 's' + i, date: addDaysISO(todayISO(), -(vals.length - 1 - i) * 4), durationSec: 1800, exos: [{ exoId: id, sets: [{ reps: r, weight: w, done: true }] }] })); DATA_VER++; return strengthAt(todayISO()); };
    const n = (k, x) => Array(k).fill(x), H = 'dc_haltere';
    const leger = run(H, [...n(2, [12, 10]), ...n(10, [16, 10])]).index, anc = strengthAt(todayISO(), true).index;
    return { leger, anc, stable: run(H, n(10, [16, 10])).index, vrai: run(H, [...n(3, [10, 10]), ...n(8, [15, 10])]).index, rep: run(H, [...n(3, [16, 8]), ...n(8, [16, 10])]).index, planche: run('planche', [...n(3, [0, 30]), ...n(8, [0, 90])]) }; });
  ok(f.leger === 100 && f.stable === 100, 'deux premières séances trop légères : pas de faux gain', f);
  ok(f.vrai === 150, 'de 10 à 15 kg aux mêmes répétitions : +50 %', f.vrai);
  ok(f.rep >= 104 && f.rep <= 107, 'de 8 à 10 répétitions à la même charge : environ +6 %', f.rep);
  ok(f.planche === null, 'le gainage n\'est pas de la force maximale', f.planche);
  ok(f.anc === 133, 'l\'ascension garde son calcul : l\'altitude gagnée ne bouge pas', f.anc);
  const t = await p.evaluate(() => { S.sessions = [0, 1, 2, 3, 4].map(i => ({ id: 'l' + i, date: addDaysISO(todayISO(), -20 + i * 4), durationSec: 1500, exos: [{ exoId: 'planche', sets: [{ reps: 45, done: true }] }, { exoId: 'dc_haltere', sets: [{ reps: 10, weight: 12 + i, done: true }] }] })); save();
    const a = lastTimeHTML('planche').replace(/<[^>]+>/g, ''); renderView('progress'); const l = document.querySelector('.pg-leg'); return { a, l: l && l.textContent }; });
  ok(/45\s?s$/.test(t.a), 'la dernière fois : 45 s, avec l\'unité', t.a);
  ok(/estimée depuis tes débuts/.test(t.l || ''), 'le pourcentage dit qu\'il est estimé', t.l);
  ok(!errs.length, 'aucune erreur', errs[0]);
  await b.close(); console.log(bad ? 'ERRORS: ' + bad : '=== NO ERRORS ==='); process.exit(bad ? 1 : 0);
})();
