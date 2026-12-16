# Análisis y Mejoras de Lógica/Backend - Jesus Romero Store

## 📊 Resumen General
**Calificación:** 7/10

Lógica funcional para una tienda básica, pero arquitectura mejorable y necesita separación de datos vs presentación.

---

## 🏗️ Arquitectura Actual

### Estructura de Datos
Los productos están **hardcodeados en HTML** con atributos `data-`:

```html
<div class="product-card" data-category="switch">
    <div class="img-container">
        <img src="..." alt="..." loading="lazy">
    </div>
    <div class="product-info">
        <h3>The Legend of Zelda: Tears of the Kingdom (Switch 2 Ed.)</h3>
        <p class="price">$75.00</p>
        <button data-nombre="The Legend of Zelda: Tears of the Kingdom (Switch 2 Ed.)" 
                data-precio="75">Añadir al Carrito</button>
    </div>
</div>
```

### Estado del Carrito
```javascript
let carrito = []; // Array global en Hola.js

// Funciones principales:
// - agregarAlcarrito(nombre, precio)
// - eliminarDelCarrito(indice)
// - vaciarCarrito()
// - actualizarCarritoUI()
// - actualizarConversion() - USD a Bolívares
```

### Búsqueda
```javascript
function buscarProducto() {
    const input = normalizarTexto(document.getElementById("search-input").value);
    const productos = document.querySelectorAll(".product-card");
    
    productos.forEach(card => {
        const titulo = normalizarTexto(card.querySelector("h3").textContent);
        card.classList.toggle("hidden", !titulo.includes(input));
    });
}
```

---

## 🐛 Problemas y Bugs de Lógica

### Críticos
| # | Problema | Severidad | Solución |
|---|----------|-----------|----------|
| 1 | **Productos hardcodeados en HTML** | Alta | Migrar a JSON/JS module para facilitar mantenimiento y escalado |
| 2 | **Búsqueda insensible a acentos** | Media | El `normalizarTexto` usa `NFD` + `replace`, pero podría fallar con caracteres especiales | Probar con ñ, á, é, í, ó, ú |
| 3 | **Carrito pierde datos al cerrar sesión** | Media | localStorage se pierde si usuario limpia caché | Considerar backend o sessionStorage con expiration |

### Mayores
| # | Problema | Solución |
|---|----------|----------|
| 4 | **No hay API/Ruta a productos** | Crear `products.json` y endpoint simulado |
| 5 | **Validación limitada de precios** | Agregar `parseFloat` con `isNaN` check y rango (0-1000) |
| 6 | **Eliminar del carrito por índice frágil** | Usar `data-index` o ID único en su lugar |
| 7 | **Conversión fija a Bolívares** | 973.93 hardcodeada; deberían ser configurables |

### Menores
| # | Problema | Observación |
|---|----------|-------------|
| 8 | **Event listeners múltiples** | Si se recargan productos, listeners se duplican |
| 9 | **Carrito no persiste entre pestañas** | localStorage sí persiste, verificar `window.onbeforeunload` |
| 10 | **Falta de función de cálculo de envío** | Agregar costo de envío basado en monto o región |

---

## 🏗️ Mejoras de Arquitectura

### 1. Separar Datos de Presentación

**Actual:** Productos en HTML
**Propuesto:** Migrar a `products.json`

```json
// products.json (nuevo archivo)
{
    "categoria": "switch2",
    "productos": [
        {
            "id": "switch2-001",
            "nombre": "Dragon Ball Sparking! Zero",
            "precio": 60,
            "img": "https://cdn2.steamgriddb.com/thumb/e1113f40e20464469d860bef72793600.jpg",
            "categoria": "switch2"
        },
        // ... más productos
    ]
}
```

**Beneficios:**
- Fácil agregar/quitar productos sin tocar HTML
- Fácil filtrado por categoría
- Preparado para futuro backend API
- Mejor performance (cacheo)

