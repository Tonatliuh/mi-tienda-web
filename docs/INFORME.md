# Informe de rediseño · Jesus Romero Store

**Fecha:** 16/12/2026  
**Alcance:** catálogo, precios, funcionalidad, diseño, accesibilidad y documentación.

## Resumen

Se reemplazó la tienda de tarjetas HTML hardcodeadas por una tienda data-driven de una sola página. El catálogo final tiene **135 productos** (antes 121), **15 nuevos**, **9 precios a consultar** y **135/135 portadas locales en WebP**. Se corrigieron nombres, duplicados y una plataforma mal asignada. Se añadió búsqueda, filtros, orden, carrito persistente, precios en dólares americanos y pedido por WhatsApp.

## 1. Punto de partida

- `index.html` con tarjetas repetidas a mano; estilos en `stile.css` y lógica en `Hola.js`.
- El carrito antiguo usaba el nombre del producto como clave: colisiones entre el mismo juego en PS4 y PS5.
- Enlaces canónicos y Open Graph apuntaban a `jesusromero.store` (dominio que no resuelve) y a `images/og-cover.jpg` (inexistente).
- Sin búsqueda, filtros ni orden; los montos en Bs se calculaban con una tasa fija.
- 121 tarjetas, un duplicado de *God of War Ragnarök* PS4 ($30 y $35), portadas remotas y nombres inconsistentes.
- Informes previos en la raíz, algunos obsoletos.

## 2. Arquitectura nueva

- `productos.js` con `window.CATEGORIAS` y `window.PRODUCTOS`; se carga con `<script>` para funcionar también con `file://`.
- `config.js` con WhatsApp, horarios y datos de contacto.
- `app.js` vanilla (sin dependencias) para estado, render, carrito y WhatsApp.
- `styles.css` nuevo; `legacy/` conserva `index.html`, `stile.css` y `Hola.js` como respaldo.
- `fotos-inventario/` con las 9 fotos usadas para validar precios; `docs/analisis-anterior/` archiva los informes viejos.

## 3. Catálogo y precios

### Conteos finales

| Categoría | Productos |
|---|---:|
| Switch 2 | 5 |
| Switch | 34 |
| PS4 | 44 |
| PS5 | 43 |
| Accesorios | 4 |
| Relojes | 5 |
| **Total** | **135** |

- **15 novedades** y **9 precios a consultar**.
- Rango de precios: **$10 – $160**.
- Deduplicado *God of War Ragnarök* PS4: se eliminó la ficha de $30 y se conservó la de $35.
- Correcciones de nombres: *Pokémon Pokopia*, *Mortal Kombat 11 Ultimate*, *Naruto Shippuden: Ultimate Ninja Storm Trilogy*, *Uncharted: Legacy of Thieves Collection*, *The Last of Us Part II Remastered*, *Marvel's Guardians of the Galaxy*, *Reloj Nixon Happy Medium Dorado*, entre otros.
- **FC27:** la caja física de la foto 8 es **Nintendo Switch 1**, no Switch 2. Se corrigió plataforma, categoría, ID y portada (ESRB). No tenía etiqueta de precio, así que quedó a consultar.

### Precios tomados de las fotos de inventario

| Producto | Plataforma | Precio |
|---|---|---:|
| Resident Evil 2 | PS5 | $39 |
| Resident Evil 3 | PS5 | $39 |
| Metal Gear Solid Delta: Snake Eater (Tactical Edition) | PS5 | $38 |
| Super Mario Party Jamboree + Jamboree TV | Switch 2 | $70 |
| EA Sports FC 27 | PS4 | $50 |
| EA Sports FC 27 | PS5 | $72 |

### Productos a consultar (sin etiqueta visible)

- EA Sports FC 27 (Switch)
- Grand Theft Auto: The Trilogy – The Definitive Edition (Switch)
- The Legend of Zelda: Tears of the Kingdom (Switch)
- Silent Hill 2 (PS5)
- Street Fighter 6 (PS5)
- Naruto X Boruto Ultimate Ninja Storm Connections (PS5)
- Grand Theft Auto V (PS5)
- Call of Duty: Vanguard (PS5)
- Marvel's Spider-Man 2 (PS5)

### Imágenes

- 135/135 descargadas, convertidas a WebP y guardadas localmente.
- Juegos: hasta 560 × 747; accesorios/relojes: hasta 640 × 640.
- `og-cover.jpg` 1200 × 630; `favicon.svg`; `placeholder.svg`.
- Se corrigieron portadas puntuales (Pokémon Violet, CoD MW II, Nioh Collection, DualSense rojo, relojes).

## 4. Funcionalidad

