// ===== Posición (girar, agrandar, girar en 3D, lazo) y formas de dibujar (normal, continuo, cadenas) =====
let elAct = 'C', contA = null, contU = null, girC = null, ulDib = { t: 'el', el: 'C' };
const esEl = t => t.t === 'el' && !t.ver && (SIM.includes(t.el) || Object.hasOwn(ISO, t.el)), MODOS = ['cont', 'chain'];
const elegido = t => t === 'normal' ? esEl(tool) : JSON.stringify(t) === JSON.stringify(tool) || (MODOS.includes(tool.t) && t.t === 'el' && !t.ver && t.el === elAct);
const enDib = () => U.dib === 1 || (U.dib === 2 && ddv === 2);

// Hoja en blanco: como no hay nada que elegir, solo quedan activas las formas de dibujar, con el carbono
const vaciaU = () => enInf() ? !Object.values(D.inf?.cap || {}).some(q => claves(q).length) : !claves(P()).length;
function alInicio() { if (!enDib() && (!enInf() || dd) && vaciaU() && ['sel', 'del'].includes(tool.t)) usar({ t: 'el', el: 'C' }, 1); }
function apagaU() { const v = vaciaU(); $$('#barra2 .me [data-t]').forEach(b => { const [i, j] = b.dataset.t.split(','); b.disabled = v && ['sel', 'del'].includes(TOOLS[i][1][j][0].t); }); $$('#atomos .conv').forEach(c => { if ('A Cq'.split(' ').includes(c.dataset.fly)) { c.classList.toggle('no', v); c.querySelector('button').disabled = v; } }); }

