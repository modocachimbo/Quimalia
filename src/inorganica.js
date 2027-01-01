// ===== Ejercicios de química inorgánica: nombrar, formular y balancear =====
// Las reacciones van sin balancear: los coeficientes los calcula balancea(). Por nivel.
const REAC = [
  'H2+O2=H2O;N2+H2=NH3;Na+Cl2=NaCl;Mg+O2=MgO;Al+O2=Al2O3;K+Cl2=KCl;Ca+O2=CaO;Na+O2=Na2O;Fe+Cl2=FeCl3;H2+Cl2=HCl;C+O2=CO;SO2+O2=SO3;KClO3=KCl+O2;H2O2=H2O+O2;HgO=Hg+O2;Na+H2O=NaOH+H2;Zn+HCl=ZnCl2+H2;Mg+HCl=MgCl2+H2;CO+O2=CO2;CH4+O2=CO2+H2O;Al+Cl2=AlCl3;Na2O+H2O=NaOH;P+O2=P2O5;Li+N2=Li3N;Cu+O2=CuO;NaHCO3=Na2CO3+CO2+H2O;NO+O2=NO2;Ca+H2O=Ca(OH)2+H2;HCl+Ca(OH)2=CaCl2+H2O;Ag2O=Ag+O2;NaBr+Cl2=NaCl+Br2',
  'Fe2O3+CO=Fe+CO2;C3H8+O2=CO2+H2O;Al+HCl=AlCl3+H2;Al+H2SO4=Al2(SO4)3+H2;Fe+O2=Fe2O3;Fe+H2O=Fe3O4+H2;NaOH+H2SO4=Na2SO4+H2O;Ca(OH)2+H3PO4=Ca3(PO4)2+H2O;Al(OH)3+HCl=AlCl3+H2O;Fe(OH)3+H2SO4=Fe2(SO4)3+H2O;NH3+O2=NO+H2O;C2H5OH+O2=CO2+H2O;C4H10+O2=CO2+H2O;FeS+O2=Fe2O3+SO2;Pb(NO3)2+KI=PbI2+KNO3;AgNO3+BaCl2=AgCl+Ba(NO3)2;Na2CO3+HCl=NaCl+CO2+H2O;CaCO3+HCl=CaCl2+CO2+H2O;P2O5+H2O=H3PO4;Al2O3+H2SO4=Al2(SO4)3+H2O;SiO2+C=SiC+CO;MnO2+HCl=MnCl2+Cl2+H2O;C6H12O6+O2=CO2+H2O;Fe2O3+H2=Fe+H2O;Al+Fe2O3=Al2O3+Fe;KOH+H3PO4=K3PO4+H2O;FeCl3+NaOH=Fe(OH)3+NaCl;Pb(NO3)2=PbO+NO2+O2;CaC2+H2O=C2H2+Ca(OH)2;NH3+H2SO4=(NH4)2SO4',
  'KMnO4+HCl=KCl+MnCl2+Cl2+H2O;Cu+HNO3=Cu(NO3)2+NO+H2O;Cu+HNO3=Cu(NO3)2+NO2+H2O;K2Cr2O7+HCl=KCl+CrCl3+Cl2+H2O;Zn+HNO3=Zn(NO3)2+NH4NO3+H2O;P+HNO3+H2O=H3PO4+NO;I2+HNO3=HIO3+NO2+H2O;FeS2+O2=Fe2O3+SO2;FeSO4+KMnO4+H2SO4=Fe2(SO4)3+MnSO4+K2SO4+H2O;Cl2+KOH=KCl+KClO3+H2O;Ag+HNO3=AgNO3+NO+H2O;As2S3+HNO3+H2O=H3AsO4+H2SO4+NO;MnO2+KOH+O2=K2MnO4+H2O;H2S+HNO3=S+NO+H2O;K2Cr2O7+H2S+HCl=KCl+CrCl3+S+H2O;Cr2O3+KNO3+KOH=K2CrO4+KNO2+H2O;HNO3+S=H2SO4+NO2+H2O;C+HNO3=CO2+NO2+H2O;KI+H2SO4=K2SO4+I2+H2S+H2O;SnCl2+HCl+HNO3=SnCl4+NO+H2O;Bi2O3+NaClO+NaOH=NaBiO3+NaCl+H2O;K2Cr2O7+FeSO4+H2SO4=Fe2(SO4)3+Cr2(SO4)3+K2SO4+H2O;KMnO4+Na2SO3+H2O=MnO2+Na2SO4+KOH;Ca3(PO4)2+SiO2+C=CaSiO3+P+CO'
].map(t => t.split(';').map(r => r.split('=').map(l => l.split('+'))));
function partesF(f, k = 1, r = {}) { // Ca3(PO4)2 y CuSO4·5H2O -> cuántos átomos hay de cada elemento
  const u = f.split('·'); if (u.length > 1) { u.forEach(x => { const m = x.match(/^(\d*)(.*)$/); partesF(m[2], k * (+m[1] || 1), r); }); return r; }
  for (const [, g, ng, e, n] of f.matchAll(/\(([^()]*)\)(\d*)|([A-Z][a-z]?)(\d*)/g)) if (g) partesF(g, k * (+ng || 1), r); else r[e] = (r[e] || 0) + k * (+n || 1); return r;
}
const planoF = f => ({ f: { txt: Object.entries(partesF(f)).map(([e, n]) => e + n).join('') } }), masaTx = f => Object.entries(partesF(f)).reduce((s, [e, n]) => s + EL[e].m * n, 0), coefR = R => balancea(R.map(l => l.map(planoF)));

