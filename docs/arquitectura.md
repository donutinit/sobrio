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
  (modo oscuro en el sitio), `px` (la hoja de estilo) y `pd` (pausa). Desde el 2026-12-31 son los ajustes que
  usa Diego: YouTube con casi todo prendido, saludo a «Patrón», fecha en cuatro idiomas, reloj de 24 horas y
  pasos de 0.05 en la velocidad. Guardar en ajustes escribe el objeto
  entero, así que un default nuevo no le llega a quien ya guardó: hay que avisarlo. Por eso mismo
  `options.js` no deja tocar los paneles (`inert`) hasta que llega lo guardado, y no aplica lo que
  pidió leer antes de su último cambio: con el disco lento guardaba valores viejos encima
  (`test/options.test.js`). `memory`, la memoria
  del switcher, vive aparte en `storage.local` como un solo texto JSON (`{[url]: {count, last,
  title}}`, máximo 2,000) y se lee con `sobrio.stats.fromStorage`. Hasta la 0.8.2 era un objeto en
  `stats`: de ahí parte el texto la primera vez, y el objeto se queda como estaba, porque a quien
  regresara a esa versión se le vaciaba. Solo se va al olvidar una página o todas en ajustes. Lo que el detector vio de cada host está en 32 listas cortas,
  `seen0` a `seen31` (`detector.seenKey(host)` dice cuál): `{[host]: {dark, at}}`, un tema oscuro
  propio o una página clara, y la hora, los 32 más recientes en cada una. Lo que vio con el sistema en
  oscuro va aparte (`<host> dark`), porque un sitio puede seguirlo, y lo de un iframe también (`<host>
  in a page`). Con un solo apunte por host, una página y su iframe se lo borraban una al otro en cada
  visita: nunca se ahorraban las miradas, o un iframe claro le quitaba al sitio su tema oscuro propio y
  Dark Reader entraba encima. Cada frame lee solo su lista. Donde vio un tema oscuro propio, `page.js` no
  enciende Dark Reader al arrancar; su negro provisional queda hasta la primera mirada, que lo confirma o
  enciende Dark Reader en el mismo turno. Donde vio una página clara, durante un día y con el mismo
  esquema, `page.js` no hace las miradas de la carga (en Wikipedia costaban medio segundo), salvo
  que la página diga que es oscura (una clase, un meta o el `<html dark>` de YouTube, que con el
  sistema en oscuro llega clara la primera vez y se vuelve a cargar oscura); un cambio de tema en vivo
  sí la tiene. `cssOff`, `darkOff` y
  `animOff` son listas de patrones; `animOff` sin guardar vale `DEFAULT_ANIM_OFF`
  (`['chatgpt.com']`). `excluded` es la lista de `pe`; sin guardar vale
  `DEFAULT_EXCLUDED` (`*.songsterr.com` y `*.vondiego.com`) y se lee siempre con `excludedList`. Las
  direcciones locales, con cualquier puerto, cuentan como excluidas mientras `exceptions.local` esté
  prendido, sin estar en la lista. También los archivos (`isFile`): todo lo que se abre del disco
  (`file:`) y, de cualquier sitio, un PDF o una imagen abiertos solos, según lo que dice el navegador que
  son (`document.contentType`) y no por su nombre. Un video o un audio no, que ahí sirve la velocidad, ni
  el texto o el JSON, que se leen como una página. A un iframe dentro de un archivo del disco le toca
  igual: `FILE` hace de host de esa pestaña. Firefox no deja entrar a sus PDFs, y a los archivos del disco,
  solo si alguien le da el permiso. En un sitio excluido, y en lo que muestra en
  iframes, sobrio no hace nada: `siteState` apaga el modo oscuro y la hoja de estilo, y `page.js` les da a los demás
  scripts los ajustes de `excludedSettings`: YouTube apagado (`YOUTUBE_OFF`, no sus defaults), sin velocidad, sin pausa del autoplay y sin atajos propios; tampoco les pasa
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
  El respaldo lleva `settings` entero (YouTube incluido), las listas, la memoria, `blockRules` y `magnet`, a
  dónde van los enlaces magnet, sin la clave API, porque el archivo es texto plano. Al importarlo se conserva
  la clave que ya estaba solo si es el mismo servidor, y Firefox pide permiso antes de prenderlo.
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
- El parche hace que Dark Reader trabaje menos y oscurezca lo que se le escapaba; lo que ya salía bien
  sale con los mismos colores. Qué cambia, por qué y qué lo cuida está al final, [por
  bloques](#el-parche-de-dark-reader-por-bloques).
- Mientras Dark Reader trabaja en trozos la página va tapada (`cover` en `page.js`, el mismo
  provisional de antes con el fondo y el texto que Dark Reader va a usar, con clase `darkreader`
  para que Dark Reader no lo tome por una hoja de la página): sin tapa se verían claras las hojas
  que faltan. Va en una capa propia, la primera del documento (`@layer sobrio-cover`), donde un
  `!important` les gana a los de la página, estén o no en una capa: YouTube pone así el blanco de su
  `<html>`, y se veía un cuadro. Por eso, cuando vuelve a entrar, va antes que todo (`coverUp`). En
  Chromium, quitar una hoja que tiene capas obliga a medir otra vez todo el texto; las de Dark
  Reader ya lo piden, pero un sitio con tema oscuro propio conocido no las usa: ahí la tapa va sin
  capa y pesa más que la página por el id que lleva en `:not()` (`coverText`). Tampoco la lleva en
  una pestaña que carga detrás, hasta que alguien llega a ella: en Wikipedia costaba 0.4 s de CPU.
  Las imágenes y los degradados de fondo de la página no tienen tamaño mientras tanto
  (`background-size`), aunque se van cargando. Antes de que conteste `storage` la tapa es negra,
  salvo con un tema claro: ahí un parpadeo negro sobre papel sería peor que la página como es. Para
  saberlo en `document_start`, el background de Firefox registra `light.js`
  (`scripting.registerContentScripts`, persiste entre sesiones) mientras el gancho diga claro y lo
  quita cuando no; `light.js` y `page.js` pueden correr en cualquier orden. En papel tampoco se tapa
  un sitio con tema oscuro propio conocido. Se quita cuando Dark Reader termina y, si trabajó en
  trozos y queda una hoja en camino, cuando pasan 80 ms sin ninguna nueva (`settle`), para que sea
  una sola transición. Firefox lee la página sin esperar a sus hojas: si al empezar faltaba la
  mayoría, lo que hay bajo la tapa todavía no es la página, y se queda hasta que llegan, un segundo
  a lo más (`patience`). El detector no la quita para medir: la apaga junto con las hojas de Dark
  Reader y las prende otra vez en la misma tarea. Las miradas a imágenes esperan a que se quite
  (`afterRendering`).
- El modo oscuro no empieza en cuanto contesta `storage`: espera a que la página tenga su `<body>` y
  las hojas de estilo que ha pedido, o a que esté leída entera (`canStart` y `waitToStart` en
  `page.js`). Si Dark Reader encuentra una hoja a medio llegar mientras la página se lee, pone todo
  en sus dos colores (`darkreader--fallback`) y no lo suelta hasta que termina de leerse, aunque la
  hoja llegue enseguida: se veía sin sus colores todo ese rato y luego se estilaba y se pintaba
  entera otra vez. En Chromium, una página leída antes de que lleguen sus hojas también las espera,
  o al primer cuadro: el navegador no pinta nada sin ellas, y Dark Reader acababa sin haberlas
  visto, se quitaba la tapa y la página salía clara mientras las atendía. El primer cuadro no se
  detiene: sale con el texto bajo la tapa y Dark Reader empieza justo después (`afterFrame`). En
  YouTube, que lo dibuja todo con sus scripts, espera también a que corran, medio segundo a lo más
  (`scripts`): mientras Dark Reader trabaja, ellos no avanzan. Lo que tarda en correr su código cae
  dentro de la espera. No se espera a una hoja que falló (`failed`), alternativa o de un tipo que
  ningún navegador lee (`onTheirWay`). La tapa lleva `color-scheme: dark`, como la hoja de Dark
  Reader: sin él, las barras y los controles que dibuja el navegador salían claros.
- En Firefox, cada trozo de Dark Reader después del primero espera a un cuadro hasta que la página
  lleva tres (`frames` en `page.js`, que se lo pide con `setBeforeSlice`, también del parche): antes de
  ellos el navegador no le pasa ninguna tecla a la página, y con esos trozos por delante de
  todo tardaban hasta un segundo. El primero, que en una página de más de 1,000 elementos es largo,
  también los deja pasar si ya empezaron, 64 ms a lo más (`othersFirst`).
- En un host sin nada apuntado, la primera mirada del detector va antes que Dark Reader, en la misma
  tarea: donde hay un tema oscuro propio no llega a trabajar, y donde no, la mirada no tiene que
  apagarle las hojas y prenderlas. `detector.look` devuelve también `letGo`, que termina la mirada:
  se llama cuando Dark Reader ya puso lo suyo, para que la página se estile una vez por las dos cosas.
  De una página que sigue llegando no hay mirada hasta que llena la ventana (`canCheck`): lo que queda
  bajo el `<body>` cuenta con el texto negro del `<html>`, y un tema oscuro del que solo habían llegado
  las primeras líneas pasaba por claro.
- En una pestaña de atrás el modo oscuro empieza cuando la página ya cargó, que es cuando menos
  trabajo da, o como en cualquier otra si llega al frente antes. Dark Reader, por su cuenta, lo deja
  para cuando se vea, y al llegar a ella la página salía tapada cerca de un segundo: con el parche hace
  su trabajo cuando se lo piden (`documentIsVisible_`). Lo paga la que se abre atrás y nunca se mira.
- `darkreader.js` se carga en cada frame pero no corre hasta que hace falta: es un paquete UMD y
  `boot.js` le pone un `define` de AMD, así que entrega su código en vez de ejecutarlo.
  `page.js` lo corre (`sobrio.darkReader()`) la primera vez que el modo oscuro se enciende en el
  frame. Correrlo era la mitad del arranque de sobrio en cada frame (5 a 7 ms de 13) y muchos
  nunca lo usan: un sitio con tema oscuro propio, uno apagado, un frame sin área. Puede empezar con
  la página ya leída y sin cargar: el parche hace que aun así se entere de cuándo cargó, que es lo que
  esperan los iconos SVG con su color en `fill`. `test/boot.test.js` avisa si una versión nueva deja
  de pasar por `define`.
- `page.js` lee `storage` una vez por frame y ahí lee dos llaves: su lista de hosts vistos y `page`,
  un texto JSON con todo lo que un frame necesita para arrancar (`settings.PAGE_KEYS`: ajustes,
  tema, excepciones, pausa...). En Firefox cada llave es un viaje al proceso principal, y los de una
  llamada van uno tras otro: ahí las pide en dos. Con las respuestas, un sitio con tema oscuro
  propio conocido sigue de inmediato, y en los demás pasa antes lo que el navegador tenga en cola,
  para que las primeras teclas de la página no esperen a Dark Reader. El background escribe `page`
  cada vez que cambia una de esas llaves y lo revisa una vez por sesión (`storePage`); nadie más lo
  escribe, y no va en el respaldo. Un frame solo lo usa para arrancar: si no está (recién instalado
  o actualizado) o si ya oyó un cambio, lee las llaves, que son las que mandan. Un frame que arranca
  entre el cambio de una llave y el del texto se entera por el texto. Si `storage` no contesta en un
  segundo (el disco ocupado, sobre todo al abrir el navegador), la página no se queda tapada: entran
  los valores por defecto, y lo guardado al llegar. Una llave nueva que lea
  `page.js` o la nueva pestaña va en `PAGE_KEYS` (`test/settings.test.js` lo revisa). `speed.js` y
  `shortcuts.js` reciben los ajustes ya combinados con `sobrio.onSettings`: lo pone `page.js` y, en
  la nueva pestaña, `newtab-start.js`. En el frame de arriba queda además lo leído en
  `sobrio.stored`, que es de donde el switcher saca ajustes, tema y excepciones: abre dibujado sin
  preguntar nada.
- Cada cambio de `storage.local` le llega a cada frame de cada pestaña con el valor de antes y el
  nuevo. Por eso lo que crece va en listas cortas o en un solo texto (una memoria de 2,000 páginas le
  cuesta a cada frame 4 ms como objetos y 1.3 como texto), y nada se escribe sin haber cambiado. En un
  iframe, `page.js` espera un momento al azar y vuelve a mirar antes de apuntar lo que vio: una página
  con veinte anuncios del mismo host lo escribe una vez, no veinte.
- La nueva pestaña se abre dos veces. La primera es la del navegador, que deja el foco en la barra de
  direcciones; con `focusPage`, `newtab-start.js` crea en su lugar una pestaña con
  `newtab.html?focus`, que empieza con el foco, y cierra la primera. Como la primera casi siempre se
  va sin mostrar nada, solo corre ese script: los demás esperan en un `<template>` y entran en la que
  se queda. En la de `?focus`, en cuanto termina de leerse; en la primera, si no cede su lugar
  (`focusPage` apagado, una pestaña de contenedor, en segundo plano, el botón de inicio), después de
  `load`: Firefox no pinta nada hasta entonces, y un script agregado antes lo retrasa.
  `newtab-start.js` va antes que las hojas de estilo y pide lo que tarda (`page` de `storage` y, en la
  primera, la pestaña) mientras lo demás carga; también las fuentes del estilo elegido, para que el
  texto no salga primero con otra. Las dos son el mismo archivo por la barra de direcciones: Firefox
  la deja vacía en la dirección de su nueva pestaña, sin contar lo que va después del `?`.
  El switcher de la nueva pestaña no se cierra: `newtab.js` le pasa cada cambio de ajustes, tema o
  pausa (`use`), que en una página recibe al abrirse.
- El background se detiene a los 30 s sin trabajo y casi siempre despierta con el switcher
  esperando la lista. Por eso lo que solo pudo cambiar con sobrio apagado (el tema de
  `userContent.css`, las teclas del atajo en Firefox, el texto `page`) se revisa una vez por sesión:
  `checked` en `storage.session`, que se vacía al cerrar el navegador y al actualizar o apagar la
  extensión.
- Sin reglas de bloqueo, `blocking-background.js` no le pregunta nada a `declarativeNetRequest`:
  `blockingIdle` en `storage.local` dice que el navegador ya no tiene ninguna. En Firefox, con solo
  pedirlas compara con ellas cada petición hasta que se cierra (0.2 ms del proceso principal por
  petición).
- En los ajustes, solo la sección abierta se construye antes del primer cuadro; las demás, justo
  después (`panel` recibe una función que devuelve sus filas). La tabla de la memoria, que puede
  tener 2,000 filas, solo se dibuja mientras su sección está abierta.
- Los content scripts mandan mensajes con `sobrio.send` (`boot.js`), nunca con `chrome.runtime.sendMessage`
  por su cuenta: hasta el primero, Firefox no arma esa API en el frame. El `darkreader.js` de npm la
  cambiaba por una que no devuelve la respuesta; con el parche ya no la toca.
- El background responde vacío a los mensajes que no conoce.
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
  (`pendingOpen`). La primera tecla del atajo (Ctrl) ya pide la lista, los textos y las fuentes
  (`warmSwitcher`), para que estén cuando llega la segunda: en Chrome, el proceso de cada página
  espera al navegador la primera vez que usa unos y otras. Un tamaño de letra nuevo en
  `switcher-css.js` va también en `FONTS`. La lista y la memoria llegan del background en un
  mensaje, cada una como texto JSON; el background guarda el de los bookmarks en
  `storage.session`. `match.js` guarda por id los marcadores ya normalizados. Su CSS es un string.
  Sus colores son variables `--s-*`.
- El gancho de tema son variables `--sobrio-*` en `userContent.css` dentro de
  `@-moz-document url-prefix("moz-extension://")`. Solo el background de Firefox las lee, una vez por
  sesión: la página de ajustes también lo hacía y, con el tema en vivo, guardaba el del arranque encima
  del actual. `storeThemeHook` escribe `theme` solo si cambió. En dot, la plantilla
  `theme/templates/librewolf/userContent.css` las genera. A Dark Reader, `--sobrio-text` le llega
  como el gris de su misma luz (`darkTheme`): Dark Reader le pone a todo texto gris de la página el
  tono y la saturación de ese color con menos luz, y el `#edf1ff` del tema travesti dejaba lila el
  texto de Wikipedia (`#b6c6ff`).
- **Tema en vivo** (`theme-live.js`, solo Firefox: Chrome no tiene API de temas y su worker no lo importa).
  Firefox lee `userContent.css` solo al arrancar, así que un programa de dot manda el tema por native
  messaging: `connectNative('sobrio.theme')`, un mensaje al conectar y otro en cada cambio, y sobrio no le
  manda nada. Nombres fijos, acordados con dot: `{ hook: { "--sobrio-background": "#0c0611", ... },
  browser: { colors: {...}, properties: {...} } }`. `hook` lleva los nombres y valores de `userContent.css` y
  pasa por `followTheme` (`background.js`): una cola que guarda `theme`, que es lo que siguen las páginas,
  una copia en `liveTheme` de `storage.session`, y registra o quita `light.js`. `browser` va como llega a
  `theme.update()`: sobrio no elige colores de la interfaz. Cada parte va por su cuenta: Firefox rechaza el
  tema entero si un valor es de otro tipo, y los sitios cambian igual. Un texto que no es un color no lo
  rechaza: pone uno por defecto en ese lugar.
  - El interruptor de los ajustes (Modo oscuro) es el permiso opcional `nativeMessaging`, sin copia en los
    ajustes. `permissions.request()` va en el clic mismo: con un `await` antes, Firefox ya no lo toma como un
    gesto. Al quitarlo se cierra el puerto, el navegador vuelve a su tema y se relee `userContent.css`.
  - Un puerto nativo abierto mantiene despierto el background en Firefox (`hasActiveNativeAppPorts`), sin
    temporizadores. Si el programa termina, el tema se queda, el background se duerme como siempre y lo
    vuelve a abrir la siguiente vez que despierta.
  - Las páginas de sobrio leen las `--sobrio-*` de `userContent.css` desde el primer cuadro, y ahí siguen
    las del arranque: `theme-page.js`, en el `<head>`, pone encima las de `liveTheme`.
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

## YouTube

Las opciones de `settings.youtube` cubren lo que hace Control Panel for YouTube, con código propio.
Apagado es `false`, `0`, `'auto'` o una lista vacía, y así están todas en `YOUTUBE_OFF`: en un sitio excluido
con `pe`, `page.js` entrega eso y la página tiene que quedar como la hizo YouTube
(`test/settings.test.js` lo revisa). Los defaults son otra cosa: `DEFAULTS.youtube` parte de ahí y prende
muchas. Mientras `storage` no contesta (`noAnswer`), YouTube también recibe `YOUTUBE_OFF`: quien las
apagó no debe ver un Short mandado a otra página porque el disco tardó.

- Hay cuatro archivos. `youtube.js` es la entrada: recibe los ajustes, pone la hoja de estilo, le
  dice al mundo de la página qué está prendido y sigue los cambios de página de YouTube, que no
  recarga (`yt-navigate-finish`). `youtube-ui.js` hace la hoja (`stylesheet(ajustes, lugar)`, pura).
  `youtube-tools.js` es lo que el CSS no puede: leer un número o un texto de una tarjeta, apretar un
  botón que YouTube ya tiene y poner los pocos que faltan. `youtube-player.js` corre en el mundo de
  la página, porque la calidad, el audio, los capítulos y el destino de un clic solo los sabe el
  JavaScript de YouTube.
- `youtube-player.js` no ve los ajustes: `youtube.js` escribe en `<html data-sobrio-yt-player>` los
  nombres prendidos, con su valor después de dos puntos si llevan uno, y él solo escucha eventos
  mientras alguno de su grupo está en la lista. No le mandes nada que la página no deba saber, y no
  le creas: lo único que devuelve es la ruta del canal de una tarjeta
  (`data-sobrio-yt-channel`), y `channelPath` solo acepta rutas de canal.
- Con todo apagado no hay hoja, ni atributo, ni oyentes de la página: solo queda, en
  `youtube-player.js`, el observer que espera ese atributo en `<html>`. Cada opción deja la página
  como estaba al apagarse; las excepciones están abajo.
- Lo que se puede resolver con CSS se resuelve con CSS, una regla por opción. YouTube sirve a la vez
  componentes viejos (`ytd-*`) y nuevos (`yt-*-view-model`), así que cada regla nombra los dos. Un
  `:has()` se ancla en la tarjeta o en la fila, nunca en el documento. Un icono se reconoce por el
  principio de su dibujo (`path[d^=...]`), que es el mismo en todos los idiomas; un texto solo
  cuando no hay otra señal: los nombres de Shorts, la fecha de una transmisión pasada (`STREAMED`) y
  los capítulos automáticos de un resultado de búsqueda (`AUTOMATIC`), tomados de lo que YouTube
  escribe en cada uno de sus idiomas. No uses sus variables de color: cambian de nombre con cada
  versión.
- El navegador busca una regla por su último elemento. Si termina en `:is(a, b)` la prueba en todos
  los de la página, así que `spell` escribe un selector por cada alternativa; en el código se siguen
  escribiendo juntas.
- Lo más caro es lo que cuelga de un `:has()` (`A:has(B) C`) cuando `A` está arriba en la página
  (`html`, `body`, `ytd-app`, `#content`), aunque baje paso a paso con `>`. Con cada pieza que YouTube
  agrega ahí abajo, Chromium recalcula lo que cuelga de cualquier `:has()` de la hoja, y basta una
  regla que termine en `*` para que sea la página entera: el encabezado del teatro y la barra lateral
  abierta, baratos por separado, juntos sumaban segundo y medio de estilos a cada carga. Una página
  guardada no lo enseña, porque se arma de un golpe: hay que medir con los scripts de YouTube corriendo.
  Por eso `youtube-tools.js` marca en `<html>` si hay un video en teatro (`data-sobrio-yt-theater`) o un
  feed sin sus chips (`data-sobrio-yt-chipless`).
- En Firefox lo caro es el `:has()` de una tarjeta que busca algo que YouTube dibuja después de ella,
  como una insignia o un icono: cada vez que llega uno recalcula la lista completa, aunque no sea el que
  se busca. Buscar así el icono de los videos doblados subía una tercera parte los estilos de cada
  carga. En la hoja solo se quedan los filtros que reconocen el video por lo que trae desde el principio
  (`SIGNS`: su enlace, su forma); los que miran una insignia (`BADGES`) se leen.
- `test/youtube.test.js` falla si una regla lleva un `:has()` ahí arriba, si algo sin nombre cuelga de
  uno, si una tarjeta espera una insignia, si termina sin nada por lo que encontrarla o si un `:has()`
  lleva otro adentro: el navegador descarta esa regla completa.
- Los filtros que leen (insignias, visto, vistas, transmisiones, canales, descartados) marcan la tarjeta
  con `data-sobrio-yt-filtered`. Un solo observer mira las listas de la página visible y relee solo las
  tarjetas que cambiaron, en el mismo momento: YouTube arma casi todas adentro de un cuadro de
  animación, y dejarlo para el siguiente enseñaría por un instante un video que se va a esconder. Lo
  que necesita la página ya acomodada (`limitFeed`) sí espera al cuadro. Las páginas que YouTube deja
  atrás siguen en el documento con `[hidden]`: no cuentan. Para que un video escondido no deje un hueco,
  la cuadrícula pasa a ser un grid denso (`filled`).
- Pocas vistas (`fewViews`) son tres cifras solas junto al icono, o con la palabra de YouTube cuando
  no hay icono. Cada idioma abrevia sus miles a su manera («12 mil», «12 tūkst.», «12 mijë»): ante la
  duda el video se queda.
- Un filtro no toca lo que la persona fue a buscar: en la búsqueda se queda lo ya visto, en
  Suscripciones se quedan los canales escondidos, y en un canal, una lista o el historial no se filtra
  nada. La excepción son los videos solo para miembros, que un canal mezcla con los demás: se quitan
  salvo en su pestaña de miembros (`data-sobrio-yt-membership`).
- Lo que hay que esperar se busca con unas cuantas miradas (`when`), sin observer, y se abandona si
  la persona ya cambió de página.
- La calidad, el audio original y el volumen estable se ponen con los métodos del reproductor en
  cada video, y lo que YouTube tenía guardado en `localStorage` se deja igual (`keeping`).
- La reproducción automática y el teatro son interruptores que YouTube recuerda para los videos que
  siguen. Que una opción apretó uno queda en `localStorage` (`sobrio-autoplay`, `sobrio-theater`), y al
  quitarla se aprieta de regreso, ahí mismo o en el siguiente video. Si no hay un video abierto y ya no
  queda ninguna opción prendida, nada corre y YouTube se queda como lo dejó la opción, con su
  interruptor a la vista.
- El tema usa el propio interruptor de YouTube, que guarda la elección en su cookie y recarga una
  vez: parte de sus colores los manda el servidor para cada tema y no se pueden cambiar desde afuera.
  Lo que había antes queda en `localStorage` (`sobrio-theme`) y vuelve al quitar la opción.
- `classicControls` y `restoreWatch` cambian experimentos que YouTube lee al arrancar: se notan al
  volver a cargar la página. Es la variante anterior que YouTube todavía sirve, no una copia en CSS, y
  dejarán de hacer algo el día que la quite.
- Un clic que va a otro lado (Shorts como video, Mix, logo, canal en Videos) se cambia en
  `yt-navigate`, antes de que YouTube lo siga, y la página no recarga. En otra pestaña o desde el menú
  del navegador, `onLink` cambia el `href` solo mientras el navegador lo lee.
- Los capítulos automáticos se quitan de los datos del video antes de que YouTube los dibuje, así que
  al apagar la opción vuelven con el siguiente video.
- El aviso de interrupciones se detiene en `yt-action`, antes de que YouTube lo dibuje, y se reconoce
  por la página de ayuda a la que lleva. Ya dibujado no trae nada que lo distinga.
- El sitio para teléfonos (`m.youtube.com`, `ytm-*`) dibuja todas sus listas en el mismo elemento y
  solo `tab-identifier` dice cuál es. Su logo y sus pestañas son botones, sin enlace que cambiar. El
  reproductor dibuja sus botones hasta que se muestran los controles, y los Shorts cambian con un
  `touchmove` que YouTube sigue por su cuenta.
- Los videos insertados en otros sitios (`/embed/`) reciben solo la hoja, con las pocas opciones que
  aplican ahí. YouTube les pone el reproductor de escritorio (`ytp-*`) o, desde hace poco, el de su
  sitio para teléfonos (`ytm-*`, `player-fullscreen-*`): `embedded` nombra los dos.
- `YOUTUBE_UNDER` dice qué opción cuelga de cuál: los ajustes la esconden y `youtubeInEffect` la
  apaga mientras la otra está apagada, sin perder lo guardado. `migrateYouTube` lleva las claves que
  cambiaron de nombre o de sentido a las de hoy.
- Una opción nueva lleva su default y su validación en `settings.js`, su lugar en
  `youtubeSettings()` (`options.js`), su texto en `_locales/en` y su regla o su herramienta.
  `test/youtube.test.js` falla si le falta alguna. Compruébala contra YouTube real antes de darla
  por buena: un selector adivinado no falla, solo no hace nada. Con pocas cargas y espaciadas: tras
  muchas seguidas, Google pide un captcha a toda la red. Lo que se repite (medir, comparar
  navegadores) va contra páginas guardadas.
- Fuera a propósito: quitar los anuncios de adentro de los videos (es trabajo de un bloqueador y
  choca con él), animar lo que se esconde (sobrio quita las animaciones) y las esquinas rectas (ya
  están en Estilo, para todos los sitios).

## El parche de Dark Reader, por bloques

En el orden del archivo, qué cambia cada bloque, por qué, y qué lo cuida. Las pruebas citadas son de
`test/engine.test.js`, que corre el archivo entero en Node con una página de mentira; «las rutas» son
las de `tools/darkroads.py`, que abre un navegador y comprueba que salga oscuro lo que una página escribe
mientras se usa. Cada bloque se apagó por separado para ver que alguna lo dijera; lo que un cambio ahorra
de tiempo o de memoria solo lo dicen las mediciones de [desarrollo.md](desarrollo.md).

Al subir de versión, `vendor-darkreader.py` pone el parche sobre el archivo nuevo y se detiene en el primer
pedazo que no encaje; `patch -p1 --binary --dry-run < tools/darkreader.patch` sobre el original los dice
todos (121 en total: con la versión anterior, la 4.9.134, no encaja 1, y con la 4.9.133, 17). Dos funciones
se van enteras, `iterateCSSRules` y el `createStyleSheetModifier` de antes: lo que la versión nueva haya
cambiado ahí se pasa a mano a `readSheet` y al `createStyleSheetModifier` del parche. También se va la
paleta de colores de `:root` (`registerVariablesSheet`, `getColorPalette`). Lo demás son cambios dentro de
cada función. Después: `node --test`, las rutas en los dos navegadores contra la versión anterior, y los
colores de un sitio de verdad, recién cargado, con otro tema y de regreso.

- **Lo que no le toca.** No pone funciones suyas en `chrome.runtime`: las de sobrio pasaban por ahí. Lo que
  quiere bajar se lo pide a `setFetchMethod` (`bgFetch`). Se cree visible siempre (`documentIsVisible_`):
  en una pestaña de atrás, cuándo empezar lo decide `page.js`. No pone el script en línea de su proxy:
  `proxy.js` hace ese trabajo. *`test/boot.test.js`, `test/proxy.test.js` y «a tab that loads behind…».*
- **Colores** (`domParseColor`, `modifyLightModeHSL`, `modifyAndRegisterColor`). Una sombra cuyo último
  color no se puede leer conserva su final (`getShadowModifierWithInfo`), y las paradas de un degradado se
  cortan en las comas que no están dentro de un paréntesis (`getBgImageModifier`). Un color que deja ver lo
  de atrás se leía del canvas mezclado con el anterior: ahora el canvas se limpia, y un texto que no es un
  color no da ninguno. En modo claro un gris toma del papel su croma, no su saturación HSL: un papel casi
  blanco como `#eef4ff` es 100 % de saturación, y un borde `#a2a9b1` salía azul vivo; el blanco sigue siendo
  el papel exacto, y el modo oscuro no pasa por ahí. Cada color va escrito en su regla, no en una variable
  de `:root` por color, que obligaba a calcular otra vez los estilos de toda la página. *«a color read from
  the canvas…», «in light mode a gray…», «a shadow whose last color…», «the stops of a gradient…» y las
  rutas (`oklch`).*
- **Buscar los *shadow roots*** (`findShadowHosts`, `iterateShadowHosts`): una vez por tanda para todos los
  que preguntan, y no una por cada uno. *Las rutas de componentes.*
- **Esperar a que cargue la página** (`readystatechange`). sobrio despierta a Dark Reader con la página ya
  leída y sin cargar, y lo que esperaba la carga (el `fill` de un SVG, una imagen) no llegaba nunca.
  *«what waits for the page to load gets its turn…» y las rutas.*
- **Leer una hoja** (`SourceRule`, `readStyleRule`, `readDeclarations`, `takeApart`, `readSheet`, en lugar
  de `iterateCSSRules`). Se lee una sola vez y de su texto: el navegador da una regla, o un `@media` con
  todas las suyas, en una llamada, y no hacen falta los objetos del CSSOM de cada regla y cada declaración,
  que en Firefox viven lo que viva la página. Lo que no se deja cortar con seguridad (el anidado de CSS), o
  cuyo texto no lo dice todo (`isShortened`), se le pregunta al navegador como antes. Las declaraciones de
  una regla que vienen después de otra que lleva dentro, o directo en su `@media`, se leen como las de `&`
  (`isBare`). De esa lectura salen las variables y luego los colores. El `initial` de una variable de
  `:root` no es un valor. *De «a rule is read from its text…» a «a shorthand with a var()…», y las rutas.*
- **Volver a leerla** (`readChanges`, `replaceParts`). De una hoja que crece mientras se usa la página, como
  las de los componentes con estilos en JavaScript, se lee y se escribe solo lo que cambió: se compara el
  texto de cada regla con el de la vez anterior. *«a sheet that changes…», «a sheet read again…» (dos) y «a
  sheet built again with nothing new…».*
- **Hacer la oscura** (`darkValues`, `DarkRule`, `createStyleSheetModifier`). Cada valor se convierte una
  vez. Las reglas entran de 200 en 200, en un `@media all` que no cambia nada; por eso un valor con un
  paréntesis de más o de menos se deja fuera (`isClosed`): se llevaría a las que siguen. Solo se guardan las
  que pueden cambiar después: las que declaran variables o esperan una imagen. *«each rule goes in dark…»,
  «a value is made dark once…», «two rules that only differ in a variable…», «a value that is not well
  closed…».*
- **Variables** (`VariablesStore`: `startMatch`, `varDeps`, `darkVariables`, `putRootVars`). Cada hoja da
  las suyas al leerse, sin recorrer todas las hojas otra vez. Una regla cuya variable cambia de tipo se
  escribe otra vez una vez por tanda, no una por variable, y la de las variables que la página declara en
  `<html>`, solo si dice otra cosa: una que mueve algo con ellas en cada cuadro se estilaba entera otra vez.
  De qué es cada variable (de un fondo, de un texto, de un borde) ya no depende del orden en que la página lo
  dice: pasa de la que se usa a las que la forman, todas (`passOn`), y una que es de un texto puede ser
  también la de un fondo (`resolveVariableType`). *«a rule with variables is written again…», «what a
  variable is does not depend…», «a number that a page keeps on its root…» y las rutas.*
- **Imágenes que esperan** (`hasMatch`, `checkImageSelectors`, `checkImageSelectorsByClass`). La imagen de
  una regla no se convierte hasta que algo en la página la usa: mientras, su selector se busca en lo que la
  página agrega y en lo que cambia de clase, también dentro de los componentes (`watchClasses`). Si lo que
  cambia es la página entera, solo los que nombran esa clase, y los que piden algo más que clases, un segundo
  después y una vez por todos los cambios. La de una regla que está dentro de otra se busca con el selector
  entero (`wholeSelector`): fuera de ella, `&` es la raíz de la página. Se busca al elemento que la puede
  llegar a tener (`getImageSelector`): el de un pseudoelemento, porque el original solo conocía `::before` y
  `::after`, y esté como esté. Nadie avisa que algo tiene el puntero encima, se marcó o se abrió (`:hover`,
  `:checked`, `[aria-expanded]`, `[open]`), y su icono salía como el de la página. Eso, solo si la imagen
  viene en la hoja (`data:`): un archivo se bajaría antes de que la página lo pida, y quizá nunca lo pida. La
  de `:host` no espera, porque desde dentro de un componente no se encuentra. Una imagen que no se puede leer
  y piden dos reglas a la vez se queda en las dos. *«a class that changes high up…», «an image waits for a
  class…», «an image is asked for by parts…», «a rule inside of another waits…», «two rules with the same
  image…» y las rutas.*
- **Hojas que los componentes comparten** (`createAdoptedStyleSheetOverride`). Su versión oscura también se
  comparte (`overridesBySource`): se lee y se hace una vez, y otra cuando cambia, sin importar cuántos la
  tengan. Vale mientras un nodo que la tiene oiga sus cambios (`isAdoptedSheetReady`); quien la suelta la
  deja por rehacer (`setOutdated`), también al cambiar de tema. `proxy.js`, que avisa de los cambios, entra
  cuando arranca Dark Reader: de las que ya estaban puestas se le avisa a él, con un nodo por hoja
  (`tellOfAdoptedSheets`). Firefox calcula una vez los estilos de una lista de hojas para todos los que la
  tienen, y los busca por la lista: una regla que cambia en su lugar la deja igual, y a algunos les puede
  dar los de antes para siempre. Por eso ahí cada hoja oscura va con otra, vacía, que se escribe de nuevo
  después de cada cambio (`getMarker`, `overrideChanged`). Si la página pone la misma hoja dos veces, la
  oscura va después de la última. *«a sheet that components share…», «Firefox: the sheets of a component are
  another list…» y las rutas.*
- **Colores en `style`** (`watchInlineAttributes`, `deepWatchForInlineStyles`, `getInlineColors`,
  `overrideInlineStyle`). Se miran antes de pintar cada cuadro, una vez cada elemento que cambió, y se
  rehacen solo si cambió una declaración que pueda tener que ver con colores, así que lo que un script mueve
  casi no cuesta. El límite, por si la página pone de vuelta lo que tenía, es de trabajo (medio segundo cada
  diez) y no de avisos. Lo que sale de la página y regresa se mira otra vez, y también un *shadow root* que
  se le pone a un elemento que ya estaba (`watchShadowRootForInlineStyles`). Si todavía no se sabe de qué es
  una variable que el atributo declara o usa, se mira de nuevo cuando se sepa (`followInlineVariable`), y la
  marca de un atajo (`background`, `border`…) se quita con él (`inlineOverrides`). Lo que se le puso al
  atributo y ya no hace falta se quita después de leerlo entero (`lapsed`): la lista de declaraciones está
  viva, y al quitar una se saltaba la siguiente. También lo de una variable que ya no se declara ahí.
  *«inline styles…», «an element that a script moves…», «a variable declared in a style attribute…», «a
  variable that a style attribute asks for…», «the mark of a shorthand…» y las rutas.*
- **Cada `<style>` y `<link>`** (`manageStyle`, `shouldManageStyle`, `restore`). Se vigilan solo los
  atributos de los que depende la hoja: YouTube le cambia la clase a la suya de 19,801 reglas, y se hacía
  dos veces. Si la versión oscura sigue en su lugar, no se vuelve a poner. Lleva el `media` de la original,
  solo para la pantalla (`getDarkMedia`): la de una hoja para ventanas angostas se veía en todas, y la de
  una que pasa a ser de impresión, también. Firefox vacía un estilo cuando cambia su `media`, también el
  oscuro: se escribe otra vez (`isEmptied`). Si un `<link>` pasa a ser de otra cosa, se quita; si cambia de
  dirección, o se mueve y se queda sin hoja mientras le vuelve a llegar, se hace cuando llega
  (`waitForAnotherSheet`). *«a style is gone through again…», «the dark style of a sheet is left alone…»,
  «the dark style is for the screen…», «a link with another address…» y las rutas.*
- **El proxy** (`injectProxy`, de donde sale `proxy.js`). Guarda los nodos que comparten una hoja por
  referencia débil: se quedaba con todos los que hubo. Y mira cada hoja una vez, no una por nodo. También
  avisa cuando la página vuelve a poner las mismas hojas, que así se quedan sin su versión oscura, y de un
  *shadow root* que se crea dentro de otro: el aviso no salía de ahí (`composed`). *`test/proxy.test.js` y
  las rutas.*
- **Soltar lo que la página quitó** (`letGoOfRoot`, `letGo`). Diez segundos después de salir: componentes,
  etiquetas que nadie define y lo que esperaba una variable o una imagen. Se guardaba lo que viviera la
  página. Lo que regresa después de eso se trata como nuevo. *«what the page took out…» y las rutas largas.*
- **Los estilos de Dark Reader** (`createOrUpdateStyle`, `createShadowStaticStyleOverrides`). En un *shadow
  root* solo va el de los colores en línea, y los otros dos si dicen algo. Si el componente se escribe otra
  vez y se lo lleva, se le pone de nuevo (`restoreShadowStaticStyles`), con límite: puede que se escriba
  porque entró. Al apagar el tema se van todos. *«a component that writes its content again…» y las rutas.*
- **En trozos** (`runSliced`, `nextSlice`, `holdStyle`, `addLateStyles`, `createDynamicStyleOverrides`). El trabajo
  son generadores que devuelven el hilo: primero las variables de todas las hojas, luego cada hoja
  (`renderSteps`, `modifySheetSteps`). El primer tramo dura hasta 100 ms: ahí termina casi toda página, de un
  jalón y sin costo; lo que pasa de eso sigue en trozos de 10 ms que van por delante de las tareas de la
  página (`scheduler.postTask` con `user-blocking`: solo se cuelan teclas y cuadros), y `page.js` puede hacer
  que esperen un cuadro (`setBeforeSlice`). Mientras trabaja, las hojas que genera quedan apagadas y se
  encienden juntas al final. Las que llegan mientras la página carga van igual; con la página ya cargada, de
  un jalón como siempre, y una ya oscurecida que se rehace no se apaga ni se parte (se vería clara).
  `setRenderingListener` avisa cuándo la página se ve a medias. Una hoja que falla se queda como es y las
  demás siguen (`attempt`). *«work that takes longer than one go…», «a style that fails…»,
  `test/darkreader.test.js` y `test/page.test.js`.*
- **Cambiar de tema e irse** (`createOrUpdateDynamicThemeInternal`, `forget`). Un tema nuevo empieza siempre de
  cero. Al irse una página para siempre, en Firefox, `page.js` lo avisa y Dark Reader suelta lo que sabía de
  sus hojas: si no, lo recorre el recolector de ciclos mientras carga la siguiente. *«a page that goes away
  for good…», y «in Firefox a page that goes away for good…» en `test/page.test.js`.*
