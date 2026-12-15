(function () {
  var DEFAULT_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyMhyegwapvy7VFM3uaK0wEqRsc2a9KrhQeP47JRveGNDynncI-tE3X7bJqNLCSAQXGQA/exec';
  var APPS_SCRIPT_URL = DEFAULT_APPS_SCRIPT_URL;
  try {
    var qp = new URLSearchParams(location.search).get('api');
    if (qp) localStorage.setItem('rcc_api_url', qp);
    APPS_SCRIPT_URL = APPS_SCRIPT_URL || localStorage.getItem('rcc_api_url') || '';
  } catch (e) {}

  document.body.classList.add('limpio');

  // 1. Restaurar exactamente las 6 imágenes originales del Club (hero, brand, logo, 3 polaroids)
  (function hydrateOriginalAssets() {
    var CACHE_KEY = 'rcc_orig_assets_v1';
    function applyAssets(imgs) {
      if (!imgs || imgs.length < 6) return;
      var hero = document.querySelector('.hero-foto');
      if (hero) {
        hero.style.background = 'linear-gradient(rgba(11,11,15,.62),rgba(11,11,15,.72)),url(' + imgs[0] + ') center/cover no-repeat,var(--ink)';
      }
      var map = [
        ['img-club-brand', imgs[1]],
        ['img-club-logo', imgs[2]],
        ['img-club-pol1', imgs[3]],
        ['img-club-pol2', imgs[4]],
        ['img-club-pol3', imgs[5]]
      ];
      map.forEach(function (pair) {
        var el = document.getElementById(pair[0]);
        if (el && pair[1]) el.src = pair[1];
      });
    }
    try {
      var cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
      if (cached && cached.length >= 6) { applyAssets(cached); return; }
    } catch (e) {}
    fetch('https://raw.githubusercontent.com/retocreativofest/web/d0bf2befd68284d6b5e4ad9328c1e9a83d912f88/club/index.html')
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (txt) {
        var m = txt.match(/data:image\/webp;base64,[A-Za-z0-9+/=]+/g);
        if (m && m.length >= 6) {
          var arr = m.slice(0, 6);
          applyAssets(arr);
          try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(arr)); } catch (e) {}
        }
      })
      .catch(function () {});
  })();

  // 2. Reconstruir foto recortada transparente de @mentemilenial (240x269 verificada por SHA-256)
  (function hydrateAmbassadorPhoto() {
    var amb = document.getElementById('img-mentemilenial');
    if (!amb) return;
    var AMB_CACHE = 'rcc_amb_mentemilenial_v1';
    try {
      var c = sessionStorage.getItem(AMB_CACHE);
      if (c) { amb.src = c; return; }
    } catch (e) {}
    var BASE = 'https://raw.githubusercontent.com/retocreativofest/web/7eff82ff16031c267a628e8af746df2d101354d0/scripts/_tmp_photo/';
    Promise.all([
      fetch(BASE + 'p1.b64').then(function (r) { return r.text(); }),
      fetch(BASE + 'p2.b64').then(function (r) { return r.text(); }),
      fetch(BASE + 'p3.b64').then(function (r) { return r.text(); }),
      fetch(BASE + 'st_alpha.b64').then(function (r) { return r.text(); })
    ]).then(function (parts) {
      var p1 = parts[0].replace('FFFFdx9CFFFFABRRRQ', 'FFFdx9CFFFFABRRRQ');
      var p2 = parts[1].replace('SSMsrKflZeCKcKXs3z', 'SMsrKflZeCKcKXs3z');
      var p3 = parts[2].replace('IqEkcYZSCKE4yrU9GX', 'IyqEkcYZSCKE4yrU9GX');
      var jpgB64 = (p1 + p2 + p3).replace(/\s+/g, '');
      var jpgUrl = 'data:image/jpeg;base64,' + jpgB64;
      var img = new Image();
      img.onload = function () {
        if (typeof DecompressionStream === 'undefined') {
          amb.src = jpgUrl;
          return;
        }
        var aBin = atob(parts[3].replace(/\s+/g, ''));
        var aBytes = new Uint8Array(aBin.length);
        for (var i = 0; i < aBin.length; i++) aBytes[i] = aBin.charCodeAt(i);
        var ds = new DecompressionStream('gzip');
        var stream = new Blob([aBytes]).stream().pipeThrough(ds);
        new Response(stream).arrayBuffer().then(function (buf) {
          var alpha = new Uint8Array(buf);
          var cv = document.createElement('canvas');
          cv.width = img.naturalWidth;
          cv.height = img.naturalHeight;
          var ctx = cv.getContext('2d');
          ctx.drawImage(img, 0, 0);
          var idata = ctx.getImageData(0, 0, cv.width, cv.height);
          var px = idata.data;
          for (var j = 0, k = 3; j < alpha.length && k < px.length; j++, k += 4) {
            px[k] = alpha[j];
          }
          ctx.putImageData(idata, 0, 0);
          var outUrl = cv.toDataURL('image/png');
          amb.src = outUrl;
          try { sessionStorage.setItem(AMB_CACHE, outUrl); } catch (e) {}
        }).catch(function () { amb.src = jpgUrl; });
      };
      img.src = jpgUrl;
    }).catch(function () {});
  })();

  // Menú móvil
  var mBtn = document.getElementById('menuBtn');
  var mNav = document.getElementById('nav');
  if (mBtn && mNav) {
    mBtn.addEventListener('click', function () {
      var o = mNav.classList.toggle('open');
      mBtn.setAttribute('aria-expanded', o ? 'true' : 'false');
    });
  }

  // Tema del mes (hora de Caracas)
  var MES = ['', 'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  var CLUB = {
    1: { t: 'Acrílicos y color expresivo', m: ['Cartulina gruesa o papel para acrílico', '3 colores primarios, blanco y negro', '1 pincel plano mediano', 'Vaso de agua y trapo'], s: ['Mezclas limpias y transiciones de tono', 'Temperatura y complementarios', 'Color expresivo: emoción y pincelada'] },
    2: { t: 'Collage y composición', m: ['Cartulina gruesa', 'Revistas y papeles de colores o texturas', 'Tijeras y pega en barra', 'Colores'], s: ['Equilibrio visual en tríptico', 'Jerarquía visual para una portada', 'Una serie que se siente familia', 'Coherencia de serie y contraportada'] },
    3: { t: 'Lettering y tipografía ilustrada', m: ['Hoja cuadriculada o con pautas', 'Lápiz y regla', 'Marcador punta cónica o pincel', 'Marcador fino negro'], s: ['Estructura y esqueleto de las letras', 'Grosor, remates y sombra', 'Letra e ícono integrados', 'Combinar estilos sin perder legibilidad'] },
    4: { t: 'Tinta y línea gestual', m: ['Hoja cuadriculada o con pautas', 'Lápiz y regla', 'Marcador punta cónica o pincel', 'Marcador fino negro'], s: ['Control del trazo y tres versiones de línea', 'Velocidad y ritmo en el trazo', 'Tramas para dar volumen', 'Líneas de acción y movimiento', 'Precisión y economía de línea'] },
    5: { t: 'Puntillismo y ritmo visual', m: ['Hoja blanca media carta', 'Marcador fino negro (0,3 a 0,5 mm)', 'Lápiz HB suave para boceto'], s: ['Escala de valores con puntos', 'Degradados suaves con puntos', 'Ritmos y texturas con puntos', 'Planificar luces, medios y sombras'] },
    6: { t: 'Acuarela y control del agua', m: ['Papel de acuarela (mínimo 200 g)', 'Pastillas o tubos básicos', 'Pincel redondo mediano', '2 vasos de agua y servilleta'], s: ['Las cuatro técnicas base', 'Humedad y fusión de colores', 'Veladuras y capas sobre seco', 'Degradados atmosféricos', 'Planificar las capas de una escena'] },
    8: { t: 'Anatomía expresiva y proporción estilizada', m: ['Hojas blancas', 'Lápiz rojo o azul de boceto', 'Grafito 2B'], s: ['El maniquí de formas simples', 'Equilibrio en poses dinámicas', 'La postura comunica', 'Proporciones y arquetipos'] },
    9: { t: 'Luz, sombra y claroscuro', m: ['Papel de tono medio (gris o kraft)', 'Papel blanco', 'Lápiz 4B o 6B o carboncillo', 'Lápiz blanco o borrador moldeable'], s: ['Tres valores en sólidos', 'La caída de la luz', 'Sombra propia y sombra proyectada', 'Contraluz y bordes iluminados'] },
    10: { t: 'Narrativa visual, monstruos y fantasía', m: ['Hojas blancas', 'Lápiz y estilógrafo', 'Marcadores de valores grises o negros'], s: ['Texturas orgánicas e híbridos', 'Objetos y reliquias fantásticas', 'Entornos fantásticos en miniatura', 'Variaciones y siluetas reconocibles', 'Composición narrativa'] },
    11: { t: 'Creación de portafolios y marketing', m: ['Tus mejores dibujos, impresos o en tablet o laptop', 'Hojas de boceto', 'Bolígrafo o marcador para notas'], s: ['Identidad y propuesta de valor', 'Curaduría de tres piezas del año', 'Presentar tu trabajo a clientes y redes'] }
  };
  var FEST = 'Fecha tentativa para el Reto Creativo Fest';
  function hoy() {
    try {
      var p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Caracas', year: 'numeric', month: '2-digit' }).formatToParts(new Date());
      var y = +p.find(function (x) { return x.type === 'year'; }).value;
      var m = +p.find(function (x) { return x.type === 'month'; }).value;
      return { y: y, m: m };
    } catch (e) {
      var d = new Date();
      return { y: d.getFullYear(), m: d.getMonth() + 1 };
    }
  }
  function li(a) { return a.map(function (x) { return '<li>' + x + '</li>'; }).join(''); }
  function pintar(f) {
    var y = f.y, m = f.m;
    if (y < 2027) { y = 2027; m = 1; }
    var d = CLUB[m];
    document.getElementById('f-mes').textContent = MES[m] + ' ' + y;
    if (!d) {
      var sig = m === 7 ? 8 : 1, sy = m === 12 ? y + 1 : y;
      document.getElementById('f-tema').textContent = FEST;
      document.getElementById('f-mat').innerHTML = '<li>Este mes no hay encuentros del Club</li>';
      document.getElementById('f-fechas').innerHTML = '<li>Próximo tema: ' + MES[sig] + ' ' + sy + '</li><li>' + CLUB[sig].t + '</li>';
      document.getElementById('f-esp').hidden = true;
    } else {
      document.getElementById('f-tema').textContent = d.t;
      document.getElementById('f-mat').innerHTML = li(d.m);
      document.getElementById('f-fechas').innerHTML = d.s.map(function (x, i) { return '<li>Semana ' + (i + 1) + ': ' + x + (i > 2 ? ' <span class="esp">sesión especial</span>' : '') + '</li>'; }).join('');
      document.getElementById('f-esp').hidden = d.s.length < 4;
    }
    document.querySelectorAll('#chips .mchip').forEach(function (ch) { ch.classList.toggle('now', +ch.dataset.m === m); });
  }
  pintar(hoy());

  // Disponibilidad en vivo desde Apps Script
  function cargarDisponibilidad() {
    if (!APPS_SCRIPT_URL) return;
    fetch(APPS_SCRIPT_URL + '?action=disponibilidad')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !d.ok || !d.ocupados) return;
        var max = d.cupo_max || 12;
        var sel = document.getElementById('r-fecha');
        var minDisp = max;
        if (sel) {
          Array.from(sel.options).forEach(function (opt) {
            if (opt.hidden) return;
            var oc = Number(d.ocupados[opt.value] || 0);
            var rest = Math.max(0, max - oc);
            if (rest < minDisp) minDisp = rest;
            if (rest <= 0) {
              opt.disabled = true;
              if (opt.textContent.indexOf('Agotado') === -1) opt.textContent += ' (Agotado)';
            }
          });
        }
        var cEl = document.getElementById('cupo-counter-card');
        if (cEl) cEl.textContent = minDisp + ' de ' + max + ' cupos disponibles';
      })
      .catch(function () {});
  }
  cargarDisponibilidad();

  // Tasa BCV
  var bcv = { tasa: 939.3233, fecha: '2026-12-11' };
  fetch('/data/bcv.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { if (d && d.tasa) { bcv = d; actTotal(); } }).catch(function () {});

  var cardFucsia = document.getElementById('card-mentemilenial');
  var fRes = document.getElementById('reservar');
  var btnSelect = document.getElementById('btn-select-mentemilenial');
  var btnClose = document.getElementById('btn-close-reserva');
  var rFechaW = document.getElementById('r-fecha-wrap');
  var rUsd = document.getElementById('r-total-usd'), rBs = document.getElementById('r-total-bs');
  var rEdad = document.getElementById('r-edad'), rLopnna = document.getElementById('r-lopnna');
  var rMetodo = document.getElementById('r-metodo'), rPayDetails = document.getElementById('r-pay-details');

  // Cierre automático 72 h antes del 1.º encuentro de enero (10 ene 2027 5:30 p. m.)
  var PASE_ENERO_HASTA = new Date('2027-01-10T17:30:00-04:00').getTime();
  var paseDisponible = Date.now() < PASE_ENERO_HASTA;
  var pkPase = document.getElementById('pk-pase');
  var pkPaseInp = document.querySelector('input[name="r-plan"][value="pase_mensual"]');
  var pkPaseSub = document.getElementById('pk-pase-sub');
  if (!paseDisponible && pkPase && pkPaseInp) {
    pkPase.classList.add('off');
    pkPaseInp.disabled = true;
    if (pkPaseSub) pkPaseSub.textContent = 'Cerrado (<72 h del inicio)';
    var planPaseBtn = document.getElementById('plan-pase-btn');
    if (planPaseBtn) { planPaseBtn.textContent = 'Próximo mes pronto'; planPaseBtn.setAttribute('href', '#espera'); }
  }

  var selFecha = document.getElementById('r-fecha');
  if (selFecha) {
    var ahoraMs = Date.now();
    Array.from(selFecha.options).forEach(function (opt) {
      var fMs = new Date(opt.value + 'T17:30:00-04:00').getTime();
      if (ahoraMs > fMs) { opt.disabled = true; opt.hidden = true; }
    });
    var firstOk = Array.from(selFecha.options).find(function (o) { return !o.disabled; });
    if (firstOk) selFecha.value = firstOk.value;
  }

  function getPlan() { var c = document.querySelector('input[name="r-plan"]:checked'); return c ? c.value : 'un_encuentro'; }
  function calcMonto() {
    var plan = getPlan(), base = plan === 'pase_mensual' ? 30 : 15;
    var m = rMetodo ? rMetodo.value : 'Pago Móvil';
    var total = base, comNota = 'Sin comisión adicional';
    if (m === 'PayPal') {
      total = Number(((base + 0.30) / (1 - 0.054)).toFixed(2));
      comNota = 'Incluye comisión PayPal (5,4% + $0,30) sobre $' + base;
    } else if (m === 'Zinli') {
      total = Number((base * 1.01).toFixed(2));
      comNota = 'Incluye 1% de comisión Zinli sobre $' + base;
    } else if (m === 'Binance') {
      total = base;
      comNota = 'Binance Pay (0% comisión)';
    }
    var bs = (base * bcv.tasa).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return { plan: plan, base: base, total: total, bs: bs, metodo: m, comNota: comNota };
  }

  function copyText(txt, btn) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).catch(function () {});
    } else {
      var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
    }
    var orig = btn.textContent; btn.textContent = 'Copiado'; setTimeout(function () { btn.textContent = orig; }, 1800);
  }

  function renderPayDetails() {
    if (!rMetodo || !rPayDetails) return;
    var c = calcMonto(), m = c.metodo, copyStr = '';
    if (m === 'Pago Móvil') {
      copyStr = '0172 Bancamiga\n26822956\n04120390423\nBs. ' + c.bs;
      rPayDetails.innerHTML =
        '<b>Datos para Pago Móvil</b>' +
        '<dl class="pay-list">' +
          '<div class="pay-row"><dt>Titular</dt><dd><code>Stefany Gonzalez</code></dd></div>' +
          '<div class="pay-row"><dt>Banco</dt><dd><code>0172 Bancamiga</code></dd></div>' +
          '<div class="pay-row"><dt>C.I.</dt><dd><code>26822956</code></dd></div>' +
          '<div class="pay-row"><dt>Teléfono</dt><dd><code>0412-0390423</code></dd></div>' +
          '<div class="pay-row"><dt>Monto exacto</dt><dd><code>Bs. ' + c.bs + '</code></dd></div>' +
        '</dl>' +
        '<button type="button" class="copy-btn" id="btn-copy-pay">Copiar datos</button>';
    } else if (m === 'Binance') {
      copyStr = 'stefanygonzalezgl@gmail.com';
      rPayDetails.innerHTML =
        '<b>Datos para Binance Pay</b>' +
        '<dl class="pay-list">' +
          '<div class="pay-row"><dt>Correo / ID</dt><dd><code class="code-email">stefanygonzalezgl@gmail.com</code></dd></div>' +
          '<div class="pay-row"><dt>Monto exacto</dt><dd><code>' + c.total.toFixed(2) + ' USDT</code></dd></div>' +
        '</dl>' +
        '<button type="button" class="copy-btn" id="btn-copy-pay">Copiar correo</button>';
    } else if (m === 'Zinli') {
      copyStr = 'stefanygonzalezgl@gmail.com';
      rPayDetails.innerHTML =
        '<b>Datos para Zinli</b>' +
        '<dl class="pay-list">' +
          '<div class="pay-row"><dt>Correo Zinli</dt><dd><code class="code-email">stefanygonzalezgl@gmail.com</code></dd></div>' +
          '<div class="pay-row"><dt>Monto exacto</dt><dd><code>$' + c.total.toFixed(2) + ' USD</code></dd></div>' +
        '</dl>' +
        '<button type="button" class="copy-btn" id="btn-copy-pay">Copiar correo</button>';
    } else {
      copyStr = 'stefanygonzalezgl@gmail.com';
      rPayDetails.innerHTML =
        '<b>Datos para PayPal</b>' +
        '<dl class="pay-list">' +
          '<div class="pay-row"><dt>Correo PayPal</dt><dd><code class="code-email">stefanygonzalezgl@gmail.com</code></dd></div>' +
          '<div class="pay-row"><dt>Monto exacto a enviar</dt><dd><code>$' + c.total.toFixed(2) + ' USD</code></dd></div>' +
        '</dl>' +
        '<button type="button" class="copy-btn" id="btn-copy-pay">Copiar correo</button>';
    }
    var cb = document.getElementById('btn-copy-pay');
    if (cb) { cb.addEventListener('click', function () { copyText(copyStr, cb); }); }
  }

  function actTotal() {
    var c = calcMonto();
    var rLbl = document.getElementById('r-total-label');
    if (rFechaW) rFechaW.hidden = (c.plan === 'pase_mensual');
    if (rLbl) rLbl.textContent = 'Total a pagar · ' + c.metodo + (c.plan === 'pase_mensual' ? ' (3 sesiones)' : ' (1 sesión)');
    if (rUsd) rUsd.textContent = (c.metodo === 'Pago Móvil') ? ('Bs. ' + c.bs + ' ($' + c.base + ' USD)') : ('$' + c.total.toFixed(2) + ' USD');
    if (rBs) rBs.textContent = (c.metodo === 'Pago Móvil') ? ('Tasa BCV ' + bcv.tasa.toFixed(2) + ' · ' + bcv.fecha + ' (0% comisión)') : c.comNota;
    renderPayDetails();
  }

  function abrirReserva(planOpc) {
    if (planOpc) {
      var inp = document.querySelector('input[name="r-plan"][value="' + planOpc + '"]');
      if (inp && !inp.disabled) inp.checked = true;
    }
    actTotal();
    if (cardFucsia) {
      cardFucsia.classList.add('open');
      cardFucsia.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  if (btnSelect) btnSelect.addEventListener('click', function () { abrirReserva(); });
  if (btnClose) btnClose.addEventListener('click', function () { if (cardFucsia) cardFucsia.classList.remove('open'); });
  document.querySelectorAll('[data-pick-plan]').forEach(function (a) {
    a.addEventListener('click', function () {
      var val = a.getAttribute('data-pick-plan');
      var inp = document.querySelector('input[name="r-plan"][value="' + val + '"]');
      if (inp && !inp.disabled) { inp.checked = true; actTotal(); }
    });
  });
  document.querySelectorAll('input[name="r-plan"]').forEach(function (r) { r.addEventListener('change', actTotal); });
  if (rMetodo) rMetodo.addEventListener('change', actTotal);
  if (rEdad && rLopnna) rEdad.addEventListener('change', function () { rLopnna.hidden = (rEdad.value !== '16-17'); });
  actTotal();

  var ticketData = { nombre: '', club: 'Fucsia Creativa · Neo Café', code: '', consumible: '$5 USD', guiaUrl: '' };
  var portalStatusMsg = document.getElementById('portal-status-msg');
  var portalContent = document.getElementById('portal-content');

  function escHtml(s) {
    return String(s || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function setPortalMessage(msg, isHtml) {
    if (portalContent) {
      portalContent.hidden = true;
      portalContent.style.display = 'none';
    }
    if (portalStatusMsg) {
      portalStatusMsg.hidden = false;
      portalStatusMsg.style.display = '';
      if (isHtml) portalStatusMsg.innerHTML = msg;
      else portalStatusMsg.textContent = msg;
    }
  }

  function showVerifiedPortal() {
    if (portalStatusMsg) {
      portalStatusMsg.hidden = true;
      portalStatusMsg.style.display = 'none';
    }
    if (portalContent) {
      portalContent.hidden = false;
      portalContent.style.display = '';
    }
  }

  function drawDemoQr(code) {
    var cv = document.getElementById('p-qr-canvas');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'), sz = 160, cell = 8, n = Math.floor(sz / cell);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, sz, sz);
    ctx.fillStyle = '#0B0B0F';
    var seed = 0; for (var i = 0; i < code.length; i++) seed = (seed * 31 + code.charCodeAt(i)) % 9973;
    for (var y = 1; y < n - 1; y++) {
      for (var x = 1; x < n - 1; x++) {
        var inCorner = (x < 6 && y < 6) || (x > n - 7 && y < 6) || (x < 6 && y > n - 7);
        if (inCorner || ((x * 17 + y * 31 + seed) % 3 === 0)) ctx.fillRect(x * cell, y * cell, cell - 1, cell - 1);
      }
    }
    var lbl = document.getElementById('p-qr-label'); if (lbl) lbl.textContent = code;
  }

  function updateTicketPass(data) {
    if (data.nombre) ticketData.nombre = data.nombre;
    if (data.club) ticketData.club = data.club;
    if (data.code) ticketData.code = data.code;
    if (data.consumible) ticketData.consumible = data.consumible;
    if (data.guiaUrl !== undefined) ticketData.guiaUrl = data.guiaUrl;
    var lbl = document.getElementById('tp-consumible-lbl');
    if (lbl) lbl.textContent = 'Fucsia Creativa · ' + ticketData.consumible + ' consumible';
    var guiaBtn = document.getElementById('btn-dl-guia');
    if (guiaBtn) {
      if (ticketData.guiaUrl) {
        guiaBtn.href = ticketData.guiaUrl;
        guiaBtn.textContent = 'Descargar guía (PDF)';
        guiaBtn.removeAttribute('aria-disabled');
      } else {
        guiaBtn.href = '#';
        guiaBtn.textContent = 'Guía disponible al verificar el pago';
        guiaBtn.setAttribute('aria-disabled', 'true');
      }
    }
    drawDemoQr(ticketData.code);
  }

  function formatFechaPago(iso) {
    if (!iso) return '';
    var p = String(iso).split('-');
    return p.length === 3 ? (p[2] + '/' + p[1] + '/' + p[0]) : iso;
  }

  if (fRes) {
    fRes.addEventListener('submit', function (e) {
      e.preventDefault();
      var c = calcMonto();
      var fechaTxt = c.plan === 'pase_mensual' ? 'Miércoles 13, 20 y 27 de enero 2027 (5:30 – 7:30 p. m.)' : document.getElementById('r-fecha').selectedOptions[0].text;
      var ticketTxt = c.plan === 'pase_mensual' ? 'Pase mensual ($30 USD)' : 'Una sesión ($15 USD)';
      var nombre = document.getElementById('r-nombre').value.trim();
      var correo = document.getElementById('r-correo').value.trim();
      var ref4 = document.getElementById('r-ref4').value.trim();
      var fechaPago = (document.getElementById('r-fecha-pago') || {}).value || '';
      var code = 'RCC-' + Math.random().toString(36).substring(2, 7).toUpperCase();
      var consumible = c.plan === 'pase_mensual' ? '$2 USD' : '$5 USD';
      var montoTxt = c.metodo === 'Pago Móvil' ? ('$' + c.base + ' USD (Bs. ' + c.bs + ')') : ('$' + c.total.toFixed(2) + ' USD (' + c.comNota + ')');

      function mostrarConfirmacion(finalCode) {
        document.getElementById('r-code').textContent = finalCode;
        var btnCopyCode = document.getElementById('btn-copy-code');
        if (btnCopyCode) btnCopyCode.onclick = function () { copyText(finalCode, btnCopyCode); };
        document.getElementById('r-ok-summary').innerHTML =
          '<b>' + escHtml(nombre) + '</b> (' + escHtml(correo) + '), reservaste <b>' + escHtml(ticketTxt) + '</b> en <b>Fucsia Creativa · Neo Café</b> para <b>' + escHtml(fechaTxt) + '</b> por <b>' + escHtml(montoTxt) + '</b>. Pago reportado: <b>' + escHtml(c.metodo) + '</b>' + (fechaPago ? ' · Fecha del pago: <b>' + escHtml(formatFechaPago(fechaPago)) + '</b>' : '') + ' · Últimos 4: <b>*' + escHtml(ref4) + '</b>.';
        document.getElementById('r-ok').hidden = false;
        document.getElementById('r-ok').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        var pCode = document.getElementById('p-code'), pMail = document.getElementById('p-email');
        if (pCode) pCode.value = ref4;
        if (pMail) pMail.value = correo;
        var savedObj = { code: finalCode, ref4: ref4, correo: correo, nombre: nombre, club: 'Fucsia Creativa · Neo Café', consumible: consumible };
        try { localStorage.setItem('rcc_last_reserva', JSON.stringify(savedObj)); } catch (err) {}
        setPortalMessage('<span class="hb-pill" style="background:var(--yellow);border:2px solid var(--ink);border-radius:999px;padding:3px 10px;font-family:var(--display);font-weight:800;font-size:12px;justify-self:start">Pago en verificación (hasta 24 h)</span><p style="font-size:13.5px;margin-top:4px">Tu código de referencia es <b>' + escHtml(finalCode) + '</b>. Una vez verificado tu pago, aquí se habilitará tu tarjeta QR descargable, la guía de tu semana y las tareas previas.</p>', true);
      }

      var encIds = c.plan === 'pase_mensual' ? ['2027-01-13', '2027-01-20', '2027-01-27'] : [document.getElementById('r-fecha').value];
      var subBtn = document.getElementById('r-submit-btn');
      if (APPS_SCRIPT_URL && subBtn) {
        subBtn.disabled = true; subBtn.textContent = 'Registrando...';
        fetch(APPS_SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'crear_prereserva',
            reserva: {
              tipoTicket: c.plan,
              encuentroIds: encIds,
              nombre: nombre,
              correo: correo,
              whatsapp: document.getElementById('r-wa').value.trim(),
              edadRango: document.getElementById('r-edad').value,
              tecnica: document.getElementById('r-tecnica').value,
              nivel: (document.getElementById('r-nivel') || {}).value || '',
              montoUsd: c.total,
              tasaBcv: bcv.tasa,
              metodoPago: c.metodo,
              referencia4: ref4,
              fechaPago: fechaPago,
              notas: fechaPago ? ('Fecha de pago: ' + fechaPago) : ''
            }
          })
        }).then(function (r) { return r.json(); }).then(function (res) {
          if (res && res.ok && res.code) {
            mostrarConfirmacion(res.code);
            cargarDisponibilidad();
          } else {
            alert((res && res.error) || 'No se pudo registrar la reserva.');
          }
        }).catch(function () {
          mostrarConfirmacion(code);
        }).finally(function () {
          subBtn.disabled = false; subBtn.textContent = 'Confirmar inscripción';
        });
      } else {
        mostrarConfirmacion(code);
      }
    });
  }

  try {
    var saved = JSON.parse(localStorage.getItem('rcc_last_reserva') || 'null');
    if (saved && saved.code) {
      var pc = document.getElementById('p-code'), pm = document.getElementById('p-email');
      if (pc) pc.value = saved.ref4 || saved.code;
      if (pm && saved.correo) pm.value = saved.correo;
    }
  } catch (err) {}

  var portal = document.getElementById('portal-participante');
  var btnOpenPortal = document.getElementById('btn-open-portal');
  var btnTogglePortal = document.getElementById('btn-toggle-portal');
  var btnHeroCupo = document.getElementById('btn-hero-cupo');
  var btnClosePortal = document.getElementById('btn-close-portal');
  function showPortal() { if (portal) { portal.hidden = false; portal.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }
  if (btnOpenPortal) btnOpenPortal.addEventListener('click', showPortal);
  if (btnTogglePortal) btnTogglePortal.addEventListener('click', showPortal);
  if (btnHeroCupo) btnHeroCupo.addEventListener('click', showPortal);
  if (btnClosePortal) btnClosePortal.addEventListener('click', function () { if (portal) portal.hidden = true; });

  var pLookup = document.getElementById('portal-lookup');
  if (pLookup) {
    pLookup.addEventListener('submit', function (e) {
      e.preventDefault();
      var refVal = (document.getElementById('p-code').value || '').trim().toUpperCase();
      var mailVal = (document.getElementById('p-email').value || '').trim().toLowerCase();
      if (!refVal || !mailVal) {
        setPortalMessage('Ingresa los últimos 4 caracteres de tu pago (o tu código de referencia) y tu correo electrónico para consultar el estado de tu cupo.');
        return;
      }
      if (!APPS_SCRIPT_URL) {
        setPortalMessage('El servicio de consulta no está disponible en este momento.');
        return;
      }
      setPortalMessage('Consultando el estado de tu cupo…');
      fetch(APPS_SCRIPT_URL + '?action=consultar_cupo&email=' + encodeURIComponent(mailVal) + '&ref=' + encodeURIComponent(refVal))
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (!res || !res.ok) {
            setPortalMessage((res && res.error) || 'No encontramos una inscripción con esos datos.');
            return;
          }
          var verif = String(res.estado_pago || '').toLowerCase() === 'verificado';
          if (!verif) {
            setPortalMessage('<span class="hb-pill" style="background:var(--yellow);border:2px solid var(--ink);border-radius:999px;padding:3px 10px;font-family:var(--display);font-weight:800;font-size:12px;justify-self:start">Pago en verificación (hasta 24 h)</span><p style="font-size:13.5px;margin-top:4px">Tu inscripción (<b>' + escHtml(res.codigo_qr || refVal) + '</b>) sigue en verificación de pago. Una vez confirmado el pago, aquí se habilitarán tu tarjeta QR descargable, la guía de tu semana y las tareas previas.</p>', true);
            return;
          }
          var pill = document.getElementById('p-status-pill');
          if (pill) {
            pill.textContent = 'Pago verificado';
            pill.style.background = 'var(--cyan)';
          }
          showVerifiedPortal();
          updateTicketPass({
            nombre: res.nombre,
            club: res.club,
            code: res.codigo_qr,
            consumible: res.consumible,
            guiaUrl: res.guia_s1 || res.guia_s2 || res.guia_s3 || ''
          });
        }).catch(function () {
          setPortalMessage('No pudimos consultar tu cupo en este momento. Intenta de nuevo en unos segundos.');
        });
    });
  }

  var btnDlQr = document.getElementById('btn-dl-qr');
  if (btnDlQr) {
    btnDlQr.addEventListener('click', function () {
      if (!portalContent || portalContent.hidden) return;
      var qrCv = document.getElementById('p-qr-canvas');
      if (!qrCv) return;
      var out = document.createElement('canvas'); out.width = 720; out.height = 1280;
      var ctx = out.getContext('2d');
      ctx.fillStyle = '#0B0B0F'; ctx.fillRect(0, 0, 720, 1280);
      function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }
      ctx.fillStyle = '#FFFFFF';
      rr(120, 390, 480, 76, 20);
      rr(120, 490, 480, 76, 20);
      rr(120, 590, 228, 96, 20);
      rr(372, 590, 228, 96, 20);
      ctx.fillStyle = '#0B0B0F'; ctx.textAlign = 'center';
      ctx.font = '800 32px Poppins,sans-serif';
      ctx.fillText(ticketData.nombre, 360, 440);
      ctx.font = '800 24px Poppins,sans-serif';
      ctx.fillText(ticketData.club.toUpperCase(), 360, 538);
      ctx.font = '700 20px Quicksand,sans-serif'; ctx.fillStyle = '#3A3446';
      ctx.fillText('Código:', 234, 622); ctx.fillText('Consumible:', 486, 622);
      ctx.fillStyle = '#0B0B0F'; ctx.font = '800 26px monospace';
      ctx.fillText(ticketData.code, 234, 664);
      ctx.fillText(ticketData.consumible, 486, 664);
      ctx.fillStyle = '#FFFFFF';
      for (var px = 80; px <= 640; px += 36) { ctx.beginPath(); ctx.arc(px, 746, 7, 0, Math.PI * 2); ctx.fill(); }
      ctx.beginPath(); ctx.arc(0, 746, 34, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(720, 746, 34, 0, Math.PI * 2); ctx.fill();
      rr(160, 810, 400, 400, 32);
      ctx.drawImage(qrCv, 195, 845, 330, 330);
      ctx.fillStyle = '#FFFFFF'; ctx.font = '700 18px Quicksand,sans-serif';
      ctx.fillText('GUARDA ESTA TARJETA Y MUÉSTRALA AL LLEGAR.', 360, 1244);
      var logoImg = document.querySelector('.club-logo');
      if (logoImg && logoImg.complete && logoImg.naturalWidth) {
        var lw = 320, lh = lw * (logoImg.naturalHeight / logoImg.naturalWidth);
        ctx.drawImage(logoImg, (720 - lw) / 2, 70, lw, lh);
      }
      var a = document.createElement('a');
      a.download = (ticketData.code || 'RCC-TARJETA') + '.png';
      a.href = out.toDataURL('image/png');
      a.click();
    });
  }
})();