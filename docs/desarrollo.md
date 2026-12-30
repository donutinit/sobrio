# Desarrollo de sobrio

Primero corre `node --test`. Si cambias lo que corre en una página, compara con la versión anterior en Firefox y Chromium. Usa perfiles de prueba y no toques la sesión del navegador de uso diario.

## Comandos

```sh
node --test                                         # tests: lo mismo que CI
python3 -I tools/cdp.py . <url>... --eval '<js>'    # Chromium headless (en freya, /usr/bin/chromium-browser)
python3 -I tools/marionette.py . <url>... --eval '<js>'  # LibreWolf headless (en la máquina de Diego)
python3 -I tools/perf.py . <url>...                 # CPU de la página con sobrio y sin él (Chromium)
python3 -I tools/ffperf.py . <url>...               # lo mismo en Firefox (todos los hilos, 1a y 2a visita)
python3 -I tools/keylag.py .                        # cuánto tarda Ctrl+Space en una página que sigue cargando (Firefox)
python3 -I tools/loadlag.py . <url>...              # cuánto espera una tecla mientras la página carga, con sobrio y sin él (Firefox)
python3 -I tools/newtablag.py . <otra carpeta>...   # cuánto tarda la nueva pestaña en verse y en recibir teclas (Firefox y Chromium)
python3 -I tools/darkroads.py .                     # si sale oscuro lo que una página escribe mientras se usa (Firefox y Chromium)
python3 -I tools/vendor-darkreader.py <versión>     # actualizar Dark Reader (con su parche) y proxy.js
python3 -I tools/vendor-fonts.py                    # actualizar las fuentes de la nueva pestaña
python3 -I tools/make-icons.py                      # redibujar icons/ desde la retícula del isotipo
scripts/pack.sh                                     # dist/sobrio-<versión>.zip y .xpi (con página de inicio)
scripts/publish-amo.py dist/sobrio-<versión>.xpi    # mandarla a addons.mozilla.org (lo usa CI)
```

Las dos herramientas cargan la extensión en un perfil temporal. Una URL `ext:options.html` abre
una página de la extensión. Aceptan `--ext-eval` (antes, dentro de una página de la extensión),
`--then-ext-eval` y `--keys` (después de cargar: cambiar `storage`, teclas reales), `--switcher`
(lee el shadow root cerrado), `--shots DIR` y `--console TEXTO`. `--keys` solo corre con
`--then-ext-eval` (basta `"return 1"`) y su resultado sale como `"after"`, no `"eval"`.
`--keys Ctrl+Space,yt,Enter` abre el switcher con su atajo en las dos (en Chromium headless la
tecla llega a la página; en un Chrome de verdad se la queda el navegador). `cdp.py` también tiene
`--dark`, `--autoplay` (medios con sonido sin gesto),
`--busy-worker MS`, `--settle S`, `--targets`, `--full`, `--after-ext-eval`, `--sw-eval`,
`--late-load`, `--clipboard`, y en `--keys` `click@x:y` y `Ctrl+J~` (tecla sostenida, con
autorepeat). `marionette.py` tiene `--user-content
FILE` (un `userContent.css` para el perfil), `--late-install` (la pestaña ya abierta al instalar)
`--permanent` (instala un .xpi como lo haría una persona, no temporal: así corre la bienvenida de
`onInstalled`), `--pref nombre=json` (por ejemplo `media.autoplay.default=0`) y `--chrome-eval` (en el chrome de
la ventana: `gBrowser`, `gURLBar`, `BrowserCommands.openTab()`). Las páginas de prueba se sirven
con `python3 -I -m http.server` desde una carpeta fuera del repo, y se abren como
`http://sobrio.test:<puerto>/`: las dos herramientas resuelven `sobrio.test` a esta máquina, con un
nombre que no es local (`127.0.0.1` y `localhost` quedan fuera de sobrio por defecto), y
`frame.sobrio.test` al mismo servidor como otro sitio, para iframes. En freya
`marionette.py` corre con un Firefox oficial: `--binary ~/.cache/sobrio-firefox/firefox/firefox`
(desde la 161 Firefox pide además `MOZ_REMOTE_ALLOW_SYSTEM_ACCESS=1`: las herramientas lo ponen,
`FIREFOX_ENV`). Si el controlador del navegador no lista un iframe de otro sitio, revísalo con una captura.

sobrio tiene que ser rápido: un cambio a lo que corre en las páginas se mide con `tools/perf.py`
(carga y reposo, `--second` para la segunda visita) y `tools/ffperf.py` en sitios pesados (GitHub,
YouTube, Wikipedia) contra la versión anterior (`git archive HEAD` en una carpeta aparte). En
Firefox, `ffperf.py` necesita `--binary ~/.cache/sobrio-firefox/firefox/firefox` en freya, y
`keylag.py` y `loadlag.py` también. Un cambio a lo que Dark Reader hace al cargar se mide además
con `loadlag.py`: durante la carga aprieta una tecla cada 25 ms y dice cuándo le llegó la primera a
la página (`first_ms`), cuánto esperó la peor (`max_ms`) y cuánto tiempo una tecla habría esperado
más de 100 ms. Un cambio al switcher o a cómo se abre se mide con `keylag.py`: sirve una página que
tarda 3 s en cargar con el hilo ocupado, aprieta Ctrl+Space con teclas de verdad y dice
cuánto tardó el switcher desde que la página recibió la tecla (`switcher_ms`: 14 ms; 2,374 en la
0.4.7) y si lo tecleado después llegó a la página. Un cambio a la nueva pestaña se mide con
`newtablag.py`, dándole también la carpeta de la versión anterior: abre pestañas como una persona,
alterna las dos versiones y dice en qué cuadro se ve como va a quedar (`frame_ms`), cuál fue el
primero con el reloj aunque luego se fuera (`seen_ms`), cuándo el switcher tiene el foco (`keys_ms`)
y si algo se movió o su texto salió primero con otra fuente (`places` mayor que 1). El navegador va en
`--binary` (con «chrom» en el nombre, Chromium), y `--settings '{"newtab":{"focusPage":false}}'` mide
la página que se queda. Un cambio al parche de Dark Reader pasa además por `darkroads.py` en los dos
navegadores: abre `tools/darkroads.html`, donde cada ruta pone unos colores de otra manera (un `style`, un
componente, una hoja compartida, una regla o una imagen que llegan después), y dice cuáles no terminaron
como los de un elemento que los tenía desde el principio, o tardaron. Termina en 1 si alguna falla.

## Velocidad: cifras y lecciones

Medido el 28 y el 29 de diciembre de 2026 en freya, sin ventana, contra la 0.8.2 con el comando
`pe`: la mediana (y los cuartiles), con las dos versiones alternadas en la misma tanda y, en
Firefox, con el .xpi. GitHub, YouTube y Wikipedia salieron de una copia en disco. Son para comparar
con la versión siguiente en la misma máquina, no para prometerlas en otra.

| Qué (ms) | Firefox antes | después | Chromium antes | después |
|---|---|---|---|---|
| Nueva pestaña, primer cuadro completo | 176 (174-193) | 161 (145-164) | 152 (140-163) | 135 (120-157) |
| Nueva pestaña, el switcher recibe teclas | 168 (157-171) | 131 (125-144) | 144 (132-157) | 133 (114-153) |
| Con `focusPage` apagado, primer cuadro completo | 97 (94-105) | 112 (96-114) | 96 (69-106) | 102 (92-109) |
| Abrir el switcher, primera vez en la página | 24.8 (23.9-26.8) | 21.6 (20.4-22.8) | 39.4 (34.8-43.6) | 26.5 (24.1-27.5) |
| Una tecla en el switcher | 6.1 (5.7-6.5) | 4.7 (4.4-5.2) | 4.7 (2.7-5.3) | 3.6 (2.5-4.0) |
| Despertar el background | 52.2 (48.8-57.4) | 44.6 (43.4-47.9) | 44.8 (44.2-46.9) | 44.3 (42.7-45.3) |
| Un frame, de navegar a sus ajustes puestos | 49.5 (42.5-53.4) | 41.9 (34.3-45.8) | 46.8 (41.9-51.6) | 43.5 (41.6-46.9) |
| Página con 60 iframes, CPU de las páginas | 1,871 (1,593-2,106) | 1,572 (1,363-1,856) | 2,080 (1,715-2,297) | 1,527 (1,482-1,626) |
| La misma, CPU del navegador | 988 (952-1,017) | 991 (926-1,017) | 1,149 (1,090-1,185) | 999 (983-1,022) |
| Ajustes, la sección a la vista | 134 (109-143) | 110 (102-128) | 49 (47-50) | 46 (43-51) |
| Página de bloqueo | 112 (98-113) | 99 (96-112) | 53 (45-58) | 49 (44-53) |
| Popup | 101 (95-108) | 97 (94-99) | 51 (48-57) | 49 (46-53) |