const FACIL = { ac: ['HF', 'HCl', 'HBr', 'HI', 'H2S', 'H2SO4', 'H2SO3', 'HNO3', 'HNO2', 'H2CO3', 'H3PO4'], oa: ['CO2', 'SO2', 'SO3', 'N2O3', 'N2O5', 'P2O5', 'CO', 'SiO2'] }, RARA = /sal (ácida|básica|doble|hidratada)|óxido doble/, SISN = /\([IVX]+\)|^(di|tri|pent)óxido|^(tri|tetra)hidruro|^(fosfina|arsina|estibina)/;
function ejerInorg(n) { // compuestos al azar, repartidos entre las funciones marcadas
  const bolsa = EJ.gi.map(k => { const fam = INF.find(x => x[0] === k)[2]; return baraja(ION.find(g => g[0] === fam)[1].filter(r => { const a = r.alt || ''; if (r.f === 'H2O') return false; if (EJ.niv === 2) return true; if (RARA.test(a) || /^(H2S2O|H4P|HPO3|HBO2|H2Cr2)|^B2H6|^LiAlH4/.test(r.f)) return false; return EJ.niv ? true : FACIL[k] ? FACIL[k].includes(r.f) : !/\([IVX]+\)/.test(a) && !/^(Sb|As|Si|BH)/.test(r.f); })).map(r => ({ k, r })); });
  const l = []; for (let i = 0; l.length < n && bolsa.some(b => b.length); i++) { const q = bolsa[i % bolsa.length].pop(); if (q) l.push(q); }
  return baraja(l).map(({ k, r }) => { const nom = r.nombre[0].toLowerCase() + r.nombre.slice(1), sis = SISN.test(r.alt || '') ? r.alt.split(',')[0] : ''; return { tx: 'in', fo: r.f, preg: sis && EJ.niv && az(2) ? sis : nom, nom: nom + (sis ? (/^[oó]/.test(sis) ? ' u ' : ' o ') + sis : ''), fun: funIn(k, r) }; });
}
const funIn = (k, r) => r.alt === 'óxido neutro' ? 'óxido neutro' : /^Peróxido/.test(r.nombre) ? 'peróxido' : k === 'ob' ? /doble/.test(r.alt || '') ? 'óxido doble' : ['Al2O3', 'ZnO', 'SnO', 'SnO2', 'PbO', 'PbO2', 'Cr2O3'].includes(r.f) ? 'óxido básico (anfótero)' : 'óxido básico' : k === 'oa' ? 'óxido ácido (anhídrido)' : k === 'hi' ? 'hidróxido (base)' : k === 'ac' ? /O/.test(r.f) ? 'ácido oxácido' : 'ácido hidrácido' : k === 'hr' ? 'hidruro' : RARA.test(r.alt || '') ? 'sal ' + r.alt.match(RARA)[1] : /O/.test(r.f) ? 'oxisal' : 'sal haloidea';
const ejerEcu = n => baraja(REAC[EJ.niv]).slice(0, n).map(R => ({ tx: 'ec', R, c: coefR(R) })).filter(e => e.c);

