// ===== Estilo de las moléculas =====
// Ventana al inicio (vale para todas) y panel al costado (doble clic: una o todas)
const ES = { ver: 0, una: 0, p: null }, LISTOS = [['Clase', { ca: 'term', ci: 0, f: 0, b: 0, t: 16, w: 1.8, l: 36, co: 1 }], ['Informe', { ca: 'esq', ci: 0, f: 0, b: 0, t: 14, w: 1.2, l: 30, co: 0 }], ['Proyectar', { ca: 'term', ci: 0, f: 0, b: 1, t: 24, w: 3, l: 50, co: 1 }]];
// Con todos los carbonos escritos hace falta más espacio: el enlace mide 3 veces la letra, como en los programas de química (10 pt y 10,6 mm)
let sinTodo = null; const holgado = s => { const t = Math.min(s.t, 14); return { t, w: Math.min(s.w, 1.2), l: Math.min(54, Math.max(s.l, 3 * t)) }; };
function cambiaCa(s, v) { if (v === 'todo') { if (s.ca !== 'todo') sinTodo = { t: s.t, w: s.w, l: s.l }; if (s.ca !== 'todo' || s.l < 2.6 * s.t) Object.assign(s, holgado(s)); } else if (v !== 'todo' && s.ca === 'todo' && sinTodo) { const h = holgado(sinTodo); if (h.t === s.t && h.w === s.w && Math.abs(h.l - s.l) < 2) Object.assign(s, sinTodo); } s.ca = v; return s; }
const igEst = (a, b) => Object.keys(EST0).every(k => a[k] === b[k]), com = (v, u) => v.toFixed(1).replace('.', ',').replace(',0', '') + ' ' + u;
const todasP = () => [...D.pags, ...Object.values(D.inf?.cap || {})], molsSel = () => { const p = P(), v = new Set(atomosSel()), r = []; while (v.size) { const c = [...componente(p, [v.values().next().value])]; c.forEach(i => v.delete(i)); r.push(c); } return r; };
const largoM = (p, c) => { const s = new Set(c.map(String)), l = Object.values(p.b).filter(b => s.has(String(b.a)) && p.a[b.a].el !== 'H' && p.a[b.b].el !== 'H').map(b => dist(p.a[b.a].x, p.a[b.a].y, p.a[b.b].x, p.a[b.b].y)); return l.length ? l.reduce((a, b) => a + b) / l.length : 0; };
function escalaM(p, c, f) { // la molécula crece o se achica desde su centro
  if (!(f > 0) || Math.abs(f - 1) < .001 || c.length < 2) return; const xs = c.map(i => p.a[i].x), ys = c.map(i => p.a[i].y), x = (Math.min(...xs) + Math.max(...xs)) / 2, y = (Math.min(...ys) + Math.max(...ys)) / 2;
  for (const i of c) { const a = p.a[i]; a.x = x + (a.x - x) * f; a.y = y + (a.y - y) * f; if (a.z) a.z *= f; }
  if (D.pags.includes(p)) { const m = 26, d = (a, b, T) => b - a > T - 2 * m ? 0 : a < m ? m - a : b > T - m ? T - m - b : 0, X = c.map(i => p.a[i].x), Y = c.map(i => p.a[i].y), dx = d(Math.min(...X), Math.max(...X), W()), dy = d(Math.min(...Y), Math.max(...Y), H()); if (f > 1) for (const i of c) { p.a[i].x += dx; p.a[i].y += dy; } } // que no se salga de la hoja
}
// Personalizado: cada clic muestra u oculta un carbono
const seVe = (p, i) => !!etiqueta(p, i, grafo(p), estilosDe(p)(i)).ver;
function fijaVer(p, i, v) { const a = p.a[i]; delete a.ver; delete a.oc; if (seVe(p, i) !== v) a[v ? 'ver' : 'oc'] = 1; if (seVe(p, i) !== v) { delete a.oc; return false; } return true; }
function clicVerc(p, { k, x, y, caja: c }) { // clic en un carbono (o cerca, sobre su enlace), o recuadro para varios
  if (c) { const l = Object.keys(p.a).filter(i => { const a = p.a[i]; return a.el === 'C' && visible(a) && a.x > c[0] && a.x < c[2] && a.y > c[1] && a.y < c[3]; }); if (!l.length) return false; const v = l.some(i => !seVe(p, i)); l.forEach(i => fijaVer(p, i, v)); return true; }
  let i = k?.slice(1); if (k?.[0] === 'b') { const b = p.b[i], d = q => p.a[q].el === 'C' ? dist(p.a[q].x, p.a[q].y, x, y) : 1e9; i = d(b.a) < d(b.b) ? b.a : b.b; } const a = k && p.a[i];
  if (!a || a.el !== 'C') { avisar(a ? 'Solo se muestran u ocultan los carbonos' : 'Haz clic en un punto de la molécula, o arrastra un recuadro para elegir varios'); return false; }
  if (!fijaVer(p, i, !seVe(p, i))) { avisar('Ese carbono siempre se escribe: sin él no se entendería el dibujo'); return false; } return true;
}
const pintaVerc = p => tool.t !== 'verc' ? '' : Object.keys(p.a).filter(i => p.a[i].el === 'C' && visible(p.a[i]) && !seVe(p, i)).map(i => `<circle cx="${f1(p.a[i].x)}" cy="${f1(p.a[i].y)}" r="3.6" fill="#fff" stroke="#4f46e5" stroke-width="1.4" class="vpt"/>`).join(''); // puntos donde se puede hacer clic
function limpiaVer(p, ids) { const g = grafo(p); for (const i of ids) { delete p.a[i].oc; if (!g[i].some(e => p.a[e.n].el === 'H')) delete p.a[i].ver; } } // al elegir otra vista de carbonos se quita lo personalizado
function modoVerc(pon, s) { // empieza en solo líneas y se escribe solo lo elegido; si ya hay átomos sueltos elegidos, esos
  const p = P(), at = atomosSel(), parte = at.length && at.length < molsSel().reduce((n, c) => n + c.length, 0) ? at.filter(i => p.a[i].el === 'C') : []; const n = { ...s, ca: 'esq' }; if (n.l < 2.6 * n.t) Object.assign(n, holgado(n)); if (!igEst(n, s)) pon(n, 'l', 0); /* con sitio para dos CH₂ seguidos */ parte.forEach(i => fijaVer(p, i, true)); usar({ t: 'verc' }); hecho(); avisar(parte.length ? 'Listo: se escriben los que elegiste. Puedes seguir con clic en los puntos' : 'Haz clic en los puntos de los carbonos que quieres escribir, o arrastra un recuadro. Esc termina');
}
function ponTodas(s) {
  const f = s.l / (D.est?.l || 32); for (const p of todasP()) { const v = new Set(Object.keys(p.a)); while (v.size) { const c = [...componente(p, [v.values().next().value])]; c.forEach(i => v.delete(String(i))); escalaM(p, c, f); } for (const a of Object.values(p.a)) delete a.es; if (s.lv) limpiaVer(p, Object.keys(p.a)); }
  delete s.lv;
  D.carbono = s.ca; ponCirculo(s.ci); D.est = estDoc(s); BL = s.l; try { localStorage.setItem('quimalia-estilo', JSON.stringify(s)); } catch { }
}
function leeUna() { const c = molsSel()[0], p = P(); if (!c) return null; const s = { ...estilosDe(p)(c[0]) }, v = new Set(c.map(String)), cb = Object.values(p.b).find(b => b.ci && v.has(String(b.a))); s.ci = cb ? +(cb.ci === 1) : D.circulo ? 1 : 0; s.l = Math.min(54, Math.max(24, Math.round(largoM(p, c)) || BL)); return s; }
function ponUna(s, l) { // l: nuevo largo, solo si se cambió
  const lv = s.lv; delete s.lv; const p = P(), R = anillos(p, grafo(p)), e = cadEst(s); for (const c of molsSel()) { const v = new Set(c.map(String)); for (const i of c) p.a[i].es = e; if (lv) limpiaVer(p, c); for (const i in p.b) if (v.has(String(p.b[i].a)) && R[i]?.length === 6) { delete p.b[i].ci; if (!s.ci !== !D.circulo) p.b[i].ci = s.ci ? 1 : 2; } if (l) escalaM(p, c, l / (largoM(p, c) || l)); }
}
const muestraEs = (smi, s, m = 30, min = 0) => { // dibuja un ejemplo con ese estilo sin tocar la hoja
  const s0 = D.sig, a = [D.carbono, D.circulo, D.est, BL, colAct], q = { a: {}, b: {}, o: {} }; try { D.carbono = s.ca; D.circulo = !!s.ci; D.est = { f: s.f, b: s.b, t: s.t, w: s.w, l: s.l, co: s.co }; BL = s.l; colAct = ''; poner(q, deSmiles(smi), 0, 0); const c = unir(Object.keys(q.a).map(i => caja(q, 'a' + i))), k = m * kLet(), w = Math.max(min, c[2] - c[0] + 2 * k), h = Math.max(min * .7, c[3] - c[1] + 1.5 * k), x = (c[0] + c[2]) / 2, y = (c[1] + c[3]) / 2; return `<svg viewBox="${f1(x - w / 2)} ${f1(y - h / 2)} ${f1(w)} ${f1(h)}" aria-hidden="true">${dibujar(q, { ver: 'profe' })}</svg>`; } finally { D.sig = s0; [D.carbono, D.circulo, D.est, BL, colAct] = a; }
};
const htmlEs = c => { // los mismos controles en la ventana y en el panel
  const seg = (k, l) => `<span class="esg" role="group">${l.map(([v, t]) => `<button data-es="${k}" data-v="${v}">${t}</button>`).join('')}</span>`, fila = (t, k, a, b, p) => `<label class="esf"><span>${t}</span><input type="range" data-er="${k}" min="${a}" max="${b}" step="${p}"><output></output></label>`;
  return `<h3>Empezar con</h3><span class="esg">${LISTOS.map(([n], i) => `<button data-el="${i}">${n}</button>`).join('')}<button data-el="mio" title="El último que usaste en todas">${c ? 'Mío' : 'Mi estilo'}</button></span>
  <h3 class="esh">Carbonos<button data-verc title="Elegir con clic qué carbonos se muestran">Personalizado</button></h3><div class="es3">${[['esq', 'Solo líneas'], ['term', c ? 'Puntas CH₃' : 'CH₃ en las puntas'], ['todo', c ? 'Todos' : 'Todos escritos']].map(([k, t]) => `<button data-es="ca" data-v="${k}">${muestraEs('CCCC(C)C', { ...EST0, ca: k, ...(k === 'todo' ? { l: 42 } : {}) }, k === 'todo' ? 24 : 14)}<span>${t}</span></button>`).join('')}</div>
  <h3>Letra y enlaces</h3><div class="esf esl"><span>Tipo de letra</span><select data-er="f" aria-label="Tipo de letra">${LETRAS.map(([n], i) => `<option value="${i}">${n}</option>`).join('')}</select><button data-es="b" data-v="x" title="Negrita" aria-label="Negrita"><b>N</b></button></div>
  ${fila('Tamaño', 't', 10, 30, 1)}${fila(c ? 'Grosor' : 'Grosor de línea', 'w', .6, 4, .1)}${fila(c ? 'Largo' : 'Largo de enlace', 'l', 24, 54, 1)}
  <div class="esf"><span>Color</span>${seg('co', [[0, 'Negro'], [1, c ? 'Elemento' : 'Por elemento']])}</div><div class="esf"><span>Benceno</span>${seg('ci', [[0, 'Dobles'], [1, 'Círculo']])}</div>`;
};
function pintaEs(el, s) { // pone los valores sin rehacer los controles, para no soltar el deslizador
  const mio = prefEst(); el.querySelectorAll('[data-es]').forEach(b => { const k = b.dataset.es, o = k === 'b' ? !!s.b : String(s[k]) === b.dataset.v; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); });
  const l = LISTOS.findIndex(x => igEst(x[1], s)); el.querySelectorAll('[data-el]').forEach(b => { const m = b.dataset.el === 'mio', o = m ? !!mio && l < 0 && igEst(mio, s) : +b.dataset.el === l; if (m) b.hidden = !mio || LISTOS.some(x => igEst(x[1], mio)); b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); });
  el.querySelectorAll('[data-er]').forEach(r => { const k = r.dataset.er; r.value = s[k]; if (k === 'f') return; const v = r.nextElementSibling; v.textContent = k === 'l' ? com(s.l * 25.4 / 96, 'mm') : com(s[k] * .75, 'pt'); });
}
function oyeEs(el, lee, pon) { // pon(estilo, clave, final)
  el.addEventListener('click', e => { const b = e.target.closest('[data-es],[data-el]'); if (!b || !el.contains(b)) return; const s = lee(); if (b.dataset.el) { const n = b.dataset.el === 'mio' ? prefEst() : LISTOS[b.dataset.el][1]; if (n) pon({ ...n, lv: 1 }, 'l', 1); return; } const k = b.dataset.es; if (k === 'ca') { const l = s.l; cambiaCa(s, b.dataset.v).lv = 1; return pon(s, s.l === l ? k : 'l', 1); } s[k] = k === 'b' ? +!s.b : +b.dataset.v; pon(s, k, 1); });
  const r = f => e => { const k = e.target.dataset?.er; if (!k) return; const s = lee(); s[k] = +e.target.value; pon(s, k, f); }; el.addEventListener('input', r(0)); el.addEventListener('change', r(1));
}
// --- ventana ---
function ventEs(ini) {
  cierraEs(); let s = estHoja(); const una = !ini && molsSel().length; if (ini && !D.pags.some(p => claves(p).length)) s = { ...LISTOS[0][1] };
  dialogo(`<h2>Estilo de las moléculas</h2><p class="nota">Elígelo una vez y todo lo que dibujes saldrá así. Lo cambias cuando quieras en Opciones.</p><div class="esm"><div class="esc">${htmlEs()}</div><div class="esv"><small>Así se verán</small><div id="esp"></div></div></div><div class="pie"><button id="es0">Volver al inicial</button><button id="esx">Cancelar</button>${una ? '<button id="es1">Solo a la molécula elegida</button>' : ''}<button id="es2" class="pri">Usar en todas</button></div>`, 'est');
  const el = dlg.querySelector('.esc'), x = $('#esx'); x.className = 'dx'; x.textContent = '✕'; x.title = 'Cerrar (Esc)'; x.setAttribute('aria-label', 'Cerrar'); dlg.prepend(x);
  const ver = () => { pintaEs(el, s); $('#esp').innerHTML = muestraEs('CC(=O)Nc1ccc(O)cc1', s, 30, 330); }, visto = () => { try { localStorage.getItem('quimalia-estilo') ?? localStorage.setItem('quimalia-estilo', '{}'); } catch { } };
  const pe = el.querySelector('[data-verc]'); pe.disabled = !Object.values(P().a).some(a => a.el === 'C'); if (pe.disabled) pe.title = 'Primero dibuja una molécula; después eliges sus carbonos con clic'; pe.onclick = () => { const l = s.lv; ponTodas({ ...s, lv: l }); dlg.close(); abreEs(); modoVerc(ponP, estP()); };
  oyeEs(el, () => ({ ...s }), n => { s = n; ver(); }); ver(); dlg.addEventListener('close', visto, { once: true }); $('#es2').focus();
  x.onclick = () => dlg.close(); $('#es0').onclick = () => { s = { ...EST0, lv: 1 }; ver(); }; if (una) $('#es1').onclick = () => { ponUna(s, s.l); dlg.close(); hecho(); avisar('Estilo cambiado solo en lo elegido'); }; $('#es2').onclick = () => { ponTodas(s); dlg.close(); hecho(); avisar('Listo: todas tus moléculas usarán este estilo'); };
}
// --- panel ---
const lat = document.createElement('section'); lat.id = 'lat'; lat.hidden = true; lat.setAttribute('aria-label', 'Estilo de las moléculas'); document.body.append(lat);
const estP = () => ES.una ? leeUna() : estHoja(), ponP = (s, k, fin) => { if (ES.una) ponUna(s, k === 'l' && s.l); else ponTodas(s); fin ? hecho() : todo(); };
function abreEs(una) {
  if (!ES.p) {
    lat.innerHTML = `<header><b>Estilo de las moléculas</b><button id="latx" title="Cerrar (Esc)" aria-label="Cerrar">✕</button></header><div class="esg esq2" role="group" aria-label="A qué se aplica"><button data-al="1">Solo la elegida</button><button data-al="0">Todas</button></div>${htmlEs(1)}<button id="lat0">Volver al inicial</button>`; ES.p = 1; $('#latx').onclick = cierraEs;
    oyeEs(lat, estP, ponP); $('#lat0').onclick = () => ponP({ ...EST0, lv: 1 }, 'l', 1); lat.querySelector('[data-verc]').onclick = () => tool.t === 'verc' ? (usar({ t: 'sel' }), todo()) : modoVerc(ponP, estP()); lat.querySelector('.esq2').onclick = e => { const b = e.target.closest('[data-al]'); if (b) { ES.una = +b.dataset.al; marcaEs(); } };
  }
  ES.ver = 1; ES.una = una || molsSel().length ? 1 : 0; lat.hidden = false; todo();
}
function cierraEs() { if (!ES.ver) return; ES.ver = 0; lat.hidden = true; if (tool.t === 'verc') usar({ t: 'sel' }); todo(); }
function marcaEs() {
  if (!ES.ver) return; const n = molsSel().length; if (!n) ES.una = 0; const r = $('main').getBoundingClientRect(), g = $('#grupos'), an = g.offsetParent ? g.getBoundingClientRect() : null; lat.style.top = r.top + 'px'; lat.style.height = r.height + 'px'; lat.style.right = (an ? innerWidth - an.left : 0) + 'px';
  const pe = lat.querySelector('[data-verc]'), po = tool.t === 'verc' || (ES.una ? molsSel().flat() : Object.keys(P().a)).some(i => P().a[i].el === 'C' && (P().a[i].oc || P().a[i].ver)); pe.classList.toggle('on', po); pe.setAttribute('aria-pressed', po);
  lat.querySelectorAll('[data-al]').forEach(b => { const o = +b.dataset.al === ES.una; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); }); const u = lat.querySelector('[data-al="1"]'); u.disabled = !n; u.title = n ? '' : 'Elige una molécula en la hoja'; u.textContent = n > 1 ? 'Solo las elegidas' : 'Solo la elegida'; pintaEs(lat, ES.una ? leeUna() : estHoja());
}