En la 0.8.2 el reloj se asomaba un cuadro a los 94 ms (96 en Chromium), en la página que cede su
lugar, y volvía a salir en la otra. Ahora la primera no lo enseña: lo primero que se ve ya es lo
definitivo (`seen_ms` y `frame_ms` son iguales). Mientras, con su tema claro, Firefox enseña el fondo
blanco de una pestaña vacía: 118 ms casi siempre seguidos, y antes 103 en dos tramos (n=20). Con el
oscuro no hay blanco en ninguna.

En los sitios, la CPU es la de toda la carga (en Firefox, de todos sus hilos; en Chromium, del hilo
principal de la página), y «con sus colores» es el segundo en que lo que se ve ya es como al final
(menos de un 2 % distinto), de grabar cada cuadro de la carga. La grabación de Firefox deja pedazos de
la ventana fuera de algunos cuadros: ahí solo cuenta la parte que traen todos.

| Sitio | Firefox antes | después | Chromium antes | después |
|---|---|---|---|---|
| GitHub, primera visita, con sus colores | 2.32 (2.23-2.51) | 1.61 (1.58-1.71) | 2.36 (2.34-2.37) | 1.24 (1.23-1.36) |
| GitHub, segunda visita | 1.56 (1.49-1.57) | 0.77 (0.74-0.79) | 2.22 (2.19-2.22) | 1.14 (1.13-1.15) |
| Wikipedia, primera visita | 1.32 (1.28-1.33) | 0.75 (0.75-0.77) | 1.87 (1.80-2.00) | 0.66 (0.55-0.70) |
| Wikipedia, segunda visita | 1.06 (1.04-1.13) | 0.51 (0.49-0.52) | 1.30 (1.10-1.31) | 0.39 (0.37-0.40) |
| YouTube, primera visita | 3.38 (3.37-3.40) | 2.17 (2.17-2.19) | 2.97 (2.96-2.99) | 2.26 (2.22-2.29) |
| YouTube, segunda visita | 3.12 (3.12-3.17) | 1.87 (1.83-1.88) | 2.72 (2.71-2.75) | 2.09 (2.08-2.09) |
| GitHub, primera visita, CPU en ms | 3,968 (3,933-4,168) | 2,974 (2,931-2,989) | 2,535 (2,526-2,586) | 1,825 (1,781-1,846) |
| GitHub, segunda visita | 3,573 (3,455-3,605) | 2,228 (2,200-2,243) | 2,531 (2,520-2,534) | 1,674 (1,672-1,674) |
| Wikipedia, primera visita | 4,491 (4,327-4,591) | 2,724 (2,696-2,824) | 2,980 (2,944-2,999) | 2,288 (2,227-2,310) |
| Wikipedia, segunda visita | 2,698 (2,563-2,798) | 1,725 (1,584-1,904) | 1,406 (1,386-1,406) | 1,191 (1,190-1,194) |
| YouTube, primera visita | 7,675 (7,566-7,681) | 5,432 (5,409-5,447) | 4,154 (4,114-4,188) | 3,268 (3,229-3,290) |
| YouTube, segunda visita | 7,244 (7,215-7,483) | 5,026 (4,992-5,049) | 3,942 (3,912-4,007) | 2,965 (2,942-2,968) |
| Con tema oscuro propio (Wikipedia oscura), primera visita | 3,027 (3,016-3,037) | 2,192 (2,175-2,210) | 1,852 (1,849-1,854) | 1,384 (1,373-1,397) |
| La misma, segunda visita | 1,254 (1,234-1,273) | 889 (873-904) | 1,032 (1,030-1,038) | 858 (810-1,050) |
| Llegar a una pestaña que cargó atrás, GitHub, en ms | 1,221 (1,152-1,323) | 7 (3-8) | 1,080 (1,068-1,099) | 60 (52-64) |
| La misma, Wikipedia | 736 (655-769) | 30 (28-41) | 936 (929-945) | 458 (456-464) |
| Si nadie llega a verla, su CPU, GitHub | 1,771 (1,743-1,799) | 2,294 (2,257-2,317) | 1,609 (1,599-1,654) | 2,119 (2,092-2,137) |
| La misma, Wikipedia | 1,410 (1,287-1,552) | 1,810 (1,783-1,885) | 1,910 (1,895-1,937) | 1,757 (1,740-1,765) |
| Y su memoria en MB, GitHub | 100 (100-100) | 109 (108-109) | 37 (37-37) | 50 (50-50) |
| La misma, Wikipedia | 62 (62-62) | 64 (64-64) | 53 (53-53) | 55 (55-55) |
| Lo más que espera una tecla al cargar, GitHub | 138 (127-143) | 104 (97-113) | | |
| Lo mismo, Wikipedia | 182 (176-189) | 88 (83-94) | | |
| La primera tecla que recibe la página, GitHub | 263 (168-317) | 242 (169-281) | | |
| La misma, Wikipedia | 278 (245-307) | 273 (239-300) | | |
| `load` de la página, Wikipedia, segunda visita | 365 (358-400) | 523 (522-534) | 1,204 (1,196-1,245) | 1,060 (1,052-1,086) |

Sin sobrio (otra tanda, n=4), la CPU de la carga es de 2,130 y 1,741 ms en GitHub, 2,188 y 719 en Wikipedia y
4,742 y 4,278 en YouTube con Firefox, y de 1,428, 780 y 2,531 en las segundas visitas de Chromium: de lo que la
0.8.2 le agregaba a una página queda entre el 22 y el 66 %.

La memoria baja: con GitHub abierto, de 146 a 112 MB en Firefox (98 sin sobrio) y de 73 a 49 en Chromium
(34); con Wikipedia, de 69 a 64 y de 50 a 45. Con 60 iframes es la misma, 214 y 210 MB en Firefox y 124 en
Chromium: es lo que cuestan los scripts de sobrio en cada uno.

Igual que antes: el popup, el background y la página de bloqueo en Chromium, el switcher en una página que
sigue cargando (13 ms en `keylag.py`), el reposo (en la segunda visita a YouTube con Chromium, una recolección
de basura de 90 ms cae ahora después de cargar) y la primera tecla. Esa entra en GitHub a los 165 o a los 290
ms, según si llega antes o después del primer tramo de Dark Reader, y la mediana salta de una a otra según la
tanda. La segunda visita a Wikipedia en Chromium también tenía dos modos, 0.5 y 1.27 s (9 de 15): quedó el
primero.

Más lento que antes: la nueva pestaña con `focusPage` apagado, hasta un cuadro, que es lo que cuesta que
`newtab.html` no cargue lo que casi nunca usa, y una pestaña detrás que nadie llega a ver, que ahora gasta la
CPU de Dark Reader y su memoria. Si Dark Reader esperara a que se vea, no gastaría más que la 0.8.2, pero
llegar a ella tomaría 306 y 126 ms en Firefox y 563 y 1,272 ms en Chromium (GitHub y Wikipedia). En Firefox, en
la segunda visita a Wikipedia, los scripts que la página carga aparte corren después de Dark Reader, no
antes: los colores llegan medio segundo antes y su `load`, 0.16 s después.

Lo que se aprendió:

- En Firefox se mide con el .xpi (`pack.sh`, o cualquier zip de la carpeta). Los archivos de una
  carpeta los lee el proceso principal, uno por uno, y eso tapaba las diferencias.
- En freya no hay LibreWolf. Lo más parecido es Firefox con sus preferencias:
  `privacy.resistFingerprinting` (el sistema siempre parece claro y el reloj va de 16 en 16 ms), y
  `browser.cache.disk.enable` y `network.http.speculative-parallel-limit` apagadas. Un Firefox sin
  `scheduler` (del 128 al 141) se imita con `dom.enable_web_task_scheduling` en `false`. Con las
  dos cosas sobrio se portó igual, y las cifras fueron parecidas a las de la tabla.
- Firefox no pinta nada hasta `load`, y un script que se agrega antes lo retrasa. Lo que la
  primera página de la nueva pestaña no necesita para decidir si se queda espera en un
  `<template>`.
- En Firefox cada llave de `storage.local` es un viaje al proceso principal, uno tras otro: 13
  llaves tardaban 17.7 ms en la primera lectura de un frame y un solo texto con todas, 10.0. En
  Chromium es igual (22.3 y 21.1).
- Mientras la página llega, cada una de esas respuestas espera además a que el parser suelte el
  hilo. En la segunda visita a Wikipedia la segunda llave contestaba a los 344 ms; pedida aparte, a
  los 244, y una Wikipedia con su propio tema oscuro se ve a los 386 ms en vez de 452. Con Dark
  Reader no conviene empezar antes: su primer trozo caía justo donde entran las primeras teclas, que
  pasaban de 250 a 350 ms, y la página terminada se veía casi al mismo tiempo (785 y 764). Por eso
  ahí el parser tiene su turno (`apart`).
- Cada escritura en `storage.local` le llega a cada frame de cada pestaña, con el valor de antes y
  el nuevo. Con 10 pestañas abiertas, apuntar un bookmark en una memoria de 2,000 páginas costaba
  285 ms de CPU de las páginas; como texto, 92.
- Cada frame crea todas las funciones de los content scripts, unos 2 ms en Firefox. De ahí, 0.55
  son de Dark Reader aunque no corra, y el primer toque a `chrome.*` cuesta 0.8.
