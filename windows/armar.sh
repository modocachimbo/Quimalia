#!/bin/bash
# Arma Quimalia.exe y su instalador en Linux: apt install mingw-w64 nsis wine; WebView2 sale de api.nuget.org (microsoft.web.webview2)
# Uso: windows/armar.sh <carpeta del paquete WebView2 descomprimido> <carpeta de salida>
set -e; cd "$(dirname "$0")"; W=$1; S=$2; mkdir -p "$S/inc"; echo '#include <eventtoken.h>' > "$S/inc/EventToken.h"; cp "$W/build/native/include/WebView2.h" "$S/inc/"; cp "$W/build/native/x64/WebView2Loader.dll" "$W/LICENSE.txt" ../programa.html "$S/"
x86_64-w64-mingw32-windres quimalia.rc -O coff -o "$S/r.o"
x86_64-w64-mingw32-g++ -std=c++17 -O2 -s -municode -mwindows -static -fno-exceptions -I"$S/inc" quimalia.cpp "$S/r.o" -o "$S/quimalia.exe" -lole32 -loleaut32 -luuid -lgdiplus -lshlwapi -lshell32 -lgdi32
x86_64-w64-mingw32-g++ -std=c++17 -O1 -s -static prueba.cpp -o "$S/prueba.exe" -lole32 -luuid -lgdi32
makensis -V2 -INPUTCHARSET UTF8 -DARMADO="$S" -DSALIDA="$S/Instalar-Quimalia.exe" instalador.nsi
