'use strict';

/* =========================================================
   سپیدار — لایه حرکت (روی همه صفحه‌ها)
   صفحه خوش‌آمد، ذره‌های متحرک، هاله دنبال‌کننده نشانگر، دکمه‌های مغناطیسی،
   تایپ متن، منوی حساب کاربری و انیمیشن ورود منو
   همه چیز با «انیمیشن: خاموش» یا تنظیم کاهش حرکت سیستم خاموش می‌شود
   ========================================================= */

/* ---------- صفحه خوش‌آمد (فقط اولین بازدید هر نشست) ---------- */
const splash = () => {
  let seen = true;
  try { var sk = 'amaroo.splash.' + (document.documentElement.dataset.skin || 'core'); seen = sessionStorage.getItem(sk) === '1'; sessionStorage.setItem(sk, '1'); } catch (e) {}
  if (seen || reduced()) return;
  const node = el('div', { class: 'splash', 'aria-hidden': 'true' },
    el('div', { class: 'sp-logo', html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path class="sp-line" d="M4 17l5-6 4 3.5L19 7"/><path class="sp-line b" d="M15 7h4v4"/></svg>' }),
    el('b', {}, 'سپیدار'), el('span', { class: 'sp-bar' }, el('i')));
  document.body.append(node);
  setTimeout(() => node.classList.add('out'), 1000);
  setTimeout(() => node.remove(), 1700);
};

/* ---------- ذره‌های متحرک و خط‌های اتصال در هیرو ---------- */
const particles = (host) => {
  if (!host || reduced()) return;
  const cv = el('canvas', { class: 'particles', 'aria-hidden': 'true' });
  host.prepend(cv);
  const ctx = cv.getContext('2d');
  let w = 0, h = 0, dots = [], mouse = null, raf = 0, visible = true;
  const resize = () => {
    w = host.clientWidth; h = host.clientHeight;
    const dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(70, Math.round(w * h / 13000));
    dots = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.8 + .6 }));
  };
  new ResizeObserver(resize).observe(host);
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(tick); }).observe(host);
  host.addEventListener('pointermove', (e) => { const r = host.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
  host.addEventListener('pointerleave', () => { mouse = null; });
  const tick = () => {
    raf = 0;
    if (!visible || document.hidden) return;
    const color = cssVar('--brand', host) || '#2fd0cf';
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = color; ctx.strokeStyle = color;
    dots.forEach((d, i) => {
      d.x += d.vx; d.y += d.vy;
      if (d.x < 0 || d.x > w) d.vx *= -1;
      if (d.y < 0 || d.y > h) d.vy *= -1;
      ctx.globalAlpha = .6;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
      for (let j = i + 1; j < dots.length; j++) {
        const o = dots[j], dist = Math.hypot(d.x - o.x, d.y - o.y);
        if (dist < 100) { ctx.globalAlpha = (1 - dist / 100) * .28; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(o.x, o.y); ctx.stroke(); }
      }
      if (mouse) {
        const dist = Math.hypot(d.x - mouse.x, d.y - mouse.y);
        if (dist < 150) { ctx.globalAlpha = (1 - dist / 150) * .8; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      }
    });
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(tick);
  };
  resize();
  raf = requestAnimationFrame(tick);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf) raf = requestAnimationFrame(tick); });
};

/* ---------- هاله‌ای که نرم دنبال نشانگر می‌آید ---------- */
const cursorGlow = () => {
  if (reduced() || !matchMedia('(pointer: fine)').matches) return;
  const glow = el('div', { class: 'cursor-glow', 'aria-hidden': 'true' });
  document.body.append(glow);
  let x = -500, y = -500, tx = x, ty = y, running = false;
  const move = () => {
    x += (tx - x) * .12; y += (ty - y) * .12;
    glow.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    if (Math.abs(tx - x) + Math.abs(ty - y) > .5) requestAnimationFrame(move);
    else running = false;
  };
  addEventListener('pointermove', (e) => {
    tx = e.clientX; ty = e.clientY;
    if (!running) { running = true; requestAnimationFrame(move); }
  }, { passive: true });
};

/* ---------- دکمه‌های اصلی کمی به سمت نشانگر کشیده می‌شوند ---------- */
const magnetic = () => {
  if (!matchMedia('(pointer: fine)').matches) return;
  document.addEventListener('pointermove', (e) => {
    const btn = e.target.closest && e.target.closest('.btn-primary, .fab, .av-pick');
    if (!btn || reduced()) return;
    const r = btn.getBoundingClientRect();
    const pull = (v) => clamp(v * .2, -6, 6).toFixed(1) + 'px';
    btn.style.translate = pull(e.clientX - r.left - r.width / 2) + ' ' + pull(e.clientY - r.top - r.height / 2);
  }, { passive: true });
  document.addEventListener('pointerout', (e) => {
    const btn = e.target.closest && e.target.closest('.btn-primary, .fab, .av-pick');
    if (btn && !btn.contains(e.relatedTarget)) btn.style.translate = '';
  });
};

