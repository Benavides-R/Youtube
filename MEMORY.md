# MEMORY.md - Historial de Cambios del Pipeline de Ofertas

## Fecha: 7 de Diciembre 2026 (última actualización)

---

## Cambios Recientes (7 Diciembre 2026)

| Commit | Cambio |
|--------|--------|
| `a14a48d` | **Canal de tecnología: menos ofertas, más datos útiles**. Se quitó `v2.rendimiento` (el archivo `historial/rendimiento_tecnologia.json` solo tenía 6 videos viejos de ofertas/gadgets de octubre y le decía a la IA que "lo que mejor funciona" eran las ofertas). Se agregó el sub-nicho **`datos`** con 19 ideas verificables (calor al grabar, WiFi lento, ciclos de batería, GPS sin datos, fotos de noche, modo desarrollador, etc.) y el banco pasó de **55 a 117 ideas** (+47: estafas, funciones, privacidad, mitos, apps, ahorro, celular viejo, historia, gadgets y datos). La rotación ahora usa **pesos** por sub-nicho (`peso` en `config/canal_tecnologia.json`; `ordenSubNichos()` ordena por deuda = días sin usarse × peso, con 1 por defecto para no cambiar los otros canales): estafas/funciones 3, privacidad/datos 2.5, mitos/apps 1.5, ahorro/celular viejo 1, historia 0.8, gadgets 0.5, noticias 0.4. Noticias solo dispara plan B cuando de verdad es la primera de la lista (antes bastaba con encontrarla en el recorrido y dejaba sin turno a historia/gadgets). Se activó `reciclar: true` para reutilizar una idea del banco con título nuevo antes de caer a plan B. CTA suavizado: `cierre_audio` configurable en `promocion`, `cierre_facebook` con los trucos primero y las ofertas como algo aparte, y ejemplos de tono del perfil sin el cierre vendedor. Simulación: 30 días → 6 estafas, 5 datos, 5 funciones, 4 privacidad, 3 mitos, 2 ahorro, 2 apps, 2 celular viejo, 1 historia; 90 días con reciclaje → solo 2 corridas de plan B. Verificado con `node --check`, parseo de JSON y simulación de rotación |
| `3b7f17a` | **Supérate: banco ampliado**. Cortas de 60 a **80** (+20): métodos con nombre (Ivy Lee, GTD, Kanban, tres montones), sesgos (negatividad, autoridad, mera exposición, retrospectiva, mundo justo, Forer, ilusión de control, falacia narrativa), hábitos con señal visible y retos de un día. Largas de 44 a **50** (+6): bundles nuevos que reutilizan esas cortas (métodos, sesgos, hábitos sin fuerza de voluntad, retos, historias mentales, destrabarse). `_validar_banco.js`: 0 errores; simulación de 60 días sin plan B |
| `4f1f18e` | **Biblia: banco ampliado**. Cortas de 104 a **122** (+18) usando solo pasajes que ya existen en `biblia_rv1909.json` (paz, fe, amor, carácter, vida práctica, identidad): espera en silencio, palabra de ánimo, sabiduría, planes y restauración, entre otros. Largas de 58 a **62** (+4) con 4 pasajes cada una: decisiones, perdón, esperanza en la prueba y trabajo con propósito. Se respetó el formato compacto original (una idea por línea) para que el diff muestre solo las líneas nuevas. `_validar_banco.js`: 0 errores; todos los pasajes existen en RV1909; simulación de 60 días sin plan B |

---

## Cambios Recientes (6 Noviembre 2026)

| Commit | Cambio |
|--------|--------|
| `2e9ccda` | **Cuadros (tofu) al final de cada línea en tarjetas y miniaturas — arreglo de raíz**. El problema no era un carácter del texto (se verificó que los versos/frases terminan limpios en punto) sino el salto de línea que recibía `drawtext`: en el runner Ubuntu, ffmpeg/HarfBuzz dibuja un cuadro por cada `\n`, y desactivar `text_shaping` no lo evitó. Ahora **cada línea se dibuja con su propia `drawtext`** (el texto dibujado nunca lleva `\n`): nuevos helpers en `scripts/formato_textos.js` — `envolverEnLineas()` (devuelve array de líneas), `filtrosLineas()` (escribe un `.txt` por línea y arma un `drawtext` por línea con su `y`) y `escaparRutaFiltro()`. Aplicado en `generar_tarjeta_biblica.js`, `generar_tarjeta_superate.js`, `generar_miniatura.js` y `reparar_miniaturas.js` (así el workflow manual de reparación también regenera sin cuadros). Ventaja extra: cada línea queda centrada por separado (antes el bloque se centraba como un todo y con `max(60,...)` quedaba corrido a la izquierda). Probado localmente con ffmpeg 9.0.1 ejecutando los 3 scripts reales (fondo simulado, sin Pexels): 0 cuadros, 3 imágenes correctas y temporales borrados |

