'use strict';

/* =========================================================
   بنفشه — آواتارهای تصویری (SVG دست‌ساز) و پروفایل کاربر جاری
   بدون هیچ فایل تصویری؛ همه چهره‌ها با کد کشیده می‌شوند
   ========================================================= */

const AVATARS = [
  { id: 'sara', label: 'سارا', hair: 'long', cloth: '#f26a3d', bg: ['#fde68a', '#fb923c'], hairColor: '#3b2416', skin: '#f6c7a3' },
  { id: 'nima', label: 'نیما', hair: 'short', cloth: '#1d4ed8', bg: ['#bae6fd', '#38bdf8'], hairColor: '#1f1712', skin: '#eab48f' },
  { id: 'mina', label: 'مینا', hair: 'bun', cloth: '#0f766e', bg: ['#ddd6fe', '#a78bfa'], hairColor: '#4a2a1a', skin: '#f3c2a0' },
  { id: 'kian', label: 'کیان', hair: 'spike', cloth: '#be123c', bg: ['#bbf7d0', '#34d399'], hairColor: '#2b1b12', skin: '#dfa079', beard: true },
  { id: 'yalda', label: 'یلدا', hair: 'hijab', cloth: '#7c3aed', bg: ['#fecdd3', '#fb7185'], hairColor: '#5b21b6', skin: '#f6cbaa' },
  { id: 'arash', label: 'آرش', hair: 'short', cloth: '#111827', bg: ['#fef3c7', '#fbbf24'], hairColor: '#6b4423', skin: '#f2c4a0', glasses: true },
  { id: 'negar', label: 'نگار', hair: 'bob', cloth: '#db2777', bg: ['#cffafe', '#22d3ee'], hairColor: '#201a2b', skin: '#eebc98', glasses: true },
  { id: 'omid', label: 'امید', hair: 'bald', cloth: '#15803d', bg: ['#e0e7ff', '#818cf8'], hairColor: '#3a281c', skin: '#d99a73', beard: true },
  { id: 'robo', label: 'ربات', robot: true, cloth: '#334155', bg: ['#99f6e4', '#2dd4bf'] },
];

let avatarSeq = 0;
const avatarSVG = (id) => {
  const a = AVATARS.find((x) => x.id === id) || AVATARS[0];
  const k = 'av' + (++avatarSeq);
  const head = '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<defs><linearGradient id="' + k + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + a.bg[0] + '"/><stop offset="1" stop-color="' + a.bg[1] + '"/></linearGradient>' +
    '<clipPath id="' + k + 'c"><rect width="64" height="64"/></clipPath></defs>' +
    '<g clip-path="url(#' + k + 'c)"><rect width="64" height="64" fill="url(#' + k + ')"/>';
  const tail = '</g></svg>';

  if (a.robot) {
    return head +
      '<path d="M13 64c2-11 9-16 19-16s17 5 19 16z" fill="' + a.cloth + '"/>' +
      '<rect x="30" y="7" width="4" height="9" rx="2" fill="' + a.cloth + '"/><circle class="av-blink" cx="32" cy="7" r="4" fill="#fbbf24"/>' +
      '<rect x="14" y="15" width="36" height="31" rx="12" fill="#f8fafc"/><rect x="19" y="22" width="26" height="14" rx="7" fill="#0f172a"/>' +
      '<g class="av-eyes"><circle cx="26" cy="29" r="3" fill="#2dd4bf"/><circle cx="38" cy="29" r="3" fill="#2dd4bf"/></g>' +
      '<path d="M26 41h12" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>' + tail;
  }

  const hair = a.hairColor;
  const back = {
    long: '<path d="M14 30C14 15 22 9 32 9s18 6 18 21v24c-5 3-9 3-10 0H24c-1 3-5 3-10 0z" fill="' + hair + '"/>',
    bob: '<path d="M15 29C15 15 23 10 32 10s17 5 17 19v15c-4 2-8 2-9-1H24c-1 3-5 3-9 1z" fill="' + hair + '"/>',
    bun: '<circle cx="32" cy="10" r="7" fill="' + hair + '"/>',
    hijab: '<path d="M11 58C13 46 14 40 14 29 14 16 22 8 32 8s18 8 18 21c0 11 1 17 3 29z" fill="' + hair + '"/>',
  }[a.hair] || '';
  const front = {
    long: '<path d="M20 26c1-8 6-12 12-12 7 0 11 4 12 12-7-1-13-4-16-8-2 4-5 7-8 8z" fill="' + hair + '"/>',
    bob: '<path d="M20 25c0-8 5-11 12-11s12 3 12 11c-8 0-16-1-20-6-1 3-2 5-4 6z" fill="' + hair + '"/>',
    bun: '<path d="M19 27c0-10 6-14 13-14s13 4 13 14c-3-4-6-6-8-7-5 3-12 5-18 7z" fill="' + hair + '"/>',
    short: '<path d="M19 27c-1-11 6-15 13-15 8 0 14 4 13 15-2-4-3-6-4-8-6 2-14 2-18 0-2 2-3 5-4 8z" fill="' + hair + '"/>',
    spike: '<path d="M19 27l-1-11 7 3 2-9 6 7 6-7 1 9 7-3-2 11c-3-6-6-7-13-7s-10 1-13 7z" fill="' + hair + '"/>',
    bald: '<path d="M20 24c2-5 6-7 12-7s10 2 12 7" fill="none" stroke="' + hair + '" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>',
    hijab: '<path d="M19 30c0-10 6-15 13-15s13 5 13 15c-2-6-7-10-13-10s-11 4-13 10z" fill="#ffffff" opacity=".25"/>',
  }[a.hair] || '';

  return head + back +
    '<path d="M10 64c2-12 11-17 22-17s20 5 22 17z" fill="' + a.cloth + '"/>' +
    '<rect x="27" y="39" width="10" height="11" rx="5" fill="' + a.skin + '"/>' +
    '<ellipse cx="32" cy="29" rx="13" ry="15" fill="' + a.skin + '"/>' +
    front +
    '<g class="av-eyes"><circle cx="27" cy="30" r="1.9" fill="#1f2937"/><circle cx="37" cy="30" r="1.9" fill="#1f2937"/></g>' +
    '<path d="M24.5 26.5q2.500-1.6 5 0M34.500 26.500q2.500-1.6 5 0" stroke="' + hair + '" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".8"/>' +
    (a.beard ? '<path d="M21 33c0 9 5 12 11 12s11-3 11-12c-2 4-4 4-6 3-2-2-3-1-5-1s-3-1-5 1c-2 1-4 1-6-3z" fill="' + hair + '" opacity=".92"/>' : '') +
    '<path d="M27.500 36.500q4.500 4 9 0" stroke="' + (a.beard ? '#fff' : '#b4453b') + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
    '<circle cx="23" cy="34.500" r="2.400" fill="#f87171" opacity=".3"/><circle cx="41" cy="34.500" r="2.400" fill="#f87171" opacity=".3"/>' +
    (a.glasses ? '<g stroke="#1f2937" stroke-width="1.4" fill="none"><rect x="22.500" y="26.500" width="8.500" height="7.500" rx="3"/><rect x="33" y="26.500" width="8.500" height="7.500" rx="3"/><path d="M31 29.500h2"/></g>' : '') +
    tail;
};