- En Chromium, un proceso de página espera al navegador la primera vez que pide un texto
  (`i18n.getMessage`) y cada fuente nueva para él (familia, tamaño y peso): eran 17 de los 44 ms
  de abrir el switcher. Por eso se piden en el Ctrl de Ctrl+Space (`warmSwitcher`). Quedan 10 ms
  de buscar una fuente de íconos para la barra de desplazamiento de la lista.
- En Firefox, preguntar por las reglas de bloqueo (`getDynamicRules`) hace que cada petición del
  navegador se compare con ellas hasta cerrarlo, 0.2 ms del proceso principal cada una. Sin reglas
  ya no se pregunta (`blockingIdle`).
- En Chromium, tener el permiso `declarativeNetRequestWithHostAccess` ya cuesta, haya reglas o no:
  0.8 ms del proceso del navegador por petición (600 peticiones: 748 ms sin extensión, 1,218 con
  una vacía que solo lo pide, 715 con una que solo pide los sitios).
- La `animation-duration` en `*` es de lejos lo más caro de la hoja de sobrio en Chromium: recalcular los
  estilos de Wikipedia entera (22,000 elementos) tarda 106 ms sin sobrio, 147 con ella y 116 con la hoja sin
  esa regla. Además le quita el camino corto a lo que solo se hereda: si una página escribe una variable en
  `<html>` en cada cuadro (cuánto ha bajado, dónde está el puntero), Chromium vuelve a estilar nada más los
  elementos que la usan, y con esa regla, todos: en una página de 4,500 pasa de 6 a 15 ms por cuadro. La
  `::selection` de Dark Reader hace lo mismo (12), y con las dos son 18. En Firefox no pesan. Juntar las
  demás reglas de `*` en una ahorra menos de lo que varía.
- Una página que mueve algo con una variable de `<html>` hacía que Dark Reader sacara y volviera a meter su
  regla de `:root`, la misma, en cada cambio, y la página entera se estilaba otra vez. Ahora solo si dice otra
  cosa (`putRootVars`). Es un ahorro chico, del 4 al 9 % contra la misma versión sin eso: 200 cambios en una
  página de 4,500 elementos son 2,203 ms en vez de 2,331 en Firefox y 4,428 en vez de 4,585 en
  Chromium. Sin sobrio, 2,048 y 1,677: en Chromium casi todo lo demás es la regla de `*`.
- Cada carga salía de una de dos maneras según qué ganara, los ajustes o la hoja de estilo de la
  página. Con la hoja ya puesta, los colores eran los buenos desde el principio; si Dark Reader
  llegaba primero, la página entera se quedaba en dos colores hasta `DOMContentLoaded` y ahí se
  estilaba y se pintaba otra vez (21,000 elementos y 190 ms en Wikipedia). La misma versión daba
  1,300 o 1,400 ms de CPU, y adelantar los ajustes la hacía perder más seguido. Ahora espera a las
  hojas (`canStart`).
- Una variable nueva en `:root` la heredan todos los elementos, y el navegador vuelve a estilar la
  página entera aunque nadie la use. Dark Reader ponía ahí cada color que hacía: en Wikipedia, una
  hoja que llegaba tarde con un solo color nuevo costaba 210 ms de Chromium (20,700 elementos) y
  64 del hilo principal de Firefox; sin esas variables, 19 (ninguno) y 12. En la carga son 370 ms
  menos de la primera visita a Wikipedia y 280 de la de YouTube en Chromium, y 300 de la de
  YouTube en Firefox.
- La mediana de la CPU no cuenta lo que se ve. Eso salió de grabar cada cuadro de la carga y medir
  cuánto le falta a cada uno para ser como el último.
- El primer cuadro no espera a Dark Reader: sale con el texto bajo la tapa, y él empieza justo
  después (`afterFrame`). Empezar antes de ese cuadro lo retrasaba hasta 0.4 s en una primera
  visita a Wikipedia.
- Firefox tira las teclas de una página hasta que lleva tres cuadros y 100 ms, y mientras carga deja
  cada cuadro para después de todo lo demás, un segundo a lo más. Cuando Dark Reader empezó a esperar
  a las hojas, sus trozos cayeron justo encima de esos cuadros: en 8 de 24 visitas a GitHub la primera
  tecla entraba después de un segundo (en la 0.8.2, a los 0.3 a lo más). Por eso cada trozo espera a
  un cuadro hasta que la página lleva tres (`frames`), y en una página grande también el primero, si
  ya vienen. Mientras falten hojas de estilo no hay cuadro, a menos que algo pida un layout: lo pide
  `page.js`. Solo se ve con las preferencias que Marionette apaga: `loadlag.py` las devuelve.
- YouTube lo dibuja todo con sus scripts, y esperaban a que Dark Reader terminara. Si van ellos primero
  (`scripts`), en Chromium sus resultados salen con sus colores 0.2 s antes y con unos 200 ms menos de
  CPU. En una página que ya trae su contenido es al revés: Wikipedia, en su segunda visita en Chromium,
  pasaba de 0.5 a 1.5 s, y GitHub de 1.8 a 2.0.
- Entre dos reglas `!important` iguales gana la última del documento, y la tapa va antes que todo:
  el `html{background-color:#fff!important}` de YouTube le ganaba. Con sus scripts primero, eso era
  un cuadro blanco a los 0.28 s. Más especificidad no basta: un `!important` dentro de un `@layer`
  (así pone Tailwind 4 los suyos) le gana a cualquiera de fuera, y entre capas gana la primera. Por
  eso la tapa tiene la suya, antes que nada, y ahí vuelve cuando una hoja tardía la hace entrar otra
  vez: puesta al final, una hoja de 6,000 reglas con el blanco en una capa se veía clara medio
  segundo, como en la 0.8.2. Solo le ganan un `!important` en el atributo `style` y los
  pseudoelementos, que no toca. Las imágenes y los degradados de fondo se quedan sin tamaño mientras
  dura: una página con uno claro en el `<body>` se veía clara 160 ms, también en la 0.8.2.
- Un destello se busca llegando desde una página negra: `about:blank` es blanca en Chromium y lo esconde.
- La primera vez que se abre una página chica, su HTML termina de leerse antes de que llegue su hoja. En
  la 0.8.2 salía clara unos 100 ms en Chromium, los que Dark Reader tarda con ella (9 de 27 visitas).
  Ahora no empieza sin ella (`canStart`): 0 de 30.
- Recién instalada la extensión, la primera respuesta de `storage` puede tardar mucho en Firefox, y
  mientras tanto la página sigue tapada. Un perfil nuevo espera a que el disco confirme unas 25
  escrituras, una tras otra: con 50 ms más en cada una sale a los 1.1 s, con 100 a los 2.7 y con 200
  a los 5.3. Si una página pide `storage` mientras la base de datos se está creando, espera a que
  termine: abierta a los 0.3 s de instalar, de 1.2 a 3.1 s en 20 de 80 veces. Y a veces Firefox no
  contesta hasta que cierra la primera conexión, 12 s después de su último uso (se ve con
  `MOZ_LOG=IndexedDB:5`). Les pasó a 8 de 185 perfiles nuevos, con cualquier versión, y a ninguno de
  40 que ya tenían la base. Se repite la corrida, no se busca el error en `page.js`.
- Firefox termina de leer la página sin esperar a sus hojas de estilo: en la primera visita a GitHub
  la mayoría sigue en camino y llegan por tandas hasta 1.4 s después. Por su cuenta no pinta nada
  mientras tanto, pero la primera mirada del detector mide la página y lo obliga: por unos 300 ms se
  veía a medio estilar. Por eso la tapa espera a las que faltan (`patience`).
- La primera mirada del detector decide el día entero: si dice «claro», el host queda apuntado y ya
  no hay otra en `load`. Con las primeras líneas de la página, o sin su hoja de estilo, un tema
  oscuro propio pasa por claro. De seis páginas así servidas por pedazos, la 0.8.2 reconocía una en
  Firefox y dos en Chromium; ahora, cinco y las seis (`canStart`, `canCheck`). En Firefox falta la que
  termina de leerse antes de que llegue su hoja.
- El `prefers-color-scheme` de un iframe sale del `color-scheme` del elemento `<iframe>` que lo
  contiene: bajo Dark Reader siempre es oscuro. Con un solo apunte por host, una página y sus iframes
  del mismo host se corregían uno al otro en cada visita (una página local con uno: 850 ms de CPU de
  la página en Chromium; 768 con un apunte por esquema). Pero una página con su propio tema oscuro no
  lleva Dark Reader, y ahí los dos esquemas son el mismo: un iframe claro le borraba el apunte y a la
  visita siguiente Dark Reader entraba encima. Por eso lo de un iframe va además en su propio lugar
  (`place` en `page.js`).
- `color-scheme` se hereda: ponerlo o quitarlo en `<html>` vuelve a estilar la página entera.
- Una animación de `transform` u `opacity` sigue en el compositor aunque el hilo principal esté
  ocupado, y su `animationstart` no llega hasta el siguiente cuadro de ese hilo: lo que la corte
  desde JavaScript la deja verse mientras Dark Reader trabaja.
