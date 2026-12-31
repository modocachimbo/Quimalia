// ===== Espacio de trabajo: menús, reglas, colores, radicales y propiedades =====
const U = { reglas: 1, margen: 1, grid: 0, iman: 0, panel: innerWidth > 860 ? 1 : 0 };
try { const g = JSON.parse(localStorage.getItem('quimalia-vista') || '{}'); for (const k in U) if (g[k] === 0 || g[k] === 1) U[k] = g[k]; } catch { }
if (innerWidth <= 860) U.panel = 0;
let colAct = '';
const PASO = 96 / 25.4 * 5; // cuadrícula de 5 mm
const iman = v => U.iman ? Math.round(v / PASO) * PASO : v;
const I_ = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const sinSel = () => !sel.size, sinAt = () => !atomosSel().length;
// [orden, texto, atajo, desactivado, marcado]
const MENUS = [
  ['Archivo', [['nuevo', 'Nuevo'], ['abrir', 'Abrir…', 'Ctrl+O'], ['guardar', 'Guardar', 'Ctrl+S'], ['guardarcomo', 'Guardar una copia…', 'Ctrl+Mayús+S'], 0, ['png', 'Exportar como imagen PNG'], ['svg', 'Exportar como imagen SVG'], ['mol', 'Exportar molécula MOL (ChemSketch)', '', sinAt], ['abrir', 'Importar molécula MOL…'], 0, ['horizontal', 'Hoja horizontal', '', null, () => D.horizontal], ['imprimir', 'Imprimir o guardar en PDF…', 'Ctrl+P']]],
  ['Edición', [['deshacer', 'Deshacer', 'Ctrl+Z', () => hi <= 0], ['rehacer', 'Rehacer', 'Ctrl+Y', () => hi >= hist.length - 1], 0, ['cortar', 'Cortar', 'Ctrl+X', sinSel], ['copiar', 'Copiar', 'Ctrl+C', sinSel], ['pegar', 'Pegar', 'Ctrl+V', () => !porta], ['duplicar', 'Duplicar', 'Ctrl+D', sinSel], ['eliminar', 'Eliminar', 'Supr', sinSel], ['todosel', 'Seleccionar todo', 'Ctrl+A'], 0, ['copiarimg', 'Copiar como imagen (para Word)']]],
  ['Hojas', [['hnueva', 'Agregar hoja'], ['hdup', 'Duplicar hoja'], ['hren', 'Cambiar nombre…'], ['hquitar', 'Quitar hoja', '', () => D.pags.length < 2], 0, ['hizq', 'Mover antes', '', () => !pag], ['hder', 'Mover después', '', () => pag >= D.pags.length - 1], 0, ['hant', 'Hoja anterior', 'Re Pág', () => !pag], ['hsig', 'Hoja siguiente', 'Av Pág', () => pag >= D.pags.length - 1], 0, ['encabezado', 'Poner encabezado de práctica'], ['enunciado', 'Agregar enunciado numerado…']]],
  ['Herramientas', [['propiedades', 'Propiedades de la estructura…', 'Alt+P', sinAt], ['ordenar', 'Ordenar estructura', 'F9', () => atomosSel().length < 2], ['hs', 'Mostrar o quitar hidrógenos', '', sinAt], 0, ['girai', 'Girar 30° a la izquierda', '', sinAt], ['girad', 'Girar 30° a la derecha', '', sinAt], ['voltx', 'Voltear en horizontal', '', sinAt], ['volty', 'Voltear en vertical', '', sinAt], ['agrandar', 'Agrandar', '', sinSel], ['reducir', 'Reducir', '', sinSel], 0, ['numerar', 'Numerar átomos con clic'], ['sinnum', 'Quitar la numeración', '', sinAt], ['rs', 'Mostrar R/S y E/Z', '', null, () => D.rs], 0, ['alizq', 'Alinear a la izquierda', '', () => unidades().length < 2], ['almed', 'Alinear al centro de la fila', '', () => unidades().length < 2], ['aldist', 'Repartir en la fila', '', () => unidades().length < 3], 0, ['pubchem', 'Buscar en PubChem (internet)', '', sinAt], ['ketcher', 'Abrir Ketcher']]],
  ['Plantillas', [['vermol', 'Banco de moléculas', 'F8'], ['radicales', 'Tabla de radicales…', 'F6'], ['periodica', 'Tabla periódica…', 'F7'], 0, ['verejer', 'Generar ejercicios']]],
  ['Opciones', [['oreglas', 'Reglas en milímetros', '', null, () => U.reglas], ['omargen', 'Guías de margen', '', null, () => U.margen], ['ogrid', 'Cuadrícula de 5 mm', 'Ctrl+Mayús+G', null, () => U.grid], ['oiman', 'Ajustar a la cuadrícula', 'Ctrl+Q', null, () => U.iman], ['opanel', 'Panel de la derecha', 'F4', null, () => U.panel], 0, ['cesq', 'Carbonos: solo líneas', '', null, () => D.carbono === 'esq'], ['cterm', 'Carbonos: CH₃ en las puntas', '', null, () => D.carbono === 'term'], ['ctodo', 'Carbonos: todos escritos', '', null, () => D.carbono === 'todo'], ['ocirc', 'Benceno con círculo', '', null, () => D.circulo]]],
  ['Ayuda', [['guia', 'Primeros pasos'], ['atajos', 'Atajos del teclado'], 0, ['acerca', 'Acerca de Quimalia']]]
];
const ACC = [
  ['nuevo', '<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>', 'Nuevo'], ['abrir', '<path d="M3 19V5h6l2 3h9v3M3 19l3-8h16l-3 8z"/>', 'Abrir (Ctrl+O)'], ['guardar', '<path d="M4 4h13l3 3v13H4zM8 4v5h8V4M7 20v-7h10v7"/>', 'Guardar (Ctrl+S)'], ['imprimir', '<path d="M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z"/>', 'Imprimir o PDF (Ctrl+P)'], 0,
  ['deshacer', '<path d="M8 5 4 9l4 4M4 9h10a5 5 0 0 1 0 10H9"/>', 'Deshacer (Ctrl+Z)'], ['rehacer', '<path d="m16 5 4 4-4 4M20 9H10a5 5 0 0 0 0 10h5"/>', 'Rehacer (Ctrl+Y)'], 0,
  ['cortar', '<circle cx="6" cy="18" r="2.500"/><circle cx="18" cy="18" r="2.500"/><path d="M7.500 16 17 4M16.500 16 7 4"/>', 'Cortar (Ctrl+X)'], ['copiar', '<path d="M9 8h11v12H9zM15 8V4H4v12h5"/>', 'Copiar (Ctrl+C)'], ['pegar', '<path d="M8 5H5v16h14V5h-3M8 3h8v4H8zM9 12h6M9 16h6"/>', 'Pegar (Ctrl+V)'], ['eliminar', '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>', 'Eliminar (Supr)'], 0,
  ['zmenos', '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6M7 10h6"/>', 'Alejar'], 'zoom', ['zmas', '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6M7 10h6M10 7v6"/>', 'Acercar'], 0,
  ['ordenar', '<path d="M4 20 14 10M12 8l4 4M17 3v4M15 5h4M20 11v3M18.500 12.500h3M8 4v3M6.500 5.500h3"/>', 'Ordenar estructura (F9)'], ['hs', '<path d="M8 6v12M16 6v12M8 12h8"/>', 'Mostrar o quitar hidrógenos'], ['girai', '<path d="M5 4v5h5M5.500 9a7.500 7.500 0 1 1-1 5"/>', 'Girar a la izquierda'], ['girad', '<path d="M19 4v5h-5M18.500 9a7.500 7.500 0 1 0 1 5"/>', 'Girar a la derecha'], ['voltx', '<path d="M12 3v18M9 7v10H3zM15 7v10h6z"/>', 'Voltear en horizontal'], ['volty', '<path d="M3 12h18M7 9h10V3zM7 15h10v6z"/>', 'Voltear en vertical'], ['numerar', '<path d="M9 4 7 20M17 4l-2 16M4 9h16M3 15h16"/>', 'Numerar átomos con clic'], ['rs', 'R/S', 'Mostrar R/S y E/Z'], ['propiedades', '<path d="M5 3h14v18H5zM8 8h8M8 12h8M8 16h5"/>', 'Propiedades de la estructura (Alt+P)'], 0,
  ['ogrid', '<path d="M4 4h16v16H4zM4 9.300h16M4 14.600h16M9.300 4v16M14.600 4v16"/>', 'Cuadrícula'], ['oiman', '<path d="M6 4v8a6 6 0 0 0 12 0V4h-4v8a2 2 0 0 1-4 0V4zM6 8h4M14 8h4"/>', 'Ajustar a la cuadrícula (Ctrl+Q)'], ['copiarimg', '<path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.500"/>', 'Copiar como imagen (para Word)']
];
const PALETA = ['#000000', '#6b7280', '#b91c1c', '#ea580c', '#ca8a04', '#15803d', '#0e7490', '#2563eb', '#4f46e5', '#7e22ce', '#be185d'], NOMC = ['Negro', 'Gris', 'Rojo oscuro', 'Naranja', 'Mostaza', 'Verde', 'Turquesa', 'Azul', 'Índigo', 'Morado', 'Rosa'];
// Radicales: nombre | texto | SMILES (el primer átomo es el que se une)
const RAD = {
  Cadenas: 'etilo|Et|CC;propilo|n-Pr|CCC;isopropilo|i-Pr|C(C)C;butilo|n-Bu|CCCC;isobutilo|i-Bu|CC(C)C;sec-butilo|s-Bu|C(C)CC;terc-butilo|t-Bu|C(C)(C)C;pentilo|n-Pe|CCCCC;isopentilo|i-Pe|CCC(C)C;neopentilo|neo-Pe|CC(C)(C)C;hexilo|n-Hex|CCCCCC;octilo|n-Oct|CCCCCCCC',
  'Con anillo': 'ciclopropilo|c-Pr|C1CC1;ciclobutilo|c-Bu|C1CCC1;ciclopentilo|c-Pe|C1CCCC1;ciclohexilo|c-Hex|C1CCCCC1;fenilo|Ph|c1ccccc1;bencilo|Bn|Cc1ccccc1;p-tolilo|p-Tol|c1ccc(C)cc1;2-naftilo|2-Naf|c1ccc2ccccc2c1',
  'Con carbono': 'vinilo|CH=CH2|C=C;alilo|Alilo|CC=C;etinilo|C≡CH|C#C;ciano|CN|C#N;trifluorometilo|CF3|C(F)(F)F;triclorometilo|CCl3|C(Cl)(Cl)Cl;formilo|CHO|C=O;acetilo|COCH3|C(C)=O;benzoílo|COPh|C(=O)c1ccccc1;carboxilo|COOH|C(=O)O;metoxicarbonilo|COOMe|C(=O)OC;etoxicarbonilo|COOEt|C(=O)OCC;carbamoílo|CONH2|C(N)=O;clorocarbonilo|COCl|C(=O)Cl;tritilo|CPh3|C(c1ccccc1)(c1ccccc1)c1ccccc1',
  'Con N, O, S o P': 'hidroxi|OH|O;metoxi|OMe|OC;etoxi|OEt|OCC;acetoxi|OAc|OC(C)=O;amino|NH2|N;metilamino|NHMe|NC;dimetilamino|NMe2|N(C)C;acetamido|NHAc|NC(C)=O;nitro|NO2|[N+](=O)[O-];nitroso|NO|N=O;azido|N3|N=[N+]=[N-];isocianato|NCO|N=C=O;isotiocianato|NCS|N=C=S;isociano|NC|[N+]#[C-];sulfanilo|SH|S;metilsulfanilo|SMe|SC;sulfo|SO3H|S(=O)(=O)O;sulfamoílo|SO2NH2|S(N)(=O)=O;clorosulfonilo|SO2Cl|S(=O)(=O)Cl;fosfono|PO3H2|P(O)(O)=O;fosfonooxi|OPO3H2|OP(O)(O)=O',
  'Aminoácidos (unidos por el N)': 'glicina|Gly|NCC(=O)O;L-alanina|Ala|N[C@@H](C)C(=O)O;L-valina|Val|N[C@@H](C(C)C)C(=O)O;L-leucina|Leu|N[C@@H](CC(C)C)C(=O)O;L-isoleucina|Ile|N[C@@H]([C@@H](C)CC)C(=O)O;L-prolina|Pro|N1CCC[C@H]1C(=O)O;L-fenilalanina|Phe|N[C@@H](Cc1ccccc1)C(=O)O;L-tirosina|Tyr|N[C@@H](Cc1ccc(O)cc1)C(=O)O;L-triptófano|Trp|N[C@@H](Cc1c[nH]c2ccccc12)C(=O)O;L-serina|Ser|N[C@@H](CO)C(=O)O;L-treonina|Thr|N[C@@H]([C@H](O)C)C(=O)O;L-cisteína|Cys|N[C@@H](CS)C(=O)O;L-metionina|Met|N[C@@H](CCSC)C(=O)O;L-asparagina|Asn|N[C@@H](CC(N)=O)C(=O)O;L-glutamina|Gln|N[C@@H](CCC(N)=O)C(=O)O;ácido L-aspártico|Asp|N[C@@H](CC(=O)O)C(=O)O;ácido L-glutámico|Glu|N[C@@H](CCC(=O)O)C(=O)O;L-lisina|Lys|N[C@@H](CCCCN)C(=O)O;L-arginina|Arg|N[C@@H](CCCNC(N)=N)C(=O)O;L-histidina|His|N[C@@H](Cc1c[nH]cn1)C(=O)O',
  'Grupos protectores': 'terc-butoxicarbonilo|Boc|C(=O)OC(C)(C)C;benciloxicarbonilo|Cbz|C(=O)OCc1ccccc1;fluorenilmetoxicarbonilo|Fmoc|C(=O)OCC1c2ccccc2-c2ccccc12;tosilo|Ts|S(=O)(=O)c1ccc(C)cc1;trifluoroacetilo|TFA|C(=O)C(F)(F)F;tetrahidropiranilo|THP|C1CCCCO1;trimetilsililo|TMS|[Si](C)(C)C'
};
const RADL = Object.entries(RAD).flatMap(([g, t]) => t.split(';').map(x => { const [nombre, txt, smi] = x.split('|'); return { g, nombre, txt, smi }; }));
const subs = t => /^[a-z]+-|^\d-/.test(t) ? esc(t) : esc(t).replace(/\d/g, '<sub>$&</sub>');
function fragRad(smi) { return deSmiles('[At]' + smi); } // el At marca el punto de unión
function ponerRad(p, smi, x, y, k) {
  const f = fragRad(smi), a0 = f.at[0], b0 = f.bo.find(b => b.a === 0 || b.b === 0), j = b0.a === 0 ? b0.b : b0.a; let ang = 0, ox = x, oy = y;
  if (k) { const a = p.a[k]; ox = a.x; oy = a.y; ang = mejorAngulo(p, k) - Math.atan2(f.at[j].y - a0.y, f.at[j].x - a0.x); } else { a0.x = f.at[j].x; a0.y = f.at[j].y; }
  const c = Math.cos(ang), s = Math.sin(ang), ids = f.at.map((a, i) => { if (!i) return k ? +k : 0; const dx = a.x - a0.x, dy = a.y - a0.y, { x: _, y: __, ...r } = a; return nuevoAtomo(p, ox + dx * c - dy * s, oy + dx * s + dy * c, a.el, r); });
  for (const b of f.bo) if (ids[b.a] && ids[b.b]) { const e = nid(); p.b[e] = { a: ids[b.a], b: ids[b.b], o: b.o, st: b.st, ...(colAct ? { c: colAct } : {}) }; }
  return ids.slice(1);
}
function tablaRadicales() {
  const bot = g => `<section><h3>${g}</h3><div class="radb">${RADL.map((r, i) => r.g === g ? `<button data-r="${i}" title="${esc(r.nombre)}">${subs(r.txt)}</button>` : '').join('')}</div></section>`, K = Object.keys(RAD);
  dialogo(`<h2>Tabla de radicales</h2><div class="radg"><div>${bot(K[0])}${bot(K[1])}${bot(K[5])}</div><div><div id="radv"></div><p class="nota">Elige un radical y haz clic sobre un átomo para unirlo, o en un espacio vacío para dibujarlo suelto.</p>${bot(K[4])}</div><div>${bot(K[2])}${bot(K[3])}</div></div><div class="pie"><button id="ra0">Cancelar</button></div>`, 'rad');
  const ver = i => { const r = RADL[i], f = fragRad(r.smi); f.at[0].el = 'R'; const q = { a: {}, b: {}, o: {} }; poner(q, f, 0, 0); $('#radv').innerHTML = `<b>${esc(r.nombre)}</b><svg viewBox="${-f.w / 2 - 34} ${-f.h / 2 - 22} ${f.w + 68} ${f.h + 44}">${dibujar(q, { ver: 'profe' })}</svg>`; };
  const ini = RADL.findIndex(r => r.txt === 'NHAc'); ver(ini); $(`#dlg [data-r="${ini}"]`).focus(); $('#ra0').onclick = () => dlg.close();
  dlg.querySelectorAll('[data-r]').forEach(b => { b.onmouseenter = b.onfocus = () => ver(b.dataset.r); b.onclick = () => { dlg.close(); const r = RADL[b.dataset.r]; usar({ t: 'rad2', smi: r.smi, nom: r.nombre }); todo(); }; });
}
// R/S y E/Z
function estereo(p) {
  const r = { a: {}, b: {} }, ids = Object.keys(p.a); if (!ids.length) return r;
  try {
    const { mol, mp } = aOCL(p, ids); mol.ensureHelperArrays(M.cHelperCIP);
    for (const i of ids) { const v = mol.getAtomCIPParity(mp[i]); if (v === M.cAtomCIPParityRorM) r.a[i] = 'R'; else if (v === M.cAtomCIPParitySorP) r.a[i] = 'S'; }
    const inv = {}; for (const i in p.b) inv[[mp[p.b[i].a], mp[p.b[i].b]].sort((a, b) => a - b).join()] = i;
    for (let k = 0; k < mol.getAllBonds(); k++) { const v = mol.getBondCIPParity(k), i = inv[[mol.getBondAtom(0, k), mol.getBondAtom(1, k)].sort((a, b) => a - b).join()]; if (i && v === M.cBondCIPParityEorP) r.b[i] = 'E'; else if (i && v === M.cBondCIPParityZorM) r.b[i] = 'Z'; }
  } catch { } return r;
}
function propiedades() {
  const p = P(), at = [...componente(p, atomosSel())], f = formulaDe(p, at); if (!f) return mensaje('No se puede calcular', 'La estructura tiene grupos R, X o Ar.');
  const { mol } = aOCL(p, at), nom = nombreDe(mol), smi = mol.toIsomericSmiles(), mf = mol.getMolecularFormula(), n = v => v.toFixed(2).replace('.', ','), cuenta = {}, e = estereo(p); let logP = null, pr = null; try { pr = new OCL.MoleculeProperties(mol); logP = pr.logP; } catch { }
  for (const [, el, c] of f.txt.replace(/\^\{.*$/, '').matchAll(/([A-Z][a-z]?)(\d*)/g)) cuenta[el] = +(c || 1);
  const q = Object.entries(e.a).filter(([i]) => at.includes(i)).map(([i, v]) => (p.a[i].n ? p.a[i].n : '') + v), fila = (a, b) => `<dt>${a}</dt><dd>${b}</dd>`;
  dialogo(`<h2>Propiedades de la estructura</h2><dl>${nom ? fila('Nombre', esc(nom)) : ''}${fila('Fórmula molecular', tramos(f.txt, true).map(t => t.m ? `<su${t.m > 0 ? 'p' : 'b'}>${esc(t.s)}</su${t.m > 0 ? 'p' : 'b'}>` : esc(t.s)).join(''))}${fila('Masa molar', kg(f.masa) + ' g/mol')}${fila('Masa monoisotópica', mf.absoluteWeight.toFixed(4).replace('.', ',') + ' u')}${fila('Composición', Object.entries(cuenta).map(([el, c]) => `${el} ${n(peso(el) * c / f.masa * 100)} %`).join('<br>'))}${q.length ? fila('Centros quirales', q.join(', ')) : ''}${pr ? fila('Donadores de puente de H', pr.donorCount) + fila('Aceptores de puente de H', pr.acceptorCount) + fila('LogP estimado', n(logP)) : ''}${fila('SMILES', esc(smi))}</dl><p class="nota">El LogP es una estimación por cálculo, no un dato medido.</p><div class="pie"><button id="pp1">Copiar datos</button><button id="pp0" class="pri">Cerrar</button></div>`);
  $('#pp0').onclick = () => dlg.close(); $('#pp1').onclick = async () => { const t = [...dlg.querySelectorAll('dt')].map(d => d.textContent + ': ' + d.nextElementSibling.innerText.replace(/\n/g, '; ')).join('\n'); try { await navigator.clipboard.writeText(t); $('#pp1').textContent = 'Copiado'; } catch { $('#pp1').textContent = 'No se pudo copiar'; } };
}
// Alinear: cada molécula u objeto es una unidad
function unidades() {
  const p = P(), nu = numeros(), v = new Set(atomosSel()), r = []; while (v.size) { const c = [...componente(p, [v.values().next().value])]; c.forEach(i => v.delete(i)); r.push({ it: c.map(i => p.a[i]), c: unir(c.map(i => caja(p, 'a' + i))) }); }
  for (const k of sel) if (k[0] === 'o') r.push({ it: [item(p, k)], c: caja(p, k, nu.get(item(p, k))) }); return r;
}
const llevar = (u, dx, dy) => mover(new Map(u.it.map(o => [o, { ...o }])), dx, dy);
function escalar(f) {
  const p = P(), { f: m } = foto(), c = unir([...sel].map(k => caja(p, k, 9))), cx = (c[0] + c[2]) / 2, cy = (c[1] + c[3]) / 2;
  for (const [o, v] of m) { for (const k of ['x', 'x1', 'x2', 'cx']) if (v[k] !== undefined) o[k] = cx + (v[k] - cx) * f; for (const k of ['y', 'y1', 'y2', 'cy']) if (v[k] !== undefined) o[k] = cy + (v[k] - cy) * f; if (o.t === 'text') o.size = Math.max(8, Math.min(60, Math.round(o.size * f))); } hecho();
}
// Reglas
let puntero = null;
function reglas() {
  if (!U.reglas || innerWidth <= 860) return; const h = $('#hoja').getBoundingClientRect(), s = $('#stage').getBoundingClientRect(), mm = zoom * 96 / 25.4, dp = devicePixelRatio || 1;
  for (const [id, hor] of [['#rh', 1], ['#rv', 0]]) {
    const c = $(id), L = hor ? s.width : s.height, o = hor ? h.left - s.left : h.top - s.top, T = hor ? (D.horizontal ? 297 : 210) : D.horizontal ? 210 : 297; c.width = (hor ? L : 22) * dp; c.height = (hor ? 22 : L) * dp; const x = c.getContext('2d'); x.scale(dp, dp);
    x.fillStyle = '#fff'; hor ? x.fillRect(o, 0, T * mm, 22) : x.fillRect(0, o, 22, T * mm); x.strokeStyle = '#7b88a5'; x.fillStyle = '#3b4866'; x.font = '9px Inter, sans-serif'; x.lineWidth = 1; x.beginPath();
    const paso = mm < 2 ? 5 : 1; for (let i = 0; i <= T; i += paso) { const q = Math.round(o + i * mm) + .5; if (q < 0 || q > L) continue; const l = i % 10 === 0 ? 8 : i % 5 === 0 ? 6 : 3; hor ? (x.moveTo(q, 22), x.lineTo(q, 22 - l)) : (x.moveTo(22, q), x.lineTo(22 - l, q)); if (i % 10 === 0 && (mm > 2 || i % 20 === 0)) { if (hor) { x.textAlign = 'center'; x.fillText(i, q, 10); } else { x.save(); x.translate(9, q); x.rotate(-Math.PI / 2); x.textAlign = 'center'; x.fillText(i, 0, 0); x.restore(); } } } x.stroke();
    if (puntero) { const q = hor ? puntero[0] - s.left : puntero[1] - s.top; x.strokeStyle = '#4f46e5'; x.beginPath(); hor ? (x.moveTo(q, 0), x.lineTo(q, 22)) : (x.moveTo(0, q), x.lineTo(22, q)); x.stroke(); }
  }
}
const guias = () => { let s = ''; if (U.grid) { for (let x = PASO; x < W(); x += PASO) s += `M${x.toFixed(1)} 0V${H()}`; for (let y = PASO; y < H(); y += PASO) s += `M0 ${y.toFixed(1)}H${W()}`; s = `<path d="${s}" stroke="#dbe3f7" stroke-width=".8" fill="none"/>`; } if (U.margen) s += `<rect x="48" y="48" width="${W() - 96}" height="${H() - 96}" fill="none" stroke="#a9b8dc" stroke-width=".8" stroke-dasharray="4 4"/>`; return s; };
function vistaU() { document.body.classList.toggle('sinpanel', !U.panel); document.body.classList.toggle('sinreglas', !U.reglas); try { localStorage.setItem('quimalia-vista', JSON.stringify(U)); } catch { } }
const cambiaU = (k, aj) => { U[k] = U[k] ? 0 : 1; vistaU(); if (aj) ajustar(); todo(); };
const irHoja = n => { if (n < 0 || n >= D.pags.length) return; pag = n; sel.clear(); hov = null; $('#stage').scrollTop = 0; todo(); };
const conPanel = t => { U.panel = 1; vistaU(); verTab(t); todo(); };
const cmdEspacio = {
  guardarcomo() { archivo = null; return guardar(); }, horizontal() { D.horizontal = !D.horizontal; ajustar(); hecho(); },
  cortar() { if (copiar()) cmd.eliminar(); }, copiar() { if (copiar()) { avisar('Copiado dentro del editor. Para Word usa «Copiar como imagen»'); botones(); } }, pegar() { pegar(); }, todosel() { const p = P(); usar({ t: 'sel' }); sel = new Set(claves(p).filter(q => q[0] === 'b' ? visB(p, item(p, q)) : visible(item(p, q)))); todo(); },
  hnueva() { D.pags.splice(++pag, 0, { a: {}, b: {}, o: {} }); sel.clear(); hecho(); }, hdup() { D.pags.splice(pag + 1, 0, JSON.parse(JSON.stringify(P()))); pag++; sel.clear(); hecho(); }, hquitar() { if (D.pags.length < 2) return; D.pags.splice(pag, 1); pag = Math.max(0, pag - 1); sel.clear(); hecho(); avisar('Hoja eliminada. Puedes recuperarla con Deshacer'); },
  hren() { dialogo(`<h2>Nombre de la hoja</h2><input id="hn" maxlength="30" aria-label="Nombre de la hoja" value="${esc(P().n || 'Hoja ' + (pag + 1))}"><div class="pie"><button id="hn0">Cancelar</button><button id="hn1" class="pri">Aceptar</button></div>`); const e = $('#hn'), ok = () => { const v = e.value.trim(); if (v && v !== 'Hoja ' + (pag + 1)) P().n = v; else delete P().n; dlg.close(); hecho(); }; e.select(); $('#hn0').onclick = () => dlg.close(); $('#hn1').onclick = ok; e.onkeydown = q => { if (q.key === 'Enter') ok(); }; },
  hizq() { if (!pag) return; const [x] = D.pags.splice(pag, 1); D.pags.splice(--pag, 0, x); hecho(); }, hder() { if (pag >= D.pags.length - 1) return; const [x] = D.pags.splice(pag, 1); D.pags.splice(++pag, 0, x); hecho(); }, hant() { irHoja(pag - 1); }, hsig() { irHoja(pag + 1); },
  propiedades, agrandar() { escalar(1.15); }, reducir() { escalar(1 / 1.15); }, numerar() { usar({ t: 'num' }); todo(); }, sinnum() { for (const i of componente(P(), atomosSel())) delete P().a[i].n; hecho(); }, rs() { D.rs = !D.rs; hecho(); if (D.rs) avisar('Se muestran R/S y E/Z. En la versión Alumno no aparecen'); },
  alizq() { const u = unidades(), m = Math.min(...u.map(q => q.c[0])); u.forEach(q => llevar(q, m - q.c[0], 0)); hecho(); }, almed() { const u = unidades(), y = u.map(q => (q.c[1] + q.c[3]) / 2), m = y.reduce((a, b) => a + b) / y.length; u.forEach((q, i) => llevar(q, 0, m - y[i])); hecho(); },
  aldist() { const u = unidades().sort((a, b) => a.c[0] - b.c[0]), an = u.reduce((s, q) => s + q.c[2] - q.c[0], 0), ini = u[0].c[0], fin = Math.max(...u.map(q => q.c[2])), g = (fin - ini - an) / (u.length - 1); let x = ini; for (const q of u) { llevar(q, x - q.c[0], 0); x += q.c[2] - q.c[0] + g; } hecho(); },
  pubchem() { const r = aOCL(P(), [...componente(P(), atomosSel())]); if (r.comod) return mensaje('No se puede buscar', 'La estructura tiene grupos R, X o Ar.'); window.open('https://pubchem.ncbi.nlm.nih.gov/#query=' + encodeURIComponent(r.mol.toIsomericSmiles()), '_blank', 'noopener'); },
  vermol() { conPanel('banco'); $('#bq').focus(); }, verejer() { conPanel('ejer'); }, radicales: tablaRadicales, periodica() { tablaPeriodica(); },
  oreglas() { cambiaU('reglas', 1); }, omargen() { cambiaU('margen'); }, ogrid() { cambiaU('grid'); }, oiman() { cambiaU('iman'); if (U.iman && !U.grid) cambiaU('grid'); }, opanel() { cambiaU('panel', 1); }, cesq() { D.carbono = 'esq'; hecho(); }, cterm() { D.carbono = 'term'; hecho(); }, ctodo() { D.carbono = 'todo'; hecho(); }, ocirc() { D.circulo = !D.circulo; hecho(); },
  guia() { dialogo('<h2>Primeros pasos</h2><ol style="padding-left:20px;display:grid;gap:8px"><li><b>Dibuja:</b> elige un enlace arriba o un anillo a la derecha y haz clic en la hoja.</li><li><b>Cambia un átomo:</b> elige N, O o Cl a la izquierda y haz clic sobre la punta de un enlace.</li><li><b>Mueve:</b> con la flecha de Seleccionar, haz clic en la molécula y arrástrala. Otro clic elige un solo átomo.</li><li><b>Arma la práctica:</b> en Ejercicios elige el tipo y el tema; las respuestas salen en rojo.</li><li><b>Entrega:</b> cambia a «Alumno» para ocultar las respuestas e imprime.</li></ol><div class="pie"><button class="pri" id="g0">Empezar</button></div>'); $('#g0').onclick = () => dlg.close(); },
  atajos() { dialogo(`<h2>Atajos del teclado</h2><div class="atajos">${[['Esc', 'Seleccionar'], ['C N O S P F H I B L', 'Cambian el átomo bajo el puntero (B: Br, L: Cl)'], ['1 2 3', 'Enlace simple, doble o triple bajo el puntero'], ['+ −', 'Carga del átomo bajo el puntero'], ['Flechas', 'Mueven lo seleccionado (con Mayús, más)'], ['Supr', 'Eliminar'], ['Ctrl+Z / Ctrl+Y', 'Deshacer / rehacer'], ['Ctrl+D', 'Duplicar'], ['Ctrl+rueda', 'Acercar o alejar'], ['F4', 'Mostrar u ocultar el panel'], ['F6 / F7 / F8', 'Radicales / tabla periódica / moléculas'], ['F9', 'Ordenar estructura'], ['Alt+P', 'Propiedades'], ['Re Pág / Av Pág', 'Cambiar de hoja']].map(([a, b]) => `<kbd>${a}</kbd><span>${b}</span>`).join('')}</div><div class="pie"><button class="pri" id="g0">Cerrar</button></div>`); $('#g0').onclick = () => dlg.close(); }
};
const MARCA = { rs: () => D.rs, ogrid: () => U.grid, oiman: () => U.iman, numerar: () => tool.t === 'num' }, APAGA = Object.fromEntries(MENUS.flatMap(m => m[1]).filter(o => o && o[3]).map(o => [o[0], o[3]]));
function botones() {
  $$('#barra1 [data-cmd]').forEach(b => { const c = b.dataset.cmd; b.disabled = !!APAGA[c]?.(); if (MARCA[c]) { const o = !!MARCA[c](); b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); } });
  const z = $('#zsel'), v = Math.round(zoom * 100) + '%'; z.options[0].textContent = v; z.selectedIndex = 0;
  const cs = [...sel].map(k => item(P(), k)?.c || '#000000'), c = cs.length ? (cs.every(x => x === cs[0]) ? cs[0] : '') : colAct || '#000000'; $$('#paleta button').forEach(b => b.classList.toggle('act', b.dataset.c === c));
}
function pintarColor(c) {
  const v = c === '#000000' ? '' : c; if (!sel.size) { colAct = v; avisar(v ? 'Lo nuevo se dibujará con este color' : 'Lo nuevo se dibujará en negro'); return botones(); }
  for (const k of sel) if (v) item(P(), k).c = v; else delete item(P(), k).c; hecho();
}
function cerrarMenus() { $$('#menus .pop').forEach(p => p.hidden = true); $$('#menus [aria-expanded]').forEach(b => b.setAttribute('aria-expanded', false)); }
function abrirMenu(i) {
  cerrarMenus(); const d = $('#menus').children[i], pop = d.lastElementChild; d.firstElementChild.setAttribute('aria-expanded', true); pop.hidden = false;
  pop.innerHTML = MENUS[i][1].map(o => o ? `<button role="${o[4] ? 'menuitemcheckbox' : 'menuitem'}"${o[4] ? ` aria-checked="${!!o[4]()}"` : ''} data-cmd="${o[0]}"${o[3]?.() ? ' disabled' : ''}><span>${o[4]?.() ? '✓' : ''}</span><span>${o[1]}</span><kbd>${o[2] || ''}</kbd></button>` : '<hr>').join('');
}
function montarEspacio() {
  $('#menus').innerHTML = MENUS.map(([n], i) => `<div><button role="menuitem" aria-haspopup="true" aria-expanded="false" data-m1="${i}">${n}</button><div class="pop" role="menu" hidden></div></div>`).join('');
  $('#menus').onclick = e => { const b = e.target.closest('[data-m1]'); if (b) b.getAttribute('aria-expanded') === 'true' ? cerrarMenus() : abrirMenu(+b.dataset.m1); };
  $('#menus').onmouseover = e => { const b = e.target.closest('[data-m1]'); if (b && $('#menus [aria-expanded=true]') && b.getAttribute('aria-expanded') !== 'true') abrirMenu(+b.dataset.m1); };
  $('#menus').onkeydown = e => { const ab = $('#menus [aria-expanded=true]'), i = ab ? +ab.dataset.m1 : +(document.activeElement.dataset.m1 ?? -1), n = MENUS.length; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const j = (i + (e.key === 'ArrowRight' ? 1 : n - 1)) % n; if (ab) abrirMenu(j); $(`[data-m1="${j}"]`).focus(); } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!ab) abrirMenu(i); const l = [...$('#menus').children[i].querySelectorAll('.pop button:not(:disabled)')], k = l.indexOf(document.activeElement); l[(k + (e.key === 'ArrowDown' ? 1 : l.length + (k < 0 ? 0 : -1))) % l.length]?.focus(); } else if (e.key === 'Escape' && ab) { cerrarMenus(); ab.focus(); } else return; e.preventDefault(); e.stopPropagation(); };
  $('#barra1').innerHTML = ACC.map(a => !a ? '<i></i>' : a === 'zoom' ? `<select id="zsel" aria-label="Tamaño de la vista"><option></option>${[50, 75, 100, 125, 150, 200, 300].map(z => `<option value="${z}">${z}%</option>`).join('')}<option value="an">Ajustar ancho</option><option value="pg">Hoja entera</option></select>` : `<button data-cmd="${a[0]}" title="${a[2]}" aria-label="${a[2]}">${a[1][0] === '<' ? I_(a[1]) : `<b>${a[1]}</b>`}</button>`).join('') + '<button class="kbtn fin" data-cmd="ketcher" title="Abre el editor Ketcher completo">Abrir Ketcher</button><button data-cmd="opanel" title="Mostrar u ocultar el panel (F4)" aria-label="Mostrar u ocultar el panel">' + I_('<path d="M3 4h18v16H3zM15 4v16"/>') + '</button>';
  $('#zsel').onchange = e => { const v = e.target.value; if (v === 'an') ajustar(); else if (v === 'pg') zoom = Math.max(.2, Math.min(($('#stage').clientHeight - 32) / H(), ($('#stage').clientWidth - 32) / W())); else zoom = v / 100; todo(); e.target.blur(); };
  $('#paleta').innerHTML = PALETA.map((c, i) => `<button data-c="${c}" style="background:${c}" title="${NOMC[i]}" aria-label="Color ${NOMC[i].toLowerCase()}"></button>`).join(''); $('#paleta').onclick = e => { const b = e.target.closest('[data-c]'); if (b) pintarColor(b.dataset.c); };
  document.addEventListener('pointerdown', e => { if (!e.target.closest('#menus')) cerrarMenus(); });
  $('#stage').addEventListener('scroll', reglas); $('#stage').addEventListener('pointermove', e => { puntero = [e.clientX, e.clientY]; reglas(); }); $('#stage').addEventListener('pointerleave', () => { puntero = null; reglas(); }); vistaU();
}
