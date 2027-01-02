(function () {
  var DEFAULT_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyMhyegwapvy7VFM3uaK0wEqRsc2a9KrhQeP47JRveGNDynncI-tE3X7bJqNLCSAQXGQA/exec';
  var APPS_SCRIPT_URL = DEFAULT_APPS_SCRIPT_URL;

  document.body.classList.add('limpio');

  // 1. Restaurar exactamente las 6 imágenes originales del Club (hero, brand, logo, 3 polaroids)
  (function hydrateOriginalAssets() {
    var CACHE_KEY = 'rcc_orig_assets_v1';
    function applyAssets(imgs) {
      if (!imgs || imgs.length < 6) return;
      var hero = document.querySelector('.hero-foto');
      if (hero && !hero.querySelector('.hero-bg')) {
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
    2: { t: 'Collage y composición', m: ['Cartulina gruesa', 'Revistas y papeles de colores o texturas', 'Tijeras y pega en barra', 'Colores'], s: ['Equilibrio visual en tríptico', 'Jerarquía visual para portada', 'Diseño de 3 arcanos mayores (tarot simbólico)', 'Libro autobiográfico'] },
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
        var firstAvailRest = null;
        var fechasDisp = 0;
        var ahoraMs = Date.now();
        if (sel) {
          Array.from(sel.options).forEach(function (opt) {
            if (!opt.dataset.baseLabel) opt.dataset.baseLabel = opt.textContent.replace(/\s*\(Agotado\)\s*$/, '');
            var fMs = new Date(opt.value + 'T17:30:00-04:00').getTime();
            var pasada = !isNaN(fMs) && ahoraMs > fMs;
            if (pasada || opt.hidden) {
              opt.disabled = true;
              opt.hidden = true;
              return;
            }
            var oc = Number(d.ocupados[opt.value] || 0);
            var rest = Math.max(0, max - oc);
            if (rest < minDisp) minDisp = rest;
            if (rest <= 0) {
              opt.disabled = true;
              opt.textContent = opt.dataset.baseLabel + ' (Agotado)';
            } else {
              opt.disabled = false;
              opt.textContent = opt.dataset.baseLabel;
              if (firstAvailRest === null) firstAvailRest = rest;
              fechasDisp++;
            }
          });
          var curOpt = sel.options[sel.selectedIndex];
          var firstAvail = Array.from(sel.options).find(function (o) { return !o.disabled && !o.hidden; });
          if ((!curOpt || curOpt.disabled || curOpt.hidden) && firstAvail) {
            sel.value = firstAvail.value;
          }
        }

        // Si alguna de las fechas está agotada, el Pase Mensual (3 sesiones) se cierra y cambia a Una Sesión
        var pkPaseEl = document.getElementById('pk-pase');
        var pkPaseRadio = document.querySelector('input[name="r-plan"][value="pase_mensual"]');
        var pkUnRadio = document.querySelector('input[name="r-plan"][value="un_encuentro"]');
        var pkPaseSubEl = document.getElementById('pk-pase-sub');
        var planPaseBtnEl = document.getElementById('plan-pase-btn');
        if (minDisp <= 0 && pkPaseEl && pkPaseRadio) {
          pkPaseEl.classList.add('off');
          pkPaseRadio.disabled = true;
          if (pkPaseRadio.checked) {
            pkPaseRadio.checked = false;
            if (pkUnRadio) pkUnRadio.checked = true;
          }
          if (pkPaseSubEl && paseDisponible) pkPaseSubEl.textContent = 'Agotado (una fecha ya se llenó)';
          if (planPaseBtnEl && paseDisponible) {
            planPaseBtnEl.textContent = 'Agotado este mes';
            planPaseBtnEl.setAttribute('href', '#espera');
          }
          if (typeof actTotal === 'function') actTotal();
        }

        var subBtnEl = document.getElementById('r-submit-btn');
        if (fechasDisp === 0 && subBtnEl) {
          subBtnEl.disabled = true;
          subBtnEl.textContent = 'Sin cupos disponibles';
        }

        var cEl = document.getElementById('cupo-counter-card');
        if (cEl) {
          if (fechasDisp === 0) {
            cEl.textContent = '0 de ' + max + ' cupos disponibles';
          } else if (minDisp > 0) {
            cEl.textContent = minDisp + ' de ' + max + ' cupos disponibles';
          } else {
            var proxDisp = firstAvailRest !== null ? firstAvailRest : 0;
            cEl.textContent = proxDisp + ' de ' + max + ' cupos disponibles (próx. fecha)';
          }
        }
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
    pkPaseInp.checked = false;
    var pkUnInp = document.querySelector('input[name="r-plan"][value="un_encuentro"]');
    if (pkUnInp) pkUnInp.checked = true;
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
    var lbl = btn.querySelector('.btn-lbl') || btn;
    var orig = lbl.textContent; lbl.textContent = 'Copiado'; setTimeout(function () { lbl.textContent = orig; }, 1800);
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
  function parseFechaNac(val) {
    var m = String(val || '').trim().match(/^(\d{2})\/(\d{2})\/(\d{2})$/);
    if (!m) return null;
    var dd = parseInt(m[1], 10);
    var mm = parseInt(m[2], 10);
    var yy = parseInt(m[3], 10);
    var now = new Date();
    var curYY = now.getFullYear() % 100;
    var yyyy = (yy <= curYY ? 2000 : 1900) + yy;
    if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return null;
    var dt = new Date(yyyy, mm - 1, dd);
    if (dt.getFullYear() !== yyyy || dt.getMonth() !== (mm - 1) || dt.getDate() !== dd) return null;
    var edad = now.getFullYear() - yyyy;
    var mDiff = (now.getMonth() + 1) - mm;
    if (mDiff < 0 || (mDiff === 0 && now.getDate() < dd)) edad--;
    if (edad < 0 || edad > 110) return null;
    return { formatted: m[1] + '/' + m[2] + '/' + m[3], edad: edad };
  }

  function actualizarFechaNac() {
    if (!rEdad) return null;
    var val = String(rEdad.value || '').trim();
    if (!val) {
      rEdad.setCustomValidity('');
      if (rLopnna) rLopnna.hidden = true;
      return null;
    }
    if (val.length < 8) {
      rEdad.setCustomValidity('Usa el formato DD/MM/AA (ej. 14/05/03).');
      if (rLopnna) rLopnna.hidden = true;
      return null;
    }
    var parsed = parseFechaNac(val);
    if (!parsed) {
      rEdad.setCustomValidity('Ingresa una fecha válida en formato DD/MM/AA.');
      if (rLopnna) rLopnna.hidden = true;
      return null;
    }
    if (parsed.edad < 16) {
      rEdad.setCustomValidity('La edad mínima para participar en el Club es 16 años.');
      if (rLopnna) rLopnna.hidden = true;
      return null;
    }
    rEdad.setCustomValidity('');
    if (rLopnna) rLopnna.hidden = !(parsed.edad >= 16 && parsed.edad < 18);
    return parsed;
  }

  if (rEdad) {
    rEdad.addEventListener('input', function () {
      var digits = String(rEdad.value || '').replace(/\D/g, '').slice(0, 6);
      var out = digits;
      if (digits.length > 4) out = digits.slice(0, 2) + '/' + digits.slice(2, 4) + '/' + digits.slice(4);
      else if (digits.length > 2) out = digits.slice(0, 2) + '/' + digits.slice(2);
      if (rEdad.value !== out) rEdad.value = out;
      if (digits.length === 6) {
        actualizarFechaNac();
      } else {
        rEdad.setCustomValidity('');
        if (rLopnna) rLopnna.hidden = true;
      }
    });
    rEdad.addEventListener('blur', actualizarFechaNac);
  }
  var rTecnica = document.getElementById('r-tecnica');
  var rDigitalNote = document.getElementById('r-digital-note');
  function actualizarNotaTecnica() {
    if (!rTecnica || !rDigitalNote) return;
    rDigitalNote.hidden = !/digital/i.test(String(rTecnica.value || ''));
  }
  if (rTecnica) {
    rTecnica.addEventListener('change', actualizarNotaTecnica);
    actualizarNotaTecnica();
  }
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

  var CATALOGO_GUIAS_2027 = {
    1:  { slug: '01-Enero',      mes: 'Enero',      tema: 'Acrílicos y color expresivo',                sesiones: ['Mezclas limpias y transiciones de tono', 'Temperatura y complementarios', 'Color expresivo: emoción y pincelada'] },
    2:  { slug: '02-Febrero',    mes: 'Febrero',    tema: 'Collage y composición',                      sesiones: ['Equilibrio visual en tríptico', 'Jerarquía visual para portada', 'Diseño de 3 arcanos mayores (tarot simbólico)', 'Encuentro de integración: libro autobiográfico'] },
    3:  { slug: '03-Marzo',      mes: 'Marzo',      tema: 'Lettering y tipografía ilustrada',           sesiones: ['Estructura y esqueleto en líneas guía', 'Engrosamiento, remates y sombra a 45°', 'Integración de letra e ícono', 'Encuentro de integración: tu propia marca o firma ilustrada'] },
    4:  { slug: '04-Abril',      mes: 'Abril',      tema: 'Tinta y línea gestual',                      sesiones: ['Control del trazo y tres versiones de línea', 'Velocidad y ritmo en trazo continuo', 'Tramas paralelas y cruzadas para volumen', 'Encuentro de integración: lámina doble de tu objeto personal'] },
    5:  { slug: '05-Mayo',       mes: 'Mayo',       tema: 'Puntillismo y ritmo visual',                 sesiones: ['Escala tonal de 5 cuadros con puntos', 'Degradado de puntos de claro a oscuro', 'Ritmos y patrones con puntos', 'Encuentro de integración: pieza natural o botánica sin contornos'] },
    7:  { slug: '07-Julio',      mes: 'Julio',      tema: 'Acuarela y control del agua',                sesiones: ['Las 4 técnicas base y forma botánica', 'Control de humedad y fusión cromática', 'Veladuras y capas sobre seco', 'Encuentro de integración: ilustración principal integrando capas'] },
    8:  { slug: '08-Agosto',     mes: 'Agosto',     tema: 'Anatomía expresiva y proporción estilizada', sesiones: ['Maniquí de cajas, cilindros y línea de acción', 'Línea de acción y equilibrio en poses dinámicas', 'Expresión corporal y lenguaje de la postura', 'Encuentro de integración: personaje original con postura y emoción'] },
    9:  { slug: '09-Septiembre', mes: 'Septiembre', tema: 'Luz, sombra y claroscuro',                   sesiones: ['Mapeo de 3 valores tonales en sólidos', 'Caída de la luz alrededor de un foco', 'Luz lateral, sombra propia y sombra proyectada', 'Encuentro de integración: escena íntima con iluminación focalizada'] },
    10: { slug: '10-Octubre',    mes: 'Octubre',    tema: 'Narrativa visual, monstruos y fantasía',     sesiones: ['Texturas orgánicas e hibridación animal', 'Diseño de objetos y reliquias fantásticas', 'Entornos y espacios fantásticos en miniatura', 'Encuentro de integración: página de guía ilustrada de tu universo'] },
    11: { slug: '11-Noviembre',  mes: 'Noviembre',  tema: 'Creación de portafolios y marketing',        sesiones: ['Síntesis de identidad y propuesta de valor', 'Curaduría y ficha de 3 piezas del año', 'Estructura de presentación para clientes o redes', 'Encuentro de integración: mini-portafolio frente al grupo'] }
  };

  function resolverGuiasPorFechas(encuentroIdsRaw, res) {
    var raw = String(encuentroIdsRaw || '');
    var matches = raw.match(/\d{4}-\d{2}-\d{2}/g) || [];
    var seen = {};
    var out = [];
    for (var i = 0; i < matches.length; i++) {
      var dateStr = matches[i];
      if (seen[dateStr]) continue;
      seen[dateStr] = true;
      var parts = dateStr.split('-');
      var m = parseInt(parts[1], 10);
      var d = parseInt(parts[2], 10);
      var info = CATALOGO_GUIAS_2027[m];
      if (!info) continue;
      var sIdx;
      if (m === 1) {
        sIdx = d <= 15 ? 1 : (d <= 22 ? 2 : 3);
      } else {
        sIdx = Math.min(4, Math.floor((d - 1) / 7) + 1);
      }
      var maxS = info.sesiones.length;
      if (sIdx > maxS) sIdx = maxS;
      var isIntegracion = (sIdx === 4);
      var shortLbl = isIntegracion ? 'Integración' : ('S' + sIdx);
      var filePart = isIntegracion ? 'Integracion' : String(sIdx);
      var defaultUrl = '/club/guias/' + info.slug + '-Encuentro-' + filePart + '-Participante.pdf';
      var sheetUrl = (m === 1 && sIdx >= 1 && sIdx <= 3 && res && res['guia_s' + sIdx]) ? res['guia_s' + sIdx] : '';
      out.push({
        date: dateStr,
        mes: info.mes,
        tema: info.tema,
        short: shortLbl,
        desc: info.mes + ' · ' + shortLbl + ': ' + info.tema + ' — ' + info.sesiones[sIdx - 1] + '.',
        url: sheetUrl || defaultUrl
      });
    }
    return out;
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
        guiaBtn.textContent = data.guiaLabel || 'Descargar guía (PDF)';
        guiaBtn.setAttribute('download', '');
        guiaBtn.removeAttribute('aria-disabled');
      } else {
        guiaBtn.href = '#';
        guiaBtn.textContent = 'Guía disponible al verificar el pago';
        guiaBtn.removeAttribute('download');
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

  var rComprobante = document.getElementById('r-comprobante');
  var rCompPreview = document.getElementById('r-comprobante-preview');
  var rCompHint = document.getElementById('r-comprobante-hint');

  function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function clearReceiptPreview() {
    if (rCompPreview) {
      rCompPreview.innerHTML = '';
      rCompPreview.hidden = true;
    }
    if (rCompHint) {
      rCompHint.textContent = 'Sube la captura o PDF de tu pago (JPG, PNG o PDF · máx. 5 MB)';
    }
  }

  if (rComprobante) {
    rComprobante.addEventListener('change', function () {
      var file = rComprobante.files && rComprobante.files[0];
      if (!file) {
        rComprobante.setCustomValidity('');
        clearReceiptPreview();
        return;
      }
      var isImg = ['image/jpeg', 'image/png', 'image/webp'].indexOf((file.type || '').toLowerCase()) !== -1;
      var isPdf = (file.type === 'application/pdf') || /\.pdf$/i.test(file.name || '');
      if (!isImg && !isPdf) {
        rComprobante.value = '';
        rComprobante.setCustomValidity('Solo se permiten imágenes (JPG, PNG, WEBP) o archivos PDF.');
        clearReceiptPreview();
        alert('Solo se permiten imágenes (JPG, PNG, WEBP) o archivos PDF.');
        return;
      }
      if (isPdf && file.size > 4 * 1024 * 1024) {
        rComprobante.value = '';
        rComprobante.setCustomValidity('El PDF supera los 4 MB permitidos.');
        clearReceiptPreview();
        alert('El PDF supera los 4 MB permitidos. Comprímelo o sube una captura de pantalla.');
        return;
      }
      if (isImg && file.size > 10 * 1024 * 1024) {
        rComprobante.value = '';
        rComprobante.setCustomValidity('La imagen supera los 10 MB permitidos.');
        clearReceiptPreview();
        alert('La imagen es muy pesada (máx. 10 MB). Elige otra captura o foto.');
        return;
      }
      rComprobante.setCustomValidity('');
      if (rCompPreview) {
        rCompPreview.innerHTML = '';
        if (isImg) {
          var previewUrl = URL.createObjectURL(file);
          var im = document.createElement('img');
          im.src = previewUrl;
          im.alt = 'Vista previa del comprobante';
          im.onload = function () { URL.revokeObjectURL(previewUrl); };
          rCompPreview.appendChild(im);
        }
        var icoDoc = '<svg class="hb-ico" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" style="vertical-align:-2px;margin-right:5px"><path d="M6 3h8l4 4v14H6z" fill="#FFF3C4" stroke="#0B0B0F" stroke-width="2.1" stroke-linejoin="round"/><path d="M14 3v4h4M9 12h6M9 16h4.5" fill="none" stroke="#0B0B0F" stroke-width="2" stroke-linecap="round"/></svg>';
        var icoCheck = '<svg class="hb-ico" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" style="vertical-align:-2px;margin-right:5px"><circle cx="12" cy="12" r="9.5" fill="#84D7DF" stroke="#0B0B0F" stroke-width="2.2"/><path d="M7.5 12.2l3 3.1 6-6.2" fill="none" stroke="#0B0B0F" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        var meta = document.createElement('div');
        meta.className = 'upload-preview-meta';
        meta.innerHTML = '<b>' + (isPdf ? icoDoc : icoCheck) + escHtml(file.name) + '</b><span>' + escHtml(formatFileSize(file.size)) + (isImg ? ' · Se optimizará al enviar' : ' · PDF listo para subir') + '</span>';
        rCompPreview.appendChild(meta);
        rCompPreview.hidden = false;
      }
      if (rCompHint) {
        rCompHint.textContent = 'Comprobante listo. Si necesitas cambiarlo, elige otro archivo.';
      }
    });
  }

  var rRef = document.getElementById('r-ref');
  if (rRef) {
    rRef.addEventListener('input', function () {
      var clean = String(rRef.value || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 4);
      if (rRef.value !== clean) rRef.value = clean;
      rRef.setCustomValidity('');
    });
  }

  function readFileAsDataUrl(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(String(reader.result || '')); };
      reader.onerror = function () { reject(new Error('No se pudo leer el archivo.')); };
      reader.readAsDataURL(file);
    });
  }

  function prepareReceiptDataUrl(file) {
    var isImg = /^image\//i.test(file.type || '');
    var isPdf = (file.type === 'application/pdf') || /\.pdf$/i.test(file.name || '');
    if (isPdf) {
      if (file.size > 4 * 1024 * 1024) {
        return Promise.reject(new Error('El PDF supera los 4 MB permitidos.'));
      }
      return readFileAsDataUrl(file).then(function (dataUrl) {
        return { dataUrl: dataUrl, name: file.name || 'comprobante.pdf' };
      });
    }
    if (!isImg) {
      return Promise.reject(new Error('Formato de comprobante no soportado. Usa imagen o PDF.'));
    }
    return new Promise(function (resolve, reject) {
      var objUrl = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        try {
          var maxSide = 1400;
          var w = img.naturalWidth || img.width;
          var h = img.naturalHeight || img.height;
          if (w > maxSide || h > maxSide) {
            if (w >= h) { h = Math.round((h * maxSide) / w); w = maxSide; }
            else { w = Math.round((w * maxSide) / h); h = maxSide; }
          }
          var cv = document.createElement('canvas');
          cv.width = Math.max(1, w);
          cv.height = Math.max(1, h);
          var ctx = cv.getContext('2d');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, cv.width, cv.height);
          ctx.drawImage(img, 0, 0, cv.width, cv.height);
          var dataUrl = cv.toDataURL('image/jpeg', 0.82);
          URL.revokeObjectURL(objUrl);
          var baseName = String(file.name || 'comprobante').replace(/\.[^.]+$/, '');
          resolve({ dataUrl: dataUrl, name: baseName + '.jpg' });
        } catch (err) {
          URL.revokeObjectURL(objUrl);
          readFileAsDataUrl(file).then(function (dataUrl) {
            resolve({ dataUrl: dataUrl, name: file.name || 'comprobante.jpg' });
          }).catch(reject);
        }
      };
      img.onerror = function () {
        URL.revokeObjectURL(objUrl);
        readFileAsDataUrl(file).then(function (dataUrl) {
          resolve({ dataUrl: dataUrl, name: file.name || 'comprobante.jpg' });
        }).catch(reject);
      };
      img.src = objUrl;
    });
  }

  function downloadReserveCodeCard(info) {
    var codeVal = info.code || 'RCC-DEMO';
    var out = document.createElement('canvas');
    out.width = 720;
    out.height = 900;
    var ctx = out.getContext('2d');
    function rr(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }

    ctx.fillStyle = '#0B0B0F';
    ctx.fillRect(0, 0, 720, 900);

    // Destellos decorativos
    function spark(cx, cy, s, col) {
      ctx.save(); ctx.fillStyle = col; ctx.beginPath();
      ctx.moveTo(cx, cy - s); ctx.quadraticCurveTo(cx + s * 0.14, cy - s * 0.14, cx + s, cy);
      ctx.quadraticCurveTo(cx + s * 0.14, cy + s * 0.14, cx, cy + s);
      ctx.quadraticCurveTo(cx - s * 0.14, cy + s * 0.14, cx - s, cy);
      ctx.quadraticCurveTo(cx - s * 0.14, cy - s * 0.14, cx, cy - s); ctx.fill(); ctx.restore();
    }
    spark(90, 110, 26, '#FFD60A');
    spark(630, 145, 22, '#84D7DF');
    spark(615, 795, 24, '#F0479B');

    // Pastilla superior
    ctx.fillStyle = '#FFD60A';
    rr(140, 72, 440, 56, 28); ctx.fill();
    ctx.fillStyle = '#0B0B0F'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 22px Poppins, sans-serif';
    ctx.fillText('COMPROBANTE DE RESERVA', 360, 101);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 30px Poppins, sans-serif';
    ctx.fillText('Reto Creativo Club', 360, 174);

    // Tarjeta blanca principal
    ctx.fillStyle = '#AA57F7';
    rr(72, 228, 592, 520, 28); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    rr(62, 218, 592, 520, 28); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#0B0B0F'; ctx.stroke();

    ctx.fillStyle = '#6B3FA0';
    ctx.font = '800 20px Poppins, sans-serif';
    ctx.fillText('TU CÓDIGO DE RESERVA', 358, 282);

    // Recuadro del código
    ctx.fillStyle = '#FFF3C4';
    rr(112, 314, 492, 114, 20); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#0B0B0F'; ctx.stroke();
    ctx.fillStyle = '#0B0B0F';
    ctx.font = '800 54px ui-monospace, Menlo, monospace';
    ctx.fillText(codeVal, 358, 374);

    // Datos
    ctx.fillStyle = '#0B0B0F';
    ctx.font = '800 26px Poppins, sans-serif';
    ctx.fillText(String(info.nombre || '').slice(0, 32), 358, 488);
    ctx.fillStyle = '#3A3446';
    ctx.font = '600 21px Quicksand, sans-serif';
    ctx.fillText(String(info.correo || '').slice(0, 40), 358, 526);

    ctx.fillStyle = '#6B3FA0';
    ctx.font = '700 22px Poppins, sans-serif';
    ctx.fillText(String(info.ticketTxt || '').slice(0, 36), 358, 586);

    ctx.fillStyle = '#3A3446';
    ctx.font = '600 19px Quicksand, sans-serif';
    var fechaLine = String(info.fechaTxt || '');
    if (fechaLine.length > 44) fechaLine = fechaLine.slice(0, 42) + '…';
    ctx.fillText(fechaLine, 358, 624);

    ctx.fillStyle = '#84D7DF';
    rr(178, 660, 360, 44, 22); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#0B0B0F'; ctx.stroke();
    ctx.fillStyle = '#0B0B0F';
    ctx.font = '800 17px Poppins, sans-serif';
    ctx.fillText('EN VERIFICACIÓN (HASTA 24 H)', 358, 683);

    // Pie
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 19px Quicksand, sans-serif';
    ctx.fillText('GUARDA ESTA IMAGEN · RETOCREATIVOFEST.COM/CLUB', 360, 818);

    var a = document.createElement('a');
    a.download = codeVal + '-reserva.png';
    a.href = out.toDataURL('image/png');
    a.click();
  }

  if (fRes) {
    fRes.addEventListener('submit', function (e) {
      e.preventDefault();
      var c = calcMonto();
      var fechaTxt = c.plan === 'pase_mensual' ? 'Miércoles 13, 20 y 27 de enero 2027 (5:30 – 7:30 p. m.)' : document.getElementById('r-fecha').selectedOptions[0].text;
      var ticketTxt = c.plan === 'pase_mensual' ? 'Pase mensual ($30 USD)' : 'Una sesión ($15 USD)';
      var nombre = document.getElementById('r-nombre').value.trim();
      var correo = document.getElementById('r-correo').value.trim();
      var fechaPago = (document.getElementById('r-fecha-pago') || {}).value || '';
      var ref4 = rRef ? String(rRef.value || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 4) : '';
      var receiptFile = rComprobante && rComprobante.files ? rComprobante.files[0] : null;
      var consumible = c.plan === 'pase_mensual' ? '$2.50 USD' : '$5 USD';
      var montoTxt = c.metodo === 'Pago Móvil' ? ('$' + c.base + ' USD (Bs. ' + c.bs + ')') : ('$' + c.total.toFixed(2) + ' USD (' + c.comNota + ')');

      var parsedNac = actualizarFechaNac();
      if (!parsedNac) {
        if (rEdad && rEdad.reportValidity) rEdad.reportValidity();
        return;
      }
      if (!/^[A-Z0-9]{4}$/.test(ref4)) {
        if (rRef) {
          rRef.setCustomValidity('Escribe los últimos 4 dígitos o caracteres de la referencia de tu pago.');
          if (rRef.reportValidity) rRef.reportValidity();
        }
        return;
      }
      if (rRef) rRef.setCustomValidity('');
      if (!receiptFile) {
        if (rComprobante) {
          rComprobante.setCustomValidity('Adjunta la captura o PDF de tu comprobante de pago.');
          if (rComprobante.reportValidity) rComprobante.reportValidity();
        }
        return;
      }
      if (rComprobante) rComprobante.setCustomValidity('');

      function mostrarConfirmacion(finalCode, correoEnviado) {
        document.getElementById('r-code').textContent = finalCode;
        var btnCopyCode = document.getElementById('btn-copy-code');
        if (btnCopyCode) btnCopyCode.onclick = function () { copyText(finalCode, btnCopyCode); };
        var btnDlCode = document.getElementById('btn-dl-code-card');
        if (btnDlCode) {
          btnDlCode.onclick = function () {
            downloadReserveCodeCard({
              code: finalCode,
              nombre: nombre,
              correo: correo,
              ticketTxt: ticketTxt,
              fechaTxt: fechaTxt
            });
          };
        }
        var codeNote = document.getElementById('r-code-note');
        if (codeNote) {
          codeNote.innerHTML = 'Lo necesitarás junto con tu correo para consultar tu cupo. <i>(Si algún día lo pierdes, podrás recuperarlo en «Revisar mi&nbsp;cupo».)</i>';
        }
        var icoOk = '<svg class="hb-ico" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#84D7DF" stroke="#0B0B0F" stroke-width="2.2"/><path d="M7.5 12.2l3 3.1 6-6.2" fill="none" stroke="#0B0B0F" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        var sumEl = document.getElementById('r-ok-summary');
        if (sumEl) {
          sumEl.innerHTML =
            '<span class="hb-resumen-tit">Resumen de tu reserva</span>' +
            '<div class="hb-chips">' +
              '<span class="hb-chip">Fucsia Creativa · Neo Café</span>' +
              '<span class="hb-chip">' + escHtml(fechaTxt) + '</span>' +
              '<span class="hb-chip">' + escHtml(ticketTxt) + ' · ' + escHtml(montoTxt) + '</span>' +
              '<span class="hb-chip">' + icoOk + '<span>' + escHtml(c.metodo) + ' · Ref. ' + escHtml(ref4) + ' · Comprobante adjunto</span></span>' +
            '</div>' +
            '<p class="hb-resumen-meta">' + escHtml(nombre) + ' · ' + escHtml(correo) + (fechaPago ? ' · ' + escHtml(formatFechaPago(fechaPago)) : '') + '</p>';
        }
        var rOkEl = document.getElementById('r-ok');
        rOkEl.hidden = false;
        rOkEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        var pCode = document.getElementById('p-code'), pMail = document.getElementById('p-email');
        if (pCode) pCode.value = finalCode;
        if (pMail) pMail.value = correo;
        var savedObj = { code: finalCode, correo: correo, nombre: nombre, club: 'Fucsia Creativa · Neo Café', consumible: consumible };
        try { localStorage.setItem('rcc_last_reserva', JSON.stringify(savedObj)); } catch (err) {}
        setPortalMessage('<span class="hb-pill" style="background:var(--yellow);border:2px solid var(--ink);border-radius:999px;padding:3px 10px;font-family:var(--display);font-weight:800;font-size:12px;justify-self:start">Pago en verificación (hasta 24 h)</span><p style="font-size:13.5px;margin-top:4px">Tu código de reserva es <b>' + escHtml(finalCode) + '</b>. Una vez verificado tu pago, aquí se habilitará tu tarjeta QR descargable, la guía de tu semana y las tareas previas.</p>', true);
      }

      var edadRangoVal = parsedNac.formatted + ' (' + parsedNac.edad + ' años)';
      var encIds = c.plan === 'pase_mensual' ? ['2027-01-13', '2027-01-20', '2027-01-27'] : [document.getElementById('r-fecha').value];
      var subBtn = document.getElementById('r-submit-btn');
      if (!APPS_SCRIPT_URL) {
        alert('El servicio de inscripciones no está disponible en este momento.');
        return;
      }
      if (subBtn) { subBtn.disabled = true; subBtn.textContent = 'Subiendo comprobante…'; }
      prepareReceiptDataUrl(receiptFile).then(function (receipt) {
        return fetch(APPS_SCRIPT_URL, {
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
              edadRango: edadRangoVal,
              tecnica: document.getElementById('r-tecnica').value,
              nivel: (document.getElementById('r-nivel') || {}).value || '',
              montoUsd: c.total,
              tasaBcv: bcv.tasa,
              metodoPago: c.metodo,
              referencia4: ref4,
              fechaPago: fechaPago,
              notas: '',
              comprobanteDataUrl: receipt.dataUrl,
              comprobanteNombre: receipt.name
            }
          })
        }).then(function (r) { return r.json(); });
      }).then(function (res) {
        if (res && res.ok && res.code) {
          mostrarConfirmacion(res.code, res.correoEnviado);
          cargarDisponibilidad();
        } else {
          alert((res && res.error) || 'No se pudo registrar la reserva.');
        }
      }).catch(function (err) {
        alert((err && err.message && /PDF|Formato/.test(err.message))
          ? err.message
          : 'No pudimos subir tu comprobante. Si abriste este enlace desde Instagram o TikTok, ábrelo en Chrome o Safari e intenta de nuevo (o usa una captura más liviana).');
      }).finally(function () {
        if (subBtn) { subBtn.disabled = false; subBtn.textContent = 'Confirmar inscripción'; }
      });
    });
  }

  try {
    var saved = JSON.parse(localStorage.getItem('rcc_last_reserva') || 'null');
    if (saved && saved.code) {
      var pc = document.getElementById('p-code'), pm = document.getElementById('p-email');
      if (pc) pc.value = saved.code;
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
  if (location.hash === '#mi-cupo') showPortal();

  // Buzón confidencial de Dirección (reporte de embajadores)
  var repSection = document.getElementById('buzon-confidencial');
  var repForm = document.getElementById('reporte-emb-form');
  var btnOpenRepPortal = document.getElementById('btn-open-reporte-portal');
  var linkFootRep = document.getElementById('link-foot-reporte');
  var btnCloseRep = document.getElementById('btn-close-reporte');
  var repMotivo = document.getElementById('rep-motivo');
  var repMenor = document.getElementById('rep-menor');
  var repMenorNote = document.getElementById('rep-menor-note');
  var repEvidencia = document.getElementById('rep-evidencia');
  var repEvPreview = document.getElementById('rep-evidencia-preview');
  var repEvHint = document.getElementById('rep-evidencia-hint');
  var repStatusMsg = document.getElementById('rep-status-msg');
  var btnRepSubmit = document.getElementById('btn-rep-submit');

  function setRepStatus(text, kind) {
    if (!repStatusMsg) return;
    repStatusMsg.textContent = text;
    repStatusMsg.className = 'recover-msg' + (kind ? (' ' + kind) : '');
    repStatusMsg.hidden = !text;
  }

  function syncRepMenorNote() {
    if (!repMenorNote) return;
    var byCheck = repMenor && repMenor.checked;
    var byMotivo = repMotivo && /LOPNNA|menor/i.test(repMotivo.value || '');
    repMenorNote.hidden = !(byCheck || byMotivo);
  }

  function clearRepPreview() {
    if (repEvPreview) {
      repEvPreview.innerHTML = '';
      repEvPreview.hidden = true;
    }
    if (repEvHint) {
      repEvHint.textContent = 'Opcional: captura de chat, foto o PDF (máx. 5 MB · se guarda de forma privada para Dirección)';
    }
  }

  function openReporteModal(prefillFromPortal) {
    if (!repSection) return;
    repSection.hidden = false;
    var repCodeEl = document.getElementById('rep-codigo');
    var repNameEl = document.getElementById('rep-nombre');
    var repContactEl = document.getElementById('rep-contacto');
    var lastSaved = null;
    try { lastSaved = JSON.parse(localStorage.getItem('rcc_last_reserva') || 'null'); } catch (e) {}
    if (repCodeEl && !repCodeEl.value) {
      var autoCode = (ticketData && ticketData.code) || (lastSaved && lastSaved.code) || '';
      if (autoCode && prefillFromPortal !== false) repCodeEl.value = autoCode;
    }
    if (prefillFromPortal) {
      if (repNameEl && !repNameEl.value && ((ticketData && ticketData.nombre) || (lastSaved && lastSaved.nombre))) {
        repNameEl.value = (ticketData && ticketData.nombre) || (lastSaved && lastSaved.nombre) || '';
      }
      var pMailEl = document.getElementById('p-email');
      if (repContactEl && !repContactEl.value && ((pMailEl && pMailEl.value) || (lastSaved && lastSaved.correo))) {
        repContactEl.value = (pMailEl && pMailEl.value.trim()) || (lastSaved && lastSaved.correo) || '';
      }
    }
    repSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  if (btnOpenRepPortal) btnOpenRepPortal.addEventListener('click', function () { openReporteModal(true); });
  if (linkFootRep) {
    linkFootRep.addEventListener('click', function (e) {
      e.preventDefault();
      openReporteModal(false);
    });
  }
  if (btnCloseRep) btnCloseRep.addEventListener('click', function () { if (repSection) repSection.hidden = true; });
  if (repMenor) repMenor.addEventListener('change', syncRepMenorNote);
  if (repMotivo) {
    repMotivo.addEventListener('change', function () {
      if (repMenor && /LOPNNA|menor/i.test(repMotivo.value || '')) repMenor.checked = true;
      syncRepMenorNote();
    });
  }
  if (location.hash === '#buzon-confidencial') openReporteModal(false);

  if (repEvidencia) {
    repEvidencia.addEventListener('change', function () {
      var file = repEvidencia.files && repEvidencia.files[0];
      if (!file) {
        repEvidencia.setCustomValidity('');
        clearRepPreview();
        return;
      }
      var isImg = ['image/jpeg', 'image/png', 'image/webp'].indexOf((file.type || '').toLowerCase()) !== -1;
      var isPdf = (file.type === 'application/pdf') || /\.pdf$/i.test(file.name || '');
      if (!isImg && !isPdf) {
        repEvidencia.value = '';
        repEvidencia.setCustomValidity('Solo se permiten imágenes (JPG, PNG, WEBP) o archivos PDF.');
        clearRepPreview();
        alert('Solo se permiten imágenes (JPG, PNG, WEBP) o archivos PDF.');
        return;
      }
      if (isPdf && file.size > 4 * 1024 * 1024) {
        repEvidencia.value = '';
        repEvidencia.setCustomValidity('El PDF supera los 4 MB permitidos.');
        clearRepPreview();
        alert('El PDF supera los 4 MB permitidos. Comprímelo o sube una captura de pantalla.');
        return;
      }
      if (isImg && file.size > 10 * 1024 * 1024) {
        repEvidencia.value = '';
        repEvidencia.setCustomValidity('La imagen supera los 10 MB permitidos.');
        clearRepPreview();
        alert('La imagen es muy pesada (máx. 10 MB). Elige otra captura o foto.');
        return;
      }
      repEvidencia.setCustomValidity('');
      if (repEvPreview) {
        repEvPreview.innerHTML = '';
        if (isImg) {
          var pUrl = URL.createObjectURL(file);
          var im = document.createElement('img');
          im.src = pUrl;
          im.alt = 'Vista previa de la prueba';
          im.onload = function () { URL.revokeObjectURL(pUrl); };
          repEvPreview.appendChild(im);
        }
        var meta = document.createElement('div');
        meta.className = 'upload-preview-meta';
        meta.innerHTML = '<b>' + (isPdf ? '📄 ' : '✅ ') + escHtml(file.name) + '</b><span>' + escHtml(formatFileSize(file.size)) + (isImg ? ' · Se guardará privada para Dirección' : ' · PDF privado para Dirección') + '</span>';
        repEvPreview.appendChild(meta);
        repEvPreview.hidden = false;
      }
      if (repEvHint) {
        repEvHint.textContent = 'Prueba lista. Si necesitas cambiarla, elige otro archivo.';
      }
    });
  }

  if (repForm) {
    repForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var sede = ((document.getElementById('rep-sede') || {}).value || '').trim();
      var fecha = ((document.getElementById('rep-fecha') || {}).value || '').trim();
      var motivo = (repMotivo && repMotivo.value || '').trim();
      var detalle = ((document.getElementById('rep-detalle') || {}).value || '').trim();
      var esMenor = Boolean(repMenor && repMenor.checked);
      var codigo = ((document.getElementById('rep-codigo') || {}).value || '').trim().toUpperCase();
      var nombreR = ((document.getElementById('rep-nombre') || {}).value || '').trim();
      var contacto = ((document.getElementById('rep-contacto') || {}).value || '').trim();
      var confEl = document.getElementById('rep-confidencial');
      var confidencial = confEl ? confEl.checked : true;
      var file = repEvidencia && repEvidencia.files ? repEvidencia.files[0] : null;

      if (!motivo) {
        setRepStatus('Selecciona el motivo del reporte.', 'err');
        return;
      }
      if (detalle.length < 10) {
        setRepStatus('Cuéntanos con un poco más de detalle qué ocurrió (mínimo 10 caracteres).', 'err');
        return;
      }
      if (!APPS_SCRIPT_URL) {
        setRepStatus('El buzón no está disponible en este momento. Escríbenos a retocreativofest@gmail.com.', 'err');
        return;
      }

      if (btnRepSubmit) { btnRepSubmit.disabled = true; btnRepSubmit.textContent = file ? 'Subiendo prueba…' : 'Enviando reporte…'; }
      setRepStatus('Enviando tu reporte de forma confidencial…', '');

      (file ? prepareReceiptDataUrl(file) : Promise.resolve(null)).then(function (evData) {
        var payload = {
          sedeEmbajador: sede,
          fechaEncuentro: fecha,
          motivo: motivo,
          detalle: detalle,
          esMenor: esMenor,
          codigoReserva: codigo,
          nombre: nombreR,
          contacto: contacto,
          confidencial: confidencial
        };
        if (evData) {
          payload.evidenciaDataUrl = evData.dataUrl;
          payload.evidenciaNombre = evData.name;
        }
        return fetch(APPS_SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'reportar_embajador', reporte: payload })
        }).then(function (r) { return r.json(); });
      }).then(function (res) {
        if (res && res.ok) {
          setRepStatus(res.message || ('Recibimos tu reporte de forma confidencial (' + (res.reporteId || '') + '). Solo Dirección tiene acceso a esta información.'), 'ok');
          repForm.reset();
          if (confEl) confEl.checked = true;
          clearRepPreview();
          syncRepMenorNote();
        } else {
          setRepStatus((res && res.error) || 'No pudimos enviar tu reporte en este momento.', 'err');
        }
      }).catch(function (err) {
        setRepStatus((err && err.message && /PDF|Formato/.test(err.message))
          ? err.message
          : 'Error de conexión al enviar el reporte. Verifica tu conexión o escríbenos a retocreativofest@gmail.com.', 'err');
      }).finally(function () {
        if (btnRepSubmit) { btnRepSubmit.disabled = false; btnRepSubmit.textContent = 'Enviar reporte confidencial'; }
      });
    });
  }

  var btnToggleRecover = document.getElementById('btn-toggle-recover');
  var recoverBox = document.getElementById('portal-recover-box');
  var recoverEmail = document.getElementById('recover-email');
  var recoverMsg = document.getElementById('recover-msg');
  var btnRecoverSubmit = document.getElementById('btn-recover-submit');

  function setRecoverMsg(text, kind) {
    if (!recoverMsg) return;
    recoverMsg.textContent = text;
    recoverMsg.className = 'recover-msg' + (kind ? (' ' + kind) : '');
    recoverMsg.hidden = !text;
  }

  if (btnToggleRecover && recoverBox) {
    btnToggleRecover.addEventListener('click', function () {
      var open = recoverBox.hidden;
      recoverBox.hidden = !open;
      btnToggleRecover.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        var pMailEl = document.getElementById('p-email');
        if (recoverEmail && !recoverEmail.value && pMailEl && pMailEl.value) {
          recoverEmail.value = pMailEl.value.trim();
        }
        setRecoverMsg('', '');
        if (recoverEmail) setTimeout(function () { recoverEmail.focus(); }, 100);
      }
    });
  }

  if (recoverBox) {
    recoverBox.addEventListener('submit', function (e) {
      e.preventDefault();
      var mail = String((recoverEmail && recoverEmail.value) || '').trim().toLowerCase();
      if (!mail || mail.indexOf('@') === -1) {
        setRecoverMsg('Escribe un correo electrónico válido.', 'err');
        return;
      }
      if (!APPS_SCRIPT_URL) {
        setRecoverMsg('El servicio de recuperación no está disponible en este momento.', 'err');
        return;
      }
      if (btnRecoverSubmit) { btnRecoverSubmit.disabled = true; btnRecoverSubmit.textContent = 'Enviando…'; }
      setRecoverMsg('Buscando tu inscripción…', '');
      fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'recuperar_codigo', email: mail })
      }).then(function (r) { return r.json(); })
        .then(function (res) {
          if (res && res.ok) {
            setRecoverMsg(res.message || ('Listo: te enviamos tu código de reserva a ' + mail + '.'), 'ok');
          } else {
            setRecoverMsg((res && res.error) || 'No pudimos recuperar tu código en este momento.', 'err');
          }
        })
        .catch(function () {
          setRecoverMsg('Error de conexión. Intenta de nuevo en unos segundos.', 'err');
        })
        .finally(function () {
          if (btnRecoverSubmit) { btnRecoverSubmit.disabled = false; btnRecoverSubmit.textContent = 'Enviarme mi código'; }
        });
    });
  }

  var pLookup = document.getElementById('portal-lookup');
  if (pLookup) {
    pLookup.addEventListener('submit', function (e) {
      e.preventDefault();
      var refVal = (document.getElementById('p-code').value || '').trim().toUpperCase();
      var mailVal = (document.getElementById('p-email').value || '').trim().toLowerCase();
      if (!refVal || !mailVal) {
        setPortalMessage('Ingresa tu código de reserva (ej. RCC-AB12C) y tu correo electrónico para consultar el estado de tu cupo.');
        return;
      }
      if (!APPS_SCRIPT_URL) {
        setPortalMessage('El servicio de consulta no está disponible en este momento.');
        return;
      }
      var lookupBtn = pLookup.querySelector('button[type="submit"]');
      if (lookupBtn) { lookupBtn.disabled = true; lookupBtn.textContent = 'Consultando…'; }
      setPortalMessage('Consultando el estado de tu cupo…');
      var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 15000) : null;
      var fetchOpts = { method: 'GET', credentials: 'omit', redirect: 'follow' };
      if (ctrl) fetchOpts.signal = ctrl.signal;
      fetch(APPS_SCRIPT_URL + '?action=consultar_cupo&email=' + encodeURIComponent(mailVal) + '&ref=' + encodeURIComponent(refVal), fetchOpts)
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
          var esPaseMensual = String(res.tipo_ticket || '').toLowerCase() === 'pase_mensual';
          var matchedGuias = resolverGuiasPorFechas(res.encuentro_ids, res);
          var guiaDescEl = document.getElementById('p-guia-desc');
          var guiaExtraEl = document.getElementById('p-guia-extra');
          if (matchedGuias.length) {
            var primaryGuia = matchedGuias[0];
            if (guiaDescEl) {
              if (matchedGuias.length > 1) {
                var shortsList = matchedGuias.map(function (g) { return g.short; }).join(', ');
                guiaDescEl.innerHTML = '<b>' + escHtml(primaryGuia.mes) + ' · ' + escHtml(shortsList) + ':</b> ' + escHtml(primaryGuia.tema) + '.';
              } else {
                var colonIdx = primaryGuia.desc.indexOf(':');
                guiaDescEl.innerHTML = '<b>' + escHtml(primaryGuia.desc.slice(0, colonIdx)) + ':</b>' + escHtml(primaryGuia.desc.slice(colonIdx + 1));
              }
            }
            updateTicketPass({
              nombre: res.nombre,
              club: res.club,
              code: res.codigo_qr,
              consumible: res.consumible,
              guiaUrl: primaryGuia.url,
              guiaLabel: matchedGuias.length > 1
                ? ('Descargar guía ' + primaryGuia.mes + ' · ' + primaryGuia.short + ' (PDF)')
                : ('Descargar guía ' + primaryGuia.mes + ' · ' + primaryGuia.short + ' (PDF)')
            });
            if (guiaExtraEl) {
              if (matchedGuias.length > 1) {
                guiaExtraEl.innerHTML = matchedGuias.slice(1).map(function (g) {
                  return '<a class="copy-btn" href="' + escHtml(g.url) + '" target="_blank" rel="noopener" download>Descargar guía ' + escHtml(g.mes) + ' · ' + escHtml(g.short) + ' (PDF)</a>';
                }).join('');
                guiaExtraEl.hidden = false;
              } else {
                guiaExtraEl.innerHTML = '';
                guiaExtraEl.hidden = true;
              }
            }
          } else {
            if (guiaDescEl) guiaDescEl.textContent = 'Tu guía se habilitará aquí al confirmar la fecha exacta de tu encuentro.';
            updateTicketPass({
              nombre: res.nombre,
              club: res.club,
              code: res.codigo_qr,
              consumible: res.consumible,
              guiaUrl: ''
            });
            if (guiaExtraEl) { guiaExtraEl.innerHTML = ''; guiaExtraEl.hidden = true; }
          }
          var TELEGRAM_SEDES = {
            fucsia: 'https://t.me/+Tj2zgaEXY2gyOWVh'
          };
          var estCard = document.getElementById('portal-estrella-card');
          var estCode = document.getElementById('p-estrella-code');
          var estBtn = document.getElementById('btn-activar-estrella');
          var tgBtn = document.getElementById('btn-telegram-sede');
          if (estCard) {
            var esPase = esPaseMensual && res.codigo_qr;
            estCard.hidden = !esPase;
            estCard.style.display = esPase ? '' : 'none';
            if (esPase) {
              if (estCode) estCode.textContent = res.codigo_qr;
              if (estBtn) estBtn.href = '/app/?canje=' + encodeURIComponent(res.codigo_qr);
              if (tgBtn) {
                var clubTxt = String(res.club || '').toLowerCase();
                var tgUrl = TELEGRAM_SEDES.fucsia;
                Object.keys(TELEGRAM_SEDES).forEach(function (k) {
                  if (clubTxt.indexOf(k) !== -1) tgUrl = TELEGRAM_SEDES[k];
                });
                if (res.telegram_bot_user) {
                  tgUrl = 'https://t.me/' + encodeURIComponent(String(res.telegram_bot_user).replace(/^@/, '')) + '?start=' + encodeURIComponent(res.codigo_qr);
                }
                tgBtn.href = tgUrl;
              }
            }
          }
        }).catch(function (err) {
          var isTimeout = err && err.name === 'AbortError';
          setPortalMessage(isTimeout
            ? 'La consulta tardó demasiado. Revisa tu conexión e intenta de nuevo.'
            : 'No pudimos consultar tu cupo en este momento. Intenta de nuevo en unos segundos.');
        }).finally(function () {
          if (timer) clearTimeout(timer);
          if (lookupBtn) { lookupBtn.disabled = false; lookupBtn.textContent = 'Consultar'; }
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
    if (document.fonts && document.fonts.ready) {
      Promise.all([
        document.fonts.load('800 32px Poppins'),
        document.fonts.load('600 24px Quicksand'),
        document.fonts.ready
      ]).catch(function () {}).then(renderAndDownloadRulesPdf);
    } else {
      renderAndDownloadRulesPdf();
    }
  }

  function renderAndDownloadRulesPdf() {
    var W = 1190, H = 1684; // A4 @ 144 DPI

    function makeCanvas() {
      var cv = document.createElement('canvas');
      cv.width = W; cv.height = H;
      return cv;
    }

    function rrPath(ctx, x, y, w, h, r) {
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
      else ctx.rect(x, y, w, h);
    }

    function drawSparkle(ctx, cx, cy, s, color) {
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(cx, cy - s);
      ctx.quadraticCurveTo(cx + s * 0.14, cy - s * 0.14, cx + s, cy);
      ctx.quadraticCurveTo(cx + s * 0.14, cy + s * 0.14, cx, cy + s);
      ctx.quadraticCurveTo(cx - s * 0.14, cy + s * 0.14, cx - s, cy);
      ctx.quadraticCurveTo(cx - s * 0.14, cy - s * 0.14, cx, cy - s);
      ctx.fill();
      ctx.restore();
    }

    function drawRuledBg(ctx) {
      ctx.fillStyle = '#F9F6FE';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#EAE2F5';
      ctx.lineWidth = 2;
      for (var y = 64; y < H; y += 46) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
    }

    function drawPill(ctx, text, cx, cy, bg, fg, padX, h, fontSize) {
      ctx.save();
      ctx.font = '800 ' + (fontSize || 34) + 'px Poppins, sans-serif';
      var tw = ctx.measureText(text).width;
      var w = tw + (padX || 64) * 2;
      var x = cx - w / 2, y = cy - h / 2, r = h / 2;
      ctx.fillStyle = '#0B0B0F';
      rrPath(ctx, x + 7, y + 7, w, h, r); ctx.fill();
      ctx.fillStyle = bg;
      rrPath(ctx, x, y, w, h, r); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#0B0B0F'; ctx.stroke();
      ctx.fillStyle = fg || '#0B0B0F';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(text, cx, cy + 2);
      ctx.restore();
    }

    function wrapLines(ctx, text, maxW) {
      var words = String(text || '').split(' '), lines = [], cur = '';
      for (var i = 0; i < words.length; i++) {
        var test = cur ? (cur + ' ' + words[i]) : words[i];
        if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = words[i]; }
        else cur = test;
      }
      if (cur) lines.push(cur);
      return lines;
    }

    function drawCard(ctx, x, y, w, h, bg, dashed, shadow) {
      ctx.save();
      if (shadow !== false) {
        ctx.fillStyle = '#0B0B0F';
        rrPath(ctx, x + 7, y + 7, w, h, 24); ctx.fill();
      }
      ctx.fillStyle = bg || '#FFFFFF';
      rrPath(ctx, x, y, w, h, 24); ctx.fill();
      if (dashed) ctx.setLineDash([12, 8]);
      ctx.lineWidth = 3.5; ctx.strokeStyle = '#0B0B0F'; ctx.stroke();
      ctx.restore();
    }

    function drawFooter(ctx, pageNum, totalPages) {
      ctx.save();
      ctx.fillStyle = '#6B3FA0';
      ctx.font = '700 21px Quicksand, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Reglas y Políticas Oficiales · Reto Creativo Club · Página ' + pageNum + ' de ' + totalPages, W / 2, H - 56);
      var logo = document.getElementById('img-club-logo');
      if (logo && logo.complete && logo.naturalWidth) {
        var lw = 110, lh = lw * (logo.naturalHeight / logo.naturalWidth);
        ctx.drawImage(logo, W - lw - 52, H - lh - 28, lw, lh);
      }
      ctx.restore();
    }

    // --- PÁGINA 1: PORTADA ---
    var c1 = makeCanvas(), ctx1 = c1.getContext('2d');
    ctx1.fillStyle = '#F7F3FC'; ctx1.fillRect(0, 0, W, H);
    var stripeColors = ['#FFD60A', '#F0479B', '#84D7DF', '#AA57F7'];
    for (var i = 0; i < 4; i++) {
      ctx1.fillStyle = stripeColors[i];
      ctx1.fillRect(0, i * (H / 4), 48, H / 4 + 2);
    }
    drawSparkle(ctx1, 1005, 190, 56, '#FFD60A');
    drawSparkle(ctx1, 935, 345, 24, '#84D7DF');
    drawSparkle(ctx1, 1015, 1180, 34, '#AA57F7');
    drawSparkle(ctx1, 185, 1345, 42, '#F0479B');

    var logoImg = document.getElementById('img-club-logo');
    if (logoImg && logoImg.complete && logoImg.naturalWidth) {
      var lw = 450, lh = lw * (logoImg.naturalHeight / logoImg.naturalWidth);
      ctx1.drawImage(logoImg, (W - lw) / 2, 180, lw, lh);
    } else {
      drawPill(ctx1, 'RETO CREATIVO CLUB', W / 2, 340, '#FFD60A', '#0B0B0F', 54, 84, 42);
    }

    drawPill(ctx1, 'Documento oficial · Participantes', W / 2, 650, '#FFD60A', '#0B0B0F', 40, 56, 26);

    ctx1.fillStyle = '#0B0B0F';
    ctx1.textAlign = 'center';
    ctx1.font = '800 84px Poppins, sans-serif';
    ctx1.fillText('Reglas y Políticas', W / 2, 795);
    ctx1.fillText('del Club', W / 2, 890);

    ctx1.fillStyle = '#6B3FA0';
    ctx1.font = '800 32px Poppins, sans-serif';
    ctx1.fillText('Normas, materiales, reservas y reembolsos', W / 2, 975);

    drawCard(ctx1, 220, 1060, 750, 155, '#FFFFFF', false, true);
    ctx1.fillStyle = '#4A4458';
    ctx1.font = '600 24px Quicksand, sans-serif';
    ctx1.fillText('Sede activa · Fucsia Creativa', W / 2, 1112);
    ctx1.fillStyle = '#0B0B0F';
    ctx1.font = '800 31px Poppins, sans-serif';
    ctx1.fillText('Neo Café · C.C. San Ignacio (Caracas)', W / 2, 1168);

    ctx1.fillStyle = '#3A3446';
    ctx1.font = '600 23px Quicksand, sans-serif';
    ctx1.fillText('retocreativofest.com/club · @retocreativofest', W / 2, 1340);

    // --- PÁGINA 2: REGLAS GENERALES, MATERIALES Y ACCESO ---
    var c2 = makeCanvas(), ctx2 = c2.getContext('2d');
    drawRuledBg(ctx2);
    drawPill(ctx2, 'REGLAS DEL CLUB', W / 2, 118, '#FFD60A', '#0B0B0F', 58, 76, 36);

    var p2Blocks = [
      { title: '¿Qué es Reto Creativo Club?', bg: '#FFFFFF', dot: '#84D7DF', body: 'Es un encuentro recreativo y comunitario de dibujo de 2 horas semanales en grupos de 8 a 12 personas (digital o tradicional). No es un curso ni un taller académico; compartimos práctica guiada, mesa de revisión y retos contrarreloj.' },
      { title: 'Materiales (no incluidos · tu responsabilidad)', bg: '#FFF8D6', dot: '#FFD60A', body: 'El Club NO incluye ni suministra materiales. Cada participante debe llevar sus propios materiales (cuaderno o papel, acrílicos, pinceles, tableta, etc.) bajo su exclusiva responsabilidad.' },
      { title: 'Acceso, edad y acompañantes', bg: '#FFE8F3', dot: '#F0479B', body: 'Tu cupo es estrictamente personal: NO se permiten acompañantes de ningún tipo. Edad mínima: 16 años. Participantes de 16 y 17 años deben completar la autorización LOPNNA de su representante antes de asistir.' },
      { title: 'Reserva 24 h, verificación y consumo', bg: '#E8F7F9', dot: '#84D7DF', body: 'Al inscribirte, tu puesto queda apartado hasta por 24 horas mientras verificamos el pago. Si el pago no se procesó correctamente, el cupo se libera. Sesión ($15 USD) incluye $5 de consumo; Pase mensual ($30 USD en Fucsia Creativa) incluye 3 sesiones con $2,50 de consumo en cada una.' }
    ];

    var y2 = 205;
    for (var b = 0; b < p2Blocks.length; b++) {
      var blk = p2Blocks[b];
      ctx2.font = '600 25px Quicksand, sans-serif';
      var lines2 = wrapLines(ctx2, blk.body, 930);
      var ch2 = 88 + lines2.length * 36 + 26;
      drawCard(ctx2, 75, y2, W - 150, ch2, blk.bg, false, true);

      ctx2.fillStyle = blk.dot;
      ctx2.beginPath(); ctx2.arc(124, y2 + 44, 13, 0, Math.PI * 2); ctx2.fill();
      ctx2.lineWidth = 3; ctx2.strokeStyle = '#0B0B0F'; ctx2.stroke();

      ctx2.fillStyle = '#0B0B0F';
      ctx2.font = '800 28px Poppins, sans-serif';
      ctx2.textAlign = 'left';
      ctx2.fillText(blk.title, 152, y2 + 54);

      ctx2.font = '600 25px Quicksand, sans-serif';
      ctx2.fillStyle = '#25212E';
      for (var ln = 0; ln < lines2.length; ln++) {
        ctx2.fillText(lines2[ln], 112, y2 + 104 + ln * 36);
      }
      y2 += ch2 + 34;
    }
    drawFooter(ctx2, 2, 3);

    // --- PÁGINA 3: POLÍTICAS DE REEMBOLSO ESPECÍFICAS + CONVIVENCIA ---
    var c3 = makeCanvas(), ctx3 = c3.getContext('2d');
    drawRuledBg(ctx3);
    drawPill(ctx3, 'POLÍTICAS DE REEMBOLSO', W / 2, 118, '#F0479B', '#FFFFFF', 56, 76, 36);

    var p3Rules = [
      { tag: 'NO APLICA REEMBOLSO', tagBg: '#FFE0EF', body: 'Cada encuentro tiene máximo 12 cupos; al reservar ocupas un lugar que otra persona no podrá usar. No hay reembolsos por inasistencia, llegada tarde, error al elegir fecha o cancelación voluntaria.' },
      { tag: 'REEMBOLSO 100% O TRASLADO', tagBg: '#DCFCE7', body: 'Aplica únicamente si el Club o el local aliado cancelan la sesión, o si no se alcanza el quórum mínimo (8 inscritos). Podrás elegir reembolso total (vía Pago Móvil BCV o mismo método en hasta 48 h hábiles) o traslado a la próxima fecha.' },
      { tag: 'CAMBIO DE FECHA (>= 48 HORAS)', tagBg: '#E3F5F7', body: 'Si avisas por WhatsApp o correo con al menos 48 horas de anticipación, puedes solicitar 1 único traslado de fecha dentro del mismo mes (sujeto a cupo). Con menos de 48 h no hay traslados ni reembolsos.' },
      { tag: 'PASE MENSUAL Y PAGOS DUPLICADOS', tagBg: '#FFF3C4', body: 'El Pase mensual ($30 USD) no tiene reembolsos parciales por sesiones no asistidas. Si realizaste un pago duplicado o por monto erróneo antes de aprobarse, Coordinación gestiona la devolución tras validar el soporte bancario.' },
      { tag: 'MENORES (16-17) SIN LOPNNA', tagBg: '#E9DDF5', body: 'Si el representante no completa la autorización LOPNNA antes del encuentro, el menor no podrá ingresar y no aplica reembolso (podrá reprogramar una vez firmada dentro del mismo mes).' }
    ];

    var y3 = 195;
    for (var r = 0; r < p3Rules.length; r++) {
      var rl = p3Rules[r];
      ctx3.font = '600 23.5px Quicksand, sans-serif';
      var lines3 = wrapLines(ctx3, rl.body, 940);
      var ch3 = 72 + lines3.length * 34 + 22;
      drawCard(ctx3, 75, y3, W - 150, ch3, '#FFFFFF', false, true);

      ctx3.fillStyle = rl.tagBg;
      rrPath(ctx3, 102, y3 + 18, 430, 38, 19); ctx3.fill();
      ctx3.lineWidth = 2.5; ctx3.strokeStyle = '#0B0B0F'; ctx3.stroke();
      ctx3.fillStyle = '#0B0B0F';
      ctx3.font = '800 20px Poppins, sans-serif';
      ctx3.textAlign = 'center';
      ctx3.fillText(rl.tag, 317, y3 + 44);

      ctx3.textAlign = 'left';
      ctx3.font = '600 23.5px Quicksand, sans-serif';
      ctx3.fillStyle = '#25212E';
      for (var ln3 = 0; ln3 < lines3.length; ln3++) {
        ctx3.fillText(lines3[ln3], 106, y3 + 88 + ln3 * 34);
      }
      y3 += ch3 + 22;
    }

    drawCard(ctx3, 75, y3 + 8, W - 150, 184, '#FFF9DB', true, false);
    ctx3.fillStyle = '#0B0B0F';
    ctx3.font = '800 25px Poppins, sans-serif';
    ctx3.textAlign = 'left';
    ctx3.fillText('Normas de convivencia y asistencia:', 108, y3 + 52);
    ctx3.font = '600 23px Quicksand, sans-serif';
    ctx3.fillText('• Trato respetuoso, puntualidad, cero IA y cero plagio.', 108, y3 + 92);
    ctx3.fillText('• Presenta tu tarjeta QR descargada de Mi espacio de participante al llegar.', 108, y3 + 128);
    ctx3.fillText('• ¿Inconvenientes en tu sede? Repórtalo a Dirección: retocreativofest.com/club/#buzon-confidencial', 108, y3 + 164);

    drawFooter(ctx3, 3, 3);

    // Empaquetar las 3 páginas JPEG en un PDF 1.4 válido
    var canvases = [c1, c2, c3];
    var chunks = [];
    var totalBytes = 0;
    function pushAscii(str) {
      var arr = new Uint8Array(str.length);
      for (var i = 0; i < str.length; i++) arr[i] = str.charCodeAt(i) & 0xff;
      chunks.push(arr); totalBytes += arr.length;
    }
    function pushBytes(u8) { chunks.push(u8); totalBytes += u8.length; }
    function dataUrlToBytes(url) {
      var b64 = url.split(',')[1];
      var bin = atob(b64);
      var out = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }

    pushAscii('%PDF-1.4\n');
    var offsets = [0];
    offsets.push(0);
    offsets.push(0);

    var catStr = '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n';
    var pagesKids = [];
    var pageObjs = [];
    for (var p = 0; p < canvases.length; p++) {
      var imgId = 3 + p * 3;
      var contId = 4 + p * 3;
      var pageId = 5 + p * 3;
      pagesKids.push(pageId + ' 0 R');
      pageObjs.push({ imgId: imgId, contId: contId, pageId: pageId, jpg: dataUrlToBytes(canvases[p].toDataURL('image/jpeg', 0.9)) });
    }
    var pagesStr = '2 0 obj << /Type /Pages /Kids [' + pagesKids.join(' ') + '] /Count ' + canvases.length + ' >> endobj\n';

    offsets[1] = totalBytes; pushAscii(catStr);
    offsets[2] = totalBytes; pushAscii(pagesStr);

    for (var p = 0; p < pageObjs.length; p++) {
      var po = pageObjs[p];
      offsets[po.imgId] = totalBytes;
      pushAscii(po.imgId + ' 0 obj << /Type /XObject /Subtype /Image /Width ' + W + ' /Height ' + H + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + po.jpg.length + ' >>\nstream\n');
      pushBytes(po.jpg);
      pushAscii('\nendstream\nendobj\n');

      var streamCmd = 'q 595 0 0 842 0 0 cm /Im1 Do Q';
      offsets[po.contId] = totalBytes;
      pushAscii(po.contId + ' 0 obj << /Length ' + streamCmd.length + ' >>\nstream\n' + streamCmd + '\nendstream\nendobj\n');

      offsets[po.pageId] = totalBytes;
      pushAscii(po.pageId + ' 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents ' + po.contId + ' 0 R /Resources << /XObject << /Im1 ' + po.imgId + ' 0 R >> >> >> endobj\n');
    }

    var xrefStart = totalBytes;
    var maxObj = 2 + pageObjs.length * 3;
    pushAscii('xref\n0 ' + (maxObj + 1) + '\n0000000000 65535 f \n');
    for (var k = 1; k <= maxObj; k++) {
      pushAscii(String(offsets[k]).padStart(10, '0') + ' 00000 n \n');
    }
    pushAscii('trailer << /Size ' + (maxObj + 1) + ' /Root 1 0 R >>\nstartxref\n' + xrefStart + '\n%%EOF');

    var outPdf = new Uint8Array(totalBytes);
    var pos = 0;
    for (var c = 0; c < chunks.length; c++) {
      outPdf.set(chunks[c], pos);
      pos += chunks[c].length;
    }
    var blob = new Blob([outPdf], { type: 'application/pdf' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'Reglas-y-Politicas-Reto-Creativo-Club.pdf';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }

  var btnDlRules = document.getElementById('btn-dl-rules-pdf');
  if (btnDlRules) btnDlRules.addEventListener('click', downloadClubRulesPdf);

  // Parallax suave GPU en la portada del Club (estilo Polar "El programa")
  (function wireClubParallax() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var hero = document.querySelector('.hero-foto');
    var img = hero && hero.querySelector('.hero-bg');
    if (!hero || !img) return;
    function update() {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      var r = hero.getBoundingClientRect();
      var raw = ((vh / 2) - (r.top + r.height / 2)) * 0.42;
      var max = r.height * 0.24;
      var y = Math.max(-max, Math.min(max, raw));
      img.style.transform = 'translate3d(0, ' + y.toFixed(1) + 'px, 0)';
    }
    window.addEventListener('scroll', update, { passive: true });
    document.addEventListener('scroll', update, { passive: true, capture: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  })();
})();