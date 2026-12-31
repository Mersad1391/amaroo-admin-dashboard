'use strict';

/* =========================================================
   سپیدار — لایه تجربه کاربری و انیمیشن (روی همه صفحه‌ها)
   جستجو و دستورها، سفارشی‌سازی ظاهر، برد کانبان، کارت‌های آماری،
   منوی موبایل، افکت‌های حرکتی و جشن موفقیت
   ========================================================= */

// لینک صفحه خرید قالب را اینجا بگذارید (مثلاً صفحه محصول در فروشگاه قالب)
const BUY_URL = '';

P.menu = '<path d="M4 6h16M4 12h16M4 18h16"/>';
// پالت رنگ با چهار نقطه توپر؛ در هدر، استایل look-btn هر نقطه را به یکی از رنگ‌های تم درمی‌آورد
P.palette = '<path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2Z"/>' +
  [[17.5, 10.5], [13.5, 6.5], [8.5, 7.5], [6.5, 12.5]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="1.7" fill="currentColor" stroke="none"/>').join('');

/* ---------- سفارشی‌سازی ظاهر ---------- */
const LOOKS = {
  sidebar: { title: 'سبک منوی کناری', def: 'dark', options: [['dark', 'تیره'], ['light', 'روشن'], ['brand', 'هم‌رنگ تم']] },
  radius: { title: 'گوشه‌ها', def: 'soft', options: [['sharp', 'تیز'], ['soft', 'نرم'], ['round', 'گرد']] },
  motion: { title: 'انیمیشن‌ها', def: 'on', options: [['on', 'فعال'], ['off', 'خاموش']] },
};
const lookOf = (key) => UI[key] || LOOKS[key].def;
const applyLooks = () => Object.keys(LOOKS).forEach((key) => document.documentElement.setAttribute('data-' + key, lookOf(key)));
applyLooks();

const segGroup = (options, current, onPick, label, full = true) => {
  const box = el('div', { class: 'seg' + (full ? ' seg-full' : ''), role: 'group', 'aria-label': label });
  options.forEach(([value, text, attrs]) => box.append(el('button', Object.assign({
    type: 'button', 'aria-pressed': String(value === current),
    onclick: (e) => {
      $$('button', box).forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
      onPick(value, e.currentTarget);
    },
  }, attrs), text)));
  return box;
};

const openCustomizer = () => {
  const title = (text) => el('div', { class: 'sec-title' }, text);
  openDrawer('سفارشی‌سازی ظاهر', [
    el('div', {}, title('رنگ قالب'), el('div', { class: 'accent-grid' }, ACCENTS.map((a) => el('button', {
      type: 'button', class: 'acc' + (currentAccent().id === a.id ? ' sel' : ''), 'data-accent-btn': a.id,
      onclick: (e) => switchAccent(a.id, e.currentTarget),
    }, el('span', { class: 'dot', style: '--d1:' + a.d1 + ';--d2:' + a.d2 }), el('span', {}, a.label))))),
    el('div', {}, title('روشن یا تیره'), segGroup(
      [['light', 'روشن', { 'data-thm': 'light' }], ['dark', 'تیره', { 'data-thm': 'dark' }]],
      UI.theme, (v, btn) => switchTheme(v, btn), 'پوسته')),
    Object.entries(LOOKS).map(([key, look]) => el('div', {}, title(look.title),
      segGroup(look.options, lookOf(key), (v) => { UI[key] = v; saveUI(); applyLooks(); }, look.title))),
    el('p', { class: 'hint', style: 'margin-top:16px' }, 'تغییرها فوراً اعمال می‌شوند و برای همه صفحه‌ها ذخیره می‌مانند.'),
  ], [
    el('button', {
      type: 'button', class: 'btn btn-ghost',
      onclick: () => { Object.keys(LOOKS).forEach((k) => delete UI[k]); saveUI(); applyLooks(); applyAccent('green'); if (UI.theme !== 'dark') applyTheme('dark'); openCustomizer(); },
    }, 'بازنشانی'),
    el('button', { type: 'button', class: 'btn btn-primary', onclick: closeDrawer }, 'تمام'),
  ]);
};

/* ---------- معرفی امکانات و خرید ---------- */
const FEATURES = [
  '۱۴ صفحه مجزا: آمار، مالی، سفارش‌ها، محصولات، کوپن‌ها، نوشته‌ها، تقویم، رسانه، پیام‌ها و پروفایل',
  'نمودارهای تعاملی و متحرک، بدون هیچ کتابخانه‌ای',
  'برد کانبان سفارش‌ها با کشیدن و رها کردن',
  '۶ تم رنگی، پوسته روشن و تیره، و سفارشی‌سازی منو و گوشه‌ها',
  'جستجو و اجرای دستورها با Ctrl + K',
  'کاملاً راست‌چین، فارسی و با تاریخ شمسی',
  'سازگار با موبایل، تبلت و دسکتاپ',
  'HTML، CSS و JavaScript خالص؛ بدون فریم‌ورک و بدون مرحله نصب',
];
const openOffer = () => openDrawer('قالب داشبورد سپیدار', [
  el('div', { class: 'offer-hero' }, el('b', {}, 'همه آنچه می‌بینید، در یک قالب'), el('p', {}, 'داشبورد فارسی و راست‌چین، همراه با داده‌های نمونه')),
  el('ul', { class: 'feat-list' }, FEATURES.map((f, i) => el('li', { style: '--i:' + i }, el('span', { html: svg('check', 14, 3) }), el('span', {}, f)))),
], [
  el('button', { type: 'button', class: 'btn btn-ghost', onclick: closeDrawer }, 'بعداً'),
  el('button', {
    type: 'button', class: 'btn btn-primary',
    onclick: () => { if (BUY_URL) window.open(BUY_URL, '_blank', 'noopener'); else toast('لینک خرید هنوز تنظیم نشده است'); },
  }, 'خرید قالب'),
]);

/* ---------- جستجو و دستورها (Ctrl + K) ---------- */
let palette = null;
let paletteReturn = null;
const paletteOpen = () => !!palette;
const closePalette = () => {
  if (!palette) return;
  palette.remove();
  palette = null;
  lockBackground(false);
  if (paletteReturn && paletteReturn.isConnected) paletteReturn.focus({ preventScroll: true });
};
const focusUrl = (route, kind, id) => fileOf(route) + '?focus=' + kind + ':' + encodeURIComponent(id);
const commands = () => [
  ...ROUTES.map((r) => ({ group: 'صفحه‌ها', icon: r.icon, t: r.label, s: r.sub, run: () => navigate(r.id) })),
  { group: 'اقدام‌ها', icon: 'plus', t: 'نوشته جدید', s: 'ساخت مقاله تازه', run: () => (state.route === 'posts' ? openPostEditor(null) : location.href = 'posts.html?focus=new') },
  { group: 'اقدام‌ها', icon: 'users', t: 'کاربر جدید', s: 'افزودن عضو', run: () => (state.route === 'users' ? openUserEditor(null) : location.href = 'users.html?focus=new') },
  { group: 'اقدام‌ها', icon: 'palette', t: 'سفارشی‌سازی ظاهر', s: 'رنگ، منو و گوشه‌ها', run: openCustomizer },
  { group: 'اقدام‌ها', icon: 'eye', t: 'تغییر روشن یا تیره', s: 'پوسته داشبورد', run: () => switchTheme(UI.theme === 'dark' ? 'light' : 'dark', $('themeBtn')) },
  { group: 'اقدام‌ها', icon: 'star', t: 'امکانات و خرید قالب', s: 'آنچه در سپیدار هست', run: openOffer },
  ...ACCENTS.map((a) => ({ group: 'رنگ قالب', icon: 'palette', t: 'تم ' + a.label, s: 'رنگ برند با حفظ پوسته‌ی ' + (UI.theme === 'dark' ? 'تیره' : 'روشن'), run: () => switchAccent(a.id, $('themeBtn')) })),
];
const dataItems = (q) => {
  const hit = (...texts) => texts.some((t) => norm(t).includes(q));
  return [
    ...DB.posts.filter((p) => hit(p.title, p.excerpt)).slice(0, 4).map((p) => ({ group: 'نوشته‌ها', icon: 'file', t: p.title, s: catOf(p.cat).label, run: () => { location.href = focusUrl('posts', 'edit', p.id); } })),
    ...DB.orders.filter((o) => hit(o.id, o.customer, o.city, 'سفارش')).slice(0, 4).map((o) => ({ group: 'سفارش‌ها', icon: 'cart', t: 'سفارش #' + toFa(o.id), s: o.customer + ' · ' + money(o.total), run: () => { location.href = focusUrl('orders', 'view', o.id); } })),
    ...DB.users.filter((u) => hit(u.name, u.email)).slice(0, 4).map((u) => ({ group: 'کاربران', icon: 'users', t: u.name, s: u.email, run: () => { location.href = focusUrl('users', 'row', u.id); } })),
    ...DB.comments.filter((c) => hit(c.name, c.text)).slice(0, 3).map((c) => ({ group: 'دیدگاه‌ها', icon: 'msg', t: c.name, s: c.text, run: () => { location.href = focusUrl('comments', 'comment', c.id); } })),
    ...(DB.products || []).filter((p) => hit(p.name, p.cat)).slice(0, 3).map((p) => ({ group: 'محصولات', icon: 'boxIn', t: p.name, s: p.cat + ' · ' + money(p.price), run: () => { location.href = focusUrl('products', 'product', p.id); } })),
  ];
};

const openPalette = () => {
  if (palette) return;
  closeMobileNav();
  closeDrawer();
  toggleDD('bellDD', false);
  paletteReturn = document.activeElement;

  const input = el('input', { type: 'text', placeholder: 'جستجوی صفحه، سفارش، نوشته، کاربر یا دستور…', autocomplete: 'off', 'aria-label': 'جستجو و دستورها' });
  const list = el('div', { class: 'cmdk-list', role: 'listbox' });
  let items = [], active = 0;

  const paint = (scroll) => $$('.cmdk-item', list).forEach((b, i) => {
    b.classList.toggle('on', i === active);
    b.setAttribute('aria-selected', String(i === active));
    if (scroll && i === active) b.scrollIntoView({ block: 'nearest' });
  });
  const run = (item) => { closePalette(); item.run(); };
  const render = () => {
    const q = norm(input.value);
    items = q ? commands().filter((c) => norm(c.t + ' ' + c.s + ' ' + c.group).includes(q)).concat(dataItems(q)) : commands();
    active = 0;
    let group = '';
    list.replaceChildren(...items.flatMap((item, i) => {
      const head = item.group !== group ? el('div', { class: 'cmdk-group' }, (group = item.group)) : null;
      const row = el('button', {
        type: 'button', class: 'cmdk-item', role: 'option', style: '--i:' + Math.min(i, 12),
        onclick: () => run(item),
        onpointermove: () => { if (active !== i) { active = i; paint(); } },
      },
        el('span', { class: 'cmdk-ico', html: svg(item.icon, 18) }),
        el('span', { class: 'cmdk-txt' }, el('b', {}, item.t), el('small', {}, item.s)));
      return head ? [head, row] : [row];
    }));
    if (!items.length) list.append(emptyBox('نتیجه‌ای پیدا نشد', 'عبارت دیگری را امتحان کنید'));
    paint();
  };

  input.addEventListener('input', render);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!items.length) return;
      active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      paint(true);
    } else if (e.key === 'Enter' && items[active]) {
      e.preventDefault();
      run(items[active]);
    }
  });

  palette = el('div', { class: 'cmdk', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'جستجو و دستورها' },
    el('div', { class: 'cmdk-box' },
      el('div', { class: 'cmdk-head' }, el('span', { html: svg('search', 20), style: 'display:grid' }), input, el('kbd', {}, 'Esc')),
      list,
      el('div', { class: 'cmdk-foot' },
        el('span', {}, el('kbd', {}, '↑ ↓'), ' حرکت'),
        el('span', {}, el('kbd', {}, 'Enter'), ' اجرا'),
        el('span', {}, el('kbd', {}, 'Esc'), ' بستن'))));
  palette.addEventListener('mousedown', (e) => { if (e.target === palette) closePalette(); });
  document.body.append(palette);
  lockBackground(true);
  render();
  input.focus();
};

