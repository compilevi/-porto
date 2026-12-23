// ===== Footer year =====
document.getElementById('year').textContent = new Date().getFullYear();

// ===== Mobile nav =====
const navList = document.querySelector('.nav ul');
document.querySelector('.nav-toggle').addEventListener('click', () => navList.classList.toggle('open'));
navList.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navList.classList.remove('open')));

// ===== Active nav link on scroll =====
const sections = [...document.querySelectorAll('section[id]')];
const links = [...navList.querySelectorAll('a')];
window.addEventListener('scroll', () => {
  const y = window.scrollY + 120;
  let current = '';
  sections.forEach(s => { if (s.offsetTop <= y) current = s.id; });
  links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + current));
}, { passive: true });

// ===== Reveal on scroll =====
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// ===== Animated counters =====
const counters = document.querySelectorAll('[data-count]');
const cio = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = parseFloat(el.dataset.count), dec = parseInt(el.dataset.dec || 0, 10);
    const t0 = performance.now(), dur = 1400;
    const tick = t => {
      const p = Math.min(1, (t - t0) / dur), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (end * eased).toFixed(dec);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    cio.unobserve(el);
  });
}, { threshold: 0.5 });
counters.forEach(c => cio.observe(c));

// ===== Changeover chart (weekly reported discrepancies) =====
(function drawChart() {
  const svg = document.getElementById('coChart');
  if (!svg) return;
  // week, previous year, current year, implemented?
  const data = [
    [15,23,8,0],[16,45,17,0],[17,28,10,0],[18,36,36,0],[19,37,6,0],[20,19,3,0],[21,27,14,0],[22,31,11,0],
    [23,26,15,0],[24,36,14,0],[25,35,15,0],[26,15,11,0],[27,23,8,0],[28,17,10,0],[29,27,14,0],
    [30,30,3,1],[31,53,3,1],[32,20,1,1],[33,33,2,1],[34,43,0,1],[35,26,1,1],[36,23,2,1],[37,31,1,1],
    [38,26,2,1],[39,8,1,1],[40,18,2,1],[41,28,0,1],[42,17,2,1],[43,37,1,1]
  ];
  const NS = 'http://www.w3.org/2000/svg';
  const W = 1000, H = 300, padL = 36, padB = 28, padT = 10, padR = 8;
  const max = 62, plotW = W - padL - padR, plotH = H - padT - padB;
  const groupW = plotW / data.length, barW = groupW * 0.36;
  const y = v => padT + plotH - (v / max) * plotH;
  const mk = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); svg.appendChild(e); return e; };

  [0, 10, 20, 30, 40, 50, 60].forEach(v => {
    mk('line', { x1: padL, x2: W - padR, y1: y(v), y2: y(v), stroke: '#2a3442', 'stroke-width': 1 });
    mk('text', { x: padL - 8, y: y(v) + 4, 'text-anchor': 'end' }).textContent = v;
  });
  // implementation marker
  const implIdx = data.findIndex(d => d[3]);
  const mx = padL + implIdx * groupW;
  mk('line', { x1: mx, x2: mx, y1: padT, y2: padT + plotH, stroke: '#2ec4b6', 'stroke-dasharray': '4 4' });
  mk('text', { x: mx - 6, y: padT + 12, fill: '#2ec4b6', 'text-anchor': 'end' }).textContent = 'go-live';

  data.forEach((d, i) => {
    const x = padL + i * groupW + groupW * 0.12;
    const a = mk('rect', { x, y: y(0), width: barW, height: 0, rx: 2, fill: '#5b6778' });
    const b = mk('rect', { x: x + barW + 1, y: y(0), width: barW, height: 0, rx: 2, fill: d[3] ? '#2ec4b6' : '#f5b301' });
    const ta = document.createElementNS(NS, 'title'); ta.textContent = `Week ${d[0]}: previous year ${d[1]}`; a.appendChild(ta);
    const tb = document.createElementNS(NS, 'title'); tb.textContent = `Week ${d[0]}: current year ${d[2]}`; b.appendChild(tb);
    a.dataset.h = d[1]; b.dataset.h = d[2];
    if (i % 2 === 0) mk('text', { x: x + barW, y: H - 8, 'text-anchor': 'middle' }).textContent = 'W' + d[0];
  });

  // grow bars when visible
  const grow = () => svg.querySelectorAll('rect').forEach(r => {
    const v = +r.dataset.h; r.style.transition = 'all .9s ease';
    r.setAttribute('y', y(v)); r.setAttribute('height', y(0) - y(v));
  });
  const o = new IntersectionObserver(es => { if (es[0].isIntersecting) { grow(); o.disconnect(); } }, { threshold: 0.3 });
  o.observe(svg);
})();

// ===== Lightbox =====
const lb = document.getElementById('lightbox');
const lbImg = lb.querySelector('img'), lbCap = lb.querySelector('p');
let group = [], idx = 0;
function show(i) {
  idx = (i + group.length) % group.length;
  const f = group[idx];
  lbImg.src = f.querySelector('img').src;
  lbImg.alt = f.querySelector('img').alt;
  lbCap.textContent = f.querySelector('figcaption')?.textContent || '';
}
document.querySelectorAll('.gallery figure').forEach(fig => {
  fig.addEventListener('click', () => {
    group = [...fig.closest('.gallery').querySelectorAll('figure')];
    show(group.indexOf(fig));
    lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
  });
});
const close = () => { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); };
lb.querySelector('.lb-close').onclick = close;
lb.querySelector('.lb-prev').onclick = e => { e.stopPropagation(); show(idx - 1); };
lb.querySelector('.lb-next').onclick = e => { e.stopPropagation(); show(idx + 1); };
lb.addEventListener('click', e => { if (e.target === lb) close(); });
document.addEventListener('keydown', e => {
  if (!lb.classList.contains('open')) return;
  if (e.key === 'Escape') close();
  if (e.key === 'ArrowLeft') show(idx - 1);
  if (e.key === 'ArrowRight') show(idx + 1);
});
