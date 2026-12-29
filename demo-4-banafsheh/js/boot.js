/* آمارو — پیش از رسم صفحه اجرا می‌شود تا تم، گوشه‌ها و منوی ذخیره‌شده بدون پرش اعمال شوند */
(function () {
  var root = document.documentElement;
  try {
    var ui = JSON.parse(localStorage.getItem('amaroo.ui.v1.' + (root.dataset.skin || 'core')) || '{}');
    var dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.setAttribute('data-theme', ui.theme === 'dark' || ui.theme === 'light' ? ui.theme : 'light');
    ['accent', 'sidebar', 'radius', 'motion'].forEach(function (key) {
      if (ui[key]) root.setAttribute('data-' + key, ui[key]);
    });
    if (ui.collapsed) root.classList.add('sb-collapsed');
  } catch (e) {}
})();
