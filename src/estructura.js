// ===== Barra de arriba de Estructura: enlaces especiales, posición por enlace, reacciones, tautómeros, 3D, búsqueda, códigos y péptidos =====
let pendA = null, fanU = null; // primer átomo de una herramienta de dos clics; puntero para la vista previa
const POST = ['rsx', 'des', 'pv', 'map', 'alf', 'pos', 'tij', 'cond'], CUNA = st => st === 'up' || st === 'down', otraC = st => st === 'up' ? 'down' : st === 'down' ? 'up' : st;
const SUELTO = st => st === 'coord' || st === 'part'; // no cuentan en la valencia
const htmlF = s => tramos(s, true).map(t => t.m ? `<su${t.m > 0 ? 'p' : 'b'}>${esc(t.s)}</su${t.m > 0 ? 'p' : 'b'}>` : esc(t.s)).join('');
const comps = (p, ids = Object.keys(p.a)) => { const v = new Set([...ids].map(String)), r = []; while (v.size) { const c = [...componente(p, [v.values().next().value])]; c.forEach(i => v.delete(i)); r.push(c); } return r; };
const cajaAt = (p, ids) => unir(ids.map(i => caja(p, 'a' + i)));
function objetivo() { // lo elegido, o la única molécula de la hoja
  const p = P(), at = atomosSel(), c = at.length ? comps(p, at) : comps(p, Object.keys(p.a).filter(i => visible(p.a[i]))); if (at.length || c.length === 1) return c; avisar(c.length ? 'Elige primero una molécula con la flecha de Seleccionar' : 'Dibuja primero una molécula'); return null;
}
function molDe(ids) { const r = aOCL(P(), ids); if (!r.comod) return r.mol; mensaje('No se puede calcular', 'La estructura tiene R, X, Ar, A, Q, listas, etiquetas propias o un enlace de posición variable.'); return null; }
const mini = (f, w = 150, h = 96) => { const q = { a: {}, b: {}, o: {} }; poner(q, f, 0, 0); const W1 = Math.max(f.w + 74, 110), H1 = Math.max(f.h + 46, 70); return `<svg viewBox="${-W1 / 2} ${-H1 / 2} ${W1} ${H1}" width="${w}" height="${h}">${sinEst(() => dibujar(q, { ver: 'profe' }))}</svg>`; };

