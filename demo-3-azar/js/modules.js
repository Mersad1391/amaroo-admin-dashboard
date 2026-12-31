'use strict';

/* =========================================================
   آمارو — هفت بخش تازه
   محصولات، کوپن‌ها، تقویم محتوا، پیام‌ها، رسانه، مالی و پروفایل
   هر بخش داده نمونه، رندرر و رویدادهای خودش را دارد
   ========================================================= */

/* ---------- داده نمونه؛ فقط اگر از قبل ذخیره نشده باشد ---------- */
const ensureModules = () => {
  let changed = false;
  const add = (key, make) => { if (!DB[key]) { DB[key] = make(); changed = true; } };
  const inDays = (n) => isoOf(daysAgo(-n));
  add('products', () => [
    { id: 'pr1', name: 'هدفون بی‌سیم مدل AirPro', cat: 'صوتی', price: 1850000, stock: 42, sold: 128, h: 245, icon: 'zap', active: true },
    { id: 'pr2', name: 'کیبورد مکانیکال TKL', cat: 'لوازم جانبی', price: 2400000, stock: 6, sold: 87, h: 190, icon: 'grid', active: true },
    { id: 'pr3', name: 'ماوس گیمینگ سبک‌وزن', cat: 'لوازم جانبی', price: 980000, stock: 31, sold: 156, h: 320, icon: 'dot', active: true },
    { id: 'pr4', name: 'پایه نگهدارنده لپ‌تاپ', cat: 'اداری', price: 650000, stock: 0, sold: 64, h: 150, icon: 'monitor', active: true },
    { id: 'pr5', name: 'چراغ مطالعه هوشمند', cat: 'خانه', price: 720000, stock: 18, sold: 45, h: 30, icon: 'star', active: true },
    { id: 'pr6', name: 'اسپیکر بلوتوثی ضدآب', cat: 'صوتی', price: 1350000, stock: 9, sold: 92, h: 210, icon: 'share', active: true },
    { id: 'pr7', name: 'وب‌کم Full HD', cat: 'لوازم جانبی', price: 1150000, stock: 24, sold: 33, h: 265, icon: 'eye', active: false },
    { id: 'pr8', name: 'هاب USB-C هفت‌پورت', cat: 'لوازم جانبی', price: 890000, stock: 57, sold: 71, h: 0, icon: 'boxIn', active: true },
  ]);
  add('coupons', () => [
    { id: 'cp1', code: 'NOWRUZ25', type: 'percent', value: 25, used: 184, limit: 300, expires: inDays(21), active: true },
    { id: 'cp2', code: 'WELCOME10', type: 'percent', value: 10, used: 512, limit: 1000, expires: inDays(90), active: true },
    { id: 'cp3', code: 'FREESHIP', type: 'ship', value: 0, used: 96, limit: 100, expires: inDays(6), active: true },
    { id: 'cp4', code: 'YALDA150', type: 'amount', value: 150000, used: 78, limit: 200, expires: inDays(-12), active: false },
  ]);
  add('events', () => [
    { id: 'ev1', date: inDays(0), title: 'انتشار «راهنمای خرید هدفون»', type: 'post' },
    { id: 'ev2', date: inDays(2), title: 'ارسال خبرنامه هفتگی', type: 'mail' },
    { id: 'ev3', date: inDays(2), title: 'جلسه تیم محتوا', type: 'meet' },
    { id: 'ev4', date: inDays(5), title: 'شروع کمپین آخر هفته', type: 'sale' },
    { id: 'ev5', date: inDays(9), title: 'به‌روزرسانی صفحه اصلی', type: 'post' },
    { id: 'ev6', date: inDays(14), title: 'تخفیف ویژه اعضا', type: 'sale' },
    { id: 'ev7', date: inDays(-3), title: 'انتشار گزارش ماهانه', type: 'post' },
  ]);
  add('threads', () => [
    { id: 't1', name: 'رضا قاسمی', h: 210, unread: 2, messages: [
      { me: false, text: 'سلام، سفارش ۱۰۴۶ من کی ارسال می‌شود؟', at: daysAgo(0, 9).toISOString() },
      { me: false, text: 'برای هدیه لازم دارم و کمی عجله دارم.', at: daysAgo(0, 10).toISOString() }] },
    { id: 't2', name: 'مریم احمدی', h: 30, unread: 1, messages: [
      { me: false, text: 'کد تخفیف WELCOME10 روی سبد من اعمال نمی‌شود.', at: daysAgo(0, 8).toISOString() }] },
    { id: 't3', name: 'امیر رضایی', h: 190, unread: 0, messages: [
      { me: false, text: 'نسخه اول مقاله سرعت سایت آماده است.', at: daysAgo(1, 15).toISOString() },
      { me: true, text: 'عالی، امشب می‌خوانم و نظرم را می‌فرستم.', at: daysAgo(1, 16).toISOString() }] },
    { id: 't4', name: 'الهام نادری', h: 0, unread: 0, messages: [
      { me: false, text: 'ممنون از پیگیری، مرسوله رسید.', at: daysAgo(3, 12).toISOString() },
      { me: true, text: 'خوشحالیم که راضی بودید.', at: daysAgo(3, 13).toISOString() }] },
  ]);
  add('media', () => [
    { id: 'm1', name: 'banner-nowruz.jpg', kind: 'image', size: 420, seed: 3, date: daysAgo(1).toISOString() },
    { id: 'm2', name: 'airpro-front.jpg', kind: 'image', size: 260, seed: 11, date: daysAgo(2).toISOString() },
    { id: 'm3', name: 'intro-video.mp4', kind: 'video', size: 14800, seed: 7, date: daysAgo(4).toISOString() },
    { id: 'm4', name: 'price-list.pdf', kind: 'doc', size: 180, seed: 5, date: daysAgo(5).toISOString() },
    { id: 'm5', name: 'team-photo.jpg', kind: 'image', size: 640, seed: 23, date: daysAgo(8).toISOString() },
    { id: 'm6', name: 'keyboard-desk.jpg', kind: 'image', size: 310, seed: 31, date: daysAgo(9).toISOString() },
    { id: 'm7', name: 'brand-guide.pdf', kind: 'doc', size: 2300, seed: 2, date: daysAgo(15).toISOString() },
    { id: 'm8', name: 'campaign-teaser.mp4', kind: 'video', size: 9200, seed: 17, date: daysAgo(20).toISOString() },
  ]);
  if (changed) saveDB();
};
ensureModules();

const field = (label, node) => el('div', { class: 'field' }, labelFor(node, label), node);
const chipsFill = (box, items, current, onPick) => box.replaceChildren(...items.map(([key, label, count]) =>
  el('button', { type: 'button', class: 'chip', 'aria-pressed': String(current === key), onclick: () => onPick(key) },
    label, count === undefined ? null : el('span', { class: 'cnt num' }, toFa(count)))));
