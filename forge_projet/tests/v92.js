// 2.22.0 : le nombre de séries se change pendant la séance (menu « ••• »), au doigt : le compteur affiché suit, « − » comme « + ».
// Avant, l'onde du toucher sur « − » recevait le nouveau nombre à la place du compteur.
const path = require('path'), { chromium } = require('playwright'), APP = 'file://' + path.resolve(process.argv[2]);
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await c.newPage(), w = ms => p.waitForTimeout(ms); let bad = 0;
  p.on('pageerror', e => { console.log('✗ ASSERT: erreur', e.message); bad++; }); const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ASSERT: ') + m + ' ' + JSON.stringify(x)); if (!c) bad++; };
  await p.addInitScript(() => localStorage.getItem('forge.v1') || localStorage.setItem('forge.v1', JSON.stringify({ meta: { onboarded: true, lastBackup: '2099-01-01' }, profile: {}, settings: { theme: 'light', flow: 'circuit' }, sessions: [], goals: { daysPerWeek: 3 },
    templates: [{ id: 'A', n: 'Haut', days: [0, 1, 2, 3, 4, 5, 6], since: '2026-01-01', exos: [{ exoId: 'planche', sets: 3 }, { exoId: 'pompes', sets: 3 }] }], equipment: { owned: { bodyweight: true } } })));
  await p.goto(APP); await p.waitForSelector('#splash', { state: 'detached', timeout: 15000 }); await w(1500); await p.evaluate(() => document.querySelector('.hero-go').click()); await w(1500);
  const lu = () => p.evaluate(() => ({ menu: document.querySelector('.fm-sets .mini-step').children[1].innerText.trim(), vrai: S.draft.exos[0].sets.length, moins: !document.querySelector('.fm-sets [data-d="-1"]').disabled }));
  const tap = async (d, n) => { await p.tap(`.fm-sets [data-d="${d}"]`); await w(900); const r = await lu(); ok(r.menu === String(n) && r.vrai === n, `${d > 0 ? '+' : '−'} : ${n} séries, au menu et dans la séance`, r); return r; };
  const g = () => p.evaluate(() => [...document.querySelectorAll('.fm-sets .mini-step button')].map(b => { const r = b.getBoundingClientRect(), a = document.createRange(); a.selectNodeContents(b); const t = a.getBoundingClientRect(); return { w: r.width, h: r.height, decale: Math.round(Math.abs(t.x + t.width / 2 - r.x - r.width / 2)) }; }));
  await p.evaluate(() => ACT.validateSet({ exi: '0' })); await w(1700); await p.tap('.sx-skip'); await w(400); await p.evaluate(() => ACT.validateSet({ exi: '1' })); await w(1700); await p.tap('.sx-skip'); await w(500);
  await p.tap('.sx-menu'); await w(500); const s = await g(); ok(s.every(x => x.w >= 40 && x.h >= 36 && x.decale <= 1), 'boutons assez grands, signes centrés', s);
  await tap(-1, 2); await tap(1, 3); await tap(1, 4); await tap(-1, 3); await tap(-1, 2); const f = await tap(-1, 1); ok(!f.moins, 'jamais moins que les séries déjà faites', f);
  await p.tap('.fm-sets [data-d="1"]'); await p.tap('.fm-sets [data-d="1"]'); await w(900); const v = await lu(); ok(v.menu === '3' && v.vrai === 3, 'deux touchers rapides', v); await p.screenshot({ path: (process.env.OUT_DIR || require('os').tmpdir()) + '/v92_menu.png' });
  // corriger une série faite : le chiffre et la séance changent
  await p.tap('#overlay [data-a="editDoneSets"]'); await w(700); const a = await p.evaluate(() => S.draft.exos[0].sets[0].reps); await p.tap('#dsBody [data-d="1"]'); await w(900);
  const z = await p.evaluate(() => [S.draft.exos[0].sets[0].reps, document.querySelector('#dsBody .mini-step').children[1].innerText.trim()]); ok(z[0] === a + 5 && z[1] === String(a + 5), 'corriger une série faite', [a, z]);
  console.log(bad ? 'ERRORS: ' + bad : '=== NO ERRORS ==='); await b.close(); process.exit(bad ? 1 : 0);
})();
