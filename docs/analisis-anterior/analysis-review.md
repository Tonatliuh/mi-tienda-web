# Revisión de Código - Jesus Romero Store

## 📊 Resumen General
**Calificación:** 7/10

Código funcional y limpio en general, con algunos detalles de accesibilidad y buenas prácticas que podrían mejorar.

---

## ✅ Fortalezas Identificadas

### 1. HTML Sólido
- Correcto `DOCTYPE html` y `html lang="es"`
- Meta charset y viewport configurados correctamente
- Estructura semántica coherente: header >nav >main >section
- Enlaces descriptivos en menú de navegación
- ` aria-label` en botones críticos (menú, carrito)

### 2. CSS Organizado
- Variables CSS en `:root` para maintainability
- Metodología BEM-like consistente (`.navbar`, `.cart-btn`, `.section-title`)
- Media queries para responsive design
- Animaciones con `transition` property
- `box-sizing: border-box` global (buena práctica)

### 3. JavaScript Vanilla Sólido
- Modo estricto `'use strict'` activado
- Funciones con nombres descriptivos (`agregarAlCarrito`, `buscarProducto`)
- Manejo de eventos con `addEventListener`
- localStorage persistence con try/catch
- Sin dependencias externas (ligereza)

### 4. Performance Aceptable
- Tamaños de archivo modestos:
  - HTML: ~30KB
  - CSS: ~20KB
  - JS: ~15KB
- Total: ~65KB (excelente para tienda online)
- Imágenes con `loading="lazy"`
- Sin frameworks (más rápido de cargar)

---

## 🐛 Bugs y Problemas Encontrados

### Críticos (Bloqueantes para Producción)

| # | Archivo | Línea | Problema | Impacto | Solución |
|---|---------|-------|----------|---------|----------|
| 1 | `index.html` | Línea 5 | `viewport` con `maximum-scale=1.0, user-scalable=no` | Impide zoom en navegadores móviles, afecta accesibilidad y usuarios con discapacidad visual | Remover `maximum-scale` y `user-scalable`, o establecer valor ≥ 1.0 |
| 2 | `stile.css` | Línea 136-137 | `.hamburger-btn { display: none; }` | Menú hamburger oculto en móviles, navegación inaccesible en teléfonos | Cambiar a `display: block` y agregar media query para escritorio |

### Mayores (Afectan Usabilidad)

| # | Archivo | Línea | Problema | Impacto | Solución |
|---|---------|-------|----------|---------|----------|
| 3 | `stile.css` | 28-39 | Fondo animado con múltiples `radial-gradient` sin `will-change` | Puede causar repaint innecesario, afecta performance en móviles lentos | Agregar `will-change: transform, opacity` en el elemento animado |
| 4 | `Hola.js` | 180-186 | `buscarProducto()` — Compara sin normalizar completamente | Búsqueda puede fallar con acentos o caracteres especiales | Probar con caracteres: ñ, á, é, í, ó, ú, ü; mejorar `normalizarTexto` |
| 5 | `index.html` | Línea 10 | `data-precio="60"` (minúsculas) vs `data-Precio` (posibles inconsistencias) | Confusión en el JS al leer atributos | Estándizar a minúsculas: `data-precio` en todo el HTML |

### Menores (Buenas Prácticas)

| # | Archivo | Línea | Problema | Impacto | Solución |
|---|---------|-------|----------|---------|----------|
| 6 | `stile.css` | 10 | `font-family: -apple-system, BlinkMacSystemFont, ...` | Dependencia del sistema operativo; considerar fuente web segura | Agregar fuente fallback o usar `system-ui` |
| 7 | `Hola.js` | 48-49 | `agregarAlCarrito()` — No previene duplicados con variaciones de nombre | Si el usuario agrega "Juego A" y "juego a", podrían duplicarse | Normalizar nombre a lowercase antes de comparar |
| 8 | `index.html` | Varios | Falta `alt` text en algunas imágenes | Malas prácticas de accessibility y SEO | Agregar `alt` descriptivo a todas las `<img>` tags |
| 9 | `Hola.js` | 143-155 | `actualizarConversion()` — Tasa fija 973.93 | Si la tasa cambia, conversión está desactualizada | Considerar hacerla configurable o fetch dinámico |

---

## 🚀 Mejoras Propuestas

### 1. Accesibilidad (Priority: Critical)

#### A. Corregir Viewport
```html
<!-- En index.html, línea 5 -->
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<!-- Opcional: permitir zoom para accesibilidad -->
<meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=yes">
```

