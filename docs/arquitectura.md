# Arquitectura de sobrio

Extensión MV3 para Firefox, LibreWolf y Chrome. Incluye estilos por sitio, modo oscuro con Dark Reader, marcadores y motores de búsqueda en el switcher, atajos, nueva pestaña y controles de medios. El [README](../README.md) explica el uso. Las especificaciones de [v0.1](superpowers/specs/2026-10-14-sobrio-design.md), [v0.2](superpowers/specs/2026-10-14-sobrio-v0.2-design.md) y [v0.3](superpowers/specs/2026-10-14-sobrio-v0.3-design.md) documentan el diseño de esas versiones.

## Lo que sobrio no es

- No busca en pestañas abiertas ni en el historial: el switcher es para bookmarks y motores.
  Diego lo descartó porque va en contra de la idea de la extensión.

## Marca

Blanco y negro, nada más (lo secundario es la misma tinta al 60 %, las líneas al 20 %).
Instrument Sans y DM Mono solo en la marca y las imágenes; las páginas de la extensión usan la
fuente del lector. El isotipo es un cuadrado con un punto final cuadrado en una retícula de 16:
los PNG salen de `tools/make-icons.py`, nunca a mano. Los íconos de interfaz están en `icons.js`
(la retícula de 16 del isotipo, trazo de 1 px en medios píxeles, rellenos en píxeles enteros,
`crispEdges`: nítidos a 16 px y sus múltiplos; nada redondo). Todo en `docs/brand/README.md`; las capturas del README
en `docs/screens`. Las imágenes que muestran una página sin sobrio se sacan con una extensión vacía
en `cdp.py`: sobrio también corre en `file://` en el Chromium de pruebas.

## Implementación

- Sin build, sin `package.json` y sin dependencias de npm. JS plano: content scripts y páginas no
  usan `import`.
- La lógica pura vive en `settings.js` (modelo, patrones, gancho de tema, velocidad, atajos,
  `cleanUrl`), `style.js` (el CSS por interruptores), `match.js` (switcher y motores), `stats.js`
  (peso de lo abierto), `clock.js` (fecha, hora, saludo y agujas), `guard.js` (descargas e
  inyección), `icons.js` (los íconos como datos) y la parte pura de `detector.js`. No tocan `chrome.*` al cargar, para
  que `node --test` los pruebe. Exportan en `globalThis.sobrio` y en `module.exports`.
