/* Tabla «Así van los premios».
   Fuente: la hoja pública del Tablero RCF 2026. Si CONFIG.premiosCSV tiene el enlace CSV publicado
   en Google Sheets, la página lee los datos en vivo; si no, usa la copia de assets/js/premios-datos.js. */
(function(){
  const ORDEN = [
    {k:'ilustrador estrella',          h:'h-yellow', pill:'1 ganador'},
    {k:'premio a la constancia',       h:'h-soft',   pill:'1 ganador'},
    {k:'ilustración más interactiva',  h:'h-lav',    pill:'Reconocimiento'},
    {k:'mejor ilustración digital',    h:'h-cyan',   pill:'1 ganador · 4 nominados'},
    {k:'mejor ilustración tradicional',h:'h-pink',   pill:'1 ganador · 4 nominados'},
    {k:'ilustradores destacados',      h:'h-purple', pill:'3 ganadores'},
    {k:'relámpago creativo',           h:'h-cream',  pill:'1 ganador'}
  ];
  const STATUS = ['Va ganando','En carrera','Nominado','Por definir'];
  /* 10 nov 2026 (Stefany): Digital y Tradicional se clasifican por los «Me gusta» del Padlet, no por la votación semanal
     (WhatsApp hasta dic 2026; app desde la 3.ª temporada). La web usa este texto aunque la hoja diga otra cosa. */
  const votoSemanal = () => (typeof POST_EVENTO !== 'undefined' && POST_EVENTO) ? 'no cuenta la votación de la app' : 'no cuentan los votos de WhatsApp';
  const DEF = {
    /* 10 nov 2026: la hoja dice que se puede sumar; según las bases es categoría principal (no se suma) y rotativa por año. */
    'premio a la constancia':        () => 'Quien participó en más semanas del periodo, seguidas o no. Si empatan: la racha más larga; luego, quien votó en más semanas en la app; por último, sorteo en vivo. Es una categoría principal: no se suma a otro premio y es rotativa por año.',
    /* 10 nov 2026: reconocimiento; la organización solo da la medalla, una marca puede sumar su premio. */
    'ilustración más interactiva':   () => 'La ilustración con más «Me gusta» del Padlet. Los votos se revisan para confirmar que son reales. Es un reconocimiento: la organización entrega una medalla conmemorativa (una marca aliada puede sumar su premio). Se puede sumar a otra categoría.',
    'mejor ilustración digital':     () => `Nominadas: las 4 ilustraciones digitales con más «Me gusta» en el Padlet (${votoSemanal()}). El jurado elige la ganadora.`,
    'mejor ilustración tradicional': () => `Nominadas: las 4 ilustraciones tradicionales con más «Me gusta» en el Padlet (${votoSemanal()}). El jurado elige la ganadora.`
  };

  function parse(rows){
    const out = {lead:'', cats:[], legal:''};
    let i = 2; out.lead = (rows[i++] || [''])[0];
    while (i < rows.length && rows[i][0] !== 'Reglas en 30 segundos') i++;
    i++;
    while (i < rows.length && rows[i].length === 2) i++;
    let cat = null;
    for (; i < rows.length; i++){
      const r = rows[i];
      if (STATUS.includes(r[0])){ cat && cat.items.push({status:r[0], who:r[1] || '', det:r.slice(2).join(' ')}); continue; }
      if (r.length === 1 && /^Sujeto a/i.test(r[0])){ out.legal = r[0]; continue; }
      if (r.length === 1){
        if (cat && !cat.def && !cat.items.length){ cat.def = r[0]; continue; }
        cat = {name:r[0].replace(/\s*\(\d+ premios?\)\s*$/,''), def:'', items:[]}; out.cats.push(cat);
      }
    }
    return out;
  }
  function splitName(s){
    const m = s.match(/^(.*?)\s*\(([^()]*)\)\s*$/);
    if (!m) return {n:s, h:''};
    return {n:m[1], h:m[2].replace(/^[^:]+:\s*/, '')};
  }
  function splitDet(s){
    s = s.replace(/\s+/g,' ').trim();
    let m = s.match(/^([^()·]+?)\s*\((.*)\)\s*$/); if (m) return {v:m[1], rest:m[2]};
    m = s.match(/^(.+?)\s*·\s*(.*)$/); return m ? {v:m[1], rest:m[2]} : {v:s, rest:''};
  }
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

  /* El contenido del <template> no pasa por wireFechas: se aplican aquí data-hasta / data-desde. */
  function fechas(el){
    el.querySelectorAll('[data-hasta]').forEach(n => { if (Date.now() >= Date.parse(n.dataset.hasta)) n.remove(); });
    el.querySelectorAll('[data-desde]').forEach(n => { if (Date.now() >= Date.parse(n.dataset.desde)) n.hidden = false; else n.remove(); });
  }
  function render(rows){
    const d = parse(rows);
    const w = d.lead.match(/semana (\d+) de (\d+)/i);
    /* Desde el 6 dic 2026 (Stefany, 9 nov): mientras no haya un ganador potencial de la temporada 2027, la tabla solo
       explica cada categoría. Los datos de 2026 (temporada de 43 semanas) no se muestran después del festival. */
    const post = typeof POST_EVENTO !== 'undefined' && POST_EVENTO;
    const soloExplica = post && (!w || +w[2] === 43 || !d.cats.some(c => c.items.some(it => it.status === 'Va ganando' || it.status === 'En carrera' || it.status === 'Nominado')));
    /* 30 nov 2026: la clasificación 2026 cerró; si la barra tiene data-fijo, el contador queda en la temporada 2027 (semana 0). */
    if (w && !soloExplica && $('#weekBar') && !$('#weekBar').hasAttribute('data-fijo')){
      const a = +w[1], b = +w[2], bar = $('#weekBar');
      $('#weekTxt').textContent = `Semana ${a} de ${b}`;
      bar.setAttribute('aria-valuenow', a); bar.setAttribute('aria-valuemax', b);
      requestAnimationFrame(() => requestAnimationFrame(() => { $('#weekFill').style.width = Math.round(a / b * 100) + '%'; }));
    }
    const cats = ORDEN.map(o => ({o, c:d.cats.find(c => c.name.toLowerCase().startsWith(o.k))})).filter(x => x.c);
    cats.forEach(({o, c}) => { if (DEF[o.k]) c.def = DEF[o.k](); });
    if (soloExplica){
      $('#cats').innerHTML = cats.map(({o, c}) => `<article class="cat"><header class="${o.h}"><h3>${esc(cap(c.name))}</h3><span class="pill">${esc(o.pill)}</span></header>
        <p class="def">${esc(c.def)}</p><p class="def-only">Aún sin artistas en carrera: se llena con los resultados de cada semana.</p></article>`).join('') + $('#rulesTpl').innerHTML;
      fechas($('#cats'));
      $('#legal').textContent = 'Sujeto a las Bases y Condiciones Generales del Reto Creativo Fest. Solo participan personas venezolanas residentes en Venezuela.';
      return;
    }
    const html = cats.map(({o, c}) => `<article class="cat"><header class="${o.h}"><h3>${esc(cap(c.name))}</h3><span class="pill">${esc(o.pill)}</span></header>
      <p class="def">${esc(c.def)}</p><ol>${c.items.map(it => {
        if (it.status === 'Por definir') return '<li><span class="who">Puesto abierto</span><div class="det">Aún hay espacio para entrar a la nominación.</div></li>';
        const nm = splitName(it.who), dt = splitDet(it.det);
        return `<li class="${it.status === 'Va ganando' ? 'win' : ''}"><span class="who">${esc(nm.n)}${nm.h ? ' ' + esc(nm.h) : ''}</span><div class="det"><b>${esc(dt.v)}</b> ${esc(dt.rest)}</div></li>`;
      }).join('')}</ol></article>`).join('');
    $('#cats').innerHTML = html + $('#rulesTpl').innerHTML;
    fechas($('#cats'));
    if (d.legal) $('#legal').textContent = d.legal;
  }

  function csvRows(text){
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++){
      const ch = text[i];
      if (q){ if (ch === '"'){ if (text[i+1] === '"'){ cell += '"'; i++; } else q = false; } else cell += ch; }
      else if (ch === '"') q = true;
      else if (ch === ','){ row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r'){ if (ch === '\r' && text[i+1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell || row.length){ row.push(cell); rows.push(row); }
    return rows.map(r => r.map(c => c.trim()).filter(Boolean)).filter(r => r.length);
  }

  render(window.RCF_PREMIOS || []);
  if (CONFIG.premiosCSV){
    fetch(CONFIG.premiosCSV, {cache:'no-store'}).then(r => r.ok ? r.text() : Promise.reject())
      .then(t => {
        const rows = csvRows(t);
        const roto = rows.some(r => r.some(c => /^#(ERROR|N\/A|REF|VALUE|NAME|DIV)/i.test(c)));
        if (rows.length > 10 && !roto && rows.some(r => r[0] === 'Reglas en 30 segundos')) render(rows);   // si la hoja tiene errores, se queda la copia guardada
      }).catch(() => {});
  }
})();