/* ---------- تایپ متن زیر خوش‌آمد ---------- */
const typeLines = (node, lines) => {
  if (!node) return;
  if (reduced()) { node.textContent = lines[0]; return; }
  let line = 0, i = 0, dir = 1;
  node.classList.add('typed');
  const step = () => {
    if (!node.isConnected) return;
    i += dir;
    node.textContent = lines[line].slice(0, i);
    let wait = dir > 0 ? 55 : 24;
    if (dir > 0 && i >= lines[line].length) { dir = -1; wait = 2400; }
    else if (dir < 0 && i <= 0) { dir = 1; line = (line + 1) % lines.length; wait = 350; }
    setTimeout(step, wait);
  };
  step();
};

/* ---------- منوی حساب کاربری در هدر ---------- */
const initUserMenu = () => {
  const btn = $('userBtn'), dd = $('userDD');
  const link = (icon, text, props) => el(props.href ? 'a' : 'button', Object.assign({ class: 'dd-item', type: props.href ? false : 'button' }, props),
    el('span', { class: 'dd-ico', style: 'color:var(--brand);background:var(--brand-soft)', html: svg(icon, 17) }),
    el('b', {}, text));
  const render = () => {
    const p = profile();
    dd.replaceChildren(
      el('div', { class: 'um-head' }, el('span', { class: 'avatar um-av', 'data-avatar': 'true', html: avatarHTML(p) }),
        el('div', {}, el('b', {}, p.name), el('small', {}, p.email))),
      link('users', 'پروفایل من', { href: 'profile.html' }),
      link('palette', 'سفارشی‌سازی ظاهر', { onclick: () => { dd.hidden = true; openCustomizer(); } }),
      link('moon', UI.theme === 'dark' ? 'پوسته روشن' : 'پوسته تیره', { onclick: () => { dd.hidden = true; switchTheme(UI.theme === 'dark' ? 'light' : 'dark', btn); } }),
      link('gear', 'تنظیمات سایت', { href: 'settings.html' }),
      link('undo', 'خروج از حساب (نمایشی)', { onclick: () => { dd.hidden = true; toast('این یک قالب نمایشی است و خروج غیرفعال است'); } }));
  };
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    render();
    dd.hidden = !dd.hidden;
    btn.setAttribute('aria-expanded', String(!dd.hidden));
    toggleDD('bellDD', false);
  });
  document.addEventListener('mousedown', (e) => {
    if (!dd.hidden && !e.target.closest('#userDD') && !e.target.closest('#userBtn')) { dd.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { dd.hidden = true; btn.setAttribute('aria-expanded', 'false'); } });
};

/* ---------- ورود پله‌ای آیتم‌های منو ---------- */
const animateNav = () => {
  if (reduced()) return;
  let seen = false;
  try { seen = sessionStorage.getItem('amaroo.nav') === '1'; sessionStorage.setItem('amaroo.nav', '1'); } catch (e) {}
  const play = () => $$('#sideNav > *').forEach((n, i) => n.animate(
    [{ opacity: 0, transform: 'translateX(28px)' }, { opacity: 1, transform: 'none' }],
    { duration: 500, delay: i * 28, easing: EASE, fill: 'backwards' }));
  if (!seen) play();
  $('menuBtn').addEventListener('click', () => { if ($('sidebar').classList.contains('open')) play(); });
};

/* ---------- مقدار اسکرول برای پارالاکس سرتیتر ---------- */
const parallax = () => {
  const head = document.querySelector('.hero, .pf-hero');
  if (!head || reduced()) return;
  addEventListener('scroll', () => {
    if (scrollY < 700) head.style.setProperty('--sy', (scrollY * .18).toFixed(1) + 'px');
  }, { passive: true });
};

function initMotion() {
  splash();
  cursorGlow();
  magnetic();
  initUserMenu();
  animateNav();
  parallax();
  particles(document.querySelector('.hero'));
  particles(document.querySelector('.pf-hero'));
  typeLines($('heroType'), ['امروز سایت شما این‌طور پیش می‌رود', 'فروش، بازدید و سفارش‌ها در یک نگاه']
    .concat(matchMedia('(pointer: fine)').matches ? ['با Ctrl + K هر جا بخواهید بروید'] : []));
}