const statCards = (box, items) => {
  const old = $$('.stat-tile b', box).map((b) => b._cur || 0);
  box.replaceChildren(...items.map((s, i) => {
    const num = el('b', { class: 'num' }, s.fmt(old[i] || 0));
    num._cur = old[i] || 0;
    requestAnimationFrame(() => countUp(num, s.value, s.fmt));
    return el('div', { class: 'card stat-tile', style: '--k:var(' + s.c + ')' },
      el('span', { class: 'kpi-ico', html: svg(s.icon, 22) }),
      el('div', {}, el('span', { class: 'st-lbl' }, s.label), num, el('small', {}, s.note)));
  }));
};

/* =====================================================
   محصولات — products.html
   ===================================================== */
const PRS = { q: '', filter: 'all' };
const PRODUCT_ICONS = { pr1: 'headphones', pr2: 'keyboard', pr3: 'mouse', pr4: 'laptop', pr5: 'lamp', pr6: 'speaker', pr7: 'camera', pr8: 'usb' };
const stockInfo = (p) => (p.stock === 0 ? ['st-rose', 'ناموجود'] : p.stock < 10 ? ['st-amber', 'رو به اتمام'] : ['st-green', 'موجود']);
const renderProductsPage = () => {
  const list = DB.products;
  const low = list.filter((p) => p.stock < 10).length;
  statCards($('productStats'), [
    { icon: 'boxIn', c: '--brand-text', label: 'تعداد محصول', value: list.length, fmt: fmtN, note: 'در فروشگاه' },
    { icon: 'wallet', c: '--brand-text', label: 'ارزش موجودی', value: list.reduce((s, p) => s + p.price * p.stock, 0), fmt: moneyShort, note: 'بر اساس قیمت فروش' },
    { icon: 'cart', c: '--brand-text', label: 'فروخته‌شده', value: sum(list, 'sold'), fmt: fmtN, note: 'تعداد اقلام' },
    { icon: 'zap', c: '--brand-text', label: 'نیاز به تأمین', value: low, fmt: fmtN, note: 'موجودی کمتر از ۱۰' },
  ]);
  chipsFill($('productChips'), [['all', 'همه', list.length], ['low', 'رو به اتمام', low], ['off', 'غیرفعال', list.filter((p) => !p.active).length]],
    PRS.filter, (k) => { PRS.filter = k; renderProductsPage(); });
  const q = norm(PRS.q);
  const shown = list.filter((p) => (!q || norm(p.name + ' ' + p.cat).includes(q)) && (PRS.filter === 'all' || (PRS.filter === 'low' ? p.stock < 10 : !p.active)));
  const max = Math.max(1, ...list.map((p) => p.sold));
  $('productGrid').replaceChildren(...(shown.length ? shown.map((p, i) => {
    const [cls, word] = stockInfo(p);
    return el('article', { class: 'card pcard' + (p.active ? '' : ' off'), style: '--h:' + p.h + ';animation-delay:' + i * 55 + 'ms', 'data-id': p.id },
      el('div', { class: 'pc-art' }, el('span', { html: svg(PRODUCT_ICONS[p.id] || p.icon, 46, 1.5) }), el('span', { class: 'st ' + cls }, word)),
      el('div', { class: 'pc-body' },
        el('small', {}, p.cat),
        el('h3', {}, p.name),
        el('b', { class: 'num pc-price' }, money(p.price)),
        el('div', { class: 'pc-row num' }, el('span', {}, 'موجودی: ' + toFa(p.stock)), el('span', {}, 'فروش: ' + toFa(p.sold))),
        el('div', { style: '--sc:var(--brand-text)' }, meterBar(p.sold / max * 100)),
        el('div', { class: 'pc-actions' },
          el('button', { type: 'button', class: 'btn btn-soft btn-sm', 'data-act': 'edit' }, 'ویرایش'),
          el('button', { type: 'button', class: 'btn btn-ghost btn-sm', 'data-act': 'toggle' }, p.active ? 'غیرفعال‌سازی' : 'فعال‌سازی'),
          el('button', { type: 'button', class: 'mini-btn danger', 'data-act': 'del', 'aria-label': 'حذف', html: svg('trash', 16) }))));
  }) : [el('div', { class: 'card wide' }, emptyBox('محصولی پیدا نشد', 'فیلتر یا عبارت جستجو را تغییر دهید'))]));
};

const openProductEditor = (id) => {
  const p = id ? DB.products.find((x) => x.id === id) : null;
  const name = el('input', { class: 'input full', maxlength: 60, value: p ? p.name : '', placeholder: 'نام محصول' });
  const cat = el('input', { class: 'input full', maxlength: 30, value: p ? p.cat : '', placeholder: 'مثلاً صوتی' });
  const price = el('input', { class: 'input full', type: 'number', min: 0, value: p ? p.price : '', placeholder: 'تومان' });
  const stock = el('input', { class: 'input full', type: 'number', min: 0, value: p ? p.stock : 10 });
  const save = () => {
    if (!name.value.trim()) { shake(name); return; }
    if (!(+price.value > 0)) { shake(price); return; }
    const data = { name: name.value.trim(), cat: cat.value.trim() || 'سایر', price: +price.value, stock: Math.max(0, +stock.value || 0) };
    if (p) Object.assign(p, data);
    else DB.products.unshift(Object.assign({ id: uid(), sold: 0, h: SWATCH_HUES[DB.products.length % SWATCH_HUES.length], icon: 'boxIn', active: true }, data));
    saveDB(); closeDrawer(); renderProductsPage();
    toast(p ? 'محصول ذخیره شد' : 'محصول تازه اضافه شد');
    if (!p) confetti();
  };
  openDrawer(p ? 'ویرایش محصول' : 'محصول جدید', [
    field('نام محصول', name), field('دسته', cat),
    el('div', { class: 'field-row' }, field('قیمت (تومان)', price), field('موجودی', stock)),
  ], [
    el('button', { type: 'button', class: 'btn btn-ghost', onclick: closeDrawer }, 'انصراف'),
    el('button', { type: 'button', class: 'btn btn-primary', onclick: save }, 'ذخیره محصول'),
  ]);
};

