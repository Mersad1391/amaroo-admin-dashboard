'use strict';

/* =========================================================
   آمارو — بخش‌های تکمیلی صفحه اصلی (فقط در index.html)
   محصولات پرفروش، پربازدیدترین نوشته‌ها و رویدادهای اخیر
   ========================================================= */

const soldOrders = () => DB.orders.filter((o) => o.status !== 'cancelled');

/* ---------- پرفروش‌ترین محصولات ---------- */
const renderProducts = () => {
  const map = {};
  soldOrders().forEach((o) => o.items.forEach((it) => {
    const p = map[it.name] || (map[it.name] = { name: it.name, qty: 0, total: 0 });
    p.qty += it.qty; p.total += it.qty * it.price;
  }));
  const list = Object.values(map).sort((a, b) => b.total - a.total).slice(0, 5);
  const holder = $('topProducts');
  if (!holder) return;
  holder.replaceChildren(...list.map((p, i) => el('div', { class: 'rank' },
    el('span', { class: 'rank-n num' }, toFa(i + 1)),
    el('div', { class: 'txt', style: '--sc:var(--c2)' }, el('b', {}, p.name), meterBar(p.total / list[0].total * 100)),
    el('div', { class: 'rank-v' }, el('b', { class: 'num' }, moneyShort(p.total)), el('small', { class: 'num' }, toFa(p.qty) + ' عدد')))));
};

/* ---------- پربازدیدترین نوشته‌ها ---------- */
const renderTopPosts = () => {
  const list = DB.posts.filter((p) => p.status === 'published').sort((a, b) => b.views - a.views).slice(0, 5);
  const holder = $('topPosts');
  if (!holder) return;
  holder.replaceChildren(...(list.length ? list.map((p, i) =>
    el('a', { class: 'rank', href: 'posts.html?focus=edit:' + encodeURIComponent(p.id) },
      el('span', { class: 'rank-n num' }, toFa(i + 1)),
      el('div', { class: 'txt' }, el('b', {}, p.title), el('small', {}, catOf(p.cat).label + ' · ' + p.author)),
      el('div', { class: 'rank-v' }, el('b', { class: 'num' }, fmtN(p.views)), el('small', {}, 'بازدید')))
  ) : [emptyBox('نوشته منتشرشده‌ای نیست', 'اولین نوشته را منتشر کنید')]));
};

/* ---------- رویدادهای اخیر ---------- */
const renderActivityFeed = () => {
  const holder = $('activityFeed');
  if (!holder) return;
  holder.replaceChildren(...DB.activity.slice(0, 6).map((a) =>
    el('div', { class: 'feed-item', style: '--fc:' + a.c },
      el('span', { class: 'feed-ico', html: svg(a.icon, 16) }),
      el('div', {}, el('p', { html: a.html }), el('small', {}, timeAgo(a.date))))
  ));
};

/* ---------- ساخت همه بخش‌ها ---------- */
function renderHome() {
  renderProducts();
  renderTopPosts();
  renderActivityFeed();
}
