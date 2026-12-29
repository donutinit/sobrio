# Desarrollo de sobrio

Primero corre `node --test`. Si cambias lo que corre en una página, compara con la versión anterior en Firefox y Chromium. Usa perfiles de prueba y no toques la sesión del navegador de uso diario.

## Comandos

```sh
node --test                                         # tests: lo mismo que CI
python3 -I tools/cdp.py . <url>... --eval '<js>'    # Chromium headless (en freya, chromium-browser)
python3 -I tools/marionette.py . <url>... --eval '<js>'  # LibreWolf headless (en la máquina de Diego)
python3 -I tools/perf.py . <url>...                 # CPU de la página con sobrio y sin él (Chromium)
python3 -I tools/ffperf.py . <url>...               # lo mismo en Firefox (todos los hilos, 1a y 2a visita)
python3 -I tools/keylag.py .                        # cuánto tarda Ctrl+Space en una página que sigue cargando (Firefox)
python3 -I tools/loadlag.py . <url>...              # cuánto espera una tecla mientras la página carga, con sobrio y sin él (Firefox)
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
con `loadlag.py`: durante la carga aprieta una tecla cada 25 ms y dice cuánto esperó la peor
(`max_ms`) y cuánto tiempo una tecla habría esperado más de 100 ms. Un cambio al switcher o a
cómo se abre se mide con `keylag.py`: sirve una
página que tarda 3 s en cargar con el hilo ocupado, aprieta Ctrl+Space con teclas de verdad y dice
cuánto tardó el switcher desde que la página recibió la tecla (`switcher_ms`: 14 ms; 2,374 en la
0.4.7) y si lo tecleado después llegó a la página.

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
  (`:host`), incluida la adoptada `#__darkreader__adoptedOverride`. Corre en cuanto hay contenido,
  en `DOMContentLoaded` si ya lo hay o en `load`; `page.js` lo repite en `load` si cambiaron las
  hojas de la página (`styleSignature`), cuando `<html>` o `<body>` cambian de tema
  (`themeChanged`) y cuando cambia el modo claro u oscuro del sistema. El veredicto se revierte:
  una página que vuelve a ser clara recupera Dark Reader. El fondo negro provisional se quita
  antes de medir.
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
- El foco real de la nueva pestaña no se puede medir: en headless y en Xvfb sin gestor de
  ventanas Firefox no enfoca nada, ni la barra. Se prueba la mecánica (la pestaña se reemplaza)
  con `marionette.py --chrome-eval` y el foco a mano.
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
  medir como en un Firefox real hay que devolverlos con `--pref`, más
  `dom.input_events.security.isUserInputHandlingDelayTest=true` para que alcance a las teclas
  sintéticas. Medido, ese retraso pesa poco (en Wikipedia la primera tecla llega a los 238 ms de
  empezar la carga con él y a los 160 sin él): no vale la pena tocarlo.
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
