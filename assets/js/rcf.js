/* Reto Creativo Fest · funciones compartidas por todas las páginas.
   Lo único que normalmente hay que editar está en CONFIG y PRODUCTOS. */
const CONFIG = {
  whatsapp: '584120390423',                 // pedidos y pagos (sin + ni espacios)
  digi: 'https://t.me/RCFConsultasBot',        // consultas generales con Digi
  canalWhatsApp: 'https://whatsapp.com/channel/0029Vb0wgM92P59bPnVm2E2I',
  formularios: 'https://script.google.com/macros/s/AKfycbz7iiWdZ0010hK6RzA7ue_bhtcc1WKcoP6n_zEM4pW_QX4Itfimn_A1wtxXtmu3VLVK/exec',                          // URL de la Apps Script que guarda los formularios en Google Sheets
  premiosCSV: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRoZ3sjeDuqzJDcDGxVUPK02-uyf00qhaPcX6RXMR8n_ZcGunndTPLGgq5SRBAPp3bQrXWn3fa0nwFd/pub?gid=1238618466&single=true&output=csv',                           // hoja «Así van los premios» publicada como CSV en Google Sheets
  inscripcion: '',   // 27 nov 2026 (Diego): cupos del concurso agotados; antes https://forms.gle/i2NMCytXbv9Qxoen6. Vacío = ningún botón lleva al formulario
  padlet: 'https://padlet.com/retocreativofest/retomentemilenial-de-ilustracion-semanal-fase-i-3ra-temporad-s024nmvzl4iygc78wdeu',
  padletCalentamiento: 'https://padlet.com/retocreativofest/retomentemilenial-calentamiento-de-la-app-diciembre-2026-s025gs38bxms3dtfy067',   // 14 nov 2026: retos de calentamiento (1–15 dic)
  autorizacion: 'https://docs.google.com/forms/d/e/1FAIpQLSeTf_vZNjg5LU_mMs1X9tqmrgBddUGMDKuzvqV9U7NuXeXW7A/viewform', // Google Forms «Autorización del representante»
  patreon: 'https://www.patreon.com/RetoMenteMilenial',
  app: 'https://retocreativofest.com/app/', // enlace de la app (PWA). Se usa desde CONFIG.appDesde (antes, la web dice «Llega en diciembre»).
  appDesde: '2026-12-01T00:00:00-04:00',    // 30 nov: la app abre sola a medianoche y la web cambia sola a «Instálala» (igual que APP_APERTURA del servidor).
  preventaFin: '2026-11-30T00:00:00-04:00',   // 21 nov 2026 (Diego): desde el lunes 30 nov no se vende la Ruta creativa en línea ni hay inscripción en línea al concurso; se consulta la disponibilidad en el evento
  inventarioCSV: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vT_TQkWfk9iNvpJMbwrqfF5sJjWUHHTVbR_Z7uu3LcHF7i1UBXWO2GzcV1QWpabtnPQP-Qe3RC9nyHg/pub?gid=1751465250&single=true&output=csv',                        // 22 nov 2026 (Diego): pestaña «Inventario» del Sheet de pedidos publicada como CSV (columnas id · quedan). Vacío = se usan los números fijos de PRODUCTOS
  descargasCSV: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQFxVmq0IhRmPzZWYuFQw1vw9APeJ0Km_6OD_nPO55Vfmj4vP-q4oYapl_kIDDAH9EEEnnJuMcbev4l/pub?gid=1796897032&single=true&output=csv',                         // 6 dic 2026: pestaña «descargas_web» del Sheet «Formularios RCF WEB» publicada como CSV (una celda: cuentas con registro completo en la app, =COUNTA(app!F2:F), columna «usuario»). Vacío = el Inicio muestra el número fijo del HTML
  premiacionesEdad: true,                   // 28 nov 2026: true = la página Premiaciones muestra la edad de cada ganador (Diego confirmó que tiene autorización). En false no se ve (hay menores: LOPNNA)
  postEvento: '2026-12-06T00:00:00-04:00',  // desde esta fecha la web deja el festival atrás: sin concurso, «Bazar creativo» → «Planes de patrocinio» y todo apunta a la app
  premiosCSV2027: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vS6fo9pFeab6FLkjaZGivwzHtenKI-FiXMD8rLLoAvU1JlngyIN4aF5BHZ4wzpPy1HMJKQNyuzbA3Fp/pub?gid=1238618466&single=true&output=csv',   // «Así van los premios» del Tablero 2027 (3.ª temporada)
  premiosCSV2027Desde: '2027-01-12T21:30:00-04:00',   // desde aquí la web lee el Tablero 2027 (ya con el podio del Reto 1). Antes mostraría los datos de 2026
  retoWeb: 'https://script.google.com/macros/s/AKfycbxk2KkAccQuJHmErsKb8VTIrJtKTaiN3jgsIlue3S3hgVabA_BjcD3j8qQZ36hyBKzh4g/exec'                               // URL del Apps Script «Reto de la semana · web» (termina en /exec). Vacío = la tarjeta del reto no aparece.
};
if (CONFIG.premiacionesEdad) document.documentElement.classList.add('con-edad');
const POST_EVENTO = Date.now() >= Date.parse(CONFIG.postEvento);
if (Date.now() < Date.parse(CONFIG.appDesde)) CONFIG.app = '';   // antes de la apertura no hay enlace a la app
const APP_ABIERTA = !!CONFIG.app;
/* 11 nov 2026 (Stefany): desde el 6 dic la página del concurso lleva directo al Inicio (el concurso es de cada edición). */
if (POST_EVENTO && /(^|\/)concurso(\.html)?$/.test(location.pathname)) location.replace('index.html');
/* 28 nov 2026 (Diego): la página Premiaciones aparece el 6 dic; antes, su enlace directo lleva al Inicio (menú, pie y botón usan data-desde). */
if (!POST_EVENTO && /(^|\/)premiaciones(\.html)?$/.test(location.pathname)) location.replace('index.html');
if (CONFIG.premiosCSV2027 && Date.now() >= Date.parse(CONFIG.premiosCSV2027Desde)) CONFIG.premiosCSV = CONFIG.premiosCSV2027;   // 11 nov: cambio automático al Tablero 2027