/* ---------- جشن موفقیت (انتشار نوشته، تحویل سفارش) ---------- */
const confetti = () => {
  if (reduced()) return;
  const cv = el('canvas', { class: 'confetti', 'aria-hidden': 'true' });
  document.body.append(cv);
  const ctx = cv.getContext('2d');
  cv.width = innerWidth; cv.height = innerHeight;
  const colors = ['--brand', '--c2', '--c3', '--c5', '--c6'].map((v) => cssVar(v));
  const parts = Array.from({ length: 170 }, (_, i) => {
    const fromRight = i % 2 === 1;
    return {
      x: fromRight ? cv.width : 0, y: cv.height * .72,
      vx: (fromRight ? -1 : 1) * (4 + Math.random() * 12), vy: -(7 + Math.random() * 13),
      w: 6 + Math.random() * 7, h: 5 + Math.random() * 6, r: Math.random() * 6.28, vr: (Math.random() - .5) * .4, c: colors[i % colors.length],
    };
  });
  const t0 = performance.now();
  const step = (t) => {
    const age = t - t0;
    ctx.clearRect(0, 0, cv.width, cv.height);
    parts.forEach((p) => {
      p.vy += .34; p.vx *= .984; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save();
      ctx.globalAlpha = clamp((2600 - age) / 700, 0, 1);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)) + 2);
      ctx.restore();
    });
    if (age < 2600) requestAnimationFrame(step);
    else cv.remove();
  };
  requestAnimationFrame(step);
};