// Caja con esquinas y centro que se puede mover
const cajaG = () => { const p = P(), ks = [...sel].filter(k => k[0] !== 'b' && item(p, k)); return ks.length ? unir([...atomosSel().map(i => 'a' + i), ...ks.filter(k => k[0] === 'o')].map(k => caja(p, k, 9))).map((v, i) => v + (i < 2 ? -7 : 7)) : null; };
const hayG = () => tool.t === 'sel' && (tool.giro || tool.g3) && !(sel.size === 1 && [...sel][0][0] === 'o') && (sel.size > 1 || atomosSel().length > 1);
const cenG = c => girC && girC.k === [...sel].join() ? girC : { x: (c[0] + c[2]) / 2, y: (c[1] + c[3]) / 2 };
const dentroG = (x, y) => { if (!hayG()) return false; const c = cajaG(); return x > c[0] && x < c[2] && y > c[1] && y < c[3]; };
const esqG = c => [[c[0], c[1], c[2], c[3]], [c[2], c[1], c[0], c[3]], [c[2], c[3], c[0], c[1]], [c[0], c[3], c[2], c[1]]]; // esquina y su opuesta
function agarraG(x, y) { // qué manija hay bajo el puntero
  if (!hayG() || !tool.giro) return null; const c = cajaG(), e = esqG(c).find(q => dist(q[0], q[1], x, y) < 9); if (e) return { modo: 'escala', ox: e[2], oy: e[3], d0: dist(...e) };
  const m = cenG(c); return dist(m.x, m.y, x, y) < 8 ? { modo: 'centro' } : null;
}
function pintaG() {
  if (!hayG() || arrastre?.modo === 'caja') return ''; const c = cajaG(), m = cenG(c), w = c[2] - c[0], h = c[3] - c[1], az = 'stroke="#4f46e5"';
  if (tool.g3) { const A = arrastre?.modo === 'g3' && arrastre, r = A ? A.r : Math.hypot(w, h) / 2 + 4, x = A ? A.cx : (c[0] + c[2]) / 2, y = A ? A.cy : (c[1] + c[3]) / 2; return `<g fill="none" ${az} opacity=".55"><circle cx="${x}" cy="${y}" r="${r}"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .28}" stroke-dasharray="4 3"/><ellipse cx="${x}" cy="${y}" rx="${r * .28}" ry="${r}" stroke-dasharray="4 3"/></g>`; }
  return `<rect x="${c[0]}" y="${c[1]}" width="${w}" height="${h}" fill="none" ${az} stroke-dasharray="4 3"/>` + (arrastre?.modo === 'girar' ? '' : esqG(c).map(q => `<rect x="${q[0] - 4.500}" y="${q[1] - 4.500}" width="9" height="9" rx="1.500" fill="#fff" ${az} stroke-width="1.500"/>`).join('')) + `<g stroke="#c62839" stroke-width="1.500" fill="none"><circle cx="${m.x}" cy="${m.y}" r="5" fill="#fff"/><path d="M${m.x - 9} ${m.y}h18M${m.x} ${m.y - 9}v18"/></g>`;
}
const rotulo = (x, y, s) => `<text x="${x}" y="${y}" font-size="14" font-family="sans-serif" fill="#4f46e5" font-weight="bold" stroke="#fff" stroke-width="3" paint-order="stroke">${s}</text>`;
function escalaG(A, x, y) {
  const f = Math.max(.2, Math.min(6, dist(x, y, A.ox, A.oy) / A.d0)), X = v => A.ox + (v - A.ox) * f, Y = v => A.oy + (v - A.oy) * f;
  for (const [o, v] of A.f) { for (const k of ['x', 'x1', 'x2', 'cx']) if (v[k] !== undefined) o[k] = X(v[k]); for (const k of ['y', 'y1', 'y2', 'cy']) if (v[k] !== undefined) o[k] = Y(v[k]); if (v.pts) o.pts = v.pts.map(q => [X(q[0]), Y(q[1])]); if (v.size) o.size = Math.max(8, Math.min(60, Math.round(v.size * f))); if (v.w) o.w = v.w * f; }
  for (const [o, z] of A.z) o.z = z * f; A.previa = rotulo(x + 12, y - 10, Math.round(f * 100) + ' %');
}
// Giro en 3D: cada átomo recuerda su profundidad (z); las cuñas se invierten al ver la molécula por detrás
function empiezaG3() {
  const p = P(), at = atomosSel(), c = cajaG(), g = grafo(p), cz = at.reduce((s, i) => s + (p.a[i].z || 0), 0) / at.length, cu = [];
  const v0 = Object.fromEntries(at.map(i => [i, [p.a[i].x, p.a[i].y, (p.a[i].z || 0) - cz]])); for (const b of Object.values(p.b)) if (CUNA(b.st) && v0[b.a] && v0[b.b]) cu.push([b, b.st, g[b.a].map(e => e.n).filter(n => v0[n])]);
  return { modo: 'g3', v0, cu, cz, r: Math.hypot(c[2] - c[0], c[3] - c[1]) / 2 + 4, cx: (c[0] + c[2]) / 2, cy: (c[1] + c[3]) / 2 };
}
function giraG3(A, dx, dy, libre) {
  const p = P(), pa = v => libre ? v * .6 : Math.round(v * .6 / 5) * 5, gy = pa(dx), gx = pa(-dy), b = gy * Math.PI / 180, a = gx * Math.PI / 180, cb = Math.cos(b), sb = Math.sin(b), ca = Math.cos(a), sa = Math.sin(a);
  for (const i in A.v0) { const [x0, y0, z0] = A.v0[i], x = x0 - A.cx, y = y0 - A.cy, z1 = -x * sb + z0 * cb, q = p.a[i], z = +(y * sa + z1 * ca + A.cz).toFixed(2); q.x = A.cx + x * cb + z0 * sb; q.y = A.cy + y * ca - z1 * sa; if (Math.abs(z) > .05) q.z = z; else delete q.z; }
  for (const [e, st, vs] of A.cu) { const o0 = A.v0[e.a], o1 = p.a[e.a]; let m = -1, s = cb * ca; for (let i = 0; i < vs.length; i++) for (let j = i + 1; j < vs.length; j++) { const [u, v] = [vs[i], vs[j]], c0 = (A.v0[u][0] - o0[0]) * (A.v0[v][1] - o0[1]) - (A.v0[u][1] - o0[1]) * (A.v0[v][0] - o0[0]), c1 = (p.a[u].x - o1.x) * (p.a[v].y - o1.y) - (p.a[u].y - o1.y) * (p.a[v].x - o1.x), k = Math.min(Math.abs(c0), Math.abs(c1)); if (k > m) { m = k; s = c0 * c1; } } e.st = s < 0 ? st === 'up' ? 'down' : 'up' : st; }
  const r = A.cx + A.r + 10; A.previa = rotulo(r, A.cy - 6, `↔ ${Math.round(gy)}°`) + rotulo(r, A.cy + 14, `↕ ${Math.round(gx)}°`);
}
const enLazo = (l, x, y) => { let d = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if (l[i][1] > y !== l[j][1] > y && x < (l[j][0] - l[i][0]) * (y - l[i][1]) / (l[j][1] - l[i][1]) + l[i][0]) d = !d; return d; };

