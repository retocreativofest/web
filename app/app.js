/* #RetoMenteMilenial · app: entrar, registro, Hoy, subir al Padlet, rachas, ranking, amigos, Chispa del día y Estrella del reto */
import * as PJ from './personaje.js?v=5';
import { abrirRecorrido, festival } from './recorrido.js?v=2';
import { abrirChispa, chispaDeHoy, chispasDeLaSemana, chispaHechaHoy, adviento, navidadGanada, diasChispaSemana, fiestaDe, rachaChispas, chispasDelAnio, ajustarHora, mostrarPromoClub, bannerClub, CANDADO, ARBOL } from './chispa.js?v=29';
const CONFIG = {
  api: 'https://script.google.com/macros/s/AKfycbz7iiWdZ0010hK6RzA7ue_bhtcc1WKcoP6n_zEM4pW_QX4Itfimn_A1wtxXtmu3VLVK/exec',
  padlet: 'https://padlet.com/retocreativofest/retomentemilenial-de-ilustracion-semanal-fase-i-3ra-temporad-s024nmvzl4iygc78wdeu',
  padletCalentamiento: 'https://padlet.com/retocreativofest/retomentemilenial-calentamiento-de-la-app-diciembre-2026-s025gs38bxms3dtfy067',   // 14 nov 2026: retos de calentamiento (1–15 dic)
  autorizacion: 'https://docs.google.com/forms/d/e/1FAIpQLSeTf_vZNjg5LU_mMs1X9tqmrgBddUGMDKuzvqV9U7NuXeXW7A/viewform',
  autorizacionUsuario: 'entry.383680071',   // 3 dic 2026: pregunta «Usuario del menor en el Padlet y en redes» (enlace prellenado). Nunca cambiar su título en el Form.
  web: 'https://retocreativofest.com',
  whatsapp: '584120390423',   // pagos del Club por Pago Móvil, Binance o Zinli
  patreon: 'https://www.patreon.com/RetoMenteMilenial',
  estrellaForm: 'https://forms.gle/CgNzzLoXHZdwvN9Q6',
  extra: 'https://script.google.com/macros/s/AKfycbxk2KkAccQuJHmErsKb8VTIrJtKTaiN3jgsIlue3S3hgVabA_BjcD3j8qQZ36hyBKzh4g/exec',
  banner: 'https://script.google.com/macros/s/AKfycbxhkh2pzpAtBkoDXof1U7P5TT7p-m9F1S70eanz58PqVaKVKj3wOgxjYs2ZbipwyBnMcA/exec',   // URL /exec del Apps Script «Banner del patrocinador · app». Vacío = sin banner mientras se sube el dibujo.
  edge: 'https://rcf-edge-cache.retocreativofest.workers.dev'   // Cloudflare Worker (rcf-edge-cache) activo; si falla vuelve solo a Apps Script con caché local.
};

/* ---------- utilidades ---------- */
const $app = document.getElementById('app');
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const guardar = (k, v) => { try { v == null ? localStorage.removeItem('rcf.' + k) : localStorage.setItem('rcf.' + k, JSON.stringify(v)); } catch (e) {} };
const leer = k => { try { const v = localStorage.getItem('rcf.' + k); return v == null ? null : JSON.parse(v); } catch (e) { return null; } };
/* ¿Se abrió desde la app de Google Play? (envoltorio Android, TWA). Google no permite vender beneficios digitales
   por fuera de su sistema de pagos dentro de una app de la tienda: ahí el Club solo se vincula, no se compra. */
const PLAY = (() => {
  const desdePlay = String(document.referrer || '').indexOf('android-app://com.retocreativofest.retomentemilenial') === 0;
  /* 8 nov 2026: se recordaba para siempre en el teléfono, y como la app de Play comparte datos con Chrome,
     en el navegador normal también salía sin candados. Ahora lo recordado solo vale en modo app (pantalla completa,
     como abre la de Play, también al tocar un aviso); en una pestaña del navegador manda solo el origen real. */
  const modoApp = window.matchMedia && matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
  try { if (desdePlay) localStorage.setItem('rcf.play', '1'); return desdePlay || (modoApp && localStorage.getItem('rcf.play') === '1'); } catch (e) { return desdePlay; }
})();
/* 21 nov 2026: las páginas de la web que se abren desde la app de Play (preguntas frecuentes, bases, privacidad…)
   llevan ?play=1 para que la web esconda el precio del Club, Patreon y los otros medios de pago (política de pagos de Google).
   En el navegador normal los enlaces quedan igual y la web muestra todo. */
const web = u => {
  if (!PLAY) return u;
  const i = u.indexOf('#'), base = i < 0 ? u : u.slice(0, i), ancla = i < 0 ? '' : u.slice(i);
  return base + (base.indexOf('?') < 0 ? '?' : '&') + 'play=1' + ancla;
};
const fecha = iso => { const d = new Date(iso); return DIAS[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()]; };
const hora = iso => { const d = new Date(iso); let h = d.getHours(); const m = String(d.getMinutes()).padStart(2, '0'); const pm = h >= 12; h = h % 12 || 12; return h + ':' + m + (pm ? ' p. m.' : ' a. m.'); };
const ICO = {
  volver: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  google: '<svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.8 6C12.3 13.6 17.6 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 7l7.4 5.7c4.3-4 6.9-9.9 6.9-17.2z"/><path fill="#FBBC05" d="M10.4 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.8-6z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.4 0-11.7-4.1-13.6-9.8l-7.8 6C6.6 42.6 14.6 48 24 48z"/></svg>',
  hoy: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  ranking: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>',
  mas: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  amigos: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.8"/><path d="M16.5 14.6c2.6.1 4.5 1.8 5 4.9"/></svg>',
  yo: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4.2 4-6.5 8-6.5s7.2 2.3 8 6.5"/></svg>',
  chispa: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0B0B0F" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z"/></svg>',
  /* Fuego de la racha (7 nov 2026): dibujado con el mismo trazo negro que la estrella de la chispa, en vez del emoji. */
  fuego: '<svg class="ico-fuego" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c.6 3.2 3.1 4.9 4.6 7.3 1.4 2.2 1.9 4.4 1.2 6.6C16.9 19.5 14.6 21.5 12 21.5s-5-2-5.8-5.1c-.6-2.4.1-4.6 1.6-6.4.2 1.5.9 2.6 2.1 3.2-.4-3.6.5-7.1 2.1-10.7z" fill="#FF8A1F" stroke="#0B0B0F" stroke-width="2.1" stroke-linejoin="round"/><path d="M12 12.2c1.3 1.4 2.4 2.6 2.3 4.4-.1 1.6-1.1 2.7-2.3 2.7s-2.3-1.1-2.3-2.6c0-1.6.9-2.9 2.3-4.5z" fill="#FFD60A" stroke="#0B0B0F" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  chispaMini: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z" fill="#FFD60A" stroke="#0B0B0F" stroke-width="2.2" stroke-linejoin="round"/></svg>',
  compartir: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
  copiar: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>',
  externo: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  /* 21 nov 2026 (pedido de Diego): íconos dibujados en vez de los emojis del teléfono, con el mismo trazo negro y relleno
     de color que la chispa y el fuego. Así se ven iguales en iPhone, Android y computadora. Siempre decorativos (aria-hidden):
     el botón lleva su texto o su aria-label. */
  lapiz: '<svg class="ico" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(45 12 12)"><path d="M9 6h6v10.6H9z" fill="#FFD60A" stroke="#0B0B0F" stroke-linejoin="round" stroke-linecap="round" stroke-width="2"/><path d="M9 6V3.8a3 3 0 0 1 6 0V6z" fill="#F0479B" stroke="#0B0B0F" stroke-linejoin="round" stroke-linecap="round" stroke-width="2"/><path d="M9 16.6l3 5.8 3-5.8z" fill="#FFF3C4" stroke="#0B0B0F" stroke-linejoin="round" stroke-linecap="round" stroke-width="2"/><path d="M11 20.5l1 1.9 1-1.9z" fill="#0B0B0F" stroke="#0B0B0F" stroke-linejoin="round" stroke-linecap="round" stroke-width="1"/></g></svg>',
  tutorial: '<svg class="ico" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h10a4 4 0 0 1 4 4v5.5a4 4 0 0 1-4 4h-5.5L6.5 21v-4.1A4 4 0 0 1 3 13V7.5a4 4 0 0 1 4-4z" fill="#C5A6D9" stroke="#0B0B0F" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.1"/><path d="M10 7.6v5.8l4.9-2.9z" fill="#0B0B0F" stroke="#0B0B0F" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.4"/></svg>',
  enlace: '<svg class="ico" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(-45 12 12)" fill="none" stroke-linecap="round"><rect x="1.8" y="8.4" width="11.4" height="7.2" rx="3.6" stroke="#0B0B0F" stroke-width="5.4"/><rect x="1.8" y="8.4" width="11.4" height="7.2" rx="3.6" stroke="#84D7DF" stroke-width="2"/><rect x="10.8" y="8.4" width="11.4" height="7.2" rx="3.6" stroke="#0B0B0F" stroke-width="5.4"/><rect x="10.8" y="8.4" width="11.4" height="7.2" rx="3.6" stroke="#84D7DF" stroke-width="2"/><path d="M12.6 8.4h-2" stroke="#84D7DF" stroke-width="2"/></g></svg>',
  mano: '<svg class="ico" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(-12 12 13)"><g fill="#0B0B0F" stroke="#0B0B0F" stroke-width="2.6" stroke-linejoin="round"><rect x="6.8" y="10.5" width="11" height="10" rx="4"/><rect x="6.8" y="5" width="2.8" height="9" rx="1.4"/><rect x="9.6" y="3" width="2.8" height="10" rx="1.4"/><rect x="12.4" y="3.8" width="2.8" height="10" rx="1.4"/><rect x="15.2" y="6.2" width="2.6" height="8" rx="1.3"/><rect x="3.8" y="12.6" width="2.8" height="5.6" rx="1.4" transform="rotate(-48 6.2 15.4)"/></g><g fill="#FFD60A"><rect x="6.8" y="10.5" width="11" height="10" rx="4"/><rect x="6.8" y="5" width="2.8" height="9" rx="1.4"/><rect x="9.6" y="3" width="2.8" height="10" rx="1.4"/><rect x="12.4" y="3.8" width="2.8" height="10" rx="1.4"/><rect x="15.2" y="6.2" width="2.6" height="8" rx="1.3"/><rect x="3.8" y="12.6" width="2.8" height="5.6" rx="1.4" transform="rotate(-48 6.2 15.4)"/></g><path d="M9.6 6.5v6.3M12.4 5.5v7.3M15.2 7.5v5.3" stroke="#0B0B0F" stroke-width="1.1" stroke-linecap="round"/></g><path d="M3.4 4c-.9 1.3-.9 2.7 0 4M20.8 3c.9 1.3.9 2.7 0 4" fill="none" stroke="#0B0B0F" stroke-width="1.6" stroke-linecap="round"/></svg>',
  chispaDia: '<svg class="ico" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 3l2.1 5.8 5.8 2.1-5.8 2.1-2.1 5.8-2.1-5.8-5.8-2.1 5.8-2.1z" fill="#FFD60A" stroke="#0B0B0F" stroke-linejoin="round" stroke-linecap="round" stroke-width="2"/><path d="M18.5 14.5l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z" fill="#F0479B" stroke="#0B0B0F" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.5"/></svg>',
  termometro: '<svg class="ico" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.6 13.6V5a2.4 2.4 0 0 1 4.8 0v8.6a4.6 4.6 0 1 1-4.8 0z" fill="#FFFFFF" stroke="#0B0B0F" stroke-linejoin="round" stroke-linecap="round" stroke-width="2"/><path d="M12 9.5v7" fill="none" stroke="#F0479B" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="17.4" r="2.3" fill="#F0479B" stroke="#0B0B0F" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.4"/><path d="M16.8 6h2M16.8 9h2" fill="none" stroke="#0B0B0F" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8"/></svg>',
  galeria: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" fill="#84D7DF" stroke="#0B0B0F" stroke-width="2.1"/><circle cx="8.8" cy="9.5" r="1.9" fill="#FFD60A" stroke="#0B0B0F" stroke-width="1.6"/><path d="M4.5 17.5l4.8-4.8 3.2 3.2 3.2-3.4 4 5" stroke="#0B0B0F" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  flechaDiag: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" stroke="#0B0B0F" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
/* Arriba a la derecha de las pantallas con barra (7 nov 2026): el personaje armado por la persona; si todavía no tiene, la cara de su guía. */
const caraBarra = () => E.pj ? `<span class="cara pj" aria-hidden="true">${PJ.svg(E.pj)}</span>` : `<img class="cara" src="${caraGuia(E.guia)}" alt="">`;
/* Versión visible en Yo (7 nov 2026): para saber si un teléfono ya tiene la app nueva. Cambiarla junto con la de sw.js. */
const VERSION_APP = '142 · 1 ene';   // súbela junto con app.js?v (se ve al final de «Yo»)
/* Une las dos últimas palabras con un espacio que no se corta: nunca queda una palabra sola en la última línea. */
const sinViuda = t => { const p = String(t).trim().split(' '); return p.length > 2 ? p.slice(0, -1).join(' ') + '\u00a0' + p[p.length - 1] : String(t); };

let toastT;
function aviso(texto, ms) {
  const t = document.getElementById('toast');
  t.textContent = texto; t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, ms || 3500);
  anunciar(texto);
}
/* 20 nov 2026: región pequeña y siempre presente (#anuncio) para que el lector de pantalla lea solo el aviso.
   Se vacía y se llena en el siguiente cuadro para que repita el mismo aviso si sale dos veces. */
let anuncioT;
function anunciar(texto) {
  const a = document.getElementById('anuncio');
  if (!a) return;
  a.textContent = ''; clearTimeout(anuncioT);
  anuncioT = setTimeout(() => { a.textContent = texto; }, 60);
}

/* Pedidos al servidor. Si Google está saturado (mucha gente a la vez), reintenta solo hasta 3 veces
   esperando cada vez más. Las acciones que solo leen también se reintentan si falla la conexión. */
const API_LEER = ['inicio', 'hoy', 'perfil', 'mi_semana', 'ranking', 'amigos', 'club', 'votacion', 'recorrido'];
const espera = ms => new Promise(ok => setTimeout(ok, ms));
/* 21 nov 2026 (revisión externa): un solo camino para todos los pedidos a los Apps Script.
   - El tiempo límite cubre todo: la conexión Y la lectura de la respuesta (antes se apagaba antes de leerla).
   - Separa los errores: 'red' (sin conexión), 'lento' (pasó el tiempo límite: puede que el servidor sí lo haya hecho),
     'saturado' (Google dice que hay demasiadas ejecuciones a la vez: el pedido no corrió) y
     'servidor' (respondió algo que no es la respuesta esperada, por ejemplo una página de error del script). */
const SATURADO_RE = /too many|simultaneous|simult[aá]ne|rate ?limit|quota|cuota|try again later|int[eé]ntalo (de nuevo )?m[aá]s tarde|service invoked|demasiad/i;
async function pedirJSON(url, opciones, ms) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms || 25000);
  try {
    let r, txt;
    try {
      r = await fetch(url, Object.assign({ credentials: 'omit' }, opciones || {}, { signal: ctl.signal }));
      txt = await r.text();
    } catch (e) {
      return { ok: false, error: ctl.signal.aborted ? 'lento' : 'red' };
    }
    try {
      const j = JSON.parse(txt);
      if (j && typeof j === 'object') return j;
    } catch (e) {}
    if (r.status === 429 || r.status === 503 || SATURADO_RE.test(txt.slice(0, 4000))) return { ok: false, error: 'saturado' };
    return { ok: false, error: 'servidor' };
  } finally {
    clearTimeout(t);
  }
}
const pedirExtra = (cuerpo, ms) => pedirJSON(CONFIG.extra, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(cuerpo) }, ms);
async function apiUnaVez(accion, datos, intento) {
  const largo = accion === 'subir' || (accion === 'retiro_apelar' && datos && Array.isArray(datos.pruebas) && datos.pruebas.length);
  return pedirJSON(CONFIG.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ accion }, datos || {}, intento ? { reintento: intento } : {})) },
    largo ? 60000 : 25000);
}
async function api(accion, datos) {
  let r;
  for (let i = 0; i <= 3; i++) {
    if (i) {
      if (i === 1 && API_LEER.indexOf(accion) < 0) aviso('Hay mucha gente conectada. Seguimos intentando…');
      await espera(1500 * Math.pow(2, i - 1) + Math.random() * 1000);
    }
    r = await apiUnaVez(accion, datos, i);
    /* «saturado» no llegó a correr: se reintenta siempre. «servidor», «lento» y «red» pueden haber corrido a medias:
       solo se reintentan las acciones que solo leen. */
    const leer = API_LEER.indexOf(accion) >= 0;
    const reintentar = r.error === 'ocupado' || r.error === 'saturado' || (leer && (r.error === 'servidor' || r.error === 'lento' || (r.error === 'red' && navigator.onLine !== false)));
    if (r.ok || !reintentar) break;
  }
  if (r.error === 'saturado') r.error = 'ocupado';
  return r;
}

const ERRORES = {
  red: 'No hay conexión. Revisa tu internet e intenta otra vez.',
  lento: 'El servidor está tardando demasiado. Espera un minuto y revisa si se guardó antes de intentarlo otra vez.',
  servidor: 'Algo falló de nuestro lado. Intenta en un minuto.',
  ocupado: 'Hay mucha gente entrando. Intenta en un minuto.',
  google: 'Google no confirmó tu cuenta. Intenta otra vez o entra con tu correo.',
  correo: 'Ese correo no parece válido.',
  codigo: 'El código no coincide. Revísalo e intenta otra vez.',
  vencido: 'El código venció. Pide uno nuevo.',
  espera: 'Ya pediste varios códigos. Espera 15 minutos.',
  limite: 'Hoy ya enviamos muchos códigos. Entra con Google o intenta mañana.',
  usuario_invalido: 'Tu usuario debe tener de 3 a 30 letras, números, puntos o guiones bajos.',
  usuario_ocupado: 'Ese usuario ya lo tiene otra persona en la app. Si es tuyo, escríbenos a retocreativofest@gmail.com.',
  usuario_menor: 'Tu usuario está unido a la autorización de tu representante y no se puede cambiar desde la app. Si necesitas cambiarlo, escríbenos a retocreativofest@gmail.com.',   // 20 nov 2026
  nombre: 'Escribe tu nombre.',
  edad: 'Responde las dos preguntas.',
  cumple: 'Elige el día y el mes de tu cumpleaños, o deja los dos en blanco.',
  estado: 'Elige el estado de Venezuela donde vives.',
  pais: 'Elige el país donde vives.',
  autorizacion: 'Primero tu representante tiene que confirmar la autorización. Cuando lo haga, se desbloquea solo.',
  sesion: 'Tu sesión venció. Entra otra vez.',
  perfil: 'Completa tu cuenta antes de subir tu dibujo.',
  tecnica: 'Elige si tu dibujo es tradicional o digital.',
  descripcion: 'Escribe una descripción corta de tu dibujo.',
  propio: 'Confirma que el dibujo es 100 % tuyo y no es fan art.',
  tema: 'Confirma que tu dibujo corresponde al tema de esta semana.',
  apelacion_corta: 'Cuéntanos brevemente por qué crees que es un error (mínimo 5 letras).',
  apelacion_vencida: 'Ya pasaron los 7 días para pedir una nueva revisión desde la app.',
  apelacion_ya: 'Ya enviaste una solicitud de revisión para este dibujo.',
  foto: 'Elige la foto de tu dibujo.',
  imagen: 'No pudimos leer esa foto. Prueba con otra (JPG o PNG).',
  cerrado: 'El reto de esta semana ya cerró. ¡Te esperamos en el próximo!',
  tablero: 'El Padlet de esta temporada todavía no está listo. Avísanos por el DM de @mentemilenial.',
  seccion: 'La sección de esta semana todavía no aparece en el Padlet. Intenta en unos minutos.',
  congelado: 'El Padlet está cerrado en este momento. Intenta cuando abra el reto.',
  padlet: 'El Padlet no recibió tu dibujo. Intenta otra vez en un minuto.',
  ya_subiste: 'Ya subiste tu dibujo de esta semana. ¡Solo se permite uno!',
  subiendo: 'Tu dibujo se está subiendo. Espera un minuto y revisa el Padlet.',
  retirado: 'Los Guardianes retiraron tu dibujo de esta semana y ya no puedes subir otro. Puedes ver el motivo en Hoy.',
  no_existe: 'No encontramos a nadie con ese usuario en la app. Pídele que se registre primero.',
  tu_mismo: 'Ese es tu propio usuario 😄',
  ya_amigos: 'Ya son amigos.',
  ya_enviada: 'Ya le mandaste una solicitud. Espera a que la acepte.',
  max_amigos: 'Llegaste al máximo de 50 amigos.',
  no_amigos: 'Solo puedes saludar a tus amigos.',
  toque_hoy: 'Ya lo saludaste hoy. Mañana puedes saludarlo otra vez.',
  sticker: 'Elige un sticker.',
  codigo_club: 'Ese código no es válido.',
  codigo_usado: 'Ese código ya fue canjeado en otra cuenta.',
  codigo_pendiente: 'Tu pago del Pase mensual todavía está en verificación. Intenta apenas te confirmen.',
  codigo_no_mensual: 'Ese código es de una sola sesión; el mes de Estrella del reto viene incluido con el Pase mensual.',
  club_red: 'No pudimos validar tu código del Club en este momento. Intenta en unos segundos.',
  patreon: 'Patreon no confirmó tu cuenta. Intenta otra vez.',
  patreon_usado: 'Ese Patreon ya está vinculado con otra cuenta de la app.',
  patreon_vencido: 'El enlace de Patreon venció. Toca otra vez «Vincular mi Patreon».',
  club: 'Esto es de Estrella del reto.',
  sin_protectores: 'Ya usaste tus 2 protectores de este mes.',
  voto_cerrado: 'La votación ya cerró. Mira el podio.',
  voto_finalista: 'Ese dibujo no está entre las finalistas.',
  reporte: 'Elige el motivo del reporte.',
  bloqueaste: 'Bloqueaste a esa persona. Si quieres agregarla, primero desbloquéala abajo, en «Bloqueados».',
  reporte_limite: 'Ya enviaste 5 reportes hoy. Si es urgente, escríbenos a retocreativofest@gmail.com.',
  voto_propio: 'No puedes votar por tu propio dibujo.',
  voto_participa: 'Para votar, sube al menos un dibujo esta temporada.',
  voto_ya: 'Ya votaste esta semana. El voto no se puede cambiar.',
  ya_protegida: 'Esta semana ya está protegida.',
  anio: 'Elige el año en que naciste.',
  anio_menor: 'Con ese año todavía no tienes 18. Si ya los cumpliste, agrega tu cumpleaños; si no, elige «Tengo menos de 18».',
  edad_cambio: 'Si te registraste como menor, la edad cambia sola el día que cumples 18. Si te equivocaste al registrarte, escríbenos a retocreativofest@gmail.com.',
  pronto: '¡Ya casi! La app abre el 1 de diciembre. Te esperamos ese día para registrarte y preparar tu racha. 🎨',
  avisos_bloqueados: 'Los avisos están bloqueados en este teléfono. Actívalos en los ajustes: Notificaciones → Reto MM (en Chrome, en el candadito junto a la dirección).',
  avisos_cancelados: 'No se activaron los avisos. Puedes activarlos cuando quieras desde Yo.',
  avisos_no: 'Este teléfono o navegador no permite avisos. En Android usa Chrome; en iPhone, instala la app y ábrela desde el ícono.'
};
const textoError = e => ERRORES[e] || ERRORES.servidor;

/* ---------- estado ---------- */
const E = {
  pj: (p => p && p.forma ? PJ.limpiar(p, true) : null)(leer('personaje')), pjs: {},   // limpiar: pasa los ojos de antes del 13 nov a los nuevos
  sesion: leer('sesion'), correo: leer('correo'), perfil: leer('perfil'),
  guia: leer('guia') || 'digi', borrador: {}, hoy: leer('hoy'), semana: leer('semana'), progreso: leer('progreso'), novedades: null, amigos: null, ranking: null, club: leer('club'), subida: {}, instalar: null
};
const imgGuia = g => 'img/' + (g === 'tradi' ? 'tradi' : 'digi') + '.webp';
const caraGuia = g => 'img/' + (g === 'tradi' ? 'tradi' : 'digi') + '-cara.webp';
const nombreCorto = () => (E.perfil && E.perfil.nombre ? E.perfil.nombre.split(' ')[0] : '');

/* 7 nov 2026: Hoy se vuelve a pintar varias veces mientras llegan los datos (reto, patrocinio, tu semana, votación).
   Antes cada vez subía al inicio y no dejaba bajar a la Chispa. Ahora, si es la MISMA pantalla, se queda donde estabas,
   y si no cambió nada, ni siquiera se vuelve a pintar. */
/* 20 nov 2026 (accesibilidad): #app ya no es aria-live, porque el lector de pantalla volvía a leer la pantalla entera
   en cada repintado de Hoy. Ahora, al cambiar de pantalla, el foco va al título (h1) y el lector dice dónde estás.
   Si es la misma pantalla que se repinta, el foco se queda donde estaba (mismo id o mismo botón). */
let ultimaVista = '', ultimoHtml = '', ultimoTitulo = '';
const hayVentana = () => !!document.querySelector('.velo, .ban-ov, .club-modal');
function pintar(html, alPintar, vista) {
  const misma = !!vista && vista === ultimaVista;
  if (misma && html === ultimoHtml) return;
  const y = window.scrollY, ya = $app.scrollTop;   // en tablets se desplaza la tarjeta (.app), no la página
  const foco = document.activeElement, focoDentro = !!foco && foco !== $app && $app.contains(foco);
  const focoId = focoDentro && foco.id, focoIr = focoDentro && foco.dataset && foco.dataset.ir;
  const ENFOCABLES = 'button, a[href], input, select, textarea, [tabindex="0"]';
  const focoN = focoDentro ? [...$app.querySelectorAll(ENFOCABLES)].indexOf(foco) : -1;
  ultimaVista = vista || ''; ultimoHtml = html;
  $app.innerHTML = html;
  window.scrollTo(0, misma ? y : 0); $app.scrollTop = misma ? ya : 0;
  if (alPintar) alPintar($app);
  const h = $app.querySelector('h1') || $app.querySelector('h2');
  if (h) h.setAttribute('tabindex', '-1');
  const titulo = h ? h.textContent.trim() : '';
  const nueva = !misma && titulo !== ultimoTitulo;
  ultimoTitulo = titulo;
  if (!hayVentana()) {
    let destino = null;
    if (nueva) destino = h;
    else if (focoDentro && !$app.contains(foco)) {   // el elemento con foco se borró al repintar: se busca su reemplazo
      destino = (focoId && document.getElementById(focoId)) || (focoIr && $app.querySelector('[data-ir="' + focoIr + '"]'))
        || (focoN >= 0 && $app.querySelectorAll(ENFOCABLES)[focoN]) || h;
    }
    if (destino) { try { destino.focus({ preventScroll: true }); } catch (x) {} }
  }
  estadoAutorizacion();
}

/* ---------- patrocinio: logo del Reto Aliado y franja «Con el apoyo de» ----------
   Viene del Apps Script aparte (CONFIG.extra), pestañas «Retos» (columnas marca, logo, premio) y «aliados». */
async function cargarPatrocinio() {
  if (!CONFIG.extra) return;
  const PATRO_TTL = 15 * 60000;
  if (!E.patro) {
    const g = leer('patroCache');
    if (g && g.r && Date.now() - g.t < PATRO_TTL) E.patro = g;
  }
  if (E.patro && Date.now() - E.patro.t < PATRO_TTL) return;
  const r = (CONFIG.edge ? await pedirJSON(CONFIG.edge + '/patrocinio', {}, 8000) : null);
  const res = r && r.ok ? r : await pedirExtra({ accion: 'patrocinio' });
  if (!res || !res.ok) return;
  const antes = JSON.stringify(E.patro && E.patro.r);
  E.patro = { t: Date.now(), r: res };
  guardar('patroCache', E.patro);
  if (antes !== JSON.stringify(res) && estaEn === 'hoy' && E.hoy) dibujarHoy(E.hoy);
}
/* 21 nov 2026: en la app de Google Play no se muestran marcas (logo, nombre, banner ni códigos de descuento).
   La app declara audiencia desde 9 años y Play no permite anuncios fuera de sus redes certificadas en esas apps.
   Solo queda un aviso genérico de que hay premio especial. En el navegador todo sigue igual. */
function marcaReto(a) {
  if (PLAY) return null;
  const r = E.patro && E.patro.r && E.patro.r.reto;
  return r && a && r.marca && Number(r.semana) === Number(a.semana) && String(r.temporada) === String(a.temporada) ? r.marca : null;
}
/* ---------- banner del patrocinador mientras se sube el dibujo (6 nov 2026) ----------
   Va incluido en el Reto Aliado. Solo para mayores de edad, a pantalla completa, sin enlace.
   Se ve al menos 4 segundos; después aparece la X. La barra muestra que el dibujo se está subiendo. */
async function cargarBanner(a) {
  if (PLAY || !CONFIG.banner || !E.perfil || E.perfil.mayor !== 'Sí') return;   // 21 nov 2026: nunca en Google Play
  const BAN_TTL = 15 * 60000;
  if (!E.banner) {
    const g = leer('bannerCache');
    if (g && typeof g.t === 'number' && Date.now() - g.t < BAN_TTL) E.banner = { t: g.t, b: g.b || null };
  }
  if (!(E.banner && Date.now() - E.banner.t < BAN_TTL)) {
    const re = CONFIG.edge ? await pedirJSON(CONFIG.edge + '/banner', {}, 8000) : null;
    const r = re && re.ok ? re : await pedirJSON(CONFIG.banner, {}, 15000);
    if (!r.ok && ['red', 'lento', 'saturado', 'servidor'].indexOf(r.error) >= 0) return;
    E.banner = { t: Date.now(), b: r && r.ok ? r.banner : null };
    guardar('bannerCache', { t: E.banner.t, b: E.banner.b });
  }
  const b = E.banner.b;
  const urlSegura = (u, re) => typeof u === 'string' && (re || /^https:\/\//i).test(u.trim()) ? u.trim() : '';
  const bUrl = b && urlSegura(b.url);
  if (b && bUrl && a && Number(b.semana) === Number(a.semana) && String(b.temporada) === String(a.temporada)) {
    if (!E.banner.img) { const img = new Image(); img.src = bUrl; E.banner.img = img; }   // se descarga antes, así sale al instante
    const img = E.banner.img;
    if (!img.complete) {
      await new Promise(ok => {
        const done = () => ok();
        const t = setTimeout(done, 6000);
        img.addEventListener('load', () => { clearTimeout(t); done(); }, { once: true });
        img.addEventListener('error', () => { clearTimeout(t); done(); }, { once: true });
      });
    }
  }
}
function bannerListo(a) {
  const b = E.banner && E.banner.b, img = E.banner && E.banner.img;
  if (!b || !img || !img.complete || !img.naturalWidth || !E.perfil || E.perfil.mayor !== 'Sí') return null;
  return Number(b.semana) === Number(a.semana) && String(b.temporada) === String(a.temporada) ? b : null;
}
function mostrarBanner(b) {
  const MIN = 4000, t0 = Date.now();
  const ov = document.createElement('div');
  ov.className = 'ban-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Presentado por ' + (b.marca || 'nuestra marca aliada'));
  const bUrl = typeof b.url === 'string' && /^https:\/\//i.test(b.url.trim()) ? b.url.trim() : '';
  ov.innerHTML = `<img src="${esc(bUrl)}" alt="${esc(b.descripcion || 'Banner de ' + (b.marca || 'la marca aliada'))}">
    <button type="button" class="ban-x" aria-label="Cerrar" hidden>✕</button>
    <div class="ban-pie"><span class="ban-txt" role="status">Subiendo tu dibujo…</span><div class="ban-barra"><i></i></div><small>Reto presentado por ${esc(b.marca || 'nuestra marca aliada')}</small></div>`;
  document.body.appendChild(ov);
  try { fetch(CONFIG.banner + '?visto=1&t=' + encodeURIComponent(b.temporada) + '&s=' + encodeURIComponent(b.semana), { credentials: 'omit', mode: 'no-cors' }).catch(() => {}); } catch (e) {}   // contador del informe para la marca
  let cerrado = false, avisar = null;
  const x = ov.querySelector('.ban-x');
  const cerrar = () => { if (cerrado) return; cerrado = true; ov.remove(); if (avisar) avisar(); };
  x.addEventListener('click', cerrar);
  setTimeout(() => { if (!cerrado) { x.hidden = false; x.focus(); } }, MIN);
  /* Al terminar la subida: si falló, se quita ya; si salió bien, llena la barra y espera la X (o 4 s más). */
  return ok => new Promise(listo => {
    if (cerrado) return listo();
    if (!ok) { cerrar(); return listo(); }
    avisar = listo;
    ov.querySelector('.ban-txt').textContent = '¡Listo! Tu dibujo ya está en el Padlet';
    ov.querySelector('.ban-barra').classList.add('llena');
    setTimeout(cerrar, Math.max(MIN - (Date.now() - t0), 0) + 4000);
  });
}
/* Pop-up del banner patrocinado al abrir la app cuando el usuario aún no ha subido su dibujo esta semana. */
function mostrarBannerInicio(b) {
  const bUrl = typeof b.url === 'string' && /^https:\/\//i.test(b.url.trim()) ? b.url.trim() : '';
  if (!bUrl) return;
  const ov = document.createElement('div');
  ov.className = 'ban-ini-ov';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-label', 'Reto patrocinado por ' + (b.marca || 'nuestra marca aliada'));
  ov.innerHTML = `<div class="ban-ini-wrap">
      <div class="ban-ini-card">
        <img src="${esc(bUrl)}" alt="${esc(b.descripcion || 'Banner de ' + (b.marca || 'la marca aliada'))}">
        <button type="button" class="ban-x" aria-label="Cerrar">✕</button>
      </div>
      <button type="button" class="btn ban-ini-btn">CONTINUAR</button>
    </div>`;
  document.body.appendChild(ov);
  try { fetch(CONFIG.banner + '?visto=1&t=' + encodeURIComponent(b.temporada) + '&s=' + encodeURIComponent(b.semana), { credentials: 'omit', mode: 'no-cors' }).catch(() => {}); } catch (e) {}
  let cerrado = false;
  const onKey = ev => { if (ev.key === 'Escape') cerrar(); };
  const cerrar = () => {
    if (cerrado) return;
    cerrado = true;
    document.removeEventListener('keydown', onKey);
    ov.remove();
  };
  ov.querySelector('.ban-x').addEventListener('click', cerrar);
  ov.querySelector('.ban-ini-btn').addEventListener('click', cerrar);
  ov.addEventListener('click', ev => { if (ev.target === ov) cerrar(); });
  document.addEventListener('keydown', onKey);
  ov.querySelector('.ban-ini-btn').focus();
}
/* Pop-up alternativo «¡Sé la estrella del reto!» cuando la semana NO tiene banner patrocinado.
   Nunca se muestra en Google Play, ni a la cuenta revisora de Play, ni a menores, ni a miembros activos. */
