'use strict';

/* =========================================================
   آذر — منطق صفحه‌ها
   هر صفحه فقط رندرر و راه‌انداز خودش را اجرا می‌کند
   ========================================================= */

/* ---------- کشوی کناری (مشترک صفحات) ---------- */
let lastFocus = null;
function openDrawer(title, body, foot) {
  if (!$('drawer').classList.contains('open')) lastFocus = document.activeElement;
  $('drawerTitle').textContent = title;
  $('drawerBody').replaceChildren(...body.flat(Infinity).filter(Boolean));
  $('drawerFoot').replaceChildren(...(foot || []).flat(Infinity).filter(Boolean));
  $('drawer').classList.add('open');
  $('drawerScrim').classList.add('show');
  $('drawerBody').scrollTop = 0;
  lockBackground(true);
  // در گوشی، فوکوس روی فیلد صفحه‌کلید را ناخواسته باز می‌کند؛ پس روی دکمه بستن می‌رود
  setTimeout(() => {
    const field = matchMedia('(pointer: coarse)').matches ? null : $('drawerBody').querySelector('input,select,textarea,button');
    (field || $('drawerClose')).focus({ preventScroll: true });
  }, 220);
}
function closeDrawer() {
  if (!$('drawer').classList.contains('open')) return;
  $('drawer').classList.remove('open');
  $('drawerScrim').classList.remove('show');
  lockBackground(false);
  if (lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true });
}

const shake = (input) => { input.classList.remove('shake'); void input.offsetWidth; input.classList.add('shake'); input.focus(); };
const emptyBox = (title, sub) => el('div', { class: 'empty' },
  el('div', { html: svg('boxIn', 54, 1.4) }), el('h4', {}, title), el('p', {}, sub));

/* =====================================================
   نمای کلی — index.html
   ===================================================== */
const SOURCES = [
  { label: 'جستجوی گوگل', share: 44, icon: 'globe', c: 'var(--c1)' },
  { label: 'ورود مستقیم', share: 27, icon: 'zap', c: 'var(--c2)' },
  { label: 'شبکه‌های اجتماعی', share: 16, icon: 'share', c: 'var(--c6)' },
  { label: 'ایمیل', share: 8, icon: 'mail', c: 'var(--c4)' },
  { label: 'سایت‌های ارجاع‌دهنده', share: 5, icon: 'boxIn', c: 'var(--c3)' },
];
/* ---------- نمودار اصلی؛ شاخص آن از کارت‌های بالا انتخاب می‌شود ---------- */
const METRICS = {
  visits: { label: 'بازدید', colorVar: '--brand', get: (d) => d.visits, fmt: fmtN },
  revenue: { label: 'فروش', colorVar: '--brand', get: (d) => d.revenue, fmt: moneyShort, axis: (v) => compactFmt.format(v * curFactor()) },
  orders: { label: 'سفارش', colorVar: '--brand', get: (d) => d.orders, fmt: fmtN },
  conv: { label: 'نرخ تبدیل', colorVar: '--brand', get: (d) => d.orders / d.visits * 100, fmt: (v) => fmtPct(v), axis: (v) => fmtPct(v, 1) },
};
let mainChart = null;
const fridays = (list) => (list.length > 30 ? [] : list.flatMap((d, i) => (new Date(d.date + 'T12:00').getDay() === 5 ? [i] : [])));
function renderTraffic() {
  const m = METRICS[state.metric], days = state.ovDays;
  const cur = periodSlice(days), prev = prevSlice(days), vals = cur.map(m.get);
  if (!mainChart || mainChart.dead) {
    mainChart = new AreaChart({ boxId: 'trafficBox', canvasId: 'trafficChart', tipId: 'trafficTip', legendId: 'trafficLegend' });
    trackChart(mainChart);
  }
  mainChart.setData(cur.map((d) => fmtDate(d.date)), [
    { key: 'cur', label: m.label, colorVar: m.colorVar, data: vals },
    { key: 'prev', label: 'دوره قبل', colorVar: '--c8', data: prev.map(m.get), dashed: true },
  ], { fullLabels: cur.map((d) => fmtDateFull(d.date)), fmt: m.fmt, axisFmt: m.axis, bands: fridays(cur) });
  // عنوان و دامنه را renderChartHeader می‌کند؛ اینجا فقط aria-pressed را ثابت می‌کنیم
  $$('#kpiGrid [data-metric]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.metric === state.metric)));
  const hi = vals.indexOf(Math.max(...vals)), lo = vals.indexOf(Math.min(...vals));
  const stat = (label, v, note) => el('div', {}, el('span', {}, label), el('b', { class: 'num' }, m.fmt(v)), note ? el('small', {}, note) : null);
  $('trafficStats').replaceChildren(
    stat('میانگین روزانه', state.metric === 'conv' ? convOf(cur) : vals.reduce((s, v) => s + v, 0) / vals.length),
    stat('بهترین روز', vals[hi], fmtDate(cur[hi].date)),
    stat('ضعیف‌ترین روز', vals[lo], fmtDate(cur[lo].date)));
}

/* ---------- کارت KPI (پاستلی، مطابق عکس مرجع) ---------- */
const lastKpi = {}; // مقدار قبلی هر شاخص تا شمارنده از همان‌جا ادامه دهد
const kpiCard = ({ key, icon, label, value, fmt, delta }) => {
  const valNode = el('span', { class: 'kpi-val num' }, fmt(lastKpi[key] || 0));
  valNode._cur = lastKpi[key] || 0;
  lastKpi[key] = value;
  const up = delta >= 0;
  const card = el('button', {
    type: 'button', class: 'card kpi', 'data-metric': key, style: '--k:var(--brand-text)',
    'aria-pressed': String(state.metric === key), title: 'نمایش ' + label + ' در نمودار',
    'aria-label': label + '، ' + fmt(value) + '، ' + (up ? 'بیشتر' : 'کمتر') + ' ' + fmtPct(Math.abs(delta), 1) + ' نسبت به دوره قبل',
    onclick: () => { state.metric = key; renderTraffic(); },
  },
    el('span', { class: 'kpi-ico', html: svg(icon, 19) }),
    el('span', { class: 'kpi-label' }, label),
    valNode,
    el('span', { class: 'kpi-foot' },
      el('span', { class: 'delta ' + (up ? 'up' : 'down'), html: svg(up ? 'arrowUp' : 'arrowDown', 12, 2.8) + fmtPct(Math.abs(delta), 1) }),
      el('small', {}, 'نسبت به دوره قبل'))
  );
  requestAnimationFrame(() => countUp(valNode, value, fmt));
  return card;
};

/* ---------- نمودار: عنوان و دامنه‌ی نمایش ---------- */
function renderChartHeader() {
  const m = METRICS[state.metric];
  $('trafficTitle').textContent = state.metric === 'revenue' ? 'فروش کلی' : 'روند ' + m.label;
  const days = state.ovDays;
  const cur = periodSlice(days);
  $('trafficRange').textContent = fmtDate(cur[0].date) + ' تا ' + fmtDate(cur[cur.length - 1].date);
}

/* ---------- کارت סטاتیک (بدون صداقتِ کلیک) ---------- */
const statCard = ({ icon, label, value, fmt, note }) => {
  return el('div', { class: 'card kpi static', style: '--k:var(--brand-text)', title: label, 'aria-label': label + ': ' + fmt(value) },
    el('span', { class: 'kpi-ico', html: svg(icon, 19) }),
    el('span', { class: 'kpi-label' }, label),
    el('span', { class: 'kpi-val num' }, fmt(value)),
    el('span', { class: 'kpi-foot' }, el('small', {}, note))
  );
};

/* ---------- هیرو: فروش کل + نمودار طلایی ---------- */
const smoothPath = (pts) => {
  let d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
  for (let i = 1; i < pts.length; i++) {
    const mx = ((pts[i - 1][0] + pts[i][0]) / 2).toFixed(1);
    d += ' C' + mx + ' ' + pts[i - 1][1].toFixed(1) + ' ' + mx + ' ' + pts[i][1].toFixed(1) + ' ' + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1);
  }
  return d;
};

