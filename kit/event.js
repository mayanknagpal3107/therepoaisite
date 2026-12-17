/* Repo event pages (/summit/, /awards/): mosaic, scroll ink-in, steps, timeline, apply.
   Each page sets window.EVENT = { name, short, logo, more } before loading this file. */
(() => {
const E = window.EVENT || {};
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/* theme */
const modeBtn = $('#mode');
const label = () => modeBtn && modeBtn.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
label();
if (modeBtn) modeBtn.onclick = () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; if (window.Repo && Repo.setTheme) Repo.setTheme(t); else localStorage.setItem('repo-theme', t); root.dataset.theme = t; label(); };
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => { const s = localStorage.getItem('repo-theme'); if (!s || s === 'system') { root.dataset.theme = e.matches ? 'dark' : 'light'; label(); } });
new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

/* toast */
let tt;
const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3400); };
document.addEventListener('click', e => { const a = e.target.closest('[data-soon]'); if (a) { e.preventDefault(); toast(a.dataset.soon); } });

/* the mirrored block mosaic, the same grid as the landing page */
const PX = [0, 24, 142, 378, 720], PY = [0, 94, 118, 236, 354, 472, 684, 708];
const PG = [[1, 0, 2, 0], [1, 0, 1, 0], [0, 2, 2, 1], [1, 0, 0, 1], [0, 2, 2, 1], [0, 2, 1, 2], [0, 0, 0, 1]];
function blocksOf(G) {
  const used = G.map(r => r.map(() => false)), out = [];
  for (let j = 0; j < G.length; j++) for (let i = 0; i < 4; i++) {
    const v = G[j][i]; if (!v || used[j][i]) continue;
    let i2 = i; while (i2 + 1 < 4 && G[j][i2 + 1] === v && !used[j][i2 + 1]) i2++;
    let j2 = j; while (j2 + 1 < G.length && G[j2 + 1].slice(i, i2 + 1).every((c, d) => c === v && !used[j2 + 1][i + d])) j2++;
    for (let yy = j; yy <= j2; yy++) for (let xx = i; xx <= i2; xx++) used[yy][xx] = true;
    out.push({ v, x: PX[i], y: PY[j], w: PX[i2 + 1] - PX[i], h: PY[j2 + 1] - PY[j] });
  }
  return out;
}
const B = blocksOf(PG), C = ['var(--ev-g)', 'var(--ev-d)', 'var(--ev-l)'];
const mosaic = () => {
  let s = `<rect width="1440" height="708" fill="${C[0]}"/>`, k = 0;
  B.forEach(r => {
    s += `<rect class="b" style="--i:${k++}" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${C[r.v]}"/>`;
    s += `<rect class="b" style="--i:${k++}" x="${1440 - r.x - r.w}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${C[r.v]}"/>`;
  });
  return `<svg viewBox="0 0 1440 708" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;
};
$$('[data-mosaic]').forEach(el => el.insertAdjacentHTML('afterbegin', mosaic()));

/* apply: one Repo account, then the form (placeholder for now) */
$$('[data-apply]').forEach(b => b.addEventListener('click', () => {
  const ok = () => toast(`Thanks${window.Repo && Repo.user() ? ', ' + Repo.user().name.split(' ')[0] : ''}. The ${E.short} nomination form opens here soon.`);
  if (window.Repo) Repo.require(ok, { reason: `Sign in to apply to ${E.name}`, sub: 'One Repo account for the Summit, the Awards and the platform.' }); else ok();
}));

/* thesis: split into words, ink in with scroll */
const say = $('#say');
let words = [];
if (say) {
  const walk = (node, a) => [...node.childNodes].map(n => {
    if (n.nodeType === 3) return n.textContent.split(/(\s+)/).map(w => /^\s+$/.test(w) || !w ? w : `<span class="w${a ? ' a' : ''}">${w}</span>`).join('');
    return walk(n, n.hasAttribute && n.hasAttribute('data-a'));
  }).join('');
  say.setAttribute('aria-label', say.textContent.trim());
  say.innerHTML = walk(say, false);
  words = [...say.querySelectorAll('.w')];
}

/* steps lift in */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .2 });
$$('.steps').forEach(s => { [...s.children].forEach((li, i) => li.style.setProperty('--i', i)); io.observe(s); });

/* one scroll loop: nav, thesis, timeline, section links */
const nav = $('#nav'), dates = $('.dates');
const secs = $$('.nav .links a').map(a => [a, document.getElementById(a.getAttribute('href').slice(1))]).filter(x => x[1]);
let ticking = false;
function onScroll() {
  ticking = false;
  nav.classList.toggle('scrolled', scrollY > 8);
  if (say && !reduce) {
    const st = say.closest('.stage'), r = st.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - innerHeight)), n = words.length, spread = 2.5;
    words.forEach((w, i) => w.classList.toggle('on', clamp((p * 1.25 * (n - 1 + spread) - i) / spread) > .5));
  }
  if (dates) {
    const r = dates.getBoundingClientRect(), p = clamp((innerHeight * .75 - r.top) / (r.height + innerHeight * .3));
    dates.style.setProperty('--p', p.toFixed(3));
    const items = [...dates.children]; items.forEach((li, i) => li.classList.toggle('on', p >= i / Math.max(1, items.length - 1) - .001 && p > 0));
  }
  let cur = null;
  secs.forEach(([a, s]) => { const r = s.getBoundingClientRect(); if (r.top < innerHeight * .45 && r.bottom > innerHeight * .3) cur = a; });
  secs.forEach(([a]) => a.classList.toggle('on', a === cur));
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll);
onScroll();
})();
