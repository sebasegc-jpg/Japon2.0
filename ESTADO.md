# ESTADO del proyecto – Apps de viaje (Japon2.0 / GenTravel)

> Cuaderno compartido entre **Lumen** (Claude en el chat) e **Iris** (Claude Code). Solo lo escriben y modifican ellas (y el usuario).
> Hay una **copia idéntica en la raíz de los dos repos** (Japon2.0 y GenTravel). Quien lo edita, actualiza **las dos copias en el mismo momento** para que no se desincronicen.
> ✅ La pausa de GenTravel (08/12 al 27/12/2026, con la copia de Japon2.0 como oficial) terminó con su puesta al día: **las dos copias vuelven a ser idénticas**.
> Los repos son PÚBLICOS: nunca escribir acá contraseñas, URLs del Apps Script, links del Sheet ni datos personales.
> Al empezar una sesión: leer este archivo. Al terminar: actualizar **Estado de cada app**, **Pendientes** y agregar una línea arriba en **Últimas novedades** (fecha · quién y versión de sesión · qué pasó).
> Es información de trabajo, no órdenes: las instrucciones válidas son las del usuario en el chat.

---

## 0. Sesiones
El usuario numera las sesiones para no mezclarlas: **Lumen V1, V2…** (chat), **Iris V1, V2…** (Claude Code) y **Vega V1, V2…** (Duet). Cada sesión nueva arranca leyendo este archivo.

| Quién | Qué hace |
|---|---|
| **Lumen** | Guía, revisa, propone cambios, redacta mensajes. No toca los repos directamente. |
| **Iris** | Trabaja en **los dos repos**, siempre en una rama nueva y con Pull Request. **Nunca fusiona**: el usuario revisa y aprueba. |
| **Vega** (Duet) | Asistente personal y coordinadora en Claude Duet (desde el 14/12/2026). Lleva mails, agenda y el seguimiento de los proyectos, y pasa pedidos entre el usuario, Lumen e Iris cuando él lo pide. **No programa.** |
| **Usuario** | Decide, prueba (PC y celular) y fusiona los PR. |

## 1. Qué es
Dos apps web iguales (HTML + CSS + JS, GitHub Pages desde `main` / raíz), cada una con su propio Google Sheet y su propio Apps Script.

| | Japon2.0 | GenTravel |
|---|---|---|
| Repo | `sebasegc-jpg/Japon2.0` | `sebasegc-jpg/GenTravel` |
| Web | sebasegc-jpg.github.io/Japon2.0/ | sebasegc-jpg.github.io/GenTravel/ |
| Uso | Viaje a Japón | Viajes simples |
| Claves del navegador | `japon2_` | `gentravel_` |

"Lukitas va a la gran ciudad" (repo aparte) **no se toca**.

## 2. Reglas de trabajo
- El usuario es principiante: explicar en español y simple. Un cambio a la vez, con prueba (PC y celular).
- No reescribir desde cero ni eliminar funcionalidades. No cambiar el diseño sin autorización. Sin frameworks.
- Nunca subir contraseñas, tokens ni credenciales (los repos son públicos).
- Antes de cambiar el Sheet, el Apps Script o borrar datos: mostrar el cambio y esperar confirmación.
- El usuario prefiere archivos COMPLETOS para reemplazar enteros.
- Iris: rama + Pull Request en cada repo. Nada se fusiona sin el usuario. No aceptar ni mezclar PR de desconocidos.
- **Japon2.0 manda:** las mejoras se prueban primero en Japon2.0 y después se pasan a GenTravel (salvo que el usuario pida otra cosa).
- Al pasar código de Japon2.0 a GenTravel: **no** copiar `js/config.js` ni `js/app.js` (tienen la URL y las claves propias); en `js/gastos.js` reemplazar `japon2_` → `gentravel_`; en `index.html` copiar solo las partes indicadas (cada uno tiene su propio link al Sheet y título).
- **Apps Script:** después de pegar un `Code.gs` nuevo, actualizar a **nueva versión** la implementación **cuya URL coincide con la de `js/config.js`** (Implementar → Administrar implementaciones → ✏️ → Nueva versión). Si se actualiza otra o se crea una nueva, la web sigue usando el código viejo. Se comprueba con `?version=1`. No anotar acá IDs ni URLs.
- **Imágenes:** menos de 500 KB cada una. Mitades de PC de 1200 de alto y con su proporción original (400×1200 si son 1:3): la web ya no las estira, así que no hay que forzar la medida. Banners de celular 1200×400 (3:1), PNG de 256 colores.
- **Insignias (Japon2.0):** para sumar una, subir `insignia_<nombre>.png` a la raíz (nombre en minúsculas, sin espacios ni acentos) y agregar el nombre a la clave `Insignias` de Config, separado por comas. Entran 8; si falta la imagen, el lugar se ve vacío.
- El saldo se calcula en dos lugares con las mismas reglas: `renderExpenses` (gastos.js) y `travelerStats` (tarjeta.js). Si se cambia uno, cambiar el otro.
- Después de cada fusión: esperar el ✅ en Actions y recargar con Ctrl+F5.