const dashHeroSpark = (cur) => {
  const box = $('heroChart');
  if (!box) return;
  const vals = cur.map((d) => d.revenue);
  if (vals.length < 2) { box.innerHTML = ''; return; }
  const max = Math.max(...vals), min = Math.min(...vals);
  const n = vals.length, W = 320, H = 100, pad = 4;
  const pts = vals.map((v, i) => [pad + (i / (n - 1)) * (W - pad * 2), H - 12 - ((v - min) / Math.max(1, max - min)) * (H - 34)]);
  const line = smoothPath(pts);
  const area = line + ' L' + (W - pad).toFixed(1) + ' ' + (H - 2).toFixed(1) + ' L' + pad.toFixed(1) + ' ' + (H - 2).toFixed(1) + ' Z';
  const last = pts[pts.length - 1];
  box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">'
    + '<defs><linearGradient id="dashHeroFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" class="dash-hero-stop-1"/><stop offset="55%" class="dash-hero-stop-mid"/><stop offset="100%" class="dash-hero-stop-2"/></linearGradient></defs>'
    + '<line class="dash-hero-base" x1="' + pad + '" y1="' + (H - 2) + '" x2="' + (W - pad) + '" y2="' + (H - 2) + '"/>'
    + '<path class="dash-hero-area" d="' + area + '"/>'
    + '<path class="dash-hero-line" d="' + line + '"/>'
    + '<circle class="dash-hero-halo" cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="10"/>'
    + '<circle class="dash-hero-dot" cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="4.5"/>'
    + '</svg>';
};

const renderHero = (revenue, prevRevenue, cur) => {
  const delta = pctChange(revenue, prevRevenue);
  const up = delta >= 0;
  $('heroRevenue').textContent = money(revenue);
  $('heroDelta').innerHTML = up ? '▲ ' + fmtPct(Math.abs(delta), 1) + ' نسبت به دوره قبل' : '▼ ' + fmtPct(Math.abs(delta), 1) + ' نسبت به دوره قبل';
  $('heroDelta').classList.toggle('down', !up);
  $('heroPill').textContent = (up ? '+' : '−') + moneyShort(Math.abs(revenue - prevRevenue));
  dashHeroSpark(cur);
};

const renderCelebrate = (cur) => {
  const box = $('celebrate');
  if (!box) return;
  const revenue = sum(cur, 'revenue');
  const prevRev = sum(prevSlice(state.ovDays), 'revenue');
  const d = pctChange(revenue, prevRev);
  const up = d >= 0;
  $('celebrateTitle').textContent = up ? 'تبریک!' : 'هنوز در مسیرِ رفتن هستیم';
  $('celebrateText').textContent = up
    ? 'فروش ' + moneyShort(revenue) + ' در ' + toFa(state.ovDays) + ' روز — ' + fmtPct(Math.abs(d), 1) + ' بهتر از دوره‌ی قبل. با همین روند، هدف ماه کامل می‌شود.'
    : 'فروش ' + moneyShort(revenue) + ' در ' + toFa(state.ovDays) + ' روز — ' + fmtPct(Math.abs(d), 1) + ' کمتر از دوره‌ی قبل. کمی فشار بیشتر بدهیم تا رشد را برگردانیم.';
};

