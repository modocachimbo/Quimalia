// ===== Barra de átomos: comodines, tipos de enlace, etiquetas, propiedades y numeración =====
const ELBASE = ['C', 'H', 'N', 'O', 'F', 'Na', 'Si', 'P', 'S', 'Cl', 'K', 'Br'], ELMAS = ['I', 'B', 'Al', 'Mg', 'Ca', 'D'];
const ATX = [['A', 'Átomo cualquiera'], ['Cq', 'Tipo de enlace'], ['T', 'Texto'], ['etq', 'Etiqueta del átomo'], ['q', 'Carga y radicales'], ['lp', 'Par de electrones'], ['prop', 'Propiedades del átomo'], ['num', 'Numerar átomos']];
const AT = { oc: [], ex: [] }, FL = {}; // botones ocultos, elementos agregados y última opción usada de cada grupo
const FLY = { A: 'Átomo cualquiera', Cq: 'Enlace cualquiera', q: 'Electrones y carga', etq: 'Etiquetas' };
const leeAT = g => { if (!g) return; if (Array.isArray(g.ex)) AT.ex = g.ex.filter(e => SIM.includes(e) || ISO[e]).slice(0, 30); if (Array.isArray(g.oc)) AT.oc = g.oc.map(String).slice(0, 60); };
const secN = n => TOOLS.findIndex(t => t[0] === n), elsBarra = () => [...ELBASE, ...ELMAS, ...AT.ex], ESCONDE = ['K', 'Na', 'Si', 'Br', 'F', 'P', 'Cl', 'S', 'H', 'O', 'N'];
const etqs = () => { try { const g = JSON.parse(localStorage.getItem('quimalia-etiquetas') || '[]'); return Array.isArray(g) ? g.filter(x => typeof x === 'string').slice(0, 60) : []; } catch { return []; } };
let elVis = [], elMas = [];
function agregaEl(e) { if (elsBarra().includes(e) || !(SIM.includes(e) || ISO[e])) return; AT.ex.push(e); barraAt(); }
function barraAt() {
  const nav = $('#atomos'), cel = innerWidth <= 860, S = TOOLS[secN('Átomos')][1], ve = k => !AT.oc.includes(k); S.length = 0; for (const e of elsBarra()) S.push([{ t: 'el', el: e }, e, 'Átomo de ' + (nomEl(e) || e).toLowerCase()]);
  const conv = (k, i = FL[k] || 0) => ve(k) ? `<span class="conv" data-fly="${k}">${boton(secN(FLY[k]), i)}<i></i></span>` : '';
  elVis = ELBASE.filter(ve); const extras = [...ELMAS, ...AT.ex].filter(e => AT.oc.includes('+' + e)); elVis.push(...extras);
  if (!cel) { const fijos = 2 + ATX.filter(x => ve(x[0])).length, caben = Math.max(4, Math.floor((nav.clientHeight - 46) / 21.500) - fijos + 1); for (const e of [...extras].reverse().concat(ESCONDE)) if (elVis.length > caben) elVis = elVis.filter(x => x !== e); }
  elMas = elsBarra().filter(e => !elVis.includes(e));
  const el = e => boton(secN('Átomos'), elsBarra().indexOf(e));
  nav.innerHTML = secc('Tabla') + '<hr>' + conv('A') + conv('Cq') + elVis.map(el).join('') + `<button data-fly="mas" class="mas" title="Más átomos y botones" aria-label="Más átomos y botones">${svgM('<path d="m6 6 6 5 6-5M6 13l6 5 6-5"/>', 17)}</button><hr>` + (ve('T') ? boton(secN('Texto'), 0) : '') + conv('etq') + conv('q') + (ve('lp') ? boton(secN('Par libre'), 0) : '') + (ve('prop') ? boton(secN('Propiedades del átomo'), 0) : '') + (ve('num') ? acciones(['numerar']) : '');
  nav.querySelectorAll('[title^="Átomo de"]').forEach(b => { b.classList.add('at'); if ('CHNO'.includes(b.textContent)) b.classList.add('prin'); }); marcaAt();
}
function marcaAt() { $('#atomos .mas')?.classList.toggle('on', (tool.t === 'el' && elMas.includes(tool.el)) || (MODOS.includes(tool.t) && elMas.includes(elAct))); }
function cierraFly() { const v = $('#volante'); if (v) v.hidden = true; }
function abreFly(k, de) {
  const v = $('#volante'), r = de.getBoundingClientRect(); v.className = k === 'mas' ? 'gmas' : 'g' + k; v.dataset.k = k;
  v.innerHTML = k === 'mas' ? `<div class="gels">${elMas.map(e => boton(secN('Átomos'), elsBarra().indexOf(e))).join('')}</div><button class="txt" data-cmd="tabla">Buscar en la tabla periódica</button><button class="txt" data-cmd="botonesat">Elegir qué botones se ven</button>` : TOOLS[secN(FLY[k])][1].map(([, , t], i) => boton(secN(FLY[k]), i).replace('</button>', `<em>${esc(t.split(':')[0])}</em></button>`)).join('');
  v.hidden = false; $$('#volante [data-t]').forEach(b => { const [i, j] = b.dataset.t.split(',').map(Number); b.classList.toggle('on', elegido(TOOLS[i][1][j][0])); });
  const w = v.offsetWidth, h = v.offsetHeight; if (innerWidth <= 860) { v.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left)) + 'px'; v.style.top = Math.max(6, r.top - h - 6) + 'px'; } else if (de.closest('.barra')) { v.style.left = Math.min(innerWidth - w - 6, r.left) + 'px'; v.style.top = r.bottom + 5 + 'px'; } else { v.style.left = r.right + 5 + 'px'; v.style.top = Math.max(6, Math.min(innerHeight - h - 6, r.top - 5)) + 'px'; }
}
function montarAt() {
  const v = document.createElement('div'); v.id = 'volante'; v.hidden = true; document.body.append(v); try { leeAT(JSON.parse(localStorage.getItem('quimalia-espacio'))?.at); } catch { } barraAt();
  document.addEventListener('pointerdown', e => { if (!e.target.closest('#volante,[data-fly]')) cierraFly(); });
  document.addEventListener('click', e => { // corre después del manejador general, que ya eligió la herramienta
    const f = e.target.closest('.tira [data-fly],.barra .me [data-fly]'); if (f) { const k = f.dataset.fly, ab = !v.hidden && v.dataset.k === k; return ab ? cierraFly() : abreFly(k, f); }
    if (!e.target.closest('#volante button')) return; const t = e.target.closest('[data-t]'); if (t && FLY[v.dataset.k]) { FL[v.dataset.k] = +t.dataset.t.split(',')[1]; barraAt(); barraDib(); $('#barra2 .me').innerHTML = barraEst(); } cierraFly(); todo();
  });
  addEventListener('resize', barraAt); addEventListener('keydown', e => { if (e.key === 'Escape') cierraFly(); });
}
function botonesAt() {
  const f = (k, n, on) => `<label class="chk"><input type="checkbox" value="${esc(k)}"${on ? ' checked' : ''}>${n}</label>`, nm = e => `<b>${e}</b> ${esc(nomEl(e) || '')}`;
  dialogo(`<h2>Botones de la barra de átomos</h2><h3>Átomos</h3><div class="ebot">${ELBASE.map(e => f(e, nm(e), !AT.oc.includes(e))).join('')}${[...ELMAS, ...AT.ex].map(e => f('+' + e, nm(e), AT.oc.includes('+' + e))).join('')}</div><h3>Herramientas</h3><div class="ebot">${ATX.map(([k, n]) => f(k, n, !AT.oc.includes(k))).join('')}</div><p class="nota">Lo que ocultes sigue en «Más átomos». Para que se quede así, usa Opciones, «Guardar mi espacio de trabajo».</p><div class="pie"><button id="bi">Como al inicio</button><button id="bn">Cancelar</button><button id="bs" class="pri">Aceptar</button></div>`, 'ancho2');
  $('#bn').onclick = () => dlg.close(); $('#bi').onclick = () => { AT.oc = []; AT.ex = []; dlg.close(); barraAt(); todo(); }; $('#bs').onclick = () => { AT.oc = [...dlg.querySelectorAll('.ebot input')].filter(c => c.value[0] === '+' ? c.checked : !c.checked).map(c => c.value); dlg.close(); barraAt(); todo(); };
}
// --- acciones al hacer clic en la hoja ---
const limpiaAt = a => { for (const k of ['ver', 'noH', 'h0', 'lis', 'no', 'et', 'ec', 'iso', 'val', 'rn', 'ri']) delete a[k]; return a; };
function clicAt(A, p, k, i) { // devuelve true si ya terminó (abre un diálogo)
  const at = k?.[0] === 'a' ? p.a[i] : null, m = A.modo;
  if (m === 'enl') { if (k?.[0] !== 'b') return avisar('Haz clic en un enlace'), false; const b = p.b[i]; if (b.cq === tool.k) delete b.cq; else { b.cq = tool.k; b.st = ''; } return false; }
  if (m === 'lis') { if (k?.[0] === 'b') return avisar('Haz clic en un átomo o en un espacio vacío'), false; setTimeout(pideLista, 0, i, A.x, A.y, tool.no); return true; }
  if (m === 'etq') { if (k?.[0] === 'b') return avisar('Haz clic en un átomo o en un espacio vacío'), false; setTimeout(pideEtiqueta, 0, i, A.x, A.y); return true; }
  if (m === 'rn') { if (k?.[0] === 'b') return avisar('Haz clic en un átomo o en un espacio vacío'), false; const n = Math.max(0, ...Object.values(p.a).map(a => a.rn || 0)) + 1, a = at || p.a[nuevoAtomo(p, A.x, A.y, 'R')]; limpiaAt(a).el = 'R'; for (const f of ['q', 'lp', 'rad']) delete a[f]; a.rn = n; return false; }
  if (!at) return avisar('Haz clic sobre un átomo'), false;
  if (m === 'h0') { if (grupo(at)) avisar('Solo sirve en átomos'); else if (at.h0) delete at.h0; else at.h0 = 1; return false; }
  if (m === 'qr') { if (at.q === tool.d && at.rad === 1) { delete at.q; delete at.rad; delete at.ri; } else { at.q = tool.d; at.rad = 1; at.ri = 1; } return false; }
  if (m === 'prop') { if (tool.v) { ponProps(at, tool.v); return false; } if (grupo(at)) return avisar('Este símbolo no tiene propiedades de átomo'), false; setTimeout(pideProps, 0, i); return true; }
}
function pideLista(i, x, y, no) {
  const a = i ? P().a[i] : null; dialogo(`<h2>${no ? 'Átomo que NO es ninguno de estos' : 'Átomo que puede ser cualquiera de estos'}</h2><label class="campo"><span>Símbolos separados por comas</span><input id="li" value="${esc(a?.el === 'L' ? a.lis : '')}" placeholder="N, O, S" autocomplete="off"></label><p class="aviso" id="le" hidden></p><div class="pie"><button id="ln">Cancelar</button><button id="ls" class="pri">Aceptar</button></div>`);
  const t = $('#li'); t.focus(); $('#ln').onclick = () => dlg.close(); const ok = () => { const s = t.value.split(/[\s,;]+/).filter(Boolean).map(z => z[0].toUpperCase() + z.slice(1).toLowerCase()), mal = s.filter(z => !SIM.includes(z) || z === 'H'); if (!s.length || mal.length) { $('#le').hidden = false; $('#le').textContent = s.length ? (mal.includes('H') ? 'El hidrógeno no se puede usar aquí.' : `${mal.join(', ')} no es un símbolo de elemento.`) : 'Escribe al menos un símbolo.'; return; } dlg.close(); const q = a || P().a[nuevoAtomo(P(), x, y, 'L')]; limpiaAt(q).el = 'L'; for (const f of ['q', 'lp', 'rad']) delete q[f]; q.lis = [...new Set(s)].join(','); if (no) q.no = 1; hecho(); }; $('#ls').onclick = ok; t.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } };
}
function pideEtiqueta(i, x, y) {
  const a = i ? P().a[i] : null, base = Object.keys(GRUPOS).filter(g => GRUPOS[g].smi), ini = a ? (a.el === 'Et' ? a.et : GRUPOS[a.el]?.smi ? a.el : '') : '';
  dialogo(`<h2>Etiqueta del átomo</h2><input id="ei" value="${esc(ini)}" placeholder="Ejemplo: OTs, (CH2)3Ph" aria-label="Etiqueta" autocomplete="off" maxlength="40"><div class="esim">${['α', 'β', 'γ', 'Δ', '′', '·', '^{+}', '^{-}'].map(c => `<button type="button" data-ins="${c}">${c.replace(/[\^{}]/g, '').replace('-', '−')}</button>`).join('')}</div><div id="ep" class="plvis"></div><div id="el" role="listbox" aria-label="Etiquetas conocidas"></div><label class="chk"><input type="checkbox" id="ef"${a?.el === 'Et' && !a.ec ? '' : ' checked'}>Escribir los números como subíndices</label><p class="nota">Las de la lista cuentan en la fórmula y la masa. Las que inventes solo se escriben.</p><div class="pie"><button id="eg">Guardar en la lista</button><button id="en">Cancelar</button><button id="es" class="pri">Poner</button></div>`, 'etq');
  const t = $('#ei'), pinta = () => { const q = t.value.trim().toLowerCase(), mias = etqs(); $('#el').innerHTML = [...mias.map(s => [s, 1]), ...base.map(s => [s, 0])].filter(([s]) => !q || s.toLowerCase().includes(q)).map(([s, m]) => `<button type="button" data-e="${esc(s)}"${m ? ' class="mia"' : ''}>${tramos(s, true).map(u => u.m ? `<su${u.m > 0 ? 'p' : 'b'}>${esc(u.s)}</su${u.m > 0 ? 'p' : 'b'}>` : esc(u.s)).join('')}</button>`).join('') || '<span class="nota">No está en la lista; igual la puedes poner.</span>'; const tr = tramos(t.value.trim() || ' ', $('#ef').checked), w = anchoT(tr, 20) + 20; $('#ep').innerHTML = `<svg viewBox="0 0 ${Math.max(60, w)} 34">${svgT(tr, Math.max(60, w) / 2, 23, 20, { anchor: 'middle' })}</svg>`; $('#eg').disabled = !t.value.trim() || mias.includes(t.value.trim()) || base.includes(t.value.trim()); };
  const ok = () => { const s = t.value.trim(); if (!s) return; dlg.close(); const q = a || P().a[nuevoAtomo(P(), x, y, 'Et')]; limpiaAt(q); for (const f of ['q', 'lp', 'rad']) delete q[f]; if (base.includes(s) && $('#ef').checked) q.el = s; else { q.el = 'Et'; q.et = s; if ($('#ef').checked) q.ec = 1; } hecho(); };
  t.oninput = pinta; $('#ef').onchange = pinta; $('#en').onclick = () => dlg.close(); $('#es').onclick = ok; t.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } };
  $('#el').onclick = e => { const b = e.target.closest('[data-e]'); if (b) { t.value = b.dataset.e; pinta(); t.focus(); } }; $('#el').ondblclick = e => { if (e.target.closest('[data-e]')) ok(); }; dlg.querySelectorAll('[data-ins]').forEach(b => b.onclick = () => { t.setRangeText(b.dataset.ins, t.selectionStart, t.selectionEnd, 'end'); t.focus(); pinta(); });
  $('#eg').onclick = () => { try { localStorage.setItem('quimalia-etiquetas', JSON.stringify([t.value.trim(), ...etqs()].slice(0, 60))); } catch { } pinta(); }; pinta(); t.focus(); t.select();
}
function ponProps(a, v) {
  if (grupo(a)) return avisar('Este símbolo no tiene propiedades de átomo'); const s = (k, x) => { if (x === undefined || x === null || x === '') delete a[k]; else a[k] = x; };
  s('val', v.val); s('q', v.q || undefined); if (v.iso === undefined || !v.el || v.el === a.el) s('iso', ISO[a.el] ? undefined : v.iso); s('nt', v.nt); if (v.nt === undefined) for (const k of ['n', 'np', 'ns', 'nf']) delete a[k];
}
function pideProps(i) {
  const a = P().a[i], e = EL[a.el], op = (l, x) => l.map(([k, n]) => `<option value="${k}"${String(x ?? '') === String(k) ? ' selected' : ''}>${n}</option>`).join(''), isos = e ? [...new Set([...e.iso.map(q => q[0]), ...({ H: [2, 3], C: [11, 14], N: [13], O: [15], F: [18], P: [32], S: [35], I: [131], Co: [60], U: [235, 238] }[a.el] || []), ...(a.iso ? [a.iso] : [])])].sort((x, y) => x - y) : [];
  dialogo(`<h2>Propiedades del átomo: ${esc((nomEl(a.el) || a.el).toLowerCase())}</h2><div class="dos"><label class="campo"><span>Valencia</span><select id="pv1">${op([['', 'Automática'], ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(n => [n, n])], a.val)}</select></label><label class="campo"><span>Carga</span><select id="pq">${op([4, 3, 2, 1, 0, -1, -2, -3, -4].map(n => [n || '', n ? (n > 0 ? '+' : '−') + Math.abs(n) : 'Sin carga']), a.q)}</select></label><label class="campo"><span>Isótopo</span><select id="pi"${ISO[a.el] ? ' disabled' : ''}>${op([['', 'Natural'], ...isos.map(n => [n, `${a.el}-${n}`])], a.iso)}</select></label><label class="campo"><span>Número o marca</span><input id="pm" maxlength="8" value="${esc(numTxt(a))}" placeholder="1, C2, α"></label></div><label class="chk"><input type="checkbox" id="pr">Aplicar lo mismo a otros átomos con un clic</label><div class="pie"><button id="pn0">Cancelar</button><button id="pn1" class="pri">Aceptar</button></div>`);
  $('#pn0').onclick = () => dlg.close(); $('#pn1').onclick = () => { const v = q => $(q).value, n = q => v(q) === '' ? undefined : +v(q), m = v('#pm').trim(), r = { val: n('#pv1'), q: n('#pq'), iso: n('#pi'), nt: m || undefined, el: a.el }, rep = $('#pr').checked; dlg.close(); if (m === numTxt(a) && !a.nt) { const g = { n: a.n, np: a.np, ns: a.ns, nf: a.nf }; ponProps(a, { ...r, nt: undefined }); for (const k in g) if (g[k] !== undefined) a[k] = g[k]; } else ponProps(a, r); if (rep) { usar({ t: 'prop', v: r }); avisar('Haz clic en los átomos que quieras cambiar igual'); } hecho(); };
}
function pideNumeros() {
  dialogo(`<h2>Numerar átomos</h2><div class="tres"><label class="campo"><span>Texto antes</span><input id="na" maxlength="4" value="${esc(NUM.np)}" placeholder="C"></label><label class="campo"><span>Número</span><select id="nf">${FNUM.map((f, i) => `<option value="${i}"${i === NUM.nf ? ' selected' : ''}>${[1, 2, 3].map(f).join(', ')}…</option>`).join('')}</select></label><label class="campo"><span>Texto después</span><input id="nd" maxlength="4" value="${esc(NUM.ns)}" placeholder="′"></label></div><label class="campo"><span>Empezar en</span><input id="ne" type="number" min="1" max="999" value="${NUM.ini}"></label><p class="nota" id="nv"></p><div class="pie"><button id="nn">Cancelar</button><button id="ny" class="pri">Aceptar</button></div>`);
  const lee = () => ({ np: $('#na').value.trim(), ns: $('#nd').value.trim(), nf: +$('#nf').value, ini: Math.max(1, Math.min(999, Math.round(+$('#ne').value) || 1)) }), pinta = () => { const v = lee(); $('#nv').textContent = 'Quedará así: ' + [0, 1, 2].map(k => v.np + FNUM[v.nf](v.ini + k) + v.ns).join(', ') + '. Haz clic en los átomos en orden; otro clic quita el número.'; };
  dlg.oninput = pinta; pinta(); const ok = () => { Object.assign(NUM, lee()); dlg.oninput = null; dlg.close(); usar({ t: 'num' }); todo(); }; $('#nn').onclick = () => { dlg.oninput = null; dlg.close(); }; $('#ny').onclick = ok; dlg.querySelectorAll('input').forEach(t => t.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }); $('#ny').focus();
}
