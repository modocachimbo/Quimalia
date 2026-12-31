// ===== Figuras propias: materiales de laboratorio =====
// n nombre, w y h tamaño, v contorno de vidrio, i interior (para el líquido), d detalles finos, m partes sólidas [trazo, tono]
const FIG = {
  vaso: { n: 'Vaso de precipitados', w: 70, h: 84, v: 'M2 3Q8 5 8 12V75Q8 82 15 82H57Q64 82 64 75V3Z', i: 'M8 8V75Q8 82 15 82H57Q64 82 64 75V8Z', d: 'M50 66H64M55 57H64M50 48H64M55 39H64M50 30H64' },
  erlenmeyer: { n: 'Matraz Erlenmeyer', w: 74, h: 94, v: 'M26 3H48M29 3V30L5 81Q1 91 12 91H62Q73 91 69 81L45 30V3', i: 'M29 5V30L5 81Q1 91 12 91H62Q73 91 69 81L45 30V5Z', d: 'M46 76H61M46 64H55M44 52H50' },
  balon: { n: 'Balón de fondo redondo', w: 74, h: 100, v: 'M26 3H48M29 3V34A32 32 0 1 0 45 34V3', i: 'M29 5V34A32 32 0 1 0 45 34V5Z', d: 'M15 58A24 24 0 0 1 24 45' },
  balonplano: { n: 'Balón de fondo plano', w: 74, h: 95, v: 'M26 3H48M29 3V34A32 32 0 0 0 19.800 92H54.200A32 32 0 0 0 45 34V3', i: 'M29 5V34A32 32 0 0 0 19.800 92H54.200A32 32 0 0 0 45 34V5Z', d: 'M15 58A24 24 0 0 1 24 45' },
  aforado: { n: 'Matraz aforado', w: 64, h: 132, v: 'M28 12V72.300A28 28 0 0 0 16 123H48A28 28 0 0 0 36 72.300V12', i: 'M28 14V72.300A28 28 0 0 0 16 123H48A28 28 0 0 0 36 72.300V14Z', d: 'M25 42H39', m: [['M27 12V9H25V3H39V9H37V12Z', 1]] },
  tubo: { n: 'Tubo de ensayo', w: 24, h: 92, v: 'M2 3H22M5 3V81A7 7 0 0 0 19 81V3', i: 'M5 5V81A7 7 0 0 0 19 81V5Z' },
  probeta: { n: 'Probeta graduada', w: 48, h: 128, v: 'M12 4Q16 6 16 11V112H34V3Z', i: 'M16 8V112H34V8Z', d: 'M26 100H34M29 92H34M26 84H34M29 76H34M26 68H34M29 60H34M26 52H34M29 44H34M26 36H34M29 28H34', m: [['M6 124Q4 124 4 121Q4 116 16 112H34Q46 116 46 121Q46 124 44 124Z', 1]] },
  bureta: { n: 'Bureta', w: 34, h: 184, v: 'M10 3H24M12 3V142L15 150V182H19V150L22 142V3', i: 'M12 5V142L15 150V181H19V150L22 142V5Z', d: 'M12 20H18M12 32H16M12 44H18M12 56H16M12 68H18M12 80H16M12 92H18M12 104H16M12 116H18M12 128H16', m: [['M12 154H22V163H12Z', 1], ['M22 156H31V161H22Z', 2]] },
  pipeta: { n: 'Pipeta graduada', w: 14, h: 150, v: 'M4 3V128L6 147H8L10 128V3Z', i: 'M4 5V128L6 147H8L10 128V5Z', d: 'M4 24H8M4 36H7M4 48H8M4 60H7M4 72H8M4 84H7M4 96H8M4 108H7' },
  embudo: { n: 'Embudo', w: 64, h: 80, v: 'M2 3H62L37 42V73L28 78V42Z', i: 'M5 7H59L37 42V73L28 78V42Z' },
  decantacion: { n: 'Embudo de decantación', w: 56, h: 138, v: 'M23 14V24C6 32 4 56 25 98V112L27 134H31L32 112V98C53 56 51 32 34 24V14', i: 'M23 24C6 32 4 56 25 98H32C53 56 51 32 34 24Z', m: [['M22 14V11L25 9Q23 3 28.500 3Q34 3 32 9L35 11V14Z', 1], ['M23 101H34V110H23Z', 1], ['M34 103H46V108H34Z', 2]] },
  kitasato: { n: 'Matraz Kitasato', w: 82, h: 94, v: 'M26 3H48M29 3V30L5 81Q1 91 12 91H62Q73 91 69 81L45 30V20H68V13H45V3', i: 'M29 30L5 81Q1 91 12 91H62Q73 91 69 81L45 30Z' },
  buchner: { n: 'Embudo Büchner', w: 62, h: 74, m: [['M3 4H59V32L37 46V70L26 66V46L3 32Z', 0]], d: 'M3 28H59M11 28V32M19 28V32M27 28V32M35 28V32M43 28V32M51 28V32' },
  liebig: { n: 'Refrigerante recto (Liebig)', w: 54, h: 160, v: 'M15 22Q15 18 23 18H31Q39 18 39 22V34H52V40H39V134Q39 138 31 138H23Q15 138 15 134V128H2V122H15Z', d: 'M23 3V157M31 3V157M20 3H34', i: 'M15 24V134Q15 138 23 138V18H31V138Q39 138 39 134V22Q39 18 31 18H23Q15 18 15 22Z' },
  termometro: { n: 'Termómetro', w: 14, h: 150, v: 'M4 8Q4 3 7 3Q10 3 10 8V134A6 6 0 1 1 4 134Z', d: 'M4 20H7M4 32H7M4 44H7M4 56H7M4 68H7M4 80H7M4 92H7M4 104H7', m: [['M6.300 70H7.700V136A3.300 3.300 0 1 1 6.300 136Z', 2]] },
  mortero: { n: 'Mortero y pilón', w: 86, h: 72, m: [['M46 34L66 5Q71 1 76 5Q79 10 75 14L56 36Z', 0], ['M4 30H80Q79 54 58 63L62 69H22L26 63Q5 54 4 30Z', 0]], d: 'M10 38H74' },
  crisol: { n: 'Crisol con tapa', w: 56, h: 56, m: [['M23 6H33V12H23Z', 0], ['M4 12H52V18H4Z', 0], ['M7 18H49L40 52H16Z', 0]] },
  mechero: { n: 'Mechero Bunsen', w: 66, h: 128, m: [['M28 50H40V104H28Z', 0], ['M25 84H43V94H25Z', 1], ['M10 122Q10 114 26 104H42Q58 114 58 122Q58 125 55 125H13Q10 125 10 122Z', 1], ['M43 107H64V112H49Z', 0]], x: '<path d="M34 3C22 22 23 36 30 49H38C45 36 46 22 34 3Z" fill="#60a5fa" stroke="#2563eb" stroke-width="1"/><path d="M34 24C28 34 29 42 32 49H36C39 42 40 34 34 24Z" fill="#dbeafe"/>' },
  soporte: { n: 'Soporte universal', w: 100, h: 200, m: [['M22 3H27V188H22Z', 1], ['M4 188H88V197H4Z', 1]] },
  tripode: { n: 'Trípode con rejilla', w: 92, h: 84, m: [['M8 8H84V13H8Z', 1], ['M18 13L8 81H12L23 13ZM69 13L80 81H84L74 13ZM44 13V74H48V13Z', 1], ['M4 3H88V8H4Z', 0]] },
  gradilla: { n: 'Gradilla con tubos', w: 136, h: 104, v: 'M22 4H38M24 4V78A6 6 0 0 0 36 78V4M50 4H66M52 4V78A6 6 0 0 0 64 78V4M78 4H94M80 4V78A6 6 0 0 0 92 78V4M106 4H122M108 4V78A6 6 0 0 0 120 78V4', i: 'M24 6V78A6 6 0 0 0 36 78V6ZM52 6V78A6 6 0 0 0 64 78V6ZM80 6V78A6 6 0 0 0 92 78V6ZM108 6V78A6 6 0 0 0 120 78V6Z', m: [['M4 28H132V36H4Z', 1], ['M4 86H132V95H4Z', 1], ['M8 36H13V86H8ZM123 36H128V86H123Z', 1], ['M4 95H18V101H4ZM118 95H132V101H118Z', 1]] },
  piseta: { n: 'Frasco lavador (piseta)', w: 70, h: 104, v: 'M14 42Q14 34 24 32V26H42V32Q52 34 52 42V94Q52 101 45 101H21Q14 101 14 94Z', i: 'M14 42Q14 34 24 32H42Q52 34 52 42V94Q52 101 45 101H21Q14 101 14 94Z', d: 'M33 26V94', m: [['M22 18H44V26H22Z', 2], ['M31 18V8Q31 4 36 4L66 16L64 19L37 9Q35 9 35 12V18Z', 1]] },
  gotero: { n: 'Gotero', w: 18, h: 92, v: 'M6 32V70L8 89H10L12 70V32Z', i: 'M6 34V70L8 89H10L12 70V34Z', m: [['M5 26V10Q5 3 9 3Q13 3 13 10V26Z', 2], ['M3 26H15V32H3Z', 1]] },
  petri: { n: 'Placa Petri', w: 96, h: 40, v: 'M3 14V28C3 40 93 40 93 28V14M93 14A45 11 0 1 1 3 14A45 11 0 1 1 93 14Z', d: 'M10 15A38 7.500 0 0 0 86 15' }
};
let _nq = 0;
function dibujaFig(k, { c = '#1e2550', liq = '', niv = .45 } = {}) { // dibujo en su tamaño natural
  const f = FIG[k], T = ['#fff', '#dfe4fb', '#aab4f2'], id = 'lq' + ++_nq; let s = '';
  const solidos = (f.m || []).map(([d, t]) => `<path d="${d}" fill="${T[t]}"/>`).join('');
  if (f.v) s += `<path d="${f.v}" fill="#f4f7ff" stroke="none"/>`;
  if (liq && f.i) { const y = f.h * (1 - niv); s += `<clipPath id="${id}"><path d="${f.i}"/></clipPath><g clip-path="url(#${id})" stroke="none"><rect y="${y}" width="${f.w}" height="${f.h}" fill="${liq}" opacity=".55"/><rect y="${y}" width="${f.w}" height="1.600" fill="${liq}"/></g>`; }
  if (f.v) s += `<path d="${f.v}" fill="none"/>`;
  return `<g stroke="${c}" stroke-width="1.500" stroke-linejoin="round" stroke-linecap="round">${s}${solidos}${f.d ? `<path d="${f.d}" fill="none" stroke-width="1"/>` : ''}${f.x || ''}</g>`;
}
