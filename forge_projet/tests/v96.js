// 2.24.0 : la sauvegarde part par la feuille de partage, toujours sous le nom ascen-sauvegarde.json ; téléchargée si le
// partage n'existe pas ou échoue ; rien si on l'annule. Toutes les anciennes sauvegardes se restaurent encore.
const path = require('path'), fs = require('fs'), os = require('os'), { chromium } = require('playwright'), APP = 'file://' + path.resolve(process.argv[2]);
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true }), p = await c.newPage(), w = ms => p.waitForTimeout(ms); let bad = 0;
  p.on('pageerror', e => { console.log('✗ ASSERT: erreur', e.message); bad++; }); const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ASSERT: ') + m + ' ' + JSON.stringify(x)); if (!c) bad++; };
  await p.addInitScript(() => { if (localStorage.getItem('forge.v1')) return; localStorage.setItem('forge.v1', JSON.stringify({ meta: { onboarded: true }, sessions: [1, 2].map(k => ({ id: 's' + k, date: '2026-01-0' + k, durationSec: 1800, exos: [{ exoId: 'pompes', sets: [{ reps: 10 + k, done: true }] }] })), templates: [{ id: 'A', n: 'Haut', days: [1], exos: [{ exoId: 'pompes', sets: 3 }] }] })); });
  await p.goto(APP); await p.waitForSelector('#splash', { state: 'detached', timeout: 15000 }); await w(800);
  const NOM = 'ascen-sauvegarde.json';
  // 1. partage : un seul fichier JSON lisible, rien d'autre (un titre ou un texte ajouterait un fichier dans Fichiers)
  let dl = 0; p.on('download', () => dl++);
  const run = mode => p.evaluate(async mode => { let got = null; delete S.meta.lastBackup; const def = (k, v) => Object.defineProperty(navigator, k, { value: v, configurable: true });
    def('canShare', mode === 'sans' ? undefined : () => mode !== 'refus');
    def('share', async d => { if (mode === 'annule' || mode === 'erreur') throw new DOMException('x', mode === 'annule' ? 'AbortError' : 'NotAllowedError'); const f = d.files[0], j = JSON.parse(await f.text()); got = { n: d.files.length, nom: f.name, type: f.type, cles: Object.keys(d).join(), app: j.app, s: (j.data.sessions || []).length || (j.data.zs || []).length }; });
    S.settings.autoBackup = false; await backupData(); return { got, date: !!S.meta.lastBackup, msg: document.querySelector('#toast').textContent.trim() }; }, mode);
  const s = await run('ok'); await w(300); ok(s.got && s.got.n === 1 && s.got.nom === NOM && s.got.type === 'application/json' && s.got.cles === 'files' && s.got.app === 'ASCEN' && s.got.s === 2 && s.date && !/remplacer/.test(s.msg) && !dl, 'partage du fichier, sans téléchargement', s);
  const a = await run('annule'); await w(300); ok(!a.date && !dl, 'partage annulé : rien n\'est noté ni téléchargé', a);
  let file;
  for (const m of ['sans', 'refus', 'erreur']) { const [d, r] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }), run(m)]); file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'v96-')), 's.json'); await d.saveAs(file); ok(d.suggestedFilename() === NOM && r.date, 'secours, partage ' + m + ' : téléchargé', d.suggestedFilename()); }
  // 2. restaurer : la nouvelle et toutes les anciennes formes
  const now = JSON.parse(fs.readFileSync(file, 'utf8')), brut = now.data, zs = await p.evaluate(() => { persistNow(); return JSON.parse(localStorage.getItem('forge.v1')); });
  const cas = { 'ascen-sauvegarde.json': now, 'ASCEN-sauvegarde.json': { ...now, version: '2.23.0' }, 'ascen-sauvegarde-2026-05-01.json': { ...now, version: '2.4.0' }, 'forge-sauvegarde.json': { app: 'FORGE', data: { sessions: brut.sessions, templates: brut.templates } }, 'brut.json': brut, 'compact.json': zs, 'minimal.json': { sessions: brut.sessions } };
  const choisir = async (name, body) => { await p.evaluate(() => { S.sessions = []; sessionTouched(); save(); }); const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.evaluate(() => restoreData())]); await fc.setFiles({ name, mimeType: 'application/json', buffer: Buffer.from(body) }); await w(500); };
  for (const [n, o] of Object.entries(cas)) { await choisir(n, JSON.stringify(o)); await p.click('[data-a="confirmYes"]', { timeout: 3000 }).catch(() => {}); await w(600); const r = await p.evaluate(() => S.sessions.map(s => s.exos[0].sets[0].reps).join()); ok(r === '11,12', 'restaurée : ' + n, r); }
  await choisir('autre.json', '{"a":1}'); const t = await p.evaluate(() => document.querySelector('#overlay').innerText); ok(/Fichier non reconnu/.test(t) && t.includes(NOM), 'un autre fichier est refusé, avec le bon nom', t.replace(/\s+/g, ' '));
  console.log(bad ? 'ERRORS: ' + bad : '=== NO ERRORS ==='); await b.close(); process.exit(bad ? 1 : 0);
})();
