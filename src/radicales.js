// ===== Barra derecha: anillos, radicales y grupos =====
let vueltaF = 0; // Tab: cambia de lado o de punto de unión en la vista previa
const HETER = 'piridina|c1cccnc1;pirrol|c1ccc[nH]1;furano|c1ccco1;tiofeno|c1cccs1;imidazol|c1c[nH]cn1;pirimidina|c1cncnc1;piperidina|N1CCCCC1;pirrolidina|N1CCCC1;morfolina|N1CCOCC1;tetrahidrofurano|C1CCCO1;indol|c1c[nH]c2ccccc12;quinolina|c1cnc2ccccc2c1;purina|c1ncc2[nH]cnc2n1', FUSOS = 'naftaleno|c1ccc2ccccc2c1;antraceno|c1ccc2cc3ccccc3cc2c1;fenantreno|c1ccc2c(c1)ccc1ccccc12;indano|C1Cc2ccccc2C1;ciclohexeno|C1=CCCCC1;ciclopentadieno|C1C=CC=C1';
const FORMAS = { silla: [[-1.55, .1], [-.75, -.5], [.6, -.12], [1.55, -.1], [.75, .5], [-.6, .12]], bote: [[-1.5, -.45], [-.62, .4], [.62, .4], [1.5, -.45], [.75, .02], [-.75, .02]] };
const _sis = {}; function sisF(t) { // fragmento de un sistema de anillos
  const f = _sis[t.s] ??= t.f || (FORMAS[t.s] ? { at: FORMAS[t.s].map(([x, y]) => ({ x: x * 34, y: y * 34, el: 'C' })), bo: FORMAS[t.s].map((_, i) => ({ a: i, b: (i + 1) % 6, o: 1, st: '' })), w: 105, h: 34 } : deSmiles(t.s)); return JSON.parse(JSON.stringify(f));
}
const pagF = f => { const q = { a: {}, b: {}, o: {} }, s = D.sig, c = colAct; colAct = ''; const ids = poner(q, f, 0, 0).map(String); D.sig = s; colAct = c; return { q, ids }; };
const hLib = (p, i) => valencia(p.a[i], suma(grafo(p), i)).h;
const libresF = f => { const { q, ids } = pagF(f); return ids.map((i, j) => hLib(q, i) > 0 ? j : -1).filter(j => j >= 0); };
function conAt(f, j) { // agrega la marca de unión [At] al átomo j, como primer átomo
  const { q, ids } = pagF(f), t = mejorAngulo(q, ids[j]), a = f.at[j]; return { at: [{ x: a.x + BL * Math.cos(t), y: a.y + BL * Math.sin(t), el: 'At' }, ...f.at], bo: [{ a: 0, b: j + 1, o: 1, st: '' }, ...f.bo.map(b => ({ ...b, a: b.a + 1, b: b.b + 1 }))], w: f.w, h: f.h };
}
// Fusión por un enlace: se prueba cada enlace del sistema y se queda lo que respeta las valencias
function pegaSis(p, f, i, { u, v, r, o }) {
  const b = p.b[i], A = p.a[b.a], B = p.a[b.b], U1 = f.at[u], V1 = f.at[v], dx = V1.x - U1.x, dy = V1.y - U1.y, l2 = dx * dx + dy * dy, ex = B.x - A.x, ey = B.y - A.y, ids = f.at.map((a, j) => { if (j === u) return b.a; if (j === v) return b.b; const s = ((a.x - U1.x) * dx + (a.y - U1.y) * dy) / l2, t = ((a.x - U1.x) * -dy + (a.y - U1.y) * dx) / l2 * r, { x, y, ...z } = a; return nuevoAtomo(p, A.x + s * ex - t * ey, A.y + s * ey + t * ex, a.el, z); });
  for (const e of f.bo) if (!((e.a === u && e.b === v) || (e.a === v && e.b === u))) unirAt(p, ids[e.a], ids[e.b], e.o); if (b.o !== o) { b.o = o; b.st = ''; } return ids;
}
let _fus = {}; function fusiones(p, t, i) {
  const cl = [t.s, i, dd?.p ?? pag, hi, D.sig].join(); if (_fus.cl === cl) return _fus.l; const f = sisF(t), s0 = D.sig, b0 = p.b[i], l = [], comp = componente(p, [String(b0.a)]), base = { a: {}, b: {}, o: {} }; for (const j of comp) base.a[j] = p.a[j]; for (const j in p.b) if (comp.has(String(p.b[j].a))) base.b[j] = p.b[j];
  if (!FORMAS[t.s]) for (const e of f.bo) for (const [u, v] of [[e.a, e.b], [e.b, e.a]]) if (f.at[u].el === 'C' && f.at[v].el === 'C') for (const r of [1, -1]) for (const o of new Set([Math.max(b0.o, e.o), b0.o])) {
    const q = { a: { ...base.a }, b: Object.fromEntries(Object.entries(base.b).map(([k, b]) => [k, { ...b }])), o: {} }, ids = pegaSis(q, f, i, { u, v, r, o }), g = grafo(q); D.sig = s0; if (ids.some(k => valencia(q.a[k], suma(g, k)).mal)) continue;
    const nue = ids.filter((_, j) => j !== u && j !== v), cho = nue.filter(k => [...comp].some(j => dist(q.a[j].x, q.a[j].y, q.a[k].x, q.a[k].y) < 14)).length, todosC = Object.keys(q.a), arom = (() => { try { return aroms(aOCL(q, todosC).mol); } catch { return 0; } })(), id = (() => { try { return aOCL(q, todosC).mol.getIDCode(); } catch { return u + '-' + v; } })(); l.push({ u, v, r, o, cho, arom, id });
  }
  const mx = Math.max(0, ...l.map(e => e.arom)), mn = Math.min(...l.map(e => e.cho)); const vis = new Set(), res = l.filter(e => e.arom === mx && e.cho === mn).sort((a, b) => b.o - a.o).filter(e => { const k = e.id + e.r; if (vis.has(k)) return false; vis.add(k); return true; }); _fus = { cl, l: res }; return res;
}
// Pone lo que tenga la herramienta; devuelve un aviso si ahí no se puede. Sirve para el clic y para la vista previa
function ponerHerr(p, x, y, k) {
  const antes = new Set(Object.keys(p.b)), t = ponerHerr0(p, x, y, k), ci = tool.t === 'ring' ? tool.ci : AT.bc; if (t || !ci === !D.circulo || (tool.t === 'ring' && !tool.ar)) return t;
  const R = anillos(p, grafo(p)); for (const i in p.b) if (!antes.has(i) && R[i]?.length === 6) p.b[i].ci = ci ? 1 : 2; return t;
}
function cambiaBenceno() { // círculo o dobles, solo en la molécula elegida
  const c = objetivo(); if (!c) return; const p = P(), g = grafo(p), R = anillos(p, g), s = new Set(c.flat().map(String)), es = Object.keys(p.b).filter(i => s.has(String(p.b[i].a)) && R[i]?.length === 6 && R[i].every(a => g[a].some(e => e.b.o === 2 && R[e.i]?.length === 6))); if (!es.length) return avisar('Aquí no hay un benceno');
  const con = p.b[es[0]].ci ? p.b[es[0]].ci === 1 : D.circulo; for (const i of es) { delete p.b[i].ci; if (!con !== !!D.circulo) p.b[i].ci = con ? 2 : 1; } hecho(); avisar(con ? 'Benceno con dobles enlaces' : 'Benceno con círculo');
}
function ponerHerr0(p, x, y, k) {
  const i = k?.slice(1), at = k?.[0] === 'a', en = k?.[0] === 'b', lleno = 'Ese átomo ya no tiene lugar para otro enlace', V = vueltaF;
  if (tool.t === 'ring') {
    if (at) { const h = hLib(p, i), dentro = h >= (tool.ar ? 3 : 2); if (!h) return lleno; if (!dentro || V % 2) { ponerRad(p, tool.ar ? 'c1ccccc1' : 'C1' + 'C'.repeat(tool.n - 1) + '1', x, y, i); return; } }
    ponerAnillo(p, tool.n, tool.ar, x, y, k, V % 2); return;
  }
  if (tool.t === 'rad2') { if (en) return 'Haz clic sobre un átomo o en un espacio vacío'; if (at && !hLib(p, i)) return lleno; ponerRad(p, tool.smi, x, y, i); return; }
  if (tool.t === 'sis') {
    const f = sisF(tool); if (at) { if (!hLib(p, i)) return lleno; const l = libresF(f); ponerRad(p, conAt(f, l[V % l.length]), x, y, i); return; }
    if (en) { const l = fusiones(p, tool, i); if (!l.length) return FORMAS[tool.s] ? 'La silla y el bote se unen por un átomo' : 'Ese anillo no se puede unir por este enlace'; pegaSis(p, f, i, l[V % l.length]); return; }
    const t = V * Math.PI / 6, c = Math.cos(t), s = Math.sin(t); f.at.forEach(a => { [a.x, a.y] = [a.x * c - a.y * s, a.x * s + a.y * c]; }); const ids = poner(p, f, x, y); if (colAct) { const z = new Set(ids); ids.forEach(j => p.a[j].c = colAct); for (const b of Object.values(p.b)) if (z.has(b.a)) b.c = colAct; } return;
  }
  // grupo escrito (COOH, NO2…): se une al átomo; si ahí ya hay un grupo, lo cambia
  if (en) return 'Haz clic sobre un átomo (la punta del enlace) para unirlo'; if (!at) { nuevoAtomo(p, x, y, tool.el); return; } if (grupo(p.a[i])) { const a = limpiaAt(p.a[i]); a.el = tool.el; for (const c of ['q', 'rad', 'lp']) delete a[c]; if (colAct) a.c = colAct; return; } if (!hLib(p, i)) return lleno; brota(p, i, tool.el);
}
const esGr = () => tool.t === 'el' && !!GRUPOS[tool.el]?.smi;