/* ---------- موج کلیک، نور دنبال‌کننده و کج‌شدن کارت‌ها ---------- */
document.addEventListener('pointerdown', (e) => {
  const target = e.target.closest && e.target.closest('.btn, .chip, .seg button, .cmdk-item');
  if (!target || reduced()) return;
  const r = target.getBoundingClientRect(), size = Math.max(r.width, r.height);
  const dot = el('span', { class: 'ripple', style: 'width:' + size + 'px;height:' + size + 'px;left:' + (e.clientX - r.left - size / 2) + 'px;top:' + (e.clientY - r.top - size / 2) + 'px' });
  target.append(dot);
  setTimeout(() => dot.remove(), 700);
});
document.addEventListener('pointermove', (e) => {
  const card = e.target.closest && e.target.closest('.card');
  if (!card) return;
  const r = card.getBoundingClientRect();
  const x = e.clientX - r.left, y = e.clientY - r.top;
  card.style.setProperty('--mx', x + 'px');
  card.style.setProperty('--my', y + 'px');
  if (card.matches('button.kpi')) {
    card.style.setProperty('--rx', ((.5 - y / r.height) * 10).toFixed(2) + 'deg');
    card.style.setProperty('--ry', ((x / r.width - .5) * 10).toFixed(2) + 'deg');
  }
}, { passive: true });
document.addEventListener('pointerout', (e) => {
  const card = e.target.closest && e.target.closest('button.kpi');
  if (card && !card.contains(e.relatedTarget)) { card.style.removeProperty('--rx'); card.style.removeProperty('--ry'); }
});