// --- dibujo ---
const ondula = (x1, y1, x2, y2, c, w = 1.5) => { const L = dist(x1, y1, x2, y2), n = Math.max(4, Math.round(L / 4)), ux = (x2 - x1) / n, uy = (y2 - y1) / n, nx = -(y2 - y1) / L, ny = (x2 - x1) / L; let d = `M${f1(x1)} ${f1(y1)}`; for (let k = 0; k < n; k++) { const s = k % 2 ? -5 : 5; d += `Q${f1(x1 + ux * (k + .5) + nx * s)} ${f1(y1 + uy * (k + .5) + ny * s)} ${f1(x1 + ux * (k + 1))} ${f1(y1 + uy * (k + 1))}`; } return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${+(w * .867).toFixed(2)}"/>`; };
const cruce = (p, u, v) => { // dónde se cruzan dos enlaces que no comparten átomo
  if ([u.a, u.b].some(i => i == v.a || i == v.b)) return null; const [A, B, C, E] = [p.a[u.a], p.a[u.b], p.a[v.a], p.a[v.b]], d = (B.x - A.x) * (E.y - C.y) - (B.y - A.y) * (E.x - C.x); if (Math.abs(d) < 1) return null;
  const t = ((C.x - A.x) * (E.y - C.y) - (C.y - A.y) * (E.x - C.x)) / d, s = ((C.x - A.x) * (B.y - A.y) - (C.y - A.y) * (B.x - A.x)) / d; return t > .04 && t < .96 && s > .04 && s < .96 ? [A.x + t * (B.x - A.x), A.y + t * (B.y - A.y)] : null;
};
const ordenB = p => Object.keys(p.b).sort((i, j) => (p.b[i].fr || 0) - (p.b[j].fr || 0) || i - j);
function halo(p, b) { // corta el enlace que pasa por detrás
  if (!b.fr) return ''; const A = p.a[b.a], B = p.a[b.b], L = dist(A.x, A.y, B.x, B.y) || 1, ux = (B.x - A.x) / L, uy = (B.y - A.y) / L; let s = '';
  for (const v of Object.values(p.b)) if (v !== b && (v.fr || 0) < b.fr) { const c = cruce(p, b, v); if (c) s += `<path d="M${f1(c[0] - ux * 8)} ${f1(c[1] - uy * 8)}L${f1(c[0] + ux * 8)} ${f1(c[1] + uy * 8)}" stroke="#fff" stroke-width="${b.o > 1 ? 17 : 9}"/>`; } return s;
}
function centroPV(p, b, R) { let m = null, d = 1e9; for (const r of Object.values(R)) if (r?.some(i => i == b.a)) { const x = r.reduce((t, k) => t + p.a[k].x, 0) / r.length, y = r.reduce((t, k) => t + p.a[k].y, 0) / r.length, q = dist(x, y, p.a[b.b].x, p.a[b.b].y); if (q < d) { d = q; m = [x, y, r]; } } return m; }
function gruposDes(p) { // caminos y anillos deslocalizados
  const r = [], pend = new Set(Object.keys(p.b).filter(i => p.b[i].de));
  while (pend.size) {
    const i0 = pend.values().next().value, en = [i0], id = p.b[i0].de; pend.delete(i0); for (const i of en) for (const j of [...pend]) if (p.b[j].de === id && [p.b[i].a, p.b[i].b].some(q => q == p.b[j].a || q == p.b[j].b)) { en.push(j); pend.delete(j); }
    const v = {}; for (const i of en) { const b = p.b[i]; (v[b.a] ||= []).push(b.b); (v[b.b] ||= []).push(b.a); } const pun = Object.keys(v).filter(k => v[k].length === 1), an = !pun.length, cam = [pun[0] ?? Object.keys(v)[0]]; for (;;) { const n = v[cam.at(-1)].find(k => !cam.includes(String(k))); if (n === undefined) break; cam.push(String(n)); }
    r.push({ en, cam, an });
  } return r;
}
function dibDes(p, vis, col) {
  const en = new Set(), at = new Set(); let s = '';
  for (const g of gruposDes(p)) {
    if (!g.cam.every(i => vis(p.a[i], 'a' + i))) continue; g.en.forEach(i => en.add(i)); g.cam.forEach(i => at.add(i)); const Q = g.cam.map(i => [p.a[i].x, p.a[i].y]), n = Q.length, c = col(p.a[g.cam[0]]), q = g.cam.reduce((t, i) => t + (p.a[i].q || 0), 0), rad = g.cam.reduce((t, i) => t + (p.a[i].rad || 0), 0), lab = (q ? (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '−') : '') + (rad ? '•' : ''); let L;
    if (g.an) { const x = Q.reduce((t, k) => t + k[0], 0) / n, y = Q.reduce((t, k) => t + k[1], 0) / n; L = [x, y]; s += `<path d="${curvasD(Q.map(k => [x + (k[0] - x) * .66, y + (k[1] - y) * .66]), 1)}" fill="none" stroke="${c}" stroke-width="1.3" stroke-dasharray="4 3"/>`; }
    else {
      let g0 = 0; for (let k = 1; k < n - 1; k++) g0 += Math.sign((Q[k][0] - Q[k - 1][0]) * (Q[k + 1][1] - Q[k][1]) - (Q[k][1] - Q[k - 1][1]) * (Q[k + 1][0] - Q[k][0])); const lado = g0 < 0 ? -1 : 1;
      const nor = Q.map((_, k) => { let x = 0, y = 0; for (const j of [k - 1, k]) if (j >= 0 && j < n - 1) { const l = dist(...Q[j], ...Q[j + 1]) || 1; x -= (Q[j + 1][1] - Q[j][1]) / l; y += (Q[j + 1][0] - Q[j][0]) / l; } const m = Math.hypot(x, y) || 1; return [x / m * lado, y / m * lado]; });
      s += `<path d="${curvasD(Q.map((k, j) => { const e = j && j < n - 1 ? [0, 0] : [Q[j ? n - 2 : 1][0] - k[0], Q[j ? n - 2 : 1][1] - k[1]], f = p.a[g.cam[j]].el === 'C' ? .1 : .3; return [k[0] + nor[j][0] * 7.5 + e[0] * f, k[1] + nor[j][1] * 7.5 + e[1] * f]; }))}" fill="none" stroke="${c}" stroke-width="1.3" stroke-dasharray="4 3"/>`;
      const h = (n - 1) / 2, a = Math.floor(h), b = Math.ceil(h); L = [(Q[a][0] + Q[b][0]) / 2 + (nor[a][0] + nor[b][0]) * 9.5, (Q[a][1] + Q[b][1]) / 2 + (nor[a][1] + nor[b][1]) * 9.5];
    }
    if (lab) s += `<text x="${f1(L[0])}" y="${f1(L[1] + 4.5)}" font-size="13" text-anchor="middle" fill="${c}">${lab}</text>`;
  } return { s, en, at };
}
const curvasD = (Q, ce) => Q.length < 3 ? 'M' + Q.map(xy).join('L') : 'M' + xy(Q[0]) + curvas(Q, ce).map(c => 'C' + xy(c[1]) + ' ' + xy(c[2]) + ' ' + xy(c[3])).join('');

// --- vista previa de anillos, radicales y grupos antes del clic ---
const conFan = () => ['ring', 'rad2', 'sis'].includes(tool.t) || esGr();
function pintaFan() {
  if (!fanU || arrastre || !conFan()) return ''; const p = P(), k = tocar(...fanU, true), q = { a: {}, b: {}, o: {} }, s0 = D.sig, c0 = colAct;
  for (const i in p.a) q.a[i] = { ...p.a[i] }; for (const i in p.b) q.b[i] = { ...p.b[i] }; const solo = new Set();
  try {
    colAct = '#4f46e5'; if (ponerHerr(q, ...fanU, k)) return ''; const otros = new Set(); for (const i in q.o) solo.add('o' + i);
    for (const i in q.a) if (!p.a[i] || q.a[i].el !== p.a[i].el) solo.add('a' + i); for (const i in q.b) { const b = q.b[i]; if (!p.b[i] || b.o !== p.b[i].o) { b.c = colAct; delete b.sol; solo.add('b' + i); for (const j of [b.a, b.b]) if (p.a[j] && !solo.has('a' + j)) otros.add(j); } }
    for (const j of otros) { solo.add('a' + j); q.a[j] = { ...q.a[j], c: '#4f46e500' }; for (const f of ['n', 'nt', 'mp', 'lp', 'rad', 'h0', 'q', 'sol']) delete q.a[j][f]; }
    return `<g opacity=".55" pointer-events="none" id="fan">${dibujar(q, { ver: 'profe', solo })}</g>`;
  } finally { D.sig = s0; colAct = c0; }
}
const pintaPend = () => pendA && P().a[pendA] && ['map', 'des'].includes(tool.t) ? `<circle cx="${P().a[pendA].x}" cy="${P().a[pendA].y}" r="11" fill="#c6283922" stroke="#c62839" stroke-width="1.500"/>` : '';

// --- herramientas de clic ---
const ladoDe = (p, b) => { const g = grafo(p), v = new Set([String(b.a)]), c = [String(b.a)]; while (c.length) for (const e of g[c.pop()]) if (e.b !== b && !v.has(String(e.n))) { v.add(String(e.n)); c.push(String(e.n)); } return v.has(String(b.b)) ? null : v; }; // átomos del lado de b.a; null si es de un anillo
function refleja(p, ids, A, B) { // voltea sobre la recta A-B (180° en el espacio)
  const s = new Set([...ids].map(String)), L2 = (B.x - A.x) ** 2 + (B.y - A.y) ** 2 || 1, a = { ...A }, dx = B.x - A.x, dy = B.y - A.y; for (const i of s) { const q = p.a[i], t = ((q.x - a.x) * dx + (q.y - a.y) * dy) / L2; q.x = 2 * (a.x + t * dx) - q.x; q.y = 2 * (a.y + t * dy) - q.y; if (q.z) q.z = -q.z; } for (const b of Object.values(p.b)) if (s.has(String(b.a)) && s.has(String(b.b))) b.st = otraC(b.st);
}
function invierteRS(p, i) {
  const g = grafo(p), cu = g[i].filter(e => CUNA(e.b.st) && e.b.a == i); if (cu.length) { cu.forEach(e => e.b.st = otraC(e.b.st)); const l = estereo(p).a[i]; if (l) return l; cu.forEach(e => e.b.st = otraC(e.b.st)); return null; }
  const R = anillos(p, g), v = e => (p.a[e.n].el === 'H' ? 0 : 4) + (R[e.i] ? 8 : 0) + (g[e.n].length > 1 ? 1 : 0) + (p.a[e.n].el === 'C' ? 1 : 0);
  for (const e of g[i].filter(e => e.b.o === 1 && !e.b.st).sort((x, y) => v(x) - v(y))) { const o = [e.b.a, e.b.b]; e.b.a = +i; e.b.b = +e.n; e.b.st = 'up'; const l = estereo(p).a[i]; if (l) return l; e.b.st = ''; [e.b.a, e.b.b] = o; } return null;
}
function invierteEZ(p, i) {
  const b = p.b[i], l = ladoDe(p, b); if (!l) return 'anillo'; const todo_ = componente(p, [String(b.a)]), otro = [...todo_].filter(j => !l.has(j)), A = p.a[b.a], B = p.a[b.b], mv = l.size <= otro.length ? [...l] : otro; const st0 = b.st; if (b.st === 'cruz') b.st = '';
  refleja(p, mv, { ...A }, { ...B }); const r = estereo(p).b[i]; if (!r) { refleja(p, mv, { ...A }, { ...B }); b.st = st0; } return r || null;
}
function camino2(p, a, b) { const g = grafo(p), d = { [a]: null }, c = [a]; while (c.length) { const u = c.shift(); if (u == b) { const r = [u]; while (d[r[0]] !== null) r.unshift(d[r[0]]); return r.map(String); } for (const e of g[u]) if (!(e.n in d)) { d[e.n] = u; c.push(String(e.n)); } } return null; }
const quitaDes = (p, en) => { for (const g of gruposDes(p)) if (g.en.some(i => en.includes(i)) || g.cam.some(a => en.some(i => p.b[i].a == a || p.b[i].b == a))) g.en.forEach(i => delete p.b[i].de); };
function clicEst(A, p, k, i) { // devuelve true si ya terminó (abre una ventana)
  const m = A.modo, at = k?.[0] === 'a', en = k?.[0] === 'b', b = en && p.b[i], falta = t => { avisar(t); return false; };
  if (m === 'rsx') {
    if (at) { const l = invierteRS(p, i); return falta(l ? `Ahora ese carbono es ${l}. Otro clic lo cambia` : 'Ese átomo no es quiral: necesita cuatro grupos distintos'); }
    if (en && b.o === 2) { const l = invierteEZ(p, i); return falta(l === 'anillo' ? 'Ese doble enlace es de un anillo y no puede cambiar' : l ? `Ahora ese doble enlace es ${l}. Otro clic lo cambia` : 'Ese doble enlace no tiene isómeros E y Z'); } return falta('Haz clic en un carbono quiral (R/S) o en un doble enlace (E/Z)');
  }
  if (m === 'map') {
    if (!at) return falta('Haz clic en un átomo del reactivo y luego en el mismo átomo del producto'); const a = p.a[i]; if (a.mp) { const n = a.mp; for (const q of Object.values(p.a)) if (q.mp === n) delete q.mp; pendA = null; return falta('Se quitó la pareja ' + n); }
    if (pendA && pendA !== i && p.a[pendA]) { if (p.a[pendA].el !== a.el) { pendA = null; return falta('Tienen que ser el mismo elemento. Empieza otra vez'); } const n = Math.max(0, ...Object.values(p.a).map(q => q.mp || 0)) + 1; a.mp = p.a[pendA].mp = n; pendA = null; return falta(`Pareja ${n} unida. Sigue con otro átomo`); } pendA = pendA === i ? null : i; return falta(pendA ? 'Ahora haz clic en ese mismo átomo del otro lado de la flecha' : 'Pareja cancelada');
  }
  if (m === 'des') {
    if (en) { if (b.de) { quitaDes(p, [i]); return false; } const r = anillos(p, grafo(p))[i]; if (!r) return falta('Haz clic en el primer átomo y luego en el último, por ejemplo de O a O'); const l = r.map((a, j) => enlace(p, a, r[(j + 1) % r.length])); quitaDes(p, l); const n = nid(); l.forEach(j => p.b[j].de = n); return false; }
    if (!at) return falta('Haz clic en el primer átomo y luego en el último, o en un enlace de un anillo'); if (!pendA || !p.a[pendA] || pendA === i) { pendA = pendA === i ? null : i; return falta('Ahora haz clic en el último átomo que comparte los electrones'); }
    const c = camino2(p, pendA, i); pendA = null; if (!c) return falta('Los dos átomos tienen que ser de la misma molécula'); const l = c.slice(1).map((a, j) => enlace(p, c[j], a)); quitaDes(p, l); const n = nid(); l.forEach(j => p.b[j].de = n); return false;
  }
  if (m === 'cond') { const q = tocar(A.x, A.y); if (q?.[0] !== 'o' || p.o[q.slice(1)].t !== 'arrow') return falta('Haz clic en la flecha de la reacción'); setTimeout(pideCond, 0, q.slice(1)); return true; }
  if (!en) return falta(m === 'pv' ? 'Haz clic en un enlace de un anillo' : 'Haz clic en un enlace');
  if (m === 'pv') {
    const g = grafo(p), r = anillos(p, g)[i]; if (!r) return falta('Haz clic en un enlace de un anillo'); const x = r.reduce((t, j) => t + p.a[j].x, 0) / r.length, y = r.reduce((t, j) => t + p.a[j].y, 0) / r.length, mx = (p.a[b.a].x + p.a[b.b].x) / 2, my = (p.a[b.a].y + p.a[b.b].y) / 2, L = dist(x, y, mx, my), lib = j => valencia(p.a[j], suma(g, j)).h > 0, a = [b.a, b.b, ...r].find(lib);
    if (a === undefined) return falta('Ese anillo no tiene hidrógenos libres'); const n = nuevoAtomo(p, mx + (mx - x) / L * BL * .9, my + (my - y) / L * BL * .9, elAct), e = unirAt(p, a, n); p.b[e].pv = 1; return false;
  }
  if (m === 'alf') { const c = Object.values(p.b).filter(v => v !== b && cruce(p, b, v)); if (!c.length) return falta('Ese enlace no se cruza con otro'); const mx = Math.max(...c.map(v => v.fr || 0)); if ((b.fr || 0) > mx) { delete b.fr; if (!mx) for (const v of c) v.fr = 1; } else b.fr = mx + 1; return false; }
  if (m === 'pos') {
    const c = componente(p, [String(b.a)]), A1 = { ...p.a[b.a] }, B1 = { ...p.a[b.b] }; if (tool.k === 'f') { refleja(p, c, A1, B1); return false; }
    const t = Math.atan2(B1.y - A1.y, B1.x - A1.x), q = tool.k === 'h' ? 0 : Math.PI / 2, g = ((q - t + Math.PI / 2) % Math.PI + Math.PI) % Math.PI - Math.PI / 2, u = Math.cos(g), w = Math.sin(g), mx = (A1.x + B1.x) / 2, my = (A1.y + B1.y) / 2; for (const j of c) { const a = p.a[j], x = a.x - mx, y = a.y - my; a.x = mx + x * u - y * w; a.y = my + x * w + y * u; } return false;
  }
  if (m === 'tij') { const l = ladoDe(p, b); if (!l) return falta('Ese enlace es de un anillo: al cortarlo no se separan dos partes'); setTimeout(tijeras, 0, i, [...l]); return true; }
}
function tijeras(i, l) {
  const p = P(), b = p.b[i], r = [...componente(p, [String(b.a)])].filter(j => !l.includes(j)), F = [l, r].map(q => formulaDe(p, q)); if (F.some(f => !f)) return mensaje('No se puede calcular', 'La estructura tiene R, X, Ar, A, Q, listas o etiquetas propias.');
  if (cajaAt(p, l)[0] > cajaAt(p, r)[0]) { F.reverse(); [l, r].reverse(); } const izq = cajaAt(p, l)[0] <= cajaAt(p, r)[0] ? l : r, der = izq === l ? r : l, ex = ids => exacta(p, ids);
  dialogo(`<h2>Cortar por este enlace</h2><p class="nota">Son las dos partes que quedan, como en un espectro de masas.</p><div class="dos">${[izq, der].map((ids, j) => { const q = { a: {}, b: {}, o: {} }; ids.forEach(z => q.a[z] = { ...p.a[z], c: undefined }); for (const z in p.b) if (q.a[p.b[z].a] && q.a[p.b[z].b]) q.b[z] = p.b[z]; const u = j ? b.b : b.a, uu = ids.includes(String(u)) ? u : u == b.a ? b.b : b.a, vv = uu == b.a ? b.b : b.a; q.a[0] = { x: p.a[vv].x, y: p.a[vv].y, el: 'Et', et: '•' }; q.b[0] = { a: uu, b: 0, o: b.o, st: 'part' }; const c = cajaAt(q, Object.keys(q.a)), w = Math.max(110, c[2] - c[0] + 50), h = Math.max(70, c[3] - c[1] + 26); return `<div class="tarj"><svg viewBox="${(c[0] + c[2]) / 2 - w / 2} ${(c[1] + c[3]) / 2 - h / 2} ${w} ${h}" width="100%" height="120">${dibujar(q, { ver: 'profe' })}</svg><b>${htmlF(formulaDe(p, ids).txt)}</b><span>${kg(formulaDe(p, ids).masa)} g/mol</span><small>Masa exacta: ${ex(ids)}</small></div>`; }).join('')}</div><div class="pie"><button id="tj1">Escribir en la hoja</button><button id="tj0" class="pri">Cerrar</button></div>`, 'ancho2');
  $('#tj0').onclick = () => { dlg.close(); todo(); }; $('#tj1').onclick = () => { for (const ids of [izq, der]) { const c = cajaAt(p, ids), f = formulaDe(p, ids), s = f.txt + ' = ' + kg(f.masa); p.o[nid()] = { t: 'text', s, size: 12, chem: 1, x: Math.max(6, (c[0] + c[2]) / 2 - anchoT(tramos(s, true), 12) / 2 + (ids === izq ? -14 : 14)), y: cajaAt(p, [...l, ...r])[3] + 10 }; } dlg.close(); hecho(); };
}
const cuenta = f => { const r = {}; for (const [, , e, n] of f.txt.replace(/\^\{\d*[+-]\}/, '').matchAll(/(\^\{\d+\})?([A-Z][a-z]?)(\d*)/g)) r[e] = (r[e] || 0) + +(n || 1); return r; }, cargaF = f => { const m = f.txt.match(/\^\{(\d*)([+-])\}$/); return m ? (+(m[1] || 1)) * (m[2] === '+' ? 1 : -1) : 0; };
function exacta(p, ids) { let s = 0; const g = grafo(p), mono = e => _mono[e] ??= (() => { const m = new M(1, 1), k = m.addAtom(numAt(e)); m.setAtomAbnormalValence(k, 0); return m.getMolecularFormula().absoluteWeight; })(); const f = formulaDe(p, ids); if (/\^\{\d+\}[A-Z]|[DT](\d|$|[A-Z])/.test(f.txt)) return '—'; for (const [e, n] of Object.entries(cuenta(f))) s += mono(e) * n; return s.toFixed(4).replace('.', ','); }
const _mono = {};

// --- reacciones ---
const flechas = p => Object.keys(p.o).filter(i => p.o[i].t === 'arrow' && visible(p.o[i]) && p.o[i].k !== 'res');
function flechaU() { const p = P(), s = [...sel].filter(k => k[0] === 'o' && p.o[k.slice(1)].t === 'arrow').map(k => k.slice(1)), f = flechas(p); return s[0] || (f.length === 1 ? f[0] : null); }
function pideCond(id) {
  const o = P().o[id], ch = ['Δ', 'H^+', 'OH^-', 'H2SO4', 'HCl', 'NaOH', 'KMnO4', 'H2 / Ni', 'H2 / Pt', 'LiAlH4', 'hν', 'cat.', '25 °C', 'reflujo']; let cual = '#c1';
  dialogo(`<h2>Condiciones de la flecha</h2><label class="campo"><span>Encima</span><input id="c1" maxlength="60" value="${esc(o.top || '')}" placeholder="H2SO4"></label><label class="campo"><span>Debajo</span><input id="c2" maxlength="60" value="${esc(o.bot || '')}" placeholder="Δ"></label><div class="chips">${ch.map(c => `<button type="button" data-c="${c}">${htmlF(c)}</button>`).join('')}</div><p class="nota">Elige dónde escribir y toca una condición. Los números bajan solos.</p><div class="pie"><button id="c0">Cancelar</button><button id="c9" class="pri">Aceptar</button></div>`);
  const ok = () => { for (const [q, k] of [['#c1', 'top'], ['#c2', 'bot']]) { const v = $(q).value.trim(); if (v) o[k] = v; else delete o[k]; } dlg.close(); usar({ t: 'sel' }); sel = new Set(['o' + id]); hecho(); }; for (const q of ['#c1', '#c2']) { $(q).onfocus = () => cual = q; $(q).onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }; }
  dlg.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const i = $(cual); i.value = i.value.trim() ? i.value.trim() + ', ' + b.dataset.c : b.dataset.c; i.focus(); }); $('#c1').focus(); $('#c0').onclick = () => dlg.close(); $('#c9').onclick = ok;
}
function especies(p, o) { // moléculas a cada lado de la flecha
  const L = dist(o.x1, o.y1, o.x2, o.y2) || 1, ux = (o.x2 - o.x1) / L, uy = (o.y2 - o.y1) / L, r = [[], []];
  for (const c of comps(p, Object.keys(p.a).filter(i => visible(p.a[i])))) { const q = cajaAt(p, c), x = (q[0] + q[2]) / 2 - o.x1, y = (q[1] + q[3]) / 2 - o.y1, t = x * ux + y * uy, d = Math.abs(-x * uy + y * ux); if (d > Math.max(60, (Math.abs(uy) > .7 ? q[2] - q[0] : q[3] - q[1]) / 2 + 20) || (t > 0 && t < L)) continue; const f = formulaDe(p, c); if (!f) return null; let id = f.txt; try { id = aOCL(p, c).mol.getIDCode(); } catch { } const s = r[t <= 0 ? 0 : 1], ya = s.find(e => e.id === id); if (ya) ya.n++; else s.push({ id, f, n: 1, x: q[0], y: q[1], nom: nombreDe(aOCL(p, c).mol) }); }
  r.forEach(s => s.sort((a, b) => a.x - b.x)); return r;
}
function balancea(E) { // [reactivos, productos] -> coeficientes enteros o null
  const T = E.flat(), n = T.length, F = T.map(e => ({ ...cuenta(e.f), q: cargaF(e.f) })), ks = [...new Set(F.flatMap(Object.keys))], A = ks.map(k => F.map((f, j) => (f[k] || 0) * (j < E[0].length ? 1 : -1))), piv = []; let fi = 0;
  for (let c = 0; c < n && fi < A.length; c++) { let m = fi; for (let i = fi; i < A.length; i++) if (Math.abs(A[i][c]) > Math.abs(A[m][c])) m = i; if (Math.abs(A[m][c]) < 1e-9) continue; [A[fi], A[m]] = [A[m], A[fi]]; const v = A[fi][c]; A[fi] = A[fi].map(x => x / v); A.forEach((r, i) => { if (i !== fi && Math.abs(r[c]) > 1e-12) { const w = r[c]; A[i] = r.map((x, j) => x - w * A[fi][j]); } }); piv.push(c); fi++; }
  if (n - piv.length !== 1) return null; const lib = [...Array(n).keys()].find(c => !piv.includes(c)), x = Array(n).fill(0); x[lib] = 1; piv.forEach((c, i) => x[c] = -A[i][lib]); if (x.some(v => v < 1e-9)) return null; for (let k = 1; k <= 400; k++) if (x.every(v => Math.abs(v * k - Math.round(v * k)) < 1e-6 * k)) return x.map(v => Math.round(v * k)); return null;
}
const cuadra = (E, c) => { const s = {}; E.flat().forEach((e, j) => { const g = j < E[0].length ? 1 : -1; for (const [k, v] of Object.entries({ ...cuenta(e.f), q: cargaF(e.f) })) s[k] = (s[k] || 0) + g * v * c[j]; }); return Object.values(s).every(v => !v); };
function tablaReac(id) {
  const p = P(), o = p.o[id], E = especies(p, o); if (!E) return mensaje('No se puede calcular', 'Una de las moléculas tiene R, X, listas o etiquetas propias.'); if (!E[0].length || !E[1].length) return mensaje('Faltan moléculas', 'Pon los reactivos antes de la flecha y los productos después, a la misma altura.');
  const T = E.flat(), nR = E[0].length, bal = balancea(E), num = v => { const t = parseFloat(String(v).replace(',', '.')); return t > 0 ? t : 0; }, nn = v => v >= 100 ? v.toFixed(1) : v >= 1 ? v.toFixed(2) : v.toPrecision(3), es = v => nn(v).replace('.', ',');
  dialogo(`<h2>Cálculos de la reacción</h2><p id="tq" class="ecu"></p><table class="trea"><thead><tr><th>Sustancia</th><th>Coeficiente</th><th>M (g/mol)</th><th>Masa que tienes (g)</th><th>Moles</th><th>Masa (g)</th></tr></thead><tbody>${T.map((e, j) => `<tr><td>${htmlF(e.f.txt)}<small>${esc(e.nom || (j < nR ? 'reactivo' : 'producto'))}</small></td><td><input type="number" min="1" max="999" data-k="${j}" value="${bal ? bal[j] : e.n}" aria-label="Coeficiente de ${esc(e.f.txt)}"></td><td>${kg(e.f.masa)}</td><td>${j < nR ? `<input data-g="${j}" inputmode="decimal" placeholder="opcional" aria-label="Masa de ${esc(e.f.txt)}">` : '—'}</td><td data-m="${j}"></td><td data-w="${j}"></td></tr>`).join('')}</tbody></table><p id="tn" class="nota"></p><div class="pie"><button id="t0">Cerrar</button><button id="t2">Poner la tabla en la hoja</button></div>`, 'ancho3');
  let res = null; const calc = () => {
    const c = T.map((_, j) => Math.max(1, Math.round(+$(`#dlg [data-k="${j}"]`).value) || 1)), g = T.map((_, j) => j < nR ? num($(`#dlg [data-g="${j}"]`).value) : 0), con = g.map((m, j) => m ? m / T[j].f.masa / c[j] : 0), hay = con.filter(Boolean), av = hay.length ? Math.min(...hay) : 1, lim = hay.length > 1 ? con.indexOf(av) : -1, ok = cuadra(E, c);
    $('#tq').innerHTML = [E[0], E[1]].map((s, l) => s.map((e, j) => (c[j + l * nR] > 1 ? c[j + l * nR] + ' ' : '') + htmlF(e.f.txt)).join(' + ')).join(' → '); T.forEach((e, j) => { $(`#dlg [data-m="${j}"]`).textContent = es(av * c[j]); $(`#dlg [data-w="${j}"]`).textContent = es(av * c[j] * e.f.masa); });
    $('#tn').innerHTML = (ok ? 'La ecuación está balanceada. ' : '<b class="mal">La ecuación no está balanceada: revisa los coeficientes o si falta una sustancia, como el agua.</b> ') + (hay.length ? (lim >= 0 ? `Reactivo limitante: <b>${htmlF(T[lim].f.txt)}</b>. ` : '') + 'Las dos últimas columnas dicen cuánto reacciona y cuánto se forma, con un rendimiento de 100 %.' : 'Sin masas, se muestran los moles de la ecuación. Escribe cuántos gramos tienes para calcular lo que se forma.'); $('#t2').disabled = false; res = { c, av };
  }; dlg.querySelectorAll('input').forEach(i => i.oninput = calc); calc(); $('#t0').onclick = () => dlg.close();
  $('#t2').onclick = () => { const y = Math.max(...comps(p).map(c => cajaAt(p, c)[3]), o.y1, o.y2) + 24, cel = ['Sustancia', 'Coeficiente', 'M (g/mol)', 'Moles', 'Masa (g)', ...T.flatMap((e, j) => [e.f.txt, String(res.c[j]), kg(e.f.masa), es(res.av * res.c[j]), es(res.av * res.c[j] * e.f.masa)])], n = nid(), h = (T.length + 1) * 26, y1 = Math.min(y, H() - h - 20); p.o[n] = { t: 'tabla', nf: T.length + 1, nc: 5, al: 1, enc: 1, cel, x1: W() / 2 - 260, x2: W() / 2 + 260, y1, y2: y1 + h }; dlg.close(); usar({ t: 'sel' }); sel = new Set(['o' + n]); hecho(); };
}
// --- corchetes de polímero alrededor de lo elegido ---
function polimero() {
  const p = P(), at = new Set(atomosSel()); if (!at.size) { usar({ t: 'corch', bot: 'n' }); todo(); return avisar('Arrastra para encerrar la unidad que se repite, o elígela primero y pulsa el botón'); }
  const L = [...at].map(i => p.a[i]), mz = L.map(a => a.x), my = L.map(a => a.y); let x1 = Math.min(...mz) - 16, x2 = Math.max(...mz) + 16; const y1 = Math.min(...my) - 20, y2 = Math.max(...my) + 20;
  for (const b of Object.values(p.b)) { const u = at.has(String(b.a)), v = at.has(String(b.b)); if (u === v) continue; const d = p.a[u ? b.a : b.b], f = p.a[u ? b.b : b.a], m = (d.x + f.x) / 2; if (f.x < d.x) x1 = Math.max(Math.min(m, Math.min(...mz) - 5), x1); else x2 = Math.min(Math.max(m, Math.max(...mz) + 5), x2); }
  const n = nid(), g = nid(); p.o[n] = { t: 'corch', bot: 'n', x1, y1, x2, y2, g }; for (const i of componente(p, at)) p.a[i].g = g; usar({ t: 'sel' }); sel = new Set(conGrupo(['o' + n])); hecho(); avisar('Corchetes puestos. Doble clic en ellos cambia la n');
}
// --- tautómeros: mueven un hidrógeno y un doble enlace (H–X–Y=Z a X=Y–Z–H) ---
const aroms = m => { m.ensureHelperArrays(M.cHelperRings); const r = m.getRingSet(); let n = 0; for (let k = 0; k < r.getSize(); k++) if (r.isAromatic(k)) n++; return n; };
function tautomeros(m0, max = 12) {
  m0 = m0.getCompactCopy(); m0.removeExplicitHydrogens(); const v = new Set([OCL.CanonizerUtil.getIDCode(m0, OCL.CanonizerUtil.NOSTEREO)]), cola = [m0], r = [], bueno = [6, 7, 8, 16];
  for (let q = 0; q < cola.length && r.length < max; q++) {
    const m = cola[q]; m.ensureHelperArrays(M.cHelperRings); const ar = aroms(m), dob = a => { let d = 0; for (let c = 0; c < m.getConnAtoms(a); c++) if (m.getConnBondOrder(a, c) > 1) d++; return d; };
    for (let y = 0; y < m.getAtoms(); y++) if ([6, 7].includes(m.getAtomicNo(y)) && !m.getAtomCharge(y) && dob(y) === 1) for (let i = 0; i < m.getConnAtoms(y); i++) for (let j = 0; j < m.getConnAtoms(y); j++) {
      const x = m.getConnAtom(y, i), z = m.getConnAtom(y, j), ex = m.getAtomicNo(x), ez = m.getAtomicNo(z); if (i === j || m.getConnBondOrder(y, i) !== 1 || m.getConnBondOrder(y, j) !== 2 || !bueno.includes(ex) || !bueno.includes(ez) || (ex === 6 && ez === 6) || m.getAtomCharge(x) || m.getAtomCharge(z) || dob(x) || dob(z) !== 1 || !m.getImplicitHydrogens(x)) continue;
      const t = m.getCompactCopy(); t.setBondOrder(m.getConnBond(y, i), 2); t.setBondOrder(m.getConnBond(y, j), 1); t.ensureHelperArrays(M.cHelperRings); if (aroms(t) < ar && (ex === 6 || ez === 6)) continue; const id = OCL.CanonizerUtil.getIDCode(t, OCL.CanonizerUtil.NOSTEREO); if (v.has(id)) continue; v.add(id); cola.push(t); r.push(t); if (r.length >= max) return r;
    }
  } return r;
}
function verTaut() {
  const c = objetivo(); if (!c) return; const m = molDe(c[0]); if (!m) return; const l = tautomeros(m).map(t => { t.ensureHelperArrays(M.cHelperCIP); t.inventCoordinates(); return deOCL(t); }); if (!l.length) return mensaje('No tiene otras formas', 'Esta molécula no tiene un hidrógeno que pueda cambiar de lugar junto con un doble enlace, como pasa entre una cetona y su enol.');
  dialogo(`<h2>Tautómeros</h2><p class="nota">Son formas de la misma sustancia: un hidrógeno y un doble enlace cambian de lugar. Haz clic en una para ponerla en la hoja. No todas son estables.</p><div class="gal">${l.map((f, i) => `<button data-i="${i}">${mini(f)}<span>${esc(nombreDe(molF(f)) || 'Forma ' + (i + 1))}</span></button>`).join('')}</div><div class="pie"><button id="ta0">Cerrar</button></div>`, 'ancho2'); $('#ta0').onclick = () => dlg.close(); dlg.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { dlg.close(); insertar(l[b.dataset.i]); });
}
const molF = f => { const q = { a: {}, b: {}, o: {} }, s = D.sig, ids = poner(q, f, 0, 0); D.sig = s; return aOCL(q, ids).mol; };