const PRODUCTOS = [
  {id:'ruta', hasta:CONFIG.preventaFin, nombre:'Ruta creativa', desc:'Recorre el evento haciendo retos de dibujo y participa en un increíble sorteo con premios. Actividad apta para todo público.', precio:3, cat:'Actividades', modo:'disponible', color:'#FFFFFF', img:'assets/img/tienda-ruta-creativa-640.webp', imgStyle:'inset:auto;left:-4%;top:13%;width:92%;height:auto;object-fit:contain'},
  /* 22 nov 2026 (Diego): kit de arte y stickers. «disponibles» es el número de respaldo. Si CONFIG.inventarioCSV tiene
     la URL, la web toma «quedan» de la pestaña «Inventario» del Sheet de pedidos (baja sola al marcar «Pago confirmado»).
     Si el Sheet no responde, se usa este número. Con 0 el producto sale como «Agotado». */
  {id:'kit', hasta:CONFIG.preventaFin, nombre:'Kit de arte', desc:'Block de 36 hojas de cartulina (29\u00a0×\u00a020,5\u00a0cm) y una totebag temática del evento del mismo tamaño. Además: un lápiz, una borra y 3 stickers aleatorios del\u00a0evento.', precio:8, cat:'Para dibujar', modo:'disponible', disponibles:15, color:'#FFFFFF', img:'assets/img/tienda-kit-de-arte-640.webp'},
  {id:'stickers', hasta:CONFIG.preventaFin, nombre:'Pack de 5 stickers holográficos', desc:'Cinco stickers holográficos del Reto Creativo Fest en una plancha de 12\u00a0×\u00a011\u00a0cm.', precio:3, cat:'Stickers', modo:'disponible', disponibles:40, color:'#FFFFFF', img:'assets/img/tienda-stickers-holograficos-640.webp'},
  /* 22 nov 2026 (Diego): guantes ocultos hasta nuevo aviso. Para que vuelvan, borra «oculto:true,». */
  {id:'guante', oculto:true, hasta:CONFIG.preventaFin, nombre:'Guante y lápiz de dibujo', desc:'El combo perfecto para artistas digitales y tradicionales: evita las manchas de grasa en tus dibujos. Diferentes colores y tallas.', precio:8, cat:'Para dibujar', modo:'disponible', color:'#FFFFFF', img:'assets/img/tienda-guante-640.webp',
    opciones:{Color:['Lila','Verde menta','Negro'], Mano:['Diestro','Zurdo'], Talla:['Regular','Grande']}}
];
const ENCARGO = 'Bajo pedido · ~1 semana';
/* 22 nov 2026 (Diego): al agregar la Ruta creativa se abre el pedido y se recomiendan estos productos (los que estén a la venta y no estén ya en el carrito). */
const RECOMENDADOS = {ruta:['kit','stickers']};
const vigente = p => !p.oculto && (!p.hasta || Date.now() < Date.parse(p.hasta));   // la Ruta creativa solo se vende hasta el evento
/* 21 nov 2026 (Diego): desde el 30 nov la tienda se oculta hasta que haya productos nuevos. Basta con agregar a PRODUCTOS
   un producto sin «hasta» (o con una fecha futura) para que vuelvan el menú, el pie, el carrito y la página tienda.html. */
const TIENDA = PRODUCTOS.some(vigente);

/* Modo Play (21 nov 2026): si la página se abrió desde la app de Google Play (la app añade ?play=1), se esconden el precio
   de Estrella del reto, Patreon y los otros medios de pago del Club: Google no permite mandar a pagar fuera de su tienda.
   Vale para toda la visita en esa pestaña. En la web normal no cambia nada. Marca lo que no va en Play con data-no-play
   y lo que solo va en Play con data-solo-play hidden. */
