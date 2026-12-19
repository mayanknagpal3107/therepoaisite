/* Repo event pages (/summit/, /awards/, /awards/categories/, each award page).
   Page sets window.EVENT = { name, short } before this file. Awards pages also load /awards/data.js first. */
(() => {
const E = window.EVENT || {};
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- theme ---------- */
const modeBtn = $('#mode');
const label = () => modeBtn && modeBtn.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
label();
if (modeBtn) modeBtn.onclick = () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; if (window.Repo && Repo.setTheme) Repo.setTheme(t); else localStorage.setItem('repo-theme', t); root.dataset.theme = t; label(); };
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => { const s = localStorage.getItem('repo-theme'); if (!s || s === 'system') { root.dataset.theme = e.matches ? 'dark' : 'light'; label(); } });
new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

/* ---------- toast ---------- */
let tt;
const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3800); };
document.addEventListener('click', e => { const a = e.target.closest('[data-soon]'); if (a) { e.preventDefault(); toast(a.dataset.soon); } });

/* ---------- apply and nominate: open the Repo login (LinkedIn, ChatGPT or email), then the form ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-apply], [data-nominate]'); if (!b) return;
  e.preventDefault();
  const nom = b.hasAttribute('data-nominate'), award = b.dataset.award || '';
  // Applying for an award has its own flow: sign in, check your profile, then the application.
  // From an award's page that award is pre-selected; from the Awards landing page nothing is.
  if (!nom && E.short === 'Awards') {
    const a = (window.AWARDS || []).find(x => x.name === award) || (window.AWARDS || []).find(x => location.pathname.includes('/categories/' + x.slug + '/'));
    location.href = '/awards/apply/' + (a && a.entry !== 'none' ? '?award=' + a.slug : '');
    return;
  }
  // Applying for the Summit: sign in, then the Summit application (/summit/apply/).
  if (!nom && E.short === 'Summit') { location.href = '/summit/apply/'; return; }
  const what = nom ? `nominate someone${award ? ' for ' + award : ''}` : `apply${award ? ' for ' + award : ' to ' + E.name}`;
  const ok = () => { const u = window.Repo && Repo.user(); toast(`You're signed in${u ? ', ' + u.name.split(' ')[0] : ''}. The form to ${what} opens here next.`); };
  if (window.Repo) Repo.require(ok, { reason: nom ? 'Sign in to nominate someone' : `Sign in to apply${award ? ' for ' + award : ''}`, sub: `One Repo account for the Awards, the Summit and the platform. Continue with LinkedIn, ChatGPT or your email.` });
  else ok();
});

/* ---------- the mirrored block mosaic, the same grid as the landing page ---------- */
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
$$('[data-mosaic]').forEach(el => {
  let s = `<rect width="1440" height="708" fill="${C[0]}"/>`, k = 0;
  B.forEach(r => {
    s += `<rect class="b" style="--i:${k++}" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${C[r.v]}"/>`;
    s += `<rect class="b" style="--i:${k++}" x="${1440 - r.x - r.w}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${C[r.v]}"/>`;
  });
  el.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 1440 708" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`);
});

/* ---------- award glyphs: each award gets its own small mirrored mosaic, in its family's colours ---------- */
const FAM_C = {
  grand: ['#0a0a0a', '#c1151b', '#ff8a8e'], craft: ['#42102f', '#c1151b', '#f3d6d4'], outliers: ['#0a0a0a', '#f3d6d4', '#c1151b'],
  breakthroughs: ['#c1151b', '#0a0a0a', '#42102f'], angels: ['#f3d6d4', '#c1151b', '#42102f'],
  mono: ['var(--pg-3)', 'var(--pg-ghost)', 'color-mix(in srgb, var(--pg-ink) 30%, var(--pg-3))']
};
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
function glyph(slug, family, cls = 'glyph') {
  const col = FAM_C[family] || FAM_C.grand; let h = hash(slug), s = `<rect width="6" height="6" style="fill:${col[0]}"/>`, k = 0;
  for (let y = 0; y < 6; y++) for (let x = 0; x < 3; x++) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; const v = h % 5;
    if (v < 2) continue; const f = col[v === 4 ? 2 : 1];
    s += `<rect class="b" style="--i:${k++};fill:${f}" x="${x}" y="${y}" width="1" height="1"/><rect class="b" style="--i:${k++};fill:${f}" x="${5 - x}" y="${y}" width="1" height="1"/>`;
  }
  return `<svg class="${cls}" viewBox="0 0 6 6" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`;
}
window.RepoGlyph = glyph;
const AW = window.AWARDS || [], FAMS = window.AWARD_FAMILIES || [];
const famOf = id => FAMS.find(f => f.id === id) || { name: '' };
$$('[data-glyph]').forEach(el => { const a = AW.find(x => x.slug === el.dataset.glyph); if (a) el.outerHTML = glyph(a.slug, a.family, el.getAttribute('class') || 'glyph'); });

