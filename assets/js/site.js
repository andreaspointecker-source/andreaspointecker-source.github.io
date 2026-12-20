/* Beatmaster - Scroll-Effekte
 * Läuft nur mit <html class="js"> und wird bei prefers-reduced-motion: reduce
 * komplett übersprungen (Inhalte bleiben dann statisch sichtbar).
 * Kein Scroll-Hijacking: alle Listener sind passiv und verändern nur CSS-Variablen.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  if (!root.classList.contains('js')) return;
  root.classList.add('js-ready');

  var header = document.querySelector('.site-header');
  function updateHeader() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches) return;

  /* ---- Reveal (fade-up, gestaffelt) ---- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  revealEls.forEach(function (el) {
    var delay = parseFloat(el.getAttribute('data-reveal-delay') || '0');
    if (delay) el.style.setProperty('--reveal-delay', delay + 's');
  });

  // Kinder einer Liste/Grid gestaffelt einblenden
  document.querySelectorAll('.faq-list, .benefit-grid, .stats-list').forEach(function (group) {
    Array.prototype.forEach.call(group.children, function (child, i) {
      child.setAttribute('data-reveal', '');
      child.style.setProperty('--reveal-delay', (i * 0.1) + 's');
      revealEls.push(child);
    });
  });

  // Zähler
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (!isFinite(target)) return;
    var duration = 1400;
    var start = null;
    function tick(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + (p >= 1 ? suffix : '');
      if (p < 1) requestAnimationFrame(tick);
    }
    el.textContent = '0';
    requestAnimationFrame(tick);
  }

  var counted = new WeakSet();
  function onVisible(el) {
    el.classList.add('is-visible');
    el.querySelectorAll('[data-count]').forEach(function (c) {
      if (!counted.has(c)) { counted.add(c); runCounter(c); }
    });
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          onVisible(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(onVisible);
  }

  /* ---- Scroll-Progress, Parallax, Tilt (ein rAF pro Frame) ---- */
  var progressEl = document.querySelector('.scroll-progress');
  var parallaxEls = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  var tiltEls = Array.prototype.slice.call(document.querySelectorAll('[data-tilt]'));
  var ticking = false;

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function update() {
    ticking = false;
    var vh = window.innerHeight;
    var doc = document.documentElement;
    var max = doc.scrollHeight - vh;
    if (progressEl) progressEl.style.setProperty('--progress', max > 0 ? clamp(window.scrollY / max, 0, 1) : 0);

    parallaxEls.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > vh + 200) return;
      var factor = parseFloat(el.getAttribute('data-parallax')) || 0;
      var offset = (rect.top + rect.height / 2 - vh / 2) * factor;
      el.style.setProperty('--py', offset.toFixed(1));
    });

    tiltEls.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > vh + 200) return;
      // -1 (Element unten im Viewport) ... 1 (oben)
      var n = clamp((vh / 2 - (rect.top + rect.height / 2)) / (vh / 2), -1, 1);
      el.style.setProperty('--ry', (-n).toFixed(3));
      el.style.setProperty('--rx', (n * 0.8).toFixed(3));
      el.style.setProperty('--py', (n * -18).toFixed(1));
    });
  }

  function requestUpdate() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  update();
})();