---

## Cambios Recientes (30 Octubre 2026)

| Commit | Cambio |
|--------|--------|
| `6a20d51` | **Tecnología: YouTube pausado, el short sigue solo en Facebook** (decisión del usuario: la voz se oye plana/sintética y prefiere no arriesgar el canal ante la política de contenido inauténtico de YouTube; hará videos caseros reales para YT). Workflow `canal_tecnologia.yml`: `env.SUBIR_YOUTUBE: "false"` a nivel de workflow; el paso "Subir a YouTube" se salta con `if: env.SUBIR_YOUTUBE != 'false'`. **Para reactivar: poner `"true"`** (una línea). Se reordenó la subida a Facebook antes de confirmar y **la confirmación del tema ya no depende de YouTube**: un paso nuevo "Comprobar si se publicó" marca ok si YouTube subió **o** si `output/resultado_facebook.json` tiene `"exito": true`; así no se repiten ideas cuando YT está apagado. `notificar_telegram.js` muestra "⏸️ YouTube: pausado en este canal" en vez de "❌ falló" cuando `SUBIR_YOUTUBE=false`. Los otros 6 canales no cambian |

---

## Cambios Recientes (29 Octubre 2026)

| Commit | Cambio |
|--------|--------|
| `f7bac50` | **Filtro de noticias del canal de tecnología** (plan B). Motivo: la corrida del 29 oct tomó de androidpolice.com la oferta *"AT&T deal: $1,200 off the Galaxy Z Fold 8"* y la publicó como "Ahorra $1200 al comprar el Galaxy Z Fold 8" (oferta de operador de EE. UU., inútil para Colombia). `scripts/buscar_temas.js`: nueva `aptoParaCanal()` que **descarta** ofertas/descuentos/cupones, precios y consejos de compra, resultados financieros, y noticias de EE. UU./México/India/Bizum; y exige que la **lista blanca** (android, google, pixel, samsung, whatsapp, seguridad, privacidad, batería, apps...) aparezca en el **título** (no en el resumen, para evitar falsos positivos tipo "la app de Renfe"). `buscarCandidatos` filtra antes de la tapa de 3 por fuente y ahora separa Xataka de Xataka Android (compartían dominio `weblogssl.com` y cupo). `generar_guion_v2.js`: red de seguridad, si la idea citada se apoya en material descartado lanza error y reintenta. `perfiles/tecnologia.js`: regla explícita para ignorar ofertas/precios/noticias de otros países y usar conocimiento_estable. Probado: 11/11 casos unitarios y feeds en vivo → 15 candidatos ruidosos → 12, todos de Android/apps/seguridad |
| `2941dc3` | **Tecnología: input manual `forzar_noticias`** en el workflow (solo `workflow_dispatch`). Permite probar un short de noticias (plan B) sin esperar el turno de rotación del sub-nicho (~2 semanas). `generar_guion_v2.js` lee `FORZAR_NOTICIAS`: en el primer intento salta el banco y usa el sub-nicho `noticias` con el filtro nuevo; los reintentos vuelven al flujo normal. También sirve para validar el filtro en producción cuando se quiera |

---

## Cambios Recientes (16 Octubre 2026)

