// ===== Modo Dibujo: figuras, estilos, nodos, orden, tablas, corchetes, globos e imágenes =====
// Todo objeto con dos puntos (x1,y1)-(x2,y2) es "de puntas" o "de caja"; poli guarda pts. Estilo: lw grosor, ds trazo, fi relleno, fp trama, sh sombra, pf/pi puntas.
const TIPOP = ['line', 'arrow', 'curve', 'arc', 'bloq', 'poli'], TIPOC = ['rect', 'corch', 'globo', 'tabla', 'img', 'fig'], GIRAC = ['rect', 'corch', 'img', 'fig'], NUEVAS = ['line', 'rect', 'arc', 'poli', 'bloq', 'corch', 'globo', 'tabla', 'img'];
const ADM = { line: 'lw ds pf pi sh', arc: 'lw ds pf pi sh', poli: 'lw ds pf pi fi fp sh', rect: 'lw ds fi fp sh', bloq: 'lw ds fi fp sh', globo: 'lw ds fi fp sh', tabla: 'lw fi fp sh', corch: 'lw sh' };
const admite = (o, k) => !!ADM[o?.t]?.split(' ').includes(k) && !(o.t === 'poli' && (k[0] === 'f' ? !o.ce : k[0] === 'p' && o.ce));
const EST = {}; // estilo de lo próximo que se dibuje
const RD = Math.PI / 180, rota = (x, y, cx, cy, t) => { const c = Math.cos(t), s = Math.sin(t); return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]; };
const cen = o => ({ cx: (o.x1 + o.x2) / 2, cy: (o.y1 + o.y2) / 2, w: Math.abs(o.x2 - o.x1) / 2, h: Math.abs(o.y2 - o.y1) / 2 });
const f1 = n => (Math.round(n * 100) / 100).toString(), xy = p => f1(p[0]) + ' ' + f1(p[1]);
const lados = pts => [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))];
const capa = o => o.z ?? (o.t === 'fig' || o.t === 'img' ? -.5 : 0), ordenO = p => Object.keys(p.o).sort((a, b) => capa(p.o[a]) - capa(p.o[b]) || a - b);

// --- geometría ---
function curvas(p, ce) { // suaviza una lista de puntos (Catmull-Rom a Bézier)
  const n = p.length, q = i => ce ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))], r = [];
  for (let i = 0; i < (ce ? n : n - 1); i++) { const a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2); r.push([b, [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6], c]); } return r;
}
const bez = ([a, b, c, d], t) => { const u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); };
function arco(o) { // arco que va de un punto al otro y abre `an` grados
  const an = o.an * RD, L = dist(o.x1, o.y1, o.x2, o.y2) || .01, R = Math.abs(L / 2 / Math.sin(an / 2)), t = Math.atan2(o.y2 - o.y1, o.x2 - o.x1), s = Math.sign(an), t0 = t - an / 2, cx = o.x1 - s * R * Math.sin(t0), cy = o.y1 + s * R * Math.cos(t0), a0 = Math.atan2(o.y1 - cy, o.x1 - cx);
  return { R, t0, t1: t + an / 2, en: f => [cx + R * Math.cos(a0 + an * f), cy + R * Math.sin(a0 + an * f)] };
}
function bloque(o) { // flecha gruesa
  const L = dist(o.x1, o.y1, o.x2, o.y2) || .01, t = Math.atan2(o.y2 - o.y1, o.x2 - o.x1), g = (o.gr || 28) / 2, d = o.k === 'doble', c = Math.min(L * (d ? .45 : .7), g * 1.4), e = g * .48;
  return (d ? [[0, 0], [c, -g], [c, -e], [L - c, -e], [L - c, -g], [L, 0], [L - c, g], [L - c, e], [c, e], [c, g]] : [[0, -e], [L - c, -e], [L - c, -g], [L, 0], [L - c, g], [L - c, e], [0, e]]).map(([x, y]) => rota(o.x1 + x, o.y1 + y, o.x1, o.y1, t));
}
function globo(o) { // contorno del globo con su pico
  const { cx, cy, w, h } = cen(o), T = [o.cx, o.cy], dx = (T[0] - cx) / (w || 1), dy = (T[1] - cy) / (h || 1);
  if (o.k === 'lin') return [T, [T[0] < cx ? cx - w : cx + w, cy + h], [T[0] < cx ? cx + w : cx - w, cy + h]];
  if (o.k === 'rect') {
    const e = [[cx - w, cy - h], [cx + w, cy - h], [cx + w, cy + h], [cx - w, cy + h]]; if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) return e;
    const hor = Math.abs(dy) >= Math.abs(dx), k = hor ? (dy < 0 ? 0 : 2) : dx > 0 ? 1 : 3, b = Math.min(10, (hor ? w : h) * .4), m = hor ? Math.max(cx - w + b * 1.6, Math.min(cx + w - b * 1.6, cx + (T[0] - cx) * .5)) : Math.max(cy - h + b * 1.6, Math.min(cy + h - b * 1.6, cy + (T[1] - cy) * .5)), s = k < 2 ? 1 : -1, f = hor ? e[k][1] : e[k][0];
    e.splice(k + 1, 0, hor ? [m - s * b, f] : [f, m - s * b], T, hor ? [m + s * b, f] : [f, m + s * b]); return e;
  }
  const fuera = Math.hypot(dx, dy) > 1, a = Math.atan2(dy, dx), g = fuera ? .2 : 0, r = []; for (let i = 0; i <= 48; i++) { const t = a + g + (2 * Math.PI - 2 * g) * i / 48; r.push([cx + w * Math.cos(t), cy + h * Math.sin(t)]); } if (fuera) r.push(T); return r;
}
function contorno(o) { // puntos del borde: sirven para tocar, medir y convertir
  if (o.t === 'arc') { const a = arco(o); return Array.from({ length: 33 }, (_, i) => a.en(i / 32)); }
  if (o.t === 'poli') return o.cu ? [o.pts[0], ...curvas(o.pts, o.ce).flatMap(c => [1, 2, 3, 4, 5, 6, 7, 8].map(i => bez(c, i / 8)))] : o.pts;
  if (o.t === 'bloq') return bloque(o); if (o.t === 'globo') return globo(o); if (o.t === 'line') return [[o.x1, o.y1], [o.x2, o.y2]];
  const { cx, cy, w, h } = cen(o), r = o.t === 'rect' && o.k === 'oval' ? Array.from({ length: 48 }, (_, i) => [cx + w * Math.cos(i * Math.PI / 24), cy + h * Math.sin(i * Math.PI / 24)]) : [[cx - w, cy - h], [cx + w, cy - h], [cx + w, cy + h], [cx - w, cy + h]];
  return o.r ? r.map(p => rota(...p, cx, cy, o.r * RD)) : r;
}
const cerrado = o => ['rect', 'bloq', 'tabla', 'img', 'corch'].includes(o.t) || (o.t === 'globo' && o.k !== 'lin') || !!o.ce;
const dentroDe = (c, x, y) => { let d = false; for (let i = 0, j = c.length - 1; i < c.length; j = i++) if ((c[i][1] > y) !== (c[j][1] > y) && x < (c[j][0] - c[i][0]) * (y - c[i][1]) / (c[j][1] - c[i][1]) + c[i][0]) d = !d; return d; };
const aBorde = (c, x, y, ce) => { let m = 1e9; for (let i = ce ? 0 : 1; i < c.length; i++) { const [a, b] = c[(i || c.length) - 1], [u, v] = c[i], t = Math.max(0, Math.min(1, ((x - a) * (u - a) + (y - b) * (v - b)) / ((u - a) ** 2 + (v - b) ** 2 || 1))); m = Math.min(m, dist(a + t * (u - a), b + t * (v - b), x, y)); } return m; };
function cajaO(o) { const c = lados(contorno(o)), e = 4 + (o.lw || 1) / 2 + (o.pf || o.pi ? 4 : 0); if (o.t === 'globo') { c[0] = Math.min(c[0], o.x1, o.x2); c[1] = Math.min(c[1], o.y1, o.y2); } if (o.t === 'corch' && !o.r) { if (o.bot) { c[2] += 4 + anchoT(tramos(o.bot, true), 13); c[3] += 6; } if (o.top) { c[2] = Math.max(c[2], Math.max(o.x1, o.x2) + 4 + anchoT(tramos(o.top, true), 13)); c[1] -= 6; } } return [c[0] - e, c[1] - e, c[2] + e, c[3] + e]; }
const relleno = o => !!o.fi && cerrado(o) && o.t !== 'corch';
function tocaO(o, x, y) {
  const c = contorno(o); if (o.t === 'tabla' || o.t === 'img') return dentroDe(c, x, y) || aBorde(c, x, y, 1) < 5; if (relleno(o) && dentroDe(c, x, y)) return true;
  if (o.t === 'globo') { const b = cen(o); if (Math.abs(x - b.cx) < b.w && Math.abs(y - b.cy) < b.h && o.s) return true; }
  if (o.t === 'corch') { const b = cen(o), [u, v] = rota(x, y, b.cx, b.cy, -(o.r || 0) * RD); return Math.abs(v - b.cy) < b.h + 5 && ((!o.un || !o.fx) && Math.abs(u - b.cx + b.w) < 10 || (!o.un || o.fx) && Math.abs(u - b.cx - b.w) < 10); }
  return aBorde(c, x, y, cerrado(o)) < (o.t === 'line' ? 9 : 7) + (o.lw || 0) / 2;
}