// --- desplegar y abreviar grupos ---
function despliega(p, i) {
  const a = p.a[i], f = deSmiles('[At]' + GRUPOS[a.el].smi), v = grafo(p)[i][0], b0 = f.bo.find(b => !b.a || !b.b), j = b0.a || b0.b, J = f.at[j], t = (v ? Math.atan2(p.a[v.n].y - a.y, p.a[v.n].x - a.x) : Math.PI) - Math.atan2(f.at[0].y - J.y, f.at[0].x - J.x), ot = Object.keys(p.a).filter(k => k != i);
  const lug = r => f.at.map(z => { let x = z.x - J.x, y = z.y - J.y; if (r < 0) { const m = Math.atan2(f.at[0].y - J.y, f.at[0].x - J.x), d = Math.hypot(x, y), w = 2 * m - Math.atan2(y, x); x = d * Math.cos(w); y = d * Math.sin(w); } return [a.x + x * Math.cos(t) - y * Math.sin(t), a.y + x * Math.sin(t) + y * Math.cos(t)]; }), choca = L => L.reduce((s, q, k) => s + (k && k !== j ? ot.filter(o => dist(p.a[o].x, p.a[o].y, ...q) < 20).length : 0), 0), L1 = lug(1), L2 = lug(-1), L = choca(L2) < choca(L1) ? L2 : L1;
  const ids = f.at.map((z, k) => { if (!k) return null; const { x, y, ...r } = z; if (k === j) { limpiaAt(a).el = z.el; if (z.q) a.q = z.q; return +i; } return nuevoAtomo(p, ...L[k], z.el, { ...r, ...(a.sol ? { sol: 1 } : {}), ...(a.c ? { c: a.c } : {}) }); }); for (const b of f.bo) if (ids[b.a] && ids[b.b]) { const e = unirAt(p, ids[b.a], ids[b.b], b.o); if (a.sol) p.b[e].sol = 1; if (a.c) p.b[e].c = a.c; } return ids.filter(Boolean);
}
const idAt = q => { const m = aOCL(q, Object.keys(q.a)).mol.getCompactCopy(); m.removeExplicitHydrogens(); return m.getIDCode(); };
let _ab = null; const ABR = 'COOH CHO NO2 CN OCH3 SO3H CONH2 COOCH3 COOC2H5 CF3 COCl OC2H5 Ac OAc Ph Bn OBn Boc Cbz OMs OTs Ts TMS t-Bu i-Pr'.split(' ');
function abrevia(p, ids) {
  _ab ??= Object.fromEntries(ABR.map(g => [idAt(pagF(deSmiles('[At]' + GRUPOS[g].smi)).q), g])); const R = anillos(p, grafo(p)), hall = [], tot = new Set([...ids].map(String));
  for (const i in p.b) { const b = p.b[i]; if (!tot.has(String(b.a)) || !tot.has(String(b.b)) || b.o !== 1 || R[i] || b.pv || SUELTO(b.st)) continue; const l = ladoDe(p, b); if (!l) continue; const r = new Set([...componente(p, [String(b.a)])].filter(j => !l.has(j))); for (const [S, raiz, vec, otro] of [[l, b.a, b.b, r], [r, b.b, b.a, l]]) { if (S.size < 2 || S.size > 14 || S.size > otro.size + 2 || ![...S].every(j => tot.has(j) && !grupo(p.a[j]))) continue; const q = { a: { [vec]: { x: p.a[vec].x, y: p.a[vec].y, el: 'At' } }, b: { [i]: { ...b, st: '' } }, o: {} }; S.forEach(j => q.a[j] = p.a[j]); for (const k in p.b) if (S.has(String(p.b[k].a)) && S.has(String(p.b[k].b))) q.b[k] = p.b[k]; try { const g = _ab[idAt(q)]; if (g) hall.push({ g, S, raiz }); } catch { } } }
  hall.sort((a, b) => b.S.size - a.S.size); const us = new Set(); let n = 0; for (const { g, S, raiz } of hall) { if ([...S].some(j => us.has(j))) continue; S.forEach(j => us.add(j)); borrar(p, [...S].filter(j => j != raiz).map(j => 'a' + j)); const a = limpiaAt(p.a[raiz]); a.el = g; for (const c of ['q', 'rad', 'lp', 'z']) delete a[c]; n++; } return n;
}
function instante() { // lo elegido queda como sello: hoja, átomo o enlace
  const c = objetivo(); if (!c) return; const p = P(), e = atomosSel().map(String), ids = e.length ? e : c.flat().map(String); if (ids.length > 80) return mensaje('Es muy grande', 'Elige una parte de hasta 80 átomos.');
  const xs = ids.map(i => p.a[i].x), ys = ids.map(i => p.a[i].y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), f = { at: ids.map(i => { const { g, n, mp, ...a } = p.a[i]; return { ...a, x: a.x - (x0 + x1) / 2, y: a.y - (y0 + y1) / 2 }; }), bo: Object.values(p.b).filter(b => !b.pv && ids.includes(String(b.a)) && ids.includes(String(b.b))).map(b => ({ ...b, a: ids.indexOf(String(b.a)), b: ids.indexOf(String(b.b)) })), w: x1 - x0, h: y1 - y0 };
  usar({ t: 'sis', s: 'copia' + nid(), f, nom: 'plantilla al instante' }); todo(); avisar('Haz clic en la hoja, en un átomo o en un enlace para repetirla. Esc termina');
}
function desplegar() {
  const c = objetivo(); if (!c) return; const p = P(), ele = atomosSel(), ids = ele.length ? ele.map(String) : c.flat(), gs = ids.filter(i => GRUPOS[p.a[i]?.el]?.smi); let n;
  if (gs.length) { gs.forEach(i => despliega(p, i)); n = gs.length; } else n = abrevia(p, ids); const raiz = c.flat().find(i => p.a[i]); if (sel.size && raiz) { usar({ t: 'sel' }); sel = new Set(selDe([...componente(p, [String(raiz)])])); } hecho(); avisar(gs.length ? (n > 1 ? `${n} grupos desplegados` : 'Grupo desplegado') + '. Púlsalo otra vez para abreviar' : n ? (n > 1 ? `${n} grupos abreviados` : 'Grupo abreviado') + '. Púlsalo otra vez para desplegar' : 'Aquí no hay grupos para desplegar ni abreviar');
}

