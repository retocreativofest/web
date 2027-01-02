/* Panel de Guardianes del arte · #RetoMenteMilenial (opción A)
   Moderación en lote sin correos: marca motivos con 1 toque, retira hasta 10 por tanda,
   guarda el aviso dentro de la app, envía push FCM (si aplica) y gestiona revisiones de 7 días. */

const API = 'https://script.google.com/macros/s/AKfycbz7iiWdZ0010hK6RzA7ue_bhtcc1WKcoP6n_zEM4pW_QX4Itfimn_A1wtxXtmu3VLVK/exec';
const CHUNK_SIZE = 10;

const CHIPS_RAPIDOS = [
  ['No corresponde al reto', 'No corresponde al reto de la semana'],
  ['Fan art', 'Fan art'],
  ['IA', 'Hecho con inteligencia artificial'],
  ['Calco / copia', 'Calco o copia de otra obra']
];
const MOTIVOS_DEFAULT = [
  'Hecho con inteligencia artificial',
  'Calco o copia de otra obra',
  'Fan art',
  'Obra presentada en una edición o reto anterior',
  'Más de una cuenta o más de una participación',
  'No corresponde al reto de la semana',
  'Contenido inapropiado',
  'Otro (explicado en el detalle)'
];
const PRESETS_DETALLE = [
  ['Personaje ajeno (fan art)', 'Además, el personaje no es tuyo (fan art): en el reto solo se aceptan personajes y diseños propios.'],
  ['Subió la Chispa del día', 'Subiste la imagen de la Chispa del día; en el reto va un dibujo hecho para el tema de la semana.'],
  ['Más de un dibujo en la foto', 'Además, publicaste más de un dibujo en una sola participación: va uno solo.']
];

const VERSION_PANEL = 'v5 · 1 ene';

const ERRORES = {
  red: 'No hay conexión. Revisa tu internet e intenta otra vez.',
  lento: 'El servidor está tardando demasiado. Intenta en unos segundos.',
  ocupado: 'Hay otra operación en curso. Espera unos segundos.',
  servidor: 'Algo falló del servidor. Intenta otra vez.',
  google: 'Google no confirmó tu cuenta en esta app. Prueba «Entrar con código a mi correo» abajo.',
  google_lento: 'Google tardó demasiado en responder en la app instalada. Usa «Entrar con código a mi correo» abajo (funciona directo aquí).',
  correo: 'Escribe un correo válido.',
  codigo: 'Ese código no coincide. Revisa los 6 números e intenta otra vez.',
  vencido: 'El código venció o tuvo demasiados intentos. Pide uno nuevo.',
  espera: 'Pediste varios códigos seguidos. Espera unos minutos e intenta de nuevo.',
  no_guardian: 'Ese correo no está en la pestaña «guardianes». Entra con tu correo autorizado.',
  guard_sesion: 'Tu sesión de Guardián venció. Entra de nuevo.'
};

const $root = document.getElementById('root');
const $toast = document.getElementById('toast');

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const sinViuda = t => {
  const p = String(t).trim().split(' ');
  return p.length > 2 ? p.slice(0, -1).join(' ') + '\u00a0' + p[p.length - 1] : String(t);
};

function leerGuardStorage(k) {
  try { const v = localStorage.getItem(k); if (v) return v; } catch (e) {}
  try { const v = sessionStorage.getItem(k); if (v) return v; } catch (e) {}
  return '';
}

function appSesionGuardada() {
  try {
    const raw = localStorage.getItem('rcf.sesion');
    if (!raw) return '';
    const v = JSON.parse(raw);
    return typeof v === 'string' && v.length >= 40 ? v : '';
  } catch (e) { return ''; }
}

const S = {
  token: leerGuardStorage('rcf.guard.token'),
  correo: leerGuardStorage('rcf.guard.correo'),
  motivos: MOTIVOS_DEFAULT.slice(),
  data: null,
  tab: 'publicados',
  busqueda: '',
  selTemp: '',
  selSem: '',
  marcas: {},      // fila -> { motivos: Set<string>, detalle: string }
  abiertos: {},    // fila -> true si está abierto "+ Más motivos / detalle"
  revEdit: {},     // fila -> true si se reabrió una revisión para cambiar decisión
  loginModo: '',   // '' | 'correo' | 'codigo'
  loginCorreo: leerGuardStorage('rcf.guard.ultimo'),
  cargando: false
};

let toastT;
function toast(msg, ms) {
  $toast.textContent = msg;
  $toast.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(() => { $toast.hidden = true; }, ms || 3800);
}

function guardarSesion(token, correo) {
  S.token = token || '';
  S.correo = correo || '';
  try {
    if (S.token) {
      localStorage.setItem('rcf.guard.token', S.token);
      localStorage.setItem('rcf.guard.correo', S.correo);
      if (S.correo) localStorage.setItem('rcf.guard.ultimo', S.correo);
      sessionStorage.setItem('rcf.guard.token', S.token);
      sessionStorage.setItem('rcf.guard.correo', S.correo);
    } else {
      localStorage.removeItem('rcf.guard.token');
      localStorage.removeItem('rcf.guard.correo');
      sessionStorage.removeItem('rcf.guard.token');
      sessionStorage.removeItem('rcf.guard.correo');
    }
  } catch (e) {}
}

