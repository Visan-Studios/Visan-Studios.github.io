// Plays a scene when it scrolls into view and rewinds it once it has left, so nothing loops by itself.
// Without JS, or before a scene has played, everything is simply shown at rest.
(function () {
  if (!('IntersectionObserver' in window)) { return; }
  var scenes = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) {
        entry.target.classList.remove('play');
      } else if (entry.intersectionRatio >= 0.4) {
        entry.target.classList.add('play');
      }
    });
  }, { threshold: [0, 0.4] });
  document.querySelectorAll('.stage, .scene, .num').forEach(function (el) { scenes.observe(el); });
})();