- `settings` en `storage.local` se lee siempre con `mergeSettings`: cada campo inválido cae a su
  default. Los defaults son los que Diego pidió: los de v0.1, más precisión `normal`, Google
  primero y comandos en inglés (v0.3), y desde 0.3.2 todos los interruptores de estilo menos
  escala de grises y contorno de foco, y `focusPage`, y desde el 2026-11-24 los comandos `pz`
  (modo oscuro en el sitio), `px` (la hoja de estilo) y `pd` (pausa). Guardar en ajustes escribe el objeto
  entero, así que un default nuevo no le llega a quien ya guardó: hay que avisarlo. `stats` vive aparte en
  `storage.local` (`{[url]: {count, last, title}}`, máximo 2,000), igual que `ownDark`: los hosts
  que el detector vio con tema oscuro propio (máximo 500, el más reciente primero). `page.js` lo lee
  al arrancar y ahí no enciende Dark Reader; su negro provisional queda hasta la primera mirada,
  que lo confirma o enciende Dark Reader en el mismo turno. `seenLight` es lo contrario: los hosts
  que vio claros, con el esquema del sistema y la hora (`{[host]: {scheme, at}}`, máximo 500).
  Durante un día y con el mismo esquema, `page.js` no hace las miradas de la carga (en Wikipedia
  costaban medio segundo), salvo que la página diga que es oscura (clase o meta); un cambio de
  tema en vivo sí la tiene. `cssOff`, `darkOff` y
  `animOff` son listas de patrones; `animOff` sin guardar vale `DEFAULT_ANIM_OFF`
  (`['chatgpt.com']`). `excluded` es la lista de `pe`; sin guardar vale
  `DEFAULT_EXCLUDED` (`*.songsterr.com` y `*.vondiego.com`) y se lee siempre con `excludedList`. Las
  direcciones locales, con cualquier puerto, cuentan como excluidas mientras `exceptions.local` esté
  prendido, sin estar en la lista. En un sitio excluido, y en lo que muestra en
  iframes, sobrio no hace nada: `siteState` apaga el modo oscuro y la hoja de estilo, y `page.js` les da a los demás
  scripts los ajustes de `excludedSettings`: YouTube en sus defaults (por eso todos tienen que
  significar apagado), sin velocidad, sin pausa del autoplay y sin atajos propios; tampoco les pasa
  los enlaces magnet ni la tecla del switcher, así que cada tecla llega primero a la página. Quedan
  dos cosas: el switcher, que abre el atajo o el botón del navegador (sin él no se podría deshacer
  `pe`), y el bloqueo de sitios, que es otra regla. Para que no salga ni la tapa negra, el
  background registra `excluded.js` solo en esos sitios (`excludedScript`): corre en
  `document_start`, antes de que conteste `storage`, y como `light.js` puede correr antes o después
  de `page.js`. Un iframe de otro sitio dentro de una página excluida no lo recibe, porque los
  patrones del navegador miran la dirección del frame, y en Firefox puede salir negro un cuadro.
  `darkPause` es cuándo termina la pausa de `pd` (ms desde la época): mientras
  dura, `page.js` apaga Dark Reader y la hoja de estilo en todos los sitios y deja un timer para volver a prenderlos. `pd`
  solo son 3 minutos, `pd15` son 15 (de 1 a 999) y `pd` durante una pausa la termina. No va en el
  respaldo. `switcherKey` son las teclas del atajo del navegador que abre el switcher
  (`"Ctrl+Space"`, como las da `normalizeKeys`; `commandKeys` las convierte): el background las
  escribe al arrancar y cuando Firefox avisa que cambiaron, y tampoco va en el respaldo.
- Atajos, velocidad, aviso y pausa del autoplay solo actúan con eventos `isTrusted`: una página
  no debe poder disparar acciones de la extensión.