renderers.products = renderProductsPage;
inits.products = () => {
  $('productSearch').addEventListener('input', (e) => { PRS.q = e.target.value; renderProductsPage(); });
  $('productNew').addEventListener('click', () => openProductEditor(null));
  $('productGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const id = btn.closest('[data-id]').dataset.id;
    const i = DB.products.findIndex((x) => x.id === id);
    const p = DB.products[i];
    if (btn.dataset.act === 'edit') openProductEditor(id);
    if (btn.dataset.act === 'toggle') { p.active = !p.active; saveDB(); renderProductsPage(); toast(p.active ? 'محصول فعال شد' : 'محصول غیرفعال شد'); }
    if (btn.dataset.act === 'del') {
      DB.products.splice(i, 1); saveDB(); renderProductsPage();
      undoToast('محصول حذف شد', () => { DB.products.splice(i, 0, p); saveDB(); renderProductsPage(); });
    }
  });
};

/* =====================================================
   کوپن‌ها — coupons.html
   ===================================================== */
const couponState = (c) => (c.expires < isoOf(new Date()) ? 'expired' : !c.active ? 'off' : c.used >= c.limit ? 'full' : 'on');
const COUPON_LABEL = { on: ['st-green', 'فعال'], off: ['st-slate', 'متوقف'], expired: ['st-rose', 'منقضی'], full: ['st-amber', 'تکمیل ظرفیت'] };
const couponValue = (c) => (c.type === 'percent' ? fmtPct(c.value, 0) : c.type === 'ship' ? 'ارسال رایگان' : money(c.value));

const renderCoupons = () => {
  const list = DB.coupons;
  statCards($('couponStats'), [
    { icon: 'percent', c: '--brand-text', label: 'کد فعال', value: list.filter((c) => couponState(c) === 'on').length, fmt: fmtN, note: 'قابل استفاده' },
    { icon: 'cart', c: '--brand-text', label: 'دفعات استفاده', value: sum(list, 'used'), fmt: fmtN, note: 'همه کدها' },
    { icon: 'clock', c: '--brand-text', label: 'رو به انقضا', value: list.filter((c) => couponState(c) === 'on' && diffToday(c.expires) <= 7).length, fmt: fmtN, note: 'تا یک هفته دیگر' },
    { icon: 'ban', c: '--brand-text', label: 'منقضی', value: list.filter((c) => couponState(c) === 'expired').length, fmt: fmtN, note: 'دیگر کار نمی‌کند' },
  ]);
  $('couponGrid').replaceChildren(...(list.length ? list.map((c, i) => {
    const [cls, word] = COUPON_LABEL[couponState(c)];
    return el('article', { class: 'card ticket', 'data-id': c.id, style: 'animation-delay:' + i * 70 + 'ms' },
      el('div', { class: 'tk-side' }, el('b', { class: 'num' }, couponValue(c)), el('small', {}, c.type === 'ship' ? 'هزینه ارسال' : 'تخفیف')),
      el('div', { class: 'tk-main' },
        el('div', { class: 'tk-code' }, el('code', {}, c.code), el('span', { class: 'st ' + cls }, word)),
        el('small', {}, 'اعتبار تا ' + fmtDateFull(c.expires + 'T12:00')),
        el('div', { style: '--sc:var(--brand)' }, meterBar(Math.min(100, c.used / c.limit * 100))),
        el('small', { class: 'num' }, toFa(c.used) + ' از ' + toFa(c.limit) + ' استفاده'),
        el('div', { class: 'pc-actions' },
          el('button', { type: 'button', class: 'btn btn-soft btn-sm', 'data-act': 'copy' }, 'کپی کد'),
          el('button', { type: 'button', class: 'switch', role: 'switch', 'aria-checked': String(c.active), 'aria-label': 'فعال بودن کد ' + c.code, 'data-act': 'toggle' }),
          el('button', { type: 'button', class: 'mini-btn danger', 'data-act': 'del', 'aria-label': 'حذف', html: svg('trash', 16) }))));
  }) : [el('div', { class: 'card wide' }, emptyBox('هنوز کوپنی ندارید', 'اولین کد تخفیف را بسازید'))]));
};
const diffToday = (iso) => Math.round((new Date(iso + 'T12:00') - new Date(isoOf(new Date()) + 'T12:00')) / 864e5);

const openCouponEditor = () => {
  const code = el('input', { class: 'input full', maxlength: 16, placeholder: 'SUMMER20', style: 'direction:ltr;text-align:left;text-transform:uppercase' });
  const type = el('select', { class: 'select full' }, el('option', { value: 'percent' }, 'درصدی'), el('option', { value: 'amount' }, 'مبلغ ثابت'), el('option', { value: 'ship' }, 'ارسال رایگان'));
  const value = el('input', { class: 'input full', type: 'number', min: 0, value: 15 });
  const limit = el('input', { class: 'input full', type: 'number', min: 1, value: 100 });
  const days = el('input', { class: 'input full', type: 'number', min: 1, value: 30 });
  type.addEventListener('change', () => { value.disabled = type.value === 'ship'; value.value = type.value === 'amount' ? 100000 : 15; });
  const random = () => { code.value = 'AMR' + Math.random().toString(36).slice(2, 7).toUpperCase(); };
  const save = () => {
    const c = code.value.trim().toUpperCase().replace(/\s+/g, '');
    if (!/^[A-Z0-9_-]{3,}$/.test(c) || DB.coupons.some((x) => x.code === c)) { shake(code); toast('کد باید یکتا و دست‌کم سه حرف انگلیسی باشد'); return; }
    if (type.value !== 'ship' && !(+value.value > 0 && (type.value !== 'percent' || +value.value <= 90))) { shake(value); return; }
    DB.coupons.unshift({ id: uid(), code: c, type: type.value, value: type.value === 'ship' ? 0 : +value.value, used: 0, limit: Math.max(1, +limit.value || 1), expires: isoOf(daysAgo(-Math.max(1, +days.value || 1))), active: true });
    saveDB(); closeDrawer(); renderCoupons(); confetti(); toast('کوپن ساخته شد');
  };
  openDrawer('کوپن جدید', [
    field('کد تخفیف', code),
    el('button', { type: 'button', class: 'btn btn-ghost btn-sm', style: 'margin:-8px 0 14px', onclick: random }, 'ساخت کد تصادفی'),
    el('div', { class: 'field-row' }, field('نوع', type), field('مقدار', value)),
    el('div', { class: 'field-row' }, field('سقف استفاده', limit), field('مدت اعتبار (روز)', days)),
  ], [
    el('button', { type: 'button', class: 'btn btn-ghost', onclick: closeDrawer }, 'انصراف'),
    el('button', { type: 'button', class: 'btn btn-primary', onclick: save }, 'ساخت کوپن'),
  ]);
};

