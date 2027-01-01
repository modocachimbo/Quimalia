const kg = m => (Math.round(m * 100 + 1e-6) / 100).toFixed(2).replace('.', ',');
// ===== Diálogos =====
const dlg = $('#dlg');
function dialogo(html, cls = '') { dlg.className = cls; dlg.innerHTML = html; const p = dlg.querySelector('.pie'), b = p?.querySelectorAll('button'); if (b?.length === 1 && /^(Cerrar|Cancelar)$/.test(b[0].textContent)) { b[0].className = 'dx'; b[0].innerHTML = '✕'; b[0].title = 'Cerrar (Esc)'; b[0].setAttribute('aria-label', 'Cerrar'); dlg.prepend(b[0]); if (!p.children.length) p.remove(); } dlg.showModal(); } // si solo se cierra, basta la X de arriba
function mensaje(t, m) { dialogo(`<h2>${esc(t)}</h2><p>${esc(m)}</p><div class="pie"><button class="pri" value="x">Entendido</button></div>`); dlg.querySelector('button').onclick = () => dlg.close(); }
function editarTexto(id, ini = {}) {
  const p = P(), o = id ? p.o[id] : { t: 'text', s: '', size: 14, chem: 1, ...(colAct ? { c: colAct } : {}), ...ini };
  dialogo(`<h2>${id ? 'Editar texto' : 'Escribir texto'}</h2><textarea id="tx" rows="4" aria-label="Texto">${esc(o.s)}</textarea>
  <div style="display:flex;gap:4px;flex-wrap:wrap;margin:8px 0">${['→', '⇌', 'Δ', '°C', 'α', 'β', 'π', 'σ', 'δ', '·', '±', '________'].map(c => `<button type="button" data-ins="${c}">${c}</button>`).join('')}</div>
  <div class="dos"><label class="campo"><span>Tamaño</span><select id="tz">${[10, 12, 14, 16, 18, 22, 28].map(n => `<option${n == o.size ? ' selected' : ''}>${n}</option>`).join('')}</select></label><div>
  <label class="chk"><input type="checkbox" id="tb"${o.b ? ' checked' : ''}>Negrita</label><label class="chk"><input type="checkbox" id="tn"${o.num ? ' checked' : ''}>Numerar como ejercicio</label></div></div>
  <label class="chk"><input type="checkbox" id="tc"${o.chem ? ' checked' : ''}>Fórmulas: H2SO4 baja los números, SO4^2- sube la carga</label>
  <label class="chk"><input type="checkbox" id="ts"${o.sol ? ' checked' : ''}>Es respuesta (no sale en la versión del alumno)</label>
  <div class="pie"><button id="tx0">Cancelar</button><button id="tx1" class="pri">Aceptar</button></div>`);
  const t = $('#tx'); t.focus(); t.setSelectionRange(t.value.length, t.value.length);
  dlg.querySelectorAll('[data-ins]').forEach(b => b.onclick = () => { t.setRangeText(b.dataset.ins, t.selectionStart, t.selectionEnd, 'end'); t.focus(); });
  const ok = () => { const s = t.value.trimEnd(); const val = { ...o, s, size: +$('#tz').value }; for (const [k, q] of [['b', '#tb'], ['num', '#tn'], ['chem', '#tc'], ['sol', '#ts']]) if ($(q).checked) val[k] = 1; else delete val[k]; dlg.close(); if (!s.trim()) { if (id) borrar(p, ['o' + id]); sel.clear(); return hecho(); } const n = id || nid(); p.o[n] = val; usar({ t: 'sel' }); sel = new Set(['o' + n]); hecho(); };
  $('#tx0').onclick = () => dlg.close(); $('#tx1').onclick = ok; t.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) ok(); };
}
// ===== Barra de herramientas =====
const TOOLS = [
  ['Editar', [[{ t: 'sel' }, svgI('sel'), 'Seleccionar y mover (Esc)', 2], [{ t: 'sel', giro: 1 }, svgI('selg'), 'Girar y agrandar: arrastra la molécula o una esquina'], [{ t: 'sel', g3: 1 }, svgI('g3'), 'Girar en 3D: arrastra la molécula']]],
  ['Borrar', [[{ t: 'del' }, svgI('del'), 'Borrar', 2]]],
  ['Formas de dibujar', [['normal', svgI('dn'), 'Dibujo normal: clic pone el átomo elegido o saca una rama'], [{ t: 'cont' }, svgI('dc'), 'Dibujo continuo: cada clic une un átomo al anterior'], [{ t: 'chain' }, svgI('chain'), 'Cadena de carbonos: arrastra y mira la cuenta']]],
  ['Enlaces', [[{ t: 'bond', o: 1, st: 'up' }, svgI('up'), 'Cuña: hacia adelante', 2], [{ t: 'bond', o: 1, st: 'down' }, svgI('down'), 'Cuña punteada: hacia atrás', 2]]],
  ['Anillos', [[{ t: 'ring', n: 4 }, svgI('r4'), 'Ciclobutano'], [{ t: 'ring', n: 3 }, svgI('r3'), 'Ciclopropano'], [{ t: 'ring', n: 6, ar: 1 }, svgI('r6a'), 'Benceno'], [{ t: 'ring', n: 6 }, svgI('r6'), 'Ciclohexano'], [{ t: 'ring', n: 5 }, svgI('r5'), 'Ciclopentano'], [{ t: 'ring', n: 6, ar: 1, ci: 1 }, svgI('r6c'), 'Benceno con círculo']]],
  ['Anillos grandes', [[{ t: 'ring', n: 7 }, svgI('r7'), 'Cicloheptano'], [{ t: 'ring', n: 8 }, svgI('r8'), 'Ciclooctano']]],
  ['Tabla', [['tabla', svgI('tabla'), 'Tabla periódica (F7)']]],
  ['Átomos', ['C', 'H', 'N', 'O', 'F', 'Na', 'Si', 'P', 'S', 'Cl', 'K', 'Br'].map(e => [{ t: 'el', el: e }, e, 'Átomo de ' + e])],
  ['Aldehído', [[{ t: 'el', el: 'CHO' }, 'CHO', 'Grupo CHO']]],
  ['Radicales', [['t-Bu', 'terc-butilo'], ['i-Pr', 'isopropilo'], ['COCH3', 'acetilo']].map(([t, n]) => [{ t: 'rad2', smi: RADL.find(r => r.txt === t).smi, nom: n }, subs(t), 'Radical ' + n])],
  ['Ácido', [[{ t: 'el', el: 'COOH' }, 'COOH', 'Grupo COOH']]],
  ['Benzoílo', [[{ t: 'rad2', smi: RADL.find(r => r.txt === 'COPh').smi, nom: 'benzoílo' }, 'COPh', 'Radical benzoílo']]],
  ['Nitro', [[{ t: 'el', el: 'NO2' }, 'NO<sub>2</sub>', 'Grupo NO2']]],
  ['Grupos', [[{ t: 'el', el: 'C', ver: 1 }, 'CH<sub>3</sub>', 'Carbono con sus hidrógenos escritos'], ...['OCH3', 'CONH2', 'CN', 'SO3H', 'C2H5', 'C6H5', 'R', 'X'].map(e => [{ t: 'el', el: e }, e.replace(/\d/g, '<sub>$&</sub>'), 'Grupo ' + e])]],
  ['Electrones y carga', [[{ t: 'q', d: 1 }, svgI('qm'), 'Carga positiva'], [{ t: 'q', d: -1 }, svgI('qn'), 'Carga negativa'], [{ t: 'rad' }, svgI('rad'), 'Electrón desapareado (radical)'], [{ t: 'qr', d: 1 }, svgI('qmr'), 'Ion radical positivo'], [{ t: 'qr', d: -1 }, svgI('qnr'), 'Ion radical negativo']]],
  ['Par libre', [[{ t: 'lp' }, svgI('lp'), 'Par de electrones libres']]],
  ['Átomo cualquiera', [[{ t: 'el', el: 'A' }, 'A', 'Cualquier átomo'], [{ t: 'el', el: 'Q' }, 'Q', 'Cualquier átomo menos C e H'], [{ t: 'h0' }, 'H0', 'Átomo sin hidrógenos'], [{ t: 'lis' }, 'L', 'Uno de una lista'], [{ t: 'lis', no: 1 }, 'NL', 'Ninguno de una lista']]],
  ['Enlace cualquiera', [[{ t: 'enl', k: 'any' }, 'Cq', 'Cualquier enlace'], [{ t: 'enl', k: 'ar' }, 'Ar', 'Enlace aromático'], [{ t: 'enl', k: 'sd' }, 'S/D', 'Enlace simple o doble'], [{ t: 'enl', k: 'rn' }, 'An', 'Enlace de anillo'], [{ t: 'enl', k: 'ch' }, 'Cd', 'Enlace de cadena']]],
  ['Etiquetas', [[{ t: 'etq' }, svgI('etq'), 'Etiqueta del átomo'], [{ t: 'rn' }, 'R¹', 'Radical numerado']]],
  ['Propiedades del átomo', [[{ t: 'prop' }, svgI('propat'), 'Propiedades del átomo']]],
  ['Flechas', [[{ t: 'arrow', k: 'fwd' }, svgI('fwd'), 'Flecha de reacción'], [{ t: 'arrow', k: 'eq' }, svgI('eq'), 'Equilibrio'], [{ t: 'arrow', k: 'res' }, svgI('res'), 'Resonancia'], [{ t: 'arrow', k: 'retro' }, svgI('retro'), 'Retrosíntesis']]],
  ['Flechas de electrones', [[{ t: 'curve' }, svgI('c2'), 'Movimiento de un par de electrones'], [{ t: 'curve', k: 'half' }, svgI('c1'), 'Movimiento de un electrón']]],
  ['Más', [['mas', svgI('mas'), 'Signo más']]],
  ['Otros enlaces', [[{ t: 'bond', o: 1, st: 'ond' }, svgI('ond'), 'Enlace ondulado: orientación sin definir'], [{ t: 'bond', o: 2, st: 'cruz' }, svgI('cruz'), 'Doble enlace cruzado: E o Z sin definir'], [{ t: 'bond', o: 1, st: 'coord' }, svgI('coord'), 'Enlace coordinado: un átomo pone los dos electrones'], [{ t: 'bond', o: 1, st: 'part' }, svgI('part'), 'Enlace punteado: puente de hidrógeno o enlace parcial'], [{ t: 'pv' }, svgI('pv'), 'Posición variable: haz clic en un enlace del anillo']]],
  ['Configuración', [[{ t: 'rsx' }, svgI('rsx'), 'Cambiar R por S o E por Z: clic en el carbono o en el doble enlace']]],
  ['Deslocalizado', [[{ t: 'des' }, svgI('des'), 'Electrones deslocalizados: clic en el primer átomo y en el último, o en un anillo']]],
  ['Enlace al frente', [[{ t: 'alf' }, svgI('alf'), 'Enlace al frente: clic en un enlace que se cruza con otro']]],
  ['Mapa', [[{ t: 'map' }, svgI('map'), 'Seguir átomos en la reacción: clic en el reactivo y luego en el producto']]],
  ['Posición por enlace', [[{ t: 'pos', k: 'h' }, svgI('posh'), 'Poner horizontal: clic en el enlace'], [{ t: 'pos', k: 'v' }, svgI('posv'), 'Poner vertical: clic en el enlace'], [{ t: 'pos', k: 'f' }, svgI('posf'), 'Voltear sobre un enlace: clic en el enlace']]],
  ['Agregados', []],
  ['Tijeras', [[{ t: 'tij' }, svgI('tij'), 'Cortar un enlace y ver la masa de cada parte']]],
  ['Texto', [[{ t: 'text' }, '<b class="tt">T</b>', 'Texto o fórmula'], [{ t: 'text', num: 1 }, '1.', 'Enunciado numerado']]],
  ['Selección', [[{ t: 'sel' }, svgI('sel'), 'Seleccionar, mover y cambiar tamaño'], [{ t: 'sel', giro: 1 }, svgI('selg'), 'Seleccionar y girar: arrastra la figura'], [{ t: 'sel', nodo: 1 }, svgI('seln'), 'Editar nodos: arrastra un punto; los claros agregan otro'], [{ t: 'del' }, svgI('del'), 'Borrar']]],
  ['Líneas', [[{ t: 'line', pf: 1 }, svgI('lf'), 'Línea con flecha'], [{ t: 'line' }, svgI('lin'), 'Línea para responder'], [{ t: 'line', ds: 1 }, svgI('lr'), 'Línea de rayas'], [{ t: 'line', pf: 1, pi: 1 }, svgI('ld'), 'Línea con dos flechas']]],
  ['Arcos', [[{ t: 'arc', an: 90 }, svgI('a90'), 'Arco de 90°'],[{ t: 'arc', an: 120 }, svgI('a120'), 'Arco de 120°'],[{ t: 'arc', an: 180 }, svgI('a180'), 'Arco de 180°'],[{ t: 'arc', an: 240 }, svgI('a240'), 'Arco de 240°'],[{ t: 'arc', an: 270 }, svgI('a270'), 'Arco de 270°'],[{ t: 'arc', an: 90, pf: 1 }, svgI('a90f'), 'Arco de 90° con flecha'],[{ t: 'arc', an: 120, pf: 1 }, svgI('a120f'), 'Arco de 120° con flecha'],[{ t: 'arc', an: 180, pf: 1 }, svgI('a180f'), 'Arco de 180° con flecha'],[{ t: 'arc', an: 240, pf: 1 }, svgI('a240f'), 'Arco de 240° con flecha'],[{ t: 'arc', an: 270, pf: 1 }, svgI('a270f'), 'Arco de 270° con flecha']]],
  ['Curvas', [[{ t: 'poli', cu: 1 }, svgI('cu'), 'Curva: clic por punto, doble clic termina'], [{ t: 'poli', cu: 1, pf: 1 }, svgI('cuf'), 'Curva con flecha: clic por punto, doble clic termina'], [{ t: 'mano' }, svgI('mano'), 'Trazo a mano: mantén presionado y dibuja']]],
  ['Líneas quebradas', [[{ t: 'poli' }, svgI('pq'), 'Línea quebrada: clic por punto, doble clic termina'], [{ t: 'poli', pf: 1 }, svgI('pqf'), 'Línea quebrada con flecha: clic por punto, doble clic termina']]],
  ['Flechas gruesas', [[{ t: 'bloq' }, svgI('blo'), 'Flecha gruesa'], [{ t: 'bloq', k: 'doble' }, svgI('blod'), 'Flecha gruesa doble']]],
  ['Figuras', [[{ t: 'rect' }, svgI('rect'), 'Recuadro para responder (Mayús: cuadrado)'], [{ t: 'rect', k: 'red' }, svgI('rred'), 'Recuadro redondeado'], [{ t: 'rect', k: 'oval' }, svgI('oval'), 'Óvalo para resaltar (Mayús: círculo)'], [{ t: 'poli', ce: 1 }, svgI('pol'), 'Polígono: clic por punto, doble clic termina']]],
  ['Textos', [[{ t: 'text', caja: 1 }, svgI('txc'), 'Cuadro de texto: arrastra el ancho'], [{ t: 'text' }, '<b class="tt">T</b>', 'Texto o fórmula']]],
  ['Tabla de datos', [[{ t: 'tabla' }, svgI('tda'), 'Tabla con filas y columnas']]],
  ['Corchetes', [[{ t: 'corch' }, svgI('kc'), 'Corchetes'], [{ t: 'corch', bot: 'n' }, svgI('kn'), 'Corchetes con n: polímeros'], [{ t: 'corch', k: 'p' }, svgI('kp'), 'Paréntesis'], [{ t: 'corch', k: 'l' }, svgI('kl'), 'Llaves'], [{ t: 'corch', un: 1 }, svgI('kc1'), 'Un solo corchete'], [{ t: 'corch', un: 1, k: 'p' }, svgI('kp1'), 'Un solo paréntesis'], [{ t: 'corch', un: 1, k: 'l' }, svgI('kl1'), 'Una sola llave']]],
  ['Globos', [[{ t: 'globo' }, svgI('go'), 'Globo redondo'], [{ t: 'globo', k: 'rect' }, svgI('gr'), 'Globo rectangular'], [{ t: 'globo', k: 'lin' }, svgI('gl'), 'Nota con línea']]]
];
const boton = (a, b) => { const [, i, t] = TOOLS[a][1][b]; return `<button data-t="${a},${b}" title="${esc(t)}" aria-label="${esc(t)}">${i.startsWith('<svg') ? i : `<span>${i}</span>`}</button>`; };
const secc = n => { const a = TOOLS.findIndex(t => t[0] === n); return TOOLS[a][1].map((_, b) => boton(a, b)).join(''); };
$('#barra2').innerHTML = '<span class="me">' + barraEst() + '</span><span class="md">' + barra2D() + '</span><span class="mi">' + barraInf() + '</span>';
document.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; const [i, j] = b.dataset.t.split(',').map(Number), t = TOOLS[i][1][j][0]; if (t === 'tabla') tablaPeriodica(); else if (t === 'normal') { usar({ t: 'el', el: elAct }, 1); todo(); } else if (t === 'mas') { const c = unir(claves(P()).filter(k => sel.has(k)).map(k => caja(P(), k, 9))), n = nid(); P().o[n] = { t: 'text', s: '+', size: 22, x: c ? Math.min(c[2] + 20, W() - 60) : W() / 2, y: c ? (c[1] + c[3]) / 2 - 15 : 120 }; usar({ t: 'sel' }); sel = new Set(['o' + n]); hecho(); } else { usar(t); todo(); } });
montarEspacio(); montarAt(); montarGr(); montarDib(); montarInf();
let espera = null; // orden que aguarda a que se haga clic en una molécula
function usar(t, fijo) { espera = null; if (trazo) finTrazo(1); nodSel = null; if (esEl(t)) { elAct = t.el; if (!fijo && MODOS.includes(tool.t)) return; } else if (t.t === 'bond' || t.t === 'chain') elAct = 'C'; contA = contU = pendA = fanU = null; vueltaF = 0; if (['bond', 'el', 'ring', ...MODOS].includes(t.t)) ulDib = t; tool = t; if (t.t === 'ring' && t.ar) AT.bc = t.ci || 0; if (t.t !== 'sel' && t.t !== 'verc') sel.clear(); hov = null; }
function ayuda() { if (performance.now() - avT < 60 && $('#estado').classList.contains('toast')) return totalHoja(atomosSel().length); if (enInf() && !dd) { $('#estado').classList.remove('toast'); if (D.inf && infVisto) refrescaInf(); return; } let d = ''; for (const [, l] of TOOLS) for (const [t, , n] of l) if (JSON.stringify(t) === JSON.stringify(tool)) d = n; if (tool.t === 'verc') d = 'Elige con un recuadro o con clic los carbonos, y pulsa Mostrar u Ocultar. Esc termina.'; if (tool.t === 'prop') d = 'Haz clic en un átomo para cambiar su valencia, carga, isótopo o número'; if (tool.t === 'el' && !d) d = 'Átomo de ' + (nomEl(tool.el) || tool.el) + ': haz clic en la hoja'; if (esEl(tool)) d = `Dibujo con ${tool.el}: clic en la hoja o en un átomo lo agrega; clic en un enlace lo hace doble o triple.`; if (tool.t === 'cont') d = activo() === null ? `Dibujo continuo con ${elAct}: haz clic donde empieza, o en un átomo ya dibujado` : 'Cada clic agrega un átomo unido al anterior. Clic en otro átomo cierra el anillo. Esc o clic derecho termina.'; if (tool.t === 'chain') d = elAct === 'C' ? 'Arrastra para dibujar la cadena; la cuenta sale junto al puntero. Si eliges O o N a la izquierda, termina en ese átomo.' : `Arrastra: la cadena de carbonos termina en ${elAct}`; if (tool.giro && !enDib()) d = 'Arrastra la molécula para girarla, una esquina para agrandarla, o la cruz roja para mover el centro'; if (tool.g3) d = 'Arrastra la molécula hacia los lados o arriba y abajo para girarla en 3D. F9 la vuelve a dejar plana.'; if (tool.t === 'num') d = 'Haz clic en los átomos en orden: 1, 2, 3… Otro clic quita el número.'; if (tool.t === 'rad2') d = `${[...FUNP, ...FUNM].some(r => r.nombre === tool.nom) ? 'Grupo ' + tool.nom.toLowerCase() : 'Radical ' + tool.nom}: haz clic en un átomo para unirlo`; if (tool.t === 'ring' || tool.t === 'sis') d = `${d}: haz clic en un átomo, en un enlace o en la hoja. Tab lo cambia de lado o de unión.`; if (tool.obj) d = `${tool.nom}: haz clic en un espacio vacío de la hoja para ponerlo`; $('#estado').classList.remove('toast'); const at = atomosSel(), f = at.length ? formulaDe(P(), at) : null; $('#estado').textContent = f ? `${at.length} ${at.length > 1 ? 'átomos' : 'átomo'} · ${f.txt.replace(/[\^{}]/g, '')} · ${kg(f.masa)} g/mol` : tool.nodo || tool.giro || tool.g3 ? d : tool.t === 'sel' ? U.dib ? 'Arrastra para mover; usa los cuadritos para cambiar el tamaño. Doble clic: editar.' : 'Clic: toda la molécula. Segundo clic: un solo átomo o enlace. Doble clic: editar texto.' : d; totalHoja(at.length); }

