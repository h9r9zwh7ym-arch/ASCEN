// 2.22.0 : la barre d'état garde la couleur de la page. iOS 26 lit la couleur du premier élément fixe touché tout en haut,
// au milieu (WebKit, LocalFrameView::fixedContainerEdges) : jamais le voile gris d'une feuille, toujours le repère #sbtop.
const path = require('path'), { chromium } = require('playwright'), APP = 'file://' + path.resolve(process.argv[2]);
(async () => {
  const b = await chromium.launch(), wait = ms => new Promise(r => setTimeout(r, ms)); let bad = 0;
  const run = async (theme, liveDark) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(); p.on('pageerror', e => { console.log('✗ ASSERT: erreur', e.message); bad++; });
    await p.addInitScript(([theme, liveDark]) => localStorage.getItem('forge.v1') || localStorage.setItem('forge.v1', JSON.stringify({ meta: { onboarded: true, lastBackup: '2099-01-01' }, profile: {}, settings: { theme, liveDark }, sessions: [], goals: { daysPerWeek: 3 },
      templates: [{ id: 'A', n: 'Haut', days: [0, 1, 2, 3, 4, 5, 6], since: '2026-01-01', exos: [{ exoId: 'pompes', sets: 1 }, { exoId: 'planche', sets: 1 }] }], equipment: { owned: { bodyweight: true } } })), [theme, liveDark]);
    await p.goto(APP); await p.waitForSelector('#splash', { state: 'detached', timeout: 15000 }); await wait(1500);
    const lu = async (nom) => { const r = await p.evaluate(() => { const x = innerWidth / 2;
        // comme WebKit : pointer-events ignoré, l'ancêtre fixe, sa couleur de fond (nulle à 10 px de haut ou moins)
        const st = document.createElement('style'); st.textContent = '*{pointer-events:auto!important}'; document.head.append(st); const lus = [2, 4].map(y => { let e = document.elementFromPoint(x, y), col = ''; for (; e; e = e.parentElement) { const s = getComputedStyle(e), h = e.offsetHeight; if (!col && h > 10 && !/rgba\(.*, 0\)$|transparent/.test(s.backgroundColor)) col = s.backgroundColor; if (s.position === 'fixed') return [e.id, col, s.backdropFilter]; } return ['', col]; }); st.remove();
        return { lus, page: document.body.style.backgroundColor, meta: document.querySelector('meta[name="theme-color"]:not([media])').content }; });
      const ok = r.lus.every(([id, col, f]) => id === 'sbtop' && col === r.page && f === 'none'); console.log(`${ok ? '✓' : '✗ ASSERT:'} ${theme}, ${nom} : ${JSON.stringify(r)}`); if (!ok) bad++; return r.page; };
    await lu('accueil'); await p.evaluate(() => ACT.chooseSession()); await wait(500); await lu('feuille ouverte'); await p.evaluate(() => closeSheet()); await wait(60); await lu('feuille qui se ferme'); await wait(500); await lu('feuille fermée');
    await p.evaluate(() => document.querySelector('.hero-go').click()); await wait(80); await lu('départ de la séance'); await wait(1700); const f = await lu('séance');
    if (f !== (theme === 'dark' || liveDark ? 'rgb(0, 0, 0)' : 'rgb(255, 255, 255)')) { console.log('✗ ASSERT: fond de la séance', f); bad++; }
    for (let i = 0; i < 2; i++) { await p.evaluate(() => document.querySelector('#focusRegion .validate').click()); await wait(i ? 3500 : 200); if (!i) { await p.evaluate(() => document.querySelector('.sx-skip').click()); await wait(300); } }
    await lu('fin de séance'); await c.close(); };
  await Promise.all([run('light', false), run('light', true), run('dark', true)]);
  console.log(bad ? 'ERRORS: ' + bad : '=== NO ERRORS ==='); await b.close(); process.exit(bad ? 1 : 0);
})();