renderers.coupons = renderCoupons;
inits.coupons = () => {
  $('couponNew').addEventListener('click', openCouponEditor);
  $('couponGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const id = btn.closest('[data-id]').dataset.id;
    const i = DB.coupons.findIndex((x) => x.id === id);
    const c = DB.coupons[i];
    if (btn.dataset.act === 'copy') {
      const fallback = () => toast('کد: ' + c.code);
      if (navigator.clipboard) navigator.clipboard.writeText(c.code).then(() => toast('کد ' + c.code + ' کپی شد')).catch(fallback);
      else fallback();
    }
    if (btn.dataset.act === 'toggle') { c.active = !c.active; saveDB(); renderCoupons(); }
    if (btn.dataset.act === 'del') {
      DB.coupons.splice(i, 1); saveDB(); renderCoupons();
      undoToast('کوپن حذف شد', () => { DB.coupons.splice(i, 0, c); saveDB(); renderCoupons(); });
    }
  });
};

/* =====================================================
   تقویم محتوا — calendar.html
   ===================================================== */
const EVENT_TYPES = { post: ['انتشار محتوا', '--brand-text'], mail: ['خبرنامه', '--brand-text'], sale: ['کمپین فروش', '--brand-text'], meet: ['جلسه', '--brand-text'] };
const jParts = (d) => {
  const parts = new Intl.DateTimeFormat('en-US-u-ca-persian', { year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(d);
  const get = (t) => parseInt(parts.find((p) => p.type === t).value, 10);
  return { y: get('year'), m: get('month'), d: get('day') };
};
const noon = (iso) => new Date(iso + 'T12:00');
const shiftDay = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const CAL = { offset: 0, selected: isoOf(new Date()) };
// اولین روز ماه شمسی که offset ماه با امروز فاصله دارد
const monthStart = (offset) => {
  const today = noon(isoOf(new Date()));
  let d = shiftDay(today, 1 - jParts(today).d);
  for (let i = 0; i < Math.abs(offset); i++) {
    const near = shiftDay(d, offset > 0 ? 34 : -1);
    d = shiftDay(near, 1 - jParts(near).d);
  }
  return d;
};

const renderCalendarPage = (animate) => {
  const first = monthStart(CAL.offset);
  const month = jParts(first).m;
  const days = [];
  for (let d = first; jParts(d).m === month; d = shiftDay(d, 1)) days.push(d);
  $('calTitle').textContent = jFmt(first, { month: 'long', year: 'numeric' });
  const lead = (first.getDay() + 1) % 7;
  const today = isoOf(new Date());
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push(el('span', { class: 'day empty-day' }));
  days.forEach((d, i) => {
    const iso = isoOf(d);
    const events = DB.events.filter((ev) => ev.date === iso);
    cells.push(el('button', {
      type: 'button', 'data-date': iso, style: '--d:' + (animate ? (i + lead) * 14 : 0) + 'ms',
      class: 'day' + (iso === today ? ' today' : '') + (iso === CAL.selected ? ' sel' : '') + (d.getDay() === 5 ? ' fri' : ''),
    },
      el('b', { class: 'num' }, toFa(i + 1)),
      events.slice(0, 2).map((ev) => el('span', { class: 'ev', style: '--k:var(' + EVENT_TYPES[ev.type][1] + ')' }, ev.title)),
      events.length > 2 ? el('em', {}, '+' + toFa(events.length - 2)) : null));
  });
  const grid = $('calGrid');
  grid.classList.toggle('anim', !!animate);
  grid.replaceChildren(...cells);
  renderDayPanel();
};

const renderDayPanel = () => {
  const events = DB.events.filter((ev) => ev.date === CAL.selected);
  $('dayTitle').textContent = jFmt(noon(CAL.selected), { weekday: 'long', day: 'numeric', month: 'long' });
  $('dayList').replaceChildren(...(events.length ? events.map((ev) =>
    el('div', { class: 'day-ev', style: '--k:var(' + EVENT_TYPES[ev.type][1] + ')' },
      el('div', {}, el('b', {}, ev.title), el('small', {}, EVENT_TYPES[ev.type][0])),
      el('button', { type: 'button', class: 'mini-btn danger', 'data-del': ev.id, 'aria-label': 'حذف', html: svg('trash', 15) })))
    : [el('p', { class: 'hint' }, 'برای این روز برنامه‌ای ثبت نشده است.')]));
};

renderers.calendar = () => renderCalendarPage(true);
inits.calendar = () => {
  $('eventType').replaceChildren(...Object.entries(EVENT_TYPES).map(([k, v]) => el('option', { value: k }, v[0])));
  $('calPrev').addEventListener('click', () => { CAL.offset--; renderCalendarPage(true); });
  $('calNext').addEventListener('click', () => { CAL.offset++; renderCalendarPage(true); });
  $('calToday').addEventListener('click', () => { CAL.offset = 0; CAL.selected = isoOf(new Date()); renderCalendarPage(true); });
  $('calGrid').addEventListener('click', (e) => {
    const day = e.target.closest('[data-date]');
    if (!day) return;
    CAL.selected = day.dataset.date;
    renderCalendarPage(false);
  });
  $('dayForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = $('eventTitle').value.trim();
    if (!title) { shake($('eventTitle')); return; }
    DB.events.push({ id: uid(), date: CAL.selected, title, type: $('eventType').value });
    saveDB(); $('eventTitle').value = ''; renderCalendarPage(false); toast('رویداد ثبت شد');
  });
  $('dayList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-del]');
    if (!btn) return;
    const i = DB.events.findIndex((ev) => ev.id === btn.dataset.del);
    const [removed] = DB.events.splice(i, 1);
    saveDB(); renderCalendarPage(false);
    undoToast('رویداد حذف شد', () => { DB.events.splice(i, 0, removed); saveDB(); renderCalendarPage(false); });
  });
};

/* =====================================================
   پیام‌ها — messages.html
   منوی سه‌نقطه هر پیام: ویرایش، کپی و حذف (برای کاربر و مدیر)
   ===================================================== */
P.more = '<circle cx="5" cy="12" r="1.8" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.8" fill="currentColor" stroke="none"/>';

const MS = { q: '', active: null, menu: null };
const REPLIES = ['ممنون از پاسخ سریع‌تان.', 'بسیار عالی، منتظر خبرتان هستم.', 'متوجه شدم، سپاس.', 'خیلی لطف کردید.'];
const lastOf = (t) => t.messages[t.messages.length - 1] || { text: 'گفتگوی خالی', me: false, at: '' };
const threadOf = (id) => DB.threads.find((t) => t.id === id);
const msgOf = (t, id) => (t ? t.messages.find((m) => m.id === id) : null);

// پیام‌های نمونه قدیمی شناسه ندارند؛ یک بار به آن‌ها شناسه می‌دهیم
(() => {
  let changed = false;
  (DB.threads || []).forEach((t) => t.messages.forEach((m) => { if (!m.id) { m.id = uid(); changed = true; } }));
  if (changed) saveDB();
})();