P.upload = '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>';
P.camera = '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13.500" r="3.600"/>';
P.rotate = '<path d="M21 12a9 9 0 1 1-3-6.700"/><path d="M21 4v5h-5"/>';

// فقط عکسی پذیرفته می‌شود که خود پنجره برش ساخته باشد
const photoOf = (p) => (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p.photo || '') ? p.photo : '');
const avatarHTML = (p) => (p.avatar === 'photo' && photoOf(p) ? '<img src="' + photoOf(p) + '" alt="" />' : avatarSVG(p.avatar));

/* ---------- آپلود عکس شخصی و پنجره برش ---------- */
const openCropper = (file, onSave) => {
  if (!file) return;
  if (file.type && !file.type.startsWith('image/')) { toast('لطفاً یک فایل تصویری انتخاب کنید'); return; }
  if (file.size > 20 * 1024 * 1024) { toast('حجم عکس باید کمتر از ۲۰ مگابایت باشد'); return; }
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onerror = () => { URL.revokeObjectURL(url); toast('این عکس باز نشد؛ فرمت JPG، PNG یا WebP را امتحان کنید'); };
  img.onload = () => {
    URL.revokeObjectURL(url);
    if (img.naturalWidth && img.naturalHeight) showCropper(img, onSave);
    else toast('ابعاد این عکس خوانده نشد؛ یک عکس دیگر انتخاب کنید');
  };
  img.src = url;
};