- Apagar y prender una hoja que tiene `@layer` (las de Dark Reader) hace que Chromium vuelva a medir
  todo el texto. Por eso cada mirada del detector con Dark Reader puesto cuesta ahí de 100 a 150 ms
  en una página grande, y la tapa de un sitio con tema oscuro propio conocido va sin capa: con ella,
  la segunda visita a una Wikipedia oscura eran 1,018 ms de CPU, y sin ella 833. Tampoco la lleva en
  una pestaña que carga detrás, donde Dark Reader empieza con la página ya medida: Wikipedia pasaba
  de 1,866 a 2,257. En Firefox es al revés: la capa no cuesta, y cambiar el texto de la tapa sí
  (1,120 contra 1,291).
- `color-mix()` se calcula otra vez en cada elemento: en la tapa eran 2 a 4 ms de cada recálculo
  en Firefox.
- Una página que se va para siempre (se recarga, se cierra o el navegador no la guarda para volver) la
  recoge Firefox mientras carga la que sigue. GitHub dejaba medio millón de objetos, la mitad de Dark
  Reader, y eran 450 ms de su recolector de ciclos, en tajadas de unos 40. Pero si lleva dos segundos,
  o si le toca turno a la recolección normal, termina de un jalón: medio segundo sin atender teclas,
  más de uno si se juntaron varias páginas (el aviso `cycle-collection-statistics` lo cuenta, con
  `javascript.options.mem.notify`). Al adelantar el trabajo de Dark Reader esos paros caían más con
  alguien tecleando: en 49 de 550 visitas contra 11 de 400. Lo que los quitó fue dejar menos: Dark Reader
  ya no guarda un objeto por regla y por declaración, y `forget`, al irse la página, suelta lo que
  queda. Tecleando en GitHub con la máquina tranquila, una tecla esperó 300 ms o más en 25 de 408 visitas
  de la 0.8.2 y en 13 de 422 de ahora; medio segundo o más, en 11 y en 2, y la peor fue de 2.2 s y de
  0.6. El recolector baja de 464 a 124 ms por visita (758 y 187 mil objetos). Con 200 visitas no
  alcanzaba para distinguirlas, y con otros procesos ocupando la máquina salían paros en las dos (con esas
  visitas, 41 y 43 de 500, y de medio segundo, 24 y 11): conviene apuntar en cada una cuánto usaban los
  demás.
- Algo que pasa en una de cada veinte cargas se cuenta con cientos, y con estancias al azar. En 48
  visitas esos paros salían iguales en las dos versiones, y en 120 a intervalos fijos parecía que
  antes nunca los había.
- Lo que un content script usa de llave en un `WeakMap` o guarda en un `WeakSet` (una regla, un
  nodo), Firefox ya no lo suelta hasta que la página se va, aunque nadie más lo tenga. Dark Reader
  lo hacía con cada regla: en GitHub, sin esos conjuntos y con un objeto por variable declarada en
  vez de una docena, la página pasaba de 146 a 132 MB (ahora son 112).
- Casi todo el tiempo de Dark Reader en Firefox era preguntarle cosas al navegador, una por una. Cada
  regla que toca un content script son tres objetos que Firefox guarda lo que viva la página, y Dark
  Reader tocaba todas, con cada una de sus declaraciones. Ahora lee su texto (`cssText`): recorrer las
  hojas de GitHub por primera vez pasó de 219 a 112 ms y las de YouTube de 276 a 164; en Chromium, de 41
  a 37 y de 85 a 61. El `cssText` de un `@media` o un `@layer` trae todas sus reglas sin crear ninguna.
- Lo que tarda Dark Reader él solo se suma con un reloj en cada una de sus entradas (`enable`, trozos,
  observers, timers, microtareas), y ahí se ve lo que en la CPU de la página entera se pierde. Por carga, en
  ms, antes y ahora: GitHub, de 1,007 y 993 (primera y segunda visita) a 325 y 283 en Firefox y de 1,001 y
  1,002 a 320 y 334 en Chromium; YouTube, de 1,657 y 1,659 a 440 y 424 y de 1,121 y 1,146 a 428 y 411;
  Wikipedia, de 615 y 343 a 157 y 120 y de 292 y 142 a 123 y 72. Pero de una carga a otra cambia 15 ms, y una
  mejora de cinco no se distingue de una que estorba. El lector de hojas se mide solo: las hojas guardadas de
  un sitio y un iframe nuevo para cada vuelta, porque la primera vez el código corre sin optimizar, y así
  repite con menos de 1 ms. Cada mejora chica del parche se pesó quitándola; las que no se notaban en ningún
  lado salieron.
- Ese texto no es el que escribió el sitio, y tiene trampas: Chromium escribe `all: unset` como cada
  propiedad que existe y puede cambiar de orden un borde físico y uno lógico (ahí manda el último), y un `;`
  o una `}` pueden ir dentro de una cadena, una dirección o un comentario (`findOutside`). Tampoco lo dice
  todo. Si un fondo tiene más capas que valores en `background-size`, Chromium rellena las que faltan con
  otros, y escribe `background-origin` como si fuera también `background-clip`; Firefox escribe
  `border-inline` y `border-block` con el color de su primer lado. A esas reglas se les pregunta
  (`isShortened`): en GitHub son 43 de 17,578. Esas pérdidas salieron de escribir 60,000 reglas al azar y
  volver a leer su texto. Un lector así se comprueba contra lo que el navegador contesta propiedad por
  propiedad, en las hojas reales y en una página llena de trampas: ninguna diferencia en GitHub, Wikipedia
  ni YouTube, y la de trampas encontró dos errores antes de que entraran.
- Una dirección `data:` puede traer una fuente o una imagen entera, y recorrerla letra por letra eran 25 ms
  por cada 6 MB: se salta de comilla a comilla (`skipTo`), y son 2. Lo demás también se recorre de un signo
  al siguiente, con una expresión regular (`findOutside`): de 7 a 10 ms menos de los 100 que tarda en leer
  las hojas de GitHub.
- Meter las reglas oscuras de GitHub una por una con `insertRule` son 31 ms en Firefox y 18 en Chromium;
  de 200 en 200, dentro de un `@media all`, 26 y 16.
- Una hoja que crece mientras se usa la página (styled-components o React Native Web, con `insertRule`)
  hacía salir y volver a entrar todas sus reglas oscuras cada vez, y la página se estilaba entera. Con
  una de 3,000 reglas que recibe tres más 100 veces seguidas, la CPU de la página en la 0.8.2 era de
  8,740 ms en Firefox y 5,594 en Chromium; ahora se leen y entran solo las nuevas (`readChanges`,
  `replaceParts`) y son 837 y 1,701. Sin sobrio, 256 y 411. Lo que queda es preguntar su texto
  a cada regla: una puede cambiar en su lugar sin que nadie avise.
- YouTube le pone una clase a cada `<link>` en cuanto arrancan sus scripts. Dark Reader rehacía una hoja
  por cualquier atributo que cambiara, y ahí leía y armaba dos veces la más grande, de 19,800 reglas.
  Mirando solo los atributos de los que depende una hoja (`observerOptions`) son 140 ms menos en Chromium
  y de 70 a 180 en Firefox. Un perfil no lo enseña, porque suma las dos: hay que contar cuántas veces se
  arma cada hoja.
- Una hoja que llega o cambia mientras Dark Reader todavía lee las demás se armaba sola, con las variables que
  hubiera en ese momento, y otra vez al final con todas. Ahora va con las que llegaron tarde (`addLateStyles`) y
  se arma una vez: una página a la que le llegan varias así pasa de 2,078 a 708 ms de CPU en Firefox y de
  2,996 a 491 en Chromium.
- Cada componente que entra le costaba a Dark Reader otra lectura de la hoja que comparte con los demás y tres
  estilos suyos, dos de ellos vacíos. Ahora la hoja se lee y se hace una vez para todos, y cada uno lleva un
  estilo: 1,500 que adoptan las mismas dos hojas son 675 ms en vez de 1,560 en Firefox y 495 en vez de 1,084
  en Chromium. Con un `<style>` propio en cada uno, la página termina de armarse a los 2.1 s en Firefox y a
  los 2.2 en Chromium; en la 0.8.2, a los 3 todavía no.
- Una tabla con 6,400 celdas con sus colores en `style` (un correo) pasa de 1,453 a 949 ms en Firefox y
  de 790 a 643 en Chromium. Lo que un script mueve en cada cuadro no ahorra nada en Firefox (2,187
  y 2,241): ahí lo que cuesta es que el navegador avise.
- Lo que la página quita, un content script lo puede tener guardado para siempre. Se cuenta con un
  `FinalizationRegistry` en la página y una recolección forzada: de 600 componentes que entraban y salían, la
  0.8.2 no soltaba ninguno, ni los elementos con un estilo o una imagen que esperaban algo. Con el contenido de
  una página de GitHub cambiado veinte veces, su memoria pasaba de 144 a 205 MB en Firefox y de 71 a 114 en
  Chromium; ahora, de 111 a 113 y de 49 a 56 (sin sobrio, de 97 a 114 y de 33 a 38).
