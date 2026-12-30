/* RakataHolly Teams call launcher.
   Static page that forwards a validated incoming-call activation to the
   rakataholly:// desktop app. Stores nothing; makes no network requests. */
(function () {
  'use strict';

  function isValidTenant(tenant) {
    return typeof tenant === 'string' && /^[0-9a-f]{32}$/.test(tenant);
  }

  function normalizePhone(raw) {
    if (typeof raw !== 'string') return null;
    var stripped = raw.replace(/[\s().-]/g, '');
    var match = /^\+?(\d{8,15})$/.exec(stripped);
    if (!match) return null;
    return '+' + match[1];
  }

  function buildActivationUri(tenant, phone) {
    var normalized = normalizePhone(phone);
    if (!isValidTenant(tenant) || normalized === null) return null;
    return 'rakataholly://incoming-call?tenant=' + tenant +
      '&phone=' + encodeURIComponent(normalized);
  }

  var api = {
    isValidTenant: isValidTenant,
    normalizePhone: normalizePhone,
    buildActivationUri: buildActivationUri
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (typeof window !== 'undefined') {
    window.RakataHollyLauncher = api;
  }

  if (typeof document === 'undefined') return;

  document.addEventListener('DOMContentLoaded', function () {
    var params = new URLSearchParams(window.location.search);
    var uri = buildActivationUri(params.get('tenant'), params.get('phone'));
    var message = document.getElementById('message');
    var button = document.getElementById('openButton');

    if (uri === null) {
      if (message) message.textContent = 'This call link is invalid. Please tell your administrator.';
      if (button) button.disabled = true;
      return;
    }

    function openApp() {
      window.location.href = uri;
    }

    if (button) button.addEventListener('click', openApp);
    openApp(); // one automatic attempt; the button above remains as fallback
  });
})();