const anF = (s, t) => anchoT(tramos(s, 1), t), anEc = R => R.flat().reduce((s, f) => s + 26 + anF(f, 15), 0) + (R[0].length + R[1].length - 2) * 22 + 44 + 24;
function planTx(l, tipo, an, cols) {
  if (l[0].tx === 'ec') { cols = l.every(e => anEc(e.R) < an / 2 - 14) ? 2 : 1; return { cols, cw: an / cols, dh: 0, dt: 0, alto: 50 }; }
  let cw = an / cols; const s = e => tipo === 'grupo' ? e.fun : e.nom; if (tipo !== 'dibujar' && tipo !== 'formula' && l.some(e => lineasEj(s(e), cw - 24) > 2)) cw = an / (cols = Math.max(2, cols - 1));
  const lin = tipo === 'dibujar' ? Math.max(...l.map(e => lineasEj(e.preg, cw - 34))) : tipo === 'formula' ? 1 : Math.max(...l.map(e => lineasEj(s(e), cw - 24))); return { cols, cw, dh: 0, dt: (lin - 1) * 17, alto: 78 + (lin - 1) * 17 };
}
function celdaTx(p, tipo, e, k, x, y, cw, dt) {
  const T = o => p.o[nid()] = { t: 'text', size: 13, ...o }, lin = (x1, x2, yy) => p.o[nid()] = { t: 'line', x1, y1: yy, x2, y2: yy }; T({ s: String.fromCharCode(97 + k) + ')', x, y: y + 1, b: 1 });
  if (e.tx === 'ec') { let u = x + 24, j = 0; e.R.forEach((l, q) => { l.forEach((f, i) => { if (i) { T({ s: '+', x: u + 5, y, size: 15 }); u += 22; } const c = String(e.c[j++]); lin(u, u + 22, y + 20); T({ s: c, x: u + 11 - ancho(c, 14) / 2, y: y + 1, size: 14, sol: 1 }); T({ s: f, x: u + 26, y, size: 15, chem: 1 }); u += 26 + anF(f, 15); }); if (!q) { p.o[nid()] = { t: 'arrow', x1: u + 8, y1: y + 11, x2: u + 36, y2: y + 11 }; u += 44; } }); return; }
  if (tipo === 'dibujar') { T({ s: e.preg, x: x + 20, y: y + 1, w: cw - 34 }); lin(x + 4, x + cw - 16, y + 48 + dt); T({ s: e.fo, x: x + 6, y: y + 26 + dt, size: 15, chem: 1, sol: 1 }); return; }
  T({ s: e.fo, x: x + 22, y: y - 1, size: 16, chem: 1 }); lin(x + 4, x + cw - 16, y + 48 + dt); const s = tipo === 'formula' ? kg(masaTx(e.fo)) + ' g/mol' : tipo === 'grupo' ? e.fun : e.nom; T({ s, x: x + 6, y: y + 28 + dt - 17 * (lineasEj(s, cw - 24) - 1), w: cw - 22, sol: 1 });
}