- Dark Reader no convierte la imagen de una regla hasta que algo en la página la usa, y mientras la
  busca en lo que la página agrega y en todo elemento que cambia de clase. Si el que cambia es `<html>`
  o `<body>`, es la página entera: en la primera visita a Wikipedia son cinco búsquedas de 49 selectores
  entre 22,000 elementos, 97 ms en Chromium y 55 en Firefox, y de 15 a 30 cada vez que algo les cambia
  una clase al bajar. Ahora ahí solo se buscan los selectores que nombran esa clase, y los que piden algo
  más que clases, un segundo después y una vez por todas (`checkImageSelectorsByClass`).
- `querySelector` con un solo selector va directo a su clase o a su `id`: 0.1 ms en ese artículo. Con una
  lista de dos le pregunta a cada elemento: 1 ms. En un pedazo chico de página conviene al revés, una
  lista con todos (`checkImageSelectors`).
- Los milisegundos de CPU de un trabajo corto que se repite con pausas no sirven para comparar: en las
  pausas el procesador baja su reloj, y hacer menos puede medir más. Con 50 ms entre cambios, leer solo lo
  que cambió de esa hoja salía peor en Firefox (1,425 contra 1,128 ms); uno tras otro, 200 cambios son
  1,628 contra 2,913.
- Lo que se arma por partes se compara contra lo mismo armado de cero, con cambios al azar. Así salieron
  dos errores que ninguna página real enseñó: dos reglas que solo difieren en una variable que nadie usa
  todavía pasaban por la misma, y un color hecho de variables (`rgb(var(--r), 0, 0)`) se quedaba con el
  último valor leído y no con el último declarado.
- Un sitio real no se carga en vivo una y otra vez para medir: YouTube puso su captcha a toda la
  red y Wikipedia contestó 429. Se graba una vez y se repite desde el disco con un proxy local.

Lo que se probó y no se quedó, para no repetirlo:

- En la nueva pestaña: pintar los textos antes que el switcher (159 contra 158 ms), adelantar la
  carga de los scripts desde la primera página (169 contra 162), una nota en `localStorage` con
  los ajustes (99 contra 98), crear la segunda pestaña detrás de la primera y cambiarlas al final
  (las teclas, 27 ms después), una primera página sin hojas de estilo (podía dar un destello
  blanco), las fuentes escritas en el HTML (174 contra 160 en Firefox) y un archivo aparte para la que
  empieza con el foco, con sus scripts ya puestos: recibía teclas hasta 8 ms antes en Firefox, pero su
  dirección salía en la barra, que con `?focus` se queda vacía. Las capturas de la página no la
  enseñan: se ve en una de la ventana, o con `gURLBar.value`.
- En el switcher: ordenar solo las filas que se ven y partir la búsqueda una sola vez, sin
  diferencia.
- En el background: dejar el bloqueo de sitios para 200 ms después de arrancar (46.7 contra 48.2)
  o todo para un timer (47.7, y más CPU).
- En la página de bloqueo: cargar el switcher después de `load` (100 contra 97 en Firefox).
- En el popup y en los ajustes: pedir sus llaves a la vez, como `page.js` en Firefox (97 contra 96 y
  114 contra 116).
- En el detector: no preguntar cuánto mide la página donde no va a mirar (Wikipedia 2,454 contra
  2,479, GitHub 2,558 contra 2,508).
- Al encender el modo oscuro: esperar solo al primer cuadro, sin mirar las hojas (a veces ese cuadro
  tarda, y la tapa se quitaba a los 790 ms en vez de a los 200); en Firefox, esperar siempre a los
  tres primeros (una página chica se destapaba unos 25 ms después); esperar a todas también con la
  página ya leída (en la primera visita a GitHub con Firefox, sus colores a los 2.8 s en vez de a
  los 2.1), y dejar la tapa mientras quedara cualquiera en camino (la que un script agrega, casi
  siempre de fuentes, la dejaba de 0.4 a 1.1 s en vez de 0.05). Y en Firefox, que los scripts
  diferidos de cualquier página vayan primero, como en YouTube: en la segunda visita a GitHub corren
  0.8 s antes, pero sus colores llegan 0.1 s después, y en la primera no gana nada.
- En la primera mirada del detector: que la tapa suelte solo los elementos que él lee en vez de
  apagarse entera. Tarda lo mismo (Wikipedia en Firefox, 56 a 66 ms contra 57 a 65), porque lo que
  suelta el `<body>` lo heredan todos; con el `color-scheme` puesto en cada elemento para que no lo
  hereden, la mirada baja en Chromium de 146 a 48 ms y la carga entera no lo nota (2,794 contra 2,770).
  Tampoco si además las hojas propias de Dark Reader siguen apagadas mientras trabaja y la mirada
  termina con él (2,737 contra 2,760). Y otra mirada en `load` siempre que hubieran cambiado las hojas:
  con Dark Reader puesto son dos recálculos de la página entera, 455 ms de la primera visita a
  Wikipedia en Chromium y 120 de la de GitHub.
- En Dark Reader: buscar los *shadow roots* con `querySelectorAll(':not(…)')` y la lista de los nombres que
  no pueden tener uno (más lento en los dos navegadores que un recorrido), meter las reglas como el texto de
  un `<style>` nuevo (26 y 15 ms en GitHub, lo mismo que de 200 en 200) y poner las imágenes siempre como
  `data:` y no como `blob:` (sin diferencia en Wikipedia con Firefox). Escribir las reglas que cambiaron de
  variable en el siguiente cuadro y no al final de la tarea: escribirlas baja de 23 a 16 ms, pero Dark
  Reader entero tarda lo mismo (363 y 351 ms) y la página en Chromium no baja (1,815 y 1,831). Cuatro
  mejoras chicas: brincar a la siguiente declaración con algo de color (de 2 a 6 ms más en las hojas de
  GitHub y lo mismo en las de YouTube), anotar solo los tipos de variable que cambian en vez de copiarlos
  todos, ver si un `<style>` trae un `@import` antes de quitarle los comentarios y copiar cada nombre de
  propiedad (nada que se note). La regla `::selection`, lo único de su hoja de base que le pesa a Chromium:
  sin ella, 14 ms menos en Wikipedia (1,188 a 1,174 la segunda visita), pero ponerla hasta que alguien
  seleccione algo estila la página entera justo ahí, 0.65 s. Y un primer tramo de 50 ms en vez de 100: en
  GitHub con Firefox la tecla que más espera baja de 104 a 86 ms, pero una página mediana (1,000 reglas) ya
  no termina en él y se estila también bajo la tapa: de 541 a 640 ms de CPU en Firefox, donde además se ve
  40 ms después, y de 345 a 461 en Chromium.
- En la hoja de estilo: cortar solo las animaciones de los elementos que `animationstart` marca
  con un atributo. En Chromium quitaba 50 ms de Wikipedia y 65 de YouTube, pero los esqueletos de
  carga de GitHub se veían moverse 0.4 s mientras Dark Reader trabajaba, y un atributo puesto en
  elementos de la página le llega a los editores que vigilan los suyos.

## Idiomas

`_locales/en` es la fuente; hay 20 idiomas más (los textos de la interfaz) y el README en todos
ellos (`README.<idioma>.md`, con la barra de idiomas arriba), más la ficha de AMO de cada uno en
`docs/amo-listing/`. `test/locales.test.js` exige que cada idioma tenga todas las claves con los
mismos placeholders y `$TOKENS$`, sin rayas, y la descripción del manifest en 132 caracteres o
menos (el límite de Chrome). Un texto nuevo va en todos los idiomas; si cambia el README en inglés,
cambian los demás.

- Las traducciones siempre las hace un modelo barato (Haiku, o GPT Luna), un agente por idioma
  con un mismo brief; nunca el modelo principal. Diego lo pidió así. El modelo principal solo
  escribe el brief y revisa el resultado (test, validación y una mirada en el navegador).
- No se traducen: `sobrio`, `switcher`, `pz`, `px`, `pe`, `pd`, `settings`, `options`, las teclas, `%s` y los
  nombres de productos y fuentes. Sin rayas.
- `cdp.py --lang de` abre Chromium en otro idioma para revisarlas.
- Árabe y hebreo esperan a que las páginas sepan escribir de derecha a izquierda.

## Regresiones conocidas

Las cifras de esta sección corresponden a las pruebas en que se observó cada problema. Úsalas para orientar la comparación, no como medidas del código actual.

- Chrome siempre bloquea el script inline con el que Dark Reader instala su proxy de CSSOM (CSP
  del mundo aislado), y Firefox donde la página prohíbe scripts inline. Sin proxy, Dark Reader
  revisa cada hoja de la página en cada cuadro mientras esté abierta (CPU en reposo y cuadros sin
  parar). Por eso `proxy.js` corre como content script en el mundo de la página (`"world":
  "MAIN"`) y entra después de cada `__darkreader__cleanUp`. El parche quitó el script inline, y con
  él un error de CSP por frame en la consola de Chrome. En una página que ya estaba abierta al
  instalar o al actualizar, Firefox mete los content scripts, `proxy.js` incluido; Chromium no mete
  ninguno hasta que se recarga. `proxy.js` llega también a un iframe `about:blank`.
