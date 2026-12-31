require('./h.cjs')({ width: 1366, height: 768 }, async ({ p, clic, arr, tool, ok }) => {
  const O = () => p.evaluate(() => Object.values(__ed.P().o)), ult = async () => (await O()).at(-1), n = async () => (await O()).length, red = v => Math.round(v);
  const fly = async (k, t) => { await p.click(`#dibs [data-fly=${k}]`); await p.click(`#volante [title^="${t}"]`); }, est = async (k, t) => { await p.click(`.barra [data-fly=est-${k}]`); await p.click(`#volante [title="${t}"]`); }, esc = () => p.keyboard.press('Escape');
  await p.click('[data-modo="1"]');
  ok('en Dibujo se cambian las barras', [await p.isVisible('#dibs'), await p.isVisible('#atomos'), await p.isVisible('#grupos')], [true, false, false]);
  // líneas, arcos y figuras
  await fly('lin', 'Línea con flecha'); await arr(100, 60, 200, 60); let o = await ult(); ok('línea con flecha', [o.t, o.pf, red(o.x2 - o.x1)], ['line', 1, 100]);
  ok('la barra recuerda la última línea', await p.getAttribute('#dibs [data-fly=lin] button', 'title'), 'Línea con flecha');
  await est('lw', 'Gruesa'); await est('ds', 'Rayas'); await p.click('.barra [data-fly=est-pf]'); await p.click('#volante [data-ev=pi][title="Rombo"]'); o = await ult(); ok('estilo a lo elegido', [o.lw, o.ds, o.pi], [3, 1, 5]);
  await fly('arc', 'Arco de 180° con flecha'); await arr(300, 100, 400, 100); o = await ult(); ok('arco', [o.t, o.an, o.pf, o.lw || 0], ['arc', 180, 1, 0]);
  let c = await p.evaluate(() => { const o = Object.values(__ed.P().o).at(-1), q = __ed.contorno(o); return [Math.min(...q.map(v => v[1])), Math.max(...q.map(v => v[0]))].map(Math.round); }); ok('el arco de 180° es medio círculo', c, [50, 400]);
  await tool('Recuadro para responder'); await arr(100, 100, 200, 160); await p.click('.barra [data-fly=est-fi]'); await p.click('#volante [data-v="#93c5fd"]'); await p.click('[data-cmd=sombra]'); o = await ult(); ok('relleno y sombra', [o.fi, o.sh], ['#93c5fd', 1]);
  await p.click('.barra [data-fly=est-fi]'); await p.click('#volante [data-ev=fp][title="Puntos"]'); ok('trama', (await ult()).fp, 3);
  // tamaño, giro, espejo
  await arr(204, 164, 254, 194); o = await ult(); ok('cambiar tamaño desde la esquina', [red(o.x1), red(o.y1), red(o.x2), red(o.y2)], [100, 100, 250, 190]);
  await p.click('.barra [data-cmd=gira90]'); o = await ult(); ok('girar 90° conserva el centro', [o.r, red((o.x1 + o.x2) / 2), red((o.y1 + o.y2) / 2)], [90, 175, 145]);
  await p.click('.barra [data-cmd=gira90]'); await p.click('.barra [data-cmd=gira90]'); await p.click('.barra [data-cmd=gira90]'); ok('cuatro giros vuelven al inicio', (await ult()).r, undefined); await esc();
  // por puntos
  await tool('Polígono'); for (const q of [[300, 200], [380, 190], [420, 240]]) { await clic(...q); await p.waitForTimeout(430); } await p.keyboard.press('Enter'); o = await ult(); ok('polígono de 3 puntos', [o.t, o.ce, o.pts.length], ['poli', 1, 3]);
  await fly('cur', 'Curva con flecha'); for (const q of [[460, 220], [500, 180], [540, 230]]) { await clic(...q); await p.waitForTimeout(430); } await clic(600, 190, { clickCount: 2 }); o = await ult(); ok('curva: doble clic termina', [o.cu, o.pf, o.pts.length], [1, 1, 4]);
  let k = await n(); await fly('que', 'Línea quebrada:'); await clic(100, 250); await p.waitForTimeout(430); await clic(150, 280); await esc(); ok('Esc cancela el trazo', await n(), k);
  await fly('cur', 'Trazo a mano'); await arr(620, 250, 700, 300); o = await ult(); ok('trazo a mano', [o.t, o.cu], ['poli', 1]); await esc();
  // nodos
  await tool('Editar nodos'); await clic(340, 195); await arr(380, 190, 390, 170); o = (await O()).find(q => q.ce && q.t === 'poli'); ok('mover un nodo', o.pts[1].map(red), [390, 170]);
  await p.click('.barra [data-cmd=nodomas]'); o = (await O()).find(q => q.ce && q.t === 'poli'); ok('agregar nodo', o.pts.length, 4); await p.keyboard.press('Delete'); o = (await O()).find(q => q.ce && q.t === 'poli'); ok('Supr quita solo el nodo', o?.pts.length, 3);
  await p.click('.barra [data-cmd=suavizar]'); ok('suavizar', (await O()).find(q => q.ce && q.t === 'poli').cu, 1); await tool('Seleccionar, mover');
  // corchetes, globo, tabla, texto
  await fly('cor', 'Corchetes con n'); await arr(100, 300, 200, 370); o = await ult(); ok('corchetes con n', [o.t, o.bot], ['corch', 'n']); await clic(100, 340, { clickCount: 2 }); await p.click('#ck [data-k=p]'); await p.fill('#ca', '2+'); await p.click('#c1'); o = await ult(); ok('doble clic cambia tipo y carga', [o.k, o.top], ['p', '2+']);
  await fly('glo', 'Globo rectangular'); await arr(260, 300, 380, 340); await p.fill('#gx', 'El grupo OH forma puentes de H con el H2O'); await p.click('#g1'); o = await ult(); ok('el globo crece con el texto', [o.k, o.y2 - o.y1 > 45, o.cy > o.y2], ['rect', true, true]);
  await tool('Tabla con filas'); await arr(420, 300, 700, 380); await p.fill('#tf', '2'); await p.fill('#tk', '2'); await p.press('#tk', 'Tab'); const ce = p.locator('#tg input'); ok('celdas', await ce.count(), 4); await ce.nth(0).fill('Fórmula'); await ce.nth(2).fill('H2SO4'); await p.click('#t1'); o = await ult(); ok('tabla', [o.nf, o.nc, o.cel[2], o.enc], [2, 2, 'H2SO4', 1]);
  await arr(560, 300, 500, 300); o = await ult(); ok('mover una columna', o.co.map(v => v.toFixed(2)), ['0.29', '0.71']); await esc();
  await fly('txt', 'Cuadro de texto'); await arr(100, 420, 300, 460); await p.fill('#tx', 'Un texto largo que baja de línea al llegar al borde del cuadro'); await p.click('#tx1'); ok('cuadro de texto con ancho', red((await ult()).w), 200); await esc();
  // orden, agrupar, alinear, unir, convertir
  await p.evaluate(() => { __ed.cargar(__ed.sanear({ sig: 50, pags: [{ a: { 1: { x: 150, y: 150, el: 'C' }, 2: { x: 182, y: 150, el: 'O' } }, b: { 3: { a: 1, b: 2, o: 1 } }, o: { 4: { t: 'rect', x1: 100, y1: 100, x2: 230, y2: 200, fi: '#fde047' }, 5: { t: 'rect', x1: 300, y1: 120, x2: 340, y2: 160 }, 6: { t: 'rect', x1: 420, y1: 180, x2: 520, y2: 240 }, 7: { t: 'line', x1: 100, y1: 300, x2: 200, y2: 300 }, 8: { t: 'line', x1: 201, y1: 300, x2: 260, y2: 350 } } }] })); });
  await clic(120, 120); await p.click('.barra [data-cmd=atras]'); ok('enviar atrás', (await p.evaluate(() => __ed.P().o[4].z)) < 0, true); await esc(); await clic(150, 150); ok('la molécula queda encima y se puede elegir', await p.evaluate(() => [...__ed.sel].includes('a1')), true); await esc();
  await arr(290, 110, 530, 250); await p.click('.barra [data-cmd=alsup]'); ok('alinear arriba', await p.evaluate(() => [__ed.P().o[5].y1, __ed.P().o[6].y1]), [120, 120]); await p.click('.barra [data-cmd=agrupar]'); await esc(); await clic(300, 140); ok('agrupados se eligen juntos', await p.evaluate(() => [...__ed.sel].sort()), ['o5', 'o6']); await esc();
  await arr(90, 290, 270, 360); await p.click('#menus [data-m1="4"]'); await p.click('.pop [data-cmd=unirl]'); o = await ult(); ok('unir líneas', [o.t, o.pts.length], ['poli', 3]); await esc();
  await clic(300, 130); await p.click('#menus [data-m1="4"]'); await p.click('.pop [data-cmd=desagrupar]'); await esc(); await clic(300, 130); await p.click('#menus [data-m1="4"]'); await p.click('.pop [data-cmd=apoli]'); ok('convertir recuadro en nodos', await p.evaluate(() => [__ed.P().o[5].t, __ed.P().o[5].pts.length]), ['poli', 4]); await esc();
  // imagen, exportar y guardar
  await p.setInputFiles('#fimg', { name: 'a.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64') }); await p.waitForFunction(() => Object.values(__ed.P().o).some(o => o.t === 'img')); ok('insertar imagen', true, true);
  ok('guardar y abrir no pierde nada', await p.evaluate(() => { Object.assign(__ed.P().o, { 90: { t: 'arrow', x1: 9, y1: 600, x2: 90, y2: 600, k: 'eq' }, 91: { t: 'curve', x1: 9, y1: 650, x2: 90, y2: 650, cx: 50, cy: 620, k: 'half' } }); const a = JSON.stringify(__ed.D), b = __ed.sanear(JSON.parse(a)); return JSON.stringify(b.pags.map(q => Object.values(q.o).map(o => JSON.stringify(Object.entries(o).sort())))) === JSON.stringify(JSON.parse(a).pags.map(q => Object.values(q.o).map(o => JSON.stringify(Object.entries(o).sort())))); }), true);
  ok('un archivo con imagen de fuera se ignora', await p.evaluate(() => Object.keys(__ed.sanear({ pags: [{ o: { 1: { t: 'img', src: 'https://x.y/a.png', x1: 0, y1: 0, x2: 9, y2: 9 } } }] }).pags[0].o).length), 0);
  await p.keyboard.press('Control+z'); ok('deshacer quita la imagen', (await O()).some(q => q.t === 'img'), false);
  await p.click('[data-modo="0"]'); ok('Estructura vuelve a sus barras', [await p.isVisible('#dibs'), await p.isVisible('#atomos')], [false, true]);
});
