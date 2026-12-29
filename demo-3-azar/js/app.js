'use strict';

/* =========================================================
   آذر — راه‌اندازی صفحه جاری
   هر فایل HTML با data-page مشخص می‌کند کدام صفحه است؛
   این فایل فقط رندرر و راه‌انداز همان صفحه را اجرا می‌کند.
   ========================================================= */

(() => {
  const page = document.body.dataset.page || 'overview';
  state.route = ROUTES.some((r) => r.id === page) ? page : 'overview';
  const route = ROUTES.find((r) => r.id === state.route);

  // عنوان و زیرعنوان نوار بالا
  // عنوان نمایش‌شده در تب مرورگر همان نام صفحه است
  applySiteName();
  document.title = route.label + ' — آذر | داشبورد مدیریت سایت';

  // منو و اعلان‌ها
  document.documentElement.classList.toggle('sb-collapsed', !!UI.collapsed);
  renderBell();
  renderNav();

  // لینک‌هایی مثل orders.html?status=pending فهرست را از ابتدا فیلترشده باز می‌کنند
  const params = new URLSearchParams(location.search);
  const statusParam = params.get('status');
  const statusSets = { posts: POST_STATUS, orders: ORDER_STATUS, comments: CM_STATUS };
  if (statusParam && statusSets[state.route] && Object.keys(statusSets[state.route]).includes(statusParam)) {
    state[state.route].status = statusParam;
  }

  // فقط بخش همین صفحه ساخته می‌شود و بعد افکت‌ها و ورود متحرک اجرا می‌شوند
  if (renderers[state.route]) renderers[state.route]();
  if (inits[state.route]) inits[state.route]();
  initFx();
  paintProfile();
  initMotion();
  revealPage($('page-' + state.route));
  document.documentElement.classList.add('booted');

  /* ---------- آمدن از صفحه دیگر با پارامتر focus ---------- */
  const focusParam = params.get('focus');
  if (focusParam) {
    const cut = focusParam.indexOf(':');
    const kind = cut < 0 ? focusParam : focusParam.slice(0, cut);
    // پارامتر خراب (مثلاً درصد ناقص) نباید بقیه‌ی راه‌اندازی صفحه، از جمله میان‌برهای صفحه‌کلید، را متوقف کند
    let value = '';
    try { value = cut < 0 ? '' : decodeURIComponent(focusParam.slice(cut + 1)); } catch (e) {}
    const rowOf = (listId) => (listId && value ? $(listId).querySelector('[data-id="' + CSS.escape(value) + '"]') : null);
    setTimeout(() => {
      if (state.route === 'posts' && kind === 'new') openPostEditor(null);
      else if (state.route === 'users' && kind === 'new') openUserEditor(null);
      else if (state.route === 'posts' && kind === 'edit' && postOf(value)) openPostEditor(value);
      else if (state.route === 'orders' && kind === 'view' && orderOf(+value)) openOrderDrawer(+value);
      else if (state.route === 'products' && kind === 'product') flashEl(rowOf('productGrid'));
      else if (state.route === 'users' && kind === 'row') flashEl(rowOf('usersBody'));
      else if (state.route === 'comments' && kind === 'comment') flashEl(rowOf('commentsList'));
    }, 350);
  }

  /* ---------- میان‌برهای صفحه‌کلید ---------- */
  const isTyping = (t) => t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
  document.addEventListener('keydown', (e) => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.code === 'KeyK') {
      e.preventDefault();
      if (paletteOpen()) closePalette(); else openPalette();
      return;
    }
    const drawerOpen = $('drawer').classList.contains('open');
    if (e.key === 'Escape') {
      if (paletteOpen()) closePalette();
      else if (drawerOpen) closeDrawer();
      else { toggleDD('bellDD', false); closeMobileNav(); }
      return;
    }
    if (paletteOpen() || drawerOpen || mod || e.altKey || isTyping(e.target)) return;
    if (e.code === 'Slash') { e.preventDefault(); openPalette(); }
    if (e.code === 'KeyN' && state.route === 'posts') { e.preventDefault(); openPostEditor(null); }
  });
})();
