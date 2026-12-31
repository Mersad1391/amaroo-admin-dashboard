'use strict';

/* =========================================================
   بنفشه — بخش‌های تکمیلی نمای کلی مالی (فقط در index.html)
   کارهای در انتظار، وضعیت سفارش‌ها، تقویم فروش، درآمد هفتگی،
   پرفروش‌ها و هدف فروش؛ همه‌ی عددها از TRAFFIC و DB ساخته می‌شوند.
   ========================================================= */

const dayOf = (d) => new Date(d.date + 'T12:00');
const soldOrders = () => DB.orders.filter((o) => o.status !== 'cancelled');

/* ---------- کارهای در انتظار ---------- */
const renderAttention = () => {
  const count = (list, status) => list.filter((x) => x.status === status).length;
  const items = [
    { n: count(DB.comments, 'pending'), icon: 'msg', c: 'var(--c4)', t: 'دیدگاه بررسی‌نشده', s: 'تأیید یا انتقال به اسپم', href: 'comments.html?status=pending' },
    { n: count(DB.orders, 'processing'), icon: 'boxIn', c: 'var(--c1)', t: 'سفارش آماده ارسال', s: 'پرداخت شده و منتظر ارسال', href: 'orders.html?status=processing' },
    { n: count(DB.orders, 'pending'), icon: 'wallet', c: 'var(--c2)', t: 'سفارش پرداخت‌نشده', s: 'پیگیری با مشتری', href: 'orders.html?status=pending' },
    { n: count(DB.posts, 'review'), icon: 'eye', c: 'var(--c6)', t: 'نوشته منتظر تأیید', s: 'پیش از انتشار بخوانید', href: 'posts.html?status=review' },
    { n: count(DB.posts, 'draft'), icon: 'edit', c: 'var(--c3)', t: 'پیش‌نویس نیمه‌کاره', s: 'تکمیل و انتشار', href: 'posts.html?status=draft' },
  ].filter((x) => x.n > 0);
  $('attTotal').textContent = toFa(items.reduce((s, x) => s + x.n, 0)) + ' مورد';
  $('attList').replaceChildren(...(items.length ? items.map((x) =>
    el('a', { class: 'att-item', href: x.href, style: '--fc:' + x.c },
      el('span', { class: 'feed-ico', html: svg(x.icon, 17) }),
      el('span', { class: 'txt' }, el('b', {}, x.t), el('small', {}, x.s)),
      el('strong', { class: 'num' }, toFa(x.n)))
  ) : [emptyBox('همه‌چیز رسیدگی شده', 'کار بازمانده‌ای ندارید')]));
};

/* ---------- تقویم فروش شش ماه ---------- */
const renderCalendar = () => {
  const box = $('salesCal');
  const max = Math.max(...TRAFFIC.map((d) => d.revenue));
  const offset = (dayOf(TRAFFIC[0]).getDay() + 1) % 7; // شنبه = ۰
  const weeks = Math.ceil((offset + TRAFFIC.length) / 7);
  const names = ['شنبه', 'یک‌شنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'];
  box.style.gridTemplateColumns = '58px repeat(' + weeks + ', minmax(12px, 1fr))';

  const cells = [], starts = [], byDay = names.map(() => []);
  let month = '';
  TRAFFIC.forEach((d, i) => {
    const pos = offset + i, col = Math.floor(pos / 7), row = pos % 7, date = dayOf(d);
    const m = jFmt(date, { month: 'long' });
    if (m !== month) { month = m; starts.push({ m, col }); }
    byDay[row].push(d.revenue);
    cells.push(el('div', {
      class: 'hm-cell',
      style: 'grid-column:' + (col + 2) + ';grid-row:' + (row + 2) + ';--v:' + Math.round(d.revenue / max * 100) + ';--d:' + col * 24 + 'ms',
      onmousemove: (e) => floatTip(e, jFmt(date, { weekday: 'long', day: 'numeric', month: 'long' }) + ': <b>' + money(d.revenue) + '</b>'),
      onmouseleave: hideFloatTip,
    }));
  });
  // نام ماهی که جا ندارد نوشته نمی‌شود تا روی ماه بعد نیفتد
  const months = starts.filter((s, i) => (i + 1 < starts.length ? starts[i + 1].col : weeks) - s.col >= 3)
    .map((s) => el('span', { class: 'cal-m', style: 'grid-row:1;grid-column:' + (s.col + 2) }, s.m));
  box.replaceChildren(...months,
    ...names.map((n, i) => el('div', { class: 'hm-row-lbl', style: 'grid-column:1;grid-row:' + (i + 2) }, i % 2 ? '' : n)),
    ...cells);
  onView(box, () => box.classList.add('in'));

  const best = TRAFFIC.reduce((a, b) => (b.revenue > a.revenue ? b : a));
  const avg = byDay.map((list) => list.reduce((s, v) => s + v, 0) / list.length);
  const top = avg.indexOf(Math.max(...avg));
  const stat = (label, v, note) => el('div', {}, el('span', {}, label), el('b', { class: 'num' }, v), el('small', {}, note));
  $('calStats').replaceChildren(
    stat('مجموع شش ماه', moneyShort(sum(TRAFFIC, 'revenue')), fmtN(sum(TRAFFIC, 'orders')) + ' سفارش'),
    stat('پرفروش‌ترین روز', moneyShort(best.revenue), jFmt(dayOf(best), { day: 'numeric', month: 'long' })),
    stat('بهترین روز هفته', names[top], 'میانگین ' + moneyShort(avg[top])));
};

