/* Abdul Hadi portfolio: interactions. Content is fully readable without this file; GSAP/Three.js only enhance. */
(function () {
  'use strict';
  var html = document.documentElement, body = document.body;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var isMobile = function () { return window.innerWidth < 900; };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  html.classList.add('js');

  // shared 3D state, tweened by GSAP, read by the scene every frame
  var S = { x: 0, y: 0, z: 0, s: 1, spread: 0.2, focus: -1, lit: [], n: 6 };
  function states() {
    var m = isMobile();
    return {
      hero: { x: m ? 0 : 3.1, y: m ? 1.9 : 0.1, z: 0, s: m ? 0.8 : 1.25, spread: 0.2, o: 0.55 },
      about: { x: m ? 0 : -3.8, y: m ? 2.4 : 0.2, z: -1.5, s: m ? 0.6 : 0.85, spread: 0.1, o: 0.22 },
      eco: { x: m ? 0 : 4.2, y: m ? 3.0 : 0, z: -2.2, s: m ? 0.6 : 1.0, spread: 1, o: 0.3 },
      journey: { x: 0, y: m ? 3.2 : 2.6, z: -4.5, s: 0.7, spread: 0.45, o: 0.2 },
      contact: { x: 0, y: m ? 1.8 : 0.6, z: 0.5, s: m ? 0.8 : 1.1, spread: 0.6, o: 0.4 }
    };
  }

  /* ---------- contact links (built here so the number and email are not plain text in the HTML) ---------- */
  var WA = ['92', '337', '9045650'].join('');
  var EM = ['mr.abdul.hadi.dev', 'gmail.com'].join('@');
  window.__wa = function (msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); };
  function contacts() {
    var pageMsg = body.getAttribute('data-msg') || 'Hi Abdul, I found your website and would like to talk about a project.';
    var pageName = body.getAttribute('data-page') || 'Website';
    $$('[data-contact]').forEach(function (a) {
      var k = a.getAttribute('data-contact'), msg = a.getAttribute('data-msg') || pageMsg;
      if (k === 'wa') { a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      else if (k === 'mail') { a.href = 'mailto:' + EM + '?subject=' + encodeURIComponent('Website enquiry: ' + pageName) + '&body=' + encodeURIComponent(msg); }
      else if (k === 'tel') { a.href = 'tel:+' + WA; }
    });
    $$('[data-show]').forEach(function (el) {
      var k = el.getAttribute('data-show');
      if (k === 'email') el.textContent = EM;
      if (k === 'phone') el.textContent = '+92 337 9045650';
    });
    $$('[data-copy]').forEach(function (b) {
      b.addEventListener('click', function () {
        var lab = $('.lab', b), old = lab ? lab.textContent : '';
        var done = function () { if (lab) { lab.textContent = 'Copied'; setTimeout(function () { lab.textContent = old; }, 1600); } };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(EM).then(done, function () { window.location.href = 'mailto:' + EM; });
        else window.location.href = 'mailto:' + EM;
      });
    });
  }

  function clock() {
    var els = $$('[data-clock]'); if (!els.length || !window.Intl) return;
    var f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit', hour12: false });
    function tick() { var t = f.format(new Date()); els.forEach(function (e) { e.textContent = t; }); }
    tick(); setInterval(tick, 30000);
  }

  /* ---------- navigation ---------- */
  function nav() {
    var links = $$('.links a'), pill = $('.pill'), wrap = $('.links');
    function place(a) {
      if (!pill || !a) { if (pill) pill.style.opacity = 0; return; }
      pill.style.opacity = 1;
      pill.style.width = a.offsetWidth + 'px';
      pill.style.transform = 'translateX(' + a.offsetLeft + 'px)';
    }
    var active = null;
    function setActive(id) {
      active = null;
      links.forEach(function (a) { var on = a.getAttribute('data-t') === id; a.classList.toggle('on', on); if (on) active = a; });
      place(active);
    }
    links.forEach(function (a) {
      a.addEventListener('mouseenter', function () { place(a); });
      a.addEventListener('focus', function () { place(a); });
    });
    if (wrap) wrap.addEventListener('mouseleave', function () { place(active); });
    var secs = $$('[data-sec]');
    if ('IntersectionObserver' in window && secs.length) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) setActive(e.target.getAttribute('data-sec')); });
      }, { rootMargin: '-45% 0px -50% 0px' });
      secs.forEach(function (s) { io.observe(s); });
    }
    window.addEventListener('resize', function () { place(active); });
    // menu (mobile)
    var btn = $('.menu-btn');
    if (btn) {
      var close = function () { body.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.textContent = 'Menu'; };
      btn.addEventListener('click', function () {
        var o = body.classList.toggle('open'); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); btn.textContent = o ? 'Close' : 'Menu';
      });
      $$('.menu a').forEach(function (a) { a.addEventListener('click', close); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    }
    // scroll progress
    var bar = $('.prog'), ticking = false;
    function upd() { ticking = false; var h = document.documentElement.scrollHeight - window.innerHeight; if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ')'; }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* ---------- about: profile tabs ---------- */
  function dossier() {
    var tabs = $$('.tab'), panels = $$('.tabpanel'); if (!tabs.length) return;
    function pick(i, focus) {
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; if (k === i && focus) t.focus(); });
      panels.forEach(function (p, k) { p.hidden = k !== i; });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(i); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); pick((i + 1) % tabs.length, true); }
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); pick((i - 1 + tabs.length) % tabs.length, true); }
      });
    });
    pick(0);
  }

  /* ---------- projects ---------- */
  function projects() {
    var tabs = $$('.ptab'), panels = $$('.proj'); if (!tabs.length) return;
    function pick(i, focus) {
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; if (k === i && focus) t.focus(); });
      panels.forEach(function (p, k) { p.hidden = k !== i; });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(i); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); pick((i + 1) % tabs.length, true); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); pick((i - 1 + tabs.length) % tabs.length, true); }
      });
    });
    pick(0);
  }

  /* ---------- ecosystem map ---------- */
  function ecosystem() {
    var nodes = $$('.node'), panels = $$('.panel'), chips = $$('.sc'), lines = $$('.ln'), sum = $('#sc-sum'), cta = $('#sc-cta');
    if (!nodes.length) return;
    S.n = nodes.length;
    function select(i) {
      nodes.forEach(function (n, k) { n.classList.toggle('sel', k === i); n.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      panels.forEach(function (p, k) { p.hidden = k !== i; });
      S.focus = i;
    }
    function lit(arr) {
      var set = arr.map(function (x) { return x - 1; });
      nodes.forEach(function (n, k) { n.classList.toggle('on', set.indexOf(k) > -1); });
      lines.forEach(function (l, k) { l.classList.toggle('on', set.indexOf(k) > -1); });
      S.lit = set;
    }
    nodes.forEach(function (n, i) {
      n.addEventListener('click', function () { select(i); });
      n.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(i); } });
      n.addEventListener('mouseenter', function () { S.focus = i; });
      n.addEventListener('mouseleave', function () { var s = nodes.filter(function (x) { return x.classList.contains('sel'); })[0]; S.focus = s ? nodes.indexOf(s) : -1; });
    });
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var was = c.getAttribute('aria-pressed') === 'true';
        chips.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
        if (was) { lit([]); if (cta) cta.hidden = true; if (sum) sum.textContent = 'Pick what you want to build and watch which layers light up.'; return; }
        c.setAttribute('aria-pressed', 'true');
        var layers = c.getAttribute('data-layers').split(',').map(Number);
        lit(layers); if (sum) sum.textContent = c.getAttribute('data-sum'); select(layers[0] - 1);
        if (cta) { cta.hidden = false; cta.href = window.__wa('Hi Abdul, I want to build: ' + c.getAttribute('data-label') + '. Here is my idea: '); cta.target = '_blank'; cta.rel = 'noopener noreferrer'; }
      });
    });
    select(0);
  }

  /* ---------- 3D scene ---------- */
  function scene() {
    var c = $('#scene'); if (!c) return;
    if (navigator.connection && navigator.connection.saveData) { html.classList.add('no-webgl'); return; }
    try { var t = document.createElement('canvas'); if (!(t.getContext('webgl2') || t.getContext('webgl'))) throw new Error('no webgl'); }
    catch (e) { html.classList.add('no-webgl'); return; }
    import('/assets/js/scene.js').then(function (m) { m.start(c, S, { reduce: reduce, mobile: isMobile() }); })
      .catch(function () { html.classList.add('no-webgl'); });
  }

  /* ---------- GSAP choreography (enhancement only) ---------- */
  function split(el) {
    var text = el.textContent.replace(/\s+/g, ' ').trim();
    el.setAttribute('aria-label', text); el.textContent = '';
    text.split(' ').forEach(function (w) {
      var wm = document.createElement('span'); wm.className = 'wm'; wm.setAttribute('aria-hidden', 'true');
      var wi = document.createElement('span'); wi.className = 'wi'; wi.textContent = w; wm.appendChild(wi); el.appendChild(wm);
    });
  }
  function lightWords(el) {
    var text = el.textContent.replace(/\s+/g, ' ').trim();
    el.setAttribute('aria-label', text); el.textContent = '';
    text.split(' ').forEach(function (w) {
      var s = document.createElement('span'); s.className = 'w'; s.setAttribute('aria-hidden', 'true'); s.textContent = w; el.appendChild(s);
    });
  }

  function animate() {
    var gsap = window.gsap, ST = window.ScrollTrigger;
    gsap.registerPlugin(ST);
    html.classList.add('fx');
    $$('.split').forEach(split);
    var lit = $('.lit'); if (lit) lightWords(lit);
    $$('.proof b').forEach(function (b) { b.setAttribute('data-final', b.textContent); b.textContent = '0' + (b.getAttribute('data-suffix') || ''); });
    $$('.ln').forEach(function (l) { var len = l.getTotalLength ? l.getTotalLength() : 200; l.setAttribute('stroke-dasharray', len); l.setAttribute('stroke-dashoffset', len); });

    /* intro */
    var intro = gsap.timeline({ onComplete: function () { window.__introDone = true; } });
    intro.fromTo('.curtain span', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out' })
      .to('.curtain', { yPercent: -100, duration: 0.85, ease: 'power4.inOut' }, '+=0.2')
      .set('.curtain', { display: 'none' })
      .to('.nav', { opacity: 1, duration: 0.6 }, '-=0.35')
      .to('.hero .split .wi', { y: 0, duration: 1.1, stagger: 0.07, ease: 'power4.out' }, '-=0.55')
      .to('.hero [data-r]', { opacity: 1, y: 0, duration: 0.9, stagger: 0.09, ease: 'power3.out' }, '-=0.7')
      .fromTo('.portrait', { opacity: 0, clipPath: 'inset(14% 0% 0% 0%)' }, { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power3.out' }, '-=1.1')
      .fromTo('.portrait img', { scale: 1.08 }, { scale: 1, duration: 1.8, ease: 'power3.out' }, '<')
      .to('.hud', { opacity: 1, duration: 0.8 }, '-=0.8');

    /* scene state per section */
    var canvas = $('#scene');
    function go(k) {
      var st = states()[k]; if (!st) return;
      gsap.to(S, { x: st.x, y: st.y, z: st.z, s: st.s, spread: st.spread, duration: 1.6, ease: 'power3.inOut', overwrite: 'auto' });
      if (canvas) gsap.to(canvas, { opacity: st.o, duration: 1.2, overwrite: 'auto' });
    }
    $$('[data-state]').forEach(function (sec) {
      ST.create({ trigger: sec, start: 'top 55%', end: 'bottom 55%', onToggle: function (self) { if (self.isActive) go(sec.getAttribute('data-state')); } });
    });
    go('hero');

    /* section dividers */
    $$('.sec').forEach(function (s) { ST.create({ trigger: s, start: 'top 85%', once: true, onEnter: function () { s.classList.add('in'); } }); });

    /* headings and blocks */
    $$('.split').forEach(function (h) {
      if (h.closest('.hero')) return;
      ST.create({ trigger: h, start: 'top 86%', once: true, onEnter: function () { gsap.to($$('.wi', h), { y: 0, duration: 1, stagger: 0.05, ease: 'power4.out' }); } });
    });
    ST.batch($$('[data-r]').filter(function (e) { return !e.closest('.hero'); }), {
      start: 'top 90%', once: true,
      onEnter: function (b) { gsap.to(b, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', overwrite: 'auto' }); }
    });

    /* about statement lights up word by word */
    if (lit) gsap.to($$('.w', lit), { opacity: 1, ease: 'none', stagger: 0.12, scrollTrigger: { trigger: lit, start: 'top 82%', end: 'bottom 48%', scrub: true } });

    /* ecosystem map draws in */
    var map = $('.map');
    if (map) ST.create({
      trigger: map, start: 'top 78%', once: true,
      onEnter: function () {
        gsap.to($$('.ln'), { attr: { 'stroke-dashoffset': 0 }, duration: 1.2, stagger: 0.1, ease: 'power2.out', onComplete: function () { $$('.ln').forEach(function (l) { l.setAttribute('stroke-dasharray', 'none'); }); } });
        gsap.to($$('.node'), { opacity: 1, duration: 0.7, stagger: 0.09, delay: 0.4 });
        gsap.to($$('[data-fade]', map), { opacity: 1, duration: 0.8 });
      }
    });
    ST.create({
      trigger: '.proof', start: 'top 88%', once: true,
      onEnter: function () {
        $$('.proof b').forEach(function (b) {
          var target = parseInt(String(b.getAttribute('data-final')).replace(/[^0-9]/g, ''), 10), suf = b.getAttribute('data-suffix') || '', o = { v: 0 };
          gsap.to(o, { v: target, duration: 2, ease: 'power2.out', onUpdate: function () { b.textContent = Math.round(o.v).toLocaleString('en-US') + suf; } });
        });
      }
    });

    /* journey: pinned horizontal scroll on large screens */
    var mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', function () {
      var track = $('.jr-track'), pin = $('.jr-pin'), bar = $('.jr-line i');
      if (!track || !pin) return;
      var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
      var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: pin, start: 'top 14%', end: function () { return '+=' + dist(); }, pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true } });
      tl.to(track, { x: function () { return -dist(); } }, 0);
      if (bar) tl.to(bar, { scaleX: 1 }, 0);
    });

    /* magnetic buttons and contextual cursor (pointer devices only) */
    if (finePointer) {
      $$('.mag').forEach(function (el) {
        var qx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' }), qy = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
        el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * 0.32); qy((e.clientY - r.top - r.height / 2) * 0.4); });
        el.addEventListener('pointerleave', function () { qx(0); qy(0); });
      });
      var dot = $('.cur'), ring = $('.cur-ring');
      if (dot && ring) {
        body.classList.add('has-cursor');
        var dx = gsap.quickTo(dot, 'x', { duration: 0.08 }), dy = gsap.quickTo(dot, 'y', { duration: 0.08 });
        var rx = gsap.quickTo(ring, 'x', { duration: 0.4, ease: 'power3.out' }), ry = gsap.quickTo(ring, 'y', { duration: 0.4, ease: 'power3.out' });
        window.addEventListener('pointermove', function (e) { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
        document.addEventListener('pointerover', function (e) {
          var t = e.target.closest ? e.target.closest('[data-cursor],a,button,[role=button]') : null;
          ring.className = 'cur-ring'; ring.textContent = '';
          if (!t) return;
          var label = t.getAttribute('data-cursor');
          if (label) { ring.classList.add('big'); ring.textContent = label; } else ring.classList.add('small');
        });
        document.addEventListener('pointerleave', function () { dot.style.opacity = 0; ring.style.opacity = 0; });
        document.addEventListener('pointerenter', function () { dot.style.opacity = 1; ring.style.opacity = 1; });
      }
    }

    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
    window.addEventListener('load', function () { ST.refresh(); });
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { ST.refresh(); }, 250); });
    // safety net: if the intro has not finished, never leave content hidden
    setTimeout(function () { if (!window.__introDone) { html.classList.remove('fx'); var cu = $('.curtain'); if (cu) cu.style.display = 'none'; } }, 6000);
  }

  function init() {
    contacts(); clock(); nav(); dossier(); projects(); ecosystem();
    var hasHome = !!$('#top');
    if (!reduce && window.gsap && window.ScrollTrigger && hasHome) {
      try { animate(); }
      catch (err) {
        html.classList.remove('fx');
        if (window.ScrollTrigger) window.ScrollTrigger.getAll().forEach(function (t) { t.kill(); });
        var cu = $('.curtain'); if (cu) cu.style.display = 'none';
        if (window.console) console.warn('Animations disabled:', err);
      }
    }
    if (hasHome) scene();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
