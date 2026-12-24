(function () {
  var btnPortalRules = document.getElementById('btn-portal-rules-pdf');
  if (btnPortalRules) {
    btnPortalRules.addEventListener('click', function () {
      var orig = document.getElementById('btn-dl-rules-pdf');
      if (orig) orig.click();
    });
  }
  var pill = document.getElementById('p-status-pill');
  var guiaBtn = document.getElementById('btn-dl-guia');
  if (pill && guiaBtn && typeof MutationObserver !== 'undefined') {
    var syncGuiaText = function () {
      var isVerif = /verificado/i.test(pill.textContent || '');
      var disabled = guiaBtn.getAttribute('aria-disabled') === 'true';
      var targetTxt = 'Pago verificado · Guía en preparación';
      if (isVerif && disabled && guiaBtn.textContent !== targetTxt) {
        guiaBtn.textContent = targetTxt;
      }
    };
    new MutationObserver(syncGuiaText).observe(pill, { childList: true, characterData: true, subtree: true });
    new MutationObserver(syncGuiaText).observe(guiaBtn, { childList: true, attributes: true });
    syncGuiaText();
  }

  // Calendario oficial 2027 del Club (30 encuentros regulares + 9 de integración; junio y diciembre RCF)
  var MES_2027 = ['', 'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  var CLUB_2027 = {
    1: { t: 'Acrílicos y color expresivo', m: ['Cartulina gruesa o papel para acrílico', '3 colores primarios, blanco y negro', '1 pincel plano mediano', 'Vaso de agua y trapo'], s: ['Mezclas limpias y transiciones de tono', 'Temperatura y complementarios', 'Color expresivo: emoción y pincelada'] },
    2: { t: 'Collage y composición', m: ['Cartulina gruesa o papel para acrílico', 'Revistas y papeles de colores o texturas', 'Tijeras y pega en barra', 'Colores'], s: ['Equilibrio visual en tríptico', 'Jerarquía visual para portada', 'Diseño de 3 arcanos mayores (tarot simbólico)', 'Portada de tu revista o libro biográfico'] },
    3: { t: 'Lettering y tipografía ilustrada', m: ['Hoja cuadriculada o con pautas', 'Lápiz y regla', 'Marcador punta cónica o pincel', 'Marcador fino negro'], s: ['Estructura y esqueleto en líneas guía', 'Engrosamiento, remates y sombra a 45°', 'Integración de letra e ícono', 'Tu propia marca o firma ilustrada'] },
    4: { t: 'Tinta y línea gestual', m: ['Hoja cuadriculada o con pautas', 'Lápiz y regla', 'Marcador punta cónica o pincel', 'Marcador fino negro'], s: ['Control del trazo y tres versiones de línea', 'Velocidad y ritmo en trazo continuo', 'Tramas paralelas y cruzadas para volumen', 'Lámina doble de tu objeto personal significativo'] },
    5: { t: 'Puntillismo y ritmo visual', m: ['Hoja blanca media carta', 'Marcador fino negro (0,3 a 0,5 mm)', 'Lápiz HB para boceto suave'], s: ['Escala tonal de 5 cuadros con puntos', 'Degradado de puntos de claro a oscuro', 'Ritmos y patrones con puntos', 'Pieza natural o botánica compleja sin contornos'] },
    7: { t: 'Acuarela y control del agua', m: ['Papel de acuarela (mínimo 200 g)', 'Pastillas o tubos básicos', 'Pincel redondo mediano', '2 vasos de agua y servilleta'], s: ['Las 4 técnicas base y forma botánica', 'Control de humedad y fusión cromática', 'Veladuras y capas sobre seco', 'Ilustración principal integrando las técnicas del mes'] },
    8: { t: 'Anatomía expresiva y proporción estilizada', m: ['Hojas blancas', 'Lápiz rojo/azul de boceto', 'Grafito 2B'], s: ['Maniquí de cajas, cilindros y línea de acción', 'Línea de acción y equilibrio en poses dinámicas', 'Expresión corporal y lenguaje de la postura', 'Personaje original con postura y emoción clara'] },
    9: { t: 'Luz, sombra y claroscuro', m: ['Papel de tono medio (gris o kraft)', 'Papel blanco', 'Lápiz 4B/6B o carboncillo', 'Lápiz blanco o borrador moldeable'], s: ['Mapeo de 3 valores tonales en sólidos', 'Caída de la luz alrededor de un foco', 'Luz lateral, sombra propia y sombra proyectada', 'Escena íntima con iluminación lateral o focalizada'] },
    10: { t: 'Narrativa visual, monstruos y fantasía', m: ['Hojas blancas', 'Lápiz y estilógrafo', 'Marcadores de valores grises/negros'], s: ['Texturas orgánicas e hibridación animal', 'Diseño de objetos y reliquias fantásticas', 'Entornos y espacios fantásticos en miniatura', 'Página de guía ilustrada: criatura, reliquia y hábitat'] },
    11: { t: 'Creación de portafolios y marketing', m: ['Selecciones impresas o digitales en tablet/laptop', 'Hojas de boceto', 'Bolígrafo o marcador para notas rápidas'], s: ['Síntesis de identidad y propuesta de valor', 'Curaduría y ficha de 3 piezas del año', 'Estructura de presentación para clientes o redes', 'Mini-portafolio de presentación frente al grupo'] }
  };
  var FEST_TXT = 'Fecha tentativa para el Reto Creativo Fest';

  var chipsWrap = document.getElementById('chips');
  if (chipsWrap) {
    var ch6 = chipsWrap.querySelector('.mchip[data-m="6"]');
    var ch7 = chipsWrap.querySelector('.mchip[data-m="7"]');
    if (ch6) {
      ch6.classList.add('off');
      ch6.innerHTML = '<b>Jun</b><span>' + FEST_TXT + '</span>';
    }
    if (ch7) {
      ch7.classList.remove('off');
      ch7.innerHTML = '<b>Jul</b><span>Acuarela y control del agua</span>';
    }
  }

  var fEsp = document.getElementById('f-esp');
  if (fEsp) {
    fEsp.innerHTML = 'La semana 4 es un <b>encuentro de integración y presentación</b> para cerrar el tema del mes en comunidad.';
  }

  function pintar2027(y, m) {
    if (y < 2027) { y = 2027; m = 1; }
    var d = CLUB_2027[m];
    var elMes = document.getElementById('f-mes');
    var elTema = document.getElementById('f-tema');
    var elMat = document.getElementById('f-mat');
    var elFechas = document.getElementById('f-fechas');
    if (!elMes || !elTema || !elMat || !elFechas) return;
    elMes.textContent = MES_2027[m] + ' ' + y;
    if (!d) {
      var sig = m === 6 ? 7 : 1, sy = m === 12 ? y + 1 : y;
      elTema.textContent = FEST_TXT;
      elMat.innerHTML = '<li>Este mes no hay encuentros del Club</li>';
      elFechas.innerHTML = '<li>Próximo tema: ' + MES_2027[sig] + ' ' + sy + '</li><li>' + CLUB_2027[sig].t + '</li>';
      if (fEsp) fEsp.hidden = true;
    } else {
      elTema.textContent = d.t;
      elMat.innerHTML = d.m.map(function (x) { return '<li>' + x + '</li>'; }).join('');
      elFechas.innerHTML = d.s.map(function (x, i) {
        return '<li>Semana ' + (i + 1) + ': ' + x + (i === 3 ? ' <span class="esp">integración</span>' : '') + '</li>';
      }).join('');
      if (fEsp) fEsp.hidden = d.s.length < 4;
    }
    document.querySelectorAll('#chips .mchip').forEach(function (ch) {
      ch.classList.toggle('now', +ch.dataset.m === m);
    });
  }

  function hoyCaracas() {
    try {
      var p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Caracas', year: 'numeric', month: '2-digit' }).formatToParts(new Date());
      return { y: +p.find(function (x) { return x.type === 'year'; }).value, m: +p.find(function (x) { return x.type === 'month'; }).value };
    } catch (e) {
      var now = new Date();
      return { y: now.getFullYear(), m: now.getMonth() + 1 };
    }
  }

  var h = hoyCaracas();
  pintar2027(h.y, h.m);
  if (chipsWrap) {
    chipsWrap.querySelectorAll('.mchip').forEach(function (ch) {
      ch.style.cursor = 'pointer';
      ch.addEventListener('click', function () {
        pintar2027(Math.max(2027, h.y), +ch.dataset.m);
      });
    });
  }
})();


