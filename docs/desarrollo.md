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
la página que se queda.

## Velocidad: cifras y lecciones

Medido del 24 al 27 de diciembre de 2026 en freya, sin ventana, contra la 0.8.2 con el comando
`pe`: la mediana (y los cuartiles), con las dos versiones alternadas en la misma tanda y, en
Firefox, con el .xpi. GitHub, YouTube y Wikipedia salieron de una copia en disco. Son para comparar
con la versión siguiente en la misma máquina, no para prometerlas en otra.

Las de esta sección son de antes del último parche de Dark Reader. Con el que lleva la 0.9.0, la CPU de una
segunda visita baja más (28 de diciembre, 5 a 10 visitas): en Firefox, GitHub de 3,573 a 2,228 ms,
Wikipedia de 2,698 a 1,725 y YouTube de 7,244 a 5,026; en Chromium, de 2,531 a 1,674, de 1,406 a 1,191 y de
3,942 a 2,965. Falta repetir las demás.

| Qué (ms) | Firefox antes | después | Chromium antes | después |
|---|---|---|---|---|
| Nueva pestaña, primer cuadro completo | 175 (159-181) | 162 (158-165) | 156 (146-165) | 136 (127-141) |
| Nueva pestaña, el switcher recibe teclas | 158 (134-165) | 140 (130-144) | 148 (137-155) | 132 (124-138) |
| Con `focusPage` apagado, primer cuadro completo | 97 (94-100) | 108 (96-113) | 103 (95-106) | 106 (99-110) |
| Abrir el switcher, primera vez en la página | 25.2 (24.0-27.9) | 23.5 (22.1-23.8) | 43.7 (43.4-44.0) | 25.7 (25.3-26.0) |
| Una tecla en el switcher | 5.9 (5.3-6.4) | 5.0 (4.4-5.3) | 5.2 (4.9-5.7) | 3.8 (3.2-4.1) |
| Despertar el background | 52.0 (48.0-54.2) | 45.7 (43.3-47.5) | 45.1 (42.8-45.8) | 44.1 (40.0-45.0) |
| Un frame, de navegar a sus ajustes puestos | 47.4 (37.3-50.3) | 41.4 (35.9-44.2) | 50.4 (46.3-53.5) | 42.4 (39.7-45.8) |
| Página con 60 iframes, CPU de las páginas | 1,788 (1,570-2,048) | 1,606 (1,382-1,835) | 2,032 (1,781-2,292) | 1,536 (1,442-1,588) |
| La misma, CPU del navegador | 991 (955-1,049) | 993 (963-1,060) | 1,149 (1,126-1,174) | 1,012 (986-1,043) |
| Ajustes, la sección a la vista | 113 (108-137) | 108 (103-131) | 49 (46-52) | 45 (43-48) |
| Página de bloqueo | 110 (99-113) | 104 (94-114) | 45 (40-49) | 45 (41-46) |
| Popup | 96 (92-100) | 98 (96-100) | 48 (45-53) | 47 (42-54) |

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
| GitHub, primera visita, con sus colores | 2.34 (2.25-2.43) | 2.11 (2.07-2.20) | 2.37 (2.24-2.43) | 1.94 (1.94-2.04) |
| GitHub, segunda visita | 1.60 (1.54-1.61) | 1.48 (1.45-1.51) | 2.23 (2.21-2.23) | 1.81 (1.78-1.85) |
| Wikipedia, primera visita | 1.23 (1.21-1.30) | 0.99 (0.98-1.01) | 1.83 (1.74-1.86) | 1.08 (0.98-1.17) |
| Wikipedia, segunda visita | 1.08 (1.03-1.09) | 0.82 (0.78-0.88) | 1.25 (0.50-1.27) | 0.49 (0.46-0.51) |
| YouTube, primera visita | 3.35 (3.34-3.40) | 2.85 (2.85-2.89) | 2.98 (2.95-2.99) | 2.68 (2.66-2.70) |
| YouTube, segunda visita | 3.06 (3.05-3.08) | 2.52 (2.48-2.58) | 2.71 (2.71-2.72) | 2.50 (2.48-2.51) |
| GitHub, primera visita, CPU en ms | 3,953 (3,947-4,097) | 3,509 (3,489-3,665) | 2,575 (2,546-2,587) | 2,314 (2,306-2,348) |
| GitHub, segunda visita | 3,482 (3,469-3,535) | 3,170 (3,119-3,179) | 2,487 (2,461-2,494) | 2,310 (2,286-2,340) |
| Wikipedia, primera visita | 4,519 (4,334-4,657) | 3,581 (3,539-3,654) | 3,002 (2,930-3,066) | 2,784 (2,724-2,823) |
| Wikipedia, segunda visita | 2,607 (2,480-2,747) | 1,946 (1,937-2,012) | 1,395 (1,346-1,407) | 1,334 (1,294-1,360) |
| YouTube, primera visita | 7,508 (7,321-7,531) | 6,461 (6,423-6,519) | 4,103 (3,998-4,128) | 3,758 (3,694-3,768) |
| YouTube, segunda visita | 7,201 (7,191-7,251) | 6,050 (6,031-6,122) | 3,937 (3,921-3,972) | 3,506 (3,485-3,511) |
| Con tema oscuro propio (Wikipedia oscura), primera visita | 3,062 (3,008-3,116) | 2,245 (2,231-2,258) | 1,834 (1,783-1,843) | 1,424 (1,416-1,438) |
| La misma, segunda visita | 1,172 (1,129-1,215) | 1,093 (992-1,194) | 1,042 (1,040-1,050) | 854 (813-1,024) |
| Llegar a una pestaña que cargó atrás, GitHub, en ms | 1,103 (1,064-1,135) | 23 (15-31) | 1,100 (1,095-1,111) | 77 (74-80) |
| La misma, Wikipedia | 599 (591-607) | 79 (76-82) | 940 (930-948) | 500 (496-503) |
| Si nadie llega a verla, su CPU, GitHub | 1,741 (1,740-1,741) | 3,141 (3,114-3,168) | 1,587 (1,536-1,638) | 2,661 (2,661-2,661) |
| La misma, Wikipedia | 1,248 (1,240-1,255) | 2,168 (2,163-2,174) | 1,933 (1,906-1,960) | 1,882 (1,870-1,895) |
| Lo más que espera una tecla al cargar, GitHub | 137 (129-144) | 127 (110-153) | | |
| Lo mismo, Wikipedia | 182 (176-191) | 116 (110-122) | | |
| La primera tecla que recibe la página, GitHub | 190 (159-306) | 215 (158-283) | | |
| La misma, Wikipedia | 278 (245-297) | 276 (232-293) | | |
| `load` de la página, Wikipedia, segunda visita | 363 (333-404) | 802 (751-811) | 1,221 (1,198-1,254) | 1,169 (1,146-1,188) |

