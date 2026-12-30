'use strict';

/* =========================================================
   آمارو — رویدادهای اخیر صفحه اصلی (فقط در index.html)
   ========================================================= */

/* ---------- رویدادهای اخیر ---------- */
const renderActivityFeed = () => {
  const holder = $('activityFeed');
  if (!holder) return;
  holder.replaceChildren(...DB.activity.slice(0, 6).map((a) =>
    el('div', { class: 'feed-item', style: '--fc:var(--brand)' },
      el('span', { class: 'feed-ico', html: svg(a.icon, 16) }),
      el('div', {}, el('p', { html: a.html }), el('small', {}, timeAgo(a.date))))
  ));
};

/* ---------- ساخت بخش‌های مستقل از بازه زمانی ---------- */
function renderHome() {
  renderActivityFeed();
}