function mostrarBannerEstrella() {
  const starIco = (fill, sw) => `<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5-4.8-4.6 6.6-.9z" fill="${fill}" stroke="#0B0B0F" stroke-width="${sw}" stroke-linejoin="round"/></svg>`;
  const icoReloj = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="13" r="7.5" fill="#FFFFFF" stroke="#0B0B0F" stroke-width="2.2"/><path d="M12 9.2V13l2.6 1.8" stroke="#0B0B0F" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.2 6.8L7.2 4.2M19.8 6.8l-3-2.6" stroke="#0B0B0F" stroke-width="2.3" stroke-linecap="round"/><path d="M7.5 19.5l-1.5 1.8M16.5 19.5l1.5 1.8" stroke="#0B0B0F" stroke-width="2.1" stroke-linecap="round"/></svg>';
  const icoEscudo = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2.8L4.5 5.8v5.9c0 4.8 3.2 8.4 7.5 9.7 4.3-1.3 7.5-4.9 7.5-9.7V5.8L12 2.8z" fill="#FFFFFF" stroke="#0B0B0F" stroke-width="2.2" stroke-linejoin="round"/><path d="M9 12.2l2.1 2.2 4.1-4.3" stroke="#0B0B0F" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const icoChispa = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M10.5 3l2.1 5.8 5.8 2.1-5.8 2.1-2.1 5.8-2.1-5.8-5.8-2.1 5.8-2.1z" fill="#FFD60A" stroke="#0B0B0F" stroke-width="2" stroke-linejoin="round"/><path d="M18.6 14.5l.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8z" fill="#FFFFFF" stroke="#0B0B0F" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  const icoCorona = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.5 17.5L5 7.5l4.4 4.2L12 5.5l2.6 6.2L19 7.5l1.5 10H3.5z" fill="#FFD60A" stroke="#0B0B0F" stroke-width="2.1" stroke-linejoin="round"/><rect x="4" y="17.5" width="16" height="2.6" rx="1.2" fill="#FFFFFF" stroke="#0B0B0F" stroke-width="1.9"/></svg>';
  const sparkDec = (cls, fill) => `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 2 C54 34 66 46 98 50 C66 54 54 66 50 98 C46 66 34 54 2 50 C34 46 46 34 50 2Z" fill="${fill}"/></svg>`;
  const ov = document.createElement('div');
  ov.className = 'ban-ini-ov';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-labelledby', 'ban-est-t');
  ov.innerHTML = `<div class="ban-ini-wrap ban-est-wrap">
      <div class="ban-ini-card ban-est-card">
        <button type="button" class="ban-x" aria-label="Cerrar">✕</button>
        ${sparkDec('ban-est-sp s1', '#FFD60A')}${sparkDec('ban-est-sp s2', '#84D7DF')}
        <div class="ban-est-stars" aria-hidden="true">
          <img class="side" src="img/estrella-1.webp" alt="" width="44" height="38">
          <img class="mid" src="img/estrella-3.webp" alt="" width="58" height="58">
          <img class="side" src="img/estrella-6.webp" alt="" width="44" height="42">
        </div>
        <span class="ban-est-pill">${starIco('#0B0B0F', 1.6)}ESTRELLA DEL RETO</span>
        <h2 class="ban-est-h" id="ban-est-t">¡Sé la estrella <span>del reto!</span></h2>
        <p class="ban-est-sub">Disfruta más ventajas cada semana y apoya el crecimiento del reto.</p>
        <div class="ban-est-grid">
          <div class="ban-est-item"><span class="ban-est-ico y">${icoReloj}</span><b>Reto 24 h antes</b></div>
          <div class="ban-est-item"><span class="ban-est-ico c">${icoEscudo}</span><b>2 protectores al mes</b></div>
          <div class="ban-est-item"><span class="ban-est-ico p">${icoChispa}</span><b>Chispa del día Pro</b></div>
          <div class="ban-est-item"><span class="ban-est-ico l">${icoCorona}</span><b>Exclusivos Estrella</b></div>
        </div>
        <div class="ban-est-price">
          <strong>$3 al mes</strong>
          <span>Patreon, Pago Móvil, Binance o Zinli</span>
        </div>
        <button type="button" class="ban-est-cta" id="ban-est-ir">${starIco('#FFFFFF', 2.1)}QUIERO SER ESTRELLA DEL RETO</button>
        <p class="ban-est-note">Participar en el reto semanal es gratis siempre.</p>
      </div>
      <button type="button" class="btn ban-ini-btn ban-est-cont">CONTINUAR</button>
    </div>`;
  document.body.appendChild(ov);
  let cerrado = false;
  const onKey = ev => { if (ev.key === 'Escape') cerrar(); };
  const cerrar = () => {
    if (cerrado) return;
    cerrado = true;
    document.removeEventListener('keydown', onKey);
    ov.remove();
  };
  ov.querySelector('.ban-x').addEventListener('click', cerrar);
  ov.querySelector('.ban-est-cont').addEventListener('click', cerrar);
  ov.querySelector('#ban-est-ir').addEventListener('click', () => { cerrar(); ir('club'); });
  ov.addEventListener('click', ev => { if (ev.target === ov) cerrar(); });
  document.addEventListener('keydown', onKey);
  ov.querySelector('#ban-est-ir').focus();
}
function ventanaBannerInicio(a) {
  if (ventanaAuto || PLAY || estaEn !== 'hoy' || !a || yaSubio() || bloqueado() || document.querySelector('.velo, .ban-ov, .ban-ini-ov')) return false;
  const dia = new Date(ahora() - 4 * 36e5).toISOString().slice(0, 10);
  const clave = dia + ':' + semanaId(a);
  if (leer('bannerInicio') === clave) return false;
  const b = bannerListo(a);
  if (b) {
    guardar('bannerInicio', clave);
    ventanaAuto = true;
    mostrarBannerInicio(b);
    return true;
  }
  if (PLAY) return false;   // nunca en Google Play / prueba cerrada Alpha
  if (String(E.correo || '').trim().toLowerCase() === 'inforetocreativofest@gmail.com') return false;   // nunca a la cuenta revisora de Google Play
  if (!esMayor() || (E.club && E.club.activo)) return false;   // nunca a menores ni a quienes ya son Estrella del reto
  if (leer('promoClub') === dia) return false;
  guardar('bannerInicio', clave);
  guardar('promoClub', dia);
  ventanaAuto = true;
  mostrarBannerEstrella();
  return true;
}
/* 8 nov 2026: pantalla «Subiendo tu dibujo…» cuando la semana NO tiene banner de marca.
   Con tu guía (Tradi o Digi) y, si corresponde, la promo de Estrella del reto (mismas reglas: solo mayores,
   nunca miembros, nunca en Google Play, 1 vez al día). Mientras sube, la promo no tiene botón (para no salir a mitad). */
function mostrarCarga() {
  const promo = promoClub(), t0 = Date.now(), MIN = 2500;
  const ov = document.createElement('div');
  ov.className = 'carga-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Subiendo tu dibujo');
  ov.innerHTML = `<div class="carga-caja">
      <img class="carga-guia" src="${imgGuia(E.guia)}" alt="" width="130" height="125">
      <span class="ban-txt" role="status">Subiendo tu dibujo al Padlet…</span>
      <div class="ban-barra"><i></i></div>
      <small class="carga-nota">No cierres la app, tarda unos segundos.</small>
      ${promo ? `<div class="carga-promo">${bannerClub('Mientras sube… ¿conoces Estrella del&nbsp;reto?')}</div>` : ''}
      <div class="carga-btns" hidden>${promo ? '<button type="button" class="btn amarillo" id="cg-club">★ CONOCER ESTRELLA DEL RETO</button>' : ''}<button type="button" class="btn blanco" id="cg-seguir">CONTINUAR</button></div>
    </div>`;
  const cb = ov.querySelector('#ch-club-b'); if (cb) cb.remove();
  document.body.appendChild(ov);
  return ok => new Promise(listo => {
    const cerrar = club => { ov.remove(); listo(club); };
    if (!ok) return cerrar(false);
    ov.querySelector('.ban-txt').textContent = '¡Listo! Tu dibujo ya está en el Padlet 🎉';
    ov.querySelector('.ban-barra').classList.add('llena');
    ov.querySelector('.carga-nota').hidden = true;
    if (!promo) return setTimeout(() => cerrar(false), Math.max(MIN - (Date.now() - t0), 900));
    const bt = ov.querySelector('.carga-btns'); bt.hidden = false;
    ov.querySelector('#cg-club').addEventListener('click', () => cerrar(true));
    ov.querySelector('#cg-seguir').addEventListener('click', () => cerrar(false));
    ov.querySelector('#cg-seguir').focus();
  });
}
function franjaAliados() {
  if (PLAY || !E.perfil || E.perfil.mayor !== 'Sí') return '';   // 21 nov 2026: nunca en Google Play   // 9 nov 2026: los menores nunca reciben ofertas (tampoco códigos de descuento)
  const al = ((E.patro && E.patro.r && E.patro.r.aliados) || []).filter(x => x.codigo);
  if (!al.length) return '';
  return `<div class="codigos-app"><strong>🏷️ Descuentos para la comunidad</strong>${al.map(x => `<div class="codigo-app">${x.logo ? `<img src="${esc(x.logo)}" alt="${esc(x.nombre)}" height="30">` : ''}<span><b>${esc(x.nombre)}</b>${x.descuento ? ': ' + esc(x.descuento) : ''}</span><button type="button" class="codigo-btn" data-codigo="${esc(x.codigo)}" aria-label="Copiar el código ${esc(x.codigo)}">${esc(x.codigo)} <small>Copiar</small></button></div>`).join('')}</div>`;
}
/* Los dos contadores de arriba: al tocarlos explican qué cuentan (7 nov 2026). */
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-explica]');
  if (!b) return;
  aviso(b.dataset.explica === 'chispas'
    ? '✦ Chispas: días seguidos haciendo la Chispa del día. Es aparte de tu racha.'
    : '🔥 Racha del reto: semanas seguidas subiendo tu dibujo. Esta es la que cuenta para el reto.');
});
/* 4 dic 2026: en iPhone, wa.me sin número a veces abre el último chat SIN el mensaje (lo vio Stefany).
   Donde el teléfono tiene menú de compartir, el mensaje para el representante sale por ahí: elige WhatsApp y el chat,
   y el texto ya va escrito. Si no hay menú (computadora), sigue el enlace de WhatsApp de siempre. */
document.addEventListener('click', ev => {
  const a = ev.target.closest && ev.target.closest('a[href^="https://wa.me/?text="]');
  if (!a || !navigator.share) return;
  let texto = '';
  try { texto = decodeURIComponent(a.getAttribute('href').split('?text=')[1] || ''); } catch (e) { return; }
  if (!texto) return;
  ev.preventDefault();
  navigator.share({ text: texto }).catch(e => { if (!e || e.name !== 'AbortError') location.href = a.href; });
});
/* Copiar el código de descuento de un aliado (funciona en cualquier pantalla que lo muestre). */
document.addEventListener('click', async ev => {
  const b = ev.target.closest && ev.target.closest('[data-codigo]');
  if (!b) return;
  const c = b.dataset.codigo;
  try { await navigator.clipboard.writeText(c); aviso('Código ' + c + ' copiado. Úsalo al comprar.'); }
  catch (e) { aviso('Tu código es ' + c); }
});

/* ---------- autorización del representante: en qué va, reenviar el correo y rebotes ----------
   Usa el Apps Script aparte (CONFIG.extra). Se consulta como mucho una vez por minuto. */
let autCache = null, autPidiendo = false;
async function estadoAutorizacion(forzar) {
  autPedirEnlace();   // 6 dic 2026: enlace de un solo paso (no espera)
  const caja = $app.querySelector('[data-aut-estado]');
  if (!caja || !E.sesion) return;
  if (!CONFIG.extra) { caja.innerHTML = cajaAutTexto({ estado: 'sin_extra' }); return; }
  if (autCache && !forzar && Date.now() - autCache.t < 6e4) { caja.innerHTML = cajaAutTexto(autCache.r); conectarAut(caja); return; }
  caja.innerHTML = cajaAutTexto(autCache ? autCache.r : { estado: 'sin_extra' });
  if (autPidiendo) return;
  autPidiendo = true;
  const r = await pedirExtra({ accion: 'autorizacion_estado', sesion: E.sesion });
  autPidiendo = false;
  if (!r || !r.ok) return;
  autCache = { t: Date.now(), r };
  const ahora = $app.querySelector('[data-aut-estado]');
  if (ahora) { ahora.innerHTML = cajaAutTexto(r); conectarAut(ahora); }
  if (r.estado === 'confirmada' && E.perfil && E.perfil.bloqueado) {   // ya confirmó: refresca el perfil para desbloquear
    const p = await api('perfil', { sesion: E.sesion });
    if (p.ok) { E.perfil = p.perfil; guardar('perfil', E.perfil); if (!bloqueado()) { aviso('🎉 ¡Tu representante confirmó! Ya puedes subir tus dibujos.'); ir(estaEn || 'hoy'); } }
  }
}
function cajaAutTexto(r) {
  const spam = 'Si no lo ve, que revise <b>spam</b> y <b>Promociones</b> y agregue retocreativofest@gmail.com a sus contactos.';
  const unPaso = autEnlaceVigente();   // 6 dic 2026: con el enlace nuevo no hay correo que confirmar
  if (r.estado === 'confirmada') return '<span class="aut-t">✅ Tu representante ya confirmó. Estamos desbloqueando tu cuenta…</span>';
  if (unPaso && (r.estado === 'pendiente' || r.estado === 'rebotado')) return '<span class="aut-t">📬 Tu representante llenó el formulario, pero no ha confirmado el correo. Mándale el enlace nuevo con el botón de abajo: autoriza en un solo paso, sin correo.</span>';
  if (unPaso) return '<span class="aut-t">Tu representante todavía no te autoriza. Mándale el enlace por WhatsApp con el botón de abajo: lo hace en un solo paso, sin correos.</span>';
  if (r.estado === 'pendiente') return `<span class="aut-t">📬 Le enviamos el correo a <b>${esc(r.correo)}</b>. ${spam}</span>
    ${r.reenviosQuedan > 0 ? '<button type="button" class="btn blanco chico" data-reenviar>✉️ REENVIAR EL CORREO</button>' : '<span class="aut-t">Hoy ya reenviamos el correo varias veces. Mañana puedes reenviarlo otra vez.</span>'}`;
  if (r.estado === 'rebotado') return `<span class="aut-t aut-alerta">⚠️ El correo de tu representante (<b>${esc(r.correo)}</b>) no recibió nuestro mensaje: puede estar lleno o mal escrito. Pídele que llene el formulario otra vez con otro correo.</span>`;
  if (r.estado === 'sin_formulario') return '<span class="aut-t">Tu representante todavía no llena el formulario. Mándaselo por WhatsApp con el botón de abajo.</span>';
  return `<span class="aut-t">Cuando tu representante llene el formulario, le llega un correo de retocreativofest@gmail.com para confirmar. ${spam}</span>`;
}
function conectarAut(caja) {
  const b = caja.querySelector('[data-reenviar]');
  if (!b) return;
  b.addEventListener('click', async () => {
    b.disabled = true; b.textContent = 'Reenviando…';
    const r = await pedirExtra({ accion: 'autorizacion_reenviar', sesion: E.sesion });
    if (r.ok) { aviso('✉️ Listo: le reenviamos el correo a ' + r.correo + '.'); autCache = null; return estadoAutorizacion(true); }
    const msj = { limite_reenvio: 'Hoy ya reenviamos el correo 3 veces. Intenta mañana.', espera_reenvio: 'Acabamos de reenviarlo. Espera 10 minutos antes de pedirlo otra vez.', rebotado: 'Ese correo no recibe mensajes. Tu representante tiene que llenar el formulario con otro correo.', confirmada: '¡Tu representante ya confirmó!', limite: ERRORES.limite, sesion: ERRORES.sesion };
    aviso(msj[r.error] || textoError(r.error));
    autCache = null; estadoAutorizacion(true);
  });
}
const on = (sel, ev, fn) => { const el = $app.querySelector(sel); if (el) el.addEventListener(ev, fn); return el; };

/* 14 nov 2026: el navegador interno de Instagram, TikTok o Facebook no deja «Continuar con Google» (Google lo bloquea).
   Detectarlo y pedir que abran la app en Chrome o Safari ahorra correos con código (100 al día en la cuenta gratis). */
function navInterno() {
  const ua = navigator.userAgent || '';
  if (/Instagram/i.test(ua)) return 'Instagram';
  if (/musical_ly|TikTok|BytedanceWebview|Trill/i.test(ua)) return 'TikTok';
  if (/FBAN|FBAV|FB_IAB|FB4A|FBIOS/i.test(ua)) return 'Facebook';
  if (/Snapchat/i.test(ua)) return 'Snapchat';
  if (/\bTwitter|LinkedInApp|Line\//i.test(ua)) return 'esa app';
  return '';
}
function avisoNavInterno() {
  const app = navInterno();
  if (!app) return '';
  const android = /android/i.test(navigator.userAgent);
  const chrome = 'intent://' + location.host + location.pathname + '#Intent;scheme=https;package=com.android.chrome;end';
  return `<div class="caja rosa" role="note"><strong class="t">Ábrela en ${android ? 'Chrome' : 'Safari'} para entrar con Google</strong>Estás dentro de ${esc(app)} y ahí Google no deja iniciar sesión. ${android
    ? 'Toca «Abrir en Chrome».'
    : 'Toca los tres puntos (⋯) de arriba y elige «Abrir en el navegador», o copia el enlace y pégalo en Safari.'} El enlace es <b>retocreativofest.com/app</b>.
    <div class="par" style="margin-top:10px">${android ? `<a class="btn amarillo chico" href="${chrome}">ABRIR EN CHROME</a>` : ''}<button type="button" class="btn blanco chico" id="nav-copiar">COPIAR ENLACE</button></div></div>`;
}

/* ---------- bienvenida ---------- */
function vistaBienvenida(error) {
  E.login = false;
  if (ONB) return onbBienvenida(error);
  const d = E.guia !== 'tradi';
  pintar(`
    <div class="hero">
      <span class="caja" style="background:var(--amarillo);border-width:2px;border-radius:999px;padding:3px 12px;font-size:12px">#RetoMenteMilenial · Temporada 2027</span>
      <h1>¡Dibuja cada semana con Tradi y Digi!</h1>
      <div class="guias">
        <img src="img/digi.webp" alt="Digi dibujando en su tableta" class="${d ? 'on' : 'off'}" width="120" height="116">
        <img src="img/tradi.webp" alt="Tradi dibujando en papel" class="${d ? 'off' : 'on'}" width="113" height="116">
      </div>
    </div>
    <div class="cont">
      ${leer('canjePendiente') ? `<div class="caja crema">★ Traes tu código del Club (<b>${esc(leer('canjePendiente'))}</b>) listo. Entra a tu cuenta y activamos tu mes de Estrella del reto al instante.</div>` : ''}
      ${leer('invitacion') ? `<div class="caja crema">👋 <b>@${esc(leer('invitacion'))}</b> te invitó al reto. Crea tu cuenta y te ayudamos a agregarlo.</div>` : ''}
      <div class="caja">Mira el reto de la semana, sube tu dibujo al <b>Padlet</b> y cuida tu racha con tus amigos.</div>
      <div class="fila-t"><strong>Elige tu guía</strong><span>Puedes cambiarla cuando quieras</span></div>
      <div class="par">
        <button type="button" class="guia-btn" data-guia="digi" aria-pressed="${d}"><strong>Digi${d ? ' ✓' : ''}</strong></button>
        <button type="button" class="guia-btn" data-guia="tradi" aria-pressed="${!d}"><strong>Tradi${d ? '' : ' ✓'}</strong></button>
      </div>
      ${error ? `<div class="error" role="alert">${esc(error)}</div>` : ''}
      ${avisoNavInterno()}
      <button type="button" class="btn google" id="g">${ICO.google} Continuar con Google</button>
      <button type="button" class="enlace" id="c">Entrar con mi correo (te mandamos un código)</button>
      <p class="nota" style="text-align:center">¿Ya tienes cuenta? <button type="button" class="enlace" id="ya">Inicia sesión</button></p>
      <span class="nota">Usamos tu correo solo para tu cuenta del reto. Nunca vemos tu contraseña. <a href="${web(CONFIG.web + '/privacidad.html')}" target="_blank" rel="noopener">Privacidad</a></span>
    </div>`, root => {
    root.querySelectorAll('[data-guia]').forEach(b => b.addEventListener('click', () => { E.guia = b.dataset.guia; guardar('guia', E.guia); vistaBienvenida(); }));
    on('#g', 'click', entrarGoogle);
    on('#c', 'click', () => vistaCorreo());
    on('#ya', 'click', () => vistaLogin());
    on('#nav-copiar', 'click', async () => {
      try { await navigator.clipboard.writeText('https://' + location.host + location.pathname); aviso('Enlace copiado. Pégalo en Chrome o Safari.'); }
      catch (e) { aviso('Escribe retocreativofest.com/app en Chrome o Safari.'); }
    });
  });
}

async function entrarGoogle(ev) {
  const b = ev.currentTarget; b.disabled = true; b.lastChild.textContent = ' Abriendo Google…';
  let r;
  try {
    const { googleIdToken } = await import('./google.js?v=2');
    const g = await googleIdToken();
    b.lastChild.textContent = ' Entrando…';
    r = await api('entrar_google', { idToken: g.idToken });
  } catch (e) {
    const cancelado = e && /popup-closed|cancelled-popup/.test(e.code || '');
    return volverInicio(cancelado ? '' : 'No se pudo abrir Google en este teléfono. Prueba «Entrar con mi correo».');
  }
  if (!r.ok) return volverInicio(textoError(r.error));
  despuesDeEntrar(r);
}

function despuesDeEntrar(r) {
  E.sesion = r.sesion; E.correo = r.correo; E.perfil = r.perfil;
  guardar('sesion', E.sesion); guardar('correo', E.correo); guardar('perfil', E.perfil);
  canjearPendiente();
  if (r.perfil.completo) return ir('hoy');
  E.borrador = { nombre: r.perfil.nombre || r.perfil.sugerido || '', usuario: r.perfil.usuario || '' };
  /* 6 dic 2026: si vino por «Inicia sesión» y ese correo no tenía cuenta, se le avisa en el paso 1 (puede haberse registrado con otro). */
  E.borrador.sinCuenta = !!E.login && !r.perfil.usuario && !r.perfil.mayor;
  if (ONB) return onbPaso('guia');
  vistaPerfil();
}

/* ---------- iniciar sesión (6 dic 2026, pedido de Stefany) ----------
   Quien ya tiene cuenta entra por el mismo camino (el servidor la reconoce por el correo y lo lleva directo a Hoy).
   Esta pantalla solo lo dice claro y le recuerda usar el mismo correo, para que no se cree una cuenta nueva. */
function volverInicio(error) { return E.login ? vistaLogin(error) : vistaBienvenida(error); }
function vistaLogin(error) {
  E.login = true;
  pintar(`<main class="onb">${ONB_DESTELLOS}<div class="onb-c">
    <h1 class="onb-q">¡Hola de&nbsp;<span class="y">nuevo</span>!</h1>
    <div class="onb-guias"><img src="img/digi.webp" alt="Digi dibujando en su tableta" width="120" height="116"><img src="img/tradi.webp" alt="Tradi dibujando en papel" width="113" height="116"></div>
    <p class="onb-s">Entra con el mismo Google o el mismo correo que usaste al&nbsp;registrarte.</p>
    ${error ? `<div class="error" role="alert">${esc(error)}</div>` : ''}
    ${avisoNavInterno()}
    <button type="button" class="onb-b blanco google" id="g">${ICO.google} Entrar con Google</button>
    <button type="button" class="onb-lk" id="c">Entrar con mi correo</button>
    <p class="onb-ya">¿No tienes cuenta? <button type="button" id="nueva">Regístrate</button></p>
  </div></main>`, () => {
    on('#g', 'click', entrarGoogle);
    on('#c', 'click', () => vistaCorreo());
    on('#nueva', 'click', () => vistaBienvenida());
    on('#nav-copiar', 'click', async () => {
      try { await navigator.clipboard.writeText('https://' + location.host + location.pathname); aviso('Enlace copiado. Pégalo en Chrome o Safari.'); }
      catch (e) { aviso('Escribe retocreativofest.com/app en Chrome o Safari.'); }
    });
  }, 'login');
}

/* ---------- bienvenida nueva (3 dic 2026, maqueta v14 aprobada por Stefany) ----------
   Fondo oscuro, una pregunta por pantalla y el personaje al azar como guía:
   1 guía → 2 edad → 3 @usuario y dónde vives → 4 técnica → «Tu primera misión» (mayores) o «Falta tu representante» (menores).
   Estado o país, cumpleaños, WhatsApp y ofertas se piden después del primer dibujo (tarjeta en Hoy).
   Si algo falla, ONB = false vuelve al registro anterior (vistaBienvenida, vistaPerfil y vistaEdad siguen aquí). */
const ONB = true;
const ICO_ONB = {
  dado: '<svg class="ico" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5" fill="#fff" stroke="#0B0B0F" stroke-width="2.2"/><circle cx="8.6" cy="8.6" r="1.7" fill="#0B0B0F"/><circle cx="12" cy="12" r="1.7" fill="#0B0B0F"/><circle cx="15.4" cy="15.4" r="1.7" fill="#0B0B0F"/></svg>',
  enviar: '<svg class="ico" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.2L21 3l-6.8 18-3.1-7.1z" fill="#fff" stroke="#0B0B0F" stroke-width="2.1" stroke-linejoin="round"/><path d="M11.1 13.9L21 3" stroke="#0B0B0F" stroke-width="2.1" stroke-linecap="round"/></svg>',
  campana: '<svg class="ico" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16.6V11.2a6 6 0 0 1 12 0v5.4l1.8 2.2H4.2z" fill="#FFD60A" stroke="#0B0B0F" stroke-width="2.1" stroke-linejoin="round"/><circle cx="12" cy="20.6" r="1.9" fill="#F0479B" stroke="#0B0B0F" stroke-width="1.6"/><circle cx="12" cy="4.4" r="1.3" fill="#0B0B0F"/></svg>',
  chispa: '<svg class="ico" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 3l2.1 5.8 5.8 2.1-5.8 2.1-2.1 5.8-2.1-5.8-5.8-2.1 5.8-2.1z" fill="#FFD60A" stroke="#0B0B0F" stroke-linejoin="round" stroke-linecap="round" stroke-width="2"/><path d="M18.5 14.5l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z" fill="#F0479B" stroke="#0B0B0F" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.5"/></svg>'
};
/* Destellos de 4 puntas, lejos de los bordes y de los textos (pedido del 2 dic). */
const ONB_DESTELLOS = '<span class="onb-d" style="top:14%;left:12%"></span><span class="onb-d rosa" style="top:20%;right:14%"></span>';
const onbPj = () => { const b = E.borrador; if (!b.pj) b.pj = E.pj && !E.pjTemporal ? E.pj : PJ.limpiar(PJ.nuevo(), false); return b.pj; };
const onbHeroe = (tam) => `<div class="onb-heroe ${tam || ''}" aria-hidden="true">${PJ.svg(onbPj())}</div>`;
const onbTop = (n, volver) => `<div class="onb-top">${volver ? `<button type="button" class="onb-volver" id="onb-v" aria-label="Volver">${ICO.volver}</button>` : '<span></span>'}<span>${n} de 4</span><span class="onb-dots" aria-hidden="true">${[1, 2, 3, 4].map(i => `<i class="${i === n ? 'on' : ''}"></i>`).join('')}</span></div>`;
function onbPintar(html, alPintar, vista) {
  pintar(`<main class="onb">${ONB_DESTELLOS}<div class="onb-c">${html}</div></main>`, root => {
    on('#onb-v', 'click', () => onbPaso(({ edad: 'guia', usuario: 'edad', tecnica: 'usuario' })[E.onbPaso] || 'guia'));
    if (alPintar) alPintar(root);
  }, vista || 'onb-' + (E.onbPaso || ''));
}

function onbBienvenida(error) {
  onbPintar(`
    <span class="onb-tag">#RetoMenteMilenial</span>
    <h1 class="onb-tit3"><span>Dibuja</span><span>cada</span><span class="y">semana</span></h1>
    <div class="onb-guias"><img src="img/digi.webp" alt="Digi dibujando en su tableta" width="120" height="116"><img src="img/tradi.webp" alt="Tradi dibujando en papel" width="113" height="116"></div>
    ${leer('canjePendiente') ? `<p class="onb-s">★ Traes tu código <b>${esc(leer('canjePendiente'))}</b> listo para activar 1 mes de Estrella del reto.</p>` : ''}
    ${leer('invitacion') ? `<p class="onb-s">@${esc(leer('invitacion'))} te invitó al reto.</p>` : ''}
    ${error ? `<div class="error" role="alert">${esc(error)}</div>` : ''}
    ${avisoNavInterno()}
    <button type="button" class="onb-b blanco google" id="g">${ICO.google} Continuar con Google</button>
    <button type="button" class="onb-lk" id="c">Entrar con mi correo</button>
    <p class="onb-ya">¿Ya tienes cuenta? <button type="button" id="ya">Inicia sesión</button></p>
    <a class="onb-priv" href="${web(CONFIG.web + '/privacidad.html')}" target="_blank" rel="noopener">Privacidad</a>`, () => {
    on('#g', 'click', entrarGoogle);
    on('#c', 'click', () => vistaCorreo());
    on('#ya', 'click', () => vistaLogin());
    on('#nav-copiar', 'click', async () => {
      try { await navigator.clipboard.writeText('https://' + location.host + location.pathname); aviso('Enlace copiado. Pégalo en Chrome o Safari.'); }
      catch (e) { aviso('Escribe retocreativofest.com/app en Chrome o Safari.'); }
    });
  }, 'onb-bienvenida');
}

function onbPaso(paso, error) {
  E.onbPaso = paso;
  const b = E.borrador || (E.borrador = {});
  if (paso === 'guia') return onbPintar(`
    ${onbTop(1)}
    ${onbHeroe('xl')}
    <h1 class="onb-q">¡Este es tu&nbsp;<span class="y">guía</span>!</h1>
    <p class="onb-s">Lo cambias cuando quieras en&nbsp;Yo.</p>
    <div class="onb-ops"><button type="button" class="onb-op" id="otro">${ICO_ONB.dado} Otro</button><button type="button" class="onb-op on" id="ok">¡Me gusta!</button></div>
    ${b.sinCuenta && E.correo ? `<div class="caja crema onb-aviso" role="status">No encontramos una cuenta con <b>${esc(E.correo)}</b>. Si te registraste con otro correo, toca «Cambiar de cuenta». Si no, sigue y crea la tuya.</div>` : ''}
    ${E.correo ? `<p class="onb-cuenta">${esc(E.correo)} · <button type="button" id="salir">Cambiar de cuenta</button></p>` : ''}`, () => {
    on('#salir', 'click', () => cerrarSesion());
    on('#otro', 'click', () => { b.pj = PJ.limpiar(PJ.nuevo(), false); onbPaso('guia'); });
    on('#ok', 'click', () => onbPaso('edad'));
  });

  if (paso === 'edad') {
    const anioHoy = new Date(ahora() - 4 * 36e5).getUTCFullYear();
    /* 3 dic 2026 (revisión): quien nació en el año que hoy cumple 18 (p. ej. 2008 en 2026) solo es mayor si ya pasó su
       cumpleaños. Sin la fecha, el servidor supone el 31 de diciembre y lo rechazaba: se pide día y mes solo en ese caso. */
    const justo = b.mayor === 'Sí' && String(b.anio) === String(anioHoy - 18);
    const [cm, cd] = String(b.cumple || '').split('-');
    return onbPintar(`
      ${onbTop(2, true)}
      ${onbHeroe()}
      <h1 class="onb-q">¿Cuántos <span class="y">años</span> tienes?</h1>
      <div class="onb-ops"><button type="button" class="onb-op" data-m="Sí" aria-pressed="${b.mayor === 'Sí'}">18 o más</button><button type="button" class="onb-op" data-m="No" aria-pressed="${b.mayor === 'No'}">Menos de 18</button></div>
      ${b.mayor === 'Sí' ? `<label class="onb-campo" for="anio">¿En qué año naciste?
        <select id="anio"><option value="">Elige el año</option>${Array.from({ length: 83 }, (_, i) => anioHoy - 18 - i).map(y => `<option ${String(b.anio) === String(y) ? 'selected' : ''}>${y}</option>`).join('')}</select></label>
        ${justo ? `<label class="onb-campo">¿Cuándo es tu cumpleaños?
          <span class="onb-ops"><select class="onb-sel" id="cd" aria-label="Día"><option value="">Día</option>${Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0')).map(d => `<option value="${d}" ${cd === d ? 'selected' : ''}>${Number(d)}</option>`).join('')}</select><select class="onb-sel" id="cm" aria-label="Mes"><option value="">Mes</option>${MESES.map((m, i) => `<option value="${String(i + 1).padStart(2, '0')}" ${cm === String(i + 1).padStart(2, '0') ? 'selected' : ''}>${m}</option>`).join('')}</select></span></label>` : ''}
        ${error ? `<div class="error" role="alert">${esc(error)}</div>` : ''}
        <button type="button" class="onb-b" id="sig">SIGUIENTE</button>` : ''}`, root => {
      root.querySelectorAll('[data-m]').forEach(x => x.addEventListener('click', () => {
        b.mayor = x.dataset.m;
        if (b.mayor === 'No') { b.anio = ''; return onbPaso('usuario'); }
        onbPaso('edad');
        const s = $app.querySelector('#anio'); if (s) s.focus();
      }));
      const leerCumple = () => { const d = root.querySelector('#cd'), m = root.querySelector('#cm'); if (d && m) b.cumple = d.value && m.value ? m.value + '-' + d.value : ''; };
      root.querySelectorAll('#cd, #cm').forEach(x => x.addEventListener('change', () => { const e = root.querySelector('.error'); if (e) e.remove(); }));
      on('#anio', 'change', ev => { leerCumple(); b.anio = ev.target.value; if (String(b.anio) !== String(anioHoy - 18)) b.cumple = ''; onbPaso('edad'); });
      on('#sig', 'click', () => {
        leerCumple();
        b.anio = ($app.querySelector('#anio') || {}).value || '';
        if (!b.anio) return onbPaso('edad', ERRORES.anio);
        if (String(b.anio) === String(anioHoy - 18)) {
          if (!b.cumple || !fechaValida(b.cumple)) return onbPaso('edad', 'Elige el día y el mes de tu cumpleaños.');
          const hoy = new Date(ahora() - 4 * 36e5).toISOString().slice(5, 10);
          if (hoy < b.cumple) return onbPaso('edad', 'Con esa fecha todavía no tienes 18. Elige «Menos de 18».');
        } else b.cumple = '';
        onbPaso('usuario');
      });
    });
  }

  if (paso === 'usuario') {
    const menor = b.mayor === 'No';
    const pideNombre = (!menor || b.pedirNombre) && (b.nombre || '').trim().length < 2;   // con Google ya viene; con el correo, no
    return onbPintar(`
      ${onbTop(3, true)}
      ${onbHeroe('s')}
      <h1 class="onb-q">${menor ? 'Inventa' : 'Elige'} tu <span class="y">@usuario</span></h1>
      ${menor ? '<p class="onb-s">Ni tu nombre ni tu Instagram.</p>' : ''}
      ${pideNombre ? `<input class="onb-in" id="nom" type="text" autocomplete="name" maxlength="60" placeholder="${menor ? 'Tu nombre' : 'Tu nombre y apellido'}" aria-label="Tu nombre" value="${esc(b.nombre || '')}">` : ''}
      <input class="onb-in" id="usr" type="text" autocapitalize="none" autocomplete="username" spellcheck="false" maxlength="31" placeholder="${menor ? '@lapiz.veloz' : '@tu.usuario'}" aria-label="Tu nombre de usuario" value="${b.usuario ? '@' + esc(b.usuario) : ''}">
      <p class="onb-s fuerte">¿Dónde vives?</p>
      <div class="onb-ops"><button type="button" class="onb-op" data-vz="Sí" aria-pressed="${b.venezuela === 'Sí'}">Venezuela</button><button type="button" class="onb-op" data-vz="No" aria-pressed="${b.venezuela === 'No'}">Otro país</button></div>
      ${!menor && b.venezuela === 'Sí' ? `<select class="onb-sel" id="est" aria-label="¿En qué estado vives?"><option value="">¿En qué estado?</option>${ESTADOS.map(x => `<option ${b.estado === x ? 'selected' : ''}>${x}</option>`).join('')}</select>` : ''}
      ${!menor && b.venezuela === 'No' ? `<select class="onb-sel" id="pais" aria-label="¿En qué país vives?"><option value="">¿En qué país?</option>
        <optgroup label="Más frecuentes">${PAISES_FRECUENTES.map(x => `<option ${b.pais === x ? 'selected' : ''}>${x}</option>`).join('')}</optgroup>
        <optgroup label="Todos los países">${PAISES.filter(x => PAISES_FRECUENTES.indexOf(x) < 0).map(x => `<option ${b.pais === x ? 'selected' : ''}>${x}</option>`).join('')}<option ${b.pais === OTRO_PAIS ? 'selected' : ''}>${OTRO_PAIS}</option></optgroup></select>` : ''}
      ${error ? `<div class="error" role="alert">${esc(error)}</div>` : ''}
      <button type="button" class="onb-b" id="sig">SIGUIENTE</button>`, root => {
      const norm = u => u.trim().replace(/^@+/, '').toLowerCase();
      const leerCampos = () => {
        const n = root.querySelector('#nom'); if (n) b.nombre = n.value.trim().replace(/\s+/g, ' ');
        b.usuario = norm(root.querySelector('#usr').value);
        const e = root.querySelector('#est'); if (e) b.estado = e.value;
        const pa = root.querySelector('#pais'); if (pa) b.pais = pa.value;
      };
      root.querySelectorAll('[data-vz]').forEach(x => x.addEventListener('click', () => { leerCampos(); b.venezuela = x.dataset.vz; onbPaso('usuario'); }));
      root.querySelectorAll('#est, #pais').forEach(x => x.addEventListener('change', () => { const e = root.querySelector('.error'); if (e) e.remove(); }));
      on('#sig', 'click', () => {
        leerCampos();
        if (pideNombre && (b.nombre || '').length < 2) return onbPaso('usuario', ERRORES.nombre);
        if (!/^[a-z0-9._]{3,30}$/.test(b.usuario)) return onbPaso('usuario', ERRORES.usuario_invalido);
        if (!b.venezuela) return onbPaso('usuario', 'Elige dónde vives.');
        /* 3 dic 2026 (Stefany): el estado o el país de los mayores se pide aquí y no después del primer dibujo:
           las marcas lo necesitan aunque la persona nunca suba. Los menores lo dan cuando su representante confirma. */
        if (!menor && b.venezuela === 'Sí' && !b.estado) return onbPaso('usuario', ERRORES.estado);
        if (!menor && b.venezuela === 'No' && !b.pais) return onbPaso('usuario', ERRORES.pais);
        if (b.nombre) guardar('nombreLocal', b.nombre.split(' ')[0]);   // solo en este teléfono (para el menor, después del permiso)
        onbPaso('tecnica');
      });
    });
  }

  if (paso === 'tecnica') return onbPintar(`
    ${onbTop(4, true)}
    ${onbHeroe()}
    <h1 class="onb-q">¿Qué <span class="y">técnica</span> usas más?</h1>
    <p class="onb-s">La marcamos sola cuando subas tu&nbsp;dibujo.</p>
    <div class="onb-tec"><button type="button" data-t="Digital" aria-pressed="${b.tecnica === 'Digital'}"><img src="img/digi.webp" alt="" width="84" height="81">Digital</button><button type="button" data-t="Tradicional" aria-pressed="${b.tecnica === 'Tradicional'}"><img src="img/tradi.webp" alt="" width="80" height="81">Tradicional</button></div>
    ${error ? `<div class="error" role="alert">${esc(error)}</div>` : ''}`, root => {
    root.querySelectorAll('[data-t]').forEach(x => x.addEventListener('click', () => {
      b.tecnica = x.dataset.t;
      root.querySelectorAll('[data-t]').forEach(y => { y.setAttribute('aria-pressed', String(y === x)); y.disabled = true; });
      onbGuardar();
    }));
  });
  return onbPaso('guia');
}

/* Guarda la cuenta con lo mínimo. El servidor ya acepta que falten el estado, el país y el cumpleaños. */
async function onbGuardar() {
  const b = E.borrador;
  const r = await api('perfil_guardar', {
    sesion: E.sesion, correo: E.correo, nombre: b.nombre || '', usuario: b.usuario,   // de un menor sin permiso el servidor no guarda el nombre
    mayor: b.mayor, venezuela: b.venezuela, whatsapp: '', ofertas: 'No',
    ...(b.mayor === 'Sí' && b.anio ? { anio: b.anio } : {}),
    ...(b.mayor === 'Sí' && b.cumple ? { cumple: b.cumple } : {}),
    ...(b.mayor === 'Sí' ? { estado: b.venezuela === 'Sí' ? b.estado || '' : '', pais: b.venezuela === 'No' ? b.pais || '' : '' } : {})
  });
  if (!r.ok) {
    if (r.error === 'sesion') return cerrarSesion(true);
    if (r.error === 'nombre') b.pedirNombre = true;   // menor cuyo usuario ya estaba autorizado: el servidor pide su nombre de pila
    if (/^usuario|nombre/.test(r.error)) return onbPaso('usuario', textoError(r.error));
    if (/^anio|edad/.test(r.error)) return onbPaso('edad', textoError(r.error));
    return onbPaso('tecnica', textoError(r.error));
  }
  E.perfil = r.perfil; guardar('perfil', E.perfil);
  /* La técnica elige también la guía de la app (Digi o Tradi) y queda marcada en «Subir». */
  E.guia = b.tecnica === 'Tradicional' ? 'tradi' : 'digi'; guardar('guia', E.guia); guardar('tecnica', b.tecnica);
  /* El personaje: los mayores lo guardan ya; el de un menor sin permiso queda solo en este teléfono
     (antes del permiso solo se guarda el usuario y si vive en Venezuela) y sube solo cuando lo autorizan. */
  E.pjTemporal = false;
  pjGuardar(b.pj || onbPj());
  E.borrador = {}; E.onbPaso = '';
  if (E.perfil.mayor === 'No' && bloqueado()) return onbRepresentante();
  onbMision();
}

/* «Tu primera misión»: el reto abierto con un solo botón, o la cuenta regresiva si el reto está en pausa. */
async function onbMision(h) {
  if (!h) {
    onbPintar('<div class="cargando" role="status"><span class="spin" aria-hidden="true"></span>Buscando tu primera misión…</div>', null, 'onb-mision-cargando');
    const t = await api('inicio', { sesion: E.sesion });
    h = t.ok && t.hoy ? t.hoy : (await api('hoy', { sesion: E.sesion }));
    if (!h || !h.ok) return ir('hoy');
    E.hoy = h; guardar('hoy', h);
  }
  const votando = !!(h.votacion && (h.votacion.estado === 'abierta' || h.votacion.estado === 'pronto')) && !h.clubAnticipado;
  const a = votando ? null : h.actual, p = h.proximo;
  if (a) {
    const cal = a.temporada === 'Calentamiento';
    return onbPintar(`
      ${onbHeroe('s')}
      <h1 class="onb-q">Tu primera <span class="y">misión</span></h1>
      <section class="onb-reto">
        <span class="onb-pill">${cal ? 'Reto de calentamiento ' + esc(a.semana) : 'Semana ' + esc(a.semana)}</span>
        <h2>${esc(a.tema || 'Reto de la semana')}</h2>
        <span class="onb-reloj">${cuenta(a.cierre)}</span>
        <button type="button" class="onb-b" id="subir">SUBIR MI DIBUJO</button>
      </section>
      <div class="onb-pista"><b>Empieza aquí:</b> la foto de tu dibujo</div>
      <button type="button" class="onb-lk" id="luego">Subir después</button>`, () => {
      on('#subir', 'click', () => ir('subir'));
      on('#luego', 'click', onbDespues);
    }, 'onb-mision');
  }
  return onbPintar(`
    ${onbHeroe('s')}
    <h1 class="onb-q onb-q-sm">¡Ya casi sale <span class="y">el reto</span>!</h1>
    ${p ? `<span class="onb-pausa-pill">⏳ ${esc(DIAS[new Date(p.publica).getDay()].replace(/^./, c => c.toUpperCase()))} ${esc(hora(p.publica))} · <b>${cuenta(p.publica)}</b></span>` : '<span class="onb-pausa-pill">⏳ Próximo reto: miércoles 8:00&nbsp;p.&nbsp;m.</span>'}
    <section class="onb-reto chispa-pro">
      <span class="onb-pill onb-pill-ico">${ICO_ONB.chispa} Chispa del día · 3 min</span>
      <h2>¡Ya puedes dibujar&nbsp;hoy!</h2>
      <p>Calienta la mano con un mini reto rápido dentro de la&nbsp;app.</p>
      <button type="button" class="onb-b" id="chispa">${ICO_ONB.chispa} HACER LA CHISPA DE HOY</button>
    </section>
    ${estadoAvisos() === 'pedir' ? `<button type="button" class="onb-b sec-chico" id="av">${ICO_ONB.campana} Avísame cuando salga el reto</button>` : ''}
    <button type="button" class="onb-lk onb-lk-sm" id="hoy">Ir al inicio</button>`, () => {
    on('#av', 'click', async ev => {
      ev.currentTarget.disabled = true;
      const r = await activarAvisos();
      aviso(r.ok ? '¡Listo! Te avisamos cuando salga.' : textoError(r.error));
      ir('hoy');
    });
    on('#hoy', 'click', () => ir('hoy'));
    on('#chispa', 'click', () => ir('chispa'));
  }, 'onb-pausa');
}
/* «Subir después»: va a Hoy, donde el reto sigue esperando. Si no tiene avisos, los ofrece una vez. */
async function onbDespues(ev) {
  if (estadoAvisos() === 'pedir') {
    ev.currentTarget.disabled = true;
    const r = await activarAvisos();
    if (r.ok) aviso('Listo: te avisamos antes de que cierre el reto.');
  }
  ir('hoy');
}

/* Menor sin permiso: el mensaje de WhatsApp lleva su @usuario, para que el representante lo escriba igual en el formulario. */
function onbRepresentante() {
  const u = (E.perfil && E.perfil.usuario) || '';
  onbPintar(`
    ${onbHeroe()}
    <h1 class="onb-q">Falta tu <span class="y">representante</span></h1>
    <p class="onb-s">Tu usuario va escrito en el&nbsp;mensaje.</p>
    <div class="onb-usr">@${esc(u)}</div>
    <a class="onb-b cian" id="mandar" data-aut-wa href="https://wa.me/?text=${MSJ_AUTORIZACION()}" target="_blank" rel="noopener">${ICO_ONB.enviar} MANDÁRSELO</a>
    <p class="onb-s">Elige el chat de tu mamá, papá o&nbsp;representante.</p>
    <button type="button" class="onb-lk" id="seguir">Seguir a la app</button>`, () => {
    on('#mandar', 'click', () => guardar('autEnviada', Date.now()));
    on('#seguir', 'click', () => ir('hoy'));
  }, 'onb-representante');
}

/* Menor recién autorizado: primero la buena noticia, después sus datos (nombre de pila, estado o país, cumpleaños). */
function onbAutorizado() {
  E.onbAutorizadoVisto = true;
  onbPintar(`
    ${onbHeroe('xl')}
    <h1 class="onb-q">¡Ya te <span class="y">autorizaron</span>!</h1>
    <p class="onb-s">Ya puedes subir tu dibujo.</p>
    <button type="button" class="onb-b" id="ok">VAMOS AL RETO</button>`, () => {
    on('#ok', 'click', () => ir('hoy'));
  }, 'onb-autorizado');
}

/* Después del primer dibujo: los datos que antes se pedían al registrarse (estado o país, cumpleaños, WhatsApp). */
function cajaCompletarDatos() {
  const p = E.perfil;
  if (!ONB || !p || p.mayor !== 'Sí' || !yaSubio() || leer('datosHechos')) return '';
  /* 4 dic 2026 (Stefany): franja corta arriba del reto, como la de la autorización, y sin «Ahora no».
     Se va cuando la persona guarda sus datos. El estado o país ya se pidió al registrarse. */
  if (p.cumple) return '';   // el WhatsApp y las ofertas siguen en el mismo formulario, pero opcionales
  return `<div class="caja crema tira"><span>Agrega tu cumpleaños para recibir sorpresas&nbsp;especiales</span>
  <button type="button" class="btn chico tira-btn" id="datos">Agregar</button></div>`;
}

/* ---------- entrar con correo ---------- */
function vistaCorreo(estado) {
  estado = estado || {};
  const paso2 = !!estado.enviado;
  pintar(`
    <header class="barra">
      <button type="button" class="volver" id="v" aria-label="Volver">${ICO.volver}</button>
      <div style="flex:1"><h1>Entrar con tu correo</h1><span class="sub">${paso2 ? 'Revisa tu bandeja de entrada' : 'Te mandamos un código de 6 números'}</span></div>
    </header>
    <form class="cont" id="f" novalidate>
      ${paso2 ? `
        <div class="caja agua">Te enviamos un código a <b>${esc(estado.correo)}</b>. Si no aparece en un minuto, revisa la carpeta de spam o promociones.</div>
        <label class="campo" for="cod">Código
          <input id="cod" class="codigo" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" required>
        </label>` : `
        <label class="campo" for="cor">Tu correo
          <input id="cor" type="email" inputmode="email" autocomplete="email" value="${esc(estado.correo || '')}" required>
          <span class="ayuda">Si eres menor de edad, usa tu correo o el de tu representante.</span>
        </label>`}
      ${estado.error ? `<div class="error" role="alert">${esc(estado.error)}</div>` : ''}
      ${estado.limite ? `<button type="button" class="btn google" id="g-lim">${ICO.google} ENTRAR CON GOOGLE (AL INSTANTE)</button>` : ''}
      <button type="submit" class="btn" id="ok">${paso2 ? 'ENTRAR' : 'MANDAR EL CÓDIGO'}</button>
      ${paso2 ? '<button type="button" class="enlace" id="otro">Usar otro correo o pedir otro código</button>' : ''}
    </form>`, root => {
    on('#v', 'click', () => paso2 ? vistaCorreo({ correo: estado.correo }) : volverInicio());
    on('#otro', 'click', () => vistaCorreo({ correo: estado.correo }));
    const gLim = root.querySelector('#g-lim');
    if (gLim) gLim.addEventListener('click', entrarGoogle);
    const campo = root.querySelector(paso2 ? '#cod' : '#cor'); campo.focus();
    on('#f', 'submit', async ev => {
      ev.preventDefault();
      const ok = root.querySelector('#ok'); ok.disabled = true; ok.textContent = 'Un momento…';
      if (!paso2) {
        const correo = campo.value.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) return vistaCorreo({ correo, error: ERRORES.correo });
        const r = await api('codigo_pedir', { correo });
        if (!r.ok) return vistaCorreo({ correo, error: textoError(r.error), limite: r.error === 'limite' });
        return vistaCorreo({ correo, enviado: true });
      }
      const r = await api('codigo_entrar', { correo: estado.correo, codigo: campo.value });
      if (!r.ok) return vistaCorreo({ correo: estado.correo, enviado: r.error !== 'vencido', error: textoError(r.error) });
      despuesDeEntrar(r);
    });
  });
}