/* ---------- اجزای اضافه پوسته: منوی موبایل، دکمه خرید، دکمه‌های شناور ---------- */
const initShellExtras = () => {
  const tab = (id, label) => {
    const r = ROUTES.find((x) => x.id === id);
    return el('a', { href: r.file, class: state.route === id ? 'on' : false, 'aria-current': state.route === id ? 'page' : false },
      el('span', { html: svg(r.icon, 21) }), el('span', {}, label));
  };
  document.body.append(el('nav', { class: 'tabbar', 'aria-label': 'ناوبری سریع' },
    tab('overview', 'خانه'), tab('analytics', 'آمار'), tab('orders', 'سفارش‌ها'), tab('posts', 'نوشته‌ها'),
    el('button', { type: 'button', onclick: () => $('menuBtn').click() }, el('span', { html: svg('menu', 21) }), el('span', {}, 'منو'))));

  document.querySelector('.sb-foot').before(el('div', { class: 'sb-cta' },
    el('b', {}, 'سپیدار، برای سایت شما'),
    el('p', {}, 'همه صفحه‌ها، تم‌ها و نمودارها'),
    el('button', { type: 'button', onclick: () => { closeMobileNav(); openOffer(); } }, 'امکانات و خرید قالب')));
  $('searchTrigger').addEventListener('click', openPalette);

  const bar = el('div', { class: 'scroll-progress', 'aria-hidden': 'true' });
  const top = el('button', {
    type: 'button', class: 'fab fab-top', 'aria-label': 'بازگشت به بالا', html: svg('arrowUp', 20, 2.4),
    onclick: () => scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }),
  });
  document.body.append(bar, el('div', { class: 'fab-stack' }, top));
  $('themeBtn').before(el('button', { type: 'button', class: 'icon-btn look-btn', 'aria-label': 'سفارشی‌سازی ظاهر', title: 'سفارشی‌سازی ظاهر', html: svg('palette', 20, 1.9), onclick: openCustomizer }));
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty('--sp', max > 0 ? Math.min(1, scrollY / max) : 0);
    document.querySelector('.topbar').classList.toggle('scrolled', scrollY > 8);
    top.classList.toggle('show', scrollY > 600);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
};