| Commit | Cambio |
|--------|--------|
| `226cb46` | **Tecnología: cron de creación adelantado** `52 22` → `45 21` UTC (17:52 → 16:45 CO) para que el short quede listo antes de las 17:40 y pueda agendarse a la franja de las 18:00 CO (pico de Facebook según el análisis de datos de Oferta Radar/Benatech's: un Reel rinde ~210× más impresiones que una foto). **Pendiente**: (1) fijar el Reel a las 18:00 exactas con `video_state=SCHEDULED` + `scheduled_publish_time` en `subir_facebook.js` (hoy se sube apenas termina el pipeline, variable). El punto (2) se resolvió en `c85d148` |
| `c85d148` | **Facebook: CTA al inicio + 3 variantes por página**: `armarDescripcionFacebook` ahora pone `cierre_facebook` como **línea 1** (antes del corte de ~140 chars en móvil: en tecnología caía en el char 165 y en superate_short en 142, ambos detrás de "ver más") y nueva `elegirCierreFacebook()` que rota **al azar entre 3 textos por página** (tecnología ahora menciona descuentos/ofertas además de trucos; bíblia y supérate con 3 variantes). La CTA usada queda en `cta_facebook` del output (`guion.json`, `cita.json`/`frase.json`) para medir A/B. Compat: string o ausente se comportan como antes |
| `cf4dc58` | **Limpieza v1**: eliminados 4 configs obsoletos de `scripts/` (`canal_biblia{,_imagen}.json`, `canal_superate{,_imagen}.json`). Verificado antes: nada los referenciaba (todos los workflows/scripts apuntan a `config/`) |
| `a1a3889` | **+38 versículos RV1909** en `biblia_rv1909.json` (324 → 362): traídos de Midvash (dominio público) y verificados 38/38; normalizados al estilo del archivo (14 ` á ` arcaico → ` a `, corchete `[más]` de Lucas 15:7 quitado; 0 palabras cambiadas). Inserción quirúrgica → las 324 existentes quedan byte idénticas. Nota: solo 12 de esos 38 aparecían en el banco de shorts (4 como `pasaje` real) y 26 en ningún banco — la adición es por completitud |
| — | **Mejora A (ángulos) SIN CAMBIO**: el brief proponía limitar `historial/*_angulos.json` a 50 entradas, pero **ambos escritores ya cortan a 40** (`slice(-40)` en `generar_guion.js:399` y `generar_guion_v2.js:385`) y los 5 archivos tienen 28–40. Subirlo a 50 sería inflar el prompt: se deja en 40 |
| `c1e5739` | **Mejora B — Banco supérate largo 20 → 36** (+16 ideas `sl-21..sl-36`), mismo formato, cada una con `bundle` de 4 piezas existentes del banco de shorts. Hábitos pasa de 3 a 9 (cuello de botella); distribución final 9/9/9/9. 36/36 usables verificadas |
| — | **Mejora C — REQUISITO AL CREAR IDEAS LARGAS BÍBLICAS**: cualquier `pasajes[]` de una idea nueva en `banco_ideas_biblia_largo.json` **debe existir antes en `config/biblia_rv1909.json`** o `cargarBanco` la marcará `inutilizable` ("faltan versículos", `banco.js:208`). Los 38 faltantes se agregaron el 16 oct; al agregar más, agregar primero el texto RV1909 |
| `d2cb464` | **Anti-repetición: filtro de títulos para ideas del banco** (tras reporte del usuario: repetidos en shorts de tecnología). El lote del 10/10 tenía **6 temas iguales el mismo día** (reconocimiento_facial, batería, cargador, permisos, notificaciones, precio) — salió del pipeline viejo sin cooldown; V2 ya bloquea `tema_clave` repetido 14d. **Hueco real que quedaba**: ideas del banco CON título saltaban la revisión de similitud → dos mitos de batería con claves distintas podían salir seguidos. Fix: `elegirIdeaDelBanco` acepta `tituloUsado()` y descarta ideas cuyo título se parece ≥60% a uno de los últimos 40 publicados (`angulos`); en producción esto ya salta `pr-01 "El punto verde..."` (generado sin confirmar). `_test_seleccion.js` ahora valida también títulos similares; simulador 40d: 0 repeticiones en 4 canales |

---

## Cambios Recientes (12 Octubre 2026)

| Commit | Cambio |
|--------|--------|
| `53f726e` | **Pipeline de video se rompió el 12 oct**: TODAS las workflows con TTS fallaron desde ~08:03 UTC (las que no usan TTS siguieron en verde) → es edge-tts/Microsoft, no el repo. Causa concreta: **edge-tts no lanza excepción si Microsoft cierra el websocket a mitad de la síntesis** — devuelve el trozo de audio y `generar_audio.py` salía con exit 0. El pipeline moría después en `ensamblar_video.js` con ffprobe crudo (`Could not seek to 1026`) y "Subtítulos: no". **Fix**: `validar_audio()` decodifica de verdad (`format=duration` miente: un mp3 cortado al 80% sigue declarando 20s), exige duración creíble para el guion y que el header no prometa más de lo que hay; audio se escribe en `.tmp` y solo se publica si pasa; 3 reintentos del stream de edge-tts + 3 intentos de TTS/Whisper; borra restos de corridas anteriores; si no hay audio válido falla limpio EN el paso de audio. `ensamblar_video.js` ahora da mensaje legible en vez del stack de `execSync`. Verificado E2E con stream simulado (recuperación tras corte, fallo limpio, caso normal). Ojo: edge-tts 7.2.8 es lo último en PyPI (desde 22 mar) — si Microsoft cambió el DRM, hará falta una versión nueva cuando salga |

---

## Cambios Recientes (1–3 Octubre 2026)

| Commit | Cambio |
|--------|--------|
| `f99af7b` | **Miniatura con dato concreto**: prompt de `texto_miniatura` ahora OBLIGA número/porcentaje/precio/beneficio medible ("-50%", "3 ERRORES") y PROHÍBE palabras vacías (INCREÍBLE, IMPRESIONANTE, FINAL, LO MEJOR, DESCUBRIMIENTO). **Sinergia Oferta-Radar**: `canal_tecnologia.json` → `promocion.link_sitio = https://oferta-radar.com`; la descripción del canal tecnología EMPIEZA con ese link visible (aparece sin abrir "mostrar más") |
| `b2f3d4b` | **Logo tecnología reparado**: la "S" final de BENATECH'S venía cortada (el PNG estaba recortado a 0px de padding, contenido tocaba los 4 bordes). Reemplazado `assets/logo_tecnologia.png` con el original completo del usuario (`logo_tecnologia_original.png`, 2560x2560) recortado al contenido + **60px de margen en los 4 lados**. El original traía 416 bytes corruptos tras el chunk IEND (ffmpeg fallaba al decodificar) — limpiados. Verificación: análisis de píxeles confirma que nada toca los bordes |
| `a37c01e` | **Etiqueta IA automática**: `subir_youtube.js` envía `status.containsSyntheticMedia: true` en cada `videos.insert` → YouTube muestra "Contenido alterado o sintético" en la descripción. No afecta alcance ni monetización (FAQ oficial de YouTube) |
| `2f6540a` `d9cf72c` | **Espera random 0-180 min ELIMINADA** de los 5 workflows de video (arraancan en el minuto del cron); tecnología gana franja intermedia 21:00; `_test_3dias.js` actualizado (0 choques, 0 horas malas, barrido 7×11×3) |

### Reporte semanal — ESTADO: ✅ FUNCIONANDO (3 oct 2026)
- Secret `YOUTUBE_API_KEY` creado y verificado (Clave de API restringida a YouTube Data API v3; UNA sola clave sirve para todos los canales — datos públicos)
- Corre SOLO lunes 8am CO (`reporte_semanal.yml`); primer test manual exitoso, reporte llega por Telegram
- Bugs corregidos en primera corrida: `channel_id` venía en `elegido.id.channelId` (no `elegido.channelId`), retry de search sin sufijo " - ", y error de playlist NO rompe el canal (reporta subs/vistas + ⚠️)
- **Canales oficiales en `reportes/canales.json`** (handles verificados contra YouTube, no por search):
  - Sabiduria Biblica — `@SabiduriaBiblicaOficial` / `UCaZ5OzCizFnGps5zRnMH68w` (27.3K subs) — OJO: existe OTRO canal "Sabiduría Bíblica - Oficial" `UC1yj...` (9K) que NO es el oficial del reporte
  - Cristian David Benavides — `@cristiandavidbenavides87` / `UCCPWlhftxHwK8Om26nfx98A` (14.7K) — el handle SIN el87 (`@cristiandavidbenavides`) es un canal VACÍO de 2023, no usar
  - Superate 777 — `@Superate-777` / `UChm5wHCLE25YfCN-A9wB_DQ` (0 subs — real, confirmado 2 corridas)
  - El Punto Ciego — `@Punto.Ciego.01` / `UCig6AIXaiK3dOw_bbRu2mZA` (script externo)
  - Datos Curiosos — inactivo
- Los `channel_id` quedan cacheados en `canales.json` (el workflow los commitea); deltas ± aparecen la2da semana
- **Dato del1er reporte**: biblia solo publicó +1 video/semana con 27.3K subs → posible falla del pipeline de shorts (historial se actualiza con `continue-on-error` ANTES de generar video, así que commits diarios ≠ video publicado); el usuario dijo que hasta el2 oct subía videos A MANO con pereza
- Pendiente Facebook: usuario dijo "por el momento dejemos así" (no agregar sección FB al reporte pese a tener FB_ACCESS_TOKEN)

---

## Resumen General

Se construyó un pipeline completo de automatización de ofertas de Amazon para YouTube Shorts y Facebook Reels, con manejo resiliente de errores (fallback, retry, validación).

---

## Pipeline Final (el que queda activo)

```
obtener_ofertas.js          → Descarga ofertas del JSON externo (sin límite)
generar_card_oferta.js      → Crea cards profesionales (1080x1920) + retry 3x + validación
generar_narracion_ofertas.js → Genera narración TTS con fallback si falla
copiar cards → imagenes/    → Prepara escenas para ensamblar
generar_audio.py            → TTS con voz colombiana + subtítulos Whisper
ensamblar_video.js          → Ensambla: cards + audio + música + subtítulos
subir_youtube.js            → Sube a YouTube y agenda publicación a la siguiente franja pico (hora Colombia)
subir_facebook.js           → Sube a Facebook Reels (continue-on-error)
reporte_semanal.js          → Reporte semanal de subs/vistas por Telegram (lunes 8am CO)
notificar_telegram.js       → Notifica resultado por Telegram (continue-on-error)
enviar_telegram_respaldo.js → Envía video a Telegram si falla YouTube
marcar_ofertas_usadas.js    → Marca ofertas procesadas
```

---

## Manejo de Errores (Resiliencia)

### Cards (generar_card_oferta.js)
- Retry 3 intentos por card con rotación de paleta
- Si una card falla, las demás se generan igual
- Validación de tamaño (>10KB = no corrupta)
- Si 0 cards fallan → exit(1)
- Si 1+ cards OK → continúa con las que funcionaron

### Narración (generar_narracion_ofertas.js)
- Try-catch por cada oferta individual
- Si una oferta falla, se salta y continúa con las demás
- Si TODA la narración falla → crea guion de respaldo mínimo
- El pipeline NUNCA se detiene por error de narración

### Workflow (canal_ofertas_video.yml)
- Validación de cards después de generarlas (mínimo 1)
- Validación de video después de ensamblarlo (verifica tamaño)
- `continue-on-error: true` en Facebook, Telegram notificación, Telegram respaldo
- Respaldo a Telegram solo se ejecuta si YouTube falló (`steps.youtube.outcome == 'failure'`)
- Git stash antes de pull para evitar conflictos

### Flujo de error típico
```
1 card falla → se intenta con otro color → si falla de nuevo → se salta
Narración falla → se crea guion mínimo → video se genera con audio genérico
Facebook falla → YouTube se sube igual → notificación avisa
YouTube falla → video se envía a Telegram como respaldo
```

---

## Archivos Creados (Nuevos)

### scripts/generar_card_oferta.js
- Genera tarjetas profesionales de oferta (1080x1920)
- Fondo oscuro con glow sutil centrado
- Producto centrado sin estirar (contain, 750px)
- Badge rojo "OFERTA DEL DÍA"
- Precio original tachado + precio con descuento en amarillo
- Líneas decorativas sutiles
- Logo centrado abajo
- Retry 3 intentos con rotación de paleta
- 6 paletas de colores profesionales

### scripts/generar_narracion_ofertas.js
- Genera narración diseñada para TTS
- Menciona precio original cuando hay descuento
- Precio sin puntos para que TTS lea bien ("165900 pesos" no "165.900 pesos")
- Ganchos aleatorios colombianos
- Conectores variados entre productos
- Cierres profesionales

### .github/workflows/canal_ofertas_video.yml
- Workflow completo de 12 pasos
- Incluye git stash para evitar conflictos de push
- Credenciales YouTube escritas desde secrets
- Cards copiadas a imagenes/ antes de ensamblar
- Respaldo a Telegram si falla YouTube/Facebook

### docs/OFERTAS_README.md
- Documentación completa del pipeline
- Incluye narración de ejemplo
- Incluye descripción de ejemplo
- Instrucciones de prueba

---

## Archivos Eliminados

### canal_ofertas_cards.yml
- Workflow viejo que solo generaba cards para Telegram
- Reemplazado por canal_ofertas_video.yml

### enviar_telegram_ofertas.js
- Script que enviaba cards a Telegram como album
- Solo lo usaba canal_ofertas_cards.yml
- Ya no es necesario con el pipeline de video

---

## Cambios en Archivos Existentes

### obtener_ofertas.js
- Eliminado límite MAX_OFERTAS_POR_VIDEO = 5
- Ahora procesa TODAS las ofertas disponibles
- MIN_OFERTAS_POR_VIDEO = 1

### ensamblar_video.js
- Sin cambios, funciona con cards (1080x1920) igual que con fotos

### subir_youtube.js
- Sin cambios, funciona igual

### subir_facebook.js
- Sin cambios, funciona igual

---

## Manejo de Precios

### En Cards (generar_card_oferta.js)
- `extraerPrecio()`: Extrae número del texto, valida > 1000
- `calcularPrecioOriginal()`: Calcula precio original desde actual + descuento
- Si hay descuento: precio original tachado (gris) + precio actual en amarillo
- Si no hay descuento: precio actual en verde
- Si no hay precio válido: "VER OFERTA" en color de acento

### En Narración (generar_narracion_ofertas.js)
- `precioParaVoz()`: Limpia $, ~, COP, quita puntos
- Precio se lee como número limpio: "165900 pesos" (no "165.900 pesos")
- num2words en generar_audio.py convierte a palabras
- `formatearPrecio()`: Para mostrar en pantalla con puntos

### Ejemplo de Narración
```
"Atentos que esto es lo mejor de hoy: Impresora térmica Bluetooth, 
que costaba 237000 pesos, ahora por tan solo 165900 pesos, 
con 30 por ciento de descuento."
```

---

## Manejo de Subtítulos

### Formato ASS con Karaoke
- `generar_audio.py` genera subtítulos .ass con tags \k
- Cada palabra se resalta en amarillo cuando se pronuncia
- Timing real obtenido de Whisper (no estimado)
- Alineación: 2 (abajo centrado) para no tapar producto
- Resolución: 1080x1920

---

## Variables de Entorno Requeridas

### GitHub Secrets
| Secret | Uso |
|--------|-----|
| `YT_CREDENTIALS_JSON` | OAuth YouTube (canal tecnología) |
| `YT_TOKEN_JSON` | Token OAuth YouTube |
| `YOUTUBE_API_KEY` | Reporte semanal (YouTube Data API v3 — leer subs/vistas; NO es OAuth, no confundir) |
| `FB_PAGE_ID_TECNOLOGIA` | Facebook Page ID |
| `FB_ACCESS_TOKEN_TECNOLOGIA` | Facebook Access Token |
| `TELEGRAM_BOT_TOKEN` | Token bot Telegram |
| `TELEGRAM_CHAT_ID` | Chat ID Telegram |

### GitHub Variables
| Variable | Uso |
|----------|-----|
| `OFERTAS_JSON_URL` | URL raw de seleccion_video.json |

---

## Cron Job

- **Horario:** 7:00 PM diario
- **Workflow:** `canal_ofertas_video.yml`
- **URL:** `https://api.github.com/repos/Benavides-R/Youtube/actions/workflows/canal_ofertas_video.yml/dispatches`

---

## Errores Encontrados y Corregidos

1. **FFmpeg logo input index**: `[1:v]` usado dos veces → corregido a `[2:v]`
2. **Telegram sendMediaGroup captions**: Solo primer caption visible → todo en uno
3. **Precio tachado mostraba precio actual**: Mostraba precio actual tachado en vez de original → corregido
4. **TTS leía puntos en precios**: "165.900" podía causar problemas → ahora lee "165900"
5. **Git push error**: `cannot pull with rebase: unstaged changes` → agregado `git stash`
6. **Límite de ofertas**: Solo procesaba 5 máximo → ahora procesa todas
7. **Glow effect fallaba**: `geq` filter complejo → simplificado a rectángulo semitransparente

---

## Canales YouTube Configurados

| Canal | Credenciales |
|-------|-------------|
| Sabiduria Biblica | `YT_CREDENTIALS_JSON_BIBLIA` + `YT_TOKEN_JSON_BIBLIA` |
| Superate777 | `YT_CREDENTIALS_JSON_SUPERATE` + `YT_TOKEN_JSON_SUPERATE` |
| Tecnología / Ofertas | `YT_CREDENTIALS_JSON` + `YT_TOKEN_JSON` |

---

## Canales Facebook Configurados

| Página | Credenciales |
|--------|-------------|
| Sabiduria Biblica | `FB_PAGE_ID_BIBLIA` + `FB_ACCESS_TOKEN_BIBLIA` |
| Superate777 | `FB_PAGE_ID_SUPERATE` + `FB_ACCESS_TOKEN_SUPERATE` |
| Tecnología / Ofertas | `FB_PAGE_ID_TECNOLOGIA` + `FB_ACCESS_TOKEN_TECNOLOGIA` |

---

## Logos

| Archivo | Canal |
|---------|-------|
| `assets/logo.png` | Sabiduria Biblica |
| `assets/logo_superate.png` | Superate777 |
| `assets/logo_tecnologia.png` | Tecnología (procesado: recortado + 60px margen, S completa) |
| `assets/logo_tecnologia_original.png` | Fuente del de tecnología (NO editar; subió el usuario) |
| `assets/logo_ofertas.png` | Ofertas |

---

## Notas Importantes

1. **Sin límite de ofertas**: El pipeline procesa todas las ofertas disponibles en el JSON
2. **Fotos de Amazon no se usan en cards**: Las cards usan las fotos descargadas pero sobre fondo profesional
3. **YouTube publica solo**: sube privado con `publishAt` a la siguiente franja pico y se hace público solo. Cada workflow tiene sus PROPIAS franjas (`PUBLISH_FRANJAS` en el YAML) para que ningún dos videos publiquen a la misma hora ni en horarios malos (todo cae 12:30–22:45 hora Colombia): biblia am 12:30/15:00 · biblia pm 14:00 (día siguiente) · biblia largo 18:30/21:30 · súpérate am 13:30 · súpérate pm 17:00/22:00 · súpérate largo 19:00/20:30 · tecnología 19:30/21:00/22:45. **La espera random 0-180 min fue ELIMINADA** — los workflows arrancan en el minuto del cron (cron → generación 40-90 min → subida). `PUBLISH_AUTO=false` lo deja privado como antes. La fecha se guarda en `resultado_subida.json` (`publicado_en`) y se avisa por Telegram. Simulación de choques: `node _test_3dias.js` (línea de tiempo 3 días + barrido exhaustivo, sale 0 si todo OK)
4. **Facebook sube como Reel**: Solo funciona con formato vertical
5. **Telegram es respaldo**: Solo se envía si YouTube Y Facebook fallan
6. **Ofertas se marcan después**: Solo se marcan como usadas si la subida fue exitosa
7. **Etiqueta IA en cada subida**: `subir_youtube.js` manda `containsSyntheticMedia: true` (etiqueta "Contenido alterado o sintético" de YouTube). Confirmado por docs oficiales: declararlo NO limita alcance ni monetización; no declararlo puede traer penalización
8. **Regla de logos**: si un logo nuevo "se corta", es que el PNG tiene 0px de padding — verificar con análisis de píxeles (ningún contenido debe tocar x=0/x=W-1/y=0/y=H-1) y dejar 60px de margen. Probar con frame renderizado: `ffmpeg -f lavfi -i color=... -i logo.png -filter_complex "[1:v]scale=-1:120[l];[0:v][l]overlay=W-w-30:30"`
9. **Miniatura = anuncio del video**: el texto debe comunicar dato concreto en 0.5s; "DESCUBRIMIENTO INCREÍBLE FINAL" es clickbait vacío que YouTube distribuye peor (CTR bajo). Test & Compare (A/B de miniaturas) es manual en YouTube Studio — no hay API
10. **Sinergia oferta-radar**: descripciones del canal tecnología arrancan con `👉 Ofertas de gadgets: https://oferta-radar.com` (via `promocion.link_sitio`) — monetización por afiliados que NO depende de YPP. Solo aplica al canal tecnología (los otros canales no tienen `link_sitio`)