/* ---------- registro: nombre y usuario ---------- */
function vistaPerfil(error) {
  const completando = !!E.completando;   // 3 nov: menor que acaba de recibir el permiso de su representante
  const editando = !!(E.perfil && E.perfil.completo) && !completando;   // ya tenía cuenta: viene de «Editar mis datos»
  const b = E.borrador;
  pintar(`
    <header class="barra">
      ${editando ? `<button type="button" class="volver" id="v" aria-label="Volver">${ICO.volver}</button>` : ''}
      <div style="flex:1"><h1>Tu cuenta</h1><span class="sub">${completando ? '🎉 ¡Tu representante confirmó! Completa tus datos' : 'Así te verán en el Padlet'}</span></div>
      ${caraBarra()}
    </header>
    <form class="cont" id="f" novalidate>
      ${E.correo ? `<div class="caja agua" style="display:flex;align-items:center;gap:8px"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">✓ ${esc(E.correo)}</span><button type="button" class="enlace" id="salir" style="min-height:0;padding:0 4px;font-size:12px">Cambiar</button></div>` : ''}
      <label class="campo" for="nom">Nombre y apellido
        <input id="nom" type="text" autocomplete="name" maxlength="60" value="${esc(b.nombre || '')}" required>
        <span class="ayuda">Si eres menor de edad, solo mostraremos tu nombre de pila, y lo guardamos cuando tu representante te autorice.</span>
      </label>
      <label class="campo" for="usr">Tu nombre de usuario
        <input id="usr" type="text" autocapitalize="none" autocomplete="username" spellcheck="false" maxlength="31" value="${b.usuario ? '@' + esc(b.usuario) : ''}" placeholder="@tu.usuario" required>
        <span class="ayuda">Con él te encuentran tus amigos y se cuentan tus puntos.${E.perfil && E.perfil.mayor === 'No' ? ' Como eres menor de edad, usa uno inventado: no tu nombre completo ni el usuario de tus redes.' : ''}</span>
      </label>
      <div class="muestra" aria-hidden="true"><i></i><span><b id="prev">Nombre · @usuario</b><small>Así se verá el título en el Padlet</small></span></div>
      <div class="caja crema" id="cambio" role="note" hidden></div>
      ${error ? `<div class="error" role="alert">${esc(error)}</div>` : ''}
      ${editando ? '' : '<span class="pasos" aria-label="Paso 1 de 2"><i class="on"></i><i></i></span>'}
      <button type="submit" class="btn">SIGUIENTE</button>
    </form>`, root => {
    const nom = root.querySelector('#nom'), usr = root.querySelector('#usr'), prev = root.querySelector('#prev');
    const norm = u => u.trim().replace(/^@+/, '').toLowerCase();
    const antes = (E.perfil && E.perfil.usuario) || '', cambio = root.querySelector('#cambio');
    const act = () => {
      prev.textContent = (nom.value.trim().split(' ')[0] || 'Nombre') + ' · @' + (norm(usr.value) || 'usuario');
      const nuevo = norm(usr.value), avisa = !!(antes && nuevo && nuevo !== antes);
      cambio.hidden = !avisa;
      if (avisa) cambio.innerHTML = `<strong class="t">Vas a cambiar @${esc(antes)} por @${esc(nuevo)}</strong>Tus puntos, tu racha y tus dibujos anteriores no se pierden: van con tu cuenta, no con tu usuario. Tus próximos dibujos salen con el usuario nuevo; los que ya están en el Padlet conservan el título anterior.`;
    };
    nom.addEventListener('input', act); usr.addEventListener('input', act); act();
    on('#salir', 'click', cerrarSesion);
    on('#v', 'click', () => { E.borrador = {}; ir('yo'); });
    on('#f', 'submit', ev => {
      ev.preventDefault();
      const nombre = nom.value.trim().replace(/\s+/g, ' '), usuario = norm(usr.value);
      E.borrador.nombre = nombre; E.borrador.usuario = usuario;
      if (nombre.length < 2) return vistaPerfil(ERRORES.nombre);
      guardar('nombreLocal', nombre.split(' ')[0]);   // solo en este teléfono: sirve para completar los datos de un menor después del permiso
      if (!/^[a-z0-9._]{3,30}$/.test(usuario)) return vistaPerfil(ERRORES.usuario_invalido);
      vistaEdad();
    });
  });
}

/* Lista cerrada de países: así nadie escribe mal el nombre. Arriba, los más comunes en la comunidad. */
const PAISES_FRECUENTES = ['Colombia', 'España', 'Estados Unidos', 'Chile', 'Perú', 'Argentina', 'Panamá', 'México', 'Ecuador', 'Brasil', 'República Dominicana', 'Canadá', 'Italia', 'Portugal'];
const PAISES = ['Afganistán', 'Albania', 'Alemania', 'Andorra', 'Angola', 'Antigua y Barbuda', 'Arabia Saudita', 'Argelia', 'Argentina', 'Armenia', 'Aruba', 'Australia', 'Austria', 'Azerbaiyán', 'Bahamas', 'Bangladés', 'Barbados', 'Baréin', 'Bélgica', 'Belice', 'Benín', 'Bielorrusia', 'Bolivia', 'Bonaire', 'Bosnia y Herzegovina', 'Botsuana', 'Brasil', 'Brunéi', 'Bulgaria', 'Burkina Faso', 'Burundi', 'Bután', 'Cabo Verde', 'Camboya', 'Camerún', 'Canadá', 'Catar', 'Chad', 'Chequia', 'Chile', 'China', 'Chipre', 'Colombia', 'Comoras', 'Congo', 'Corea del Norte', 'Corea del Sur', 'Costa de Marfil', 'Costa Rica', 'Croacia', 'Cuba', 'Curazao', 'Dinamarca', 'Dominica', 'Ecuador', 'Egipto', 'El Salvador', 'Emiratos Árabes Unidos', 'Eritrea', 'Eslovaquia', 'Eslovenia', 'España', 'Estados Unidos', 'Estonia', 'Esuatini', 'Etiopía', 'Filipinas', 'Finlandia', 'Fiyi', 'Francia', 'Gabón', 'Gambia', 'Georgia', 'Ghana', 'Granada', 'Grecia', 'Guatemala', 'Guayana Francesa', 'Guinea', 'Guinea Ecuatorial', 'Guinea-Bisáu', 'Guyana', 'Haití', 'Honduras', 'Hong Kong', 'Hungría', 'India', 'Indonesia', 'Irak', 'Irán', 'Irlanda', 'Islandia', 'Islas Marshall', 'Islas Salomón', 'Israel', 'Italia', 'Jamaica', 'Japón', 'Jordania', 'Kazajistán', 'Kenia', 'Kirguistán', 'Kiribati', 'Kuwait', 'Laos', 'Lesoto', 'Letonia', 'Líbano', 'Liberia', 'Libia', 'Liechtenstein', 'Lituania', 'Luxemburgo', 'Macedonia del Norte', 'Madagascar', 'Malasia', 'Malaui', 'Maldivas', 'Malí', 'Malta', 'Marruecos', 'Mauricio', 'Mauritania', 'México', 'Micronesia', 'Moldavia', 'Mónaco', 'Mongolia', 'Montenegro', 'Mozambique', 'Myanmar', 'Namibia', 'Nauru', 'Nepal', 'Nicaragua', 'Níger', 'Nigeria', 'Noruega', 'Nueva Zelanda', 'Omán', 'Países Bajos', 'Pakistán', 'Palaos', 'Palestina', 'Panamá', 'Papúa Nueva Guinea', 'Paraguay', 'Perú', 'Polonia', 'Portugal', 'Puerto Rico', 'Reino Unido', 'República Centroafricana', 'República Democrática del Congo', 'República Dominicana', 'Ruanda', 'Rumania', 'Rusia', 'Samoa', 'San Cristóbal y Nieves', 'San Marino', 'San Vicente y las Granadinas', 'Santa Lucía', 'Santo Tomé y Príncipe', 'Senegal', 'Serbia', 'Seychelles', 'Sierra Leona', 'Singapur', 'Siria', 'Somalia', 'Sri Lanka', 'Sudáfrica', 'Sudán', 'Sudán del Sur', 'Suecia', 'Suiza', 'Surinam', 'Tailandia', 'Tanzania', 'Tayikistán', 'Timor Oriental', 'Togo', 'Tonga', 'Trinidad y Tobago', 'Túnez', 'Turkmenistán', 'Turquía', 'Tuvalu', 'Ucrania', 'Uganda', 'Uruguay', 'Uzbekistán', 'Vanuatu', 'Vaticano', 'Vietnam', 'Yemen', 'Yibuti', 'Zambia', 'Zimbabue'].sort((a, b) => a.localeCompare(b, 'es'));
const OTRO_PAIS = 'Otro país';
const ESTADOS = ['Amazonas', 'Anzoátegui', 'Apure', 'Aragua', 'Barinas', 'Bolívar', 'Carabobo', 'Cojedes', 'Delta Amacuro', 'Distrito Capital', 'Falcón', 'Guárico', 'La Guaira', 'Lara', 'Mérida', 'Miranda', 'Monagas', 'Nueva Esparta', 'Portuguesa', 'Sucre', 'Táchira', 'Trujillo', 'Yaracuy', 'Zulia'];
const fechaValida = mmdd => { const [m, d] = mmdd.split('-').map(Number); return d >= 1 && d <= [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]; };

/* ---------- registro: edad y país ---------- */
function vistaEdad(error) {
  const b = E.borrador;
  const p = E.perfil || {};
  if (b.mayor == null && p.mayor) { b.mayor = p.mayor; b.venezuela = p.venezuela; b.whatsapp = p.whatsapp; b.ofertas = p.ofertas; }
  const conCumple = 'cumple' in p;   // el Apps Script ya guarda el cumpleaños y el estado
  if (b.cumple == null) b.cumple = p.cumple || '';
  if (b.estado == null) b.estado = p.estado || '';
  if (b.pais == null) b.pais = p.pais || '';
  if (b.anio == null) b.anio = p.anio || '';
  const menorFijo = p.mayor === 'No' && !!p.completo;   // 7 nov 2026: un menor ya registrado no puede pasarse a mayor (cambia solo a los 18)
  if (menorFijo) b.mayor = 'No';
  const anioHoy = new Date(ahora() - 4 * 36e5).getUTCFullYear();
  const [cm, cd] = String(b.cumple || '').split('-');
  const mayor = b.mayor === 'Sí', menor = b.mayor === 'No', vzla = b.venezuela === 'Sí', fuera = b.venezuela === 'No';
  /* 3 nov 2026 (COPPA y Google Play Familias): antes del permiso del representante, de un menor solo se guarda el usuario
     y si vive o no en Venezuela. El nombre de pila, el cumpleaños y el estado o país se piden cuando el representante confirma. */
  const previo = menor && !(p.mayor === 'No' && p.bloqueado === false && p.usuario);
  const conDatos = conCumple && !previo;
  const tel = String(b.whatsapp || '').replace(/^\+58/, '');
  const msj = MSJ_AUTORIZACION();   // 6 dic 2026: el mismo mensaje de los demás botones (enlace de un solo paso si ya lo hay)
  pintar(`
    <header class="barra">
      <button type="button" class="volver" id="v" aria-label="Volver">${ICO.volver}</button>
      <div style="flex:1"><h1>Edad y país</h1><span class="sub">Para aplicar las bases del reto</span></div>
      ${caraBarra()}
    </header>
    <div class="cont">
      <fieldset><legend>¿Cuántos años tienes?</legend>
        <div class="par"><button type="button" class="opcion" data-k="mayor" data-v="Sí" aria-pressed="${mayor}" ${menorFijo ? 'disabled' : ''}>Tengo 18 o más</button><button type="button" class="opcion" data-k="mayor" data-v="No" aria-pressed="${menor}">Tengo menos de 18</button></div>
        ${previo ? `<div class="caja rosa" role="note" style="margin-top:10px"><strong class="t">Usa un nombre de usuario inventado</strong>Como eres menor de edad, no uses tu nombre completo ni el usuario de tus redes: así nadie te puede buscar fuera del reto. Ahora pusiste <b>@${esc(pjUsuario(E.borrador.usuario || p.usuario || ''))}</b>.
          <div class="par" style="margin-top:8px"><button type="button" class="btn blanco chico" id="cambiar-usr">CAMBIAR MI NOMBRE DE USUARIO</button></div></div>` : ''}
        ${menorFijo ? '<span class="ayuda">El día que cumplas 18, la app te cambia sola, con el año que dio tu representante. Si te equivocaste al registrarte, escríbenos a retocreativofest@gmail.com.</span>' : ''}
      </fieldset>
      ${mayor ? `<label class="campo" for="anio">¿En qué año naciste?
        <select id="anio" required><option value="">Elige el año</option>${Array.from({ length: 83 }, (_, i) => anioHoy - 18 - i).map(y => `<option ${String(b.anio) === String(y) ? 'selected' : ''}>${y}</option>`).join('')}</select>
        <span class="ayuda">Nunca lo mostramos. Solo lo usamos en totales, por ejemplo cuántas personas tienen entre 18 y 24&nbsp;años.</span>
      </label>` : ''}
      ${conDatos ? `<fieldset><legend>Tu cumpleaños <span class="ayuda">(opcional)</span></legend>
        <div class="par"><select id="cd" aria-label="Día"><option value="">Día</option>${Array.from({ length: 31 }, (_, i) => `<option value="${String(i + 1).padStart(2, '0')}" ${cd === String(i + 1).padStart(2, '0') ? 'selected' : ''}>${i + 1}</option>`).join('')}</select><select id="cm" aria-label="Mes"><option value="">Mes</option>${MESES.map((m, i) => `<option value="${String(i + 1).padStart(2, '0')}" ${cm === String(i + 1).padStart(2, '0') ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
        <span class="ayuda">Ese día te llega una sorpresa del Reto 🎂</span></fieldset>` : ''}
      <fieldset><legend>¿Dónde vives?</legend>
        <div class="par"><button type="button" class="opcion" data-k="venezuela" data-v="Sí" aria-pressed="${vzla}">Vivo en Venezuela</button><button type="button" class="opcion" data-k="venezuela" data-v="No" aria-pressed="${fuera}">Vivo en otro país</button></div>
      </fieldset>
      ${fuera ? `<div class="caja rosa" role="note"><strong class="t">Vives fuera de Venezuela</strong>Puedes participar, subir tus dibujos y tener racha con tus amigos. Pero tus puntos no cuentan para el ranking global ni para los premios: son para personas que viven en Venezuela.</div>` : ''}
      ${fuera && conDatos ? `<label class="campo" for="pais">¿En qué país vives?
        <select id="pais" required><option value="">Elige tu país</option>
          ${b.pais && PAISES.indexOf(b.pais) < 0 && b.pais !== OTRO_PAIS ? `<option selected>${esc(b.pais)}</option>` : ''}
          <optgroup label="Más frecuentes">${PAISES_FRECUENTES.map(x => `<option ${b.pais === x ? 'selected' : ''}>${x}</option>`).join('')}</optgroup>
          <optgroup label="Todos los países">${PAISES.filter(x => PAISES_FRECUENTES.indexOf(x) < 0).map(x => `<option ${b.pais === x ? 'selected' : ''}>${x}</option>`).join('')}<option ${b.pais === OTRO_PAIS ? 'selected' : ''}>${OTRO_PAIS}</option></optgroup>
        </select>
      </label>` : ''}
      ${vzla && conDatos ? `<label class="campo" for="est">¿En qué estado vives?
        <select id="est" required><option value="">Elige tu estado</option>${ESTADOS.map(e => `<option ${b.estado === e ? 'selected' : ''}>${e}</option>`).join('')}</select>
      </label>` : ''}
      ${vzla ? `<div class="caja agua">Vives en Venezuela: compites en el ranking global y por los premios.</div>` : ''}
      ${menor && !(p.completo && p.bloqueado === false) ? `<div class="caja crema"><strong class="t">Tu representante tiene que autorizarte</strong>
          <span style="display:block;font-weight:600;margin-bottom:8px">Mándale el permiso por WhatsApp. Hasta que te autorice, puedes ver el reto y hacer la Chispa del día, pero todavía no subir dibujos ni agregar amigos.</span>
          ${previo ? '<span style="display:block;font-weight:600;margin-bottom:8px">' + CANDADO + ' Por ahora solo guardamos tu usuario. Cuando tu representante confirme, te pedimos tu nombre, tu estado o país y tu cumpleaños.</span>' : ''}
          <span style="display:block;font-weight:600;margin-bottom:8px">👉 Al tocar el botón, elige el chat de tu mamá, papá o representante. No se lo mandes al reto: nosotros no podemos autorizarte.</span>
          <a class="btn turquesa chico" data-aut-wa href="https://wa.me/?text=${msj}" target="_blank" rel="noopener">📲 MANDÁRSELO A MI REPRESENTANTE</a></div>` : ''}
      ${mayor ? `
        <label class="campo" for="tel">WhatsApp <span class="ayuda">(opcional)</span>
          <span class="tel">${vzla || !fuera ? '<span>+58</span>' : ''}<input id="tel" type="tel" inputmode="tel" autocomplete="tel" value="${esc(vzla || !fuera ? tel : b.whatsapp || '')}" placeholder="${fuera ? '+1 555 123 4567' : '412 123 4567'}"></span>
        </label>
        <label class="check" for="ofe"><input id="ofe" type="checkbox" ${b.ofertas === 'Sí' ? 'checked' : ''}><span>Quiero recibir ofertas y descuentos del Reto Creativo Fest por correo y WhatsApp. <span style="font-weight:600;color:var(--muted)">Puedes darte de baja cuando quieras.</span></span></label>` : ''}
      ${error ? `<div class="error" role="alert">${esc(error)}</div>` : ''}
      <span class="nota izq">Nunca mostramos tu edad, tu país, tu estado, tu cumpleaños ni tu contacto en la app. Para entregar premios verificamos la edad y el país en persona.</span>
      ${E.perfil && E.perfil.completo && !E.completando ? '' : '<span class="pasos" aria-label="Paso 2 de 2"><i></i><i class="on"></i></span>'}
      <button type="button" class="btn" id="ok">${E.perfil && E.perfil.completo && !E.completando ? 'GUARDAR' : 'SIGUIENTE'}</button>
    </div>`, root => {
    const leerCampos = () => {
      const t = root.querySelector('#tel'), o = root.querySelector('#ofe');
      if (t) b.whatsapp = (b.venezuela === 'No' ? '' : '+58') + t.value.trim();
      if (o) b.ofertas = o.checked ? 'Sí' : 'No';
      const d = root.querySelector('#cd'), m = root.querySelector('#cm');
      if (d && m) b.cumple = d.value && m.value ? m.value + '-' + d.value : '';
      const e = root.querySelector('#est');
      if (e) b.estado = e.value;
      const pa = root.querySelector('#pais');
      if (pa) b.pais = pa.value;
      const an = root.querySelector('#anio');
      if (an) b.anio = an.value;
    };
    root.querySelectorAll('[data-k]').forEach(btn => btn.addEventListener('click', () => { leerCampos(); b[btn.dataset.k] = btn.dataset.v; vistaEdad(); }));
    on('#v', 'click', () => { leerCampos(); vistaPerfil(); });
    on('#cambiar-usr', 'click', () => { leerCampos(); vistaPerfil(); });   // 20 nov 2026: los menores vuelven al paso 1 a inventar otro usuario
    on('#ok', 'click', async ev => {
      leerCampos();
      if (!b.mayor || !b.venezuela) return vistaEdad(ERRORES.edad);
      const d = root.querySelector('#cd'), m = root.querySelector('#cm');
      if (conDatos && b.venezuela === 'Sí' && !b.estado) return vistaEdad(ERRORES.estado);
      if (conDatos && b.venezuela === 'No' && (b.pais || '').length < 2) return vistaEdad(ERRORES.pais);
      if (d && m && (!!d.value !== !!m.value || (b.cumple && !fechaValida(b.cumple)))) return vistaEdad(ERRORES.cumple);
      if (b.mayor === 'Sí') {
        if (!b.anio) return vistaEdad(ERRORES.anio);
        const hoy = new Date(ahora() - 4 * 36e5).toISOString().slice(5, 10), md = b.cumple || '12-31';
        if (anioHoy - Number(b.anio) - (hoy < md ? 1 : 0) < 18) return vistaEdad(ERRORES.anio_menor);
      }
      ev.currentTarget.disabled = true; ev.currentTarget.textContent = 'Guardando…';
      const r = await api('perfil_guardar', {
        sesion: E.sesion, correo: E.correo, nombre: b.nombre, usuario: b.usuario,
        mayor: b.mayor, venezuela: b.venezuela, whatsapp: b.mayor === 'Sí' ? b.whatsapp : '', ofertas: b.mayor === 'Sí' ? b.ofertas : 'No',
        ...(b.mayor === 'Sí' ? { anio: b.anio } : {}),
        ...(conDatos ? { cumple: b.cumple || '', estado: b.venezuela === 'Sí' ? b.estado || '' : '', pais: b.venezuela === 'No' ? b.pais || '' : '' } : {})
      });
      if (!r.ok) {
        if (r.error === 'sesion') return cerrarSesion(true);
        if (/^usuario|nombre/.test(r.error)) return vistaPerfil(textoError(r.error));
        return vistaEdad(textoError(r.error));
      }
      const nuevo = !(E.perfil && E.perfil.completo) || E.completando;
      E.perfil = r.perfil; guardar('perfil', E.perfil); E.borrador = {};
      if (E.completando) { E.completando = false; guardar('nombreLocal', null); }
      if (nuevo) { aviso('¡Listo! Bienvenid@ al #RetoMenteMilenial'); return ir('hoy'); }   // 11 nov 2026: directo al reto; personaje y avisos, después del primer dibujo
      aviso('Guardado ✓');
      if (E.datosDesdeHoy) { E.datosDesdeHoy = false; guardar('datosHechos', true); return ir('hoy'); }   // 4 dic: la franja de Hoy no vuelve a salir
      ir('yo');
    });
  });
}

/* ---------- registro: paso 3, tu personaje y tus avisos (7 nov 2026) ----------
   Las dos cosas son opcionales: se pueden cambiar después en «Yo». */
/* 7 nov 2026 (noche): el personaje es OBLIGATORIO. Sin personaje armado por la persona no se entra a la app.
   «Listo» = lo guardó con el editor, o ya tenía uno en el servidor. Uno al azar sin guardar (E.pjTemporal) no cuenta.
   Los avisos siguen siendo opcionales. */
const pjListo = () => !!E.pj && !E.pjTemporal;
/* 11 nov 2026: el personaje se pide después del primer dibujo (antes, al registrarse). */
const pjObligatorio = () => !!E.pjTemporal && (yaSubio() || !!(E.progreso && (E.progreso.semanas > 0 || E.progreso.racha > 0)));
function vistaListo() {
  E.enListo = true;
  if (!E.pj) {   // busca el suyo en el servidor; mientras tanto (o si no tiene) usa uno de muestra que NO se guarda
    pjRevisar();
    if (!E.pj) { E.pj = PJ.nuevo(); E.pjTemporal = true; }
  }
  const listo = pjListo();
  pintar(`
    <header class="barra">
      <div style="flex:1"><h1>Tu personaje</h1><span class="sub">Ármalo para&nbsp;seguir</span></div>
      ${caraBarra()}
    </header>
    <div class="cont listo">
      <section class="listo-pj${listo ? '' : ' pendiente'}">
        <span class="avatar pj grande">${E.pj ? PJ.svg(E.pj) : '<span class="spin" aria-hidden="true"></span>'}</span>
        <div><strong>${listo ? '✓ Tu personaje está listo' : 'Arma tu personaje'}</strong><span>${listo ? 'Puedes cambiarlo cuando quieras en&nbsp;Yo.' : 'Es tu cara en la app: así te ven tus amigos y el Ranking. Nunca usamos&nbsp;fotos.'}</span></div>
        <button type="button" class="btn ${listo ? 'blanco' : 'amarillo'} chico" id="pj-editar" ${E.pj ? '' : 'disabled'}>${listo ? ICO.lapiz + 'Cambiar mi personaje' : ICO.lapiz + 'ARMAR MI PERSONAJE'}</button>
      </section>
      ${avisosListo()}
      <button type="button" class="btn" id="ok" ${listo ? '' : 'disabled'}>CONTINUAR</button>
      ${listo ? '' : '<p class="nota" style="margin:0">Para seguir, primero arma y guarda tu&nbsp;personaje.</p>'}
    </div>`, root => {
    on('#pj-editar', 'click', () => ventanaPersonaje(vistaListo));
    activarAvisosEn(root, vistaListo);
    on('#ok', 'click', () => { if (!pjListo()) return; E.enListo = false; aviso('¡Personaje guardado!'); ir('hoy'); });
  }, 'listo');
  // la primera vez, el editor se abre solo
  if (!listo && E.pj && !E.pjEditorAbierto && !document.querySelector('.velo')) { E.pjEditorAbierto = true; setTimeout(() => ventanaPersonaje(vistaListo), 500); }
}
function avisosListo() {
  const est = estadoAvisos();
  const caja = c => `<section class="listo-av"><strong>${ICO_ONB.campana} Avisos</strong>${c}</section>`;
  if (est === 'activo') return caja('<span>✓ Activados. Te avisamos del reto nuevo, si tu racha está en riesgo y de tus amigos. Puedes elegir cuáles en&nbsp;«Yo».</span>');
  if (est === 'pedir') return caja('<span>Te avisamos cuando sale el reto, si tu racha está en riesgo y cuando un amigo te saluda. Nada de&nbsp;spam.</span><button type="button" class="btn turquesa chico" id="av-on">ACTIVAR AVISOS</button>');
  if (est === 'instalar') return caja('<span>En iPhone los avisos funcionan con la app instalada: botón <b>Compartir</b> → <b>«Agregar a inicio»</b>. Luego actívalos en&nbsp;«Yo».</span>');
  if (est === 'bloqueado') return caja(`<span>${esc(ERRORES.avisos_bloqueados)}</span>`);
  return '';
}

/* ---------- pantallas con barra inferior ---------- */
function nav(activa) {
  const b = (id, ico, txt) => `<button type="button" data-ir="${id}" ${activa === id ? 'aria-current="page"' : ''}>${ico}<span>${txt}</span></button>`;
  const sol = E.novedades && E.novedades.solicitudes ? `<i class="punto" aria-label="${E.novedades.solicitudes} solicitudes"></i>` : '';
  return `<nav class="nav" aria-label="Principal">${b('hoy', ICO.hoy, 'Hoy')}${b('ranking', ICO.ranking, 'Ranking')}<button type="button" class="mas" data-ir="subir" aria-label="Subir mi dibujo">${ICO.mas}</button>${b('amigos', ICO.amigos + sol, 'Amigos')}${b('yo', ICO.yo, 'Yo')}</nav>`;
}
function conNav(activa, cuerpo, alPintar) {
  pintar(cuerpo + nav(activa), root => {
    root.querySelectorAll('[data-ir]').forEach(x => x.addEventListener('click', () => ir(x.dataset.ir)));
    if (alPintar) alPintar(root);
  }, activa);
}
/* ---------- personaje (avatar armable, 6 nov 2026) ----------
   Se guarda en el teléfono («rcf.personaje») y en «Reto de la semana · web» (pestaña «personajes»).
   Los de los demás se piden por usuario y se guardan en E.pjs. Nunca fotos. */
const pjClub = () => !!(E.club && E.club.activo);
const pjTexto = x => [x.forma, x.ojos, x.pelo, x.acc, x.color, x.boca || 'nada'].join('|');   // la boca va al final (13 nov 2026): los textos viejos no la traen
const pjDeTexto = t => { const [forma, ojos, pelo, acc, color, boca] = String(t || '').split('|'); return forma ? PJ.limpiar({ forma, ojos, pelo, acc, color, boca }, true) : null; };
const pjUsuario = u => String(u || '').trim().toLowerCase().replace(/^@+/, '').replace(/\s+/g, '');
async function extra(accion, datos) {
  if (!CONFIG.extra) return { ok: false, error: 'red' };
  return pedirExtra(Object.assign({ accion, sesion: E.sesion }, datos || {}));
}
function pjGuardar(x) {
  E.pj = x; guardar('personaje', x);
  if (E.perfil && E.perfil.usuario) E.pjs[pjUsuario(E.perfil.usuario)] = x;
  /* 13 nov 2026: si el servidor no lo recibe (sin conexión, o todavía no conoce los ojos y bocas nuevos), queda pendiente y se reintenta al abrir la app */
  guardar('pjPendiente', true);
  /* 3 dic 2026: de un menor sin permiso solo se guarda el usuario y si vive en Venezuela. Su personaje queda en el teléfono
     y sube solo cuando el representante confirma (pjRevisar lo reintenta). */
  if (bloqueado()) return Promise.resolve({ ok: true, local: true });
  return extra('personaje_guardar', { p: x }).then(r => { if (r.ok) guardar('pjPendiente', null); return r; });
}
/* Pide los personajes que faltan (una vez por usuario) y vuelve a pintar la pantalla si llegan. */
async function pjPedir(usuarios, repintar) {
  const faltan = [...new Set(usuarios.map(pjUsuario).filter(u => u && !(u in E.pjs)))];
  if (!faltan.length || !E.sesion) return;
  faltan.forEach(u => { E.pjs[u] = null; });
  const r = await extra('personajes', { usuarios: faltan });
  if (!r.ok || !r.p) return;
  let hay = false;
  Object.keys(r.p).forEach(u => { const x = pjDeTexto(r.p[u]); if (x) { E.pjs[u] = x; hay = true; } });
  if (hay && repintar) repintar();
}
/* El mío: lo busca en el servidor la primera vez; si no tiene, le toca uno al azar. Si dejó el Club, lo pasa a opciones libres. */
let pjRevisando = false;
function pjRevisar() {
  if (!E.sesion || !E.perfil || !E.perfil.completo || pjRevisando) return;
  const yo = pjUsuario(E.perfil.usuario);
  if (!E.pj && !E.pjBuscado) {
    E.pjBuscado = true; pjRevisando = true;
    extra('personajes', { usuarios: [yo] }).then(r => {
      pjRevisando = false;
      const x = r.ok && r.p && pjDeTexto(r.p[yo]);
      if (x) { E.pj = x; E.pjTemporal = false; guardar('personaje', x); E.pjs[yo] = x; }
      else { E.pj = PJ.nuevo(); E.pjTemporal = true; }   // muestra para el editor: NO se guarda hasta que la persona lo arme
      if (E.enListo || pjObligatorio()) vistaListo(); else if (estaEn) mostrar(estaEn);
    });
    return;
  }
  /* 8 nov 2026: quien armó su personaje cuando el servidor todavía no lo guardaba lo tenía SOLO en su teléfono
     (Mentecita): nadie más lo veía. Una vez por sesión se revisa y, si falta en el servidor, se sube. */
  if (bloqueado()) return;   // 3 dic 2026: nada sube al servidor antes del permiso
  if (E.pj && !E.pjTemporal && !E.pjSync) {
    E.pjSync = true;
    extra('personajes', { usuarios: [yo] }).then(r => { if (r.ok && r.p && !r.p[yo] && E.pj) pjGuardar(E.pj); });
  }
  if (E.pj && !E.pjTemporal && !E.pjReintento && leer('pjPendiente')) { E.pjReintento = true; pjGuardar(E.pj); }
  if (E.pj && E.club && !E.club.activo) {
    const libre = PJ.limpiar(E.pj, false);
    if (pjTexto(libre) !== pjTexto(E.pj)) pjGuardar(libre);
  }
}
const pjAvatar = (u, nombre) => { const x = E.pjs[pjUsuario(u)]; return x ? `<span class="avatar pj">${PJ.svg(x)}</span>` : `<span class="avatar">${esc((nombre || '?').charAt(0).toUpperCase())}</span>`; };
function ventanaPersonaje(alGuardar) {
  const club = pjClub();
  let sel = PJ.limpiar(E.pj || PJ.nuevo(), club);
  const pasos = [['forma', '1 · Forma'], ['ojos', '2 · Ojos'], ['boca', '3 · Boca'], ['pelo', '4 · Cabello'], ['acc', '5 · Accesorios <span style="color:var(--morado)">★ Estrella del reto</span>']];
  ventana(`<h2 id="v-h" tabindex="-1">Tu personaje</h2>
    <div class="pj-prev"><span class="avatar pj grande" id="pj-prev"></span><span class="nota" style="margin:0;text-align:left">Así te ven tus amigos y el Ranking.${club ? '' : ' Lo marcado con ★ es de Estrella del reto.'}</span></div>
    <div id="pj-ed"></div>
    <div class="pj-btns"><button type="button" class="btn blanco chico" id="pj-azar">🎲 Sorpréndeme</button><button type="button" class="btn amarillo chico" id="pj-ok">Guardar</button></div>`, (velo, cerrarV) => {
    velo.querySelector('.ventana').classList.add('larga');
    const pintarEd = () => {
      velo.querySelector('#pj-prev').innerHTML = PJ.svg(sel);
      velo.querySelector('#pj-ed').innerHTML = pasos.map(([k, t]) => `<span class="pj-lbl">${t}</span><div class="pj-grid">${PJ.OPCIONES[k].map(v => {
        const delClub = PJ.esDelClub(k, v), bloq = delClub && !club;
        return `<button type="button" class="pj-op${delClub ? ' club' : ''}${bloq ? ' bloq' : ''}" data-k="${k}" data-v="${v}" aria-pressed="${sel[k] === v}" aria-label="${v}${bloq ? ' (Estrella del reto)' : ''}">${PJ.muestra(k, v, sel.color)}</button>`; }).join('')}</div>`).join('')
        + `<span class="pj-lbl">6 · Color</span><div class="pj-grid colores">${PJ.OPCIONES.color.map(c => `<button type="button" class="pj-col" data-k="color" data-v="${c}" aria-pressed="${sel.color === c}" aria-label="Color" style="background:${c}"></button>`).join('')}</div>`;
    };
    pintarEd();
    velo.addEventListener('click', e => {
      const b = e.target.closest('[data-k]');
      if (b) {
        if (!club && PJ.esDelClub(b.dataset.k, b.dataset.v)) { aviso('Solo para Estrella del reto ★'); return; }
        sel[b.dataset.k] = b.dataset.v; pintarEd(); return;
      }
      if (e.target.closest('#pj-azar')) { sel = PJ.nuevo(); pintarEd(); }
      if (e.target.closest('#pj-ok')) {
        pjGuardar(sel).then(r => { if (!r.ok) aviso('Se guardó en tu teléfono; tus amigos lo verán cuando haya conexión.'); });
        E.pjTemporal = false;
        cerrarV(); aviso('Guardado ✓'); if (alGuardar) alGuardar(); else mostrar(estaEn || 'yo');
      }
    });
  });
}

function cabecera(titulo) {
  pjRevisar();
  const ini = esc((nombreCorto() || '?').charAt(0).toUpperCase());
  const pr = E.progreso, racha = pr ? pr.racha : 0, ch = rachaChispas();
  /* 7 nov 2026: dos contadores distintos para que no se confundan:
     ✦ chispas = días seguidos haciendo la Chispa del día · 🔥 racha = semanas seguidas subiendo el dibujo del reto. */
  const chispas = `<button type="button" class="contador chispas" data-explica="chispas" aria-label="Chispas: ${ch} ${ch === 1 ? 'día seguido' : 'días seguidos'} haciendo la Chispa del día">${ICO.chispaMini}<b>${ch}</b></button>`;
  const fuego = `<button type="button" class="contador racha ${pr && pr.enRiesgo ? 'riesgo' : ''}" data-explica="racha" aria-label="Racha del reto: ${racha} ${racha === 1 ? 'semana seguida' : 'semanas seguidas'} subiendo tu dibujo">${ICO.fuego}<b>${racha}</b></button>`;
  return `<header class="top"><button type="button" class="avatar${pjListo() ? ' pj' : ''}" data-ir="yo" aria-label="Mi perfil">${pjListo() ? PJ.svg(E.pj) : ini}</button><h1>${esc(titulo)}</h1><span class="top-der">${chispas}${fuego}<a class="redondo" href="${web(CONFIG.web + '/preguntas-frecuentes.html')}" target="_blank" rel="noopener" aria-label="Preguntas frecuentes">?</a></span></header>`;
}

let reloj, desfase = 0;   // diferencia entre la hora del servidor y la del teléfono
const ahora = () => Date.now() + desfase;
function cuenta(iso) {
  const ms = new Date(iso) - ahora();
  if (ms <= 0) return '0 min';
  const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4);
  return (d ? d + ' d · ' : '') + String(h).padStart(2, '0') + ' h · ' + String(m).padStart(2, '0') + ' min';
}
function cuantoFalta(iso) {
  const ms = new Date(iso) - ahora(), d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5);
  return d >= 2 ? d + ' días' : h >= 2 ? h + ' horas' : 'menos de 2 horas';
}

