# Quimalia

Editor de estructuras químicas y hojas de ejercicios. Desarrollado por Nyxel Studio.

Funciona sin internet: abre `programa.html` con doble clic en Chrome o Edge. Las hojas se guardan en la computadora de cada persona.

## Carpetas

- `index.html` e `inicio/`: portada de la página web.
- `programa.html`: el programa armado, en un solo archivo.
- `src/`: código propio (pantallas, dibujo, ejercicios y banco de moléculas).
- `logo/`: logo en SVG y PNG.
- `recursos/`: imágenes y letra que usa el programa.
- `terceros/`: librerías incluidas y sus licencias.
- `herramientas/`: guiones con los que se generaron el logo y el bloque de Ketcher.
- `pruebas/`: pruebas en Chrome (necesitan `playwright`).

## Cambiar el programa

Edita los archivos de `src/` y ejecuta `node build.mjs`. Eso vuelve a crear `programa.html` y la portada `index.html`.

## Software incluido

Ketcher (EPAM Systems, Apache 2.0), OpenChemLib JS (BSD de 3 cláusulas), la letra Inter (SIL OFL 1.1) y los datos de los elementos de mendeleev (MIT; se generan con `herramientas/elementos.py`).
