'use strict';

/* =========================================================
   آذر — هسته مشترک همه صفحه‌ها
   ابزارها، داده‌ها، ذخیره‌سازی، پوسته مشترک و رویدادهای سراسری
   HTML + CSS + JavaScript خالص، بدون هیچ کتابخانه‌ای
   ========================================================= */

/* ---------- ابزارهای پایه ---------- */
const $ = (id) => document.getElementById(id);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const el = (tag, props = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === false || v == null) continue;
    if (k === 'class') n.className = v;
    else if (k === 'html') n.innerHTML = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2).toLowerCase(), v);
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) {
    if (c == null || c === false) continue;
    n.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return n;
};
// حرکت کم: تنظیم سیستم‌عامل یا گزینه «انیمیشن‌ها: خاموش» در سفارشی‌سازی
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.getAttribute('data-motion') === 'off' || document.documentElement.dataset.skin === 'azar';
const EASE = 'cubic-bezier(.2, .8, .2, 1)';
// اجرای یک‌باره تابع وقتی عنصر وارد دید کاربر می‌شود
const onView = (node, fn, threshold = 0.15) => {
  if (!('IntersectionObserver' in window)) { fn(); return; }
  const io = new IntersectionObserver((entries) => {
    if (entries.some((x) => x.isIntersecting)) { io.disconnect(); fn(); }
  }, { threshold });
  io.observe(node);
};
const uid = () => 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ارقام فارسی
const FA = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const toFa = (v) => String(v).replace(/\d/g, (d) => FA[+d]);
const toEn = (v) => String(v).replace(/[۰-۹٠-٩]/g, (c) => {
  const k = c.charCodeAt(0);
  return String(k >= 0x06f0 ? k - 0x06f0 : k - 0x0660);
});
const nf = new Intl.NumberFormat('fa-IR');
const fmtN = (n) => nf.format(Math.round(n));
const norm = (s) => toEn(String(s || '')).replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\u200c/g, ' ').toLowerCase().trim();
// برچسبی که به کنترل وصل است؛ اگر کنترل شناسه ندارد یکی می‌سازد (برای صفحه‌خوان)
let fieldSeq = 0;
const labelFor = (node, text) => { if (!node.id) node.id = 'fld-' + (++fieldSeq); return el('label', { for: node.id }, text); };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// تاریخ
const pad = (n) => String(n).padStart(2, '0');
const isoOf = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const daysAgo = (n, hour = 12) => { const d = new Date(); d.setHours(hour, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
const jFmt = (date, opts) => {
  try { return new Intl.DateTimeFormat('fa-IR-u-ca-persian', opts).format(date); }
  catch (e) { return date.toLocaleDateString('fa-IR', opts); }
};
const fmtDate = (iso) => jFmt(new Date(iso), { day: 'numeric', month: 'long' });
const fmtDateFull = (iso) => jFmt(new Date(iso), { day: 'numeric', month: 'long', year: 'numeric' });
const timeAgo = (iso) => {
  const s = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return 'لحظاتی پیش';
  if (s < 3600) return toFa(Math.floor(s / 60)) + ' دقیقه پیش';
  if (s < 86400) return toFa(Math.floor(s / 3600)) + ' ساعت پیش';
  const d = Math.floor(s / 86400);
  if (d === 1) return 'دیروز';
  if (d < 30) return toFa(d) + ' روز پیش';
  return fmtDate(iso);
};

// تولیدکننده تصادفی با بذر ثابت (داده‌های پایدار)
const mulberry = (seed) => () => {
  seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/* ---------- آیکون‌ها ---------- */
const P = {
  grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/>',
  chart: '<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/>',
  file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M14 3v6h6"/><path d="M9 13h6M9 17h6"/>',
  cart: '<circle cx="9" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/><path d="M3 4h2l2.4 12h10.4L20 8H6"/>',
  msg: '<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"/><path d="M16 4.6a3 3 0 0 1 0 6.8"/><path d="M18.2 15.4c1.7.7 2.9 2 3.3 4.1"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.2 5.2l2.1 2.1M16.7 16.7l2.1 2.1M18.8 5.2l-2.1 2.1M7.3 16.7l-2.1 2.1"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  up: '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
  down: '<path d="m7 7 10 10"/><path d="M17 8v9H8"/>',
  arrowUp: '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
  arrowDown: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
  grip: '<circle cx="9" cy="6" r="1.3"/><circle cx="15" cy="6" r="1.3"/><circle cx="9" cy="12" r="1.3"/><circle cx="15" cy="12" r="1.3"/><circle cx="9" cy="18" r="1.3"/><circle cx="15" cy="18" r="1.3"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  wallet: '<rect x="2" y="6" width="20" height="14" rx="3"/><path d="M2 10h20"/><path d="M16 15h2"/>',
  percent: '<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.6"/><circle cx="17" cy="17" r="2.6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z"/>',
  zap: '<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m2 7 10 7L22 7"/>',
  share: '<circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="6" r="2.6"/><circle cx="18" cy="18" r="2.6"/><path d="m8.4 10.8 7.2-3.6M8.4 13.2l7.2 3.6"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18h2"/>',
  monitor: '<rect x="2" y="4" width="20" height="13" rx="2.5"/><path d="M8 21h8M12 17v4"/>',
  tablet: '<rect x="4" y="2" width="16" height="20" rx="2.5"/><path d="M11 18h2"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6-5.4-2.9-5.4 2.9 1.1-6L3.2 9.4l6.1-.8Z"/>',
  ban: '<circle cx="12" cy="12" r="9"/><path d="m5.5 5.5 13 13"/>',
  undo: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
  boxIn: '<path d="M21 8v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8"/><path d="M1 4h22v4H1Z"/><path d="M10 12h4"/>',
  dot: '<circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>',
  info: '<path d="M12 11v7"/><path d="M12 6.5h.01"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>',
  back: '<path d="m9 6 6 6-6 6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20c1-3.8 4-6 7.5-6s6.5 2.2 7.5 6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="m4 18 5-5 4 4 3-3 4 4"/>',
  headphones: '<path d="M4 15v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4.5" height="7" rx="2"/><rect x="16.5" y="14" width="4.5" height="7" rx="2"/>',
  keyboard: '<rect x="2" y="6" width="20" height="12" rx="2.5"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7.5 14h9"/>',
  mouse: '<rect x="6.5" y="3" width="11" height="18" rx="5.5"/><path d="M12 7v3"/>',
  laptop: '<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 19.5h20"/>',
  lamp: '<path d="M8 3h8l3 8H5Z"/><path d="M12 11v9M8 20h8"/>',
  speaker: '<rect x="6" y="2.5" width="12" height="19" rx="3"/><circle cx="12" cy="14.5" r="3.5"/><path d="M12 7h.01"/>',
  usb: '<rect x="7" y="9" width="10" height="12" rx="2"/><path d="M9.5 9V3.5h5V9"/><path d="M12 13v4"/>',
};
const svg = (name, size = 18, sw = 2) =>
  '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || '') + '</svg>';

/* ---------- ثابت‌های دامنه ---------- */
const POST_CATS = [
  { id: 'seo', label: 'سئو و بازاریابی', h: 215, icon: 'chart' },
  { id: 'shop', label: 'فروشگاه‌سازی', h: 185, icon: 'cart' },
  { id: 'design', label: 'طراحی و تجربه کاربری', h: 340, icon: 'eye' },
  { id: 'tech', label: 'فنی و توسعه', h: 150, icon: 'gear' },
  { id: 'news', label: 'اخبار سایت', h: 30, icon: 'zap' },
];
const POST_STATUS = {
  published: { label: 'منتشرشده', cls: 'st-green' },
  draft: { label: 'پیش‌نویس', cls: 'st-slate' },
  review: { label: 'در انتظار بررسی', cls: 'st-amber' },
};
const ORDER_STATUS = {
  pending: { label: 'در انتظار پرداخت', cls: 'st-amber', tone: 'warn' },
  processing: { label: 'در حال پردازش', cls: 'st-blue', tone: 'info' },
  shipped: { label: 'ارسال شده', cls: 'st-violet', tone: 'violet' },
  delivered: { label: 'تحویل شده', cls: 'st-green', tone: 'ok' },
  cancelled: { label: 'لغو شده', cls: 'st-rose', tone: 'danger' },
};
const ORDER_FLOW = ['pending', 'processing', 'shipped', 'delivered'];
const ROLES = { admin: { label: 'مدیر', cls: 'st-violet' }, editor: { label: 'نویسنده', cls: 'st-blue' }, customer: { label: 'مشتری', cls: 'st-slate' } };
const CM_STATUS = {
  pending: { label: 'در انتظار', cls: 'st-amber' },
  approved: { label: 'تأییدشده', cls: 'st-green' },
  spam: { label: 'اسپم', cls: 'st-rose' },
};
const SWATCH_HUES = [245, 190, 320, 150, 30, 0, 265, 210];

/* ---------- داده‌های ترافیک (۱۸۰ روز تا دوره ۹۰ روزه هم دوره قبل داشته باشد) ---------- */
const buildTraffic = () => {
  const rnd = mulberry(1403);
  const out = [];
  for (let i = 179; i >= 0; i--) {
    const d = daysAgo(i);
    const dow = d.getDay(); // 5 = جمعه
    const growth = 1 + (179 - i) * 0.003;
    const weekFactor = dow === 5 ? 0.62 : dow === 4 ? 0.82 : dow === 6 ? 1.08 : 1;
    const wave = 1 + 0.14 * Math.sin((179 - i) / 5.2);
    const visits = Math.round((760 + rnd() * 420) * growth * weekFactor * wave);
    const visitors = Math.round(visits * (0.68 + rnd() * 0.08));
    const views = Math.round(visits * (2.1 + rnd() * 0.7));
    const orders = Math.max(2, Math.round(visits * (0.024 + rnd() * 0.012)));
    const revenue = Math.round(orders * (310000 + rnd() * 160000));
    out.push({ date: isoOf(d), visits, visitors, views, orders, revenue });
  }
  return out;
};
const TRAFFIC = buildTraffic();

/* ---------- داده‌های اولیه ---------- */
const seedData = () => {
  const ago = (d, h = 12) => daysAgo(d, h).toISOString();
  const posts = [
    { id: 'p1', title: 'راهنمای کامل سئو فروشگاه اینترنتی در ۱۴۰۴', slug: 'seo-guide-1404', cat: 'seo', status: 'published', author: 'سارا محمدی', views: 12840, date: ago(2, 9), h: 245, excerpt: 'از تحقیق کلمات کلیدی تا اسکیما؛ هرآنچه برای دیده‌شدن فروشگاهتان لازم است.', body: 'سئوی فروشگاهی تفاوت‌های مهمی با سئوی محتوایی دارد. در این راهنما ساختار دسته‌بندی، صفحات محصول و داده‌های ساخت‌یافته را گام‌به‌گام بررسی می‌کنیم.' },
    { id: 'p2', title: '۱۰ ترفند افزایش نرخ تبدیل صفحه محصول', slug: 'conversion-tips', cat: 'shop', status: 'published', author: 'امیر رضایی', views: 9312, date: ago(5, 14), h: 190, excerpt: 'تصاویر بهتر، اعتمادسازی و دکمه خریدی که دیده می‌شود.', body: 'نرخ تبدیل، حلقه گمشده بسیاری از فروشگاه‌هاست. با ده تغییر کوچک اما اصولی می‌توان فروش را بدون افزایش ترافیک بالا برد.' },
    { id: 'p3', title: 'طراحی صفحه فرود کمپین نوروزی؛ از ایده تا اجرا', slug: 'nowruz-landing', cat: 'design', status: 'published', author: 'نگار کریمی', views: 7455, date: ago(9, 11), h: 320, excerpt: 'روایت طراحی کمپین بهاره نوین‌شاپ با نمونه‌های واقعی.', body: 'در این مقاله فرایند طراحی لندینگ نوروزی را از وایرفریم تا تست A/B مرور می‌کنیم.' },
    { id: 'p4', title: 'بهینه‌سازی سرعت سایت؛ چک‌لیست Core Web Vitals', slug: 'cwv-checklist', cat: 'tech', status: 'published', author: 'امیر رضایی', views: 6120, date: ago(13, 16), h: 150, excerpt: 'LCP، CLS و INP را با ابزارهای رایگان اندازه بگیرید و اصلاح کنید.', body: 'سرعت، هم تجربه کاربری است هم سیگنال سئو. این چک‌لیست عملی، مهم‌ترین گلوگاه‌ها را پوشش می‌دهد.' },
    { id: 'p5', title: 'گزارش عملکرد نیمه اول سال نوین‌شاپ', slug: 'h1-report', cat: 'news', status: 'review', author: 'سارا محمدی', views: 0, date: ago(1, 10), h: 30, excerpt: 'مروری بر رشد ۴۲ درصدی فروش و برنامه‌های نیمه دوم.', body: 'در شش ماه گذشته، تعداد سفارش‌ها ۴۲٪ و میانگین سبد خرید ۱۸٪ رشد داشته است.' },
    { id: 'p6', title: 'ایمیل مارکتینگ برای فروشگاه‌های کوچک', slug: 'email-marketing', cat: 'seo', status: 'draft', author: 'نگار کریمی', views: 0, date: ago(3, 18), h: 265, excerpt: 'سناریوهای سبد رهاشده و باشگاه مشتریان.', body: 'ایمیل هنوز هم بالاترین بازگشت سرمایه را میان کانال‌های بازاریابی دارد.' },
    { id: 'p7', title: 'مقایسه درگاه‌های پرداخت؛ کدام برای شما بهتر است؟', slug: 'payment-gateways', cat: 'shop', status: 'published', author: 'حسین کاظمی', views: 4890, date: ago(18, 13), h: 210, excerpt: 'کارمزد، تسویه و تجربه پرداخت را کنار هم بگذارید.', body: 'انتخاب درگاه مناسب، مستقیماً بر نرخ تکمیل خرید اثر می‌گذارد.' },
    { id: 'p8', title: 'چک‌لیست راه‌اندازی فروشگاه در یک هفته', slug: 'launch-week', cat: 'shop', status: 'draft', author: 'حسین کاظمی', views: 0, date: ago(0, 9), h: 0, excerpt: 'برنامه روزبه‌روز از دامنه تا اولین سفارش.', body: 'روز اول دامنه و هاست، روز دوم قالب، روز سوم محصولات…' },
  ];
  const users = [
    { id: 'u1', name: 'سارا محمدی', email: 'sara@novinshop.ir', role: 'admin', orders: 0, joined: ago(420), active: true, h: 262 },
    { id: 'u2', name: 'امیر رضایی', email: 'amir@novinshop.ir', role: 'editor', orders: 2, joined: ago(310), active: true, h: 190 },
    { id: 'u3', name: 'نگار کریمی', email: 'negar@novinshop.ir', role: 'editor', orders: 1, joined: ago(200), active: true, h: 320 },
    { id: 'u4', name: 'حسین کاظمی', email: 'hossein.k@gmail.com', role: 'customer', orders: 7, joined: ago(160), active: true, h: 150 },
    { id: 'u5', name: 'مریم احمدی', email: 'maryam.ahmadi@yahoo.com', role: 'customer', orders: 4, joined: ago(120), active: true, h: 30 },
    { id: 'u6', name: 'رضا قاسمی', email: 'reza.ghasemi@gmail.com', role: 'customer', orders: 9, joined: ago(95), active: true, h: 210 },
    { id: 'u7', name: 'الهام نادری', email: 'elham.n@gmail.com', role: 'customer', orders: 2, joined: ago(60), active: true, h: 0 },
    { id: 'u8', name: 'محمد موسوی', email: 'm.mousavi@outlook.com', role: 'customer', orders: 1, joined: ago(34), active: false, h: 285 },
    { id: 'u9', name: 'فاطمه رستمی', email: 'f.rostami@gmail.com', role: 'customer', orders: 5, joined: ago(21), active: true, h: 100 },
    { id: 'u10', name: 'علی شریفی', email: 'ali.sharifi@gmail.com', role: 'customer', orders: 0, joined: ago(6), active: true, h: 45 },
  ];
  const PRODUCTS = [
    { name: 'هدفون بی‌سیم مدل AirPro', price: 1850000, emoji: '🎧', h: 245 },
    { name: 'کیبورد مکانیکال TKL', price: 2400000, emoji: '⌨️', h: 190 },
    { name: 'ماوس گیمینگ سبک‌وزن', price: 980000, emoji: '🖱️', h: 320 },
    { name: 'پایه نگهدارنده لپ‌تاپ آلومینیومی', price: 650000, emoji: '💻', h: 150 },
    { name: 'چراغ مطالعه هوشمند', price: 720000, emoji: '💡', h: 30 },
    { name: 'اسپیکر بلوتوثی ضدآب', price: 1350000, emoji: '🔊', h: 210 },
    { name: 'وب‌کم Full HD', price: 1150000, emoji: '📷', h: 265 },
    { name: 'هاب USB-C هفت‌پورت', price: 890000, emoji: '🔌', h: 0 },
  ];
  const mkOrder = (id, uIdx, items, status, daysBack, hour, paid) => {
    const u = users[uIdx];
    const list = items.map(([pi, qty]) => ({ ...PRODUCTS[pi], qty }));
    const sub = list.reduce((s, it) => s + it.price * it.qty, 0);
    const shipping = sub > 2000000 ? 0 : 45000;
    const discount = id % 3 === 0 ? 60000 : 0;
    return { id, customer: u.name, email: u.email, userIdx: uIdx, h: u.h, items: list, sub, shipping, discount, total: sub + shipping - discount, status, paid, date: ago(daysBack, hour), city: ['تهران', 'اصفهان', 'شیراز', 'مشهد', 'تبریز', 'کرج'][id % 6] };
  };
  const orders = [
    mkOrder(1052, 9, [[0, 1], [7, 1]], 'pending', 0, 11, false),
    mkOrder(1051, 5, [[1, 1]], 'processing', 0, 9, true),
    mkOrder(1050, 4, [[4, 2], [5, 1]], 'processing', 1, 18, true),
    mkOrder(1049, 8, [[2, 1], [3, 1]], 'shipped', 1, 13, true),
    mkOrder(1048, 3, [[6, 1]], 'shipped', 2, 16, true),
    mkOrder(1047, 6, [[0, 1]], 'delivered', 3, 12, true),
    mkOrder(1046, 5, [[5, 1], [7, 2]], 'delivered', 4, 10, true),
    mkOrder(1045, 7, [[3, 1]], 'cancelled', 4, 20, false),
    mkOrder(1044, 8, [[1, 1], [2, 1]], 'delivered', 5, 15, true),
    mkOrder(1043, 4, [[6, 2]], 'delivered', 6, 11, true),
    mkOrder(1042, 3, [[0, 1], [4, 1]], 'delivered', 8, 17, true),
    mkOrder(1041, 6, [[7, 1]], 'cancelled', 9, 14, false),
    mkOrder(1040, 5, [[2, 2], [5, 1]], 'delivered', 11, 12, true),
    mkOrder(1039, 9, [[3, 1], [6, 1]], 'delivered', 12, 19, true),
    mkOrder(1038, 8, [[1, 1]], 'delivered', 14, 10, true),
    mkOrder(1037, 4, [[0, 2]], 'delivered', 16, 13, true),
  ];
  const comments = [
    { id: 'c1', name: 'رضا قاسمی', h: 210, postId: 'p1', text: 'بخش اسکیمای محصول فوق‌العاده بود. بعد از اجرا، نرخ کلیک ما حدود ۲۰٪ بهتر شد. ممنون از تیم نوین‌شاپ!', status: 'pending', date: ago(0, 10) },
    { id: 'c2', name: 'مریم احمدی', h: 30, postId: 'p2', text: 'امکان داره درباره تست A/B دکمه خرید هم یک مقاله جدا بنویسید؟ خیلی کاربردی بود.', status: 'pending', date: ago(0, 8) },
    { id: 'c3', name: 'الهام نادری', h: 0, postId: 'p4', text: 'با اجرای فشرده‌سازی تصاویر، LCP سایت ما از ۴.۱ به ۲.۳ ثانیه رسید. چک‌لیست عالی بود.', status: 'approved', date: ago(1, 15) },
    { id: 'c4', name: 'کاربر مهمان', h: 285, postId: 'p2', text: 'برای دریافت کد تخفیف ویژه به کانال تلگرام ما سر بزنید! بهترین قیمت‌ها!!!', status: 'spam', date: ago(1, 2) },
    { id: 'c5', name: 'فاطمه رستمی', h: 100, postId: 'p3', text: 'طراحی لندینگ نوروزی خیلی تمیز بود. مخصوصاً بخش شمارش معکوس. با چه ابزاری پیاده‌سازی کردید؟', status: 'approved', date: ago(2, 12) },
    { id: 'c6', name: 'محمد موسوی', h: 285, postId: 'p7', text: 'مقایسه کارمزدها به‌روز نیست؛ درگاه یکی از ارائه‌دهنده‌ها امسال تغییر کرده است.', status: 'pending', date: ago(2, 9) },
    { id: 'c7', name: 'حسین کاظمی', h: 150, postId: 'p1', text: 'به‌روزرسانی الگوریتم اخیر گوگل را هم به بخش آخر اضافه کنید تا مقاله کامل‌تر شود.', status: 'approved', date: ago(3, 17) },
    { id: 'c8', name: 'علی شریفی', h: 45, postId: 'p4', text: 'ابزار معرفی‌شده برای اندازه‌گیری INP روی موبایل هم به همین خوبی کار می‌کند؟', status: 'pending', date: ago(3, 11) },
    { id: 'c9', name: 'کاربر مهمان', h: 190, postId: 'p3', text: 'عالی بود، منتظر مقاله بعدی هستیم 🌱', status: 'approved', date: ago(5, 14) },
  ];
  const notifications = [
    { id: 'n1', type: 'cart', title: 'سفارش جدید #۱۰۵۲ ثبت شد', sub: 'علی شریفی · ۲ قلم کالا', date: ago(0, 11), read: false, route: 'orders' },
    { id: 'n2', type: 'msg', title: '۴ دیدگاه در انتظار بررسی', sub: 'آخرین مورد: رضا قاسمی', date: ago(0, 10), read: false, route: 'comments' },
    { id: 'n3', type: 'file', title: 'گزارش نیمه اول سال آماده بررسی است', sub: 'نوشته در انتظار تأیید شما', date: ago(1, 10), read: false, route: 'posts' },
    { id: 'n4', type: 'users', title: 'کاربر جدید عضو شد', sub: 'علی شریفی · ۶ روز پیش', date: ago(1, 9), read: true, route: 'users' },
    { id: 'n5', type: 'zap', title: 'رکورد بازدید روزانه شکسته شد', sub: 'بیش از ۱٬۹۰۰ بازدید در یک روز', date: ago(2, 21), read: true, route: 'analytics' },
  ];
  const activity = [
    { icon: 'cart', c: 'var(--brand-text)', html: 'سفارش <b>#۱۰۵۱</b> به وضعیت «در حال پردازش» رفت', date: ago(0, 9) },
    { icon: 'msg', c: 'var(--brand-text)', html: '<b>رضا قاسمی</b> دیدگاه جدیدی ثبت کرد', date: ago(0, 10) },
    { icon: 'file', c: 'var(--brand-text)', html: '<b>سارا محمدی</b> پیش‌نویس «گزارش نیمه اول» را فرستاد', date: ago(1, 10) },
    { icon: 'users', c: 'var(--brand-text)', html: '<b>فاطمه رستمی</b> پنجمین خرید خود را انجام داد', date: ago(1, 16) },
    { icon: 'zap', c: 'var(--brand-text)', html: 'کمپین «تخفیف آخر هفته» فعال شد', date: ago(2, 8) },
  ];
  return {
    seeded: true, posts, users, orders, comments, notifications, activity,
    settings: { siteName: 'نوین‌شاپ', tagline: 'فروشگاه تجهیزات دیجیتال و لوازم جانبی', currency: 'toman', notifOrder: true, notifComment: true, weekly: false },
  };
};

/* ---------- ذخیره‌سازی ---------- */
const SKIN_NS = document.documentElement.dataset.skin || 'core'; // حافظه‌ی هر دمو مستقل است
const KEYS = { data: 'amaroo.data.v1.' + SKIN_NS, ui: 'amaroo.ui.v1.' + SKIN_NS };
const storage = {
  get(k, fb) { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch (e) { return fb; } },
  // اگر حافظه‌ی مرورگر پر باشد false برمی‌گرداند تا فراخواننده بتواند به کاربر بگوید
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
};
let DB = storage.get(KEYS.data, null);
if (!DB || !DB.seeded || !Array.isArray(DB.posts)) DB = seedData();
const saveDB = () => {
  // toast هنوز تعریف نشده است؛ پیام به اجرای بعدی می‌رود
  if (!storage.set(KEYS.data, DB)) setTimeout(() => toast('حافظه‌ی مرورگر پر است؛ آخرین تغییر ذخیره نشد'), 0);
};
saveDB();

const UI = Object.assign({ theme: document.documentElement.getAttribute('data-theme') || 'light', collapsed: false }, storage.get(KEYS.ui, {}));
const saveUI = () => storage.set(KEYS.ui, UI);

/* ---------- وضعیت هر صفحه ---------- */
const state = {
  route: 'overview',
  ovDays: 30, anDays: 30,
  posts: { q: '', status: 'all', cat: 'all', sort: 'newest', dir: -1, page: 1, per: 6, sel: new Set() },
  orders: { q: '', status: 'all', sort: 'newest', dir: 1, page: 1, per: 8 },
  comments: { q: '', status: 'all' },
  users: { q: '', role: 'all', page: 1, per: 8 },
  metric: 'revenue',
  live: 64,
  liveHist: [],
};
// تاریخچه اولیه نوار بازدید زنده
const nextLive = () => clamp(state.live + Math.round((Math.random() - 0.48) * 13), 38, 132);
for (let i = 0; i < 40; i++) { state.live = nextLive(); state.liveHist.push(state.live); }
const curFactor = () => (DB.settings.currency === 'rial' ? 10 : 1);
const money = (n) => {
  const rial = DB.settings.currency === 'rial';
  return fmtN(rial ? n * 10 : n) + ' ' + (rial ? 'ریال' : 'تومان');
};
const moneyShort = (n) => {
  const rial = DB.settings.currency === 'rial';
  const v = rial ? n * 10 : n;
  const unit = rial ? 'ریال' : 'تومان';
  if (v >= 1e9) return toFa((v / 1e9).toFixed(1).replace(/\.0$/, '').replace('.', '٫')) + ' میلیارد ' + unit;
  if (v >= 1e6) return toFa((v / 1e6).toFixed(1).replace(/\.0$/, '').replace('.', '٫')) + ' میلیون ' + unit;
  return money(n);
};

/* ---------- توست و بازگردانی ---------- */
let toastTimer = null;
const hideToast = () => { clearTimeout(toastTimer); $('toast').classList.remove('show'); };
const toast = (msg, action) => {
  clearTimeout(toastTimer);
  const t = $('toast');
  const life = action ? 6500 : 3200;
  t.replaceChildren(el('span', { class: 'toast-ico', html: svg('info', 15, 3) }), el('span', {}, msg));
  if (action) t.append(el('button', { type: 'button', onclick: () => { hideToast(); action.fn(); } }, action.label));
  t.append(el('i', { class: 'toast-bar', style: '--life:' + life + 'ms', 'aria-hidden': 'true' }));
  t.classList.add('show');
  toastTimer = setTimeout(hideToast, life);
};
const undoToast = (msg, fn) => toast(msg, { label: 'بازگردانی', fn: () => { fn(); } });

/* ---------- رویدادهای اخیر ---------- */
const logActivity = (icon, c, html) => {
  DB.activity.unshift({ icon, c, html, date: new Date().toISOString() });
  DB.activity = DB.activity.slice(0, 8);
  saveDB();
};

/* ---------- کمکی‌های دامنه ---------- */
const catOf = (id) => POST_CATS.find((c) => c.id === id) || POST_CATS[0];
const postOf = (id) => DB.posts.find((p) => p.id === id);
const orderOf = (id) => DB.orders.find((o) => o.id === id);
const userOf = (id) => DB.users.find((u) => u.id === id);
const commentOf = (id) => DB.comments.find((c) => c.id === id);
const initials = (name) => name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('‌');
const sum = (arr, k) => arr.reduce((s, x) => s + x[k], 0);
const periodSlice = (days) => TRAFFIC.slice(-days);
const prevSlice = (days) => TRAFFIC.slice(-days * 2, -days);
const pctChange = (cur, prev) => prev > 0 ? ((cur - prev) / prev) * 100 : 0;
const trendOf = (cur, prev, key) => pctChange(sum(cur, key), sum(prev, key));
const convOf = (arr) => sum(arr, 'orders') / sum(arr, 'visits') * 100;
const fmtPct = (v, digits = 2) => toFa(v.toFixed(digits).replace('.', '٫')) + '٪';

/* =========================================================
   ناوبری و پوسته مشترک
   ========================================================= */

const ROUTES = [
  { id: 'overview', file: 'index.html', label: 'نمای کلی', icon: 'grid', group: 'اصلی', sub: 'خلاصه وضعیت سایت در یک نگاه' },
  { id: 'analytics', file: 'analytics.html', label: 'آمار و تحلیل', icon: 'chart', group: 'اصلی', sub: 'ترافیک، فروش و رفتار کاربران' },
  { id: 'finance', file: 'finance.html', label: 'مالی', icon: 'wallet', group: 'اصلی', sub: 'درآمد، هزینه و تراکنش‌ها' },
  { id: 'orders', file: 'orders.html', label: 'سفارش‌ها', icon: 'cart', group: 'فروشگاه', sub: 'سفارش‌های فروشگاه نوین‌شاپ' },
  { id: 'products', file: 'products.html', label: 'محصولات', icon: 'boxIn', group: 'فروشگاه', sub: 'کالاها و موجودی انبار' },
  { id: 'coupons', file: 'coupons.html', label: 'کوپن‌ها', icon: 'percent', group: 'فروشگاه', sub: 'کدهای تخفیف' },
  { id: 'posts', file: 'posts.html', label: 'نوشته‌ها', icon: 'file', group: 'محتوا', sub: 'مقالات و صفحات سایت' },
  { id: 'calendar', file: 'calendar.html', label: 'تقویم محتوا', icon: 'calendar', group: 'محتوا', sub: 'برنامه انتشار و کمپین‌ها' },
  { id: 'media', file: 'media.html', label: 'گالری رسانه', icon: 'image', group: 'محتوا', sub: 'تصاویر، ویدیو و سندها' },
  { id: 'comments', file: 'comments.html', label: 'دیدگاه‌ها', icon: 'msg', group: 'ارتباط با کاربران', sub: 'نظرات کاربران سایت' },
  { id: 'messages', file: 'messages.html', label: 'پیام‌ها', icon: 'mail', group: 'ارتباط با کاربران', sub: 'گفتگوهای کاربران' },
  { id: 'users', file: 'users.html', label: 'کاربران', icon: 'users', group: 'ارتباط با کاربران', sub: 'اعضا و سطح دسترسی' },
  { id: 'profile', file: 'profile.html', label: 'پروفایل من', icon: 'user', group: 'سیستم', sub: 'آواتار، حساب و امنیت' },
  { id: 'settings', file: 'settings.html', label: 'تنظیمات', icon: 'gear', group: 'سیستم', sub: 'پیکربندی سایت و داشبورد' },
];
const fileOf = (id) => (ROUTES.find((r) => r.id === id) || ROUTES[0]).file;
const navigate = (id) => { location.href = fileOf(id); };

// هر صفحه‌ای رندرر و راه‌انداز خودش را در این دو شیء می‌گذارد
const renderers = {};
const inits = {};
let activeCharts = [];
const trackChart = (c) => activeCharts.push(c);
const destroyCharts = () => { activeCharts.forEach((c) => { try { c.destroy(); } catch (e) {} }); activeCharts = []; };

const cssVar = (name, node = document.documentElement) => getComputedStyle(node).getPropertyValue(name).trim();

/* ---------- پوسته مشترک همه صفحه‌ها ---------- */
const SHELL = `
<a class="skip-link" href="#main">پرش به محتوای اصلی</a>
<aside class="sidebar" id="sidebar" aria-label="ناوبری اصلی">
  <div class="sb-brand">
    <div class="sb-logo" aria-hidden="true">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16l-1.2 4.6a2.4 2.4 0 0 1-2.35 1.9h-8.9a2.4 2.4 0 0 1-2.35-1.9L4 6Z"/><path d="M6 11.2 4.6 19a1.4 1.4 0 0 0 1.4 1.6h11.8a1.4 1.4 0 0 0 1.4-1.6L18 11.2"/><path d="M9 6a3 3 0 0 1 6 0"/></svg>
    </div>
    <div class="sb-brand-txt">
      <b>آذر</b>
      <span>مدیریت سایت نوین‌شاپ</span>
    </div>
    <button type="button" class="sb-collapse" id="collapseBtn" aria-label="جمع کردن منو" title="جمع کردن منو">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6" /></svg>
    </button>
    <button type="button" class="sb-close" id="sidebarClose" aria-label="بستن منو" title="بستن منو">
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
    </button>
  </div>
  <nav class="sb-nav" id="sideNav" aria-label="صفحه‌ها"></nav>
  <div class="sb-foot">
    <div class="sb-store">
      <span class="st-ico" aria-hidden="true">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16l-1.2 4.6a2.4 2.4 0 0 1-2.35 1.9h-8.9a2.4 2.4 0 0 1-2.35-1.9L4 6Z"/><path d="M6 11.2 4.6 19a1.4 1.4 0 0 0 1.4 1.6h11.8a1.4 1.4 0 0 0 1.4-1.6L18 11.2"/><path d="M9 6a3 3 0 0 1 6 0"/></svg>
      </span>
      <span><b>فروشگاه آذر</b><small>azar.com</small></span>
    </div>
    <button type="button" class="sb-logout" data-action="logout">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5" /><path d="M21 12H9" /></svg>
      خروج
    </button>
  </div>
</aside>
<div class="scrim" id="scrim"></div>
<div class="main">
  <header class="topbar">
    <button type="button" class="icon-btn menu-btn" id="menuBtn" aria-label="باز کردن منو" aria-controls="sidebar" aria-expanded="false">
      <i></i><i></i><i></i>
    </button>
    <button type="button" class="search-trigger" id="searchTrigger" aria-label="جستجو و دستورها" aria-keyshortcuts="Control+K">
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      <span>جستجو در سایت، صفحات و وظایف…</span>
      <kbd>/</kbd>
    </button>
    <div class="topbar-spacer"></div>
    <div class="dd-wrap">
      <button type="button" class="icon-btn" id="bellBtn" aria-label="اعلان‌ها">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8" /><path d="M10.3 21a2 2 0 0 0 3.4 0" /></svg>
        <span class="dot-badge" id="bellBadge" hidden></span>
      </button>
      <div class="dd" id="bellDD" hidden></div>
    </div>
    <button type="button" class="icon-btn theme-btn" id="themeBtn" aria-label="تغییر پوسته">
      <span class="moon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" /></svg></span>
      <span class="sun"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg></span>
    </button>
    <div class="dd-wrap">
      <button type="button" class="user-btn" id="userBtn" aria-label="حساب کاربری" aria-haspopup="true" aria-expanded="false">
        <span class="avatar" data-avatar></span>
      </button>
      <div class="dd" id="userDD" hidden></div>
    </div>
  </header>
  <main class="content" id="main" tabindex="-1"></main>
  <footer class="foot-note">آذر · داشبورد مدیریت سایت · ساخته‌شده با HTML، CSS و JavaScript خالص</footer>
</div>
<div class="scrim" id="drawerScrim" style="z-index:70"></div>
<aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-labelledby="drawerTitle">
  <div class="drawer-head">
    <h3 id="drawerTitle">—</h3>
    <button type="button" class="icon-btn" id="drawerClose" aria-label="بستن">
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
    </button>
  </div>
  <div class="drawer-body" id="drawerBody"></div>
  <div class="drawer-foot" id="drawerFoot"></div>
</aside>
<div class="hm-tip" id="hmTip"></div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
`;

// سایدبار، نوار بالا، کشو و توست را می‌سازد و بخش صفحه را داخل ستون اصلی می‌گذارد
function buildShell() {
  const host = document.createElement('div');
  host.innerHTML = SHELL;
  const frag = document.createDocumentFragment();
  while (host.firstChild) frag.append(host.firstChild);
  const content = frag.querySelector('#main');
  $$('body > .page').forEach((section) => content.append(section));
  document.body.prepend(frag);
}

/* ---------- سایدبار ---------- */
const renderNav = () => {
  const pendingCm = DB.comments.filter((c) => c.status === 'pending').length;
  const activeOr = DB.orders.filter((o) => o.status === 'pending' || o.status === 'processing').length;
  const unread = (DB.threads || []).reduce((s, t) => s + (t.unread || 0), 0);
  const nav = $('sideNav');
  if (!nav) return;
  const firstRender = !nav.childElementCount, scroll = nav.scrollTop;
  nav.replaceChildren();
  let lastGroup = '';
  ROUTES.forEach((r) => {
    if (r.group !== lastGroup) { nav.append(el('div', { class: 'sb-group' }, r.group)); lastGroup = r.group; }
    const count = { comments: pendingCm, messages: unread, orders: activeOr }[r.id];
    const badge = count ? el('span', { class: 'sb-badge' + (r.id === 'orders' ? ' soft' : '') }, toFa(count)) : null;
    nav.append(el('a', {
      class: 'sb-item' + (state.route === r.id ? ' active' : ''),
      href: r.file,
      'aria-current': state.route === r.id ? 'page' : false,
      title: r.label,
    },
      state.route === r.id ? el('i', { class: 'sb-pill', 'aria-hidden': 'true' }) : null,
      el('span', { html: svg(r.icon, 20), style: 'display:grid;place-items:center' }),
      el('span', { class: 'sb-label' }, r.label),
      badge));
  });
  // هر صفحه فایل جداست؛ آیتم فعال باید بعد از باز شدن صفحه هم در دید باشد
  const active = nav.querySelector('.active');
  nav.scrollTop = firstRender && active ? active.offsetTop - (nav.clientHeight - active.offsetHeight) / 2 : scroll;
};

// وقتی کشو یا جستجو باز است، صفحه پشت آن نه اسکرول می‌شود و نه فوکوس می‌گیرد
const lockBackground = (on) => {
  document.querySelector('.main').inert = on;
  $('sidebar').inert = on;
  // نوار پایین و دکمه‌های شناور بیرون از .main هستند؛ در موبایل نباید پشت کشو فوکوس بگیرند
  $$('.tabbar, .fab-stack').forEach((n) => { n.inert = on; });
  document.body.classList.toggle('locked', on);
};

/* ---------- ورود متحرک صفحه ---------- */
const revealPage = (pg) => {
  if (!pg) return;
  pg.classList.add('enter');
  setTimeout(() => pg.classList.remove('enter'), 1600);
  if (reduced()) return;
  let order = 0;
  const play = (node, delay) => {
    node.classList.remove('reveal-wait');
    node.animate(
      [{ opacity: 0, transform: 'translateY(36px) scale(.97)' }, { opacity: 1, transform: 'none' }],
      { duration: 800, delay, easing: EASE, fill: 'backwards' });
  };
  // بخش‌های پایین‌تر تا رسیدن کاربر پنهان می‌مانند و هنگام اسکرول وارد می‌شوند
  $$('.hero, .page-head, .sec-head, .toolbar, .att-list > *, .drop, .card:not(.cm-card):not(.pcard):not(.mcard):not(.ticket)', pg).forEach((node) => {
    if (node.getBoundingClientRect().top < window.innerHeight) play(node, Math.min(order++ * 65, 700));
    else { node.classList.add('reveal-wait'); onView(node, () => play(node, 0), 0.08); }
  });
};

// در تنظیمات، فرم دوباره ساخته نمی‌شود تا نوشته‌های ذخیره‌نشده از بین نرود
const refreshPage = () => {
  if (state.route !== 'settings') { destroyCharts(); if (renderers[state.route]) renderers[state.route](); }
  renderNav();
};

/* ---------- تم‌های رنگی قالب ---------- */
const ACCENTS = [
  { id: 'gold', label: 'طلایی', mode: 'dark', d1: '#e2b15e', d2: '#d99b33' },
  { id: 'teal', label: 'فیروزه‌ای', mode: 'light', d1: '#0e9aa0', d2: '#0b7f83' },
  { id: 'orange', label: 'نارنجی', mode: 'dark', d1: '#ff6a00', d2: '#ea580c' },
  { id: 'green', label: 'سبز', mode: 'light', d1: '#4ade80', d2: '#15803d' },
  { id: 'rose', label: 'سرخ', mode: 'dark', d1: '#fb7185', d2: '#be123c' },
  { id: 'purple', label: 'بنفش', mode: 'dark', d1: '#a78bfa', d2: '#6d28d9' },
];
const currentAccent = () => ACCENTS.find((a) => a.id === UI.accent) || ACCENTS.find((a) => a.id === document.documentElement.getAttribute('data-accent')) || ACCENTS[0];

// دکمه‌های انتخاب رنگ و پوسته (در تنظیمات و پنل سفارشی‌سازی) با هم به‌روز می‌شوند
const markChoices = () => {
  $$('[data-thm]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.thm === UI.theme)));
  $$('[data-accent-btn]').forEach((b) => b.classList.toggle('sel', b.dataset.accentBtn === currentAccent().id));
  // رنگ نوار مرورگر موبایل با تم انتخابی یکی می‌شود
  $$('meta[name="theme-color"]').forEach((m) => { m.content = cssVar('--bg'); });
};

// رنگ یا پوسته تازه به‌شکل موج دایره‌ای از محل کلیک باز می‌شود
const circleReveal = (node, change) => {
  if (!document.startViewTransition || reduced() || !node) { change(); return; }
  const r = node.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const root = document.documentElement;
  root.classList.add('vt-off'); // تا سایدبار و نوار بالا هم داخل همین موج باشند
  const vt = document.startViewTransition(change);
  vt.ready.then(() => root.animate(
    { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + R + 'px at ' + x + 'px ' + y + 'px)'] },
    { duration: 700, easing: 'cubic-bezier(.4, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  vt.finished.finally(() => root.classList.remove('vt-off'));
};

// اعمال تم رنگی؛ هر تم پوسته روشن/تیره پیشنهادی خودش را هم دارد
const applyAccent = (id) => {
  const a = ACCENTS.find((x) => x.id === id) || ACCENTS[0];
  UI.accent = a.id; UI.theme = a.mode; saveUI();
  document.documentElement.setAttribute('data-accent', a.id);
  document.documentElement.setAttribute('data-theme', a.mode);
  markChoices();
  refreshPage();
};
const switchAccent = (id, node) => { if (id !== UI.accent) circleReveal(node, () => applyAccent(id)); };

/* ---------- پوسته (روشن/تیره) ---------- */
const applyTheme = (t) => {
  UI.theme = t; saveUI();
  document.documentElement.setAttribute('data-theme', t);
  markChoices();
  refreshPage();
};
const switchTheme = (t, node) => { if (t !== UI.theme) circleReveal(node, () => applyTheme(t)); };

/* ---------- اعلان‌ها ---------- */
const NOTIF_TONE = { cart: 'var(--brand-text)', msg: 'var(--brand-text)', file: 'var(--brand-text)', users: 'var(--brand-text)', zap: 'var(--brand-text)' };
const renderBell = () => {
  const badge = $('bellBadge');
  if (!badge) return;
  const unread = DB.notifications.filter((n) => !n.read).length;
  badge.hidden = unread === 0;
  badge.textContent = toFa(unread);
  const dd = $('bellDD');
  dd.replaceChildren(
    el('div', { class: 'dd-head' },
      el('span', {}, 'اعلان‌ها'),
      el('button', { type: 'button', class: 'btn btn-soft btn-sm', onclick: () => { DB.notifications.forEach((n) => n.read = true); saveDB(); renderBell(); } }, 'خواندن همه')
    ),
    el('div', { class: 'dd-list' },
      DB.notifications.length ? DB.notifications.map((n) =>
        el('button', {
          type: 'button', class: 'dd-item' + (n.read ? '' : ' unread'),
          onclick: () => { n.read = true; saveDB(); renderBell(); toggleDD('bellDD', false); navigate(n.route); },
        },
          el('span', { class: 'dd-ico', style: 'color:' + NOTIF_TONE[n.type] + ';background:color-mix(in srgb,' + NOTIF_TONE[n.type] + ' 14%, transparent)', html: svg(n.type, 17) }),
          el('span', { style: 'min-width:0;flex:1' },
            el('b', {}, n.title), el('small', {}, n.sub + ' · ' + timeAgo(n.date)))
        )
      ) : el('div', { class: 'dd-empty' }, 'اعلان جدیدی ندارید')
    )
  );
};
const toggleDD = (id, force) => {
  const dd = $(id);
  if (!dd) return;
  dd.hidden = !(force !== undefined ? force : dd.hidden);
};

// برجسته کردن ردیفی که از جستجو به آن رسیده‌ایم (خود جستجو در js/fx.js است)
const flashEl = (elm) => { if (!elm) return; elm.classList.add('flash'); elm.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(() => elm.classList.remove('flash'), 1700); };

/* ---------- منوی موبایل (کشوی کنار با دکمه همبرگری) ---------- */
const setMobileNav = (open) => {
  if ($('sidebar').classList.contains('open') === open) return;
  $('sidebar').classList.toggle('open', open);
  $('scrim').classList.toggle('show', open);
  document.querySelector('.main').inert = open;
  document.body.classList.toggle('locked', open);
  document.body.classList.toggle('nav-open', open);
  $('menuBtn').setAttribute('aria-expanded', String(open));
  if (open) setTimeout(() => $('sidebarClose').focus({ preventScroll: true }), 320);
  else $('menuBtn').focus({ preventScroll: true });
};
const closeMobileNav = () => setMobileNav(false);

/* ---------- اتصال رویدادهای پوسته ---------- */
function initChrome() {
  $('menuBtn').addEventListener('click', () => setMobileNav(!$('sidebar').classList.contains('open')));
  $('sidebarClose').addEventListener('click', closeMobileNav);
  $('scrim').addEventListener('click', closeMobileNav);
  // اگر پنجره بزرگ شد، حالت کشوی موبایل بسته شود
  addEventListener('resize', () => { if (innerWidth > 1024) closeMobileNav(); });
  $('collapseBtn').addEventListener('click', () => {
    UI.collapsed = !UI.collapsed;
    document.documentElement.classList.toggle('sb-collapsed', UI.collapsed);
    saveUI();
  });
  $('drawerScrim').addEventListener('click', () => { if (typeof closeDrawer === 'function') closeDrawer(); });
  $('drawerClose').addEventListener('click', () => { if (typeof closeDrawer === 'function') closeDrawer(); });
  document.querySelector('[data-action="logout"]').addEventListener('click', () => toast('این یک قالب نمایشی است و خروج غیرفعال است'));

  $('themeBtn').addEventListener('click', (e) => switchTheme(UI.theme === 'dark' ? 'light' : 'dark', e.currentTarget));
  $$('#themeSeg [data-thm]').forEach((b) => b.addEventListener('click', () => switchTheme(b.dataset.thm, b)));

  $('bellBtn').addEventListener('click', (e) => { e.stopPropagation(); renderBell(); $('userDD').hidden = true; toggleDD('bellDD'); });
  document.addEventListener('mousedown', (e) => {
    if (!$('bellDD').hidden && !e.target.closest('#bellDD') && !e.target.closest('#bellBtn')) toggleDD('bellDD', false);
  });
}

// نام سایت در سایدبار و نوار بالا
const applySiteName = () => {
  const brand = document.querySelector('.sb-brand-txt span');
  if (brand) brand.textContent = 'مدیریت سایت ' + DB.settings.siteName;
  // عنوان نوار بالا دیگر استفاده نمی‌شود؛ نام در بخش هدر صفحه نمایش داده می‌شود
};

/* ---------- راه‌اندازی پوسته ---------- */
buildShell();
initChrome();
markChoices();