/* placeholder people: a mosaic portrait until names are confirmed */
$$('[data-person]').forEach((el, i) => { el.innerHTML = glyph('person-' + el.dataset.person + i, 'mono').replace('class="glyph"', 'class="pg"'); });

/* ---------- award cards ---------- */
const ARR = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const url = a => `/awards/categories/${a.slug}/`;
function card(a, i) {
  const acts = a.entry === 'none'
    ? `<span class="no">No entry. The Grand Jury chooses it from the shortlist.</span><a href="${url(a)}">See the criteria</a>`
    : a.entry === 'founder'
      ? `<button type="button" data-nominate data-award="${esc(a.name)}">Nominate your angel</button><a href="${url(a)}">See the criteria</a>`
      : `<button type="button" data-apply data-award="${esc(a.name)}">Apply</button><button type="button" data-nominate data-award="${esc(a.name)}">Nominate</button><a href="${url(a)}">See the criteria</a>`;
  return `<article class="card" style="--i:${i}"><div class="top">${glyph(a.slug, a.family)}<span class="tag">${esc(famOf(a.family).name)}</span></div>
    <h4><a href="${url(a)}">${esc(a.name)}</a></h4><p>${esc(a.line)}</p><div class="acts">${acts}</div></article>`;
}
const finder = $('#finder');
if (finder && AW.length) {
  const list = $('#awardList'), q = $('#q'), cnt = $('#count'), preview = list.dataset.mode === 'preview';
  const PICK = ['builder-of-the-year', 'product', 'design', 'the-unpopular-decision', 'agent-of-the-year', 'first-angel-cheque'];
  let fam = new URLSearchParams(location.search).get('family') || 'all';
  const chips = $$('#chips button');
  const render = () => {
    const t = q.value.trim().toLowerCase();
    chips.forEach(b => b.setAttribute('aria-pressed', b.dataset.f === fam));
    let items = AW.filter(a => (fam === 'all' || a.family === fam) && (!t || (a.name + ' ' + a.line + ' ' + a.tags + ' ' + famOf(a.family).name).toLowerCase().includes(t)));
    const isPreview = preview && !t && fam === 'all';
    if (isPreview) items = PICK.map(s => AW.find(a => a.slug === s)).filter(Boolean);
    cnt.textContent = isPreview ? `6 of ${AW.length} awards` : `${items.length} of ${AW.length} awards`;
    if (!items.length) { list.innerHTML = `<p class="empty">No award matches “${esc(q.value)}”. Try a function, like design or growth.</p>`; return; }
    if (isPreview) { list.innerHTML = `<div class="cards">${items.map(card).join('')}</div>`; return; }
    let i = 0;
    list.innerHTML = FAMS.filter(f => items.some(a => a.family === f.id)).map(f =>
      `<section class="fam"><div class="fam-h"><h3>${esc(f.name)}</h3><p>${esc(f.line)}</p></div><div class="cards">${items.filter(a => a.family === f.id).map(a => card(a, i++)).join('')}</div></section>`).join('');
  };
  chips.forEach(b => b.onclick = () => { fam = b.dataset.f; render(); });
  q.addEventListener('input', render);
  render();
}

/* ---------- suggest awards: describe the work in a sentence ---------- */
const sg = $('#suggest');
if (sg && AW.length) {
  const stop = new Set('a an the and or of to in for on with at by from i we my our is was it that this as be are were have has had built build made make work job team company'.split(' '));
  sg.onsubmit = e => {
    e.preventDefault();
    const words = sg.querySelector('input').value.toLowerCase().split(/[^a-z0-9-]+/).filter(w => w.length > 2 && !stop.has(w));
    const out = sg.querySelector('.out');
    if (!words.length) { out.innerHTML = '<em>Tell us a little more: what you built, decided or made possible.</em>'; return; }
    const scored = AW.filter(a => a.entry !== 'none').map(a => {
      const hay = (a.name + ' ' + a.line + ' ' + a.tags).toLowerCase();
      return [a, words.reduce((s, w) => s + (hay.includes(w) ? (a.tags.includes(w) ? 2 : 1) : (w.length > 4 && hay.includes(w.slice(0, 5)) ? 1 : 0)), 0)];
    }).filter(x => x[1] > 0).sort((x, y) => y[1] - x[1]).slice(0, 3);
    out.innerHTML = scored.length
      ? `<em>Try these:</em>` + scored.map(([a], i) => `<a href="${url(a)}" style="--i:${i}">${glyph(a.slug, a.family)}${esc(a.name)}</a>`).join('')
      : `<em>Nothing obvious. Start with <a href="/awards/categories/the-unpopular-decision/" style="--i:0">The Unpopular Decision</a> or browse all the awards.</em>`;
  };
}