const bubble = (m, tId) => el('div', {
  class: 'bubble ' + (m.me ? 'me' : 'them') + (m.edited ? ' edited' : ''),
  'data-msg': m.id, 'data-thread': tId,
},
  el('p', {}, m.text),
  el('small', {}, (m.edited ? 'ویرایش‌شده · ' : '') + timeAgo(m.at)),
  el('button', {
    type: 'button', class: 'msg-dots', 'data-act': 'menu', 'aria-label': 'گزینه‌های پیام',
    'aria-haspopup': 'menu', 'aria-expanded': 'false', title: 'گزینه‌های پیام', html: svg('more', 16),
  }));

const renderThreads = () => {
  const q = norm(MS.q);
  const list = DB.threads.filter((t) => !q || norm(t.name + ' ' + lastOf(t).text).includes(q))
    .sort((a, b) => lastOf(b).at.localeCompare(lastOf(a).at));
  $('threadList').replaceChildren(...(list.length ? list.map((t) =>
    el('button', { type: 'button', class: 'thread' + (t.id === MS.active ? ' on' : ''), 'data-id': t.id },
      el('span', { class: 'avatar', style: '--h:' + t.h }, initials(t.name)),
      el('span', { class: 'th-txt' }, el('b', {}, t.name), el('small', {}, (lastOf(t).me ? 'شما: ' : '') + lastOf(t).text)),
      t.unread ? el('span', { class: 'sb-badge' }, toFa(t.unread)) : null)
  ) : [el('p', { class: 'hint', style: 'padding:16px' }, 'گفتگویی پیدا نشد')]));
};

const renderChat = () => {
  const t = threadOf(MS.active);
  if (!t) return;
  closeMsgMenu();
  $('chatBody').replaceChildren(...t.messages.map((m) => bubble(m, t.id)));
  $('chatBody').scrollTop = $('chatBody').scrollHeight;
  renderThreads();
};

// در موبایل اول فهرست دیده می‌شود؛ گفتگو فقط با انتخاب کاربر باز و خوانده می‌شود
const openThread = (id, byUser) => {
  const t = threadOf(id);
  if (!t) return;
  const chat = $('chatHead').closest('.chat');
  MS.active = id;
  if (byUser) chat.classList.add('show-chat');
  if (t.unread && (byUser || innerWidth > 720)) { t.unread = 0; saveDB(); renderNav(); }
  $('chatHead').replaceChildren(
    el('button', { type: 'button', class: 'icon-btn chat-back', 'aria-label': 'بازگشت به گفتگوها', html: svg('back', 18, 2.4), onclick: () => chat.classList.remove('show-chat') }),
    el('span', { class: 'avatar', style: '--h:' + t.h }, initials(t.name)),
    el('div', {}, el('b', {}, t.name), el('small', {}, 'گفتگو با کاربر سایت')));
  renderChat();
};

/* ---------- منوی شناور پیام ---------- */
const closeMsgMenu = () => {
  if (MS.menu) { MS.menu.remove(); MS.menu = null; }
  $$('.msg-dots').forEach((b) => { b.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); });
};

const copyText = (text) => {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => toast('متن پیام کپی شد')).catch(() => toast('متن: ' + text));
  } else toast('متن: ' + text);
};

// ویرایش درجا، داخل خود حباب
const startEdit = (tId, mId) => {
  const t = threadOf(tId), m = msgOf(t, mId);
  const node = $('chatBody').querySelector('[data-msg="' + mId + '"]');
  if (!m || !node || node.classList.contains('editing')) return;
  const p = node.querySelector('p');
  const ta = el('textarea', { class: 'textarea msg-edit', maxlength: 300, rows: 2, 'aria-label': 'ویرایش پیام' }, m.text);
  const actions = el('div', { class: 'edit-actions' });
  node.classList.add('editing');
  p.replaceWith(ta);
  node.append(actions);
  const cancel = () => { saveDB(); renderChat(); };
  const save = () => {
    const text = ta.value.trim();
    if (!text) { shake(ta); return; }
    m.text = text;
    m.edited = true;
    saveDB(); renderChat(); toast('پیام ویرایش شد');
  };
  actions.append(
    el('button', { type: 'button', class: 'btn btn-ghost btn-sm', onclick: cancel }, 'انصراف'),
    el('button', { type: 'button', class: 'btn btn-primary btn-sm', onclick: save, html: svg('check', 14) + '<span>ذخیره</span>' }));
  ta.focus();
  ta.setSelectionRange(ta.value.length, ta.value.length);
  ta.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); cancel(); }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); save(); }
  });
};

const deleteMessage = (tId, mId) => {
  const t = threadOf(tId);
  if (!t) return;
  const i = t.messages.findIndex((m) => m.id === mId);
  if (i < 0) return;
  const [removed] = t.messages.splice(i, 1);
  saveDB(); renderChat();
  undoToast('پیام حذف شد', () => {
    t.messages.splice(Math.min(i, t.messages.length), 0, removed);
    saveDB();
    if (MS.active === tId) renderChat(); else renderThreads();
  });
};

const openMsgMenu = (dot) => {
  if (MS.menu) closeMsgMenu();
  const host = dot.closest('.bubble');
  if (!host) return;
  const tId = host.dataset.thread, mId = host.dataset.msg;
  const m = msgOf(threadOf(tId), mId);
  if (!m) return;
  dot.classList.add('open');
  dot.setAttribute('aria-expanded', 'true');

  const item = (icon, label, cls, fn) => el('button', {
    type: 'button', class: 'msg-menu-item' + (cls ? ' ' + cls : ''), role: 'menuitem',
    onclick: () => { closeMsgMenu(); fn(); },
  }, el('span', { html: svg(icon, 16) }), el('span', {}, label));

  const menu = el('div', { class: 'msg-menu', role: 'menu', 'aria-label': 'گزینه‌های پیام' },
    item('edit', 'ویرایش پیام', '', () => startEdit(tId, mId)),
    item('copy', 'کپی متن', '', () => copyText(m.text)),
    el('span', { class: 'msg-menu-sep', 'aria-hidden': 'true' }),
    item('trash', 'حذف پیام', 'danger', () => deleteMessage(tId, mId)));
  document.body.append(menu);
  MS.menu = menu;
  const r = dot.getBoundingClientRect(), box = menu.getBoundingClientRect();
  const left = clamp(r.left + r.width / 2 - box.width / 2, 8, Math.max(8, innerWidth - box.width - 8));
  let top = r.bottom + 8;
  if (top + box.height > innerHeight - 8) top = r.top - box.height - 8;
  menu.style.left = left + 'px';
  menu.style.top = Math.max(8, top) + 'px';
  if (!reduced()) menu.animate([{ opacity: 0, transform: 'translateY(-8px) scale(.94)' }, { opacity: 1, transform: 'none' }],
    { duration: 220, easing: EASE });
};