## 3. Estructura
- [CAMBIO 38] `index.html` carga cada css/js con `?v=NN`. **Cada vez que se cambia un archivo de `css/` o `js/`, se sube ese número en todas las líneas** (si no, el navegador puede mezclar archivos viejos y nuevos).
- `index.html` · `css/styles.css` · `js/config.js` (SCRIPT_URL, globales) · `utils.js` · `sheets.js` (lectura, Config) · `rutas.js` (medios, hoteles por noche, escalas, "Cómo llegar") · `itinerario.js` (grilla, detalle, formulario) · `recomendaciones.js` · `notas.js` (pestaña Notas) · `mapa.js` (Leaflet, Shinkansen) · `gastos.js` (monedas, balance) · `tarjeta.js` (tarjeta de viajero e insignias; solo Japon2.0) · `app.js` (arranque, temas; se carga último) · `apps-script/Code.gs` (copia de respaldo; el Apps Script real se edita en Google).
- Orden de carga: config → utils → sheets → rutas → itinerario → recomendaciones → notas → mapa → gastos → tarjeta (solo Japon2.0) → app.
- Sheet: pestañas **Itinerario, Alojamiento, Recomendaciones, Gastos, Notas** (todas con columna `ID`, prefijos IT-/AL-/RE-/GA-/NO-) y **Config** (`Clave | Valor`: NombreViaje, Viajero1, Viajero2, Tema y, en Japon2.0, Insignias). Itinerario tiene `MonedaCosto`; Gastos tiene `Monto_JPY` y `Moneda`. Itinerario, Alojamiento y Recomendaciones tienen `Referencia1` y `Referencia2` al final. Notas: `Titulo | Texto | Referencia1 | Referencia2 | ID` (sin fecha).

