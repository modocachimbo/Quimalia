# Editar en Word con doble clic (pendiente)

Objetivo: que la molécula pegada en Word abra Quimalia con doble clic, como ChemSketch. Solo es posible con el programa instalado en Windows; una página web no puede registrarse ante Word.

## Ya está listo en la app
- `quimalia.sacar()` devuelve lo elegido (o la hoja) como `{ app, v, w, h, svg, doc }`. `doc` es editable y `svg` es la vista.
- `quimalia.abrir(objeto)` lo vuelve a abrir, revisando los datos con `sanear`.
- Prueba: `pruebas/archivos.cjs`.

## Programa de Windows: avanzado, en pausa (Yaritza lo quiere al final)
Está en `windows/`: `quimalia.cpp` (ventana WebView2 y servidor OLE), `prueba.cpp` (hace de Word), `instalador.nsi`, `armar.sh`.
- Compila con MinGW. En Wine, con `QUIMALIA_PRUEBA=1` (sin ventana) y el CLSID puesto en HKLM, `prueba.exe` crea el objeto, lo abre, lo edita y lo guarda.
- En Wine con `EMF=1` falla: la imagen EMF queda en blanco; con CF_METAFILEPICT pasa.
- Nunca se probó en Windows, ni la ventana WebView2, ni Word.

Falta:
1. En la página, el modo programa: con `window.chrome.webview`, mandar `listo`, `objeto`, `cerrar`, `copiar` y `titulo`, y recibir `abrir`, `archivo` y `pide` (formato en `Mol::deMensaje`). Con `#obj` no tocar la hoja guardada en `quimitrazo`.
2. Que «Pasar a Word» ponga las moléculas como objeto (archivo compuesto con los flujos `Quimalia`, `QuimaliaImagen` y `QuimaliaMedida`).
3. Probar el instalador y Word de 32 y 64 bits: pegar, editar, guardar, reabrir, imprimir, y en una PC sin Quimalia (debe verse la imagen).
