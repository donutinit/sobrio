# sobrio

Extensión MV3 para Firefox, LibreWolf y Chrome. El switcher busca solo marcadores y motores de búsqueda, no pestañas ni historial.

## Código y límites

- JavaScript plano, sin build, `package.json` ni dependencias de npm. Los scripts de contenido y las páginas no usan `import`; la lógica pura no toca `chrome.*` al cargar.
- Lee los ajustes con `mergeSettings` y usa `sobrio.send` para mensajes desde los scripts de contenido. Consulta la [arquitectura](docs/arquitectura.md) para cambios de almacenamiento, tema o switcher.
- Atajos y controles de medios solo responden a eventos `isTrusted`. Mantén los límites de `guard.js` para descargas: HTTP(S), sin cookies, CSS o imágenes, máximo 5 MB y redirección solo a un host HTTPS público.
- No edites a mano los archivos generados: el proxy, fuentes ni iconos.
- Parcha Dark Reader sin preguntar cuando el cambio lo haga funcionar mejor o con menos trabajo: ya está autorizado. Sigue el procedimiento de la arquitectura, mide el resultado y verifica el original.
- Respeta [la marca](docs/brand/README.md) y los colores del tema. No reutilices valores que una página pueda controlar dentro de la interfaz de la extensión.

## Pruebas y publicación

- Corre `node --test`. Si cambias lo que corre en páginas, mide CPU y latencia contra la versión anterior en Firefox y Chromium. Usa `loadlag.py` para cambios a Dark Reader y `keylag.py` para la apertura del switcher.
- Consulta la [guía de desarrollo](docs/desarrollo.md) para pruebas de navegador, regresiones y publicación.
- `_locales/en` es la fuente. Conserva claves, placeholders y `$TOKENS$` en todos los idiomas; si cambia el README en inglés, actualiza los traducidos según la guía.
- Cada push a `main` lleva versión nueva: sube `manifest.json`, valida contra AMO y empuja el tag, que envía el XPI a AMO. Sigue «Publicar» en la guía de desarrollo.
- Commits cortos en inglés, en minúsculas y sin trailers.
