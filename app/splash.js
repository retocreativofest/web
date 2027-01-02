/* Animación de entrada (11 nov 2026): el logo se dibuja en ~0,9 s y la pantalla se desvanece.
   Corre encima de la app mientras esta carga, así no agrega espera. Una sola vez por apertura
   (sessionStorage), nunca con «reducir movimiento», y se salta con un toque. Máximo 2,5 s pase lo que pase. */
(function () {
  var el = document.getElementById('splash');
  if (!el) return;
  var v = el.querySelector('video');
  var off = false, pend = false;
  try {
    off = localStorage.getItem('rcf.splash.v2.off') === '1';
    pend = localStorage.getItem('rcf.splash.v2.pend') === '1';
    if (pend) {
      localStorage.setItem('rcf.splash.v2.off', '1');
      localStorage.removeItem('rcf.splash.v2.pend');
      off = true;
    }
  } catch (e) {}
  if (off) { el.parentNode.removeChild(el); return; }

  var quitar = function () {
    try { localStorage.removeItem('rcf.splash.v2.pend'); } catch (e) {}
    if (!el.parentNode || el.classList.contains('fuera')) return;
    el.classList.add('fuera');
    setTimeout(function () {
      try { if (v) { v.pause(); v.removeAttribute('src'); v.load(); } } catch (e) {}
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 320);
  };
  var visto = false;
  try { visto = sessionStorage.getItem('rcf.splash') === '1'; sessionStorage.setItem('rcf.splash', '1'); } catch (e) {}
  var reducir = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (visto || reducir) { el.parentNode.removeChild(el); return; }

  try { localStorage.setItem('rcf.splash.v2.pend', '1'); } catch (e) {}
  v.src = window.innerWidth >= 700 ? 'vid/inicio-tablet.mp4?v=2' : 'vid/inicio-telefono.mp4';
  v.addEventListener('ended', quitar);
  v.addEventListener('error', quitar);
  el.addEventListener('click', quitar);
  var p = v.play();
  if (p && p.catch) p.catch(quitar);              // iPhone en ahorro de energía no deja reproducir: se quita y listo
  setTimeout(function () { if (v.paused || v.readyState < 2) quitar(); }, 900);   // si a los 0,9 s no arrancó, no hacer esperar
  setTimeout(quitar, 2500);
})();
