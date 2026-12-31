# Editar en Word con doble clic (pendiente)

Objetivo: que la molécula pegada en Word abra Quimalia con doble clic, como ChemSketch. Solo es posible con el programa instalado en Windows; una página web no puede registrarse ante Word.

## Ya está listo en la app
- `quimalia.sacar()` devuelve lo elegido (o la hoja) como `{ app, v, w, h, svg, doc }`. `doc` es editable y `svg` es la vista.
- `quimalia.abrir(objeto)` lo vuelve a abrir, revisando los datos con `sanear`.
- Prueba: `pruebas/archivos.cjs`.

## Falta, en el programa de Windows
1. Ventana con WebView2 que carga `programa.html` y habla con el puente de arriba.
2. Servidor OLE local (proceso aparte): `IOleObject`, `IDataObject`, `IPersistStorage` y una fábrica de clases.
3. Copiar: poner en el portapapeles los formatos `Embed Source` y `Object Descriptor`, más un EMF hecho a partir del `svg` y un PNG de respaldo.
4. Doble clic: Word llama a `IOleObject::DoVerb`; se lee el JSON guardado, se llama a `quimalia.abrir` y, al cerrar, se devuelve `quimalia.sacar()` con `OnSave` y `OnClose`.
5. Instalador: registrar CLSID y ProgID (`Quimalia.Molecula.1`) en `HKCU\\Software\\Classes`, sin pedir administrador.
6. Probar en Word de 32 y 64 bits: pegar, editar, guardar, reabrir, imprimir, y en una PC sin Quimalia (debe verse la imagen).