// --- pintar ---
let _pat = 0;
const RAYAS = w => ['', [w * 3 + 3, w * 2 + 2.500], [.01, w * 2 + 2], [w * 4 + 5, w * 2 + 2.500, .01, w * 2 + 2.500]];
function cabeza([x, y], t, tipo, w, c) { // punta de línea: 1 llena, 2 abierta, 3 media, 4 círculo, 5 rombo
  const l = 7.500 + w * 2, k = .42, P = (d, a) => xy([x - d * Math.cos(t + a), y - d * Math.sin(t + a)]), q = l / Math.cos(k);
  if (tipo === 4) return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(2 + w)}" fill="${c}"/>`; if (tipo === 5) { const e = l * .55; return `<path d="M${P(-e, 0)}L${P(e, Math.PI / 2)}L${P(e, 0)}L${P(-e, Math.PI / 2)}Z" fill="${c}"/>`; }
  if (tipo === 2) return `<path d="M${P(q, -k)}L${f1(x)} ${f1(y)}L${P(q, k)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<path d="M${f1(x)} ${f1(y)}L${P(q, -k)}L${P(l * .72, 0)}${tipo === 3 ? '' : 'L' + P(q, k)}Z" fill="${c}"/>`;
}
function camino(o) { // {d, i, f, ti, tf}: trazado y dirección en cada punta
  const Z = o.pts || [[o.x1, o.y1], [o.x2, o.y2]], ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]); let p = Z.map(q => [...q]), n = p.length - 1, ti, tf, A;
  if (o.t === 'arc') { A = arco(o); ti = A.t0 + Math.PI; tf = A.t1; } else if (o.cu && n > 0) { const c = curvas(p, o.ce); ti = ang(c[0][1], c[0][0]); tf = ang(c.at(-1)[2], c.at(-1)[3]); if (dist(...c.at(-1)[2], ...c.at(-1)[3]) < .1) tf = ang(p[n - 1], p[n]); } else { ti = ang(p[1] || p[0], p[0]); tf = ang(p[n - 1] || p[n], p[n]); }
  const w = o.lw || 1.1, r = t => t === 1 || t === 3 ? (7.500 + w * 2) * .6 : 0, ini = p[0].slice(), fin = p[n].slice();
  if (!o.ce) { const a = r(o.pi), b = r(o.pf); p[0] = [p[0][0] - a * Math.cos(ti), p[0][1] - a * Math.sin(ti)]; p[n] = [p[n][0] - b * Math.cos(tf), p[n][1] - b * Math.sin(tf)]; }
  const d = 'M' + xy(p[0]) + (A ? `A${f1(A.R)} ${f1(A.R)} 0 ${Math.abs(o.an) > 180 ? 1 : 0} ${o.an > 0 ? 1 : 0} ${xy(p[n])}` : o.cu ? curvas(p, o.ce).map(c => 'C' + xy(c[1]) + ' ' + xy(c[2]) + ' ' + xy(c[3])).join('') : p.slice(1).map(q => 'L' + xy(q)).join('')) + (o.ce ? 'Z' : ''); return { d, ini, fin, ti, tf };
}
function trazoCorch(o) {
  const { cx, cy, w, h } = cen(o), b = Math.min(8, w * .5, h * .5), y0 = cy - h, y1 = cy + h, r = [];
  for (const s of o.un ? [o.fx ? 1 : -1] : [-1, 1]) { const x = cx + s * w, i = x - s * b, m = x - s * b / 2; r.push(o.k === 'p' ? `M${xy([i, y0])}C${xy([x - s * b * -.35, y0 + h * .5])} ${xy([x - s * b * -.35, y1 - h * .5])} ${xy([i, y1])}` : o.k === 'l' ? `M${xy([i, y0])}Q${xy([m, y0])} ${xy([m, y0 + b])}L${xy([m, cy - b])}Q${xy([m, cy])} ${xy([x, cy])}Q${xy([m, cy])} ${xy([m, cy + b])}L${xy([m, y1 - b])}Q${xy([m, y1])} ${xy([i, y1])}` : `M${xy([i, y0])}H${f1(x)}V${f1(y1)}H${f1(i)}`); } return r.join('');
}
function textoEn(s, x, y, w, h, z, c, al = 1) { // texto centrado dentro de una caja
  if (!s) return ''; const m = maqueta({ s, size: z, chem: 1, w: Math.max(20, w - 10) }), y0 = y + (h - m.ls.length * m.lh) / 2 + z * .98; return m.ls.map((l, i) => { const a = anchoT(l, z); return svgT(l, al === 0 ? x + 6 : al === 2 ? x + w - 6 - a : x + (w - a) / 2, y0 + i * m.lh, z, { col: c }); }).join('');
}
const cortes = (f, n) => { const r = [0]; for (let i = 0; i < n; i++) r.push(r[i] + (f?.[i] ?? 1 / n)); const t = r[n]; return r.map(v => v / t); };
function dibNueva(o, c, sombra) {
  const w = o.lw || 1.1, ra = RAYAS(w)[o.ds || 0], gir = o.r ? ` transform="rotate(${f1(o.r)} ${f1(cen(o).cx)} ${f1(cen(o).cy)})"` : ''; let s = '', F = 'none';
  if (o.sh && !sombra) s += `<g transform="translate(${f1(3 + w)} ${f1(3 + w)})" opacity=".3">${dibNueva({ ...o, s: '', ce: o.ce, fi: o.fi && '#1e293b', fp: 0, enc: 0, cel: null, top: '', bot: '' }, '#1e293b', 1)}</g>`;
  if (o.t === 'img') { if (sombra) return `<path d="M${contorno(o).map(xy).join('L')}Z" fill="${c}"/>`; const q = cen(o); return s + `<image href="${o.src}" x="${f1(-q.w)}" y="${f1(-q.h)}" width="${f1(q.w * 2)}" height="${f1(q.h * 2)}" preserveAspectRatio="none" transform="translate(${f1(q.cx)} ${f1(q.cy)}) rotate(${f1(o.r || 0)}) scale(${o.fx ? -1 : 1} 1)"/>`; }
  if (relleno(o)) { F = o.fi; if (o.fp) { const id = 'q' + ++_pat, h = o.fi; F = `url(#${id})`; s += '<defs>' + (o.fp === 4 ? `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="${h}"/></linearGradient>` : `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"${o.fp === 1 ? ' patternTransform="rotate(45)"' : ''}><rect width="8" height="8" fill="#fff"/>${o.fp === 1 ? `<path d="M0 0V8" stroke="${h}" stroke-width="4"/>` : o.fp === 2 ? `<path d="M0 0H8M0 0V8" stroke="${h}" stroke-width="2.400" fill="none"/>` : `<circle cx="4" cy="4" r="1.700" fill="${h}"/>`}</pattern>`) + '</defs>'; } }
  const tz = `stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${ra ? ` stroke-dasharray="${ra.map(f1).join(' ')}"` : ''}`, q = cen(o), x0 = q.cx - q.w, y0 = q.cy - q.h, W2 = q.w * 2, H2 = q.h * 2;
  if (o.t === 'rect') return s + (o.k === 'oval' ? `<ellipse cx="${f1(q.cx)}" cy="${f1(q.cy)}" rx="${f1(q.w)}" ry="${f1(q.h)}"` : `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(W2)}" height="${f1(H2)}"${o.k === 'red' ? ` rx="${f1(Math.min(12, q.w, q.h))}"` : ''}`) + ` fill="${F}" ${tz}${gir}/>`;
  if (o.t === 'bloq') return s + `<path d="M${bloque(o).map(xy).join('L')}Z" fill="${F}" ${tz}/>`;
  if (o.t === 'globo') return s + `<path d="M${globo(o).map(xy).join('L')}${o.k === 'lin' ? '' : 'Z'}" fill="${F}" ${tz}/>` + textoEn(o.s, o.k ? x0 : x0 + W2 * .11, y0, o.k ? W2 : W2 * .78, H2, o.size || 13, c);
  if (o.t === 'corch') { const X = Math.max(o.x1, o.x2) + 4; return s + `<g${gir}><path d="${trazoCorch(o)}" fill="none" ${tz}/>${o.bot ? svgT(tramos(o.bot, true), X, y0 + H2 + 5, 13, { col: c }) : ''}${o.top ? svgT(tramos(o.top, true), X, y0 + 6, 13, { col: c }) : ''}</g>`; }
  if (o.t === 'tabla') {
    const nf = o.nf, nc = o.nc, X = cortes(o.co, nc).map(v => x0 + v * W2), Y = cortes(o.ro, nf).map(v => y0 + v * H2); s += `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(W2)}" height="${f1(H2)}" fill="${F}"/>`; if (o.enc) s += `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(W2)}" height="${f1(Y[1] - Y[0])}" fill="#e4e7fb"/>`;
    s += `<path d="M${xy([x0, y0])}H${f1(X[nc])}V${f1(Y[nf])}H${f1(x0)}Z${X.slice(1, -1).map(x => `M${xy([x, y0])}V${f1(Y[nf])}`).join('')}${Y.slice(1, -1).map(y => `M${xy([x0, y])}H${f1(X[nc])}`).join('')}" fill="none" ${tz}/>`;
    (o.cel || []).forEach((t, i) => { const f = Math.floor(i / nc), k = i % nc; s += textoEn(t, X[k], Y[f], X[k + 1] - X[k], Y[f + 1] - Y[f], o.size || 13, c, o.al ?? 1); }); return s;
  }
  const m = camino(o); s += `<path d="${m.d}" fill="${F}" ${tz}/>`; if (!o.ce) s += (o.pi ? cabeza(m.ini, m.ti, o.pi, w, c) : '') + (o.pf ? cabeza(m.fin, m.tf, o.pf, w, c) : ''); return s;
}

