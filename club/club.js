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
      comNota = 'Comisión PayPal (5,4% + $0,30) sobre $' + base;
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
    var planLbl = c.plan === 'pase_mensual' ? '3 sesiones' : '1 sesión';
    if (m === 'Pago Móvil') {
      copyStr = '0172 Bancamiga\n26822956\n04120390423\nBs. ' + c.bs;
      rPayDetails.innerHTML =
        '<b>Datos para Pago Móvil · ' + planLbl + '</b>' +
        '<dl class="pay-list">' +
          '<div class="pay-row"><dt>Titular</dt><dd><code>Stefany Gonzalez</code></dd></div>' +
          '<div class="pay-row"><dt>Banco</dt><dd><code>0172 Bancamiga</code></dd></div>' +
          '<div class="pay-row"><dt>C.I.</dt><dd><code>26822956</code></dd></div>' +
          '<div class="pay-row"><dt>Teléfono</dt><dd><code>0412-0390423</code></dd></div>' +
          '<div class="pay-row"><dt>Monto exacto</dt><dd><code>Bs. ' + c.bs + '</code></dd></div>' +
        '</dl>' +
        '<div class="pay-note">Equivale a $' + c.base + ' USD · BCV ' + bcv.tasa.toFixed(2) + ' · 0% comisión</div>' +
        '<button type="button" class="copy-btn" id="btn-copy-pay">Copiar datos</button>';
    } else if (m === 'Binance') {
      copyStr = 'stefanygonzalezgl@gmail.com';
      rPayDetails.innerHTML =
        '<b>Datos para Binance Pay · ' + planLbl + '</b>' +
        '<dl class="pay-list">' +
          '<div class="pay-row"><dt>Correo / ID</dt><dd><code class="code-email">stefanygonzalezgl@gmail.com</code></dd></div>' +
          '<div class="pay-row"><dt>Monto exacto</dt><dd><code>' + c.total.toFixed(2) + ' USDT</code></dd></div>' +
        '</dl>' +
        '<div class="pay-note">' + c.comNota + '</div>' +
        '<button type="button" class="copy-btn" id="btn-copy-pay">Copiar correo</button>';
    } else if (m === 'Zinli') {
      copyStr = 'stefanygonzalezgl@gmail.com';
      rPayDetails.innerHTML =
        '<b>Datos para Zinli · ' + planLbl + '</b>' +
        '<dl class="pay-list">' +
          '<div class="pay-row"><dt>Correo Zinli</dt><dd><code class="code-email">stefanygonzalezgl@gmail.com</code></dd></div>' +
          '<div class="pay-row"><dt>Monto exacto</dt><dd><code>$' + c.total.toFixed(2) + ' USD</code></dd></div>' +
        '</dl>' +
        '<div class="pay-note">' + c.comNota + '</div>' +
        '<button type="button" class="copy-btn" id="btn-copy-pay">Copiar correo</button>';
    } else {
      copyStr = 'stefanygonzalezgl@gmail.com';
      rPayDetails.innerHTML =
        '<b>Datos para PayPal · ' + planLbl + '</b>' +
        '<dl class="pay-list">' +
          '<div class="pay-row"><dt>Correo PayPal</dt><dd><code class="code-email">stefanygonzalezgl@gmail.com</code></dd></div>' +
          '<div class="pay-row"><dt>Monto exacto a enviar</dt><dd><code>$' + c.total.toFixed(2) + ' USD</code></dd></div>' +
        '</dl>' +
        '<div class="pay-note">' + c.comNota + '</div>' +
        '<button type="button" class="copy-btn" id="btn-copy-pay">Copiar correo</button>';
    }
    var cb = document.getElementById('btn-copy-pay');
    if (cb) { cb.addEventListener('click', function () { copyText(copyStr, cb); }); }
  }

  function actTotal() {
    var c = calcMonto();
    if (rFechaW) rFechaW.hidden = (c.plan === 'pase_mensual');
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

  // Generador de Código QR real (ISO/IEC 18004, Modo Byte, ECC M)
  var QR_ENCODE = (function () {
    var EXP = new Array(256), LOG = new Array(256);
    var x = 1;
    for (var i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x = x << 1;
      if (x & 256) x ^= 0x11d;
    }
    EXP[255] = EXP[0];

    function gfMul(a, b) {
      return (a === 0 || b === 0) ? 0 : EXP[(LOG[a] + LOG[b]) % 255];
    }

    function rsGenPoly(ecLen) {
      var g = [1];
      for (var i = 0; i < ecLen; i++) {
        var next = new Array(g.length + 1).fill(0);
        var root = EXP[i];
        for (var j = 0; j < g.length; j++) {
          next[j] ^= g[j];
          next[j + 1] ^= gfMul(g[j], root);
        }
        g = next;
      }
      return g;
    }

    function rsCompute(data, ecLen) {
      var gen = rsGenPoly(ecLen);
      var res = data.concat(new Array(ecLen).fill(0));
      for (var i = 0; i < data.length; i++) {
        var coef = res[i];
        if (coef !== 0) {
          for (var j = 0; j < gen.length; j++) {
            res[i + j] ^= gfMul(gen[j], coef);
          }
        }
      }
      return res.slice(data.length);
    }

    // Versiones 1, 2, 3 con ECC Nivel M (00)
    var SPECS = [
      { ver: 1, size: 21, dataCw: 16, ecCw: 10, align: [] },
      { ver: 2, size: 25, dataCw: 28, ecCw: 16, align: [6, 18] },
      { ver: 3, size: 29, dataCw: 44, ecCw: 26, align: [6, 22] }
    ];

    function utf8Bytes(str) {
      var out = [];
      for (var i = 0; i < str.length; i++) {
        var c = str.charCodeAt(i);
        if (c < 0x80) out.push(c);
        else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
        else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      }
      return out;
    }

    function formatBits(maskId) {
      var d = maskId << 10;
      var g = 0x537;
      for (var i = 4; i >= 0; i--) {
        if ((d >> (i + 10)) & 1) d ^= (g << i);
      }
      return ((maskId << 10) | d) ^ 0x5412;
    }

    function maskBit(maskId, r, c) {
      switch (maskId) {
        case 0: return (r + c) % 2 === 0;
        case 1: return r % 2 === 0;
        case 2: return c % 3 === 0;
        case 3: return (r + c) % 3 === 0;
        case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
        case 5: return ((r * c) % 2 + (r * c) % 3) === 0;
        case 6: return (((r * c) % 2 + (r * c) % 3) % 2) === 0;
        case 7: return (((r + c) % 2 + (r * c) % 3) % 2) === 0;
      }
      return false;
    }

    function penalty(mat, n) {
      var p = 0, r, c, run, last;
      for (r = 0; r < n; r++) {
        run = 0; last = -1;
        for (c = 0; c < n; c++) {
          if (mat[r][c] === last) { run++; if (run === 5) p += 3; else if (run > 5) p += 1; }
          else { run = 1; last = mat[r][c]; }
        }
      }
      for (c = 0; c < n; c++) {
        run = 0; last = -1;
        for (r = 0; r < n; r++) {
          if (mat[r][c] === last) { run++; if (run === 5) p += 3; else if (run > 5) p += 1; }
          else { run = 1; last = mat[r][c]; }
        }
      }
      for (r = 0; r < n - 1; r++) {
        for (c = 0; c < n - 1; c++) {
          var v = mat[r][c];
          if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) p += 3;
        }
      }
      var dark = 0;
      for (r = 0; r < n; r++) for (c = 0; c < n; c++) if (mat[r][c]) dark++;
      var pct = Math.abs((dark * 100) / (n * n) - 50);
      p += Math.floor(pct / 5) * 10;
      return p;
    }

    return function encode(text) {
      var bytes = utf8Bytes(String(text || ''));
      var spec = SPECS.find(function (s) { return bytes.length <= s.dataCw - 2; }) || SPECS[SPECS.length - 1];
      if (bytes.length > spec.dataCw - 2) bytes = bytes.slice(0, spec.dataCw - 2);
      var n = spec.size;

      var bits = [];
      function pushBits(val, len) {
        for (var i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
      }
      pushBits(4, 4);
      pushBits(bytes.length, 8);
      for (var i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);
      var capBits = spec.dataCw * 8;
      pushBits(0, Math.min(4, capBits - bits.length));
      while (bits.length % 8 !== 0) bits.push(0);
      var padBytes = [0xec, 0x11], pi = 0;
      while (bits.length < capBits) { pushBits(padBytes[pi % 2], 8); pi++; }

      var dataCw = [];
      for (var i = 0; i < bits.length; i += 8) {
        var b = 0;
        for (var j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
        dataCw.push(b);
      }
      var ecCw = rsCompute(dataCw, spec.ecCw);
      var allCw = dataCw.concat(ecCw);
      var allBits = [];
      for (var i = 0; i < allCw.length; i++) {
        for (var j = 7; j >= 0; j--) allBits.push((allCw[i] >> j) & 1);
      }

      var base = [], fixed = [];
      for (var r = 0; r < n; r++) {
        base.push(new Array(n).fill(0));
        fixed.push(new Array(n).fill(false));
      }

      function setFixed(r, c, val) {
        if (r >= 0 && r < n && c >= 0 && c < n) { base[r][c] = val ? 1 : 0; fixed[r][c] = true; }
      }
      function drawFinder(r0, c0) {
        for (var dr = -1; dr <= 7; dr++) {
          for (var dc = -1; dc <= 7; dc++) {
            var inSep = dr === -1 || dr === 7 || dc === -1 || dc === 7;
            var isDark = !inSep && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
            setFixed(r0 + dr, c0 + dc, isDark);
          }
        }
      }
      drawFinder(0, 0);
      drawFinder(0, n - 7);
      drawFinder(n - 7, 0);

      for (var i = 0; i < spec.align.length; i++) {
        for (var j = 0; j < spec.align.length; j++) {
          var ar = spec.align[i], ac = spec.align[j];
          if (fixed[ar][ac]) continue;
          for (var dr = -2; dr <= 2; dr++) {
            for (var dc = -2; dc <= 2; dc++) {
              setFixed(ar + dr, ac + dc, Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0));
            }
          }
        }
      }

      for (var i = 8; i < n - 8; i++) {
        if (!fixed[6][i]) setFixed(6, i, i % 2 === 0);
        if (!fixed[i][6]) setFixed(i, 6, i % 2 === 0);
      }
      setFixed(n - 8, 8, 1);

      for (var i = 0; i < 9; i++) {
        if (i !== 6) { fixed[8][i] = true; fixed[i][8] = true; }
      }
      for (var i = n - 8; i < n; i++) fixed[8][i] = true;
      for (var i = n - 7; i < n; i++) fixed[i][8] = true;

      var bitIdx = 0, up = true;
      for (var col = n - 1; col > 0; col -= 2) {
        if (col === 6) col--;
        for (var step = 0; step < n; step++) {
          var r = up ? (n - 1 - step) : step;
          for (var dc = 0; dc < 2; dc++) {
            var c = col - dc;
            if (!fixed[r][c]) {
              base[r][c] = bitIdx < allBits.length ? allBits[bitIdx++] : 0;
            }
          }
        }
        up = !up;
      }

      var bestMat = null, bestScore = Infinity;
      for (var m = 0; m < 8; m++) {
        var mat = base.map(function (row, r) {
          return row.map(function (v, c) {
            return fixed[r][c] ? v : (maskBit(m, r, c) ? (v ^ 1) : v);
          });
        });
        var fb = formatBits(m);
        for (var i = 0; i < 15; i++) {
          var bit = (fb >> i) & 1;
          if (i < 6) mat[i][8] = bit;
          else if (i < 8) mat[i + 1][8] = bit;
          else mat[n - 15 + i][8] = bit;

          if (i < 8) mat[8][n - 1 - i] = bit;
          else if (i < 9) mat[8][15 - i] = bit;
          else mat[8][14 - i] = bit;
        }
        var sc = penalty(mat, n);
        if (sc < bestScore) { bestScore = sc; bestMat = mat; }
      }
      return bestMat;
    };
  })();

  function drawDemoQr(code) {
    var cv = document.getElementById('p-qr-canvas');
    if (!cv || !cv.getContext) return;
    var mat = QR_ENCODE(code || 'RCC-DEMO');
    var n = mat.length;
    var quiet = 2;
    var total = n + quiet * 2;
    var sz = 160;
    var cell = Math.floor(sz / total);
    var drawSz = cell * total;
    var off = Math.floor((sz - drawSz) / 2);
    var ctx = cv.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, sz, sz);
    ctx.fillStyle = '#0B0B0F';
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (mat[r][c]) {
          ctx.fillRect(off + (c + quiet) * cell, off + (r + quiet) * cell, cell, cell);
        }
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
      var consumible = c.plan === 'pase_mensual' ? '$2.50 USD' : '$5 USD';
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

  function downloadClubRulesPdf() {
    function pdfEsc(str) {
      return String(str || '')
        .replace(/\\/g, '\\\\')
        .replace(/\(/g, '\\(')
        .replace(/\)/g, '\\)')
        .replace(/[^\x20-\xff]/g, '-');
    }
    function wrapText(text, maxChars) {
      var words = String(text || '').split(' '), lines = [], cur = '';
      for (var i = 0; i < words.length; i++) {
        var test = cur ? (cur + ' ' + words[i]) : words[i];
        if (test.length > maxChars && cur) { lines.push(cur); cur = words[i]; }
        else cur = test;
      }
      if (cur) lines.push(cur);
      return lines;
    }

    var sections = [
      { t: '1. ¿Qué es Reto Creativo Club?', p: 'Es un encuentro recreativo y comunitario de dibujo de 2 horas semanales en grupos de 8 a 12 personas (digital o tradicional). No es un curso ni un taller académico.' },
      { t: '2. Materiales (responsabilidad del participante)', p: 'El Club NO incluye ni suministra materiales. Cada participante debe llevar sus propios materiales (cuaderno/papel, acrílicos, pinceles, tableta, etc.) bajo su exclusiva responsabilidad.' },
      { t: '3. Acceso, edad y acompañantes', p: 'El cupo es estrictamente personal: no se permiten acompañantes de ningún tipo. Edad mínima: 16 años. Participantes de 16 a 17 años deben completar la autorización LOPNNA.' },
      { t: '4. Reserva 24 h, verificación y consumo en local', p: 'Tu puesto queda apartado hasta por 24 horas mientras se verifica tu pago. Si el pago no se procesa correctamente, el cupo se libera. Sesión individual ($15 USD) incluye $5 de consumo; Pase mensual ($30 USD en Fucsia Creativa) incluye 3 sesiones con $2,50 de consumo por sesión.' },
      { t: '5. Política de reembolsos', p: 'Cada encuentro tiene un máximo de 12 puestos; al reservar le quitas la oportunidad a otra persona. Por ello, el reembolso solo aplica bajo condiciones específicas (por ejemplo: cancelación de la sede).' },
      { t: '6. Normas de convivencia y asistencia', p: 'Trato respetuoso, puntualidad, cero IA y cero plagio. Una vez verificado tu pago, descarga tu tarjeta QR en Mi espacio de participante y muéstrala al llegar al local.' }
    ];

    var ops = [];
    ops.push('0.043 0.043 0.059 rg 40 742 515 62 re f');
    ops.push('BT /F2 16 Tf 1 0.839 0.039 rg 56 778 Td (' + pdfEsc('RETO CREATIVO CLUB · REGLAS Y POLÍTICAS') + ') Tj ET');
    ops.push('BT /F1 10 Tf 1 1 1 rg 56 758 Td (' + pdfEsc('Sede Fucsia Creativa · Neo Café (C.C. San Ignacio, Caracas) · retocreativofest.com/club/') + ') Tj ET');

    var y = 712;
    for (var s = 0; s < sections.length; s++) {
      ops.push('BT /F2 11.5 Tf 0.42 0.247 0.627 rg 44 ' + y + ' Td (' + pdfEsc(sections[s].t) + ') Tj ET');
      y -= 16;
      var lines = wrapText(sections[s].p, 88);
      for (var l = 0; l < lines.length; l++) {
        ops.push('BT /F1 10 Tf 0.043 0.043 0.059 rg 44 ' + y + ' Td (' + pdfEsc(lines[l]) + ') Tj ET');
        y -= 14;
      }
      y -= 10;
    }
    ops.push('BT /F1 8.5 Tf 0.35 0.33 0.40 rg 44 48 Td (' + pdfEsc('Documento informativo oficial · Reto Creativo Fest · @retocreativofest') + ') Tj ET');

    var streamStr = ops.join('\n');
    var objs = [
      '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
      '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
      '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >> endobj',
      '4 0 obj << /Length ' + streamStr.length + ' >>\nstream\n' + streamStr + '\nendstream\nendobj',
      '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >> endobj',
      '6 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >> endobj'
    ];

    var pdf = '%PDF-1.4\n', offsets = [0];
    for (var i = 0; i < objs.length; i++) {
      offsets.push(pdf.length);
      pdf += objs[i] + '\n';
    }
    var xrefStart = pdf.length;
    pdf += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
    for (var i = 1; i < offsets.length; i++) {
      pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    }
    pdf += 'trailer << /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xrefStart + '\n%%EOF';

    var bytes = new Uint8Array(pdf.length);
    for (var i = 0; i < pdf.length; i++) bytes[i] = pdf.charCodeAt(i) & 0xff;
    var blob = new Blob([bytes], { type: 'application/pdf' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'Reglas-y-Politicas-Reto-Creativo-Club.pdf';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }

  var btnDlRules = document.getElementById('btn-dl-rules-pdf');
  if (btnDlRules) btnDlRules.addEventListener('click', downloadClubRulesPdf);
})();