- Un segundo `DarkReader.enable` con el motor activo se toma por "otra instancia" y no cambia
  nada: para cambiar el tema, `disable` y `enable` en el mismo turno.
- Una `transition-duration` en todos los elementos hace de cada cambio de cada propiedad una
  transición (`transition-property` empieza en `all`): cada recálculo de estilos tardaba el doble
  y GitHub gastaba CPU sin parar en reposo. El CSS solo acorta animaciones; `page.js` termina las
  transiciones de la página en `transitionrun` (siguen llegando `transitionend`), con una pasada
  por cuadro de `document.getAnimations()`: en Chromium `element.getAnimations()` cuesta lo mismo
  que el del documento (~100 ms con miles de transiciones), así que una llamada por evento congela
  la página.
- El detector marca lo que lee con `data-sobrio-still` (una regla fija le quita las transiciones)
  y fuerza un reflow antes de desmarcar. En headless, una transición pendiente no avanza sin
  cuadros: mide después de dos `requestAnimationFrame`.
- El detector apaga las hojas de Dark Reader del documento y de los shadow roots que muestrea
  (`:host`), incluida la adoptada `#__darkreader__adoptedOverride`. Corre en cuanto la página llena la
  ventana (en un host nuevo, antes de encender Dark Reader), en `DOMContentLoaded` si ya hay contenido
  o en `load`; `page.js` lo repite en `load` si cambiaron las hojas de la página (`styleSignature`) y
  la primera no dijo «claro», cuando `<html>` o `<body>` cambian de tema (`themeChanged`) y cuando
  cambia el modo claro u oscuro del sistema. El veredicto se revierte:
  una página que vuelve a ser clara recupera Dark Reader. El fondo negro provisional se quita
  antes de medir o, si Dark Reader sigue trabajando, se apaga junto con sus hojas (tiene su clase,
  `darkreader`).
- Los colores calculados llegan como `oklch()` (Tailwind 4), `lab()`, `color(srgb …)`
  (`color-mix`) o `color(display-p3 …)`: `parseColor` los convierte a sRGB. Sin eso, un sitio
  oscuro moderno quedaba con Dark Reader encima. El negro puro (X, temas OLED) es un tema oscuro
  como cualquiera.
- Un frame sin área (`innerWidth` o `innerHeight` menor que 2: trackers, anuncios ocultos) no
  enciende Dark Reader ni el detector hasta su `resize`, que llega antes de que se pinte.
- Cada frame sigue las excepciones de su propio host y las del sitio de la barra de direcciones
  (`siteState(stored, host, top)`): pz o px apagados en un sitio lo apagan también en sus iframes
  (el artifact de claude.ai vive en `claudeusercontent.com` y salía negro). `page.js` saca el sitio
  de `location.ancestorOrigins` (Chromium y Firefox 158 la tienen); sin ella, o con el origen
  escondido (`"null"`, por la política de referrer), se lo pregunta al background (`top-host`), que
  lo lee de la pestaña.
- La excepción del reproductor de YouTube (`:not(#movie_player *)`) solo entra en hosts de
  YouTube: en cualquier otro sitio hace cada recálculo 6 a 9 % más lento sin servir de nada.
- Firefox no muestra en `document.styleSheets` del mundo de la página las hojas que inserta una
  extensión: las pruebas del detector desde la página solo valen en Chromium.
- Velocidad: un `ratechange` dentro de 1.5 s después de `emptied`/`loadstart` es el sitio
  reiniciando (se reaplica); fuera de esa ventana es la persona usando el menú del sitio (se
  respeta). `emptied` llega antes que el `ratechange` de un `load()`; `loadstart`, después.
- El switcher frena en `window` (captura) teclas, `beforeinput`, `input` y composición, para que
  la página no lea lo que se escribe; por eso el escudo llama a `update` él mismo.
- `focusPage`: ni `focus()` ni navegar la pestaña (`tabs.update`) le quitan el foco a la barra
  de direcciones. Solo una pestaña que la extensión crea con otra dirección empieza con la página
  enfocada, así que se crea una nueva con `?focus` en el mismo lugar y se cierra la original
  (como New Tab Override). `tabs.create` con `cookieStoreId` pide el permiso `cookies`, incluso
  `firefox-default`: no se pasa, y en una pestaña de contenedor no se hace.
- Chrome lanza un `TypeError` en el momento de la llamada (no rechaza la promesa) ante una
  propiedad que no conoce, como `loadReplace` de Firefox.
- Chrome llama `chrome://newtab/` a la pestaña donde está la nueva pestaña de sobrio: para saber
  si un mensaje viene de ella, `sender.url`, no `tab.url`.
- Un `<svg>` no tiene la propiedad `hidden` de HTML: se oculta con `toggleAttribute('hidden')`.
- Firefox abre al arrancar y en cada ventana nueva la página de inicio (`about:home`), no la nueva
  pestaña. El .xpi de `pack.sh` agrega `chrome_settings_overrides.homepage`; `manifest.json` no la
  lleva porque Chrome en Windows y macOS no carga una extensión con una página de inicio que no sea
  http(s) (en Linux ignora la clave), y Chrome carga el zip o esta carpeta. Se prueba con
  `marionette.py dist/sobrio-<versión>.xpi` (temporal: el Firefox oficial no instala sin firma).
  Como el botón de inicio lleva a la nueva pestaña dentro de una pestaña con historial, `takeFocus`
  no la reemplaza si `history.length > 1`: se perdería ese historial.
- En headless, Marionette simula el foco de Firefox: la barra de direcciones lo tiene en la
  primera página de la nueva pestaña y la página en la segunda (`doc.hasFocus()`), y así lo mide
  `newtablag.py`. En Xvfb sin gestor de ventanas no enfoca nada. Un cambio a `takeFocus` se prueba
  además a mano en una ventana de verdad.
- ChatGPT: con el corte de animaciones, la vista se va moviendo sola mientras genera si uno
  subió un poco. No es un elemento puntual (devolver la animación de las palabras, las
  transiciones o las animaciones del hilo con un snippet no lo arregló), así que chatgpt.com va
  en `animOff` por defecto: ahí el CSS de sobrio aplica sin el corte. ChatGPT con sesión no
  genera en un navegador automatizado (`cloudflare_challenge`); sin sesión el streaming llega a
  chorros o de golpe y no sirve para medir.
- Alt+letra choca con atajos del navegador (Alt+D va a la barra de direcciones) y Marionette no
  aplica Alt en Firefox: en pruebas, Ctrl+Shift.
- Dark Reader decide si una variable CSS es un color con la primera definición que lee. YouTube
  declara sus variables de tema como `initial` en `:root` antes de darles color, y su barra
  quedaba blanca: para el parche, una palabra global (`initial`, `inherit`, `unset`, `revert`) en una
  variable de `:root` o `html` no es un valor, y la salta.
- Dark Reader reconstruía una regla en su lugar (`deleteRule(i)` y luego `insertRule(texto, i)`)
  cada vez que aprendía el tipo de otra variable que declara. Las reglas de tema de GitHub
  declaran cientos y se parseaban cientos de veces: 1.7 s de CPU en la carga. El parche la escribe una
  vez, al terminar la tarea (`writeOutdated`). Sus índices no cambian.
- Dark Reader guardaba cada color que hace en una variable de `:root` y la usaba con el mismo color de
  reserva: `var(--darkreader-text-ff0000, #ff1a1a)`. El parche pone el color solo en la regla: los
  colores son los mismos, y uno nuevo ya no vuelve a estilar la página entera (ver «Velocidad»).