/* ---------- سرتیتر صفحه و کارت‌های آماری ---------- */
const share = (n, total) => (total ? Math.round(n / total * 100) : 0);
const PAGE_STATS = {
  orders: {
    watch: 'ordersBody',
    make: () => {
      const sold = DB.orders.filter((o) => o.status !== 'cancelled');
      const done = DB.orders.filter((o) => o.status === 'delivered').length;
      const open = DB.orders.filter((o) => o.status === 'pending' || o.status === 'processing').length;
      const total = sum(sold, 'total');
      return [
        { icon: 'wallet', c: '--c1', label: 'فروش (بدون لغوشده)', value: total, fmt: moneyShort, note: toFa(sold.length) + ' سفارش', p: share(sold.length, DB.orders.length) },
        { icon: 'cart', c: '--c6', label: 'میانگین سبد خرید', value: sold.length ? total / sold.length : 0, fmt: moneyShort, note: 'برای هر سفارش', p: null },
        { icon: 'clock', c: '--c2', label: 'در انتظار اقدام', value: open, fmt: fmtN, note: 'پرداخت یا ارسال', p: share(open, DB.orders.length) },
        { icon: 'check', c: '--c3', label: 'نرخ تحویل', value: share(done, DB.orders.length), fmt: (v) => fmtPct(v, 0), note: toFa(done) + ' تحویل‌شده', p: share(done, DB.orders.length) },
      ];
    },
  },
  posts: {
    watch: 'postsBody',
    make: () => {
      const all = DB.posts.length;
      const count = (s) => DB.posts.filter((p) => p.status === s).length;
      const views = sum(DB.posts, 'views'), live = count('published');
      return [
        { icon: 'file', c: '--c6', label: 'کل نوشته‌ها', value: all, fmt: fmtN, note: 'در همه دسته‌ها', p: null },
        { icon: 'eye', c: '--c1', label: 'مجموع بازدید', value: views, fmt: fmtN, note: 'میانگین ' + fmtN(live ? views / live : 0) + ' برای هر نوشته', p: null },
        { icon: 'check', c: '--c3', label: 'منتشرشده', value: live, fmt: fmtN, note: fmtPct(share(live, all), 0) + ' از کل', p: share(live, all) },
        { icon: 'edit', c: '--c2', label: 'پیش‌نویس و بررسی', value: count('draft') + count('review'), fmt: fmtN, note: toFa(count('review')) + ' منتظر تأیید', p: share(count('draft') + count('review'), all) },
      ];
    },
  },
  comments: {
    watch: 'commentsList',
    make: () => {
      const all = DB.comments.length;
      const count = (s) => DB.comments.filter((c) => c.status === s).length;
      return [
        { icon: 'msg', c: '--c6', label: 'کل دیدگاه‌ها', value: all, fmt: fmtN, note: 'روی همه نوشته‌ها', p: null },
        { icon: 'clock', c: '--c2', label: 'در انتظار بررسی', value: count('pending'), fmt: fmtN, note: 'منتظر اقدام شما', p: share(count('pending'), all) },
        { icon: 'check', c: '--c3', label: 'تأییدشده', value: count('approved'), fmt: fmtN, note: fmtPct(share(count('approved'), all), 0) + ' از کل', p: share(count('approved'), all) },
        { icon: 'ban', c: '--c5', label: 'اسپم', value: count('spam'), fmt: fmtN, note: fmtPct(share(count('spam'), all), 0) + ' از کل', p: share(count('spam'), all) },
      ];
    },
  },
  users: {
    watch: 'usersBody',
    make: () => {
      const all = DB.users.length;
      const active = DB.users.filter((u) => u.active).length;
      const fresh = DB.users.filter((u) => Date.now() - new Date(u.joined).getTime() < 30 * 864e5).length;
      const team = DB.users.filter((u) => u.role !== 'customer').length;
      return [
        { icon: 'users', c: '--c6', label: 'کل کاربران', value: all, fmt: fmtN, note: 'ثبت‌نام‌شده', p: null },
        { icon: 'check', c: '--c3', label: 'فعال', value: active, fmt: fmtN, note: fmtPct(share(active, all), 0) + ' از کل', p: share(active, all) },
        { icon: 'zap', c: '--c2', label: 'عضو تازه', value: fresh, fmt: fmtN, note: 'در ۳۰ روز اخیر', p: share(fresh, all) },
        { icon: 'star', c: '--c1', label: 'تیم سایت', value: team, fmt: fmtN, note: 'مدیر و نویسنده', p: share(team, all) },
      ];
    },
  },
};