/* ---------- وضعیت سفارش‌ها و شهرها ---------- */
const renderOrderMix = () => {
  const total = DB.orders.length || 1, sold = soldOrders();
  const parts = Object.entries(ORDER_STATUS)
    .map(([k, s]) => ({ k, label: s.label, c: 'var(--' + s.tone + ')', n: DB.orders.filter((o) => o.status === k).length }))
    .filter((p) => p.n);
  $('mixBar').replaceChildren(...parts.map((p) => el('i', { style: 'flex-grow:' + p.n + ';background:' + p.c, title: p.label })));
  $('mixList').replaceChildren(...parts.map((p) => el('a', { href: 'orders.html?status=' + p.k },
    el('span', { class: 'dot', style: 'background:' + p.c }), el('span', {}, p.label),
    el('b', { class: 'num' }, toFa(p.n)), el('small', { class: 'num' }, fmtPct(p.n / total * 100, 0)))));
  $('mixAvg').textContent = moneyShort(sold.length ? sum(sold, 'total') / sold.length : 0);
  onView($('mixBar'), () => $('mixBar').classList.add('in'));
};

/* ---------- پرفروش‌ها و پربازدیدها ---------- */
const renderProducts = () => {
  const map = {};
  soldOrders().forEach((o) => o.items.forEach((it) => {
    const p = map[it.name] || (map[it.name] = { name: it.name, qty: 0, total: 0 });
    p.qty += it.qty; p.total += it.qty * it.price;
  }));
  const list = Object.values(map).sort((a, b) => b.total - a.total).slice(0, 5);
  $('topProducts').replaceChildren(...list.map((p, i) => el('div', { class: 'rank' },
    el('span', { class: 'rank-n num' }, toFa(i + 1)),
    el('div', { class: 'txt', style: '--sc:var(--c2)' }, el('b', {}, p.name), meterBar(p.total / list[0].total * 100)),
    el('div', { class: 'rank-v' }, el('b', { class: 'num' }, moneyShort(p.total)), el('small', { class: 'num' }, toFa(p.qty) + ' عدد')))));
};

/* ---------- نمودار هفتگی درآمد ---------- */
const renderWeekBars = () => {
  const week = TRAFFIC.slice(-7);
  const maxRev = Math.max(...week.map((d) => d.revenue));
  renderBars(week.map((d) => ({
    label: jFmt(new Date(d.date), { weekday: 'long', day: 'numeric', month: 'long' }),
    short: ['یک', 'دو', 'سه', 'چه', 'پن', 'جم', 'شن'][dayOf(d).getDay()],
    value: d.revenue, hot: d.revenue === maxRev,
  })));
};

/* ---------- ساخت همه بخش‌ها ---------- */
function renderHome() {
  renderAttention();
  renderOrderMix();
  renderProducts();
  renderCalendar();
  renderWeekBars();
  renderGoal();
}