async function vistaHoy() {
  clearInterval(reloj);
  dibujarHoy(E.hoy);
  /* 11 nov 2026: UN solo pedido («inicio») trae el reto, mi semana y la votación. Si el servidor todavía no lo conoce
     (responde «accion»), se piden por separado y a la vez, como antes. */
  let r, m, v = null;
  const t = await api('inicio', { sesion: E.sesion });
  if (t.ok && t.hoy) { r = t.hoy; m = t.semana || { ok: false }; v = t.votacion || null; }
  else if (t.error === 'accion') {
    const pm = api('mi_semana', { sesion: E.sesion });
    r = await api('hoy', { sesion: E.sesion });
    if (r.ok && r.votacion && r.votacion.estado === 'abierta') v = api('votacion', { sesion: E.sesion });
    m = pm;
  } else r = t;
  if (!r.ok) { if (!E.hoy) dibujarHoy(null, textoError(r.error)); return; }
  E.hoy = r; guardar('hoy', r);   // la próxima vez se muestra al instante
  cargarPatrocinio();
  cargarRecorrido();
  /* 8 nov 2026: en MODO PRUEBA el servidor fingía la hora (siempre «miércoles 4 nov 9 p. m.») y la cuenta regresiva
     marcaba 4 días aunque faltara 1. La cuenta y la Chispa usan la hora REAL: «real» si el servidor la manda; si no,
     en modo prueba la del teléfono. */
  desfase = r.real ? new Date(r.real) - Date.now() : r.prueba ? 0 : new Date(r.ahora) - Date.now(); ajustarHora(desfase);
  if (estaEn === 'hoy') dibujarHoy(r);
  m = await m;
  if (m.ok) {
    if (r.actual) { E.semana = { id: semanaId(r.actual), subido: !!m.subido, retirado: m.retirado || null, padlet: m.padlet || '' }; guardar('semana', E.semana); }
    if (m.progreso) { E.progreso = m.progreso; guardar('progreso', E.progreso); }
    E.novedades = m.novedades || null;
    if (m.club) { E.club = m.club; guardar('club', E.club); }
    if (estaEn === 'hoy') {
      dibujarHoy(E.hoy);
      if (toqueNuevo()) api('toques_vistos', { sesion: E.sesion });   // se muestra una vez; luego desaparece
      const hayRet = !!(E.novedades && E.novedades.retiros && E.novedades.retiros.length);
      if (hayRet && !hayVentana()) {
        ventanaAuto = true;
        ventanaRetiro(E.novedades.retiros[0]);
      } else if (r.actual && !yaSubio()) {
        cargarBanner(r.actual).then(() => {
          if (!ventanaBannerInicio(r.actual)) setTimeout(ventanaMolesto, 900);
        });
      } else {
        setTimeout(ventanaMolesto, 900);
      }
    }
  } else if (m.error === 'sesion') cerrarSesion(true);
  v = await v;
  if (v && v.ok) { E.votacion = v; if (estaEn === 'hoy') dibujarHoy(E.hoy); }   // para las miniaturas y saber si ya votó
}
/* Tradi o Digi molestos (7 nov 2026): si tu racha está en riesgo y todavía no subes tu dibujo, tu guía te lo reclama.
   Sale una vez al día por teléfono y solo si tienes racha que perder (1 semana o más) y el reto sigue abierto.
   Si Stefany sube img/tradi-molesto.webp y img/digi-molesto.webp, se usan esas; mientras tanto, la ilustración normal con 💢. */
/* 11 nov 2026: máximo UNA ventana automática por apertura de la app (Tradi/Digi molestos o la de Estrella del reto),
   y ninguna si en esta apertura ya salió un tutorial. Vuelve a contar si la app estuvo cerrada más de 30 minutos. */
let ventanaAuto = false, ocultaDesde = 0;
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') ocultaDesde = Date.now();
  else if (ocultaDesde && Date.now() - ocultaDesde > 30 * 60000) ventanaAuto = false;
});
function ventanaMolesto() {
  if (ventanaAuto) return;
  const pr = E.progreso, a = E.hoy && E.hoy.actual;
  if (estaEn !== 'hoy' || !pr || !pr.enRiesgo || !(pr.racha > 0) || !a || yaSubio() || bloqueado() || document.querySelector('.velo')) return;
  const dia = new Date(ahora() - 4 * 36e5).toISOString().slice(0, 10);
  if (leer('molesto') === dia) return;
  guardar('molesto', dia); ventanaAuto = true;
  const g = E.guia === 'tradi' ? 'tradi' : 'digi', G = g === 'tradi' ? 'Tradi' : 'Digi', nom = esc(nombreCorto());
  ventana(`<div class="molesto">
      <div class="molesto-img"><img src="img/${g}-molesto.webp" data-normal="${imgGuia(g)}" alt="${G} molesto" width="150" height="145"><span class="molesto-ira" aria-hidden="true">💢</span></div>
      <h2 id="v-h" tabindex="-1">${sinViuda('¡Oye' + (nom ? ', ' + nom : '') + '! ¿Me vas a dejar así? 😤')}</h2>
      <p>Tu racha de <b>${pr.racha} ${pr.racha === 1 ? 'semana' : 'semanas'}</b> se apaga si no subes tu dibujo. El reto cierra en <b>${cuantoFalta(a.cierre)}</b>.</p>
      <button type="button" class="btn amarillo" id="mol-subir">SUBIR MI DIBUJO</button>
    </div>`, (velo, cerrar) => {
    const im = velo.querySelector('.molesto-img img');
    im.addEventListener('error', () => { if (im.dataset.normal) { im.src = im.dataset.normal; im.dataset.normal = ''; } }, { once: false });
    velo.querySelector('#mol-subir').addEventListener('click', () => { cerrar(); ir('subir'); });
    velo.querySelector('[data-cerrar]').textContent = 'Ahorita no';
  });
}
const STICKERS = [['img/sticker-1.webp', '¡Tú puedes!'], ['img/sticker-2.webp', '¡Qué dibujo!'], ['img/sticker-3.webp', '¡Hola, soy yo!']];
/* 7 nov 2026: el 3.er toque es el PERSONAJE de quien lo manda (reemplaza a «¡No la pierdas!»).
   Si esa persona todavía no armó su personaje, sale la imagen de siempre. */
const TOQUE_PJ = 2;
function usuarioDelToque(tq) {
  if (tq.usuario) return pjUsuario(tq.usuario);
  const a = E.amigos && (E.amigos.amigos || []).find(x => x.nombre === tq.nombre);
  return a ? pjUsuario(a.usuario) : '';
}
function imgToque(tq, tam) {
  const st = STICKERS[tq.sticker] || STICKERS[0];
  if (tq.sticker === TOQUE_PJ) {
    const u = usuarioDelToque(tq), pj = u && E.pjs[u];
    if (pj) return `<span class="toque-pj" style="width:${tam}px;height:${tam}px" role="img" aria-label="Personaje de ${esc(tq.nombre)}">${PJ.svg(pj)}</span>`;
    if (u) pjPedir([u], () => { if (estaEn === 'hoy') dibujarHoy(E.hoy); });
    /* 8 nov 2026: en Hoy la lista de amigos todavía no estaba cargada, así que no se sabía quién mandó el toque
       y salía la imagen vieja «¡No la pierdas!». Ahora se pide la lista y se vuelve a pintar. */
    else if (!E.amigos && !E.amigosPidiendo && E.sesion) {
      E.amigosPidiendo = true;
      api('amigos', { sesion: E.sesion }).then(r => { E.amigosPidiendo = false; if (r.ok) { E.amigos = r; if (estaEn === 'hoy') dibujarHoy(E.hoy); } });
    }
    // Mientras llega (o si esa persona no armó su personaje): su inicial en el círculo, nunca la imagen vieja.
    return `<span class="toque-pj toque-ini" style="width:${tam}px;height:${tam}px;font-size:${Math.round(tam * .45)}px" role="img" aria-label="Saludo de ${esc(tq.nombre)}">${esc(String(tq.nombre || '?').charAt(0).toUpperCase())}</span>`;
  }
  return `<img src="${st[0]}" alt="Sticker de ${esc(tq.nombre)}" width="${tam}" height="${tam}">`;
}
const toqueNuevo = () => E.novedades && E.novedades.toques && E.novedades.toques.length ? E.novedades.toques[E.novedades.toques.length - 1] : null;
function burbujaHoy(nom, a) {
  const pr = E.progreso, hola = '¡Hola' + (nom ? ', ' + nom : '') + '! ', tq = toqueNuevo();
  if (tq) return hola + `${ICO.mano} <b>${esc(tq.nombre)}</b> te ha saludado: «${esc((STICKERS[tq.sticker] || STICKERS[0])[1])}».${a ? ' El reto cierra en <b>' + cuantoFalta(a.cierre) + '</b>.' : ''}`;
  if (yaSubio()) return hola + (pr && pr.racha > 1 ? `${ICO.fuego} Tu racha va en <b>${pr.racha} semanas</b>. ¡Sigue así!` : ICO.chispaDia + ' Ya subiste tu dibujo de esta semana.');
  if (pr && pr.enRiesgo) return hola + `${ICO.fuego} Tu racha de <b>${pr.racha} ${pr.racha === 1 ? 'semana' : 'semanas'}</b> está en riesgo. El reto cierra en <b>${cuantoFalta(a.cierre)}</b>.`;
  return hola + `${ICO.mano} El reto cierra en <b>${cuantoFalta(a.cierre)}</b>.`;
}
const semanaId = a => a.temporada + '|' + a.semana;
/* Tarjeta de la Chispa del día debajo del reto (7 nov 2026): rejilla fija ícono · texto · botón, con los círculos debajo del texto.
   En pantallas angostas el botón baja a su propia fila: nunca se monta sobre los círculos. */
function tarjetaChispa() {
  const hecha = chispaHechaHoy(), adv = adviento();
  const titulo = adv ? 'Adviento de Chispas' : fiestaDe() ? fiestaDe().aviso : 'Chispa del día';
  return `<section class="chispa-card${hecha ? ' hecha' : ''}" aria-label="Chispa del día">
    <span class="cc-ico">${adv ? ARBOL : ICO.chispa}</span>
    <div class="cc-txt"><h3>${esc(sinViuda(titulo))}</h3><p>${adv ? 'Día ' + adv.dia + ' de ' + adv.total + ' · ' : ''}${hecha ? '¡Hecho! Vuelve mañana por&nbsp;otra.' : '¿Qué te tocará&nbsp;hoy?'}</p></div>
    ${adv ? '' : `<div class="cc-dias">${circulosChispa()}</div>`}
    <button type="button" class="btn ${hecha ? 'blanco' : 'turquesa'} chico cc-btn" data-ir="chispa">${hecha ? 'REPETIR' : '¡Hacerla!<small>3 min</small>'}</button>
  </section>`;
}
/* Contador de chispas de la semana con círculos, igual que el progreso de «Yo» (6 nov 2026):
   naranja = hecha, borde punteado = hoy sin hacer, lila = sin hacer. No afecta la racha. */
function circulosChispa() {
  const d = diasChispaSemana(), n = d.filter(x => x.hecha).length;
  return `<div class="hist ch-hist" role="img" aria-label="Chispas de esta semana: ${n} de 7. No afecta tu racha.">${d.map(x =>
    `<span class="dia ${x.hecha ? 'si' : x.hoy ? 'abierta' : ''}" aria-hidden="true"><i></i>${x.letra}</span>`).join('')}</div>`;   // 10 nov 2026: Stefany quitó el total «Chispas del año»
}
/* Calendario del Adviento de Chispas: un cuadrito por día; ✓ hecho, borde grueso hoy. */
function calendarioAdviento(adv) {
  const hechos = {}; adv.hechas.forEach(d => { hechos[d] = true; });
  const base = Date.parse(adv.desde);
  const dias = Array.from({ length: adv.total }, (_, i) => {
    const iso = new Date(base + i * 864e5).toISOString().slice(0, 10), n = i + 1;
    const estado = hechos[iso] ? 'hecho' : n === adv.dia ? 'hoy' : n < adv.dia ? 'paso' : '';
    return `<li class="${estado}" aria-label="Día ${n}${hechos[iso] ? ', hecho' : n === adv.dia ? ', hoy' : ''}">${hechos[iso] ? '✓' : n}</li>`;
  }).join('');
  const faltan = Math.max(0, adv.meta - adv.hechas.length);
  return `<ol class="adv-cal" aria-label="Adviento de Chispas">${dias}</ol>
    <small class="sem-ch">${adv.marco ? ARBOL + ' ¡Ganaste la insignia del Adviento! Tus chispas ahora salen con marco verde navideño.' : 'Llevas ' + adv.hechas.length + ' de ' + adv.total + ' · con ' + adv.meta + ' ganas la insignia del Adviento y el marco verde' + (faltan ? ' (te faltan ' + faltan + ')' : '')}</small>`;
}
/* Menores de 18 sin autorización confirmada (LOPNNA): ven el reto y la Chispa, pero no publican ni tienen amigos. */
const bloqueado = () => !!(E.perfil && E.perfil.bloqueado);
/* 3 dic 2026: el enlace lleva el usuario de la app ya escrito (las mamás escribían el de Instagram o el nombre y la app no lo reconocía). */
const urlAutorizacion = () => { const u = pjUsuario(E.perfil && E.perfil.usuario); return u && CONFIG.autorizacionUsuario ? CONFIG.autorizacion + '?usp=pp_url&' + CONFIG.autorizacionUsuario + '=' + encodeURIComponent(u) : CONFIG.autorizacion; };
/* 6 dic 2026: autorización EN UN SOLO PASO. El servidor («Autorizar enlace» en CONFIG.extra) da un enlace único a retocreativofest.com/autorizar.html,
   con el usuario ya fijo: el representante llena sus datos, toca «Autorizo» y listo, sin segundo correo. Si el servidor todavía no lo tiene,
   el botón sigue mandando el formulario de Google de siempre. El enlace se guarda en el teléfono (dura 14 días). */
const autEnlaceVigente = () => {
  const x = E.autEnlace || leer('autEnlace'), u = pjUsuario(E.perfil && E.perfil.usuario);
  return x && u && x.u === u && Number(x.vence) > Date.now() + 864e5 ? String(x.enlace) : '';
};
let autEnlacePidiendo = false, autEnlaceFallo = 0;
async function autPedirEnlace() {
  if (autEnlacePidiendo || !E.sesion || !CONFIG.extra || !bloqueado() || autEnlaceVigente() || Date.now() - autEnlaceFallo < 6e5) return;
  autEnlacePidiendo = true;
  const r = await pedirExtra({ accion: 'autorizacion_enlace', sesion: E.sesion });
  autEnlacePidiendo = false;
  if (!r || !r.ok || !/^https:\/\/retocreativofest\.com\/autorizar\.html\?t=[0-9a-f]{64}$/.test(String(r.enlace || ''))) { autEnlaceFallo = Date.now(); return; }
  E.autEnlace = { u: pjUsuario(E.perfil.usuario), enlace: r.enlace, vence: Number(r.vence) || Date.now() + 14 * 864e5 };
  guardar('autEnlace', E.autEnlace);
  document.querySelectorAll('[data-aut-wa]').forEach(a => { a.href = 'https://wa.me/?text=' + MSJ_AUTORIZACION(); });
  const caja = $app.querySelector('[data-aut-estado]');
  if (caja && autCache) { caja.innerHTML = cajaAutTexto(autCache.r); conectarAut(caja); }
}
const MSJ_AUTORIZACION = () => {
  const enlace = autEnlaceVigente();
  if (enlace) return encodeURIComponent('Hola. Quiero participar en el #RetoMenteMilenial, un reto semanal de dibujo, y como soy menor de edad necesito tu autorización. Ábrelo en tu teléfono: ' + enlace + '\n\nEs un solo paso: llenas tus datos y tocas «Autorizo». No hace falta confirmar ningún correo. El enlace es solo para mí y dura 14 días.');
  return encodeURIComponent('Hola. Quiero participar en el #RetoMenteMilenial, un reto semanal de dibujo, y como soy menor de edad necesito tu autorización.' + (E.perfil && E.perfil.usuario ? ' Mi usuario en el reto es @' + pjUsuario(E.perfil.usuario) + ' (ya viene escrito en el formulario: déjalo igual).' : '') + ' Es este formulario: ' + urlAutorizacion() + '\n\nAl enviarlo te llega un correo de retocreativofest@gmail.com con el botón «Confirmar la autorización». Si no lo ves, revisa spam y Promociones.');
};
const cajaAutorizacion = () => `<div class="caja crema"><strong class="t">${CANDADO} Falta la autorización de tu representante</strong>
  <div data-aut-estado></div>
  <span style="display:block;font-weight:600;margin-bottom:8px">Mientras tanto puedes ver el reto y hacer la Chispa del día. Cuando tu representante te autorice, se desbloquea solo: podrás subir tus dibujos y agregar amigos.</span>
  <span style="display:block;font-weight:600;margin-bottom:8px">👉 Al tocar el botón, elige el chat de tu mamá, papá o representante. No se lo mandes al reto: nosotros no podemos autorizarte.</span>
  <a class="btn turquesa chico" data-aut-wa href="https://wa.me/?text=${MSJ_AUTORIZACION()}" target="_blank" rel="noopener">📲 MANDÁRSELO A MI REPRESENTANTE</a></div>`;
/* 1 dic 2026 (pedido de Stefany): en Hoy, versión corta (2 líneas + botón), debajo del saludo de Tradi/Digi. El estado va oculto, pero sigue consultándose
   para desbloquear la cuenta sola cuando el representante confirme. La versión completa queda en Amigos. */
const cajaAutorizacionCorta = () => `<div class="caja crema tira">${CANDADO}<span>Para subir dibujos, envía este permiso a tu&nbsp;representante</span>
  <div data-aut-estado style="display:none"></div>
  <a class="btn chico tira-btn" data-aut-wa href="https://wa.me/?text=${MSJ_AUTORIZACION()}" target="_blank" rel="noopener">Enviar</a></div>`;
const yaSubio = () => !!(E.hoy && E.hoy.actual && E.semana && E.semana.id === semanaId(E.hoy.actual) && E.semana.subido);

