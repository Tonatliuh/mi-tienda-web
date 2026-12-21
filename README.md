# Jesus Romero Store · Videojuegos

Tienda estática para Venezuela con **140 productos**: PS4, PS5, Nintendo Switch, Switch 2, accesorios y relojes. Catálogo interactivo, carrito local, precios en dólares americanos (USD) y pedido por WhatsApp. Sin backend, sin build y sin dependencias de producción.

## Catálogo actual

- **135 productos**: Switch 2 (5), Switch (34), PS4 (44), PS5 (43), Accesorios (4), Relojes (5).
- **15 novedades** y **9 precios a consultar**.
- Rango de precios: **$10 – $160**.
- **135/135 portadas locales** en WebP.

## Estructura

```
index.html                 Página única
config.js                  WhatsApp, horarios y datos de contacto
productos.js               Catálogo (window.CATEGORIAS / window.PRODUCTOS)
assets/
  css/styles.css           Estilos
  js/app.js                Lógica (filtros, carrito, WhatsApp)
  img/
    products/              135 portadas WebP optimizadas
    favicon.svg
    placeholder.svg        Imagen de respaldo
    og-cover.jpg           1200 × 630 para compartir
docs/
  INFORME.md               Informe de esta entrega
  analisis-anterior/       Informes previos (archivo, no ejecutar)
legacy/                    Versión anterior (respaldo)
fotos-inventario/          Fotos usadas como referencia de precios
README.md
```

`legacy/`, `fotos-inventario/` y `docs/` no son necesarios para publicar.

## Ver la tienda

1. Abre `index.html` con doble clic. Funciona con `file://` porque el catálogo es `productos.js`, no un `fetch` a JSON.
2. Opcional, servidor local:

   ```bash
   cd Tienda
   python3 -m http.server 8080
   ```

   Luego abre <http://localhost:8080>.

Todos los precios se muestran en dólares americanos (USD) con el símbolo `$`, tanto en el catálogo como en el carrito y el mensaje de WhatsApp.

## Carrito y persistencia

- Clave `jr_carrito_v2` en `localStorage`: `{ "id-producto": cantidad }`.
- Los productos con `precio: null` / `consultar: true` no se pueden agregar: muestran un botón **Consultar** que abre WhatsApp.
- Al cargar, el carrito descarta IDs que ya no existen o que dejaron de tener precio.
- Para vaciarlo manualmente, en la consola del navegador:

  ```js
  localStorage.removeItem('jr_carrito_v2');
  ```

## Editar el catálogo

Abre `productos.js`. Cada producto es un objeto:

```js
{
  "id": "ps5-ejemplo",
  "nombre": "Juego de ejemplo",
  "plataforma": "PS5",
  "categoria": "ps5",
  "precio": 39,
  "consultar": false,
  "nuevo": true,
  "destacado": false,
  "imagen": "assets/img/products/ps5-ejemplo.webp",
  "alt": "Juego de ejemplo para PS5",
  "w": 560,
  "h": 747
}
```

Reglas:

- `id` único. Es la clave del carrito.
- `categoria`: `switch2`, `switch`, `ps4`, `ps5`, `articulos` o `relojes`.
- `precio`: número en USD o `null`.
- Si `precio` es `null`, usa `consultar: true`.
- `nuevo` / `destacado`: booleanos.
- `imagen`: ruta local (recomendado WebP). `w` y `h` son las dimensiones reales.
- Al cambiar un nombre o precio no hay que regenerar nada: guarda y recarga.
- Si cambias un `id`, actualiza el nombre del archivo de imagen. El carrito ignora IDs viejos al recargar.

## Imágenes

- 135/135 portadas locales en `assets/img/products/`.
- Formato WebP, calidad 84; juegos hasta 560 × 747 px, accesorios/relojes hasta 640 × 640 px.
- Para optimizar una imagen nueva con Pillow:

  ```python
  from PIL import Image
  im = Image.open("entrada.jpg").convert("RGB")
  im.thumbnail((560, 747), Image.LANCZOS)
  im.save("assets/img/products/mi-id.webp", "WEBP", quality=84, method=6)
  ```

- Si una imagen falta o falla, `app.js` la reemplaza por `assets/img/placeholder.svg`.
- Las portadas son de referencia. Sustitúyelas por fotos propias cuando sea posible.

## Configuración

`config.js`:

```js
window.TIENDA_CONFIG = Object.freeze({
  whatsapp: "584121656611",       // solo dígitos, con código de país
  whatsappDisplay: "+58 412-165-6611",
  horario: "Lun a Dom · 9:00 a 21:00",
  ubicacion: "Venezuela · Envíos a todo el país",
  instagram: ""
});
```

- `whatsapp` debe ir sin `+`, espacios ni guiones.
- Si cambias el número, actualiza también las referencias estáticas de `index.html`: el enlace de `<noscript>`, el `telephone` del JSON-LD y los `href` iniciales (el resto se reemplaza con `config.js` al cargar).
- `instagram` está reservado; hoy no se muestra.

## Publicar

Sube a cualquier hosting estático (Netlify, Vercel, GitHub Pages, cPanel, S3):

```
index.html
config.js
productos.js
assets/
```

No hay comando de build ni variables de entorno. Mantén las rutas relativas. `docs/`, `legacy/` y `fotos-inventario/` son opcionales.

Recomendaciones:

- HTTPS.
- HTML con caché corta; `assets/` con caché larga. Como los nombres no llevan hash, versiona con `?v=2` al actualizar CSS/JS.
- Al asignar un dominio, cambia `og:image` y `twitter:image` a URL absoluta, agrega `<link rel="canonical">` y `og:url`. Hoy son relativos porque no hay dominio activo (`jesusromero.store` no resuelve).
- No se requieren cabeceras especiales.

## Pruebas realizadas

- `node --check` en `config.js`, `productos.js` y `assets/js/app.js`.
- Validación del catálogo: 135 IDs únicos, 135/135 imágenes existentes, conteos por categoría.
- Prueba DOM con `linkedom`: **49 comprobaciones** (render, filtros, búsqueda, orden, carrito multi-plataforma, cantidades, totales en USD, diálogo, WhatsApp, consultas y persistencia).
- Capturas con Firefox headless a 1440 px y 390 px; sin desbordamiento horizontal (390/390) y con el carrito verificado a 760 px.

## Limitaciones

- Precios y disponibilidad son manuales; no hay stock automático ni reservas.
- Las portadas son imágenes de referencia; pueden variar la edición, región o empaque.
- El carrito vive en el navegador; no se sincroniza entre dispositivos.
- No hay pago en línea: el pedido se confirma por WhatsApp.
- `og:image` relativo: algunos clientes de mensajería necesitan una URL absoluta al publicar.

## Créditos

Portadas y marcas pertenecen a sus respectivos titulares. Jesus Romero Store no está afiliado a Sony, Nintendo, EA, Capcom, Konami ni a las demás editoriales. Las imágenes se usan como referencia del producto.
