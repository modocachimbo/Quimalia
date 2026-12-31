# Compila el bloque Ketcher incrustado (desde el repositorio epam/ketcher ya compilado con KETCHER_MULTI_LANGUAGE_BUILD=true)
# Antes: en packages/ketcher-standalone/dist/jsNoRender/main.js el worker pasa de "module" a clásico, porque los módulos blob no cargan en file://
set -e; OUT=${1:-.}
NODE_ENV=production npx esbuild kt-embed/e.jsx --bundle --minify --format=iife --jsx=automatic --tsconfig-raw='{}' --legal-comments=none --define:process.env.NODE_ENV='"production"' --define:global=globalThis --loader:.svg=dataurl --loader:.woff=dataurl --loader:.woff2=dataurl --loader:.ttf=dataurl --loader:.png=dataurl --outfile=kt-embed/out/k.js --log-level=error
for f in js css; do gzip -9 -c kt-embed/out/k.$f > $OUT/k.$f.gz; done