- Lo que Dark Reader hacía mal y el parche arregla, para no volver a ello al portarlo. Casi todo lo recorre
  `tools/darkroads.py`: de sus 83 rutas, en la 0.8.2 salían mal 48 en Firefox y 37 en
  Chromium.
  - Hojas adoptadas: en Firefox, una página o un componente cuyas hojas suman una sola regla se quedaba
    claro entero (a la lista de la página no se le puede pasar una función de este mundo:
    `getSourceSheets`). Al cambiar de tema, un color que solo ellas tenían se quedaba con el del tema
    anterior, y una que cambiaba cuando nadie en la página la tenía conservaba su versión oscura de antes
    (`setOutdated`). También una que ya estaba puesta cuando arranca Dark Reader: el proxy que avisa de los
    cambios entra con él y no sabía quién la tenía (`tellOfAdoptedSheets`). Y si la página volvía a poner
    las mismas, el componente se quedaba claro para siempre. La imagen de una, para algo que ya estaba
    dentro del componente, no se convertía nunca.
  - Reglas: una que la página borraba dejaba puesta su versión oscura; una que el navegador no acepta, o una
    hoja que falla, paraba el trabajo entero (`attempt`), y `@page :first` pasaba por una regla de estilo.
    En una con otras dentro, las declaraciones de después de ellas, o puestas directo en su `@media`, se
    quedaban claras: de 25 páginas al azar con reglas así, la 0.8.2 saca mal las 25. En Firefox, el icono de
    una de ellas (`&.abierto`) no se encontraba nunca, y el de `&:hover`, si era de otro sitio, podía pedir
    que se invirtiera la página entera: eso es `&` fuera de su regla (`wholeSelector`).
  - `<link>` y `<style>`: con otra dirección, un `<link>` se quedaba con los colores de la hoja anterior, y
    uno que se mueve podía quedarse sin ninguno, porque el navegador le vuelve a traer su hoja
    (`waitForAnotherSheet`); una hoja que pasa a ser de impresión los dejaba puestos, y los de una con
    `media` (ventanas angostas, `(prefers-color-scheme: dark)`, `not all`) se veían siempre
    (`getDarkMedia`).
  - Sombras y degradados: una sombra cuyo último color no se puede leer (`currentcolor`, una variable) se
    cortaba a la mitad y con ella el resto de su regla; en un degradado, un color con `calc()` pasaba por
    dos paradas, uno con dos posiciones se quedaba claro, y con un paréntesis dentro de otro salía roto.
  - Variables: de qué era cada una dependía del orden. Con tres en cadena (`--boton: var(--primario)`,
    `--primario: var(--azul)`, `--azul: #06c`), declaradas de abajo hacia arriba como se acostumbra, la
    última no era de nada, y lo que pedía la primera se quedaba sin color hasta que otra hoja hiciera revisar
    todo otra vez. Y una que se usa en un `background` y además como texto perdía lo primero si su valor
    venía después: ese fondo se quedaba claro. Con declaraciones al azar pasaba en 362 de 2,000 grupos.
  - Un *shadow root* que se le pone a un elemento que ya estaba, dentro de otro componente: no se encontraba,
    y se quedaba claro entero.
  - Colores en `style`: los de un *shadow root* que se agrega a un elemento que ya estaba (un componente
    definido tarde) o que se llena o se escribe otra vez después (`watchShadowRootForInlineStyles`,
    `restoreShadowStaticStyles`); los que llegan en varias tareas del mismo cuadro, o mientras algo se mueve
    con un script, que podían tardar dos segundos o no llegar (`watchInlineAttributes`); los que cambian con
    el elemento fuera de la página, y una variable declarada o usada ahí si después se sabe de qué es
    (`followInlineVariable`): `background: var(--fondo, white)` se quedaba claro. Al quitar de ahí un
    `background` con variable, el elemento se quedaba sin ningún fondo (`inlineOverrides`); al quitarle un
    atributo de color (`bgcolor`, `stroke`), el color que seguía en su `style` podía quedarse claro; y una
    variable que el `style` dejaba de declarar seguía puesta en su versión oscura (`lapsed`).
  - Lo que espera a que la página cargue. El código de Dark Reader duerme hasta que hace falta y puede
    arrancar con la página ya leída y todavía sin cargar; el original solo se entera de que terminó de cargar
    si arrancó antes de que se leyera. Los iconos SVG con su color en `fill` se quedaban como venían, negros
    sobre negro (en la copia de un video de YouTube, con Firefox, en 2 de 24 cargas de la 0.8.2; también en
    las de MDN, Tailwind, la BBC y web.dev).
  - Colores que Dark Reader no sabe leer (`oklch()`, `oklab()`, `color-mix()`): los pinta en un canvas de un
    pixel y los vuelve a leer, y no lo limpiaba. Uno con transparencia salía mezclado con el anterior, y
    distinto según en qué orden se leyeran las hojas (`domParseColor`).
  - Imágenes: la de un `::before` sin nada delante (también `a > ::before`) no se convertía nunca, ni la de
    otros pseudoelementos (`::marker`, `::first-letter`, la cruz de un campo de búsqueda), que se buscaban
    como si fueran elementos, ni la de un estado (`:hover`, `:checked`, `[aria-expanded]`, `[open]`), del que
    nadie avisa (`getImageSelector`), ni la del propio componente (`:host`), ni la de algo dentro de uno que
    cambia de clase después (`watchClasses`). Y una que no se puede leer, pedida por dos reglas a la vez,
    dejaba sin imagen a la segunda (en la copia de MDN con Chromium, 30 iconos en 5 de 8 cargas).
  - Lo que la página quita se quedaba en memoria para siempre (ver «Velocidad»), y al apagar el modo oscuro
    cada componente se quedaba con uno de sus estilos.
- Muchas reglas en un solo texto entran más rápido (ver «Velocidad»), pero un paréntesis sin cerrar en una
  se lleva a todas las que siguen; de una en una, como las mete el original, solo se perdía esa. Salía de
  una sombra con una variable dentro de otra. No le pasaba a ninguna página guardada y lo encontraron reglas
  al azar: ahora un valor así se deja fuera (`isClosed`).
- Sigue como en el original, porque el navegador no lo dice o porque cuesta: un atajo con una variable y luego
  uno de sus lados (`border: 1px solid var(--linea); border-left: 0`), cuyo texto sale vacío, en una regla de
  un `<link>` o que entra con `insertRule` (las miniaturas de Wikipedia conservan así un filo gris claro); en
  un degradado con variables solo se convierten las variables; si una variable es un color lo dice la primera
  vez que se declara; un color puesto en un `style` con `!important`, porque ninguna hoja le gana; y la imagen
  de algo que llega a su regla porque cambia la clase de un hermano (`.abierto + .icono`) o un atributo que no
  es de estado (`[title]`), que se queda como venía hasta que algo cambie en él o en la página. También la de
  un estado (`:hover`, `[open]`) si es un archivo y no viene en la hoja como `data:`.
- Un color hecho de variables (`rgba(var(--bs-link-color-rgb), 1)`) toma el último valor declarado en las
  hojas leídas hasta ese momento, sea de quien sea: así es Dark Reader. En la 0.8.2 dependía además de
  cuántas veces se había leído cada hoja, y los enlaces de Bootstrap salían de un azul o de otro según la
  carga; ahora cada una se lee una vez y siempre sale el mismo.
- En Firefox, sin ninguna extensión, los *shadow roots* que adoptan las mismas hojas no siempre ven el cambio
  de una de sus reglas (`deleteRule`, `insertRule`, `rule.style`). Los estilos de una lista de hojas los
  calcula una vez para todos los que la tienen y los busca por la lista, que es la misma aunque una regla
  haya cambiado; solo los rehace para el que tenga justo los que están guardados. El que tiene otros, porque
  acaba de entrar o porque algo le volvió a poner su lista, se queda con los de antes, para siempre: en una
  página de prueba, de 15 a 18 de 240 en el primer caso y de 57 a 62 de 180 en el segundo. Con `replaceSync`
  no pasa, porque para él la hoja ya es otra. En el parche, cada hoja oscura que comparten va con una vacía a
  la que se le hace `replaceSync` después de cada cambio (`overrideChanged`), y no queda ninguno. Antes se
  probó darle otra vez una de sus hojas al que acababa de entrar: lo curaba a él, pero lo dejaba con otros
  estilos que sus vecinos, y en el siguiente cambio fallaba otro: 3 de 10 corridas de las rutas. Le pasaba a
  la imagen convertida de una hoja compartida y a una variable cuyo uso llega con otro componente, también en
  la 0.8.2.
- Dark Reader invierte una imagen clara y opaca (una foto chica salía en negativo) y esconde una
  grande. `page.js` mira cada imagen que Dark Reader lee, las de otros sitios por
  `fetchThroughBackground` y las del mismo por el `fetch` de su mundo (Dark Reader las baja él
  mismo), y a una foto le pasa un cuadro gris que deja como está. Las grandes siguen siendo
  suyas: esconder una clara mantiene legible el texto encima. Dark Reader no pide por CORS
  imágenes `http`, con puerto, de IP o de `.test`: eso se prueba con imágenes del mismo sitio.
- Dark Reader no toca `<img>` ni `<video>`. `page.js` oscurece las grandes con texto encima que no
  está en una caja propia (el inicio de sesión de Meta) e invierte las chicas oscuras sobre fondo
  transparente (el logotipo de Wikipedia), cada una al entrar en pantalla. El texto encima de una
  foto puede venir dibujado en la foto (las tarjetas de Amazon): eso no se toca. El `load` de una
  imagen no llega a `window`, se escucha en `document`. Un `<video>` solo se oscurece si es fondo
  (silenciado y en loop): sobre un reproductor el texto es su propia interfaz, y en YouTube la
  tarjeta de un anuncio dejaba oscuro el video (es el mismo `<video>` para el anuncio y el video).
- El switcher abre dibujado, con los colores del tema, en la tecla misma: no espera nada. La
  lista llega unos milisegundos después (o ya está, por la tecla Ctrl o por la vez anterior en la
  página) y hasta entonces no muestra bookmarks, no salta a un motor y un Enter la espera. Solo
  donde no hay `page.js` (una pestaña de antes de instalar) se queda transparente hasta saber el
  tema, máximo 150 ms. Los bookmarks de Diego son alias (`g`, `yt`, `pi`): un título igual a la
  búsqueda va primero, sobre la memoria y los más nuevos.
