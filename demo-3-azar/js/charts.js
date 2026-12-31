'use strict';

/* استایل خطوط نمودار بر اساس پوسته (همه‌ی پوسته‌ها همین کد را دارند) */
const SKIN_ID = document.documentElement.dataset.skin || '';
const LINE_W = SKIN_ID === 'noor' ? 3 : SKIN_ID === 'sepidar' ? 3.4 : 2.6;
const NO_GLOW = SKIN_ID === 'noor';
const POINTS = SKIN_ID === 'noor' || SKIN_ID === 'sepidar';

/* =========================================================
   آمارو — موتور نمودارها (Canvas / SVG دست‌ساز)
   بدون هیچ کتابخانه نموداری
   ========================================================= */

const compactFmt = new Intl.NumberFormat('fa-IR', { notation: 'compact', maximumFractionDigits: 1 });
const niceMax = (v) => {
  if (v <= 0) return 10;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  return [1, 1.2, 1.6, 2, 2.4, 3.2, 4, 6, 8, 10].find((m) => n <= m + 1e-9) * p;
};
// تغییر تعداد نقاط یک سری تا بتوان بین دو بازه انیمیشن ساخت
const resample = (arr, n) => Array.from({ length: n }, (_, i) => {
  const p = n > 1 ? (i / (n - 1)) * (arr.length - 1) : 0;
  const a = Math.floor(p), b = Math.min(a + 1, arr.length - 1);
  return arr[a] + (arr[b] - arr[a]) * (p - a);
});
// منحنی یکنوا: نرم است ولی از مقدار واقعی نقاط بیرون نمی‌زند
const curve = (ctx, p) => {
  const n = p.length;
  ctx.moveTo(p[0].x, p[0].y);
  if (n < 2) return;
  const d = [], m = [];
  for (let i = 0; i < n - 1; i++) d[i] = (p[i + 1].y - p[i].y) / (p[i + 1].x - p[i].x);
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
  for (let i = 0; i < n - 1; i++) {
    const h = (p[i + 1].x - p[i].x) / 3;
    ctx.bezierCurveTo(p[i].x + h, p[i].y + m[i] * h, p[i + 1].x - h, p[i + 1].y - m[i + 1] * h, p[i + 1].x, p[i + 1].y);
  }
};