// === Portal de estatus de postulación de embajadores ===
(function () {
  var DEFAULT_EMB_API_URL = 'https://script.google.com/macros/s/AKfycbx_1Ah0WNB7rfxPBviEIbVM1G2Bsfi9GxGg9G7UbpGfTBqhA2aA3iqQDWFxMM-e-uAW/exec';
  var AMB_APP_URL = 'https://retocreativofest.github.io/rcc-embajadores/';
  var qp = new URLSearchParams(location.search).get('emb_api');
  if (qp) {
    try { localStorage.setItem('rcc_emb_api_url', qp.trim()); } catch (e) {}
  }
  function getEmbApiUrl() {
    var saved = '';
    try { saved = localStorage.getItem('rcc_emb_api_url') || ''; } catch (e) {}
    return (DEFAULT_EMB_API_URL || saved).trim();
  }

  var STAGES = [
    {
      key: 'En revisión',
      pillClass: 's1',
      desc: '¡Recibimos tu postulación! Nuestro equipo está revisando tu CV, tu portafolio y el local que propusiste para tu ciudad.',
      unlocked: false
    },
    {
      key: 'Entrevista inicial',
      pillClass: 's2',
      desc: '¡Tu perfil avanzó! El siguiente paso es una entrevista online breve para conocernos y hablar de los valores de la comunidad.',
      unlocked: false
    },
    {
      key: '1era capacitación',
      pillClass: 's3',
      desc: '¡Ya estás en formación! En esta 1era capacitación revisamos valores, reglas y cómo llenar tu club (captación y patrocinios).',
      unlocked: false
    },
    {
      key: '2da capacitación',
      pillClass: 's4',
      desc: '¡Último paso de formación! En esta 2da capacitación vemos cómo dar tu primer encuentro y el uso de la APP para embajadores.',
      unlocked: true
    },
    {
      key: 'Verificado',
      pillClass: 's5',
      desc: '¡Eres oficialmente Embajador del Club! Tu sede y tu perfil están verificados. Gestiona tus encuentros y escanea los QR desde la app.',
      unlocked: true
    }
  ];

  function stageIndexFor(raw) {
    var s = String(raw || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (s.indexOf('verificad') !== -1) return 4;
    if (s.indexOf('2da') !== -1 || s.indexOf('segunda') !== -1) return 3;
    if (s.indexOf('1era') !== -1 || s.indexOf('primera') !== -1) return 2;
    if (s.indexOf('entrevista') !== -1) return 1;
    return 0;
  }

  var btnToggle = document.getElementById('btn-toggle-emb-portal');
  var btnClose = document.getElementById('btn-close-emb-portal');
  var portal = document.getElementById('portal-embajador');
  var form = document.getElementById('emb-lookup-form');
  var emailInput = document.getElementById('emb-email');
  var submitBtn = document.getElementById('emb-lookup-btn');
  var msgBox = document.getElementById('emb-status-msg');
  var resultBox = document.getElementById('emb-status-result');

  if (!portal || !form) return;

  function setPortalOpen(open) {
    portal.hidden = !open;
    if (btnToggle) btnToggle.setAttribute('aria-expanded', String(open));
    if (open) {
      portal.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (emailInput) setTimeout(function () { emailInput.focus(); }, 250);
    }
  }

  if (btnToggle) {
    btnToggle.addEventListener('click', function () {
      setPortalOpen(portal.hidden);
    });
  }
  if (btnClose) {
    btnClose.addEventListener('click', function () { setPortalOpen(false); });
  }

  if (location.hash === '#estatus-embajador') {
    setPortalOpen(true);
  }

  function renderResult(data) {
    var idx = stageIndexFor(data.estatus);
    var st = STAGES[idx];

    document.getElementById('emb-res-name').textContent = data.nombre || 'Postulante';
    var placeParts = [];
    if (data.estado) placeParts.push(data.estado);
    if (data.local) placeParts.push('Local propuesto: ' + data.local);
    document.getElementById('emb-res-place').textContent = placeParts.join(' · ') || 'Reto Creativo Club';

    var pill = document.getElementById('emb-res-pill');
    pill.className = 'amb-status-pill ' + st.pillClass;
    pill.textContent = idx === 4 ? '★ Verificado' : st.key;

    var stepper = document.getElementById('emb-stepper');
    stepper.innerHTML = '';
    STAGES.forEach(function (item, i) {
      var step = document.createElement('div');
      step.className = 'amb-step ' + (i < idx ? 'done' : (i === idx ? 'active' : ''));
      step.setAttribute('role', 'listitem');
      var dot = document.createElement('span');
      dot.className = 'amb-step-dot';
      dot.textContent = i < idx ? '✓' : (i === 4 ? '★' : String(i + 1));
      var title = document.createElement('span');
      title.className = 'amb-step-title';
      title.textContent = item.key;
      step.appendChild(dot);
      step.appendChild(title);
      stepper.appendChild(step);
    });

    document.getElementById('emb-step-desc').textContent = st.desc;

    var noteEl = document.getElementById('emb-sheet-note');
    var cleanNote = String(data.nota || '').trim();
    if (cleanNote) {
      noteEl.textContent = cleanNote;
      noteEl.hidden = false;
    } else {
      noteEl.hidden = true;
    }

    var appCard = document.getElementById('emb-app-card');
    var isUnlocked = Boolean(data.unlocked) || st.unlocked;
    var appHref = String(data.appUrl || AMB_APP_URL);
    if (isUnlocked) {
      appCard.className = 'amb-app-card unlocked';
      appCard.innerHTML =
        '<span class="amb-unlock-pill">📲 Desbloqueada · ' + st.key + '</span>' +
        '<h4>App de Embajadores lista para descargar</h4>' +
        '<p>Ya puedes instalarla en tu teléfono para practicar el escaneo QR y gestionar los encuentros de tu club.</p>' +
        '<a class="btn b-ink" href="' + appHref.replace(/"/g, '&quot;') + '" target="_blank" rel="noopener" style="width:100%;font-size:15px;min-height:46px;padding:10px 16px;">📲 Abrir / Descargar App</a>' +
        '<div class="amb-app-steps"><b>Android (Chrome):</b> abre el enlace → menú <b>⋮</b> → <b>Instalar app</b>.<br><b>iPhone (Safari):</b> abre el enlace → <b>Compartir</b> → <b>Añadir a pantalla de inicio</b>.</div>';
    } else {
      appCard.className = 'amb-app-card locked';
      appCard.innerHTML =
        '<span class="amb-lock-pill">🔒 App bloqueada por etapa</span>' +
        '<h4>App de Embajadores</h4>' +
        '<p>El botón de descarga se desbloqueará automáticamente aquí cuando tu estatus avance a <b>2da capacitación</b>.</p>' +
        '<div class="amb-app-steps" style="background:#FAF8FC;border-style:dashed;">Etapa actual: <b>' + st.key + '</b> · Te faltan <b>' + (3 - idx) + '</b> paso(s) para habilitar la descarga.</div>';
    }

    resultBox.hidden = false;
    msgBox.hidden = true;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = String((emailInput && emailInput.value) || '').trim().toLowerCase();
    if (!email || email.indexOf('@') === -1) {
      resultBox.hidden = true;
      msgBox.hidden = false;
      msgBox.textContent = 'Escribe un correo electrónico válido para consultar tu postulación.';
      return;
    }

    var apiUrl = getEmbApiUrl();
    if (!apiUrl) {
      resultBox.hidden = true;
      msgBox.hidden = false;
      msgBox.textContent = 'El buscador está casi listo: falta activar el enlace de consulta de Google Sheets. Mientras tanto, revisa tu correo para novedades de tu postulación.';
      return;
    }

    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Buscando...'; }
    resultBox.hidden = true;
    msgBox.hidden = false;
    msgBox.textContent = 'Consultando el estatus de tu postulación...';

    var sep = apiUrl.indexOf('?') !== -1 ? '&' : '?';
    fetch(apiUrl + sep + 'action=consultar_postulacion&email=' + encodeURIComponent(email), {
      method: 'GET',
      credentials: 'omit',
      redirect: 'follow'
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (!data || !data.ok) {
          msgBox.textContent = (data && data.error) ? data.error : 'No pudimos consultar tu postulación en este momento. Intenta de nuevo en unos minutos.';
          return;
        }
        if (!data.found) {
          msgBox.textContent = 'No encontramos una postulación registrada con ese correo. Verifica que esté escrito igual que en el formulario.';
          return;
        }
        renderResult(data);
      })
      .catch(function () {
        msgBox.textContent = 'No se pudo conectar con el servidor de consulta. Revisa tu conexión e intenta de nuevo.';
      })
      .finally(function () {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Consultar estatus'; }
      });
  });
})();