### 2. Implementar Módulo Pattern

**Actual:** Funciones sueltas en `Hola.js` (495 líneas)
**Propuesto:** Dividir en módulos:

```
/js/
  ├─ cartModule.js     - carrito, localStorage, UI
  ├─ searchModule.js   - búsqueda, filtrado
  ├─ carouselModule.js - carrusel, swipe
  ├─ apiModule.js      - simulación de endpoint
  └─ utils.js          - helpers (formatPrice, normalizeText)
```

**Ejemplo de `cartModule.js`:**
```javascript
// cartModule.js - Módulo encapsulado
const Cart = (() => {
    const CARRITO_KEY = 'jesus_romero_cart';
    
    const obtenerCarrito = () => {
        try {
            const guardado = localStorage.getItem(CARRITO_KEY);
            return guardado ? JSON.parse(guardado) : [];
        } catch (e) {
            console.warn('Error loading cart:', e);
            return [];
        }
    };
    
    const guardarCarrito = (carrito) => {
        try {
            localStorage.setItem(CARRITO_KEY, JSON.stringify(carrito));
        } catch (e) {
            console.warn('Error saving cart:', e);
        }
    };
    
    return {
        agregar: (producto) => { /* lógica */ },
        eliminar: (id) => { /* lógica */ },
        vaciar: () => { /* lógica */ },
        obtener: () => obtenerCarrito(),
        total: () => { /* calcular total */ }
    };
})();
```

### 3. Patrón de Event Delegation

**Actual:** Event listeners en botones individuales
```javascript
// Actual (ineficiente si muchos productos)
document.querySelectorAll('.btn-add-cart').forEach(btn => {
    btn.addEventListener('click', () => { /* ... */ });
});
```

**Propuesto:** Event delegation en container
```javascript
// Mejorado
document.querySelector('.product-grid').addEventListener('click', (e) => {
    if (e.target.classList.contains('btn-add-cart') || 
        e.target.parent.classList.contains('btn-add-cart')) {
        const btn = e.target.classList.contains('btn-add-cart') 
            ? e.target 
            : e.target.parent;
        const productId = btn.dataset.productId || btn.dataset.id;
        cartModule.agregar(productId);
    }
});
```

### 4. Mejoras de Seguridad

| Riesgo | Solución |
|--------|----------|
| XSS en `innerHTML` | Usar `textContent` o `createElement` (ya se hace en actualizarCarritoUI) |
| Precios inválidos | Validar `isNaN(precio)` y rangos (0 < precio < 1000) |
| localStorage lleno | Quota exceeded handling con try/catch |

---

## 🆕 Nuevas Funcionalidades Sugeridas

### 1. Sistema de Stock y Disponibilidad
```javascript
// Agregar a modelo de producto
{
    id: "switch2-001",
    nombre: "Juego XYZ",
    precio: 60,
    stock: 15,           // Número disponible
    disponibilidad: "en stock", // "agotado", "pre-order"
    tipo: "juego físico"  // "digital", "físico"
}
```

### 2. Carrusel Autoplay Opcional
```javascript
// Agregar a carouselModule.js
let autoplayInterval = null;

const iniciarAutoplay = (track, delay = 3000) => {
    autoplayInterval = setInterval(() => {
        const track = document.querySelector('.carousel-track');
        if (track) {
            const card = track.querySelector('.product-card');
            if (card) {
                const cardWidth = card.offsetWidth + 15;
                track.scrollBy({ left: cardWidth * 2, behavior: 'smooth' });
            }
        }
    }, delay);
};

// Detener en hover
const carousel = document.querySelector('.carousel-container');
carousel.addEventListener('mouseenter', () => clearInterval(autoplayInterval));
carousel.addEventListener('mouseleave', () => iniciarAutoplay(carousel, 3000));
```

