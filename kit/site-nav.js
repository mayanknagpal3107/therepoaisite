/* =====================================================================
   The Repo: one top nav for the whole site.
   Static page:  <header class="rn" id="nav" data-rn="awards">[page extras]</header>
                 <script src="/kit/site-nav.js"></script>   (right after it, not deferred)
   JS-built page: RepoNav.html({ current, extra, id, cls, modeAttrs })
   Links: Awards, Summit, Thesis, Originals, Second Brain / Platform (Skills live inside it). Right: page extras,
   Admin, light/dark, and the shared sign-in (kit/account.js fills
   [data-repo-shell]). The page keeps its own #mode click handler; pass
   data-rn-theme="self" when it has none.

   FOCUS FLOWS (Jury app, Second Brain owner, Community): put data-focus="jury" |
   "owner" | "community" on <html>, or pass ?focus=owner in the URL. The bar then
   shows only the Repo mark, the flow's name, page extras, light/dark and the
   account: no site links, no Admin, no apps launcher. These people only ever see
   their own flow. Map of every journey: /flows/.
   ===================================================================== */
(() => {
const LINKS = [
  ['awards', 'Awards', '/awards/'],
  ['summit', 'Summit', '/summit/'],
  ['thesis', 'Thesis', '/thesis/'],
  ['originals', 'Originals', '/originals/'],
  ['platform', 'Second Brain / Platform', '/second-brain/']
];
const MOON = '<svg class="rn-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
const SUN = '<svg class="rn-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const MENU = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';

const FOCUS = {
  jury: { label: 'Jury', home: '/jury/' },
  owner: { label: 'Your second brain', home: '/second-brain/studio/', links: ['awards', 'summit', 'originals'] },
  community: { label: 'Community', home: '/community/', links: ['awards', 'summit', 'thesis', 'originals', 'platform'] },
  admin: { label: 'Admin', home: '/admin/' }
};
const root = document.documentElement;
try { const f = new URLSearchParams(location.search).get('focus'); if (f) root.dataset.focus = f; } catch {}
/* EMBED: ?embed=1 = this page is shown inside the admin portal (/admin/). Its own top bar goes,
   the portal's bar stays. Sticky offsets that assumed a 64px bar drop to 0. */
try {
  if (new URLSearchParams(location.search).get('embed') === '1') {
    root.dataset.embed = '1';
    const st = document.createElement('style');
    st.textContent = 'html[data-embed] header.rn,html[data-embed] #hdr{display:none!important}html[data-embed] .side,html[data-embed] .mtabs{top:0!important}html[data-embed] .side{height:100vh!important}html[data-embed] .sh,html[data-embed] .si{min-height:100vh!important}@media(max-width:960px){html[data-embed] .side{height:auto!important}}';
    document.head.appendChild(st);
  }
} catch {}
const focus = () => FOCUS[root.dataset.focus] ? root.dataset.focus : '';

function guess() {
  const p = location.pathname;
  if (p.startsWith('/awards')) return 'awards';
  if (p.startsWith('/summit')) return 'summit';
  if (p.startsWith('/thesis')) return 'thesis';
  if (p.startsWith('/originals')) return 'originals';
  if (p.startsWith('/second-brain') || p.startsWith('/wisdom-circle')) return 'platform';
  if (p.startsWith('/skills')) return 'platform';
  if (p.startsWith('/admin')) return 'admin';
  return '';
}

function inner({ current = guess(), extra = '', modeAttrs = 'id="mode"', noAdmin = false } = {}) {
  const F = focus();
  if (F) {
    const f = FOCUS[F], home = F === 'owner' ? f.home + location.search.replace(/[?&]focus=[^&]*/, '').replace(/^&/, '?') : f.home;
    const fl = (f.links || []).map(k => LINKS.find(l => l[0] === k)).filter(Boolean).map(([k, t, h]) => `<a href="${h}"${k === current ? ' aria-current="page"' : ''}>${t}</a>`).join('');
    return `<a class="rn-brand rn-focus" href="${home}" aria-label="${f.label} home"><img src="/kit/logo/repo.svg" alt=""><span>The Repo</span><b>${f.label}</b></a>
  ${fl ? `<nav class="rn-links" aria-label="Main">${fl}</nav>` : ''}
  <span class="rn-sp"></span>
  <span class="rn-right">
    ${extra ? `<span class="rn-extra">${extra}</span>` : ''}
    <button class="rn-ib rn-mode" type="button" ${modeAttrs} aria-label="Switch light or dark">${MOON}${SUN}</button>
    <span data-repo-shell></span>
    ${fl ? `<button class="rn-ib rn-menu" type="button" aria-label="Menu" aria-expanded="false">${MENU}</button>` : ''}
  </span>${fl ? `<div class="rn-panel" hidden><nav aria-label="Main">${fl}</nav></div>` : ''}`;
  }
  const links = LINKS.map(([k, t, h]) => `<a href="${h}"${k === current ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  return `<a class="rn-brand" href="/" aria-label="The Repo home"><img src="/kit/logo/repo.svg" alt=""><span>The Repo</span></a>
  <nav class="rn-links" aria-label="Main">${links}</nav>
  <span class="rn-sp"></span>
  <span class="rn-right">
    ${extra ? `<span class="rn-extra">${extra}</span>` : ''}
    ${noAdmin ? '' : `<a class="rn-admin" href="/admin/"${current === 'admin' ? ' aria-current="page"' : ''}>Admin</a>`}
    <button class="rn-ib rn-mode" type="button" ${modeAttrs} aria-label="Switch light or dark">${MOON}${SUN}</button>
    <span data-repo-shell></span>
    <button class="rn-ib rn-menu" type="button" aria-label="Menu" aria-expanded="false">${MENU}</button>
  </span>
  <div class="rn-panel" hidden><nav aria-label="Main">${links}${noAdmin ? '' : `<a href="/admin/"${current === 'admin' ? ' aria-current="page"' : ''}>Admin</a>`}</nav></div>`;
}

function html(o = {}) {
  return `<header class="rn ${o.cls || ''}" ${o.id ? `id="${o.id}"` : ''}>${inner(o)}</header>`;
}

function mount(h) {
  if (h.dataset.rnReady) return;
  const extra = h.innerHTML.trim();
  const self = h.dataset.rnTheme === 'self';
  h.innerHTML = inner({ current: h.dataset.rn || guess(), extra, modeAttrs: self ? 'data-rn-self' : 'id="mode"' });
  h.classList.add('rn'); h.dataset.rnReady = '1';
}

function setTheme(t) {
  if (window.Repo && Repo.setTheme) Repo.setTheme(t); else localStorage.setItem('repo-theme', t);
  document.documentElement.dataset.theme = t;
}

document.addEventListener('click', e => {
  const m = e.target.closest('.rn-menu');
  if (m) {
    const p = m.closest('.rn').querySelector('.rn-panel'), open = p.hidden;
    p.hidden = !open; m.setAttribute('aria-expanded', open);
    return;
  }
  if (e.target.closest('[data-rn-self]')) { setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); return; }
  document.querySelectorAll('.rn-panel:not([hidden])').forEach(p => { if (!p.contains(e.target)) { p.hidden = true; p.closest('.rn').querySelector('.rn-menu').setAttribute('aria-expanded', 'false'); } });
});
addEventListener('scroll', () => document.querySelectorAll('.rn').forEach(h => h.classList.toggle('rn-sc', scrollY > 8)), { passive: true });

if (!document.querySelector('link[href="/kit/site-nav.css"]')) {
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/kit/site-nav.css'; document.head.appendChild(l);
}
document.querySelectorAll('header[data-rn]').forEach(mount);
/* Ask Repo: the site answers questions about The Repo. Public pages only; kit/ask.js decides where. */
if (!focus() && !root.dataset.embed && !root.dataset.focus && !location.pathname.startsWith('/ask') && !document.querySelector('script[src="/kit/ask.js"]')) {
  const a = document.createElement('script'); a.src = '/kit/ask.js'; a.defer = true; document.head.appendChild(a);
}
window.RepoNav = { html, inner, mount, LINKS, focus, FOCUS };
})();