// ===== Panel =====
function panelSel() {
  const p = P(), at = atomosSel(), ob = [...sel].filter(k => k[0] === 'o'); let h = '';
  if (!sel.size) {
    h = `<h3>Cómo se ven las moléculas</h3><label class="campo"><span>Carbonos</span><select id="pc"><option value="esq">Solo líneas (esqueleto)</option><option value="term">Líneas y CH₃ en las puntas</option><option value="todo">Todos: CH₃, CH₂, CH (semidesarrollada)</option></select></label>
    <label class="chk"><input type="checkbox" id="pa"${D.circulo ? ' checked' : ''}>Benceno con círculo</label><label class="chk"><input type="checkbox" id="ph"${D.horizontal ? ' checked' : ''}>Hoja horizontal</label>
    <h3>Crear desde SMILES</h3><div class="campo"><input id="ps" placeholder="Ejemplo: CCO" aria-label="Código SMILES"><button data-cmd="smiles">Dibujar</button></div><p class="nota">Selecciona una molécula para ver su fórmula, su masa molar y sus opciones.</p>`;
  } else {
    if (at.length) {
      const f = formulaDe(p, at), c = new Set(at), ent = componente(p, at).size === at.length, comps = []; const v = new Set(at); while (v.size) { const q = componente(p, [v.values().next().value]); comps.push(q); q.forEach(i => v.delete(i)); }
      let nom = null, smi = ''; if (ent && f) try { const r = aOCL(p, at), m = r.mol; if (!r.comod) { if (comps.length === 1) nom = nombreMol(m); smi = m.toIsomericSmiles(); } } catch { }
      const g = grafo(p), mal = at.filter(i => valencia(p.a[i], suma(g, i)).mal);
      h += `<h3>${at.length === 1 && !ent ? 'Átomo' : ent ? (comps.length > 1 ? comps.length + ' moléculas' : 'Molécula') : 'Fragmento'}</h3>`;
      if (mal.length) h += `<p class="aviso">Revisa los átomos marcados con un círculo punteado: ${[...new Set(mal.map(i => p.a[i].el))].join(', ')} tiene más enlaces de los que permite su carga.</p>`;
      h += f ? `<dl>${nom ? `<dt>Nombre</dt><dd id="nom">${esc(nom)}</dd>` : ''}<dt>Fórmula</dt><dd id="fml">${tramos(f.txt, true).map(t => t.m ? `<su${t.m > 0 ? 'p' : 'b'}>${esc(t.s)}</su${t.m > 0 ? 'p' : 'b'}>` : esc(t.s)).join('')}</dd><dt>Masa molar</dt><dd id="msa">${kg(f.masa)} g/mol</dd>${smi ? `<dt>SMILES</dt><dd id="smi">${esc(smi)}</dd>` : ''}</dl>` : `<p class="nota">Con R, X, A, Q, listas o etiquetas propias no se puede calcular la fórmula.</p>`;
      if (ent && f && !nom && comps.length === 1) h += `<p class="nota">Su nombre no está en el banco de moléculas; escríbelo con la herramienta Texto.</p>`;
      if (at.length === 1) { const a = p.a[at[0]]; h += `<label class="chk"><input type="checkbox" id="pn"${a.noH ? ' checked' : ''}>Sin hidrógenos automáticos</label>${a.el === 'C' ? `<label class="chk"><input type="checkbox" id="pv"${a.ver ? ' checked' : ''}>Escribir el carbono</label>` : ''}`; }
      if (at.length > 1) h += `<button class="kbtn" data-cmd="ketsel">Editar en Ketcher</button><button class="ancho" data-cmd="propiedades" style="margin-bottom:8px">Más propiedades</button><div class="dos"><button data-cmd="ordenar" title="Corrige ángulos y distancias">Ordenar dibujo</button><button data-cmd="hs">${at.some(i => p.a[i].el === 'H') ? 'Quitar los H' : 'Mostrar los H'}</button><button data-cmd="voltx">Voltear ↔</button><button data-cmd="volty">Voltear ↕</button><button data-cmd="girai">Girar 30° izq.</button><button data-cmd="girad">Girar 30° der.</button></div>`;
      if (f && ent && comps.length === 1) h += `<button class="ancho" data-cmd="rotular" style="margin-bottom:8px">Escribir ${nom ? 'nombre' : 'fórmula'} debajo</button>`;
    }
    if (ob.length === 1 && !at.length) { const o = item(p, ob[0]); if (o.t === 'fig') h += `<h3>${FIG[o.k].n}</h3>${FIG[o.k].i ? '<button class="ancho" data-cmd="edfig" style="margin-bottom:8px">Cambiar el líquido</button>' : ''}`; if (o.t === 'text') h += `<h3>Texto</h3><button class="ancho" data-cmd="edtexto" style="margin-bottom:8px">Editar texto</button>`; if (o.t === 'arrow') h += `<h3>Flecha</h3><label class="campo"><span>Encima (reactivos)</span><input id="ft" value="${esc(o.top || '')}" placeholder="H2SO4"></label><label class="campo"><span>Debajo (condiciones)</span><input id="fb" value="${esc(o.bot || '')}" placeholder="Δ"></label>`; if (o.t === 'curve') h += '<h3>Flecha curva</h3><p class="nota">Arrastra los tres puntos para darle forma.</p>'; }
    else if (!at.length && ob.length) h += `<h3>${ob.length} elementos</h3>`; if (ob.length && !at.length) h += panelEst(ob);
    const so = [...sel].every(k => item(p, k).sol); h += `<label class="chk"><input type="checkbox" id="pr"${so ? ' checked' : ''}>Es respuesta (en rojo; el alumno no la ve)</label><div class="dos" style="margin-top:8px"><button data-cmd="duplicar">Duplicar</button><button data-cmd="eliminar">Eliminar</button></div>`;
  }
  $('#t-sel').innerHTML = h; oyePanel(); const on = (q, f) => { const e = $(q); if (e) e.onchange = () => { f(e); hecho(); }; };
  if ($('#pc')) $('#pc').value = D.carbono;
  on('#pc', e => D.carbono = e.value); on('#pa', e => ponCirculo(e.checked)); on('#ph', e => { D.horizontal = e.checked; ajustar(); });
  on('#pn', e => e.checked ? p.a[at[0]].noH = 1 : delete p.a[at[0]].noH); on('#pv', e => { delete p.a[at[0]].oc; e.checked ? p.a[at[0]].ver = 1 : delete p.a[at[0]].ver; });
  on('#pr', e => { for (const k of sel) if (e.checked) item(p, k).sol = 1; else delete item(p, k).sol; if (e.checked && vista === 'alumno') sel.clear(); });
  for (const [q, k] of [['#ft', 'top'], ['#fb', 'bot']]) { const e = $(q); if (e) { const o = item(p, ob[0]); e.oninput = () => { if (e.value) o[k] = e.value; else delete o[k]; pintar(); }; e.onchange = () => setTimeout(() => { const id = document.activeElement?.id; hecho(); if (id) document.getElementById(id)?.focus(); }); } }
  const s = $('#ps'); if (s) s.onkeydown = e => { if (e.key === 'Enter') cmd.smiles(); };
}
const CATS = [...new Set(BANCO.map(b => b.cat))], norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
$('#t-banco').innerHTML = `<div class="campo"><input id="bq" type="search" placeholder="Buscar por nombre" aria-label="Buscar molécula"></div><div class="lista" id="bl"></div>`;
function listaBanco() { const q = norm($('#bq').value.trim()); let h = ''; for (const c of CATS) { const l = BANCO.filter(b => b.cat === c && (!q || norm(b.nombre + ' ' + b.cat).includes(q))); if (l.length) h += `<h3>${c}</h3>` + l.map(b => `<button data-m="${BANCO.indexOf(b)}">${esc(b.nombre)}</button>`).join(''); } $('#bl').innerHTML = h || '<p class="nota">No está en el banco. Dibújala con las herramientas o usa su código SMILES en la pestaña Dibujo.</p>'; }
$('#bq').oninput = listaBanco; $('#bl').onclick = e => { const b = e.target.closest('[data-m]'); if (b) { insertar(deSmiles(BANCO[b.dataset.m].smi)); avisar('Se agregó ' + BANCO[b.dataset.m].nombre); } }; listaBanco();
const TIPOS = { nombrar: 'Escribe el nombre de los siguientes compuestos.', dibujar: 'Dibuja la estructura de los siguientes compuestos.', formula: 'Determina la fórmula molecular y la masa molar de los siguientes compuestos.', grupo: 'Identifica la función química o el tipo de compuesto.' };
$('#t-ejer').innerHTML = `<h3>Generar un ejercicio</h3><label class="campo"><span>Tipo</span><select id="et"><option value="nombrar">Nombrar estructuras</option><option value="dibujar">Dibujar a partir del nombre</option><option value="formula">Fórmula molecular y masa molar</option><option value="grupo">Reconocer la función química</option></select></label>
<label class="campo"><span>Tema</span><select id="ec"><option value="">Orgánica variada</option>${TEMEJ}${CATS.map(c => `<option>${c}</option>`).join('')}</select></label><div id="eo" class="ejo" hidden></div>
<label class="campo"><span>Cantidad de compuestos</span><input id="en" type="number" min="1" max="24" value="6"></label><button class="pri ancho" data-cmd="generar">Agregar a la hoja</button><p class="nota" style="margin-top:8px">Se eligen al azar, con las respuestas en rojo. En la versión del alumno, las respuestas desaparecen.</p>
<h3>Versión que se ve e imprime</h3><div class="seg" role="group" aria-label="Versión"><button data-vista="profe">Con respuestas</button><button data-vista="alumno">Alumno</button></div><h3>Armar a mano</h3><div class="dos"><button data-cmd="encabezado">Encabezado</button><button data-cmd="enunciado">Enunciado</button></div><p class="nota">Los enunciados se numeran solos. Para ocultar algo al alumno, selecciónalo y marca «Es respuesta».</p>`;
$('#ec').onchange = () => opcEjer($('#eo'), $('#et'), $('#ec'), $('#en'));
function fondo(p) { const n = numeros(), c = unir(claves(p).map(k => caja(p, k, n.get(item(p, k))))); return c ? c[3] : 30; }
function sacaEjer(cat, n) { // compuestos al azar del tema
  if (cat === '*in') return ejerInorg(n); if (cat === '*ec') return ejerEcu(n); if (temaArm(cat)) return (cat === '*gr' ? ejerGrupos(n) : ejerRadic(n)).map(e => ({ ...e, f: segunTipo(e.f), arm: 1 }));
  let l = BANCO.filter(b => cat ? b.cat === cat : !['Inorgánicos', 'Aminoácidos', 'Biomoléculas y fármacos', 'Heterociclos'].includes(b.cat)); l = l.map(b => ({ b, f: deSmiles(b.smi) })).filter(e => e.f.at.length <= 16);
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l.slice(0, n);
}
const canEjer = v => Math.max(1, Math.min(24, Math.round(+v) || 6)), avEjer = (n, m, cat) => temaArm(cat) ? n ? `Ejercicio agregado con ${n} ${cat === '*ec' ? n > 1 ? 'ecuaciones' : 'ecuación' : n > 1 ? 'compuestos' : 'compuesto'}` : 'No salió ninguna molécula con esos grupos. Prueba otra dificultad' : n < m ? `Este tema solo tiene ${n} compuestos adecuados; se usaron todos` : 'Ejercicio agregado';
function celdaEjer(p, tipo, q0, k, x, y, cw, dh = 0, dt = 0) { // un compuesto con su letra, su espacio y su respuesta
  if (q0.tx) return celdaTx(p, tipo, q0, k, x, y, cw, dt); const { b, f } = q0;
  const T = o => { p.o[nid()] = { t: 'text', size: 13, ...o }; }, e = Math.min(1, (cw - 62) / (f.w || 1), (86 + dh) / (f.h || 1)); T({ s: String.fromCharCode(97 + k) + ')', x, y, b: 1 });
  const lin = (yy, x0 = x + 4) => p.o[nid()] = { t: 'line', x1: x0, y1: yy, x2: x + cw - 16, y2: yy };
  if (tipo === 'dibujar') { T({ s: b.nombre, x: x + 20, y, w: cw - 34 }); p.o[nid()] = { t: 'rect', x1: x + 4, y1: y + 38 + dt, x2: x + cw - 14, y2: y + 162 + dh + dt }; poner(p, f, x + cw / 2 - 5, y + 100 + dh / 2 + dt, { esc: e, sol: 1 }); return; }
  const ids = poner(p, f, x + cw / 2, y + 62 + dh / 2, { esc: e }); y += dh + dt; if (tipo === 'formula') { const q = formulaDe(p, ids); T({ s: 'Fórmula:', x: x + 4, y: y + 118, size: 12 }); lin(y + 134, x + 58); T({ s: q.txt, x: x + 64, y: y + 116, chem: 1, sol: 1 }); T({ s: 'M:', x: x + 4, y: y + 146, size: 12 }); lin(y + 162, x + 58); T({ s: kg(q.masa) + ' g/mol', x: x + 64, y: y + 144, sol: 1 }); }
  else { lin(y + 146); const s = tipo === 'grupo' ? b.grupo : b.nombre; T({ s, x: x + 6, y: y + 127 - 17 * (lineasEj(s, cw - 24) - 1), w: cw - 22, sol: 1 }); }
}
function generar() {
  const tipo = $('#et').value, cat = $('#ec').value, falta = faltaEjer(cat); if (falta) return avisar(falta); const pedidos = canEjer($('#en').value), l = sacaEjer(cat, pedidos), n = l.length; if (!n) return avisar(avEjer(n, pedidos, cat));
  const mx = 50, { cols, cw, dh, dt, alto } = planEjer(l, tipo, W() - 2 * mx, D.horizontal ? 4 : 3); let p = P(), y = fondo(p) + 22;
  const nueva = () => { D.pags.splice(++pag, 0, { a: {}, b: {}, o: {} }); p = P(); y = 50; };
  if (y + 34 + alto > H() - 30) nueva(); p.o[nid()] = { t: 'text', s: enunEjer(tipo, cat), x: mx, y, size: 14, num: 1 }; y += 34;
  l.forEach((q, k) => { const c = k % cols; if (k && !c) { y += alto; if (y + alto > H() - 24) nueva(); } celdaEjer(p, tipo, q, k, mx + c * cw, y, cw, dh, dt); });
  sel.clear(); usar({ t: 'sel' }); hecho(); avisar(avEjer(n, pedidos, cat));
}

