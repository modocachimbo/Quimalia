# Genera src/elementos.js con los datos de la librería mendeleev (pip install mendeleev==1.4.0).
import json, re, sys, warnings
warnings.filterwarnings('ignore')
from mendeleev import element
N = '''Hidrógeno Helio Litio Berilio Boro Carbono Nitrógeno Oxígeno Flúor Neón Sodio Magnesio Aluminio Silicio Fósforo Azufre Cloro Argón Potasio Calcio Escandio Titanio Vanadio Cromo Manganeso Hierro Cobalto Níquel Cobre Zinc Galio Germanio Arsénico Selenio Bromo Kriptón Rubidio Estroncio Itrio Circonio Niobio Molibdeno Tecnecio Rutenio Rodio Paladio Plata Cadmio Indio Estaño Antimonio Telurio Yodo Xenón Cesio Bario Lantano Cerio Praseodimio Neodimio Prometio Samario Europio Gadolinio Terbio Disprosio Holmio Erbio Tulio Iterbio Lutecio Hafnio Tantalio Wolframio Renio Osmio Iridio Platino Oro Mercurio Talio Plomo Bismuto Polonio Astato Radón Francio Radio Actinio Torio Protactinio Uranio Neptunio Plutonio Americio Curio Berkelio Californio Einsteinio Fermio Mendelevio Nobelio Lawrencio Rutherfordio Dubnio Seaborgio Bohrio Hasio Meitnerio Darmstatio Roentgenio Copernicio Nihonio Flerovio Moscovio Livermorio Teneso Oganesón'''.split()
F = {'Alkali metals': 0, 'Alkaline earth metals': 1, 'Transition metals': 2, 'Poor metals': 3, 'Metalloids': 4, 'Nonmetals': 5, 'Halogens': 6, 'Noble gases': 7, 'Lanthanides': 8, 'Actinides': 9}
# Ajustes a mano: estados de oxidación de uso escolar, año, y fases de los alótropos comunes (kelvin)
OX = {'O': [-1, -2], 'Cr': [2, 3, 6], 'Mn': [2, 3, 4, 6, 7], 'Ni': [2, 3], 'Cu': [1, 2], 'Au': [1, 3], 'Re': [4, 7], 'Os': [4, 8], 'Kr': [], 'Sn': [2, 4], 'Ge': [2, 4], 'No': [2, 3]}
AN = {'Nd': 1885, 'Nh': 2004}
PT = {'S': (388.36, 717.76), 'Se': (493.95, 958.15), 'Sn': (505.08, 2859.15), 'C': (None, None), 'As': (None, None)}
# Afinidad electrónica (kJ/mol): 0 si no forma un anión estable; null donde el valor es dudoso (lantánidos, actínidos y período 7)
AF = {'At': 233.1, 'Po': 136, 'Hf': 17.2, 'Re': 5.8, 'Tl': 30.9, 'Ti': 7.3}
def afin(e):
    z = e.atomic_number
    if z >= 87 or 57 <= z <= 71: return None
    v = AF.get(e.symbol, (e.electron_affinity or 0) * 96.485)
    return round(max(v, 0), 1)
sup = []
def r(v, d): return None if v is None else round(float(v), d)
for z in range(1, 119):
    e = element(z); s = e.symbol
    ox = OX.get(s) if s in OX else sorted({o.oxidation_state for o in e._oxidation_states if o.category == 'main'}, key=lambda v: (v < 0, abs(v)))
    sh = {}
    for (n, l), c in e.ec.conf.items(): sh[n] = sh.get(n, 0) + c
    assert sum(sh.values()) == z
    pt = PT.get(s) or next(((p.melting_point, p.boiling_point) for p in e.phase_transitions), (None, None))
    c = lambda k: None if k is None else round(k - 273.15, 1)
    fam = 9 if s == 'Lr' else 8 if s == 'Lu' else 3 if s == 'Po' else F[e.series]
    iso = [[i.mass_number, round(i.abundance, 4)] for i in e.isotopes if i.abundance]
    m = e.atomic_weight
    masa = str(round(m)) if e.is_radioactive and not iso else {'H': '1.008'}.get(s, repr(m))
    sup.append([N[z-1], masa, ox, r(e.en_pauling, 2), re.sub(r'(\d[spdf])(\d*)(?= |$)', lambda t: t[1] + '^' + (t[2] or '1'), e.econf), [sh[k] for k in sorted(sh)], c(pt[0]), c(pt[1]), float('%.4g' % e.density) if z < 100 and e.density else None, r(e.ionenergies.get(1), 2), AN.get(s, e.discovery_year), fam, int(bool(e.is_radioactive)), iso, round(e.covalent_radius_pyykko), afin(e)])
out = '// Generado por herramientas/elementos.py. Datos: librería mendeleev 1.4.0 (licencia MIT). No editar a mano.\n// nombre, masa, estados de oxidación, electronegatividad, configuración, capas, fusión °C, ebullición °C, densidad g/cm³, ionización eV, año, familia, radiactivo, isótopos [A, %], radio covalente pm, afinidad electrónica kJ/mol\nconst ELEM = [\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in sup) + '\n];\n'
open(sys.argv[1], 'w').write(out)
