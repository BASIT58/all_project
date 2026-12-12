/* Motion: scroll reveals, hover tilt, hero parallax, scroll progress, active nav link.
   Everything here is skipped when the visitor prefers reduced motion. */
(function () {
  'use strict';
  var app = document.getElementById('app');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  window.__ptr = { x: 0, y: 0 };

  /* scroll progress bar */
  var bar = document.getElementById('progress');
  if (bar) {
    var tick = false;
    var upd = function () { tick = false; var h = document.documentElement.scrollHeight - window.innerHeight; bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ')'; };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* active nav link follows the section in view */
  var links = [].slice.call(document.querySelectorAll('nav.links a'));
  if ('IntersectionObserver' in window && links.length) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href')] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var a = map['#' + en.target.id]; if (!a) return;
        links.forEach(function (x) { x.classList.toggle('on', x === a); });
      });
    }, { rootMargin: '-40% 0px -50% 0px' });
    ['work', 'cap', 'about', 'contact'].forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  if (reduce) return;

  /* scroll reveals: elements are only hidden once this script has marked the page as animated */
  if ('IntersectionObserver' in window) {
    var targets = [].slice.call(document.querySelectorAll('.sec-h, .work, .trio > section, .cap, .stp, .band-in > *'));
    app.classList.add('js-anim');
    var groups = new Map();
    targets.forEach(function (el) {
      el.classList.add('rv');
      var key = el.parentElement; var n = groups.get(key) || 0; groups.set(key, n + 1);
      el.style.setProperty('--d', (n * 0.08) + 's'); el.style.setProperty('--i', n);
    });
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); rio.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (el) { rio.observe(el); });
  }

  if (!hover) return;

  /* hero parallax + pointer for the 3D scene */
  var hero = document.querySelector('.hero'), raf = 0;
  if (hero) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1;
      window.__ptr.x = x; window.__ptr.y = y;
      if (!raf) raf = requestAnimationFrame(function () { raf = 0; hero.style.setProperty('--px', x.toFixed(3)); hero.style.setProperty('--py', y.toFixed(3)); });
    });
    hero.addEventListener('pointerleave', function () { window.__ptr.x = 0; window.__ptr.y = 0; hero.style.setProperty('--px', 0); hero.style.setProperty('--py', 0); });
  }

  /* project cards tilt toward the pointer */
  [].forEach.call(document.querySelectorAll('.work'), function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--rx', ((0.5 - y) * 9).toFixed(2) + 'deg');
      card.style.setProperty('--ry', ((x - 0.5) * 11).toFixed(2) + 'deg');
    });
    card.addEventListener('pointerleave', function () { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
  });
})();
