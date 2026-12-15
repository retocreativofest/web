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
      if (isVerif && disabled) {
        guiaBtn.textContent = 'Pago verificado · Guía en preparación';
      }
    };
    new MutationObserver(syncGuiaText).observe(pill, { childList: true, characterData: true, subtree: true });
    new MutationObserver(syncGuiaText).observe(guiaBtn, { childList: true, attributes: true });
    syncGuiaText();
  }
})();