const initPageHead = () => {
  const head = document.querySelector('.page-head');
  if (!head) return;
  const route = ROUTES.find((r) => r.id === state.route);
  head.prepend(el('span', { class: 'ph-icon', html: svg(route.icon, 27) }));

  const cfg = PAGE_STATS[state.route];
  if (!cfg) return;
  const box = el('div', { class: 'grid g-kpi' });
  head.after(box);
  let nodes = null;
  // کارت‌ها یک بار ساخته می‌شوند و با هر تغییر داده فقط عددها حرکت می‌کنند
  const paint = () => {
    const data = cfg.make();
    if (!nodes) {
      nodes = data.map((s, i) => {
        const num = el('b', { class: 'num' }, s.fmt(0));
        const note = el('small', {});
        const meter = s.p === null ? null : el('span', { class: 'st-meter', 'aria-hidden': 'true' });
        box.append(el('div', { class: 'card stat-tile', style: '--k:var(' + s.c + ');animation-delay:' + i * 70 + 'ms' },
          el('span', { class: 'kpi-ico', html: svg(s.icon, 22) }),
          el('div', {}, el('span', { class: 'st-lbl' }, s.label), num, note),
          meter));
        return { num, note, meter };
      });
    }
    data.forEach((s, i) => {
      countUp(nodes[i].num, s.value, s.fmt);
      nodes[i].note.textContent = s.note;
      if (nodes[i].meter) nodes[i].meter.style.setProperty('--p', s.p + '%');
    });
  };
  paint();
  new MutationObserver(paint).observe($(cfg.watch), { childList: true });
};

/* ---------- برچسب ستون‌ها برای نمایش کارتی جدول در موبایل ---------- */
const initTableLabels = () => $$('.tbl').forEach((table) => {
  const heads = $$('thead th', table).map((th) => (th.firstChild && th.firstChild.nodeType === 3 ? th.firstChild.textContent.trim() : ''));
  const body = table.tBodies[0];
  const label = () => $$('tr', body).forEach((tr) => Array.from(tr.children).forEach((td, i) => {
    if (heads[i] && td.colSpan === 1) td.dataset.label = heads[i];
  }));
  label();
  new MutationObserver(label).observe(body, { childList: true });
});

