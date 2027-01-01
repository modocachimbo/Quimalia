// ===== Datos y utilidades =====
const M = OCL.Molecule, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SIM = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
const ISO = { D: 2, T: 3 }, numAt = e => ISO[e] ? 1 : SIM.indexOf(e) + 1, esH = e => e === 'H' || !!ISO[e]; // deuterio y tritio
const VAL = { H: [1], D: [1], T: [1], B: [3], C: [4], Si: [4], N: [3], P: [3, 5], As: [3, 5], O: [2], S: [2, 4, 6], Se: [2, 4, 6], F: [1], Cl: [1, 3, 5, 7], Br: [1, 3, 5, 7], I: [1, 3, 5, 7] };
// d: texto a la derecha, i: texto a la izquierda, smi: el primer átomo es el que se enlaza
const GRUPOS = {
  COOH: { d: 'COOH', i: 'HOOC', smi: 'C(=O)O' }, CHO: { d: 'CHO', i: 'OHC', smi: 'C=O' }, 'NO2': { d: 'NO2', i: 'O2N', smi: '[N+](=O)[O-]' },
  CN: { d: 'CN', i: 'NC', smi: 'C#N' }, OCH3: { d: 'OCH3', i: 'H3CO', smi: 'OC' }, SO3H: { d: 'SO3H', i: 'HO3S', smi: 'S(=O)(=O)O' },
  C6H5: { d: 'C6H5', i: 'H5C6', smi: 'c1ccccc1' }, C2H5: { d: 'C2H5', i: 'H5C2', smi: 'CC' }, CONH2: { d: 'CONH2', i: 'H2NOC', smi: 'C(=O)N' },
  'Ac': { d: 'Ac', i: 'Ac', smi: 'C(C)=O', f: 'C2H3O' },
  'OAc': { d: 'OAc', i: 'AcO', smi: 'OC(C)=O', f: 'C2H3O2' },
  'Bn': { d: 'Bn', i: 'Bn', smi: 'Cc1ccccc1', f: 'C7H7' },
  'OBn': { d: 'OBn', i: 'BnO', smi: 'OCc1ccccc1', f: 'C7H7O' },
  'Boc': { d: 'Boc', i: 'Boc', smi: 'C(=O)OC(C)(C)C', f: 'C5H9O2' },
  'Cbz': { d: 'Cbz', i: 'Cbz', smi: 'C(=O)OCc1ccccc1', f: 'C8H7O2' },
  'CF3': { d: 'CF3', i: 'F3C', smi: 'C(F)(F)F', f: 'CF3' },
  'COOCH3': { d: 'COOCH3', i: 'H3COOC', smi: 'C(=O)OC', f: 'C2H3O2' },
  'COOC2H5': { d: 'COOC2H5', i: 'H5C2OOC', smi: 'C(=O)OCC', f: 'C3H5O2' },
  'COCl': { d: 'COCl', i: 'ClOC', smi: 'C(=O)Cl', f: 'COCl' },
  'OC2H5': { d: 'OC2H5', i: 'H5C2O', smi: 'OCC', f: 'C2H5O' },
  'OMs': { d: 'OMs', i: 'MsO', smi: 'OS(C)(=O)=O', f: 'CH3O3S' },
  'OTs': { d: 'OTs', i: 'TsO', smi: 'OS(=O)(=O)c1ccc(C)cc1', f: 'C7H7O3S' },
  'Ts': { d: 'Ts', i: 'Ts', smi: 'S(=O)(=O)c1ccc(C)cc1', f: 'C7H7O2S' },
  'TMS': { d: 'TMS', i: 'TMS', smi: '[Si](C)(C)C', f: 'C3H9Si' },
  'Ph': { d: 'Ph', i: 'Ph', smi: 'c1ccccc1', f: 'C6H5' },
  't-Bu': { d: 't-Bu', i: 't-Bu', smi: 'C(C)(C)C', f: 'C4H9' },
  'i-Pr': { d: 'i-Pr', i: 'i-Pr', smi: 'C(C)C', f: 'C3H7' },
  A: { d: 'A', i: 'A', com: 1 }, Q: { d: 'Q', i: 'Q', com: 1 }, // comodines: cualquier átomo; cualquiera menos C e H
  R: { d: 'R', i: 'R' }, "R'": { d: "R'", i: "R'" }, X: { d: 'X', i: 'X' }, Arilo: { d: 'Ar', i: 'Ar' } /* Ar a secas es argón */
};
const grupo = a => a.el === 'L' ? { d: `${a.no ? 'no' : ''}[${a.lis || ''}]`, com: 1 } : a.el === 'Et' ? { d: a.et || '?', i: a.et || '?', lit: !a.ec } : a.el === 'R' && a.rn ? { d: `R^{${a.rn}}`, cen: 1 } : GRUPOS[a.el];
const rom = n => { let s = ''; for (const [v, r] of [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) while (n >= v) { s += r; n -= v; } return s; }, letra = (n, L) => { let s = ''; for (; n > 0; n = Math.floor((n - 1) / L.length)) s = L[(n - 1) % L.length] + s; return s; }, ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const FNUM = [n => String(n), rom, n => rom(n).toLowerCase(), n => letra(n, ABC), n => letra(n, ABC.toLowerCase()), n => letra(n, 'αβγδεζηθικλμνξοπρστυφχψω')], NUM = { np: '', ns: '', nf: 0, ini: 1 };
const numTxt = a => a.nt ?? (a.n ? (a.np || '') + (FNUM[a.nf || 0] || String)(a.n) + (a.ns || '') : ''), CQ = { any: 'Cq', ar: 'Ar', sd: 'S/D', rn: 'An', ch: 'Cd' };
// Estilo de las moléculas: carbonos, benceno, letra, tamaño, grosor, largo del enlace (en px) y color por elemento
const LETRAS = [['Arial', 'Arial, Helvetica, sans-serif'], ['Calibri', 'Calibri, Carlito, sans-serif'], ['Cambria', 'Cambria, Caladea, serif'], ['Times New Roman', "'Times New Roman', Times, serif"], ['Verdana', 'Verdana, sans-serif'], ['Georgia', 'Georgia, serif'], ['Poppins', "Poppins, 'Segoe UI', Arial, sans-serif"], ['Arial Narrow', "'Arial Narrow', Angosta, Arial, sans-serif"]]; // Angosta: incrustada, con el mismo ancho que Arial Narrow, para cuando la PC no la tiene
// Una letra de la PC se guarda con su nombre; solo se aceptan letras, números y signos simples
function nomLetra(n) { return typeof n === 'string' && /^(?=.*\p{L})[\p{L}\p{N}][\p{L}\p{N} ._+()-]{0,59}$/u.test(n.trim()) ? n.trim() : ''; }
const famL = f => typeof f === 'string' ? `'${f}', Arial, sans-serif` : LETRAS[f || 0][1], famH = () => { const f = D.est?.f; return famL(typeof f === 'string' || f > 5 ? f : 0); };
const EST0 = { ca: 'esq', ci: 0, f: 0, b: 0, t: 14, w: 1.5, l: 32, co: 0, tf: 0 }, CEL2 = { O: '#d1245f', S: '#d1245f', N: '#2563c9', F: '#1f9a52', Cl: '#1f9a52', Br: '#d1245f', I: '#d1245f' }, CEL3 = { ...CEL2, H: '#d1245f' }, CELB = { O: '#d61f1f', N: '#2447d8', S: '#a86b00', P: '#c2570c', F: '#12853b', Cl: '#12853b', Br: '#8c3b12', I: '#7020a0' };
const entre = (v, a, b, d) => (v = Number(v), Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d), sanEst = e => ({ ca: ['esq', 'term', 'todo'].includes(e?.ca) ? e.ca : 'esq', ci: e?.ci ? 1 : 0, f: nomLetra(e?.f) || Math.round(entre(e?.f, 0, LETRAS.length - 1, 0)), b: e?.b ? 1 : 0, t: entre(e?.t, 10, 30, 14), w: entre(e?.w, .6, 4, 1.5), l: entre(e?.l, 24, 54, 32), co: Math.round(entre(e?.co, 0, 4, 0)), tf: Math.round(entre(e?.tf, 0, 3, 0)) });
const ESTN = { ca: 'esq', ci: 0, f: 6, b: 0, t: 11, w: 1.3, l: 28, co: 2, tf: 1 }; // con este abren las hojas nuevas; EST0 es el de los archivos que no traen estilo
const prefEst = () => { try { const e = JSON.parse(localStorage.getItem('quimalia-estilo')); return e?.t ? sanEst(e) : { ...ESTN }; } catch { return { ...ESTN }; } };
const estDoc = e => { const { ca, ci, ...r } = e; return Object.keys(r).every(k => r[k] === EST0[k]) ? undefined : r; }; // lo que se guarda en la hoja; nada si es el inicial
const cadEst = s => [s.ca, s.f, s.b, s.t, s.w, s.co, ...(s.tf ? [s.tf] : [])].join('|'), _cad = {}, deCad = c => _cad[c] ??= (([ca, f, b, t, w, co, tf]) => sanEst({ ca, f, b: +b, t, w, co: +co, tf: +tf || 0 }))(String(c).split('|')); // estilo propio de una molécula, escrito en sus átomos
const estHoja = () => ({ ...EST0, ...D.est, ca: D.carbono, ci: D.circulo ? 1 : 0 });
function estilosDe(p) { // átomo -> estilo; manda el de su molécula y, si no tiene, el de la hoja
  const h = estHoja(), m = {}; for (const i in p.a) if (p.a[i].es && !m[i]) { const s = deCad(p.a[i].es); for (const j of componente(p, [i])) m[j] ??= s; } return i => m[i] || h;
}
const kLet = a => Math.max(1, (a?.es ? deCad(a.es).t : D.est?.t || 14) / 14), sinEst = f => { const e = D.est; D.est = undefined; try { return f(); } finally { D.est = e; } };
const GCK = 'ac es am al ce oh et nh cn no ha sh en num'.split(' '); // grupos con color propio en «Libro universitario»; num: círculo de los números
const sanGC = j => { const r = {}; if (j && typeof j === 'object') for (const k of GCK) { const c = String(j[k] ?? '').toLowerCase(); if (/^-?#[0-9a-f]{6}$/.test(c)) r[k] = c; } return Object.keys(r).length ? r : undefined; }; // un guion delante: apagado, pero recuerda su color
const prefGC = () => { try { return sanGC(JSON.parse(localStorage.getItem('quimalia-colores'))); } catch { } };
let BL = 32; const nuevoDoc = (e = prefEst()) => ({ v: 1, titulo: 'Hoja sin título', carbono: e?.ca || 'esq', circulo: !!e?.ci, est: e ? estDoc(e) : undefined, gc: e ? prefGC() : undefined, horizontal: false, sig: 1, pags: [{ a: {}, b: {}, o: {} }] });
let D = nuevoDoc(), pag = 0, tool = { t: 'el', el: 'C' }, sel = new Set(), hov = null, zoom = 1, vista = 'profe', arrastre = null, tab = 'sel', archivo = null;
let hist = [], hi = -1, porta = null;
let dd = null; // dibujando dentro del documento: { p: hoja }
const P = () => dd && D.inf ? (D.inf.cap[dd.p] ||= { a: {}, b: {}, o: {} }) : D.pags[pag], W = () => dd && D.inf ? anchoU() : D.horizontal ? 1123 : 794, H = () => dd && D.inf ? altoU() : D.horizontal ? 794 : 1123;
const nid = () => D.sig++;
const dist = (x, y, u, v) => Math.hypot(x - u, y - v);
const mtx = document.createElement('canvas').getContext('2d');
let LET = LETRAS[0][1]; const ancho = (s, sz, b) => { mtx.font = (b ? 'bold ' : '') + sz + 'px ' + LET; return mtx.measureText(s).width; };

// ===== Texto con subíndices =====
function tramos(s, chem) {
  if (!chem) return [{ s, m: 0 }];
  s = s.replace(/<=>/g, '⇌').replace(/->/g, '→');
  const r = []; const add = (c, m) => { const u = r[r.length - 1]; u && u.m === m ? u.s += c : r.push({ s: c, m }); };
  for (let i = 0; i < s.length; i++) {
    const c = s[i], prev = s[i - 1] || '';
    if ((c === '^' || c === '_') && i + 1 < s.length) {
      const g = s.slice(i + 1).match(/^\{([^}]*)\}|^([0-9]*[+\-−•]+|[0-9]+|\S)/);
      if (g) { add((g[1] ?? g[2]).replace(/-/g, '−'), c === '^' ? 1 : -1); i += g[0].length; continue; }
    }
    if (/[0-9]/.test(c) && (/[A-Za-z)\]]/.test(prev) || (/[0-9]/.test(prev) && r.length && r[r.length - 1].m === -1))) add(c, -1); else add(c, 0);
  }
  return r;
}
const anchoT = (tr, sz, b) => tr.reduce((w, t) => w + ancho(t.s, t.m ? sz * .7 : sz, b), 0);
function svgT(tr, x, y, sz, { b, anchor = 'start', col, fam } = {}) {
  let dy = 0, out = '';
  for (const t of tr) { const obj = t.m === -1 ? sz * .24 : t.m === 1 ? -sz * .38 : 0; out += `<tspan dy="${(obj - dy).toFixed(2)}"${t.m ? ` font-size="${(sz * .7).toFixed(1)}"` : ''}>${esc(t.s)}</tspan>`; dy = obj; }
  return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${sz}" text-anchor="${anchor}" fill="${col || '#000'}"${b ? ' font-weight="bold"' : ''}${fam ? ` font-family="${fam}"` : ''} xml:space="preserve">${out}</text>`;
}
function numeros() { // numeración automática de los enunciados
  const m = new Map(); let n = 0;
  for (const p of D.pags) for (const o of Object.values(p.o).filter(o => o.t === 'text' && o.num).sort((a, b) => a.y - b.y || a.x - b.x)) m.set(o, ++n);
  return m;
}
function maqueta(o, n) {
  const pre = o.num ? (n || 1) + '. ' : '', sang = pre ? ancho(pre, o.size, true) + 3 : 0, max = Math.max(60, (o.w || W() - 30 - o.x) - sang), L = [];
  for (const par of String(o.s).split('\n')) {
    let cur = '';
    for (const pal of par.split(/(?<= )/).flatMap(w => w.length > 12 && anchoT(tramos(w.trimEnd(), o.chem), o.size, o.b) > max ? w.split(/(?<=-)/) : [w])) { // un nombre más largo que el renglón se corta en los guiones
      if (cur && anchoT(tramos((cur + pal).trimEnd(), o.chem), o.size, o.b) > max) { L.push(cur); cur = pal; } else cur += pal;
    }
    L.push(cur);
  }
  const ls = L.map(l => tramos(l.trimEnd(), o.chem)), lh = o.size * 1.35;
  return { pre, sang, ls, lh, w: sang + Math.max(8, ...ls.map(l => anchoT(l, o.size, o.b))), h: ls.length * lh };
}

// ===== Química =====
let G = null; // vecinos de la página que se dibuja
function grafo(p) {
  const g = {}; for (const i in p.a) g[i] = [];
  for (const i in p.b) { const b = p.b[i]; g[b.a].push({ n: b.b, b, i }); g[b.b].push({ n: b.a, b, i }); }
  return g;
}
const suma = (g, i) => g[i].reduce((s, e) => s + (SUELTO(e.b.st) ? 0 : e.b.o), 0);
function valencia(a, s) { // {h, mal}
  const gr = grupo(a); if (gr) return { h: 0, mal: s > (gr.o || 1) && !gr.com }; if (a.val !== undefined) { const h = a.val - s - (a.ri ? 0 : a.rad || 0); return { h: a.noH || esH(a.el) ? 0 : Math.max(0, h), mal: h < 0 }; }
  const v = VAL[a.el]; if (!v) return { h: 0, mal: false };
  const q = a.ri ? 0 : a.q || 0, r = a.ri ? 0 : a.rad || 0; // ri: ion radical, conserva sus hidrógenos (CH4 pasa a CH4+•)
  const adj = a.el === 'C' || a.el === 'Si' ? -Math.abs(q) : a.el === 'B' ? -q : esH(a.el) ? -Math.abs(q) : q;
  for (const x of v) if (x + adj - r >= s) return { h: a.noH || esH(a.el) ? 0 : x + adj - r - s, mal: false };
  if (a.el === 'N' && q === 0 && s === 5) return { h: 0, mal: false };
  return { h: 0, mal: true };
}
function componente(p, ids) {
  const g = grafo(p), v = new Set(ids), c = [...ids];
  while (c.length) for (const e of g[c.pop()]) if (!v.has(String(e.n))) { v.add(String(e.n)); c.push(String(e.n)); }
  return v;
}
function aOCL(p, ids, expandir = true) { // página -> molécula OpenChemLib
  const mol = new M(16, 16), mp = {}; ids = [...ids].map(String); { const h = i => p.a[i].el === 'H'; ids = [...ids.filter(i => !h(i)), ...ids.filter(h)]; } /* OpenChemLib pasa los H al final: así mp sigue valiendo */ let comod = false;
  for (const i of ids) {
    const a = p.a[i], gr = grupo(a); let k;
    if (gr) {
      if (!gr.smi) { comod = true; k = mol.addAtom(6); }
      else {
        const f = M.fromSmiles(gr.smi); f.ensureHelperArrays(M.cHelperNeighbours);
        k = mol.addAtom(f.getAtomicNo(0)); if (f.getAtomCharge(0)) mol.setAtomCharge(k, f.getAtomCharge(0));
        if (expandir) {
          const m2 = [k];
          for (let j = 1; j < f.getAllAtoms(); j++) { m2[j] = mol.addAtom(f.getAtomicNo(j)); mol.setAtomCharge(m2[j], f.getAtomCharge(j)); mol.setAtomX(m2[j], a.x + 5 * j); mol.setAtomY(m2[j], a.y + 3 * j); }
          for (let j = 0; j < f.getAllBonds(); j++) { const b = mol.addBond(m2[f.getBondAtom(0, j)], m2[f.getBondAtom(1, j)]); mol.setBondOrder(b, f.getBondOrder(j)); }
        }
      }
    } else {
      k = mol.addAtom(numAt(a.el)); if (ISO[a.el]) mol.setAtomMass(k, ISO[a.el]); if (a.iso) mol.setAtomMass(k, a.iso); if (a.q) mol.setAtomCharge(k, a.q);
      if (a.rad) mol.setAtomRadical(k, a.rad === 1 ? M.cAtomRadicalStateD : M.cAtomRadicalStateT);
    }
    mol.setAtomX(k, a.x); mol.setAtomY(k, a.y); mp[i] = k;
  }
  for (const b of Object.values(p.b)) if (mp[b.a] !== undefined && mp[b.b] !== undefined) {
    const k = mol.addBond(mp[b.a], mp[b.b]); if (b.cq === 'any' || b.cq === 'sd' || b.pv) comod = true;
    if (SUELTO(b.st)) mol.setBondType(k, M.cBondTypeMetalLigand); else if (b.o > 1) { mol.setBondOrder(k, b.o); if (b.o === 2 && b.st === 'cruz') mol.setBondType(k, M.cBondTypeCross); } else mol.setBondType(k, b.st === 'up' ? M.cBondTypeUp : b.st === 'down' ? M.cBondTypeDown : M.cBondTypeSingle);
  }
  const g = grafo(p);
  for (const i of ids) { const a = p.a[i]; if (!grupo(a) && (VAL[a.el] || a.val !== undefined) && !esH(a.el)) { const s = suma(g, i), val = s + valencia(a, s).h; mol.ensureHelperArrays(M.cHelperNeighbours); if (mol.getImplicitHydrogens(mp[i]) !== val - s) mol.setAtomAbnormalValence(mp[i], val); } }
  return { mol, mp, comod };
}
let _pesos = {};
const masaIso = (e, n) => { try { const m = new M(1, 1), k = m.addAtom(numAt(e)); m.setAtomMass(k, n); m.setAtomAbnormalValence(k, 0); const w = m.getMolecularFormula().absoluteWeight; return Math.abs(w - n) < .6 ? w : n; } catch { return n; } };
const peso = el => _pesos[el] ??= (() => { const is = el.match(/^\^\{(\d+)\}(.+)$/); if (is) return masaIso(is[2], +is[1]); const w = parseFloat(String(ELEM[numAt(el) - 1]?.[1] ?? '').replace(/[^\d.]/g, '')); if (!ISO[el] && w > 0) return w; /* la misma masa que la tabla periódica */ const m = new M(1, 1), k = m.addAtom(numAt(el)); if (ISO[el]) return { D: 2.014102, T: 3.016049 }[el]; m.setAtomAbnormalValence(k, 0); return m.getMolecularFormula().relativeWeight; })();
function formulaDe(p, ids) { // conteo propio, con hidrógenos implícitos
  const c = {}, g = grafo(p), dd = new Set([...ids].map(String)); let q = 0; for (const b of Object.values(p.b)) if ((b.cq === 'any' || b.cq === 'sd') && dd.has(String(b.a)) && dd.has(String(b.b))) return null; const s = (e, n) => { if (n) c[e] = (c[e] || 0) + n; };
  for (const i of ids) {
    const a = p.a[i], gr = grupo(a);
    if (gr) {
      if (!gr.smi) return null;
      for (const [, e, n] of (gr.f || gr.d).matchAll(/([A-Z][a-z]?)(\d*)/g)) s(e, +(n || 1)); q += gr.q || 0;
      continue;
    }
    s(a.iso ? `^{${a.iso}}${a.el}` : a.el, 1); s('H', valencia(a, suma(g, i)).h); q += a.q || 0;
  }
  const pu = k => k.replace(/^\^\{\d+\}/, ''), ks = Object.keys(c), hayC = ks.some(k => pu(k) === 'C'), or = k => hayC ? (pu(k) === 'C' ? 0 : pu(k) === 'H' ? 1 : 2) : 2; ks.sort((a, b) => or(a) - or(b) || (pu(a) < pu(b) ? -1 : pu(a) > pu(b) ? 1 : a[0] === '^' ? 1 : -1));
  return { txt: ks.map(k => k + (c[k] > 1 ? c[k] : '')).join('') + (q ? '^{' + (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '-') + '}' : ''), masa: ks.reduce((m, k) => m + peso(k) * c[k], 0) };
}
let _nombres = null;
function nombreDe(mol) {
  if (!_nombres) { _nombres = {}; for (const b of BANCO) _nombres[M.fromSmiles(b.smi).getIDCode()] = b.nombre; }
  const c = mol.getCompactCopy(); c.removeExplicitHydrogens(); return _nombres[c.getIDCode()] || null;
}
function deOCL(mol) { // molécula -> fragmento centrado
  mol.ensureHelperArrays(M.cHelperNeighbours);
  const n = mol.getAllAtoms(), at = [], bo = [];
  for (let i = 0; i < n; i++) { const a = { x: mol.getAtomX(i), y: mol.getAtomY(i), el: mol.getAtomLabel(i) }; if (a.el === 'H') a.el = { 2: 'D', 3: 'T' }[mol.getAtomMass(i)] || 'H'; else if (!SIM.includes(a.el) && !ISO[a.el]) a.el = 'R'; const q = mol.getAtomCharge(i); if (!esH(a.el) && a.el !== 'R' && mol.getAtomMass(i)) a.iso = mol.getAtomMass(i); if (q) a.q = q; if (mol.getAtomRadical(i)) a.rad = mol.getAtomRadical(i) === M.cAtomRadicalStateD ? 1 : 2; at.push(a); }
  let L = 0; for (let i = 0; i < mol.getAllBonds(); i++) { const a = mol.getBondAtom(0, i), b = mol.getBondAtom(1, i), t = mol.getBondType(i); L += dist(at[a].x, at[a].y, at[b].x, at[b].y); bo.push({ a, b, o: Math.max(1, mol.getBondOrder(i)), st: t === M.cBondTypeUp ? 'up' : t === M.cBondTypeDown ? 'down' : t === M.cBondTypeCross ? 'cruz' : t === M.cBondTypeMetalLigand ? 'coord' : '' }); }
  const f = bo.length && L ? BL / (L / bo.length) : 1, xs = at.map(a => a.x * f), ys = at.map(a => a.y * f);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  at.forEach((a, i) => { a.x = xs[i] - cx; a.y = ys[i] - cy; });
  return { at, bo, w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
}
const deSmiles = s => deOCL(M.fromSmiles(s));
function poner(p, f, cx, cy, { esc: e = 1, sol: so } = {}) {
  const ids = f.at.map(a => { const i = nid(); p.a[i] = { ...a, x: cx + a.x * e, y: cy + a.y * e }; if (so) p.a[i].sol = 1; return i; });
  for (const b of f.bo) { const i = nid(); p.b[i] = { ...b, a: ids[b.a], b: ids[b.b] }; if (so) p.b[i].sol = 1; }
  return ids;
}
const _formas = new Map(); // las formas ya calculadas de cada molécula
function formasDe(p, c) { // distribuciones de una molécula: la normal y luego en espejo, con partes volteadas y giradas
  const { mol, mp } = aOCL(p, c, false); for (const i of c) mol.setAtomMapNo(mp[i], +c.indexOf(i) + 1, false);
  mol.ensureHelperArrays(M.cHelperCIP); mol.inventCoordinates();
  const inv = {}; for (let k = 0; k < mol.getAllAtoms(); k++) inv[k] = c[mol.getAtomMapNo(k) - 1];
  const f = deOCL(mol), en = new Set(c.map(String)), g = grafo(p), L = largoM(p, c) || BL, e = L / BL, bs = Object.keys(p.b).filter(i => en.has(String(p.b[i].a)));
  const base = { at: {}, bo: {} }; f.at.forEach((a, k) => base.at[inv[k]] = [a.x * e, a.y * e]);
  for (const i of bs) { const b = p.b[i], k = f.bo.find(x => (inv[x.a] == b.a && inv[x.b] == b.b) || (inv[x.a] == b.b && inv[x.b] == b.a)); base.bo[i] = k && b.o === 1 && (!b.st || CUNA(b.st)) ? [k.st, +inv[k.a], +inv[k.b]] : [b.st, b.a, b.b]; }
  const esp = (v, mov, x, y, t) => { const r = { at: { ...v.at }, bo: { ...v.bo } }, C = Math.cos(2 * t), S = Math.sin(2 * t); for (const i of mov) { const [X, Y] = [v.at[i][0] - x, v.at[i][1] - y]; r.at[i] = [x + X * C + Y * S, y + X * S - Y * C]; } for (const i of bs) { const [st, a, b] = v.bo[i]; if (CUNA(st) && mov.has(String(a))) r.bo[i] = [otraC(st), a, b]; } return r; };
  const gira = (v, t) => ({ at: Object.fromEntries(c.map(i => [i, [v.at[i][0] * Math.cos(t) - v.at[i][1] * Math.sin(t), v.at[i][0] * Math.sin(t) + v.at[i][1] * Math.cos(t)]])), bo: v.bo });
  const centra = v => { const xs = c.map(i => v.at[i][0]), ys = c.map(i => v.at[i][1]), x = (Math.min(...xs) + Math.max(...xs)) / 2, y = (Math.min(...ys) + Math.max(...ys)) / 2; return { at: Object.fromEntries(c.map(i => [i, [v.at[i][0] - x, v.at[i][1] - y]])), bo: v.bo }; };
  const R = anillos(p, g), lado = (u, v) => { const s = new Set([String(v)]), q = [v]; while (q.length) for (const x of g[q.pop()]) if (String(x.n) !== String(u) && !s.has(String(x.n))) { s.add(String(x.n)); q.push(x.n); } return s; };
  const partes = bs.filter(i => p.b[i].o === 1 && !R[i]).map(i => { const b = p.b[i]; let m = lado(b.a, b.b), [u, v] = [b.a, b.b]; if (m.size > c.length / 2) { m = lado(b.b, b.a); [u, v] = [v, u]; } return { u, v, m }; }).filter(x => x.m.size > 1).sort((a, b) => b.m.size - a.m.size);
  const voltea = (w, x) => { const [X, Y] = w.at[x.u], [Z, T] = w.at[x.v]; return esp(w, x.m, X, Y, Math.atan2(T - Y, Z - X)); };
  const todo = new Set(c.map(String)), G = Math.PI / 6, cand = [base, esp(base, todo, 0, 0, 0)], uno = partes.slice(0, 7).map(x => voltea(base, x)), r30 = gira(base, G);
  for (let k = 0; k < Math.max(uno.length, 3); k++) { if (uno[k]) cand.push(uno[k]); const r = [r30, gira(base, 3 * G), esp(base, todo, 0, 0, Math.PI / 2)][k]; if (r) cand.push(r); } for (let a = 0; a < Math.min(3, uno.length); a++) for (let b = a + 1; b < Math.min(4, uno.length); b++) cand.push(voltea(uno[a], partes[b])); uno.slice(0, 3).forEach(v => cand.push(gira(v, 3 * G)));
  const tf = estilosDe(p)(c[0]).tf, rec = tf > 1 && rectaDe(p, c, tf === 3 ? 30 : estTipo(2).l, tf === 3 ? 26 : 28); if (rec) { const r = { at: rec, bo: base.bo }, v = esp(r, todo, 0, 0, 0); cand.length = 0; cand.push(r, v, esp(r, todo, 0, 0, Math.PI / 2), gira(r, 3 * G), gira(v, 3 * G)); }
  const choca = v => { for (let a = 0; a < c.length; a++) for (let b = 0; b < a; b++) { if (g[c[a]].some(x => x.n == c[b])) continue; if (Math.hypot(v.at[c[a]][0] - v.at[c[b]][0], v.at[c[a]][1] - v.at[c[b]][1]) < L * .75) return 1; }
    const s = bs.map(i => p.b[i]), lz = (P, Q, R) => (Q[0] - P[0]) * (R[1] - P[1]) - (Q[1] - P[1]) * (R[0] - P[0]); for (let a = 0; a < s.length; a++) for (let b = 0; b < a; b++) { const q = s[a], r = s[b]; if (q.a == r.a || q.a == r.b || q.b == r.a || q.b == r.b) continue; const A = v.at[q.a], B = v.at[q.b], C = v.at[r.a], E = v.at[r.b]; if (lz(A, B, C) * lz(A, B, E) < 0 && lz(C, E, A) * lz(C, E, B) < 0) return 1; } return 0; };
  const firma = v => { const P = i => v.at[i].map(n => Math.round(n / L * 4)).join(':'); return [...c.map(i => p.a[i].el + (p.a[i].q || '') + P(i)), ...bs.map(i => { const [st, a, b] = v.bo[i]; return p.b[i].o + (st || '') + (CUNA(st) ? P(a) + '>' + P(b) : [P(a), P(b)].sort().join('-')); })].sort().join('|'); };
  const vis = new Set(), sal = []; for (const w of cand) { const v = centra(w), k = firma(v); if (vis.has(k) || (sal.length && choca(v))) continue; vis.add(k); sal.push(v); if (sal.length === 12) break; } return sal;
}
function ordenar(p, ids) { // pone la molécula ordenada; si ya lo está, pasa a otra de sus formas
  const pend = new Set([...ids].map(String)); let va = null;
  while (pend.size) {
    const c = [...componente(p, [pend.values().next().value])].map(String).sort((a, b) => a - b); c.forEach(i => pend.delete(i)); if (c.length < 2) continue; if (Object.values(p.b).some(b => b.pv && c.includes(String(b.a)))) { setTimeout(avisar, 0, 'No se ordena la molécula que tiene un enlace de posición variable'); continue; }
    const xs = c.map(i => p.a[i].x), ys = c.map(i => p.a[i].y), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, L = largoM(p, c) || BL, en = new Set(c), bs = Object.keys(p.b).filter(i => en.has(String(p.b[i].a)));
    const cl = L.toFixed(1) + estilosDe(p)(c[0]).tf + aOCL(p, c, false).mol.getIDCode() + c.join() + bs.map(i => i + p.b[i].o).join(), ahora = l => l.findIndex(v => c.every(i => !p.a[i].z && Math.hypot(p.a[i].x - cx - v.at[i][0], p.a[i].y - cy - v.at[i][1]) < L * .04) && bs.every(i => CUNA(v.bo[i][0]) ? p.b[i].st === v.bo[i][0] && p.b[i].a == v.bo[i][1] : !CUNA(p.b[i].st)));
    let l = _formas.get(cl); if (!l) { l = formasDe(p, c); if (_formas.size > 60) _formas.clear(); _formas.set(cl, l); } const k = (ahora(l) + 1) % l.length, v = l[k]; va = va ? [0, 0] : [k + 1, l.length];
    for (const i of c) { p.a[i].x = cx + v.at[i][0]; p.a[i].y = cy + v.at[i][1]; delete p.a[i].z; }
    for (const i of bs) { const [st, a, b] = v.bo[i]; p.b[i].st = st; p.b[i].a = a; p.b[i].b = b; }
  }
  return va;
}
function anillos(p, g) { // anillo más pequeño de cada enlace
  const R = {};
  for (const i in p.b) {
    const b = p.b[i], d = { [b.b]: 0 }, c = [b.b];
    while (c.length) { const u = c.shift(); if (d[u] >= 7) continue; for (const e of g[u]) if (e.b !== b && d[e.n] === undefined) { d[e.n] = d[u] + 1; c.push(e.n); } }
    if (d[b.a] === undefined) continue;
    let best = null, bn = -1, cnt = 0;
    const rec = (u, path, dob) => { if (cnt > 40) return; if (u == b.b) { cnt++; if (dob > bn) { bn = dob; best = path; } return; } for (const e of g[u]) if (e.b !== b && d[e.n] === d[u] - 1) rec(e.n, [...path, e.n], dob + (e.b.o === 2)); };
    rec(b.a, [b.a], 0); R[i] = best;
  }
  return R;
}

// ===== Dibujo SVG =====
function etiqueta(p, i, g, S) { LET = famL(S.f); try { return etiqueta0(p, i, g, S); } finally { LET = famH(); } }
function etiqueta0(p, i, g, { ca, t: tz, b: bo, tf }) { // qué símbolo se escribe en el átomo
  const a = p.a[i], gr = grupo(a), vs = g[i], h = valencia(a, suma(g, i)).h;
  let ver = a.el !== 'C' || a.ver || a.iso || !vs.length || (vs.length === 2 && vs.every(e => e.b.o === 2)) || ca === 'todo' || (ca === 'term' && vs.length === 1); if (a.oc && a.el === 'C' && !a.iso && vs.length && !(vs.length === 2 && vs.every(e => e.b.o === 2))) ver = false; // oculto a mano
  if (a.el === 'C' && a.q && vs.length && !ver) ver = false;
  const dirs = vs.map(e => Math.atan2(p.a[e.n].y - a.y, p.a[e.n].x - a.x));
  const nd = dirs.filter(t => Math.cos(t) > .09).length, ni = dirs.filter(t => Math.cos(t) < -.09).length;
  if (!ver) return { ver, dirs, occ: [...dirs], rect: null };
  const pega = u => dirs.some(t => difA(t, u) < .4), corr = h && nd && ni; // como en ChemSketch: el H va a la derecha, y a la izquierda si hay más enlaces a la derecha
  const q0 = tf === 2 && a.el === 'C' ? 'd' : nd > ni ? 'i' : 'd', tapa = l => pega(l === 'd' ? 0 : Math.PI), lado = !tapa(q0) || (tf === 2 && !gr) ? q0 : !tapa(q0 === 'd' ? 'i' : 'd') ? (q0 === 'd' ? 'i' : 'd') : 'v', sh = h ? 'H' + (h > 1 ? h : '') : '';
  let T, arriba = 0, ex = null;
  const solo = !vs.length && ['O', 'S', 'Se', 'F', 'Cl', 'Br', 'I'].includes(a.el) && !a.q;
  if (gr && (gr.com || gr.cen)) T = { s: gr.d, m: 'mid' };
  else if (gr) T = lado === 'i' ? { s: gr.i, m: 'end' } : { s: gr.d, m: 'start' };
  else if (solo && h) T = { s: sh + a.el, m: 'end' };
  else if (!h) T = { s: a.el, m: 'mid' };
  else if (lado === 'd') T = { s: a.el + sh, m: 'start' };
  else if (lado === 'i') T = { s: sh + a.el, m: 'end' };
  else { T = { s: a.el, m: 'mid' }; const up = Math.min(...dirs.map(t => Math.abs(t + Math.PI / 2))), dn = Math.min(...dirs.map(t => Math.abs(t - Math.PI / 2))); arriba = up >= dn ? -1 : 1; ex = sh; }
  if (a.iso && !gr) { const pre = `^{${a.iso}}`; if (T.m === 'mid' || T.s.startsWith(a.el)) T.s = pre + T.s; else T.s = T.s.slice(0, T.s.lastIndexOf(a.el)) + pre + a.el; }
  const tr = tramos(T.s, !gr?.lit), w = anchoT(tr, tz, bo), wi = a.iso && !gr ? ancho(String(a.iso), tz * .7, bo) : 0, w0 = ancho(gr ? (T.m === 'end' ? T.s.replace(/\d+$/, '').slice(-1) : T.s[0]) : a.el, tz, bo);
  const x0 = T.m === 'mid' ? -w / 2 : T.m === 'start' ? -w0 / 2 - wi : w0 / 2 - w, occ = [...dirs];
  if (w - w0 > 3) occ.push(T.m === 'end' ? Math.PI : 0);
  if (ex) occ.push(arriba * Math.PI / 2);
  return { ver, dirs, occ, tr, x0, w, ex, arriba, rect: { x0: x0 - 2, x1: x0 + w + 2, y0: -7.5 * tz / 14, y1: (corr && h > 1 && !ex ? 10.5 : 7.5) * tz / 14 } };
}
const salida = (r, ux, uy) => { if (!r) return 0; const tx = ux > 0 ? r.x1 / ux : ux < 0 ? r.x0 / ux : 1e9, ty = uy > 0 ? r.y1 / uy : uy < 0 ? r.y0 / uy : 1e9; return Math.min(tx, ty); };
const difA = (a, b) => { const d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; };
function libre(occ, pref) { let m = pref[0], v = -1; for (const t of pref) { const d = Math.min(9, ...occ.map(o => difA(o, t))); if (d > v + .02) { v = d; m = t; } } occ.push(m); return m; }
const ln = (x1, y1, x2, y2, c = '#000', w = 1.5, x = '') => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${x}/>`;
function punta(x, y, t, c, medio) { const l = 9, k = .42, p1 = [x - l * Math.cos(t - k), y - l * Math.sin(t - k)], p2 = [x - l * Math.cos(t + k), y - l * Math.sin(t + k)], q = [x - 6 * Math.cos(t), y - 6 * Math.sin(t)]; return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${p1.map(n => n.toFixed(1)).join(' ')}L${q.map(n => n.toFixed(1)).join(' ')}${medio ? '' : 'L' + p2.map(n => n.toFixed(1)).join(' ')}Z" fill="${c}" stroke="${c}" stroke-width=".6"/>`; }
function dibujar(p, { ver = vista, solo = null } = {}) {
  const g = grafo(p), R = anillos(p, g), num = numeros(), SM = estilosDe(p), CG = Object.keys(p.a).some(i => SM(i).co === 4) ? colGrupos(p, g, R) : null; let s = '';
  const vis = (it, k) => (ver !== 'alumno' || !it.sol) && (!solo || solo.has(k)), col = it => it.sol ? '#c22f1c' : it.c || '#000', EZ = (D.rs || D.ez) && ver !== 'alumno' ? letrasRS(p) : null;
  const E = {}; for (const i in p.a) E[i] = etiqueta(p, i, g, SM(i));
  let arom = new Set(), rs = [];
  const cis = Object.values(p.b).some(b => b.ci); if (D.circulo || cis) { // ci: 1 con círculo, 2 con dobles; sin marca, sigue a la hoja
    const un = new Map(); for (const i in R) if (R[i]?.length === 6) un.set([...R[i]].sort((a, b) => a - b).join(), R[i]);
    const con = r => { let t = 0; r.forEach((a, k) => { const c = g[a].find(e => e.n == r[(k + 1) % 6])?.b.ci; t += c === 1 ? 1 : c === 2 ? -1 : 0; }); return t ? t > 0 : D.circulo; }; rs = [...un.values()].filter(r => con(r) && r.every(a => g[a].some(e => e.b.o === 2 && R[e.i]?.length === 6)));
    for (const r of rs) r.forEach((a, k) => arom.add([a, r[(k + 1) % 6]].sort((x, y) => x - y).join()));
  }
  const ordO = ordenO(p); for (const i of ordO) if (capa(p.o[i]) < 0) pintaO(i);
  const des = dibDes(p, vis, col); s += des.s;
  for (const i of ordenB(p)) {
    const b = p.b[i], A = p.a[b.a], B = p.a[b.b]; if (!vis(b, 'b' + i) || !vis(A, 'a' + b.a) || !vis(B, 'a' + b.b)) continue;
    const w = SM(b.a).w, hw = 2.5 + w, d5 = Math.max(5, w * 1.6 + 2.2), d2 = Math.max(2.3, w * .8 + 1.1), d3 = Math.max(3.8, w * 1.3 + 1.8), L = dist(A.x, A.y, B.x, B.y) || 1, ux = (B.x - A.x) / L, uy = (B.y - A.y) / L, e1 = salida(E[b.a].rect, ux, uy), e2 = salida(E[b.b].rect, -ux, -uy), eq = Math.min(1, L * .8 / (e1 + e2 || 1)), ea = e1 * eq, eb = e2 * eq;
    const x1 = A.x + ux * ea, y1 = A.y + uy * ea, x2 = B.x - ux * eb, y2 = B.y - uy * eb, nx = -uy, ny = ux, c = b.sol || A.sol || B.sol ? '#c22f1c' : b.c || (CG && SM(b.a).co === 4 && CG.b[i]) || '#000';
    if (EZ?.b[i]) s += `<text x="${((A.x + B.x) / 2 + nx * 13).toFixed(1)}" y="${((A.y + B.y) / 2 + ny * 13 + 4).toFixed(1)}" font-size="11" font-style="italic" text-anchor="middle" fill="#2563eb">${EZ.b[i]}</text>`;
    const par = (d, e1 = 0, e2 = 0) => ln(x1 + nx * d + ux * e1, y1 + ny * d + uy * e1, x2 + nx * d - ux * e2, y2 + ny * d - uy * e2, c, w);
    s += halo(p, b); const pvc = b.pv && centroPV(p, b, R);
    if (pvc) { const l = dist(pvc[0], pvc[1], B.x, B.y) || 1, u = (B.x - pvc[0]) / l, v = (B.y - pvc[1]) / l, e = salida(E[b.b].rect, -u, -v); s += ln(pvc[0] + u * 13, pvc[1] + v * 13, B.x - u * e, B.y - v * e, c, w); }
    else if (b.o === 1 || des.en.has(i) || arom.has([b.a, b.b].sort((x, y) => x - y).join())) {
      if (b.st === 'ond') s += ondula(x1, y1, x2, y2, c, w); else if (b.st === 'part') s += ln(x1, y1, x2, y2, c, w, 'stroke-dasharray="3 3.6"'); else if (b.st === 'coord') s += ln(x1, y1, x2 - ux * 5, y2 - uy * 5, c, +(w * .933).toFixed(2)) + punta(x2, y2, Math.atan2(uy, ux), c); else
      if (b.st === 'up') s += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${(x2 + nx * hw).toFixed(1)} ${(y2 + ny * hw).toFixed(1)}L${(x2 - nx * hw).toFixed(1)} ${(y2 - ny * hw).toFixed(1)}Z" fill="${c}"/>`;
      else if (b.st === 'down') { const l = dist(x1, y1, x2, y2), n = Math.max(4, Math.round(l / 3.6)); for (let k = 0; k <= n; k++) { const f = k / n, v = (.6 + 3.6 * f) * hw / 4; s += ln(x1 + (x2 - x1) * f + nx * v, y1 + (y2 - y1) * f + ny * v, x1 + (x2 - x1) * f - nx * v, y1 + (y2 - y1) * f - ny * v, c, +(w * .8).toFixed(2)); } }
      else s += par(0);
    } else if (b.o === 3) s += par(0) + par(d3, ea ? 0 : 2, eb ? 0 : 2) + par(-d3, ea ? 0 : 2, eb ? 0 : 2);
    else if (b.st === 'cruz') s += ln(x1 + nx * 2.8, y1 + ny * 2.8, x2 - nx * 2.8, y2 - ny * 2.8, c, w) + ln(x1 - nx * 2.8, y1 - ny * 2.8, x2 + nx * 2.8, y2 + ny * 2.8, c, w);
    else {
      const da = g[b.a].length, db = g[b.b].length, r = R[i]; let lado = 0;
      if (r) { const mx = r.reduce((t, k) => t + p.a[k].x, 0) / r.length, my = r.reduce((t, k) => t + p.a[k].y, 0) / r.length; lado = Math.sign((mx - A.x) * nx + (my - A.y) * ny) || 1; }
      else if (!(da === 1 && db === 1) && !((da === 1 && (db > 2 || A.el !== 'C')) || (db === 1 && (da > 2 || B.el !== 'C'))) && !(E[b.a].ver && E[b.b].ver)) {
        let v = 0; for (const [q, o] of [[b.a, b.b], [b.b, b.a]]) for (const e of g[q]) if (e.n != o) v += Math.sign(Math.round((p.a[e.n].x - p.a[q].x) * nx + (p.a[e.n].y - p.a[q].y) * ny)); lado = Math.sign(v) || 1;
      }
      if (!lado) s += par(d2) + par(-d2); else s += par(0) + par(d5 * lado, da > 1 && !ea ? 3.6 : 0, db > 1 && !eb ? 3.6 : 0);
    }
  }
  for (const i in p.b) { const b = p.b[i], A = p.a[b.a], B = p.a[b.b]; if (!b.cq || !vis(b, 'b' + i) || !vis(A, 'a' + b.a) || !vis(B, 'a' + b.b)) continue; const x = (A.x + B.x) / 2, y = (A.y + B.y) / 2, t = CQ[b.cq], w = ancho(t, 9.500) + 3; s += `<rect x="${(x - w / 2).toFixed(1)}" y="${(y - 5.500).toFixed(1)}" width="${w.toFixed(1)}" height="11" fill="#fff"/><text x="${x.toFixed(1)}" y="${(y + 3.400).toFixed(1)}" font-size="9.500" text-anchor="middle" fill="#4f46e5">${t}</text>`; }
  for (const r of rs) if (r.every(a => vis(p.a[a], 'a' + a))) { const mx = r.reduce((t, k) => t + p.a[k].x, 0) / 6, my = r.reduce((t, k) => t + p.a[k].y, 0) / 6, rr = dist(mx, my, p.a[r[0]].x, p.a[r[0]].y) * .58; s += `<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="${rr.toFixed(1)}" fill="none" stroke="${col(p.a[r[0]])}" stroke-width="${+(SM(r[0]).w * .933).toFixed(2)}"/>`; }
  for (const i in p.a) {
    const a = p.a[i], e = E[i], S = SM(i), K = S.t / 14, op = { b: S.b, fam: S.f ? famL(S.f) : '' }, c = S.co && !a.sol && !a.c ? S.co === 4 ? CG.a[i] || (a.el === 'C' ? '#000' : colorEl(a, 2)) : colorEl(a, S.co) : col(a); if (!vis(a, 'a' + i)) continue;
    const cg = grupo(a)?.com && c === '#000' ? '#4f46e5' : c; if (e.ver) { s += svgT(e.tr, a.x + e.x0, a.y + 5 * K, S.t, { ...op, col: cg }); if (e.ex) s += svgT(tramos(e.ex, true), a.x - ancho('H', S.t) / 2, a.y + 5 * K + e.arriba * S.t, S.t, { ...op, col: c }); }
    const occ = e.occ, D4 = [-90, 90, 180, 0, -45, -135, 45, 135].map(x => x * Math.PI / 180);
    if (a.q && !des.at.has(i)) {
      const t = Math.abs(a.q) > 1 ? Math.abs(a.q) + (a.q > 0 ? '+' : '−') : a.q > 0 ? '+' : '−';
      let x, y; if (e.ver && e.x0 + e.w > 8) { x = a.x + e.x0 + e.w + 1 + ancho(t, 11 * K) / 2; y = a.y - 7 * K; occ.push(-.6); } else { const d = libre(occ, [-45, -135, 45, 135, -90, 0, 90, 180].map(x => x * Math.PI / 180)); const k = e.ver ? 12.5 * K : 9; x = a.x + Math.cos(d) * k; y = a.y + Math.sin(d) * k; }
      s += `<text x="${x.toFixed(1)}" y="${(y + 4 * K).toFixed(1)}" font-size="${+(12 * K).toFixed(1)}" text-anchor="middle" fill="${c}">${t}</text>`;
    }
    const nota = (t, cc, glo) => { if (glo) for (const e of g[i]) { const r = R[e.i]; if (r) occ.push(Math.atan2(r.reduce((t, k) => t + p.a[k].y, 0) / r.length - a.y, r.reduce((t, k) => t + p.a[k].x, 0) / r.length - a.x)); } const d = libre(occ, [-90, 90, -45, 45, -135, 135, 0, 180, ...(glo ? [-30, 30, -60, 60, -120, 120, -150, 150] : [])].map(x => x * Math.PI / 180)), k = e.ver ? Math.max(17 * K, salida(e.rect, Math.cos(d), Math.sin(d)) + 4 + ancho(t.replace(/&\w+;/g, '_'), 10) / 2 * Math.abs(Math.cos(d))) : 11; if (glo) { const x = a.x + Math.cos(d) * (k + (e.ver ? 1.5 : 1)), y = a.y + Math.sin(d) * (k + (e.ver ? 1.5 : 1)), r = Math.max(5.8, ancho(t, 7.3, 1) / 2 + 2.4); s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${cc}"/><text x="${x.toFixed(1)}" y="${(y + 2.6).toFixed(1)}" font-size="7.3" font-weight="bold" text-anchor="middle" fill="#fff" font-family="${LETRAS[6][1]}">${t}</text>`; return; } s += `<text x="${(a.x + Math.cos(d) * k).toFixed(1)}" y="${(a.y + Math.sin(d) * k + 3.5).toFixed(1)}" font-size="10" text-anchor="middle" fill="${cc}">${t}</text>`; };
    if (a.h0) nota('H0', '#7c3aed'); const nu = numTxt(a); if (nu) nota(esc(nu), a.sol ? '#c22f1c' : S.co === 4 ? colGC('num') : S.co > 1 ? '#e2457c' : '#4f46e5', S.co === 4 ? !(D.gc?.num?.[0] === '-') : S.co > 1); if (a.mp) nota(':' + a.mp, '#0b7a5c'); if (EZ?.a[i]) nota(EZ.a[i], '#2563eb');
    const pto = (d, k, o) => `<circle cx="${(a.x + Math.cos(d) * k - Math.sin(d) * o).toFixed(1)}" cy="${(a.y + Math.sin(d) * k + Math.cos(d) * o).toFixed(1)}" r="1.5" fill="${c}"/>`, R0 = e.ver ? 11 * K : 7;
    for (let k = 0; k < (a.lp || 0); k++) { const d = libre(occ, D4); s += pto(d, R0, 2.6) + pto(d, R0, -2.6); }
    for (let k = 0; k < (des.at.has(i) ? 0 : a.rad || 0); k++) s += pto(libre(occ, D4), R0, 0);
  }
  for (const i of ordO) if (capa(p.o[i]) >= 0) pintaO(i);
  function pintaO(i) {
    const o = p.o[i], c = col(o); if (!vis(o, 'o' + i)) return;
    if (o.t === 'fig') s += dibFig(o, o.sol || o.c ? c : undefined);
    else if (NUEVAS.includes(o.t)) s += dibNueva(o, c);
    else if (o.t === 'text') { const m = maqueta(o, num.get(o)); if (m.pre) s += svgT([{ s: m.pre, m: 0 }], o.x, o.y + o.size, o.size, { b: 1, col: c }); m.ls.forEach((l, k) => s += svgT(l, o.x + m.sang, o.y + o.size + k * m.lh, o.size, { b: o.b, col: c })); }
    else if (o.t === 'curve') { s += `<path d="M${o.x1.toFixed(1)} ${o.y1.toFixed(1)}Q${o.cx.toFixed(1)} ${o.cy.toFixed(1)} ${o.x2.toFixed(1)} ${o.y2.toFixed(1)}" fill="none" stroke="${c}" stroke-width="1.4"/>` + punta(o.x2, o.y2, Math.atan2(o.y2 - o.cy, o.x2 - o.cx), c, o.k === 'half'); }
    else if (o.t === 'arrow') {
      const t = Math.atan2(o.y2 - o.y1, o.x2 - o.x1), nx = -Math.sin(t), ny = Math.cos(t), ux = Math.cos(t), uy = Math.sin(t);
      if (o.k === 'eq') s += ln(o.x1 - nx * 3, o.y1 - ny * 3, o.x2 - nx * 3, o.y2 - ny * 3, c, 1.4) + punta(o.x2 - nx * 3, o.y2 - ny * 3, t, c, true) + ln(o.x1 + nx * 3, o.y1 + ny * 3, o.x2 + nx * 3, o.y2 + ny * 3, c, 1.4) + punta(o.x1 + nx * 3, o.y1 + ny * 3, t + Math.PI, c, true);
      else if (o.k === 'retro') { s += ln(o.x1 - nx * 3, o.y1 - ny * 3, o.x2 - nx * 3 - ux * 4, o.y2 - ny * 3 - uy * 4, c, 1.4) + ln(o.x1 + nx * 3, o.y1 + ny * 3, o.x2 + nx * 3 - ux * 4, o.y2 + ny * 3 - uy * 4, c, 1.4) + ln(o.x2, o.y2, o.x2 - ux * 9 + nx * 8, o.y2 - uy * 9 + ny * 8, c, 1.4) + ln(o.x2, o.y2, o.x2 - ux * 9 - nx * 8, o.y2 - uy * 9 - ny * 8, c, 1.4); }
      else s += ln(o.x1 + (o.k === 'res' ? ux * 5 : 0), o.y1 + (o.k === 'res' ? uy * 5 : 0), o.x2 - ux * 5, o.y2 - uy * 5, c, 1.4) + punta(o.x2, o.y2, t, c) + (o.k === 'res' ? punta(o.x1, o.y1, t + Math.PI, c) : '');
      const mx = (o.x1 + o.x2) / 2, my = (o.y1 + o.y2) / 2, vert = Math.abs(ux) < .5;
      for (const [k, tx] of [[-1, o.top], [1, o.bot]]) if (tx) { const tr = tramos(tx, true); s += vert ? svgT(tr, k < 0 ? mx - 9 - anchoT(tr, 12) : mx + 9, my + 4, 12, { col: c }) : svgT(tr, mx - anchoT(tr, 12) / 2, my + (k < 0 ? -9 : 19) - (k < 0 ? 1 : -1) * Math.abs(uy) * 14, 12, { col: c }); }
    }
  }
  return `<g font-family="${famH()}">${s}</g>`;
}
function dibFig(o, c) { // figura de figuras.js en su lugar, con giro y espejo
  const f = FIG[o.k], e = (o.x2 - o.x1) / f.w; return `<g transform="translate(${((o.x1 + o.x2) / 2).toFixed(2)} ${((o.y1 + o.y2) / 2).toFixed(2)}) rotate(${o.r || 0}) scale(${(o.fx ? -e : e).toFixed(4)} ${e.toFixed(4)}) translate(${-f.w / 2} ${-f.h / 2})">${dibujaFig(o.k, { c, liq: o.l, niv: o.nv ?? .45 })}</g>`;
}
const colorEl = (a, k) => { const CEL = k > 1 ? k === 3 ? CEL3 : CEL2 : CELB, gr = grupo(a); return gr ? (gr.com ? '#000' : CEL[(String(gr.d).match(/Cl|Br|[A-Z][a-z]?/g) || []).find(e => CEL[e])] || '#000') : CEL[a.el] || '#000'; }; // un grupo escrito toma el color de su primer heteroátomo
function caja(p, k, num) {
  const i = k.slice(1);
  if (k[0] === 'a') { const a = p.a[i], r = 9 * kLet(a); return [a.x - r, a.y - r, a.x + r, a.y + r]; }
  if (k[0] === 'b') { const b = p.b[i], A = p.a[b.a], B = p.a[b.b]; return [Math.min(A.x, B.x), Math.min(A.y, B.y), Math.max(A.x, B.x), Math.max(A.y, B.y)]; }
  const o = p.o[i]; if (o.t === 'text') { const m = maqueta(o, num); return [o.x - 3, o.y, o.x + m.w + 3, o.y + m.h + 2]; }
  if (o.t === 'fig') { const t = (o.r || 0) * Math.PI / 180, w = Math.abs(o.x2 - o.x1) / 2, h = Math.abs(o.y2 - o.y1) / 2, u = w * Math.abs(Math.cos(t)) + h * Math.abs(Math.sin(t)), v = w * Math.abs(Math.sin(t)) + h * Math.abs(Math.cos(t)), x = (o.x1 + o.x2) / 2, y = (o.y1 + o.y2) / 2; return [x - u, y - v, x + u, y + v]; }
  if (NUEVAS.includes(o.t)) return cajaO(o);
  const xs = [o.x1, o.x2], ys = [o.y1, o.y2]; if (o.t === 'curve') { xs.push((o.x1 + o.x2 + 2 * o.cx) / 4); ys.push((o.y1 + o.y2 + 2 * o.cy) / 4); }
  const e = o.t === 'arrow' ? 9 + (o.top || o.bot ? 12 : 0) : 4; let x0 = Math.min(...xs), x1 = Math.max(...xs);
  if (o.t === 'arrow') { const w = Math.max(0, ...[o.top, o.bot].filter(Boolean).map(t => anchoT(tramos(t, true), 12))), m = (x0 + x1) / 2, u = Math.abs(o.x2 - o.x1) < Math.abs(o.y2 - o.y1) ? w + 9 : w / 2; x0 = Math.min(x0, m - u); x1 = Math.max(x1, m + u); }
  return [x0 - 4, Math.min(...ys) - e, x1 + 4, Math.max(...ys) + e];
}
const unir = cs => cs.length ? cs.reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]) : null;
const claves = p => [...Object.keys(p.a).map(i => 'a' + i), ...Object.keys(p.b).map(i => 'b' + i), ...Object.keys(p.o).map(i => 'o' + i)];
const item = (p, k) => p[k[0]][k.slice(1)];
const visible = it => it && (vista !== 'alumno' || !it.sol);
const visB = (p, b) => visible(b) && visible(p.a[b.a]) && visible(p.a[b.b]);
const atomosSel = () => [...sel].filter(k => k[0] === 'a').map(k => k.slice(1));

function pintar() {
  const p = P(), z = zoom; let ui = '', pre = '';
  const g = grafo(p);
  for (const i in p.a) { const a = p.a[i]; if (visible(a) && valencia(a, suma(g, i)).mal) ui += `<circle cx="${a.x}" cy="${a.y}" r="11" fill="none" stroke="#d97706" stroke-width="1.5" stroke-dasharray="3 2"/>`; }
  for (const k of sel) {
    const it = item(p, k); if (!visible(it)) continue;
    if (k[0] === 'a') pre += `<circle cx="${it.x}" cy="${it.y}" r="10" fill="#d3dcff"/>`;
    else if (k[0] === 'b') { const A = p.a[it.a], B = p.a[it.b]; pre += ln(A.x, A.y, B.x, B.y, '#d3dcff', 12); }
    else { const c = caja(p, k, 9); ui += `<rect x="${c[0]}" y="${c[1]}" width="${c[2] - c[0]}" height="${c[3] - c[1]}" fill="none" stroke="#4f46e5" stroke-width="1" stroke-dasharray="4 3"/>`; }
  }
  if (sel.size === 1) { const o = item(p, [...sel][0]); if (o?.t) ui += pintaManijas(o); }
  const gi = giro(); if (gi) ui += ln(gi.x, gi.y + 5, gi.x, gi.y + 18, '#4f46e5', 1) + `<circle cx="${gi.x}" cy="${gi.y}" r="6" fill="#fff" stroke="#4f46e5" stroke-width="1.6"/><title>Girar</title>`;
  if (hov && !arrastre && item(p, hov)) { const it = item(p, hov); if (hov[0] === 'a') ui += `<circle cx="${it.x}" cy="${it.y}" r="11" fill="none" stroke="#4f46e5" stroke-width="1.5"/>`; else if (hov[0] === 'b') { const A = p.a[it.a], B = p.a[it.b]; ui += ln(A.x, A.y, B.x, B.y, '#4f46e5', 11, 'opacity=".22"'); } else if (!sel.has(hov)) { const c = caja(p, hov, 9); ui += `<rect x="${c[0]}" y="${c[1]}" width="${c[2] - c[0]}" height="${c[3] - c[1]}" fill="none" stroke="#4f46e5" opacity=".5"/>`; } }
  ui += pintaG() + pintaCont() + pintaFan() + pintaPend() + pintaVerc(p); if (arrastre?.previa) ui += arrastre.previa; ui += previaTrazo();
  const vacia = !claves(p).length && !arrastre && !trazo && !dd ? `<g font-family="Inter, Segoe UI, sans-serif" text-anchor="middle" fill="#526078"><text x="${W() / 2}" y="${H() * .3}" font-size="20" font-weight="600">Hoja en blanco</text><text x="${W() / 2}" y="${H() * .3 + 28}" font-size="15">Haz clic aquí para empezar, o elige un anillo a la derecha,</text><text x="${W() / 2}" y="${H() * .3 + 50}" font-size="15">o genera una práctica completa en Plantillas, Generar ejercicios.</text></g>` : '';
  $('#hoja').innerHTML = `<svg id="lienzo" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W()} ${H()}" width="${W() * z}" height="${H() * z}" style="cursor:${tool.t === 'sel' ? 'default' : 'crosshair'}">${dd ? '' : guias()}${pre}${dibujar(p)}${ui}${vacia}</svg>`;
}
function giro() { if (tool.t !== 'sel' || tool.nodo || tool.g3 || arrastre?.modo === 'caja') return null; const p = P(), at = atomosSel(), ob = [...sel].filter(k => k[0] === 'o'); if (at.length < 2 && !ob.some(k => girable(item(p, k)))) return null; const c = unir([...at.map(i => 'a' + i), ...ob].map(k => caja(p, k, 9))); return { x: (c[0] + c[2]) / 2, y: Math.max(8, c[1] - 24), ...(m => ({ cx: m.x, cy: m.y }))(tool.giro ? cenG(c) : { x: (c[0] + c[2]) / 2, y: (c[1] + c[3]) / 2 }) }; }

// ===== Historial y archivo =====
function guardarLocal() { try { localStorage.setItem('quimitrazo', JSON.stringify(D)); } catch { avisar('La hoja pesa mucho para recuperarse sola: guárdala con Ctrl+S'); } }
function hecho() { const s = JSON.stringify(D); if (s !== hist[hi]) { hist = hist.slice(Math.max(0, hi - 99), hi + 1); hist.push(s); hi = hist.length - 1; guardarLocal(); } todo(); }
function irA(n) { if (n < 0 || n >= hist.length) return; hi = n; D = JSON.parse(hist[hi]); pag = Math.min(pag, D.pags.length - 1); sel.clear(); hov = null; guardarLocal(); $('#titulo').value = D.titulo; todo(); }
function sanear(j) { // reconstruye el archivo solo con campos conocidos
  if (!j || !Array.isArray(j.pags)) throw 0;
  const n = v => { v = Number(v); if (!Number.isFinite(v)) throw 0; return v; }, d = nuevoDoc(null); let mx = 0; if (j.est) d.est = estDoc(sanEst(j.est)); d.gc = sanGC(j.gc);
  d.titulo = String(j.titulo || d.titulo).slice(0, 80); d.carbono = ['esq', 'term', 'todo'].includes(j.carbono) ? j.carbono : 'esq'; d.circulo = !!j.circulo; d.horizontal = !!j.horizontal; d.rs = !!j.rs; d.ez = !!(j.ez ?? j.rs); const col = (o, t) => { if (/^#[0-9a-f]{6}$/i.test(o.c || '')) t.c = o.c; return t; };
  const hojaS = p => {
    const r = { a: {}, b: {}, o: {}, ...(p.n ? { n: String(p.n).slice(0, 30) } : {}) }, id = i => { i = n(i); if (!Number.isInteger(i) || i < 1) throw 0; mx = Math.max(mx, i); return i; };
    for (const [i, a] of Object.entries(p.a || {})) { if (!SIM.includes(a.el) && !Object.hasOwn(ISO, a.el) && !Object.hasOwn(GRUPOS, a.el) && a.el !== 'L' && a.el !== 'Et') throw 0; const t = { x: n(a.x), y: n(a.y), el: a.el === 'Ar' && Object.values(p.b || {}).some(b => b.a == i || b.b == i) ? 'Arilo' : a.el }; for (const k of ['q', 'lp', 'rad', 'noH', 'ver', 'oc', 'sol', 'n', 'g', 'h0', 'no', 'ec', 'iso', 'rn', 'nf', 'ri', 'z', 'mp']) if (a[k]) t[k] = n(a[k]); if (a.val !== undefined) t.val = n(a.val); if (a.es) t.es = cadEst(sanEst(deCad(a.es))); for (const k of ['np', 'ns', 'nt', 'et', 'lis']) if (a[k]) t[k] = String(a[k]).slice(0, 40); r.a[id(i)] = col(a, t); }
    for (const [i, b] of Object.entries(p.b || {})) if (r.a[b.a] && r.a[b.b] && b.a !== b.b) { const t = { a: n(b.a), b: n(b.b), o: Math.min(3, Math.max(1, n(b.o))), st: ['up', 'down', 'ond', 'coord', 'part', 'cruz'].includes(b.st) ? b.st : '' }; if (b.sol) t.sol = 1; if (b.pv) t.pv = 1; for (const k of ['fr', 'de']) if (b[k]) t[k] = n(b[k]); if (b.ci === 1 || b.ci === 2) t.ci = b.ci; if (Object.hasOwn(CQ, b.cq || '')) t.cq = b.cq; r.b[id(i)] = col(b, t); }
    for (const [i, o] of Object.entries(p.o || {})) {
      if (!(['text', 'curve', 'arrow', 'fig'].includes(o.t) || NUEVAS.includes(o.t)) || (o.t === 'fig' && !Object.hasOwn(FIG, o.k))) continue; const t = { t: o.t }; if (o.g) t.g = n(o.g); if (o.t === 'fig') { for (const k of ['r', 'fx', 'nv']) if (o[k] !== undefined) t[k] = n(o[k]); if (/^#[0-9a-f]{6}$/i.test(o.l || '')) t.l = o.l; }
      for (const k of o.t === 'poli' ? [] : o.t === 'text' ? ['x', 'y', 'size'] : o.t === 'curve' ? ['x1', 'y1', 'x2', 'y2', 'cx', 'cy'] : ['x1', 'y1', 'x2', 'y2']) t[k] = n(o[k]);
      if (o.t === 'text') { t.s = String(o.s ?? ''); if (o.w) t.w = n(o.w); } for (const k of ['b', 'chem', 'num', 'sol']) if (o[k]) t[k] = 1; if (o.k) t.k = String(o.k); for (const k of ['top', 'bot']) if (o[k]) t[k] = String(o[k]);
      if (!sanO(o, t, n)) continue; r.o[id(i)] = col(o, t);
    }
    return r;
  }; d.pags = j.pags.map(hojaS); const inf = sanInf(j.inf, hojaS); if (inf) d.inf = inf;
  if (!d.pags.length) d.pags = nuevoDoc().pags; for (const q of d.pags) for (const z of [...Object.values(q.a), ...Object.values(q.o)]) mx = Math.max(mx, z.g || 0); for (const q of d.pags) for (const b of Object.values(q.b)) mx = Math.max(mx, b.de || 0); if (inf) for (const q of Object.values(inf.cap)) for (const z of [...Object.values(q.a), ...Object.values(q.o)]) mx = Math.max(mx, z.g || 0); d.sig = mx + 1; return d;
}
function cargar(d) { D = d; pend = null; dd = null; ddv = 0; verPend(); sGuard = JSON.stringify(D); pag = 0; sel.clear(); hov = null; $('#titulo').value = D.titulo; hecho(); }
const nomArch = ext => (D.titulo.replace(/[\\/:*?"<>|]/g, '').trim() || 'hoja') + ext;
function bajar(blob, nom) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
async function guardar() {
  const txt = JSON.stringify(D);
  if (window.showSaveFilePicker) try {
    archivo ??= await showSaveFilePicker({ suggestedName: nomArch('.quim'), types: [{ description: 'Hoja del Quimalia', accept: { 'application/json': ['.quim'] } }] });
    const w = await archivo.createWritable(); await w.write(txt); await w.close(); sGuard = txt; todo(); return avisar('Guardado en ' + archivo.name);
  } catch (e) { if (e.name === 'AbortError') return; archivo = null; }
  bajar(new Blob([txt], { type: 'application/json' }), nomArch('.quim')); sGuard = txt; todo(); avisar('Archivo guardado en Descargas');
}
async function abrir(f) {
  try {
    const t = await f.text();
    if (/\.mol$/i.test(f.name)) { insertar(deOCL(M.fromMolfile(t))); return; }
    archivo = null; cargar(sanear(JSON.parse(t))); if (D.inf && D.pags.every(p => !claves(p).length)) { entraDoc(); todo(); } avisar('Se abrió ' + f.name);
  } catch { mensaje('No se pudo abrir el archivo', 'Elige un archivo .quim guardado con este editor o una molécula .mol.'); }
}
let sGuard = '', _av, avT = -1e9; function avisar(t) { avT = performance.now(); $('#estado').textContent = t; $('#estado').classList.add('toast'); clearTimeout(_av); _av = setTimeout(ayuda, 5000); } // el aviso no se borra al repintar justo después

// ===== Exportar =====
const CSSF = [...document.querySelectorAll('style')].map(s => s.textContent).join(''), letrasDe = d => { const l = ['Poppins', 'Angosta'].filter(f => d.includes(f)); return l.length ? `<style>${l.flatMap(f => CSSF.match(RegExp(`@font-face\\{font-family:${f};[^}]*\\}`, 'g')) || []).join('')}</style>` : ''; }; // las letras propias van dentro de la imagen
function svgFuera() {
  const p = P(), num = numeros(); let ks = [...sel].filter(k => k[0] !== 'b' || true), s = null, c = [0, 0, W(), H()];
  if (ks.length) { s = new Set(ks); for (const i in p.b) if (s.has('a' + p.b[i].a) && s.has('a' + p.b[i].b)) s.add('b' + i); for (const k of [...s]) if (k[0] === 'b') { s.add('a' + p.b[k.slice(1)].a); s.add('a' + p.b[k.slice(1)].b); } c = unir([...s].map(k => { const q = caja(p, k, num.get(item(p, k))); const e = k[0] === 'a' && kLet(item(p, k)); return e ? [q[0] - 32 * e, q[1] - 10 * e, q[2] + 32 * e, q[3] + 10 * e] : q; })); c = [c[0] - 4, c[1] - 4, c[2] + 4, c[3] + 4]; }
  const w = c[2] - c[0], h = c[3] - c[1];
  const dib = dibujar(p, { solo: s });
  return { w, h, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${c[0]} ${c[1]} ${w} ${h}" width="${w}" height="${h}">${letrasDe(dib)}<rect x="${c[0]}" y="${c[1]}" width="${w}" height="${h}" fill="#fff"/>${dib}</svg>` };
}
async function png() {
  const { svg, w, h } = svgFuera(), im = new Image(), e = 3.125; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await im.decode();
  const c = document.createElement('canvas'); c.width = Math.round(w * e); c.height = Math.round(h * e); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return new Promise(r => c.toBlob(r, 'image/png'));
}
async function copiarImagen() { avisar('Copiando la imagen…'); try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': png() })]); avisar('Imagen copiada. Pégala en Word con Ctrl+V'); } catch { bajar(await png(), nomArch('.png')); avisar('No se pudo copiar; la imagen se guardó en Descargas'); } }
function prepararImpresion() {
  let st = $('#pagcss'); if (!st) { st = document.createElement('style'); st.id = 'pagcss'; document.head.append(st); }
  const [w, h] = D.horizontal ? [297, 210] : [210, 297]; if (enInf() && D.inf) return imprimeInf(st); st.textContent = `@page{size:${w}mm ${h}mm;margin:0}`;
  $('#print').innerHTML = D.pags.map(p => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W()} ${H()}" style="width:${w}mm;height:${h - .6}mm">${dibujar(p)}</svg>`).join('');
}

// ===== Edición =====
function mejorAngulo(p, i, orden = 1) {
  const a = p.a[i], g = grafo(p), th = g[i].map(e => Math.atan2(p.a[e.n].y - a.y, p.a[e.n].x - a.x)).sort((x, y) => x - y), n = th.length;
  if (!n) return -Math.PI / 6;
  if (n === 1) {
    const o1 = g[i][0].b.o; if (o1 === 3 || orden === 3 || (o1 === 2 && orden === 2)) return th[0] + Math.PI;
    const ot = Object.keys(p.a).filter(k => k != i), pt = t => Math.min(1e9, ...ot.map(k => dist(a.x + BL * Math.cos(t), a.y + BL * Math.sin(t), p.a[k].x, p.a[k].y)));
    const u = th[0] + 2 * Math.PI / 3, v = th[0] - 2 * Math.PI / 3, far = t => ot.reduce((s, k) => s + (dist(a.x, a.y, p.a[k].x, p.a[k].y) < 2.2 * BL ? dist(a.x + BL * Math.cos(t), a.y + BL * Math.sin(t), p.a[k].x, p.a[k].y) : 0), 0);
    if (pt(u) < 12) return v; if (pt(v) < 12) return u; const d = far(u) - far(v); return Math.abs(d) < .5 ? (Math.abs(Math.sin(u)) <= Math.abs(Math.sin(v)) + .01 ? u : v) : d > 0 ? u : v;
  }
  let m = 0, r = 0; for (let k = 0; k < n; k++) { const d = (k + 1 < n ? th[k + 1] : th[0] + 2 * Math.PI) - th[k]; if (d > m + .01) { m = d; r = th[k] + d / 2; } } return r;
}
function nuevoAtomo(p, x, y, el = 'C', ex = {}) { const i = nid(); p.a[i] = { x, y, el, ...(colAct ? { c: colAct } : {}), ...ex }; return i; }
function enlace(p, a, b) { return Object.keys(p.b).find(i => (p.b[i].a == a && p.b[i].b == b) || (p.b[i].a == b && p.b[i].b == a)); }
function unirAt(p, a, b, o = 1, st = '') { if (a == b) return; const e = enlace(p, a, b); if (e) { p.b[e].o = o; p.b[e].st = st; return e; } const i = nid(); p.b[i] = { a: +a, b: +b, o, st, ...(colAct ? { c: colAct } : {}) }; return i; }
function borrar(p, ks) {
  for (const k of ks) { if (k[0] === 'a') for (const i in p.b) if (p.b[i].a == k.slice(1) || p.b[i].b == k.slice(1)) delete p.b[i]; delete p[k[0]][k.slice(1)]; }
  hov = null;
}
function ponerAnillo(p, n, arom, x, y, k, inv) { // inv: al otro lado del enlace
  const R = BL / (2 * Math.sin(Math.PI / n)); let pts = [], cx = x, cy = y, t0 = n === 4 ? -Math.PI / 4 : n % 2 || n === 6 ? -Math.PI / 2 : -Math.PI / 2 + Math.PI / n;
  if (k?.[0] === 'a') { const a = p.a[k.slice(1)], t = grafo(p)[k.slice(1)].length === 1 ? Math.atan2(a.y - p.a[grafo(p)[k.slice(1)][0].n].y, a.x - p.a[grafo(p)[k.slice(1)][0].n].x) : mejorAngulo(p, k.slice(1)); cx = a.x + R * Math.cos(t); cy = a.y + R * Math.sin(t); t0 = t + Math.PI; for (let j = 0; j < n; j++) pts.push([cx + R * Math.cos(t0 + j * 2 * Math.PI / n), cy + R * Math.sin(t0 + j * 2 * Math.PI / n)]); }
  else if (k?.[0] === 'b') {
    const b = p.b[k.slice(1)], A = p.a[b.a], B = p.a[b.b], L = dist(A.x, A.y, B.x, B.y), ap = L / (2 * Math.tan(Math.PI / n)), R2 = L / (2 * Math.sin(Math.PI / n)), nx = -(B.y - A.y) / L, ny = (B.x - A.x) / L, mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
    const den = s => Object.entries(p.a).filter(([i, q]) => i != b.a && i != b.b && dist(q.x, q.y, mx + s * nx * ap, my + s * ny * ap) < R2 * 1.15).length, d1 = den(1), d2 = den(-1), s = (d1 < d2 ? 1 : d2 < d1 ? -1 : Math.sign((x - mx) * nx + (y - my) * ny) || 1) * (inv ? -1 : 1);
    cx = mx + s * nx * ap; cy = my + s * ny * ap; const ta = Math.atan2(A.y - cy, A.x - cx), tb = Math.atan2(B.y - cy, B.x - cx), dir = Math.sin(tb - ta) > 0 ? 1 : -1;
    for (let j = 0; j < n; j++) { const t = ta + dir * j * 2 * Math.PI / n; pts.push([cx + R2 * Math.cos(t), cy + R2 * Math.sin(t)]); }
  } else for (let j = 0; j < n; j++) pts.push([cx + R * Math.cos(t0 + j * 2 * Math.PI / n), cy + R * Math.sin(t0 + j * 2 * Math.PI / n)]);
  const ids = pts.map(([u, v]) => Object.keys(p.a).find(i => visible(p.a[i]) && dist(p.a[i].x, p.a[i].y, u, v) < BL * .3) || nuevoAtomo(p, u, v));
  const es = ids.map((a, j) => { const b = ids[(j + 1) % n], e = enlace(p, a, b); return { a, b, prev: e ? p.b[e].o : 0, id: e || unirAt(p, a, b) }; });
  if (!arom) return;
  const g = grafo(p), plan = f => { const s = {}; for (const a of ids) s[a] = suma(g, a) + (p.a[a].el === 'C' ? 0 : 1); let pts = 0; const l = []; es.forEach((e, j) => { if (j % 2 !== f) { if (e.prev === 2) pts -= .5; return; } if (e.prev === 2) pts++; else if (!e.prev && s[e.a] < 4 && s[e.b] < 4 && !g[e.a].some(q => q.b.o > 1) && !g[e.b].some(q => q.b.o > 1)) { l.push(e.id); pts++; } }); return { pts, l }; };
  const A = plan(0), B = plan(1); for (const i of (A.pts >= B.pts ? A : B).l) p.b[i].o = 2;
}
function fusionar(p, mov) { // al soltar un átomo sobre otro, se unen
  let n = 0; for (const i of mov) { const a = p.a[i]; if (!a) continue; const j = Object.keys(p.a).find(k => !mov.includes(k) && visible(p.a[k]) && dist(p.a[k].x, p.a[k].y, a.x, a.y) < 6); if (!j) continue; for (const e in p.b) { const b = p.b[e]; if (b.a == i) b.a = +j; if (b.b == i) b.b = +j; if (b.a == b.b) delete p.b[e]; } const v = new Set(); for (const e in p.b) { const k = [p.b[e].a, p.b[e].b].sort().join(); v.has(k) ? delete p.b[e] : v.add(k); } delete p.a[i]; sel.delete('a' + i); n++; }
  if (n) for (const k of [...sel]) if (!item(p, k)) sel.delete(k);
}
function tocar(x, y, soloMol) {
  const p = P(); let m = null, d = 12; const ord = ordenO(p).reverse(); if (!soloMol) for (const i of ord) { const o = p.o[i]; if (capa(o) >= 0 && visible(o) && (relleno(o) || o.t === 'img') && tocaO(o, x, y)) return 'o' + i; } // lo relleno tapa a la molécula
  for (const i in p.a) if (visible(p.a[i])) { const q = dist(p.a[i].x, p.a[i].y, x, y); if (q < d) { d = q; m = 'a' + i; } }
  if (m) return m; d = 7;
  for (const i in p.b) if (visB(p, p.b[i])) { const b = p.b[i], A = p.a[b.a], B = p.a[b.b], L2 = (B.x - A.x) ** 2 + (B.y - A.y) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - A.x) * (B.x - A.x) + (y - A.y) * (B.y - A.y)) / L2)), q = dist(A.x + t * (B.x - A.x), A.y + t * (B.y - A.y), x, y); if (q < d) { d = q; m = 'b' + i; } }
  if (m || soloMol) return m;
  for (const i of ord) {
    const o = p.o[i]; if (!visible(o)) continue; if (NUEVAS.includes(o.t)) { if (tocaO(o, x, y)) return 'o' + i; continue; } const c = caja(p, 'o' + i, 9);
    if (o.t === 'arrow') { const L2 = (o.x2 - o.x1) ** 2 + (o.y2 - o.y1) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - o.x1) * (o.x2 - o.x1) + (y - o.y1) * (o.y2 - o.y1)) / L2)); if (dist(o.x1 + t * (o.x2 - o.x1), o.y1 + t * (o.y2 - o.y1), x, y) < 9) return 'o' + i; }
    if (x > c[0] && x < c[2] && y > c[1] && y < c[3]) return 'o' + i;
  }
  return null;
}
function selMol(k) { const p = P(), i = k.slice(1), c = componente(p, [k[0] === 'a' ? i : String(p.b[i].a)]), r = [...c].map(a => 'a' + a); for (const b in p.b) if (c.has(String(p.b[b].a))) r.push('b' + b); return r; }
function conGrupo(ks) { // lo agrupado se elige junto
  const p = P(), s = new Set(ks), gs = new Set([...s].map(k => item(p, k)?.g).filter(Boolean)); if (!gs.size) return [...s];
  for (const i in p.a) if (gs.has(p.a[i].g)) s.add('a' + i); for (const i in p.o) if (gs.has(p.o[i].g)) s.add('o' + i); for (const i in p.b) if (s.has('a' + p.b[i].a) && s.has('a' + p.b[i].b)) s.add('b' + i); return [...s];
}
const punto = e => { const r = $('#lienzo').getBoundingClientRect(); return [(e.clientX - r.left) / zoom, (e.clientY - r.top) / zoom]; };
const foto = () => { const p = P(), f = new Map(), at = new Set(); for (const k of sel) if (k[0] === 'a') at.add(k.slice(1)); else if (k[0] === 'b') { at.add(String(p.b[k.slice(1)].a)); at.add(String(p.b[k.slice(1)].b)); } else f.set(p.o[k.slice(1)], { ...p.o[k.slice(1)] }); for (const i of at) f.set(p.a[i], { x: p.a[i].x, y: p.a[i].y }); return { f, at: [...at] }; };
const mover = (f, dx, dy) => { for (const [o, v] of f) for (const k of ['x', 'x1', 'x2', 'cx', 'y', 'y1', 'y2', 'cy']) if (v[k] !== undefined) o[k] = v[k] + (k.includes('x') ? dx : dy); for (const [o, v] of f) if (v.pts) o.pts = v.pts.map(q => [q[0] + dx, q[1] + dy]); };

function abajo(e) {
  if (e.button) return; const lz = $('#lienzo'); if (!lz || !e.target.closest('#lienzo')) return; e.preventDefault(); document.activeElement?.blur?.();
  const [x, y] = punto(e), p = P(), k = SUELTAS.includes(tool.t) ? null : tocar(x, y, !['sel', 'del', 'text'].includes(tool.t)); $('#stage').setPointerCapture(e.pointerId);
  arrastre = { x: k || tool.t === 'sel' || tool.t === 'del' ? x : iman(x), y: k || tool.t === 'sel' || tool.t === 'del' ? y : iman(y), k, modo: tool.t, movido: false, id: e.pointerId };
  if (tool.t === 'sel') {
    const g = giro(); if (g && dist(g.x, g.y, x, y) < 10) { Object.assign(arrastre, { modo: 'girar', g, ...foto() }); return; } const mg = agarraG(x, y); if (mg) { Object.assign(arrastre, mg, foto()); arrastre.z = arrastre.at.filter(i => p.a[i].z).map(i => [p.a[i], p.a[i].z]); return; }
    if (sel.size === 1) { const kk = [...sel][0], o = item(p, kk); if (o?.t) { const m = manijas(o).map(q => ({ ...q, d: dist(q.x, q.y, x, y) + (q.m ? 1 : 0) })).filter(q => q.d < 9).sort((a, b) => a.d - b.d)[0]; if (m) { nodSel = m.k[0] === 'n' ? { o, i: +m.k.slice(1) } : null; Object.assign(arrastre, { modo: 'asa', o, m, ori: { ...o } }); return pintar(); } } nodSel = null; }
    const den = (!k || !sel.has(k)) && !e.shiftKey && dentroG(x, y); if (!k && !den) { if (!e.shiftKey) sel.clear(); arrastre.modo = 'caja'; arrastre.base = new Set(sel); }
    else {
      if (den) arrastre.yaSel = true; else if (e.shiftKey) { const ks = conGrupo(k[0] === 'o' ? [k] : selMol(k)), ya = ks.every(q => sel.has(q)); ks.forEach(q => ya ? sel.delete(q) : sel.add(q)); }
      else if (!sel.has(k)) sel = new Set(conGrupo(k[0] === 'o' ? [k] : selMol(k))); else arrastre.yaSel = true;
      arrastre.modo = 'mover'; Object.assign(arrastre, foto()); if (tool.g3) { if (atomosSel().length > 1) Object.assign(arrastre, empiezaG3()); else avisar('El giro en 3D es para moléculas: elige una'); } else if (tool.giro && sel.size) { const c = unir([...sel].filter(q => q[0] !== 'b').map(q => caja(p, q, 9))), m = cenG(c), cx = m.x, cy = m.y; Object.assign(arrastre, { modo: 'girar', g: { cx, cy, a0: Math.atan2(y - cy, x - cx) } }); }
    }
    todo();
  } else if (tool.t === 'del') { if (k) borrar(p, [k]); pintar(); }
  else { if (tool.t !== 'verc') sel.clear(); if (tool.t === 'cont') contU = [x, y, e.shiftKey]; }
}
function moverP(e) {
  if (!e.target.closest?.('#stage') && !arrastre) return; if (!$('#lienzo')) return;
  const [x, y] = punto(e), p = P(), A = arrastre;
  if (trazo && !A) { trazo.u = alineado(x, y, e); return pintar(); }
  if (tool.t === 'cont') { contU = [x, y, e.shiftKey]; if (!A) hov = tocar(x, y, true); if (activo() !== null && A?.k?.[0] !== 'a') return pintar(); if (!A) return pintar(); }
  if (conFan()) { fanU = [x, y]; if (!A) { hov = tocar(x, y, true); return pintar(); } } else fanU = null;
  if (!A) { const h = SUELTAS.includes(tool.t) ? null : tocar(x, y, !['sel', 'del', 'text'].includes(tool.t)); if (h !== hov) { hov = h; pintar(); } return; }
  if (!A.movido && dist(x, y, A.x, A.y) * zoom < 4) return; A.movido = true; A.previa = '';
  const ang = Math.atan2(y - A.y, x - A.x), sn = t => Math.round(t / (Math.PI / 12)) * Math.PI / 12;
  if (A.modo === 'mover') { const v = [...A.f.values()][0], vx = v.x ?? v.x1 ?? v.pts[0][0], vy = v.y ?? v.y1 ?? v.pts[0][1]; mover(A.f, iman(vx + x - A.x) - vx, iman(vy + y - A.y) - vy); }
  else if (A.modo === 'girar') { const paso = Math.PI / 12, t = Math.atan2(y - A.g.cy, x - A.g.cx) - (A.g.a0 ?? -Math.PI / 2), r = e.shiftKey ? t : Math.round(t / paso) * paso, c = Math.cos(r), s = Math.sin(r); for (const [o, v] of A.f) if (o.t) girarO(o, v, A.g.cx, A.g.cy, r); else if (v.x !== undefined && o.el) { o.x = A.g.cx + (v.x - A.g.cx) * c - (v.y - A.g.cy) * s; o.y = A.g.cy + (v.x - A.g.cx) * s + (v.y - A.g.cy) * c; } A.previa = rotulo(x + 14, y - 10, Math.round(Math.atan2(s, c) * 180 / Math.PI) + '°'); }
  else if (A.modo === 'escala') escalaG(A, x, y); else if (A.modo === 'centro') girC = { k: [...sel].join(), x, y }; else if (A.modo === 'g3') giraG3(A, x - A.x, y - A.y, e.shiftKey);
  else if (A.modo === 'asa') llevaManija(A, x, y, e.shiftKey);
  else if (A.modo === 'caja') {
    const [a, b, c, d] = [Math.min(x, A.x), Math.min(y, A.y), Math.max(x, A.x), Math.max(y, A.y)], lz = U.lazo && !enDib() && (A.lz ||= [[A.x, A.y]]), en = lz && (lz.push([x, y]), (u, v) => enLazo(lz, u, v)); sel = new Set(A.base);
    for (const i in p.a) if (visible(p.a[i]) && (lz ? en(p.a[i].x, p.a[i].y) : p.a[i].x > a && p.a[i].x < c && p.a[i].y > b && p.a[i].y < d)) sel.add('a' + i);
    for (const i in p.b) if (sel.has('a' + p.b[i].a) && sel.has('a' + p.b[i].b)) sel.add('b' + i);
    for (const i in p.o) if (visible(p.o[i])) { const q = caja(p, 'o' + i, 9); if (lz ? en((q[0] + q[2]) / 2, (q[1] + q[3]) / 2) : q[0] < c && q[2] > a && q[1] < d && q[3] > b && (!['rect', 'corch', 'poli', 'tabla'].includes(p.o[i].t) || (q[0] > a && q[2] < c && q[1] > b && q[3] < d))) sel.add('o' + i); }
    A.previa = lz ? `<path d="M${lz.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L')}Z" fill="#4f46e514" stroke="#4f46e5" stroke-dasharray="4 3"/>` : `<rect x="${a}" y="${b}" width="${c - a}" height="${d - b}" fill="#4f46e514" stroke="#4f46e5" stroke-dasharray="4 3"/>`;
  } else if (A.modo === 'verc') { const c = A.caja = [Math.min(x, A.x), Math.min(y, A.y), Math.max(x, A.x), Math.max(y, A.y)]; A.previa = `<rect x="${c[0]}" y="${c[1]}" width="${c[2] - c[0]}" height="${c[3] - c[1]}" fill="#4f46e514" stroke="#4f46e5" stroke-dasharray="4 3"/>`;
  } else if (A.modo === 'del') { const k = tocar(x, y); if (k) borrar(p, [k]); }
  else if (['bond', 'el', 'cont'].includes(A.modo)) {
    const o = A.k?.[0] === 'a' ? p.a[A.k.slice(1)] : A, k = tocar(x, y, true); if (A.k?.[0] === 'b') { pintar(); return; }
    if (k?.[0] === 'a' && k !== A.k) { A.fin = { k: k.slice(1), x: p.a[k.slice(1)].x, y: p.a[k.slice(1)].y }; } else { const t = sn(Math.atan2(y - o.y, x - o.x)); A.fin = { x: o.x + BL * Math.cos(t), y: o.y + BL * Math.sin(t) }; }
    A.previa = ln(o.x, o.y, A.fin.x, A.fin.y, '#4f46e5', 2);
  } else if (A.modo === 'chain') {
    const o = A.k?.[0] === 'a' ? p.a[A.k.slice(1)] : A, t = sn(Math.atan2(y - o.y, x - o.x)), n = Math.max(1, Math.min(40, Math.round(dist(x, y, o.x, o.y) / (BL * Math.cos(Math.PI / 6))))), lado = (Math.cos(t) >= 0 ? -1 : 1); let u = o.x, v = o.y; A.pts = [];
    for (let j = 0; j < n; j++) { const q = t + (j % 2 ? -1 : 1) * lado * Math.PI / 6; const u2 = u + BL * Math.cos(q), v2 = v + BL * Math.sin(q); A.previa += ln(u, v, u2, v2, '#4f46e5', 2); u = u2; v = v2; A.pts.push([u, v]); }
    A.previa += `<text x="${u + 12}" y="${v - 8}" font-size="14" font-family="sans-serif" fill="#4f46e5" font-weight="bold">${A.k?.[0] === 'a' ? '+' : ''}${n + (A.k?.[0] === 'a' ? 0 : 1) - (elAct !== 'C')} C${elAct === 'C' ? '' : ' + ' + elAct}</text>`;
  } else if (A.modo === 'text') { if (tool.caja) A.previa = `<rect x="${Math.min(x, A.x)}" y="${Math.min(y, A.y)}" width="${Math.abs(x - A.x)}" height="${Math.abs(y - A.y)}" fill="#4f46e50d" stroke="#4f46e5" stroke-dasharray="4 3"/>`; A.fin = [x, y]; }
  else if (A.modo === 'mano') { (A.pts ||= [[A.x, A.y]]).push([x, y]); A.previa = dibujar({ a: {}, b: {}, o: { 1: { t: 'poli', ...estiloDe('poli'), pts: A.pts } } }); }
  else if (ARRASTRA.includes(A.modo)) {
    let u = iman(x), v = iman(y); if (e.shiftKey && ['rect', 'globo'].includes(A.modo)) { const m = Math.max(Math.abs(u - A.x), Math.abs(v - A.y)); u = A.x + (Math.sign(u - A.x) || 1) * m; v = A.y + (Math.sign(v - A.y) || 1) * m; } if (!U.iman && ['arrow', 'line', 'arc', 'bloq'].includes(A.modo)) { const t = sn(ang), L = dist(x, y, A.x, A.y); if (difA(t, ang) < .09) { u = A.x + L * Math.cos(t); v = A.y + L * Math.sin(t); } }
    A.obj = forma(A.modo, A.x, A.y, u, v); A.previa = dibujar({ a: {}, b: {}, o: { 1: A.obj } });
  }
  pintar();
}
const ARRASTRA = ['arrow', 'line', 'rect', 'curve', 'arc', 'bloq', 'corch', 'globo', 'tabla'], SUELTAS = ['line', 'rect', 'arc', 'bloq', 'corch', 'globo', 'tabla', 'poli', 'mano'];
function forma(t, x1, y1, x2, y2) { const o = { t, x1, y1, x2, y2, ...(colAct ? { c: colAct } : {}), ...estiloDe(t), ...toolO() }; if (t === 'tabla') { o.nf = 3; o.nc = 3; } if (t === 'globo') { const a = Math.min(x1, x2), b = Math.max(y1, y2); Object.assign(o, { x1: a, x2: Math.max(x1, x2), y1: Math.min(y1, y2), y2: b, cx: a + Math.abs(x2 - x1) * .12, cy: b + Math.max(18, Math.min(44, Math.abs(y2 - y1) * .5)), s: '', size: 13 }); } if (t === 'curve') { const dx = x2 - x1, dy = y2 - y1; o.cx = (x1 + x2) / 2 + dy * .55; o.cy = (y1 + y2) / 2 - dx * .55; if (o.cy > (y1 + y2) / 2 && Math.abs(dx) > Math.abs(dy)) { o.cx = (x1 + x2) / 2 - dy * .55; o.cy = (y1 + y2) / 2 + dx * .55; } } return o; }
function arriba(e) {
  const A = arrastre; if (!A) return; arrastre = null; const p = P(), { x, y, k } = A, i = k?.slice(1);
  if (A.modo === 'caja') sel = new Set(conGrupo(sel));
  if (A.modo === 'mover') { if (!A.movido && A.yaSel && !e.shiftKey && (k[0] !== 'o' || item(p, k)?.g) && sel.size > 1) { sel = new Set([k]); } else if (A.movido && A.at.length) fusionar(p, A.at); }
  else if (A.modo === 'el' && esGr() && !A.fin) { const t = ponerHerr(p, x, y, k); if (t) avisar(t); else cuentaGr(); }
  else if (A.modo === 'bond' || A.modo === 'el') {
    const o = tool.o || 1, st = tool.st || '', nel = A.modo === 'el' ? tool.el : 'C', ex = A.modo === 'el' && tool.ver ? { ver: 1 } : {};
    if (A.fin) { const a = k ? i : nuevoAtomo(p, x, y, 'C'), b = A.fin.k || nace(p, a, A.fin.x, A.fin.y, nel, ex); unirAt(p, a, b, o, st); }
    else if (k?.[0] === 'b') { const b = p.b[i]; if (A.modo === 'el') esEl(tool) ? ciclaB(b) : avisar('Haz clic sobre un átomo (la punta del enlace) para cambiarlo'); else if (st) { if (b.st === st) [b.a, b.b] = [b.b, b.a]; b.st = st; b.o = o; } else if (o === 1) { if (b.st) b.st = ''; else b.o = b.o % 3 + 1; } else { b.o = b.o === o ? 1 : o; b.st = ''; } }
    else if (A.modo === 'el') { if (k && esEl(tool) && p.a[i].el === tool.el && !['ver', 'noH', 'h0', 'iso', 'val', 'ri'].some(q => p.a[i][q])) brota(p, i, tool.el); else if (k) { const a = p.a[i]; limpiaAt(a).el = tool.el; if (ex.ver) a.ver = 1; } else nuevoAtomo(p, x, y, tool.el, ex); }
    else if (k) brota(p, i, 'C', o, st);
    else { const a = nuevoAtomo(p, x - BL * .433, y + BL / 4); unirAt(p, a, nuevoAtomo(p, x + BL * .433, y - BL / 4), o, st); }
  } else if (A.modo === 'verc') { clicVerc(p, A); return todo(); } else if (A.modo === 'cont') clicCont(A, p, e);
  else if (A.modo === 'chain') { if (A.pts) { let a = k?.[0] === 'a' ? i : nuevoAtomo(p, x, y); for (const [n, [u, v]] of A.pts.entries()) { const j = Object.keys(p.a).find(q => q != a && dist(p.a[q].x, p.a[q].y, u, v) < 8) || nace(p, a, u, v, n === A.pts.length - 1 ? elAct : 'C'); unirAt(p, a, j); a = j; } } else avisar('Arrastra para dibujar la cadena; verás el número de carbonos'); }
  else if (['ring', 'rad2', 'sis'].includes(A.modo)) { const t = ponerHerr(p, x, y, k); if (t) avisar(t); else cuentaGr(); }
  else if (A.modo === 'num') { if (k?.[0] !== 'a') avisar('Haz clic en los átomos en el orden en que quieres numerarlos'); else { const a = p.a[i]; if (numTxt(a)) for (const f of ['n', 'np', 'ns', 'nf', 'nt']) delete a[f]; else { a.n = Math.max(NUM.ini - 1, ...[...componente(p, [i])].map(j => p.a[j]).filter(z => z.n && (z.np || '') === NUM.np && (z.ns || '') === NUM.ns && (z.nf || 0) === NUM.nf).map(z => z.n)) + 1; if (NUM.np) a.np = NUM.np; if (NUM.ns) a.ns = NUM.ns; if (NUM.nf) a.nf = NUM.nf; } } }
  else if (['enl', 'lis', 'etq', 'rn', 'h0', 'qr', 'prop'].includes(A.modo)) { if (clicAt(A, p, k, i)) return todo(); }
  else if (POST.includes(A.modo)) { if (clicEst(A, p, k, i)) return todo(); }
  else if (['q', 'lp', 'rad'].includes(A.modo)) {
    if (k?.[0] !== 'a') avisar('Haz clic sobre un átomo'); else { const a = p.a[i]; delete a.ri; if (A.modo === 'q') a.q = Math.max(-4, Math.min(7, (a.q || 0) + tool.d)); else if (A.modo === 'lp') a.lp = ((a.lp || 0) + 1) % 5; else a.rad = ((a.rad || 0) + 1) % 3; for (const f of ['q', 'lp', 'rad']) if (!a[f]) delete a[f]; }
  } else if (A.modo === 'poli') return puntoTrazo(x, y, e);
  else if (A.modo === 'mano') { if (!A.pts) return avisar('Mantén presionado y dibuja con el puntero'), pintar(); const n = nid(); p.o[n] = { t: 'poli', cu: 1, ...estiloDe('poli'), pts: simplifica(A.pts, 1.500).map(q => q.map(v => +v.toFixed(1))) }; hecho(); return; }
  else if (ARRASTRA.includes(A.modo)) { const [dx, dy] = { curve: [60, 0], line: [160, 0], rect: [180, 110], arc: [80, 0], corch: [120, 90], globo: [130, 60], tabla: [300, 90] }[A.modo] || [110, 0], o = A.obj || forma(A.modo, x, y, x + dx, y + dy); if (A.modo === 'tabla') { pintar(); return pideTabla(null, { x1: Math.min(o.x1, o.x2), x2: Math.max(o.x1, o.x2), y1: Math.min(o.y1, o.y2), y2: Math.max(o.y1, o.y2) }); } const n = nid(); p.o[n] = o; usar({ t: 'sel' }); sel = new Set(['o' + n]); verTab('sel'); if (o.t === 'globo') { hecho(); return pideGlobo(n); } }
  else if (A.modo === 'text') { todo(); if (k?.[0] === 'o' && p.o[i].t === 'text') return editarTexto(i); if (tool.caja && A.fin && Math.abs(A.fin[0] - x) > 30) return editarTexto(null, { x: Math.min(x, A.fin[0]), y: Math.min(y, A.fin[1]), w: Math.abs(A.fin[0] - x) }); return editarTexto(null, { x, y: y - 10, num: tool.num }); }
  hecho();
}
function insertar(f, op) {
  const p = P(), oc = claves(p).filter(k => k[0] !== 'b').map(k => caja(p, k, 9)), w = f.w + 50, h = f.h + 40; let pos = null;
  for (let y = 50; y + h < H() - 30 && !pos; y += 20) for (let x = 50; x + w < W() - 30; x += 20) if (!oc.some(c => c[0] < x + w && c[2] > x && c[1] < y + h && c[3] > y)) { pos = [x + w / 2, y + h / 2]; break; }
  pos ||= [W() / 2, H() / 2]; const ids = poner(p, f, ...pos, op); sel = new Set(selDe(ids)); usar({ t: 'sel' }); hecho();
  const st = $('#stage'), hy = $('#hoja').offsetTop + pos[1] * zoom; if (hy < st.scrollTop + 40 || hy > st.scrollTop + st.clientHeight - 60) st.scrollTop = hy - st.clientHeight / 2;
}
const selDe = ids => { const s = new Set(ids.map(String)), r = [...s].map(i => 'a' + i); for (const b in P().b) if (s.has(String(P().b[b].a))) r.push('b' + b); return r; };
function copiar() { if (!sel.size) return false; const p = P(), r = { a: {}, b: {}, o: {} }; for (const k of sel) if (k[0] !== 'b') r[k[0]][k.slice(1)] = { ...item(p, k) }; for (const i in p.b) if (r.a[p.b[i].a] && r.a[p.b[i].b]) r.b[i] = { ...p.b[i] }; porta = JSON.stringify(r); return true; }
function pegar(d = 24) { if (!porta) return; const r = JSON.parse(porta), p = P(), m = {}, gr = {}; sel.clear(); for (const o of [...Object.values(r.a), ...Object.values(r.o)]) if (o.g) o.g = gr[o.g] ??= nid(); for (const i in r.a) { m[i] = nid(); p.a[m[i]] = { ...r.a[i], x: r.a[i].x + d, y: r.a[i].y + d }; sel.add('a' + m[i]); } for (const i in r.b) { const n = nid(); p.b[n] = { ...r.b[i], a: m[r.b[i].a], b: m[r.b[i].b] }; sel.add('b' + n); } for (const i in r.o) { const n = nid(), o = r.o[i]; mover(new Map([[o, { ...o }]]), d, d); p.o[n] = o; sel.add('o' + n); } copiar(); usar({ t: 'sel' }); hecho(); }
function transformar(fn, gira = 0, espejo = 0) { const p = P(), at = atomosSel(), ob = [...sel].filter(k => k[0] === 'o'); if (!at.length && !ob.length) return; const c = unir([...at.map(i => 'a' + i), ...ob].map(k => caja(p, k, 9))), cx = (c[0] + c[2]) / 2, cy = (c[1] + c[3]) / 2; for (const i of at) { const [x, y] = fn(p.a[i].x - cx, p.a[i].y - cy); p.a[i].x = cx + x; p.a[i].y = cy + y; }
  for (const k of ob) { const o = item(p, k); if (TIPOP.includes(o.t)) { if (o.pts) o.pts = o.pts.map(q => { const [x, y] = fn(q[0] - cx, q[1] - cy); return [cx + x, cy + y]; }); if (o.t === 'arc' && espejo) o.an = -o.an; for (const [a, b] of [['x1', 'y1'], ['x2', 'y2'], ['cx', 'cy']]) if (o[a] !== undefined) { const [x, y] = fn(o[a] - cx, o[b] - cy); o[a] = cx + x; o[b] = cy + y; } continue; }
    const z = o.t === 'text' ? null : cen(o), q = caja(p, k, 9), mx = z ? z.cx : (q[0] + q[2]) / 2, my = z ? z.cy : (q[1] + q[3]) / 2, [x, y] = fn(mx - cx, my - cy), pico = o.t === 'globo' && fn(o.cx - cx, o.cy - cy); mover(new Map([[o, { ...o }]]), cx + x - mx, cy + y - my); if (pico) { o.cx = cx + pico[0]; o.cy = cy + pico[1]; }
    if (o.t === 'rect' || o.t === 'corch') { const r = (((espejo ? -(o.r || 0) : (o.r || 0) + gira) % 360) + 360) % 360; if (r) o.r = r; else delete o.r; if (o.un && espejo === 1) if (o.fx) delete o.fx; else o.fx = 1; }
    if (o.t === 'fig' || o.t === 'img') { let r = (o.r || 0) + gira; if (espejo) { r = espejo === 1 ? -r : 180 - r; if (o.fx) delete o.fx; else o.fx = 1; } r = ((r % 360) + 360) % 360; if (r) o.r = r; else delete o.r; } }
}
function voltear(h) { const p = P(), at = new Set(atomosSel()); transformar(h ? (x, y) => [-x, y] : (x, y) => [x, -y], 0, h ? 1 : 2); for (const i of at) if (p.a[i]?.z) p.a[i].z = -p.a[i].z; /* gira en el espacio: se conserva la quiralidad */ for (const b of Object.values(p.b)) if (at.has(String(b.a)) && at.has(String(b.b)) && b.st) b.st = otraC(b.st); hecho(); }
function mostrarH() {
  const p = P(), at = atomosSel(), g = grafo(p), hs = Object.keys(p.a).filter(i => at.includes(i) && p.a[i].el === 'H' && g[i].length === 1 && !p.a[i].q);
  if (hs.length) { borrar(p, hs.map(i => 'a' + i)); for (const k of [...sel]) if (!item(p, k)) sel.delete(k); for (const i of at) if (p.a[i]?.el === 'C') delete p.a[i].ver; return hecho(); }
  for (const i of at) {
    const a = p.a[i], n = valencia(a, suma(g, i)).h; if (!n) continue; const th = g[i].map(e => Math.atan2(p.a[e.n].y - a.y, p.a[e.n].x - a.x)).sort((x, y) => x - y);
    let gap = 2 * Math.PI, ini = th[0] ?? (n === 2 ? .91 : 0), m = 0; if (th.length > 1) th.forEach((t, k) => { const d = (k + 1 < th.length ? th[k + 1] : th[0] + 2 * Math.PI) - t; if (d > m + .01) { m = d; gap = d; ini = t; } });
    const div = th.length ? n + 1 : n === 2 ? 3.44 : n; for (let k = 1; k <= n; k++) { const t = ini + gap * k / div, j = nuevoAtomo(p, a.x + BL * .85 * Math.cos(t), a.y + BL * .85 * Math.sin(t), 'H', a.sol ? { sol: 1 } : {}); const b = unirAt(p, i, j); if (a.sol) p.b[b].sol = 1; sel.add('a' + j); sel.add('b' + b); }
    if (a.el === 'C') a.ver = 1;
  }
  hecho();
}