- `proxy.js`, `fonts/` y `fonts.css` no se editan: se regeneran con `tools/vendor-*.py`, que
  verifican el sha512 del registro (`proxy.js` es el `injectProxy` de `darkreader.js`;
  `vendor-darkreader.py --proxy-only` lo rehace). Al actualizar Dark Reader o cambiar su parche,
  repetir las pruebas de navegador de [regresiones conocidas](desarrollo.md#regresiones-conocidas).
- Dark Reader se parcha con libertad: desde el 2026-12-27 Diego autoriza de antemano todo cambio
  que lo haga funcionar mejor o con menos trabajo, y no hay que preguntarle. Si algo se arregla
  mejor dentro del motor, va en el parche y no en un rodeo desde fuera. Cada cambio se mide contra
  la versión anterior en Firefox y Chromium, y se comparan los colores.
- `darkreader.js` es el archivo de npm más `tools/darkreader.patch`, y nada más:
  `test/darkreader.test.js` deshace el parche y compara el sha256 con el de `docs/amo.md`, y
  `git apply -R tools/darkreader.patch` hace lo mismo a mano. Cada cambio del parche lleva un
  comentario `sobrio:`. Para cambiarlo: editar `darkreader.js`, sacar el archivo
  original con `vendor-darkreader.py <versión> --pristine RUTA` y rehacer el parche con
  `diff -u --label a/darkreader.js --label b/darkreader.js RUTA darkreader.js`. El archivo tiene
  fines de línea CRLF: al editarlo con Python hay que abrirlo con `newline=''`, o el parche pasa
  a ser el archivo entero. Si una versión nueva no encaja con el parche, `vendor-darkreader.py`
  se detiene y hay que portarlo a mano.
- El parche hace que Dark Reader recorra las hojas de una página en trozos (generadores que
  devuelven el hilo; `runSliced`), no de un jalón: primero las variables de todas las hojas
  (`collectAhead`), luego cada hoja (`renderSteps`, `modifySheetSteps`), igual que cuando lo
  hacía en una sola tarea, así que el CSS que genera es el mismo. El primer tramo dura hasta
  100 ms: ahí termina casi toda página, de un jalón como antes y sin costo; lo que pasa de eso
  sigue en trozos de 10 ms que van por delante de las tareas de la página (`scheduler.postTask`
  con `user-blocking`: solo se cuelan teclas y cuadros). Mientras trabaja, las hojas que genera
  quedan apagadas (`holdStyle`) y se encienden juntas al final. Las hojas que llegan mientras la
  página carga van igual (`addLateStyles`); con la página ya cargada, de un jalón como siempre,
  y una hoja ya oscurecida que se rehace reconstruye su CSS de un jalón y sin apagarse (partida
  se vería clara). `setRenderingListener` avisa cuándo la página se ve a medias. Además, una
  regla que declara cientos de variables (el `:root` de un tema) se reconstruía una vez por cada
  variable cuyo tipo se descubría: ahora una sola vez por tanda (`rebuildVarRule`), que es lo
  que más pesaba cuando las hojas llegan de una en una (2,236 reconstrucciones y 392 ms en un
  paso en GitHub). Y en su modo claro (`modifyLightModeHSL`) un gris toma del papel su croma, no
  su saturación HSL: un papel casi blanco como `#eef4ff` es 100 % de saturación, y un borde
  `#a2a9b1` salía azul vivo. El blanco sigue siendo el papel exacto. El modo oscuro no pasa por ahí.
- Mientras Dark Reader trabaja en trozos la página va tapada (`cover` en `page.js`, el mismo
  provisional de antes con el fondo y el texto que Dark Reader va a usar, con clase `darkreader`
  para que Dark Reader no lo tome por una hoja de la página): sin tapa se verían claras las hojas
  que faltan. Antes de que conteste `storage` la tapa es negra, salvo con un tema claro: ahí un
  parpadeo negro sobre papel sería peor que la página como es. Para saberlo en `document_start`,
  el background de Firefox registra `light.js` (`scripting.registerContentScripts`, persiste entre
  sesiones) mientras el gancho diga claro y lo quita cuando no; `light.js` y `page.js` pueden
  correr en cualquier orden. En papel tampoco se tapa un sitio de `ownDark`. Se quita cuando termina
  y, si trabajó en trozos y la página sigue cargando, cuando pasan 80 ms sin hojas nuevas
  (`settle`), para que sea una sola transición. El detector mide a media tapa (la quita, mide y la vuelve a poner en la
  misma tarea) y las miradas a imágenes esperan a que se quite (`afterRendering`).
- `darkreader.js` se carga en cada frame pero no corre hasta que hace falta: es un paquete UMD y
  `boot.js` le pone un `define` de AMD, así que entrega su código en vez de ejecutarlo.
  `page.js` lo corre (`sobrio.darkReader()`) la primera vez que el modo oscuro se enciende en el
  frame. Correrlo era la mitad del arranque de sobrio en cada frame (5 a 7 ms de 13) y muchos
  nunca lo usan: un sitio con tema oscuro propio, uno apagado, un frame sin área.
  `test/boot.test.js` avisa si una versión nueva deja de pasar por `define`.
- `page.js` lee `storage` una vez por frame: `speed.js` y `shortcuts.js` reciben los ajustes ya
  combinados con `sobrio.onSettings` (la nueva pestaña no tiene `page.js` y `shortcuts.js` los lee
  solo). En el frame de arriba deja además lo leído en `sobrio.stored`, que es de donde el
  switcher saca ajustes, tema y excepciones: abre dibujado sin preguntar nada.
- Los content scripts mandan mensajes con `sobrio.send`, nunca con
  `chrome.runtime.sendMessage`: `darkreader.js` parcha `sendMessage` y su versión no devuelve la
  respuesta. `boot.js` guarda la original antes.
- El background responde vacío a los mensajes que no conoce, porque Dark Reader le reenvía los
  suyos.
- Las descargas que pide Dark Reader pasan por `guard.js`: solo `http(s)`, sin cookies, solo
  `text/css` o `image/*`, máximo 5 MB y una redirección solo puede terminar en un host https
  público. No relajes esos candados: las URLs vienen de las páginas.
- Firefox solo deja abrir el popup de forma síncrona dentro del handler del atajo. Por eso
  `guard.canInject` decide antes de intentar inyectar.
- El switcher vive en un shadow root cerrado y está en cada página desde que empieza: `stats.js`,
  `match.js`, `icons.js`, `switcher-css.js` y `switcher.js` son un content script del frame de
  arriba (0.45 ms por página). Así `sobrio.toggleSwitcher` lo abre en la misma tarea de la tecla.
  En Firefox lo abre `shortcuts.js` en el `keydown` del atajo del navegador (`switcherKey`), y con
  `preventDefault` el navegador ya no corre el comando; en Chrome, y cuando el foco está en la
  barra de direcciones o en un iframe, lo abre el background con una llamada a `executeScript`
  con `injectImmediately`. A una pestaña de antes de instalar sobrio le manda los archivos
  (`pendingOpen`). La primera tecla del atajo (Ctrl) ya pide la lista (`warmSwitcher`), para que
  esté cuando llega la segunda. La lista y la memoria llegan del background en un mensaje, cada
  una como texto JSON; el background guarda el de los bookmarks en `storage.session`. `match.js`
  guarda por id los marcadores ya normalizados. Su CSS es un string. Sus colores son variables
  `--s-*`.
- El gancho de tema son variables `--sobrio-*` en `userContent.css` dentro de
  `@-moz-document url-prefix("moz-extension://")`. Solo el background de Firefox (y la página de
  ajustes) las lee; `storeThemeHook` escribe `theme` solo si cambió. En dot, la plantilla
  `theme/templates/librewolf/userContent.css` las genera. A Dark Reader, `--sobrio-text` le llega
  como el gris de su misma luz (`darkTheme`): Dark Reader le pone a todo texto gris de la página el
  tono y la saturación de ese color con menos luz, y el `#edf1ff` del tema travesti dejaba lila el
  texto de Wikipedia (`#b6c6ff`).
- `--sobrio-scheme: light` (dot lo saca de `theme mode`; sin él, lo decide la luz de
  `--sobrio-background`) pasa los sitios al papel: Dark Reader en su modo claro (`mode: 0`), que
  lleva cada luz de la página entre la tinta y el papel del tema sin invertir nada. Un sitio claro
  queda en papel y uno oscuro sigue oscuro (el detector lo deja en paz igual que en oscuro). El
  oscurecer y el invertir de `<img>` solo van en oscuro (`data-darkreader-scheme="dark"`). Las
  páginas de sobrio, el switcher y el aviso (`toast.js`, con `sobrio.theme`) toman los colores
  del tema y su `color-scheme`; en el switcher el velo es la tinta al 25 %. Sus CSS leen las
  `--sobrio-*` con `var()` desde el primer cuadro (en una página de la extensión están, y en
  Chrome caen a los valores de siempre): sin eso la nueva pestaña salía negra hasta que
  contestaba `storage`. El switcher de un sitio nunca las lee: la página las podría poner.
- Las páginas de sobrio y su switcher son cuadrados, salvo que el gancho diga `--sobrio-corners:
  round` con un radio: entonces siguen la curva del tema (`roundCorners`), la superelipse de
  `rounding_power` de Hyprland, con `--sobrio-radius` (el switcher), `--sobrio-radius-small` (campos
  y botones) y `--sobrio-corner-power`, que dot genera desde `bin/theme`. Firefox 158 acepta
  `corner-shape` con `layout.css.corner-shape.enabled`, pero la dibuja como círculo: cada borde es
  una imagen SVG en `border-image` (`squircleBorder`, con los colores ya resueltos de la página y
  una por estado) y `border-radius` solo da forma al anillo de foco. Lo que muestra su propio fondo
  (la muestra de color) se recorta con `squircleClip`.