async function api(accion, datos, ms) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms || 30000);
  try {
    const r = await fetch(API, {
      method: 'POST',
      credentials: 'omit',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(Object.assign({ accion }, datos || {})),
      signal: ctl.signal
    });
    const txt = await r.text();
    try {
      const j = JSON.parse(txt);
      if (j && typeof j === 'object') return j;
    } catch (e) {}
    return { ok: false, error: r.status === 429 || r.status === 503 ? 'ocupado' : 'servidor' };
  } catch (e) {
    return { ok: false, error: ctl.signal.aborted ? 'lento' : 'red' };
  } finally {
    clearTimeout(t);
  }
}

function abrirModal(html, alMontar, sinCerrar) {
  const velo = document.createElement('div');
  velo.className = 'velo';
  velo.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}${sinCerrar ? '' : '<button type="button" class="enlace" data-cerrar>Cerrar</button>'}</div>`;
  const cerrar = () => velo.remove();
  velo.addEventListener('click', e => {
    if (!sinCerrar && (e.target === velo || e.target.hasAttribute('data-cerrar'))) cerrar();
  });
  document.addEventListener('keydown', function onKey(e) {
    if (e.key === 'Escape' && !sinCerrar) { cerrar(); document.removeEventListener('keydown', onKey); }
  });
  document.body.appendChild(velo);
  if (alMontar) alMontar(velo, cerrar);
  return { velo, cerrar };
}

let installPrompt = null;
const enApp = () => (window.matchMedia && matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches) || navigator.standalone === true;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; });
if ('serviceWorker' in navigator) {
  const habiaSw = !!navigator.serviceWorker.controller;
  let recargandoSw = false;
  navigator.serviceWorker.register('./sw.js', { scope: './' }).then(reg => {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') reg.update().catch(() => {});
    });
  }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!habiaSw || recargandoSw) return;
    if (!document.querySelector('.velo')) { recargandoSw = true; location.reload(); }
  });
}

let googleFn = null;
let googleModProm = null;
function precargarGoogle() {
  if (googleFn || googleModProm) return;
  googleModProm = import('../app/google.js?v=2').then(m => { googleFn = m.googleIdToken; return m; }).catch(() => { googleModProm = null; });
}

async function instalarPwa() {
  if (installPrompt) {
    try {
      installPrompt.prompt();
      await installPrompt.userChoice;
      installPrompt = null;
      return;
    } catch (e) {}
  }
  toast('En iPhone: toca Compartir y elige «Agregar a inicio». En Android: toca el menú ⋮ de Chrome y «Agregar a pantalla de inicio».', 6500);
}

function renderLogin(errorMsg) {
  precargarGoogle();
  const sesApp = appSesionGuardada();
  const mostrarCodigo = S.loginModo === 'codigo';
  const mostrarCorreo = S.loginModo === 'correo' || (!S.loginModo && enApp());
  $root.innerHTML = `
    <main class="login-card">
      <img class="login-ico" src="img/icon-192.png" alt="Guardianes del arte" width="84" height="84">
      <span class="pill morado">Equipo · Moderación</span>
      <h1>${sinViuda('Panel de Guardianes del arte')}</h1>
      <p>${sinViuda('Revisa los dibujos de la semana, marca los motivos con un toque y retira en lote sin gastar correos.')}</p>
      ${errorMsg ? `<div class="error" role="alert">${esc(errorMsg)}</div>` : ''}
      ${sesApp ? `<button type="button" class="btn turquesa login-google" id="btn-ses-app">Entrar con tu sesión de la app</button>` : ''}
      ${mostrarCodigo ? `
        <form class="login-form" id="f-cod">
          <p>${sinViuda('Enviamos un código de 6 dígitos a ' + S.loginCorreo + '. Escríbelo aquí:')}</p>
          <input type="text" class="login-inp login-cod" id="inp-cod" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" required>
          <button type="submit" class="btn amarillo login-google" id="btn-cod-ok">Entrar</button>
          <button type="button" class="enlace" id="btn-cod-otro">Cambiar correo</button>
        </form>` : `
        ${mostrarCorreo ? `
          <form class="login-form" id="f-correo">
            <input type="email" class="login-inp" id="inp-correo" autocomplete="email" placeholder="tu-correo@gmail.com" value="${esc(S.loginCorreo)}" required>
            <button type="submit" class="btn amarillo login-google" id="btn-pedir-cod">Enviar código a mi correo</button>
          </form>
          <div class="login-sep">o si prefieres</div>
          <button type="button" class="btn blanco login-google" id="btn-google">Entrar con Google</button>` : `
          <button type="button" class="btn amarillo login-google" id="btn-google">Entrar con Google</button>
          <button type="button" class="enlace" id="btn-ir-correo">¿Google se queda cargando? Entra con código a tu correo</button>`}
      `}
      ${enApp() ? '' : '<button type="button" class="enlace" id="btn-instalar">📲 Agregar a pantalla de inicio</button>'}
      <div class="nota-box">${sinViuda('Solo pueden entrar los correos autorizados en la pestaña «guardianes». La sesión queda guardada 14 días.')}</div>
      <span class="ver-pie">Panel ${VERSION_PANEL}</span>
    </main>`;

  const btnInst = $root.querySelector('#btn-instalar');
  if (btnInst) btnInst.addEventListener('click', instalarPwa);

  const btnSes = $root.querySelector('#btn-ses-app');
  if (btnSes) btnSes.addEventListener('click', async () => {
    btnSes.disabled = true; btnSes.textContent = 'Verificando sesión…';
    const r = await api('guard_entrar', { sesion: sesApp });
    if (!r.ok) return renderLogin(ERRORES[r.error] || ERRORES.servidor);
    guardarSesion(r.token, r.correo);
    if (Array.isArray(r.motivos) && r.motivos.length) S.motivos = r.motivos;
    await cargarSubidas();
  });

  const btnIrCorreo = $root.querySelector('#btn-ir-correo');
  if (btnIrCorreo) btnIrCorreo.addEventListener('click', () => { S.loginModo = 'correo'; renderLogin(''); });

  const fCorreo = $root.querySelector('#f-correo');
  if (fCorreo) fCorreo.addEventListener('submit', async ev => {
    ev.preventDefault();
    const inp = $root.querySelector('#inp-correo');
    const b = $root.querySelector('#btn-pedir-cod');
    const correo = String(inp ? inp.value : '').trim().toLowerCase();
    if (!correo || correo.indexOf('@') < 1) return renderLogin(ERRORES.correo);
    S.loginCorreo = correo;
    try { localStorage.setItem('rcf.guard.ultimo', correo); } catch (e) {}
    b.disabled = true; b.textContent = 'Enviando código…';
    const r = await api('guard_entrar', { pedirCodigo: true, correo });
    if (!r.ok) return renderLogin(ERRORES[r.error] || ERRORES.servidor);
    S.loginModo = 'codigo';
    renderLogin('');
    const ic = $root.querySelector('#inp-cod');
    if (ic) ic.focus();
  });

  const fCod = $root.querySelector('#f-cod');
  if (fCod) fCod.addEventListener('submit', async ev => {
    ev.preventDefault();
    const inp = $root.querySelector('#inp-cod');
    const b = $root.querySelector('#btn-cod-ok');
    const codigo = String(inp ? inp.value : '').replace(/\D/g, '');
    if (codigo.length !== 6) return renderLogin(ERRORES.codigo);
    b.disabled = true; b.textContent = 'Verificando…';
    const r = await api('guard_entrar', { correo: S.loginCorreo, codigo });
    if (!r.ok) return renderLogin(ERRORES[r.error] || ERRORES.servidor);
    S.loginModo = '';
    guardarSesion(r.token, r.correo);
    if (Array.isArray(r.motivos) && r.motivos.length) S.motivos = r.motivos;
    await cargarSubidas();
  });
  const btnOtro = $root.querySelector('#btn-cod-otro');
  if (btnOtro) btnOtro.addEventListener('click', () => { S.loginModo = 'correo'; renderLogin(''); });

  const btnG = $root.querySelector('#btn-google');
  if (btnG) btnG.addEventListener('click', async ev => {
    const b = ev.currentTarget;
    b.disabled = true;
    b.textContent = 'Abriendo Google…';
    let timer = null;
    try {
      const fn = googleFn || (await (googleModProm || import('../app/google.js?v=2'))).googleIdToken;
      const g = await Promise.race([
        fn(),
        new Promise((_, rej) => { timer = setTimeout(() => rej({ code: 'rcf/google-timeout' }), 20000); })
      ]);
      clearTimeout(timer);
      b.textContent = 'Verificando acceso…';
      const r = await api('guard_entrar', { idToken: g.idToken });
      if (!r.ok) return renderLogin(ERRORES[r.error] || ERRORES.servidor);
      guardarSesion(r.token, r.correo);
      if (Array.isArray(r.motivos) && r.motivos.length) S.motivos = r.motivos;
      await cargarSubidas();
    } catch (e) {
      clearTimeout(timer);
      if (e && (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request')) return renderLogin('');
      S.loginModo = 'correo';
      renderLogin(e && e.code === 'rcf/google-timeout' ? ERRORES.google_lento : ERRORES.google);
    }
  });
}

async function cargarSubidas(temp, sem) {
  S.cargando = true;
  if (temp !== undefined) S.selTemp = temp;
  if (sem !== undefined) S.selSem = sem;
  renderCargando();
  const r = await api('guard_subidas', { token: S.token, temporada: S.selTemp, semana: S.selSem });
  S.cargando = false;
  if (!r.ok) {
    if (r.error === 'guard_sesion') {
      guardarSesion('', '');
      return renderLogin(ERRORES.guard_sesion);
    }
    return renderError(ERRORES[r.error] || ERRORES.servidor);
  }
  S.data = r;
  if (Array.isArray(r.motivos) && r.motivos.length) S.motivos = r.motivos;
  if (r.seleccionada) {
    S.selTemp = r.seleccionada.temporada || '';
    S.selSem = r.seleccionada.semana || '';
  }
  // Limpiar marcas que ya no están publicadas
  const pubSet = new Set((r.items || []).filter(x => x.estado === 'publicado').map(x => String(x.fila)));
  Object.keys(S.marcas).forEach(k => { if (!pubSet.has(k)) delete S.marcas[k]; });
  renderPanel();
}

function renderCargando() {
  $root.innerHTML = `<div class="cargando" role="status"><span class="spin" aria-hidden="true"></span>Cargando dibujos de la semana…</div>`;
}

function renderError(msg) {
  $root.innerHTML = `
    <main class="login-card">
      <h1>${sinViuda('No se pudo cargar')}</h1>
      <div class="error" role="alert">${esc(msg)}</div>
      <button type="button" class="btn amarillo" id="btn-retry">Intentar otra vez</button>
      <button type="button" class="enlace" id="btn-salir">Salir</button>
    </main>`;
  $root.querySelector('#btn-retry').addEventListener('click', () => cargarSubidas(S.selTemp, S.selSem));
  $root.querySelector('#btn-salir').addEventListener('click', () => { guardarSesion('', ''); renderLogin(''); });
}

function alternarMotivo(fila, motivo) {
  const k = String(fila);
  const actual = S.marcas[k] || { motivos: new Set(), detalle: '' };
  if (actual.motivos.has(motivo)) actual.motivos.delete(motivo);
  else actual.motivos.add(motivo);
  if (actual.motivos.size === 0 && !actual.detalle.trim()) delete S.marcas[k];
  else S.marcas[k] = actual;
  renderPanel();
}

function totalMarcados() {
  return Object.keys(S.marcas).filter(k => S.marcas[k] && S.marcas[k].motivos.size > 0).length;
}

function renderPanel() {
  const d = S.data || { seleccionada: {}, semanas: [], items: [], revisiones: [] };
  const sel = d.seleccionada || {};
  const items = d.items || [];
  const revs = d.revisiones || [];
  const revPend = revs.filter(r => /^pendiente$/i.test(r.estado)).length;
  const publicados = items.filter(x => x.estado === 'publicado');
  const retirados = items.filter(x => x.estado === 'retirado');
  const nMarcados = totalMarcados();

  const q = S.busqueda.trim().toLowerCase().replace(/^@+/, '');
  const coincideQ = x => !q || String(x.usuario || '').toLowerCase().includes(q) || String(x.descripcion || '').toLowerCase().includes(q);

  let visibles = [];
  if (S.tab === 'publicados') visibles = publicados.filter(coincideQ);
  else if (S.tab === 'marcados') visibles = publicados.filter(x => S.marcas[x.fila] && S.marcas[x.fila].motivos.size > 0 && coincideQ(x));
  else if (S.tab === 'retirados') visibles = retirados.filter(coincideQ);

  const labelSem = s => {
    const base = s.temporada === 'Calentamiento' ? `Calentamiento · Reto ${s.semana}` : `${s.temporada} · Semana ${s.semana}`;
    return `${base}${s.abierta ? ' (abierto)' : ''} — ${s.publicados} pub / ${s.retirados} ret`;
  };
  const selVal = `${sel.temporada}|${sel.semana}`;
  const opciones = (d.semanas || []).map(s => {
    const val = `${s.temporada}|${s.semana}`;
    return `<option value="${esc(val)}"${val === selVal ? ' selected' : ''}>${esc(labelSem(s))}</option>`;
  }).join('');

  const etSel = sel.temporada === 'Calentamiento' ? `Reto de calentamiento ${sel.semana}` : `${sel.temporada || ''} · Semana ${sel.semana || ''}`;

  let cuerpo = '';
  if (S.tab === 'revisiones') {
    const revVis = revs.filter(r => !q || String(r.usuario || '').toLowerCase().includes(q) || String(r.revision || '').toLowerCase().includes(q));
    if (!revVis.length) {
      cuerpo = `<div class="vacio">${sinViuda('No hay solicitudes de revisión pendientes.')}</div>`;
    } else {
      cuerpo = `<section class="grid" aria-label="Solicitudes de revisión">${revVis.map(r => {
        const est = String(r.estado || 'Pendiente').trim();
        const hecha = !/^pendiente$/i.test(est);
        const esAcep = /^(?:revisada\s*·\s*)?(aceptad|anulad|restaurad|aprob)/i.test(est);
        const esMant = /^(?:revisada\s*·\s*)?(mantenid|rechazad|confirmad)/i.test(est);
        const pillCls = esAcep ? 'agua' : esMant ? 'rosa' : hecha ? 'blanco' : 'amarillo';
        const pillTxt = esAcep ? `✅ ${est}` : esMant ? `❌ ${est}` : est;
        const editando = !hecha || !!S.revEdit[r.fila];
        return `<article class="rev-card${hecha && !editando ? ' hecha' : ''}">
          <div class="meta">
            <span class="pill ${pillCls}">${esc(pillTxt)}</span>
            <span class="pill morado">${esc(r.semana)}</span>
          </div>
          <h3 class="card-user">@${esc(r.usuario)}</h3>
          <div class="ret-info"><b>Motivo original:</b> ${esc(r.motivo)}${r.detalle ? `<br><b>Detalle:</b> ${esc(r.detalle)}` : ''}</div>
          <div class="rev-quote"><b>Comentario de la persona:</b><br>${esc(r.revision)}</div>
          ${Array.isArray(r.pruebas) && r.pruebas.length ? `<div class="rev-pruebas">${r.pruebas.map((pid, idx) =>
            `<button type="button" class="btn blanco chico" data-ver-prueba="${r.fila}" data-prueba-id="${esc(pid)}" data-prueba-u="@${esc(r.usuario)}" data-prueba-n="${idx + 1}">📷 Ver prueba ${idx + 1}</button>`
          ).join('')}</div>` : ''}
          ${editando ? `<input type="text" class="rev-nota" data-rev-nota="${r.fila}" maxlength="200" placeholder="Nota opcional para la persona (ej. Capas verificadas)">
            <div class="rev-acciones">
              <button type="button" class="btn turquesa chico" data-rev-dec="aprobar" data-rev-fila="${r.fila}" data-rev-u="@${esc(r.usuario)}" data-rev-sem="${esc(r.semana)}">✅ Aprobar y habilitar resubida</button>
              <button type="button" class="btn rosa chico" data-rev-dec="rechazar" data-rev-fila="${r.fila}" data-rev-u="@${esc(r.usuario)}" data-rev-sem="${esc(r.semana)}">❌ Mantener retiro</button>
            </div>
            ${hecha ? `<button type="button" class="enlace" data-rev-cancel="${r.fila}">Cancelar</button>` : ''}`
          : `<button type="button" class="enlace" data-rev-edit="${r.fila}">Cambiar decisión</button>`}
        </article>`;
      }).join('')}</section>`;
    }
  } else if (!visibles.length) {
    const msg = S.tab === 'marcados' ? 'Aún no has marcado dibujos para retirar.'
      : S.tab === 'retirados' ? 'No hay dibujos retirados en esta semana.'
      : 'No hay dibujos que coincidan con esta búsqueda.';
    cuerpo = `<div class="vacio">${sinViuda(msg)}</div>`;
  } else {
    cuerpo = `<section class="grid" aria-label="Dibujos de la semana">${visibles.map(x => {
      const m = S.marcas[x.fila];
      const marcada = !!(m && m.motivos.size > 0);
      const abierta = !!S.abiertos[x.fila];
      const imgHtml = x.img
        ? `<button type="button" class="thumb-btn" data-zoom="${esc(x.img)}" data-zoom-t="@${esc(x.usuario)}" aria-label="Ver dibujo de @${esc(x.usuario)} en grande"><img src="${esc(x.img)}" alt="Dibujo de @${esc(x.usuario)}" loading="lazy"></button>`
        : `<div class="thumb-btn"><span class="thumb-empty">Sin vista previa</span></div>`;
      const badges = [
        x.soloPadlet ? `<span class="pill amarillo">📌 Solo en Padlet</span>` : '',
        x.recuperado ? `<span class="pill amarillo">✨ Recuperado del Padlet</span>` : '',
        x.tecnica ? `<span class="pill blanco">${esc(x.tecnica)}</span>` : '',
        x.meGusta !== null && x.meGusta !== undefined ? `<span class="pill agua">❤️ ${Number(x.meGusta)}</span>` : '',
        x.soloPadlet ? '' : (x.tieneAvisos ? `<span class="pill agua">🔔 Push activo</span>` : `<span class="pill morado">📱 Aviso en app</span>`)
      ].join('');
      const descHtml = x.descripcion
        ? `<p class="desc">${esc(x.descripcion)}</p>`
        : `<p class="desc vacia">Sin descripción en Padlet</p>`;

      let controlesCard = '';
      if (x.estado === 'retirado') {
        const ri = x.retiro;
        controlesCard = `<div class="ret-info">
          <b>Retirado</b>
          ${ri ? `<span>${esc(ri.motivo)}</span>${ri.detalle ? `<small>${esc(ri.detalle)}</small>` : ''}<span>${ri.visto ? '✓ Visto en la app' : '⏳ Aún no visto en la app'}${ri.apelado ? ` · Revisión: ${esc(ri.estadoRev || 'Pendiente')}` : ''}</span>` : '<span>Registrado en la hoja</span>'}
        </div>`;
      } else if (x.soloPadlet || !x.fila) {
        controlesCard = `<div class="ret-info">
          <b>Solo en Padlet</b>
          <span>No está registrada en la hoja «subidas». Bórrala directo en Padlet con el botón de abajo.</span>
        </div>`;
      } else {
        const chipsHtml = CHIPS_RAPIDOS.map(([lbl, full]) => {
          const on = !!(m && m.motivos.has(full));
          return `<button type="button" class="chip" data-chip="${x.fila}" data-mot="${esc(full)}" aria-pressed="${on}">${esc(lbl)}</button>`;
        }).join('');
        const extraMotivos = S.motivos.filter(mv => !CHIPS_RAPIDOS.some(c => c[1] === mv));
        const extraHtml = abierta ? `
          <div class="extra-box">
            <div class="extra-list">${extraMotivos.map(mv => {
              const on = !!(m && m.motivos.has(mv));
              return `<label><input type="checkbox" data-extra-mot="${x.fila}" value="${esc(mv)}"${on ? ' checked' : ''}><span>${esc(mv)}</span></label>`;
            }).join('')}</div>
            <div class="chips">${PRESETS_DETALLE.map(([lbl, txt]) =>
              `<button type="button" class="chip preset" data-preset="${x.fila}" data-txt="${esc(txt)}">${esc(lbl)}</button>`
            ).join('')}</div>
            <textarea rows="2" maxlength="500" data-det="${x.fila}" placeholder="Detalle para la persona (opcional)">${esc(m ? m.detalle : '')}</textarea>
          </div>` : '';
        controlesCard = `<div class="chips">${chipsHtml}</div>
          <button type="button" class="enlace" data-mas="${x.fila}">${abierta ? 'Ocultar detalles' : '+ Más motivos / detalle'}</button>
          ${extraHtml}`;
      }

      return `<article class="card${marcada ? ' marcada' : ''}${x.estado === 'retirado' ? ' retirada' : ''}">
        ${imgHtml}
        <h3 class="card-user">@${esc(x.usuario)}</h3>
        <div class="meta">${badges}</div>
        ${descHtml}
        ${controlesCard}
        <div class="card-actions">
          ${x.padlet ? `<a class="btn blanco chico" href="${esc(x.padlet)}" target="_blank" rel="noopener">Abrir en Padlet ↗</a>` : ''}
        </div>
      </article>`;
    }).join('')}</section>`;
  }

  $root.innerHTML = `
    <header class="cab">
      <div class="cab-top">
        <span class="pill morado">Guardianes del arte</span>
        <span class="pill agua">0 correos</span>
        <span class="pill blanco">${VERSION_PANEL}</span>
      </div>
      <h1>${sinViuda('Moderación en lote')}</h1>
      <div class="cuenta">
        <span>${esc(S.correo)}</span>
        ${enApp() ? '' : '<button type="button" class="enlace" id="btn-instalar-panel">📲 Agregar a inicio</button>'}
        <button type="button" class="enlace" id="btn-salir">Cerrar sesión</button>
      </div>
    </header>

    <section class="tema-box" aria-label="Tema de la semana">
      <span class="pill amarillo">${esc(etSel)}</span>
      <h2>${esc(sel.tema || 'Reto semanal')}</h2>
      ${sel.descripcion ? `<p>${esc(sel.descripcion)}</p>` : ''}
      <p class="padlet-nota">${sinViuda('Padlet no permite borrar tarjetas por API: usa «Abrir en Padlet ↗» en cada obra marcada para borrarla del tablero. Todo lo demás (retiro, foto privada, aviso en la app y push) se hace aquí en lote.')}</p>
    </section>

    <div class="controles">
      <select id="sel-sem" aria-label="Elegir semana">${opciones}</select>
      <button type="button" class="btn blanco chico" id="btn-refrescar">Actualizar</button>
      <input type="search" id="busq" placeholder="Buscar @usuario o texto…" value="${esc(S.busqueda)}" aria-label="Buscar dibujos">
    </div>

    <div class="tabs" role="tablist" aria-label="Filtros">
      <button type="button" class="tab" role="tab" aria-selected="${S.tab === 'publicados'}" data-tab="publicados">Publicados (${publicados.length})</button>
      <button type="button" class="tab tab-rosa" role="tab" aria-selected="${S.tab === 'marcados'}" data-tab="marcados">Marcados (${nMarcados})</button>
      <button type="button" class="tab" role="tab" aria-selected="${S.tab === 'retirados'}" data-tab="retirados">Retirados (${retirados.length})</button>
      <button type="button" class="tab tab-rev" role="tab" aria-selected="${S.tab === 'revisiones'}" data-tab="revisiones">Revisiones (${revPend})</button>
    </div>

    ${cuerpo}

    <div class="batch-bar" id="batch-bar"${nMarcados ? '' : ' hidden'}>
      <span class="batch-count">${nMarcados} ${nMarcados === 1 ? 'obra marcada' : 'obras marcadas'}</span>
      <button type="button" class="btn blanco chico" id="btn-limpiar">Limpiar</button>
      <button type="button" class="btn amarillo chico" id="btn-retirar">REVISAR Y RETIRAR (${nMarcados})</button>
    </div>`;

  // Bind fallback for failed images (no inline onerror for strict CSP)
  $root.querySelectorAll('.thumb-btn img').forEach(img => {
    img.addEventListener('error', () => {
      const btn = img.parentElement;
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<span class="thumb-empty">Imagen privada o no disponible</span>';
      }
    }, { once: true });
  });

  const btnInstP = $root.querySelector('#btn-instalar-panel');
  if (btnInstP) btnInstP.addEventListener('click', instalarPwa);
  $root.querySelector('#btn-salir').addEventListener('click', () => { guardarSesion('', ''); S.marcas = {}; renderLogin(''); });
  $root.querySelector('#btn-refrescar').addEventListener('click', () => cargarSubidas(S.selTemp, S.selSem));
  $root.querySelector('#sel-sem').addEventListener('change', ev => {
    const [t, s] = String(ev.target.value).split('|');
    S.marcas = {};
    cargarSubidas(t, s);
  });
  const busq = $root.querySelector('#busq');
  busq.addEventListener('input', () => {
    S.busqueda = busq.value;
    const pos = busq.selectionStart;
    renderPanel();
    const b2 = $root.querySelector('#busq');
    if (b2) { b2.focus(); try { b2.setSelectionRange(pos, pos); } catch (e) {} }
  });

  $root.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
    S.tab = b.dataset.tab;
    renderPanel();
  }));
  $root.querySelectorAll('[data-zoom]').forEach(b => b.addEventListener('click', () => {
    abrirModal(`<h2>${esc(b.dataset.zoomT)}</h2><img src="${esc(b.dataset.zoom)}" alt="${esc(b.dataset.zoomT)}">`, v => {
      const m = v.querySelector('.modal'); if (m) m.classList.add('modal-zoom');
    });
  }));
  $root.querySelectorAll('[data-chip]').forEach(b => b.addEventListener('click', () => {
    alternarMotivo(b.dataset.chip, b.dataset.mot);
  }));
  $root.querySelectorAll('[data-mas]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.mas;
    S.abiertos[k] = !S.abiertos[k];
    renderPanel();
  }));
  $root.querySelectorAll('[data-extra-mot]').forEach(inp => inp.addEventListener('change', () => {
    alternarMotivo(inp.dataset.extraMot, inp.value);
  }));
  $root.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.preset;
    const actual = S.marcas[k] || { motivos: new Set(), detalle: '' };
    const txt = b.dataset.txt;
    actual.detalle = actual.detalle.trim() ? (actual.detalle.includes(txt) ? actual.detalle : actual.detalle.trim() + ' ' + txt) : txt;
    S.marcas[k] = actual;
    renderPanel();
  }));
  $root.querySelectorAll('[data-det]').forEach(ta => ta.addEventListener('input', () => {
    const k = ta.dataset.det;
    const actual = S.marcas[k] || { motivos: new Set(), detalle: '' };
    actual.detalle = ta.value;
    if (actual.motivos.size === 0 && !actual.detalle.trim()) delete S.marcas[k];
    else S.marcas[k] = actual;
  }));
  $root.querySelectorAll('[data-ver-prueba]').forEach(b => b.addEventListener('click', async () => {
    const fila = Number(b.dataset.verPrueba);
    const verPrueba = b.dataset.pruebaId;
    const u = b.dataset.pruebaU || '';
    const n = b.dataset.pruebaN || '1';
    const orig = b.textContent;
    b.disabled = true; b.textContent = 'Cargando…';
    const r = await api('guard_revision', { token: S.token, fila, verPrueba });
    b.disabled = false; b.textContent = orig;
    if (!r.ok || !r.dataUrl || !/^data:image\/(jpeg|png|webp);base64,/i.test(String(r.dataUrl))) {
      if (r.error === 'guard_sesion') { guardarSesion('', ''); return renderLogin(ERRORES.guard_sesion); }
      return toast(ERRORES[r.error] || 'No se pudo cargar la prueba.');
    }
    abrirModal(`<h2>Prueba ${esc(n)} · ${esc(u)}</h2><img src="${esc(r.dataUrl)}" alt="Prueba ${esc(n)} de ${esc(u)}">`, v => {
      const m = v.querySelector('.modal'); if (m) m.classList.add('modal-zoom');
    });
  }));
  $root.querySelectorAll('[data-rev-edit]').forEach(b => b.addEventListener('click', () => {
    S.revEdit[b.dataset.revEdit] = true;
    renderPanel();
  }));
  $root.querySelectorAll('[data-rev-cancel]').forEach(b => b.addEventListener('click', () => {
    delete S.revEdit[b.dataset.revCancel];
    renderPanel();
  }));
  $root.querySelectorAll('[data-rev-dec]').forEach(b => b.addEventListener('click', () => {
    const decision = b.dataset.revDec;
    const fila = Number(b.dataset.revFila);
    const u = b.dataset.revU || '';
    const sem = b.dataset.revSem || '';
    const notaEl = $root.querySelector(`[data-rev-nota="${fila}"]`);
    const nota = notaEl ? notaEl.value.trim() : '';
    const esAprob = decision === 'aprobar';
    abrirModal(`
      <span class="pill ${esAprob ? 'agua' : 'rosa'}">${esAprob ? 'Aprobar revisión' : 'Mantener retiro'}</span>
      <h2>${sinViuda(esAprob ? `¿Aprobar revisión de ${u}?` : `¿Mantener el retiro de ${u}?`)}</h2>
      <p>${sinViuda(esAprob
        ? `Se quitará la advertencia o falta de ${sem}, se habilitará que vuelva a subir su dibujo y Digi/Tradi le avisará en la app (y por push si lo tiene activo). 0 correos.`
        : `El retiro de ${sem} quedará confirmado (no podrá volver a subir esta semana) y Digi/Tradi le mostrará la respuesta final en la app (y por push si lo tiene activo). 0 correos.`)}</p>
      ${nota ? `<div class="nota-box"><b>Nota para la persona:</b> ${esc(nota)}</div>` : ''}
      <button type="button" class="btn ${esAprob ? 'turquesa' : 'rosa'}" id="rev-conf-go">${esAprob ? 'Sí, aprobar y habilitar' : 'Sí, mantener retiro'}</button>`, (velo, cerrar) => {
      const go = velo.querySelector('#rev-conf-go');
      go.addEventListener('click', async () => {
        go.disabled = true;
        go.textContent = 'Guardando…';
        const r = await api('guard_revision', { token: S.token, fila, decision, nota });
        if (!r.ok) {
          go.disabled = false;
          go.textContent = esAprob ? 'Sí, aprobar y habilitar' : 'Sí, mantener retiro';
          if (r.error === 'guard_sesion') { cerrar(); guardarSesion('', ''); return renderLogin(ERRORES.guard_sesion); }
          return toast(ERRORES[r.error] || ERRORES.servidor);
        }
        delete S.revEdit[String(fila)];
        cerrar();
        const pushTxt = r.push > 0 ? ' · push enviado' : '';
        if (esAprob) {
          toast((r.habilitado ? 'Revisión aprobada: resubida habilitada ✓' : 'Revisión aprobada: falta quitada ✓') + pushTxt);
        } else {
          toast('Respuesta guardada: retiro mantenido ✓' + pushTxt);
        }
        await cargarSubidas(S.selTemp, S.selSem);
      });
    });
  }));

  const limpiar = $root.querySelector('#btn-limpiar');
  if (limpiar) limpiar.addEventListener('click', () => { S.marcas = {}; renderPanel(); });
  const retirar = $root.querySelector('#btn-retirar');
  if (retirar) retirar.addEventListener('click', abrirConfirmacionLote);
}

function abrirConfirmacionLote() {
  const itemsByFila = {};
  ((S.data && S.data.items) || []).forEach(x => { itemsByFila[String(x.fila)] = x; });
  const seleccion = Object.keys(S.marcas)
    .filter(k => S.marcas[k] && S.marcas[k].motivos.size > 0 && itemsByFila[k])
    .map(k => {
      const x = itemsByFila[k];
      return {
        filaSubida: x.fila,
        usuario: x.usuario,
        temporada: x.temporada,
        semana: x.semana,
        motivo: Array.from(S.marcas[k].motivos).join(', '),
        detalle: (S.marcas[k].detalle || '').trim()
      };
    });
  if (!seleccion.length) return;

  const listaHtml = seleccion.map(it =>
    `<div class="confirm-item"><b>@${esc(it.usuario)}</b> · ${esc(it.motivo)}${it.detalle ? `<br><small>${esc(it.detalle)}</small>` : ''}</div>`
  ).join('');

  abrirModal(`
    <span class="pill rosa">Confirmar retiro en lote</span>
    <h2>${sinViuda(`¿Retirar ${seleccion.length} ${seleccion.length === 1 ? 'dibujo' : 'dibujos'}?`)}</h2>
    <p>${sinViuda('Se marcarán como retirados en el Sheet, sus fotos pasarán a privadas, se guardará el aviso dentro de la app y se enviará push a quienes los tengan activos. 0 correos.')}</p>
    <div class="nota-box">${sinViuda('Recuerda borrar también las tarjetas en el Padlet con el botón «Abrir en Padlet ↗» si aún no lo hiciste.')}</div>
    <div class="confirm-list">${listaHtml}</div>
    <div id="lote-prog" hidden>
      <p id="lote-txt">Procesando…</p>
      <div class="prog"><i id="lote-bar"></i></div>
    </div>
    <button type="button" class="btn rosa" id="lote-go">Confirmar y retirar (${seleccion.length})</button>`, async (velo, cerrar) => {
    const go = velo.querySelector('#lote-go');
    const prog = velo.querySelector('#lote-prog');
    const bar = velo.querySelector('#lote-bar');
    const txt = velo.querySelector('#lote-txt');
    go.addEventListener('click', async () => {
      go.disabled = true;
      const cerrarBtn = velo.querySelector('[data-cerrar]');
      if (cerrarBtn) cerrarBtn.hidden = true;
      prog.hidden = false;
      const totales = { retirados: 0, conPush: 0, sinPush: 0, errores: 0 };
      const detallesErr = [];

      for (let i = 0; i < seleccion.length; i += CHUNK_SIZE) {
        const chunk = seleccion.slice(i, i + CHUNK_SIZE);
        txt.textContent = `Procesando ${Math.min(i + chunk.length, seleccion.length)} de ${seleccion.length}…`;
        const pct = Math.round((i / seleccion.length) * 100);
        bar.style.width = `${Math.max(8, pct)}%`;
        const r = await api('guard_retirar_lote', { token: S.token, items: chunk }, 60000);
        if (!r.ok) {
          if (r.error === 'guard_sesion') {
            cerrar(); guardarSesion('', ''); return renderLogin(ERRORES.guard_sesion);
          }
          totales.errores += chunk.length;
          detallesErr.push(ERRORES[r.error] || ERRORES.servidor);
          break;
        }
        if (r.totales) {
          totales.retirados += r.totales.retirados || 0;
          totales.conPush += r.totales.conPush || 0;
          totales.sinPush += r.totales.sinPush || 0;
          totales.errores += r.totales.errores || 0;
        }
        (r.resultados || []).forEach(res => {
          if (res.estado !== 'retirado') detallesErr.push(`@${res.usuario}: ${res.resultado}`);
        });
      }
      bar.style.width = '100%';
      cerrar();
      S.marcas = {};
      abrirModal(`
        <span class="pill agua">¡Listo! · 0 correos</span>
        <h2>${sinViuda('Resumen del retiro')}</h2>
        <div class="resumen-grid">
          <div class="res-stat"><b>${totales.retirados}</b><span>retirados</span></div>
          <div class="res-stat"><b>${totales.conPush}</b><span>push enviados</span></div>
          <div class="res-stat"><b>${totales.sinPush}</b><span>aviso en app</span></div>
          <div class="res-stat"><b>${totales.errores}</b><span>errores</span></div>
        </div>
        ${detallesErr.length ? `<div class="error">${detallesErr.map(esc).join('<br>')}</div>` : ''}
        <button type="button" class="btn amarillo" id="res-ok">Listo</button>`, (v2, c2) => {
        v2.querySelector('#res-ok').addEventListener('click', () => { c2(); cargarSubidas(S.selTemp, S.selSem); });
      }, true);
    });
  });
}

// Arranque: si ya hay sesión de Guardián entra directo; si no, intenta con la sesión de /app/ (0 popups, 0 correos)
async function arrancar() {
  if (S.token) return cargarSubidas();
  const sesApp = appSesionGuardada();
  if (sesApp) {
    $root.innerHTML = `<div class="cargando" role="status"><span class="spin" aria-hidden="true"></span>Verificando tu sesión…</div>`;
    const r = await api('guard_entrar', { sesion: sesApp }, 12000);
    if (r.ok && r.token) {
      guardarSesion(r.token, r.correo);
      if (Array.isArray(r.motivos) && r.motivos.length) S.motivos = r.motivos;
      return cargarSubidas();
    }
  }
  renderLogin('');
}
arrancar();
