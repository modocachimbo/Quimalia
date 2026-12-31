// ===== Tabla periódica =====
// ELEM viene de elementos.js; aquí van la posición, los colores, la ficha y las acciones.
const FAM = [['Metal alcalino', '#ffc9c9'], ['Metal alcalinotérreo', '#ffdcb0'], ['Metal de transición', '#d3d9ff'], ['Otros metales', '#cfe6fb'], ['Metaloide', '#c3ece4'], ['No metal', '#cdeec4'], ['Halógeno', '#fbeb9b'], ['Gas noble', '#e6d1fb'], ['Lantánido', '#fbd0e6'], ['Actínido', '#ecd3c5']];
const GRIS = '#e8eaf2', posZ = z => { if (z >= 57 && z <= 71) return [9, z - 53]; if (z >= 89 && z <= 103) return [10, z - 85]; if (z === 1) return [1, 1]; if (z === 2) return [1, 18]; for (const [f, a, b] of [[2, 3, 10], [3, 11, 18], [4, 19, 36], [5, 37, 54], [6, 55, 86], [7, 87, 118]]) if (z <= b) { const n = z - a + 1, l = b - a + 1; return [f, l === 8 ? (n <= 2 ? n : n + 10) : l === 18 || n <= 2 ? n : n - 14]; } };
const dec = v => String(v).replace('.', ','), signo = v => (v > 0 ? '+' : '−') + Math.abs(v), sup = s => esc(s).replace(/\^(\d+)/g, '<sup>$1</sup>');
const EL = Object.fromEntries(SIM.map((s, k) => { const e = ELEM[k], z = k + 1, [f, c] = posZ(z), rara = f > 8;
  return [s, { s, z, f, c, n: e[0], m: e[1], ox: e[2], en: e[3], conf: e[4], capas: e[5], pf: e[6], pe: e[7], d: e[8], ei: e[9], a: e[10], fam: e[11], rad: e[12], iso: e[13], rc: e[14], per: rara ? f - 3 : f, gr: rara ? null : c, bl: rara ? 'f' : z === 2 || c < 3 ? 's' : c < 13 ? 'd' : 'p' }]; }));