### 3. Filtros Avanzados
```javascript
// Agregar a searchModule.js
const filtros = {
    categoria: 'todos',
    precioMin: 0,
    precioMax: 100,
    ordenar: 'nombre-asc' // 'nombre-desc', 'precio-asc', 'precio-desc'
};

const aplicarFiltros = (productos, filtros) => {
    return productos.filter(producto => {
        const coincideCategoria = filtros.categoria === 'todos' || 
            product.categoria === filtros.categoria;
        const coincidePrecio = producto.precio >= filtros.precioMin && 
            producto.precio <= filtros.precioMax;
        return coincideCategoria && coincidePrecio;
    }).sort((a, b) => {
        // lógica de ordenamiento
    });
};
```

### 4. Integración con WhatsApp para Pedidos
**Actual:** `const NUMERO_WHATSAPP = "+584121656611";` en Hola.js
**Mejorado:** Generar carrito automáticamente

```javascript
// Agregar a Hola.js o cartModule.js
const generarPedidoWhatsApp = () => {
    const carrito = cartModule.obtener();
    if (carrito.length === 0) {
        mostrarToast("Tu carrito está vacío", "warning");
        return;
    }
    
    let mensaje = `Hola, quiero realizar el siguiente pedido:\n\n`;
    carrito.forEach((item, i) => {
        mensaje += `${i + 1}. ${item.nombre} - $${item.precio}.00\n`;
    });
    mensaje += `\nTotal: $${carrito.reduce((sum, item) => sum + item.precio, 0).toFixed(2)}.00\n`;
    mensaje += `¿Podrían confirmarme el pedido y los costos de envío?`;
    
    const whatsappUrl = `https://wa.me/${NUMERO_WHATSAPP.replace('+', '')}?text=${encodeURIComponent(mensaje)}`;
    window.open(whatsappUrl, '_blank');
};

// Agregar botón en HTML
// <button id="btn-checkout-whatsapp" class="btn btn--primary">
#   WhatsApp Checkout
# </button>

// Agregar event listener
document.getElementById('btn-checkout-whatsapp').addEventListener('click', generarPedidoWhatsApp);
```

---

## 📊 Puntuación por Categoría

| Categoría | Puntuación | Comentario |
|-----------|------------|------------|
| Arquitectura de Datos | 5/10 | Productos hardcodeados limitan escalado |
| Lógica de Carrito | 7/10 | Funcional, pero puede mejorarse |
| Búsqueda y Filtros | 6/10 | Básica, necesita debounce y mejoras |
| Seguridad | 8/10 | Good practices básicas aplicadas |
| Extensibilidad | 4/10 | Difficult to add new products/features |
| **Promedio** | **6/10** | **Funcional para MVP, listo para upgrade** |

---

## 📝 Checklist de Lógica

### ✅ Ya funciona bien
- [x] Carrito con localStorage persistence
- [x] Agregar/eliminar productos
- [x] Conversión USD → Bolívares
- [x] Búsqueda básica por nombre
- [ ] Event delegation implementado
- [ ] Datos externalizados a JSON
- [ ] Validación completa de inputs
- [ ] Sistema de stock/disponibilidad
- [ ] Integración API simulada
- [ ] Generación de pedido WhatsApp

---

## 🔧 Migración Recomendada (Próximos Pasos)

```bash
# 1. Crear products.json con todos los productos actuales
#    - Extraer de index.html los data-category, data-nombre, data-precio
#    - Agular id, descripción, stock, etc.

# 2. Mover lógica a módulos
#    mv Hola.js js/cartModule.js js/searchModule.js js/utils.js

# 3. Actualizar index.html para importar módulos
#    <script type="module" src="js/utils.js"></script>
#    <script type="module" src="js/cartModule.js"></script>
#    <script type="module" src="js/searchModule.js"></script>

# 4. Probar que todo sigue funcionando
#    cd /home/emanuel/Descargas/Tienda && python3 -m http.server 8080
```

---

*Análisis generado para la tienda Jesus Romero Store en `/home/emanuel/Descargas/Tienda/`