function dibujarHoy(h, error) {
  const nom = esc(nombreCorto());
  const votando = !!(h && h.votacion && (h.votacion.estado === 'abierta' || h.votacion.estado === 'pronto'));
  const btnGal = url => `<a class="btn blanco chico btn-gal" href="${esc(url)}" target="_blank" rel="noopener">${ICO.galeria}<span>Ver galería de dibujos</span>${ICO.flechaDiag}</a>`;
  let cuerpo, avBtn = '';
  if (!h) {
    cuerpo = error
      ? `<div class="error" role="alert">${esc(error)}</div><button type="button" class="btn blanco" id="re">Intentar otra vez</button>`
      : '<div class="cargando" role="status"><span class="spin" aria-hidden="true"></span>Buscando el reto de la semana…</div>';
  } else if (votando && !h.clubAnticipado) {
    // Lunes 9:00 p. m. a martes 9:00 p. m.: la votación ocupa el lugar del reto (que ya cerró).
    cuerpo = `
      ${h.prueba ? '<div class="prueba">MODO PRUEBA · las fechas son de ejemplo</div>' : ''}
      <div class="saludo"><img src="${imgGuia(E.guia)}" alt="" width="112" height="108"><div class="burbuja">${burbujaVoto(nom, h.votacion)}</div></div><!--trasSaludo-->
      ${tarjetaVoto(h.votacion)}`;
  } else if (h.actual) {
    const a = h.actual, total = h.total || 1, cal = a.temporada === 'Calentamiento';   // 14 nov 2026: retos de calentamiento (no suman)
    const padUrl = cal ? CONFIG.padletCalentamiento : CONFIG.padlet;
    const numFase = a.temporada === 'Fase II' && a.semana > total ? a.semana - total : a.semana;
    const pct = Math.max(4, Math.min(100, Math.round(numFase / total * 100)));
    const premio = a.temporada === 'Fase II' ? 'diciembre' : 'junio';
    cuerpo = `
      ${h.prueba ? '<div class="prueba">MODO PRUEBA · las fechas son de ejemplo</div>' : ''}
      <div class="progreso"><div class="t">${cal ? `<span>Calentamiento · reto ${a.semana} de ${total}</span><span>No suma puntos</span>` : `<span>${esc(a.temporada)} · reto ${numFase} de ${total}</span><span>Premiación: ${premio}</span>`}</div><div class="b"><i style="width:${pct}%"></i></div></div>
      <div class="saludo">${toqueNuevo() ? imgToque(toqueNuevo(), 112) : `<img src="${imgGuia(E.guia)}" alt="${E.guia === 'tradi' ? 'Tradi' : 'Digi'} dibujando" width="112" height="108">`}<div class="burbuja">${burbujaHoy(nom, a)}</div></div><!--trasSaludo-->
      ${tarjetaVoto(h.votacion)}
      <section class="reto${marcaReto(a) && marcaReto(a).logo ? ' con-logo' : ''}" aria-labelledby="reto-h">
        <span class="pill">${cal ? 'Reto de calentamiento ' + a.semana : 'Reto de la semana ' + a.semana}</span>${h.clubAnticipado ? '<span class="pill-club">★ Estrella del reto: lo ves 24 h antes</span>' : ''}
        ${marcaReto(a) && marcaReto(a).logo ? `<img class="reto-logo" src="${esc(marcaReto(a).logo)}" alt="${esc(marcaReto(a).nombre || 'Marca aliada')}" width="64" height="64">` : ''}
        <h2 id="reto-h">${esc(a.tema || 'Reto de la semana')}</h2>
        ${a.descripcion ? `<p>${esc(a.descripcion)}</p>` : ''}
        ${marcaReto(a) && marcaReto(a).nombre ? `<p class="reto-premio">🎁 Premio de <b>${esc(marcaReto(a).nombre)}</b>${marcaReto(a).premio ? ': ' + esc(marcaReto(a).premio) : ''} al dibujo que elija la marca</p>` : PLAY && E.patro && E.patro.r && E.patro.r.reto && E.patro.r.reto.marca && Number(E.patro.r.reto.semana) === Number(a.semana) && String(E.patro.r.reto.temporada) === String(a.temporada) ? '<p class="reto-premio">🎁 Esta semana hay un premio especial</p>' : ''}
        <div class="tiempo"><span id="cd">${cuenta(a.cierre)}</span><span>Cierra el ${fecha(a.cierre)}, ${hora(a.cierre)}</span></div>
        ${yaSubio()
          ? `<div class="caja" style="text-align:center;background:var(--white)">✓ Ya subiste tu dibujo de esta semana</div>${botonesCompartir(E.semana.padlet || padUrl)}`
          : (E.semana && E.semana.id === semanaId(a) && E.semana.retirado)
          ? `<div class="caja rosa ret-sem"><strong class="t">Los Guardianes retiraron tu dibujo de esta&nbsp;semana</strong><span>Ya no puedes subir otro esta semana, pero puedes ver el motivo y pedir una revisión si fue un&nbsp;error.</span><button type="button" class="btn blanco chico" id="ret-sem-ver">VER MOTIVO Y OPCIONES</button></div>`
          : bloqueado() ? '<p class="nota">' + CANDADO + ' Para subir tu dibujo falta la autorización de tu representante (arriba).</p>' : '<button type="button" class="btn amarillo" id="subir">SUBIR MI DIBUJO</button>'}
        ${!yaSubio() ? btnGal(padUrl) : ''}
        ${!yaSubio() && E.progreso && E.progreso.enRiesgo ? (E.club && E.club.cumple && E.club.cumple.disponible
          ? `<button type="button" class="btn blanco chico" id="proteger">🎂 Usar tu protector de cumpleaños (vence el ${fechaCorta(E.club.cumple.hasta)})</button>`
          : E.club && E.club.activo
          ? (E.club.protectores > 0 ? `<button type="button" class="btn blanco chico" id="proteger">🛡️ Usar un protector de racha (te quedan ${E.club.protectores})</button>` : '<p class="nota">Ya usaste tus 2 protectores de este mes.</p>')
          : PLAY || !esMayor() ? '' : '<button type="button" class="enlace" data-ir="club" style="font-size:13px">🛡️ Siendo Estrella del reto tienes 2 protectores al mes para que tu racha no se&nbsp;apague</button>') : ''}
      </section>
      ${franjaAliados()}`;
  } else {
    // Sin reto abierto (por ejemplo, del 1 al 22 de diciembre): la Chispa del día es lo principal y el reto dice «Próximamente».
    const p = h.proximo, hecha = chispaHechaHoy(), adv = adviento();
    /* 20 nov 2026: si lo próximo es el calentamiento, en vez del reto «Próximamente» sale arriba la cuenta regresiva
       al calentamiento (pedido de Diego). Las fechas salen de la pestaña «Retos» (filas del calentamiento). */
    const calProx = !!(p && p.temporada === 'Calentamiento');
    /* 1 dic 2026 (pedido de Stefany): junto a la cuenta regresiva, un botón corto «Avísame cuando salga» que activa los avisos.
       Si sale aquí, no sale la tarjeta grande de avisos más abajo. */
    avBtn = p && estadoAvisos() === 'pedir' ? '<button type="button" class="btn amarillo chico" id="av-on" style="width:auto;min-height:0;padding:5px 9px;font-size:12px;white-space:nowrap">Avísame cuando salga</button>' : '';
    const club = p && p.club ? `<p class="nota izq">★ Quienes son Estrella del reto lo reciben el ${fecha(p.club)} a las ${hora(p.club)}</p>` : '';
    const espera = calProx ? `
      <section class="reto espera" aria-labelledby="reto-h">
        <span class="pill">${ICO.termometro}Reto de calentamiento ${esc(p.semana)}</span>
        <h2 id="reto-h">Cuenta regresiva al calentamiento</h2>
        <p>El primer reto sale el <b>${fecha(p.publica)}</b> a las <b>${hora(p.publica)}</b> y no suma puntos: es para estrenar la app y calentar la&nbsp;mano.</p>
        <div class="tiempo"><span id="cd">${cuenta(p.publica)}</span>${avBtn || '<span>para el calentamiento</span>'}</div>
        ${club}
        ${btnGal(CONFIG.padletCalentamiento)}
      </section>` : `
      <section class="reto espera" aria-labelledby="reto-h">
        <span class="pill">Reto de la semana${p ? ' · ' + esc(p.temporada) : ''}</span>
        <h2 id="reto-h">Próximamente</h2>
        ${p ? `<p>Disponible a partir del <b>${fecha(p.publica)}</b> a las <b>${hora(p.publica)}</b></p>
        <div class="tiempo"><span id="cd">${cuenta(p.publica)}</span>${avBtn || '<span>para el próximo reto</span>'}</div>
        ${club}` : '<p>Pronto anunciamos la fecha de la próxima temporada.</p>'}
        ${btnGal(CONFIG.padlet)}
      </section>`;
    cuerpo = `
      <div class="saludo"><img src="${imgGuia(E.guia)}" alt="" width="112" height="108"><div class="burbuja">¡Hola${nom ? ', ' + nom : ''}! ${ICO.chispaDia} ${calProx && !hecha ? '¡Falta poco para el <b>calentamiento</b>! Mientras, practica con ' + (adv ? 'el <b>Adviento de Chispas</b> ' + ARBOL : 'la <b>Chispa del día</b>') + '.' : hecha ? '¡Ya hiciste la chispa de hoy! Mañana sale otra.' : (adv ? 'Mientras llega el reto, calienta la mano con el <b>Adviento de Chispas</b> ' + ARBOL : 'Mientras llega el reto, calienta la mano con la <b>Chispa del día</b>.')}</div></div><!--trasSaludo-->
      ${tarjetaVoto(h.votacion)}
      ${calProx ? espera : ''}
      <section class="reto chispa-hero${adv ? ' adviento' : ''}" aria-labelledby="chispa-h">
        <span class="pill">${adv ? ARBOL + 'Adviento de Chispas' : ICO.chispaDia + 'Chispa del día'}</span>
        <h2 id="chispa-h">${hecha ? '¡Hecho!' : adv ? 'Día ' + adv.dia + ' de ' + adv.total : fiestaDe() ? esc(fiestaDe().aviso) : 'Un mini reto de 3 minutos'}</h2>
        <p>${hecha ? 'Vuelve mañana por otra. Si quieres, puedes repetir la de&nbsp;hoy.' : adv ? 'Cada día hasta el ' + adv.total + ' de diciembre, un mini dibujo navideño de 3 minutos. Toca el botón y descubre el de hoy.' : 'Toca el botón y descubre qué te toca dibujar hoy. No suma puntos ni racha: es para practicar y divertirte.'}</p>
        ${adv ? calendarioAdviento(adv) : circulosChispa()}
        <button type="button" class="btn ${hecha ? 'blanco' : 'turquesa'}" data-ir="chispa">${hecha ? 'REPETIR' : '¡HACER LA CHISPA DE HOY!'}</button>
      </section>
      ${calProx ? '' : espera}`;
  }
  const chispaAbajo = !h || !!(h.actual || votando);
  /* 8 nov 2026: recordatorio en Hoy de las solicitudes de amistad sin responder (además del aviso al teléfono). */
  const nSol = E.novedades && E.novedades.solicitudes;
  const solHtml = nSol ? `<div class="caja crema sol-rec"><span>👋 Tienes <b>${nSol} ${nSol === 1 ? 'solicitud' : 'solicitudes'} de amistad</b> sin responder.</span><button type="button" class="btn blanco chico mini" data-ir="amigos">VER</button></div>` : '';
  /* 12 nov 2026: «Mi recorrido creativo» también en Hoy cuando se abre (pedido de Stefany). */
  const recHtml = E.recorrido && E.recorrido.abierto && !recorridoVisto() ? recorridoHtml().replace('id="rc-abrir"', 'id="rc-hoy"') : '';
  /* 1 dic 2026 (pedido de Stefany): el recordatorio de la autorización va arriba en Hoy, también cuando no hay reto abierto
     (antes solo salía dentro de la tarjeta del reto), y una invitación a activar los avisos para quien no los tiene
     (desde el 11 nov la del registro solo salía después del primer dibujo: el 1 dic solo 1 de 40 los activó). */
  /* 31 dic 2026: aviso persistente de dibujos retirados (sin correos). */
  const nomGuia = E.guia === 'tradi' ? 'Tradi' : 'Digi';
  const retPend = E.novedades && E.novedades.retiros && E.novedades.retiros.length ? E.novedades.retiros : [];
  const retUno = retPend.length === 1 ? retPend[0] : null;
  const retUnoCal = retUno ? retiroEsCal_(retUno) : false;
  const retDec = retUno
    ? (retUno.decision || (/^(?:revisada\s*·\s*)?(aceptad|anulad|restaurad|aprob)/i.test(String(retUno.estadoRev || '')) ? 'aceptada' : /^(?:revisada\s*·\s*)?(mantenid|rechazad|confirmad)/i.test(String(retUno.estadoRev || '')) ? 'mantenida' : ''))
    : '';
  const retHtml = retPend.length
    ? retDec === 'aceptada'
      ? `<div class="caja agua ret-aviso" role="status"><strong class="t">${sinViuda('🎉 ¡' + nomGuia + ' tiene buenas noticias!')}</strong><span>Aprobaron tu revisión (${esc(retUno.etiqueta || ('Semana ' + retUno.semana))}) · Sin falta</span><button type="button" class="btn blanco chico" id="ret-ver">VER RESPUESTA DE ${nomGuia.toUpperCase()}</button></div>`
      : retDec === 'mantenida'
        ? `<div class="caja rosa ret-aviso" role="status"><strong class="t">${sinViuda(nomGuia + ' trae la respuesta a tu revisión')}</strong><span>${esc(retUno.etiqueta || ('Semana ' + retUno.semana))} · Retiro mantenido</span><button type="button" class="btn blanco chico" id="ret-ver">VER RESPUESTA DE ${nomGuia.toUpperCase()}</button></div>`
        : `<div class="caja rosa ret-aviso" role="status"><strong class="t">${sinViuda(retUno ? (retUnoCal ? nomGuia + ' tiene un aviso sobre tu dibujo' : nomGuia + ' te explica por qué retiraron tu dibujo') : nomGuia + ' tiene ' + retPend.length + ' avisos sobre dibujos retirados')}</strong><span>${retUnoCal ? 'Solo advertencia · No suma faltas' : esc(retPend[0].etiqueta || ('Semana ' + retPend[0].semana))}${retPend[0].motivo ? ' · ' + esc(retPend[0].motivo) : ''}</span><button type="button" class="btn blanco chico" id="ret-ver">VER EXPLICACIÓN DE ${nomGuia.toUpperCase()}</button></div>`
    : '';
  const autHtml = bloqueado() ? cajaAutorizacionCorta() : cajaCompletarDatos();
  const avHtml = avBtn ? '' : invitacionAvisos();
  conNav('hoy', cabecera('Hoy') + `<main class="cont con-nav">${cuerpo.indexOf('<!--trasSaludo-->') >= 0 ? '' : autHtml + avHtml}${retHtml}${solHtml}${recHtml}${cuerpo.replace('<!--trasSaludo-->', autHtml + avHtml)}
      ${chispaAbajo ? tarjetaChispa() : ''}
    </main>`, root => {
    on('#re', 'click', vistaHoy);
    on('#rc-hoy', 'click', abrirMiRecorrido);
    on('#subir', 'click', () => ir('subir'));
    on('#ret-ver', 'click', () => { if (retPend.length) ventanaRetiro(retPend[0]); });
    on('#ret-sem-ver', 'click', () => { if (E.semana && E.semana.retirado) ventanaRetiro(E.semana.retirado, true); });
    activarAvisosEn(root, vistaHoy);
    on('#av-no', 'click', () => { guardar('avisosNo', Date.now()); vistaHoy(); });
    on('#av-ios', 'click', () => aviso('En iPhone, primero instala la app: toca Compartir y luego «Agregar a inicio». Después actívalos en Yo.', 7000));
    on('#datos', 'click', () => { E.borrador = { nombre: E.perfil.nombre, usuario: E.perfil.usuario }; E.datosDesdeHoy = true; vistaEdad(); });
    on('#proteger', 'click', async ev => {
      ev.currentTarget.disabled = true;
      const r = await api('protector', { sesion: E.sesion });
      if (!r.ok) return aviso(textoError(r.error));
      E.club = r.club; E.progreso = r.progreso; guardar('club', E.club); guardar('progreso', E.progreso);
      aviso('🛡️ ¡Racha protegida esta semana!'); dibujarHoy(E.hoy);
    });
    activarCompartir(root);
    const cd = root.querySelector('#cd');
    if (cd && h) {
      const fin = h.actual ? h.actual.cierre : h.proximo && h.proximo.publica;
      reloj = setInterval(() => { if (estaEn !== 'hoy') { clearInterval(reloj); return; } if (new Date(fin) <= ahora()) { clearInterval(reloj); vistaHoy(); } else cd.textContent = cuenta(fin); }, 30000);
    }
  });
}

/* 31 dic 2026: asistentes de retiro y apelación 100 % dentro de la app (0 IA, 0 correos). */
function retiroEsCal_(ret) {
  if (ret && typeof ret.esCalentamiento === 'boolean') return ret.esCalentamiento;
  return /^calentamiento/i.test(String((ret && ret.semana) || '')) || /calentamiento/i.test(String((ret && ret.etiqueta) || ''));
}

function retiroTema_(ret, esCal) {
  if (ret && ret.tema) return String(ret.tema).trim();
  const a = E.hoy && E.hoy.actual;
  if (!a || !a.tema) return '';
  const semNum = String((ret && ret.semana) || '').replace(/^calentamiento\s+/i, '').trim();
  const mismaTemp = esCal ? a.temporada === 'Calentamiento' : a.temporada !== 'Calentamiento';
  return (mismaTemp && String(a.semana) === semNum) ? String(a.tema).trim() : '';
}

function retiroCriterios_(motivoStr, tema) {
  const m = String(motivoStr || '');
  const out = [];
  if (/fan\s*art/i.test(m)) {
    out.push({
      id: 'fanart',
      titulo: 'Criterio sobre fan art',
      resumen: 'Cuenta como fan art incluso si cambias por completo el estilo (por ejemplo, de anime a realista) cuando:',
      puntos: [
        'Se reconoce por su silueta, uniforme, símbolos, colores o rasgos de un personaje de una serie, película, videojuego, cómic o libro.',
        'Usa objetos, criaturas o elementos exclusivos de otra obra (como una Pokébola, un sable de luz o el escudo de una saga).',
        'Su nombre, historia o estética dependen de un universo que ya existe.'
      ],
      consejo: 'Tus personajes originales (OC) y las leyendas o tradiciones venezolanas con diseño tuyo sí se valen.'
    });
  }
  if (/no corresponde al reto/i.test(m)) {
    out.push({
      id: 'tema',
      titulo: 'Criterio sobre el tema de la semana',
      resumen: tema ? `El tema de ese reto era «${tema}». Para participar en la galería semanal:` : 'Cada semana tiene un tema propio. Para participar en la galería semanal:',
      puntos: [
        'El dibujo debe estar hecho específicamente para el tema de esa semana.',
        'La Chispa del día es práctica rápida y no cuenta como dibujo del reto semanal.',
        'Se sube un solo dibujo por reto semanal.'
      ],
      consejo: 'Antes de subir, revisa el título y la descripción del reto en Hoy para confirmar que coincide.'
    });
  }
  if (/inteligencia artificial|\bia\b/i.test(m)) {
    out.push({
      id: 'ia',
      titulo: 'Criterio sobre inteligencia artificial (IA)',
      resumen: 'Los Guardianes analizan la lógica con la que está construido el dibujo:',
      puntos: [
        'Objetos o ropa sin lógica: correas que no se abrochan, botones sin ojal, mangos torcidos o mechones que nacen de la ropa.',
        'Acabados que no combinan o texturas «derretidas» donde las líneas se funden sin criterio.',
        'Errores estructurales que no son humanos: dedos fundidos, articulaciones de más, dientes sin forma o pupilas distintas.',
        'Proceso que no se puede mostrar: sin boceto, capas ni video del avance.'
      ],
      consejo: 'Puedes usar IA solo como referencia (por ejemplo, para ver una pose), pero el dibujo es tuyo de principio a fin. Guarda siempre tus capas, timelapse o fotos del avance.'
    });
  }
  if (/calco|copia|plagio/i.test(m)) {
    out.push({
      id: 'calco',
      titulo: 'Criterio sobre referencias, calco o copia',
      resumen: 'Usar referencias se vale si transformas la idea en una obra nueva. Los Guardianes revisan:',
      puntos: [
        'Calco: contornos que encajan exactos al superponer sobre una foto, modelo 3D u otro dibujo.',
        'Copia o plagio: misma pose, composición, iluminación o diseño de OC de otro artista (aunque cambies el estilo).',
        'Los «dibuja esto en tu estilo» (DTIYS) tampoco se aceptan, aunque des crédito.'
      ],
      consejo: 'Para usar una referencia, cambia la pose o la composición y añade elementos propios. Pasar en limpio tu propio boceto sí se vale.'
    });
  }
  if (/edici[oó]n o reto anterior/i.test(m)) {
    out.push({
      id: 'anterior',
      titulo: 'Criterio sobre obras anteriores',
      resumen: 'Cada reto semanal invita a crear una ilustración nueva para la comunidad:',
      puntos: [
        'No se aceptan dibujos ya presentados en una edición o reto anterior, salvo que el propio tema indique lo contrario.'
      ],
      consejo: 'Guarda tus obras viejas para tu portafolio y regálanos una idea fresca en el próximo reto.'
    });
  }
  if (/m[aá]s de una cuenta|m[aá]s de una participaci[oó]n/i.test(m)) {
    out.push({
      id: 'masdeuna',
      titulo: 'Criterio sobre cuentas y participaciones',
      resumen: 'Para que la galería, las finalistas y los premios sean justos:',
      puntos: [
        'Cada persona puede participar con una sola cuenta.',
        'Solo se acepta un dibujo por reto semanal.'
      ],
      consejo: 'Elige tu mejor dibujo antes de subirlo y mantén siempre tu misma cuenta.'
    });
  }
  if (/inapropiado/i.test(m)) {
    out.push({
      id: 'inapropiado',
      titulo: 'Criterio de convivencia',
      resumen: 'En el #RetoMenteMilenial participan artistas de todas las edades:',
      puntos: [
        'Todo dibujo publicado debe ser apto para todo público y mantener el respeto dentro de la comunidad.'
      ],
      consejo: 'Revisa las normas de la comunidad en las bases antes de subir tu próximo dibujo.'
    });
  }
  if (!out.length) {
    out.push({
      id: 'general',
      titulo: 'Criterios de originalidad y del reto',
      resumen: 'Para cuidar un espacio justo para todos, los Guardianes verifican:',
      puntos: [
        'Que la obra sea 100 % original y hecha por ti (sin fan art, plagio, calco ni IA).',
        'Que corresponda al tema indicado esa semana y sea apta para todo público.'
      ],
      consejo: 'Puedes ver todos los ejemplos en las bases y en las preguntas frecuentes.'
    });
  }
  return out;
}

function retiroPasoGuia_(ids, tema) {
  const tiene = id => ids.indexOf(id) >= 0;
  if (tiene('fanart') && tiene('tema')) {
    return {
      pregunta: '¿Tu dibujo es un personaje 100 % inventado por ti (sin personajes de series, anime, juegos ni películas) y además fue hecho para el tema de esa semana?',
      opOk: 'Tiene un personaje conocido o no era del tema',
      opApelar: 'Sí, es 100 % original mío y sí cumple el tema',
      resuelto: '¡Súper claro! En el #RetoMenteMilenial cuidamos que cada galería sea 100 % original y siga el tema de la semana, para que todos compitan en igualdad de condiciones.'
    };
  }
  if (tiene('fanart')) {
    return {
      pregunta: '¿El personaje, criatura o universo de tu dibujo fue inventado 100 % por ti?',
      opOk: 'Es de un anime, serie, película, juego u otro artista',
      opApelar: 'Sí, es un personaje 100 % original mío',
      resuelto: '¡Gracias por revisarlo! Aunque cambies el estilo, los personajes o elementos reconocibles de otras obras cuentan como fan art. Nos encantará ver tus personajes originales (OC) en el próximo reto.'
    };
  }
  if (tiene('ia') || tiene('calco')) {
    return {
      pregunta: '¿Tienes pruebas de tu proceso para mostrar (archivo con capas, timelapse o 2–3 fotos del avance)?',
      opOk: 'No tengo pruebas del proceso',
      opApelar: 'Sí, tengo mis pruebas listas',
      resuelto: 'Los Guardianes necesitan ver el proceso para poder reconsiderar un caso de originalidad. Para tus próximos dibujos, activa el timelapse o guarda 2–3 fotos del boceto y el avance.',
      pistaForm: 'Explica brevemente tu caso y ten tus pruebas listas (capas, timelapse o fotos del avance) por si los Guardianes te las piden.'
    };
  }
  if (tiene('tema')) {
    return {
      pregunta: tema ? `¿Tu dibujo fue hecho específicamente para el tema «${tema}»?` : '¿Tu dibujo fue hecho específicamente para el tema de esa semana?',
      opOk: 'Subí otro dibujo o la Chispa del día',
      opApelar: 'Sí, sí corresponde al tema',
      resuelto: '¡Tranquilo, suele pasar! La Chispa del día es solo práctica rápida, mientras que el reto semanal tiene su propio tema. Revisa el título en Hoy antes de subir tu próximo dibujo.'
    };
  }
  if (tiene('anterior')) {
    return {
      pregunta: '¿Este dibujo es una obra nueva que nunca habías publicado en un reto anterior?',
      opOk: 'Ya lo había subido en un reto anterior',
      opApelar: 'No, es un dibujo nuevo',
      resuelto: 'Cada reto busca que crees algo nuevo esa semana (salvo cuando el tema indique lo contrario). ¡Te esperamos con una idea fresca en el próximo reto!'
    };
  }
  if (tiene('masdeuna')) {
    return {
      pregunta: '¿Solo participaste con una cuenta y un solo dibujo en esa semana?',
      opOk: 'Subí más de un dibujo o usé otra cuenta',
      opApelar: 'Sí, solo tengo una cuenta y un dibujo',
      resuelto: 'Para que el reto sea justo para toda la comunidad, cada persona participa con una sola cuenta y un solo dibujo por semana.'
    };
  }
  return null;
}