- Búsqueda con normalización de acentos por nombre, plataforma, categoría y texto alternativo.
- Filtros por categoría y novedades, con contadores; orden por destacados, novedades, precio y nombre.
- Carrito por `id` único (permite el mismo juego en PS4 y PS5), cantidades 1–99 y persistencia en `localStorage`.
- Todos los precios se muestran en dólares americanos (USD) con el símbolo `$`, en tarjetas, carrito, total y mensaje de WhatsApp.
- Sin conversión a bolívares ni dependencia de APIs de tasa de cambio.
- Pedido de WhatsApp con líneas, total en USD, nombre, entrega y notas.
- Botón **Consultar** por producto sin precio, con mensaje prellenado.
- Diálogo nativo `<dialog>` con cierre por X, backdrop y Escape; fallback si no hay `showModal`.
- Toasts, estado vacío, limpieza de filtros, enlaces de categoría del footer, año automático y botón flotante de WhatsApp.
- Imagen de respaldo si una portada falla.

## 5. Diseño y experiencia

- Tema oscuro, acento violeta/cian, hero con tres portadas en abanico, grilla de beneficios y tarjetas 3:4.
- Cabecera sticky, barra de búsqueda/orden, chips desplazables, badges de plataforma, nuevo y consultar.
- Diálogo de carrito con formulario y resumen; responsive en 1080/900/700/430 px.
- Animaciones sutiles; respeto a `prefers-reduced-motion`; foco visible; `hidden` consistente.

## 6. Accesibilidad

- Skip link, landmarks (`header`, `main`, `footer`, `nav`), `aria-labelledby` en secciones y diálogo.
- Botones con `aria-label`, chips con `aria-pressed`, contador con `aria-live`.
- Formulario con labels, `required` y `autocomplete`; `reportValidity()` al enviar sin nombre.
- `noscript` con contacto; enlaces externos con `rel="noopener"`.

## 7. Performance y SEO

- Sin fuentes externas ni frameworks; CSS/JS propios.
- Imágenes locales WebP, `loading="lazy"`, `decoding="async"` y width/height para evitar CLS.
- Preload de la portada principal del hero.
- Título, description, OG/Twitter, theme-color, favicon y JSON-LD `Store`.
- `priceRange` y `currenciesAccepted` coherentes; horario y teléfono.
- Se eliminaron canonical/OG muertos y la imagen OG inexistente.

## 8. Seguridad y privacidad

- Sitio 100 % estático: sin backend, cookies, analytics ni formularios que envíen datos a un servidor.
- Los datos del pedido solo se usan para construir el enlace de WhatsApp; no se persisten (el carrito solo guarda IDs y cantidades).
- Render con `esc()` para datos del catálogo y de la búsqueda; `textContent` para toasts.
- Enlaces a WhatsApp con `noopener`; sin `eval` ni dependencias de terceros en producción.
- `localStorage` limitado al carrito; se puede borrar desde el navegador.

## 9. Verificación

- Sintaxis: `node --check` en los tres JS.
- Catálogo: 135 IDs únicos, 135/135 imágenes, conteos correctos.
- HTML: sin IDs duplicados, sin referencias locales faltantes y anidación balanceada.
- DOM (linkedom): **49 comprobaciones** — render 135, chips, filtros (PS5 43, Switch 2 5, Switch 34, Novedades 15), búsqueda “resident evil” 8, estado vacío, orden por precio/nombre, carrito PS4+PS5, cantidades, subtotales y total en USD, diálogo, pedido WhatsApp, consultas y persistencia.
- Visual: Firefox headless a 1440 y 390 px; carrito a 760 px; `innerWidth=390`, `scrollWidth=390`, columnas de 174,6 px (sin overflow).
- La prueba DOM usa el fallback de diálogo porque linkedom no implementa `showModal`; la variante nativa se validó con capturas en Firefox.

## 10. Limitaciones y siguientes pasos

- Precios y stock manuales: definir una rutina de actualización y, si crece, un campo `stock`.
- Portadas de referencia: reemplazarlas por fotos propias para evitar diferencias de edición/región.
- `og:image` relativo: al publicar con dominio, usar URL absoluta, canonical y `og:url`.
- Sin pagos en línea ni reservas; el flujo termina en WhatsApp.
- Opcional: PWA offline, JSON-LD `Product`/`Offer` por ficha, analítica privacy-friendly y CI de validación.

## 11. Archivos clave

| Archivo | Función |
|---|---|
| `index.html` | Estructura, metadatos, hero, catálogo, carrito y footer |
| `config.js` | WhatsApp, horarios y datos de contacto |
| `productos.js` | Catálogo de 135 productos y categorías |
| `assets/css/styles.css` | Diseño completo y responsive |
| `assets/js/app.js` | Filtros, carrito, diálogo y WhatsApp |
| `assets/img/products/` | 135 portadas WebP |
| `assets/img/og-cover.jpg` | Imagen para compartir (1200 × 630) |
| `legacy/` | Versión anterior como respaldo |
| `fotos-inventario/` | Fotos de referencia de precios |
| `docs/analisis-anterior/` | Informes previos (archivo) |