// --- vista en 3D ---
let ocl3 = null; const COL3 = { H: '#eef1f8', C: '#565c75', N: '#3f63ff', O: '#ea3b50', S: '#f2bd2c', P: '#f18a2b', F: '#46c07a', Cl: '#2fae5f', Br: '#a94a34', I: '#7d45c4' }, RAD3 = { H: 1.1, C: 1.7, N: 1.55, O: 1.52, F: 1.47, P: 1.8, S: 1.8, Cl: 1.75, Br: 1.85, I: 1.98 };
async function carga3() { return ocl3 ||= (async () => OCL.Resources.register(JSON.parse(await (await inflar('#r3d')).text())))().catch(e => { ocl3 = null; throw e; }); }
const oscuro = (c, k) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(k < 0 ? parseInt(c.slice(i, i + 2), 16) * (1 + k) : parseInt(c.slice(i, i + 2), 16) + (255 - parseInt(c.slice(i, i + 2), 16)) * k))).toString(16).padStart(2, '0')).join('');
async function hacer3(m0) { // molécula -> átomos y enlaces en el espacio
  await carga3(); const m = m0.getCompactCopy(); m.addImplicitHydrogens(); const c = m.getAllAtoms() > 1 ? new OCL.ConformerGenerator(42).getOneConformerAsMolecule(m) : m; if (!c) return null; try { if (c.getAllAtoms() > 2) new OCL.ForceFieldMMFF94(c, 'MMFF94s').minimise(); } catch { /* elementos sin parámetros: queda la forma calculada */ }
  const at = [], bo = []; for (let i = 0; i < c.getAllAtoms(); i++) at.push({ el: c.getAtomLabel(i), x: c.getAtomX(i), y: -c.getAtomY(i), z: -c.getAtomZ(i) }); for (let i = 0; i < c.getAllBonds(); i++) bo.push([c.getBondAtom(0, i), c.getBondAtom(1, i), c.getBondOrder(i)]); for (const k of 'xyz') { const s = at.reduce((t, a) => t + a[k], 0) / at.length; at.forEach(a => a[k] -= s); } return { at, bo };
}
function pinta3(x, w, h, q, V) { // V: giro (matriz), escala, modo, sin H, letras
  const R = V.R, S = V.s, ve = q.at.map(a => V.h || a.el !== 'H'), T = q.at.map(a => { const X = R[0] * a.x + R[1] * a.y + R[2] * a.z, Y = R[3] * a.x + R[4] * a.y + R[5] * a.z, Z = R[6] * a.x + R[7] * a.y + R[8] * a.z, k = 1 + Z / 28; return { x: w / 2 + X * S * k, y: h / 2 + Y * S * k, z: Z, k, el: a.el }; }), L = [], r3 = e => (V.m === 'esf' ? (RAD3[e] || 1.9) : V.m === 'var' ? .16 : (RAD3[e] || 1.9) * .27) * S;
  T.forEach((a, i) => ve[i] && L.push({ z: a.z, a })); if (V.m !== 'esf') for (const [i, j, o] of q.bo) if (ve[i] && ve[j]) L.push({ z: (T[i].z + T[j].z) / 2 - .01, b: [T[i], T[j], o] });
  L.sort((a, b) => a.z - b.z); x.lineCap = 'round';
  for (const e of L) if (e.b) { const [A, B, o] = e.b, l = Math.hypot(B.x - A.x, B.y - A.y) || 1, nx = -(B.y - A.y) / l, ny = (B.x - A.x) / l, g = S * (V.m === 'var' ? .32 : o > 1 ? .12 : .2), se = S * (V.m === 'var' ? 0 : .2), n = V.m === 'var' ? 1 : o; for (let k = 0; k < n; k++) { const d = (k - (n - 1) / 2) * se, mx = (A.x + B.x) / 2 + nx * d, my = (A.y + B.y) / 2 + ny * d; for (const [Q, c] of [[A, COL3[A.el]], [B, COL3[B.el]]]) for (const [f, t] of [[1, -.28], [.55, .18]]) { x.strokeStyle = oscuro(c || '#b487c9', t); x.lineWidth = g * f; x.beginPath(); x.moveTo(Q.x + nx * d, Q.y + ny * d); x.lineTo(mx, my); x.stroke(); } } }
    else { const a = e.a, r = r3(a.el) * a.k, c = COL3[a.el] || '#b487c9', g = x.createRadialGradient(a.x - r * .35, a.y - r * .4, r * .08, a.x, a.y, r); g.addColorStop(0, oscuro(c, .8)); g.addColorStop(.4, c); g.addColorStop(1, oscuro(c, -.42)); x.fillStyle = g; x.beginPath(); x.arc(a.x, a.y, r, 0, 7); x.fill(); if (V.l && (a.el !== 'H' || V.m !== 'var')) { x.fillStyle = a.el === 'H' ? '#3d4460' : '#fff'; x.font = `600 ${Math.max(9, S * .36)}px Inter, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (V.m === 'var') { x.strokeStyle = '#fff'; x.lineWidth = 3; x.fillStyle = '#0f172a'; x.strokeText(a.el, a.x, a.y); } x.fillText(a.el, a.x, a.y); } }
  return T;
}
const giro3 = (R, a, b) => { const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), G = [cb, 0, sb, sa * sb, ca, -sa * cb, -ca * sb, sa, ca * cb]; return [0, 1, 2].flatMap(i => [0, 1, 2].map(j => G[i * 3] * R[j] + G[i * 3 + 1] * R[3 + j] + G[i * 3 + 2] * R[6 + j])); };
async function ver3D() {
  const c = objetivo(); if (!c) return; const m = molDe(c[0]); if (!m) return; if (c[0].some(i => SUELTO(P().b[i]?.st))) return; const f = formulaDe(P(), c[0]), nom = nombreDe(m); if (m.getAllAtoms() > 90) return mensaje('Es muy grande', 'La vista 3D funciona con moléculas de hasta 90 átomos, sin contar los hidrógenos.');
  dialogo(`<h2>${nom ? esc(nom[0].toUpperCase() + nom.slice(1)) : 'Vista en 3D'} <small>${f ? htmlF(f.txt) : ''}</small></h2><div class="v3"><canvas id="v3" aria-label="Molécula en 3D"></canvas><p id="v3e" role="status">Calculando la forma…</p></div><div class="fila3"><div class="seg3" id="vm">${[['bol', 'Bolas y varillas'], ['var', 'Varillas'], ['esf', 'Esferas']].map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('')}</div><label class="chk"><input type="checkbox" id="vh" checked>Hidrógenos</label><label class="chk"><input type="checkbox" id="vl">Letras</label></div><p class="nota">Arrastra para girarla y usa la rueda para acercarla. La forma se calcula en tu computadora y es aproximada.</p><div class="pie"><button id="v0">Cerrar</button><button id="v1" class="pri" disabled>Poner como imagen en la hoja</button></div>`, 'ancho2');
  $('#v0').onclick = () => dlg.close(); await new Promise(r => setTimeout(r, 40)); let q = null; try { q = await hacer3(m); } catch { } const cv = $('#v3'); if (!cv) return; if (!q) { $('#v3e').textContent = 'No se pudo calcular la forma de esta molécula.'; return; }
  $('#v3e').hidden = true; $('#v1').disabled = false; const w = cv.clientWidth, h = cv.clientHeight, dp = Math.max(1, devicePixelRatio || 1), ext = Math.max(2.2, ...q.at.map(a => Math.hypot(a.x, a.y, a.z))) + 1.2, x = cv.getContext('2d'), V = { R: giro3([1, 0, 0, 0, 1, 0, 0, 0, 1], .35, -.35), s: Math.min(w, h) / 2 / ext * 1.12, m: 'bol', h: 1, l: 0 }; cv.width = w * dp; cv.height = h * dp;
  let solo = !matchMedia('(prefers-reduced-motion: reduce)').matches, ag = null; const pin = () => { x.setTransform(dp, 0, 0, dp, 0, 0); x.clearRect(0, 0, w, h); pinta3(x, w, h, q, V); $$('#vm button').forEach(b => { const o = b.dataset.k === V.m; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); }); };
  const paso = () => { if (!cv.isConnected || !dlg.open || !solo) return; V.R = giro3(V.R, 0, .012); pin(); requestAnimationFrame(paso); }; pin(); paso();
  cv.onpointerdown = e => { solo = false; ag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { if (!ag) return; V.R = giro3(V.R, -(e.clientY - ag[1]) * .01, (e.clientX - ag[0]) * .01); ag = [e.clientX, e.clientY]; pin(); }; cv.onpointerup = cv.onpointercancel = () => ag = null; cv.onwheel = e => { e.preventDefault(); V.s = Math.max(6, Math.min(160, V.s * (e.deltaY < 0 ? 1.1 : 1 / 1.1))); pin(); };
  $('#vm').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { V.m = b.dataset.k; pin(); } }; $('#vh').onchange = e => { V.h = e.target.checked; pin(); }; $('#vl').onchange = e => { V.l = e.target.checked; pin(); };
  $('#v1').onclick = () => { solo = false; const s = 900 / 2 / ext, t = document.createElement('canvas'); t.width = t.height = 1000; const T = pinta3(t.getContext('2d'), 1000, 1000, q, { ...V, s }), ve = T.filter(a => V.h || a.el !== 'H'), r = a => (V.m === 'esf' ? RAD3[a.el] || 1.9 : .6) * s * a.k + 8, x0 = Math.max(0, Math.min(...ve.map(a => a.x - r(a)))), y0 = Math.max(0, Math.min(...ve.map(a => a.y - r(a)))), x1 = Math.min(1000, Math.max(...ve.map(a => a.x + r(a)))), y1 = Math.min(1000, Math.max(...ve.map(a => a.y + r(a)))), u = document.createElement('canvas'); u.width = x1 - x0; u.height = y1 - y0; u.getContext('2d').drawImage(t, -x0, -y0); u.toBlob(b => { dlg.close(); ponImagen(b); }, 'image/png'); };
}
// --- buscar la estructura en las hojas y en el banco ---
function buscarEst() {
  const c = objetivo(); if (!c) return; const m0 = molDe(c[0]); if (!m0) return; const fr = m0.getCompactCopy(); fr.removeExplicitHydrogens(); fr.stripStereoInformation(); const id = fr.getIDCode(); fr.setFragment(true); const S = new OCL.SSSearcher(), prueba = m => { const t = m.getCompactCopy(); t.removeExplicitHydrogens(); t.stripStereoInformation(); const ig = t.getIDCode() === id; S.setMol(fr, t); return ig ? 2 : S.isFragmentInMolecule() ? 1 : 0; }, H1 = [], B1 = [];
  D.pags.forEach((p, n) => { for (const q of comps(p)) try { if (p === P() && q.includes(c[0][0])) continue; const r = aOCL(p, q), e = r.comod ? 0 : prueba(r.mol); if (e) H1.push({ n, q, e, p, nom: nombreDe(r.mol) }); } catch { } }); BANCO.forEach((b, i) => { const e = prueba(M.fromSmiles(b.smi)); if (e) B1.push({ i, e, b }); }); B1.sort((a, b) => b.e - a.e); H1.sort((a, b) => b.e - a.e);
  const et = e => e === 2 ? '<em>igual</em>' : '';
  dialogo(`<h2>Buscar esta estructura</h2><p class="nota">Aparecen las moléculas iguales y las que la contienen.</p><h3>En tus hojas (${H1.length})</h3>${H1.length ? `<div class="gal">${H1.map((r, j) => `<button data-h="${j}">${mini(deOCL(aOCL(r.p, r.q).mol))}<span>${esc(r.nom || 'Molécula')} · hoja ${r.n + 1}${et(r.e)}</span></button>`).join('')}</div>` : '<p class="nota">No está en otro lugar de tus hojas.</p>'}<h3>En el banco de moléculas (${B1.length})</h3>${B1.length ? `<div class="gal">${B1.slice(0, 40).map(r => `<button data-b="${r.i}">${mini(deSmiles(r.b.smi))}<span>${esc(r.b.nombre)}${et(r.e)}</span></button>`).join('')}</div>` : '<p class="nota">Ninguna del banco la contiene.</p>'}<div class="pie"><button id="bu0">Cerrar</button></div>`, 'ancho3');
  $('#bu0').onclick = () => dlg.close(); dlg.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { dlg.close(); insertar(deSmiles(BANCO[b.dataset.b].smi)); }); dlg.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { const r = H1[b.dataset.h]; dlg.close(); if (enInf()) return avisar('Está en la hoja ' + (r.n + 1) + ' de Estructura'); irHoja(r.n); usar({ t: 'sel' }); sel = new Set(selDe(r.q)); todo(); });
}
// --- SMILES e InChI ---
// OpenChemLib marca mal (/ y \) los dobles enlaces con dos grupos en un mismo carbono: se vuelven a repartir y se comprueba que siga siendo la misma molécula
const idSin = m => { const c = m.getCompactCopy(); c.removeExplicitHydrogens(); return c.getIDCode(); };
function smiDe(mol) {
  const s = mol.toIsomericSmiles(); if (!/[/\\]/.test(s)) return s; const mk = [], db = new Set(), pila = [], an = {}, rs = []; let u = -1, n = 0, b = '';
  for (const t of s.matchAll(/\[[^\]]*\]|Br|Cl|%\d\d|./g)) {
    const c = t[0]; if (c === '(') pila.push(u); else if (c === ')') u = pila.pop(); else if (c === '.') u = -1; else if (c === '/' || c === '\\') { b = c; mk.push({ i: t.index, de: u, a: null, v: c === '/' ? 1 : -1 }); } else if (/^[-=#:$~]$/.test(c)) b = c;
    else if (/^(\d|%)/.test(c)) { const k = c.replace('%', ''), m = b === '/' || b === '\\' ? mk.at(-1) : null; if (k in an) { const o = an[k]; delete an[k]; if (b === '=' || o.b === '=') db.add(u).add(o.u); if (m) m.a = o.u; if (o.m) o.m.a = u; } else an[k] = { u, b, m }; b = ''; }
    else { if (b === '=') db.add(u).add(n); else if (b === '/' || b === '\\') mk.at(-1).a = n; u = n++; b = ''; }
  }
  const en = {}; mk.forEach((m, i) => { for (const [x, g] of [[m.de, 1], [m.a, -1]]) if (db.has(x)) (en[x] ||= []).push([i, g]); }); const pares = Object.values(en).filter(l => l.length > 1).map(([x, y]) => [x[0], y[0], -x[1] * y[1]]);
  if (pares.every(([x, y, g]) => mk[x].v === g * mk[y].v)) return s; // no hay contradicción
  const gr = mk.map(() => 0), sg = []; for (let i = 0; i < mk.length; i++) if (!gr[i]) { gr[i] = rs.push(i); sg[i] = 1; const c = [i]; while (c.length) { const q = c.pop(); for (const [x, y, g] of pares) for (const [d, e] of [[x, y], [y, x]]) if (d === q && !gr[e]) { gr[e] = gr[i]; sg[e] = sg[d] * g; c.push(e); } } }
  if (rs.length > 12) return s; const id = idSin(mol), l = [...s]; for (let k = 0; k < 1 << rs.length; k++) { mk.forEach((m, i) => l[m.i] = sg[i] * (k >> gr[i] - 1 & 1 ? -1 : 1) > 0 ? '/' : '\\'); const r = l.join(''); try { if (idSin(M.fromSmiles(r)) === id) return r; } catch { } } return s;
}
function codigos() {
  const p = P(), at = atomosSel(), c = comps(p, at.length ? at : Object.keys(p.a)), una = at.length || c.length === 1 ? c[0] : null, r = una && aOCL(p, una), m = r && !r.comod ? r.mol : null, sm = m ? smiDe(m) : '';
  dialogo(`<h2>Códigos de la estructura</h2>${m ? `<label class="campo"><span>SMILES</span><span class="cop"><input id="q1" readonly value="${esc(sm)}"><button data-q="#q1">Copiar</button></span></label><label class="campo"><span>InChI</span><span class="cop"><input id="q2" readonly placeholder="Calculando…"><button data-q="#q2" disabled>Copiar</button></span></label><p class="nota">Sirven para buscar la molécula en otras páginas y programas.</p>` : '<p class="nota">Elige una molécula para ver sus códigos.</p>'}<h3>Dibujar desde un código SMILES</h3><span class="cop"><input id="q3" placeholder="Ejemplo: CCO" aria-label="Código SMILES"><button id="q4" class="pri">Dibujar</button></span><p class="aviso" id="q5" hidden></p><div class="pie"><button id="q0">Cerrar</button></div>`);
  $('#q0').onclick = () => dlg.close(); const dib = () => { const s = $('#q3').value.trim(); if (!s) return; try { const f = deSmiles(s); if (!f.at.length) throw 0; dlg.close(); insertar(f); } catch { $('#q5').hidden = false; $('#q5').textContent = 'Ese código SMILES no es válido.'; } }; $('#q4').onclick = dib; $('#q3').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); dib(); } };
  dlg.querySelectorAll('[data-q]').forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText($(b.dataset.q).value); b.textContent = 'Copiado'; } catch { $(b.dataset.q).select(); } });
  if (m) { const e = $('#q2'); aInchi(m).then(s => { e.value = s; e.nextElementSibling.disabled = false; }).catch(() => { e.placeholder = 'No se pudo calcular en este navegador'; }); }
}
function nombrar() {
  const c = objetivo(); if (!c) return; const p = P(); let sin = 0; for (const q of c) { const f = formulaDe(p, q), r = aOCL(p, q), nom = r.comod ? null : nombreMol(r.mol); if (!nom) sin++; if (!nom && !f) continue; const s = nom || f.txt, b = cajaAt(p, q), x = (b[0] + b[2]) / 2, y = b[3] + 12, ya = Object.values(p.o).some(o => o.t === 'text' && o.s === s && Math.abs(o.y - y) < 14 && o.x < x && o.x + ancho(s, 13) > x); if (!ya) p.o[nid()] = { t: 'text', s, size: 13, x: x - anchoT(tramos(s, !nom), 13) / 2, y, ...(nom ? {} : { chem: 1 }) }; } hecho(); if (sin) avisar('No sé nombrar esta molécula: se escribió la fórmula');
}
// --- péptidos ---
const AAS = () => RADL.filter(r => r.g.startsWith('Amino')), UNA = 'Gly G Ala A Val V Leu L Ile I Pro P Phe F Tyr Y Trp W Ser S Thr T Cys C Met M Asn N Gln Q Asp D Glu E Lys K Arg R His H'.split(' ');
function leePep(s) { s = s.trim(); if (!s) return []; const T = Object.fromEntries(AAS().map(r => [r.txt.toLowerCase(), r])), U1 = {}; for (let i = 0; i < UNA.length; i += 2) U1[UNA[i + 1]] = T[UNA[i].toLowerCase()]; const p = s.split(/[\s\-–,;.]+/).filter(Boolean); if (p.every(x => T[x.toLowerCase()])) return p.map(x => T[x.toLowerCase()]); const j = p.join(''); return j === j.toUpperCase() && [...j].every(c => U1[c]) ? [...j].map(c => U1[c]) : null; }
const smiPep = l => l.map((r, i) => i < l.length - 1 ? r.smi.slice(0, -1) : r.smi).join('');
function peptidos() {
  dialogo(`<h2>Armar un péptido</h2><label class="campo"><span>Aminoácidos, del extremo NH₂ al COOH</span><input id="pe" placeholder="Ejemplo: Ala-Gly-Ser" autocomplete="off"></label><div class="chips aas">${AAS().map(r => `<button type="button" data-a="${r.txt}" title="${esc(r.nombre)}">${r.txt}</button>`).join('')}</div><div id="pv" class="pvp"></div><p class="aviso" id="px" hidden></p><div class="pie"><button id="p2">Unir uno a mi molécula…</button><button id="p0">Cancelar</button><button id="p1" class="pri" disabled>Poner en la hoja</button></div>`, 'ancho2');
  let f = null; const ver = () => { const l = leePep($('#pe').value), mal = l === null, muchos = l?.length > 10; $('#px').hidden = !(mal || muchos); $('#px').textContent = mal ? 'Hay un aminoácido que no reconozco. Usa abreviaturas de tres letras, o de una en mayúsculas.' : 'Hasta 10 aminoácidos, para que entre en la hoja.'; f = l?.length && !muchos ? deSmiles(smiPep(l)) : null; if (f && f.at[0].x > f.at.at(-1).x) { f.at.forEach(a => a.x = -a.x); f.bo.forEach(b => b.st = otraC(b.st)); } /* el NH₂ a la izquierda */ $('#pv').innerHTML = f ? mini(f, '100%', 170) : '<p class="nota">Toca los aminoácidos en orden y aquí verás el péptido.</p>'; $('#p1').disabled = !f; };
  $('#pe').oninput = ver; dlg.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const i = $('#pe'); i.value = (i.value.trim() ? i.value.trim().replace(/-$/, '') + '-' : '') + b.dataset.a; ver(); }); ver(); $('#pe').focus(); $('#p0').onclick = () => dlg.close(); $('#p2').onclick = () => { dlg.close(); ventRad(2); };
  const ok = () => { if (!f) return; dlg.close(); insertar(f, { esc: Math.min(1, (W() - 80) / f.w) }); }; $('#p1').onclick = ok; $('#pe').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } };
}
const conFlecha = f => { const i = flechaU(); if (i) return f(i); const n = flechas(P()).length; if (!n) return avisar('Dibuja primero la flecha de la reacción'); if (f === pideCond) { usar({ t: 'cond' }); todo(); return avisar('Haz clic en la flecha que quieres completar'); } avisar('Hay varias flechas: elige una con la flecha de Seleccionar'); };
const cmdEstr = { taut: verTaut, ver3d: ver3D, buscar: buscarEst, nombrar, cadena: cadenaPral, codigos, polim: polimero, condic() { conFlecha(pideCond); }, tabreac() { conFlecha(tablaReac); }, aminos() { conHerr(); peptidos(); } };
const sinMol = () => enInf() ? !dd || !Object.keys(P().a).length : !Object.keys(P().a).length;

// --- barra ---
Object.assign(FLY, { enl2: 'Otros enlaces', fle: 'Flechas', ele: 'Flechas de electrones' });
const convB = k => `<span class="conv" data-fly="${k}">${boton(secN(FLY[k]), FL[k] || 0)}<i></i></span>`;
const barraEst = () => secc('Editar') + acciones(['lazo']) + secc('Borrar') + '<i></i>' + secc('Formas de dibujar') + '<i></i>' + secc('Enlaces') + convB('enl2') + secc('Configuración') + secc('Deslocalizado') + secc('Enlace al frente') + '<i></i>' + convB('fle') + convB('ele') + secc('Más') + acciones(['condic', 'tabreac']) + secc('Mapa') + acciones(['polim']) + '<i></i>' + secc('Posición por enlace') + acciones(['girai', 'girad', 'voltx', 'volty']) + '<i></i>' + acciones(['instante', 'ordenar', 'hs', 'taut']) + secc('Tijeras') + acciones(['ver3d', 'aminos', 'estilo']);