const PLAY_WEB = (() => {
  const marca = /[?&]play=1(&|$)/.test(location.search);
  try { if (marca) sessionStorage.setItem('rcf.play', '1'); return marca || sessionStorage.getItem('rcf.play') === '1'; } catch(e){ return marca; }
})();
if (PLAY_WEB) document.documentElement.classList.add('play');
function wirePlay(){
  if (!PLAY_WEB) return;
  $$('[data-solo-play]').forEach(el => { el.hidden = false; });
  $$('[data-no-play], [data-link="patreon"]').forEach(el => {
    const padre = el.parentElement;
    (padre && padre.tagName === 'LI' && padre.children.length === 1 ? padre : el).remove();
  });
}

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => '$' + (Math.round(n * 100) / 100).toLocaleString('es-VE', {minimumFractionDigits: n % 1 ? 1 : 0, maximumFractionDigits: 2});
const waLink = msg => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
const store = {
  get(k, d){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
};

/* ---------- enlaces configurables ---------- */
function wireLinks(){
  $$('[data-wa]').forEach(a => { a.href = waLink(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-link]').forEach(a => {
    const k = a.dataset.link;
    if (k === 'patreon' && PLAY_WEB){ a.remove(); return; }
    if (k === 'canal' && !CONFIG.canalWhatsApp){ a.href = waLink('¡Hola! Quiero unirme al canal de WhatsApp del #RetoMenteMilenial.'); }
    else a.href = ({digi:CONFIG.digi, canal:CONFIG.canalWhatsApp, inscripcion:CONFIG.inscripcion, padlet:CONFIG.padlet, padletCalentamiento:CONFIG.padletCalentamiento, patreon:CONFIG.patreon, app:CONFIG.app, autorizacion:CONFIG.autorizacion})[k] || '#';
    a.target = '_blank'; a.rel = 'noopener';
  });
}

/* ---------- app: «próximamente» o «instálala» según CONFIG.app ---------- */
function wireApp(){
  const live = !!CONFIG.app;
  $$('[data-app-soon]').forEach(el => el.hidden = live);
  $$('[data-app-live]').forEach(el => el.hidden = !live);
}

/* ---------- menú en celular ---------- */
function wireMenu(){
  const b = $('#menuBtn'), top = $('.top');
  if (!b) return;
  b.addEventListener('click', () => { const open = !top.classList.contains('open'); top.classList.toggle('open', open); b.setAttribute('aria-expanded', open); });
}

/* ---------- carrito ---------- */
let cart = store.get('rcf-cart2', []);          // [{id, q, op:{Talla:'M'}}]
if (!Array.isArray(cart)) cart = [];
/* Seguridad: solo se aceptan productos que existen, cantidades enteras y opciones válidas (el carrito guardado se puede manipular). */
cart = cart.filter(l => l && PRODUCTOS.some(p => p.id === l.id && vigente(p)) && Number.isInteger(l.q) && l.q > 0 && l.q <= 99)
  .map(l => { const p = PRODUCTOS.find(x => x.id === l.id), op = {};
    Object.entries(p.opciones || {}).forEach(([k, vals]) => { op[k] = vals.includes(l.op && l.op[k]) ? l.op[k] : vals[0]; });
    return {id:l.id, q:l.q, op}; })
  .map(l => { const p = PRODUCTOS.find(x => x.id === l.id); return p.disponibles != null ? {...l, q:Math.min(l.q, p.disponibles)} : l; })
  .filter(l => l.q > 0);
const byId = id => PRODUCTOS.find(p => p.id === id);
const defaults = p => Object.fromEntries(Object.entries(p.opciones || {}).map(([k, v]) => [k, v[0]]));
const qtyOf = id => cart.filter(l => l.id === id).reduce((s, l) => s + l.q, 0);
const save = () => store.set('rcf-cart2', cart);
const tope = p => p.disponibles == null ? 99 : p.disponibles;   // no se pueden pedir más unidades de las disponibles
const agotado = p => p.disponibles === 0;

function drawerHTML(){
  return `<div class="scrim" id="scrim" hidden></div>
  <aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-labelledby="cart-h" hidden>
    <div class="dh"><h2 id="cart-h">Tu pedido</h2><button class="x" id="closeCart" type="button" aria-label="Cerrar carrito">✕</button></div>
    <div class="db">
      <div id="items"></div>
      <fieldset id="ship"><legend>¿Cómo lo recibes?</legend>
        ${POST_EVENTO ? '' : '<label class="opt"><input type="radio" name="entrega" id="e1" value="Retiro en el evento (sábado 5 de diciembre, FACES-UCV)" checked><span>Retiro en el evento<small>Sábado 5 de diciembre, FACES-UCV</small></span></label>'}
        <label class="opt"><input type="radio" name="entrega" id="e2" value="Envío nacional por MRW (cobro a destino)"${POST_EVENTO ? ' checked' : ''}><span>Envío nacional por MRW<small>Cobro a destino. Te pedimos los datos por mensaje</small></span></label>
      </fieldset>
      <label class="fl" for="nombre">Tu nombre<input id="nombre" type="text" autocomplete="name" placeholder="María Pérez"></label>
      <span class="err" id="nerr" hidden>Escribe tu nombre para enviar el pedido.</span>
      <label class="fl" for="nota">Nota (opcional)<textarea id="nota" rows="2" placeholder="Algo que debamos saber de tu pedido"></textarea></label>
    </div>
    <div class="df">
      <div class="tot"><span>Total <small>USD a tasa BCV</small></span><b id="total">$0</b></div>
      <p class="tot-bs" id="totalBs" hidden></p>
      <a class="send" id="send" href="#" target="_blank" rel="noopener" aria-disabled="true">${WA_ICON}Enviar pedido por WhatsApp</a>
      <p class="fine">Se abrirá WhatsApp con tu pedido listo. Todavía no has pagado nada: confirmamos disponibilidad y pago por mensaje.</p>
    </div>
  </aside>
  <div class="toast" id="toast" role="status" hidden></div>`;
}
const WA_ICON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.9 2.9 0 0 0-.9 2.2 5 5 0 0 0 1.1 2.7 11.5 11.5 0 0 0 4.4 3.9c1.6.7 2.3.8 3.1.7a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>';

function addOne(id){
  const p = byId(id); if (!p || agotado(p)) return;
  if (qtyOf(id) >= tope(p)){ toast(`Solo quedan ${p.disponibles}`); return; }
  const nuevo = !qtyOf(id);
  const line = cart.find(l => l.id === id);
  if (line) line.q++; else cart.push({id, q:1, op:defaults(p)});
  save(); renderAll();
  if (nuevo && RECOMENDADOS[id] && recos().length && $('#drawer') && $('#drawer').hidden) openCart();   // Ruta creativa: abre el pedido con los recomendados
  else toast(`${p.nombre} agregado al carrito`);
}
function removeOne(id){
  for (let i = cart.length - 1; i >= 0; i--) if (cart[i].id === id){ cart[i].q--; if (!cart[i].q) cart.splice(i, 1); break; }
  save(); renderAll();
}

/* Recomendados: los de RECOMENDADOS de lo que hay en el carrito, a la venta y que todavía no están en el carrito. */
function recos(){
  const ids = new Set(cart.flatMap(l => RECOMENDADOS[l.id] || []));
  return [...ids].map(byId).filter(p => p && vigente(p) && !agotado(p) && !qtyOf(p.id));
}
function badge(p){
  if (p.modo === 'encargo') return `<span class="badge enc">${ENCARGO}</span>`;
  if (agotado(p)) return '<span class="badge agot">Agotado</span>';
  return `<span class="badge">${p.disponibles != null ? `Quedan ${p.disponibles}` : 'Disponible'}</span>`;
}
function productCard(p){
  const q = qtyOf(p.id);
  return `<article class="prod" data-cat="${esc(p.cat)}"><div class="pic" style="--pc:${p.color}"><img src="${p.img}" alt="${esc(p.nombre)}" loading="lazy" decoding="async" width="600" height="600"${p.imgStyle ? ` style="${p.imgStyle}"` : ''}>${badge(p)}</div>
    <div class="b"><h3>${esc(p.nombre)}</h3><p>${esc(p.desc)}</p>
    <div class="row"><span class="price">${money(p.precio)}<small>USD BCV</small></span>${q
      ? `<div class="qty" aria-label="Cantidad de ${esc(p.nombre)} en el carrito"><button type="button" data-a="-" data-id="${p.id}" aria-label="Quitar uno">−</button><span>${q}</span><button type="button" data-a="+" data-id="${p.id}" aria-label="Agregar uno"${q >= tope(p) ? ' disabled' : ''}>+</button></div>`
      : agotado(p) ? '<span class="add agot" aria-disabled="true">Agotado</span>' : `<button class="add" type="button" data-a="+" data-id="${p.id}">Agregar</button>`}</div></div></article>`;
}
let filtro = 'Todo';
function renderProducts(){
  $$('[data-products]').forEach(g => {
    const withFilter = g.hasAttribute('data-filter');
    const list = PRODUCTOS.filter(vigente).filter(p => !withFilter || filtro === 'Todo' || p.cat === filtro);
    g.innerHTML = list.map(productCard).join('');
    $$('[data-a]', g).forEach(b => b.onclick = () => b.dataset.a === '+' ? addOne(b.dataset.id) : removeOne(b.dataset.id));
  });
  const fl = $('#filters');
  if (fl){
    const cats = ['Todo', ...new Set(PRODUCTOS.filter(vigente).map(p => p.cat))];
    fl.innerHTML = cats.map(c => `<button class="f" type="button" aria-pressed="${c===filtro}" data-c="${esc(c)}">${esc(c)}</button>`).join('');
    $$('.f', fl).forEach(b => b.onclick = () => { filtro = b.dataset.c; renderProducts(); });
  }
}
function message(){
  const ls = cart.filter(l => byId(l.id)); if (!ls.length) return '';
  const tot = ls.reduce((s, l) => s + byId(l.id).precio * l.q, 0);
  const nombre = $('#nombre').value.trim(), nota = $('#nota').value.trim();
  const entrega = $('input[name="entrega"]:checked').value;
  const enc = ls.some(l => byId(l.id).modo === 'encargo');
  return ['¡Hola! Quiero hacer este pedido en la tienda del Reto Creativo Fest:', '',
    ...ls.map(l => { const p = byId(l.id); const op = Object.entries(l.op || {}).map(([k, v]) => `${k}: ${v}`).join(', ');
      return `• ${l.q} × ${p.nombre}${op ? ` (${op})` : ''} · ${money(p.precio)} c/u = ${money(p.precio * l.q)}${p.modo==='encargo' ? ' · bajo pedido' : ''}`; }),
    '', `Total: ${money(tot)} USD (a tasa BCV)`, bsLinea(tot), `Entrega: ${entrega}`, nombre && `Nombre: ${nombre}`, nota && `Nota: ${nota}`,
    enc && '\nEntiendo que los productos bajo pedido tardan aproximadamente 1 semana.'].filter(x => x !== '' && x !== false && x != null).join('\n');
}
function renderCart(){
  const n = cart.reduce((s, l) => s + l.q, 0);
  $$('.cartbtn .n').forEach(el => el.textContent = n);
  const box = $('#items'); if (!box) return;
  const rs = recos();
  const reco = rs.length ? `<div class="reco"><h3 class="reco-h">Recomendados para tu Ruta&nbsp;creativa</h3>${rs.map(p => `<div class="item"><img class="thumb" src="${p.img}" alt="" loading="lazy" width="56" height="56" style="background:${p.color}"><div><h3>${esc(p.nombre)}</h3><small>${money(p.precio)}${p.disponibles != null ? ` · quedan ${p.disponibles}` : ''}</small></div><div class="r"><button class="add" type="button" data-reco="${p.id}">Agregar</button></div></div>`).join('')}</div>` : '';
  box.innerHTML = (cart.length ? cart.map((l, i) => { const p = byId(l.id); if (!p) return '';
    const opts = Object.entries(p.opciones || {}).map(([k, vals]) => `<label><span class="sr">${esc(k)} de ${esc(p.nombre)}</span><select data-i="${i}" data-k="${esc(k)}" aria-label="${esc(k)}">${vals.map(v => `<option${l.op && l.op[k]===v?' selected':''}>${esc(v)}</option>`).join('')}</select></label>`).join('');
    return `<div class="item"><img class="thumb" src="${p.img}" alt="" loading="lazy" width="56" height="56" style="background:${p.color}"><div><h3>${esc(p.nombre)}</h3><small>${money(p.precio)} c/u${p.modo==='encargo' ? ' · ' + ENCARGO : ''}</small></div>
      <div class="r"><div class="qty"><button type="button" data-c="-" data-i="${i}" aria-label="Quitar uno">−</button><span>${l.q}</span><button type="button" data-c="+" data-i="${i}" aria-label="Agregar uno">+</button></div><button class="rm" type="button" data-rm="${i}">Eliminar</button></div>
      ${opts ? `<div class="opts">${opts}${p.opciones ? `<button class="rm" type="button" data-dup="${i}">+ Agregar otro con distintas opciones</button>` : ''}</div>` : ''}</div>`; }).join('')
    : '<p class="empty">Tu carrito está vacío.<br>Agrega productos para armar tu pedido.</p>') + reco;
  $$('[data-reco]', box).forEach(b => b.onclick = () => addOne(b.dataset.reco));
  $$('[data-c]', box).forEach(b => b.onclick = () => { const l = cart[+b.dataset.i];
    if (b.dataset.c === '+' && qtyOf(l.id) >= tope(byId(l.id))){ toast(`Solo quedan ${byId(l.id).disponibles}`); return; }
    l.q += b.dataset.c === '+' ? 1 : -1; if (!l.q) cart.splice(+b.dataset.i, 1); save(); renderAll(); });
  $$('[data-rm]', box).forEach(b => b.onclick = () => { cart.splice(+b.dataset.rm, 1); save(); renderAll(); });
  $$('[data-dup]', box).forEach(b => b.onclick = () => { const l = cart[+b.dataset.dup]; cart.splice(+b.dataset.dup + 1, 0, {id:l.id, q:1, op:{...l.op}}); save(); renderAll(); });
  $$('select', box).forEach(s => s.onchange = () => { cart[+s.dataset.i].op[s.dataset.k] = s.value; save(); updateLink(); });
  const tot = cart.reduce((s, l) => s + (byId(l.id)?.precio || 0) * l.q, 0);
  $('#total').textContent = money(tot);
  const bs = $('#totalBs'), t = tasaVigente();
  bs.hidden = !(t && tot);
  if (t && tot) bs.textContent = `Equivale a ${bolivares(tot * t.tasa)} (tasa BCV del ${fechaCorta(t.fecha)}: ${bolivares(t.tasa)} por dólar). Monto referencial: se confirma al pagar.`;
  $('#ship').hidden = !cart.length;
  updateLink();
}
function updateLink(){
  const msg = message(), ok = !!msg && !!$('#nombre').value.trim(), a = $('#send');
  a.setAttribute('aria-disabled', String(!ok));
  a.href = ok ? waLink(msg) : '#';
}
function renderAll(){ renderProducts(); renderCart(); }

let lastFocus;
function openCart(){ lastFocus = document.activeElement; $('#drawer').hidden = false; $('#scrim').hidden = false; $('#closeCart').focus(); document.body.style.overflow = 'hidden'; }
function closeCart(){ $('#drawer').hidden = true; $('#scrim').hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
let tt; function toast(t){ const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(tt); tt = setTimeout(() => el.hidden = true, 1800); }

function wireCart(){
  document.body.insertAdjacentHTML('beforeend', drawerHTML());
  $$('.cartbtn').forEach(b => b.onclick = openCart);
  $('#closeCart').onclick = closeCart; $('#scrim').onclick = closeCart;
  $('#drawer').addEventListener('keydown', e => { if (e.key === 'Escape') closeCart(); });
  $('#nombre').addEventListener('input', () => { $('#nerr').hidden = true; updateLink(); });
  $('#nota').addEventListener('input', updateLink);
  $$('input[name="entrega"]').forEach(r => r.addEventListener('change', updateLink));
  $('#send').addEventListener('click', e => { if ($('#send').getAttribute('aria-disabled') === 'true'){ e.preventDefault(); if (cart.length) $('#nerr').hidden = false; } });
  if (location.hash === '#carrito') openCart();
}

/* ---------- total en bolívares (22 nov 2026, Diego) ----------
   data/bcv.json lo actualiza solo .github/workflows/bcv.yml cada 6 horas: {tasa, fecha}.
   Si la tasa tiene más de 5 días (la fuente falló), no se muestra el monto en Bs para no dar uno viejo. */
let BCV = null;
const tasaVigente = () => BCV && BCV.tasa > 0 && (Date.now() - Date.parse(BCV.fecha + 'T00:00:00-04:00')) < 5 * 864e5 ? BCV : null;
const bolivares = n => 'Bs. ' + n.toLocaleString('es-VE', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const fechaCorta = f => f.slice(8, 10) + '/' + f.slice(5, 7) + '/' + f.slice(0, 4);
function bsLinea(tot){
  const t = tasaVigente();
  return t ? `Total en bolívares: ${bolivares(tot * t.tasa)} (tasa BCV del ${fechaCorta(t.fecha)}: ${bolivares(t.tasa)} por dólar; referencial)` : null;
}
function wireBcv(){
  fetch('data/bcv.json', {cache:'no-store'}).then(r => r.ok ? r.json() : Promise.reject()).then(d => {
    if (+d.tasa > 0 && /^\d{4}-\d{2}-\d{2}$/.test(d.fecha)){ BCV = {tasa:+d.tasa, fecha:d.fecha}; if ($('#items')) renderCart(); }
  }).catch(() => {});
}

/* ---------- inventario desde el Sheet de pedidos (22 nov 2026) ----------
   La pestaña «Inventario» publicada como CSV tiene dos columnas: id (kit, stickers…) y quedan (número).
   Solo se publica esa pestaña: las respuestas del formulario tienen datos personales y nunca se publican. */
function wireInventario(){
  if (!CONFIG.inventarioCSV) return;
  fetch(CONFIG.inventarioCSV, {cache:'no-store'}).then(r => r.ok ? r.text() : Promise.reject()).then(t => {
    let cambio = false;
    t.split(/\r?\n/).forEach(linea => {
      const [id, n] = linea.split(',').map(x => x.replace(/^"|"$/g, '').trim());
      const p = byId(id), q = Number(n);
      if (p && p.disponibles != null && n !== '' && Number.isInteger(q) && q >= 0 && q !== p.disponibles){ p.disponibles = q; cambio = true; }
    });
    if (!cambio) return;
    cart = cart.map(l => ({...l, q:Math.min(l.q, tope(byId(l.id)))})).filter(l => l.q > 0);
    save(); renderAll();
  }).catch(() => {});   // si el Sheet no responde, quedan los números fijos de PRODUCTOS
}

/* ---------- consultas generales con Digi en Telegram ---------- */
function wireFloat(){
  const a = document.createElement('a');
  a.className = 'digifloat'; a.href = CONFIG.digi; a.target = '_blank'; a.rel = 'noopener';
  a.setAttribute('aria-label', 'Hablar con Digi en Telegram (abre otra pestaña)');
  a.innerHTML = '<span class="digifloat-bubble" aria-hidden="true">Soy <strong>Digi</strong><br>¿Te ayudo?</span><span class="digifloat-avatar"><img src="assets/img/digi-ayuda.webp" alt="" width="88" height="88" decoding="async"></span>';
  document.body.appendChild(a);
}

/* ---------- seguidores del canal de WhatsApp ----------
   data/canal.json lo actualiza solo la tarea programada de GitHub (.github/workflows/canal.yml). */
function wireCanal(){
  const els = $$('#canalCount, [data-canal-count]'); if (!els.length) return;
  fetch('data/canal.json', {cache:'no-store'}).then(r => r.ok ? r.json() : Promise.reject()).then(d => {
    const n = Math.floor((+d.seguidores || 0) / 100) * 100;
    if (n >= 1000) els.forEach(el => el.textContent = '+' + n.toLocaleString('es-VE'));
  }).catch(() => {});
}

/* ---------- descargas de la app en el Inicio (6 dic 2026) ----------
   El número sale de la pestaña «descargas_web» (=COUNTA(app!F2:F): cuentas con usuario, es decir, registro completo) publicada como CSV. Google sirve ese CSV desde su caché
   (se actualiza cada ~5 min), así que cada visita NO ejecuta Apps Script ni gasta cuota. Si falla, queda el número fijo del HTML. */
function wireDescargas(){
  const els = $$('[data-descargas]'); if (!els.length || !CONFIG.descargasCSV) return;
  fetch(CONFIG.descargasCSV, {cache:'no-store'}).then(r => r.ok ? r.text() : Promise.reject()).then(t => {
    const m = t.match(/\d+/); const n = m ? Number(m[0]) : 0;
    if (n >= 1000) els.forEach(el => el.textContent = '+' + n.toLocaleString('es-VE'));
  }).catch(() => {});
}

/* ---------- Premiaciones: menú desplegable (6 dic 2026) ----------
   Si el enlace trae #edicion (p. ej. premiaciones.html#retober-2025), se abren la temporada y la edición. */
function wirePremDesplegable(){
  if (!document.querySelector('.ptemp')) return;
  const abrir = () => {
    const id = decodeURIComponent(location.hash.slice(1)); if (!id) return;
    const el = document.getElementById(id); if (!el) return;
    for (let d = el; d; d = d.parentElement) if (d.tagName === 'DETAILS') d.open = true;
    el.scrollIntoView();
  };
  abrir(); window.addEventListener('hashchange', abrir);
}

/* ---------- Patrocinio: desplegar las demás marcas aliadas ---------- */
function wireMasMarcas(){
  $$('[data-mas-marcas]').forEach(btn => {
    const panel = document.getElementById(btn.dataset.masMarcas);
    if (!panel) return;
    const plus = btn.querySelector('.aliados-plus');
    const tit = btn.querySelector('.aliados-mas-txt strong');
    const titOrig = tit ? tit.textContent : '';
    btn.addEventListener('click', () => {
      const abrir = panel.hidden;
      panel.hidden = !abrir;
      btn.setAttribute('aria-expanded', abrir ? 'true' : 'false');
      if (plus) plus.textContent = abrir ? '−' : '+';
      if (tit) tit.textContent = abrir ? 'Ocultar marcas' : titOrig;
    });
  });
}

/* ---------- formularios de captación ----------
   Envían los datos a CONFIG.formularios (Apps Script → Google Sheets).
   Mientras no exista esa URL, el envío abre WhatsApp con los datos escritos. */
function wireForms(){
  /* «Todas las anteriores» (7 nov 2026): marca o desmarca todas las opciones del grupo; si quitas una, se desmarca sola. */
  $$('[data-todas]').forEach(t => {
    const grupo = () => $$('input[name="' + t.dataset.todas + '"]', t.form);
    t.addEventListener('change', () => grupo().forEach(i => { i.checked = t.checked; }));
    grupo().forEach(i => i.addEventListener('change', () => { t.checked = grupo().every(x => x.checked); }));
  });
  /* Formularios con fecha de cierre (data-cierre): después de esa fecha se ocultan y se muestra el aviso de cierre. */
  $$('form[data-cierre]').forEach(f => { if (Date.now() >= Date.parse(f.dataset.cierre)){ f.hidden = true; const c = f.parentElement.querySelector('.press-closed'); if (c) c.hidden = false; } });
  $$('form[data-form]').forEach(f => f.addEventListener('submit', async e => {
    e.preventDefault();
    const err = $('.ferr', f), ok = $('.fok', f), btn = $('button[type=submit]', f);
    err.hidden = true;
    if (f.website.value) return;                         // trampa para bots
    const bad = $$('[required]', f).find(i => i.type === 'checkbox' ? !i.checked : !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)));
    if (bad){ err.textContent = bad.type === 'checkbox' ? 'Marca la casilla de aceptación para enviar.' : bad.type === 'email' ? 'Revisa tu correo: parece incompleto.' : 'Completa los campos obligatorios.'; err.hidden = false; bad.focus(); return; }
    if (f.dataset.form === 'marcas' && !$$('input[name=interes]:checked', f).length){ err.textContent = 'Marca al menos una opción en «Me interesa».'; err.hidden = false; return; }
    if (f.dataset.form === 'asistencia' && !$$('input[name=vienes]:checked', f).length){ err.textContent = 'Marca al menos una opción en «¿A qué vienes?».'; err.hidden = false; return; }
    const data = new URLSearchParams({formulario: f.dataset.form, pagina: location.pathname});
    new FormData(f).forEach((v, k) => { if (k !== 'website') data.set(k, data.has(k) ? data.get(k) + ', ' + v : v); });
    if (!CONFIG.formularios){
      const lines = [...data].filter(([k]) => !['formulario','pagina','consentimiento'].includes(k)).map(([k, v]) => `${k}: ${v}`);
      window.open(waLink((f.dataset.form === 'avisame' ? '¡Hola! Quiero que me avisen de la próxima edición del Reto Creativo Fest.' : '¡Hola! Soy una marca interesada en el Reto Creativo Fest.') + '\n' + lines.join('\n')), '_blank', 'noopener');
      return;
    }
    btn.disabled = true; btn.textContent = 'Enviando…';
    try {
      await fetch(CONFIG.formularios, {method:'POST', mode:'no-cors', body:data});
      f.reset(); $$('.fl, fieldset, .check, button[type=submit]', f).forEach(el => el.hidden = true); ok.hidden = false;
    } catch(x){
      err.textContent = 'No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.'; err.hidden = false;
      btn.disabled = false; btn.textContent = f.dataset.form === 'avisame' ? 'Quiero que me avisen' : f.dataset.form === 'asistencia' ? 'Voy a ir' : 'Enviar mis datos';
    }
  }));
}

/* ---------- seguidores de Instagram y TikTok (Bazar creativo) ----------
   data/redes.json: TikTok lo actualiza solo .github/workflows/redes.yml; Instagram se edita a mano si la lectura falla. */
function wireRedes(){
  if (!$('#igTotal')) return;
  const fmt = n => Math.floor(n / 100) * 100;
  const es = n => n.toLocaleString('es-VE');
  fetch('data/redes.json', {cache:'no-store'}).then(r => r.ok ? r.json() : Promise.reject()).then(d => {
    [['ig','instagram'],['tt','tiktok']].forEach(([k, red]) => {
      const rcf = +d[red]?.retocreativofest?.seguidores || 0, mm = +d[red]?.mentemilenial?.seguidores || 0;
      if (rcf) $('#' + k + 'Rcf').textContent = es(fmt(rcf));
      if (mm) $('#' + k + 'Mm').textContent = es(fmt(mm));
      if (rcf + mm) $('#' + k + 'Total').textContent = '+' + es(fmt(rcf + mm));
    });
  }).catch(() => {});
}

/* ---------- cuenta regresiva al Reto Creativo Fest ----------
   <div data-cuenta="2026-12-05T10:00:00-04:00" data-fin="2026-12-05T16:00:00-04:00">. Para la próxima edición solo se cambian esas fechas. */
function wireCuenta(){
  const el = $('[data-cuenta]'); if (!el) return;
  const inicio = Date.parse(el.dataset.cuenta), fin = Date.parse(el.dataset.fin || el.dataset.cuenta);
  const n = {d:$('[data-u="d"]', el), h:$('[data-u="h"]', el), m:$('[data-u="m"]', el), s:$('[data-u="s"]', el)};
  const dos = v => String(v).padStart(2, '0');
  let t = null;
  const tick = () => {
    const ahora = Date.now(), falta = inicio - ahora;
    if (falta <= 0){
      clearInterval(t);
      if (ahora < fin){ el.classList.add('envivo'); $('.cuenta-t', el).textContent = '¡Es hoy! Estamos en FACES-UCV hasta las 4:00 p. m.'; }
      else el.closest('section').hidden = true;
      return;
    }
    const seg = Math.floor(falta / 1000);
    n.d.textContent = Math.floor(seg / 86400); n.h.textContent = dos(Math.floor(seg % 86400 / 3600));
    n.m.textContent = dos(Math.floor(seg % 3600 / 60)); n.s.textContent = dos(seg % 60);
  };
  tick(); t = setInterval(tick, 1000);
}

/* ---------- contenido con fecha ----------
   data-hasta="FECHA": se quita desde esa fecha. data-desde="FECHA": solo aparece desde esa fecha.
   Así los precios de preventa cambian solos al regular sin tener que editar la web ese día. */
function wireFechas(){
  const aplicar = () => {
    const ahora = Date.now();
    $$('[data-hasta]').forEach(el => { if (ahora >= Date.parse(el.dataset.hasta)) el.remove(); });
    $$('[data-desde]').forEach(el => { el.hidden = ahora < Date.parse(el.dataset.desde); });
  };
  aplicar();
  const prox = [...$$('[data-hasta]'), ...$$('[data-desde]')].map(el => Date.parse(el.dataset.hasta || el.dataset.desde) - Date.now()).filter(t => t > 0 && t < 864e5);
  if (prox.length) setTimeout(aplicar, Math.min(...prox) + 500);   // por si alguien tiene la página abierta justo a medianoche
}

/* ---------- clics en los logos de patrocinantes ----------
   Cada toque se anota en el Sheet (pestaña «clics_patrocinantes»; total por marca en «clics_resumen»).
   Solo se envía la marca y la página: nada de la persona. sendBeacon no frena la ida a Instagram. */
function wireClics(){
  $$('a.patro-card').forEach(a => a.addEventListener('click', () => {
    if (!CONFIG.formularios) return;
    const marca = ($('img', a) || {}).alt || '';
    const datos = new URLSearchParams({formulario:'clic', marca, pagina:location.pathname});
    try { if (!(navigator.sendBeacon && navigator.sendBeacon(CONFIG.formularios, datos))) fetch(CONFIG.formularios, {method:'POST', mode:'no-cors', body:datos, keepalive:true}); } catch(e){}
  }));
}

/* ---------- después del festival (CONFIG.postEvento) ----------
   Menú y pie de página iguales en todas las páginas: se quita el concurso, «Bazar creativo» pasa a «Patrocinio»
   y aparece «Descarga la app». El contenido de cada página cambia con data-hasta / data-desde. */
/* 30 nov 2026 (Stefany): del 1 al 5 dic la web sigue en modo festival, pero ya anuncia la app:
   «Descarga la app» en el menú y la franja amarilla arriba en todas las páginas (también en el Inicio). */
function wireAppAbierta(){
  if (!APP_ABIERTA || POST_EVENTO) return;
  const enApp = /la-app/.test(location.pathname);
  const ini = $('.nav a[href="index.html"]');
  if (ini) ini.insertAdjacentHTML('afterend', `<a class="nav-app" href="la-app.html"${enApp ? ' aria-current="page"' : ''}>Descarga la app</a>`);
  const main = $('#main');
  if (main && !enApp) main.insertAdjacentHTML('afterbegin',
    '<a class="appband" href="la-app.html#instalar"><b>¡Ya está aquí la app del #RetoMenteMilenial!</b><span>Sube tu dibujo, cuida tu racha y vota. Descárgala gratis →</span></a>');
}

function wirePostEvento(){
  if (!POST_EVENTO) return;
  document.documentElement.classList.add('post-evento');
  $$('.nav a[href="concurso.html"], .foot a[href="concurso.html"], .foot a[href="index.html#programa"], .foot a[href="index.html#prensa"]').forEach(a => (a.closest('li') || a).remove());
  $$('.nav a[href="bazar-creativo.html"]').forEach(a => a.textContent = 'Patrocinio');
  $$('.foot a[href="bazar-creativo.html"]').forEach(a => a.textContent = 'Planes de patrocinio');
  /* 9 nov 2026 (Stefany): la Tienda sale del menú y en su lugar va la página de la app y Estrella del reto.
     La tienda sigue en el pie mientras haya productos a la venta (ver TIENDA). */
  $$('.nav a[href="tienda.html"]').forEach(a => a.remove());
  const enApp = /la-app/.test(location.pathname);
  const ini = $('.nav a[href="index.html"]');
  if (ini) ini.insertAdjacentHTML('afterend', `<a class="nav-app" href="la-app.html"${enApp ? ' aria-current="page"' : ''}>Descarga la app</a>`);
  $$('.foot a[data-link="canal"]').forEach(a => { const li = a.closest('li'); if (li) li.insertAdjacentHTML('beforebegin', '<li><a href="la-app.html">La app y Estrella del reto</a></li>'); });
  $$('.foot .fgrid > div:first-child p').forEach(p => p.innerHTML = 'Edición 2027 · #RetoMenteMilenial<br>Festival, clubes presenciales y app oficial');
  if (/bazar-creativo/.test(location.pathname)) document.title = 'Planes de patrocinio · Reto Creativo Fest';
  if (/concurso/.test(location.pathname)) document.title = 'Concurso de dibujo · 4.ª edición · Reto Creativo Fest';
  /* 11 nov 2026: el Inicio ya es todo sobre la app (portada con «Descargar la app»), así que ahí no va la franja amarilla
     (eran tres invitaciones a descargar en la primera pantalla) y la pestaña deja de decir «2026». */
  const enInicio = /(^|\/)(index\.html)?$/.test(location.pathname);
  if (enInicio) document.title = 'Reto Creativo Fest · Dibuja cada semana con el #RetoMenteMilenial';
  const main = $('#main');
  if (main && !enInicio && !/reto-semanal|la-app/.test(location.pathname)) main.insertAdjacentHTML('afterbegin',
    '<a class="appband" href="la-app.html"><b>Nueva app del #RetoMenteMilenial</b><span>Mira el reto de la semana, sube tu dibujo y cuida tu racha. Gratis →</span></a>');
}

/* ---------- reto de la semana (desde la 3.ª temporada) ----------
   CONFIG.retoWeb devuelve solo el reto que ya es público (miércoles 8:00 p. m.): los de Estrella del reto y los futuros nunca llegan a la web.
   Se dibuja en cada [data-reto-web]. */
const MESES_W = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const DIAS_W = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
function cuandoW(iso){
  const d = new Date(new Date(iso).getTime() - 4 * 36e5);   // hora de Caracas (UTC−4), sin depender del teléfono
  let h = d.getUTCHours(); const m = String(d.getUTCMinutes()).padStart(2, '0'), pm = h >= 12; h = h % 12 || 12;
  return `${DIAS_W[d.getUTCDay()]} ${d.getUTCDate()} de ${MESES_W[d.getUTCMonth()]} a las ${h}:${m} ${pm ? 'p. m.' : 'a. m.'}`;
}
function wireRetoWeb(){
  const cajas = $$('[data-reto-web]'), galerias = $$('[data-galeria-ganador]');
  if ((!cajas.length && !galerias.length) || !CONFIG.retoWeb) return;
  const appBtn = '<a class="btn b-yellow" href="la-app.html">Participa desde la app</a>';
  const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
  const icoCorona = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.5 17.5L5 7.5l4.4 4.2L12 5.5l2.6 6.2L19 7.5l1.5 10H3.5z" fill="#FFFFFF" stroke="#0B0B0F" stroke-width="2.1" stroke-linejoin="round"/><rect x="4" y="17.5" width="16" height="2.4" rx="1.1" fill="#0B0B0F"/></svg>';
  const icoReloj = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="13" r="7.5" fill="#FFFFFF" stroke="#0B0B0F" stroke-width="2.2"/><path d="M12 9.2V13l2.6 1.8" stroke="#0B0B0F" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.2 6.8L7.2 4.2M19.8 6.8l-3-2.6" stroke="#0B0B0F" stroke-width="2.3" stroke-linecap="round"/><path d="M7.5 19.5l-1.5 1.8M16.5 19.5l1.5 1.8" stroke="#0B0B0F" stroke-width="2.1" stroke-linecap="round"/></svg>';
  const icoChispa = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M10.5 3l2.1 5.8 5.8 2.1-5.8 2.1-2.1 5.8-2.1-5.8-5.8-2.1 5.8-2.1z" fill="#FFD60A" stroke="#0B0B0F" stroke-width="2" stroke-linejoin="round"/><path d="M18.6 14.5l.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8z" fill="#FFFFFF" stroke="#0B0B0F" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  const spDuo = '<svg class="duo-sp" style="top:20px;left:22px;width:22px;height:22px" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 2 C54 34 66 46 98 50 C66 54 54 66 50 98 C46 66 34 54 2 50 C34 46 46 34 50 2Z" fill="#FFD60A"/></svg><svg class="duo-sp" style="bottom:68px;right:24px;width:16px;height:16px" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 2 C54 34 66 46 98 50 C66 54 54 66 50 98 C46 66 34 54 2 50 C34 46 46 34 50 2Z" fill="#84D7DF"/></svg>';
  fetch(CONFIG.retoWeb, {cache:'no-store'}).then(r => r.ok ? r.json() : Promise.reject()).then(d => {
    if (!d || !d.ok) return;
    // Galería de dibujos + ganador del reto pasado (30 dic 2026)
    const g = d.ganador;
    if (g && g.img && /^https:\/\//.test(g.img) && galerias.length){
      const padKey = g.temporada === 'Calentamiento' ? 'padletCalentamiento' : 'padlet';
      const votosTxt = [g.votos ? g.votos + ' votos' : '', g.meGusta ? g.meGusta + ' «Me gusta» en el Padlet' : ''].filter(Boolean).join(' · ');
      galerias.forEach(card => {
        const win = card.querySelector('.duo-win-box');
        if (!win) return;
        win.setAttribute('data-link', padKey);
        const pillCls = card.closest('.reto-sec') ? 'duo-pill c' : 'duo-pill';
        win.innerHTML = `<span class="${pillCls}">${icoCorona}Ganador del reto pasado · Semana ${esc(g.semana)}</span>
          <div class="duo-art"><img src="${esc(g.img)}" alt="Dibujo ganador de ${esc(g.titulo || 'la semana')}" loading="lazy" decoding="async"></div>
          <div><div class="duo-who">${esc(g.titulo || 'Ganador del reto pasado')}</div>${g.tema ? `<div class="duo-sub">Reto pasado: ${esc(g.tema)}</div>` : ''}</div>`;
        const im = win.querySelector('img');
        if (im) im.addEventListener('error', () => card.classList.add('sin-win'));
        const meta = card.querySelector('.duo-note');
        if (meta && votosTxt){ meta.textContent = votosTxt; meta.hidden = false; }
        card.classList.remove('sin-win');
      });
    }
    const ahora = Date.parse(d.ahora) || Date.now(), r = d.reto;
    let html = '';
    const cal = r && r.temporada === 'Calentamiento';   // 14 nov 2026: retos de calentamiento (no suman puntos)
    const padActivo = cal ? 'padletCalentamiento' : 'padlet';
    $$('a[data-link="padlet"], a[data-link="padletCalentamiento"]').forEach(a => {
      if (!a.classList.contains('duo-win-box')) a.setAttribute('data-link', padActivo);
    });
    if (r && ahora < Date.parse(r.cierre)){
      const m = r.marca;
      const topIco = m && m.logo ? `<img class="duo-logo" src="${esc(m.logo)}" alt="${esc(m.nombre || 'Marca aliada')}" width="76" height="76">` : `<span class="duo-ico c">${icoChispa}</span>`;
      const premioTxt = m && m.nombre ? (m.premio || m.nombre) : '7 días Estrella del reto';
      html = `${spDuo}<div class="duo-top">${topIco}<span class="duo-pill c">${cal ? 'Reto de calentamiento ' + esc(r.semana) : 'Reto activo · Semana ' + esc(r.semana)}</span>
        <h2>${esc(r.tema)}</h2><p>${esc(r.descripcion)}</p>
        <div class="duo-date">Cierra el ${esc(cuandoW(r.cierre))}</div>
        <div class="duo-chips"><div class="duo-chip"><b>Premio semanal</b><span>${esc(premioTxt)}</span></div><div class="duo-chip"><b>100 % original</b><span>Digital o tradicional</span></div></div></div>
        <div class="duo-bot">${appBtn}<span class="duo-note">${m && m.nombre ? 'Patrocinado por ' + esc(m.nombre) : 'Sube tu dibujo desde la app oficial'}</span></div>`;
    } else if (d.proximo){
      html = `${spDuo}<div class="duo-top"><span class="duo-ico">${icoReloj}</span><span class="duo-pill">Próximo reto</span>
        <h2>${r ? 'Muy pronto sale el nuevo reto semanal' : 'Muy pronto empieza la Edición 2027'}</h2>
        <div class="duo-date">${esc(cap(cuandoW(d.proximo)))}</div>
        <p>Instala la app para enterarte primero y recibe el aviso en cuanto abra.</p>
        <div class="duo-chips"><div class="duo-chip"><b>Cada miércoles</b><span>8:00 p. m. hora VE</span></div><div class="duo-chip"><b>Estrella del reto</b><span>Acceso 24 h antes</span></div></div></div>
        <div class="duo-bot">${appBtn}<span class="duo-note">Participar en el reto semanal es gratis siempre</span></div>`;
    }
    if (html && cajas.length){
      const al = d.aliados || [];
      const franja = al.length ? `<div class="aliados-web duo-al"><div class="aw-t"><b>Descuentos para la comunidad</b><span>Los códigos están en la app del reto. Descárgala gratis para usarlos.</span></div><ul>${al.map(x => `<li>${x.logo ? `<img src="${esc(x.logo)}" alt="" height="40">` : ''}<span><b>${esc(x.nombre)}</b>${x.descuento ? ': ' + esc(x.descuento) : ''}</span></li>`).join('')}</ul><a class="btn b-yellow" href="la-app.html">Descargar la app</a></div>` : '';
      cajas.forEach(c => {
        const sec = c.closest('.reto-sec');
        if (sec && sec.hasAttribute('data-solo-post') && !POST_EVENTO) return;   // en el inicio, solo después del festival
        if (sec && sec.dataset.retoDesde && Date.now() < Date.parse(sec.dataset.retoDesde)) return;
        c.innerHTML = html; c.hidden = false; if (sec) sec.hidden = false;
        const duo = c.closest('.reto-duo');
        if (franja && duo && !duo.nextElementSibling) duo.insertAdjacentHTML('afterend', franja);
      });
    }
    wireLinks();
  }).catch(() => {});
}

/* ---------- tienda oculta y mapa de la Ruta (30 nov 2026) ---------- */
function wireTienda(){
  if (Date.now() >= Date.parse(CONFIG.preventaFin)){   // Diego: el mapa ocupa el lugar de la tienda, justo antes de las charlas
    const mapa = $('#mapa-ruta'), charlas = $('#charlas');
    if (mapa && charlas) charlas.before(mapa);
  }
  if (TIENDA) return;
  if (/(^|\/)tienda(\.html)?$/.test(location.pathname)){ location.replace('index.html'); return; }
  $$('.nav a[href="tienda.html"], .foot a[href="tienda.html"], .cartbtn, section[aria-label="Tienda"]').forEach(el => (el.closest('.foot li') || el).remove());
}

/* ---------- parallax suave en portadas y secciones con foto (30 dic 2026) ---------- */
function wireParallax(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const secs = $$('.hero-photo').filter(s => s.querySelector('.hero-bg'));
  if (!secs.length) return;
  const vh0 = window.innerHeight || document.documentElement.clientHeight;
  secs.forEach(s => {
    s.classList.add('has-parallax');
    const w = s.querySelector(':scope > .wrap');
    if (w && 'IntersectionObserver' in window && s.getBoundingClientRect().top > vh0 * 0.75){
      w.classList.add('rv-init');
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting){ w.classList.add('rv-in'); w.classList.remove('rv-init'); io.disconnect(); }
      }), { threshold: 0.12 });
      io.observe(s);
    }
  });
  const update = () => {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    for (const s of secs){
      const r = s.getBoundingClientRect();
      const raw = ((vh / 2) - (r.top + r.height / 2)) * 0.42;
      const max = r.height * 0.24;
      const y = Math.max(-max, Math.min(max, raw));
      const img = s.querySelector('.hero-bg');
      if (img) img.style.transform = 'translate3d(0, ' + y.toFixed(1) + 'px, 0)';
    }
  };
  window.addEventListener('scroll', update, { passive: true });
  document.addEventListener('scroll', update, { passive: true, capture: true });
  window.addEventListener('resize', update, { passive: true });
  update();
}

wirePlay(); wireTienda(); wirePostEvento(); wireAppAbierta(); wireMenu(); wireLinks(); wireFechas(); wireRetoWeb(); wireCuenta(); wireClics(); wireApp(); wireForms(); wireCart(); wireInventario(); wireBcv(); wireFloat(); wireCanal(); wireDescargas(); wirePremDesplegable(); wireMasMarcas(); wireRedes(); wireParallax(); renderAll();