/* ---------- برد کانبان سفارش‌ها ---------- */
const initBoard = () => {
  const tableCard = $('ordersBody').closest('.card');
  let view = UI.ordersView === 'board' ? 'board' : 'table';
  let dragId = null;

  const lanes = Object.entries(ORDER_STATUS).map(([status, meta]) => {
    const count = el('b', { class: 'num' });
    const total = el('div', { class: 'lane-sum num' });
    const body = el('div', { class: 'lane-body' });
    const node = el('section', { class: 'lane', style: '--lc:var(--' + meta.tone + ')', 'data-status': status, 'aria-label': meta.label },
      el('div', { class: 'lane-h' }, el('i'), el('span', {}, meta.label), count), total, body);
    return { status, node, count, total, body };
  });
  const board = el('div', { class: 'board', hidden: true }, lanes.map((l) => l.node));
  tableCard.after(board);

  const ticket = (o) => {
    const step = ORDER_FLOW.indexOf(o.status);
    const next = step > -1 && step < ORDER_FLOW.length - 1 ? ORDER_FLOW[step + 1] : null;
    return el('div', { class: 'tcard', draggable: 'true', tabindex: '0', 'data-id': o.id },
      el('div', { class: 'tc-top' }, el('b', { class: 'num' }, '#' + toFa(o.id)), el('span', {}, timeAgo(o.date))),
      el('div', { class: 'tc-who' }, el('span', { class: 'avatar', style: '--h:' + o.h }, initials(o.customer)), el('span', {}, o.customer)),
      el('div', { class: 'tc-sum num' }, money(o.total)),
      next ? el('button', { type: 'button', class: 'tc-next', 'data-next': next }, 'انتقال به «' + ORDER_STATUS[next].label + '»') : null);
  };

  const render = () => {
    if (view !== 'board') return;
    const before = new Map($$('.tcard', board).map((c) => [c.dataset.id, c.getBoundingClientRect()]));
    const q = norm(OS.q);
    const list = DB.orders
      .filter((o) => !q || norm(o.customer).includes(q) || String(o.id).includes(q))
      .sort((a, b) => b.date.localeCompare(a.date));
    lanes.forEach((lane) => {
      const mine = list.filter((o) => o.status === lane.status);
      lane.count.textContent = toFa(mine.length);
      lane.total.textContent = money(sum(mine, 'total'));
      lane.body.replaceChildren(...(mine.length ? mine.map(ticket) : [el('div', { class: 'lane-empty' }, 'سفارش را اینجا رها کنید')]));
    });
    // کارت‌ها از جای قبلی خود به جای جدید سُر می‌خورند
    if (reduced()) return;
    $$('.tcard', board).forEach((c) => {
      const from = before.get(c.dataset.id);
      if (!from) return;
      const to = c.getBoundingClientRect();
      const dx = from.left - to.left, dy = from.top - to.top;
      if (dx || dy) c.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(3deg)' }, { transform: 'none' }], { duration: 600, easing: EASE });
    });
  };

  const clearDrag = () => {
    dragId = null;
    $$('.over', board).forEach((n) => n.classList.remove('over'));
    $$('.dragging', board).forEach((n) => n.classList.remove('dragging'));
  };
  board.addEventListener('dragstart', (e) => {
    const c = e.target.closest('.tcard');
    if (!c) return;
    dragId = +c.dataset.id;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(dragId));
    requestAnimationFrame(() => c.classList.add('dragging'));
  });
  board.addEventListener('dragend', clearDrag);
  board.addEventListener('dragover', (e) => {
    const lane = e.target.closest('.lane');
    if (!lane || dragId === null) return;
    e.preventDefault();
    lanes.forEach((l) => l.node.classList.toggle('over', l.node === lane));
  });
  board.addEventListener('drop', (e) => {
    const lane = e.target.closest('.lane');
    if (!lane || dragId === null) return;
    e.preventDefault();
    const id = dragId;
    clearDrag();
    setOrderStatus(id, lane.dataset.status);
  });
  board.addEventListener('click', (e) => {
    const c = e.target.closest('.tcard');
    if (!c) return;
    const next = e.target.closest('[data-next]');
    if (next) setOrderStatus(+c.dataset.id, next.dataset.next);
    else openOrderDrawer(+c.dataset.id);
  });
  board.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.classList.contains('tcard')) openOrderDrawer(+e.target.dataset.id);
  });

  const show = (v) => {
    view = v;
    tableCard.hidden = v === 'board';
    board.hidden = v !== 'board';
    $('ordersStatus').hidden = v === 'board';
    $('ordersSort').hidden = v === 'board';
    render();
  };
  // لینکی که فیلتر وضعیت دارد همیشه جدول را نشان می‌دهد، بدون تغییر ترجیح ذخیره‌شده
  if (OS.status !== 'all') view = 'table';
  document.querySelector('.page-head').append(segGroup([['table', 'جدول'], ['board', 'برد کانبان']], view,
    (v) => { UI.ordersView = v; saveUI(); show(v); }, 'نوع نمایش سفارش‌ها', false));
  // هر تغییری در سفارش‌ها جدول را از نو می‌سازد؛ برد هم همان لحظه به‌روز می‌شود
  new MutationObserver(render).observe($('ordersBody'), { childList: true });
  show(view);
};