/* ---------- headline: split into words that rise in on load ---------- */
$$('[data-rise]').forEach(h => {
  let i = 0;
  const walk = (node, a) => [...node.childNodes].map(n => {
    if (n.nodeType === 3) return n.textContent.split(/(\s+)/).map(w => /^\s+$/.test(w) || !w ? w : `<span class="w${a ? ' a' : ''}"><i style="--i:${i++}">${esc(w)}</i></span>`).join('');
    return walk(n, n.hasAttribute && n.hasAttribute('data-a'));
  }).join('');
  h.setAttribute('aria-label', h.textContent.trim());
  h.innerHTML = walk(h, false);
});

/* ---------- thesis: words ink in with scroll ---------- */
const say = $('#say');
let words = [];
if (say) {
  const walk = (node, a) => [...node.childNodes].map(n => {
    if (n.nodeType === 3) return n.textContent.split(/(\s+)/).map(w => /^\s+$/.test(w) || !w ? w : `<span class="w${a ? ' a' : ''}">${esc(w)}</span>`).join('');
    return walk(n, n.hasAttribute && n.hasAttribute('data-a'));
  }).join('');
  say.setAttribute('aria-label', say.textContent.trim());
  say.innerHTML = walk(say, false);
  words = [...say.querySelectorAll('.w')];
}

/* ---------- close: words rise in ---------- */
const big = $('.close .big');
if (big) {
  let i = 0;
  const wrap = (n, a) => [...n.childNodes].map(c => {
    if (c.nodeType === 3) return c.textContent.split(/(\s+)/).map(w => /^\s+$/.test(w) || !w ? w : `<span class="w${a ? ' a' : ''}" style="--i:${i++}">${esc(w)}</span>`).join('');
    return wrap(c, c.hasAttribute && c.hasAttribute('data-a'));
  }).join('');
  big.innerHTML = wrap(big, false);
}

/* ---------- reveal-on-enter ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .2 });
$$('.beliefs, .people, .field, .room, .art, .close').forEach(el => { [...el.children].forEach((c, i) => c.style.setProperty('--i', i)); io.observe(el); });
const one = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); one.unobserve(e.target); } }), { rootMargin: '0px 0px -35% 0px' });
$$('.principles li, .day li, .path li').forEach(li => one.observe(li));

/* ---------- the shortlist field, a few squares lit for the winners ---------- */
const field = $('.field');
if (field && !field.children.length) {
  const win = new Set(); let h = 7;
  while (win.size < 23) { h = (h * 48271) % 2147483647; win.add(h % 125); }
  field.innerHTML = Array.from({ length: 125 }, (_, i) => `<i class="${win.has(i) ? 'w' : ''}" style="--d:${i}"></i>`).join('');
}
/* a room of ten and a host */
const room = $('.room');
if (room && !room.querySelector('i')) {
  let s = '<i class="h" style="--x:0;--y:-41;--k:0"></i>';
  for (let k = 0; k < 10; k++) { const a = (k + 1) / 11 * Math.PI * 2 - Math.PI / 2; s += `<i style="--x:${(Math.cos(a) * 41).toFixed(1)};--y:${(Math.sin(a) * 41).toFixed(1)};--k:${k + 1}"></i>`; }
  room.insertAdjacentHTML('beforeend', s);
}

/* ---------- one scroll loop ---------- */
const nav = $('#nav'), mbar = $('#mbar'), hero = $('.hero, .aw-hero');
const fills = $$('.dates, .day');
let ticking = false;
function onScroll() {
  ticking = false;
  nav.classList.toggle('scrolled', scrollY > 8);
  if (mbar) mbar.classList.toggle('on', scrollY > (hero ? hero.offsetHeight * .5 : 300));
  if (say && !reduce) {
    const st = say.closest('.stage'), r = st.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - innerHeight)), n = words.length, spread = 2.5;
    words.forEach((w, i) => w.classList.toggle('on', clamp((p * 1.25 * (n - 1 + spread) - i) / spread) > .5));
  }
  fills.forEach(el => {
    const r = el.getBoundingClientRect(), p = clamp((innerHeight * .65 - r.top) / r.height);
    el.style.setProperty('--p', p.toFixed(3));
    if (el.classList.contains('dates')) { const items = [...el.children]; items.forEach((li, i) => li.classList.toggle('on', p > 0 && p >= i / Math.max(1, items.length - 1) - .02)); }
  });
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll);
onScroll();
})();