/* 31 dic 2026: ventana guiada de aviso de dibujo retirado + criterios FAQ + filtro previo + apelación de 7 días (0 correos). */
function ventanaRetiro(ret, soloVer) {
  if (!ret) return;
  const guiaId = E.guia === 'tradi' ? 'tradi' : 'digi';
  const guiaNom = guiaId === 'tradi' ? 'Tradi' : 'Digi';
  const nom = nombreCorto();
  const esCal = retiroEsCal_(ret);
  const tema = retiroTema_(ret, esCal);
  const maxFaltas = Number(ret.maxFaltas) || 3;
  const faltas = esCal ? 0 : (Number(ret.faltas) > 0 ? Number(ret.faltas) : 0);
  const enLimite = !esCal && faltas >= maxFaltas;
  const esMasDeUna = /más de una cuenta/i.test(String(ret.motivo || ''));
  const criterios = retiroCriterios_(ret.motivo, tema);
  const pasoGuia = retiroPasoGuia_(criterios.map(c => c.id), tema);
  const dec = ret.decision || (/^(?:revisada\s*·\s*)?(aceptad|anulad|restaurad|aprob)/i.test(String(ret.estadoRev || '')) ? 'aceptada' : /^(?:revisada\s*·\s*)?(mantenid|rechazad|confirmad)/i.test(String(ret.estadoRev || '')) ? 'mantenida' : '');
  const notaRev = String(ret.notaRev || '').trim() || (String(ret.estadoRev || '').indexOf('·') >= 0 ? String(ret.estadoRev).slice(String(ret.estadoRev).indexOf('·') + 1).trim() : '');
  const marcarLocalDec = visto => {
    ret.visto = ret.visto || visto;
    if (E.novedades && Array.isArray(E.novedades.retiros) && visto) {
      E.novedades.retiros = E.novedades.retiros.filter(x => Number(x.fila) !== Number(ret.fila));
    }
    if (E.semana && E.semana.retirado && Number(E.semana.retirado.fila) === Number(ret.fila)) {
      if (dec === 'aceptada') E.semana.retirado = null;
      else if (visto) E.semana.retirado.visto = true;
      guardar('semana', E.semana);
    }
  };

  if (dec === 'aceptada') {
    const a = E.hoy && E.hoy.actual;
    const semNum = String((ret && ret.semana) || '').replace(/^calentamiento\s+/i, '').trim();
    const mismaTemp = a ? (esCal ? a.temporada === 'Calentamiento' : a.temporada !== 'Calentamiento') : false;
    const mismaSemAbierta = !!(a && mismaTemp && String(a.semana) === semNum && !yaSubio() && !bloqueado());
    const titOk = nom ? `¡${nom}, aprobaron tu revisión!` : '¡Aprobaron tu revisión!';
    const estOk = mismaSemAbierta
      ? 'Tu espacio de esta semana vuelve a estar habilitado. Toca el botón de abajo para subir tu dibujo.'
      : esCal
        ? 'No queda ninguna advertencia registrada en este reto de calentamiento. ¡Gracias por tu paciencia!'
        : 'Tu falta fue eliminada del conteo de esta edición. ¡Gracias por tu paciencia y sigue creando!';
    ventana(`
      <div class="ret-pills">
        <span class="pill">${esc(ret.etiqueta || ('Semana ' + ret.semana))}</span>
        <span class="ret-falta-pill aprobada">✅ Revisión aprobada · Sin falta</span>
      </div>
      <div class="ret-guia-hero">
        <img class="ret-guia-img" src="${imgGuia(guiaId)}" alt="${guiaNom}" width="96" height="92">
        <div class="ret-guia-burbuja">
          <span class="ret-guia-tag">${guiaNom} tiene buenas noticias</span>
          <h2 id="v-h" tabindex="-1">${esc(sinViuda(titOk))}</h2>
          <p class="ret-mision">${sinViuda('Los Guardianes del arte revisaron tu caso y confirmaron que todo está bien. ' + (esCal ? 'La advertencia fue retirada' : 'Tu falta fue retirada') + (mismaSemAbierta ? ' y ya puedes volver a subir tu dibujo de esta semana.' : '.'))}</p>
        </div>
      </div>
      ${notaRev ? `<div class="ret-motivo"><p><b>Respuesta de los Guardianes:</b> ${esc(notaRev)}</p></div>` : ''}
      <div class="ret-estado-box aviso"><p>${sinViuda(estOk)}</p></div>
      ${mismaSemAbierta ? `<button type="button" class="btn amarillo" id="ret-subir-ahora">SUBIR MI DIBUJO AHORA</button>
      <button type="button" class="btn blanco chico" id="ret-ok">ENTENDIDO</button>` : `<button type="button" class="btn amarillo" id="ret-ok">¡GENIAL, ENTENDIDO!</button>`}`, (velo, cerrar) => {
      const win = velo.querySelector('.ventana');
      if (win) win.classList.add('larga', 'ret-modal');
      const cerrarOk = async (btn, irSubir) => {
        const orig = btn.textContent;
        if (!(soloVer && ret.visto)) {
          btn.disabled = true; btn.textContent = 'Guardando…';
          const r = await api('retiro_visto', { sesion: E.sesion, fila: ret.fila });
          if (!r.ok && r.error !== 'accion') { btn.disabled = false; btn.textContent = orig; return aviso(textoError(r.error)); }
        }
        marcarLocalDec(true);
        if (mismaSemAbierta && E.semana && E.semana.retirado) { E.semana.retirado = null; guardar('semana', E.semana); }
        cerrar();
        if (irSubir) { ir('subir'); return; }
        if (estaEn === 'hoy' && E.hoy) dibujarHoy(E.hoy);
        const rest = E.novedades && E.novedades.retiros && E.novedades.retiros.length ? E.novedades.retiros[0] : null;
        if (rest && estaEn === 'hoy' && !hayVentana()) setTimeout(() => ventanaRetiro(rest), 200);
      };
      const bSubir = velo.querySelector('#ret-subir-ahora');
      if (bSubir) bSubir.addEventListener('click', ev => cerrarOk(ev.currentTarget, true));
      velo.querySelector('#ret-ok').addEventListener('click', ev => cerrarOk(ev.currentTarget, false));
    }, true);
    return;
  }

  if (dec === 'mantenida') {
    const estNo = esCal
      ? 'Como es reto de calentamiento, es solo una advertencia: no suma faltas y en la edición oficial empiezas en 0. ¡Te espero en el próximo reto!'
      : enLimite
        ? `Con este retiro llegaste a ${faltas} de ${maxFaltas} faltas en esta edición. En la próxima edición empiezas de cero.`
        : `Este dibujo no cuenta para la galería de esta semana, pero puedes seguir dibujando desde el próximo reto mientras no llegues a ${maxFaltas} faltas en esta edición.`;
    ventana(`
      <div class="ret-pills">
        <span class="pill">${esc(ret.etiqueta || ('Semana ' + ret.semana))}</span>
        <span class="ret-falta-pill limite">Revisión cerrada · Retiro mantenido</span>
      </div>
      <div class="ret-guia-hero">
        <img class="ret-guia-img" src="${imgGuia(guiaId)}" alt="${guiaNom}" width="96" height="92">
        <div class="ret-guia-burbuja">
          <span class="ret-guia-tag">${guiaNom} te trae la respuesta</span>
          <h2 id="v-h" tabindex="-1">${sinViuda('Los Guardianes revisaron tu caso')}</h2>
          <p class="ret-mision">${sinViuda('Revisaron tu solicitud y decidieron mantener el retiro de este dibujo para cuidar que la galería sea 100 % original y justa para toda la comunidad.')}</p>
        </div>
      </div>
      <div class="ret-motivo">
        <p><b>Motivo:</b> ${esc(ret.motivo || 'No especificado')}</p>
        ${notaRev ? `<p><b>Respuesta de los Guardianes:</b> ${esc(notaRev)}</p>` : ''}
      </div>
      <div class="ret-estado-box${esCal ? ' aviso' : enLimite ? ' limite' : ''}"><p>${sinViuda(estNo)}</p></div>
      <button type="button" class="btn amarillo" id="ret-ok">ENTENDIDO</button>`, (velo, cerrar) => {
      const win = velo.querySelector('.ventana');
      if (win) win.classList.add('larga', 'ret-modal');
      velo.querySelector('#ret-ok').addEventListener('click', async ev => {
        const btn = ev.currentTarget, orig = btn.textContent;
        if (!(soloVer && ret.visto)) {
          btn.disabled = true; btn.textContent = 'Guardando…';
          const r = await api('retiro_visto', { sesion: E.sesion, fila: ret.fila });
          if (!r.ok && r.error !== 'accion') { btn.disabled = false; btn.textContent = orig; return aviso(textoError(r.error)); }
        }
        marcarLocalDec(true);
        cerrar();
        if (estaEn === 'hoy' && E.hoy) dibujarHoy(E.hoy);
        const rest = E.novedades && E.novedades.retiros && E.novedades.retiros.length ? E.novedades.retiros[0] : null;
        if (rest && estaEn === 'hoy' && !hayVentana()) setTimeout(() => ventanaRetiro(rest), 200);
      });
    }, true);
    return;
  }

  const saludoTit = (nom ? '¡Hola, ' + nom + '! ' : '¡Hola! ') + (esCal ? 'Te cuento por qué retiraron tu dibujo' : 'Hablemos sobre tu dibujo');
  const faltaPill = esCal
    ? '<span class="ret-falta-pill aviso">⚠️ Solo advertencia · No suma faltas</span>'
    : enLimite
      ? `<span class="ret-falta-pill limite">Falta ${faltas} de ${maxFaltas} · Límite de esta edición</span>`
      : faltas > 0
        ? `<span class="ret-falta-pill oficial">Falta ${faltas} de ${maxFaltas} en esta edición</span>`
        : `<span class="ret-falta-pill oficial">Cuenta para las ${maxFaltas} faltas de esta edición</span>`;

  const estadoTexto = esCal
    ? `Este dibujo ya no cuenta en este reto de calentamiento y esta semana no puedes subir otro. Como es calentamiento, es solo una advertencia: no suma faltas y en la edición oficial empiezas en 0. ¡Te espero con tu dibujo en el próximo reto!`
    : enLimite
      ? `Llegaste a ${faltas} de ${maxFaltas} faltas en esta edición, por lo que ya no puedes seguir participando en los retos que quedan de esta edición. En la próxima edición empiezas de cero. Si crees que hubo un error, revísalo conmigo abajo.`
      : esMasDeUna
        ? `Este dibujo ya no cuenta para las finalistas, la votación ni los premios. Recuerda que puedes seguir participando en los retos con una sola cuenta mientras no llegues a ${maxFaltas} faltas en esta edición (en la siguiente empiezas de cero).`
        : `Este dibujo no cuenta para finalistas, votación ni premios y esta semana no puedes subir otro. ¡Puedes seguir dibujando desde el próximo reto mientras no llegues a ${maxFaltas} faltas en esta edición (en la siguiente empiezas de cero)!`;

  const criteriosHtml = criterios.map((c, idx) => `
    <details class="ret-crit"${idx === 0 ? ' open' : ''}>
      <summary>${esc(c.titulo)}</summary>
      <div class="ret-crit-cuerpo">
        <p>${esc(c.resumen)}</p>
        <ul>${c.puntos.map(pt => `<li>${esc(pt)}</li>`).join('')}</ul>
        ${c.consejo ? `<div class="ret-crit-tip">${esc(c.consejo)}</div>` : ''}
      </div>
    </details>`).join('');

  const estadoHtml = ret.apelado
    ? `<span class="ret-estado-rev">✓ Revisión solicitada · ${esc(ret.estadoRev || 'Pendiente')}</span>`
    : '';

  const formPaso2Html = `
    <div class="ret-paso-box" id="ret-paso-2"${pasoGuia ? ' hidden' : ''}>
      <div class="ret-guia-mini"><img src="${caraGuia(guiaId)}" alt="" width="32" height="32"><span>Cuéntanos para revisarlo</span></div>
      ${pasoGuia && pasoGuia.pistaForm ? `<p class="ret-mision">${sinViuda(pasoGuia.pistaForm)}</p>` : ''}
      <label class="campo" for="ret-msg" style="text-align:center">Cuéntanos brevemente por qué deberíamos volver a revisarlo
        <textarea id="ret-msg" rows="3" maxlength="400" placeholder="Por ejemplo: es un personaje propio que dibujé desde cero…"></textarea>
        <span class="ayuda">No escribas tu correo, teléfono ni datos personales.</span>
      </label>
      <div class="ret-pruebas">
        <input type="file" id="ret-pruebas-inp" accept="image/*" multiple hidden>
        <button type="button" class="btn blanco chico ret-pruebas-btn" id="ret-pruebas-btn">📷 Subir pruebas (opcional)</button>
        <span class="ayuda">Opcional · hasta 3 imágenes (capas, boceto o avance). No subas cédula, rostro ni datos personales.</span>
        <div class="ret-pruebas-lista" id="ret-pruebas-lista" hidden></div>
      </div>
      <div class="error" role="alert" id="ret-err" hidden></div>
      <button type="button" class="btn turquesa chico" id="ret-ap-ok">ENVIAR SOLICITUD DE REVISIÓN</button>
      ${pasoGuia ? '<button type="button" class="enlace" id="ret-paso2-volver">← Volver</button>' : ''}
    </div>`;

  const guiaPaso1Html = pasoGuia ? `
    <div class="ret-paso-box" id="ret-paso-1">
      <div class="ret-guia-mini"><img src="${caraGuia(guiaId)}" alt="" width="32" height="32"><span>${guiaNom} te pregunta</span></div>
      <p class="ret-guia-p">${sinViuda(pasoGuia.pregunta)}</p>
      <div class="ret-guia-ops">
        <button type="button" class="ret-guia-btn alt" id="ret-opt-ok">${esc(pasoGuia.opOk)}</button>
        <button type="button" class="ret-guia-btn" id="ret-opt-apelar">${esc(pasoGuia.opApelar)}</button>
      </div>
    </div>
    <div class="ret-resuelto" id="ret-paso-resuelto" hidden>
      <img class="ret-guia-cara" src="${caraGuia(guiaId)}" alt="${guiaNom}" width="46" height="46">
      <h3>${sinViuda('¡Gracias por revisarlo conmigo! 💜')}</h3>
      <p>${sinViuda(pasoGuia.resuelto)}</p>
      <p>${sinViuda(esCal ? 'Como es calentamiento, no suma faltas y puedes seguir dibujando con normalidad.' : enLimite ? 'En la próxima edición empiezas de cero y podrás volver a participar.' : 'Puedes seguir dibujando desde el próximo reto mientras no llegues a ' + maxFaltas + ' faltas en esta edición.')}</p>
      <button type="button" class="btn amarillo chico" id="ret-ok-resuelto">¡ENTENDIDO, NOS VEMOS EN EL PRÓXIMO RETO!</button>
      <button type="button" class="enlace" id="ret-paso-volver">Elegir otra opción</button>
    </div>` : '';

  const apelarHtml = ret.puedeApelar
    ? `<button type="button" class="enlace" id="ret-ap-toggle" style="font-size:13.5px">¿Crees que fue un error? Revísalo con ${guiaNom}</button>
       <div class="ret-apelar" id="ret-ap-box" hidden>
         ${guiaPaso1Html}
         ${formPaso2Html}
       </div>`
    : '';

  const marcarLocal = (visto, apelado) => {
    ret.visto = ret.visto || visto;
    if (apelado) { ret.apelado = true; ret.puedeApelar = false; ret.estadoRev = 'Pendiente'; }
    if (E.novedades && Array.isArray(E.novedades.retiros)) {
      if (visto) E.novedades.retiros = E.novedades.retiros.filter(x => Number(x.fila) !== Number(ret.fila));
    }
    if (E.semana && E.semana.retirado && Number(E.semana.retirado.fila) === Number(ret.fila)) {
      if (visto) E.semana.retirado.visto = true;
      if (apelado) { E.semana.retirado.apelado = true; E.semana.retirado.puedeApelar = false; E.semana.retirado.estadoRev = 'Pendiente'; }
      guardar('semana', E.semana);
    }
  };

  ventana(`
    <div class="ret-pills">
      <span class="pill">${esc(ret.etiqueta || ('Semana ' + ret.semana))}</span>
      ${faltaPill}
    </div>
    <div class="ret-guia-hero">
      <img class="ret-guia-img" src="${imgGuia(guiaId)}" alt="${guiaNom}" width="96" height="92">
      <div class="ret-guia-burbuja">
        <span class="ret-guia-tag">${guiaNom} te explica</span>
        <h2 id="v-h" tabindex="-1">${esc(sinViuda(saludoTit))}</h2>
        <p class="ret-mision">${sinViuda('Soy ' + guiaNom + '. Los Guardianes del arte tuvieron que retirar este dibujo y quiero explicarte con cariño por qué, para cuidar juntos un espacio 100 % original y justo para todos los artistas.')}</p>
      </div>
    </div>
    <div class="ret-motivo">
      <p><b>Motivo:</b> ${esc(ret.motivo || 'No especificado')}</p>
      ${tema ? `<p><b>Tema del reto:</b> ${esc(tema)}</p>` : ''}
      ${ret.detalle ? `<p><b>Nota de los Guardianes:</b> ${esc(ret.detalle)}</p>` : ''}
    </div>
    <div class="ret-criterios">${criteriosHtml}</div>
    <div class="ret-links">
      <a class="enlace" href="${web('../bases.html#originalidad')}" target="_blank" rel="noopener">Ver criterios en las bases</a>
      <a class="enlace" href="${web('../preguntas-frecuentes.html#reto')}" target="_blank" rel="noopener">Preguntas frecuentes</a>
    </div>
    <div class="ret-estado-box${esCal ? ' aviso' : enLimite ? ' limite' : ''}">
      <p>${sinViuda(estadoTexto)}</p>
    </div>
    ${estadoHtml}
    ${apelarHtml}
    <button type="button" class="btn amarillo" id="ret-ok">ENTENDIDO</button>
    <p class="ret-nota-alt">${sinViuda('También puedes escribir en los próximos 7 días al DM de @mentemilenial o a retocreativofest@gmail.com.')}</p>`, (velo, cerrar) => {
    const win = velo.querySelector('.ventana');
    if (win) win.classList.add('larga', 'ret-modal');

    const RETIRO_MAX_PRUEBAS = 3;
    let pruebasAdj = [];
    const limpiarVistasPruebas = () => {
      pruebasAdj.forEach(x => { if (x && x.vista) { try { URL.revokeObjectURL(x.vista); } catch (e) {} } });
      pruebasAdj = [];
    };
    const cerrarSeguro = () => { limpiarVistasPruebas(); cerrar(); };

    const marcarVistoYCerrar = async btn => {
      const textoOrig = btn.textContent;
      if (soloVer && ret.visto) { cerrarSeguro(); return; }
      btn.disabled = true; btn.textContent = 'Guardando…';
      const r = await api('retiro_visto', { sesion: E.sesion, fila: ret.fila });
      if (!r.ok && r.error !== 'accion') {
        btn.disabled = false; btn.textContent = textoOrig;
        aviso(textoError(r.error));
        return;
      }
      marcarLocal(true, false);
      cerrarSeguro();
      if (estaEn === 'hoy' && E.hoy) dibujarHoy(E.hoy);
      const rest = E.novedades && E.novedades.retiros && E.novedades.retiros.length ? E.novedades.retiros[0] : null;
      if (rest && estaEn === 'hoy' && !hayVentana()) setTimeout(() => ventanaRetiro(rest), 200);
    };

    const toggle = velo.querySelector('#ret-ap-toggle');
    const box = velo.querySelector('#ret-ap-box');
    const paso1 = velo.querySelector('#ret-paso-1');
    const pasoResuelto = velo.querySelector('#ret-paso-resuelto');
    const paso2 = velo.querySelector('#ret-paso-2');
    const enfocarMsg = () => { const ta = box && box.querySelector('#ret-msg'); if (ta) ta.focus(); };

    if (toggle && box) {
      toggle.addEventListener('click', () => {
        const abrir = box.hidden;
        box.hidden = !abrir;
        if (abrir) {
          if (paso1) { paso1.hidden = false; if (pasoResuelto) pasoResuelto.hidden = true; if (paso2) paso2.hidden = true; }
          else enfocarMsg();
          try { box.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {}
        }
      });
    }

    const optOk = velo.querySelector('#ret-opt-ok');
    const optApelar = velo.querySelector('#ret-opt-apelar');
    const pasoVolver = velo.querySelector('#ret-paso-volver');
    const paso2Volver = velo.querySelector('#ret-paso2-volver');
    const okResuelto = velo.querySelector('#ret-ok-resuelto');

    if (optOk && paso1 && pasoResuelto) {
      optOk.addEventListener('click', () => {
        paso1.hidden = true;
        pasoResuelto.hidden = false;
        if (paso2) paso2.hidden = true;
        try { pasoResuelto.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {}
      });
    }
    if (optApelar && paso1 && paso2) {
      optApelar.addEventListener('click', () => {
        paso1.hidden = true;
        if (pasoResuelto) pasoResuelto.hidden = true;
        paso2.hidden = false;
        enfocarMsg();
        try { paso2.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {}
      });
    }
    if (pasoVolver && paso1 && pasoResuelto) {
      pasoVolver.addEventListener('click', () => {
        pasoResuelto.hidden = true;
        if (paso2) paso2.hidden = true;
        paso1.hidden = false;
      });
    }
    if (paso2Volver && paso1 && paso2) {
      paso2Volver.addEventListener('click', () => {
        paso2.hidden = true;
        if (pasoResuelto) pasoResuelto.hidden = true;
        paso1.hidden = false;
      });
    }
    if (okResuelto) okResuelto.addEventListener('click', ev => marcarVistoYCerrar(ev.currentTarget));

    const pruebasBtn = velo.querySelector('#ret-pruebas-btn');
    const pruebasInp = velo.querySelector('#ret-pruebas-inp');
    const pruebasLista = velo.querySelector('#ret-pruebas-lista');
    const errEl = velo.querySelector('#ret-err');
    const pintarPruebas = () => {
      if (!pruebasLista || !pruebasBtn) return;
      pruebasLista.hidden = !pruebasAdj.length;
      pruebasLista.innerHTML = pruebasAdj.map((x, i) =>
        `<div class="ret-prueba-item"><img src="${x.vista}" alt="Prueba ${i + 1}"><button type="button" class="ret-prueba-x" data-quitar="${i}" aria-label="Quitar prueba ${i + 1}">×</button></div>`
      ).join('');
      pruebasLista.querySelectorAll('[data-quitar]').forEach(qb => qb.addEventListener('click', () => {
        const idx = Number(qb.dataset.quitar);
        const [quit] = pruebasAdj.splice(idx, 1);
        if (quit && quit.vista) { try { URL.revokeObjectURL(quit.vista); } catch (e) {} }
        pintarPruebas();
      }));
      if (pruebasAdj.length === 0) {
        pruebasBtn.textContent = '📷 Subir pruebas (opcional)';
        pruebasBtn.disabled = false;
      } else if (pruebasAdj.length < RETIRO_MAX_PRUEBAS) {
        pruebasBtn.textContent = '📷 Agregar otra prueba (' + pruebasAdj.length + '/' + RETIRO_MAX_PRUEBAS + ')';
        pruebasBtn.disabled = false;
      } else {
        pruebasBtn.textContent = '✓ ' + RETIRO_MAX_PRUEBAS + ' de ' + RETIRO_MAX_PRUEBAS + ' pruebas listas';
        pruebasBtn.disabled = true;
      }
    };
    if (pruebasBtn && pruebasInp) {
      pruebasBtn.addEventListener('click', () => { if (!pruebasBtn.disabled) pruebasInp.click(); });
      pruebasInp.addEventListener('change', async () => {
        const files = Array.from(pruebasInp.files || []);
        pruebasInp.value = '';
        if (!files.length) return;
        const cupo = RETIRO_MAX_PRUEBAS - pruebasAdj.length;
        const elegidos = files.slice(0, cupo);
        if (!elegidos.length) return;
        pruebasBtn.disabled = true;
        pruebasBtn.textContent = 'Preparando imagen…';
        let huboError = false;
        for (let i = 0; i < elegidos.length; i++) {
          try {
            const comp = await comprimir(elegidos[i], 1000);
            pruebasAdj.push(comp);
          } catch (e) {
            huboError = true;
          }
        }
        if (errEl) {
          if (huboError) { errEl.textContent = ERRORES.imagen || 'Una de las imágenes no se pudo cargar. Prueba con JPG o PNG.'; errEl.hidden = false; }
          else errEl.hidden = true;
        }
        pintarPruebas();
      });
    }

    const apBtn = velo.querySelector('#ret-ap-ok');
    if (apBtn) {
      apBtn.addEventListener('click', async () => {
        const err = velo.querySelector('#ret-err');
        const msgEl = velo.querySelector('#ret-msg');
        const mensaje = msgEl ? msgEl.value.trim() : '';
        if (mensaje.length < 5) { err.textContent = ERRORES.apelacion_corta; err.hidden = false; return; }
        err.hidden = true;
        const tienePruebas = pruebasAdj.length > 0;
        apBtn.disabled = true; apBtn.textContent = tienePruebas ? 'Subiendo pruebas…' : 'Enviando…';
        const payload = { sesion: E.sesion, fila: ret.fila, mensaje };
        if (tienePruebas) payload.pruebas = pruebasAdj.map(x => x.base64);
        const r = await api('retiro_apelar', payload);
        if (!r.ok) {
          apBtn.disabled = false; apBtn.textContent = 'ENVIAR SOLICITUD DE REVISIÓN';
          err.textContent = textoError(r.error); err.hidden = false;
          return;
        }
        marcarLocal(true, true);
        cerrarSeguro();
        aviso(tienePruebas ? 'Solicitud enviada con tus pruebas. Los Guardianes del arte la revisarán.' : 'Solicitud enviada. Los Guardianes del arte la revisarán.');
        if (estaEn === 'hoy' && E.hoy) dibujarHoy(E.hoy);
      });
    }

    velo.querySelector('#ret-ok').addEventListener('click', ev => marcarVistoYCerrar(ev.currentTarget));
  }, true);
}

/* ---------- Votación (lunes 9:00 p. m. a martes 9:00 p. m.) ---------- */
const nombreFin = f => esc(String(f.titulo || '').split(' · ')[0] || f.usuario);
function burbujaVoto(nom, v) {
  const hola = '¡Hola' + (nom ? ', ' + nom : '') + '! ', d = E.votacion && E.votacion.semana === v.semana ? E.votacion : null;
  if (v.estado === 'pronto') return hola + `🗳️ El reto ya cerró. Las <b>5 finalistas</b> salen a las <b>${hora(v.abre)}</b>.`;
  if (d && d.miVoto) return hola + '💜 ¡Gracias por votar! El podio sale el <b>' + DIAS[new Date(v.cierra).getDay()] + ' a las ' + hora(v.cierra) + '</b>.';
  if (d && !d.puede) return hola + `🗳️ Ya salieron las <b>5 finalistas</b> de la semana ${v.semana}. Mira cómo va la votación.`;
  return hola + `🗳️ Ya salieron las <b>5 finalistas</b> de la semana ${v.semana}. ¡Elige tu favorita!`;
}
function minisVoto(v) {
  const d = E.votacion && E.votacion.semana === v.semana && E.votacion.finalistas;
  return d && d.length ? `<div class="minis">${d.map(f => `<img src="${esc(f.img)}" alt="" loading="lazy">`).join('')}</div>` : '';
}
function tarjetaVoto(v) {
  if (!v) return '';
  const pill = `<span class="pill">${v.prueba ? 'PRUEBA · ' : ''}Votación · semana ${v.semana}</span>`;
  if (v.estado === 'pronto') return `<section class="vota">${pill}<h2>Las finalistas salen a las ${hora(v.abre)}</h2><p>Las 5 con más «Me gusta» pasan a la final. Luego deciden los participantes.</p></section>`;
  if (v.estado === 'abierta') return `<section class="vota">${pill}<h2>¿Cuál merece el 1.er lugar?</h2>
    <p>Las 5 con más «Me gusta» pasaron a la final. Ahora deciden los participantes.</p>
    ${minisVoto(v)}
    <div class="tiempo"><span>Cierra en ${cuantoFalta(v.cierra)}</span></div>
    <button type="button" class="btn amarillo" data-ir="votar">${E.votacion && E.votacion.semana === v.semana && (E.votacion.miVoto || !E.votacion.puede) ? 'VER LA VOTACIÓN' : 'VOTAR AHORA'}</button></section>`;
  return `<section class="prox"><span class="ico">🏆</span><div style="flex:1;min-width:0"><h3>¡Ya salió el podio!</h3><span>Semana&nbsp;${v.semana}: mira quién ganó.</span></div><button type="button" class="btn turquesa chico mini" data-ir="votar">Ver</button></section>`;
}

async function vistaVotar() {
  dibujarVotar(E.votacion);
  const r = await api('votacion', { sesion: E.sesion });
  if (r.ok) { E.votacion = r; if (estaEn === 'votar') dibujarVotar(r); }
  else if (r.error === 'sesion') cerrarSesion(true);
  else if (estaEn === 'votar') dibujarVotar(E.votacion, textoError(r.error));
}

function dibujarVotar(v, error) {
  let cuerpo = error ? `<div class="error" role="alert">${esc(error)}</div>` : '';
  const listaVer = [];
  if (!v) cuerpo += error ? '' : '<div class="cargando" role="status"><span class="spin" aria-hidden="true"></span>Buscando la votación…</div>';
  else if (v.estado === 'nada') cuerpo += '<div class="caja agua"><strong class="t">No hay ninguna votación abierta</strong>La votación abre los lunes a las 9:00 p. m., cuando cierra el reto, y dura 24 horas.</div>';
  else if (v.estado === 'pronto') cuerpo += `<div class="caja agua"><strong class="t">Semana ${v.semana}</strong>Las finalistas salen el ${fecha(v.abre)} a las ${hora(v.abre)}.</div>`;
  else {
    const abierta = v.estado === 'abierta', fins = v.finalistas || [];
    const elegido = fins.find(f => f.id === v.miVoto);
    const norm = s => String(s || '').trim().toLowerCase().replace(/^@+/, '');
    const mismoDibujo = (a, b) => {
      if (!a || !b) return false;
      if (a.id && b.id) return String(a.id) === String(b.id);
      if (a.img && b.img) return String(a.img) === String(b.img);
      const ta = norm(a.titulo), tb = norm(b.titulo);
      if (ta && tb) return ta === tb;
      const ua = norm(a.usuario), ub = norm(b.usuario);
      return !!(ua && ub && ua === ub);
    };
    const enriquecer = item => {
      const f = fins.find(x => mismoDibujo(item, x)) || null;
      return Object.assign({}, f || {}, item, {
        id: item.id || (f ? f.id : ''),
        img: item.img || (f ? f.img : ''),
        usuario: item.usuario || (f ? f.usuario : ''),
        tecnica: item.tecnica || (f ? f.tecnica : ''),
        meGusta: item.meGusta != null ? item.meGusta : (f ? f.meGusta : undefined),
        mio: item.mio != null ? item.mio : (f ? f.mio : false)
      });
    };
    const renderCard = (f, opts) => {
      opts = opts || {};
      const idx = listaVer.length;
      listaVer.push(f);
      const esMio = !!f.mio, esMiVoto = !!(f.id && f.id === v.miVoto);
      const puedeVotar = abierta && v.puede && !v.miVoto && !esMio;
      const etiqueta = esMio ? '<span class="votar ok">Tu dibujo</span>' : esMiVoto ? '<span class="votar ok">✓ Tu voto</span>' : puedeVotar ? `<button type="button" class="votar" data-votar="${esc(f.id)}">VOTAR</button>` : '';
      const titBase = String(f.titulo || '').split(' · ')[0].trim();
      const mostrarUsr = !!(f.usuario && (!titBase || !titBase.startsWith('@')));
      const meta = [mostrarUsr ? '@' + esc(f.usuario) : '', f.tecnica ? esc(f.tecnica) : ''].filter(Boolean).join(' · ');
      const extraLine = opts.extra != null ? opts.extra : (f.meGusta != null ? `❤️ ${f.meGusta} «Me gusta» en el Padlet` : '');
      const extraBadge = opts.extraBadge ? `<span class="rel-badge">${opts.extraBadge}</span>` : '';
      const badgeCls = opts.badgeCls ? ` class="${opts.badgeCls}"` : '';
      const cardCls = ['fin', opts.cardCls || '', esMiVoto ? 'elegido' : ''].filter(Boolean).join(' ');
      return `<div class="${cardCls}"><button type="button" class="art" data-ver="${idx}" aria-label="Ver grande el dibujo de ${nombreFin(f)}"><img src="${esc(f.img)}" alt="" loading="lazy"><b${badgeCls}>${opts.badge}</b>${extraBadge}</button>
        <div class="pie"><div><strong>${nombreFin(f)}</strong>${meta ? `<small>${meta}</small>` : ''}${extraLine ? `<small class="mg-padlet">${extraLine}</small>` : ''}</div>${etiqueta}</div></div>`;
    };
    if (v.prueba) cuerpo += '<div class="prueba">VOTACIÓN DE PRUEBA</div>';
    if (abierta) {
      cuerpo += `<div class="caja agua"><strong class="t">Semana ${v.semana} · cierra el ${fecha(v.cierra)} a las ${hora(v.cierra)}</strong>Toca un dibujo para verlo grande. Tienes <b>un solo voto</b> y no se puede cambiar.${v.total ? ` Van <b>${v.total}</b> ${v.total === 1 ? 'voto' : 'votos'} en total.` : ''} Los votos de cada dibujo no se muestran: al cierre solo se publican los del podio. Si hay empate, gana quien tenga más «Me gusta» y, si siguen empatados, quien subió primero.</div>`;
      if (elegido) cuerpo += `<div class="caja crema" style="text-align:center">✓ Votaste por <b>${nombreFin(elegido)}</b>. El podio sale el ${fecha(v.cierra)} a las ${hora(v.cierra)}</div>`;
      else if (!v.puede) cuerpo += '<div class="caja rosa"><strong class="t">Para votar, participa primero</strong>Votan quienes ya subieron al menos un dibujo esta temporada. Sube tu dibujo de esta semana y la próxima votación es tuya.</div>';
      cuerpo += fins.map((f, i) => renderCard(f, { badge: `Finalista ${i + 1}` })).join('') || '<div class="caja crema">Todavía no hay finalistas. Si la votación ya abrió, intenta en unos minutos.</div>';
    } else {
      const medalla = n => n === 1 ? '🔴 1.º' : '🔵 ' + n + '.º';
      const podioOrden = (v.podio || []).slice().sort((a, b) => Number(a.puesto) - Number(b.puesto));
      cuerpo += `<section class="cat-app podio"><h2>🏆 Podio de la semana ${v.semana}</h2><p>${v.votantes ? 'Votaron ' + v.votantes + (v.votantes === 1 ? ' persona.' : ' personas.') : 'Nadie votó: decidieron los «Me gusta».'}</p><ol>
        ${podioOrden.map(p => `<li class="${Number(p.puesto) === 1 ? 'gana' : ''}"><span><b>${medalla(Number(p.puesto))} · ${esc(String(p.titulo).split(' · ')[0])}</b><small>${esc(p.titulo)} · ${p.votos} ${p.votos === 1 ? 'voto' : 'votos'}</small></span><em>${Number(p.puesto) === 1 ? '+3 puntos' : '+1 punto'}</em></li>`).join('')}
        ${v.relampago ? `<li class="relampago"><span><b>⚡ Relámpago · ${esc(String(v.relampago.titulo).split(' · ')[0])}</b><small>${esc(v.relampago.titulo)} · primera en publicar esta semana</small></span></li>` : ''}</ol></section>
        <div class="caja agua">Los puntos ya cuentan para el ranking. El anuncio completo es en el stream del miércoles.</div>`;
      if (podioOrden.length) {
        const usados = [];
        let relEnPodio = false;
        const tarjetas = [];
        const relDatos = v.relampago ? enriquecer(v.relampago) : null;
        podioOrden.forEach(p => {
          const n = Number(p.puesto);
          const datos = enriquecer(p);
          if (!datos.img) return;
          usados.push(datos);
          const esRel = !!(relDatos && mismoDibujo(datos, relDatos));
          if (esRel) relEnPodio = true;
          const badge = n === 1 ? '🔴 1.er lugar' : n === 2 ? '🔵 2.º lugar' : n === 3 ? '🔵 3.er lugar' : `🔵 ${n}.º lugar`;
          const extra = [
            p.votos !== '' && p.votos != null ? `🗳️ ${p.votos} ${p.votos === 1 ? 'voto' : 'votos'}` : '',
            datos.meGusta != null ? `❤️ ${datos.meGusta} «Me gusta» en el Padlet` : ''
          ].filter(Boolean).join(' · ');
          tarjetas.push(renderCard(datos, {
            badge,
            badgeCls: n === 1 ? 'p1' : n === 2 ? 'p2' : 'p3',
            cardCls: n === 1 ? 'podio-1' : '',
            extraBadge: esRel ? '⚡ Relámpago' : '',
            extra
          }));
        });
        if (relDatos && !relEnPodio && relDatos.img) {
          usados.push(relDatos);
          const extraRel = '⚡ Primera publicación de la semana' + (relDatos.meGusta != null ? ` · ❤️ ${relDatos.meGusta} «Me gusta» en el Padlet` : '');
          tarjetas.push(renderCard(relDatos, {
            badge: '⚡ Relámpago creativo',
            badgeCls: 'rel',
            cardCls: 'relampago-card',
            extra: extraRel
          }));
        }
        const resto = fins.filter(f => !usados.some(u => mismoDibujo(f, u)));
        if (resto.length) {
          tarjetas.push('<div class="podio-sep">Otras finalistas</div>');
          resto.forEach(f => tarjetas.push(renderCard(f, { badge: 'Finalista' })));
        }
        cuerpo += tarjetas.join('') || '<div class="caja crema">Todavía no hay finalistas. Si la votación ya abrió, intenta en unos minutos.</div>';
      } else {
        cuerpo += fins.map((f, i) => renderCard(f, { badge: `Finalista ${i + 1}` })).join('') || '<div class="caja crema">Todavía no hay finalistas. Si la votación ya abrió, intenta en unos minutos.</div>';
      }
    }
  }
  conNav('hoy', cabecera('Votación') + `<main class="cont con-nav">${cuerpo}</main>`, root => {
    if (!v || !listaVer.length) return;
    root.querySelectorAll('[data-ver]').forEach(b => b.addEventListener('click', () => {
      const f = listaVer[Number(b.dataset.ver)];
      if (!f) return;
      ventana(`<h2 id="v-h" tabindex="-1" style="margin:0;font-family:var(--display)">${nombreFin(f)}</h2><img class="grande" src="${esc(f.img)}" alt="Dibujo de ${nombreFin(f)}">${f.mio || !f.id ? '' : '<button type="button" class="enlace" id="reportar" style="font-size:13px">🚩 Reportar este dibujo</button>'}`,
        (velo, cerrar) => { const r = velo.querySelector('#reportar'); if (r) r.addEventListener('click', () => { cerrar(); ventanaReportar(f); }); });
    }));
    root.querySelectorAll('[data-votar]').forEach(b => b.addEventListener('click', () => {
      const f = (v.finalistas || []).find(x => x.id === b.dataset.votar);
      if (!f) return;
      ventana(`<h2 id="v-h" tabindex="-1" style="margin:0;font-family:var(--display)">¿Votar por ${nombreFin(f)}?</h2>
        <img class="grande chica" src="${esc(f.img)}" alt="">
        <p style="margin:0;font-size:14px">Tu voto es secreto: nadie del público ve por quién votaste. No se puede cambiar.</p>
        <button type="button" class="btn amarillo" id="si">SÍ, VOTAR</button>`, (velo, cerrar) => {
        velo.querySelector('#si').addEventListener('click', async ev => {
          ev.currentTarget.disabled = true; ev.currentTarget.textContent = 'Votando…';
          const r = await api('votar', { sesion: E.sesion, post: f.id });
          cerrar();
          if (!r.ok) { aviso(textoError(r.error)); return vistaVotar(); }
          aviso('🗳️ ¡Voto registrado! Gracias por votar.');
          E.votacion.miVoto = r.miVoto; vistaVotar();
        });
      });
    }));
  });
}

function ventana(html, alPintar, sinCerrar) {
  const velo = document.createElement('div');
  velo.className = 'velo';
  velo.innerHTML = `<div class="ventana" role="dialog" aria-modal="true" aria-labelledby="v-h">${html}${sinCerrar ? '' : '<button type="button" class="enlace" data-cerrar>Cerrar</button>'}</div>`;
  const cerrar = () => velo.remove();
  velo.addEventListener('click', e => { if (e.target === velo || e.target.hasAttribute('data-cerrar')) cerrar(); });
  document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { cerrar(); document.removeEventListener('keydown', k); } });
  document.body.appendChild(velo);
  velo.querySelector('h2').focus();
  if (alPintar) alPintar(velo, cerrar);
}

/* ---------- reportar un dibujo de la votación ----------
   Llega a la organización y lo revisan los Guardianes del arte. Nadie más sabe quién reportó. */
const MOTIVOS_REPORTE = [['Copia o plagio', 'Es copia, calco o fan art de otro artista o de otra publicación'], ['Hecho con IA', 'Lo generó una inteligencia artificial'], ['Contenido inapropiado', 'Violento, sexual, ofensivo o que no es para todo público'], ['Otro', 'Otra razón: cuéntanos abajo']];
function ventanaReportar(f) {
  let motivo = '';
  ventana(`<h2 id="v-h" tabindex="-1" style="margin:0;font-family:var(--display)">Reportar el dibujo de ${nombreFin(f)}</h2>
    <p style="margin:0;font-size:14px">Los Guardianes del arte lo revisan. Nadie más sabe que fuiste tú.</p>
    <div class="motivos" role="radiogroup" aria-label="Motivo">${MOTIVOS_REPORTE.map(m => `<button type="button" class="opcion" role="radio" aria-checked="false" aria-pressed="false" data-m="${esc(m[0])}" style="text-align:left;display:flex;flex-direction:column;gap:2px;padding:10px 12px"><b>${esc(m[0])}</b><small style="font-weight:600">${esc(m[1])}</small></button>`).join('')}</div>
    <label class="campo" for="rep-det">Detalle <span class="ayuda">(opcional)</span><textarea id="rep-det" maxlength="300" rows="3" placeholder="Por ejemplo, el enlace del dibujo original" style="border:3px solid var(--ink);border-radius:12px;padding:10px 12px;font:600 15px var(--texto);width:100%"></textarea></label>
    <div class="error" role="alert" id="rep-err" hidden></div>
    <button type="button" class="btn" id="rep-ok">ENVIAR REPORTE</button>`, (velo, cerrar) => {
    velo.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => {
      motivo = b.dataset.m;
      velo.querySelectorAll('[data-m]').forEach(x => { const on = x === b; x.setAttribute('aria-pressed', on); x.setAttribute('aria-checked', on); });
    }));
    velo.querySelector('#rep-ok').addEventListener('click', async ev => {
      const err = velo.querySelector('#rep-err');
      if (!motivo) { err.textContent = ERRORES.reporte; err.hidden = false; return; }
      ev.currentTarget.disabled = true; ev.currentTarget.textContent = 'Enviando…';
      const r = await api('reportar', { sesion: E.sesion, post: f.id, motivo, detalle: velo.querySelector('#rep-det').value.trim() });
      if (!r.ok) { err.textContent = textoError(r.error); err.hidden = false; ev.currentTarget.disabled = false; ev.currentTarget.textContent = 'ENVIAR REPORTE'; return; }
      cerrar(); aviso('🚩 Gracias. Los Guardianes del arte lo van a revisar.');
    });
  });
}

/* ---------- compartir el dibujo ---------- */
const mensajeCompartir = url => '¡Dale me gusta a mi dibujo del #RetoMenteMilenial! 💜 ' + url;
async function copiarEnlace(url) {
  const texto = mensajeCompartir(url);
  try { await navigator.clipboard.writeText(texto); aviso('¡Enlace copiado! Pégalo en WhatsApp o en tus redes'); }
  catch (e) {
    ventana(`<h2 id="v-h" tabindex="-1">Copia tu enlace</h2><p>Mantén presionado el texto y elige «Copiar».</p><textarea readonly rows="3" style="width:100%;font:inherit;font-size:15px;border:3px solid var(--ink);border-radius:12px;padding:10px">${esc(texto)}</textarea>`,
      v => { const t = v.querySelector('textarea'); t.focus(); t.select(); });
  }
}
async function compartirEnlace(url) {
  if (!navigator.share) return copiarEnlace(url);
  try { await navigator.share({ text: mensajeCompartir(url) }); } catch (e) { if (e && e.name !== 'AbortError') copiarEnlace(url); }
}
/* 7 nov 2026: tres botones con ícono, estilo RCF. El grande es «Compartir en redes»; debajo, «Copiar enlace» y «Ver en el Padlet».
   Si el teléfono no tiene el menú de compartir, el botón grande copia el enlace. */
const botonesCompartir = url => `<div class="compartir">
  <button type="button" class="btn amarillo cp-grande" data-compartir="${esc(url)}">${ICO.compartir}<span>COMPARTIR EN REDES</span></button>
  <button type="button" class="btn blanco chico cp-chico" data-copiar="${esc(url)}">${ICO.copiar}<span>Copiar enlace</span></button>
  <a class="btn blanco chico cp-chico" href="${esc(url)}" target="_blank" rel="noopener">${ICO.externo}<span>Ver en el Padlet</span></a>
</div>`;
function activarCompartir(root) {
  root.querySelectorAll('[data-copiar]').forEach(b => b.addEventListener('click', () => copiarEnlace(b.dataset.copiar)));
  root.querySelectorAll('[data-compartir]').forEach(b => b.addEventListener('click', () => compartirEnlace(b.dataset.compartir)));
}

/* ---------- subir el dibujo ---------- */
/* 7 nov 2026: en algunas tablets (Samsung) img.decode() fallaba con fotos JPG o PNG normales y salía «No pudimos leer esa foto».
   Ahora prueba tres maneras de abrir la foto, una tras otra; si ninguna sirve y es un JPG liviano, lo manda tal cual. */
const cargarImg = src => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => mal(new Error('img')); i.src = src; });
const leerDataUrl = f => new Promise((ok, mal) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result)); fr.onerror = () => mal(new Error('lector')); fr.readAsDataURL(f); });
async function abrirFoto(archivo) {
  if (window.createImageBitmap) {
    try { const b = await createImageBitmap(archivo, { imageOrientation: 'from-image' }); return { fuente: b, ancho: b.width, alto: b.height }; } catch (e) {}
    try { const b = await createImageBitmap(archivo); return { fuente: b, ancho: b.width, alto: b.height }; } catch (e) {}
  }
  const url = URL.createObjectURL(archivo);
  try { const i = await cargarImg(url); return { fuente: i, ancho: i.naturalWidth, alto: i.naturalHeight }; }
  catch (e) { const i = await cargarImg(await leerDataUrl(archivo)); return { fuente: i, ancho: i.naturalWidth, alto: i.naturalHeight }; }
  finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
}
async function comprimir(archivo, maxPx) {
  if (!archivo) throw new Error('imagen');
  const nombre = String(archivo.name || '').toLowerCase();
  if (archivo.type && !/^image\//.test(archivo.type) && !/\.(jpe?g|png|webp)$/.test(nombre)) throw new Error('imagen');
  if (archivo.size > 40 * 1024 * 1024) throw new Error('imagen');
  let foto;
  try { foto = await abrirFoto(archivo); }
  catch (e) {
    const jpg = /jpe?g/.test(archivo.type) || /\.jpe?g$/.test(nombre);
    if (jpg && archivo.size <= 3.5 * 1024 * 1024) {   // último recurso: el JPG sin tocar
      const d = await leerDataUrl(archivo);
      return { base64: d.split(',')[1], vista: URL.createObjectURL(archivo), ancho: 0, alto: 0 };
    }
    throw e;
  }
  {
    const max = Number(maxPx) || 1200, esc_ = Math.min(1, max / Math.max(foto.ancho, foto.alto));   // 11 nov: 1200 px (antes 1600) para que el Padlet cargue más rápido
    if (!foto.ancho || !foto.alto) throw new Error('imagen');
    const c = document.createElement('canvas');
    c.width = Math.round(foto.ancho * esc_); c.height = Math.round(foto.alto * esc_);
    const x = c.getContext('2d');
    x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, c.width, c.height);   // fondo blanco para PNG transparentes
    x.drawImage(foto.fuente, 0, 0, c.width, c.height);
    if (foto.fuente.close) foto.fuente.close();
    let calidad = 0.84, blob;
    do {
      blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', calidad));
      calidad -= 0.12;
    } while (blob && blob.size > 3.5 * 1024 * 1024 && calidad > 0.4);
    if (!blob) throw new Error('imagen');
    const datos = await new Promise((ok, mal) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = mal; fr.readAsDataURL(blob); });
    return { base64: String(datos).split(',')[1], vista: URL.createObjectURL(blob), ancho: c.width, alto: c.height };
  }
}

function vistaSubir(error) {
  const h = E.hoy, a = h && h.actual;
  if (!a) return ir('hoy');
  const S = E.subida, p = E.perfil || {};
  if (S.id !== semanaId(a)) { Object.keys(S).forEach(k => delete S[k]); S.id = semanaId(a); S.tecnica = leer('tecnica') || (E.guia === 'tradi' ? 'Tradicional' : ''); }
  /* 3 dic 2026: borrador guardado en el teléfono (técnica, descripción y casilla) por si el teléfono cierra la app
     mientras se elige la foto. La foto no se puede recuperar: se pide elegirla otra vez. */
  const B = leer('subidaBorrador');
  if (B && B.id === S.id && !S.vista && !S.restaurado) {
    if (B.tecnica) S.tecnica = B.tecnica;
    if (B.descripcion && !S.descripcion) S.descripcion = B.descripcion;
    if (B.temaOk) S.temaOk = true;
    if (B.propio) S.propio = true;
    if (B.eligiendo && !error) { guardar('subidaBorrador', Object.assign(B, { eligiendo: false })); error = 'Tu teléfono cerró la app mientras elegías la foto. Lo que escribiste quedó guardado: toca el recuadro y elige la foto otra vez.'; }
  }
  S.restaurado = true;   // solo se mira al primer dibujo de la pantalla después de abrir la app
  const guardarBorrador = eligiendo => guardar('subidaBorrador', { id: S.id, tecnica: S.tecnica || '', descripcion: S.descripcion || '', temaOk: !!S.temaOk, propio: !!S.propio, eligiendo: !!eligiendo });
  const titulo = (p.nombre || '').split(' ')[0] + ' · @' + (p.usuario || '');
  cargarBanner(a);
  pintar(`
    <header class="barra">
      <button type="button" class="volver" id="v" aria-label="Volver">${ICO.volver}</button>
      <div style="flex:1;min-width:0"><h1>Subir mi dibujo</h1><span class="sub">Semana ${a.semana} · ${esc(a.tema)}</span></div>
      ${caraBarra()}
    </header>
    <form class="cont" id="f" novalidate>
      ${h.prueba ? '<div class="prueba">MODO PRUEBA · se publica de verdad en el Padlet</div>' : ''}
      <div class="subir-tema"><span class="pill-mini">Tema de la semana</span><b>${esc(a.tema)}</b>${a.descripcion ? `<small>${esc(a.descripcion)}</small>` : ''}</div>
      <label class="foto ${S.vista ? 'lista' : ''}" for="archivo">
        ${S.vista ? `<img src="${S.vista}" alt="Vista previa de tu dibujo">` : `<span class="foto-ico" aria-hidden="true">📷</span><b>Toca para elegir la foto de tu dibujo</b><small>Desde tu galería o con la cámara</small>`}
        <input id="archivo" type="file" accept="image/*,.jpg,.jpeg,.png">
      </label>
      ${S.vista ? '<button type="button" class="enlace" id="cambiar" style="margin-top:-6px">Cambiar la foto</button>' : ''}
      <fieldset><legend>Tipo de técnica</legend>
        <div class="par"><button type="button" class="opcion" data-t="Tradicional" aria-pressed="${S.tecnica === 'Tradicional'}">Tradicional</button><button type="button" class="opcion" data-t="Digital" aria-pressed="${S.tecnica === 'Digital'}">Digital</button></div>
      </fieldset>
      <label class="campo" for="des">Descripción
        <textarea id="des" rows="3" maxlength="500" placeholder="Cuéntanos por qué lo dibujaste así. ¡Una buena descripción consigue más me gusta!">${esc(S.descripcion || '')}</textarea>
        <span class="ayuda" id="cnt">${(S.descripcion || '').length} / 500</span>
      </label>
      <label class="check" for="tema-ok"><input id="tema-ok" type="checkbox" ${S.temaOk ? 'checked' : ''}><span>Mi dibujo corresponde al <b>tema de esta semana</b> y es <b>una sola obra</b> (no es la Chispa del día).</span></label>
      <label class="check" for="pro"><input id="pro" type="checkbox" ${S.propio ? 'checked' : ''}><span>Es <b>100 % mío y original</b>: NO es fan art (ningún personaje de anime, serie, película o videojuego), ni copia, calco, plagio o IA.</span></label>
      <a class="nota izq" href="${web('../bases.html#originalidad')}" target="_blank" rel="noopener">¿Qué cuenta como fan art, plagio, calco o IA?</a>
      ${p.mayor === 'No' ? '<span class="nota izq">Puedes participar. Para quedar entre las finalistas, tu representante tiene que haber confirmado la autorización.</span>' : ''}
      <div class="muestra" aria-hidden="true"><i></i><span><b>${esc(titulo)}</b><small>Así saldrá el título en el Padlet</small></span></div>
      ${error ? `<div class="error" role="alert">${esc(error)}</div>` : ''}
      <button type="submit" class="btn amarillo" id="ok">PUBLICAR EN EL PADLET</button>
      <span class="nota">Cierra el ${fecha(a.cierre)}, ${hora(a.cierre)}. Una participación por semana.</span>
    </form>`, root => {
    const des = root.querySelector('#des'), temaOk = root.querySelector('#tema-ok'), pro = root.querySelector('#pro'), cnt = root.querySelector('#cnt');
    const leerCampos = () => { S.descripcion = des.value; S.temaOk = temaOk.checked; S.propio = pro.checked; guardarBorrador(false); };
    des.addEventListener('input', () => { cnt.textContent = des.value.length + ' / 500'; S.descripcion = des.value; guardarBorrador(false); });
    temaOk.addEventListener('change', () => { S.temaOk = temaOk.checked; guardarBorrador(false); });
    pro.addEventListener('change', () => { S.propio = pro.checked; guardarBorrador(false); });
    root.querySelector('#archivo').addEventListener('click', () => { S.descripcion = des.value; S.temaOk = temaOk.checked; S.propio = pro.checked; guardarBorrador(true); });
    on('#v', 'click', () => { leerCampos(); ir('hoy'); });
    on('#cambiar', 'click', () => root.querySelector('#archivo').click());
    root.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { leerCampos(); S.tecnica = b.dataset.t; guardarBorrador(false); vistaSubir(); }));
    on('#archivo', 'change', async ev => {
      leerCampos();
      const f = ev.target.files && ev.target.files[0];
      guardarBorrador(false);
      if (!f) return;
      const caja = root.querySelector('.foto'); caja.innerHTML = '<span class="spin" aria-hidden="true"></span><b>Preparando la foto…</b>';
      try { const c = await comprimir(f); S.base64 = c.base64; S.vista = c.vista; vistaSubir(); }
      catch (e) { S.base64 = S.vista = null; vistaSubir(ERRORES.imagen + (h.prueba ? ' (detalle para Claude: ' + (f.type || 'sin tipo') + ', ' + Math.round(f.size / 1024) + ' KB, ' + ((e && e.message) || e) + ')' : '')); }
    });
    on('#f', 'submit', async ev => {
      ev.preventDefault();
      leerCampos();
      const falta = !S.base64 ? 'foto' : !S.tecnica ? 'tecnica' : S.descripcion.trim().length < 3 ? 'descripcion' : !S.temaOk ? 'tema' : !S.propio ? 'propio' : '';
      if (falta) return vistaSubir(ERRORES[falta]);
      const confirmado = await new Promise(listo => ventana(`
        <h2 id="v-h" tabindex="-1">¿Así está bien?</h2>
        <p style="font-size:14px">Revísalo bien: <b>después de publicar no se puede cambiar ni subir otro dibujo esta semana</b>.</p>
        <div class="tarjeta-prev"><img src="${S.vista}" alt="Tu dibujo"><div><b>${esc(titulo)}</b><p>${esc(S.descripcion.trim())}</p><span class="tag">${esc(S.tecnica)}</span></div></div>
        <button type="button" class="btn amarillo" id="si">SÍ, PUBLICAR</button>
        <button type="button" class="btn blanco chico" data-cerrar id="no">Corregir</button>`,
        (v, cerrar) => {
          v.querySelector('#si').addEventListener('click', () => { cerrar(); listo(true); });
          v.addEventListener('click', e => { if (e.target === v || e.target.hasAttribute('data-cerrar')) listo(false); });
        }, true));
      if (!confirmado) return;
      const ok = root.querySelector('#ok'); ok.disabled = true; ok.textContent = 'Publicando… no cierres la app';
      const ban = bannerListo(a), finBanner = ban ? mostrarBanner(ban) : mostrarCarga();
      const r = await api('subir', { sesion: E.sesion, imagen: S.base64, tecnica: S.tecnica, descripcion: S.descripcion.trim(), propio: true });
      const alClub = await finBanner(r.ok);
      if (r.ok || r.error === 'ya_subiste') guardar('subidaBorrador', null);
      if (alClub === true && r.ok) { E.semana = { id: semanaId(a), subido: true, padlet: r.padlet || '' }; guardar('semana', E.semana); if (S.vista) URL.revokeObjectURL(S.vista); Object.keys(S).forEach(k => delete S[k]); return ir('club'); }
      if (r.ok || r.error === 'ya_subiste') {
        E.semana = { id: semanaId(a), subido: true, padlet: r.padlet || '' }; guardar('semana', E.semana);
        if (S.vista) URL.revokeObjectURL(S.vista);
        Object.keys(S).forEach(k => delete S[k]);
        return r.ok ? vistaCelebracion(r) : (aviso(ERRORES.ya_subiste), ir('hoy'));
      }
      if (r.error === 'sesion') return cerrarSesion(true);
      vistaSubir(textoError(r.error));
    });
  });
}

