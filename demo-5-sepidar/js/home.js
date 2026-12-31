'use strict';

/* =========================================================
   آمارو — بخش‌های تکمیلی صفحه اصلی (فقط در index.html)
   همه عددها از TRAFFIC و DB ساخته می‌شوند؛
   فقط «سلامت سایت» داده نمونه ثابت دارد.
   ========================================================= */

const deltaTag = (v) => el('span', {
  class: 'delta ' + (v >= 0 ? 'up' : 'down'),
  html: svg(v >= 0 ? 'arrowUp' : 'arrowDown', 12, 2.6) + fmtPct(Math.abs(v), 1),
});
const dayOf = (d) => new Date(d.date + 'T12:00');
const soldOrders = () => DB.orders.filter((o) => o.status !== 'cancelled');

/* ---------- امروز تا این ساعت ---------- */
const HOUR_W = [18, 11, 7, 5, 4, 6, 12, 24, 42, 60, 72, 78, 80, 74, 62, 58, 64, 74, 86, 96, 100, 92, 68, 38];
const renderToday = () => {
  const now = new Date(), h = now.getHours();
  const all = HOUR_W.reduce((s, v) => s + v, 0);
  const share = (HOUR_W.slice(0, h).reduce((s, v) => s + v, 0) + HOUR_W[h] * now.getMinutes() / 60) / all;
  const today = TRAFFIC[TRAFFIC.length - 1], lastWeek = TRAFFIC[TRAFFIC.length - 8];

  $('todayHello').textContent = (h < 5 ? 'شب بخیر' : h < 12 ? 'صبح بخیر' : h < 16 ? 'ظهر بخیر' : h < 20 ? 'عصر بخیر' : 'شب بخیر') + '، ' + firstName();
  $('todayDate').textContent = jFmt(now, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const stat = (label, key, fmt) => {
    const num = el('b', { class: 'num' }, fmt(0));
    requestAnimationFrame(() => countUp(num, today[key] * share, fmt));
    return el('div', {}, el('span', {}, label), num, deltaTag(pctChange(today[key], lastWeek[key])));
  };
  $('todayStats').replaceChildren(
    stat('بازدید', 'visits', fmtN), stat('فروش', 'revenue', moneyShort), stat('سفارش', 'orders', fmtN));

  const row = $('todayHours');
  row.replaceChildren(...HOUR_W.map((w, i) => {
    const visits = today.visits * w / all;
    return el('i', {
      class: i === h ? 'now' : i > h ? 'later' : '',
      style: '--bh:' + w + '%;--d:' + i * 22 + 'ms',
      onmousemove: (e) => floatTip(e, 'ساعت ' + toFa(i) + ': <b>' + fmtN(visits) + '</b> بازدید' + (i > h ? ' (پیش‌بینی)' : '')),
      onmouseleave: hideFloatTip,
    });
  }));
  $('todayHoursX').replaceChildren(...HOUR_W.map((_, i) => el('span', {}, i % 4 === 0 ? toFa(i) : '')));
  onView(row, () => row.classList.add('in'));
  $('todayForecast').textContent = 'پیش‌بینی پایان روز: ' + fmtN(today.visits) + ' بازدید و ' + moneyShort(today.revenue) + ' فروش';
};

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

/* ---------- قیف فروش (تابع بازه انتخابی بالای صفحه) ---------- */
function renderFunnel(cur) {
  const visits = sum(cur, 'visits'), conv = convOf(cur);
  const steps = [
    { label: 'ورود به سایت', p: 100 },
    { label: 'مشاهده محصول', p: 58 },
    { label: 'افزودن به سبد', p: 14 + conv },
    { label: 'شروع پرداخت', p: conv * 1.6 },
    { label: 'خرید موفق', p: conv },
  ];
  let shapes = '';
  steps.forEach((s, i) => {
    const right = 500 - i * 100, x = right - 64, y = 100 - s.p, last = i === steps.length - 1;
    const color = last ? 'var(--c2)' : 'var(--c1)';
    shapes += '<rect x="' + x + '" y="' + y + '" width="64" height="' + s.p + '" style="fill:' + color + '" opacity="' + (last ? 1 : 1 - i * .13) + '"/>';
    if (!last) {
      const y2 = 100 - steps[i + 1].p;
      shapes += '<polygon points="' + x + ',' + y + ' ' + x + ',100 ' + (x - 36) + ',100 ' + (x - 36) + ',' + y2 + '" style="fill:var(--c1)" opacity=".16"/>';
    }
  });
  const box = $('funnel');
  box.classList.remove('in');
  box.replaceChildren(
    el('div', { class: 'fn-row' }, steps.map((s) => el('div', {},
      el('span', {}, s.label), el('b', { class: 'num' }, fmtN(visits * s.p / 100)), el('small', { class: 'num' }, fmtPct(s.p, s.p % 1 ? 1 : 0))))),
    el('div', { class: 'fn-plot', html: '<svg viewBox="0 0 500 100" preserveAspectRatio="none" role="img" aria-label="قیف فروش از ورود تا خرید">' + shapes + '</svg>' }),
    el('div', { class: 'fn-row fn-foot' }, steps.map((s, i) => el('div', {},
      i ? el('small', { class: 'num' }, fmtPct(s.p / steps[i - 1].p * 100, 0) + ' از مرحله قبل') : null))));
  void box.offsetWidth;
  onView(box, () => box.classList.add('in'));

  // بزرگ‌ترین ریزش میان دو مرحله
  let worst = 1;
  steps.forEach((s, i) => { if (i && s.p / steps[i - 1].p < steps[worst].p / steps[worst - 1].p) worst = i; });
  $('funnelNote').textContent = 'بیشترین ریزش بین «' + steps[worst - 1].label + '» و «' + steps[worst].label + '» است: ' +
    fmtPct((1 - steps[worst].p / steps[worst - 1].p) * 100, 0) + ' از کاربران در این مرحله خارج می‌شوند.';
}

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

const renderCities = () => {
  const map = {};
  soldOrders().forEach((o) => { const c = map[o.city] || (map[o.city] = { total: 0, n: 0 }); c.total += o.total; c.n++; });
  const list = Object.entries(map).sort((a, b) => b[1].total - a[1].total);
  $('cityList').replaceChildren(...list.map(([city, v]) => el('div', { class: 'src-row', style: '--sc:var(--c1)' },
    el('div', { class: 'src-top' },
      el('span', { style: 'font-weight:600' }, city), el('small', {}, toFa(v.n) + ' سفارش'), el('b', { class: 'num' }, moneyShort(v.total))),
    meterBar(v.total / list[0][1].total * 100))));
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

const renderTopPosts = () => {
  const list = DB.posts.filter((p) => p.status === 'published').sort((a, b) => b.views - a.views).slice(0, 5);
  $('topPosts').replaceChildren(...(list.length ? list.map((p, i) =>
    el('a', { class: 'rank', href: 'posts.html?focus=edit:' + encodeURIComponent(p.id) },
      el('span', { class: 'rank-n num' }, toFa(i + 1)),
      el('div', { class: 'txt' }, el('b', {}, p.title), el('small', {}, catOf(p.cat).label + ' · ' + p.author)),
      el('div', { class: 'rank-v' }, el('b', { class: 'num' }, fmtN(p.views)), el('small', {}, 'بازدید')))
  ) : [emptyBox('نوشته منتشرشده‌ای نیست', 'اولین نوشته را منتشر کنید')]));
};

/* ---------- دیدگاه‌های در انتظار؛ بررسی از همین‌جا ---------- */
const renderHomeComments = () => {
  const list = DB.comments.filter((c) => c.status === 'pending').sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  $('homeComments').replaceChildren(...(list.length ? list.map((c) => {
    const post = postOf(c.postId);
    return el('div', { class: 'hc' },
      el('span', { class: 'avatar', style: '--h:' + c.h }, initials(c.name)),
      el('div', { class: 'cm-body' },
        el('div', { class: 'cm-head' }, el('b', {}, c.name), el('small', {}, timeAgo(c.date))),
        el('p', { class: 'cm-text' }, c.text),
        el('div', { class: 'cm-on' }, post ? 'روی «' + post.title + '»' : 'نوشته حذف‌شده'),
        el('div', { class: 'cm-actions' },
          el('button', { type: 'button', class: 'btn btn-soft btn-sm', onclick: () => moderate(c, 'approved'), html: svg('check', 14) + '<span>تأیید</span>' }),
          el('button', { type: 'button', class: 'btn btn-ghost btn-sm', onclick: () => moderate(c, 'spam'), html: svg('ban', 14) + '<span>اسپم</span>' }))));
  }) : [emptyBox('دیدگاه تازه‌ای نیست', 'همه دیدگاه‌ها بررسی شده‌اند')]));
};
function moderate(c, status) {
  const refresh = () => { saveDB(); renderHomeComments(); renderAttention(); renderNav(); };
  c.status = status;
  refresh();
  undoToast(status === 'approved' ? 'دیدگاه تأیید شد' : 'دیدگاه به اسپم رفت', () => { c.status = 'pending'; refresh(); });
}

/* ---------- سلامت سایت (داده نمونه) ---------- */
const VITALS = [
  { label: 'بارگذاری محتوای اصلی (LCP)', v: 2.1, good: 2.5, poor: 4, max: 6, show: '۲٫۱ ثانیه' },
  { label: 'پاسخ به تعامل (INP)', v: 148, good: 200, poor: 500, max: 700, show: '۱۴۸ میلی‌ثانیه' },
  { label: 'جابه‌جایی چیدمان (CLS)', v: .14, good: .1, poor: .25, max: .35, show: '۰٫۱۴' },
];
const DOWNTIME = { 8: 12, 21: 4 }; // چند روز پیش: چند دقیقه قطعی
const renderHealth = () => {
  $('vitals').replaceChildren(...VITALS.map((m) => {
    const [cls, word] = m.v <= m.good ? ['st-green', 'خوب'] : m.v <= m.poor ? ['st-amber', 'نیاز به بهبود'] : ['st-rose', 'ضعیف'];
    return el('div', { class: 'vital' },
      el('div', { class: 'vital-top' }, el('span', {}, m.label), el('b', { class: 'num' }, m.show), el('span', { class: 'st ' + cls }, word)),
      el('div', { class: 'vital-bar' },
        el('i', { style: 'flex:' + m.good + ';background:var(--ok)' }),
        el('i', { style: 'flex:' + (m.poor - m.good) + ';background:var(--warn)' }),
        el('i', { style: 'flex:' + (m.max - m.poor) + ';background:var(--danger)' }),
        el('em', { style: 'inset-inline-start:' + (m.v / m.max * 100).toFixed(1) + '%' })));
  }));
  const down = Object.values(DOWNTIME).reduce((s, v) => s + v, 0);
  $('uptimeVal').textContent = fmtPct((1 - down / (30 * 1440)) * 100, 2);
  $('uptime').replaceChildren(...Array.from({ length: 30 }, (_, i) => {
    const ago = 29 - i, min = DOWNTIME[ago];
    return el('i', {
      class: min ? 'bad' : '', style: '--d:' + i * 18 + 'ms',
      onmousemove: (e) => floatTip(e, jFmt(daysAgo(ago), { day: 'numeric', month: 'long' }) + ': ' + (min ? '<b>' + toFa(min) + '</b> دقیقه قطعی' : 'بدون قطعی')),
      onmouseleave: hideFloatTip,
    });
  }));
};

/* ---------- بخش‌های اختصاصی سپیدار در نمای کلی ---------- */
const miniStat = (label, v, note) => el('div', {}, el('span', {}, label), el('b', { class: 'num' }, v), el('small', {}, note));

/* مالی شش ماه اخیر: نمودار گروهی درآمد/هزینه + سود خالص ماه جاری */
const renderFinMini = () => {
  const map = new Map();
  TRAFFIC.forEach((d) => {
    const date = new Date(d.date + 'T12:00');
    const key = jFmt(date, { month: 'long', year: 'numeric' });
    if (!map.has(key)) map.set(key, { label: jFmt(date, { month: 'long' }), income: 0, orders: 0 });
    const m = map.get(key); m.income += d.revenue; m.orders += d.orders;
  });
  const factors = [0.62, 0.58, 0.66, 0.60, 0.64, 0.59];
  const months = Array.from(map.values()).slice(-6).map((m, i) => Object.assign(m, { cost: Math.round(m.income * factors[i % factors.length]) }));
  const max = Math.max(...months.map((m) => Math.max(m.income, m.cost))) * 1.08;
  const short = (v) => compactFmt.format(v * curFactor());
  const holder = $('finBarsMini');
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
  const last = months[months.length - 1];
  $('finStatsMini').replaceChildren(
    miniStat('درآمد ماه جاری', moneyShort(last.income), fmtN(last.orders) + ' سفارش'),
    miniStat('هزینه ماه جاری', moneyShort(last.cost), 'خرید، تبلیغ و حقوق'),
    miniStat('سود خالص ماه', moneyShort(last.income - last.cost), 'حاشیه سود ' + fmtPct((last.income - last.cost) / last.income * 100, 0)));
};

/* فروش در ساعات روز: میانگین ۷ روز اخیر؛ ساعت اوج با برچسب مبلغ */
const renderHourSales = () => {
  const sums = Array(24).fill(0), counts = Array(24).fill(0);
  const now = Date.now();
  soldOrders().forEach((o) => {
    const t = Date.parse(o.date);
    if (Number.isNaN(t) || now - t > 7 * 864e5) return;
    const h = new Date(t).getHours();
    sums[h] += o.total || 0; counts[h]++;
  });
  const max = Math.max(...sums, 1);
  const peak = sums.indexOf(Math.max(...sums));
  const holder = $('hourSales');
  holder.classList.remove('in');
  holder.replaceChildren(
    el('div', { class: 'bars-plot' },
      el('div', { class: 'bars-row' }, sums.map((v, h) => el('div', {
        class: 'bar-col',
        onmousemove: (e) => floatTip(e, '<b>ساعت ' + toFa(h) + '</b><br>فروش: ' + money(v) + '<br>سفارش: ' + toFa(counts[h])),
        onmouseleave: hideFloatTip,
      }, el('div', { class: 'bar-fill' + (h === peak ? ' hot' : ''), style: '--bh:' + (v / max * 100).toFixed(1) + '%;--d:' + h * 35 + 'ms' }, el('b', {}, moneyShort(v))))))),
    el('div', { class: 'bars-x' }, sums.map((_, h) => el('span', {}, h % 3 === 0 ? toFa(h) : ''))));
  void holder.offsetWidth;
  onView(holder, () => holder.classList.add('in'));
  $('hourStats').replaceChildren(
    miniStat('اوج فروش', 'ساعت ' + toFa(peak), moneyShort(sums[peak]) + ' در این ساعت'),
    miniStat('میانگین هر ساعت', moneyShort(sums.reduce((s, v) => s + v, 0) / 24), 'فروش روزانه‌ی متوسط'),
    miniStat('سفارش ۷ روز اخیر', toFa(counts.reduce((s, v) => s + v, 0)), 'به تفکیک ساعت روز'));
};

/* نوشته‌ها به تفکیک وضعیت */
const renderPostMix = () => {
  const defs = [['published', 'منتشرشده', 'var(--c2)'], ['review', 'در انتظار بازبینی', 'var(--c4)'], ['draft', 'پیش‌نویس', 'var(--c8)']];
  const total = DB.posts.length || 1;
  const parts = defs.map(([k, label, c]) => ({ k, label, c, n: DB.posts.filter((p) => p.status === k).length })).filter((p) => p.n);
  $('postMixBar').replaceChildren(...parts.map((p) => el('i', { style: 'flex-grow:' + p.n + ';background:' + p.c, title: p.label })));
  $('postMixList').replaceChildren(...parts.map((p) => el('a', { href: 'posts.html' },
    el('span', { class: 'dot', style: 'background:' + p.c }), el('span', {}, p.label),
    el('b', { class: 'num' }, toFa(p.n)), el('small', { class: 'num' }, fmtPct(p.n / total * 100, 0)))));
  $('postMixTotal').textContent = toFa(DB.posts.length);
  onView($('postMixBar'), () => $('postMixBar').classList.add('in'));
};

/* ---------- ساخت همه بخش‌ها ---------- */
function renderHome() {
  renderToday();
  renderAttention();
  renderCalendar();
  renderOrderMix();
  renderCities();
  renderProducts();
  renderTopPosts();
  renderFinMini();
  renderHourSales();
  renderPostMix();
  renderHomeComments();
  renderHealth();
}
