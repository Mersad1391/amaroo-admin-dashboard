'use strict';

/* =========================================================
   نور — لایه‌ی افکت‌های ساده‌دلانه‌ی ویژه‌ی نور
   روی همه‌ی صفحه‌ها و بعد از بقیه‌ی فایل‌ها اجرا می‌شود.
   • موج کلیک روی آیتم‌های منو کناری
   • آیتم فعال منو همواره در دید می‌ماند (به‌صورت عمودی)
   • هماهنگ‌کردن رنگ نوار مرورگر با تم
   همه‌ی افکت‌ها با «کاهش حرکت» سیستم یا گزینه‌ی «انیمیشن‌ها: خاموش» کنار می‌روند.
   ========================================================= */

(() => {
  if (window.__noorFx) return;
  window.__noorFx = true;

  const D = document.documentElement;
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches || D.getAttribute('data-motion') === 'off';

  /* ---------- ۱) آیتم فعال منو همیشه در دید باشد ---------- */
  const centerActive = () => {
    const nav = document.getElementById('sideNav');
    if (!nav) return;
    const active = nav.querySelector('.sb-item.active');
    if (!active) return;
    const navBox = nav.getBoundingClientRect();
    const itm = active.getBoundingClientRect();
    const out = itm.top < navBox.top + 8 || itm.bottom > navBox.bottom - 8;
    if (!out) return;
    nav.scrollTo({
      top: active.offsetTop - nav.clientHeight / 2 + active.offsetHeight / 2,
      behavior: reduce() ? 'auto' : 'smooth',
    });
  };
  const nav = document.getElementById('sideNav');
  if (nav) {
    new MutationObserver(() => requestAnimationFrame(centerActive)).observe(nav, { childList: true });
    window.addEventListener('resize', centerActive);
    centerActive();
  }

  /* ---------- ۲) موج کلیک روی آیتم‌های منو ---------- */
  document.addEventListener('pointerdown', (e) => {
    if (reduce()) return;
    const target = e.target.closest && e.target.closest('.sb-item, .sec-nav a, .tabbar > *');
    if (!target) return;
    const r = target.getBoundingClientRect();
    const size = Math.max(r.width, r.height);
    const dot = document.createElement('span');
    dot.className = 'ripple';
    dot.style.cssText = 'width:' + size + 'px;height:' + size + 'px;left:' + (e.clientX - r.left - size / 2) + 'px;top:' + (e.clientY - r.top - size / 2) + 'px';
    if (getComputedStyle(target).position === 'static') target.style.position = 'relative';
    target.appendChild(dot);
    setTimeout(() => dot.remove(), 700);
  });

  /* ---------- ۳) هماهنگ‌کردن رنگ نوار مرورگر با تم ---------- */
  const syncThemeColor = () => {
    const bg = getComputedStyle(D).getPropertyValue('--bg').trim();
    if (!bg) return;
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => { m.content = bg; });
  };
  const themeBtn = document.getElementById('themeBtn');
  if (themeBtn) themeBtn.addEventListener('click', () => setTimeout(syncThemeColor, 60));
  syncThemeColor();
})();