Igual que antes: el popup, la página de bloqueo en Chromium, el switcher en una página que sigue
cargando (13 ms en `keylag.py`), la memoria (con GitHub abierto, 145 y 148 MB en Firefox), el reposo
(en la segunda visita a YouTube con Chromium, una recolección de basura de 90 ms cae ahora después
de cargar) y la primera tecla. Esa entra en GitHub a los 165 o a los 290 ms, según si llega antes o
después del primer tramo de Dark Reader, y la mediana salta de una a otra según la tanda: contando
varias, pasó de los 230 en 102 de 222 visitas antes y en 108 ahora, que no alcanza para
distinguirlas. La segunda visita a Wikipedia en Chromium también tenía dos modos, 0.5 y 1.27 s (9 de
15): quedó el primero.

Más lento que antes: la nueva pestaña con `focusPage` apagado, hasta un cuadro, que es lo que cuesta
que `newtab.html` no cargue lo que casi nunca usa, y una pestaña detrás que nadie llega a ver, que
ahora gasta la CPU de Dark Reader y su memoria (con GitHub, de 30 a 41 MB). En Firefox, en la
segunda visita a Wikipedia, los scripts que la página carga aparte corren después de Dark Reader, no
antes: los colores llegan 0.3 s antes y su `load`, 0.4 s después. Y al teclear mientras carga
GitHub, el recolector de basura de Firefox lo detiene 0.3 s o más en 9 de cada 100 visitas que
siguen a otra; antes, en 3 (abajo se explica).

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
- La `animation-duration` en `*` es de lejos lo más caro de la hoja de sobrio en Chromium:
  recalcular los estilos de Wikipedia entera (22,000 elementos) tarda 106 ms sin sobrio, 147 con
  ella y 116 con la hoja sin esa regla. En Firefox no pesa. Juntar las demás reglas de `*` en una
  ahorra menos de lo que varía.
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
  `MOZ_LOG=IndexedDB:5`). Les pasó a 5 de 93 perfiles nuevos, con cualquier versión, y a ninguno de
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
  la página en Chromium; 768 con un apunte por esquema).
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
  recoge Firefox mientras carga la que sigue. En GitHub deja medio millón de objetos, la mitad de Dark
  Reader, y son 450 ms de su recolector de ciclos, en tajadas de unos 40. Pero si lleva dos segundos,
  o si le toca turno a la recolección normal, termina de un jalón: medio segundo sin atender teclas,
  más de uno si se juntaron varias páginas (el aviso `cycle-collection-statistics` lo cuenta, con
  `javascript.options.mem.notify`). El trabajo y lo que dura cada paro son los de la 0.8.2, pero ahora
  caen más con alguien tecleando: en 49 de 550 visitas contra 11 de 400. Sin teclear, en 15 de 200
  contra 10 de 200, que no alcanza para distinguirlas. Al irse la página, `forget` (en el parche de
  Dark Reader) le quita su parte al recolector: 317 ms por visita. Los paros salen casi igual de
  seguido, pero duran la mitad (246 ms de mediana en vez de 508), y de 300 ms o más quedan 5 en 200
  visitas.