- `scripting.executeScript` sin `injectImmediately` espera a `document_idle`: en una página que
  tardaba 3 s en cargar, el switcher salía 2.4 s después de Ctrl+Space, y lo tecleado mientras
  tanto se iba a la página (y a sus atajos).
- Firefox le da cada tecla a la página antes de correr sus propios atajos, también los comandos
  de una extensión, y si la página hace `preventDefault` el comando no corre. Chrome se queda la
  tecla de un comando y la página nunca la ve (sí ve el Ctrl solo). Probarlo en Chromium pide
  teclas del sistema: `Xvfb`, un Chromium con ventana (`--ozone-platform=x11`) y
  `xdotool key ctrl+space`; las de CDP van directo a la página. Con "Bloquear" en el permiso
  "Anular atajos de teclado" de un sitio (o `permissions.default.shortcuts` en 2), Firefox
  tampoco le da la tecla a la página y el switcher abre por el background.
- En Firefox un mensaje con miles de objetos es lento: la lista de 1,500 bookmarks tardaba 50 ms
  en llegar a la página y como un solo texto JSON tarda 8. `bookmarks.getTree()` tarda ahí de 60
  a 90 ms, el background se detiene a los 30 s sin trabajo (despertarlo cuesta unos 45 ms; la
  preferencia `extensions.background.idle.timeout` lo alarga) y `storage.local` desde un content
  script tarda unos 20 ms contra 3 desde el background. Por eso el texto de los bookmarks vive en
  `storage.session` y la memoria viaja en el mismo mensaje. Un background recién despertado
  contesta con el texto guardado (`checked: false`) y el switcher vuelve a pedir el verificado.
- Cada tecla en el switcher corre la búsqueda y redibuja la lista en la misma tarea: con 1,500
  bookmarks eran 21 ms por tecla en Firefox (10 de búsqueda, 11 de dibujar 50 filas). `match.js`
  puntúa todos sin construir nada y solo arma los que se muestran; `switcher.js` dibuja en la
  tecla las filas que caben en pantalla y el resto 60 ms después, con un solo listener para toda
  la lista, y no llama `scrollIntoView` al redibujar (obliga a calcular el layout en el acto).
  Quedó en 3 a 13 ms.
- Marionette apaga cosas de Firefox que una persona sí tiene: el retraso de teclas tras navegar
  (`dom.input_events.security.minNumTicks` 3 y `minTimeElapsedInMS` 100: la página no recibe
  teclas en los primeros 100 ms y 3 cuadros de cada carga) y el aviso de script lento. Para
  medir como en un Firefox real hay que devolverlos, más
  `dom.input_events.security.isUserInputHandlingDelayTest=true` para que el retraso alcance a las
  teclas sintéticas: `loadlag.py` ya lo hace. Por sí solo pesa poco (en Wikipedia la primera tecla
  llega a los 238 ms de empezar la carga con él y a los 160 sin él), pero lo que atrase esos tres
  cuadros atrasa también la primera tecla.
- Dark Reader procesaba todas las hojas de una página en una sola tarea y mientras tanto la
  página no atendía ni una tecla: en GitHub claro 1.2 s (347 ms casando variables y 779
  reescribiendo 17,600 reglas), en YouTube claro 1 s (21,900 reglas en una hoja que llega
  después del arranque). Con el parche, la peor espera de una tecla durante la carga
  (`tools/loadlag.py`) bajó en GitHub de 950 ms (hasta 1,650 en algunas visitas) a 125, y en
  YouTube de 1,018 a unos 450 (sin sobrio son 380, de YouTube); Wikipedia sigue en 98, de un
  jalón. Los colores finales llegan unos 100 ms después que antes en GitHub (1,388 a 1,498; la
  página se ve antes, tapada). En CPU, en Firefox la primera visita a GitHub cuesta 21 % menos
  (las reglas ya no se reconstruyen cientos de veces) y las siguientes 7 % más (la página se
  estila una vez bajo la tapa y otra al quitarla); en Chromium, 25 % menos de hilo principal.
  Con el tema oscuro propio del sitio Dark Reader ni arranca.
- Lecciones de ese parche. Partir sin prioridad (`MessageChannel`) dejaba pasar todas las tareas
  de la página entre trozo y trozo: los colores finales llegaban 1 s tarde (2.35 s en GitHub).
  Una hoja que no se podía leer al recoger variables pero sí al dibujar se dibujaba sin sus
  variables y ya no se corregía (un `background: var(--x, #eee)` con respaldo no se suscribe a
  nada): solo se dibuja lo ya recogido. Los vigilantes arrancan después de recoger variables, o
  el de estilos en línea mete un `matchVariablesAndDependents` a medias. La tapa de sobrio no
  debe parecerle a Dark Reader una hoja de la página (clase `darkreader`). Para saber si la
  salida cambió: copias locales de las hojas reales de un sitio en una página propia, encender
  el modo oscuro con la página ya cargada (`darkOff` puesto y luego quitado) y comparar las
  reglas de cada `style.darkreader`: sale idéntico. Durante la carga el propio Dark Reader sin
  parche varía entre corridas (qué hojas habían cargado), y en Chromium una imagen generada
  puede salir como `blob:` en vez de `data:`. Decidir si partir por el número de reglas falla:
  las hojas que anidan reglas en `@media` o `@layer` parecen chicas, y veinte hojas medianas
  que llegan juntas suman un segundo; decide el tiempo (el primer tramo largo). Un banco con
  `privacy.reduceTimerPrecision` apagado escondió ese caso: las cifras buenas son las de
  `loadlag.py`, sin preferencias. Lo que queda sin partir: el recorrido del
  DOM con que arrancan sus vigilantes (de 3 a 58 ms en Firefox, uno solo para todos) y rehacer el CSS
  de una hoja ya oscurecida.
- Pruebas de navegador que conviene repetir: Wikipedia queda negra; GitHub con `--dark` usa su
  tema propio y sin él queda negro; `pz`/`px`/`pe`, la pausa `pd` y los ajustes cambian en vivo; un sitio
  excluido con `pe` recarga sin una hoja, una marca ni un cuadro negro de sobrio; el switcher en
  GitHub no deja pasar la `s` al sitio; Ctrl+Space en una página que sigue cargando (sale al
  momento y lo tecleado no llega a la página), con el foco dentro de un iframe y en una pestaña
  de antes de instalar; una página pesada cuadro por cuadro (ninguna caja clara mientras Dark
  Reader trabaja, la tapa quitada y todas sus hojas encendidas al final), apagar el modo oscuro
  a media carga y una pestaña que carga en segundo plano; la nueva pestaña con cada estilo y diseño; velocidad con
  un `<audio>` local; el autoplay con una página con `<audio autoplay>` y `--autoplay`; grabar un
  atajo en los ajustes con teclas reales; el flash con una página de CSS blanco; YouTube con la
  barra de arriba negra; el logotipo de Wikipedia visible. En claro (el `userContent.css` de
  `theme preview <tema> --mode light --profile lyceum` en dot, con `--user-content`): Wikipedia y
  GitHub en papel, una página oscura propia sin Dark Reader, los bordes grises sin color vivo,
  ajustes, nueva pestaña, popup y switcher en papel, sin tapa negra al arrancar (un script al
  inicio del `<head>` no la encuentra, tampoco en un iframe `srcdoc`), y en oscuro todo como antes.

## Publicar

Cada push a `main` lleva versión nueva: nada se queda en `main` sin publicar. Si los cambios ocupan
varios commits, se empujan juntos con una sola versión. Sube el último número salvo que se pida otro:

1. Sube la versión en `manifest.json` y haz el último commit, `release <versión>`. Empuja `main`.
2. Corre `gh workflow run release.yml --ref main` y espera a que pase: valida contra AMO sin mandar nada.
3. Empuja el tag `v<versión>`. La versión está publicada cuando ese workflow termina bien, no antes.

El workflow `release` revisa que el tag coincida, corre los tests, arma el paquete y crea el release de GitHub
con el zip y el xpi. Si la variable del repo `AMO_PUBLISH` vale `true`, además manda el xpi a
addons.mozilla.org con los secretos `AMO_JWT_ISSUER` y `AMO_JWT_SECRET`, con las notas del release
y las notas para revisores de `docs/amo.md`. Correrlo a mano (Actions › Release › Run workflow)
solo valida el paquete y las llaves contra AMO, sin mandar nada. Cada versión que llega a AMO
entra a revisión. Se registró `AMO_PUBLISH=true` el 2026-11-24; revisa su valor antes de publicar.

- AMO bloquea algunas IPs de los runners de GitHub ("The IP address has been blocked", HTTP 403):
  "Re-run failed jobs" lo intenta desde otra máquina; el release de GitHub ya creado se queda.
- AMO rechaza la versión entera si las notas para revisores pasan de 3000 caracteres
  (`test/amo.test.js` lo revisa). Por eso la 0.4.6 no llegó a AMO y salió la 0.4.7.

## Commits

En inglés, minúsculas, cortos y sin trailers.
