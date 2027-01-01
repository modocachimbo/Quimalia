// ===== Documento: color, alineación, buscar y reemplazar, y editar desde el menú =====
const COTX = { '#000000': 'Negro', '#c22f1c': 'Rojo', '#3730a3': 'Índigo', '#1d4ed8': 'Azul', '#166534': 'Verde', '#be185d': 'Rosado', '#b45309': 'Naranja', '#64748b': 'Gris' };
function flota(b, h, fn) { // ventanita bajo un botón de la barra
  const v = $('#flota'), m = v?.dataset.de === b.dataset.cmd; v?.remove(); if (m) return; const d = document.createElement('div'); d.id = 'flota'; d.dataset.de = b.dataset.cmd; d.innerHTML = h; document.body.append(d); const r = b.getBoundingClientRect(); d.style.left = Math.max(6, Math.min(innerWidth - d.offsetWidth - 6, r.left)) + 'px'; d.style.top = r.bottom + 4 + 'px';
  d.onmousedown = e => { if (e.target.tagName !== 'INPUT') e.preventDefault(); }; d.onclick = e => { const q = e.target.closest('button'); if (q) { d.remove(); fn(q); } };
}
addEventListener('mousedown', e => { if (!e.target.closest?.('#flota,[data-cmd=icol],[data-cmd=iali]')) $('#flota')?.remove(); }); addEventListener('keydown', e => { if (e.key === 'Escape') $('#flota')?.remove(); });
const colTx = c => { daSel(); if (getSelection().isCollapsed) return avisar('Elige primero el texto que quieres pintar'); document.execCommand('foreColor', false, c); cambioInf(1); };
const ALI = { '': ['A la izquierda', 'M4 6h16M4 10h10M4 14h16M4 18h10'], c: ['Al centro', 'M4 6h16M7 10h10M4 14h16M7 18h10'], d: ['A la derecha', 'M4 6h16M10 10h10M4 14h16M10 18h10'], j: ['Justificado', 'M4 6h16M4 10h16M4 14h16M4 18h16'] }, aliDe = b => ['c', 'd', 'j'].find(k => b?.classList?.contains('al-' + k)) || '';
function alineaTx(k) { daSel(); const r = getSelection().getRangeAt(0), l = [...ied().children].filter(b => r.intersectsNode(b) && /^(P|H[1-3]|UL|OL)$/.test(b.tagName)); if (!l.length) return avisar('Pon el cursor en un párrafo'); for (const b of l) { b.classList.remove('al-c', 'al-d', 'al-j'); if (k) b.classList.add('al-' + k); } cambioInf(1); }
// letra del texto: una de la lista o una de la PC (pc:Nombre)
const letD = (k = I().letra, t = I().tz) => { const b = Object.hasOwn(LETRA, k) ? LETRA[k] : null, n = b ? b[0].replace(/ \d+$/, '') : k.slice(3); return [n, b ? b[1] : `'${n}',Arial,sans-serif`, t || b?.[2] || 11]; };
const sanLet = k => Object.hasOwn(LETRA, k) ? k : typeof k === 'string' && k.startsWith('pc:') && nomLetra(k.slice(3)) ? 'pc:' + nomLetra(k.slice(3)) : null;