const RAROS = { D: ['Deuterio', 'Hidrógeno con 1 neutrón (²H)', '2,014'], T: ['Tritio', 'Hidrógeno con 2 neutrones (³H), radiactivo', '3,016'], R: ['Radical R', 'Cualquier grupo unido'], "R'": ['Radical R′', 'Un segundo grupo cualquiera'], X: ['Halógeno X', 'F, Cl, Br o I'], Arilo: ['Arilo Ar', 'Cualquier anillo aromático'] };
const simb = s => s === 'Arilo' ? 'Ar' : s.replace("'", '′');
const nomEl = s => (EL[s]?.n || RAROS[s]?.[0] || '').replace(/^./, c => c.toLowerCase());
const estado = e => e.z >= 104 ? 3 : ['H', 'He', 'N', 'O', 'F', 'Ne', 'Cl', 'Ar', 'Kr', 'Xe', 'Rn'].includes(e.s) ? 2 : ['Hg', 'Br'].includes(e.s) ? 1 : 0;
const ESQ = { // cada esquema: nombre, clases [texto, color] y a qué clase va cada elemento
  fam: ['Familias', FAM, e => e.fam],
  blo: ['Bloques s, p, d, f', [['Bloque s', '#ffd0c9'], ['Bloque p', '#fbe6a2'], ['Bloque d', '#d3d9ff'], ['Bloque f', '#c5ecd8']], e => 'spdf'.indexOf(e.bl)],
  est: ['Estado a 25 °C', [['Sólido', '#d8dcec'], ['Líquido', '#a9cffb'], ['Gas', '#ffd2b0'], ['Sin datos', '#fff']], estado],
  met: ['Metales y no metales', [['Metal', '#d3d9ff'], ['Metaloide', '#c3ece4'], ['No metal', '#fbe6a2']], e => e.fam === 4 ? 1 : [5, 6, 7].includes(e.fam) ? 2 : 0],
  ele: ['Electronegatividad', [['Hasta 1,2', '#e9ecff'], ['1,3 a 1,7', '#ccd2ff'], ['1,8 a 2,2', '#a9b1fb'], ['2,3 a 2,9', '#fbb7bf'], ['3,0 o más', '#ff8b98'], ['Sin dato', '#fff']], e => e.en == null ? 5 : e.en < 1.25 ? 0 : e.en < 1.75 ? 1 : e.en < 2.25 ? 2 : e.en < 3 ? 3 : 4],
  rad: ['Radiactividad', [['Con isótopos estables', '#e3e7fb'], ['Radiactivo', '#ffb9a8']], e => e.rad],
  nin: ['Sin color', [], () => -1]
};
const sinT = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const T = { el: 'C', esq: 'fam', pes: 'dat' }; try { const g = JSON.parse(localStorage.getItem('quimalia-tabla')); if (ESQ[g?.esq]) T.esq = g.esq; } catch { }
const colEl = (e, k = T.esq) => ESQ[k][1][ESQ[k][2](e)]?.[1] || '#fff';
function bohr(e) { // capas con sus electrones
  let s = '<circle cx="110" cy="110" r="13" fill="#4f46e5"/><text x="110" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">' + e.z + '+</text>';
  e.capas.forEach((n, i) => { const r = 26 + i * 80 / Math.max(e.capas.length, 4), ult = i === e.capas.length - 1; s += `<circle cx="110" cy="110" r="${r.toFixed(1)}" fill="none" stroke="#a9b1dc"/>`; for (let k = 0; k < n; k++) { const t = -Math.PI / 2 + k * 2 * Math.PI / n; s += `<circle cx="${(110 + r * Math.cos(t)).toFixed(1)}" cy="${(110 + r * Math.sin(t)).toFixed(1)}" r="${n > 18 ? 2 : 3}" fill="${ult ? '#cf1f38' : '#4f46e5'}"/>`; } });
  return `<svg viewBox="0 0 220 220" role="img" aria-label="Electrones por capa: ${e.capas.join(', ')}">${s}</svg>`;
}
const masaTxt = e => e.rad && !e.iso.length ? `[${e.m}]` : dec(e.m), oxTxt = e => e.ox.length ? e.ox.map(signo).join(', ') : e.fam === 7 ? '0' : 'Sin dato';
function tarjeta(s) {
  const e = EL[s]; if (!e) { const r = RAROS[s]; return `<div class="tpq" style="background:#fff"><b>${simb(s)}</b></div><div class="tpi"><strong>${r[0]}</strong><p>${r[1]}</p>${r[2] ? `<p>Masa: <b>${r[2]}</b></p>` : ''}</div>`; }
  return `<div class="tpq" style="background:${colEl(e)}"><i>${e.z}</i><b>${e.s}</b><span>${e.capas.join('-')}</span></div><div class="tpi"><strong>${e.n}${e.s === 'W' ? ' (tungsteno)' : ''}</strong><p>Número atómico: <b>${e.z}</b></p><p>Masa atómica: <b>${masaTxt(e)}</b></p><p>Estados de oxidación: <b>${oxTxt(e)}</b></p><p>Configuración: <b>${sup(e.conf)}</b></p></div>`;
}
function fichaEl(s) {
  const e = EL[s]; if (!e) return '<p class="nota">Úsalo en el dibujo como cualquier otro átomo.</p>';
  if (T.pes === 'cap') return `<div class="tpb">${bohr(e)}</div><p class="nota">Electrones por capa: <b>${e.capas.map((n, i) => 'KLMNOPQ'[i] + ' ' + n).join(' · ')}</b>. En rojo, la última capa.</p>`;
  if (T.pes === 'iso') { if (!e.iso.length) return `<p class="nota">No tiene isótopos estables en la naturaleza. El número de masa que se usa es ${e.m}.</p>`; const mx = Math.max(...e.iso.map(i => i[1])); return `<table class="tpt"><tr><th>Isótopo</th><th>Neutrones</th><th colspan="2">Abundancia</th></tr>${e.iso.map(([a, p]) => `<tr><td><sup>${a}</sup>${e.s}</td><td>${a - e.z}</td><td>${dec(p)} %</td><td class="bar"><i style="width:${Math.max(2, p / mx * 100).toFixed(0)}%"></i></td></tr>`).join('')}</table>`; }
  const g = v => v == null ? null : dec(v) + ' °C', sub = e.s === 'C' ? 'Sublima a unos 3 825 °C' : e.s === 'As' ? 'Sublima a unos 616 °C' : null, gas = estado(e) === 2;
  const neu = e.iso.length ? [...e.iso].sort((a, b) => b[1] - a[1])[0][0] - e.z : e.m - e.z;
  return `<dl>${[['Familia', FAM[e.fam][0]], ['Grupo y período', `${e.gr ?? '—'} y ${e.per}`], ['Bloque', e.bl], ['Partículas', `${e.z} p⁺ · ${e.z} e⁻ · ${neu} n`], ['Estado a 25 °C', ['Sólido', 'Líquido', 'Gas', null][estado(e)]], ['Electronegatividad', e.en == null ? null : dec(e.en)], ['Radio covalente', e.rc + ' pm'], ['1.ª ionización', e.ei == null ? null : `${Math.round(e.ei * 96.485)} kJ/mol`], ['Fusión', sub || g(e.pf)], ['Ebullición', sub ? '—' : g(e.pe)], ['Densidad', e.d == null ? null : gas ? dec(+(e.d * 1000).toPrecision(4)) + ' g/L' : dec(e.d) + ' g/cm³'], ['Descubrimiento', e.a ?? 'Desde la Antigüedad'], ['Radiactivo', e.rad ? 'Sí' : 'No']].map(([a, b]) => `<dt>${a}</dt><dd>${b ?? 'Sin dato'}</dd>`).join('')}</dl>`;
}
function tablaPeriodica() {
  if (tool.t === 'el' && (EL[tool.el] || RAROS[tool.el])) T.el = tool.el; else if (sel.size === 1) { const k = [...sel][0]; if (k[0] === 'a' && EL[item(P(), k).el]) T.el = item(P(), k).el; }
  const tag = (t, f, c) => `<em style="grid-row:${f + 1};grid-column:${c + 1}">${t}</em>`;
  dialogo(`<div class="tph"><h2>Tabla periódica</h2><input id="tpb" type="search" placeholder="Buscar: hierro, Fe o 26" aria-label="Buscar elemento" autocomplete="off"><label>Colorear por <select id="tpc">${Object.entries(ESQ).map(([k, v]) => `<option value="${k}"${k === T.esq ? ' selected' : ''}>${v[0]}</option>`).join('')}</select></label><button id="tpx" class="tpx" aria-label="Cerrar" title="Cerrar (Esc)"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
  <div class="tpg"><div class="tpl"><div class="tpk movil" data-ficha></div><div class="tabla" id="tpm">${Array.from({ length: 18 }, (_, i) => tag(i + 1, 0, i + 1)).join('')}${Array.from({ length: 7 }, (_, i) => tag(i + 1, i + 1, 0)).join('')}${tag('6*', 9, 0)}${tag('7*', 10, 0)}<div class="tpk pc" data-ficha></div>${[[6, '57-71'], [7, '89-103']].map(([f, t]) => `<span class="tpr" style="grid-row:${f + 1};grid-column:4">${t}<br>*</span>`).join('')}${SIM.map(s => { const e = EL[s]; return `<button data-el="${s}" aria-label="${e.n}, ${s}, ${e.z}" style="grid-row:${e.f + 1};grid-column:${e.c + 1}"><i>${e.z}</i>${s}</button>`; }).join('')}${Object.keys(RAROS).map((s, i) => `<button class="raro" data-el="${s}" aria-label="${RAROS[s][0]}" style="grid-row:${10 + (i / 3 | 0)};grid-column:${i % 3 + 2}">${simb(s)}</button>`).join('')}</div>
  <div class="tpn" id="tpn"></div></div>
  <aside class="tpa"><div class="tpp" role="tablist">${[['dat', 'Datos'], ['cap', 'Capas'], ['iso', 'Isótopos']].map(([k, t]) => `<button role="tab" data-tpp="${k}">${t}</button>`).join('')}</div><div id="tpf"></div></aside></div>
  <div class="pie"><button id="tpi">Guardar tabla como imagen</button><button id="tph">Poner ficha en la hoja</button><button id="tpu" class="pri"></button></div>`, 'tp');
  const m = $('#tpm'), bs = [...m.querySelectorAll('[data-el]')], bus = $('#tpb'); let fijo = null;
  const ver = s => dlg.querySelectorAll('[data-ficha]').forEach(d => d.innerHTML = tarjeta(s));
  const marca = (foco) => { bs.forEach(b => { const y = b.dataset.el === T.el; b.classList.toggle('sel', y); b.tabIndex = y ? 0 : -1; if (y) { b.setAttribute('aria-current', 'true'); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); if (foco) b.focus(); } else b.removeAttribute('aria-current'); }); ver(T.el); $('#tpf').innerHTML = fichaEl(T.el); dlg.querySelectorAll('[data-tpp]').forEach(b => { b.classList.toggle('on', b.dataset.tpp === T.pes); b.setAttribute('aria-selected', b.dataset.tpp === T.pes); }); $('#tpu').textContent = `Usar ${simb(T.el)} en el dibujo`; $('#tph').disabled = !EL[T.el]; };
  const pinta = () => { const [, cl, q] = ESQ[T.esq], t = sinT(bus.value.trim()); bs.forEach(b => { const e = EL[b.dataset.el]; b.style.background = e ? colEl(e) : '#fff'; b.classList.toggle('ap', t ? !halla(t).includes(b.dataset.el) : fijo != null && (!e || q(e) !== fijo)); }); $('#tpn').innerHTML = cl.map(([n, c], i) => `<button data-cl="${i}" aria-pressed="${fijo === i}"><i style="background:${c}"></i>${n}</button>`).join(''); };
  const halla = t => { if (/^\d+$/.test(t)) return SIM[t - 1] ? [SIM[t - 1]] : []; const ex = [...SIM, 'D', 'T'].filter(s => s.toLowerCase() === t), n = [...SIM, 'D', 'T'].filter(s => { const x = sinT(nomEl(s)); return x.startsWith(t) || (s === 'W' && 'tungsteno'.startsWith(t)); }); return [...new Set([...ex, ...n])]; };
  const usarEl = () => { const el = T.el; dlg.close(); usar({ t: 'el', el }); todo(); };
  bs.forEach(b => { b.onclick = () => { T.el = b.dataset.el; marca(true); }; b.ondblclick = usarEl; b.onmouseenter = () => ver(b.dataset.el); });
  m.onmouseleave = () => ver(T.el);
  m.onkeydown = ev => { const d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[ev.key]; if (ev.key === 'Enter' && ev.target.dataset.el) { ev.preventDefault(); T.el = ev.target.dataset.el; return usarEl(); } if (!d) return; ev.preventDefault(); const p = b => [parseInt(b.style.gridRowStart), parseInt(b.style.gridColumnStart)]; let [f, c] = p(bs.find(b => b.dataset.el === T.el)); for (let k = 0; k < 18; k++) { f += d[0]; c += d[1]; const b = bs.find(x => { const q = p(x); return q[0] === f && q[1] === c; }); if (b) { T.el = b.dataset.el; return marca(true); } } };
  bus.oninput = () => { fijo = null; const t = sinT(bus.value.trim()), h = t ? halla(t) : []; if (h[0]) { T.el = h[0]; marca(); } pinta(); };
  bus.onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); if (bus.value.trim() && halla(sinT(bus.value.trim())).length) usarEl(); } };
  $('#tpc').onchange = ev => { T.esq = ev.target.value; fijo = null; try { localStorage.setItem('quimalia-tabla', JSON.stringify({ esq: T.esq })); } catch { } pinta(); ver(T.el); };
  $('#tpn').onclick = ev => { const b = ev.target.closest('[data-cl]'); if (!b) return; bus.value = ''; fijo = fijo === +b.dataset.cl ? null : +b.dataset.cl; const i = b.dataset.cl; pinta(); $(`#tpn [data-cl="${i}"]`).focus(); };
  dlg.querySelectorAll('[data-tpp]').forEach(b => b.onclick = () => { T.pes = b.dataset.tpp; marca(); });
  $('#tpx').onclick = () => dlg.close(); $('#tpu').onclick = usarEl; $('#tph').onclick = () => { dlg.close(); fichaHoja(EL[T.el]); }; $('#tpi').onclick = async () => { bajar(await tablaPNG(), 'Tabla periódica.png'); $('#tpi').textContent = 'Imagen guardada en Descargas'; };
  pinta(); marca(true);
}
function fichaHoja(e) { // recuadro con los datos, como objetos normales de la hoja
  const p = P(), an = 250, al = 92, oc = claves(p).filter(k => k[0] !== 'b').map(k => caja(p, k, 9)); let x = 50, y = 50, ok = false;
  for (y = 50; y + al < H() - 30 && !ok; y += 20) for (x = 50; x + an < W() - 30; x += 20) if (!oc.some(c => c[0] < x + an + 10 && c[2] > x - 10 && c[1] < y + al + 10 && c[3] > y - 10)) { ok = true; break; }
  if (ok) y -= 20; else { x = 50; y = 50; }
  const n = [nid(), nid(), nid()]; p.o[n[0]] = { t: 'rect', x1: x, y1: y, x2: x + an, y2: y + al }; p.o[n[1]] = { t: 'text', s: e.s, size: 28, b: 1, x: x + 12, y: y + 26 };
  p.o[n[2]] = { t: 'text', s: `${e.n}\nZ = ${e.z}     Masa = ${masaTxt(e)}\n${e.conf}\nE.O.: ${oxTxt(e)}`, size: 12, chem: 1, x: x + 66, y: y + 12 };
  usar({ t: 'sel' }); sel = new Set(n.map(i => 'o' + i)); hecho(); avisar('Ficha de ' + nomEl(e.s) + ' puesta en la hoja');
}
function tablaSVG(k = T.esq) {
  const c = 62, x0 = 34, y0 = 70, w = x0 + 18 * c + 20, h = y0 + 9 * c + 42, t = (x, y, z, s, o = '') => `<text x="${x}" y="${y}" font-size="${z}" ${o}>${esc(s)}</text>`, md = 'text-anchor="middle"'; let s = `<rect width="${w}" height="${h}" fill="#fff"/>` + t(x0, 34, 24, 'Tabla periódica de los elementos', 'font-weight="bold"') + t(w - 20, 34, 12, 'Quimalia · Nyxel Studio', 'text-anchor="end" fill="#545b74"');
  const py = f => y0 + (f > 8 ? (f - 2) * c + 22 : (f - 1) * c); for (let i = 0; i < 18; i++) s += t(x0 + i * c + c / 2, y0 - 6, 12, i + 1, md + ' fill="#545b74"'); for (let i = 1; i < 8; i++) s += t(x0 - 12, py(i) + c / 2 + 4, 12, i, md + ' fill="#545b74"');
  for (const e of Object.values(EL)) { const x = x0 + (e.c - 1) * c, y = py(e.f); s += `<rect x="${x + 1}" y="${y + 1}" width="${c - 2}" height="${c - 2}" rx="4" fill="${colEl(e, k)}" stroke="#9aa1bd" stroke-width=".7"/>` + t(x + 6, y + 14, 10, e.z) + t(x + c / 2, y + 32, 19, e.s, md + ' font-weight="bold"') + t(x + c / 2, y + 44, 8.5, e.n, md) + t(x + c / 2, y + 55, 8.5, e.rad && !e.iso.length ? `[${e.m}]` : dec(+(+e.m + 1e-9).toFixed(3)), md); }
  for (const [f, a, b] of [[6, 57, 71], [7, 89, 103]]) s += t(x0 + 2.5 * c, py(f) + c / 2 + 4, 11, `${a}-${b}`, md + ' fill="#545b74"');
  ESQ[k][1].forEach(([n, q], i) => { const x = x0 + 2 * c + 20 + (i % 3) * 200, y = y0 + 22 + (i / 3 | 0) * 26; s += `<rect x="${x}" y="${y - 12}" width="16" height="16" rx="3" fill="${q}" stroke="#9aa1bd" stroke-width=".7"/>` + t(x + 23, y + 1, 13, n); });
  return { w, h, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial, Helvetica, sans-serif" fill="#151a30">${s}</svg>` };
}
async function tablaPNG() { const { svg, w, h } = tablaSVG(), im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await im.decode(); const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return new Promise(r => c.toBlob(r, 'image/png')); }
function totalHoja(hay) { // moléculas, fórmula y masa de toda la hoja en la barra de estado
  const p = P(), ids = Object.keys(p.a).filter(i => visible(p.a[i])); let t = '';
  if (ids.length && !hay) { const f = formulaDe(p, ids); let n = 0; const v = new Set(ids); while (v.size) { n++; componente(p, [v.values().next().value]).forEach(i => v.delete(String(i))); } t = `${n} ${n > 1 ? 'moléculas' : 'molécula'}` + (f ? ` · ${f.txt.replace(/[\^{}]/g, '')} · ${kg(f.masa)} g/mol` : ''); }
  $('#ftot').textContent = t;
}