/* ---------- نمودار سطحی تعاملی ---------- */
class AreaChart {
  constructor(opts) {
    this.box = $(opts.boxId); this.cv = $(opts.canvasId); this.tip = $(opts.tipId);
    this.ctx = this.cv.getContext('2d');
    this.fmt = opts.fmt || ((v) => fmtN(v));
    this.visible = {}; this.hover = -1; this.reveal = 1; this.badge = 0; this.maxY = 1; this.raf = 0;
    this.series = []; this.labels = []; this.bands = [];
    this.gridColor = cssVar('--border', this.box); this.txtColor = cssVar('--text-3', this.box); this.surface = cssVar('--surface', this.box);
    this.end = el('span', { class: 'chart-end', 'aria-hidden': 'true' });
    this.box.append(this.end);
    this.cv.setAttribute('role', 'img');
    if (document.fonts) document.fonts.ready.then(() => { if (!this.dead) this.draw(); });
    this._move = (e) => this.onMove(e);
    this._leave = () => { this.hover = -1; this.tip.classList.remove('show'); this.draw(); };
    this.cv.addEventListener('mousemove', this._move);
    this.cv.addEventListener('mouseleave', this._leave);
    this.cv.addEventListener('touchstart', this._move, { passive: true });
    this.cv.addEventListener('touchmove', this._move, { passive: true });
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.box);
    if (opts.legendId) { this.legendEl = $(opts.legendId); }
    this.resize();
  }
  setData(labels, series, opts = {}) {
    const old = Object.fromEntries(this.series.map((s) => [s.key, s]));
    const first = !this.series.length;
    this.labels = labels;
    this.fullLabels = opts.fullLabels || labels;
    this.bands = opts.bands || [];
    this.fmt = opts.fmt || ((v) => fmtN(v));
    this.axisFmt = opts.axisFmt || ((v) => compactFmt.format(v));
    this.hover = -1; this.tip.classList.remove('show');
    this.bars = opts.bars && opts.bars.length === series[0].data.length ? opts.bars : null;
    this.series = series.map((s) => {
      const o = old[s.key];
      return { ...s, rgb: cssVar(s.colorVar, this.box), cur: o && o.cur ? resample(o.cur, s.data.length) : null, alpha: o ? o.alpha : 0 };
    });
    this.series.forEach((s) => { if (!(s.key in this.visible)) this.visible[s.key] = true; });
    this.cv.setAttribute('aria-label', 'نمودار ' + series.map((s) => s.label).join(' و '));
    if (this.legendEl) this.renderLegend();
    if (first) onView(this.box, () => this.retarget(true));
    else this.retarget(false);
  }
  // حرکت از وضعیت فعلی به وضعیت جدید؛ بار اول خط از چپ به راست کشیده می‌شود
  retarget(first) {
    if (this.dead) return;
    const vis = this.series.filter((s) => this.visible[s.key]);
    this.maxY = niceMax(Math.max(1e-6, ...vis.flatMap((s) => s.data)) * 1.05);
    this.series.forEach((s) => {
      s.to = s.data.map((v) => v / this.maxY);
      s.from = s.cur || (first ? s.to : s.to.map(() => 0));
      s.a1 = this.visible[s.key] ? 1 : 0;
      s.a0 = first ? s.a1 : s.alpha;
    });
    cancelAnimationFrame(this.raf);
    const dur = reduced() ? 0 : first ? 1600 : 750;
    const t0 = performance.now();
    const step = (t) => {
      const k = dur ? clamp((t - t0) / dur, 0, 1) : 1;
      const e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      this.series.forEach((s) => {
        s.cur = s.to.map((v, i) => s.from[i] + (v - s.from[i]) * e);
        s.alpha = s.a0 + (s.a1 - s.a0) * e;
      });
      this.reveal = first ? e : 1;
      this.badge = clamp((k - .75) / .25, 0, 1);
      this.draw();
      if (k < 1) this.raf = requestAnimationFrame(step);
    };
    step(t0);
  }
  roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }
  geom() {
    const l = 62, t = 38, r = 16, b = 28;
    return { l, t, iw: this.w - l - r, ih: this.h - t - b };
  }
  renderLegend() {
    this.legendEl.replaceChildren(...this.series.map((s) =>
      el('button', {
        type: 'button', style: '--lc:' + s.rgb, 'aria-pressed': String(this.visible[s.key]),
        onclick: () => {
          const others = this.series.some((x) => x.key !== s.key && this.visible[x.key]);
          if (this.visible[s.key] && !others) return;
          this.visible[s.key] = !this.visible[s.key];
          this.renderLegend(); this.retarget(false);
        },
      }, el('span', { class: 'dot' }), s.label)
    ));
  }
  resize() {
    const r = this.box.getBoundingClientRect();
    if (r.width < 10) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = r.width; this.h = r.height;
    this.cv.width = Math.round(r.width * dpr); this.cv.height = Math.round(r.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.draw();
  }
  pts(s) {
    const { l, t, iw, ih } = this.geom();
    const n = s.cur.length;
    return s.cur.map((v, i) => ({ x: l + (n === 1 ? iw / 2 : (i / (n - 1)) * iw), y: t + ih - v * ih }));
  }
  draw() {
    if (!this.w || !this.series.length || !this.series[0].cur) return;
    const ctx = this.ctx;
    const { l, t, iw, ih } = this.geom();
    const base = t + ih, n = this.labels.length;
    const X = (i) => l + (n === 1 ? iw / 2 : (i / (n - 1)) * iw);
    ctx.clearRect(0, 0, this.w, this.h);
    ctx.font = '500 11px Vazirmatn, Tahoma';
    ctx.direction = 'rtl';
    // نوار روزهای جمعه
    ctx.fillStyle = this.alpha(this.txtColor, .09);
    const bw = iw / Math.max(1, n - 1);
    this.bands.forEach((i) => {
      const x0 = Math.max(l, X(i) - bw / 2), x1 = Math.min(l + iw, X(i) + bw / 2);
      ctx.fillRect(x0, t, x1 - x0, ih);
    });
    // شبکه و محورها
    for (let g = 0; g <= 4; g++) {
      const y = t + (g / 4) * ih;
      ctx.strokeStyle = this.gridColor; ctx.lineWidth = 1;
      ctx.setLineDash(g === 4 ? [] : [3, 6]);
      ctx.beginPath(); ctx.moveTo(l, y); ctx.lineTo(l + iw, y); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = this.txtColor; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText(this.axisFmt(this.maxY * (1 - g / 4)), l - 12, y);
    }
    const ticks = Math.min(this.w < 520 ? 4 : 7, n);
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (let k = 0; k < ticks; k++) {
      const i = ticks > 1 ? Math.round((k / (ticks - 1)) * (n - 1)) : 0;
      ctx.fillText(this.labels[i], X(i), base + 10);
    }
    // سری‌ها (خط‌چین دوره قبل زیر خط اصلی می‌ماند)
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, this.reveal >= 1 ? this.w : l + iw * this.reveal, this.h);
    ctx.clip();
    // میله‌های عمودی ظریف پشت خط (اختیاری، برای الگوهای داشبورد SaaS)
    if (this.bars) {
      // میله‌ی هفتگی پشت خط (یک میله هر k روز) به سبک الگوهای SaaS
      const every = Math.max(1, Math.round(n / 7));
      const bw = Math.min(24, Math.max(10, (iw / Math.max(1, n - 1)) * .52));
      ctx.fillStyle = cssVar('--bars', this.box) || '#c7d2fe';
      ctx.globalAlpha = .85;
      for (let i = 0; i < n; i += every) {
        const x = X(i);
        const h = Math.max(3, (this.bars[i] / this.maxY) * ih);
        ctx.beginPath();
        this.roundRect(ctx, x - bw / 2, base - h, bw, h, Math.min(8, bw / 2));
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    this.series.filter((s) => s.alpha > .01).sort((a, b) => Number(!!b.dashed) - Number(!!a.dashed)).forEach((s) => {
      const pts = this.pts(s);
      ctx.save();
      ctx.globalAlpha = s.alpha;
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      if (!s.dashed) {
        const grad = ctx.createLinearGradient(0, t, 0, base);
        grad.addColorStop(0, this.alpha(s.rgb, .42));
        grad.addColorStop(.55, this.alpha(s.rgb, .11));
        grad.addColorStop(1, this.alpha(s.rgb, 0));
        ctx.beginPath(); curve(ctx, pts);
        ctx.lineTo(pts[pts.length - 1].x, base); ctx.lineTo(pts[0].x, base); ctx.closePath();
        ctx.fillStyle = grad; ctx.fill();
        ctx.shadowColor = NO_GLOW ? 'transparent' : this.alpha(s.rgb, .42); ctx.shadowBlur = NO_GLOW ? 0 : 16; ctx.shadowOffsetY = NO_GLOW ? 0 : 6;
      } else ctx.setLineDash([5, 6]);
      ctx.beginPath(); curve(ctx, pts);
      ctx.strokeStyle = s.rgb; ctx.lineWidth = s.dashed ? 1.6 : LINE_W; ctx.stroke();
      if (POINTS && !s.dashed) {
        const rr = SKIN_ID === 'noor' ? 3.4 : 3.8;
        ctx.fillStyle = SKIN_ID === 'noor' ? '#ffffff' : s.rgb;
        pts.forEach((p) => { ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, 6.2832); ctx.fill(); });
        if (SKIN_ID === 'noor') { ctx.lineWidth = 1.8; for (const p of pts) { ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, 6.2832); ctx.stroke(); } }
      }
      ctx.restore();
    });
    ctx.restore();

    const vis = this.series.filter((s) => this.visible[s.key]);
    const lead = vis.find((s) => !s.dashed) || vis[0];
    const lp = this.pts(lead);
    // نقطه تپنده آخرین روز
    const last = lp[lp.length - 1];
    this.end.style.cssText = '--lc:' + lead.rgb + ';left:' + last.x + 'px;top:' + last.y + 'px;opacity:' + (this.reveal >= 1 ? 1 : 0);
    // برچسب اوج
    if (this.badge > 0 && this.hover < 0 && !lead.dashed) {
      const pi = lead.data.indexOf(Math.max(...lead.data));
      const p = lp[pi], txt = 'اوج: ' + this.fmt(lead.data[pi]);
      ctx.save();
      ctx.globalAlpha = this.badge;
      ctx.font = '700 11px Vazirmatn, Tahoma';
      const tw = ctx.measureText(txt).width + 18;
      const cx = clamp(p.x, l + tw / 2, l + iw - tw / 2), top = Math.max(2, p.y - 36);
      ctx.fillStyle = lead.rgb;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(cx - tw / 2, top, tw, 22, 7); else ctx.rect(cx - tw / 2, top, tw, 22);
      ctx.fill();
      ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = this.surface; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(txt, cx, top + 12);
      ctx.restore();
    }
    // خط راهنما و نقاط زیر نشانگر
    if (this.hover >= 0) {
      const x = X(this.hover);
      const g = ctx.createLinearGradient(0, t, 0, base);
      g.addColorStop(0, this.alpha(lead.rgb, 0)); g.addColorStop(1, this.alpha(lead.rgb, .8));
      ctx.strokeStyle = g; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x, t); ctx.lineTo(x, base); ctx.stroke();
      vis.forEach((s) => {
        const p = this.pts(s)[this.hover];
        ctx.fillStyle = this.alpha(s.rgb, .22);
        ctx.beginPath(); ctx.arc(p.x, p.y, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = s.rgb; ctx.strokeStyle = this.surface; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    }
  }
  alpha(color, a) {
    const c = color.trim();
    if (c.startsWith('#')) {
      const hex = c.slice(1);
      const f = hex.length === 3 ? hex.split('').map((x) => x + x).join('') : hex;
      const r = parseInt(f.slice(0, 2), 16), g = parseInt(f.slice(2, 4), 16), b = parseInt(f.slice(4, 6), 16);
      return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
    }
    return c;
  }
  onMove(e) {
    if (!this.series.length || !this.series[0].cur || this.reveal < 1) return;
    const rect = this.cv.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const { l, iw } = this.geom();
    const n = this.labels.length;
    const i = clamp(Math.round(((clientX - rect.left - l) / iw) * (n - 1)), 0, n - 1);
    if (i === this.hover && this.tip.classList.contains('show')) return;
    this.hover = i;
    const vis = this.series.filter((s) => this.visible[s.key]);
    const now = vis.find((s) => !s.dashed), before = vis.find((s) => s.dashed);
    const diff = now && before ? pctChange(now.data[i], before.data[i]) : null;
    this.tip.innerHTML = '<b>' + this.fullLabels[i] + '</b>' +
      vis.map((s) => '<div class="row"><span class="dot" style="background:' + s.rgb + '"></span>' + s.label + ': <b>' + this.fmt(s.data[i]) + '</b></div>').join('') +
      (diff === null ? '' : '<div class="row">' + fmtPct(Math.abs(diff), 1) + (diff >= 0 ? ' بیشتر از دوره قبل' : ' کمتر از دوره قبل') + '</div>');
    const half = this.tip.offsetWidth / 2 + 6;
    this.tip.style.left = clamp(l + (n === 1 ? iw / 2 : (i / (n - 1)) * iw), half, Math.max(half, this.w - half)) + 'px';
    this.tip.style.top = '8px';
    this.tip.classList.add('show');
    this.draw();
  }
  destroy() {
    this.dead = true;
    this.end.remove();
    this.ro.disconnect();
    cancelAnimationFrame(this.raf);
    this.cv.removeEventListener('mousemove', this._move);
    this.cv.removeEventListener('mouseleave', this._leave);
    this.cv.removeEventListener('touchstart', this._move);
    this.cv.removeEventListener('touchmove', this._move);
    this.tip.classList.remove('show');
  }
}

/* ---------- اسپارک‌لاین ---------- */
let sparkSeq = 0;
const sparkSVG = (values, colorVarName) => {
  const id = 'sp' + (++sparkSeq);
  const w = 100, h = 40;
  const min = Math.min(...values), max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => ({ x: (i / (values.length - 1)) * w, y: 5 + (1 - (v - min) / span) * (h - 12) }));
  let d = 'M' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1);
  for (let i = 1; i < pts.length; i++) {
    const mx = ((pts[i - 1].x + pts[i].x) / 2).toFixed(1);
    d += ' C' + mx + ' ' + pts[i - 1].y.toFixed(1) + ' ' + mx + ' ' + pts[i].y.toFixed(1) + ' ' + pts[i].x.toFixed(1) + ' ' + pts[i].y.toFixed(1);
  }
  const c = cssVar(colorVarName);
  return '<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">' +
    '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="' + c + '" stop-opacity=".3"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></linearGradient></defs>' +
    '<path d="' + d + ' L100 40 L0 40 Z" fill="url(#' + id + ')"/>' +
    '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>';
};