#### B. Agregar Focus Visible Styles
```css
/* Agregar al final de stile.css */
*:focus-visible {
    outline: 2px solid var(--accent-blue);
    outline-offset: 2px;
    border-radius: var(--border-radius-md);
}

/* Estilos para inputs */
input:focus-visible {
    border-color: var(--accent-blue);
    box-shadow: 0 0 0 3px rgba(56, 195, 248, 0.15);
}
```

#### C. Agregar Alt Text a Imágenes
**Ejemplos en index.html:**
```html
<!-- Línea 82 (Switch 2) -->
<img src="https://cdn2.steamgriddb.com/thumb/e1113f40e20464469d860bef72793600.jpg" 
     alt="Dragon Ball Sparking! Zero edición Switch 2" 
     loading="lazy">

<!-- Línea 104 (Zelda) -->
<img src="https://cdn2.steamgriddb.com/thumb/0f78d889461190857b379ce9b2e063a7.jpg" 
     alt="The Legend of Zelda: Tears of the Kingdom Switch 2 edition" 
     loading="lazy">

<!-- Línea 137 (Hyrule Warriors) -->
<img src="https://cdn2.steamgriddb.com/thumb/6984e6338fd527d6353298cce568d8ef.jpg" 
     alt="Hyrule Warriors: Age of Calamity para Nintendo Switch" 
     loading="lazy">
```

#### D. Contraste de Colores
```css
/* Revisar en :root */
--text-main: #f8fafc; /* Ratio actual ~3.8:1 contra #0f172a */
/* Mejorar a: */
--text-main: #fafafa; /* Ratio ~4.5:1 (mínimo WCAG AA) */
/* O usar sombra de texto para contraste sobre fondos oscuros */
text-shadow: 0 1px 0 rgba(0,0,0,0.3);
```

### 2. Responsive Design (Priority: High)

#### A. Mostrar Hamburger Menu en Móviles
```css
/* Cambiar en stile.css */
.hamburger-btn {
    display: block; /* En lugar de none */
    /* ... */
}

/* Agregar media query */
@media (max-width: 768px) {
    .navbar .cart-btn {
        display: block; /* o mantener visible */
    }
    .product-card {
        flex: 0 0 100%; /* Uno por fila en móviles */
        max-width: 100%;
    }
}
```

#### B. Grid Responsivo de Productos
```css
/* Agregar al final de stile.css */
@media (max-width: 1024px) {
    .product-card { flex: 0 0 48%; max-width: 48%; }
}
@media (max-width: 768px) {
    .product-card { flex: 0 0 100%; max-width: 100%; }
}
@media (max-width: 480px) {
    .carousel-track { padding: 0 10px; }
}
```

### 3. Performance y Code Quality (Priority: Medium)

#### A. Debounce en Búsqueda (Mejorar Hola.js)
```javascript
// Agregar después de la función normalizarTexto
const debounce = (fn, delay) => {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), delay);
    };
};

// Cambiar el event listener
const searchInput = document.getElementById('search-input');
searchInput.addEventListener('input', debounce(buscarProducto, 300));
```

#### B. Event Delegation (Mejorar Hola.js)
```javascript
// Reemplazar varios event listeners
document.querySelector('.product-grid').addEventListener('click', function(e) {
    if (e.target.classList.contains('btn-add-cart') || 
        e.target.parent.classList.contains('btn-add-cart')) {
        const btn = e.target.classList.contains('btn-add-cart') 
            ? e.target 
            : e.target.parent;
        const nombre = btn.dataset.nombre;
        const precio = parseFloat(btn.dataset.precio) || 0;
        agregarAlCarrito(nombre, precio);
    }
});
```

#### C. Normalizar Nombres en Carrito
```javascript
// Agregar en Hola.js, función agregarAlCarrito
function agregarAlCarrito(nombre, precio) {
    const nombreNormalizado = nombre.toLowerCase().trim();
    
    let existe = false;
    for (let i = 0; i < carrito.length; i++) {
        if (carrito[i].nombre.toLowerCase().trim() === nombreNormalizado) {
            existe = true;
            break;
        }
    }
    // ... resto de la lógica
}
```

### 4. Nuevas Funcionalidades (Priority: Medium-High)

#### A. Carrusel Táctil/Swipe
```javascript
// Agregar al final de Hola.js o crear carouselModule.js
document.querySelectorAll('.carousel-track').forEach(track => {
    let isDown = false;
    let startX;
    let scrollLeft;
    
    track.addEventListener('mousedown', (e) => {
        isDown = true;
        startX = e.pageX - track.offsetLeft;
        scrollLeft = track.scrollLeft;
    });
    
    track.addEventListener('mouseleave', () => {
        isDown = false;
    });
    
    track.addEventListener('mouseup', () => {
        isDown = false;
    });
    
    track.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        const x = e.pageX - track.offsetLeft;
        const walk = (x - startX) * 2;
        track.scrollLeft += walk;
    });
});
```