// ===== Órdenes =====
const cmd = {
  nuevo() { cierraInf(); const f = () => { const doc = enInf(); archivo = null; cargar(nuevoDoc()); usar({ t: 'el', el: 'C' }, 1); todo(); if (doc) eligeDoc(); }; if (!D.inf && D.pags.every(p => !claves(p).length)) return f(); dialogo('<h2>¿Empezar una hoja nueva?</h2><p>Lo que no hayas guardado en un archivo se quitará de la pantalla. Puedes recuperarlo con Deshacer.</p><div class="pie"><button id="n0">Cancelar</button><button id="n1" class="pri">Empezar</button></div>'); $('#n0').onclick = () => dlg.close(); $('#n1').onclick = () => { dlg.close(); f(); }; },
  abrir() { $('#file').value = ''; $('#file').click(); }, guardar, deshacer() { cierraInf(); irA(hi - 1); }, rehacer() { cierraInf(); irA(hi + 1); }, copiarimg: copiarImagen,
  async png() { bajar(await png(), nomArch('.png')); }, svg() { bajar(new Blob([svgFuera().svg], { type: 'image/svg+xml' }), nomArch('.svg')); },
  mol() { const at = atomosSel(); if (!at.length) return mensaje('Selecciona una molécula', 'Con la herramienta Seleccionar, haz clic en la molécula que quieres exportar.'); const r = aOCL(P(), at); if (r.comod) return mensaje('No se puede exportar', 'Las moléculas con R, X, A, Q, listas o etiquetas propias no se pueden guardar como MOL.'); if (at.some(i => GRUPOS[P().a[i].el])) r.mol.inventCoordinates(); bajar(new Blob([r.mol.toMolfile()], { type: 'chemical/x-mdl-molfile' }), nomArch('.mol')); },
  docx: aWord, imprimir() { prepararImpresion(); window.print(); }, zmas() { zoom = Math.min(4, zoom * 1.2); todo(); }, zmenos() { zoom = Math.max(.3, zoom / 1.2); todo(); }, zfit() { ajustar(); todo(); },
  smiles() { const s = $('#ps').value.trim(); if (!s) return; try { const f = deSmiles(s); if (!f.at.length) throw 0; insertar(f); } catch { avisar('Ese código SMILES no es válido'); } },
  ordenar() { const r = ordenar(P(), atomosSel()); hecho(); if (r) avisar(r[1] > 1 ? `Forma ${r[0]} de ${r[1]}. Pulsa otra vez para ver otra` : r[1] ? 'Molécula ordenada' : 'Moléculas ordenadas. Pulsa otra vez para ver otra forma'); }, hs: mostrarH, voltx() { voltear(true); }, volty() { voltear(false); }, girai() { cmd.gira(-1); }, girad() { cmd.gira(1); }, gira(s) { const t = s * Math.PI / 6, c = Math.cos(t), n = Math.sin(t); transformar((x, y) => [x * c - y * n, x * n + y * c], s * 30); hecho(); },
  rotular() { const p = P(), at = atomosSel(), nom = nombreMol(aOCL(p, at).mol), s = nom || formulaDe(p, at).txt, c = unir(at.map(i => caja(p, 'a' + i))), n = nid(); p.o[n] = { t: 'text', s, size: 13, x: (c[0] + c[2]) / 2 - anchoT(tramos(s, !nom), 13) / 2, y: c[3] + 12, ...(nom ? {} : { chem: 1 }) }; hecho(); },
  edfig() { editarFig([...sel][0].slice(1)); }, edtexto() { editarTexto([...sel][0].slice(1)); }, duplicar() { const a = porta; copiar(); pegar(); porta = a; }, eliminar() { borrar(P(), sel); sel.clear(); hecho(); }, generar,
  enunciado() { const p = P(), y = fondo(p) + 22; editarTexto(null, { x: 50, y: Math.min(y, H() - 60), num: 1 }); },
  encabezado() { const p = P(), c = claves(p); if (Object.values(p.o).some(o => o.s === 'Práctica de Química' && o.size === 22)) return avisar('Esta hoja ya tiene encabezado'); if (c.length) { const t = unir(c.map(k => caja(p, k, 9)))[1]; if (t < 125) { const f = new Map(); for (const k of c) if (k[0] !== 'b') { const i = item(p, k); f.set(i, { ...i }); } mover(f, 0, 125 - t); } } const y0 = 36; p.o[nid()] = { t: 'text', s: 'Práctica de Química', size: 22, b: 1, x: W() / 2 - ancho('Práctica de Química', 22, true) / 2, y: y0 }; for (const [s, x, a] of [['Nombre:', 50, .62], ['Fecha:', W() * .66, 1]]) { p.o[nid()] = { t: 'text', s, size: 13, x, y: y0 + 46 }; p.o[nid()] = { t: 'line', x1: x + ancho(s, 13) + 6, y1: y0 + 62, x2: a === 1 ? W() - 50 : W() * a, y2: y0 + 62 }; } hecho(); if (fondo(p) > H()) avisar('El contenido se salió de la hoja; mueve una parte a otra hoja'); }
};
// ===== Ketcher =====
let marco = null, ketListo = false, ketPend = null, ketSel = null;
const kEstado = t => { $('#kete').hidden = !t; $('#kete').textContent = t || ''; };
async function inflar(id) { const b = Uint8Array.from(atob($(id).textContent.trim()), c => c.charCodeAt(0)); return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).blob(); }
async function abrirKetcher(mol, reemplaza, oculto) {
  if (!oculto) $('#ket').hidden = false; ketSel = reemplaza; ketPend = mol; $('[data-cmd=ketsi]').disabled = true; kEstado('Abriendo Ketcher…');
  if (marco) { if (ketListo) marco.contentWindow.postMessage({ pon: mol }, '*'); return; }
  try {
    marco = document.createElement('iframe'); marco.title = 'Ketcher'; const [js, css] = await Promise.all([inflar('#kjs'), inflar('#kcss')]); try { if (!localStorage.getItem('ketcher-language')) localStorage.setItem('ketcher-language', 'es'); } catch { }
    const u = URL.createObjectURL(new Blob([js], { type: 'text/javascript' })), c = URL.createObjectURL(new Blob([css], { type: 'text/css' }));
    marco.srcdoc = `<!DOCTYPE html><html lang="es" translate="no" class="notranslate"><head><meta charset="utf-8"><meta name="google" content="notranslate"><link rel="stylesheet" href="${c}"><style>html,body,#root{height:100%;margin:0}[data-testid=help-button],[data-testid=about-button]{display:none!important}</style></head><body><div id="root"></div><script src="${u}"><\/script></body></html>`; $('#ketm').append(marco);
  } catch (e) { marco?.remove(); marco = null; kEstado('No se pudo abrir Ketcher en este navegador. Usa Chrome o Edge actualizado.'); }
}
window.addEventListener('message', e => {
  if (!marco || e.source !== marco.contentWindow) return; const { kt, d } = e.data || {};
  if (kt === 'listo') { ketListo = true; marco.contentWindow.postMessage({ pon: ketPend }, '*'); }
  else if (kt === 'puesto') { kEstado(''); $('[data-cmd=ketsi]').disabled = false; }
  else if (kt === 'error') { kEstado(''); $('[data-cmd=ketsi]').disabled = false; mensaje('Ketcher no pudo pasar el dibujo', 'Deja solo moléculas en Ketcher. Las flechas y los textos se agregan después, en la hoja.'); }
  else if (kt === 'mol' && !$('#ket').hidden) {
    let f; try { f = deOCL(M.fromMolfile(d)); } catch { return mensaje('No se pudo leer el dibujo', 'Revisa la molécula en Ketcher e inténtalo de nuevo.'); }
    if (!f.at.length) return mensaje('Ketcher está vacío', 'Dibuja una molécula antes de ponerla en la hoja.');
    $('#ket').hidden = true; const p = P();
    if (ketSel) { const c = unir(ketSel.map(i => caja(p, 'a' + i))), so = ketSel.every(i => p.a[i].sol); borrar(p, ketSel.map(i => 'a' + i)); sel = new Set(selDe(poner(p, f, (c[0] + c[2]) / 2, (c[1] + c[3]) / 2, { sol: so }))); hecho(); } else insertar(f);
    ketSel = null;
  }
});
Object.assign(cmd, cmdEspacio, cmdEstr, cmdGr, cmdDibujo, cmdInf, cmdTx, {
  ketcher() { abrirKetcher('', null); }, ketno() { $('#ket').hidden = true; }, ketsi() { marco.contentWindow.postMessage({ dame: 1 }, '*'); },
  ketsel() { const p = P(), at = [...componente(p, atomosSel())], r = aOCL(p, at); if (r.comod) return mensaje('No se puede abrir en Ketcher', 'Quita antes R, X, Ar, A, Q, las listas y las etiquetas propias.'); if (at.some(i => GRUPOS[p.a[i].el])) r.mol.inventCoordinates(); abrirKetcher(r.mol.toMolfile(), at); if (at.some(i => p.a[i].lp)) avisar('Los pares de electrones se vuelven a poner en la hoja'); },
  acerca() { dialogo(`<img src="${LOGO}" alt="Quimalia" style="width:min(340px,100%)"><p>Editor de estructuras químicas y hojas de ejercicios. Funciona sin internet y tus hojas se quedan en tu computadora.</p><p>Desarrollado por</p><img src="${$('#nyxel').content.firstChild.src}" alt="Nyxel Studio" style="height:64px"><p class="nota" style="margin-top:16px">Incluye software libre: Ketcher, de EPAM Systems (licencia Apache 2.0), OpenChemLib JS (licencia BSD de 3 cláusulas) y los datos de los elementos de mendeleev (licencia MIT). Letra Inter (licencia SIL OFL 1.1).</p><details class="nota"><summary>Ver licencias</summary><pre style="white-space:pre-wrap;max-height:240px;overflow:auto;font-size:11px">${esc(LICENCIAS)}</pre></details><div class="pie"><button class="pri" id="ac0">Cerrar</button></div>`); $('#ac0').onclick = () => dlg.close(); }
});
document.addEventListener('click', e => {
  const c = e.target.closest('[data-cmd]'); if (c && !c.disabled) { cerrarMenus(); return cmd[c.dataset.cmd](); }
  const v = e.target.closest('[data-vista]'); if (v) { vista = v.dataset.vista; sel.clear(); todo(); } const t = e.target.closest('[data-tab]'); if (t) { verTab(t.dataset.tab); todo(); }
});
$('#file').onchange = e => e.target.files[0] && abrir(e.target.files[0]);
$('#titulo').onchange = e => { D.titulo = e.target.value.trim() || 'Hoja sin título'; e.target.value = D.titulo; hecho(); };
// Sin nada elegido: unas órdenes valen para todas las moléculas de la hoja; otras, para la única que hay o para la que se toque
const DETODAS = ['ordenar', 'hs', 'sinnum', 'nombrar', 'cadena', 'desplegar', 'cambiaBenceno'], DEUNA = ['propiedades', 'taut', 'ver3d', 'buscar', 'instante', 'mol', 'girai', 'girad', 'gira90', 'voltx', 'volty', 'agrandar', 'reducir'];
for (const c of [...DETODAS, ...DEUNA]) {
  const o = cmd[c], ap = () => sinSel() ? sinMol() : sinAt() && ![...sel].some(k => girable(item(P(), k))); APAGA[c] = ap; for (const m of MENUS) for (const x of m[1]) if (x && x[0] === c) x[3] = ap;
  cmd[c] = function (...a) {
    if (sel.size) return o.apply(cmd, a); const p = P(), ms = comps(p, Object.keys(p.a).filter(i => visible(p.a[i]))); if (!ms.length) return avisar('Dibuja primero una molécula');
    if (DETODAS.includes(c)) { sel = new Set(selDe(ms.flat())); o.apply(cmd, a); const t = $('#estado').textContent; if (!dlg.open) { sel.clear(); todo(); avisar(t); } return; }
    if (ms.length === 1) { usar({ t: 'sel' }); sel = new Set(selDe(ms[0])); todo(); return o.apply(cmd, a); }
    usar({ t: 'sel' }); espera = () => o.apply(cmd, a); todo(); avisar('Haz clic en la molécula que quieres');
  };
}
const st = $('#stage'); st.addEventListener('pointerdown', e => { if (ddv && !dd) return; abajo(e); }); st.addEventListener('pointermove', moverP); st.addEventListener('pointerup', arriba); st.addEventListener('pointercancel', () => { if (arrastre) { arrastre = null; if (hi >= 0) irA(hi); } });
let ulClic = { t: 0 }; // doble clic propio: al repintar la hoja el navegador no siempre lo avisa
st.addEventListener('pointerup', () => { if (espera && atomosSel().length) { const f = espera; espera = null; f(); } });
st.addEventListener('pointerup', e => { if (e.button || tool.t !== 'sel') return; const d = e.timeStamp - ulClic.t < 450 && Math.hypot(e.clientX - ulClic.x, e.clientY - ulClic.y) < 6; ulClic = d ? { t: 0 } : { t: e.timeStamp, x: e.clientX, y: e.clientY }; if (!d || !e.target.closest('#stage')) return; const k = tocar(...punto(e)); if (!k && dd) return void setTimeout(aEscribir, 0, e.clientX, e.clientY); if (k?.[0] === 'o') { const o = item(P(), k); if (o.t === 'text') setTimeout(editarTexto, 0, k.slice(1)); else if (o.t === 'fig') setTimeout(editarFig, 0, k.slice(1)); else if (o.t === 'arrow') { sel = new Set([k]); verTab('sel'); todo(); if ($('#ft')?.offsetParent) $('#ft').focus(); else setTimeout(pideCond, 0, k.slice(1)); } else if (o.t === 'curve') avisar('Arrastra los tres puntos para darle forma'); else if (NUEVAS.includes(o.t) && !tool.nodo) setTimeout(editaO, 0, k.slice(1), o); } else if (k && !tool.nodo) { sel = new Set(selMol(k)); abreEs(1); } });
st.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); zoom = Math.max(.3, Math.min(4, zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1))); todo(); }, { passive: false });
document.addEventListener('keydown', e => {
  if (dlg.open || !$('#ket').hidden || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !(e.target.type === 'range' && (e.key === 'Escape' || e.ctrlKey || e.metaKey))) return; const k = e.key.toLowerCase(), c = e.ctrlKey || e.metaKey, p = P();
  if (c) { const f = { z: () => e.shiftKey ? cmd.rehacer() : cmd.deshacer(), y: cmd.rehacer, s: () => e.shiftKey ? cmd.guardarcomo() : guardar(), o: cmd.abrir, p: cmd.imprimir, d: () => sel.size && cmd.duplicar(), c: cmd.copiar, x: () => { if (copiar()) cmd.eliminar(); }, v: () => pegar(), a: cmd.todosel, q: cmd.oiman, g: () => e.shiftKey ? cmd.ogrid() : sel.size > 1 && cmd.agrupar() }[k]; if (f) { e.preventDefault(); f(); } return; }
  const fn = { f4: 'opanel', f6: 'radicales', f7: 'periodica', f8: 'vermol', f9: 'ordenar', pageup: 'hant', pagedown: 'hsig' }[k] || (e.altKey && k === 'p' && 'propiedades'); if (fn) { e.preventDefault(); if (!APAGA[fn]?.()) cmd[fn](); return; }
  if (k === 'tab' && fanU && conFan() && !c) { e.preventDefault(); vueltaF += e.shiftKey ? 23 : 1; return pintar(); }
  if (k === 'escape' && PL.ver && PL.modo === 'flota' && PL.w > 620) return cerrarPL();
  if (k === 'escape' && ES.ver) return cierraEs();
  if (k === 'escape' && cierraCont()) return;
  if (k === 'escape') { arrastre = null; usar({ t: 'sel' }); sel.clear(); return todo(); }
  if (k === 'delete' || k === 'backspace') { e.preventDefault(); if (sel.size) cmd.eliminar(); else if (hov) { borrar(p, [hov]); hecho(); } return; }
  const fl = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k]; if (fl && sel.size) { e.preventDefault(); const n = e.shiftKey ? 10 : 2; mover(foto().f, fl[0] * n, fl[1] * n); return hecho(); }
  if (e.altKey || !hov) return; const it = item(p, hov); if (!it) return;
  if (hov[0] === 'a') { const el = { c: 'C', n: 'N', o: 'O', s: 'S', p: 'P', f: 'F', h: 'H', i: 'I', b: 'Br', l: 'Cl', r: 'R' }[k]; if (el) { it.el = el; delete it.ver; hecho(); } else if (k === '+' || k === '-') { it.q = (it.q || 0) + (k === '+' ? 1 : -1); if (!it.q) delete it.q; hecho(); } }
  else if (hov[0] === 'b' && '123'.includes(k)) { it.o = +k; it.st = ''; hecho(); }
});
st.addEventListener('pointerleave', () => { if (fanU) { fanU = null; pintar(); } });
window.addEventListener('beforeprint', prepararImpresion);
function verTab(t) { tab = t; if (innerWidth > 860 && !U.panel && t !== 'sel') { U.panel = 1; vistaU(); } }
function ajustar() { if (enInf()) { verTiras(); zoom = Math.max(.4, Math.min(1.15, ($('#ilz').clientWidth - 40) / PAPEL[D.inf?.papel || 'a4'][0])); return; } const w = $('#stage').clientWidth - 26; zoom = Math.max(.3, Math.min(1.6, w / W())); }
function letraBarra() { const p = P(), i = p.a && atomosSel().find(i => p.a[i]), f = i ? estilosDe(p)(i).f : D.est?.f; document.documentElement.style.setProperty('--mol', famL(f)); } // los átomos de la barra, con la letra de la molécula elegida o de la hoja
function todo() {
  BL = D.est?.l || 32;
  alInicio();
  ponCapa(); pintar(); panelSel(); letraBarra(); $$('[data-tab]').forEach(b => { const o = b.dataset.tab === tab; b.classList.toggle('on', o); b.setAttribute('aria-selected', o); $('#t-' + b.dataset.tab).hidden = !o; });
  $$('[data-t]').forEach(b => { const [i, j] = b.dataset.t.split(',').map(Number), o = elegido(TOOLS[i][1][j][0]); b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); });
  $$('[data-vista]').forEach(b => { b.classList.toggle('on', b.dataset.vista === vista); b.setAttribute('aria-pressed', b.dataset.vista === vista); });
  document.body.classList.toggle('nodo', !!tool.nodo); botones(); apagaU(); reglas(); acomodarPL(); marcaAt();
  $('#paginas').innerHTML = `<button data-cmd="hant" title="Hoja anterior (Re Pág)" aria-label="Hoja anterior"${pag ? '' : ' disabled'}>◀</button><button data-cmd="hren" title="Cambiar nombre de la hoja">${P().n ? esc(P().n) + ' · ' : 'Hoja '}${pag + 1}/${D.pags.length}</button><button data-cmd="hsig" title="Hoja siguiente (Av Pág)" aria-label="Hoja siguiente"${pag < D.pags.length - 1 ? '' : ' disabled'}>▶</button><button data-cmd="hnueva" title="Agregar hoja" aria-label="Agregar hoja">+</button>`; $('#farch').textContent = archivo?.name || nomArch('.quim'); $('#fmod').textContent = (hist[hi] === sGuard ? 'Sin cambios' : 'Modificado') + (vista === 'alumno' ? ' · Versión del alumno' : ''); ayuda(); pintaInf(); marcaEs();
}
try { const g = localStorage.getItem('quimitrazo'); if (g) D = sanear(JSON.parse(g)); } catch { }
$('#titulo').value = D.titulo; montarPL(); ajustar(); sGuard = D.pags.some(p => claves(p).length) ? '' : JSON.stringify(D); hecho(); window.addEventListener('resize', () => { if (innerWidth < 860) ajustar(); todo(); });
// Puente para el programa de Windows (ver docs/word.md): saca lo elegido como objeto editable y lo vuelve a abrir
window.quimalia = {
  sacar() { const q = tomaQ(); if (!claves(q).length) return null; const { svg, w, h } = svgFuera(); return { app: 'quimalia', v: 1, w, h, svg, doc: { ...nuevoDoc(), carbono: D.carbono, circulo: D.circulo, est: D.est, gc: D.gc, sig: D.sig, pags: [q] } }; },
  abrir(j) { if (j?.app !== 'quimalia' || !j.doc) throw new Error('No es un objeto de Quimalia'); const d = sanear(j.doc); U.dib = 0; vistaU(); archivo = null; cargar(d); }
};
if (innerWidth > 860 && localStorage.getItem('quimalia-estilo') === null) ventEs(1); // solo la primera vez
Promise.all(['Poppins', 'Angosta'].flatMap(f => ['400', '700'].map(w => document.fonts.load(w + ' 12px ' + f)))).then(() => todo()).catch(() => { });
paraTexto(cmd);
window.__ed = { EJ, EJG, ejerGrupos, ejerRadic, hazWord, ejerInorg, ejerEcu, REAC, letD, masaTx, planEjer, ponTipo, aTipo, estTipo, cadEst, ventEs, estHoja, AT, ALQ, FUNP, FUNO, FUNM, condensa, fragRad, ION, SISL, valencia, suma, grafo, ALQL, vistaAlq, fusiones, tautomeros, hacer3, aInchi, balancea, especies, smiPep, leePep, get trazo() { return trazo; }, contorno,  FIG, dibujaFig, M, deOCL, BANCO, get D() { return D; }, get sel() { return sel; }, P, aOCL, poner, deSmiles, formulaDe, nombreDe, nombreMol, nomSis, GRUPOS, AT, FNUM, ordenar, sanear, cargar, todo, prepararImpresion, RADL, ponerRad, estereo, U, textoCita, formatoRef, get pagsI() { return pagsI; }, revisa };
document.body.classList.remove('carga'); $('#cargando').remove(); // todo listo: se quita la pantalla de inicio
