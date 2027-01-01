#!/bin/sh
# Lie index.html à la version exacte de app.js.
cd "$(dirname "$0")" && v=$(sha256sum app.js | cut -c1-10) && sed -i "s/src=\"app\.js[^\"]*\"/src=\"app.js?v=$v\"/" index.html && echo "$v"
