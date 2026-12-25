// Marks a heading or drawing the first time it scrolls into view, so it can play once.
// Without JS everything is simply shown at rest.
(function () {
  if (!('IntersectionObserver' in window)) { return; }
  var once = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { entry.target.classList.add('play'); once.unobserve(entry.target); }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('main h2, .path, .steps svg').forEach(function (el) { once.observe(el); });
})();