// --- radicales por grupos: nombre|texto del botón|SMILES desde el átomo que se une|fórmula, si no es la calculada ---
const ALQ = [
  ['Cadena simple', 'metil|Me|C;etil|Et|CC;propil|Pr|CCC;butil|Bu|CCCC;pentil|Pent|CCCCC;hexil|Hex|CCCCCC;heptil|Hept|CCCCCCC;octil|Oct|CCCCCCCC;nonil|Non|CCCCCCCCC;decil|Dec|CCCCCCCCCC'],
  ['Ramificados', 'isopropil|i-Pr|C(C)C;isobutil|i-Bu|CC(C)C;sec-butil|s-Bu|C(C)CC;ter-butil|t-Bu|C(C)(C)C;isopentil|i-Pe|CCC(C)C;neopentil|neo-Pe|CC(C)(C)C;sec-pentil|s-Pe|C(C)CCC;ter-pentil|t-Pe|C(C)(C)CC;1-etilpropil|3-Pe|C(CC)CC;2-metilbutil|2-MeBu|CC(C)CC;1,2-dimetilpropil|1,2-dMePr|C(C)C(C)C;isohexil|i-Hex|CCCC(C)C'],
  ['Doble o triple', 'etenil (vinil)|Vinil|C=C;alil|Alil|CC=C;isopropenil|i-Prenil|C(C)=C;prop-1-enil|1-Prenil|C=CC;but-2-enil (crotil)|Crotil|CC=CC;but-3-enil|3-Butenil|CCC=C;2-metilalil|Metalil|CC(C)=C;etinil|Etinil|C#C;prop-1-inil|1-Propinil|C#CC;prop-2-inil (propargil)|Propargil|CC#C'],
  ['Cíclicos', 'ciclopropil|c-Pr|C1CC1;ciclobutil|c-Bu|C1CCC1;ciclopentil|c-Pe|C1CCCC1;ciclohexil|c-Hex|C1CCCCC1;cicloheptil|c-Hep|C1CCCCCC1;ciclooctil|c-Oct|C1CCCCCCC1;ciclopropilmetil|c-PrMe|CC1CC1;ciclopentilmetil|c-PeMe|CC1CCCC1;ciclohexilmetil|c-HexMe|CC1CCCCC1;ciclohex-1-enil|c-Hexenil|C1=CCCCC1;ciclopentadienil|Cp|C1C=CC=C1'],
  ['Con benceno', 'fenil|Ph|c1ccccc1;bencil|Bn|Cc1ccccc1;2-feniletil|PhEt|CCc1ccccc1;estiril|Estiril|C=Cc1ccccc1;o-tolil|o-Tol|c1ccccc1C;m-tolil|m-Tol|c1cccc(C)c1;p-tolil|p-Tol|c1ccc(C)cc1;1-naftil|1-Naf|c1cccc2ccccc12;2-naftil|2-Naf|c1ccc2ccccc2c1;difenilmetil|CHPh2|C(c1ccccc1)c1ccccc1;trifenilmetil (tritil)|CPh3|C(c1ccccc1)(c1ccccc1)c1ccccc1'],
  ['Halógenos y otros', 'fluoro|F|F;cloro|Cl|Cl;bromo|Br|Br;yodo|I|I;clorometil|CH2Cl|CCl|CH2Cl;bromometil|CH2Br|CBr|CH2Br;triclorometil|CCl3|C(Cl)(Cl)Cl;trifluorometil|CF3|C(F)(F)F;nitro|NO2|[N+](=O)[O-];nitroso|NO|N=O|NO'],
  ['Complejos', '1-metilalil|MeAlil|C(C)C=C;1,1-dimetilbutil|dMeBu|C(C)(C)CCC;2,2-dimetilbutil|dMeBu|CC(C)(C)CC;3,3-dimetilbutil|dMeBu|CCC(C)(C)C;2-etilbutil|EtBu|CC(CC)CC;1-etil-2-metilpropil|EtMePr|C(CC)C(C)C;1-propilbutil|PrBu|C(CCC)CCC;2-etilhexil|EtHex|CC(CC)CCCC;1,1,3,3-tetrametilbutil|t-Oct|C(C)(C)CC(C)(C)C;ciclopent-2-enil|c-Pe-en|C1C=CCC1;ciclohex-2-enil|c-Hex-en|C1C=CCCC1;1-metilciclohexil|MeHex|C1(C)CCCCC1;4-metilciclohexil|MeHex|C1CCC(C)CC1;2-ciclohexiletil|c-HexEt|CCC1CCCCC1;1-feniletil|PhEt|C(C)c1ccccc1;3-fenilpropil|PhPr|CCCc1ccccc1;4-isopropilfenil|i-PrPh|c1ccc(C(C)C)cc1;4-ter-butilfenil|t-BuPh|c1ccc(C(C)(C)C)cc1;mesitil|Mes|c1c(C)cc(C)cc1C;4-clorofenil|ClPh|c1ccc(Cl)cc1;4-nitrofenil|NO2Ph|c1ccc([N+](=O)[O-])cc1;triisopropilmetil|C(i-Pr)3|C(C(C)C)(C(C)C)C(C)C']
];
// Grupos funcionales, del que manda al que menos: función|texto|SMILES|fórmula|sufijo|prefijo|familia
const FUNP = `Ácido carboxílico|COOH|C(=O)O|COOH|ácido …oico|carboxi|O;Ácido sulfónico|SO3H|S(=O)(=O)O|SO3H|ácido …sulfónico|sulfo|S;Éster|COOMe|C(=O)OC|COOCH3|…oato de …ilo|metoxicarbonil|O;Haluro de ácido|COCl|C(=O)Cl|COCl|cloruro de …oílo|clorocarbonil|O;Amida|CONH2|C(N)=O|CONH2|…amida|carbamoil|N;Nitrilo|CN|C#N|CN|…nitrilo|ciano|N;Aldehído|CHO|C=O|CHO|…al|oxo o formil|O;Cetona|COCH3|C(C)=O|COCH3|…ona|oxo|O;Alcohol|OH|O|OH|…ol|hidroxi|O;Tiol|SH|S|SH|…tiol|sulfanil|S;Amina|NH2|N|NH2|…amina|amino|N;Éter|OMe|OC|OCH3|no tiene|metoxi|O`.split(';').map((x, i) => { const [nombre, txt, smi, f, su, pr, fa] = x.split('|'); return { nombre, txt, smi, f, su, pr, fa, n: i + 1 }; });
const FUNO = [
  ['Otros oxigenados', 'etoxi|OEt|OCC|OC2H5;propoxi|OPr|OCCC|OC3H7;isopropoxi|Oi-Pr|OC(C)C|OC3H7;fenoxi|OPh|Oc1ccccc1|OC6H5;benciloxi|OBn|OCc1ccccc1|OCH2C6H5;acetoxi|OAc|OC(C)=O|OCOCH3;formiloxi|OCHO|OC=O|OCHO;etoxicarbonil|COOEt|C(=O)OCC|COOC2H5;fenoxicarbonil|COOPh|C(=O)Oc1ccccc1|COOC6H5;benzoil|COPh|C(=O)c1ccccc1|COC6H5;isobutiril|CO(i-Pr)|C(=O)C(C)C|COC3H7;pivaloil|Piv|C(=O)C(C)(C)C|COC(CH3)3'],
  ['Otros nitrogenados', 'metilamino|NHMe|NC|NHCH3;dimetilamino|NMe2|N(C)C|N(CH3)2;acetamido|NHAc|NC(C)=O|NHCOCH3;formamido|NHCHO|NC=O|NHCHO;azido|N3|N=[N+]=[N-]|N3;isociano|NC|[N+]#[C-]|NC;isocianato|NCO|N=C=O|NCO;cianato|OCN|OC#N|OCN;nitrito|ONO|ON=O|ONO;nitrooxi|ONO2|O[N+](=O)[O-]|ONO2'],
  ['Con azufre o fósforo', 'metilsulfanil|SMe|SC|SCH3;sulfino|SO2H|S(=O)O|SO2H;sulfamoil|SO2NH2|S(N)(=O)=O|SO2NH2;clorosulfonil|SO2Cl|S(=O)(=O)Cl|SO2Cl;sulfoamino|NHSO3H|NS(=O)(=O)O|NHSO3H;sulfooxi|OSO3H|OS(=O)(=O)O|OSO3H;isotiocianato|NCS|N=C=S|NCS;tiocianato|SCN|SC#N|SCN;fosfono|PO3H2|P(O)(O)=O|PO3H2;fosfonooxi|OPO3H2|OP(O)(O)=O|OPO3H2;fosfito|OPO2H2|OP(O)O|OPO2H2']
];
for (const G of [ALQ, FUNO]) G.forEach((x, i) => G[i] = [x[0], x[1].split(';').map(y => { const [nombre, txt, smi, f] = y.split('|'); return { nombre, txt, smi, f }; })]);
const ALQL = [...ALQ, ...FUNO].flatMap(x => x[1]).concat(FUNP);
// Anillos ya armados: se unen por un átomo (radical) o por un enlace (anillos fusionados)
const ANIR = 'ciclohexil;ciclohexil;piridil;pirrolil;furil;tienil;imidazolil;pirimidinil;piperidinil;pirrolidinil;morfolinil;tetrahidrofuril;indolil;quinolil;purinil;naftil;antril;fenantril;indanil;ciclohexenil;ciclopentadienil'.split(';');
const ANIL = ('silla|silla;bote|bote;' + HETER + ';' + FUSOS).split(';').map((x, i) => { const [n, s] = x.split('|'), nom = i < 2 ? 'ciclohexano en ' + n : n; return { nombre: nom[0].toUpperCase() + nom.slice(1), txt: nom, s, smi: 'sis:' + s, rad: ANIR[i], her: /[NOSnos]/.test(s) && i > 1 }; });
const ANI = [['Silla y bote', ANIL.slice(0, 2)], ['Con N, O o S', ANIL.filter(r => r.her)], ['Unidos y otros', ANIL.filter((r, i) => i > 1 && !r.her)]];
const _alq = {}, vistaAlq = r => _alq[r.nombre + r.smi + !!AT.bc] ??= (() => { // solo en la ventana: índigo, y en rojo el enlace que va a la cadena principal
  const f = r.s ? (f => conAt(f, libresF(f)[0]))(sisF({ s: r.s })) : deSmiles('[At]' + r.smi), q = { a: {}, b: {}, o: {} }, s0 = D.sig, ca = colAct, cb = D.carbono, cc = D.circulo; colAct = ''; D.carbono = 'esq'; D.circulo = !!AT.bc; try {
    poner(q, f, 0, 0); const F = r.f || formulaDe(q, Object.keys(q.a)).txt.replace('At', ''); f.at[0].el = 'C'; q.a = {}; q.b = {}; const ids = poner(q, f, 0, 0); for (const x of Object.values(q.a)) x.c = '#4338ca'; for (const b of Object.values(q.b)) b.c = b.a === ids[0] || b.b === ids[0] ? '#d92d3a' : '#4338ca';
    const W = Math.max(f.w + 40, 92), H = Math.max(f.h + (r.s ? 58 : 30), 62); return { F, svg: `<svg viewBox="${-W / 2} ${-H / 2} ${W} ${H}" aria-hidden="true">${dibujar(q, { ver: 'profe' })}</svg>` };
  } finally { D.sig = s0; colAct = ca; D.carbono = cb; D.circulo = cc; }
})();
// Ventana única: cada botón de la barra la abre en su parte
const VR = { p: 0, g: [-1, -1, -1, -1, -1] }, VRP = [
  ['Radicales', 'Lo rojo se une a la cadena principal. Elige uno y haz clic sobre un átomo.', () => ALQ],
  ['Grupos funcionales', 'El número es la prioridad: el menor da el sufijo y los demás van como prefijos.', () => { const fa = k => FUNP.filter(x => x.fa === k); return [['Por prioridad', FUNP], ['Oxigenados', [...fa('O'), ...FUNO[0][1]]], ['Nitrogenados', [...fa('N'), ...FUNO[1][1]]], ['Azufre y fósforo', [...fa('S'), ...FUNO[2][1]]]]; }],
  ['Aminoácidos y protectores', 'Elige uno y haz clic sobre un átomo, o en un espacio vacío para dibujarlo suelto.', () => ['Aminoácidos (unidos por el N)', 'Bases y azúcar', 'Grupos protectores'].map(g => [g, RADL.filter(r => r.g === g)])],
  ['Abreviados y R', 'Se escriben con letras. El botón «Desplegar» de la barra los convierte en dibujo.', () => [['Grupos', []], ['Anillos grandes', []]]],
  ['Anillos', 'Clic en un átomo: se une como radical por lo rojo. Clic en un enlace: queda unido por ese lado. Tab cambia la posición.', () => ANI]
];
const CHIP = { 'Aminoácidos (unidos por el N)': 'Aminoácidos' };
function ventRad(parte = VR.p) {
  VR.p = parte; dialogo(`<h2>Radicales y grupos</h2><div class="alqb"><div class="alqt" role="tablist">${[0, 4, 1, 2, 3].map(i => `<button role="tab" data-p="${i}">${VRP[i][0]}</button>`).join('')}</div><input id="alqq" type="search" placeholder="Buscar: isobutil, C4H9…" aria-label="Buscar por nombre, sufijo o fórmula"></div><div class="alqc"><div class="chips" role="group" aria-label="Familias"></div><div class="bc" role="group" aria-label="Cómo se dibuja el benceno">${[[0, 'Benceno con dobles enlaces', 'r6a'], [1, 'Benceno con círculo', 'r6c']].map(([k, n, i]) => `<button data-bc="${k}" title="${n}" aria-label="${n}">${svgI(i)}</button>`).join('')}</div></div><div id="alql"></div><p class="nota" id="alqn"></p><div class="pie"><button id="alq0">Cerrar</button></div>`, 'alq');
  let act = []; const for2 = t => esc(t).replace(/\d+/g, '<sub>$&</sub>'), carta = r => `<button data-r="${act.push(r) - 1}"${r.su ? ' class="fun"' : ''} title="${r.s ? '' : r.su ? 'Grupo ' : 'Radical '}${esc(r.nombre)}">${r.n ? `<i>${r.n}</i>` : ''}<span><b>${esc(r.nombre)}</b><small>${r.s ? '–' + r.rad : r.g ? esc(r.txt) : '–' + for2(vistaAlq(r).F)}</small></span>${vistaAlq(r).svg}${r.su ? `<span class="sp"><em>Sufijo:</em> ${esc(r.su)}<br><em>Prefijo:</em> ${esc(r.pr)}</span>` : ''}</button>`;
  const pinta = () => {
    const q = norm($('#alqq').value.trim()).replace(/ilo$/, 'il'), P = VRP[VR.p], L = P[2](); act = []; dlg.querySelector('.bc').hidden = !q && VR.p === 3; dlg.querySelectorAll('[data-bc]').forEach(b => { const o = +b.dataset.bc === (AT.bc || 0); b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); }); dlg.querySelectorAll('[data-p]').forEach(b => { const o = !q && +b.dataset.p === VR.p; b.classList.toggle('on', o); b.setAttribute('aria-selected', o); });
    if (VR.p === 1 && VR.g[1] < 0) VR.g[1] = 0; const g = VR.g[VR.p], ch = dlg.querySelector('.chips'); ch.hidden = !!q || VR.p === 3; ch.innerHTML = (VR.p === 1 ? [] : ['Todos']).concat(L.map(x => CHIP[x[0]] || x[0])).map((n, i) => { const k = VR.p === 1 ? i : i - 1; return `<button data-g="${k}" class="${k === g ? 'on' : ''}" aria-pressed="${k === g}">${n}</button>`; }).join('');
    const va = r => norm(r.nombre).includes(q) || norm(r.txt) === q || norm(r.rad || '').includes(q) || norm(r.su || '').includes(q) || norm(r.pr || '').includes(q) || norm(r.f || vistaAlq(r).F).includes(q);
    const sec = q ? [...ALQ, ...ANI, ['Grupos funcionales', FUNP], ...FUNO, ...VRP[2][2]()].map(([n, l]) => [n, l.filter(va)]) : L.filter((_, i) => g < 0 || i === g), bl = (l, c) => l.length ? `<div class="alqg${c}">${l.map(carta).join('')}</div>` : '';
    $('#alql').innerHTML = !q && VR.p === 3 ? ['Grupos', 'Anillos grandes'].map((n, i) => { const a = secN(n); return `<h3>${i ? 'Anillos de 7 y 8' : 'Grupos escritos'}</h3><div class="radb mg">${TOOLS[a][1].map((x, b) => i ? boton(a, b).replace("</button>", x[2] + "</button>") : boton(a, b)).join('')}</div>`; }).join('') : sec.map(([n, l]) => l.length ? `<section>${q || (g < 0 && VR.p !== 1) ? `<h3>${n}</h3>` : ''}${bl(l.filter(r => r.su), ' dos2')}${bl(l.filter(r => !r.su), '')}</section>` : '').join('') || '<p class="nota">No hay ninguno con ese nombre.</p>';
    $('#alql').scrollTop = 0; $('#alqn').textContent = q ? 'Resultados de todas las partes.' : P[1];
  };
  dlg.querySelector('.alqt').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { VR.p = +b.dataset.p; $('#alqq').value = ''; pinta(); } }; dlg.querySelector('.chips').onclick = e => { const b = e.target.closest('[data-g]'); if (b) { VR.g[VR.p] = +b.dataset.g; pinta(); } };
  dlg.querySelector('.bc').onclick = e => { const b = e.target.closest('[data-bc]'); if (b) { AT.bc = +b.dataset.bc; const y = $('#alql').scrollTop; pinta(); $('#alql').scrollTop = y; } }; $('#alqq').oninput = pinta; $('#alq0').onclick = () => dlg.close(); pinta(); $('#alqq').focus();
  $('#alql').onclick = e => { if (e.target.closest('[data-t]')) return dlg.close(); const b = e.target.closest('[data-r]'); if (!b) return; const r = act[b.dataset.r]; dlg.close(); agregaRad(r, r.s ? 'a:' : r.g ? 't:' : 'q:'); usar(r.s ? { t: 'sis', s: r.s, nom: r.txt } : { t: 'rad2', smi: r.smi, nom: r.nombre.toLowerCase() }); todo(); };
}