/* ---------- هیرو و ناوبری بخش‌های صفحه اصلی ---------- */
const initHero = () => {
  const title = $('todayHello');
  // فقط کلمه‌ها جدا می‌شوند تا اتصال حروف فارسی حفظ شود
  title.replaceChildren(...title.textContent.trim().split(/\s+/).flatMap((word, i) => [el('span', { class: 'w', style: '--i:' + i }, word), ' ']));

  // امتحان تم‌ها درست در اولین نگاه
  document.querySelector('.hero-actions').after(el('div', { class: 'try-row' },
    el('span', {}, 'رنگ داشبورد را امتحان کنید:'),
    ACCENTS.map((a) => el('button', {
      type: 'button', class: 'try-dot' + (currentAccent().id === a.id ? ' sel' : ''), 'data-accent-btn': a.id,
      title: 'تم ' + a.label, 'aria-label': 'تم ' + a.label, style: '--d1:' + a.d1 + ';--d2:' + a.d2,
      onclick: (e) => switchAccent(a.id, e.currentTarget),
    }))));

  const live = $('heroLive');
  rollTo(live, state.live);
  setInterval(() => rollTo(live, state.live), 2200);

  // رویدادهای نمونه؛ در سایت واقعی با رویدادهای سرور جایگزین شود
  const text = $('tickerText');
  const cities = ['تهران', 'اصفهان', 'شیراز', 'مشهد', 'تبریز', 'کرج', 'رشت', 'اهواز'];
  const names = DB.orders.flatMap((o) => o.items.map((it) => it.name));
  const products = names.length ? names : ['هدفون بی‌سیم مدل AirPro'];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const templates = [
    () => 'کاربری از ' + pick(cities) + '، «' + pick(products) + '» را به سبد خرید اضافه کرد',
    () => 'بازدیدکننده‌ای از ' + pick(cities) + ' در حال دیدن «' + pick(products) + '» است',
    () => 'عضو تازه‌ای از ' + pick(cities) + ' در خبرنامه ثبت‌نام کرد',
  ];
  const next = () => {
    text.textContent = pick(templates)();
    if (!reduced()) text.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: EASE });
  };
  next();
  setInterval(() => { if (!document.hidden) next(); }, 4000);
};

const initSecNav = () => {
  const nav = $('secNav');
  if (!nav) return;
  const links = $$('a', nav), ind = nav.querySelector('.ind');
  const sections = links.map((a) => document.querySelector(a.getAttribute('href')));
  const spy = () => {
    const line = innerHeight * .45;
    let i = sections.reduce((best, s, k) => (s.getBoundingClientRect().top < line ? k : best), 0);
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = sections.length - 1;
    ind.style.left = links[i].offsetLeft + 'px';
    ind.style.width = links[i].offsetWidth + 'px';
    links.forEach((l, k) => l.classList.toggle('on', k === i));
  };
  links.forEach((a, k) => a.addEventListener('click', (e) => {
    e.preventDefault();
    sections[k].scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
  }));
  addEventListener('scroll', spy, { passive: true });
  addEventListener('resize', spy);
  if (document.fonts) document.fonts.ready.then(spy);
  spy();
};

/* ---------- راه‌اندازی ---------- */
function initFx() {
  initShellExtras();
  initPageHead();
  initTableLabels();
  if (state.route === 'orders') initBoard();
  if (state.route === 'overview') { initHero(); initSecNav(); }
}
