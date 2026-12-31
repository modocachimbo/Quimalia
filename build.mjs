import fs from 'node:fs';
const here = new URL('./', import.meta.url).pathname, r = f => fs.readFileSync(here + 'src/' + f, 'utf8');
let ocl = fs.readFileSync(here + 'terceros/openchemlib.js', 'utf8'); const lic = fs.readFileSync(here + 'terceros/LICENSE-openchemlib', 'utf8').replace(/\*\//g, '');
const m = ocl.match(/export\{[^}]*?(\w+) as default[^}]*\};?/); if (!m) throw new Error('export no encontrado');
ocl = ocl.replace(m[0], () => `globalThis.__OCL=${m[1]};`);
const svg = f => 'data:image/svg+xml;base64,' + fs.readFileSync(here + f).toString('base64');
const b64 = f => fs.readFileSync(here + f).toString('base64'), licencias = 'KETCHER\n' + fs.readFileSync(here + 'terceros/NOTICE-ketcher', 'utf8') + '\n' + fs.readFileSync(here + 'terceros/LICENSE-ketcher', 'utf8') + '\n\nOPENCHEMLIB JS\n' + lic + '\n\nMENDELEEV (datos de los elementos)\n' + fs.readFileSync(here + 'terceros/LICENSE-mendeleev', 'utf8');
const js = `/* OpenChemLib JS\n${lic}*/\n{${ocl}\n}\nconst OCL=globalThis.__OCL;\nconst LOGO=${JSON.stringify(svg('recursos/quimalia-horizontal.svg'))};\nconst LICENCIAS=${JSON.stringify(licencias)};\n${r('banco.js')}\n${r('app.js')}\n${r('elementos.js')}\n${r('iconos.js')}\n${r('figuras.js')}\n${r('espacio.js')}\n${r('tabla.js')}\n${r('plantillas.js')}\n${r('atomos.js')}\n${r('posicion.js')}\n${r('estructura.js')}\n${r('dibujo.js')}\n${r('informe.js')}\n${r('ui.js')}`;
if (/<\/script/i.test(js)) throw new Error('</script en js');
fs.writeFileSync(here + 'programa.html', r('base.html').replace('/*CSS*/', () => r('estilo.css')).replace('/*INTER*/', () => 'data:font/woff2;base64,' + b64('recursos/inter.woff2')).replace('/*BARRA*/', () => svg('recursos/barra.svg')).replace('/*ICONO*/', () => svg('recursos/quimalia-icono-pestana.svg')).replace('/*NYXEL*/', () => 'data:image/png;base64,' + b64('recursos/nyxel.png')).replace('/*R3D*/', () => b64('terceros/ocl3d.json.gz')).replace('/*KJS*/', () => b64('terceros/k.js.gz')).replace('/*KCSS*/', () => b64('terceros/k.css.gz')).replace('/*JS*/', () => js));
// portada de la página web
fs.writeFileSync(here + 'index.html', r('inicio.html').replaceAll('/*LOGO*/', () => svg('recursos/quimalia-horizontal.svg')).replaceAll('/*NYXEL*/', () => 'data:image/png;base64,' + b64('recursos/nyxel.png')).replace('/*ICONO*/', () => svg('recursos/quimalia-icono-pestana.svg')).replace('/*ILU*/', () => r('ilustracion.svg')));
