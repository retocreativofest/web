/* Reto Creativo Fest · autorización del representante EN UN SOLO PASO (6 dic 2026).
   El menor manda desde la app un enlace único: autorizar.html?t=CODIGO. Esta página muestra a quién se autoriza
   (el usuario no se puede cambiar), pide los datos del representante y, al tocar «Autorizo», la autorización queda
   confirmada sin un segundo correo. El servidor es el Apps Script «Reto de la semana · web» (CONFIG.retoWeb,
   archivo «Autorizar enlace»), que llena por dentro el mismo Google Form de siempre.
   Se hace sin cookies de Google (credentials: 'omit') y sin preflight (text/plain). */
(function () {
  var caja = document.getElementById('aut');
  if (!caja) return;
  var t = new URLSearchParams(location.search).get('t') || '';
  var api = (typeof CONFIG !== 'undefined' && CONFIG.retoWeb) || '';
  var CONTACTO = ' Si necesitas ayuda, escríbenos a retocreativofest@gmail.com.';

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function mostrar(titulo, texto) {
    caja.innerHTML = '<h1></h1><p></p><p><a href="index.html">Ir a retocreativofest.com</a></p>';
    caja.querySelector('h1').textContent = titulo;
    caja.querySelector('p').textContent = texto;
    caja.scrollIntoView({ block: 'start' });
  }
  function pedir(cuerpo) {
    return fetch(api, { method: 'POST', credentials: 'omit', cache: 'no-store', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(cuerpo) })
      .then(function (r) { return r.json(); });
  }
  var ERR = {
    invalido: ['Enlace no válido', 'Este enlace está incompleto. Pídele al menor que te lo mande otra vez desde la app.'],
    vencido: ['Este enlace venció', 'Los enlaces duran 14 días. Pídele al menor que te mande uno nuevo desde la app (botón «Mandárselo a mi representante»).'],
    usado: ['Este enlace ya se usó', 'Si la autorización no quedó, pídele al menor que te mande un enlace nuevo desde la app.'],
    ya: ['¡Ya está autorizado!', 'Esta cuenta ya tiene la autorización de su representante. No tienes que hacer nada más.']
  };

  if (!/^[0-9a-f]{64}$/.test(t)) { mostrar(ERR.invalido[0], ERR.invalido[1] + CONTACTO); return; }
  if (!api) { mostrar('Intenta más tarde', 'No pudimos conectar.' + CONTACTO); return; }

  /* El enlace es para el representante: si se abre en el teléfono donde el mismo menor tiene la app, no sigue. */
  function usuarioDeEsteTelefono() {
    try { var p = JSON.parse(localStorage.getItem('rcf.perfil') || 'null'); return p && p.usuario ? String(p.usuario).replace(/^@+/, '').toLowerCase() : ''; } catch (e) { return ''; }
  }

  /* Errores típicos al escribir el correo: «gmail.con», «ganil.com», «hotmial.com»… */
  var DOMINIOS = ['gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com', 'yahoo.es', 'icloud.com', 'live.com', 'hotmail.es', 'outlook.es', 'msn.com'];
  function distancia(a, b) {
    var m = [], i, j;
    for (i = 0; i <= a.length; i++) { m[i] = [i]; }
    for (j = 0; j <= b.length; j++) { m[0][j] = j; }
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++)
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return m[a.length][b.length];
  }
  function sugerencia(correo) {
    var partes = correo.split('@');
    if (partes.length !== 2 || !partes[1]) return '';
    var d = partes[1];
    if (DOMINIOS.indexOf(d) >= 0) return '';
    var mejor = '', dm = 3;
    DOMINIOS.forEach(function (x) { var n = distancia(d, x); if (n < dm) { dm = n; mejor = x; } });
    if (!mejor && /\.(con|cmo|vom|comm|cim|cpm|xom)$/.test(d)) mejor = d.replace(/\.[a-z]+$/, '.com');
    return mejor ? partes[0] + '@' + mejor : '';
  }

  pedir({ accion: 'autorizar_ver', t: t }).then(function (r) {
    if (!r || !r.ok) { var e = ERR[r && r.error] || ['No pudimos abrir el enlace', 'Intenta de nuevo en un minuto.']; mostrar(e[0], e[1] + (r && r.error === 'ya' ? '' : CONTACTO)); return; }
    if (usuarioDeEsteTelefono() === r.usuario) {
      mostrar('Este enlace es para tu representante', 'Mándaselo por WhatsApp a tu mamá, papá o representante para que lo abra en su teléfono. Tú no puedes autorizarte.');
      return;
    }
    formulario(r.usuario, r.anios || [new Date().getFullYear() - 18, new Date().getFullYear() - 3]);
  }).catch(function () { mostrar('No pudimos abrir el enlace', 'Revisa tu conexión y vuelve a abrirlo.' + CONTACTO); });

  function formulario(usuario, anios) {
    var opciones = '<option value="">Elige el año</option>';
    for (var y = anios[1]; y >= anios[0]; y--) opciones += '<option>' + y + '</option>';
    caja.innerHTML =
      '<h1>Autoriza a <span class="aut-u">@' + esc(usuario) + '</span></h1>' +
      '<p>Te pidió permiso para participar en el #RetoMenteMilenial, un reto semanal de dibujo. Es un solo paso: llena tus datos y toca «Autorizo». No hace falta confirmar ningún correo.</p>' +
      '<ul class="aut-lista"><li>Publica sus dibujos en nuestro Padlet con su nombre de pila y su usuario.</li>' +
      '<li>Podemos mostrar sus dibujos en redes y galerías, sin fines de lucro.</li>' +
      '<li>Puede ganar premios, que se entregan con su representante presente o con una autorización firmada.</li>' +
      '<li>La app no tiene chat. Nunca publicamos su edad, su colegio ni su ubicación.</li></ul>' +
      '<form id="aut-f" class="lform card aut-f" novalidate>' +
      '<label class="fl" for="aut-rep">Tu nombre y apellido<input id="aut-rep" autocomplete="name" maxlength="80" required></label>' +
      '<label class="fl" for="aut-par">Parentesco<select id="aut-par" required><option value="">Elige</option><option>Madre</option><option>Padre</option><option>Representante legal</option></select></label>' +
      '<label class="fl" for="aut-men">Nombre de pila del menor<input id="aut-men" maxlength="40" autocomplete="off" required></label>' +
      '<label class="fl" for="aut-anio">Año de nacimiento del menor<select id="aut-anio" required>' + opciones + '</select></label>' +
      '<p class="aut-ayuda">Con el año, la app le quita las protecciones de menor el día que cumple 18. Nunca lo mostramos.</p>' +
      '<label class="fl" for="aut-correo">Tu correo<input id="aut-correo" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" maxlength="120" placeholder="tucorreo@gmail.com" required></label>' +
      '<p id="aut-sug" class="aut-sug" hidden></p>' +
      '<label class="fl" for="aut-wa">Tu WhatsApp<input id="aut-wa" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="0412 1234567" required></label>' +
      '<p class="aut-ayuda">Solo para escribirte si hay algo importante sobre la cuenta. Nunca te mandamos publicidad.</p>' +
      '<label class="check"><input type="checkbox" id="aut-a1"> <span>Soy madre, padre o representante legal de @' + esc(usuario) + '.</span></label>' +
      '<label class="check"><input type="checkbox" id="aut-a2"> <span>Leí y acepto las <a href="bases.html#reto" target="_blank" rel="noopener">bases del #RetoMenteMilenial</a> y la <a href="privacidad.html" target="_blank" rel="noopener">privacidad</a>.</span></label>' +
      '<label class="check"><input type="checkbox" id="aut-a3"> <span>Autorizo publicar su nombre de pila, su usuario y sus dibujos en el Padlet, las galerías y las redes del proyecto, sin fines de lucro.</span></label>' +
      '<p id="aut-err" class="ferr" role="alert" hidden></p>' +
      '<button type="submit" class="btn b-ink y aut-btn">AUTORIZO</button>' +
      '<p class="aut-ayuda">Te mandamos una copia a tu correo. Puedes retirar la autorización cuando quieras escribiendo a retocreativofest@gmail.com.</p>' +
      '</form>';

    var f = document.getElementById('aut-f'), err = document.getElementById('aut-err');
    var correo = document.getElementById('aut-correo'), sug = document.getElementById('aut-sug');
    function revisarCorreo() {
      var s = sugerencia(correo.value.trim().toLowerCase());
      if (!s) { sug.hidden = true; sug.innerHTML = ''; return; }
      var actual = sug.querySelector('button');
      if (actual && actual.textContent === s && !sug.hidden) return;   // no repintar: si no, el toque en la sugerencia se pierde
      sug.innerHTML = '¿Quisiste decir <button type="button" class="aut-sug-b"></button>?';
      sug.querySelector('button').textContent = s;
      sug.querySelector('button').addEventListener('click', function () { correo.value = s; revisarCorreo(); correo.focus(); });
      sug.hidden = false;
    }
    correo.addEventListener('blur', revisarCorreo);
    correo.addEventListener('input', function () { if (!sug.hidden) revisarCorreo(); });

    function falla(texto, campo) { err.textContent = texto; err.hidden = false; if (campo) document.getElementById(campo).focus(); }
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      err.hidden = true;
      var v = function (id) { return document.getElementById(id).value.trim(); };
      var rep = v('aut-rep').replace(/\s+/g, ' '), c = v('aut-correo').toLowerCase(), wa = v('aut-wa').replace(/[^\d+]/g, '');
      if (rep.split(' ').length < 2) return falla('Escribe tu nombre y tu apellido.', 'aut-rep');
      if (!v('aut-par')) return falla('Elige el parentesco.', 'aut-par');
      if (v('aut-men').length < 2) return falla('Escribe el nombre de pila del menor.', 'aut-men');
      if (!v('aut-anio')) return falla('Elige el año de nacimiento del menor.', 'aut-anio');
      if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(c)) return falla('Revisa tu correo: parece incompleto.', 'aut-correo');
      if (sugerencia(c)) { revisarCorreo(); return falla('Revisa tu correo: parece mal escrito. Toca la sugerencia si es la correcta.', 'aut-correo'); }
      var digitos = wa.replace(/\D/g, '');
      if (/^0\d{10}$/.test(digitos)) digitos = '58' + digitos.slice(1);           // 0412… → 58412…
      else if (/^4\d{9}$/.test(digitos)) digitos = '58' + digitos;               // 412… → 58412…
      if (digitos.length < 10 || digitos.length > 15) return falla('Revisa tu WhatsApp, con el código de área (por ejemplo 0412 1234567).', 'aut-wa');
      if (!document.getElementById('aut-a1').checked || !document.getElementById('aut-a2').checked || !document.getElementById('aut-a3').checked)
        return falla('Para autorizar, marca las tres casillas.');
      var b = f.querySelector('.aut-btn'); b.disabled = true; b.textContent = 'Guardando… (puede tardar 20 segundos)';
      pedir({ accion: 'autorizar', t: t, representante: rep, parentesco: v('aut-par'), menor: v('aut-men'), anio: v('aut-anio'),
        correo: c, whatsapp: digitos, acepto1: true, acepto2: true, acepto3: true })
        .then(function (r) {
          if (r && r.ok) { mostrar('¡Listo, quedó autorizado!', 'Gracias. @' + usuario + ' ya puede subir sus dibujos: la app se desbloquea sola en unos minutos. Te mandamos una copia a tu correo.'); return; }
          b.disabled = false; b.textContent = 'AUTORIZO';
          var e = r && r.error;
          if (ERR[e]) return mostrar(ERR[e][0], ERR[e][1] + (e === 'ya' ? '' : CONTACTO));
          var textos = {
            representante: ['Escribe tu nombre y tu apellido.', 'aut-rep'], parentesco: ['Elige el parentesco.', 'aut-par'],
            menor: ['Escribe el nombre de pila del menor.', 'aut-men'], anio: ['Ese año no corresponde a un menor de 18. Revísalo.', 'aut-anio'],
            correo: ['Revisa tu correo: parece mal escrito.', 'aut-correo'], whatsapp: ['Revisa tu WhatsApp.', 'aut-wa'],
            mismo_correo: ['Ese es el correo con el que el menor entra a la app. Escribe el tuyo.', 'aut-correo'],
            acepto: ['Para autorizar, marca las tres casillas.'], ocupado: ['Hay mucha gente autorizando. Toca «Autorizo» otra vez en un minuto.']
          };
          var x = textos[e] || ['No pudimos guardar la autorización. Intenta de nuevo en un minuto.' + CONTACTO];
          falla(x[0], x[1]);
        })
        .catch(function () { b.disabled = false; b.textContent = 'AUTORIZO'; falla('Revisa tu conexión y toca «Autorizo» otra vez.'); });
    });
  }
})();