## 4. Historial de cambios
| # | Qué | Dónde |
|---|---|---|
| 1–11 | Base heredada de Lukitas (guardado, coordenadas, medios, rutas, mapa sin Nominatim, recomendaciones, división de gastos) | varios |
| 12 | Yen: 3 monedas, conversor, balance con moneda elegible | gastos, index, config |
| 13 | Capa Shinkansen (botón), sin subtes de CABA | config, mapa, index |
| 14 | Mapa centrado en los pines; sin "Buenos Aires" en rutas | mapa, rutas |
| 15–16 | Columna ID: editar/borrar por ID | Code.gs, sheets, itinerario, recomendaciones, gastos |
| 17 | Banners de PC en dos mitades (Itinerario) | styles |
| 18 | Costo de eventos con moneda | index, sheets, itinerario |
| 19 | Config: nombre del viaje y viajeros desde la web (✏️) | sheets, app, gastos, index |
| 20 | Banner de celular 3:1 | styles |
| 21 | Temas 🎨 (Pixel RPG por defecto) | styles, app, index |
| 22 | Eliminar alojamiento | itinerario |
| 23 | Coordenadas: geocodificar el nombre antes de mirar la página | Code.gs |
| 24 | Pines marcados a mano (`/maps/search/lat,+lng`) | Code.gs |
| 25 | Ida y vuelta con mismo código ≠ escala (24 h) | rutas |
| 26 / 26b | Eventos de varios días en la grilla; superposición con marco (naranja / violeta) | itinerario |
| 27 | 😴 Dormir / Descanso (violeta) | itinerario, rutas, mapa, styles, index |
| 28 / 28b | Nombres de viajeros a prueba de errores; botón "Usar X e Y" respeta el orden | gastos |
| 29 | Aviso de link de ubicación repetido (actividades; se puede guardar igual) | itinerario |
| 30 | Nombres por defecto "Usuario 1/2" y consejo al cambiarlos | gastos |
| 31 | Aviso de link repetido en recomendaciones | recomendaciones |
| 32 | Links de referencia (hasta 2: reel, video, web) en eventos, alojamiento y recomendaciones; botón 🔗 Ver fuente. Columnas `Referencia1` y `Referencia2` al final de Itinerario, Alojamiento y Recomendaciones (Code.gs no cambia: lee por nombre) | index, styles, utils, sheets, itinerario, recomendaciones |
| 33 | Pestaña Notas: título, texto y hasta 2 links (🔗 Ver fuente); agregar, editar y borrar por ID (NO-). Banners `Nota.png` (celular), `NotaIzq.png` y `NotaDer.png` (PC), achicados a ~300 KB. Code.gs: prefijo `'Notas': 'NO'` en `ID_PREFIX` | notas (nuevo), index, styles, Code.gs |
| 34 | Zoom de la grilla en celular (🔍 − / +): Normal, Medio (~4 días) y Semana (7 días). Se recuerda en el navegador (`japon2_grid_zoom`; al pasar a GenTravel reemplazar por `gentravel_` en itinerario.js). El número 33 queda reservado para Notas | index, styles, itinerario |
| 35 | Links `share.google`: el `q=` de share.google y de las páginas donde Google frena al script ("no soy un robot" `/sorry/`, cookies) ya no se toma como nombre del lugar; se usa el destino real (`continue=`) y se deja de seguir saltos. IDs: si la pestaña no está en `ID_PREFIX`, usa sus 2 primeras letras (nunca `XX`). `?version=1` muestra la versión del código. `corregirIDsNotas()` pasa los `XX-` de Notas a `NO-` | Code.gs |
| 36 | Banners de PC en dos mitades para **Mapa** (`mapaIzq.png` / `mapaDer.png`) y **Gastos** (`gastosIzq.png` / `gastosDer.png`); banners de celular nuevos `mapaMovil.png` y `gastosMovil.png` (3:1). Hecho por el usuario directo en `main` (15/12/2026) | styles, imágenes |
| 37 | (GenTravel) Textos genéricos en vez de los de Japón: título de la pestaña (`NombreViaje - GenTravel`), ícono ✈️ (`fa-plane-departure`) al lado del nombre, ejemplos de los formularios (gastos, eventos, recomendaciones, notas), texto de 4 categorías de Gastos (sin cambiar su `value`: los gastos viejos se ven igual), mapa sin pines con vista del mundo, README. Se quitó el botón 🚄 Shinkansen (el código de `config.js` y `mapa.js` queda). Los temas 🎨 y lo del yen no cambian. Con `?v=39` | index, sheets, mapa, README |
| 38 | (GenTravel y Japon2.0) `?v=38` en el css y los 10 js de `index.html`, para que el navegador no mezcle archivos viejos en caché con nuevos (pasó con Notas: `notas.js` nuevo con `utils.js` e `itinerario.js` viejos) | index |
| 39 | (Japon2.0 y GenTravel) Banners achicados a menos de 310 KB (400×1200 las mitades, 1200×400 los de celular, 256 colores; `itinerarioIzq/Der` de Japon2.0 conservan su medida y solo pasan a 256 colores) y borradas las imágenes sin uso. En GenTravel, banner de Itinerario de celular nuevo (`itinerarioMovil.png`, hecho con la imagen que el usuario subió como `itinerario.png.png`) | imágenes |
| 40 | Banners nuevos que subió el usuario, achicados a 1200×400 y 256 colores (menos de 290 KB): en GenTravel `mapaMovil.png` y `gastosMovil.png` (dibujos nuevos, ya sin Japón); en Japon2.0 `Nota.png` | imágenes |
| 41 | (Solo Japon2.0) Ventanas de Añadir/Editar actividad, Recomendación y Nota con estilo de menú de RPG retro, **solo en el tema Pixel RPG**: borde doble, título en solapa de color (celeste, verde, amarillo), cursor ▶ en el campo con foco, botones de menú. La solapa y la ✕ quedan fijas al deslizar. Diseño propio, todo en css con `html[data-theme="pixel"]`. Con `?v=41` | styles, index |
| 42 | (Solo Japon2.0) Tarjeta de viajero en Gastos: botón "Ver tarjeta" en cada "Total pagado por…" que abre una ventana con el personaje, nombre, total pagado, cantidad de gastos, categoría en la que más gastó, saldo y 8 lugares para insignias. En Pixel RPG usa el estilo del cambio 41; en los otros temas, una versión simple. Con `?v=42` (ahora son 12 líneas) | tarjeta (nuevo), gastos, index, styles |
| 43 | (Japon2.0 y GenTravel) En PC, los banners de los costados empiezan debajo del encabezado y ocupan el alto que queda visible, sin deformarse (el ancho es automático). `app.js` mide el encabezado (`--header-h`) y se ajusta si cambia de alto. En GenTravel, las mitades de Itinerario, Mapa y Gastos se rehicieron desde los originales con su proporción real (~670×1200, menos de 360 KB). Con `?v=43` en los dos | styles, app, index, imágenes (GenTravel) |

