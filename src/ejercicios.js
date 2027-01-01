// ===== Ejercicios armados: con los grupos funcionales que se marquen, y cadenas con radicales =====
// Cada molécula se arma como cadena recta (así se reconoce la principal), se nombra con nombre.js y, si no se puede nombrar o queda amontonada, se descarta.
const EJG = [['ac', 'Ácido'], ['es', 'Éster'], ['am', 'Amida'], ['cn', 'Nitrilo'], ['al', 'Aldehído'], ['ce', 'Cetona'], ['oh', 'Alcohol'], ['nh', 'Amina'], ['et', 'Éter'], ['ha', 'Haluro'], ['no', 'Nitro'], ['en', 'Alqueno'], ['in', 'Alquino'], ['be', 'Aromático']]; // por prioridad
const INF = [['ob', 'Óxidos básicos', 'Óxidos básicos'], ['oa', 'Anhídridos', 'Óxidos ácidos'], ['hi', 'Hidróxidos', 'Hidróxidos'], ['ac', 'Ácidos', 'Ácidos'], ['sa', 'Sales', 'Sales'], ['hr', 'Hidruros', 'Hidruros']]; // funciones inorgánicas: clave, rótulo y familia en ION
const EJN = ['Fácil', 'Intermedio', 'Difícil'], EJ = { g: ['oh', 'ce', 'ac'], mez: 0, niv: 0, gi: ['ob', 'hi', 'ac'] }; // lo marcado se recuerda en esta computadora
try { const g = JSON.parse(localStorage.getItem('quimalia-ejercicios') || '{}'); if (Array.isArray(g.g)) EJ.g = EJG.map(x => x[0]).filter(k => g.g.includes(k)); EJ.mez = g.mez ? 1 : 0; if ([0, 1, 2].includes(g.niv)) EJ.niv = g.niv; if (Array.isArray(g.gi)) EJ.gi = INF.map(x => x[0]).filter(k => g.gi.includes(k)); } catch { }
const az = n => Math.floor(Math.random() * n), uno = l => l[az(l.length)], baraja = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = az(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const Cx = (...ch) => ({ el: 'C', ch }), RAMA = { metil: Cx(), etil: Cx(Cx()), propil: Cx(Cx(Cx())), isopropil: Cx(Cx(), Cx()), 'ter-butil': Cx(Cx(), Cx(), Cx()), 'sec-butil': Cx(Cx(), Cx(Cx())), ciclopropil: { n: 3 }, ciclopentil: { n: 5 }, ciclohexil: { n: 6 }, fenil: { n: 6, ar: 1 }, fluoro: { el: 'F' }, cloro: { el: 'Cl' }, bromo: { el: 'Br' }, yodo: { el: 'I' } };
const RNIV = [['metil', 'metil', 'metil', 'etil', 'cloro', 'bromo'], ['metil', 'metil', 'etil', 'etil', 'isopropil', 'propil', 'ciclopropil', 'cloro', 'bromo', 'fluoro', 'yodo'], ['metil', 'metil', 'etil', 'isopropil', 'ter-butil', 'sec-butil', 'propil', 'fenil', 'ciclopropil', 'ciclopentil', 'ciclohexil', 'cloro', 'bromo', 'yodo']];

function trazaCad(s, L) { // s = [{ el, o: enlace con el siguiente, su: [ramas], sp }] -> dibujo con la cadena en zigzag
  const at = [], bo = [], G = Math.PI / 180, mete = (el, x, y, e) => at.push({ x, y, el, ...e }) - 1, une = (a, b, o = 1) => bo.push({ a, b, o, st: '' });
  const rama = (de, r, t, lado) => {
    const a = at[de], x = a.x + L * Math.cos(t), y = a.y + L * Math.sin(t);
    if (r.n) { const R = L / (2 * Math.sin(Math.PI / r.n)), ids = Array.from({ length: r.n }, (_, k) => { const w = t + Math.PI + k * 2 * Math.PI / r.n; return mete('C', x + R * Math.cos(t) + R * Math.cos(w), y + R * Math.sin(t) + R * Math.sin(w)); }); ids.forEach((i, k) => une(i, ids[(k + 1) % r.n], r.ar && !(k % 2) ? 2 : 1)); return une(de, ids[0]); }
    const i = mete(r.el, x, y, r.q ? { q: r.q } : {}), c = r.ch || []; une(de, i, r.o || 1);
    c.forEach((h, k) => rama(i, h, t + (c.length === 1 ? lado * 60 : c.length === 2 ? (k ? -60 : 60) : [0, 90, -90][k]) * G, -lado));
  };
  let x = 0, y = 0, d = uno([-1, 1]); const ids = [], dir = []; s.forEach((e, k) => { ids.push(mete(e.el, x, y)); if (k && k < s.length - 1 && !e.sp) d = -d; dir.push(d); x += L * Math.cos(30 * G); y += L * Math.sin(d * 30 * G); });
  s.forEach((e, k) => { if (k < s.length - 1) une(ids[k], ids[k + 1], e.o || 1); const su = e.su || [], t = dir[k] > 0 ? -90 : 90; su.forEach((r, j) => rama(ids[k], r, (t + (su.length > 1 ? j ? 30 : -30 : 0)) * G, uno([-1, 1]))); });
  const xs = at.map(a => a.x), ys = at.map(a => a.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); for (const a of at) { a.x -= (x0 + x1) / 2; a.y -= (y0 + y1) / 2; }
  return { at, bo, w: x1 - x0, h: y1 - y0, cad: ids };
}
function apretada(f, L) { // átomos sin enlace demasiado juntos
  const v = f.at.map(() => new Set()); for (const b of f.bo) { v[b.a].add(b.b); v[b.b].add(b.a); }
  for (let i = 0; i < f.at.length; i++) for (let j = i + 1; j < f.at.length; j++) { if (v[i].has(j)) continue; const d = dist(f.at[i].x, f.at[i].y, f.at[j].x, f.at[j].y) / L; if (d < ([...v[i]].some(k => v[j].has(k)) ? .95 : 1.2)) return true; } return false;
}
function nomArmada(f) { const q = { a: {}, b: {}, o: {} }, s = D.sig, ids = poner(q, f, 0, 0), r = aOCL(q, ids), n = nomSis(r.mol); D.sig = s; return n && { s: n.s, cad: f.cad.map(i => n.num[r.mp[ids[i]]] || 0) }; }

const HETU = new Set(['F', 'Cl', 'Br', 'I', 'O', 'N']), sinR = e => e.el === 'C' && !e.fin && !e.dob && !(e.su || []).length;
function armaGrupos(gs, niv) { // cadena con los grupos pedidos, o null si no salió
  const ext = gs.filter(k => ['ac', 'es', 'am', 'cn', 'al'].includes(k)); if (ext.length > 2) return null;
  const n = Math.max([3, 5, 6][niv] + az([gs.length > 1 ? 3 : 6, 3, 4][niv]), gs.length + 1 + (gs.includes('en') || gs.includes('in') ? 2 : 0)), s = Array.from({ length: n }, () => ({ el: 'C', su: [] })), R = baraja([0, 1]);
  const punta = (k, izq) => { const c = izq ? s[0] : s[s.length - 1], mas = e => izq ? s.unshift(e) : s.push(e), enl = o => { if (izq) s[0].o = o; else s[s.length - 2].o = o; }; c.fin = 1; if (k === 'cn') { mas({ el: 'N' }); enl(3); c.sp = 1; return; } if (k === 'al') { mas({ el: 'O' }); enl(2); return; } c.su.push({ el: 'O', o: 2 }); mas({ el: k === 'am' ? 'N' : 'O' }); if (k === 'es') for (let j = 1 + az(niv ? 3 : 2); j--;) mas({ el: 'C', fin: 1 }); };
  const usa = R.slice(0, ext.length), iz = usa.includes(0), de = usa.includes(1), cad = s.slice(); ext.forEach((k, j) => punta(k, !usa[j])); // los de extremo
  const m = cad.length;
  for (const k of gs) if (k === 'en' || k === 'in') { const t = k === 'in' || niv < 2, op = []; for (let i = 0; i < m - 1; i++) { const a = cad[i], b = cad[i + 1]; if (a.fin || b.fin || a.dob || b.dob || a.su.length || b.su.length) continue; if (t && !(i === 0 && !iz) && !(i === m - 2 && !de) && !(iz && de)) continue; if ((cad[i - 1]?.dob) || (cad[i + 2]?.dob)) continue; op.push(i); } if (!op.length) return null; const i = uno(op), a = cad[i], b = cad[i + 1]; a.o = k === 'en' ? 2 : 3; a.dob = b.dob = k === 'en' ? 2 : 3; if (k === 'in') a.sp = b.sp = 1; }
  const medio = i => i > 0 && i < m - 1;
  for (const k of baraja(gs.filter(k => ['ce', 'oh', 'nh', 'et', 'ha', 'no', 'be'].includes(k)))) {
    const op = []; cad.forEach((e, i) => { if (!sinR(e)) return; if (k === 'ce' && (!medio(i) || [cad[i - 1], cad[i + 1]].some(v => v.fin))) return; if (k !== 'ce' && !medio(i) && !(k === 'oh' || k === 'nh' || k === 'ha' || k === 'be')) return; if (k === 'be' && niv < 1 && i > 2 && i < m - 3) return; op.push(i); }); if (!op.length) return null;
    const e = cad[uno(op)]; e.su.push(k === 'ce' ? { el: 'O', o: 2 } : k === 'oh' ? { el: 'O' } : k === 'nh' ? { el: 'N' } : k === 'et' ? { el: 'O', ch: [az(2) ? RAMA.metil : RAMA.etil] } : k === 'ha' ? { el: uno(['Cl', 'Br', 'F', 'I']) } : k === 'no' ? { el: 'N', q: 1, ch: [{ el: 'O', o: 2 }, { el: 'O', q: -1 }] } : RAMA.fenil);
  }
  for (let j = niv && Math.max(0, niv - (gs.length > 2)); j--;) { const op = cad.filter((e, i) => medio(i) && sinR(e)); if (op.length < 2) break; uno(op).su.push(RAMA[uno(niv > 1 ? ['metil', 'metil', 'etil', 'isopropil'] : ['metil', 'metil', 'etil'])]); }
  return trazaCad(s, BL);
}
function armaRad(niv) { // cadena de alcano con radicales; devuelve también cuáles van
  const n = [5, 7, 9][niv] + az(3), k = [1, 3, 5][niv] + az(2), s = Array.from({ length: n }, () => ({ el: 'C', su: [] })), ra = [];
  for (let j = 0; j < k; j++) { const op = []; for (let i = 1; i < n - 1; i++) if (!s[i].su.length || (niv && s[i].su.length === 1 && !az(4))) op.push(i); if (!op.length) return null; const i = uno(op), hal = ra.filter(x => RAMA[x[1]].el && RAMA[x[1]].el !== 'C').length >= (niv ? 2 : 1), B = RNIV[niv].filter(x => j < niv ? !/^(metil|fluoro|cloro|bromo|yodo)$/.test(x) : !hal || !/^(fluoro|cloro|bromo|yodo)$/.test(x)), r = s[i].su.length ? 'metil' : uno(B); if (s[i].su.length && s[i].su[0] !== RAMA.metil) continue; s[i].su.push(RAMA[r]); ra.push([i, r]); }
  return { f: trazaCad(s, BL), ra };
}
function segunTipo(f) { // el dibujo, en el tipo de fórmula de la hoja (semidesarrollada o desarrollada)
  const k = D.est?.tf; if (!(k > 1)) return f; const q = { a: {}, b: {}, o: {} }, s = D.sig; try { const c = aTipo(q, poner(q, f, 0, 0), k, 1), ix = {}, at = c.map((i, n) => { ix[i] = n; return { ...q.a[i] }; }), bo = Object.values(q.b).map(b => ({ ...b, a: ix[b.a], b: ix[b.b] })), xs = at.map(a => a.x), ys = at.map(a => a.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); for (const a of at) { a.x -= (x0 + x1) / 2; a.y -= (y0 + y1) / 2; } return { at, bo, w: x1 - x0 + 16, h: y1 - y0 }; } finally { D.sig = s; }
}
const prior = gs => EJG.filter(([k]) => gs.includes(k)).map(x => x[1].toLowerCase()).join(', ');
function ejerGrupos(n) { // sin mezclar: n de cada grupo; mezclados: n en total, repartiendo los marcados
  const G = EJ.g, l = [], vis = new Set(), cu = Object.fromEntries(G.map(k => [k, 0])), T0 = performance.now(), pon = gs => { for (let t = 0; t < 250 && performance.now() - T0 < 6000; t++) { const f = armaGrupos(gs, EJ.niv); if (!f || apretada(f, BL)) continue; const nm = nomArmada(f); if (!nm || vis.has(nm.s) || (EJ.niv < 2 && (/\(/.test(nm.s) && !(EJ.niv && gs.includes('be')) || nm.s.length > [38, 60][EJ.niv]))) continue; vis.add(nm.s); gs.forEach(k => cu[k]++); l.push({ b: { nombre: nm.s, grupo: prior(gs) }, f }); return 1; } };
  if (!EJ.mez) { for (const k of G) for (let j = 0; j < n && l.length < 24; j++) pon([k]); return baraja(l); }
  for (let t = 0; l.length < n && t < n * 6; t++) { const c = Math.min(G.length, [2, 2 + az(2), 3 + az(2)][EJ.niv]), gs = []; for (const k of baraja(G).sort((a, b) => cu[a] - cu[b] + (Math.random() - .5) * (t > n ? 3 : 1))) { if (gs.length === c) break; if (/^(ac|es|am|cn|al)$/.test(k) && gs.filter(x => /^(ac|es|am|cn|al)$/.test(x)).length === 2) continue; gs.push(k); } if (gs.length > 1) pon(gs); }
  return l;
}
function ejerRadic(n) {
  const l = [], vis = new Set(), T0 = performance.now();
  while (l.length < n && performance.now() - T0 < 6000) { const r = armaRad(EJ.niv); if (!r || apretada(r.f, BL)) continue; const nm = nomArmada(r.f); if (!nm || vis.has(nm.s) || nm.cad.some(x => !x) || Math.max(...nm.cad) !== nm.cad.length) continue; /* la cadena dibujada debe ser la principal */ vis.add(nm.s); l.push({ b: { nombre: nm.s, grupo: [...new Set(r.ra.map(x => x[1]))].map(t => [r.ra.filter(x => x[1] === t).map(x => nm.cad[x[0]]).sort((a, b) => a - b), t]).sort((a, b) => a[0][0] - b[0][0]).map(([i, t]) => `${t} (${i.join(', ')})`).join(',  ') }, f: r.f }); }
  return l;
}

// --- opciones en el panel y en la ventana de Documento ---
const temaArm = c => c[0] === '*', TEMEJ = '<option value="*gr">Los grupos funcionales que marque</option><option value="*ra">Cadena con radicales</option><option value="*in">Inorgánica: óxidos, ácidos, sales…</option><option value="*ec">Balancear ecuaciones</option>';
const ROT = { '*ra': { grupo: 'Reconocer los radicales' }, '*in': { nombrar: 'Escribir el nombre', dibujar: 'Escribir la fórmula', formula: 'Masa molar' } }, ROT0 = { nombrar: 'Nombrar estructuras', dibujar: 'Dibujar a partir del nombre', formula: 'Fórmula molecular y masa molar', grupo: 'Reconocer la función química' };
const enunEjer = (tipo, cat) => cat === '*ec' ? 'Balancea las siguientes ecuaciones químicas.' : cat === '*in' && tipo !== 'nombrar' ? { dibujar: 'Escribe la fórmula de los siguientes compuestos.', formula: 'Calcula la masa molar de los siguientes compuestos.', grupo: 'Identifica la función química de los siguientes compuestos.' }[tipo] : tipo !== 'grupo' ? TIPOS[tipo] : cat === '*ra' ? 'Reconoce los radicales unidos a la cadena principal y el carbono en que están.' : cat === '*gr' && EJ.mez ? 'Identifica todos los grupos funcionales de los siguientes compuestos.' : TIPOS.grupo;
function opcEjer(caja, sTipo, sTema, inN) { // muestra solo lo que hace falta según el tema
  const cat = sTema.value, gr = cat === '*gr', sp = inN.parentElement.querySelector('span'); for (const o of sTipo.options) o.textContent = { ...ROT0, ...ROT[cat] }[o.value]; sTipo.parentElement.hidden = cat === '*ec';
  sp.textContent = gr && !EJ.mez ? 'Cuántos de cada grupo' : cat === '*ec' ? 'Cantidad de ecuaciones' : 'Cantidad de compuestos'; caja.hidden = !temaArm(cat); if (caja.hidden) return; const b = (at, on, t) => `<button type="button" ${at} class="${on ? 'on' : ''}" aria-pressed="${on}">${t}</button>`;
  caja.innerHTML = (gr ? `<div class="ejt"><span>Grupos funcionales</span><button type="button" data-eg="*">${EJ.g.length === EJG.length ? 'Ninguno' : 'Todos'}</button></div><div class="chips">${EJG.map(([k, n]) => b(`data-eg="${k}"`, EJ.g.includes(k), n)).join('')}</div><div class="seg" role="group" aria-label="Cuántos grupos por molécula">${b('data-em="0"', !EJ.mez, 'Un grupo')}${b('data-em="1"', !!EJ.mez, 'Mezclados')}</div>` : cat === '*in' ? `<div class="ejt"><span>Funciones químicas</span><button type="button" data-ei="*">${EJ.gi.length === INF.length ? 'Ninguna' : 'Todas'}</button></div><div class="chips">${INF.map(([k, n]) => b(`data-ei="${k}"`, EJ.gi.includes(k), n)).join('')}</div>` : '') + `<div class="seg" role="group" aria-label="Dificultad">${EJN.map((n, i) => b(`data-en="${i}"`, EJ.niv === i, n)).join('')}</div>`;
  caja.onclick = e => { const t = e.target.closest('button'); if (!t) return; const { eg, em, en, ei } = t.dataset; if (ei === '*') EJ.gi = EJ.gi.length === INF.length ? [] : INF.map(x => x[0]); else if (ei) EJ.gi = INF.map(x => x[0]).filter(k => EJ.gi.includes(k) !== (k === ei)); if (eg === '*') EJ.g = EJ.g.length === EJG.length ? [] : EJG.map(x => x[0]); else if (eg) EJ.g = EJG.map(x => x[0]).filter(k => EJ.g.includes(k) !== (k === eg)); if (em) EJ.mez = +em; if (en) EJ.niv = +en; try { localStorage.setItem('quimalia-ejercicios', JSON.stringify(EJ)); } catch { } const f = t.dataset; opcEjer(caja, sTipo, sTema, inN); const k = Object.keys(f)[0]; caja.querySelector(`[data-${k}="${f[k]}"]`)?.focus(); };
}
const faltaEjer = c => c === '*in' && !EJ.gi.length ? 'Marca al menos una función química' : c !== '*gr' ? '' : !EJ.g.length ? 'Marca al menos un grupo funcional' : EJ.mez && EJ.g.length < 2 ? 'Para mezclar, marca dos grupos o más' : '';
function planEjer(l, tipo, an, cols) { // columnas y alto según lo que ocupan los dibujos y los nombres
  if (l[0]?.tx) return planTx(l, tipo, an, cols);
  let cw = an / cols; const tf = D.est?.tf > 1; while (l.some(e => e.arm) && cols > (tf ? 1 : 2) && l.some(e => e.f.w > (cw - 62) * (tf ? 1.1 : 1.15))) { cols--; cw = an / cols; }
  const esc = e => Math.min(1, (cw - 62) / (e.f.w || 1)), tx = e => tipo === 'grupo' ? e.b.grupo : e.b.nombre, lin = tipo === 'formula' ? 1 : Math.max(1, ...l.map(e => lineasEj(tx(e), cw - (tipo === 'dibujar' ? 34 : 24))));
  const dh = l.some(e => e.arm) ? Math.round(Math.max(0, Math.min(200, Math.max(0, ...l.map(e => e.f.h * esc(e))) - 86))) : 0, dt = Math.max(0, lin - 2) * 17; return { cols, cw, dh, dt, alto: (tipo === 'dibujar' ? 178 : tipo === 'formula' ? 192 : 172) + dh + dt };
}
const lineasEj = (s, w) => maqueta({ s, size: 13, w }).ls.length;