// Dibujo continuo: contA es el átomo del que sale el próximo enlace
const activo = () => contA !== null && P().a[contA] ? contA : null;
function finCont(x, y, libre) {
  const p = P(), o = p.a[contA], k = tocar(x, y, true); if (k?.[0] === 'a' && k.slice(1) !== contA) { const a = p.a[k.slice(1)]; return { x: a.x, y: a.y, k: k.slice(1) }; }
  const t0 = Math.atan2(y - o.y, x - o.x), t = libre ? t0 : Math.round(t0 / (Math.PI / 12)) * Math.PI / 12, L = libre ? Math.max(12, dist(x, y, o.x, o.y)) : BL, u = o.x + L * Math.cos(t), v = o.y + L * Math.sin(t), c = Object.keys(p.a).find(i => i !== contA && visible(p.a[i]) && dist(p.a[i].x, p.a[i].y, u, v) < 10);
  return c ? { x: p.a[c].x, y: p.a[c].y, k: c } : { x: u, y: v };
}
function pintaCont() {
  if (tool.t !== 'cont' || activo() === null) return ''; const o = P().a[contA]; let s = `<circle cx="${o.x}" cy="${o.y}" r="8" fill="#c6283922" stroke="#c62839" stroke-width="1.500"/>`; if (!contU) return s;
  const k = tocar(contU[0], contU[1], true); if (k === 'a' + contA || k?.[0] === 'b') return s; const f = finCont(contU[0], contU[1], contU[2]);
  return s + ln(o.x, o.y, f.x, f.y, '#4f46e5', 2, 'stroke-dasharray="5 3"') + (f.k ? `<circle cx="${f.x}" cy="${f.y}" r="8" fill="none" stroke="#4f46e5" stroke-width="1.500"/>` : elAct === 'C' ? `<circle cx="${f.x}" cy="${f.y}" r="3" fill="#4f46e5"/>` : rotulo(f.x - 5, f.y + 5, elAct));
}
const nace = (p, de, x, y, el, ex = {}) => String(nuevoAtomo(p, x, y, el, { ...(p.a[de]?.z ? { z: p.a[de].z } : {}), ...ex }));
function brota(p, i, el, o = 1, st = '', ex = {}) { // rama nueva en el mejor ángulo
  const t = mejorAngulo(p, i, o), a = p.a[i], u = a.x + BL * Math.cos(t), v = a.y + BL * Math.sin(t), b = Object.keys(p.a).find(j => j != i && dist(p.a[j].x, p.a[j].y, u, v) < 8) || nace(p, i, u, v, el, ex); unirAt(p, i, b, o, st); return b;
}
const ciclaB = b => { if (b.st) b.st = ''; else b.o = b.o % 3 + 1; };
function clicCont(A, p, e) {
  const { k } = A, i = k?.slice(1), a = activo();
  if (A.fin) { const d = k ? i : nace(p, null, A.x, A.y, elAct), b = A.fin.k || nace(p, d, A.fin.x, A.fin.y, elAct); if (!enlace(p, d, b)) unirAt(p, d, b); contA = String(b); }
  else if (k?.[0] === 'b') ciclaB(p.b[i]);
  else if (a === null) contA = k ? i : nace(p, null, A.x, A.y, elAct);
  else if (i === a) contA = brota(p, a, elAct);
  else { const f = k ? { k: i } : finCont(...(contU || [A.x, A.y]), e.shiftKey), b = f.k || nace(p, a, f.x, f.y, elAct); if (!enlace(p, a, b)) unirAt(p, a, b); contA = String(b); }
}
function cierraCont() { if (activo() === null) return false; contA = null; todo(); return true; }
document.addEventListener('contextmenu', e => { // clic derecho: termina el trazo, o cambia entre seleccionar y dibujar
  if (!e.target.closest?.('#lienzo') || enDib() || (ddv && !dd)) return; e.preventDefault(); if (cierraCont()) return; usar(tool.t === 'sel' ? ulDib : { t: 'sel' }, 1); todo();
});