- Algo que pasa en una de cada veinte cargas se cuenta con cientos, y con estancias al azar. En 48
  visitas esos paros salían iguales en las dos versiones, y en 120 a intervalos fijos parecía que
  antes nunca los había.
- Lo que un content script usa de llave en un `WeakMap` o guarda en un `WeakSet` (una regla, un
  nodo), Firefox ya no lo suelta hasta que la página se va, aunque nadie más lo tenga. Dark Reader
  lo hacía con cada regla: en GitHub, sin esos conjuntos y con un objeto por variable declarada en
  vez de una docena, la página pasa de 149 a 135 MB.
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
  "MAIN"`) y entra después de cada `__darkreader__cleanUp` si el script inline no corrió. El
  error de CSP por frame en la consola de Chrome sigue siendo esperado.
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
  quedaba blanca: en el mundo de la extensión (`boot.js`), una variable de `:root` o `html` con una
  palabra global (`initial`, `inherit`, `unset`, `revert`) se lee vacía y Dark Reader la salta.
- Dark Reader reconstruye una regla en su lugar (`deleteRule(i)` y luego `insertRule(texto, i)`)
  cada vez que aprende el tipo de otra variable que declara. Las reglas de tema de GitHub
  declaran cientos y se parseaban cientos de veces: 1.7 s de CPU en la carga. `boot.js` le deja
  un marcador vacío y pone el texto final al terminar la tarea, una vez. Sus índices no cambian.
- Dark Reader guarda cada color que hace en una variable de `:root` y la usa con el mismo color de
  reserva: `var(--darkreader-text-ff0000, #ff1a1a)`. `boot.js` no deja que las escriba y pone el
  color solo en la regla (`plainColors`): los colores son los mismos, y uno nuevo ya no vuelve a
  estilar la página entera (ver «Velocidad»). Una versión que usara la variable sin la reserva
  perdería esos colores: `test/boot.test.js` lo revisa.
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
  `loadlag.py`, sin preferencias. Lo que queda sin partir: los recorridos del DOM con que
  arrancan sus vigilantes (unos 45 ms cada uno en GitHub) y rehacer el CSS de una hoja ya
  oscurecida.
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

Solo cuando se solicite publicar una versión, sube la versión en `manifest.json`, haz commit en `main` y empuja el tag `v<versión>`. El workflow
`release` revisa que el tag coincida, corre los tests, arma el paquete y crea el release de GitHub
con el zip y el xpi. Si la variable del repo `AMO_PUBLISH` vale `true`, además manda el xpi a
addons.mozilla.org con los secretos `AMO_JWT_ISSUER` y `AMO_JWT_SECRET`, con las notas del release
y las notas para revisores de `docs/amo.md`. Correrlo a mano (Actions › Release › Run workflow)
solo valida el paquete y las llaves contra AMO, sin mandar nada. Cada versión que llega a AMO
entra a revisión: no mandar varias seguidas. Se registró `AMO_PUBLISH=true` el 2026-11-24; revisa su valor antes de publicar.

- AMO bloquea algunas IPs de los runners de GitHub ("The IP address has been blocked", HTTP 403):
  "Re-run failed jobs" lo intenta desde otra máquina; el release de GitHub ya creado se queda.
- AMO rechaza la versión entera si las notas para revisores pasan de 3000 caracteres
  (`test/amo.test.js` lo revisa). Por eso la 0.4.6 no llegó a AMO y salió la 0.4.7.

## Commits

En inglés, minúsculas, cortos y sin trailers.