function vistaCelebracion(r, repintado) {
  pintar(`
    <div class="cont celebra">
      <img class="celebra-img" src="${imgGuia(E.guia)}" alt="" width="170" height="164">
      <h1>¡Dibujo publicado! 🎉</h1>
      <p>Ya está en el Padlet, en la sección <b>Semana&nbsp;${r.semana}</b>, con este&nbsp;título:<br><b class="titulo-padlet">${esc(r.titulo)}</b></p>
      <div class="caja agua">Manda el enlace a tus amigos para que te den «Me gusta». Los 5 dibujos con más «Me gusta» pasan a la final, y los participantes votan aquí en la app del lunes 9:00 p. m. al martes 9:00&nbsp;p.&nbsp;m.</div>
      ${botonesCompartir(r.padlet || CONFIG.padlet)}
      ${avisosHtml(true)}
      <button type="button" class="enlace" id="hoy">Volver a Hoy</button>
    </div>`, root => { activarCompartir(root); activarAvisosEn(root, () => vistaCelebracion(r, true)); on('#hoy', 'click', () => ir('hoy')); });
  /* 7 nov 2026: después de subir también sale la ventana de Estrella del reto (mismas reglas que en la Chispa:
     solo mayores, nunca miembros, nunca en la app de Google Play y máximo una vez al día). */
  if (!repintado) setTimeout(() => { if (document.querySelector('.celebra') && !document.querySelector('.velo')) mostrarPromoClub({ promoClub, irClub: () => ir('club'), titulo: '¡Qué dibujo! ¿Quieres llegar más&nbsp;lejos?' }); }, 1800);
}

async function vistaRanking() {
  dibujarRanking(E.ranking);
  const r = await api('ranking', { sesion: E.sesion });
  if (r.ok) { E.ranking = r; if (estaEn === 'ranking') dibujarRanking(r); }
  else if (r.error === 'sesion') cerrarSesion(true);
  else if (!E.ranking && estaEn === 'ranking') dibujarRanking(null, textoError(r.error));
}

/* 8 nov 2026: si la red viene sin «@» (ej. «Milkarts»), se usa tal cual como usuario. */
const rkUsuario = it => { const t = String(it.red || '').trim(), m = t.match(/@([\w.]+)/); return m ? m[1] : (/^[\w.]{3,30}$/.test(t) ? t : ''); };
/* 8 nov 2026: el círculo del ranking tiene su propia clase (antes usaba «mini», que es la de los botones y lo estiraba en óvalo).
   Todas las filas llevan círculo: el personaje si lo armó; si no, su inicial. Así nombre, usuario y puntaje quedan alineados. */
const rkPj = it => it.yo && pjListo() ? E.pj : E.pjs[pjUsuario(rkUsuario(it))];
const rkAvatar = it => { const pj = rkPj(it); return pj ? `<span class="rk-av pj" aria-hidden="true">${PJ.svg(pj)}</span>` : `<span class="rk-av" aria-hidden="true">${esc(String(it.nombre || '?').trim().charAt(0).toUpperCase() || '?')}</span>`; };
const rkRed = it => { const u = rkUsuario(it); return u ? '@' + u : String(it.red || '').trim(); };
function dibujarRanking(r, error) {
  let cuerpo;
  if (!r) cuerpo = error ? `<div class="error" role="alert">${esc(error)}</div>` : '<div class="cargando" role="status"><span class="spin" aria-hidden="true"></span>Buscando los puntajes…</div>';
  else {
    const mios = r.mios && r.mios.length
      ? `<div class="caja crema"><strong class="t">¡Estás en la tabla! 🎉</strong>${r.mios.map(m => esc(m.estado) + ' en <b>' + esc(m.categoria) + '</b> (' + esc(m.valor) + ')').join('<br>')}</div>`
      : `<div class="caja agua">Todavía no apareces entre los primeros. Cada semana que subes tu dibujo suma para la constancia, y los me gusta suman para las demás categorías.</div>`;
    cuerpo = `${r.lead ? `<p class="nota izq" style="margin:0">${esc(r.lead)}</p>` : ''}${mios}
      ${r.cats.map(c => `<section class="cat-app"><h2>${esc(c.nombre)}</h2>${c.def ? `<p>${esc(c.def)}</p>` : ''}<ol>${c.items.map(it =>
        `<li class="rk-fila${it.yo ? ' yo' : ''}${it.estado === 'Va ganando' ? ' gana' : ''}">${rkAvatar(it)}<span class="rk-txt"><b class="rk-nom"><span>${esc(it.nombre)}</span>${it.estrella ? `<img class="estrella-mini" src="img/estrella-${it.estrella}.webp" alt="Estrella del reto">` : ''}${it.yo ? '<i>(tú)</i>' : ''}</b>${rkRed(it) ? `<small>${esc(rkRed(it))}</small>` : ''}</span><em class="rk-pts">${esc(it.valor)}</em></li>`).join('')}</ol></section>`).join('')}
      ${r.legal ? `<p class="nota izq">${esc(r.legal)}</p>` : ''}
      <a class="btn blanco chico" href="${web(CONFIG.web + '/reto-semanal.html')}" target="_blank" rel="noopener">Ver la tabla completa en la web</a>`;
  }
  conNav('ranking', cabecera('Ranking') + `<main class="cont con-nav">${cuerpo}</main>`);
  if (r && r.cats) pjPedir(r.cats.flatMap(c => c.items.map(rkUsuario)).filter(Boolean), () => { if (estaEn === 'ranking') dibujarRanking(E.ranking); });
}

/* ---------- Amigos ---------- */
async function vistaAmigos(mensaje) {
  dibujarAmigos(E.amigos, mensaje);
  const r = await api('amigos', { sesion: E.sesion });
  if (r.ok) {
    E.amigos = r;
    if (E.novedades) E.novedades.solicitudes = r.solicitudes.length;
    if (estaEn === 'amigos') dibujarAmigos(r, mensaje);
    const us = ['amigos', 'solicitudes', 'enviadas', 'bloqueados'].flatMap(k => Array.isArray(r[k]) ? r[k].map(x => x.usuario) : []);
    pjPedir(us, () => { if (estaEn === 'amigos') dibujarAmigos(E.amigos, mensaje); });
  } else if (r.error === 'sesion') cerrarSesion(true);
  else if (!E.amigos && estaEn === 'amigos') dibujarAmigos(null, null, textoError(r.error));
}

function dibujarAmigos(d, mensaje, error) {
  const inicial = n => esc((n || '?').charAt(0).toUpperCase());
  let cuerpo = bloqueado() ? cajaAutorizacion() : `
    <form class="agregar" id="fa" novalidate>
      <label class="campo" for="nu">Agrega a un amigo por su usuario
        <span class="fila-ag"><input id="nu" type="text" autocapitalize="none" autocomplete="off" spellcheck="false" placeholder="@usuario" maxlength="31" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="sug"><button type="submit" class="btn amarillo chico" style="width:auto;padding:8px 16px">AGREGAR</button></span>
      </label>
      <div class="sugeridas" id="sug" role="listbox" aria-label="Personas en la app" hidden></div>
      <span class="ayuda-sug">Escribe las primeras letras y elige a tu amigo de la lista: así no se escribe&nbsp;mal.</span>
    </form>
    ${E.perfil && E.perfil.mayor === 'Sí' ? '<button type="button" class="btn turquesa chico" id="invitar">' + ICO.enlace + 'INVITAR AMIGOS CON MI ENLACE</button>' : ''}`;
  cuerpo += `
    ${mensaje ? `<div class="caja agua" role="status">${esc(mensaje)}</div>` : ''}
    ${error ? `<div class="error" role="alert">${esc(error)}</div>` : ''}`;
  if (!d) cuerpo += '<div class="cargando" role="status"><span class="spin" aria-hidden="true"></span>Buscando a tus amigos…</div>';
  else {
    if (d.solicitudes.length) cuerpo += `<h2 class="sub-t">Te quieren agregar</h2>` + d.solicitudes.map(x => `
      <div class="amigo">${pjAvatar(x.usuario, x.nombre)}<div class="info"><b>${esc(x.nombre)}</b><small>@${esc(x.usuario)}</small></div>
        <button type="button" class="btn turquesa chico mini" data-aceptar="${esc(x.usuario)}">Aceptar</button><button type="button" class="enlace mini" data-rechazar="${esc(x.usuario)}">No</button>${botonMas(x, false)}</div>`).join('');
    cuerpo += `<h2 class="sub-t">Tus amigos${d.amigos.length ? ' (' + d.amigos.length + ')' : ''}</h2>`;
    cuerpo += d.amigos.length ? d.amigos.map(x => `
      <div class="amigo">${pjAvatar(x.usuario, x.nombre)}
        <div class="info"><b>${esc(x.nombre)}</b><small>@${esc(x.usuario)}</small>
          <span class="chips"><span class="chip fuego">${ICO.fuego} ${x.rachaJuntos} ${x.rachaJuntos === 1 ? 'semana' : 'semanas'} juntos</span>${d.semanaAbierta ? `<span class="chip ${x.subio ? 'ok' : ''}">${x.subio ? '✓ Ya subió' : '⏳ Aún no sube'}</span>` : ''}</span></div>
        <button type="button" class="btn ${x.toqueHoy ? 'blanco' : 'amarillo'} chico mini" data-toque="${esc(x.usuario)}" data-nombre="${esc(x.nombre)}" ${x.toqueHoy ? 'disabled' : ''} aria-label="${x.toqueHoy ? 'Ya saludaste hoy a ' + esc(x.nombre) : 'Saludar a ' + esc(x.nombre)}" title="${x.toqueHoy ? 'Ya lo saludaste hoy' : 'Saludar'}">${ICO.mano}${x.toqueHoy ? '<span class="ok-ico" aria-hidden="true">✓</span>' : ''}</button>${botonMas(x, true)}</div>`).join('')
      : `<div class="caja">Todavía no tienes amigos en la app. Agrégalos con el nombre de usuario que usan en el reto. Cuando los dos suben su dibujo la misma semana, crece su racha juntos 🔥</div>`;
    if (d.enviadas.length) cuerpo += `<p class="nota izq">Esperando respuesta: ${d.enviadas.map(x => '@' + esc(x.usuario)).join(', ')}</p>`;
    if (d.bloqueados && d.bloqueados.length) cuerpo += `<h2 class="sub-t">Bloqueados (${d.bloqueados.length})</h2>
      <p class="nota izq">No pueden mandarte solicitudes ni saludos. No les avisamos que los bloqueaste.</p>` + d.bloqueados.map(x => `
      <div class="amigo">${pjAvatar(x.usuario, x.nombre)}<div class="info"><b>${esc(x.nombre)}</b><small>@${esc(x.usuario)}</small></div>
        <button type="button" class="btn blanco chico mini" data-desbloquear="${esc(x.usuario)}">Desbloquear</button></div>`).join('');
    cuerpo += `<p class="nota">Los saludos son stickers dentro de la app: sin chat. Uno por amigo al día.</p>`;
  }
  conNav('amigos', cabecera('Amigos') + `<main class="cont con-nav">${cuerpo}</main>`, root => {
    sugerencias(root, d);
    on('#invitar', 'click', compartirInvitacion);
    on('#fa', 'submit', async ev => {
      ev.preventDefault();
      const inp = root.querySelector('#nu'), u = inp.value.trim().replace(/^@+/, '').toLowerCase();
      if (!/^[a-z0-9._]{3,30}$/.test(u)) return dibujarAmigos(d, null, ERRORES.usuario_invalido);
      const b = root.querySelector('#fa button'); b.disabled = true;
      const r = await api('amigo_agregar', { sesion: E.sesion, usuario: u });
      if (!r.ok) return dibujarAmigos(d, null, textoError(r.error));
      vistaAmigos(r.aceptado ? '¡Ahora son amigos! 🎉' : 'Solicitud enviada a @' + u + '. Cuando la acepte, aparecerá aquí.');
    });
    root.querySelectorAll('[data-aceptar]').forEach(b => b.addEventListener('click', async () => { b.disabled = true; await api('amigo_responder', { sesion: E.sesion, usuario: b.dataset.aceptar, accionAmigo: 'aceptar' }); vistaAmigos('¡Ahora son amigos! 🎉'); }));
    root.querySelectorAll('[data-rechazar]').forEach(b => b.addEventListener('click', async () => { b.disabled = true; await api('amigo_responder', { sesion: E.sesion, usuario: b.dataset.rechazar, accionAmigo: 'rechazar' }); vistaAmigos(); }));
    root.querySelectorAll('[data-toque]').forEach(b => b.addEventListener('click', () => ventanaToque(b.dataset.toque, b.dataset.nombre)));
    root.querySelectorAll('[data-mas]').forEach(b => b.addEventListener('click', () => ventanaUsuario(b.dataset.mas, b.dataset.nombre, b.dataset.amigo === '1')));
    root.querySelectorAll('[data-desbloquear]').forEach(b => b.addEventListener('click', async () => {
      b.disabled = true;
      const r = await api('amigo_responder', { sesion: E.sesion, usuario: b.dataset.desbloquear, accionAmigo: 'desbloquear' });
      if (!r.ok) { b.disabled = false; return aviso(textoError(r.error)); }
      vistaAmigos('Desbloqueaste a @' + b.dataset.desbloquear + '. Si quieren ser amigos otra vez, uno tiene que mandar la solicitud.');
    }));
  });
}

/* ---------- enlace para invitar amigos (7 nov 2026) ----------
   Solo mayores de edad (decisión de Stefany: los menores agregan por usuario). El enlace NO los hace amigos:
   quien lo abre ve una ventana y decide si manda la solicitud; la otra persona igual tiene que aceptarla. */
const enlaceInvitacion = () => CONFIG.web + '/app/?amigo=' + encodeURIComponent(pjUsuario(E.perfil.usuario));
async function compartirInvitacion() {
  const url = enlaceInvitacion(), texto = '¡Dibujemos juntos en el #RetoMenteMilenial! 🎨 Agrégame en la app y cuidemos nuestra racha: ' + url;
  if (navigator.share) { try { await navigator.share({ text: texto }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(texto); aviso('¡Enlace copiado! Pégalo en WhatsApp o en tus redes'); }
  catch (e) { ventana(`<h2 id="v-h" tabindex="-1">Tu enlace</h2><p>Mantén presionado el texto y elige «Copiar».</p><textarea readonly rows="3" style="width:100%;font:inherit;font-size:15px;border:3px solid var(--ink);border-radius:12px;padding:10px">${esc(texto)}</textarea>`); }
}
/* Alguien abrió un enlace de invitación: se guarda hasta que tenga la cuenta lista y luego se le pregunta. */
function ventanaInvitacion() {
  const u = pjUsuario(leer('invitacion'));
  if (!u || !E.perfil || !E.perfil.completo || estaEn !== 'hoy') return;
  if (document.querySelector('.velo')) return setTimeout(ventanaInvitacion, 2500);
  guardar('invitacion', null);
  if (u === pjUsuario(E.perfil.usuario)) return;
  if (bloqueado()) return aviso('@' + u + ' te invitó a ser su amigo. Cuando tu representante confirme la autorización, podrás agregarlo.');
  const avatar = () => E.pjs[u] ? `<span class="avatar pj grande">${PJ.svg(E.pjs[u])}</span>` : `<span class="avatar grande" style="width:76px;height:76px;font-size:30px">${esc(u.charAt(0).toUpperCase())}</span>`;
  ventana(`<div class="invita"><span id="inv-av">${avatar()}</span>
      <h2 id="v-h" tabindex="-1">@${esc(u)} te invitó a ser su&nbsp;amigo</h2>
      <p>Si los dos suben su dibujo la misma semana, crece su racha juntos 🔥. Solo agrégalo si lo&nbsp;conoces.</p>
      <button type="button" class="btn amarillo" id="inv-si">MANDAR SOLICITUD</button></div>`, (velo, cerrar) => {
    pjPedir([u], () => { const a = velo.querySelector('#inv-av'); if (a) a.innerHTML = avatar(); });
    velo.querySelector('[data-cerrar]').textContent = 'No, gracias';
    velo.querySelector('#inv-si').addEventListener('click', async ev => {
      ev.currentTarget.disabled = true; ev.currentTarget.textContent = 'Enviando…';
      const r = await api('amigo_agregar', { sesion: E.sesion, usuario: u });
      cerrar();
      if (!r.ok) return aviso(textoError(r.error));
      aviso(r.aceptado ? '¡Ahora son amigos! 🎉' : 'Solicitud enviada a @' + u + '. Cuando la acepte, aparecerá en Amigos.');
    });
  });
}

/* Sugerencias al agregar un amigo (7 nov 2026): mientras escribe, la app muestra hasta 6 personas registradas
   cuyo usuario empieza (o contiene) lo escrito. Lo responde «Reto de la semana · web» (acción buscar_usuarios):
   no muestra menores sin autorización, ni a quien te bloqueó o bloqueaste, ni a ti. */
function sugerencias(root, d) {
  const inp = root.querySelector('#nu'), caja = root.querySelector('#sug');
  if (!inp || !caja) return;
  const ya = {}; if (d) ['amigos', 'enviadas', 'solicitudes'].forEach(k => (d[k] || []).forEach(x => { ya[pjUsuario(x.usuario)] = k; }));
  let t = null, pedido = 0;
  const memo = E.sugMemo || (E.sugMemo = {});   // 7 nov 2026: lo ya buscado se reutiliza (y con 2 letras, la app filtra sola)
  const cerrar = () => { caja.hidden = true; caja.innerHTML = ''; inp.setAttribute('aria-expanded', 'false'); };
  const pintarLista = (u, buscando) => {
    caja.innerHTML = u.length ? u.map(x => {
      const est = ya[pjUsuario(x.usuario)];
      return `<button type="button" class="sug" role="option" data-sug="${esc(x.usuario)}" ${est ? 'disabled' : ''}>${pjAvatar(x.usuario, x.nombre)}<span><b>${esc(x.nombre || '@' + x.usuario)}</b><small>@${esc(x.usuario)}</small></span>${est ? `<em>${est === 'amigos' ? 'Ya son amigos' : est === 'enviadas' ? 'Solicitud enviada' : 'Te quiere agregar'}</em>` : '<em class="sug-mas">＋</em>'}</button>`;
    }).join('') : buscando ? '<p class="nota izq sug-buscando" style="margin:4px 2px"><span class="spin" aria-hidden="true"></span> Buscando…</p>'
      : '<p class="nota izq" style="margin:4px 2px">Nadie con ese usuario todavía. Revisa cómo se escribe o pídele que se&nbsp;registre.</p>';
    caja.hidden = false; inp.setAttribute('aria-expanded', 'true');
  };
  const local = q => {
    if (memo[q]) return memo[q].u;
    const base = memo[q.slice(0, 2)];
    return base && base.completa ? base.u.filter(x => pjUsuario(x.usuario).indexOf(q) === 0).slice(0, 6) : null;
  };
  inp.addEventListener('input', () => {
    clearTimeout(t);
    const q = pjUsuario(inp.value).replace(/[^a-z0-9._]/g, '');
    if (q.length < 2) return cerrar();
    const l = local(q);
    pintarLista(l ? l.slice(0, 6) : [], !l);   // al instante: lo que ya sabemos o «Buscando…»
    if (memo[q] || (l && q.length > 2 && l.length >= 6)) return;
    t = setTimeout(async () => {
      const n = ++pedido;
      const r = await extra('buscar_usuarios', { q });
      if (r.ok && Array.isArray(r.u)) {
        memo[q] = r;
        (r.u || []).forEach(x => { const pj = pjDeTexto(x.p); if (pj) E.pjs[pjUsuario(x.usuario)] = pj; });
      }
      if (n !== pedido || pjUsuario(inp.value).replace(/[^a-z0-9._]/g, '') !== q) return;   // ya escribió otra cosa
      if (!r.ok || !Array.isArray(r.u)) {
        caja.innerHTML = `<p class="nota izq" style="margin:4px 2px">No pudimos buscar en este momento. Escribe el usuario completo y toca Agregar. <small>(código: ${esc(r.error || 'respuesta')})</small></p>`;
        caja.hidden = false; return;
      }
      pintarLista(r.u.slice(0, 6), false);
    }, 150);
  });
  caja.addEventListener('click', e => {
    const b = e.target.closest('[data-sug]');
    if (!b || b.disabled) return;
    inp.value = '@' + b.dataset.sug; cerrar();
    root.querySelector('#fa').requestSubmit ? root.querySelector('#fa').requestSubmit() : root.querySelector('#fa button').click();
  });
}

/* ---------- 3 nov 2026: quitar, bloquear o reportar a un usuario (lo pide Google Play para apps con contenido de usuarios) ---------- */
const botonMas = (x, amigo) => `<button type="button" class="btn blanco chico mini" data-mas="${esc(x.usuario)}" data-nombre="${esc(x.nombre)}" data-amigo="${amigo ? 1 : 0}" aria-label="Más opciones para @${esc(x.usuario)}: bloquear o reportar" title="Bloquear o reportar">⋯</button>`;
function ventanaUsuario(usuario, nombre, esAmigo) {
  ventana(`<h2 id="v-h" tabindex="-1">${esc(nombre)} <small style="font-weight:600;font-size:14px">@${esc(usuario)}</small></h2>
    ${esAmigo ? '<button type="button" class="btn blanco chico" id="u-quitar">Quitar de mis amigos</button>' : ''}
    <button type="button" class="btn blanco chico" id="u-bloquear">🚫 Bloquear</button>
    <p class="nota izq" style="margin:-4px 0 4px">No podrá mandarte solicitudes ni saludos, y dejarán de ser amigos. No le avisamos.</p>
    <button type="button" class="btn blanco chico" id="u-reportar">🚩 Reportar</button>
    <p class="nota izq" style="margin:-4px 0 4px">Si te molesta o te hace sentir mal, repórtalo: lo revisa el equipo del reto. Si eres menor de edad, cuéntale también a tu representante.</p>`, (v, cerrar) => {
    const q = v.querySelector('#u-quitar');
    if (q) q.addEventListener('click', async () => { cerrar(); await api('amigo_responder', { sesion: E.sesion, usuario, accionAmigo: 'quitar' }); vistaAmigos(); });
    v.querySelector('#u-bloquear').addEventListener('click', async ev => {
      ev.currentTarget.disabled = true;
      const r = await api('amigo_responder', { sesion: E.sesion, usuario, accionAmigo: 'bloquear' });
      cerrar();
      if (!r.ok) return aviso(textoError(r.error));
      vistaAmigos('Bloqueaste a @' + usuario + '. Puedes desbloquearlo abajo, en «Bloqueados».');
    });
    v.querySelector('#u-reportar').addEventListener('click', () => { cerrar(); ventanaReportarUsuario(usuario, nombre); });
  });
}
const MOTIVOS_USUARIO = [['Me molesta o me hace sentir mal', 'Saludos o solicitudes que no quieres, burlas o acoso'], ['Contenido inapropiado', 'Su nombre o usuario es ofensivo o no es para todo público'], ['Se hace pasar por otra persona', 'Usa el nombre o el usuario de otro artista'], ['Otro', 'Otra razón: cuéntanos abajo']];
function ventanaReportarUsuario(usuario, nombre) {
  let motivo = '';
  ventana(`<h2 id="v-h" tabindex="-1" style="margin:0;font-family:var(--display)">Reportar a ${esc(nombre)} (@${esc(usuario)})</h2>
    <p style="margin:0;font-size:14px">Lo revisa el equipo del reto. Nadie más sabe que fuiste tú.</p>
    <div class="motivos" role="radiogroup" aria-label="Motivo">${MOTIVOS_USUARIO.map(m => `<button type="button" class="opcion" role="radio" aria-checked="false" aria-pressed="false" data-m="${esc(m[0])}" style="text-align:left;display:flex;flex-direction:column;gap:2px;padding:10px 12px"><b>${esc(m[0])}</b><small style="font-weight:600">${esc(m[1])}</small></button>`).join('')}</div>
    <label class="campo" for="rep-det">Detalle <span class="ayuda">(opcional)</span><textarea id="rep-det" maxlength="300" rows="3" style="border:3px solid var(--ink);border-radius:12px;padding:10px 12px;font:600 15px var(--texto);width:100%"></textarea></label>
    <label style="display:flex;gap:8px;align-items:center;font-weight:700;font-size:14px"><input type="checkbox" id="rep-bloq" checked style="width:20px;height:20px"> Bloquearlo también</label>
    <div class="error" role="alert" id="rep-err" hidden></div>
    <button type="button" class="btn" id="rep-ok">ENVIAR REPORTE</button>`, (velo, cerrar) => {
    velo.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => {
      motivo = b.dataset.m;
      velo.querySelectorAll('[data-m]').forEach(x => { const on = x === b; x.setAttribute('aria-pressed', on); x.setAttribute('aria-checked', on); });
    }));
    velo.querySelector('#rep-ok').addEventListener('click', async ev => {
      const err = velo.querySelector('#rep-err');
      if (!motivo) { err.textContent = ERRORES.reporte; err.hidden = false; return; }
      const bloquear = velo.querySelector('#rep-bloq').checked;
      ev.currentTarget.disabled = true; ev.currentTarget.textContent = 'Enviando…';
      const r = await api('reportar_usuario', { sesion: E.sesion, usuario, motivo, detalle: velo.querySelector('#rep-det').value.trim(), bloquear });
      if (!r.ok) { err.textContent = textoError(r.error); err.hidden = false; ev.currentTarget.disabled = false; ev.currentTarget.textContent = 'ENVIAR REPORTE'; return; }
      cerrar(); aviso('🚩 Gracias. El equipo del reto lo va a revisar.'); vistaAmigos(bloquear ? 'Bloqueaste a @' + usuario + '. Puedes desbloquearlo abajo, en «Bloqueados».' : null);
    });
  });
}

function ventanaToque(usuario, nombre) {
  let elegido = 2;
  ventana(`
    <h2 id="v-h" tabindex="-1">Saluda a ${esc(nombre)}</h2>
    <p style="font-size:14px">Le aparecerá en su app con el sticker que elijas.</p>
    <div class="stickers">${STICKERS.map((st, i) => `<button type="button" class="sticker" data-st="${i}" aria-pressed="${i === elegido}">${i === TOQUE_PJ && pjListo() ? `<span class="toque-pj" style="width:80px;height:80px">${PJ.svg(E.pj)}</span>` : `<img src="${st[0]}" alt="" width="80" height="80">`}<span>${esc(st[1])}</span></button>`).join('')}</div>
    <button type="button" class="btn amarillo" id="dar">SALUDAR</button>
    <button type="button" class="enlace" id="quitar" style="font-size:12px;color:var(--muted)">Quitar, bloquear o reportar a @${esc(usuario)}</button>`, (v, cerrar) => {
    v.querySelectorAll('[data-st]').forEach(b => b.addEventListener('click', () => { elegido = +b.dataset.st; v.querySelectorAll('[data-st]').forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.st === elegido))); }));
    v.querySelector('#dar').addEventListener('click', async ev => {
      ev.currentTarget.disabled = true; ev.currentTarget.textContent = 'Enviando…';
      const r = await api('toque', { sesion: E.sesion, usuario, sticker: elegido });
      cerrar();
      if (r.ok) { aviso('¡Saludo enviado a ' + nombre + '!'); vistaAmigos(); } else aviso(textoError(r.error));
    });
    v.querySelector('#quitar').addEventListener('click', () => { cerrar(); ventanaUsuario(usuario, nombre, true); });
  });
}

/* ---------- Estrella del reto ---------- */
const ADV_META = 15;
const fechaCorta = iso => { if (!iso) return ''; const [y, m, d] = iso.split('-').map(Number); return d + ' de ' + MESES[m - 1]; };
/* 7 nov 2026: beneficios del Club (aprobados por Stefany). Se quitaron preventas, masterclass y el podcast «próximamente»
   porque hoy no se entregan de forma constante. La Chispa Pro no se muestra en la app de Google Play. */
const PERKS = [
  ['Reto 24 h antes', 'Más tiempo para dibujar y publicas primero: ventaja en el Relámpago'], ['2 protectores al mes', 'Tu fuego no se apaga'],
  ['Chispa del día Pro', 'Cubeta, pincel en 3 tamaños, cambiar la chispa 1 vez al día y video acelerado', 'ancho'],
  ['Personaje exclusivo', 'Formas, ojos, cabellos y accesorios que solo tienen quienes son Estrella del reto'], ['Tu estrella en el ranking', 'Junto a tu nombre: crece con los meses que sumas'],
  ['Discord privado', 'Comunidad y opiniones de otros artistas', 'ancho']
];
/* 3 dic 2026: los menores nunca reciben ofertas (regla 4): sin precios ni pagos, igual que en Google Play. */
function esMayor() { return !!(E.perfil && E.perfil.mayor === 'Sí'); }
function vistaClub(error, escribiendo) {
  const c = E.club || {};
  const menor = !PLAY && !esMayor();
  pintar(`
    <header class="barra club-barra">
      <button type="button" class="volver" id="v" aria-label="Volver">${ICO.volver}</button>
      <div style="flex:1"><h1>Estrella del reto</h1><span class="sub">${PLAY || menor ? 'Para quienes son Estrella del reto' : 'Apoya el reto y desbloquea más · 3 $ al mes'}</span></div>
    </header>
    <main class="cont">
      <div class="estrellas" aria-label="Tu estrella crece con tus meses como Estrella del reto">
        <span><img src="img/estrella-1.webp" alt="" width="64" height="56">Menos de 3 meses</span>
        <span><img src="img/estrella-3.webp" alt="" width="56" height="56">De 3 a 5 meses</span>
        <span><img src="img/estrella-6.webp" alt="" width="58" height="56">6 meses o más</span>
      </div>
      ${c.activo ? `<div class="club-yo"><img src="img/estrella-${c.estrella}.webp" alt="" width="54" height="54"><div><b>✓ Estrella del reto activa hasta el ${fechaCorta(c.hasta)}</b><span>Llevas ${c.meses} ${c.meses === 1 ? 'mes' : 'meses'} · ${c.protectores} protectores este mes</span></div></div>` : ''}
      <ul class="perks">${PERKS.map((p, i) => `<li class="perk p${i} ${p[2] || ''}">${p[2] === 'pronto' ? '<span class="pronto-tag">PRÓXIMAMENTE</span>' : ''}<strong>${esc(p[0])}</strong><span>${esc(p[1])}</span></li>`).join('')}</ul>
      ${c.activo ? (c.patreon ? '<span class="nota">✓ Vinculado con Patreon. Se revisa solo cada día.</span>' : '') : menor ? '<span class="nota" style="text-align:center">Estrella del reto es para personas mayores de 18&nbsp;años.</span>' : PLAY ? `
        <span class="nota">¿Ya eres Estrella del reto? Vincula tu cuenta para activar tus ventajas en la app.</span>
        <button type="button" class="btn turquesa chico" id="vincular">${c.patreon ? 'Vincular otra cuenta de Patreon' : 'Ya soy miembro: vincular mi Patreon'}</button>
        ${c.patreon ? '<button type="button" class="enlace" id="revisar">Revisar mi membresía</button>' : ''}` : `
        <a class="btn amarillo" href="${CONFIG.patreon}" target="_blank" rel="noopener">UNIRME POR PATREON</a>
        <button type="button" class="btn turquesa chico" id="vincular">${c.patreon ? 'Vincular otra cuenta de Patreon' : 'Ya soy miembro: vincular mi Patreon'}</button>
        ${c.patreon ? '<button type="button" class="enlace" id="revisar">Revisar mi membresía</button>' : ''}
        <a class="btn blanco chico" href="${CONFIG.estrellaForm}" target="_blank" rel="noopener">Pagar con Pago Móvil, Binance o Zinli</a>
        <span class="nota">Si pagaste por Pago Móvil, Binance o Zinli, te activamos la membresía en menos de 24 horas. Luego toca «Revisar mi membresía» o vuelve a abrir la app.</span>`}
      ${escribiendo ? `<form class="fila-ag" id="fc"><input id="cod-club" type="text" autocapitalize="characters" autocomplete="off" placeholder="Ej. RCC-AB12C" aria-label="Código del Club o de Estrella del reto" style="border:3px solid var(--ink);border-radius:12px;padding:10px;font-size:16px;font-weight:700"><button type="submit" class="btn turquesa chico mini">Canjear</button></form>`
      : '<button type="button" class="enlace" id="ya" style="font-size:13px">★ Tengo un código del Club o de regalo</button>'}
      ${error ? `<div class="error" role="alert">${esc(error)}</div>` : ''}
      <span class="nota">Participar es gratis siempre. Quienes son Estrella del reto ven el reto 24 horas antes y pueden publicar desde ese momento: tienen más tiempo para dibujar y sus «Me gusta» empiezan a sumar antes. Eso ayuda sobre todo en el Relámpago creativo.</span>
    </main>`, root => {
    on('#v', 'click', () => ir(E.volverA && E.volverA !== 'club' ? E.volverA : 'hoy'));
    on('#ya', 'click', () => vistaClub('', true));
    on('#vincular', 'click', async () => {
      const b = root.querySelector('#vincular'); b.disabled = true; b.textContent = 'Abriendo Patreon…';
      const r = await api('club_codigo', { sesion: E.sesion, patreon: 'inicio' });
      if (!r.ok || !r.url) { if (r.error === 'sesion') return cerrarSesion(true); return vistaClub(textoError(r.error)); }
      const patUrl = typeof r.url === 'string' && /^https:\/\/(www\.)?patreon\.com\//i.test(r.url.trim()) ? r.url.trim() : '';
      if (!patUrl) return vistaClub('No se pudo abrir Patreon. Intenta de nuevo.');
      location.href = patUrl;   // Patreon vuelve a /app/patreon.html
    });
    on('#revisar', 'click', async () => {
      const b = root.querySelector('#revisar'); b.disabled = true; b.textContent = 'Revisando…';
      const m = await api('mi_semana', { sesion: E.sesion });
      if (m.ok && m.club) { E.club = m.club; guardar('club', E.club); E.hoy = null; }
      if (E.club && E.club.activo) aviso('★ ¡Tu membresía Estrella del reto está activa!');
      vistaClub(m.ok ? (E.club && E.club.activo ? '' : 'Todavía no vemos una membresía activa. Si acabas de unirte, intenta en unos minutos.') : textoError(m.error));
    });
    const inp = root.querySelector('#cod-club'); if (inp) inp.focus();
    on('#fc', 'submit', async ev => {
      ev.preventDefault();
      const b = root.querySelector('#fc button'); b.disabled = true;
      const r = await api('club_codigo', { sesion: E.sesion, codigo: inp.value });
      if (!r.ok) return vistaClub(textoError(r.error), true);
      E.club = r.club; guardar('club', E.club); E.hoy = null;
      aviso(r.yaCanjeado ? '★ Ese código ya estaba activado en tu cuenta.' : '★ ¡Listo! Estrella del reto activa hasta el ' + fechaCorta(r.club.hasta) + '.'); vistaClub();
    });
  });
}

