// Remembers the language a visitor picks in the header, and closes the offer of Ukrainian on the home page.
// Without JS, or with storage blocked, the links still work; nothing is remembered.
(function () {
  function remember(lang) { try { localStorage.setItem('lang', lang); } catch (e) { } }
  document.querySelectorAll('.nav a[hreflang], .offer a').forEach(function (link) {
    link.addEventListener('click', function () { remember(link.hreflang); });
  });
  var close = document.querySelector('.offer button');
  if (close) {
    close.addEventListener('click', function () {
      remember('en');
      document.documentElement.classList.remove('offer-uk');
      document.querySelector('.brand').focus({ preventScroll: true });
    });
  }
})();