/* ---------- شمارنده متحرک ---------- */
const countUp = (node, target, fmt) => {
  if (!node) return;
  const from = node._cur || 0;
  node._cur = target;
  if (reduced() || from === target) { node.textContent = fmt(target); return; }
  const t0 = performance.now();
  const step = (t) => {
    const k = clamp((t - t0) / 650, 0, 1);
    const v = from + (target - from) * (1 - Math.pow(1 - k, 3));
    node.textContent = fmt(v);
    if (k < 1 && node.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

/* ---------- رقم‌های چرخان ---------- */
const rollTo = (node, num) => {
  const digits = [...String(num)];
  node.setAttribute('aria-label', toFa(num));
  if (node.childElementCount !== digits.length) {
    node.replaceChildren(...digits.map(() => el('span', { class: 'od', 'aria-hidden': 'true' }, el('span', { class: 'od-in' }, FA.map((d) => el('i', {}, d))))));
  }
  void node.offsetWidth;
  digits.forEach((d, i) => { node.children[i].firstChild.style.transform = 'translateY(' + (-d * 10) + '%)'; });
};

/* ---------- نوار پیشرفت افقی ---------- */
const meterBar = (pct) => {
  const m = el('span', { class: 'meter', style: 'display:block' }, el('i'));
  requestAnimationFrame(() => onView(m, () => { m.firstChild.style.width = pct + '%'; }));
  return m;
};

/* ---------- نمودار مسیر کاربران (Sankey) ---------- */
class FlowChart {
  constructor(box) {
    this.box = box; this.w = 0; this.data = null;
    this.ro = new ResizeObserver(() => {
      const w = box.clientWidth;
      if (w && w !== this.w) { this.w = w; this.draw(); }
    });
    this.ro.observe(box);
    onView(box, () => { if (!this.dead) box.classList.add('in'); });
  }
  setData(data) { this.data = data; this.draw(); }
  draw() {
    if (!this.data || !this.w) return;
    const W = this.w, H = 370, nw = 10, lab = 150, gap = 18, top = 34;
    const { cols, links, heads, visits } = this.data;
    const xs = [W - lab - nw, (W - nw) / 2, lab];
    const avail = H - top - 8;
    const scale = (avail - gap * (Math.max(...cols.map((c) => c.length)) - 1)) / 100;
    const nodes = cols.map((col) => {
      const total = col.reduce((s, n) => s + n.v * scale, 0) + gap * (col.length - 1);
      let y = top + (avail - total) / 2;
      return col.map((n) => {
        const node = { ...n, y, h: Math.max(3, n.v * scale), inY: y, outY: y };
        y += n.v * scale + gap;
        return node;
      });
    });
    let defs = '', ribbons = '', dots = '', marks = '';
    links.forEach((k, i) => {
      const a = nodes[k.col][k.from], b = nodes[k.col + 1][k.to], h = k.v * scale;
      const x0 = xs[k.col], x1 = xs[k.col + 1] + nw, mx = (x0 + x1) / 2;
      const y0 = a.outY, y1 = b.inY;
      a.outY += h; b.inY += h;
      defs += '<linearGradient id="fg' + i + '" gradientUnits="userSpaceOnUse" x1="' + x0 + '" y1="0" x2="' + x1 + '" y2="0"><stop offset="0" style="stop-color:' + a.c + '"/><stop offset="1" style="stop-color:' + b.c + '"/></linearGradient>';
      ribbons += '<path class="fl" data-i="' + i + '" fill="url(#fg' + i + ')" d="M' + x0 + ' ' + y0 + ' C' + mx + ' ' + y0 + ' ' + mx + ' ' + y1 + ' ' + x1 + ' ' + y1 +
        ' L' + x1 + ' ' + (y1 + h) + ' C' + mx + ' ' + (y1 + h) + ' ' + mx + ' ' + (y0 + h) + ' ' + x0 + ' ' + (y0 + h) + ' Z"/>';
      if (reduced()) return;
      // ذره‌هایی که جهت حرکت کاربران را نشان می‌دهند
      const count = k.v >= 12 ? 4 : k.v >= 4 ? 2 : 1, dur = 3.2 + (i % 4) * .7;
      for (let c = 0; c < count; c++) {
        const f = (c + .5) / count, p0 = y0 + h * f, p1 = y1 + h * f;
        dots += '<circle class="fp" r="' + Math.min(2.2, Math.max(1, h / 2)) + '" style="fill:' + a.c + '"><animateMotion repeatCount="indefinite" dur="' + dur + 's" begin="-' + (dur * ((c * .37 + i * .13) % 1)).toFixed(2) + 's" path="M' + x0 + ' ' + p0 + ' C' + mx + ' ' + p0 + ' ' + mx + ' ' + p1 + ' ' + x1 + ' ' + p1 + '"/></circle>';
      }
    });
    nodes.forEach((col, ci) => {
      const right = ci === 0;
      const tx = right ? xs[ci] + nw + 10 : xs[ci] - 10;
      marks += '<text class="fl-h" x="' + (ci === 1 ? W / 2 : tx) + '" y="16" text-anchor="' + (ci === 1 ? 'middle' : right ? 'end' : 'start') + '">' + heads[ci] + '</text>';
      col.forEach((n) => {
        marks += '<rect x="' + xs[ci] + '" y="' + n.y + '" width="' + nw + '" height="' + n.h + '" rx="3" style="fill:' + n.c + '"/>' +
          '<text x="' + tx + '" y="' + (n.y + n.h / 2 + 4) + '" text-anchor="' + (right ? 'end' : 'start') + '">' + n.label + ' <tspan>' + fmtPct(n.v, n.v % 1 ? 1 : 0) + '</tspan></text>';
      });
    });
    this.box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="مسیر کاربران از منبع ورود تا نتیجه"><defs>' + defs + '</defs>' + ribbons + dots + marks + '</svg>';
    const root = this.box.firstChild;
    root.addEventListener('pointermove', (e) => {
      const p = e.target.closest('.fl');
      root.querySelectorAll('.fl.hot').forEach((x) => { if (x !== p) x.classList.remove('hot'); });
      root.classList.toggle('hov', !!p);
      if (!p) { hideFloatTip(); return; }
      p.classList.add('hot');
      const k = links[+p.dataset.i];
      floatTip(e, cols[k.col][k.from].label + ' به ' + cols[k.col + 1][k.to].label + ': <b>' + fmtN(visits * k.v / 100) + '</b> بازدید (' + fmtPct(k.v, 1) + ')');
    });
    root.addEventListener('pointerleave', () => {
      root.classList.remove('hov');
      root.querySelectorAll('.fl.hot').forEach((x) => x.classList.remove('hot'));
      hideFloatTip();
    });
  }
  destroy() { this.dead = true; this.ro.disconnect(); this.box.classList.remove('in'); }
}

/* ---------- عقربه هدف فروش ---------- */
const MONTH_GOAL = 550000000;
const renderGoal = () => {
  const dial = $('goalDial');
  if (!dial) return;
  const last = periodSlice(30), revenue = sum(last, 'revenue');
  const p = Math.min(1, revenue / MONTH_GOAL), N = 45;
  let lines = '';
  for (let i = 0; i < N; i++) {
    const f = i / (N - 1), a = Math.PI * f, c = Math.cos(a), s = Math.sin(a);
    lines += '<line class="' + (f <= p ? 'on' : '') + '" style="--i:' + i + ';--t:' + Math.round(f * 100) + '%" x1="' + (120 + c * 88).toFixed(1) + '" y1="' + (116 - s * 88).toFixed(1) + '" x2="' + (120 + c * 110).toFixed(1) + '" y2="' + (116 - s * 110).toFixed(1) + '"/>';
  }
  const num = el('b', { class: 'num' }, fmtPct(0, 0));
  dial.classList.remove('in');
  dial.innerHTML = '<svg viewBox="0 0 240 122" aria-hidden="true">' + lines + '</svg>';
  dial.append(el('div', { class: 'goal-num' }, num, el('span', {}, 'از هدف محقق شده')));
  onView(dial, () => { dial.classList.add('in'); countUp(num, p * 100, (v) => fmtPct(v, 0)); });
  const row = (k, v) => el('div', { class: 'kv-row' }, el('span', {}, k), el('b', { class: 'num' }, v));
  $('goalInfo').replaceChildren(
    row('هدف', moneyShort(MONTH_GOAL)),
    row('فروش ۳۰ روز اخیر', moneyShort(revenue)),
    row('باقی‌مانده تا هدف', revenue >= MONTH_GOAL ? 'هدف کامل شد' : moneyShort(MONTH_GOAL - revenue)));
};

/* ---------- دونات ---------- */
// تبدیل رنگ (hex یا rgb) با شدّت شفافیت بالا
const hexA = (color, alpha) => {
  const c = String(color || '').trim();
  if (c.startsWith('#')) {
    const hex = c.slice(1);
    const f = hex.length === 3 ? hex.split('').map((x) => x + x).join('') : hex;
    const r = parseInt(f.slice(0, 2), 16), g = parseInt(f.slice(2, 4), 16), b = parseInt(f.slice(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }
  return c;
};

const renderDonut = (items, totalLabel, ids) => {
  const holder = $(ids && ids.holder ? ids.holder : 'deviceDonut');
  if (!holder) return;
  const legendEl = $(ids && ids.legend ? ids.legend : 'deviceLegend');
  const valEl = $(ids && ids.val ? ids.val : 'donutVal');
  const lblEl = $(ids && ids.lbl ? ids.lbl : 'donutLbl');
  holder.querySelectorAll('svg').forEach((s) => s.remove());
  const total = items.reduce((s, x) => s + x.value, 0);
  const R = 51, C = 2 * Math.PI * R;
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = document.createElementNS(NS, 'svg');
  svgEl.setAttribute('viewBox', '0 0 120 120');
  let acc = 0;
  // حلقه‌ی پس‌زمینه‌ی دونات (مرئی ولی خیلی کم‌رنگ)
  const track = document.createElementNS(NS, 'circle');
  track.setAttribute('cx', '60'); track.setAttribute('cy', '60'); track.setAttribute('r', String(R));
  track.style.fill = 'none'; track.style.stroke = cssVar('--surface-3', holder); track.style.strokeWidth = '13';
  track.style.opacity = '.85';
  svgEl.append(track);
  const circles = items.map((it, i) => {
    const frac = it.value / total;
    const len = Math.max(.5, frac * C - 16); // ۱۲ برای سر گرد خط و ۴ برای فاصله بین قطعه‌ها
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', '60'); c.setAttribute('cy', '60'); c.setAttribute('r', String(R));
    c.setAttribute('stroke', it.alpha ? hexA(cssVar(it.colorVar), it.alpha) : cssVar(it.colorVar));
    c.style.setProperty('--d', i * 140 + 'ms');
    c.style.strokeDasharray = '0.01 ' + C;
    c.style.strokeDashoffset = String(-(acc * C + 8));
    onView(holder, () => { c.style.strokeDasharray = len + ' ' + (C - len); });
    acc += frac;
    svgEl.append(c);
    return c;
  });
  holder.prepend(svgEl);
  const setCenter = (val, lbl) => { if (valEl) valEl.textContent = val; if (lblEl) lblEl.textContent = lbl; };
  setCenter(compactFmt.format(total), totalLabel);
  const legend = legendEl;
  const highlight = (idx) => {
    circles.forEach((c, i) => c.classList.toggle('dim', idx !== null && i !== idx));
    legend.querySelectorAll('button').forEach((b, i) => b.classList.toggle('hot', i === idx));
    if (idx === null) setCenter(compactFmt.format(total), totalLabel);
    else setCenter(toFa(Math.round(items[idx].value / total * 100)) + '٪', items[idx].label);
  };
  legend.replaceChildren(...items.map((it, i) =>
    el('button', {
      type: 'button',
      onmouseenter: () => highlight(i), onmouseleave: () => highlight(null),
      onfocus: () => highlight(i), onblur: () => highlight(null),
    },
      el('span', { class: 'dot', style: 'background:' + (it.alpha ? hexA(cssVar(it.colorVar), it.alpha) : cssVar(it.colorVar)) }),
      el('span', {}, it.label),
      el('b', { class: 'num' }, toFa(Math.round(it.value / total * 100)) + '٪'))
  ));
  circles.forEach((c, i) => {
    c.addEventListener('mouseenter', () => highlight(i));
    c.addEventListener('mouseleave', () => highlight(null));
  });
};

/* ---------- تولتیپ شناور مشترک ---------- */
const floatTip = (e, html) => {
  const t = $('hmTip');
  if (!t) return;
  t.innerHTML = html;
  t.classList.add('show');
  const x = (e.clientX !== undefined ? e.clientX : e.touches[0].clientX);
  const y = (e.clientY !== undefined ? e.clientY : e.touches[0].clientY);
  t.style.left = clamp(x, 70, window.innerWidth - 70) + 'px';
  t.style.top = (y - 42) + 'px';
  t.style.transform = 'translateX(-50%)';
};
const hideFloatTip = () => { const t = $('hmTip'); if (t) t.classList.remove('show'); };

/* ---------- میله‌ها ---------- */
const renderBars = (data) => {
  const holder = $('weekBars');
  if (!holder) return;
  const max = niceMax(Math.max(...data.map((d) => d.value)) * 1.05);
  const avg = data.reduce((s, d) => s + d.value, 0) / data.length;
  const short = (v) => compactFmt.format(v * curFactor());
  holder.classList.remove('in');
  holder.replaceChildren(
    el('div', { class: 'bars-plot' },
      [0, 1, 2, 3, 4].map((g) => el('span', { class: 'bars-grid', style: 'bottom:' + g * 25 + '%' }, el('em', {}, short(max * g / 4)))),
      el('div', { class: 'bars-row' }, data.map((d, i) =>
        el('div', {
          class: 'bar-col',
          onmousemove: (e) => floatTip(e, '<b>' + d.label + '</b>: ' + money(d.value)),
          onmouseleave: hideFloatTip,
        }, el('div', { class: 'bar-fill' + (d.hot ? ' hot' : ''), style: '--bh:' + (d.value / max * 100).toFixed(1) + '%;--d:' + i * 80 + 'ms' }, el('b', {}, short(d.value)))))),
      el('span', { class: 'bars-avg', style: 'bottom:' + (avg / max * 100).toFixed(1) + '%' })),
    el('div', { class: 'bars-x' }, data.map((d) => el('span', {}, d.short))));
  void holder.offsetWidth;
  onView(holder, () => holder.classList.add('in'));
};

/* ---------- نقشه حرارتی ---------- */
const renderHeatmap = () => {
  const holder = $('heatmap');
  if (!holder) return;
  const rnd = mulberry(77);
  const days = ['شنبه', 'یک‌شنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'];
  const hourCurve = (h) => h < 6 ? .12 : h < 10 ? .45 : h < 14 ? .7 : h < 17 ? .58 : h < 23 ? 1 : .5;
  holder.replaceChildren();
  for (let r = 0; r < 7; r++) {
    holder.append(el('div', { class: 'hm-row-lbl' }, days[r]));
    const dayFactor = r === 6 ? .55 : r === 5 ? .78 : 1;
    for (let h = 0; h < 24; h++) {
      const v = Math.round(clamp(hourCurve(h) * dayFactor * (0.7 + rnd() * 0.6) * 100, 4, 100));
      const visits = Math.round(v * 1.6);
      holder.append(el('div', {
        class: 'hm-cell', style: '--v:' + v + ';--d:' + (r * 45 + (23 - h) * 22) + 'ms',
        onmousemove: (e) => floatTip(e, days[r] + ' ساعت ' + toFa(h) + ' · <b>' + fmtN(visits) + '</b> بازدید'),
        onmouseleave: hideFloatTip,
      }));
    }
  }
  holder.append(el('div', {}));
  for (let h = 0; h < 24; h++) holder.append(el('div', { class: 'hm-col-lbl' }, h % 3 === 0 ? toFa(h) : ''));
  holder.classList.remove('in');
  onView(holder, () => holder.classList.add('in'));
};