let cerrarChispa = null;
/* Banner del Club al terminar la chispa (6 nov 2026): solo mayores de edad (los menores nunca reciben ofertas),
   nunca a miembros, nunca en la versión de Google Play (política de pagos) y máximo una vez al día por teléfono. */
function promoClub() {
  if (ventanaAuto || PLAY || (E.club && E.club.activo) || !E.perfil || E.perfil.mayor !== 'Sí') return false;
  const dia = new Date(Date.now() - 4 * 36e5).toISOString().slice(0, 10);
  if (leer('promoClub') === dia) return false;
  guardar('promoClub', dia); ventanaAuto = true; return true;
}
function vistaChispa() {
  pintar('<div id="chispa"></div>', root => {
    cerrarChispa = abrirChispa({ root: root.querySelector('#chispa'), esc, autor: { nombre: nombreCorto(), usuario: (E.perfil && E.perfil.usuario) || '' }, club: !!(E.club && E.club.activo),   /* 8 nov 2026: candados también en Google Play; el botón solo lleva a «Conocer el Club» (sin precios ni pagos) */ icoVolver: ICO.volver,
      volver: () => ir('hoy'), irClub: () => ir('club'), promoClub });
  });
}

function vistaPronto(cual) {
  const T = {
    ranking: ['Ranking', 'Tu posición en cada categoría, tus puntos y la estrella de quienes son Estrella del reto.'],
    amigos: ['Amigos', 'Agrega a tus amigos por su usuario, cuiden su racha juntos y salúdense con stickers.']
  }[cual];
  conNav(cual, cabecera(T[0]) + `<main class="cont con-nav"><div class="pronto"><img src="${imgGuia(E.guia)}" alt="" width="150" height="145"><h2>Muy pronto</h2><p>${esc(T[1])}</p></div></main>`);
}

/* ---------- avisos ---------- */
const TIPOS_AVISO = [['reto', 'Reto nuevo', 'cuando sale el reto de la semana'], ['racha', 'Racha en riesgo', 'domingo 6:00 p. m., si aún no subes'], ['amigos', 'Amigos', 'saludos y solicitudes de amistad'], ['chispa', 'Chispa del día', 'todos los días a las 4:00 p. m.']];
const esIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const instalada = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function estadoAvisos() {
  if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) return esIOS() && !instalada() ? 'instalar' : 'no';
  if (Notification.permission === 'denied') return 'bloqueado';
  const A = leer('avisos');
  return A && A.token && Notification.permission === 'granted' ? 'activo' : 'pedir';
}
async function activarAvisos(tipos) {
  let permiso;
  try { permiso = await Notification.requestPermission(); } catch (e) { permiso = 'default'; }   // primero, sin esperar nada (Safari)
  if (permiso !== 'granted') return { ok: false, error: permiso === 'denied' ? 'avisos_bloqueados' : 'avisos_cancelados' };
  let token;
  try {
    const espera = new Promise((_, no) => setTimeout(() => no(new Error('tiempo')), 20000));
    token = await Promise.race([import('./avisos.js?v=1').then(m => m.tokenAvisos()), espera]);
  } catch (e) { return { ok: false, error: 'avisos_no' }; }
  const r = await api('avisos', { sesion: E.sesion, token, tipos: tipos || TIPOS_AVISO.map(t => t[0]) });
  if (r.ok) guardar('avisos', { token, tipos: r.tipos, fecha: Date.now() });
  return r;
}
async function desactivarAvisos(sinServidor) {
  const A = leer('avisos');
  guardar('avisos', null);
  if (A && A.token && !sinServidor) await api('avisos', { sesion: E.sesion, token: A.token, quitar: true });
  try { const reg = await navigator.serviceWorker.getRegistration(), sus = reg && await reg.pushManager.getSubscription(); if (sus) await sus.unsubscribe(); } catch (e) {}
}
async function refrescarAvisos() {   // una vez por semana: el token del teléfono puede cambiar
  const A = leer('avisos');
  if (estadoAvisos() !== 'activo' || Date.now() - (A.fecha || 0) < 7 * 864e5) return;
  try {
    const token = await (await import('./avisos.js?v=1')).tokenAvisos();
    if (token !== A.token) await api('avisos', { sesion: E.sesion, token: A.token, quitar: true });
    const r = await api('avisos', { sesion: E.sesion, token, tipos: A.tipos });
    if (r.ok) guardar('avisos', { token, tipos: r.tipos, fecha: Date.now() });
  } catch (e) {}
}
/* 1 dic 2026: invitación en Hoy a quien no tiene avisos. «Ahora no» la esconde 3 días. */
function invitacionAvisos() {
  const est = estadoAvisos(), no = Number(leer('avisosNo') || 0);
  if ((est !== 'pedir' && est !== 'instalar') || Date.now() - no < 3 * 864e5) return '';
  /* 4 dic 2026 (pedido de Stefany): tira corta arriba del reto, igual que la del cumpleaños y la del permiso. La X la esconde 3 días. */
  const x = '<button type="button" class="tira-x" id="av-no" aria-label="Ahora no">×</button>';
  /* En iPhone sin instalar el botón no puede pedir permiso: explica cómo instalar (mismo texto corto, pedido de Stefany). */
  if (est === 'instalar') return `<div class="caja crema tira">${ICO_ONB.campana}<span>Te avisamos cuando sale el&nbsp;reto</span><button type="button" class="btn chico tira-btn" id="av-ios">Activar</button>${x}</div>`;
  return `<div class="caja crema tira">${ICO_ONB.campana}<span>Te avisamos cuando sale el&nbsp;reto</span><button type="button" class="btn chico tira-btn" id="av-on">Activar</button>${x}</div>`;
}
/* Bloque de avisos para Yo (completo) y para la Celebración (solo invitación). */
function avisosHtml(enCelebracion) {
  const est = estadoAvisos(), A = leer('avisos') || {};
  if (enCelebracion) {
    if (est === 'pedir') return `<div class="caja crema avisos-inv" style="text-align:left"><strong class="t">${ICO_ONB.campana} ¿Te avisamos del próximo reto?</strong>También si tu racha está en riesgo o un amigo te saluda. Nada de spam.<button type="button" class="btn turquesa chico" id="av-on" style="margin-top:8px;width:100%">ACTIVAR AVISOS</button></div>`;
    if (est === 'instalar') return '<div class="caja crema" style="text-align:left">' + ICO_ONB.campana + ' En iPhone, para recibir el aviso del próximo reto, instala la app: botón <b>Compartir</b> → <b>«Agregar a inicio»</b>. Luego actívalos en <b>Yo</b>.</div>';
    return '';
  }
  const cuerpo = {
    activo: `<div class="lista avisos-op">${TIPOS_AVISO.map(([id, t, d]) => `<label><span><b>${t}</b><small>${d}</small></span><input type="checkbox" data-aviso="${id}" ${(A.tipos || []).indexOf(id) >= 0 ? 'checked' : ''}></label>`).join('')}</div>
      <button type="button" class="enlace" id="av-off" style="font-size:13px">Desactivar avisos en este teléfono</button>`,
    pedir: '<button type="button" class="btn turquesa chico" id="av-on">' + ICO_ONB.campana + ' Activar avisos</button>',
    instalar: '<div class="caja crema">En iPhone los avisos solo funcionan con la app instalada. Toca <b>«Instalar la app en mi teléfono»</b> y luego ábrela desde el ícono.</div>',
    bloqueado: `<div class="caja crema">${esc(ERRORES.avisos_bloqueados)}</div>`,
    no: `<p class="nota izq" style="margin:0">${esc(ERRORES.avisos_no)}</p>`
  }[est];
  return `<div class="fila-t"><strong>Avisos</strong><span>Solo lo importante</span></div>${cuerpo}`;
}
function activarAvisosEn(root, despues) {
  const b = root.querySelector('#av-on');
  if (b) b.addEventListener('click', async () => {
    b.disabled = true; b.textContent = 'Activando…';
    const r = await activarAvisos();
    if (r.ok) aviso('¡Listo! Te avisaremos.'); else aviso(textoError(r.error));
    despues();
  });
  const off = root.querySelector('#av-off');
  if (off) off.addEventListener('click', async () => { off.disabled = true; await desactivarAvisos(); aviso('Avisos desactivados en este teléfono.'); despues(); });
  root.querySelectorAll('[data-aviso]').forEach(c => c.addEventListener('change', async () => {
    const A = leer('avisos'); if (!A) return;
    const tipos = [...root.querySelectorAll('[data-aviso]')].filter(x => x.checked).map(x => x.dataset.aviso);
    const r = await api('avisos', { sesion: E.sesion, token: A.token, tipos });
    if (r.ok) { guardar('avisos', Object.assign(A, { tipos: r.tipos })); aviso('Guardado ✓'); } else { aviso(textoError(r.error)); despues(); }
  }));
}

/* ---------- Mi recorrido creativo (12 nov 2026) ----------
   Resumen de la fase. El servidor dice si ya se abrió (al cerrar la última semana de la fase) o cuándo se abre. */
function recorridoHtml() {
  const r = E.recorrido;
  if (!r || !r.ok) return '';
  if (r.abierto) return `<button type="button" class="rc-yo" id="rc-abrir"><span class="rc-yo-t">Mi recorrido creativo</span><span>${esc(r.fase)} · tu temporada en 6 pantallas</span><b>VER MI RECORRIDO</b></button>`;
  if (!r.abre) return '';
  const f = new Date(r.abre);
  return `<div class="caja agua rc-pronto"><strong class="t">✦ Mi recorrido creativo</strong>Tu resumen de la ${esc(r.fase)} se abre el ${f.getDate()} de ${MESES[f.getMonth()]}, al cerrar la última semana. Te esperamos en el festival de&nbsp;${esc(festival(r.fase).split(' ')[0])}.</div>`;
}
async function cargarRecorrido() {
  if (E.recorridoPedido || !E.sesion) return;
  const sKey = String(E.sesion).slice(0, 12);
  const g = leer('recorridoCache');
  if (g && g.s === sKey && g.r) {
    const ttl = g.r.abierto ? 30 * 60000 : 6 * 3600000;
    if (Date.now() - g.t < ttl) {
      E.recorridoPedido = true;
      E.recorrido = g.r;
      if (estaEn === 'yo') vistaYo();
      else if (estaEn === 'hoy' && g.r.abierto && E.hoy) dibujarHoy(E.hoy);
      return;
    }
  }
  E.recorridoPedido = true;
  const r = await api('recorrido', { sesion: E.sesion });
  if (!r.ok) { E.recorridoPedido = false; return; }   // si el servidor todavía no tiene la ruta («accion»), no se muestra nada
  E.recorrido = r;
  guardar('recorridoCache', { t: Date.now(), s: sKey, r });
  if (estaEn === 'yo') vistaYo();
  else if (estaEn === 'hoy' && r.abierto && E.hoy) dibujarHoy(E.hoy);
}
/* En «Hoy» sale hasta que la persona lo abre una vez (después sigue en «Yo»). */
const recorridoVisto = () => !!(E.recorrido && leer('recorrido_visto') === E.recorrido.fase);
function abrirMiRecorrido() {
  guardar('recorrido_visto', E.recorrido.fase);
  abrirRecorrido({ r: E.recorrido, esc, alCerrar: () => { if (estaEn === 'hoy' && E.hoy) dibujarHoy(E.hoy); } });
}

/* ---------- Yo ---------- */
function progresoHtml() {
  const pr = E.progreso;
  /* 10 nov 2026: el total de chispas del año pasó de la tarjeta de «Hoy» a «Yo» (pedido de Stefany). */
  const ch = rachaChispas(), sem = chispasDeLaSemana(), anio = chispasDelAnio();
  return `<section class="progreso-yo" aria-label="Tu progreso">
    ${pr ? `<p class="stats-tit">Reto semanal</p>
    <div class="stats"><div><b>${ICO.fuego} ${pr.racha}</b><span>racha actual</span></div><div><b>${pr.mejor}</b><span>mejor racha</span></div><div><b>${pr.semanas}</b><span>semanas con dibujo</span></div></div>` : ''}
    <p class="stats-tit">Chispa del día</p>
    <div class="stats"><div><b>${ICO.chispaMini} ${ch}</b><span>${ch === 1 ? 'día seguido' : 'días seguidos'}</span></div><div><b>${sem}</b><span>esta semana</span></div><div><b>${anio.n}</b><span>chispas en ${anio.anio}</span></div></div>
  </section>`;
}
function vistaYo() {
  const p = E.perfil || {}, ini = esc((nombreCorto() || '?').charAt(0).toUpperCase());
  const esIOS = /iphone|ipad|ipod/i.test(navigator.userAgent), instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  conNav('yo', cabecera('Yo') + `<main class="cont con-nav">
      <div class="perfil"><span class="avatar${pjListo() ? ' pj' : ''}">${pjListo() ? PJ.svg(E.pj) : ini}</span><div style="min-width:0;flex:1"><h2>${esc(p.nombre || '')}</h2><span>@${esc(p.usuario || '')}</span></div><button type="button" class="btn blanco chico mini btn-ico" id="pj-editar" aria-label="Editar mi personaje" title="Editar mi personaje">${ICO.lapiz}</button></div>
      ${progresoHtml()}
      ${recorridoHtml()}
      <div class="lista">
        ${p.correo ? `<div><span>Correo</span><span>${esc(p.correo)}</span></div>` : ''}
        <div><span>Edad</span><span>${p.mayor === 'Sí' ? '18 años o más' : 'Menor de edad'}</span></div>
        <div><span>Vives en Venezuela</span><span>${p.venezuela === 'Sí' ? (p.estado ? 'Sí · ' + esc(p.estado) : 'Sí') : (p.pais ? 'No · ' + esc(p.pais) : 'No')}</span></div>
        ${p.mayor === 'Sí' && p.anio ? `<div><span>Año de nacimiento</span><span>${esc(p.anio)}</span></div>` : ''}
        ${p.cumple ? `<div><span>Cumpleaños</span><span>${Number(p.cumple.split('-')[1])} de ${MESES[Number(p.cumple.split('-')[0]) - 1] || ''}</span></div>` : ''}
        ${p.mayor === 'Sí' ? `<div><span>Ofertas</span><span>${p.ofertas === 'Sí' ? 'Sí' : 'No'}</span></div>` : ''}
      </div>
      <button type="button" class="btn blanco chico" id="editar">Editar mis datos</button>
      <div class="fila-t"><strong>Tu guía</strong><span>Te acompaña en la app</span></div>
      <div class="par">
        <button type="button" class="guia-btn con-cara" data-guia="digi" aria-pressed="${E.guia !== 'tradi'}"><img src="${caraGuia('digi')}" alt="" width="36" height="36"><strong>Digi</strong></button>
        <button type="button" class="guia-btn con-cara" data-guia="tradi" aria-pressed="${E.guia === 'tradi'}"><img src="${caraGuia('tradi')}" alt="" width="36" height="36"><strong>Tradi</strong></button>
      </div>
      ${E.club && E.club.activo
        ? `<div class="club-yo"><img src="img/estrella-${E.club.estrella}.webp" alt="" width="54" height="54"><div><b>Estrella del reto activa</b><span>Hasta el ${fechaCorta(E.club.hasta)} · llevas ${E.club.meses} ${E.club.meses === 1 ? 'mes' : 'meses'}${E.club.protectores ? ' · ' + E.club.protectores + ' protectores' : ''}</span></div></div>`
        : `<button type="button" class="btn blanco chico" data-ir="club">${PLAY ? '★ Estrella del reto: vincular mi cuenta' : esMayor() ? '★ Conocer Estrella del reto' : '★ Estrella del reto'}</button>`}
      ${navidadGanada() ? '<div class="club-yo adv-ins"><span class="adv-ins-ico" aria-hidden="true">' + ARBOL + '</span><div><b>Insignia del Adviento de Chispas</b><span>Hiciste ' + ADV_META + ' chispas navideñas o más · tus chispas salen con marco verde</span></div></div>' : ''}
      ${E.club && E.club.cumple && E.club.cumple.disponible ? `<div class="caja crema"><strong class="t">🎂 Tu regalo de cumpleaños</strong>Tienes un protector de racha hasta el ${fechaCorta(E.club.cumple.hasta)}. Úsalo en «Hoy» si tu racha está en riesgo.</div>` : ''}
      ${avisosHtml()}
      ${instalada ? '' : `<button type="button" class="btn amarillo chico" id="instalar">📲 Instalar la app en mi teléfono</button>`}
      <button type="button" class="btn blanco chico" id="tuto">${ICO.tutorial}Ver el tutorial otra vez</button>
      <a class="btn blanco chico" href="${web(CONFIG.web + '/preguntas-frecuentes.html')}" target="_blank" rel="noopener">Preguntas frecuentes</a>
      <button type="button" class="enlace" id="salir">Cerrar sesión</button>
      <p class="nota" style="margin:0;text-align:center;font-size:12px">Versión de la app: ${VERSION_APP}</p>
      <button type="button" class="enlace" id="borrar" style="font-size:12px;color:var(--muted)">Borrar mi cuenta</button>
      <span class="nota"><a href="${web(CONFIG.web + '/bases.html#reto')}" target="_blank" rel="noopener">Bases del reto</a> · <a href="${web(CONFIG.web + '/terminos.html')}" target="_blank" rel="noopener">Términos</a> · <a href="${web(CONFIG.web + '/privacidad.html')}" target="_blank" rel="noopener">Privacidad</a></span>
    </main>`, root => {
    root.querySelectorAll('[data-guia]').forEach(b => b.addEventListener('click', () => { E.guia = b.dataset.guia; guardar('guia', E.guia); vistaYo(); }));
    on('#editar', 'click', () => { E.borrador = { nombre: p.nombre, usuario: p.usuario }; vistaPerfil(); });
    on('#salir', 'click', () => cerrarSesion());
    on('#pj-editar', 'click', () => ventanaPersonaje());
    on('#borrar', 'click', () => {
      // Automático desde el 6 nov 2026: lo hace el Apps Script «Reto de la semana · web» (archivo «Borrar cuenta»).
      ventana(`<h2 id="v-h" tabindex="-1">Borrar mi cuenta</h2>
        <div style="background:#FFE3EF;border:3px solid var(--ink);border-radius:14px;padding:12px 14px;box-shadow:4px 4px 0 var(--ink)">
          <b style="display:block;font-family:var(--display);font-size:19px;line-height:1.2;margin-bottom:6px">⚠️ Esto es permanente y no tiene vuelta atrás</b>
          <span style="font-size:14px;line-height:1.45">Se borran <b>ya mismo</b> tu perfil, tu racha, tus puntos, tus amigos, tus avisos y tu vínculo con Estrella del reto. <b>Tus dibujos dejan de contar al instante</b>: si quedaste en un podio o una categoría, pierdes ese lugar. En el Padlet pueden verse unos días más hasta que los quitamos (7 días o menos). <b>Nadie puede recuperarlo, ni nosotros.</b></span>
        </div>
        <label style="font-size:14px">Si de verdad quieres borrarla, escribe <b>BORRAR</b>:<input id="bc-txt" autocomplete="off" autocapitalize="characters" style="display:block;width:100%;margin-top:6px;padding:10px;border:3px solid var(--ink);border-radius:12px;font:inherit"></label>
        <button type="button" class="btn blanco" id="bc-ok" disabled>Borrar mi cuenta para siempre</button>
        <p class="nota" id="bc-msg" role="status" style="margin:0"></p>`, (velo, cerrarV) => {
        const txt = velo.querySelector('#bc-txt'), ok = velo.querySelector('#bc-ok'), msg = velo.querySelector('#bc-msg');
        txt.addEventListener('input', () => { ok.disabled = txt.value.trim().toUpperCase() !== 'BORRAR'; });
        ok.addEventListener('click', async () => {
          if (!CONFIG.extra) { msg.textContent = 'No se pudo conectar. Escríbenos a retocreativofest@gmail.com.'; return; }
          ok.disabled = true; msg.textContent = 'Borrando…';
          try {
            // 21 nov 2026: con tiempo límite (60 s: borra filas de varias pestañas y archivos de Drive)
            const r = await pedirExtra({ accion: 'borrar_cuenta', sesion: E.sesion, dibujos: true }, 60000);
            if (!r.ok) throw new Error(r.error || 'servidor');
            cerrarV();
            const A = leer('avisos'); if (A && A.token) desactivarAvisos(true);
            E.sesion = E.correo = E.perfil = E.hoy = E.semana = E.progreso = E.ranking = E.amigos = E.novedades = E.club = E.recorrido = null; E.recorridoPedido = false; E.borrador = {}; E.subida = {};
            ['sesion', 'correo', 'perfil', 'hoy', 'semana', 'progreso', 'club', 'autorizacion', 'personaje', 'pjPendiente', 'autEnlace'].forEach(k => guardar(k, null)); E.autEnlace = null; E.pj = null; E.pjs = {}; E.pjBuscado = false; E.pjSync = false;
            vistaBienvenida('Tu cuenta se borró. ¡Gracias por dibujar con nosotros! 💛');
          } catch (e) {
            ok.disabled = false;
            msg.innerHTML = (e && e.message === 'lento' ? 'El servidor tardó demasiado y no sabemos si tu cuenta se borró. Cierra la app y vuelve a abrirla: si te pide entrar, ya se borró. Si no, ' : 'No se pudo borrar ahora. ')
              + 'Intenta en unos minutos o escríbenos a <b>retocreativofest@gmail.com</b> con el asunto «Borrar mi cuenta de la app».';
          }
        });
      });
    });
    on('#tuto', 'click', () => { guardar('tuto', null); ir('hoy'); });
    on('#rc-abrir', 'click', abrirMiRecorrido);
    cargarRecorrido();
    activarAvisosEn(root, vistaYo);
    on('#instalar', 'click', async () => {
      if (E.instalar) { E.instalar.prompt(); await E.instalar.userChoice; E.instalar = null; return vistaYo(); }
      ventana(esIOS
        ? `<h2 id="v-h" tabindex="-1">Instálala en tu iPhone</h2><ol><li>Abre esta página en <b>Safari</b>.</li><li>Toca el botón <b>Compartir</b> (el cuadrito con la flecha).</li><li>Elige <b>«Agregar a inicio»</b>.</li></ol><p>Si llegaste desde Instagram o WhatsApp, primero ábrela en Safari.</p>`
        : `<h2 id="v-h" tabindex="-1">Instálala en tu teléfono</h2><ol><li>Abre esta página en <b>Chrome</b>.</li><li>Toca los <b>tres puntos</b> de arriba a la derecha.</li><li>Elige <b>«Instalar app»</b> o <b>«Agregar a la pantalla principal»</b>.</li></ol>`);
    });
  });
}

async function cerrarSesion(vencida) {
  const s = E.sesion;
  E.sesion = E.correo = E.perfil = E.hoy = E.semana = E.progreso = E.ranking = E.amigos = E.novedades = E.club = E.recorrido = null; E.recorridoPedido = false; E.borrador = {}; E.subida = {};
  ['sesion', 'correo', 'perfil', 'hoy', 'semana', 'progreso', 'club', 'personaje', 'pjPendiente', 'tecnica', 'subidaBorrador', 'datosHechos', 'nombreLocal', 'autEnlace'].forEach(k => guardar(k, null)); E.autEnlace = null; E.pj = null; E.onbPaso = ''; E.onbAutorizadoVisto = false;   // 3 dic: nada de la persona anterior queda en el teléfono E.pjs = {}; E.pjBuscado = false; E.pjSync = false;
  const A = leer('avisos');
  if (A && A.token) { if (s && vencida !== true) api('avisos', { sesion: s, token: A.token, quitar: true }); desactivarAvisos(true); }
  if (s && vencida !== true) api('salir', { sesion: s });
  vistaBienvenida(vencida === true ? ERRORES.sesion : '');
}

/* ---------- mini tutorial con tu guía ----------
   La primera vez que se abre la app (Hoy) y la primera vez que se entra a cada sección,
   el guía elegido (Tradi o Digi) explica en pocas palabras cómo se usa. Se guarda en el teléfono
   lo que ya se vio; desde «Yo» se puede ver otra vez. */
const TUTO = {
  hoy: [
    ['¡Hola! Soy {g} {e}', 'Te voy a acompañar en la app. Te explico rapidito cómo funciona y, la primera vez que entres a cada sección, te cuento qué hay ahí.'],
    ['El reto de la semana', 'Aquí en <b>Hoy</b> ves el reto de la semana y cuánto falta para que cierre. Sale el miércoles a las 8:00 p. m. y cierra el lunes a las 8:00 p. m.'],
    ['Sube tu dibujo', 'Toca el botón <b>+</b> de abajo para subir tu dibujo. Se publica solo en el Padlet con tu nombre y tu usuario. Uno por semana.'],
    ['Tu racha 🔥', 'Cada semana que subes tu dibujo, tu racha crece. ¡No dejes pasar una semana sin dibujar!'],
    ['Mientras esperas', 'Haz la <b>Chispa del día</b>, un ejercicio corto para calentar la mano. Abajo tienes también <b>Ranking</b>, <b>Amigos</b> y <b>Yo</b>.']
  ],
  subir: [['Subir tu dibujo', 'Toma la foto de tu dibujo o elígela de tu galería, ponle título y una descripción corta, y marca si es tradicional o digital. Solo dibujos 100 % tuyos y originales: sin fan art, copias, calcos, plagios ni IA (la IA solo vale como referencia).']],
  ranking: [['El ranking', 'Aquí ves cómo vas en cada categoría de premios y tus semanas para el Premio a la constancia. Compiten por los premios quienes viven en Venezuela.']],
  amigos: [
    ['Tus amigos', 'Busca a tus amigos por su usuario y mándales una solicitud.'],
    ['Rachas con amigos', 'Cuando los dos suben su dibujo la misma semana, crece la racha de los dos. Puedes saludarlos con un sticker una vez al día para animarlos.'],
    ['Tú decides', 'Con el botón ⋯ puedes quitar, bloquear o reportar a alguien. Si algo te hace sentir mal, cuéntaselo también a un adulto de confianza.']
  ],
  yo: [['Tu perfil', 'Aquí están tus datos, tu progreso y los avisos. Activa los avisos para que te recordemos antes del cierre. También puedes cambiar de guía o ver este tutorial otra vez.']],
  votar: [['La votación', 'Los 5 dibujos con más «Me gusta» en el Padlet son las finalistas. Tienes un voto, no se puede cambiar y no puedes votar por tu propio dibujo. Cierra el martes a las 9:00 p. m.']],
  club: [['Estrella del reto', PLAY ? 'Aquí ves las ventajas de Estrella del reto: el reto 24 horas antes, protectores para tu racha y tu estrella según los meses que llevas. Si ya eres miembro, vincula tu cuenta.' : 'Es la membresía de Patreon del reto: ves el reto 24 horas antes, tienes protectores para tu racha y tu estrella cambia según los meses que llevas.']],
  chispa: [['La Chispa del día', 'Es un mini reto para calentar la mano. Sale una nueva cada día: hazla cuando quieras.']]
};
function tutorial(clave, intento) {
  const pasos = TUTO[clave];
  if (!pasos || estaEn !== clave) return;
  const vistos = leer('tuto') || {};
  if (vistos[clave]) return;
  if (document.querySelector('.velo')) { if (!intento) setTimeout(() => tutorial(clave, 1), 4000); return; }   // hay otra ventana abierta
  vistos[clave] = true; guardar('tuto', vistos); ventanaAuto = true;
  const g = E.guia === 'tradi' ? 'Tradi' : 'Digi', emoji = E.guia === 'tradi' ? '✏️' : '💻';
  let i = 0;
  const html = () => {
    const [t, p] = pasos[i], ultimo = i === pasos.length - 1;
    return `<div class="tuto-guia"><img src="${imgGuia(E.guia)}" alt="${g}" width="96" height="92"><div class="tuto-b"><h2 id="v-h" tabindex="-1">${t.replace('{g}', g).replace('{e}', emoji)}</h2><p>${p}</p></div></div>
      ${pasos.length > 1 ? `<span class="pasos" aria-label="Paso ${i + 1} de ${pasos.length}">${pasos.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</span>` : ''}
      <button type="button" class="btn amarillo" data-sig>${ultimo ? '¡Entendido!' : 'Siguiente'}</button>
      ${!ultimo ? '<button type="button" class="enlace" data-saltar>Saltar</button>' : ''}`;
  };
  ventana(`<div class="tuto">${html()}</div>`, (velo, cerrar) => {
    const caja = velo.querySelector('.tuto');
    const conectar = () => {
      caja.querySelector('[data-sig]').addEventListener('click', () => {
        if (i === pasos.length - 1) return cerrar();
        i++; caja.innerHTML = html(); conectar(); caja.querySelector('h2').focus();
      });
      const sal = caja.querySelector('[data-saltar]'); if (sal) sal.addEventListener('click', cerrar);
    };
    conectar();
  }, true);
}

/* ---------- navegación ---------- */
let estaEn = '';
function ir(donde) {
  if (E.recargar && (donde === 'hoy' || donde === 'yo')) { E.recargar = false; location.reload(); return; }
  if (!E.sesion) return vistaBienvenida();
  if (!E.perfil || !E.perfil.completo) {
    if (ONB && E.onbPaso && E.borrador && E.borrador.usuario !== undefined) return onbPaso(E.onbPaso);
    E.borrador = { nombre: (E.perfil || {}).nombre || (ONB && (E.perfil || {}).sugerido) || '', usuario: (E.perfil || {}).usuario || '' };
    return ONB ? onbPaso('guia') : vistaPerfil();
  }
  if (E.perfil.mayor === 'No' && E.perfil.bloqueado === false && !E.perfil.nombre && !E.completando) {   // menor con permiso nuevo: completa sus datos
    if (ONB && !E.onbAutorizadoVisto) return onbAutorizado();   // 3 dic 2026: primero «¡Ya te autorizaron!»
    E.completando = true; E.borrador = { nombre: leer('nombreLocal') || '', usuario: E.perfil.usuario || '', mayor: 'No', venezuela: E.perfil.venezuela };
    return vistaPerfil();
  }
  if (pjObligatorio()) return vistaListo();   // personaje obligatorio después del primer dibujo (11 nov 2026)
  if ((donde === 'club' || donde === 'chispa') && estaEn !== donde) E.volverA = estaEn || 'hoy';
  estaEn = donde;
  if (donde === 'subir' && bloqueado()) { aviso(ERRORES.autorizacion); estaEn = 'hoy'; donde = 'hoy'; }
  if (donde === 'subir' && !(E.hoy && E.hoy.actual && !yaSubio())) { if (yaSubio()) aviso(ERRORES.ya_subiste); estaEn = 'hoy'; donde = 'hoy'; }
  /* 8 nov 2026: la sección queda en la dirección (#ranking, #amigos…) para que al recargar no vuelva a Hoy. */
  if (RUTAS.indexOf(donde) >= 0 || donde === 'subir') { try { history.replaceState(null, '', location.pathname + location.search + (donde === 'hoy' ? '' : '#' + donde)); } catch (x) {} }
  mostrar(donde);
  setTimeout(() => tutorial(donde), 700);
  if (donde === 'hoy' && leer('invitacion')) setTimeout(ventanaInvitacion, 1400);   // la primera vez en cada sección, el guía la explica
}
function mostrar(donde) {
  clearInterval(reloj);
  if (cerrarChispa) { cerrarChispa(); cerrarChispa = null; }
  if (donde === 'subir') return vistaSubir();
  if (donde === 'hoy') return vistaHoy();
  if (donde === 'yo') return vistaYo();
  if (donde === 'club') return vistaClub();
  if (donde === 'chispa') return vistaChispa();
  if (donde === 'ranking') return vistaRanking();
  if (donde === 'amigos') return vistaAmigos();
  if (donde === 'votar') return vistaVotar();
  return vistaPronto(donde);
}

const IR_AVISO = ['hoy', 'amigos', 'ranking', 'yo', 'club', 'votar'];
const RUTAS = IR_AVISO.concat('chispa');   // secciones que se recuerdan al recargar
/* 18 dic 2026: si la persona entró con ?canje=RCC-XXXXX (desde su Pase mensual del Club), lo canjea al instante al tener sesión. */
async function canjearPendiente() {
  const cod = leer('canjePendiente');
  if (!cod || !E.sesion) return;
  guardar('canjePendiente', null);
  const r = await api('club_codigo', { sesion: E.sesion, codigo: cod });
  if (r.ok && r.club) {
    E.club = r.club; guardar('club', E.club); E.hoy = null;
    ventana(`<h2 id="v-h" tabindex="-1">★ ¡Estrella del reto activada!</h2><p>${r.yaCanjeado ? 'Tu código <b>' + esc(cod) + '</b> ya estaba activado en tu cuenta.' : 'Canjeamos tu código <b>' + esc(cod) + '</b> y sumamos <b>+30 días</b> a tu membresía.'} Tienes Estrella del reto activa hasta el <b>${fechaCorta(r.club.hasta)}</b>.</p>`);
  } else if (r.error && r.error !== 'sesion') {
    aviso(textoError(r.error));
  }
}
async function iniciar() {
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); E.instalar = e; });
  if ('serviceWorker' in navigator) {
    /* 7 nov 2026: los teléfonos que dejaban la app abierta seguían con la versión vieja (por eso unos veían otra chispa).
       Ahora busca la versión nueva al volver a la app y, si llega, recarga sola cuando no estás dibujando ni subiendo. */
    navigator.serviceWorker.register('sw.js').then(reg => {
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
    }).catch(() => {});
    const habia = !!navigator.serviceWorker.controller;
    let recargando = false;
    const recargar = () => { if (recargando) return; recargando = true; location.reload(); };
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!habia) return;
      if (['subir', 'chispa', 'club', 'votar'].indexOf(estaEn) < 0 && !document.querySelector('.velo, .ban-ov, .club-modal')) recargar();
      else E.recargar = true;   // recarga en cuanto vuelva a Hoy
    });
  }
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { if (e.data && RUTAS.indexOf(e.data.ir) >= 0 && E.sesion) ir(e.data.ir); });   // 9 nov: también el aviso de la Chispa
  const params = new URLSearchParams(location.search), pedido = params.get('ir');   // al tocar un aviso
  const invita = pjUsuario(params.get('amigo') || '');   // enlace de invitación de un amigo
  const canje = String(params.get('canje') || '').trim().toUpperCase();   // enlace mágico del Pase mensual del Club
  if (/^[a-z0-9._]{3,30}$/.test(invita)) guardar('invitacion', invita);
  if (/^[A-Z0-9-]{4,24}$/.test(canje)) guardar('canjePendiente', canje);
  if (pedido || params.has('amigo') || params.has('canje')) history.replaceState(null, '', location.pathname);
  if (!E.sesion) return vistaBienvenida();
  const enHash = location.hash.slice(1);
  /* 3 dic 2026: «subir» también se recuerda: en Android el teléfono a veces cierra la app mientras eliges la foto en la galería
     y, al volver, la app arrancaba en Hoy. Ahora vuelve a «Subir mi dibujo» con lo que habías escrito. */
  ir(RUTAS.indexOf(pedido) >= 0 ? pedido : RUTAS.indexOf(enHash) >= 0 || enHash === 'subir' ? enHash : 'hoy');
  refrescarAvisos();
  canjearPendiente();
  const r = await api('perfil', { sesion: E.sesion });   // refresca los datos guardados en el teléfono
  if (r.ok) {
    E.perfil = r.perfil; guardar('perfil', E.perfil);
    if (!r.perfil.completo) ir('hoy');
    else if (r.recienMayor) ventana(`<h2 id="v-h" tabindex="-1">🎉 ¡Feliz cumpleaños número&nbsp;18!</h2><p>Desde hoy la app te trata como mayor de edad: puedes invitar amigos con tu enlace y, si quieres, agregar tu WhatsApp en Yo → Editar mis&nbsp;datos.</p>`);
  }
  else if (r.error === 'sesion') cerrarSesion(true);
}
/* 9 nov 2026 (iPhone, app instalada): al volver de una hoja del sistema (guardar o compartir la Chispa) la pantalla
   quedaba corrida: el menú de abajo a media pantalla y el encabezado bajo la barra de la hora. Al volver,
   se reacomoda la vista con un desplazamiento mínimo, que obliga al teléfono a recalcular lo que está fijo. */
function reacomodar() {
  requestAnimationFrame(() => {
    const y = window.scrollY;
    window.scrollTo(0, y + 1); window.scrollTo(0, y);
  });
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reacomodar(); });
window.addEventListener('focus', reacomodar);
window.addEventListener('pageshow', reacomodar);
if (window.visualViewport) window.visualViewport.addEventListener('resize', reacomodar);
iniciar();
