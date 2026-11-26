/* Cookie consent banner - Abdul Hadi
   Injects the banner HTML (styles are in /assets/css/style.css). No cookies are set.
   Your choice is saved in localStorage under the key "ah_consent".
   Analytics loads ONLY after the visitor presses Accept. */
(function () {
  'use strict';

  // ===== EDIT: your Cloudflare Web Analytics token (leave '' to disable analytics) =====
  var CF_ANALYTICS_TOKEN = '';
  // ===================================================================================

  var KEY = 'ah_consent';

  function getChoice() {
    try { var v = JSON.parse(localStorage.getItem(KEY)); return v && v.choice ? v.choice : null; }
    catch (e) { return null; }
  }
  function setChoice(choice) {
    try { localStorage.setItem(KEY, JSON.stringify({ choice: choice, date: new Date().toISOString() })); } catch (e) {}
  }

  function loadAnalytics() {
    if (!CF_ANALYTICS_TOKEN || document.getElementById('cf-beacon')) return;
    var s = document.createElement('script');
    s.id = 'cf-beacon';
    s.defer = true;
    s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.setAttribute('data-cf-beacon', JSON.stringify({ token: CF_ANALYTICS_TOKEN }));
    document.head.appendChild(s);
  }

  function build() {
    if (document.getElementById('ahc')) return;
    var box = document.createElement('div');
    box.id = 'ahc';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-live', 'polite');
    box.setAttribute('aria-label', 'Cookie preferences');
    box.innerHTML =
      '<p><strong>Cookies &amp; privacy</strong><br>This site sets no tracking cookies. With your permission it uses anonymous, cookie-free analytics to see which pages are useful. ' +
      'See the <a href="/cookies.html">Cookie Policy</a> and <a href="/privacy.html">Privacy Policy</a>.</p>' +
      '<div class="row"><button type="button" class="ok" id="ahc-accept">Accept cookies</button>' +
      '<button type="button" id="ahc-decline">Decline</button></div>';
    document.body.appendChild(box);
    requestAnimationFrame(function () { box.classList.add('show'); });
    document.getElementById('ahc-accept').addEventListener('click', function () { setChoice('accepted'); loadAnalytics(); close(); });
    document.getElementById('ahc-decline').addEventListener('click', function () { setChoice('declined'); close(); });
    document.getElementById('ahc-accept').focus({ preventScroll: true });
  }
  function close() {
    var b = document.getElementById('ahc');
    if (!b) return;
    b.classList.remove('show');
    setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 400);
  }

  // Footer link: <a href="#" data-cookie-settings>Cookie settings</a>
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-cookie-settings]') : null;
    if (t) { e.preventDefault(); build(); }
  });

  function init() {
    var c = getChoice();
    if (c === 'accepted') loadAnalytics();
    else if (c === null) build();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
