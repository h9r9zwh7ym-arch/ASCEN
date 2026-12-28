// v2.21 : pictogrammes d'un seul tenant (rien de désarticulé), pieds du bon côté et posés, rien de coupé.
const { chromium } = require('playwright');
(async () => {
  const file = require("path").resolve(process.argv[2]); let bad = 0;
  const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ASSERT: ') + m + (c || !x ? '' : ' : ' + x)); if (!c) bad++; };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + file); await p.waitForFunction(() => typeof EXOS !== 'undefined' && typeof exoPicto === 'function');

  // --- pieds : même côté du tibia pour les deux jambes et tout le mouvement, jamais sous le sol ---
  const feet = await p.evaluate(() => {
    const flip = [], under = [], back = [], jump = [];
    EXOS.forEach(d => { const r = animRig(d); if (r.A.S) return; let s = 0;
      const legs = [['K', 'F', 'T'], ['K2', 'F2', 'T2']];
      legs.forEach(([k, a, t]) => { let prev = null; r.frames.forEach(f => {
        const sv = [f[a][0] - f[k][0], f[a][1] - f[k][1]], v = [f[t][0] - f[a][0], f[t][1] - f[a][1]], n = Math.hypot(...sv) * Math.hypot(...v), c = (sv[0] * v[1] - sv[1] * v[0]) / n;
        if (Math.abs(c) > .2) { if (s && Math.sign(c) !== s) flip.push(d.id); s = Math.sign(c); }
        if (f[t][1] > 21.05) under.push(d.id);
        const g = Math.atan2(v[1], v[0]); if (prev !== null) { const j = Math.abs(((g - prev + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); if (j > 1.2) jump.push(d.id); } prev = g; }); });
      // debout, regard à droite, pied à plat : la pointe est à droite
      const A = r.A, up = A.N[1] < A.P[1] - 4.5 && A.F[1] - A.P[1] > 6 && A.F[1] > 20; const face = (RIGS[d.id].A.face || 1);
      if (up && Math.sign(A.T[0] - A.F[0]) !== face) back.push(d.id); });
    const u = a => [...new Set(a)].join(' '); return { flip: u(flip), under: u(under), back: u(back), jump: u(jump) }; });
  ok(!feet.flip, 'pieds : toujours du même côté de la jambe', feet.flip);
  ok(!feet.under, 'pieds : jamais sous le sol', feet.under);
  ok(!feet.back, 'pieds : pointe devant quand on est debout', feet.back);
  ok(!feet.jump, 'pieds : pas de saut pendant le mouvement', feet.jump);

  // --- genoux : ils plient dans le bon sens ---
  const knees = await p.evaluate(() => EXOS.filter(d => { const r = animRig(d); if (r.A.S) return false; let pos = 0, neg = 0;
    r.frames.forEach(f => [['K', 'F'], ['K2', 'F2']].forEach(([k, a]) => { const t = [f[k][0] - f.P[0], f[k][1] - f.P[1]], s = [f[a][0] - f[k][0], f[a][1] - f[k][1]], c = (t[0] * s[1] - t[1] * s[0]) / 17.64; if (c > .3) pos++; if (c < -.3) neg++; }));
    return pos && neg; }).map(d => d.id).join(' '));
  ok(!knees, 'genoux : ils plient toujours dans le même sens', knees);

  // (dips aux barres, rowing aux sangles : l'avant-bras passe vraiment en travers du buste)
  // --- rendu : le corps est d'un seul tenant, rien ne sort du cadre ---
  const px = await p.evaluate(async () => {
    const N = 240, cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d', { willReadFrequently: true });
    const split = [], cut = [], small = [];
    for (const d of EXOS) {
      let s = exoPicto(d).replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${N}" height="${N}" style="color:#fff;--tile:#000" `).replace(/>/, '><style>.pk{fill:none;stroke:#000;stroke-linecap:round}.pkf{fill:#000}.pkh{display:none}</style>');
      const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(s); await im.decode();
      x.fillStyle = '#000'; x.fillRect(0, 0, N, N); x.drawImage(im, 0, 0, N, N); const a = x.getImageData(0, 0, N, N).data, on = new Uint8Array(N * N); let y0 = N, y1 = 0, x0 = N, x1 = 0;
      for (let i = 0; i < N * N; i++) { if (a[i * 4] > 225) on[i] = 1; if (a[i * 4] < 60) continue; const c = i % N, r = i / N | 0; x0 = Math.min(x0, c); x1 = Math.max(x1, c); y0 = Math.min(y0, r); y1 = Math.max(y1, r); }
      if (x0 < 1 || y0 < 1 || x1 > N - 2 || y1 > N - 2) cut.push(d.id);
      if (Math.max(x1 - x0, y1 - y0) < N * .7) small.push(d.id);
      const comps = []; for (let i = 0; i < N * N; i++) if (on[i] === 1) { let n = 0; const q = [i]; on[i] = 2; while (q.length) { const j = q.pop(); n++; const c = j % N; for (const k of [j - N, j + N, c ? j - 1 : -1, c < N - 1 ? j + 1 : -1]) if (k >= 0 && k < N * N && on[k] === 1) { on[k] = 2; q.push(k); } } comps.push(n); }
      const tot = comps.reduce((m, n) => m + n, 0), main = Math.max(...comps); if (!loadKind(d) && main < tot * .65 && !['dips_barres', 'rowing_sangles'].includes(d.id)) split.push(d.id + '(' + (main / tot * 100 | 0) + '%)');
    }
    return { split: split.join(' '), cut: cut.join(' '), small: small.join(' ') }; });
  ok(!px.split, 'corps d\'un seul tenant', px.split);
  ok(!px.cut, 'rien n\'est coupé par le cadre', px.cut);
  ok(!px.small, 'la silhouette remplit le cadre', px.small);

  // --- fiche : la même silhouette, animée ou figée ---
  const an = await p.evaluate(() => { const s = exoAnimSVG(EXO_MAP.squat_pdc); return { n: (s.match(/<animate /g) || []).length, nan: EXOS.filter(d => /NaN|undefined/.test(exoAnimSVG(d) + exoPicto(d))).map(d => d.id).join(' ') }; });
  ok(an.n > 0 && !an.nan, 'fiche animée sans valeur invalide', an.nan);
  const p2 = await b.newPage({ reducedMotion: 'reduce' }); await p2.goto('file://' + file); await p2.waitForFunction(() => typeof exoAnimSVG === 'function');
  ok(await p2.evaluate(() => !/<animate/.test(exoAnimSVG(EXO_MAP.squat_pdc))), 'mouvement réduit : silhouette figée');
  ok(!errs.length, 'aucune erreur', errs[0]);
  console.log(bad ? 'ERRORS: ' + bad : '=== NO ERRORS ==='); await b.close(); process.exit(bad ? 1 : 0);
})();
