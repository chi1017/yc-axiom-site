/* 示範網站共用的小互動：手機選單、捲動淡入、分頁切換、表頭捲動樣式。各站外觀由各自的 CSS 決定。 */
(function () {
  var d = document, b = d.body;
  d.querySelectorAll('[data-nav-toggle]').forEach(function (t) {
    t.addEventListener('click', function () {
      var open = b.classList.toggle('nav-open');
      t.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  d.querySelectorAll('[data-nav] a').forEach(function (a) {
    a.addEventListener('click', function () { b.classList.remove('nav-open'); });
  });
  var head = d.querySelector('[data-head]');
  if (head) {
    var onS = function () { head.classList.toggle('is-scrolled', scrollY > 40); };
    addEventListener('scroll', onS, { passive: true }); onS();
  }
  var rv = d.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in'); else io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });
  d.querySelectorAll('[data-tabs]').forEach(function (g) {
    var btns = g.querySelectorAll('[data-tab]');
    btns.forEach(function (bt) {
      bt.addEventListener('click', function () {
        var k = bt.getAttribute('data-tab');
        btns.forEach(function (x) { x.setAttribute('aria-selected', x === bt ? 'true' : 'false'); });
        g.querySelectorAll('[data-panel]').forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== k; });
      });
    });
  });
  d.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