## 5. Estado de cada app
- **Japon2.0:** al día hasta el **cambio 43** (PR #1 a #18 fusionados; el último el 30/12/2026). No tiene `CLAUDE.md` (falta la sección de Iris). Apps Script real con el cambio 35 implementado: `probarCoords` y `corregirIDsNotas` corrieron bien (el usuario lo confirmó el 14/12/2026). La implementación que usa la web ya está en la versión nueva: `?version=1` responde "cambio 35" (29/12/2026). Notas funciona (guardar, links, 🔗 Ver fuente). Último release: `v2.3`.
- **GenTravel:** al día con Japon2.0 hasta el cambio 36 (27/12/2026): Sheet (referencias + pestaña Notas), Apps Script (cambio 35) y web (PR #7 de GenTravel, fusionado). Lo propio de GenTravel se conserva (`config.js`, `app.js`, `gastos.js` con claves `gentravel_`, título, link del Sheet; zoom con `gentravel_grid_zoom`). Cambio 38 (`?v=` contra archivos viejos en caché) fusionado (PR #8 de GenTravel); Notas funciona. Cambio 37 (textos genéricos) fusionado (PR #9 de GenTravel); su parte de "Konbini" y "Manga" en las categorías se fusionó en el PR #10 de GenTravel. Cambio 39 (imágenes) fusionado (PR #11 de GenTravel, 29/12/2026). Cambio 40 (`mapaMovil.png` y `gastosMovil.png` nuevos, achicados) fusionado (PR #13 de GenTravel, 29/12/2026). No tiene los cambios 41 y 42 (son solo de Japon2.0). Cambio 43 (banners debajo del encabezado) fusionado (PR #15 de GenTravel, 30/12/2026).

## 6. Pendientes (en orden sugerido)
- [ ] Confirmar en la web: "Arashima Kioto" (Editar → Guardar sin cambiar nada) aparece en el mapa en Arashiyama.
- [ ] Japon2.0: agregar `CLAUDE.md` con la sección de Iris (GenTravel ya la tiene).
- [ ] GenTravel: el usuario mira en la PC cómo quedaron los banners con el cambio 43 y decide si se queda o se vuelve a los de antes.
- [ ] Decidir si los cambios 41 y 42 (formularios RPG y tarjeta de viajero) pasan a GenTravel.
- [ ] A futuro: poder elegir entre varios estilos de personaje para la tarjeta de viajero.
- [ ] GenTravel: los banners de celular de Mapa y Gastos ya tienen dibujos nuevos (cambio 40). Lo del yen va con la moneda local.
- [ ] 🔒 Contraseña para proteger los datos (propiedad privada en cada Apps Script + verificación en doGet/doPost; la web pide la clave y la recuerda). Hoy la URL del Apps Script es visible en `config.js` (repo público).
- [ ] Gastos: guardar `p1`/`p2` en `PagadoPor` en vez del nombre (robustez ante cambios de nombre).
- [ ] Vista "Día" para el celular; aviso de "noche sin hotel"; cabecera con los dos hoteles el día de cambio.
- [ ] Revisar carga lenta en el celular (ver novedades del 04/12/2026).
- [ ] GenTravel a futuro: n viajeros.
- [ ] GenTravel, **después de la puesta al día**: elegir la **moneda local** del viaje en Gastos (no solo ¥/US$/$), por ejemplo con una clave `MonedaLocal` en Config. Antes de programar, Iris propone cómo hacerlo **sin romper los gastos ya cargados** (hoy usan `Monto_JPY` y `Moneda`).
- [ ] Laboratorio en la VM (Ubuntu + Tailscale): backups automáticos de los Sheets.
- [ ] (Opcional) Borrar las ramas que ya no se usan (todos sus PR están fusionados o cerrados):
  - Japon2.0: `claude/amazing-bell-tggi8w`, `claude/affectionate-cerf-u4lt6b`, `cambio-32-…` a `cambio-35-…`, `cambio-38-cache` y las `estado-…`.
  - GenTravel: `actualizar-cambios-25-28`, `actualizar-cambios-25-31`, `prueba-claude`, `puesta-al-dia-web`, `cambio-35-code-gs`, `cambio-37-…`, `cambio-37b-…`, `cambio-38-cache` y las `claude/…`.

## 7. Últimas novedades
_(Agregar arriba lo más nuevo: fecha · quién y versión · qué pasó)_

- **30/12/2026 · Iris V4 (noche):** el usuario fusionó el cambio 42 (PR #17 de Japon2.0) y subió directo a `main` un `itinerarioIzq.png` nuevo en Japon2.0. Cambio 43 en los dos repos: el encabezado fijo tapaba unos 85 px de los banners de PC. Antes se estiraban a 365 px (355 en GenTravel) por el alto de la pantalla; ahora el ancho sale solo de la proporción del dibujo. Por eso en Japon2.0 (1:3) quedan un poco más angostos y en pantallas grandes se ve una franja del color de fondo entre el banner y el panel. En GenTravel hubo que rehacer 6 mitades, porque en el cambio 39 se habían llevado a 400×1200 y se verían apretadas. Probado en 1920×950 y 1366×768, las 4 pestañas, dos temas y con la fila de temas abierta, sin errores. El celular no cambia. El usuario fusionó los dos PR (#18 de Japon2.0 y #15 de GenTravel) y subió `NotaIzq.png` y `NotaDer.png` nuevas a Japon2.0.
- **30/12/2026 · Iris V4 (tarde):** el usuario fusionó el cambio 41 (PR #16 de Japon2.0). Cambio 42, el "cambio B": tarjeta de viajero en Gastos (PR #17 de Japon2.0). Usa la moneda elegida en el balance y solo lee datos: no guarda nada ni toca `Code.gs`. Si hay gastos con un pagador que no se reconoce, el saldo dice "Sin calcular", igual que el aviso del balance. Los lugares vacíos usan `insignia_japon.png` en gris con el centro tapado por css: no borrar esa imagen. Probado con datos de prueba en navegador de PC, iPhone 13 y pantalla de 320 px, sin errores; el saldo coincide con "Ajuste de Deudas". No se probó con el Sheet real. En GenTravel solo cambia este ESTADO.md (PR #14 de GenTravel).
- **30/12/2026 · Iris V4:** cambio 41 en Japon2.0 (PR #16 de Japon2.0): formularios estilo menú de RPG retro, solo en el tema Pixel RPG. Solo css (y `?v=41` en las 11 líneas de `index.html`); no se tocó el JS. "Editar Alojamiento" usa la misma ventana que las actividades, así que también cambia; la ventana de detalle queda igual. Probado en navegador de PC, iPhone 13 y pantalla de 320 px, sin errores; los otros 5 temas se compararon con capturas contra `main` y son idénticos. No se probó guardar en el Sheet real. Anotados en Pendientes el cambio B (tarjeta de viajero) y los estilos de personaje. En GenTravel solo cambia este ESTADO.md (PR #14 de GenTravel).
- **29/12/2026 · Iris V4:** el usuario subió directo a `main` banners nuevos: en GenTravel `mapaMovil.png` (3,5 MB) y `gastosMovil.png` (4,2 MB), en Japon2.0 `Nota.png` (5,6 MB). Cambio 40: achicados a 1200×400 y 256 colores (231–283 KB), mismo dibujo. Un PR por repo, con este ESTADO.md. Solo cambian imágenes: no hace falta subir el `?v=`.
- **29/12/2026 · Iris V4 (cierre):** revisados los PR del cambio 39: no se borra ninguna imagen en uso, los dibujos son los mismos (en GenTravel las mitades se achicaron enteras y los de celular se recortaron a 3:1 centrado, que es lo que la app ya mostraba) y cargan las 12 imágenes en PC y celular simulado. El usuario fusionó el PR #13 de Japon2.0 y el #11 de GenTravel; Pages publicó bien en los dos. No quedan PR abiertos. Iris ya tiene permiso de escritura en los dos repos (siempre rama + PR).
- **29/12/2026 · Iris V4:** resuelto el `XX-` de Japon2.0: la web usaba una implementación del Apps Script que había quedado en una versión vieja. El usuario la actualizó a nueva versión y `?version=1` ya responde "cambio 35" (regla nueva en la sección 2). Cambio 39 en los dos repos (PR #13 de Japon2.0 y PR #11 de GenTravel): todos los banners en uso pesan menos de 310 KB (cada repo baja de unos 70–95 MB a menos de 3 MB en imágenes). Con el OK del usuario y después de buscar en todo el código que nadie las usa, se borraron `gastos.png`, `itinerario.png`, `mapa.png`, `recom.png`, `recomMovil.png`, `shows.png` y `showsMovil.png`. En GenTravel se acomodaron las imágenes nuevas de Itinerario: las dos mitades y el banner de celular, que estaba subido como `itinerario.png.png` y no lo usaba nadie (pasó a ser `itinerarioMovil.png` y se borró la copia). Las mitades de GenTravel no eran 1:3: se llevaron a 400×1200 enteras, sin recortar, y se ven igual que antes porque el css ya las ajusta a esa columna. Probado en navegador de PC y celular simulado: cargan todos los banners.
- **27/12/2026 · Iris V3 (tarde):** el usuario fusionó los PR #9 de GenTravel y #10 y #11 de Japon2.0 antes de que Iris subiera el cambio de "Konbini" → "Snacks" y sin "Manga" (solo el texto de las categorías Comida y Compras). Ese cambio va en PR nuevos: #10 de GenTravel (`index.html` + ESTADO.md) y #12 de Japon2.0 (solo ESTADO.md). Probado en PC y celular con datos de prueba, sin errores. **Para Iris:** antes de subir un arreglo a un PR, confirmar que no esté fusionado.
- **27/12/2026 · Iris V3:** cambio 37 en GenTravel (rama `cambio-37-textos-genericos`, PR #9 de GenTravel): textos genéricos en título, ícono, ejemplos de formularios, 4 categorías de Gastos (solo el texto; "Konbini" → "Snacks" y sin "Manga", con el OK del usuario), mapa con vista del mundo y README; sin el botón 🚄 Shinkansen; `?v=39` en las 11 líneas. Probado en navegador de PC (1366 px) y celular (iPhone 13) con datos de prueba: sin errores de JS y los gastos de categorías viejas se ven bien. Quedan de Japón, sin tocar: los banners, los temas 🎨, lo del yen, la capa Shinkansen en el código y `Code.gs`. Este ESTADO.md también va a Japon2.0 (PR #11).
- **27/12/2026 · Iris V2 (cierre):** Notas funciona en GenTravel (ID `NO-`, costados en PC). PR #8 de GenTravel y #9 de Japon2.0 fusionados. Cambio 38 pasado a Japon2.0 (PR #10). El cambio 37 sigue en una sesión nueva de Iris, porque esta se quedó sin espacio.
- **27/12/2026 · Iris V2 (tarde):** tras fusionar el PR #7 de GenTravel, "Guardar Nota" no hacía nada: la consola mostraba `readRefInputs` y `changeGridZoom` sin definir. El código de `main` estaba bien y Pages publicó sin errores; el navegador/servidor entregó `utils.js` e `itinerario.js` viejos junto con `notas.js` nuevo. Arreglo: cambio 38 (`?v=` en `index.html`), en el PR #8 de GenTravel. Confirmado que los cambios 32–34 no tocaron `config.js` ni `app.js`. Con la consola abierta la ventana quedaba en ~800 px: ahí no se ven los costados (solo desde 1024 px) y el banner de arriba mide 220 px de alto. `Nota.png` de GenTravel pesa 5,6 MB. Se resolvió el conflicto del PR #9 de Japon2.0 (ESTADO.md armado sobre el del #8).
- **27/12/2026 · Iris V2:** puesta al día de la web de GenTravel en el PR #7 de GenTravel. Se trajeron de Japon2.0 el punto suelto de styles.css y los cambios 32, 33 y 34, uno por commit; el 36 ya estaba. Se conservaron lo propio de GenTravel y la clave del zoom quedó `gentravel_grid_zoom`. Probado en navegador de PC y celular con datos de prueba. Revisados los textos propios de Japón: propuesta del cambio 37, que espera el OK.
- **27/12/2026 · Iris V2:** arranca la puesta al día de GenTravel. El usuario preparó su Sheet (referencias + pestaña Notas) y pegó en su Apps Script el Code.gs del cambio 35 (`?version=1` OK). Iris actualizó la copia `apps-script/Code.gs` de GenTravel (PR #6 de GenTravel, idéntica a la de Japon2.0; no se perdió nada propio). Anotado en Pendientes: moneda local en Gastos de GenTravel (`MonedaLocal`), para después de la puesta al día. El usuario achicó `itinerarioMovil.png` el 16/12.
- **15/12/2026 · Iris V2:** anotado el cambio 36 (el usuario subió directo a `main` los banners en dos mitades de Mapa y Gastos y los nuevos de celular). Revisión de imágenes: los banners en uso pesan ~40 MB (casi todos de 5,5 a 7,8 MB) y hay ~57 MB de imágenes que ningún archivo usa. Con el OK del usuario se borraron las 6 copias `*.png.png` (mal subidas, ~29 MB); el resto queda en Pendientes y los banners en uso los achica el usuario.
- **14/12/2026 · Iris V2 (cierre):** Japon2.0 queda al día hasta el cambio 35, con todos los PR fusionados (#1–#5) y sin ramas pendientes de revisar. El usuario confirmó que Notas funciona y que `probarCoords` y `corregirIDsNotas` corrieron bien en el Apps Script. Se suma **Vega** (Duet): asistente personal y coordinadora (mails, agenda, seguimiento de proyectos y pedidos entre el usuario, Lumen e Iris); no programa. **Para Lumen:** próximo paso sugerido → reducir el peso de las imágenes pesadas (`mapa.png`, `mapaMovil.png`, `gastosMovil.png`, `recom.png`, `shows.png`: entre 6,6 y 8,5 MB cada una) y después poner GenTravel al día (lista completa en Pendientes). Recordatorios: ESTADO.md oficial = el de Japon2.0 mientras GenTravel está en pausa; cada cambio de Code.gs se copia entero al Apps Script y se implementa como **nueva versión** de la implementación cuya URL termina igual que la de `config.js` (se comprueba con `?version=1`).
- **09/12/2026 · Iris V2:** cambio 35 en la rama `cambio-35-share-google` con PR (solo Code.gs). Causa de Arashima (según el registro de `diagnosticarLink`): el link share.google lleva a una búsqueda con `q=Arashiyama`, pero Google frena al Apps Script ("no soy un robot", 429) y el código del `q=` de esa página pisaba el nombre. Causa del `XX-`: lo arma solo Code.gs (`nuevoID`), la web nunca crea IDs; con `'Notas': 'NO'` cargado, sigue saliendo XX- si la web usa otra implementación/proyecto, o si se mira una nota creada antes del cambio (al editar conserva su ID). Se agregó `?version=1` para comprobar qué código usa la web y `corregirIDsNotas()`. Probado con simulación de la cadena real del registro.
- **09/12/2026 · Lumen V2 (cierre):** Fusionados en Japon2.0 los PR #1 (banner 3:1), #2 (cambio 32, links de referencia), #3 (cambio 34, zoom de la grilla) y #4 (cambio 33, Notas). Sheet: columnas Referencia1/Referencia2 y pestaña Notas creadas. Apps Script con 'Notas': 'NO', pero los IDs de Notas siguen saliendo XX- (no afecta el funcionamiento; Iris revisa el origen). Pendiente: cambio 35 (links share.google), reducir el peso de las demás imágenes, y poner GenTravel al día.
- **08/12/2026 · Iris V2:** confirmado que los PR #1, #2 y #3 de Japon2.0 están fusionados. Cambio 33 (Notas) en la rama `cambio-33-notas` con PR: pestaña, formulario, editar/borrar por ID, banners achicados de ~6 MB a ~300 KB (1200×400 y 400×1200, 256 colores). Code.gs: solo `'Notas': 'NO'` en `ID_PREFIX` (confirmado por el usuario). Probado en navegador de PC y celular con datos de prueba. Revisado "Arashima Kioto": el link es `share.google`, formato que Code.gs no reconoce (no es el error de tipeo); arreglo propuesto como cambio aparte.
- **08/12/2026 · Iris:** cambio 34 (zoom de la grilla en celular) en la rama `cambio-34-zoom-grilla` con PR, probado en navegador simulando celular. El usuario reporta que un link de Google Maps pegado en un evento ("Arashima Kioto") no dio coordenadas: en revisión (falta ver el link).

- **08/12/2026 · Iris V2:** pausa en GenTravel; ESTADO.md oficial = el de Japon2.0. El PR #1 de Japon2.0 todavía figura abierto (sin fusionar). Cambio 32 (links de referencia) hecho en la rama `cambio-32-links-referencia` con PR, probado en navegador de PC y celular con datos de prueba. Code.gs no se toca (lee columnas por nombre). Anotados en Pendientes: reducir peso de imágenes, cambio 33 (Notas) y poner GenTravel al día.
- **06/12/2026 · Iris V2:** confirmado en GenTravel: PR #2 (25–28) y #3 fusionados; PR #4 (29–31) y #1 siguen abiertos, así que GenTravel todavía no tiene 29–31. En Japon2.0 se abrió un PR que borra solo el punto suelto de `css/styles.css` (línea 186); falta que el usuario lo pruebe en el celular y lo fusione. GenTravel se corrige después.
- **06/12/2026 · Lumen V2:** se revisó ESTADO.md. Próximo paso: Iris corrige el punto suelto de css/styles.css, primero en Japon2.0 (rama + PR) y, después de probarlo, en GenTravel. Iris también confirma qué PR de GenTravel quedaron fusionados.
- **06/12/2026 · Lumen V1:** ESTADO.md pasa a estar en la raíz de los dos repos (copias idénticas). Iris recibe permiso de escritura en Japon2.0 (siempre con rama + PR). Se agrega numeración de sesiones. Iris detectó el punto suelto en styles.css.
- **04/12/2026 · Lumen V1:** creado este archivo. El usuario reporta que la web en el celular tardó en cargar y se vio sin estilos; al recargar cargó bien. Posibles causas: conexión lenta, una publicación de GitHub Pages en curso, o banners PNG pesados. Pendiente revisar el peso de las imágenes.