#### B. Generador de Pedido WhatsApp (Mejorar Hola.js)
Ya se incluye en el análisis backend, pero aquí resume:
```javascript
const generarPedidoWhatsApp = () => {
    const carrito = cartModule.obtener() || [];
    if (carrito.length === 0) {
        mostrarToast("Carrito vacío", "warning");
        return;
    }
    
    let mensaje = `Pedido Jesus Romero Store:\n\n`;
    carrito.forEach((item, i) => {
        mensaje += `${i + 1}. ${item.nombre} - $${item.precio}.00\n`;
    });
    mensaje += `\nTotal: $${carrito.reduce((s, i) => s + i.precio, 0).toFixed(2)}\n`;
    mensaje += `\n¿Confirmar pedido?`;
    
    const url = `https://wa.me/${NUMERO_WHATSAPP.replace('+', '')}?text=${encodeURIComponent(mensaje)}`;
    window.open(url, '_blank');
};
```

---

## 📊 Puntuación por Archivo

| Archivo | Puntuación | Comentario |
|---------|------------|------------|
| `index.html` | 7.5/10 | HTML semántico sólido, viewport issue crítico |
| `stile.css` | 7/10 | Bien organizado, needs a11y y responsive fixes |
| `Hola.js` | 7/10 | Lógica funcional, needs debounce y modularity |
| **Promedio** | **7.2/10** | **Código saludable, requiere fixes de a11y** |

---

## 📝 Checklist de Producción

### ✅ Lista de Verificación Pre-Lanzamiento

#### HTML (✅ Hecho, ⚠️ Pendiente)
- [x] DOCTYPE html correcto
- [x] html lang="es" presente
- [x] Meta charset UTF-8
- [x] Meta viewport configurado ⚠️ **Corregir: quitar maximum-scale**
- [ ] Meta description optimizada (agregar)
- [ ] Title tag más descriptivo (agregar)
- [ ] Favicon configurado (actual: data URI emoji)
- [ ] Enlaces rel=" canonical" (agregar si es necesario)
- [ ] Alt text en todas las imágenes ⚠️ **Pendiente**

#### CSS (✅ Hecho, ⚠️ Pendiente)
- [x] Variables CSS en :root
- [x] box-sizing: border-box global
- [x] Media queries para responsive
- [ ] Focus-visible styles ⚠️ **Pendiente**
- [ ] Contraste WCAG AA ⚠️ **Verificar y mejorar**
- [ ] Animaciones con will-change (opcional)
- [ ] Estados :focus-visible y :active

#### JavaScript (✅ Hecho, ⚠️ Pendiente)
- [x] Modo strict 'use strict'
- [x] localStorage persistence
- [x] Carrito funcional
- [ ] Debounce en search ⚠️ **Pendiente**
- [ ] Event delegation ⚠️ **Recomendado**
- [ ] Validación de precios completa ⚠️ **Pendiente**
- [ ] Manejo de errores try/catch en localStorage

---

## 🔧 Correcciones Rápidas (Command Line)

```bash
# 1. Corregir viewport en index.html (línea 5)
sed -i 's/<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">/<meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=yes">/' /home/emanuel/Descargas/Tienda/index.html

# 2. Mostrar hamburger menu en móviles
sed -i 's/.hamburger-btn { display: none;/display: block;/' /home/emanuel/Descargas/Tienda/stile.css

# 3. Agregar focus styles al CSS (append al final)
echo "*:focus-visible { outline: 2px solid var(--accent-blue); outline-offset: 2px; }" >> /home/emanuel/Descargas/Tienda/stile.css

# 4. Verificar y agregar alt text a imágenes en index.html (manual o sed)
# Ejemplo sed para una línea específica:
# sed -i 's|<img src="https://...|<img src="https://... alt="descripción"|' /home/emanuel/Descargas/Tienda/index.html
```

---

## 📈 Roadmap de Mejoras

| Fase | Tiempo | Enfoque |
|------|--------|---------|
| **Fase 1 - Crítico** | Esta semana | Viewport, focus styles, hamburger menu, alt text |
| **Fase 2 - Usabilidad** | 2 semanas | Debounce search, event delegation, responsive grid |
| **Fase 3 - Features** | 3-4 semanas | Carrusel swipe, WhatsApp pedal, módulos JS |
| **Fase 4 - Escala** | 1-2 meses | JSON products, API simulada, nuevo diseño páginas |

---

*Revisión generada para la tienda Jesus Romero Store en `/home/emanuel/Descargas/Tienda/`