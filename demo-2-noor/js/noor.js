'use strict';

/* =========================================================
   نور ۲.۰ — لایه‌ی افکت‌های اختصاصی (Aurora Glass)
   روی همه‌ی صفحه‌ها و بعد از بقیه‌ی فایل‌ها اجرا می‌شود.
   • منوی افقی: جمع‌شدن نرم در اسکرول و آوردن آیتم فعال به دید
   • نور دنبال‌کننده روی هیرو، کج‌شدن سه‌بعدی کارت‌ها، موج کلیک روی منو
   • گذار رنگی بین صفحه‌ها
   همه‌ی افکت‌ها با «کاهش حرکت» سیستم یا گزینه‌ی «انیمیشن‌ها: خاموش» کنار می‌روند.
   ========================================================= */

(() => {
  if (window.__noorFx) return;
  window.__noorFx = true;

  const D = document.documentElement;
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches || D.getAttribute('data-motion') === 'off';
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));

  /* ---------- ۱) منوی بالا: حالت جمع‌شده‌ی نسخه‌ی قبلی نباید بماند ---------- */
  D.classList.remove('sb-collapsed');

  /* ---------- ۲) جمع‌شدن نرم منو هنگام اسکرول ---------- */
  let raf = 0;
  const onScroll = () => {
    raf = 0;
    D.classList.toggle('noor-scrolled', window.scrollY > 18);
  };
  window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(onScroll); }, { passive: true });
  onScroll();

  /* ---------- ۳) نور دنبال‌کننده روی هیرو (فقط نشانگر دقیق) ---------- */
  if (fine) {
    const hero = document.querySelector('.hero');
    if (hero) {
      hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect();
        hero.style.setProperty('--px', (e.clientX - r.left) + 'px');
        hero.style.setProperty('--py', (e.clientY - r.top) + 'px');
      }, { passive: true });
    }
  }

  /* ---------- ۴) کج‌شدن ملایم کارت‌ها با نشانگر ---------- */
  if (fine && !reduce()) {
    const TILT = '.att-item, .stat-tile, .mcard, .pcard';
    const MAX = 4.5; // درجه
    let current = null;

    const reset = (node) => {
      if (!node) return;
      node.classList.remove('noor-tilt');
      node.style.removeProperty('--tx');
      node.style.removeProperty('--ty');
    };

    document.addEventListener('pointermove', (e) => {
      const node = e.target.closest && e.target.closest(TILT);
      if (current && current !== node) reset(current);
      current = node;
      if (!node) return;
      const r = node.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = clamp01((e.clientX - r.left) / r.width);
      const py = clamp01((e.clientY - r.top) / r.height);
      node.classList.add('noor-tilt');
      node.style.setProperty('--tx', ((.5 - py) * MAX).toFixed(2) + 'deg');
      node.style.setProperty('--ty', ((px - .5) * MAX).toFixed(2) + 'deg');
    }, { passive: true });

    document.addEventListener('pointerout', (e) => {
      const node = e.target.closest && e.target.closest(TILT);
      if (node && !node.contains(e.relatedTarget)) { reset(node); if (current === node) current = null; }
    });
    window.addEventListener('blur', () => { reset(current); current = null; });
  }

  /* ---------- ۵) آیتم فعال منو همیشه در دید باشد ---------- */
  const centerActive = () => {
    const nav = document.getElementById('sideNav');
    if (!nav) return;
    const active = nav.querySelector('.sb-item.active');
    if (!active) return;
    const box = nav.getBoundingClientRect();
    const itm = active.getBoundingClientRect();
    if (itm.left < box.left || itm.right > box.right) {
      nav.scrollTo({ left: active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2, behavior: reduce() ? 'auto' : 'smooth' });
    }
  };
  const nav = document.getElementById('sideNav');
  if (nav) {
    new MutationObserver(() => requestAnimationFrame(centerActive)).observe(nav, { childList: true });
    window.addEventListener('resize', centerActive);
    centerActive();
  }

  /* ---------- ۶) موج کلیک روی آیتم‌های منو و کپسول‌ها ---------- */
  document.addEventListener('pointerdown', (e) => {
    if (reduce()) return;
    const target = e.target.closest && e.target.closest('.sb-item, .look-btn, .tabbar > *, .sec-nav a');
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

  /* ---------- ۷) گذار رنگی بین صفحه‌ها ---------- */
  const isPlainLeft = (e) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
  document.addEventListener('click', (e) => {
    if (!isPlainLeft(e) || reduce()) return;
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download') || a.dataset.noWipe !== undefined) return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || /^(mailto:|tel:|javascript:)/i.test(href)) return;
    let url;
    try { url = new URL(href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin || !/\.html$/i.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    e.preventDefault();
    D.classList.add('noor-wipe');
    const go = () => { location.href = url.href; };
    setTimeout(go, 380);
    // اگر مرورگر مسیر را نبرد (مثلاً دانلود)، پرده برداشته شود
    setTimeout(() => D.classList.remove('noor-wipe'), 1600);
  });

  /* ---------- ۸) با بازگشت از حافظه‌ی مرورگر، پرده‌ی گذار پاک شود ---------- */
  window.addEventListener('pageshow', () => D.classList.remove('noor-wipe'));

  /* ---------- ۹) هماهنگ‌کردن رنگ نوار مرورگر با تم ---------- */
  const syncThemeColor = () => {
    const bg = getComputedStyle(D).getPropertyValue('--bg').trim();
    if (!bg) return;
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => { m.content = bg; });
  };
  const themeBtn = document.getElementById('themeBtn');
  if (themeBtn) themeBtn.addEventListener('click', () => setTimeout(syncThemeColor, 60));
  syncThemeColor();
})();
