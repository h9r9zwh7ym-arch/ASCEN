// 2.29.0 : des chiffres justes. Le centre des anneaux ne compte plus de semaines pardonnées ; le pourcentage de force
// ne gonfle ni avec des débuts trop légers, ni avec le gainage ; l'altitude déjà gagnée ne bouge pas.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 } }), errs = []; let bad = 0;
  const ok = (c, m, d) => { console.log((c ? '✓ ' : '✗ ASSERT: ') + m + (d !== undefined ? ' : ' + JSON.stringify(d) : '')); if (!c) bad++; };
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(process.argv[2] || 'dist/forge.html')); await p.waitForTimeout(1500);
  const home = await p.evaluate(() => { const mk = w => ({ id: 'p' + w, date: addDaysISO(weekKey(todayISO()), -7 * w), durationSec: 1500, exos: [{ exoId: 'pompes', sets: [{ reps: 10, done: true }] }] });
    const see = l => { S.sessions = l.map(mk); save(); renderView('today'); const v = document.querySelector('.hm-week'), c = document.querySelector('.hm-c'), r = document.querySelector('#homeRing').getBoundingClientRect(); return { c: c.innerText.replace(/\s+/g, ' ').trim(), all: v.innerText + v.getAttribute('aria-label'), fits: c.querySelector('b').getBoundingClientRect().width < r.width * .55 }; };
    return { trou: see([2, 0]), une: see([0]), cent: see([...Array(128).keys()].reverse()), rien: see([]) }; });
  ok(home.trou.c === '2 séances en tout' && !/affilée/.test(home.trou.all), 'une semaine vide : le centre compte les séances, pas de semaines d\'affilée', home.trou.c);
  ok(home.une.c === '1 séance en tout' && home.rien.c === 'Semaine 1', 'une séance, puis aucune', [home.une.c, home.rien.c]);
  ok(home.cent.c === '128 séances en tout' && home.cent.fits, 'trois chiffres tiennent dans l\'anneau', home.cent);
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
