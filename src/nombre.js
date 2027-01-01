// ===== Nombre sistemático en español y numeración de la cadena principal =====
// Cadenas y anillos de carbono sueltos (también bencenos) con las funciones de siempre. Lo que no sabe nombrar bien devuelve null.
const RAIZ = n => ['', 'met', 'et', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non', 'dec', 'undec', 'dodec', 'tridec', 'tetradec', 'pentadec', 'hexadec', 'heptadec', 'octadec', 'nonadec', 'icos', 'henicos', 'docos', 'tricos', 'tetracos', 'pentacos', 'hexacos', 'heptacos', 'octacos', 'nonacos', 'triacont'][n] || sinNom();
const sinNom = () => { throw new Error('sin nombre'); }, MUL = ['', '', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta', 'octa', 'nona', 'deca'], MULC = ['', '', 'bis', 'tris', 'tetrakis', 'pentakis', 'hexakis'];
const RCOM = { '1-metiletil': 'isopropil', '2-metilpropil': 'isobutil', '1-metilpropil': 'sec-butil', '1,1-dimetiletil': 'ter-butil', '3-metilbutil': 'isopentil', '2,2-dimetilpropil': 'neopentil', fenilmetil: 'bencil' };
const HAL = { F: 'fluoro', Cl: 'cloro', Br: 'bromo', I: 'yodo' }, FINAL = ['acido', 'ester', 'amida', 'nitrilo', 'aldehido'];
const cmpL = (a, b) => { if (!Array.isArray(a)) return a < b ? -1 : a > b ? 1 : 0; for (let i = 0; i < Math.max(a.length, b.length); i++) { if (i >= a.length) return -1; if (i >= b.length) return 1; const c = cmpL(a[i], b[i]); if (c) return c; } return 0; };
function nombreSis({ el, H, q, ady, RS = {}, EZ = {} }) { // ady[i] = [{ j, o }]; devuelve { s, num } con el número de cada átomo del principal
  const n = el.length, C = i => el[i] === 'C', vec = (i, e, o) => ady[i].filter(v => el[v.j] === e && (!o || v.o === o)).map(v => v.j), oxo = c => vec(c, 'O', 2);
  // anillos: solo anillos de carbono sueltos, sin átomos compartidos
  const anillo = Array(n).fill(null); {
    const gr = ady.map(a => a.length), fuera = new Set(), cola = []; for (let i = 0; i < n; i++) if (gr[i] < 2) cola.push(i); while (cola.length) { const i = cola.pop(); if (fuera.has(i)) continue; fuera.add(i); for (const v of ady[i]) if (!fuera.has(v.j) && --gr[v.j] < 2) cola.push(v.j); }
    const enCiclo = (a, b) => { const v = new Set([a]), c = [a]; while (c.length) { const u = c.pop(); for (const e of ady[u]) { if (u === a && e.j === b) continue; if (e.j === b) return true; if (!v.has(e.j)) { v.add(e.j); c.push(e.j); } } } return false; };
    const cic = Array.from({ length: n }, (_, i) => fuera.has(i) ? [] : ady[i].filter(v => !fuera.has(v.j) && enCiclo(i, v.j)).map(v => v.j));
    for (let i = 0; i < n; i++) { if (!cic[i].length || anillo[i]) continue; const r = [i]; let ant = -1, u = i; do { if (cic[u].length !== 2 || !C(u)) sinNom(); const s = cic[u][0] === ant ? cic[u][1] : cic[u][0]; ant = u; u = s; if (u !== i) r.push(u); } while (u !== i); r.forEach(k => anillo[k] = r); }
  }
  const orden = (a, b) => ady[a].find(v => v.j === b).o, benc = r => r.length === 6 && r.filter((a, k) => orden(a, r[(k + 1) % 6]) === 2).length === 3;
  // función de cada carbono
  const tipo = Array(n).fill('');
  for (let i = 0; i < n; i++) {
    if (q[i] && !(el[i] === 'N' && vec(i, 'O').length === 2) && !(el[i] === 'O' && ady[i].length === 1 && el[ady[i][0].j] === 'N')) sinNom();
    if (C(i)) {
      const o = oxo(i).length, os = vec(i, 'O', 1), ns = vec(i, 'N', 1), x = ady[i].filter(v => HAL[el[v.j]]).length, cs = vec(i, 'C').length;
      if (vec(i, 'N', 2).length || vec(i, 'O', 3).length || o > 1) sinNom();
      if (vec(i, 'N', 3).length) tipo[i] = 'nitrilo';
      else if (o) { const het = os.length + ns.length + x; if (het > 1 || x) sinNom(); tipo[i] = os.length ? (ady[os[0]].length === 1 ? 'acido' : 'ester') : ns.length ? 'amida' : H[i] ? 'aldehido' : cs === 2 ? 'cetona' : sinNom(); if (tipo[i] === 'aldehido' && !cs && H[i] !== 2) sinNom(); }
    } else if (HAL[el[i]]) { if (ady[i].length !== 1 || !C(ady[i][0].j)) sinNom(); }
    else if (el[i] === 'O') { if (!ady[i].every(v => C(v.j) || (el[v.j] === 'N' && ady[i].length === 1))) sinNom(); if (!ady[i].length) sinNom(); }
    else if (el[i] === 'N') { const nit = vec(i, 'O').length === 2 && ady[i].length === 3 && vec(i, 'C').length === 1; if (nit) tipo[i] = 'nitro'; else if (!ady[i].length || !ady[i].every(v => C(v.j)) || ady[i].some(v => v.o === 2)) sinNom(); else if (ady[i][0].o === 3) tipo[i] = 'cn'; else { const ac = ady[i].filter(v => tipo[v.j] === 'amida' || oxo(v.j).length).length; if (ac > 1) sinNom(); tipo[i] = ac ? 'namida' : 'amina'; } }
    else sinNom();
  }
  for (let i = 0; i < n; i++) if (el[i] === 'O' && ady[i].length === 2 && ady[i].every(v => oxo(v.j).length)) sinNom(); // anhídridos
  const hay = t => tipo.some(x => x === t), OH = i => el[i] === 'O' && !q[i] && ady[i].length === 1 && ady[i][0].o === 1;
  const clase = ['acido', 'ester', 'amida', 'nitrilo', 'aldehido', 'cetona'].find(hay) || (el.some((_, i) => OH(i)) ? 'alcohol' : hay('amina') ? 'amina' : '');
  const aparte = (c, cl) => ['acido', 'ester', 'amida', 'nitrilo'].includes(tipo[c]) && tipo[c] !== cl; // este carbono va como carboxi, ciano…
  // ---- prefijos ----
  const clave = s => s.replace(/^(sec|ter)-/, '').replace(/^[^a-z]+/, '');
  function prefijo(l, sinLoc) { // [{ loc, s, x }] ordenados alfabéticamente, con di, tri…
    const g = new Map(); for (const e of l) { const k = e.s; if (!g.has(k)) g.set(k, { ...e, locs: [] }); g.get(k).locs.push(e.loc); } const v = [...g.values()].sort((a, b) => clave(a.s) < clave(b.s) ? -1 : 1);
    return v.map((e, i) => { const m = e.locs.length, d = e.x ? (MULC[m] ?? sinNom()) + `(${e.s})` : (MUL[m] ?? sinNom()) + (m > 1 && /^(sec|ter)-/.test(e.s) ? '-' : '') + e.s; return (sinLoc ? '' : e.locs.sort(cmpLoc).join(',') + '-') + (sinLoc && i && m === 1 && !e.x && !Object.values(HAL).includes(e.s) ? `(${d})` : d); }).join(sinLoc ? '' : '-');
  }
  const cmpLoc = (a, b) => a === 'N' ? (b === 'N' ? 0 : -1) : b === 'N' ? 1 : a - b;
  const pega = (pre, s) => pre + (pre && /^\d/.test(s) ? '-' : '') + s;
  function tallo(pre, m, dob, tri, sinLoc) { // hex-2-en, hexa-2,4-dien, hexan…
    let s = pre + RAIZ(m); if (!dob.length && !tri.length) return s + 'an'; if ((dob.length || tri.length) > 1) s += 'a'; const u = (l, t) => l.length ? (sinLoc ? '' : '-' + l.join(',') + '-') + MUL[l.length === 1 ? 0 : l.length] + t : ''; return s + u(dob, 'en') + u(tri, 'in');
  }
  const insat = (l, cerrado) => { const d = [], t = []; for (let k = 0; k < l.length - (cerrado ? 0 : 1); k++) { const o = orden(l[k], l[(k + 1) % l.length]); if (o === 2) d.push(k + 1); if (o === 3) t.push(k + 1); } return [d, t]; };
  function caminos(c0, vetado, cl) { // caminos de carbonos fuera de anillos que empiezan en c0
    const r = [], rec = (u, p) => { r.push(p); for (const v of ady[u]) if (C(v.j) && !anillo[v.j] && !p.includes(v.j) && !vetado.has(v.j) && !aparte(v.j, cl)) rec(v.j, [...p, v.j]); }; rec(c0, [c0]); return r;
  }
  const colgados = (l, quita) => l.flatMap((a, k) => ady[a].filter(v => !l.includes(v.j) && !quita.has(v.j)).map(v => ({ a, j: v.j, loc: k + 1 })));
  const conNom = l => l.map(e => ({ loc: e.loc, ...sust(e.j, e.a) })), locsDe = (s) => [s.map(e => e.loc).sort(cmpLoc).map(x => x === 'N' ? 0 : x), [...s].sort((a, b) => clave(a.s) < clave(b.s) ? -1 : clave(a.s) > clave(b.s) ? 1 : 0).map(e => e.loc === 'N' ? 0 : e.loc)];
  const txtDe = s => s.map(e => e.loc + e.s).sort().join();
  const mejor = l => l.reduce((a, b) => cmpL(b.k, a.k) < 0 ? b : a), memo = {};
  function sust(j, de) { return memo[j + '<' + de] ??= sust0(j, de); }
  function acilo(c, de) { // R–C(=O)– unido a O o N
    const o = oxo(c)[0], r = vec(c, 'C').filter(k => k !== de); if (!r.length) return { s: 'formil' }; if (anillo[r[0]]) { const x = sust(r[0], c); return x.s === 'fenil' ? { s: 'benzoil' } : { s: (x.x ? `(${x.s})` : x.s) + 'carbonil', x: 1 }; }
    const op = caminos(c, new Set(), 'ester'); const e = elige(op.filter(p => p.every((a, k) => !k || !aparte(a, ''))), new Set([o, de])); const s = tallo('', e.l.length, ...e.u) + 'oil'; if (s === 'etanoil' && !e.s.length) return { s: 'acetil' }; return { s: pega(prefijo(e.s), s), x: !!e.s.length || /\d/.test(s) };
  }
  const elige = (op, quita) => mejor(op.map(l => { const u = insat(l), s = conNom(colgados(l, quita)); return { l, u, s, k: [-(u[0].length + u[1].length), -l.length, [...u[0], ...u[1]].sort((a, b) => a - b), -s.length, ...locsDe(s), txtDe(s)] }; }));
  function sust0(j, de) {
    if (HAL[el[j]]) return { s: HAL[el[j]] };
    if (el[j] === 'O') {
      if (ady[j].length === 1) return { s: ady[j][0].o === 2 ? 'oxo' : 'hidroxi' }; const c = ady[j].find(v => v.j !== de).j; if (oxo(c).length) { const a = acilo(c, j); return { s: (a.x ? `(${a.s})` : a.s) + 'oxi', x: 1 }; }
      const r = sust(c, j); if (!r.x && /^(met|et|prop|but|fen|isoprop|isobut|sec-but|ter-but)il$/.test(r.s)) return { s: r.s.slice(0, -2) + 'oxi' }; return { s: (r.x ? `(${r.s})` : r.s) + 'oxi', x: 1 };
    }
    if (el[j] === 'N') {
      if (tipo[j] === 'nitro') return { s: 'nitro' }; const r = ady[j].filter(v => v.j !== de).map(v => oxo(v.j).length ? acilo(v.j, j) : sust(v.j, j)); if (!r.length) return { s: 'amino' }; if (r.length === 1 && r[0].s === 'acetil') return { s: 'acetamido' };
      if (r.length === 2 && r[0].s !== r[1].s) { const [a, b] = r.sort((a, b) => clave(a.s) < clave(b.s) ? -1 : 1); return { s: `${a.x ? `(${a.s})` : a.s}(${b.s})amino`, x: 1 }; } return { s: prefijo(r.map(e => ({ ...e, loc: 1 })), 1) + 'amino', x: 1 };
    }
    const t = tipo[j]; if (t === 'nitrilo') return { s: 'ciano' }; if (t === 'acido') return { s: 'carboxi' };
    if (t === 'amida') { const N = vec(j, 'N')[0]; if (N === de) return acilo(j, de); if (ady[N].length === 1) return { s: 'carbamoil' }; const r = ady[N].filter(v => v.j !== j).map(v => ({ ...sust(v.j, N), loc: 1 })); if (r.length === 2 && r[0].s !== r[1].s) sinNom(); return { s: prefijo(r, 1) + 'carbamoil', x: 1 }; }
    if (t === 'ester') { const O = vec(j, 'O', 1)[0]; if (O === de) return acilo(j, de); const r = sust(O, j); return { s: (r.x ? `(${r.s})` : r.s) + 'carbonil', x: 1 }; }
    if (t === 'aldehido' && vec(j, 'C').length === 1 && el[de] === 'C') return { s: 'formil' };
    if (anillo[j]) { if (orden(de, j) !== 1) sinNom();
      const r = anillo[j], m = r.length, k0 = r.indexOf(j), b = benc(r), op = [1, -1].map(d => { const l = r.map((_, k) => r[(k0 + d * k + m * m) % m]), u = b ? [[], []] : insat(l, 1), s = conNom(colgados(l, new Set([de]))); return { l, u, s, k: [[...u[0], ...u[1]].sort((x, y) => x - y), ...locsDe(s)] }; }), e = mejor(op);
      const s = b ? 'fenil' : e.u[0].length + e.u[1].length ? tallo('ciclo', m, ...e.u) + '-1-il' : 'ciclo' + RAIZ(m) + 'il'; return { s: pega(prefijo(e.s), s), x: !!e.s.length || /\d/.test(s) };
    }
    if (t === 'cetona') { const r = vec(j, 'C').filter(k => k !== de)[0]; if (anillo[r]) { const a = acilo(j, de); return a; } }
    const doble = orden(de, j) > 1 && (orden(de, j) === 2 ? 'iden' : 'idino'); const e = elige(caminos(j, new Set([de]), ''), new Set([de])), m = e.l.length, uno = m === 1, [d, tr] = e.u;
    if (m === 2 && e.s.length === 1 && e.s[0].s === 'oxo' && e.s[0].loc === 1) return { s: 'acetil' };
    const raiz = d.length + tr.length ? tallo('', m, d, tr, m === 2) + 'il' : RAIZ(m) + 'il', s = pega(prefijo(e.s, uno), raiz); if (doble) return { s: s + doble, x: !!e.s.length || /\d/.test(s) }; if (RCOM[s]) return { s: RCOM[s] }; return { s, x: !!e.s.length || /\d/.test(s) };
  }
  // ---- principal ----
  const grupos = []; for (let i = 0; i < n; i++) if (clase && (clase === 'alcohol' ? OH(i) : tipo[i] === clase)) grupos.push(i);
  const op = [], final = FINAL.includes(clase);
  for (let i = 0; i < n; i++) if (C(i) && !anillo[i] && !aparte(i, clase)) for (const l of caminos(i, new Set(), clase)) op.push({ l, r: 0 });
  for (const r of new Set(anillo.filter(Boolean))) for (let k = 0; k < r.length; k++) for (const d of [1, -1]) op.push({ l: r.map((_, t) => r[(k + d * t + r.length * r.length) % r.length]), r: 1 });
  if (!op.length) sinNom();
  const pos = ({ l, r }, x) => { // lugar del grupo x en el principal, o 0
    if (final) { if (!r) return l.indexOf(x) + 1; return 1 + l.findIndex(a => ady[a].some(v => v.j === x)); } if (clase === 'cetona') return l.indexOf(x) + 1; const k = l.findIndex(a => ady[a].some(v => v.j === x)); return k + 1;
  };
  const cont = op.map(o => grupos.filter(x => pos(o, x)).length), mx = Math.max(...cont), pre = op.filter((_, k) => cont[k] === mx).map(o => { const b = o.r && benc(o.l), u = b ? [[], []] : insat(o.l, o.r); return { ...o, b, u, k0: [-o.r, o.r ? -o.l.length : 0, o.r ? -b : 0, -(u[0].length + u[1].length), -o.l.length, -u[0].length] }; });
  const top = pre.reduce((a, b) => cmpL(b.k0, a) < 0 ? b.k0 : a, pre[0].k0);
  const P = mejor(pre.filter(o => !cmpL(o.k0, top)).map(o => {
    const gs = grupos.filter(x => pos(o, x)), quita = new Set(), deN = []; for (const x of gs) {
      if (clase === 'acido' || clase === 'ester') ady[x].filter(v => el[v.j] === 'O').forEach(v => quita.add(v.j)); else if (clase === 'aldehido' || clase === 'cetona') quita.add(oxo(x)[0]); else if (clase === 'alcohol' || clase === 'amina') quita.add(x);
      if (clase === 'amida') { quita.add(oxo(x)[0]); const N = vec(x, 'N')[0]; quita.add(N); deN.push(...ady[N].filter(v => v.j !== x).map(v => ({ j: v.j, a: N, loc: 'N' }))); } if (clase === 'nitrilo') quita.add(vec(x, 'N')[0]); if (final && o.r) quita.add(x);
      if (clase === 'amina') { const c = o.l.find(a => ady[a].some(v => v.j === x)); deN.push(...ady[x].filter(v => v.j !== c).map(v => ({ j: v.j, a: x, loc: 'N' }))); }
    }
    if (deN.length && gs.length > 1) sinNom(); const s = conNom([...colgados(o.l, quita), ...deN]), g = gs.map(x => pos(o, x)).sort((a, b) => a - b); return { ...o, gs, g, s, k: [g, [...o.u[0], ...o.u[1]].sort((a, b) => a - b), o.u[0], -s.length, ...locsDe(s), txtDe(s)] };
  }));
  const m = P.l.length, k = P.g.length, [d, t] = P.u, ins = d.length + t.length, prop = P.s.filter(e => e.loc !== 'N'), rasgos = prop.length + (final && !P.r ? 0 : k);
  // los números se omiten cuando solo hay una posibilidad
  const sinP = P.r ? (P.b || !ins) && prop.length + k <= 1 : m === 1 || (m === 2 && rasgos <= 1 && !(final && prop.length)), sinG = P.r ? (P.b || !ins) && !prop.length && k === 1 : m === 1 || (m === 2 && rasgos <= 1) || (clase === 'cetona' && m < 5 && !prop.length && !ins && k === 1), sinU = P.r ? ins === 1 && !prop.length && !k : m === 2 || (m === 3 && ins === 1 && !P.s.length && !k);
  const pr = P.s.length ? sinP ? [prefijo(P.s.filter(e => e.loc === 'N')), prefijo(prop, 1)].filter(Boolean).join('') : prefijo(P.s) : '', mu = MUL[k === 1 ? 0 : k] ?? sinNom(), locs = P.g.join(',');
  const base = P.b ? 'bencen' : tallo(P.r ? 'ciclo' : '', m, d, t, sinU); let s, ini = '', fin = '';
  const suf = (x) => sinG && k === 1 ? base + x : k === 1 ? `${base}-${locs}-${x}` : `${base}o-${locs}-${mu}${x}`;
  const sufC = (x) => base + 'o' + (k > 1 || P.g[0] !== 1 || prop.length > 0 && ins ? `-${locs}-` : '') + mu + x; // –COOH y parecidos fuera del anillo
  const sufF = (x, cons) => base + (k > 1 || cons ? 'o' : '') + mu + x;
  if (!clase) s = base + 'o';
  else if (clase === 'cetona') s = suf('ona'); else if (clase === 'alcohol') s = P.b && k === 1 ? 'fenol' : suf('ol'); else if (clase === 'amina') s = P.b && k === 1 ? 'anilina' : suf('amina');
  else if (clase === 'acido') { ini = 'ácido '; s = P.r ? P.b && k === 1 ? 'benzoico' : sufC('carboxílico') : sufF('oico').replace('odioico', 'odioico'); if (!P.r && k === 2) s = base + 'odioico'; }
  else if (clase === 'ester') {
    s = P.r ? P.b && k === 1 ? 'benzoato' : sufC('carboxilato') : k === 2 ? base + 'odioato' : base + 'oato'; const r = P.gs.map(x => { const O = vec(x, 'O', 1)[0]; return sust(ady[O].find(v => v.j !== x).j, O).s; }), un = [...new Set(r)].sort((a, b) => clave(a) < clave(b) ? -1 : 1); if (k > 2 && un.length > 1) sinNom(); if (un.some(x => /^acetil$|oil$/.test(x))) sinNom();
    fin = ' de ' + (un.length === 1 ? (k > 1 ? (/^\d|\(/.test(un[0]) ? `${MULC[k]}(${un[0]}o)` : MUL[k] + un[0] + 'o') : un[0] + 'o') : un.map(x => x + 'o').join(' y '));
  } else if (clase === 'amida') s = P.r ? P.b && k === 1 ? 'benzamida' : sufC('carboxamida') : sufF('amida'); else if (clase === 'nitrilo') s = P.r ? P.b && k === 1 ? 'benzonitrilo' : sufC('carbonitrilo') : sufF('nitrilo', 1); else s = P.r ? P.b && k === 1 ? 'benzaldehído' : sufC('carbaldehído') : sufF('al');
  const num = {}; P.l.forEach((a, i) => num[a] = i + 1);
  const es = []; P.l.forEach((a, i) => { if (RS[a]) es.push([i + 1, RS[a]]); const b = P.l[i + 1]; if (b !== undefined && !P.r && EZ[a + ',' + b]) es.push([i + 1, EZ[a + ',' + b]]); }); if (P.r && es.length && !prop.length) es.length = 0;
  return { s: ini + (es.length ? `(${es.map(e => e.join('')).join(',')})-` : '') + pega(pr, s) + fin, num };
}
function deMol(mol) { // molécula de OpenChemLib -> datos para nombrar
  mol.ensureHelperArrays(M.cHelperCIP); const ix = [], el = [], H = [], q = [], ady = [], RS = {}, EZ = {}; for (let i = 0; i < mol.getAllAtoms(); i++) { if (mol.getAtomicNo(i) === 1) { if (mol.getAtomMass(i)) return null; ix[i] = -1; continue; } if (mol.getAtomMass(i) || mol.getAtomRadical(i)) return null; ix[i] = el.length; el.push(mol.getAtomLabel(i)); H.push(mol.getAllHydrogens(i)); q.push(mol.getAtomCharge(i)); ady.push([]); const c = mol.getAtomCIPParity(i); if (c === 1 || c === 2) RS[ix[i]] = c === 1 ? 'R' : 'S'; }
  for (let b = 0; b < mol.getAllBonds(); b++) { const a = ix[mol.getBondAtom(0, b)], c = ix[mol.getBondAtom(1, b)], o = mol.getBondOrder(b); if (a < 0 || c < 0) continue; if (![1, 2, 3].includes(o)) return null; ady[a].push({ j: c, o }); ady[c].push({ j: a, o }); const z = mol.getBondCIPParity(b); if (o === 2 && (z === 1 || z === 2)) EZ[a + ',' + c] = EZ[c + ',' + a] = z === 1 ? 'E' : 'Z'; }
  return el.length && el.length <= 70 ? { el, H, q, ady, RS, EZ, ix } : null;
}

function nomSis(mol) { try { const d = deMol(mol); if (!d) return null; const r = nombreSis(d), num = {}; d.ix.forEach((k, i) => { if (r.num[k]) num[i] = r.num[k]; }); return { s: r.s, num }; } catch { return null; } } // num: átomo de mol -> número
const nombreMol = mol => nombreDe(mol) || nomSis(mol)?.s || null; // primero el banco, luego el sistemático
function numDe(p, c) { // átomo de la hoja -> número en la cadena principal; OpenChemLib mueve los H escritos, por eso se marca cada átomo
  const r = aOCL(p, c); if (r.comod) return null; for (const i of c) r.mol.setAtomMapNo(r.mp[i], c.indexOf(i) + 1, false); const s = nomSis(r.mol), n = {}; if (!s) return null; for (const k in s.num) if (r.mol.getAtomMapNo(+k)) n[c[r.mol.getAtomMapNo(+k) - 1]] = s.num[k]; return n;
}
function cadenaPral() { // numera la cadena o el anillo principal según el nombre
  const c = objetivo(); if (!c) return; const p = P(); let n = 0, igual = 1; const pon = [];
  for (const q of c) { const s = numDe(p, q); if (!s) continue; n++; for (const i of q) { const v = s[i]; pon.push([i, v]); if ((p.a[i].n || 0) !== (v || 0) || (v && p.a[i].nt !== undefined)) igual = 0; } }
  if (!n) return avisar('No sé numerar esta molécula: hazlo a mano con el botón #');
  for (const [i, v] of pon) { const a = p.a[i]; for (const k of ['n', 'np', 'ns', 'nf', 'nt']) delete a[k]; if (v && !igual) a.n = v; }
  hecho(); avisar(igual ? 'Se quitaron los números' : n < c.length ? 'Alguna molécula no se pudo numerar: hazlo a mano con el botón #' : 'Cadena principal numerada. Repite para quitar los números');
}
