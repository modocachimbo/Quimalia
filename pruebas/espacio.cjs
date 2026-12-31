// Espacio de trabajo: menús, radicales (CIP), numeración, colores, hojas y pantallas
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const html = process.env.QUIMALIA || (fs.existsSync(path.join(__dirname, '../programa.html')) ? path.join(__dirname, '../programa.html') : '/home/user/quimalia/programa.html');
(async () => {
  const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }), errs = []; let mal = 0;
  const p = await br.newPage({ viewport: { width: 1366, height: 768 } }); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  const ok = (n, a, b = true) => { const s = JSON.stringify(a) === JSON.stringify(b); if (!s) mal++; console.log(s ? 'ok ' : 'MAL', n, s ? '' : JSON.stringify(a) + ' esperado ' + JSON.stringify(b)); };
  await p.goto('file://' + html); await p.waitForFunction(() => window.__ed); await p.click('#esx');
  const clic = async (x, y) => { const b = await p.locator('#hoja svg').boundingBox(), z = await p.evaluate(() => __ed.zoom ?? +(document.querySelector('#hoja svg').getBoundingClientRect().width / 793.7)); await p.mouse.click(b.x + x * z, b.y + y * z); };
  const menu = async (i, c) => { await p.click(`[data-m1="${i}"]`); await p.click(`#menus .pop [data-cmd=${c}]`); };
  const tool = t => p.click(`[data-t][title^="${t}"]`);
  // todos los radicales: se unen y se leen; aminoácidos S salvo Cys (R) y Gly
  const r = await p.evaluate(() => __ed.RADL.map(r => { const q = { a: {}, b: {}, o: {} }; try { __ed.ponerRad(q, r.smi, 300, 300, null); const e = __ed.estereo(q); return { g: r.g, t: r.txt, n: Object.keys(q.a).length, e: Object.values(e.a).join('') }; } catch (x) { return { t: r.txt, err: x.message }; } }));
  ok('radicales sin error', r.filter(x => x.err || !x.n), []); ok('aminoácidos CIP', r.filter(x => /Amino/.test(x.g)).map(x => x.t + x.e).join(' '), 'Gly AlaS ValS LeuS IleSS ProS PheS TyrS TrpS SerS ThrSR CysR MetS AsnS GlnS AspS GluS LysS OrnS ArgS HisS');
  ok('radicales unidos = estructura esperada', await p.evaluate(() => __ed.RADL.map(r => { const q = { a: {}, b: {}, o: {} }, m = __OCL.Molecule, k = __ed.ponerRad(q, 'C', 300, 300, null)[0]; __ed.ponerRad(q, r.smi, 0, 0, k); const x = __ed.aOCL(q, Object.keys(q.a)).mol.getIDCode(), y = m.fromSmiles('C' + r.smi).getIDCode(); return x === y ? '' : r.txt; }).filter(Boolean)), []);
  await tool('Benceno'); await clic(300, 300); const ids = await p.evaluate(() => Object.entries(__ed.P().a).map(([, a]) => [a.x, a.y]));
  await p.keyboard.press('F6'); await p.screenshot({ path: 'rad.png' }); await p.click('#dlg [data-p="1"]'); await p.click('#alql [title="Grupo Ácido carboxílico"]'); await clic(...ids[0]);
  await tool('Seleccionar'); await clic(...ids[3]); ok('benceno + COOH', await p.textContent('#nom'), 'ácido benzoico');
  await p.keyboard.press('Alt+p'); await p.screenshot({ path: 'prop.png' }); console.log((await p.textContent('#dlg')).slice(0, 300)); await p.click('#pp0');
  await menu(3, 'numerar'); await p.click('#ny'); await clic(...ids[1]); await clic(...ids[2]); ok('numeración', await p.evaluate(() => Object.values(__ed.P().a).map(a => a.n).filter(Boolean)), [1, 2]);
  await tool('Seleccionar'); await p.keyboard.press('Control+a'); await p.click('#paleta [data-c="#0000ff"]'); ok('color', await p.evaluate(() => Object.values(__ed.P().a).every(a => a.c === '#0000ff')));
  await p.click('#menus [data-m1="2"]'); await p.screenshot({ path: 'menu.png' }); await p.keyboard.press('Escape');
  await menu(2, 'hdup'); await menu(2, 'hren'); await p.fill('#hn', 'Práctica 1'); await p.click('#hn1'); ok('hojas', await p.textContent('#paginas'), '◀Práctica 1 · 2/2▶+');
  await p.keyboard.press('PageUp'); ok('hoja anterior', await p.textContent('#paginas'), '◀Hoja 1/2▶+');
  await p.keyboard.press('Control+a'); await menu(3, 'agrandar'); await menu(6, 'ogrid'); await menu(3, 'rs'); ok('R/S activo', await p.getAttribute('#barra1 [data-cmd=rs]', 'aria-pressed'), 'true');
  await p.waitForTimeout(700); await p.reload(); await p.waitForFunction(() => window.__ed);
  ok('se conserva al recargar', await p.evaluate(() => { const a = Object.values(__ed.P().a); return [a.every(x => x.c === '#0000ff'), a.filter(x => x.n).length, document.querySelector('#paginas').textContent]; }), [true, 2, '◀Hoja 1/2▶+']);
  await menu(5, 'verejer'); ok('pestaña Ejercicios', await p.isVisible('#t-ejer')); await p.keyboard.press('F4'); ok('ocultar panel', await p.isVisible('#panel'), false);
  for (const [w, h] of [[1366, 768], [1280, 720], [1024, 768]]) {
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(300); await p.screenshot({ path: `v${w}.png` });
    console.log(w, await p.evaluate(() => { const f = (s) => { const e = document.querySelector(s); return s + ' ' + e.scrollWidth + '/' + e.clientWidth + ' ' + e.scrollHeight + '/' + e.clientHeight; }; return ['body', '#top', '#barra1', '#barra2', '#atomos', '#grupos', 'footer', '#paginas'].map(f).join(' | '); }));
  }
  const c = await br.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), m = await c.newPage(); m.on('pageerror', e => errs.push(e.message)); await m.goto('file://' + html); await m.waitForFunction(() => window.__ed);
  ok('celular: panel cerrado', await m.isVisible('#panel'), false); await m.tap('[data-t][title^="Benceno"]'); const h = await m.locator('#hoja svg').boundingBox(); await m.touchscreen.tap(h.x + h.width / 2, h.y + 120); ok('celular: dibuja', await m.evaluate(() => Object.keys(__ed.P().a).length), 6);
  await m.screenshot({ path: 'cel1.png' }); await m.tap('[data-m1="4"]'); await m.screenshot({ path: 'cel2.png' }); await m.keyboard.press('Escape'); await m.keyboard.press('F4'); await m.screenshot({ path: 'cel3.png' }); ok('celular: abre panel', await m.isVisible('#panel')); await m.tap('#panel .cierra'); ok('celular: cierra panel', await m.isVisible('#panel'), false);
  // herramientas nuevas: reparto, óvalo, imán, exportación sin guías
  await p.setViewportSize({ width: 1366, height: 768 }); await p.evaluate(() => { const d = JSON.parse(JSON.stringify(__ed.D)); d.rs = true; d.pags = [{ a: {}, b: {}, o: {} }]; __ed.cargar(__ed.sanear(d)); const q = __ed.P(); __ed.ponerRad(q, 'N[C@@H](C)C(=O)O', 150, 200, null); __ed.ponerRad(q, 'C=C', 330, 260, null); __ed.ponerRad(q, 'c1ccccc1', 560, 210, null); });
  await p.keyboard.press('Control+a'); await menu(4, 'almed'); await menu(4, 'aldist'); await p.click('#grupos [data-cmd=tablagrupos]'); await p.screenshot({ path: 'grupos.png' }); await p.click('#dlg [data-p="4"]'); await p.click('#alql [title^="Ciclooctano"]'); ok('más grupos', await p.evaluate(() => document.querySelector('#estado').textContent.split(':')[0]), 'Ciclooctano'); await p.click('[data-modo="1"]'); await tool('Óvalo'); const b = await p.locator('#hoja svg').boundingBox(); await p.mouse.move(b.x + 400, b.y + 400); await p.mouse.down(); await p.mouse.move(b.x + 560, b.y + 480, { steps: 4 }); await p.mouse.up(); ok('óvalo', await p.locator('#hoja svg ellipse').count(), 1);
  await p.screenshot({ path: 'alin.png' }); await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); const [d] = await Promise.all([p.waitForEvent('download'), menu(0, 'svg')]); await d.saveAs('exp.svg'); const sv = fs.readFileSync('exp.svg', 'utf8'); ok('exporta sin guías y con S', [/dbe3f7|6f7683/.test(sv), />S</.test(sv)], [false, true]);
  await menu(6, 'alumno'); ok('alumno no ve R/S', /font-size="10"[^>]*>S</.test(await p.innerHTML('#hoja'))||(await p.locator('#hoja text', { hasText: /^S$/ }).count()) > 0, false); await menu(6, 'alumno');
  await menu(0, 'png'); await p.waitForTimeout(300); console.log('estado:', await p.textContent('#estado'));
  ok('sin errores de página', errs, []); await br.close(); process.exit(mal ? 1 : 0);
})();