renderers.overview = () => {
  const days = state.ovDays;
  const cur = periodSlice(days), prev = prevSlice(days);
  const visits = sum(cur, 'visits');
  const revenue = sum(cur, 'revenue');
  const orders = sum(cur, 'orders');
  $$('#ovPeriod [data-days]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.days === days)));
  $('weekRangeLabel').textContent = 'آخرین ' + toFa(days) + ' روز';

  const card = (key, icon, label, value, delta) => kpiCard({
    key, icon, label, value, delta, fmt: METRICS[key].fmt,
  });
  const activeUsers = DB.users.filter((u) => u.active).length;
  $('kpiGrid').replaceChildren(
    card('visits', 'eye', 'بازدید سایت', visits, trendOf(cur, prev, 'visits')),
    card('revenue', 'wallet', 'فروش کل', revenue, trendOf(cur, prev, 'revenue')),
    card('orders', 'cart', 'سفارش‌ها', orders, trendOf(cur, prev, 'orders')),
    card('conv', 'percent', 'نرخ تبدیل', convOf(cur), pctChange(convOf(cur), convOf(prev))),
    statCard({ icon: 'clock', label: 'میانگین سفارش', value: revenue / Math.max(1, orders), fmt: moneyShort, note: 'ارزش متوسط هر سفارش' }),
    statCard({ icon: 'users', label: 'کاربران فعال', value: activeUsers, fmt: fmtN, note: 'از ' + toFa(DB.users.length) + ' عضو کل' })
  );
  renderHero(revenue, sum(prev, 'revenue'), cur);
  renderCelebrate(cur);
  renderChartHeader();
  renderTraffic();
  // نمودار دایره‌ای منابع ترافیک
  {
    const visitTotal = sum(cur, 'visits');
    renderDonut(SOURCES.map((s, i) => ({ label: s.label, value: Math.round(visitTotal * s.share / 100), colorVar: '--brand', alpha: [1, .84, .66, .48, .32][i] || .8 })), 'بازدید', {
      holder: 'srcDonut', legend: 'srcDonutLegend', val: 'srcDonutVal', lbl: 'srcDonutLbl',
    });
  }

  const recent = DB.orders.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  $('recentOrdersBody').replaceChildren(...recent.map((o) => {
    const st = ORDER_STATUS[o.status];
    const item = o.items.map((it) => it.name).join('، ');
    return el('tr', { style: 'cursor:pointer', onclick: () => navigateToOrder(o.id) },
      el('td', { class: 'num', style: 'font-weight:700;color:var(--brand-text)' }, '#' + toFa(o.id)),
      el('td', {}, el('div', { class: 'cell-main' },
        el('span', { class: 'avatar', style: '--h:' + o.h }, initials(o.customer)),
        el('div', { class: 'txt' }, el('b', {}, o.customer)))),
      el('td', { style: 'max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--text-2)' }, item),
      el('td', { class: 'num', style: 'font-weight:600' }, money(o.total)),
      el('td', {}, el('span', { class: 'st ' + st.cls }, st.label)));
  }));
};

// چون سفارش‌ها صفحه جدای خودشان را دارند، از نمای کلی به همان صفحه می‌رویم و کشوی آن سفارش باز می‌شود
const navigateToOrder = (id) => { location.href = 'orders.html?focus=view:' + id; };

inits.overview = () => {
  renderHome(); // بخش‌های مستقل از بازه زمانی، در js/home.js
  $$('#ovPeriod [data-days]').forEach((b) => b.addEventListener('click', () => { state.ovDays = +b.dataset.days; renderers.overview(); }));
  const w = $('weekRange');
  if (w) w.addEventListener('click', () => {
    const days = [7, 30, 90];
    const i = (days.indexOf(state.ovDays) + 1) % days.length;
    state.ovDays = days[i];
    renderers.overview();
  });
  const nm = $('welcomeName');
  if (nm) nm.textContent = firstName();
};

/* =====================================================
   آمار و تحلیل — analytics.html
   ===================================================== */
const TOP_PAGES = [
  { title: 'صفحه اصلی', path: '/', share: .29 },
  { title: 'هدفون بی‌سیم AirPro', path: '/products/airpro', share: .17 },
  { title: 'راهنمای سئو فروشگاه', path: '/blog/seo-guide', share: .13 },
  { title: 'دسته لوازم جانبی', path: '/category/accessories', share: .10 },
  { title: 'کیبورد مکانیکال TKL', path: '/products/keyboard-tkl', share: .08 },
  { title: 'درباره نوین‌شاپ', path: '/about', share: .05 },
];
// سهم هر منبع ورود از هر صفحه فرود (درصد از کل بازدید؛ جمع هر ردیف با SOURCES یکی است)
const FLOW_PAGES = [
  { label: 'صفحه محصول', c: 'var(--brand-text)' },
  { label: 'وبلاگ', c: 'var(--brand-text)' },
  { label: 'صفحه اصلی', c: 'var(--brand-text)' },
];
const FLOW_MATRIX = [[18, 20, 6], [10, 3, 14], [9, 4, 3], [6, 1, 1], [3, 1, 1]];
const flowData = (visits, conv) => {
  const landing = FLOW_PAGES.map((_, j) => FLOW_MATRIX.reduce((s, row) => s + row[j], 0));
  const buy = [.7, .1, .2].map((k) => k * conv), cart = [10, 1.5, 2.5];
  const leave = landing.map((v, j) => v - buy[j] - cart[j]);
  const total = (arr) => arr.reduce((s, v) => s + v, 0);
  const links = [];
  FLOW_MATRIX.forEach((row, i) => row.forEach((v, j) => links.push({ col: 0, from: i, to: j, v })));
  landing.forEach((_, j) => [buy, cart, leave].forEach((arr, o) => links.push({ col: 1, from: j, to: o, v: arr[j] })));
  return {
    visits, links, heads: ['منبع ورود', 'صفحه فرود', 'نتیجه'],
    cols: [
      SOURCES.map((s) => ({ label: s.label, v: s.share, c: s.c })),
      FLOW_PAGES.map((p, j) => ({ ...p, v: landing[j] })),
      [{ label: 'خرید', v: conv, c: 'var(--brand)' }, { label: 'سبد رهاشده', v: total(cart), c: 'var(--c2)' }, { label: 'خروج بدون خرید', v: total(leave), c: 'var(--c4)' }],
    ],
  };
};
let viewsChart = null, flowChart = null;

renderers.analytics = () => {
  const days = state.anDays;
  const cur = periodSlice(days);
  $$('#anPeriod [data-days]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.days === days)));
  const visits = sum(cur, 'visits'), views = sum(cur, 'views');
  const rnd = mulberry(days);
  const statData = [
    { icon: 'eye', c: '--brand-text', label: 'میانگین بازدید روزانه', val: fmtN(visits / days) },
    { icon: 'clock', c: '--brand-text', label: 'میانگین زمان حضور', val: toFa('2:' + pad(38 + Math.round(rnd() * 16))) },
    { icon: 'down', c: '--brand-text', label: 'نرخ پرش', val: toFa((36 + rnd() * 5).toFixed(1).replace('.', '٫')) + '٪' },
    { icon: 'file', c: '--brand-text', label: 'صفحه در هر بازدید', val: toFa((views / visits).toFixed(2).replace('.', '٫')) },
  ];
  $('anStats').replaceChildren(...statData.map((s) =>
    el('div', { class: 'card kpi stat-mini', style: '--k:var(' + s.c + ')' },
      el('span', { class: 'kpi-ico', html: svg(s.icon, 19) }),
      el('div', {}, el('b', { class: 'num' }, s.val), el('span', {}, s.label)))
  ));

  if (!viewsChart || viewsChart.dead) {
    viewsChart = new AreaChart({ boxId: 'viewsBox', canvasId: 'viewsChart', tipId: 'viewsTip', legendId: 'viewsLegend' });
    trackChart(viewsChart);
  }
  viewsChart.setData(cur.map((d) => fmtDate(d.date)), [
    { key: 'views', label: 'بازدید صفحه', colorVar: '--brand', data: cur.map((d) => d.views) },
    { key: 'visitors', label: 'بازدیدکننده یکتا', colorVar: '--brand', data: cur.map((d) => d.visitors), dashed: true },
  ], { fullLabels: cur.map((d) => fmtDateFull(d.date)), bands: fridays(cur) });

  if (!flowChart || flowChart.dead) { flowChart = new FlowChart($('flowChart')); trackChart(flowChart); }
  flowChart.setData(flowData(visits, convOf(cur)));

  const week = TRAFFIC.slice(-7);
  const maxRev = Math.max(...week.map((d) => d.revenue));
  renderBars(week.map((d) => ({
    label: jFmt(new Date(d.date), { weekday: 'long', day: 'numeric', month: 'long' }),
    short: jFmt(new Date(d.date), { weekday: 'short' }),
    value: d.revenue, hot: d.revenue === maxRev,
  })));

  $('topPagesRange').textContent = toFa(days) + ' روز اخیر';
  $('topPagesList').replaceChildren(...TOP_PAGES.map((p, i) => {
    const v = Math.round(views * p.share);
    const meter = meterBar(p.share / TOP_PAGES[0].share * 100);
    return el('div', { class: 'src-row', style: '--sc:var(--brand-text)' },
      el('div', { class: 'src-top' },
        el('span', { style: 'font-weight:600' }, p.title),
        el('small', { style: 'direction:ltr' }, p.path),
        el('b', { class: 'num' }, fmtN(v))),
      meter);
  }));

  renderHeatmap();
};

inits.analytics = () => {
  $$('#anPeriod [data-days]').forEach((b) => b.addEventListener('click', () => { state.anDays = +b.dataset.days; renderers.analytics(); }));

  $('exportCsvBtn').addEventListener('click', () => {
    const cur = periodSlice(state.anDays);
    const rows = [['تاریخ', 'بازدید', 'بازدیدکننده یکتا', 'بازدید صفحه', 'سفارش', 'فروش (تومان)']];
    cur.forEach((d) => rows.push([d.date, d.visits, d.visitors, d.views, d.orders, d.revenue]));
    const csv = '\uFEFF' + rows.map((r) => r.join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = el('a', { href: url, download: 'amaroo-analytics-' + state.anDays + 'd.csv' });
    document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    toast('فایل CSV گزارش ' + toFa(state.anDays) + ' روزه دانلود شد');
  });
};

/* =====================================================
   نوشته‌ها — posts.html
   ===================================================== */
const PS = state.posts;
const postSortKey = { newest: 'date', oldest: 'date', views: 'views', title: 'title', manual: 'manual', status: 'status' };

const filteredPosts = () => {
  const q = norm(PS.q);
  let list = DB.posts.filter((p) => {
    if (PS.status !== 'all' && p.status !== PS.status) return false;
    if (PS.cat !== 'all' && p.cat !== PS.cat) return false;
    if (q && !norm(p.title).includes(q) && !norm(p.excerpt).includes(q)) return false;
    return true;
  });
  if (PS.sort !== 'manual') {
    const key = postSortKey[PS.sort] || 'date';
    const dir = PS.dir;
    list = list.slice().sort((a, b) => {
      if (key === 'title') return a.title.localeCompare(b.title, 'fa') * dir;
      if (key === 'views') return (a.views - b.views) * dir;
      if (key === 'status') return a.status.localeCompare(b.status) * dir;
      return a.date.localeCompare(b.date) * dir;
    });
  }
  return list;
};

const renderPostChips = () => {
  const counts = { all: DB.posts.length };
  Object.keys(POST_STATUS).forEach((k) => counts[k] = DB.posts.filter((p) => p.status === k).length);
  const items = [['all', 'همه'], ...Object.entries(POST_STATUS).map(([k, v]) => [k, v.label])];
  $('postsStatus').replaceChildren(...items.map(([k, label]) =>
    el('button', { type: 'button', class: 'chip', 'aria-pressed': String(PS.status === k), onclick: () => { PS.status = k; PS.page = 1; PS.sel.clear(); renderPosts(); } },
      label, el('span', { class: 'cnt num' }, toFa(counts[k])))
  ));
};

const renderPostsBulk = () => {
  const n = PS.sel.size;
  $('postsBulk').hidden = n === 0;
  $('postsBulkCount').textContent = toFa(n) + ' نوشته انتخاب شده';
  const visible = filteredPosts().slice((PS.page - 1) * PS.per, PS.page * PS.per);
  const allSel = visible.length > 0 && visible.every((p) => PS.sel.has(p.id));
  $('postsCheckAll').checked = allSel;
  $('postsCheckAll').indeterminate = !allSel && visible.some((p) => PS.sel.has(p.id));
};

const renderPosts = () => {
  renderPostChips();
  const list = filteredPosts();
  const pages = Math.max(1, Math.ceil(list.length / PS.per));
  PS.page = clamp(PS.page, 1, pages);
  const slice = list.slice((PS.page - 1) * PS.per, PS.page * PS.per);
  const body = $('postsBody');
  const manual = PS.sort === 'manual';

  // جهت فلش سرستون‌ها
  $$('#page-posts th.sortable').forEach((th) => {
    const active = postSortKey[PS.sort] === th.dataset.key && !manual;
    th.classList.toggle('sorted', active);
    th.querySelector('.arr').textContent = active ? (PS.dir === 1 ? '▲' : '▼') : '';
  });

  if (!slice.length) {
    body.replaceChildren(el('tr', {}, el('td', { colspan: 8 }, emptyBox('نوشته‌ای پیدا نشد', 'فیلترها را تغییر دهید یا نوشته جدیدی بسازید'))));
  } else {
    body.replaceChildren(...slice.map((p) => {
      const cat = catOf(p.cat), st = POST_STATUS[p.status];
      const tr = el('tr', { 'data-id': p.id, class: PS.sel.has(p.id) ? 'selected' : '', draggable: manual ? 'true' : 'false' },
        el('td', {}, el('input', { type: 'checkbox', class: 'ck', 'data-act': 'sel', 'aria-label': 'انتخاب ' + p.title, checked: PS.sel.has(p.id) })),
        el('td', {}, el('div', { class: 'cell-main' },
          manual ? el('span', { class: 'grip', html: svg('grip', 16), title: 'برای جابه‌جایی بکشید' }) : null,
          el('span', { class: 'cover', style: '--h:' + p.h, html: svg(cat.icon, 20) }),
          el('div', { class: 'txt' },
            el('b', { style: 'cursor:pointer', 'data-act': 'edit', title: 'ویرایش نوشته' }, p.title),
            el('small', { style: 'direction:ltr;text-align:right' }, '/' + p.slug)))),
        el('td', {}, el('span', { class: 'st', style: 'color:hsl(' + cat.h + ' 60% 45%);background:hsl(' + cat.h + ' 70% 50% / .13)' }, cat.label)),
        el('td', { style: 'font-size:.82rem;color:var(--text-2)' }, p.author),
        el('td', {}, el('span', { class: 'st ' + st.cls }, st.label)),
        el('td', { class: 'num', style: 'font-weight:600' }, p.views ? fmtN(p.views) : '—'),
        el('td', { style: 'font-size:.8rem;color:var(--text-2)' }, fmtDate(p.date)),
        el('td', {}, el('div', { class: 'row-actions' },
          el('button', { type: 'button', class: 'mini-btn', 'data-act': 'edit', title: 'ویرایش', 'aria-label': 'ویرایش', html: svg('edit', 16) }),
          el('button', { type: 'button', class: 'mini-btn danger', 'data-act': 'del', title: 'حذف', 'aria-label': 'حذف', html: svg('trash', 16) }))));
      return tr;
    }));
  }
  $('postsInfo').textContent = list.length ? 'نمایش ' + toFa((PS.page - 1) * PS.per + 1) + '–' + toFa(Math.min(PS.page * PS.per, list.length)) + ' از ' + toFa(list.length) + ' نوشته' : 'بدون نتیجه';
  $('postsPageNum').textContent = toFa(PS.page) + ' / ' + toFa(pages);
  $('postsPrev').disabled = PS.page <= 1;
  $('postsNext').disabled = PS.page >= pages;
  renderPostsBulk();
};

const deletePosts = (ids) => {
  const removed = [];
  ids.forEach((id) => {
    const i = DB.posts.findIndex((p) => p.id === id);
    if (i > -1) removed.push({ item: DB.posts[i], index: i });
  });
  removed.sort((a, b) => b.index - a.index).forEach((r) => DB.posts.splice(r.index, 1));
  PS.sel.clear(); saveDB(); renderPosts(); renderNav();
  undoToast(toFa(removed.length) + ' نوشته حذف شد', () => {
    removed.sort((a, b) => a.index - b.index).forEach((r) => DB.posts.splice(Math.min(r.index, DB.posts.length), 0, r.item));
    saveDB(); renderPosts(); renderNav();
  });
};

const bulkSetStatus = (status) => {
  const before = [];
  DB.posts.forEach((p) => { if (PS.sel.has(p.id)) { before.push([p, p.status]); p.status = status; } });
  const n = PS.sel.size;
  PS.sel.clear(); saveDB(); renderPosts(); renderNav();
  if (status === 'published') confetti();
  undoToast(toFa(n) + ' نوشته به «' + POST_STATUS[status].label + '» تغییر کرد', () => {
    before.forEach(([p, s]) => p.status = s); saveDB(); renderPosts(); renderNav();
  });
};

/* ---------- ویرایشگر نوشته ---------- */
const openPostEditor = (id) => {
  const p = id ? postOf(id) : null;
  let hue = p ? p.h : SWATCH_HUES[0];
  const title = el('input', { class: 'input full', type: 'text', maxlength: 120, value: p ? p.title : '', placeholder: 'عنوان نوشته…' });
  const slug = el('input', { class: 'input full', type: 'text', value: p ? p.slug : '', placeholder: 'seo-guide', style: 'direction:ltr;text-align:left' });
  let slugTouched = !!p;
  slug.addEventListener('input', () => slugTouched = true);
  title.addEventListener('input', () => {
    if (!slugTouched) slug.value = title.value.trim().replace(/\s+/g, '-').replace(/[^\u0600-\u06FF\w-]/g, '').slice(0, 60);
  });
  const cat = el('select', { class: 'select full' }, POST_CATS.map((c) => el('option', { value: c.id, selected: p && p.cat === c.id }, c.label)));
  const status = el('select', { class: 'select full' }, Object.entries(POST_STATUS).map(([k, v]) => el('option', { value: k, selected: p ? p.status === k : k === 'draft' }, v.label)));
  const excerpt = el('textarea', { class: 'textarea', maxlength: 200, placeholder: 'خلاصه کوتاه برای نمایش در فهرست…' }, p ? p.excerpt : '');
  const bodyTa = el('textarea', { class: 'textarea', style: 'min-height:130px', placeholder: 'متن نوشته…' }, p ? p.body : '');
  const swWrap = el('div', { class: 'swatches' }, SWATCH_HUES.map((h) => {
    const b = el('button', { type: 'button', class: 'swatch' + (h === hue ? ' sel' : ''), style: '--h:' + h, 'aria-label': 'رنگ کاور ' + toFa(h) });
    b.addEventListener('click', () => { hue = h; swWrap.querySelectorAll('.swatch').forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); });
    return b;
  }));
  const save = () => {
    if (!title.value.trim()) { shake(title); return; }
    const data = {
      title: title.value.trim(), slug: slug.value.trim() || uid(), cat: cat.value, status: status.value,
      excerpt: excerpt.value.trim(), body: bodyTa.value.trim(), h: hue,
    };
    const firstPublish = data.status === 'published' && (!p || p.status !== 'published');
    if (p) {
      Object.assign(p, data);
      logActivity('edit', 'var(--brand-text)', 'نوشته <b>«' + esc(p.title.slice(0, 30)) + '»</b> ویرایش شد');
      toast('تغییرات نوشته ذخیره شد');
    } else {
      DB.posts.unshift({ id: uid(), ...data, author: profile().name, views: 0, date: new Date().toISOString() });
      logActivity('file', 'var(--c3)', 'نوشته جدید <b>«' + esc(data.title.slice(0, 30)) + '»</b> ساخته شد');
      toast('نوشته جدید ساخته شد');
    }
    saveDB(); closeDrawer();
    renderPosts(); renderNav();
    if (firstPublish) confetti();
  };
  openDrawer(p ? 'ویرایش نوشته' : 'نوشته جدید', [
    el('div', { class: 'field' }, labelFor(title, 'عنوان'), title),
    el('div', { class: 'field' }, labelFor(slug, 'نامک (آدرس)'), slug, el('span', { class: 'hint' }, 'در آدرس صفحه استفاده می‌شود')),
    el('div', { class: 'field-row' },
      el('div', { class: 'field' }, labelFor(cat, 'دسته‌بندی'), cat),
      el('div', { class: 'field' }, labelFor(status, 'وضعیت'), status)),
    el('div', { class: 'field', role: 'group', 'aria-label': 'رنگ کاور' }, el('span', { class: 'flabel' }, 'رنگ کاور'), swWrap),
    el('div', { class: 'field' }, labelFor(excerpt, 'خلاصه'), excerpt),
    el('div', { class: 'field' }, labelFor(bodyTa, 'متن'), bodyTa),
    p ? el('div', { class: 'kv' }, el('div', { class: 'kv-row' }, el('span', {}, 'بازدید تا امروز'), el('b', { class: 'num' }, fmtN(p.views))),
      el('div', { class: 'kv-row' }, el('span', {}, 'تاریخ ایجاد'), el('b', {}, fmtDateFull(p.date)))) : null,
  ], [
    el('button', { type: 'button', class: 'btn btn-ghost', onclick: closeDrawer }, 'انصراف'),
    el('button', { type: 'button', class: 'btn btn-primary', onclick: save, html: svg('check', 16) + '<span>ذخیره نوشته</span>' }),
  ]);
};

renderers.posts = () => {
  if (!$('postsCat').options.length) {
    $('postsCat').append(el('option', { value: 'all' }, 'همه دسته‌ها'), ...POST_CATS.map((c) => el('option', { value: c.id }, c.label)));
  }
  renderPosts();
};

inits.posts = () => {
  let dragId = null;
  $('page-posts').addEventListener('click', (e) => {
    const actEl = e.target.closest('[data-act]');
    if (actEl) {
      const id = actEl.closest('tr') ? actEl.closest('tr').dataset.id : null;
      if (actEl.dataset.act === 'edit' && id) openPostEditor(id);
      if (actEl.dataset.act === 'del' && id) deletePosts([id]);
      return;
    }
    const bulk = e.target.closest('[data-bulk]');
    if (bulk) {
      const act = bulk.dataset.bulk;
      if (act === 'clear') { PS.sel.clear(); renderPosts(); }
      if (act === 'delete') deletePosts([...PS.sel]);
      if (act === 'publish') bulkSetStatus('published');
      if (act === 'draft') bulkSetStatus('draft');
      return;
    }
    const th = e.target.closest('th.sortable');
    if (th) {
      const key = th.dataset.key;
      if (postSortKey[PS.sort] === key && PS.sort !== 'manual') PS.dir *= -1;
      else { PS.sort = key === 'date' ? 'newest' : key === 'views' ? 'views' : key === 'status' ? 'status' : 'title'; PS.dir = key === 'title' ? 1 : -1; }
      $('postsSort').value = ['newest', 'oldest', 'views', 'title', 'status', 'manual'].includes(PS.sort) ? PS.sort : 'newest';
      renderPosts();
    }
  });
  $('page-posts').addEventListener('change', (e) => {
    if (e.target.matches('[data-act="sel"]')) {
      const id = e.target.closest('tr').dataset.id;
      if (e.target.checked) PS.sel.add(id); else PS.sel.delete(id);
      e.target.closest('tr').classList.toggle('selected', e.target.checked);
      renderPostsBulk();
    }
  });
  $('postsCheckAll').addEventListener('change', (e) => {
    const visible = filteredPosts().slice((PS.page - 1) * PS.per, PS.page * PS.per);
    visible.forEach((p) => { if (e.target.checked) PS.sel.add(p.id); else PS.sel.delete(p.id); });
    renderPosts();
  });
  $('postsSearch').addEventListener('input', (e) => { PS.q = e.target.value; PS.page = 1; renderPosts(); });
  $('postsCat').addEventListener('change', (e) => { PS.cat = e.target.value; PS.page = 1; PS.sel.clear(); renderPosts(); });
  $('postsSort').addEventListener('change', (e) => {
    PS.sort = e.target.value;
    PS.dir = PS.sort === 'oldest' || PS.sort === 'title' ? 1 : -1;
    renderPosts();
    if (PS.sort === 'manual') toast('حالا می‌توانید ردیف‌ها را با کشیدن جابه‌جا کنید');
  });
  $('postsPrev').addEventListener('click', () => { PS.page--; renderPosts(); });
  $('postsNext').addEventListener('click', () => { PS.page++; renderPosts(); });
  $('postsNewBtn').addEventListener('click', () => openPostEditor(null));

  // کشیدن و رها کردن برای ترتیب دستی
  $('postsBody').addEventListener('dragstart', (e) => {
    const tr = e.target.closest('tr[data-id]');
    if (!tr || PS.sort !== 'manual') return;
    dragId = tr.dataset.id;
    e.dataTransfer.effectAllowed = 'move';
    try { e.dataTransfer.setData('text/plain', dragId); } catch (err) {}
  });
  $('postsBody').addEventListener('dragover', (e) => {
    if (!dragId) return;
    e.preventDefault();
    const tr = e.target.closest('tr[data-id]');
    $$('#postsBody tr').forEach((r) => r.classList.remove('drag-over'));
    if (tr && tr.dataset.id !== dragId) tr.classList.add('drag-over');
  });
  $('postsBody').addEventListener('drop', (e) => {
    e.preventDefault();
    const tr = e.target.closest('tr[data-id]');
    if (!tr || !dragId || tr.dataset.id === dragId) return;
    const from = DB.posts.findIndex((p) => p.id === dragId);
    const to = DB.posts.findIndex((p) => p.id === tr.dataset.id);
    const [moved] = DB.posts.splice(from, 1);
    DB.posts.splice(to, 0, moved);
    dragId = null; saveDB(); renderPosts();
    toast('ترتیب نوشته‌ها ذخیره شد');
  });
  $('postsBody').addEventListener('dragend', () => { dragId = null; $$('#postsBody tr').forEach((r) => r.classList.remove('drag-over')); });
};

/* =====================================================
   سفارش‌ها — orders.html
   ===================================================== */
const OS = state.orders;
const TONE_VARS = { warn: ['--warn', '--warn-soft'], info: ['--info', '--info-soft'], violet: ['--violet', '--violet-soft'], ok: ['--ok', '--ok-soft'], danger: ['--danger', '--danger-soft'] };

const statusSelect = (o) => {
  const st = ORDER_STATUS[o.status];
  const [c, bg] = TONE_VARS[st.tone];
  const sel = el('select', {
    'data-act': 'status', 'aria-label': 'وضعیت سفارش ' + toFa(o.id),
    style: 'color:var(' + c + ');background-color:var(' + bg + ')',
  }, Object.entries(ORDER_STATUS).map(([k, v]) => el('option', { value: k, selected: k === o.status }, v.label)));
  return el('span', { class: 'st-select' }, sel);
};

const filteredOrders = () => {
  const q = norm(OS.q);
  let list = DB.orders.filter((o) => {
    if (OS.status !== 'all' && o.status !== OS.status) return false;
    if (q && !norm(o.customer).includes(q) && !String(o.id).includes(toEn(q)) && !toFa(o.id).includes(OS.q.trim())) return false;
    return true;
  });
  const sorters = {
    newest: (a, b) => b.date.localeCompare(a.date),
    oldest: (a, b) => a.date.localeCompare(b.date),
    high: (a, b) => b.total - a.total,
    low: (a, b) => a.total - b.total,
  };
  return list.sort(sorters[OS.sort] || sorters.newest);
};

const renderOrderChips = () => {
  const counts = { all: DB.orders.length };
  Object.keys(ORDER_STATUS).forEach((k) => counts[k] = DB.orders.filter((o) => o.status === k).length);
  $('ordersStatus').replaceChildren(...[['all', 'همه'], ...Object.entries(ORDER_STATUS).map(([k, v]) => [k, v.label])].map(([k, label]) =>
    el('button', { type: 'button', class: 'chip', 'aria-pressed': String(OS.status === k), onclick: () => { OS.status = k; OS.page = 1; renderOrders(); } },
      label, el('span', { class: 'cnt num' }, toFa(counts[k])))
  ));

};

const renderOrders = () => {
  renderOrderChips();
  const list = filteredOrders();
  const pages = Math.max(1, Math.ceil(list.length / OS.per));
  OS.page = clamp(OS.page, 1, pages);
  const slice = list.slice((OS.page - 1) * OS.per, OS.page * OS.per);
  const body = $('ordersBody');
  if (!slice.length) {
    body.replaceChildren(el('tr', {}, el('td', { colspan: 8 }, emptyBox('سفارشی پیدا نشد', 'فیلتر وضعیت یا عبارت جستجو را تغییر دهید'))));
  } else {
    body.replaceChildren(...slice.map((o) =>
      el('tr', { 'data-id': o.id },
        el('td', {}, el('button', { type: 'button', class: 'num', style: 'font-weight:700;color:var(--brand-text)', 'data-act': 'view' }, '#' + toFa(o.id))),
        el('td', {}, el('div', { class: 'cell-main' },
          el('span', { class: 'avatar', style: '--h:' + o.h }, initials(o.customer)),
          el('div', { class: 'txt' }, el('b', {}, o.customer), el('small', {}, o.city)))),
        el('td', { class: 'num', style: 'color:var(--text-2)' }, toFa(o.items.reduce((s, i) => s + i.qty, 0)) + ' قلم'),
        el('td', { class: 'num', style: 'font-weight:700' }, money(o.total)),
        el('td', {}, el('span', { class: 'st ' + (o.paid ? 'st-green' : o.status === 'cancelled' ? 'st-slate' : 'st-amber') }, o.paid ? 'پرداخت شده' : o.status === 'cancelled' ? 'لغو شده' : 'پرداخت نشده')),
        el('td', {}, statusSelect(o)),
        el('td', { style: 'font-size:.8rem;color:var(--text-2)' }, fmtDate(o.date), el('div', { style: 'font-size:.7rem;color:var(--text-3)' }, timeAgo(o.date))),
        el('td', {}, el('div', { class: 'row-actions' },
          el('button', { type: 'button', class: 'mini-btn', 'data-act': 'view', title: 'جزئیات', 'aria-label': 'جزئیات', html: svg('eye', 16) }),
          el('button', { type: 'button', class: 'mini-btn danger', 'data-act': 'del', title: 'حذف', 'aria-label': 'حذف', html: svg('trash', 16) }))))
    ));
  }
  $('ordersInfo').textContent = list.length ? 'نمایش ' + toFa((OS.page - 1) * OS.per + 1) + '–' + toFa(Math.min(OS.page * OS.per, list.length)) + ' از ' + toFa(list.length) + ' سفارش' : 'بدون نتیجه';
  $('ordersPageNum').textContent = toFa(OS.page) + ' / ' + toFa(pages);
  $('ordersPrev').disabled = OS.page <= 1;
  $('ordersNext').disabled = OS.page >= pages;
};

const setOrderStatus = (id, status) => {
  const o = orderOf(id);
  if (!o || o.status === status) return;
  const before = o.status, beforePaid = o.paid;
  o.status = status;
  if (status !== 'pending' && status !== 'cancelled') o.paid = true;
  saveDB(); renderOrders(); renderNav();
  logActivity('cart', 'var(--c2)', 'سفارش <b>#' + toFa(id) + '</b> به «' + ORDER_STATUS[status].label + '» تغییر کرد');
  if (status === 'delivered') confetti();
  undoToast('وضعیت سفارش #' + toFa(id) + ' به «' + ORDER_STATUS[status].label + '» تغییر کرد', () => {
    o.status = before; o.paid = beforePaid; saveDB(); renderOrders(); renderNav();
    if ($('drawer').classList.contains('open')) openOrderDrawer(id);
  });
  if ($('drawer').classList.contains('open')) openOrderDrawer(id);
};

const deleteOrder = (id) => {
  const i = DB.orders.findIndex((o) => o.id === id);
  if (i < 0) return;
  const [removed] = DB.orders.splice(i, 1);
  saveDB(); renderOrders(); renderNav(); closeDrawer();
  undoToast('سفارش #' + toFa(id) + ' حذف شد', () => {
    DB.orders.splice(Math.min(i, DB.orders.length), 0, removed);
    saveDB(); renderOrders(); renderNav();
  });
};

const openOrderDrawer = (id) => {
  const o = orderOf(id);
  if (!o) return;
  const st = ORDER_STATUS[o.status];
  const flowIdx = ORDER_FLOW.indexOf(o.status);
  const timeline = o.status === 'cancelled'
    ? [el('div', { class: 'tl-step cancel' }, el('span', { class: 'tl-dot', html: svg('x', 10, 3) }), el('div', {}, el('b', {}, 'سفارش لغو شد'), el('small', {}, timeAgo(o.date))))]
    : ORDER_FLOW.map((k, i) => el('div', { class: 'tl-step' + (i <= flowIdx ? ' done' : '') },
        el('span', { class: 'tl-dot', html: svg('check', 10, 3) }),
        el('div', {}, el('b', {}, ORDER_STATUS[k].label), el('small', {}, i <= flowIdx ? (i === flowIdx ? timeAgo(o.date) : 'انجام شده') : 'در انتظار'))));
  openDrawer('سفارش #' + toFa(o.id), [
    el('div', { style: 'display:flex;gap:8px;align-items:center;margin-bottom:14px;flex-wrap:wrap' },
      el('span', { class: 'st ' + st.cls }, st.label),
      el('span', { class: 'st ' + (o.paid ? 'st-green' : 'st-amber') }, o.paid ? 'پرداخت شده' : 'پرداخت نشده'),
      el('span', { style: 'margin-inline-start:auto;font-size:.78rem;color:var(--text-3)' }, fmtDateFull(o.date))),
    el('div', { class: 'sec-title', html: svg('users', 14) + '<span>مشتری</span>' }),
    el('div', { class: 'kv' },
      el('div', { class: 'kv-row' }, el('span', { class: 'avatar', style: '--h:' + o.h + ';width:30px;height:30px;font-size:.7rem' }, initials(o.customer)), el('b', { style: 'margin-inline-start:0' }, o.customer)),
      el('div', { class: 'kv-row' }, el('span', {}, 'ایمیل'), el('b', { style: 'direction:ltr;font-size:.78rem' }, o.email)),
      el('div', { class: 'kv-row' }, el('span', {}, 'شهر'), el('b', {}, o.city))),
    el('div', { class: 'sec-title', html: svg('cart', 14) + '<span>اقلام سفارش</span>' }),
    el('div', {}, o.items.map((it) => el('div', { class: 'o-item' },
      el('span', { class: 'cover', style: '--h:' + it.h, html: svg('boxIn', 18) }),
      el('div', { class: 'txt' }, el('b', {}, it.name), el('small', {}, toFa(it.qty) + ' × ' + money(it.price))),
      el('span', { class: 'price num' }, money(it.price * it.qty))))),
    el('div', { class: 'kv', style: 'margin-top:10px' },
      el('div', { class: 'kv-row' }, el('span', {}, 'جمع اقلام'), el('b', { class: 'num' }, money(o.sub))),
      el('div', { class: 'kv-row' }, el('span', {}, 'هزینه ارسال'), el('b', {}, o.shipping ? money(o.shipping) : 'رایگان')),
      o.discount ? el('div', { class: 'kv-row' }, el('span', {}, 'تخفیف'), el('b', { style: 'color:var(--ok)' }, '− ' + money(o.discount))) : null,
      el('div', { class: 'kv-row', style: 'background:var(--brand-soft)' }, el('span', { style: 'font-weight:700;color:var(--brand-text)' }, 'مبلغ کل'), el('b', { class: 'num', style: 'color:var(--brand-text);font-size:1rem' }, money(o.total)))),
    el('div', { class: 'sec-title', html: svg('clock', 14) + '<span>وضعیت پردازش</span>' }),
    el('div', { class: 'timeline' }, timeline),
  ], [
    el('button', { type: 'button', class: 'btn btn-danger', onclick: () => deleteOrder(o.id), html: svg('trash', 15) + '<span>حذف</span>' }),
    el('span', { style: 'flex:1' }),
    el('button', {
      type: 'button', class: 'btn btn-ghost',
      onclick: () => {
        const txt = '#' + o.id, fallback = () => toast('شناسه سفارش: ' + toFa(o.id));
        if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => toast('شناسه سفارش کپی شد')).catch(fallback);
        else fallback();
      },
      html: svg('copy', 15) + '<span>کپی شناسه</span>',
    }),
    el('button', { type: 'button', class: 'btn btn-primary', onclick: closeDrawer }, 'بستن'),
  ]);
};

renderers.orders = renderOrders;

inits.orders = () => {
  $('page-orders').addEventListener('click', (e) => {
    // کلیک روی هر جای ردیف، جزئیات همان سفارش را باز می‌کند
    const row = e.target.closest('tbody tr[data-id]');
    if (row && !e.target.closest('button, select, a, input')) { openOrderDrawer(+row.dataset.id); return; }
    const actEl = e.target.closest('[data-act]');
    if (!actEl) return;
    const tr = actEl.closest('tr');
    if (!tr) return;
    const id = +tr.dataset.id;
    if (actEl.dataset.act === 'view') openOrderDrawer(id);
    if (actEl.dataset.act === 'del') deleteOrder(id);
  });
  $('page-orders').addEventListener('change', (e) => {
    if (e.target.matches('[data-act="status"]')) {
      const id = +e.target.closest('tr').dataset.id;
      setOrderStatus(id, e.target.value);
    }
  });
  $('ordersSearch').addEventListener('input', (e) => { OS.q = e.target.value; OS.page = 1; renderOrders(); });
  $('ordersSort').addEventListener('change', (e) => { OS.sort = e.target.value; renderOrders(); });
  $('ordersPrev').addEventListener('click', () => { OS.page--; renderOrders(); });
  $('ordersNext').addEventListener('click', () => { OS.page++; renderOrders(); });
};

/* =====================================================
   دیدگاه‌ها — comments.html
   ===================================================== */
const CS = state.comments;
const renderComments = () => {
  const counts = { all: DB.comments.length };
  Object.keys(CM_STATUS).forEach((k) => counts[k] = DB.comments.filter((c) => c.status === k).length);
  $('commentsTabs').replaceChildren(...[['all', 'همه'], ...Object.entries(CM_STATUS).map(([k, v]) => [k, v.label])].map(([k, label]) =>
    el('button', { type: 'button', class: 'chip', 'aria-pressed': String(CS.status === k), onclick: () => { CS.status = k; renderComments(); } },
      label, el('span', { class: 'cnt num' }, toFa(counts[k])))
  ));
  const q = norm(CS.q);
  const list = DB.comments
    .filter((c) => (CS.status === 'all' || c.status === CS.status) && (!q || norm(c.text).includes(q) || norm(c.name).includes(q)))
    .sort((a, b) => b.date.localeCompare(a.date));
  const holder = $('commentsList');
  if (!list.length) {
    holder.replaceChildren(el('div', { class: 'card' }, emptyBox('دیدگاهی پیدا نشد', 'فیلتر یا عبارت جستجو را تغییر دهید')));
    return;
  }
  holder.replaceChildren(...list.map((c, i) => {
    const post = postOf(c.postId);
    const st = CM_STATUS[c.status];
    const actions = [];
    if (c.status !== 'approved') actions.push(el('button', { type: 'button', class: 'btn btn-soft btn-sm', 'data-act': 'approve', html: svg('check', 14) + '<span>تأیید</span>' }));
    if (c.status !== 'spam') actions.push(el('button', { type: 'button', class: 'btn btn-ghost btn-sm', 'data-act': 'spam', html: svg('ban', 14) + '<span>اسپم</span>' }));
    actions.push(el('button', { type: 'button', class: 'btn btn-danger btn-sm', 'data-act': 'del', html: svg('trash', 14) + '<span>حذف</span>' }));
    return el('div', { class: 'card cm-card', 'data-id': c.id, style: 'animation-delay:' + Math.min(i * 40, 300) + 'ms' },
      el('span', { class: 'avatar', style: '--h:' + c.h }, initials(c.name)),
      el('div', { class: 'cm-body' },
        el('div', { class: 'cm-head' },
          el('b', {}, c.name),
          el('span', { class: 'st ' + st.cls }, st.label),
          el('small', { style: 'margin-inline-start:auto' }, timeAgo(c.date))),
        el('div', { class: 'cm-on' }, 'روی نوشته: ',
          post ? el('a', { href: 'posts.html?focus=edit:' + encodeURIComponent(post.id) }, '«' + post.title + '»') : el('span', {}, 'نوشته حذف‌شده')),
        el('p', { class: 'cm-text' }, c.text),
        el('div', { class: 'cm-actions' }, actions)));
  }));
};

renderers.comments = renderComments;

inits.comments = () => {
  $('commentsList').addEventListener('click', (e) => {
    const actEl = e.target.closest('[data-act]');
    if (!actEl) return;
    const id = actEl.closest('[data-id]').dataset.id;
    const c = commentOf(id);
    if (!c) return;
    const act = actEl.dataset.act;
    if (act === 'approve') {
      c.status = 'approved'; saveDB(); renderComments(); renderNav();
      logActivity('msg', 'var(--c3)', 'دیدگاه <b>' + esc(c.name) + '</b> تأیید شد');
      toast('دیدگاه تأیید و منتشر شد');
    }
    if (act === 'spam') {
      const before = c.status;
      c.status = 'spam'; saveDB(); renderComments(); renderNav();
      undoToast('دیدگاه به اسپم منتقل شد', () => { c.status = before; saveDB(); renderComments(); renderNav(); });
    }
    if (act === 'del') {
      const i = DB.comments.findIndex((x) => x.id === id);
      const [removed] = DB.comments.splice(i, 1);
      saveDB(); renderComments(); renderNav();
      undoToast('دیدگاه حذف شد', () => { DB.comments.splice(Math.min(i, DB.comments.length), 0, removed); saveDB(); renderComments(); renderNav(); });
    }
  });
  $('commentsSearch').addEventListener('input', (e) => { CS.q = e.target.value; renderComments(); });
};

/* =====================================================
   کاربران — users.html
   ===================================================== */
const US = state.users;
const renderUsers = () => {
  const q = norm(US.q);
  const list = DB.users.filter((u) =>
    (US.role === 'all' || u.role === US.role) && (!q || norm(u.name).includes(q) || norm(u.email).includes(q)));
  const pages = Math.max(1, Math.ceil(list.length / US.per));
  US.page = clamp(US.page, 1, pages);
  const slice = list.slice((US.page - 1) * US.per, US.page * US.per);
  $('usersCount').textContent = toFa(DB.users.length) + ' کاربر ثبت‌نام‌شده';
  const body = $('usersBody');
  if (!slice.length) {
    body.replaceChildren(el('tr', {}, el('td', { colspan: 6 }, emptyBox('کاربری پیدا نشد', 'عبارت جستجو یا فیلتر نقش را تغییر دهید'))));
  } else {
    body.replaceChildren(...slice.map((u) => {
      const roleSel = el('select', {
        'data-act': 'role', 'aria-label': 'نقش ' + u.name,
        style: 'color:var(' + (u.role === 'admin' ? '--violet' : u.role === 'editor' ? '--info' : '--text-2') + ');background-color:var(' + (u.role === 'admin' ? '--violet-soft' : u.role === 'editor' ? '--info-soft' : '--surface-3') + ')',
      }, Object.entries(ROLES).map(([k, v]) => el('option', { value: k, selected: k === u.role }, v.label)));
      return el('tr', { 'data-id': u.id },
        el('td', {}, el('div', { class: 'cell-main' },
          el('span', { class: 'avatar', style: '--h:' + u.h }, initials(u.name)),
          el('div', { class: 'txt' }, el('b', {}, u.name), el('small', { style: 'direction:ltr;text-align:right' }, u.email)))),
        el('td', {}, el('span', { class: 'st-select' }, roleSel)),
        el('td', { class: 'num', style: 'color:var(--text-2)' }, toFa(u.orders)),
        el('td', { style: 'font-size:.8rem;color:var(--text-2)' }, fmtDateFull(u.joined)),
        el('td', {}, el('button', { type: 'button', class: 'st ' + (u.active ? 'st-green' : 'st-rose'), 'data-act': 'toggle', title: 'تغییر وضعیت', style: 'cursor:pointer' }, u.active ? 'فعال' : 'معلق')),
        el('td', {}, el('div', { class: 'row-actions' },
          el('button', { type: 'button', class: 'mini-btn', 'data-act': 'edit', title: 'ویرایش', 'aria-label': 'ویرایش', html: svg('edit', 16) }),
          el('button', { type: 'button', class: 'mini-btn danger', 'data-act': 'del', title: 'حذف', 'aria-label': 'حذف', html: svg('trash', 16) }))));
    }));
  }
  $('usersInfo').textContent = list.length ? 'نمایش ' + toFa((US.page - 1) * US.per + 1) + '–' + toFa(Math.min(US.page * US.per, list.length)) + ' از ' + toFa(list.length) + ' کاربر' : 'بدون نتیجه';
  $('usersPageNum').textContent = toFa(US.page) + ' / ' + toFa(pages);
  $('usersPrev').disabled = US.page <= 1;
  $('usersNext').disabled = US.page >= pages;
};

const openUserEditor = (id) => {
  const u = id ? userOf(id) : null;
  const name = el('input', { class: 'input full', type: 'text', maxlength: 50, value: u ? u.name : '', placeholder: 'نام و نام خانوادگی' });
  const email = el('input', { class: 'input full', type: 'email', value: u ? u.email : '', placeholder: 'user@example.com', style: 'direction:ltr;text-align:left' });
  const role = el('select', { class: 'select full' }, Object.entries(ROLES).map(([k, v]) => el('option', { value: k, selected: u ? u.role === k : k === 'customer' }, v.label)));
  const save = () => {
    if (!name.value.trim()) { shake(name); return; }
    if (!/.+@.+\..+/.test(email.value.trim())) { shake(email); toast('ایمیل معتبر وارد کنید'); return; }
    if (u) {
      Object.assign(u, { name: name.value.trim(), email: email.value.trim(), role: role.value });
      toast('اطلاعات کاربر ذخیره شد');
    } else {
      DB.users.unshift({ id: uid(), name: name.value.trim(), email: email.value.trim(), role: role.value, orders: 0, joined: new Date().toISOString(), active: true, h: SWATCH_HUES[Math.floor(Math.random() * SWATCH_HUES.length)] });
      logActivity('users', 'var(--c3)', '<b>' + esc(name.value.trim()) + '</b> به کاربران اضافه شد');
      toast('کاربر جدید اضافه شد');
    }
    saveDB(); closeDrawer(); renderUsers();
  };
  openDrawer(u ? 'ویرایش کاربر' : 'کاربر جدید', [
    el('div', { class: 'field' }, labelFor(name, 'نام کامل'), name),
    el('div', { class: 'field' }, labelFor(email, 'ایمیل'), email),
    el('div', { class: 'field' }, labelFor(role, 'نقش'), role),
    u ? el('div', { class: 'kv' },
      el('div', { class: 'kv-row' }, el('span', {}, 'تعداد سفارش'), el('b', { class: 'num' }, toFa(u.orders))),
      el('div', { class: 'kv-row' }, el('span', {}, 'عضویت'), el('b', {}, fmtDateFull(u.joined)))) : null,
  ], [
    el('button', { type: 'button', class: 'btn btn-ghost', onclick: closeDrawer }, 'انصراف'),
    el('button', { type: 'button', class: 'btn btn-primary', onclick: save, html: svg('check', 16) + '<span>ذخیره</span>' }),
  ]);
};

renderers.users = renderUsers;

inits.users = () => {
  $('page-users').addEventListener('click', (e) => {
    const actEl = e.target.closest('[data-act]');
    if (!actEl) return;
    const id = actEl.closest('tr').dataset.id;
    const u = userOf(id);
    if (!u) return;
    const act = actEl.dataset.act;
    if (act === 'edit') openUserEditor(id);
    if (act === 'toggle') {
      if (u.id === 'u1') { toast('حساب مدیر کل قابل تعلیق نیست'); return; }
      u.active = !u.active; saveDB(); renderUsers();
      undoToast(u.name + (u.active ? ' فعال شد' : ' معلق شد'), () => { u.active = !u.active; saveDB(); renderUsers(); });
    }
    if (act === 'del') {
      if (u.id === 'u1') { toast('حساب مدیر کل قابل حذف نیست'); return; }
      const i = DB.users.findIndex((x) => x.id === id);
      const [removed] = DB.users.splice(i, 1);
      saveDB(); renderUsers();
      undoToast('کاربر «' + removed.name + '» حذف شد', () => { DB.users.splice(Math.min(i, DB.users.length), 0, removed); saveDB(); renderUsers(); });
    }
  });
  $('page-users').addEventListener('change', (e) => {
    if (e.target.matches('[data-act="role"]')) {
      const u = userOf(e.target.closest('tr').dataset.id);
      if (u.id === 'u1' && e.target.value !== 'admin') { renderUsers(); toast('نقش مدیر کل قابل تغییر نیست'); return; }
      const before = u.role;
      u.role = e.target.value; saveDB(); renderUsers();
      undoToast('نقش ' + u.name + ' به «' + ROLES[u.role].label + '» تغییر کرد', () => { u.role = before; saveDB(); renderUsers(); });
    }
  });
  $('usersSearch').addEventListener('input', (e) => { US.q = e.target.value; US.page = 1; renderUsers(); });
  $('usersRole').addEventListener('change', (e) => { US.role = e.target.value; US.page = 1; renderUsers(); });
  $('usersPrev').addEventListener('click', () => { US.page--; renderUsers(); });
  $('usersNext').addEventListener('click', () => { US.page++; renderUsers(); });
  $('usersNewBtn').addEventListener('click', () => openUserEditor(null));
};

/* =====================================================
   تنظیمات — settings.html
   ===================================================== */
const bindSwitch = (id) => {
  const sw = $(id);
  sw.addEventListener('click', () => {
    sw.setAttribute('aria-checked', String(sw.getAttribute('aria-checked') !== 'true'));
  });
};

renderers.settings = () => {
  $('setSiteName').value = DB.settings.siteName;
  $('setTagline').value = DB.settings.tagline;
  $('setCurrency').value = DB.settings.currency;
  $('swOrder').setAttribute('aria-checked', String(DB.settings.notifOrder));
  $('swComment').setAttribute('aria-checked', String(DB.settings.notifComment));
  $('swWeekly').setAttribute('aria-checked', String(DB.settings.weekly));
  $$('#themeSeg [data-thm]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.thm === UI.theme)));
  $('accentGrid').replaceChildren(...ACCENTS.map((a) => el('button', {
    type: 'button', class: 'acc' + (currentAccent().id === a.id ? ' sel' : ''), 'data-accent-btn': a.id,
    onclick: (e) => switchAccent(a.id, e.currentTarget),
  },
    el('span', { class: 'dot', style: '--d1:' + a.d1 + ';--d2:' + a.d2 }),
    el('span', {}, a.label, el('small', {}, a.mode === 'dark' ? 'همراه با پوسته تیره' : 'همراه با پوسته روشن')))));
  updateStorageSize();
};

const updateStorageSize = () => {
  const node = $('storageSize');
  if (!node) return;
  try {
    const bytes = (localStorage.getItem(KEYS.data) || '').length;
    node.textContent = toFa((bytes / 1024).toFixed(1).replace('.', '٫')) + ' کیلوبایت';
  } catch (e) { node.textContent = '—'; }
};

inits.settings = () => {
  bindSwitch('swOrder'); bindSwitch('swComment'); bindSwitch('swWeekly');

  $('settingsForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('setSiteName').value.trim();
    if (!name) { shake($('setSiteName')); return; }
    DB.settings.siteName = name;
    DB.settings.tagline = $('setTagline').value.trim();
    DB.settings.currency = $('setCurrency').value;
    DB.settings.notifOrder = $('swOrder').getAttribute('aria-checked') === 'true';
    DB.settings.notifComment = $('swComment').getAttribute('aria-checked') === 'true';
    DB.settings.weekly = $('swWeekly').getAttribute('aria-checked') === 'true';
    saveDB();
    applySiteName();
    updateStorageSize();
    toast('تنظیمات ذخیره شد');
  });

  let resetArmed = false, resetTimer = null;
  $('resetDataBtn').addEventListener('click', () => {
    const btn = $('resetDataBtn');
    if (!resetArmed) {
      resetArmed = true;
      btn.textContent = 'مطمئنید؟ دوباره کلیک کنید';
      btn.classList.add('armed');
      resetTimer = setTimeout(() => { resetArmed = false; btn.textContent = 'بازنشانی داده‌ها'; btn.classList.remove('armed'); }, 3200);
      return;
    }
    clearTimeout(resetTimer); resetArmed = false;
    btn.textContent = 'بازنشانی داده‌ها'; btn.classList.remove('armed');
    DB = seedData(); saveDB();
    PS.sel.clear();
    renderBell(); renderers.settings(); refreshPage(); applySiteName(); paintProfile();
    toast('داده‌های نمونه بازنشانی شد');
  });
};
