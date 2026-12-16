/* Jesus Romero Store — lógica de la tienda
   Catálogo: productos.js · Configuración: config.js */
(() => {
  'use strict';

  const cfg = window.TIENDA_CONFIG || {};
  const PRODUCTOS = Array.isArray(window.PRODUCTOS) ? window.PRODUCTOS : [];
  const CATEGORIAS = Array.isArray(window.CATEGORIAS) ? window.CATEGORIAS : [];

  const WHATSAPP = String(cfg.whatsapp || '').replace(/\D/g, '');
  const CLAVE_CARRITO = 'jr_carrito_v2';
  const MAX_UNIDADES = 99;

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const nfUSD = new Intl.NumberFormat('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const fmtUSD = v => '$' + nfUSD.format(Number(v) || 0);

  const norm = s => String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

  const leerJSON = clave => {
    try { return JSON.parse(window.localStorage.getItem(clave)); } catch (_) { return null; }
  };
  const guardarJSON = (clave, valor) => {
    try { window.localStorage.setItem(clave, JSON.stringify(valor)); } catch (_) { /* almacenamiento no disponible */ }
  };

  /* ---------- Estado ---------- */
  let filtro = 'todo';
  let busqueda = '';
  let orden = 'destacados';
  let carrito = {};

  const productosPorId = new Map(PRODUCTOS.map(p => [p.id, p]));

  /* ---------- Referencias del DOM ---------- */
  const grid = $('#grid');
  const chips = $('#chips');
  const contador = $('#contador');
  const vacio = $('#vacio');
  const vacioTexto = $('#vacio-texto');
  const inputBusqueda = $('#busqueda');
  const btnLimpiar = $('#limpiar-busqueda');
  const selectOrden = $('#orden');
  const badge = $('#badge-carrito');
  const dialogCarrito = $('#dialog-carrito');
  const listaCarrito = $('#carrito-items');
  const carritoVacio = $('#carrito-vacio');
  const carritoResumen = $('#carrito-resumen');
  const totalUsdEl = $('#total-usd');
  const btnPedido = $('#btn-pedido');
  const formPedido = $('#form-pedido');
  const nombreEl = $('#cliente-nombre');
  const entregaEl = $('#cliente-entrega');
  const notasEl = $('#cliente-notas');
  const toasts = $('#toasts');

  const hayDialogos = !!dialogCarrito && typeof dialogCarrito.showModal === 'function';

  /* ---------- Utilidades de interfaz ---------- */
  function toast(mensaje, tipo = 'ok') {
    if (!toasts) return;
    while (toasts.children.length >= 3) toasts.firstElementChild.remove();
    const el = document.createElement('div');
    el.className = 'toast toast--' + tipo;
    el.setAttribute('role', 'status');
    el.textContent = mensaje;
    toasts.appendChild(el);
    window.setTimeout(() => {
      el.classList.add('toast--saliendo');
      window.setTimeout(() => el.remove(), 320);
    }, 2600);
  }

  function bloqueoScroll() {
    const abierto = $$('dialog[open]').length > 0;
    document.body.classList.toggle('sin-scroll', abierto);
  }

  function abrirDialogo(dialogo) {
    if (!dialogo) return;
    if (typeof dialogo.showModal === 'function' && !dialogo.open) {
      try { dialogo.showModal(); } catch (_) { dialogo.setAttribute('open', ''); }
    } else if (!dialogo.hasAttribute('open')) {
      dialogo.setAttribute('open', '');
    }
    bloqueoScroll();
  }

  function cerrarDialogo(dialogo) {
    if (!dialogo) return;
    if (typeof dialogo.close === 'function' && dialogo.open) {
      dialogo.close();
    } else {
      dialogo.removeAttribute('open');
    }
    bloqueoScroll();
  }

  if (dialogCarrito) {
    dialogCarrito.addEventListener('close', bloqueoScroll);
    dialogCarrito.addEventListener('click', e => {
      if (e.target === dialogCarrito) cerrarDialogo(dialogCarrito);
    });
  }
  $$('[data-cerrar-dialogo]').forEach(btn => {
    btn.addEventListener('click', () => cerrarDialogo(dialogCarrito));
  });

  /* ---------- WhatsApp ---------- */
  function urlWhatsApp(texto) {
    return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(texto);
  }

  function abrirWhatsApp(texto) {
    const a = document.createElement('a');
    a.href = urlWhatsApp(texto);
    a.target = '_blank';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  const TEXTO_GENERAL = 'Hola Jesus Romero Store 👋 Quiero información sobre los videojuegos disponibles.';

  $$('[data-wa-generic]').forEach(a => {
    a.setAttribute('href', urlWhatsApp(TEXTO_GENERAL));
    a.setAttribute('target', '_blank');
    a.setAttribute('rel', 'noopener');
  });

  function textoConsulta(p) {
    return 'Hola Jesus Romero Store 👋 Quiero consultar el precio de *' + p.nombre + '*' +
      (p.plataforma ? ' para *' + p.plataforma + '*' : '') + '. ¿Está disponible?';
  }

  /* ---------- Catálogo ---------- */
  const indiceCategoria = {};
  CATEGORIAS.forEach((c, i) => { indiceCategoria[c.id] = i; });

  function ordenarLista(lista, modo) {
    const arr = lista.slice();
    const base = (a, b) => (indiceCategoria[a.categoria] - indiceCategoria[b.categoria]) ||
      a.nombre.localeCompare(b.nombre, 'es');

    switch (modo) {
      case 'precio-asc':
        arr.sort((a, b) => (a.precio == null ? Infinity : a.precio) - (b.precio == null ? Infinity : b.precio) || base(a, b));
        break;
      case 'precio-desc':
        arr.sort((a, b) => (b.precio == null ? -1 : b.precio) - (a.precio == null ? -1 : a.precio) || base(a, b));
        break;
      case 'nombre':
        arr.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
        break;
      case 'nuevos':
        arr.sort((a, b) => (Number(b.nuevo) - Number(a.nuevo)) || base(a, b));
        break;
      default:
        arr.sort((a, b) => (Number(b.destacado) - Number(a.destacado)) ||
          (Number(b.nuevo) - Number(a.nuevo)) || base(a, b));
    }
    return arr;
  }

  function filtrar() {
    const tokens = norm(busqueda).split(/\s+/).filter(Boolean);
    const lista = PRODUCTOS.filter(p => {
      if (filtro === 'nuevos') {
        if (!p.nuevo) return false;
      } else if (filtro !== 'todo' && p.categoria !== filtro) {
        return false;
      }
      if (tokens.length) {
        const heno = norm(p.nombre + ' ' + p.plataforma + ' ' + p.categoria + ' ' + (p.alt || ''));
        if (!tokens.every(t => heno.indexOf(t) !== -1)) return false;
      }
      return true;
    });
    return ordenarLista(lista, orden);
  }

  function tarjetaProducto(p) {
    const unidades = carrito[p.id] || 0;
    const precio = p.consultar || p.precio == null
      ? '<span class="precio-consultar">Precio a consultar</span>'
      : '<strong class="precio-usd">' + fmtUSD(p.precio) + '</strong>';

    const accion = (p.consultar || p.precio == null)
      ? '<a class="btn btn-consultar" href="' + esc(urlWhatsApp(textoConsulta(p))) + '" target="_blank" rel="noopener" ' +
        'aria-label="Consultar precio de ' + esc(p.nombre) + ' por WhatsApp">' +
        '<svg class="ico" aria-hidden="true"><use href="#ico-wa"></use></svg>Consultar</a>'
      : '<button type="button" class="btn btn-agregar' + (unidades ? ' esta-en-carrito' : '') + '" data-add="' + esc(p.id) + '" ' +
        'aria-label="Agregar ' + esc(p.nombre) + ' para ' + esc(p.plataforma) + ' al carrito">' +
        (unidades ? 'En carrito · ' + unidades : 'Agregar') + '</button>';

    const badgeNuevo = p.nuevo ? '<span class="etiqueta etiqueta--nuevo">Nuevo</span>' : '';
    const badgeConsultar = (p.consultar || p.precio == null)
      ? '<span class="etiqueta etiqueta--consultar">A consultar</span>' : '';

    return '<article class="producto" data-id="' + esc(p.id) + '">' +
      '<div class="producto__media">' +
        '<img src="' + esc(p.imagen) + '" alt="' + esc(p.alt || p.nombre) + '" width="' + (p.w || 300) + '" height="' + (p.h || 400) + '" loading="lazy" decoding="async">' +
        '<span class="producto__plataforma">' + esc(p.plataforma) + '</span>' +
        badgeNuevo + badgeConsultar +
      '</div>' +
      '<div class="producto__info">' +
        '<h3 class="producto__nombre" title="' + esc(p.nombre) + '">' + esc(p.nombre) + '</h3>' +
        '<p class="producto__precio">' + precio + '</p>' +
        '<div class="producto__acciones">' + accion + '</div>' +
      '</div>' +
    '</article>';
  }

  function renderCatalogo() {
    if (!grid) return;
    const lista = filtrar();
    grid.innerHTML = lista.map(tarjetaProducto).join('');

    if (vacio) vacio.hidden = lista.length > 0;
    if (vacioTexto) {
      vacioTexto.innerHTML = lista.length ? '' :
        'No encontramos productos' + (busqueda.trim() ? ' para “<strong>' + esc(busqueda.trim()) + '</strong>”' : '') +
        ' en esta categoría.';
    }

    if (contador) {
      const partes = [lista.length + (lista.length === 1 ? ' producto' : ' productos')];
      if (filtro === 'nuevos') {
        partes.push('en novedades');
      } else if (filtro !== 'todo') {
        const cat = CATEGORIAS.find(c => c.id === filtro);
        if (cat) partes.push('en ' + cat.nombre);
      }
      if (busqueda.trim()) partes.push('para “' + busqueda.trim() + '”');
      contador.textContent = partes.join(' ');
    }
  }

  function sincronizarBotones() {
    if (!grid) return;
    $$('[data-add]', grid).forEach(btn => {
      const id = btn.getAttribute('data-add');
      const unidades = carrito[id] || 0;
      btn.classList.toggle('esta-en-carrito', unidades > 0);
      btn.textContent = unidades ? 'En carrito · ' + unidades : 'Agregar';
    });
  }

  /* ---------- Chips ---------- */
  function renderChips() {
    if (!chips) return;
    const conteos = {};
    PRODUCTOS.forEach(p => { conteos[p.categoria] = (conteos[p.categoria] || 0) + 1; });
    const items = [{ id: 'todo', label: 'Todo', icono: '🎮', total: PRODUCTOS.length }]
      .concat(CATEGORIAS.filter(c => c.id !== 'todo').map(c => ({
        id: c.id, label: c.corto || c.nombre, icono: c.icono || '🎮', total: conteos[c.id] || 0
      })))
      .concat([{ id: 'nuevos', label: 'Novedades', icono: '✨', total: PRODUCTOS.filter(p => p.nuevo).length }]);

    chips.innerHTML = items.map(item =>
      '<button type="button" class="chip' + (filtro === item.id ? ' chip--activo' : '') + '" data-cat="' + esc(item.id) + '" ' +
      'aria-pressed="' + (filtro === item.id ? 'true' : 'false') + '">' +
      '<span aria-hidden="true">' + item.icono + '</span>' + esc(item.label) +
      '<span class="chip__total">' + item.total + '</span></button>'
    ).join('');
  }

  function cambiarFiltro(id) {
    filtro = id;
    renderChips();
    renderCatalogo();
  }

  /* ---------- Carrito ---------- */
  function guardarCarrito() {
    guardarJSON(CLAVE_CARRITO, carrito);
  }

  function cargarCarrito() {
    const guardado = leerJSON(CLAVE_CARRITO);
    carrito = {};
    if (!guardado || typeof guardado !== 'object') return;
    Object.keys(guardado).forEach(id => {
      const p = productosPorId.get(id);
      const q = Math.floor(Number(guardado[id]));
      if (!p || p.consultar || p.precio == null || !(q > 0)) return;
      carrito[id] = Math.min(MAX_UNIDADES, q);
    });
  }

  function unidadesTotales() {
    return Object.keys(carrito).reduce((suma, id) => suma + (carrito[id] || 0), 0);
  }

  function itemsCarrito() {
    return Object.keys(carrito)
      .map(id => ({ p: productosPorId.get(id), q: carrito[id] }))
      .filter(x => x.p && x.p.precio != null && !x.p.consultar);
  }

  function actualizarBadge() {
    if (!badge) return;
    const total = unidadesTotales();
    badge.textContent = String(total);
    badge.hidden = total === 0;
    badge.classList.remove('badge--pop');
    if (total > 0) {
      void badge.offsetWidth;
      badge.classList.add('badge--pop');
    }
    const boton = $('#btn-carrito');
    if (boton) {
      boton.setAttribute('aria-label', total > 0 ? 'Abrir carrito, ' + total + ' unidades' : 'Abrir carrito');
    }
  }

  function filaCarrito(p, q) {
    return '<div class="carrito-item" data-id="' + esc(p.id) + '">' +
      '<img class="carrito-item__img" src="' + esc(p.imagen) + '" alt="" width="56" height="72" loading="lazy" decoding="async">' +
      '<div class="carrito-item__datos">' +
        '<p class="carrito-item__nombre">' + esc(p.nombre) + '</p>' +
        '<p class="carrito-item__meta">' + esc(p.plataforma) + ' · ' + fmtUSD(p.precio) + ' c/u</p>' +
        '<p class="carrito-item__subtotal">' + fmtUSD(p.precio * q) + '</p>' +
      '</div>' +
      '<div class="cantidad" role="group" aria-label="Cantidad de ' + esc(p.nombre) + '">' +
        '<button type="button" class="cantidad__btn" data-qty="-1" data-id="' + esc(p.id) + '" aria-label="Quitar una unidad de ' + esc(p.nombre) + '">−</button>' +
        '<span class="cantidad__valor" aria-live="polite">' + q + '</span>' +
        '<button type="button" class="cantidad__btn" data-qty="1" data-id="' + esc(p.id) + '" aria-label="Agregar una unidad de ' + esc(p.nombre) + '">+</button>' +
      '</div>' +
      '<button type="button" class="carrito-item__quitar" data-del="' + esc(p.id) + '" aria-label="Eliminar ' + esc(p.nombre) + ' del carrito">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>' +
      '</button>' +
    '</div>';
  }

  function renderCarrito() {
    if (!listaCarrito) return;
    const items = itemsCarrito();

    if (!items.length) {
      listaCarrito.innerHTML = '';
      if (carritoVacio) carritoVacio.hidden = false;
      if (carritoResumen) carritoResumen.hidden = true;
      if (btnPedido) btnPedido.disabled = true;
      if (totalUsdEl) totalUsdEl.textContent = fmtUSD(0);
      return;
    }

    const total = items.reduce((suma, x) => suma + x.p.precio * x.q, 0);
    listaCarrito.innerHTML = items.map(x => filaCarrito(x.p, x.q)).join('');
    if (carritoVacio) carritoVacio.hidden = true;
    if (carritoResumen) carritoResumen.hidden = false;
    if (totalUsdEl) totalUsdEl.textContent = fmtUSD(total);
    if (btnPedido) btnPedido.disabled = false;
  }

  function actualizarCarritoUI() {
    actualizarBadge();
    renderCarrito();
    sincronizarBotones();
  }

  function agregarAlCarrito(id, cantidad = 1) {
    const p = productosPorId.get(id);
    if (!p || p.consultar || p.precio == null) return;
    const actual = carrito[id] || 0;
    const nuevo = Math.min(MAX_UNIDADES, actual + cantidad);
    if (nuevo === actual) {
      toast('Máximo ' + MAX_UNIDADES + ' unidades por producto', 'aviso');
      return;
    }
    carrito[id] = nuevo;
    guardarCarrito();
    actualizarCarritoUI();
    toast(p.nombre + ' · ' + p.plataforma + ' agregado al carrito', 'ok');
  }

  function cambiarCantidad(id, delta) {
    const p = productosPorId.get(id);
    if (!p) return;
    const actual = carrito[id] || 0;
    const nuevo = actual + delta;
    if (nuevo <= 0) {
      delete carrito[id];
      toast(p.nombre + ' eliminado del carrito', 'ok');
    } else {
      carrito[id] = Math.min(MAX_UNIDADES, nuevo);
    }
    guardarCarrito();
    actualizarCarritoUI();
  }

  function eliminarDelCarrito(id) {
    const p = productosPorId.get(id);
    if (!p) return;
    delete carrito[id];
    guardarCarrito();
    actualizarCarritoUI();
    toast(p.nombre + ' eliminado del carrito', 'ok');
  }

  function textoPedido(items, total) {
    const lineas = items.map(x =>
      '• ' + x.q + ' × ' + x.p.nombre + ' (' + x.p.plataforma + ') — ' + fmtUSD(x.p.precio * x.q)
    );
    const entrega = entregaEl && entregaEl.selectedOptions && entregaEl.selectedOptions[0]
      ? entregaEl.selectedOptions[0].textContent.trim()
      : 'Por coordinar';
    const nombre = nombreEl ? nombreEl.value.trim() : '';
    const notas = notasEl ? notasEl.value.trim() : '';

    const partes = [
      'Hola Jesus Romero Store 👋',
      'Quiero confirmar este pedido:',
      '',
      lineas.join('\n'),
      '',
      'Total: ' + fmtUSD(total),
      '',
      'Nombre: ' + nombre,
      'Entrega: ' + entrega
    ];
    if (notas) partes.push('Notas: ' + notas);
    return partes.join('\n');
  }

  function enviarPedido() {
    const items = itemsCarrito();
    if (!items.length) return;

    const nombre = nombreEl ? nombreEl.value.trim() : '';
    if (!nombre) {
      if (nombreEl) {
        nombreEl.focus();
        if (typeof nombreEl.reportValidity === 'function') nombreEl.reportValidity();
      }
      toast('Escribe tu nombre para enviar el pedido', 'aviso');
      return;
    }

    const total = items.reduce((suma, x) => suma + x.p.precio * x.q, 0);
    abrirWhatsApp(textoPedido(items, total));
    toast('Abriendo WhatsApp con tu pedido…', 'ok');
  }

  /* ---------- Eventos ---------- */
  if (grid) {
    grid.addEventListener('click', e => {
      const btn = e.target.closest('[data-add]');
      if (btn) agregarAlCarrito(btn.getAttribute('data-add'));
    });
    grid.addEventListener('error', e => {
      const img = e.target;
      if (img && img.tagName === 'IMG' && img.dataset.fallback !== '1') {
        img.dataset.fallback = '1';
        img.src = 'assets/img/placeholder.svg';
      }
    }, true);
  }

  if (chips) {
    chips.addEventListener('click', e => {
      const chip = e.target.closest('[data-cat]');
      if (chip) cambiarFiltro(chip.getAttribute('data-cat'));
    });
  }

  $$('[data-cat-link]').forEach(enlace => {
    enlace.addEventListener('click', e => {
      e.preventDefault();
      cambiarFiltro(enlace.getAttribute('data-cat-link'));
      const destino = $('#catalogo');
      if (destino && typeof destino.scrollIntoView === 'function') {
        const suave = !window.matchMedia || !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        destino.scrollIntoView({ behavior: suave ? 'smooth' : 'auto', block: 'start' });
      }
    });
  });

  let temporizadorBusqueda = null;
  if (inputBusqueda) {
    inputBusqueda.addEventListener('input', () => {
      if (btnLimpiar) btnLimpiar.hidden = !inputBusqueda.value;
      window.clearTimeout(temporizadorBusqueda);
      temporizadorBusqueda = window.setTimeout(() => {
        busqueda = inputBusqueda.value;
        renderCatalogo();
      }, 120);
    });
    inputBusqueda.addEventListener('keydown', e => {
      if (e.key === 'Escape' && inputBusqueda.value) {
        e.preventDefault();
        inputBusqueda.value = '';
        busqueda = '';
        if (btnLimpiar) btnLimpiar.hidden = true;
        renderCatalogo();
      }
    });
  }

  if (btnLimpiar) {
    btnLimpiar.addEventListener('click', () => {
      if (inputBusqueda) {
        inputBusqueda.value = '';
        inputBusqueda.focus();
      }
      busqueda = '';
      btnLimpiar.hidden = true;
      renderCatalogo();
    });
  }

  if (selectOrden) {
    selectOrden.addEventListener('change', () => {
      orden = selectOrden.value;
      renderCatalogo();
    });
  }

  const btnLimpiarFiltros = $('#limpiar-filtros');
  if (btnLimpiarFiltros) {
    btnLimpiarFiltros.addEventListener('click', () => {
      filtro = 'todo';
      busqueda = '';
      orden = 'destacados';
      if (inputBusqueda) inputBusqueda.value = '';
      if (selectOrden) selectOrden.value = 'destacados';
      if (btnLimpiar) btnLimpiar.hidden = true;
      renderChips();
      renderCatalogo();
    });
  }

  const btnCarrito = $('#btn-carrito');
  if (btnCarrito) {
    btnCarrito.addEventListener('click', () => {
      if (toasts) toasts.innerHTML = '';
      renderCarrito();
      abrirDialogo(dialogCarrito);
    });
  }

  if (listaCarrito) {
    listaCarrito.addEventListener('click', e => {
      const qty = e.target.closest('[data-qty]');
      if (qty) {
        cambiarCantidad(qty.getAttribute('data-id'), Number(qty.getAttribute('data-qty')));
        return;
      }
      const del = e.target.closest('[data-del]');
      if (del) eliminarDelCarrito(del.getAttribute('data-del'));
    });
  }

  if (btnPedido) {
    btnPedido.addEventListener('click', enviarPedido);
  }

  if (formPedido) {
    formPedido.addEventListener('submit', e => {
      e.preventDefault();
      enviarPedido();
    });
  }

  if (nombreEl) {
    nombreEl.addEventListener('input', () => {
      if (typeof nombreEl.setCustomValidity === 'function') nombreEl.setCustomValidity('');
    });
  }

  const btnSeguirComprando = $('#seguir-comprando');
  if (btnSeguirComprando) {
    btnSeguirComprando.addEventListener('click', () => {
      cerrarDialogo(dialogCarrito);
      const destino = $('#catalogo');
      if (destino && typeof destino.scrollIntoView === 'function') destino.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !hayDialogos && dialogCarrito && dialogCarrito.hasAttribute('open')) {
      /* El diálogo nativo gestiona Escape; este caso cubre el fallback. */
      cerrarDialogo(dialogCarrito);
    }
  });

  /* ---------- Inicio ---------- */
  function iniciar() {
    cargarCarrito();
    renderChips();
    renderCatalogo();
    actualizarBadge();
    renderCarrito();

    const statProductos = $('#stat-productos');
    if (statProductos) statProductos.textContent = String(PRODUCTOS.length);
    const anio = $('#anio');
    if (anio) anio.textContent = String(new Date().getFullYear());

    const totalCategorias = CATEGORIAS.filter(c => c.id !== 'todo' && (PRODUCTOS.some(p => p.categoria === c.id))).length;
    const statCategorias = $('#stat-categorias');
    if (statCategorias) statCategorias.textContent = String(totalCategorias);

    document.documentElement.classList.add('js-listo');
  }

  iniciar();
})();