const showCropper = (img, onSave) => {
  const S = 320, w = img.naturalWidth, h = img.naturalHeight;
  const base = S / Math.min(w, h); // در بزرگ‌نمایی ۱، عکس دقیقاً کادر را پر می‌کند
  const view = { zoom: 1, x: 0, y: 0, rot: 0 };
  const dpr = Math.min(2, devicePixelRatio || 1);
  const cv = el('canvas', {
    width: S * dpr, height: S * dpr, tabindex: '0', role: 'img',
    'aria-label': 'پیش‌نمایش برش عکس؛ با کلیدهای جهت‌نما جابه‌جا کنید',
  });

  const paint = (ctx, size) => {
    const k = size / S;
    ctx.save();
    ctx.fillStyle = '#ffffff'; // پس‌زمینه عکس‌های شفاف
    ctx.fillRect(0, 0, size, size);
    ctx.imageSmoothingQuality = 'high';
    ctx.translate(size / 2 + view.x * k, size / 2 + view.y * k);
    ctx.rotate(view.rot * Math.PI / 180);
    ctx.scale(base * view.zoom * k, base * view.zoom * k);
    ctx.drawImage(img, -w / 2, -h / 2);
    ctx.restore();
  };
  // عکس هیچ‌وقت از لبه کادر جدا نمی‌شود
  const update = () => {
    const side = view.rot % 180 !== 0;
    const maxX = Math.max(0, ((side ? h : w) * base * view.zoom - S) / 2);
    const maxY = Math.max(0, ((side ? w : h) * base * view.zoom - S) / 2);
    view.x = clamp(view.x, -maxX, maxX);
    view.y = clamp(view.y, -maxY, maxY);
    paint(cv.getContext('2d'), cv.width);
  };
  const range = el('input', { type: 'range', min: '1', max: '4', step: '0.01', value: '1', 'aria-label': 'بزرگ‌نمایی' });
  const setZoom = (z) => {
    const next = clamp(z, 1, 4), ratio = next / view.zoom;
    view.zoom = next; view.x *= ratio; view.y *= ratio;
    range.value = String(next);
    update();
  };
  range.addEventListener('input', () => setZoom(+range.value));

  // کشیدن با ماوس یا یک انگشت، بزرگ‌نمایی با دو انگشت یا چرخ ماوس
  const points = new Map();
  const spread = () => { const [a, b] = [...points.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  cv.addEventListener('pointerdown', (e) => {
    cv.setPointerCapture(e.pointerId);
    points.set(e.pointerId, { x: e.clientX, y: e.clientY });
  });
  cv.addEventListener('pointermove', (e) => {
    const from = points.get(e.pointerId);
    if (!from) return;
    const before = points.size === 2 ? spread() : 0;
    points.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (points.size === 2) { if (before) setZoom(view.zoom * spread() / before); return; }
    const k = S / cv.clientWidth;
    view.x += (e.clientX - from.x) * k;
    view.y += (e.clientY - from.y) * k;
    update();
  });
  ['pointerup', 'pointercancel'].forEach((t) => cv.addEventListener(t, (e) => points.delete(e.pointerId)));
  cv.addEventListener('wheel', (e) => { e.preventDefault(); setZoom(view.zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08)); }, { passive: false });
  cv.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
    if (!step) return;
    e.preventDefault();
    view.x += step[0]; view.y += step[1];
    update();
  });

  const save = () => {
    const out = el('canvas', { width: S, height: S });
    paint(out.getContext('2d'), S);
    closeDrawer();
    onSave(out.toDataURL('image/jpeg', .88));
  };
  openDrawer('تنظیم عکس پروفایل', [
    el('div', { class: 'crop' }, cv),
    el('p', { class: 'hint crop-hint' }, 'عکس را بکشید تا چهره وسط دایره قرار بگیرد'),
    el('div', { class: 'field' }, labelFor(range, 'بزرگ‌نمایی'), range),
    el('button', {
      type: 'button', class: 'btn btn-ghost btn-sm', html: svg('rotate', 15) + '<span>چرخش ۹۰ درجه</span>',
      onclick: () => { view.rot = (view.rot + 90) % 360; [view.x, view.y] = [-view.y, view.x]; update(); },
    }),
  ], [
    el('button', { type: 'button', class: 'btn btn-ghost', onclick: closeDrawer }, 'انصراف'),
    el('button', { type: 'button', class: 'btn btn-primary', onclick: save, html: svg('check', 16) + '<span>ذخیره عکس</span>' }),
  ]);
  update();
};

/* ---------- پروفایل کاربر جاری ---------- */
const PROFILE_DEFAULT = {
  name: 'سارا محمدی', role: 'مدیر کل سایت', email: 'sara@novinshop.ir', phone: '۰۹۱۲۱۲۳۴۵۶۷',
  bio: 'مدیر فروشگاه نوین‌شاپ؛ عاشق داده و طراحی خوب', avatar: 'sara', twoFactor: true,
};
const profile = () => Object.assign({}, PROFILE_DEFAULT, DB.profile || {});
const firstName = () => profile().name.trim().split(/\s+/)[0] || profile().name;

// همه آواتارهای صفحه (هدر، سایدبار، پروفایل) و نام کاربر را به‌روز می‌کند
const paintProfile = () => {
  const p = profile();
  $$('[data-avatar]').forEach((node) => { node.innerHTML = avatarHTML(p); node.title = p.name; });
  $$('[data-me-name]').forEach((node) => { node.textContent = p.name; });
  $$('[data-me-role]').forEach((node) => { node.textContent = p.role; });
};

const saveProfile = (changes) => {
  const oldName = profile().name;
  const p = DB.profile = Object.assign(profile(), changes);
  // نام و ایمیل تازه در نوشته‌ها و فهرست کاربران هم اعمال می‌شود
  if (p.name !== oldName) DB.posts.forEach((post) => { if (post.author === oldName) post.author = p.name; });
  const me = DB.users.find((u) => u.id === 'u1');
  if (me) Object.assign(me, { name: p.name, email: p.email });
  saveDB();
  paintProfile();
};
