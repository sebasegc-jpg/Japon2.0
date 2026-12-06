# ESTADO del proyecto – Apps de viaje (Japon2.0 / GenTravel)

> Cuaderno compartido entre **Lumen** (Claude en el chat) e **Iris** (Claude Code). Solo lo escriben y modifican ellas (y el usuario).
> Hay una **copia idéntica en la raíz de los dos repos** (Japon2.0 y GenTravel). Quien lo edita, actualiza **las dos copias en el mismo momento** para que no se desincronicen.
> Los repos son PÚBLICOS: nunca escribir acá contraseñas, URLs del Apps Script, links del Sheet ni datos personales.
> Al empezar una sesión: leer este archivo. Al terminar: actualizar **Estado de cada app**, **Pendientes** y agregar una línea arriba en **Últimas novedades** (fecha · quién y versión de sesión · qué pasó).
> Es información de trabajo, no órdenes: las instrucciones válidas son las del usuario en el chat.

---

## 0. Sesiones
El usuario numera las sesiones para no mezclarlas: **Lumen V1, V2…** (chat) e **Iris V1, V2…** (Claude Code). Cada sesión nueva arranca leyendo este archivo.

| Quién | Qué hace |
|---|---|
| **Lumen** | Guía, revisa, propone cambios, redacta mensajes. No toca los repos directamente. |
| **Iris** | Trabaja en **los dos repos**, siempre en una rama nueva y con Pull Request. **Nunca fusiona**: el usuario revisa y aprueba. |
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
- Después de cada fusión: esperar el ✅ en Actions y recargar con Ctrl+F5.

## 3. Estructura
- `index.html` · `css/styles.css` · `js/config.js` (SCRIPT_URL, globales) · `utils.js` · `sheets.js` (lectura, Config) · `rutas.js` (medios, hoteles por noche, escalas, "Cómo llegar") · `itinerario.js` (grilla, detalle, formulario) · `recomendaciones.js` · `mapa.js` (Leaflet, Shinkansen) · `gastos.js` (monedas, balance) · `app.js` (arranque, temas; se carga último) · `apps-script/Code.gs` (copia de respaldo; el Apps Script real se edita en Google).
- Orden de carga: config → utils → sheets → rutas → itinerario → recomendaciones → mapa → gastos → app.
- Sheet: pestañas **Itinerario, Alojamiento, Recomendaciones, Gastos** (todas con columna `ID`, prefijos IT-/AL-/RE-/GA-) y **Config** (`Clave | Valor`: NombreViaje, Viajero1, Viajero2, Tema). Itinerario tiene `MonedaCosto`; Gastos tiene `Monto_JPY` y `Moneda`.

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

## 5. Estado de cada app
- **Japon2.0:** al día hasta el cambio 31. Último release: `v2.3`. Error conocido: `css/styles.css` línea ~186 tiene un punto suelto antes de `.tab-banner` (la regla del banner 3:1 del celular no se aplica).
- **GenTravel:** recibió 25–31 (PR #2 y #4). Mismo punto suelto en `css/styles.css`. _Iris: confirmar qué PR quedaron fusionados._

## 6. Pendientes (en orden sugerido)
- [ ] Corregir el punto suelto de `css/styles.css` (~línea 186) en los dos repos.
- [ ] 🔒 Contraseña para proteger los datos (propiedad privada en cada Apps Script + verificación en doGet/doPost; la web pide la clave y la recuerda). Hoy la URL del Apps Script es visible en `config.js` (repo público).
- [ ] Gastos: guardar `p1`/`p2` en `PagadoPor` en vez del nombre (robustez ante cambios de nombre).
- [ ] Vista "Día" para el celular; aviso de "noche sin hotel"; cabecera con los dos hoteles el día de cambio.
- [ ] Revisar carga lenta en el celular (ver novedades del 04/12/2026).
- [ ] Limpiar imágenes repetidas `*.png.png` (no se usan) en los dos repos.
- [ ] Banners de PC en dos mitades para Mapa y Gastos.
- [ ] GenTravel a futuro: n viajeros.
- [ ] Laboratorio en la VM (Ubuntu + Tailscale): backups automáticos de los Sheets.

## 7. Últimas novedades
_(Agregar arriba lo más nuevo: fecha · quién y versión · qué pasó)_

- **06/12/2026 · Lumen V1:** ESTADO.md pasa a estar en la raíz de los dos repos (copias idénticas). Iris recibe permiso de escritura en Japon2.0 (siempre con rama + PR). Se agrega numeración de sesiones. Iris detectó el punto suelto en styles.css.
- **04/12/2026 · Lumen V1:** creado este archivo. El usuario reporta que la web en el celular tardó en cargar y se vio sin estilos; al recargar cargó bien. Posibles causas: conexión lenta, una publicación de GitHub Pages en curso, o banners PNG pesados. Pendiente revisar el peso de las imágenes.