// --- buscar y reemplazar ---
let busQ = [], busI = -1; const llano = s => [...s].map(c => { const n = norm(c); return n.length === c.length ? n : c; }).join('');
function busca(t) {
  busQ = []; const q = llano(t); if (!q) return; for (const b of ied().children) {
    if (/^(FIGURE|HEADER)$/.test(b.tagName)) continue; for (const z of /^[UO]L$/.test(b.tagName) ? b.children : [b]) { const ns = [], w = document.createTreeWalker(z, 4); let n, s = ''; while ((n = w.nextNode())) { if (n.parentElement.closest('[contenteditable=false]')) { s += '\u0001'; continue; } ns.push([n, s.length]); s += n.data; }
      const l = llano(s); for (let i = l.indexOf(q); i >= 0; i = l.indexOf(q, i + q.length)) { const en = (p, f) => ns.find(([m, o]) => f ? p > o && p <= o + m.length : p >= o && p < o + m.length), a = en(i), e = en(i + q.length, 1); if (a && e) { const r = document.createRange(); r.setStart(a[0], i - a[1]); r.setEnd(e[0], i + q.length - e[1]); busQ.push(r); } } } }
}
function pintaBus() { const c = $('#ibn'); if (c) c.textContent = $('#ibq').value ? busQ.length ? `${busI + 1} de ${busQ.length}` : 'No está' : ''; for (const b of $$('#ibusca [data-bu]:not([data-bu=x])')) b.disabled = !busQ.length; if (window.Highlight && CSS.highlights) { busQ.length && $('#ibusca') ? (CSS.highlights.set('bus', new Highlight(...busQ)), CSS.highlights.set('busi', new Highlight(...busQ.slice(busI, busI + 1)))) : (CSS.highlights.delete('bus'), CSS.highlights.delete('busi')); } }
function vaBus(d) { if (!busQ.length) { busI = -1; return pintaBus(); } busI = (busI + d + busQ.length) % busQ.length; const r = busQ[busI], c = $('#ilz').getBoundingClientRect(), q = r.getBoundingClientRect(); if (q.top < c.top + 70 || q.bottom > c.bottom - 20) $('#ilz').scrollBy(0, q.top - c.top - c.height / 3); pintaBus(); }
function cambiaBus(todos) {
  const t = $('#ibr').value, l = todos ? busQ : busQ.slice(busI, busI + 1), n = l.length, i = busI; if (!n) return; for (const r of [...l].reverse()) { const a = r.startContainer, o = r.startOffset; r.deleteContents(); a.insertData(o, t); } cambioInf(1); busca($('#ibq').value); busI = todos ? -1 : Math.min(i, busQ.length) - 1; vaBus(1); avisar(todos ? `${n} ${n > 1 ? 'cambios hechos' : 'cambio hecho'}` : 'Cambiado');
}
function cierraBus() { const e = $('#ibusca'); if (!e) return; const r = busQ[busI]; e.remove(); busQ = []; pintaBus(); ied()?.focus({ preventScroll: true }); if (r && ied().contains(r.startContainer)) { const s = getSelection(); s.removeAllRanges(); s.addRange(r); } }
function abreBus() {
  const s = ulR && ied().contains(ulR.startContainer) ? ulR.toString().replace(/\u200b/g, '') : ''; let e = $('#ibusca'); if (!e) {
    e = document.createElement('div'); e.id = 'ibusca'; e.setAttribute('role', 'search'); const b = (k, t, h) => `<button type="button" data-bu="${k}" title="${t}" aria-label="${t}">${h}</button>`; e.innerHTML = `<input id="ibq" placeholder="Buscar" aria-label="Buscar en el documento" autocomplete="off"><span id="ibn"></span>${b('a', 'Anterior', svgM('<path d="m6 15 6-6 6 6"/>', 16))}${b('s', 'Siguiente (Enter)', svgM('<path d="m6 9 6 6 6-6"/>', 16))}${b('x', 'Cerrar (Esc)', svgM('<path d="M6 6l12 12M18 6 6 18"/>', 16))}<input id="ibr" placeholder="Cambiar por" aria-label="Cambiar por" autocomplete="off">${b('r', 'Cambiar este', 'Cambiar')}${b('t', 'Cambiar todos', 'Todos')}`; $('#inf').append(e);
    $('#ibq').oninput = () => { busca($('#ibq').value); busI = -1; vaBus(1); }; e.onclick = q => { const k = q.target.closest('[data-bu]')?.dataset.bu; if (k) ({ a: () => vaBus(-1), s: () => vaBus(1), x: cierraBus, r: () => cambiaBus(0), t: () => cambiaBus(1) })[k](); };
    e.onkeydown = q => { if (q.key === 'Escape') { q.stopPropagation(); cierraBus(); } if (q.key === 'Enter') { q.preventDefault(); q.target.id === 'ibr' ? cambiaBus(0) : vaBus(q.shiftKey ? -1 : 1); } };
  } const i = $('#ibq'); if (s && !s.includes('\n')) i.value = s; i.focus(); i.select(); i.oninput();
}
addEventListener('keydown', e => { if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || !['f', 'h'].includes(e.key.toLowerCase()) || !enInf() || dd || dlg.open) return; e.preventDefault(); e.stopImmediatePropagation(); abreBus(); }, true);

// --- menú Edición cuando se escribe en Documento ---
const enTexto = () => enInf() && !dd, selTx = () => { daSel(); return !getSelection().isCollapsed; };
const cmdTx = {
  isubr() { orden('underline'); }, ibus() { enTexto() ? abreBus() : avisar('Buscar texto funciona en Documento'); },
  icol() { flota($('.barra [data-cmd=icol]'), `<div class="ptx">${Object.entries(COTX).map(([c, n]) => `<button type="button" data-c="${c}" title="${n}" aria-label="${n}" style="--c:${c}"></button>`).join('')}</div>`, b => colTx(b.dataset.c)); },
  iali() { const a = aliDe(bloqueDe(daSel().startContainer)); flota($('.barra [data-cmd=iali]'), Object.entries(ALI).map(([k, [n, d]]) => `<button type="button" data-a="${k}" class="${k === a ? 'on' : ''}">${svgM(`<path d="${d}"/>`, 18)}<span>${n}</span></button>`).join(''), b => alineaTx(b.dataset.a)); }
};
const EDTX = { copiar() { selTx() ? (document.execCommand('copy'), avisar('Texto copiado')) : avisar('Elige primero el texto'); }, cortar() { selTx() ? (document.execCommand('cut'), cambioInf(1)) : avisar('Elige primero el texto'); }, async pegar() { try { const t = await navigator.clipboard.readText(); daSel(); if (t) { document.execCommand('insertText', false, t); cambioInf(1); } } catch { avisar('Para pegar, usa Ctrl+V'); } }, todosel() { ied().focus({ preventScroll: true }); getSelection().selectAllChildren(ied()); guardaSel(); } };
const paraTexto = c => { for (const k in EDTX) { const f = c[k]; c[k] = (...a) => enTexto() ? EDTX[k](...a) : f?.(...a); } };