// --- barra: cada quien elige sus botones ---
const GBASE = [['Aldehído', 0], ['Anillos', 0], ['Anillos', 1], ['Anillos', 2], ['Anillos', 5], ['Anillos', 3], ['Anillos', 4], ['Radicales', 0], ['Radicales', 1], ['Radicales', 2], ['Ácido', 0], ['Benzoílo', 0], ['Nitro', 0]].map(([g, i]) => ({ k: g + i, g, i })), GOCU = ['Anillos0', 'Anillos1', 'Anillos4'];
// Los más usados: cuenta cada radical puesto en la hoja y se recuerda en esta computadora
let USO = {}, ulGr = ''; try { const g = JSON.parse(localStorage.getItem('quimalia-uso') || '{}'); for (const k in g) if (Number.isFinite(g[k]) && g[k] > 0) USO[k] = g[k]; } catch { }
const guardaUso = () => { try { localStorage.setItem('quimalia-uso', JSON.stringify(USO)); } catch { } };
function cuentaGr() { const b = GBASE.find(b => !/^Ani/.test(b.g) && (q => q.t === tool.t && (q.t === 'el' ? q.el === tool.el : q.smi === tool.smi))(TOOLS[secN(b.g)][1][b.i][0])), r = !b && (tool.t === 'sis' ? ANIL.find(r => r.s === tool.s) : tool.t === 'rad2' && (ALQL.find(r => r.smi === tool.smi) || RADL.find(r => r.smi === tool.smi))), k = b ? b.k : r ? (r.s ? 'a:' : r.g ? 't:' : 'q:') + r.nombre : ''; if (!k) return; USO[k] = (USO[k] || 0) + 1; guardaUso(); }
let grMas = [];
const radGr = k => k.startsWith('a:') ? (r => r && { smi: r.smi, nom: r.nombre, ico: iconoF(sisF({ s: r.s })), tool: { t: 'sis', s: r.s, nom: r.txt } })(ANIL.find(r => 'a:' + r.nombre === k)) : (r => r && { smi: r.smi, nom: r.nombre, txt: r.txt })(k.startsWith('q:') ? ALQL.find(r => 'q:' + r.nombre === k) : RADL.find(r => 't:' + r.nombre === k));
function agregaGr(k) { ulGr = k; AT.gr = [k, ...AT.gr.filter(x => x !== k)].slice(0, 12); barraGr(); }
function agregaRad(r, d = 't:') { const f = GBASE.find(b => TOOLS[secN(b.g)][1][b.i][0].smi === r.smi); if (f) { AT.go = AT.go.filter(k => k !== f.k); ulGr = f.k; return barraGr(); } const y = AT.gr.find(k => radGr(k)?.smi === r.smi); agregaGr(y || d + r.nombre); }
function barraGr() {
  const nav = $('#grupos'); if (!nav) return; const S = TOOLS[secN('Agregados')][1]; S.length = 0; const vis = new Set(), ag = [...AT.gr, ...Object.keys(USO).sort((a, b) => USO[b] - USO[a]).filter(k => /^[aqt]:/.test(k) && !AT.gr.includes(k)).slice(0, 12)].map(k => ({ k, r: radGr(k) })).filter(x => x.r && !vis.has(x.r.smi) && vis.add(x.r.smi)); ag.forEach(({ r }) => S.push(r.tool ? [r.tool, r.ico, r.nom] : [{ t: 'rad2', smi: r.smi, nom: r.nom }, subs(r.txt), 'Radical ' + r.nom]));
  const deR = b => b.g !== 'Anillos', B = GBASE.filter(b => !AT.go.includes(b.k)), caben = innerWidth <= 860 ? 24 : Math.max(6, Math.floor((nav.clientHeight - 118) / 25)); let A = B.filter(b => !deR(b)); for (const k of GOCU) if (A.length > caben - 4) A = A.filter(b => b.k !== k);
  const R = [...ag.map((x, i) => ({ k: x.k, g: 'Agregados', i })), ...B.filter(deR)].map((b, i) => ({ ...b, n: USO[b.k] || 0, i0: i })).sort((a, b) => b.n - a.n || (a.g === 'Agregados' && b.g === 'Agregados' ? a.i0 - b.i0 : (a.g === 'Agregados') - (b.g === 'Agregados') || a.i0 - b.i0)), V = R.slice(0, caben - A.length), u = R.find(b => b.k === ulGr); if (u && !V.includes(u)) V[V.length - 1] = u; // el recién elegido siempre se ve
  grMas = [...R.filter(b => !V.includes(b)), ...B.filter(b => !deR(b) && !A.includes(b))];
  const bt = b => boton(secN(b.g), b.i).replace('<button', `<button data-gr="${esc(b.k)}"`);
  nav.innerHTML = acciones(['vermol', 'tablagrupos']) + '<hr>' + V.map(bt).join('') + `<button data-fly="masg" class="mas" title="Más botones y opciones de esta barra" aria-label="Más botones y opciones de esta barra">${svgM('<path d="m6 6 6 5 6-5M6 13l6 5 6-5"/>', 17)}</button><hr>` + A.map(bt).join('') + '<hr>' + acciones(['desplegar']);
}
function flyGr() { return '<p class="nota">Arriba salen los que más usas.</p>' + (grMas.length ? `<div class="gels gmg">${grMas.map(b => boton(secN(b.g), b.i)).join('')}</div>` : '') + '<button class="txt" data-cmd="radicales">Radicales y grupos</button><button class="txt" data-cmd="botonesgr">Elegir qué botones se ven</button>'; }
function botonesGr() {
  const f = (k, n, on) => `<label class="chk"><input type="checkbox" value="${esc(k)}"${on ? ' checked' : ''}>${n}</label>`, nm = b => (([, i, t]) => i.startsWith('<svg') ? esc(t) : `<b>${i}</b> ${t.startsWith('Radical ') ? esc(t.slice(8)) : ''}`)(TOOLS[secN(b.g)][1][b.i]), ag = [...new Set([...AT.gr, ...Object.keys(USO).filter(k => /^[aqt]:/.test(k))])].filter(radGr);
  dialogo(`<h2>Botones de la barra derecha</h2><div class="ebot">${GBASE.map(b => f(b.k, nm(b), !AT.go.includes(b.k))).join('')}</div>${ag.length ? `<h3>Agregados por ti</h3><div class="ebot">${ag.map(k => f(k, radGr(k).tool ? esc(radGr(k).nom) : `<b>${subs(radGr(k).txt)}</b> ${esc(radGr(k).nom)}`, 1)).join('')}</div>` : ''}<p class="nota">Los radicales que más usas salen primero, sin hacer nada. Clic derecho en un botón lo quita. Para que lo demás se quede así, usa Opciones, «Guardar mi espacio de trabajo».</p><div class="pie"><button id="bi">Como al inicio</button><button id="bn">Cancelar</button><button id="bs" class="pri">Aceptar</button></div>`, 'ancho2');
  $('#bn').onclick = () => dlg.close(); $('#bi').onclick = () => { AT.gr = []; AT.go = []; USO = {}; ulGr = ''; guardaUso(); dlg.close(); barraGr(); todo(); }; $('#bs').onclick = () => { const no = [...dlg.querySelectorAll('.ebot input')].filter(c => !c.checked).map(c => c.value); AT.go = no.filter(k => GBASE.some(b => b.k === k)); AT.gr = AT.gr.filter(k => !no.includes(k)); for (const k of no) delete USO[k]; guardaUso(); dlg.close(); barraGr(); todo(); };
}
const iconoF = f => { const e = 19 / Math.max(f.w, f.h, 40), X = a => (12 + a.x * e).toFixed(1), Y = a => (12 + a.y * e).toFixed(1); let s = ''; for (const b of f.bo) { const A = f.at[b.a], B = f.at[b.b]; s += `<path class="l" d="M${X(A)} ${Y(A)}L${X(B)} ${Y(B)}"/>`; if (b.o === 2) { const l = dist(A.x, A.y, B.x, B.y), mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2; let nx = -(B.y - A.y) / l, ny = (B.x - A.x) / l; const v = f.bo.flatMap(q => q === b ? [] : [q.a, q.b].filter(z => [q.a, q.b].some(w => w === b.a || w === b.b) && z !== b.a && z !== b.b)).reduce((t, z) => t + (f.at[z].x - mx) * nx + (f.at[z].y - my) * ny, 0); if (v < 0) { nx = -nx; ny = -ny; } const d = 7, c = .68, P1 = z => ({ x: mx + (z.x - mx) * c + nx * d, y: my + (z.y - my) * c + ny * d }), a = P1(A), q = P1(B); s += `<path class="k" d="M${X(a)} ${Y(a)}L${X(q)} ${Y(q)}"/>`; } } for (const a of f.at) if (a.el !== 'C') s += `<circle cx="${X(a)}" cy="${Y(a)}" r="3.600" fill="#fff" stroke="none"/><text class="xa" x="${X(a)}" y="${(12 + a.y * e + 2.6).toFixed(1)}" font-size="7.500" text-anchor="middle">${a.el}</text>`; return `<svg class="ii" viewBox="0 0 24 24" aria-hidden="true">${s}</svg>`; };
function montarGr() { barraGr(); addEventListener('resize', () => { barraGr(); todo(); }); $('#grupos').addEventListener('contextmenu', e => { e.preventDefault(); const b = e.target.closest('[data-gr]'); if (!b) return; const k = b.dataset.gr; if (/^[aqt]:/.test(k)) AT.gr = AT.gr.filter(x => x !== k); else AT.go.push(k); delete USO[k]; guardaUso(); barraGr(); todo(); avisar('Botón quitado. Vuelve a ponerlo en «Elegir qué botones se ven»'); }); }
const cmdGr = { cambiaBenceno, instante, desplegar, botonesgr: botonesGr };