// --- puntos para cambiar la forma ---
function manijas(o) {
  if (o.t === 'text') return o.w ? [{ k: 'w', x: o.x + o.w, y: o.y + maqueta(o, 9).h / 2 }] : [];
  if (o.t === 'poli' && tool.nodo) { const r = [], n = o.pts.length; if (o.cu) curvas(o.pts, o.ce).forEach((c, i) => { const q = bez(c, .5); r.push({ k: 'm' + i, x: q[0], y: q[1], m: 1 }); }); else for (let i = 0; i < (o.ce ? n : n - 1); i++) { const a = o.pts[i], b = o.pts[(i + 1) % n]; r.push({ k: 'm' + i, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, m: 1 }); } o.pts.forEach((q, i) => r.push({ k: 'n' + i, x: q[0], y: q[1], c: 1 })); return r; }
  if (o.t !== 'poli' && TIPOP.includes(o.t)) { const r = [{ k: '1', x: o.x1, y: o.y1 }, { k: '2', x: o.x2, y: o.y2 }]; if (o.t === 'curve') r.push({ k: 'c', x: o.cx, y: o.cy }); if (o.t === 'bloq') { const q = bloque(o)[o.k === 'doble' ? 4 : 2]; r.push({ k: 'g', x: q[0], y: q[1] }); } return r; }
  const L = o.t === 'poli' ? lados(o.pts) : null, q = L ? { cx: (L[0] + L[2]) / 2, cy: (L[1] + L[3]) / 2, w: (L[2] - L[0]) / 2, h: (L[3] - L[1]) / 2 } : cen(o), r = [], fijo = o.t === 'img' || o.t === 'fig', e = 4;
  for (const [x, y] of [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]]) { if (!x || !y) if (fijo || (x ? q.h : q.w) * zoom < 22) continue; const p = rota(q.cx + x * (q.w + e), q.cy + y * (q.h + e), q.cx, q.cy, (o.r || 0) * RD); r.push({ k: 'b', hx: x, hy: y, x: p[0], y: p[1] }); }
  if (o.t === 'globo') r.push({ k: 'c', x: o.cx, y: o.cy }); if (o.t === 'tabla') { const x0 = q.cx - q.w, y0 = q.cy - q.h; cortes(o.co, o.nc).slice(1, -1).forEach((v, i) => r.push({ k: 'C' + i, x: x0 + v * q.w * 2, y: y0, m: 1 })); cortes(o.ro, o.nf).slice(1, -1).forEach((v, i) => r.push({ k: 'R' + i, x: x0, y: y0 + v * q.h * 2, m: 1 })); } return r;
}
const pintaManijas = o => manijas(o).map(m => { const r = m.m ? 3.500 : 4.800; return m.c || (m.k === 'b') ? `<rect x="${f1(m.x - 4)}" y="${f1(m.y - 4)}" width="8" height="8" rx="1.500" fill="${nodSel && m.k === 'n' + nodSel.i && nodSel.o === o ? '#4f46e5' : '#fff'}" stroke="#4f46e5" stroke-width="1.500"/>` : `<circle cx="${f1(m.x)}" cy="${f1(m.y)}" r="${r}" fill="${m.m ? '#c7ccff' : '#fff'}" stroke="#4f46e5" stroke-width="1.500"/>`; }).join('');
let nodSel = null;
function llevaManija(A, x, y, sh) {
  const o = A.o, v = A.ori, m = A.m, k = m.k, X = iman(x), Y = iman(y);
  if (k === 'w') { o.w = Math.max(40, x - o.x); return; } if (k === 'c') { o.cx = x; o.cy = y; return; }
  if (k === '1' || k === '2') { const ax = 'x' + k, ay = 'y' + k, bx = 'x' + (3 - k), by = 'y' + (3 - k); o[ax] = X; o[ay] = Y; if (o.t !== 'curve' && !U.iman) { if (Math.abs(o[by] - y) < 7) o[ay] = o[by]; else if (Math.abs(o[bx] - x) < 7) o[ax] = o[bx]; } return; }
  if (k === 'g') { const t = Math.atan2(o.y2 - o.y1, o.x2 - o.x1), q = rota(x, y, o.x1, o.y1, -t); o.gr = Math.round(Math.max(8, Math.min(200, Math.abs(q[1] - o.y1) * 2))); return; }
  if (k[0] === 'm') { const i = +k.slice(1) + 1; o.pts = [...v.pts.slice(0, i), [X, Y], ...v.pts.slice(i)]; nodSel = { o, i }; return; } if (k[0] === 'n') { const i = +k.slice(1); o.pts = v.pts.map((q, j) => j === i ? [X, Y] : q); nodSel = { o, i }; return; }
  if (k[0] === 'C' || k[0] === 'R') { const c = k[0] === 'C', i = +k.slice(1) + 1, g = cortes(c ? v.co : v.ro, c ? v.nc : v.nf), q = cen(o), f = c ? (x - q.cx + q.w) / (q.w * 2) : (y - q.cy + q.h) / (q.h * 2); g[i] = Math.max(g[i - 1] + .03, Math.min(g[i + 1] - .03, f)); o[c ? 'co' : 'ro'] = g.slice(1).map((u, j) => +(u - g[j]).toFixed(4)); return; }
  const L = v.pts ? lados(v.pts) : null, q = L ? { cx: (L[0] + L[2]) / 2, cy: (L[1] + L[3]) / 2, w: (L[2] - L[0]) / 2, h: (L[3] - L[1]) / 2 } : cen(v), t = (v.r || 0) * RD, [dx, dy] = rota(x - A.x, y - A.y, 0, 0, -t), fijo = o.t === 'img' || o.t === 'fig' || (sh && m.hx && m.hy);
  let w = Math.max(6, q.w * 2 + m.hx * dx), h = Math.max(6, q.h * 2 + m.hy * dy); if (fijo) { const e = Math.max(w / (q.w * 2 || 1), h / (q.h * 2 || 1), 10 / (q.w * 2 || 1)); w = q.w * 2 * e; h = q.h * 2 * e; }
  if (U.iman && !v.r && !fijo) { if (m.hx) w = Math.max(6, m.hx * (iman(q.cx + m.hx * (w - q.w)) - q.cx + m.hx * q.w)); if (m.hy) h = Math.max(6, m.hy * (iman(q.cy + m.hy * (h - q.h)) - q.cy + m.hy * q.h)); }
  const c = rota(m.hx * (w / 2 - q.w), m.hy * (h / 2 - q.h), 0, 0, t), cx = q.cx + c[0], cy = q.cy + c[1];
  if (L) { o.pts = v.pts.map(p => [cx + (q.w ? (p[0] - q.cx) / q.w * w / 2 : 0), cy + (q.h ? (p[1] - q.cy) / q.h * h / 2 : 0)]); return; } o.x1 = cx - w / 2; o.x2 = cx + w / 2; o.y1 = cy - h / 2; o.y2 = cy + h / 2;
}
function girarO(o, v, cx, cy, t) { // gira un objeto alrededor de un punto, desde su estado inicial v
  if (v.pts) { o.pts = v.pts.map(p => rota(...p, cx, cy, t)); return; }
  if (TIPOP.includes(o.t)) { for (const [a, b] of [['x1', 'y1'], ['x2', 'y2'], ['cx', 'cy']]) if (v[a] !== undefined) [o[a], o[b]] = rota(v[a], v[b], cx, cy, t); return; }
  if (o.t === 'text') return; const q = cen(v), c = rota(q.cx, q.cy, cx, cy, t), dx = c[0] - q.cx, dy = c[1] - q.cy; o.x1 = v.x1 + dx; o.x2 = v.x2 + dx; o.y1 = v.y1 + dy; o.y2 = v.y2 + dy; if (v.cx !== undefined) [o.cx, o.cy] = rota(v.cx, v.cy, cx, cy, t); if (GIRAC.includes(o.t)) { const r = Math.round((((v.r || 0) + t / RD) % 360 + 360) % 360 * 10) / 10; if (r) o.r = r; else delete o.r; }
}
const girable = o => TIPOP.includes(o?.t) || GIRAC.includes(o?.t);