renderers.messages = () => { openThread(MS.active || (DB.threads[0] && DB.threads[0].id)); };
inits.messages = () => {
  $('threadSearch').addEventListener('input', (e) => { MS.q = e.target.value; renderThreads(); });
  $('threadList').addEventListener('click', (e) => { const b = e.target.closest('[data-id]'); if (b) openThread(b.dataset.id, true); });

  $('chatBody').addEventListener('click', (e) => {
    const dot = e.target.closest('.msg-dots');
    if (!dot) return;
    e.stopPropagation();
    if (dot.classList.contains('open')) closeMsgMenu(); else openMsgMenu(dot);
  });
  document.addEventListener('mousedown', (e) => {
    if (MS.menu && !e.target.closest('.msg-menu') && !e.target.closest('.msg-dots')) closeMsgMenu();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && MS.menu) closeMsgMenu(); });
  $('chatBody').addEventListener('scroll', closeMsgMenu, { passive: true });
  addEventListener('resize', closeMsgMenu);

  $('chatForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = $('chatInput').value.trim();
    const t = threadOf(MS.active);
    if (!text || !t) return;
    const msg = { id: uid(), me: true, text, at: new Date().toISOString() };
    t.messages.push(msg); saveDB(); $('chatInput').value = '';
    renderChat();
    // پاسخ خودکار نمونه، با نشانگر «در حال نوشتن»
    const typing = el('div', { class: 'bubble them typing', 'aria-label': 'در حال نوشتن' }, el('i'), el('i'), el('i'));
    setTimeout(() => { if (MS.active === t.id) { $('chatBody').append(typing); $('chatBody').scrollTop = $('chatBody').scrollHeight; } }, 500);
    setTimeout(() => {
      const reply = { id: uid(), me: false, text: REPLIES[Math.floor(Math.random() * REPLIES.length)], at: new Date().toISOString() };
      t.messages.push(reply);
      typing.remove();
      if (MS.active !== t.id) t.unread += 1;
      else if ($('chatBody').querySelector('.editing')) $('chatBody').append(bubble(reply, t.id)); // ویرایش نیمه‌کاره پاک نشود
      else renderChat();
      saveDB(); renderThreads(); renderNav();
    }, 2000);
  });
};

/* =====================================================
   گالری رسانه — media.html
   ===================================================== */
const MD = { kind: 'all' };
const KINDS = { image: 'تصویر', video: 'ویدیو', doc: 'سند' };
const mediaSize = (kb) => (kb >= 1024 ? toFa((kb / 1024).toFixed(1).replace('.', '٫')) + ' مگابایت' : toFa(kb) + ' کیلوبایت');
const mediaArt = (m) => {
  if (m.kind === 'doc') return '<div class="art-doc">' + svg('file', 46, 1.5) + '</div>';
  const rnd = mulberry(m.seed), h = Math.round(rnd() * 360), sx = 30 + rnd() * 120, sy = 24 + rnd() * 30, p = 60 + rnd() * 30;
  const art = '<svg viewBox="0 0 180 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<rect width="180" height="120" fill="hsl(' + h + ' 70% 78%)"/>' +
    '<circle cx="' + sx + '" cy="' + sy + '" r="' + (12 + rnd() * 10) + '" fill="hsl(' + ((h + 40) % 360) + ' 95% 92%)"/>' +
    '<path d="M0 ' + p + ' Q45 ' + (p - 45) + ' 90 ' + p + ' T180 ' + (p - 8) + ' V120 H0Z" fill="hsl(' + ((h + 180) % 360) + ' 40% 56%)"/>' +
    '<path d="M0 ' + (p + 20) + ' Q55 ' + (p - 12) + ' 110 ' + (p + 24) + ' T180 ' + (p + 10) + ' V120 H0Z" fill="hsl(' + ((h + 200) % 360) + ' 45% 38%)"/></svg>';
  return art + (m.kind === 'video' ? '<span class="play">' + svg('play', 22) + '</span>' : '');
};
P.play = '<path d="M8 5v14l11-7Z" fill="currentColor"/>';

const renderMedia = () => {
  const list = DB.media;
  chipsFill($('mediaChips'), [['all', 'همه', list.length], ...Object.entries(KINDS).map(([k, v]) => [k, v, list.filter((m) => m.kind === k).length])],
    MD.kind, (k) => { MD.kind = k; renderMedia(); });
  const used = sum(list, 'size') / 1024;
  $('mediaUsage').textContent = toFa(used.toFixed(1).replace('.', '٫')) + ' از ۱۰۰ مگابایت';
  $('mediaMeter').replaceChildren(meterBar(Math.min(100, used)));
  const shown = list.filter((m) => MD.kind === 'all' || m.kind === MD.kind);
  $('mediaGrid').replaceChildren(...(shown.length ? shown.map((m, i) =>
    el('article', { class: 'card mcard', style: 'animation-delay:' + i * 45 + 'ms', 'data-id': m.id },
      el('div', { class: 'm-art', html: mediaArt(m) }),
      el('div', { class: 'm-info' }, el('b', { title: m.name }, m.name), el('small', {}, mediaSize(m.size) + ' · ' + fmtDate(m.date))),
      el('button', { type: 'button', class: 'mini-btn danger', 'data-act': 'del', 'aria-label': 'حذف ' + m.name, html: svg('trash', 15) })))
    : [el('div', { class: 'card wide' }, emptyBox('فایلی نیست', 'فایل‌ها را اینجا رها کنید'))]));
};
const addFiles = (files) => {
  const list = Array.from(files || []);
  if (!list.length) return;
  list.forEach((f, i) => DB.media.unshift({
    id: uid(), name: f.name, size: Math.max(1, Math.round(f.size / 1024)), seed: f.name.length * 7 + i + (f.size % 97),
    kind: f.type.startsWith('image/') ? 'image' : f.type.startsWith('video/') ? 'video' : 'doc', date: new Date().toISOString(),
  }));
  saveDB(); MD.kind = 'all'; renderMedia(); confetti();
  toast(toFa(list.length) + ' فایل به گالری اضافه شد (نمایش نمونه)');
};

