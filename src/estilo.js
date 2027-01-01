// ===== Estilo de las moléculas =====
// Ventana al inicio (vale para todas) y panel al costado (doble clic: una o todas)
const ES = { ver: 0, una: 0, p: null };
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
const ELV = { ids: new Set(), usado: 0 }, elegV = () => { const p = P(); return [...ELV.ids].filter(i => p.a[i]?.el === 'C'); }; // carbonos elegidos en Personalizado
function clicVerc(p, { k, x, y, caja: c }) { // clic: elige o suelta un carbono; recuadro: elige varios. No cambia el dibujo
  if (ELV.usado || c) { ELV.ids.clear(); ELV.usado = 0; }
  if (c) { for (const i in p.a) { const a = p.a[i]; if (a.el === 'C' && visible(a) && a.x > c[0] && a.x < c[2] && a.y > c[1] && a.y < c[3]) ELV.ids.add(i); } return; }
  let i = k?.slice(1); if (k?.[0] === 'b') { const b = p.b[i], d = q => p.a[q].el === 'C' ? dist(p.a[q].x, p.a[q].y, x, y) : 1e9; i = String(d(b.a) < d(b.b) ? b.a : b.b); } const a = k && p.a[i];
  if (!a) return ELV.ids.clear(); if (a.el !== 'C') return avisar('Solo se muestran u ocultan los carbonos'); if (!ELV.ids.delete(i)) ELV.ids.add(i);
}
const pintaVerc = p => tool.t !== 'verc' ? '' : Object.keys(p.a).filter(i => p.a[i].el === 'C' && visible(p.a[i])).map(i => { const e = ELV.ids.has(i); return e || !seVe(p, i) ? `<circle cx="${f1(p.a[i].x)}" cy="${f1(p.a[i].y)}" r="${e ? 10 : 3.6}" fill="${e ? '#4f46e5' : '#fff'}" ${e ? `fill-opacity="${ELV.usado ? .12 : .22}" ` : ''}stroke="${e && ELV.usado ? 'none' : '#4f46e5'}" stroke-width="1.4" class="${e ? 'vel' : 'vpt'}"/>` : ''; }).join('');
function ponVer(q) { // 1 mostrar, 0 ocultar, 2 solo estos (los demás de su molécula se ocultan)
  const p = P(), l = elegV(), s = new Set(l), g = grafo(p), hechas = new Set(); if (!l.length) return; let no = 0;
  if (q === 2) for (const i of l) { if (hechas.has(i)) continue; for (const n of componente(p, [i])) { const k = String(n); hechas.add(k); if (p.a[k].el === 'C' && !s.has(k)) fijaVer(p, k, false); } }
  for (const i of l) if (!fijaVer(p, i, !!q)) no++;
  if (q) { const v = new Set(); for (const i of l) { if (v.has(i)) continue; const c = [...componente(p, [i])].map(String); c.forEach(k => v.add(k)); const t = estilosDe(p)(i).t, L = largoM(p, c); if (L && L < 2.6 * t && c.some(k => s.has(k) && g[k].some(e => p.a[e.n].el === 'C' && seVe(p, e.n)))) escalaM(p, c, Math.min(54, 3 * t) / L); } } // sitio para dos CH₂ seguidos
  ELV.usado = 1; hecho(); avisar(no && !q ? 'Un carbono suelto siempre se escribe: sin él no se vería nada' : 'Listo. Elige otra parte, o Esc para terminar');
}
const barV = document.createElement('div'); barV.id = 'barv'; barV.hidden = true; barV.setAttribute('role', 'group'); barV.setAttribute('aria-label', 'Carbonos elegidos'); barV.innerHTML = '<button data-q="1" title="Escribir estos carbonos">Mostrar</button><button data-q="0" title="Dejar estos carbonos como línea">Ocultar</button><button data-q="2" title="Escribir estos y ocultar los demás de la molécula">Solo estos</button>'; document.body.append(barV); barV.onclick = e => { const b = e.target.closest('[data-q]'); if (b) ponVer(+b.dataset.q); };
function ponBarV() { // los botones salen junto a lo elegido
  const p = P(), l = tool.t === 'verc' ? elegV() : []; barV.hidden = !l.length; if (!l.length) return; const z = $('#lienzo').getBoundingClientRect(), m = $('#stage').getBoundingClientRect(), d = ES.ver ? lat.getBoundingClientRect().left : m.right, X = l.map(i => z.left + p.a[i].x * zoom), Y = l.map(i => z.top + p.a[i].y * zoom), w = barV.offsetWidth, h = barV.offsetHeight, sep = 20 * zoom + 8, ab = Math.max(...Y) + sep;
  barV.style.left = Math.max(m.left + 6, Math.min(d - w - 6, (Math.min(...X) + Math.max(...X) - w) / 2)) + 'px'; barV.style.top = Math.max(m.top + 6, Math.min(m.bottom - h - 6, ab + h > m.bottom - 6 ? Math.min(...Y) - sep - h : ab)) + 'px';
}
$('#stage').addEventListener('scroll', ponBarV); addEventListener('resize', ponBarV);
function limpiaVer(p, ids) { const g = grafo(p); for (const i of ids) { delete p.a[i].oc; if (!g[i].some(e => p.a[e.n].el === 'H')) delete p.a[i].ver; } } // al elegir otra vista de carbonos se quita lo personalizado
function modoVerc() { // si ya hay una parte elegida, empieza con ella
  const at = atomosSel(), parte = at.length && at.length < molsSel().reduce((n, c) => n + c.length, 0); ELV.ids = new Set(parte ? at.filter(i => P().a[i].el === 'C') : []); ELV.usado = 0; usar({ t: 'verc' }); todo(); if (!ELV.ids.size) avisar('Arrastra un recuadro sobre la parte que quieres, o haz clic en sus carbonos');
}
function ponTodas(s) {
  const f = s.l / (D.est?.l || 32); for (const p of todasP()) { const v = new Set(Object.keys(p.a)); while (v.size) { const c = [...componente(p, [v.values().next().value])]; c.forEach(i => v.delete(String(i))); escalaM(p, c, f); } for (const a of Object.values(p.a)) delete a.es; if (s.lv) limpiaVer(p, Object.keys(p.a)); }
  delete s.lv;
  D.carbono = s.ca; D.est = estDoc(s); BL = s.l; try { localStorage.setItem('quimalia-estilo', JSON.stringify({ ...s, ci: 0 })); } catch { }
}
function leeUna() { const c = molsSel()[0], p = P(); if (!c) return null; const s = { ...estilosDe(p)(c[0]) }; s.l = Math.min(54, Math.max(24, Math.round(largoM(p, c)) || BL)); return s; }
function ponUna(s, l) { // l: nuevo largo, solo si se cambió
  const lv = s.lv; delete s.lv; const p = P(), e = cadEst(s); for (const c of molsSel()) { for (const i of c) p.a[i].es = e; if (lv) limpiaVer(p, c); if (l) escalaM(p, c, l / (largoM(p, c) || l)); }
}
const muestraEs = (smi, s, m = 30, min = 0, nu) => { // dibuja un ejemplo con ese estilo sin tocar la hoja
  const s0 = D.sig, a = [D.carbono, D.circulo, D.est, BL, colAct], q = { a: {}, b: {}, o: {} }; try { D.carbono = s.ca; D.circulo = !!s.ci; D.est = { f: s.f, b: s.b, t: s.t, w: s.w, l: s.l, co: s.co }; BL = s.l; D.est.tf = s.tf; colAct = ''; poner(q, deSmiles(smi), 0, 0); nu?.forEach((n, k) => { if (n) q.a[Object.keys(q.a)[k]].n = n; }); if (s.tf > 1) aTipo(q, Object.keys(q.a), s.tf); const c = unir(Object.keys(q.a).map(i => caja(q, 'a' + i))), k = m * kLet(), w = Math.max(min, c[2] - c[0] + 2 * k), h = Math.max(min * .7, c[3] - c[1] + 1.5 * k), x = (c[0] + c[2]) / 2, y = (c[1] + c[3]) / 2; return `<svg viewBox="${f1(x - w / 2)} ${f1(y - h / 2)} ${f1(w)} ${f1(h)}" aria-hidden="true">${dibujar(q, { ver: 'profe' })}</svg>`; } finally { D.sig = s0; [D.carbono, D.circulo, D.est, BL, colAct] = a; }
};
const ESTC = [['Clásico', 'Clásico', 'Todo en negro y números sueltos, como siempre'], ['Por elemento', 'Elemento', 'Cada elemento con su color: O rojo, N azul, Cl verde'], ['Rosado', 'Rosado', 'El de tus hojas: O y OH en rosado y números en círculo rosado'], ['', '', ''], ['Libro universitario', 'Libro', 'Un color por cada grupo funcional y números en círculo índigo']];
const conGC = (gc, f) => { const a = D.gc; D.gc = gc; try { return f(); } finally { D.gc = a; } }, tarjCo = (k, c, gc = D.gc) => conGC(gc, () => muestraEs('OC(=O)CC(O)C', { ...EST0, ...(k > 1 ? estTipo(1) : {}), co: k }, c ? 8 : 11, 0, [0, 1, 0, 2, 3, 0, 4]));
const htmlCo = c => `<h3 class="esh">Estilo<button data-gc hidden title="Elegir el color de cada grupo funcional">Cambiar colores</button></h3><div class="es4">${[0, 1, 2, 4].map(k => `<button data-es="co" data-v="${k}" title="${ESTC[k][2]}">${tarjCo(k, c, undefined)}<span>${ESTC[k][c ? 1 : 0]}</span></button>`).join('')}</div>`;
const htmlEs = c => { // los mismos controles en la ventana y en el panel
  const fila = (t, k, a, b, p) => `<label class="esf"><span>${t}</span><input type="range" data-er="${k}" min="${a}" max="${b}" step="${p}"><output></output></label>`;
  return `${c ? htmlCo(c) : ''}<h3>Tipo de fórmula</h3><div class="es3 esf3">${[1, 2, 3].map(k => `<button data-tf="${k}" title="${['', 'Solo líneas; con la letra, el tamaño y los colores de tus hojas', 'Cadena en línea recta, con CH₃, CH₂ y las ramas colgando', 'Todos los átomos y enlaces escritos'][k]}">${muestraEs(k === 3 ? 'CCO' : 'CC(O)CC(C)=O', estTipo(k), 12)}<span>${TIPOF[k].n}</span></button>`).join('')}</div><h3 class="esh">Carbonos<button data-verc title="Elegir una parte y mostrar u ocultar sus carbonos">Personalizado</button></h3><div class="es3">${[['esq', 'Solo líneas'], ['term', c ? 'Puntas CH₃' : 'CH₃ en las puntas'], ['todo', c ? 'Todos' : 'Todos escritos']].map(([k, t]) => `<button data-es="ca" data-v="${k}">${muestraEs('CCCC(C)C', { ...EST0, ca: k, ...(k === 'todo' ? { l: 42 } : {}) }, k === 'todo' ? 24 : 14)}<span>${t}</span></button>`).join('')}</div>
  <h3>Letra y enlaces</h3><div class="esf esl"><span>Tipo de letra</span><select data-er="f" aria-label="Tipo de letra"></select><button data-es="b" data-v="x" title="Negrita" aria-label="Negrita"><b>N</b></button></div>
  ${fila('Tamaño', 't', 10, 30, 1)}${fila(c ? 'Grosor' : 'Grosor de línea', 'w', .6, 4, .1)}${fila(c ? 'Largo' : 'Largo de enlace', 'l', 24, 54, 1)}`;
};
function pintaEs(el, s, gc = D.gc) { // pone los valores sin rehacer los controles, para no soltar el deslizador
  el.querySelectorAll('[data-es]').forEach(b => { const k = b.dataset.es, o = k === 'b' ? !!s.b : String(k === 'co' && s[k] === 3 ? 2 : s[k]) === b.dataset.v; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); });
  el.querySelector('[data-gc]').hidden = s.co !== 4; const li = el.querySelector('[data-es=co][data-v="4"]'), gk = JSON.stringify(gc || 0); if ((li.dataset.k || '0') !== gk) { li.dataset.k = gk; li.firstElementChild.outerHTML = tarjCo(4, el === lat, gc); }
  el.querySelectorAll('[data-tf]').forEach(b => { const o = s.tf === +b.dataset.tf; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); });
  el.querySelectorAll('[data-er]').forEach(r => { const k = r.dataset.er; if (k === 'f') return opcLetras(r, s.f); r.value = s[k]; const v = r.nextElementSibling; v.textContent = k === 'l' ? com(s.l * 25.4 / 96, 'mm') : com(s[k] * .75, 'pt'); });
}
function oyeEs(el, lee, pon, pide) { // pon(estilo, clave, final)
  el.addEventListener('click', e => { const q = e.target.closest('[data-tf]'); if (q) return pon({ ...estTipo(+q.dataset.tf), ...(lee().co === 4 ? { co: 4 } : {}) }, 'tf', 1); const b = e.target.closest('[data-es]'); if (!b || !el.contains(b)) return; const s = lee(); const k = b.dataset.es; if (k === 'ca') { const l = s.l; cambiaCa(s, b.dataset.v).lv = 1; return pon(s, s.l === l ? k : 'l', 1); } s[k] = k === 'b' ? +!s.b : k === 'co' && b.dataset.v === '2' && s.tf === 3 ? 3 : +b.dataset.v; pon(s, k, 1); });
  const r = f => e => { const k = e.target.dataset?.er; if (!k) return; const s = lee(), v = e.target.value; if (v === '*') { if (f) { opcLetras(e.target, s.f); pide(s); } return; } s[k] = k === 'f' ? nomLetra(v) || +v : +v; pon(s, k, f); }; el.addEventListener('input', r(0)); el.addEventListener('change', r(1));
}
// --- ventana ---
function ventEs(ini, s1, gc = D.gc) { // s1 y gc: lo que se estaba eligiendo, al volver de los colores
  cierraEs(); let s = s1 || estHoja(); const una = !ini && molsSel().length;
  dialogo(`<h2>Estilo de las moléculas</h2><p class="nota">Elígelo una vez y todo lo que dibujes saldrá así. Lo cambias cuando quieras en Opciones.</p><div class="esm"><div class="esc">${htmlEs()}</div><div class="esr"><div class="esv"><small>Así se verán</small><div id="esp"></div><div id="esl"></div></div>${htmlCo()}</div></div><div class="pie"><button id="es0">Volver al inicial</button><button id="esx">Cancelar</button>${una ? '<button id="es1">Solo a la molécula elegida</button>' : ''}<button id="es2" class="pri">Usar en todas</button></div>`, 'est');
  const el = dlg.querySelector('.esm'), x = $('#esx'); x.className = 'dx'; x.textContent = '✕'; x.title = 'Cerrar (Esc)'; x.setAttribute('aria-label', 'Cerrar'); dlg.prepend(x);
  const ver = () => conGC(gc, () => { pintaEs(el, s, gc); const l = s.co === 4; $('#esp').innerHTML = l ? muestraEs('OC(=O)CC(O)C=C', s, 30, 260, [0, 1, 0, 2, 3, 0, 4, 5]) : muestraEs('CC(=O)Nc1ccc(O)cc1', s, 30, 330); $('#esl').innerHTML = l ? Object.keys(GRC).filter(k => colGC(k) !== '#000').map(k => `<span><i style="background:${colGC(k)}"></i>${GRC[k][0]}</span>`).join('') : ''; }), visto = () => { try { localStorage.getItem('quimalia-estilo') ?? localStorage.setItem('quimalia-estilo', '{}'); } catch { } };
  const pe = el.querySelector('[data-verc]'); pe.disabled = !Object.values(P().a).some(a => a.el === 'C'); if (pe.disabled) pe.title = 'Primero dibuja una molécula; después eliges sus carbonos con clic'; pe.onclick = () => { const l = s.lv; ponTodas({ ...s, lv: l }); dlg.close(); abreEs(); modoVerc(); };
  oyeEs(el, () => ({ ...s }), n => { s = n; ver(); }, () => ventLetras(s.f, f => ventEs(ini, f === null ? s : { ...s, f }, gc))); ver(); dlg.addEventListener('close', visto, { once: true }); $('#es2').focus();
  const pg = () => { if (s.co === 4) ponGC(gc); }; el.querySelector('[data-gc]').onclick = () => ventCol(s, gc, g => ventEs(ini, s, g)); x.onclick = () => dlg.close(); $('#es0').onclick = () => { s = { ...ESTN, lv: 1 }; ver(); }; if (una) $('#es1').onclick = () => { pg(); if (s.tf && s.tf !== (leeUna()?.tf || 0)) ponTipo(s.tf, 1, s.co); ponUna(s, s.tf > 1 ? 0 : s.l); dlg.close(); hecho(); avisar('Estilo cambiado solo en lo elegido'); }; $('#es2').onclick = () => { pg(); if (s.tf && s.tf !== estHoja().tf) ponTipo(s.tf, 0, s.co); ponTodas(s); dlg.close(); hecho(); avisar('Listo: todas tus moléculas usarán este estilo'); };
}
// --- colores del libro ---
const ponGC = g => { D.gc = sanGC(g); try { D.gc ? localStorage.setItem('quimalia-colores', JSON.stringify(D.gc)) : localStorage.removeItem('quimalia-colores'); } catch { } };
const GCM = { ac: 'CCCC(=O)O', es: 'CCC(=O)OC', am: 'CCC(=O)NC', al: 'CCCC=O', ce: 'CCC(C)=O', oh: 'CCC(C)O', et: 'CCOCC', nh: 'CCC(C)N', cn: 'CCCC#N', no: 'CCC[N+](=O)[O-]', ha: 'CCC(C)Cl', sh: 'CCC(C)S', en: 'CCC=CC' };
// Paquetes: nombre y colores en el orden de GCK
const PAQ = [['Inicial', ''], ['Vivo', 'e60026 f05a00 a0461e e000a8 009a9a 0057ff 4f9a00 8f00ff 00509e b8004f 00a03c 8a7400 c47f00 111827'], ['Suave', 'd4606b d9783a a5744f c864a6 3f9a9d 5585d6 7d9434 9478d0 4f7ca3 b05a82 4f9f6c 8c803f b98a2b 7076c4'], ['Sobrio', '9b2226 a8501b 6b4226 862e62 155e63 1e3a8a 4d5d12 4c2a85 0f3554 6f1d3f 1b5e34 54480c 7a5900 334155'], ['Por familia', 'd62839 d62839 2563eb d62839 d62839 d9650a d9650a 2563eb 2563eb 2563eb 169447 a07800 7c3aed 374151'], ['Rosado', 'd1245f d1245f 2563c9 d1245f d1245f d1245f d1245f 2563c9 2563c9 2563c9 1f9a52 b07d00 2a2230 e2457c']].map(([n, c]) => [n, c && Object.fromEntries(c.split(' ').map((x, i) => [GCK[i], '#' + x]))]);
function ventCol(s, gc, fin) { // fin(colores, guardó)
  let g = { ...gc }, k0 = ''; const ks = [...Object.keys(GRC), 'num'], nom = k => k === 'num' ? GRN[0] : GRC[k][0], base = k => k === 'num' ? GRN[1] : GRC[k][1], hex = k => (g[k] || base(k)).replace('-', ''), on = k => g[k]?.[0] !== '-';
  const pon = (k, c, o) => { const v = (o ? '' : '-') + c; if (v === base(k)) delete g[k]; else g[k] = v; };
  const cp = (q, k) => q ? q[k] : base(k);
  dialogo(`<h2>Colores del libro universitario</h2><p class="nota">Empieza con un paquete y cambia lo que quieras: elige el color o escribe su código. Sin la marca, ese grupo queda en negro.</p><div class="gcp" role="group" aria-label="Paquetes de colores">${PAQ.map(([n, q], i) => `<button data-p="${i}"><span class="pts">${['ac', 'es', 'al', 'ce', 'oh', 'et', 'nh', 'ha'].map(k => `<i style="background:${cp(q, k)}"></i>`).join('')}</span>${n}</button>`).join('')}</div><div class="esm"><div class="gcl">${ks.map(k => `<div class="gcf" data-k="${k}"><label><input type="checkbox" aria-label="Con color: ${nom(k)}"><span>${nom(k)}</span></label><input type="color" aria-label="Color: ${nom(k)}"><input type="text" maxlength="7" spellcheck="false" autocomplete="off" aria-label="Código del color: ${nom(k)}"></div>`).join('')}</div><div class="esr"><div class="esv"><small>Así se verán</small><div id="esp"></div><div id="esl"></div></div></div></div><div class="pie"><button id="gct">Marcar todos</button><button id="gcn">Quitar todos</button><button id="esx">Cancelar</button><button id="gc2" class="pri">Guardar colores</button></div>`, 'est gcd');
  const el = dlg.querySelector('.gcl'), x = $('#esx'); x.className = 'dx'; x.textContent = '✕'; x.title = 'Volver sin guardar (Esc)'; x.setAttribute('aria-label', 'Volver sin guardar'); dlg.prepend(x);
  const ver = salvo => { el.querySelectorAll('.gcf').forEach(f => { const k = f.dataset.k, [a, b, c] = f.querySelectorAll('input'); a.checked = on(k); b.value = hex(k); if (c !== salvo) { c.value = hex(k).toUpperCase(); c.classList.remove('mal'); } f.classList.toggle('no', !on(k)); }); dlg.querySelectorAll('[data-p]').forEach(b => { const q = PAQ[b.dataset.p][1], o = ks.every(k => hex(k) === cp(q, k)); b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); }); const S = { ...s, co: 4 }; $('#esp').innerHTML = conGC(g, () => GCM[k0] ? muestraEs(GCM[k0], S, 30, 260) : muestraEs('OC(=O)CC(O)C=C', S, 30, 260, [0, 1, 0, 2, 3, 0, 4, 5])); };
  const mira = k => { if (k0 !== k) { k0 = k; ver(document.activeElement); } };
  el.addEventListener('focusin', e => mira(e.target.closest('.gcf').dataset.k));
  el.addEventListener('input', e => { const t = e.target, k = t.closest('.gcf').dataset.k; k0 = k; if (t.type === 'checkbox') pon(k, hex(k), t.checked); else if (t.type === 'color') pon(k, t.value, 1); else { let v = t.value.trim().replace(/^#?/, '#').toLowerCase(); if (/^#[0-9a-f]{3}$/.test(v) && t.value.trim().length < 5) v = '#' + [...v.slice(1)].map(c => c + c).join(''); const ok = /^#[0-9a-f]{6}$/.test(v); t.classList.toggle('mal', !ok); if (!ok) return; pon(k, v, 1); } ver(t); });
  el.addEventListener('change', () => ver()); let hecho1 = 0; const sale = ok => { if (hecho1) return; hecho1 = 1; dlg.oncancel = null; if (dlg.open) dlg.close(); fin(ok ? sanGC(g) || null : gc, ok); };
  el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.type === 'text') { e.preventDefault(); ver(); e.target.select(); } });
  dlg.querySelector('.gcp').onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; const q = PAQ[b.dataset.p][1]; ks.forEach(k => pon(k, cp(q, k), on(k))); k0 = ''; ver(); }; $('#gct').onclick = () => { ks.forEach(k => pon(k, hex(k), 1)); ver(); }; $('#gcn').onclick = () => { ks.forEach(k => k !== 'num' && pon(k, hex(k), 0)); ver(); };
  x.onclick = () => sale(0); $('#gc2').onclick = () => sale(1); dlg.oncancel = e => { e.preventDefault(); sale(0); }; ver();
}
// --- panel ---
const lat = document.createElement('section'); lat.id = 'lat'; lat.hidden = true; lat.setAttribute('aria-label', 'Estilo de las moléculas'); document.body.append(lat);
const estP = () => ES.una ? leeUna() : estHoja(), ponP = (s, k, fin) => { if (k === 'tf') return ponTipo(s.tf, ES.una, s.co); if (ES.una) ponUna(s, k === 'l' && s.l); else ponTodas(s); fin ? hecho() : todo(); };
function abreEs(una) {
  if (!ES.p) {
    lat.innerHTML = `<header><b>Estilo de las moléculas</b><button id="latx" title="Cerrar (Esc)" aria-label="Cerrar">✕</button></header><div class="esg esq2" role="group" aria-label="A qué se aplica"><button data-al="1">Solo la elegida</button><button data-al="0">Todas</button></div>${htmlEs(1)}<button id="lat0">Volver al inicial</button>`; ES.p = 1; $('#latx').onclick = cierraEs;
    oyeEs(lat, estP, ponP, s => ventLetras(s.f, f => f !== null && ponP({ ...estP(), f }, 'f', 1))); lat.querySelector('[data-gc]').onclick = () => { ventCol(estP(), D.gc, (g, ok) => { if (!ok) return; ponGC(g); hecho(); avisar('Colores guardados'); }); }; $('#lat0').onclick = () => ponP({ ...ESTN, lv: 1 }, 'l', 1); lat.querySelector('[data-verc]').onclick = () => tool.t === 'verc' ? (usar({ t: 'sel' }), todo()) : modoVerc(); lat.querySelector('.esq2').onclick = e => { const b = e.target.closest('[data-al]'); if (b) { ES.una = +b.dataset.al; marcaEs(); } };
  }
  ES.ver = 1; ES.una = una || molsSel().length ? 1 : 0; lat.hidden = false; todo();
}
function cierraEs() { if (!ES.ver) return; ES.ver = 0; lat.hidden = true; if (tool.t === 'verc') usar({ t: 'sel' }); todo(); }
function marcaEs() {
  ponBarV();  if (!ES.ver) return; const n = molsSel().length; if (!n) ES.una = 0; const r = $('main').getBoundingClientRect(), g = $('#grupos'), an = g.offsetParent ? g.getBoundingClientRect() : null; lat.style.top = r.top + 'px'; lat.style.height = r.height + 'px'; lat.style.right = (an ? innerWidth - an.left : 0) + 'px';
  const pe = lat.querySelector('[data-verc]'), po = tool.t === 'verc' || (ES.una ? molsSel().flat() : Object.keys(P().a)).some(i => P().a[i].el === 'C' && (P().a[i].oc || P().a[i].ver)); pe.classList.toggle('on', po); pe.setAttribute('aria-pressed', po);
  lat.querySelectorAll('[data-al]').forEach(b => { const o = +b.dataset.al === ES.una; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); }); const u = lat.querySelector('[data-al="1"]'); u.disabled = !n; u.title = n ? '' : 'Elige una molécula en la hoja'; u.textContent = n > 1 ? 'Solo las elegidas' : 'Solo la elegida'; pintaEs(lat, ES.una ? leeUna() : estHoja());
}