// --- polilínea, curva y polígono: clic por punto; doble clic o Enter para terminar ---
let trazo = null, ulPun = 0;
function previaTrazo() { if (!trazo) return ''; const u = trazo.u, pts = u ? [...trazo.pts, u] : trazo.pts; return (pts.length > 1 ? dibujar({ a: {}, b: {}, o: { 1: { ...trazo.o, ce: 0, fi: '', pts } } }, { ver: 'profe' }) : '') + trazo.pts.map((q, i) => `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${i ? 3 : 4.500}" fill="#fff" stroke="#4f46e5" stroke-width="1.500"/>`).join(''); }
const alineado = (x, y, e) => { const a = trazo?.pts.at(-1); if (!a || !e.shiftKey) return [iman(x), iman(y)]; const t = Math.round(Math.atan2(y - a[1], x - a[0]) / (Math.PI / 12)) * Math.PI / 12, L = dist(x, y, ...a); return [a[0] + L * Math.cos(t), a[1] + L * Math.sin(t)]; };
function puntoTrazo(x, y, e) {
  const doble = e.timeStamp - ulPun < 400 && trazo && dist(x, y, ...trazo.pts.at(-1)) * zoom < 7; ulPun = e.timeStamp; if (doble) return finTrazo();
  if (!trazo) trazo = { o: { ...estiloDe('poli', !!tool.ce), t: 'poli', ...toolO() }, pts: [] }; else if (trazo.pts.length > 2 && dist(x, y, ...trazo.pts[0]) * zoom < 9) { trazo.o.ce = 1; return finTrazo(); }
  trazo.pts.push(alineado(x, y, e)); trazo.u = null; if (trazo.pts.length === 1) avisar('Haz clic en cada punto. Doble clic o Enter para terminar; Esc cancela'); pintar();
}
function finTrazo(cancela) {
  const z = trazo; if (!z) return; trazo = null; if (cancela || z.pts.length < (z.o.ce ? 3 : 2)) { if (!cancela) avisar('Faltan puntos: se necesitan al menos ' + (z.o.ce ? 3 : 2)); return pintar(); }
  if (z.o.ce) for (const k of ['pf', 'pi']) delete z.o[k]; const n = nid(); P().o[n] = { ...z.o, pts: z.pts }; usar({ t: 'sel' }); sel = new Set(['o' + n]); hecho();
}
function simplifica(p, e) { if (p.length < 3) return p; const a = p[0], b = p.at(-1); let m = 0, k = 0; for (let i = 1; i < p.length - 1; i++) { const d = aBorde([a, b], ...p[i]); if (d > m) { m = d; k = i; } } return m > e ? [...simplifica(p.slice(0, k + 1), e).slice(0, -1), ...simplifica(p.slice(k), e)] : [a, b]; }
addEventListener('keydown', e => {
  if (dlg.open || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const k = e.key;
  if (trazo && ['Enter', 'Escape', 'Backspace'].includes(k)) { e.preventDefault(); e.stopPropagation(); if (k === 'Enter') finTrazo(); else if (k === 'Escape') finTrazo(1); else { trazo.pts.pop(); if (!trazo.pts.length) trazo = null; pintar(); } }
  else if (nodSel && tool.nodo && (k === 'Delete' || k === 'Backspace')) { e.preventDefault(); e.stopPropagation(); cmd.nodomen(); }
}, true);

// --- estilo ---
const toolO = () => { const r = {}; for (const k of ['k', 'pf', 'pi', 'ds', 'an', 'un', 'ce', 'cu', 'bot', 'top']) if (tool[k]) r[k] = tool[k]; return r; };
const estiloDe = (t, ce) => { const r = colAct ? { c: colAct } : {}; for (const k in EST) if (EST[k] && admite({ t, ce }, k)) r[k] = EST[k]; return r; };
const conEstilo = k => [...sel].filter(q => q[0] === 'o').map(q => item(P(), q)).filter(o => admite(o, k));
const estAct = k => { const l = conEstilo(k); if (!sel.size) return EST[k] || 0; return l.length ? l.every(o => (o[k] || 0) === (l[0][k] || 0)) ? l[0][k] || 0 : null : null; };
function ponEst(k, v) {
  if (sel.size) { const l = conEstilo(k); if (!l.length) return avisar(k === 'fi' || k === 'fp' ? 'El relleno es para figuras cerradas' : k === 'pf' || k === 'pi' ? 'Las puntas son para líneas, arcos y curvas' : 'Elige una línea o figura'); for (const o of l) { if (v) o[k] = v; else delete o[k]; if (k === 'fp' && v && !o.fi) o.fi = '#a5b4fc'; } return hecho(); }
  if (v) EST[k] = v; else delete EST[k]; if (k === 'fp' && v && !EST.fi) EST.fi = '#a5b4fc'; avisar('Se usará en lo próximo que dibujes'); botones();
}
const TRA = ['Continua', 'Rayas', 'Puntos', 'Raya y punto'], GRO = [[.5, 'Muy fina'], [0, 'Fina'], [2, 'Media'], [3, 'Gruesa'], [4.500, 'Muy gruesa'], [7, 'Extra gruesa']], PUN = ['Sin punta', 'Llena', 'Abierta', 'Media', 'Círculo', 'Rombo'], TRM = ['Liso', 'Rayas', 'Cuadrícula', 'Puntos', 'Degradado'];
const CREL = ['#ffffff', '#f1f5f9', '#cbd5e1', '#94a3b8', '#e0e7ff', '#a5b4fc', '#dbeafe', '#93c5fd', '#cffafe', '#67e8f9', '#dcfce7', '#86efac', '#fef9c3', '#fde047', '#ffedd5', '#fdba74', '#fee2e2', '#fca5a5', '#fce7f3', '#f9a8d4'];
const mLin = (o, w = 74) => `<svg viewBox="0 0 ${w} 20" width="${w}" height="20">${dibNueva({ t: 'line', x1: 8, y1: 10, x2: w - 8, y2: 10, ...o }, '#1e293b')}</svg>`, mFi = (fi, fp) => `<svg viewBox="0 0 26 22" width="26" height="22">${dibNueva({ t: 'rect', x1: 2, y1: 2, x2: 24, y2: 20, fi, fp }, '#4650bd')}</svg>`;
function abreEst(k, de) {
  const v = $('#volante'), r = de.getBoundingClientRect(), op = (k, val, cont, t, sol) => { const a = estAct(k) === (val || 0); return `<button data-ev="${k}" data-v="${val || ''}" title="${t}" aria-label="${t}" aria-pressed="${a}" class="${sol ? 'solo' : ''}${a ? ' on' : ''}">${cont}${sol ? '' : `<em>${t}</em>`}</button>`; };
  v.className = 'est e-' + k; v.dataset.k = 'est-' + k;
  v.innerHTML = k === 'ds' ? TRA.map((t, i) => op('ds', i, mLin({ ds: i, lw: 1.600 }), t)).join('') : k === 'lw' ? GRO.map(([g, t]) => op('lw', g, mLin({ lw: g }), t)).join('')
    : k === 'pf' ? ['pf', 'pi'].map(q => `<h4>${q === 'pf' ? 'Al final' : 'Al inicio'}</h4><div class="fila">${PUN.map((t, i) => op(q, i, mLin({ [q]: i, lw: 1.400 }, 46), t, 1)).join('')}</div>`).join('')
    : `<div class="fila col">${op('fi', '', '<span class="sinr"></span>', 'Sin relleno', 1)}${CREL.map(c => op('fi', c, `<span style="background:${c}"></span>`, c === '#ffffff' ? 'Blanco' : 'Relleno ' + c, 1)).join('')}</div><h4>Trama</h4><div class="fila">${TRM.map((t, i) => op('fp', i, mFi(/^#/.test(estAct('fi')) && estAct('fi') !== '#ffffff' ? estAct('fi') : '#6366f1', i), t, 1)).join('')}</div><label class="otroc">Otro color<input type="color" value="${/^#/.test(estAct('fi')) ? estAct('fi') : '#a5b4fc'}"></label>`;
  const c = v.querySelector('input[type=color]'); if (c) c.onchange = () => { ponEst('fi', c.value); cierraFly(); };
  v.hidden = false; v.style.left = Math.max(6, Math.min(innerWidth - v.offsetWidth - 6, r.left)) + 'px'; v.style.top = Math.min(innerHeight - v.offsetHeight - 6, r.bottom + 5) + 'px';
}
document.addEventListener('click', e => { const b = e.target.closest('[data-ev]'); if (b) { const v = b.dataset.v; ponEst(b.dataset.ev, v[0] === '#' ? v : +v || 0); } const f = e.target.closest('.barra [data-fly^=est]'); if (f) { const v = $('#volante'), k = f.dataset.fly; !v.hidden && v.dataset.k === k ? cierraFly() : abreEst(k.slice(4), f); } });
const NOMO = o => ({ line: o.pf || o.pi ? 'Línea con punta' : 'Línea', rect: { oval: 'Óvalo', red: 'Recuadro redondeado' }[o.k] || 'Recuadro', arc: 'Arco', poli: o.ce ? 'Polígono' : o.cu ? 'Curva' : 'Línea quebrada', bloq: 'Flecha gruesa', corch: { p: 'Paréntesis', l: 'Llaves' }[o.k] || 'Corchetes', globo: 'Globo de texto', tabla: 'Tabla', img: 'Imagen' })[o.t];
function panelEst(ob) { // controles del panel de la derecha
  const p = P(), l = ob.map(k => item(p, k)), uno = l.length === 1 ? l[0] : null; let h = uno && NOMO(uno) ? `<h3>${NOMO(uno)}</h3>` : ''; if (!l.some(o => ADM[o.t])) return h;
  if (uno && ['corch', 'globo', 'tabla'].includes(uno.t)) h += `<button class="ancho" data-cmd="edobj" style="margin-bottom:8px">${uno.t === 'corch' ? 'Tipo, subíndice y carga' : uno.t === 'tabla' ? 'Editar la tabla' : 'Editar el texto'}</button>`;
  if (uno?.t === 'arc') h += `<label class="campo"><span>Abertura</span><select data-pan>${[60, 90, 120, 180, 240, 270, 300].map(a => `<option value="${a}"${Math.abs(uno.an) === a ? ' selected' : ''}>${a}°</option>`).join('')}</select></label>`;
  if (uno?.t === 'poli') h += `<div class="dos"><button data-cmd="suavizar">${uno.cu ? 'Hacer recta' : 'Suavizar'}</button><button data-cmd="cerrarp">${uno.ce ? 'Abrir' : 'Cerrar'}</button></div>`;
  const s = (k, t, ops) => l.some(o => admite(o, k)) ? `<label class="campo"><span>${t}</span><select data-pe="${k}">${ops.map(([v, n]) => `<option value="${v}"${(estAct(k) || 0) == v ? ' selected' : ''}>${n}</option>`).join('')}</select></label>` : '';
  h += s('ds', 'Tipo de línea', TRA.map((t, i) => [i, t])) + s('lw', 'Grosor', GRO) + s('pf', 'Punta al final', PUN.map((t, i) => [i, t])) + s('pi', 'Punta al inicio', PUN.map((t, i) => [i, t]));
  if (l.some(o => admite(o, 'fi'))) h += `<div class="dos"><label class="campo"><span>Relleno</span><input type="color" data-pe="fi" value="${/^#/.test(estAct('fi')) ? estAct('fi') : '#ffffff'}"></label><button data-ev="fi" data-v="" style="align-self:end;margin-bottom:10px">Sin relleno</button></div>` + s('fp', 'Trama', TRM.map((t, i) => [i, t]));
  if (l.some(o => admite(o, 'sh'))) h += `<label class="chk"><input type="checkbox" data-psh${estAct('sh') ? ' checked' : ''}>Sombra</label>`; return h;
}
function oyePanel() { $$('#t-sel [data-pe]').forEach(e => e.onchange = () => ponEst(e.dataset.pe, e.type === 'color' ? e.value : +e.value)); const s = $('#t-sel [data-psh]'); if (s) s.onchange = () => ponEst('sh', s.checked ? 1 : 0); const a = $('#t-sel [data-pan]'); if (a) a.onchange = () => { const o = item(P(), [...sel][0]); o.an = Math.sign(o.an) * a.value; hecho(); }; }

// --- diálogos ---
function pideCorch(id) {
  const o = P().o[id]; dialogo(`<h2>Corchetes</h2><div class="seg3" id="ck">${[['', '[ ]', 'Corchetes'], ['p', '( )', 'Paréntesis'], ['l', '{ }', 'Llaves']].map(([k, t, n]) => `<button type="button" data-k="${k}" title="${n}" aria-label="${n}">${t}</button>`).join('')}</div><div class="dos" style="margin-top:12px"><label class="campo"><span>Abajo (n, 2, x…)</span><input id="cb" maxlength="20" value="${esc(o.bot || '')}" placeholder="n"></label><label class="campo"><span>Arriba (carga: 2+, −…)</span><input id="ca" maxlength="20" value="${esc(o.top || '')}" placeholder="2+"></label></div><div class="pie"><button id="c0">Cancelar</button><button id="c1" class="pri">Aceptar</button></div>`);
  let k = o.k || ''; const pinta = () => dlg.querySelectorAll('#ck button').forEach(b => { const a = b.dataset.k === k; b.classList.toggle('on', a); b.setAttribute('aria-pressed', a); }); pinta(); $('#ck').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { k = b.dataset.k; pinta(); } }; $('#cb').focus();
  const ok = () => { for (const [c, v] of [['k', k], ['bot', $('#cb').value.trim()], ['top', $('#ca').value.trim()]]) if (v) o[c] = v; else delete o[c]; dlg.close(); hecho(); }; $('#c0').onclick = () => dlg.close(); $('#c1').onclick = ok; dlg.querySelectorAll('input').forEach(i => i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } });
}
function pideGlobo(id) {
  const o = P().o[id]; dialogo(`<h2>Texto del globo</h2><textarea id="gx" rows="3" aria-label="Texto del globo">${esc(o.s || '')}</textarea><div class="dos" style="margin-top:8px"><label class="campo"><span>Tamaño</span><select id="gz">${[10, 11, 12, 13, 14, 16, 18, 22].map(n => `<option${n === (o.size || 13) ? ' selected' : ''}>${n}</option>`).join('')}</select></label><label class="campo"><span>Forma</span><select id="gk">${[['', 'Redondo'], ['rect', 'Rectangular'], ['lin', 'Con línea']].map(([k, n]) => `<option value="${k}"${k === (o.k || '') ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div><p class="nota">Las fórmulas se acomodan solas: H2O, SO4^2-.</p><div class="pie"><button id="g0">Cancelar</button><button id="g1" class="pri">Aceptar</button></div>`);
  $('#gx').focus(); $('#g0').onclick = () => dlg.close(); $('#g1').onclick = () => { o.s = $('#gx').value.trimEnd(); o.size = +$('#gz').value; if ($('#gk').value) o.k = $('#gk').value; else delete o.k; const m = maqueta({ s: o.s, size: o.size, chem: 1, w: Math.max(20, Math.abs(o.x2 - o.x1) * (o.k ? 1 : .78) - 10) }), h = (m.ls.length * m.lh + 10) * (o.k ? 1 : 1.350); if (o.s && Math.abs(o.y2 - o.y1) < h) { const y = Math.min(o.y1, o.y2), d = h - Math.abs(o.y2 - o.y1); o.y1 = y; o.y2 = y + h; if (o.cy > y + h - d - 1) o.cy += d; } dlg.close(); hecho(); };
}
function pideTabla(id, c) { // tabla nueva (c: caja dibujada) o edición de una que ya existe
  const o = id ? P().o[id] : null, v = { nf: o?.nf || 3, nc: o?.nc || 3, cel: [...(o?.cel || [])] };
  dialogo(`<h2>${o ? 'Editar la tabla' : 'Insertar tabla'}</h2><div class="tres"><label class="campo"><span>Filas</span><input type="number" id="tf" min="1" max="20" value="${v.nf}"></label><label class="campo"><span>Columnas</span><input type="number" id="tk" min="1" max="10" value="${v.nc}"></label><label class="campo"><span>Texto</span><select id="ta"><option value="1">Al centro</option><option value="0">A la izquierda</option><option value="2">A la derecha</option></select></label></div><label class="chk"><input type="checkbox" id="te"${o ? (o.enc ? ' checked' : '') : ' checked'}>Resaltar la primera fila (títulos)</label><div id="tg"></div><p class="nota">Las fórmulas se acomodan solas: H2SO4, Ca^2+.</p><div class="pie"><button id="t0">Cancelar</button><button id="t1" class="pri">Aceptar</button></div>`, 'ancho2');
  $('#ta').value = o?.al ?? 1; const lee = () => $$('#tg input').forEach((e, i) => v.cel[i] = e.value), pinta = () => { $('#tg').style.gridTemplateColumns = `repeat(${v.nc},minmax(70px,1fr))`; $('#tg').innerHTML = Array.from({ length: v.nf * v.nc }, (_, i) => `<input aria-label="Fila ${Math.floor(i / v.nc) + 1}, columna ${i % v.nc + 1}" value="${esc(v.cel[i] || '')}">`).join(''); }; pinta();
  const cambia = () => { lee(); const f = Math.max(1, Math.min(20, Math.round(+$('#tf').value) || 1)), k = Math.max(1, Math.min(10, Math.round(+$('#tk').value) || 1)), n = []; for (let i = 0; i < f; i++) for (let j = 0; j < k; j++) n.push(i < v.nf && j < v.nc ? v.cel[i * v.nc + j] || '' : ''); Object.assign(v, { nf: f, nc: k, cel: n }); pinta(); }; $('#tf').onchange = $('#tk').onchange = cambia;
  $('#t0').onclick = () => dlg.close(); $('#t1').onclick = () => {
    cambia(); const t = o || { t: 'tabla', ...estiloDe('tabla'), ...c }; if (t.nc !== v.nc) delete t.co; if (t.nf !== v.nf) delete t.ro; if (o && t.nf !== v.nf) t.y2 = Math.min(t.y1, t.y2) + Math.abs(t.y2 - t.y1) * v.nf / t.nf; Object.assign(t, v, { al: +$('#ta').value }); if ($('#te').checked) t.enc = 1; else delete t.enc;
    const w = Math.abs(t.x2 - t.x1), y0 = Math.min(t.y1, t.y2), H0 = Math.abs(t.y2 - t.y1), X = cortes(t.co, t.nc), Y = cortes(t.ro, t.nf), al = Array.from({ length: t.nf }, (_, f) => Math.max(H0 * (Y[f + 1] - Y[f]), ...Array.from({ length: t.nc }, (_, k) => { const s = t.cel[f * t.nc + k]; if (!s) return 18; const m = maqueta({ s, size: t.size || 13, chem: 1, w: Math.max(20, w * (X[k + 1] - X[k]) - 10) }); return m.ls.length * m.lh + 8; }))), T = al.reduce((a, b) => a + b); t.y1 = y0; t.y2 = y0 + T; if (T > H0 + .5) t.ro = al.map(a => +(a / T).toFixed(4)); // la tabla crece si el texto no entra
    dlg.close(); if (!o) { const n = nid(); P().o[n] = t; usar({ t: 'sel' }); sel = new Set(['o' + n]); } hecho();
  }; if (o) $('#tg input').focus(); else $('#tf').select();
}
const editaO = (id, o) => { if (o.t === 'tabla') pideTabla(id); else if (o.t === 'globo') pideGlobo(id); else if (o.t === 'corch') pideCorch(id); else conPanel('sel'); };
async function ponImagen(f, dx = 0) { // la imagen se achica y viaja dentro del archivo
  try {
    if (!/^image\/(png|jpe?g|webp|gif|bmp|svg\+xml)$/.test(f.type)) throw 0; const u = URL.createObjectURL(f), im = new Image(); im.src = u; await im.decode(); const e = Math.min(1, 1100 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * e)); c.height = Math.max(1, Math.round(im.naturalHeight * e)); const x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
    let s = c.toDataURL('image/png'); if (s.length > 250000) { x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); s = c.toDataURL('image/jpeg', .85); }
    const k = Math.min(1, 300 / c.width, 300 / c.height), w = c.width * k / 2, h = c.height * k / 2, r = $('#stage').getBoundingClientRect(), z = $('#lienzo').getBoundingClientRect(), cx = W() / 2 + dx, cy = Math.max(h + 20, Math.min(H() - h - 20, (r.top + r.height / 2 - z.top) / zoom)), n = nid(); P().o[n] = { t: 'img', src: s, x1: cx - w, y1: cy - h, x2: cx + w, y2: cy + h }; usar({ t: 'sel' }); sel = new Set(['o' + n]); hecho();
  } catch { mensaje('No se pudo abrir la imagen', 'Usa un archivo PNG, JPG o WEBP.'); }
}

// --- órdenes ---
function alinea(ej, m) { // ej 0 horizontal, 1 vertical; m 0 inicio, 1 centro, 2 final
  const u = unidades(), v = q => m === 1 ? (q.c[ej] + q.c[ej + 2]) / 2 : q.c[ej + m], L = m === 0 ? Math.min(...u.map(v)) : m === 2 ? Math.max(...u.map(v)) : u.reduce((a, q) => a + v(q), 0) / u.length; u.forEach(q => llevar(q, ej ? 0 : L - v(q), ej ? L - v(q) : 0)); hecho();
}
function reparte(ej) { const u = unidades().sort((a, b) => a.c[ej] - b.c[ej]); if (u.length < 3) return; const t = u.reduce((a, q) => a + q.c[ej + 2] - q.c[ej], 0), e = (Math.max(...u.map(q => q.c[ej + 2])) - u[0].c[ej] - t) / (u.length - 1); let x = u[0].c[ej]; for (const q of u) { llevar(q, ej ? 0 : x - q.c[ej], ej ? x - q.c[ej] : 0); x += q.c[ej + 2] - q.c[ej] + e; } hecho(); }
function ordena(frente) { // al frente o atrás; con moléculas se mueven los objetos que las tapan
  const p = P(), ks = [...sel].filter(k => k[0] === 'o').map(k => k.slice(1)).sort((a, b) => capa(p.o[a]) - capa(p.o[b]) || a - b), z = Object.values(p.o).map(capa), mx = Math.max(0, ...z), mn = Math.min(-1, ...z);
  ks.forEach((i, j) => p.o[i].z = frente ? mx + 1 + j : mn - ks.length + j); const at = atomosSel();
  if (at.length) { const c = unir(at.map(i => caja(p, 'a' + i))); ordenO(p).filter(i => !ks.includes(i)).forEach((i, j) => { const o = p.o[i], q = caja(p, 'o' + i, 9); if (q[0] < c[2] && q[2] > c[0] && q[1] < c[3] && q[3] > c[1]) if (frente ? capa(o) >= 0 : capa(o) < 0) o.z = frente ? -.9 + j * .001 : mx + 1 + j; }); } hecho();
}
const poliDe = o => { const e = {}; for (const k of ['c', 'g', 'z', 'sol', 'lw', 'ds', 'fi', 'fp', 'sh', 'pf', 'pi']) if (o[k]) e[k] = o[k]; const r = { t: 'poli', ...e }; if (o.t === 'arc') { const a = arco(o), n = Math.max(3, Math.ceil(Math.abs(o.an) / 45)); return { ...r, cu: 1, pts: Array.from({ length: n + 1 }, (_, i) => a.en(i / n)) }; } if (o.t === 'curve') return { ...r, cu: 1, pf: o.k === 'half' ? 3 : 1, pts: [0, .25, .5, .75, 1].map(t => [(1 - t) ** 2 * o.x1 + 2 * t * (1 - t) * o.cx + t * t * o.x2, (1 - t) ** 2 * o.y1 + 2 * t * (1 - t) * o.cy + t * t * o.y2]) }; const c = contorno(o); if (o.t === 'line') return { ...r, pts: c }; return { ...r, ce: 1, ...(o.k === 'oval' ? { cu: 1 } : {}), pts: o.k === 'oval' ? c.filter((_, i) => i % 6 === 0) : c }; };
const CONV = ['line', 'arc', 'curve', 'rect', 'bloq'], polis = () => [...sel].map(k => k[0] === 'o' && item(P(), k)).filter(o => o?.t === 'poli'), sinPoli = () => !polis().length;
const abiertas = () => [...sel].filter(k => k[0] === 'o').filter(k => { const o = item(P(), k); return o.t === 'line' || o.t === 'arc' || (o.t === 'poli' && !o.ce); }), nObj = () => [...sel].filter(k => k[0] === 'o').length;
const cmdDibujo = {
  frente() { ordena(1); }, atras() { ordena(0); }, gira90() { transformar((x, y) => [-y, x], 90); hecho(); }, alcen() { alinea(0, 1); }, alder() { alinea(0, 2); }, alsup() { alinea(1, 0); }, alinf() { alinea(1, 2); }, alizq() { alinea(0, 0); }, almed() { alinea(1, 1); }, aldist() { reparte(0); }, alrep() { reparte(1); },
  sombra() { ponEst('sh', estAct('sh') ? 0 : 1); }, edobj() { const k = [...sel][0].slice(1); editaO(k, P().o[k]); }, imagen() { $('#fimg').value = ''; $('#fimg').click(); },
  suavizar() { const l = polis(), v = !l[0]?.cu; for (const o of l) if (v) o.cu = 1; else delete o.cu; hecho(); }, cerrarp() { const l = polis(), v = !l[0]?.ce; for (const o of l) if (!v) delete o.ce; else if (o.pts.length > 2) { o.ce = 1; delete o.pf; delete o.pi; } else avisar('Para cerrar se necesitan 3 puntos o más'); hecho(); },
  nodomas() { const o = polis()[0]; if (!o) return; const i = nodSel?.o === o ? Math.min(nodSel.i, o.pts.length - (o.ce ? 1 : 2)) : 0, a = o.pts[i], b = o.pts[(i + 1) % o.pts.length], m = o.cu ? bez(curvas(o.pts, o.ce)[i], .5) : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; o.pts = [...o.pts.slice(0, i + 1), m, ...o.pts.slice(i + 1)]; nodSel = { o, i: i + 1 }; hecho(); },
  nodomen() { const o = nodSel?.o; if (!o || !polis().includes(o)) return avisar('Haz clic primero en el nodo que quieres quitar'); if (o.pts.length <= (o.ce ? 3 : 2)) return avisar('No se pueden quitar más nodos'); o.pts = o.pts.filter((_, i) => i !== nodSel.i); nodSel = null; hecho(); },
  apoli() { const p = P(); for (const k of sel) if (k[0] === 'o' && CONV.includes(item(p, k).t)) p.o[k.slice(1)] = poliDe(item(p, k)); tool = { t: 'sel', nodo: 1 }; hecho(); avisar('Ahora puedes mover sus nodos'); }, ednodos() { usar({ t: 'sel', nodo: 1 }); todo(); },
  unirl() { const p = P(), ks = abiertas(); if (ks.length < 2) return; const l = ks.map(k => { const o = item(p, k); return o.t === 'poli' ? o : poliDe(o); }), r = { ...l[0] }; let pts = l[0].pts, q = l.slice(1).map(o => o.pts); while (q.length) { let m = null; q.forEach((s, i) => [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(([a, b]) => { const d = dist(...(a ? pts.at(-1) : pts[0]), ...(b ? s.at(-1) : s[0])); if (!m || d < m.d) m = { d, i, a, b }; })); let s = q.splice(m.i, 1)[0]; if (!m.a) pts = [...pts].reverse(); if (m.b) s = [...s].reverse(); pts = [...pts, ...(m.d < 3 ? s.slice(1) : s)]; } if (pts.length > 3 && dist(...pts[0], ...pts.at(-1)) < 6) { pts = pts.slice(0, -1); r.ce = 1; delete r.pf; delete r.pi; } r.pts = pts; borrar(p, ks); const n = nid(); p.o[n] = r; sel = new Set(['o' + n]); hecho(); }
};

// --- barras ---
Object.assign(FLY, { lin: 'Líneas', arc: 'Arcos', cur: 'Curvas', que: 'Líneas quebradas', blo: 'Flechas gruesas', txt: 'Textos', cor: 'Corchetes', glo: 'Globos' });
function barraDib() {
  const conv = k => `<span class="conv" data-fly="${k}">${boton(secN(FLY[k]), FL[k] || 0)}<i></i></span>`;
  $('#dibs').innerHTML = ['lin', 'arc', 'cur', 'que'].map(conv).join('') + '<hr>' + conv('blo') + secc('Figuras') + acciones(['imagen']) + '<hr>' + conv('txt') + secc('Tabla de datos') + '<hr>' + conv('cor') + conv('glo') + '<hr>' + acciones(['encabezado', 'enunciado']);
}
const barra2D = () => secc('Selección') + '<i></i><span class="mg">' + acciones(['frente', 'atras', 0, 'agrupar', 'desagrupar', 0, 'voltx', 'volty', 'gira90', 0, 'alizq', 'alcen', 'alder', 'aldist', 0, 'alinf', 'almed', 'alsup', 'alrep']) + '</span><span class="mn">' + acciones(['nodomas', 'nodomen', 0, 'suavizar', 'cerrarp', 0, 'apoli', 'unirl']) + '</span><i></i>' + [['ds', 'Tipo de línea'], ['lw', 'Grosor de línea'], ['pf', 'Puntas de línea'], ['fi', 'Relleno']].map(([k, t]) => `<button class="conv2" data-fly="est-${k}" title="${t}" aria-label="${t}">${svgI('e' + k)}<b></b></button>`).join('') + acciones(['sombra']);
function montarDib() { const f = document.createElement('input'); f.type = 'file'; f.id = 'fimg'; f.accept = 'image/*'; f.hidden = true; document.body.append(f); f.onchange = () => f.files[0] && ponImagen(f.files[0]); const s = $('#stage'); s.addEventListener('dragover', e => e.preventDefault()); s.addEventListener('drop', e => { e.preventDefault(); const q = [...e.dataTransfer.files].find(z => z.type.startsWith('image/')); if (q) ponImagen(q); }); barraDib(); }

// --- archivo ---
function sanO(o, t, n) { // campos permitidos de los objetos del modo Dibujo
  for (const k of ['lw', 'ds', 'fp', 'sh', 'pf', 'pi']) if (o[k] && ADM[o.t]?.includes(k)) t[k] = n(o[k]); if (/^#[0-9a-f]{6}$/i.test(o.fi || '')) t.fi = o.fi; if (o.z !== undefined) t.z = n(o.z); if (o.r && GIRAC.includes(o.t)) t.r = n(o.r); if (o.fx) t.fx = 1;
  if (t.lw) t.lw = Math.max(.2, Math.min(20, t.lw)); if (o.t === 'poli') { if (!Array.isArray(o.pts) || o.pts.length < 2) throw 0; t.pts = o.pts.slice(0, 2000).map(q => [n(q[0]), n(q[1])]); for (const k of ['ce', 'cu']) if (o[k]) t[k] = 1; }
  if (o.t === 'arc') t.an = Math.max(-340, Math.min(340, n(o.an))) || 90; if (o.t === 'bloq' && o.gr) t.gr = n(o.gr); if (o.t === 'corch' && o.un) t.un = 1; if (o.t === 'globo') { t.s = String(o.s ?? ''); t.size = n(o.size || 13); t.cx = n(o.cx); t.cy = n(o.cy); }
  if (o.t === 'img') { if (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(o.src || '')) return false; t.src = o.src; }
  if (o.t === 'tabla') { const e = (v, m) => Math.max(1, Math.min(m, Math.round(n(v)))); t.nf = e(o.nf, 20); t.nc = e(o.nc, 10); t.al = [0, 1, 2].includes(o.al) ? o.al : 1; if (o.enc) t.enc = 1; if (o.size) t.size = n(o.size); t.cel = Array.from({ length: t.nf * t.nc }, (_, i) => String(o.cel?.[i] ?? '')); if (o.co?.length === t.nc) t.co = o.co.map(n); if (o.ro?.length === t.nf) t.ro = o.ro.map(n); }
  if (NUEVAS.includes(o.t) && t.k && !['oval', 'red', 'doble', 'p', 'l', 'rect', 'lin'].includes(t.k)) delete t.k; return true;
}
