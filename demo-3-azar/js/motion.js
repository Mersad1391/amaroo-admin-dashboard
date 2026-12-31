'use strict';

/* =========================================================
   آذر — لایه حرکت (روی همه صفحه‌ها)
   دکمه‌های مغناطیسی، منوی حساب کاربری، انیمیشن ورود منو و پارالاکس سرتیتر
   همه چیز با «انیمیشن: خاموش» یا تنظیم کاهش حرکت سیستم خاموش می‌شود
   ========================================================= */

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
  const head = document.querySelector('.pf-hero');
  if (!head || reduced()) return;
  addEventListener('scroll', () => {
    if (scrollY < 700) head.style.setProperty('--sy', (scrollY * .18).toFixed(1) + 'px');
  }, { passive: true });
};

function initMotion() {
  magnetic();
  initUserMenu();
  animateNav();
  parallax();
}