renderers.media = renderMedia;
inits.media = () => {
  const zone = $('dropZone');
  $('mediaPick').addEventListener('change', (e) => { addFiles(e.target.files); e.target.value = ''; });
  ['dragenter', 'dragover'].forEach((t) => zone.addEventListener(t, (e) => { e.preventDefault(); zone.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((t) => zone.addEventListener(t, (e) => { e.preventDefault(); zone.classList.remove('over'); }));
  zone.addEventListener('drop', (e) => addFiles(e.dataTransfer.files));
  $('mediaGrid').addEventListener('click', (e) => {
    const card = e.target.closest('[data-id]');
    if (!card) return;
    const i = DB.media.findIndex((m) => m.id === card.dataset.id);
    const m = DB.media[i];
    if (e.target.closest('[data-act="del"]')) {
      DB.media.splice(i, 1); saveDB(); renderMedia();
      undoToast('فایل حذف شد', () => { DB.media.splice(i, 0, m); saveDB(); renderMedia(); });
      return;
    }
    openDrawer(m.name, [
      el('div', { class: 'm-preview', html: mediaArt(m) }),
      el('div', { class: 'kv', style: 'margin-top:14px' },
        el('div', { class: 'kv-row' }, el('span', {}, 'نوع'), el('b', {}, KINDS[m.kind])),
        el('div', { class: 'kv-row' }, el('span', {}, 'حجم'), el('b', {}, mediaSize(m.size))),
        el('div', { class: 'kv-row' }, el('span', {}, 'تاریخ'), el('b', {}, fmtDateFull(m.date)))),
    ], [el('button', { type: 'button', class: 'btn btn-primary', onclick: closeDrawer }, 'بستن')]);
  });
};

/* =====================================================
   مالی — finance.html
   ===================================================== */
const monthlyData = () => {
  const map = new Map();
  TRAFFIC.forEach((d) => {
    const date = noon(d.date);
    const p = jParts(date), key = p.y * 100 + p.m;
    if (!map.has(key)) map.set(key, { key, label: jFmt(date, { month: 'long' }), income: 0, orders: 0 });
    const m = map.get(key);
    m.income += d.revenue; m.orders += d.orders;
  });
  return Array.from(map.values()).slice(-6).map((m, i) => {
    const rnd = mulberry(m.key + i);
    return Object.assign(m, { cost: Math.round(m.income * (0.58 + rnd() * 0.1)) });
  });
};
const EXPENSES = [
  { label: 'خرید کالا', share: 58, c: 'var(--brand)' }, { label: 'تبلیغات', share: 14, c: 'var(--brand)' }, { label: 'حقوق و دستمزد', share: 18, c: 'var(--brand)' },
  { label: 'ارسال و بسته‌بندی', share: 7, c: 'var(--brand)' }, { label: 'سرور و ابزار', share: 3, c: 'var(--brand)' },
];

const renderFinance = () => {
  const months = monthlyData();
  const income = sum(months, 'income'), cost = sum(months, 'cost'), orders = sum(months, 'orders');
  statCards($('financeStats'), [
    { icon: 'wallet', c: '--brand-text', label: 'درآمد شش ماه', value: income, fmt: moneyShort, note: fmtN(orders) + ' سفارش' },
    { icon: 'down', c: '--brand-text', label: 'هزینه‌ها', value: cost, fmt: moneyShort, note: 'خرید، تبلیغ و حقوق' },
    { icon: 'up', c: '--brand-text', label: 'سود خالص', value: income - cost, fmt: moneyShort, note: 'درآمد منهای هزینه' },
    { icon: 'percent', c: '--brand-text', label: 'حاشیه سود', value: (income - cost) / income * 100, fmt: (v) => fmtPct(v, 1), note: 'سهم سود از فروش' },
  ]);
  const max = niceMax(Math.max(...months.map((m) => m.income)) * 1.05);
  const short = (v) => compactFmt.format(v * curFactor());
  const holder = $('financeBars');
  holder.classList.remove('in');
  holder.replaceChildren(
    el('div', { class: 'bars-plot' },
      [0, 1, 2, 3, 4].map((g) => el('span', { class: 'bars-grid', style: 'bottom:' + g * 25 + '%' }, el('em', {}, short(max * g / 4)))),
      el('div', { class: 'bars-row' }, months.map((m, i) => el('div', {
        class: 'bar-col pair',
        onmousemove: (e) => floatTip(e, '<b>' + m.label + '</b><br>درآمد: ' + money(m.income) + '<br>هزینه: ' + money(m.cost) + '<br>سود: <b>' + money(m.income - m.cost) + '</b>'),
        onmouseleave: hideFloatTip,
      },
        el('div', { class: 'bar-fill', style: '--bh:' + (m.income / max * 100).toFixed(1) + '%;--d:' + i * 90 + 'ms' }),
        el('div', { class: 'bar-fill hot', style: '--bh:' + (m.cost / max * 100).toFixed(1) + '%;--d:' + (i * 90 + 60) + 'ms' }))))),
    el('div', { class: 'bars-x' }, months.map((m) => el('span', {}, m.label))));
  void holder.offsetWidth;
  onView(holder, () => holder.classList.add('in'));

  $('expenseList').replaceChildren(...EXPENSES.map((x) => el('div', { class: 'src-row', style: '--sc:' + x.c },
    el('div', { class: 'src-top' }, el('span', {}, x.label), el('small', { class: 'num' }, moneyShort(cost * x.share / 100)), el('b', { class: 'num' }, fmtPct(x.share, 0))),
    meterBar(x.share * 1.5))));

  $('txBody').replaceChildren(...DB.orders.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8).map((o) => {
    const refund = o.status === 'cancelled';
    return el('tr', {},
      el('td', { class: 'num' }, '#' + toFa(o.id)),
      el('td', {}, el('div', { class: 'cell-main' }, el('span', { class: 'avatar', style: '--h:' + o.h }, initials(o.customer)), el('div', { class: 'txt' }, el('b', {}, o.customer)))),
      el('td', {}, el('span', { class: 'st ' + (refund ? 'st-rose' : o.paid ? 'st-green' : 'st-amber') }, refund ? 'بازگشتی' : o.paid ? 'واریز' : 'در انتظار')),
      el('td', { class: 'num', style: 'font-weight:800;color:var(' + (refund ? '--danger' : '--ok') + ')' }, (refund ? '− ' : '+ ') + money(o.total)),
      el('td', { style: 'font-size:.8rem;color:var(--text-3)' }, fmtDate(o.date)));
  }));
};

renderers.finance = renderFinance;
inits.finance = () => {
  $('financeCsv').addEventListener('click', () => {
    const rows = [['ماه', 'درآمد (تومان)', 'هزینه (تومان)', 'سود (تومان)', 'سفارش']]
      .concat(monthlyData().map((m) => [m.label, m.income, m.cost, m.income - m.cost, m.orders]));
    const url = URL.createObjectURL(new Blob(['\uFEFF' + rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8' }));
    const a = el('a', { href: url, download: 'amaroo-finance.csv' });
    document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    toast('گزارش مالی دانلود شد');
  });
};

/* =====================================================
   پروفایل من — profile.html
   ===================================================== */

const fillProfileForm = () => {
  const p = profile();
  $('pfName').value = p.name; $('pfEmail').value = p.email; $('pfPhone').value = p.phone; $('pfBio').value = p.bio;
  $('pf2fa').setAttribute('aria-checked', String(p.twoFactor));
};
const bumpAvatar = () => {
  if (!reduced()) $('pfAvatar').animate([{ transform: 'scale(.6) rotate(-20deg)' }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.34,1.56,.64,1)' });
};
const renderAvatarGrid = () => {
  const p = profile(), photo = photoOf(p);
  $('upPreview').innerHTML = photo ? avatarHTML({ avatar: 'photo', photo }) : svg('camera', 28, 1.7);
  $('upPreview').classList.toggle('has', !!photo);
  $('upTitle').textContent = photo ? 'عکس شما ذخیره شده است' : 'عکس خودتان را بگذارید';
  $('avatarPick').innerHTML = svg('upload', 16, 2.2) + '<span>' + (photo ? 'تغییر عکس' : 'آپلود عکس') + '</span>';
  $('avatarRemove').hidden = !photo;
  // عکس شخصی هم کنار آواتارها قابل انتخاب است
  const tiles = (photo ? [{ id: 'photo', label: 'عکس من' }] : []).concat(AVATARS);
  $('avatarGrid').replaceChildren(...tiles.map((a, i) => el('button', {
    type: 'button', class: 'av-pick' + (a.id === p.avatar ? ' sel' : ''), style: 'animation-delay:' + i * 45 + 'ms',
    'aria-label': a.id === 'photo' ? a.label : 'آواتار ' + a.label, 'aria-pressed': String(a.id === p.avatar), title: a.label,
    html: avatarHTML({ avatar: a.id, photo }),
    onclick: () => {
      saveProfile({ avatar: a.id });
      renderAvatarGrid(); bumpAvatar();
      toast('«' + a.label + '» انتخاب شد');
    },
  })));
};
const usePhoto = (photo) => {
  saveProfile({ photo, avatar: 'photo' });
  renderAvatarGrid(); bumpAvatar();
  // اگر حافظه مرورگر پر باشد ذخیره انجام نمی‌شود؛ کاربر باید بداند
  const stored = storage.get(KEYS.data, null);
  if (stored && stored.profile && stored.profile.photo === photo) { confetti(); toast('عکس پروفایل ذخیره شد'); }
  else toast('حافظه مرورگر پر است؛ عکس با بستن این صفحه از بین می‌رود');
};
const removePhoto = () => {
  const { photo, avatar } = profile();
  saveProfile({ photo: '', avatar: avatar === 'photo' ? PROFILE_DEFAULT.avatar : avatar });
  renderAvatarGrid(); bumpAvatar();
  undoToast('عکس حذف شد', () => { saveProfile({ photo, avatar }); renderAvatarGrid(); bumpAvatar(); });
};
renderers.profile = () => {
  const p = profile();
  fillProfileForm();
  renderAvatarGrid();
  const mine = DB.posts.filter((x) => x.author === p.name);
  $('pfStats').replaceChildren(
    ...[['نوشته‌های من', mine.length], ['مجموع بازدید', sum(mine, 'views')], ['روز همکاری', 420]].map(([label, v]) => {
      const n = el('b', { class: 'num' }, toFa(0));
      requestAnimationFrame(() => countUp(n, v, fmtN));
      return el('div', {}, n, el('span', {}, label));
    }));
  $('pfSessions').replaceChildren(...[
    ['monitor', 'این دستگاه', 'تهران · اکنون فعال', true], ['phone', 'گوشی همراه', 'تهران · دیروز', false], ['tablet', 'تبلت', 'کرج · ۵ روز پیش', false],
  ].map(([icon, name, meta, now]) => el('div', { class: 'set-row' },
    el('span', { class: 'feed-ico', style: '--fc:var(--c1)', html: svg(icon, 18) }),
    el('div', { class: 'txt' }, el('b', {}, name), el('small', {}, meta)),
    now ? el('span', { class: 'st st-green' }, 'فعال') : el('button', { type: 'button', class: 'btn btn-ghost btn-sm', 'data-end': '1' }, 'پایان نشست'))));
};
inits.profile = () => {
  // آپلود عکس: دکمه، دوربین روی آواتار، کشیدن و رها کردن، یا چسباندن با Ctrl + V
  const input = $('avatarFile'), box = $('upBox');
  const pick = () => input.click();
  $('avatarPick').addEventListener('click', pick);
  $('pfCam').innerHTML = svg('camera', 18);
  $('pfCam').addEventListener('click', pick);
  $('avatarRemove').addEventListener('click', removePhoto);
  input.addEventListener('change', () => { const file = input.files[0]; input.value = ''; openCropper(file, usePhoto); });
  box.addEventListener('dragover', (e) => { e.preventDefault(); box.classList.add('over'); });
  box.addEventListener('dragleave', (e) => { if (!box.contains(e.relatedTarget)) box.classList.remove('over'); });
  box.addEventListener('drop', (e) => { e.preventDefault(); box.classList.remove('over'); openCropper(e.dataTransfer.files[0], usePhoto); });
  document.addEventListener('paste', (e) => {
    if (e.target.closest && e.target.closest('input, textarea')) return;
    const file = Array.from((e.clipboardData && e.clipboardData.files) || []).find((f) => f.type.startsWith('image/'));
    if (file) { e.preventDefault(); openCropper(file, usePhoto); }
  });

  $('pf2fa').addEventListener('click', () => {
    const on = $('pf2fa').getAttribute('aria-checked') !== 'true';
    $('pf2fa').setAttribute('aria-checked', String(on));
    saveProfile({ twoFactor: on });
    toast(on ? 'ورود دو مرحله‌ای فعال شد' : 'ورود دو مرحله‌ای غیرفعال شد');
  });
  $('pfSessions').addEventListener('click', (e) => {
    const b = e.target.closest('[data-end]');
    if (!b) return;
    const row = b.closest('.set-row');
    row.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateX(60px)' }], { duration: 350, easing: EASE, fill: 'forwards' });
    setTimeout(() => row.remove(), 350);
    toast('آن نشست پایان یافت');
  });
  $('profileForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('pfName').value.trim();
    if (!name) { shake($('pfName')); return; }
    if (!/.+@.+\..+/.test($('pfEmail').value.trim())) { shake($('pfEmail')); return; }
    saveProfile({ name, email: $('pfEmail').value.trim(), phone: $('pfPhone').value.trim(), bio: $('pfBio').value.trim() });
    renderers.profile();
    confetti(); toast('پروفایل ذخیره شد');
  });
};
