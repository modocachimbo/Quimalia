// ===== Tipos de fórmula: topológica, semidesarrollada y desarrollada =====
// Medidas sacadas de las hojas de ejercicios de la editorial: Poppins 8,2 pt, línea 1 pt, enlace de 7,4 mm; en la recta, 9,2 mm a lo largo y 7,4 mm hacia los lados.
const TIPOF = [null, { n: 'Topológica', ...ESTN }, { n: 'Semidesarrollada', ca: 'todo', ci: 0, f: 6, b: 0, t: 11, w: 1.3, l: 35, co: 0, tf: 2 }, { n: 'Desarrollada', ca: 'todo', ci: 0, f: 6, b: 0, t: 11, w: 1.3, l: 28, co: 3, tf: 3 }];
const estTipo = k => { const { n, ...s } = TIPOF[k]; return s; };
function rectaDe(p, c, L, V) { // la cadena principal en línea recta y las ramas hacia arriba o abajo; null si no conviene
  const g = grafo(p), en = new Set(c.map(String)), R = anillos(p, g), ani = new Set(); for (const i in R) if (R[i] && en.has(String(R[i][0]))) R[i].forEach(a => ani.add(String(a)));
  const ve = (i, no) => g[i].filter(e => en.has(String(e.n)) && !no.has(String(e.n))).map(e => ({ n: String(e.n), o: e.b.o })), H = i => p.a[i].el === 'H';
  if (Object.values(p.b).some(b => en.has(String(b.a)) && (CUNA(b.st) || b.pv))) return null; // con cuñas se respeta el dibujo
  const libres = c.filter(i => !ani.has(i) && !H(i)); if (!libres.length) return null;
  let cad = []; try { const s = numDe(p, c); if (s) cad = c.filter(i => s[i]).sort((a, b) => s[a] - s[b]); } catch { }
  const larga = (i, no) => { let m = [i]; const s = new Set([...no, i]); for (const e of ve(i, s)) if (!ani.has(e.n) && !H(e.n)) { const r = [i, ...larga(e.n, s)]; if (r.length > m.length) m = r; } return m; };
  if (cad.some(i => ani.has(i))) { const r = c.filter(i => !ani.has(i) && !H(i)).map(i => larga(i, new Set())).reduce((a, b) => b.length > a.length ? b : a, []); if (r.length < 2) return null; cad = r; }
  if (!cad.length) { const k = libres.map(i => larga(i, new Set())).reduce((a, b) => b.length > a.length ? b : a, []); cad = k; }
  const fin = i => { const v = ve(i, new Set()), n = e => p.a[e.n].el; return grupo(p.a[i]) || v.some(e => e.o === 3 && n(e) === 'N') || (v.some(e => e.o === 2 && n(e) === 'O') && (v.some(e => e.o === 1 && (n(e) === 'O' || n(e) === 'N')) || v.filter(e => n(e) === 'C').length < 2)); };
  const sigue = u => { for (let k = 0; k < 40; k++) { const i = u.at(-1), no = new Set([...cad, ...u]), q = ve(i, no).filter(e => !ani.has(e.n) && !H(e.n) && !(e.o === 2 && p.a[e.n].el === 'O')).map(e => larga(e.n, no)).sort((a, b) => b.length - a.length)[0]; if (!q) break; u.push(...q); } return u.slice(1); };
  if (fin(cad[0]) && !fin(cad.at(-1))) cad.reverse(); cad = [...sigue([cad[0]]).reverse(), ...cad]; cad = [...cad, ...sigue([cad.at(-1)])];
  const inv = ani.size ? (() => { const cc = c.filter(i => !H(i)), r = aOCL(p, cc, false), m = r.mol; for (const i of cc) m.setAtomMapNo(r.mp[i], +cc.indexOf(i) + 1, false); m.inventCoordinates(); const f = {}; for (let k = 0; k < m.getAllAtoms(); k++) f[cc[m.getAtomMapNo(k) - 1]] = [m.getAtomX(k), m.getAtomY(k)]; const b = Object.values(p.b).filter(b => f[b.a] && f[b.b]).map(b => Math.hypot(f[b.a][0] - f[b.b][0], f[b.a][1] - f[b.b][1])), e = V / (b.reduce((a, b) => a + b) / b.length); for (const k in f) f[k] = f[k].map(x => x * e); for (const i of cc) { const h = g[i].filter(x => H(x.n)).map(x => x.n); abanico(g[i].filter(x => !H(x.n)).map(x => [f[x.n][0] - f[i][0], f[x.n][1] - f[i][1]]), h.length).forEach(([x, y], q) => f[h[q]] = [f[i][0] + x * V * .9, f[i][1] + y * V * .9]); } return f; })() : null;
  const pos = {}, cadS = new Set(cad); cad.forEach((i, k) => pos[i] = [k * L, 0]);
  const talla = (i, no) => 1 + ve(i, no).reduce((t, e) => t + talla(e.n, new Set([...no, i])), 0), DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const rama = (i, de, d, f, sal) => { // coloca i junto a «de» en la dirección d; las ramas siguientes, en cruz
    const [x, y] = sal[de] || pos[de]; if (ani.has(i)) { const s = [], q = [i], v = new Set([i, de]); while (q.length) { const u = q.pop(); s.push(u); for (const e of ve(u, v)) { v.add(e.n); q.push(e.n); } } const a = Math.atan2(d[1], d[0]) - Math.atan2(inv[i][1] - inv[de][1], inv[i][0] - inv[de][0]); for (const u of s) { const X = inv[u][0] - inv[de][0], Y = inv[u][1] - inv[de][1]; sal[u] = [x + d[0] * V * (f - 1) + X * Math.cos(a) - Y * Math.sin(a), y + d[1] * V * (f - 1) + X * Math.sin(a) + Y * Math.cos(a)]; } return; }
    sal[i] = [x + d[0] * (d[0] ? L : V) * f, y + d[1] * V * f]; const h = ve(i, new Set([de])).sort((a, b) => talla(b.n, new Set([i])) - talla(a.n, new Set([i]))), D = [d, [d[1], d[0]], [-d[1], -d[0]]]; h.slice(0, 3).forEach((e, k) => rama(e.n, i, h.length === 2 && !d[0] && !H(h[0].n) && talla(h[0].n, new Set([i])) === talla(h[1].n, new Set([i])) ? D[k + 1] : D[k], 1, sal)); };
  const an = i => { const t = H(i) ? 12 : p.a[i].el === 'C' && ani.has(i) ? 4 : grupo(p.a[i]) ? 30 : 22; return t / 2; }, mal = (A, B) => { let t = 0; for (const i in A) for (const j in B) { if (i === j || g[i].some(e => String(e.n) === j)) continue; const dx = Math.abs(A[i][0] - B[j][0]), dy = Math.abs(A[i][1] - B[j][1]); if (dy < 13 && dx < an(i) + an(j) + 1) t++; } const seg = S => Object.values(p.b).filter(b => S[b.a] && (S[b.b] || pos[b.b]) || S[b.b] && pos[b.a]).map(b => [S[b.a] || pos[b.a], S[b.b] || pos[b.b]]); for (const [a, b] of seg(A)) for (const [q, r] of seg(B)) { const z = (P, Q, R) => (Q[0] - P[0]) * (R[1] - P[1]) - (Q[1] - P[1]) * (R[0] - P[0]); if (z(a, b, q) * z(a, b, r) < -1 && z(q, r, a) * z(q, r, b) < -1) t += 2; } return t; };
  const ramas = cad.map((i, k) => ({ i, k, h: ve(i, cadS).sort((a, b) => talla(b.n, cadS) - talla(a.n, cadS)) })).sort((a, b) => b.h.every(e => H(e.n)) - a.h.every(e => H(e.n)) || Math.max(0, ...b.h.map(e => talla(e.n, cadS))) - Math.max(0, ...a.h.map(e => talla(e.n, cadS))));
  for (const { i, k, h } of ramas) { if (!h.length) continue; const ex = k === 0 ? [[-1, 0]] : []; if (k === cad.length - 1) ex.push([1, 0]); const AR = [0, -1], AB = [0, 1], sube = h.some(e => p.a[e.n].el === 'O'); let m = null;
    const ops = h.length === 1 ? (sube ? [[AR], [AB], ...ex.map(x => [x])] : [[AB], [AR], ...(H(h[0].n) ? ex.map(x => [x]).reverse() : [])]) : h.length === 2 ? [[AB, AR], [AR, AB]] : [[AB, AR, ex[0]], [AR, AB, ex[0]], [ex[0], AB, AR]]; if ((H(h[0].n) || ani.has(h[0].n)) && ex.length && h.length === 1) ops.unshift([ex.at(-1)]); if (ani.has(h[0].n) && ex.length && h.length > 1) ops.unshift([ex.at(-1), AB, AR]); if (h.length > 2 + ex.length) return null;
    for (const f of [1, 1.9, 2.8]) for (const o of ops) { const s = {}; h.forEach((e, q) => rama(e.n, i, o[q] || ex[1] || AB, o[q]?.[0] ? 1 : H(e.n) ? 1 : f, s)); const t = mal(s, pos) * 10 + mal(s, s) * 5 + f; if (!m || t < m.t - .01) m = { t, s }; } Object.assign(pos, m.s); }
  return c.every(i => pos[i]) ? pos : null;
}
function llevaA(p, c, at) { // conserva el centro
  const q = (f, l) => (Math.min(...l.map(f)) + Math.max(...l.map(f))) / 2, x = q(i => p.a[i].x, c), y = q(i => p.a[i].y, c), u = q(i => at[i][0], c), v = q(i => at[i][1], c); for (const i of c) { p.a[i].x = x + at[i][0] - u; p.a[i].y = y + at[i][1] - v; delete p.a[i].z; }
}
function aTipo(p, c, k, s0 = estilosDe(p)(c[0]).tf) { // pasa una molécula a otro tipo de fórmula
  const T = estTipo(k); c = c.map(String);
  let g = grafo(p); const hs = c.filter(i => p.a[i].el === 'H' && g[i].length === 1 && !p.a[i].q && !p.a[i].iso); if (hs.length && hs.length < c.length && (s0 === 3 || k === 3)) { const raiz = c.find(i => p.a[i].el !== 'H'); borrar(p, hs.map(i => 'a' + i)); c = [...componente(p, [raiz])].map(String); }
  for (const i of c) for (const q of ['ver', 'oc', 'es']) delete p.a[i][q]; if (c.length < 2) { if (k === 3) hExp(p, c, T.l); return [...componente(p, [c[0]])].map(String); }
  for (const i of [...c]) if (GRUPOS[p.a[i]?.el]?.smi && (k === 1 && s0 === 2 || k === 3)) despliega(p, i); c = [...componente(p, [c[0]])].map(String);
  if (k === 2) { const raiz = c[0]; abrevia(p, new Set(c), ['COOH', 'CHO', 'NO2', 'CN', 'CONH2']); c = [...componente(p, [p.a[raiz] ? raiz : c.find(i => p.a[i])])].map(String); }
  g = grafo(p); const R = anillos(p, g), anB = Object.keys(p.b).filter(i => c.includes(String(p.b[i].a)) && R[i]);
  for (const i of anB) { const b = p.b[i], r = R[i]; if (k === 2) { p.a[b.a].el === 'C' && (p.a[b.a].oc = 1); p.a[b.b].el === 'C' && (p.a[b.b].oc = 1); if (r.length === 6) b.ci = 1; } else if (b.ci === 1 && s0 === 2) delete b.ci; }
  const normal = () => { const v = formasDe(p, c)[0]; for (const i in v.bo) { const [st, a, b] = v.bo[i]; Object.assign(p.b[i], { st, a, b }); } llevaA(p, c, v.at); escalaM(p, c, (k === 2 ? 28 : T.l) / largoM(p, c)); };
  if (k === 1) { if (s0 >= 2) normal(); else escalaM(p, c, T.l / largoM(p, c)); }
  else { if (k === 3) { hExp(p, c, T.l); c = [...componente(p, [c[0]])].map(String); } const q = rectaDe(p, c, k === 3 ? 30 : T.l, k === 3 ? 26 : 28); if (q) llevaA(p, c, q); else { const m = k === 3 ? c.filter(i => p.a[i].el === 'H') : []; if (m.length) { borrar(p, m.map(i => 'a' + i)); c = c.filter(i => p.a[i]); } if (s0 >= 2 || k === 2) normal(); else escalaM(p, c, T.l / largoM(p, c)); if (k === 3) hExp(p, c, T.l); } c = [...componente(p, [c[0]])].map(String); }
  return c;
}
function abanico(rt, n) { // direcciones libres para n hidrógenos; rt: direcciones ya ocupadas
  if (!n) return []; const cr = [[0, 1], [0, -1], [-1, 0], [1, 0]].filter(([x, y]) => !rt.some(([u, v]) => x * u + y * v > .8 * Math.hypot(u, v)));
  if (rt.every(([u, v]) => Math.abs(u) < .5 || Math.abs(v) < .5) && cr.length >= n) { if (rt.length === 1) cr.sort(([x, y], [u, v]) => (x * rt[0][0] + y * rt[0][1]) - (u * rt[0][0] + v * rt[0][1])); return cr.slice(0, n); }
  const th = rt.map(([x, y]) => Math.atan2(y, x)).sort((x, y) => x - y); let gap = 2 * Math.PI, ini = th[0] ?? 0, m = 0; if (th.length > 1) th.forEach((t, k) => { const d = (k + 1 < th.length ? th[k + 1] : th[0] + 2 * Math.PI) - t; if (d > m + .01) { m = d; gap = d; ini = t; } });
  return Array.from({ length: n }, (_, k) => { const t = ini + gap * (k + 1) / (th.length ? n + 1 : n); return [Math.cos(t), Math.sin(t)]; });
}
function hExp(p, c, L) { // todos los hidrógenos escritos, hacia afuera
  const g = grafo(p); for (const i of c) { const a = p.a[i]; if (grupo(a) || a.el === 'H') continue; for (const [x, y] of abanico(g[i].map(e => [p.a[e.n].x - a.x, p.a[e.n].y - a.y]), valencia(a, suma(g, i)).h)) unirAt(p, i, nuevoAtomo(p, a.x + x * L * .9, a.y + y * L * .9, 'H', {})); }
}
function ponTipo(k, una, co) { // lo elegido o toda la hoja; co: estilo de color que se conserva
  const T = { ...estTipo(k), ...(co === undefined ? {} : { co }) }, p = P(), l = una ? molsSel() : (() => { const v = new Set(Object.keys(p.a)), r = []; while (v.size) { const c = [...componente(p, [v.values().next().value])]; c.forEach(i => v.delete(String(i))); r.push(c); } return r; })(), todosIds = [], de = estilosDe(p), s0 = l.map(c => de(c[0]).tf); if (!una) { D.carbono = T.ca; D.est = estDoc(T); BL = T.l; }
  for (const [j, c] of l.entries()) { const d = aTipo(p, c, k, s0[j]); if (una) for (const i of d) p.a[i].es = cadEst(T); todosIds.push(...d); }
  if (sel.size) sel = new Set(selDe(todosIds)); hecho(); avisar(`Fórmula ${TIPOF[k].n.toLowerCase()}`);
}
// Estilo «Libro universitario»: un color por grupo funcional, en sus átomos y enlaces
const GRC = { ac: ['Ácido', '#d62839'], es: ['Éster', '#d9650a'], am: ['Amida', '#8b4513'], al: ['Aldehído', '#c9258f'], ce: ['Cetona', '#0d8390'], oh: ['Alcohol', '#2563eb'], et: ['Éter', '#6b8500'], nh: ['Amina', '#7c3aed'], cn: ['Nitrilo', '#0f4c81'], no: ['Nitro', '#a3195b'], ha: ['Haluro', '#169447'], sh: ['Azufre', '#75610a'], en: ['Alqueno y alquino', '#b07d00'] };
const GRN = ['Números', '#4f46e5'], colGC = (k, g = D.gc) => { const c = g?.[k]; return c ? c[0] === '-' ? '#000' : c : (k === 'num' ? GRN : GRC[k])[1]; };
const grupoTxt = d => /^(CO2H|COOH|HOOC)$/.test(d) ? 'ac' : /^(COO|CO2|OCO|OAc)/.test(d) ? 'es' : /^(CON|NHCO|NHAc)/.test(d) ? 'am' : /^(CHO|OHC)$/.test(d) ? 'al' : /^COCl|^COBr/.test(d) ? 'ha' : /^CO[CPA]/.test(d) ? 'ce' : /^(CN|NC)$/.test(d) ? 'cn' : /^NO2?$|^ONO/.test(d) ? 'no' : /^(S|PhS)/.test(d) ? 'sh' : /^OH$/.test(d) ? 'oh' : /^O/.test(d) ? 'et' : /^N/.test(d) ? 'nh' : /^(F|Cl|Br|I|CF|CCl|CH2(Cl|Br|F|I))/.test(d) ? 'ha' : '';
function colGrupos(p, g, R) {
  const A = {}, B = {}, E = i => p.a[i].el, hal = i => /^(F|Cl|Br|I)$/.test(E(i)), v = (i, f = () => 1) => g[i].filter(e => E(e.n) !== 'H' && !SUELTO(e.b.st) && f(e)), pon = (k, as, bs) => { const c = colGC(k); for (const i of as) A[i] ??= c; for (const i of bs) B[i] ??= c; }, Cs = i => E(i) === 'C' || !!grupo(p.a[i]);
  const arom = e => { const r = R[e.i]; return r && r.every(i => v(i, x => x.b.o === 2 && r.some(j => j == x.n)).length || (r.length === 5 && /^[NOS]$/.test(E(i)))); };
  const org = i => v(i, e => Cs(e.n)).length;
  for (const i in p.a) { const gr = grupo(p.a[i]); if (gr && !gr.com) { const k = grupoTxt(String(p.a[i].el)) || grupoTxt(String(gr.d)); if (k) pon(k, [i], []); } }
  for (const i in p.a) if (E(i) === 'N') { const o = v(i, e => E(e.n) === 'O' && v(e.n).length === 1); if (o.length === 2) pon('no', [i, ...o.map(e => e.n)], o.map(e => e.i)); }
  for (const i in p.a) if (E(i) === 'C') {
    const t = v(i, e => e.b.o === 3 && E(e.n) === 'N')[0]; if (t) { pon('cn', [i, t.n], [t.i]); continue; }
    const o = v(i, e => e.b.o === 2 && E(e.n) === 'O')[0]; if (!o) continue;
    const s = v(i, e => e.b.o === 1), q = s.find(e => E(e.n) === 'O'), n = s.find(e => E(e.n) === 'N'), x = s.find(e => hal(e.n)), m = q || n || x, k = q ? v(q.n).length > 1 ? 'es' : 'ac' : n ? 'am' : x ? 'ha' : s.length < 2 ? 'al' : 'ce';
    pon(k, [i, o.n, ...(m ? [m.n] : [])], [o.i, ...(m ? [m.i] : [])]); if (k === 'al') g[i].filter(e => E(e.n) === 'H').forEach(e => pon(k, [e.n], [e.i]));
  }
  for (const i in p.a) { if (A[i] || !org(i)) continue; const l = v(i), k = E(i) === 'O' ? l.length > 1 ? 'et' : l[0].b.o === 1 ? 'oh' : '' : E(i) === 'N' ? 'nh' : E(i) === 'S' ? 'sh' : hal(i) ? 'ha' : ''; if (k) pon(k, [i], l.filter(e => !arom(e)).map(e => e.i)); }
  for (const i in p.b) { const b = p.b[i], e = { i }; if (b.o > 1 && E(b.a) === 'C' && E(b.b) === 'C' && !arom(e)) pon('en', [b.a, b.b], [i]); }
  for (const i in p.a) if (E(i) === 'H' && !A[i]) { const e = g[i][0]; A[i] = e && E(e.n) !== 'C' && A[e.n] || '#000'; if (e && A[i] !== '#000') B[e.i] ??= A[i]; }
  return { a: A, b: B };
}
