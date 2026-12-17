/* =====================================================================
   Repo account + shared shell. ONE login for the whole site.
   Load on any page:  <script src="/kit/account.js" defer></script>
   Then put  <span data-repo-shell></span>  in the page header: it fills
   with the Repo apps launcher and the account button (or "Sign in").

   Prototype: the account lives in this browser (localStorage "repo-account").
   Nothing is sent anywhere. Swap signIn()/signOut() for a real auth
   provider later; every page only talks to window.Repo.

   window.Repo API
     Repo.user()                -> account object or null
     Repo.signIn({reason, sub, then})  opens the shared sign-in sheet
     Repo.require(cb, opts)     runs cb now if signed in, else after sign-in
     Repo.signOut()
     Repo.update(patch)         edit name, role, stage, city
     Repo.isAdmin() / Repo.setAdmin(bool)
     Repo.requireAdmin(cb)      gate for admin pages
     Repo.tier() / Repo.setTier('public' | 'outer' | 'inner')   access circle, for the community later
     Repo.on(fn)                called with the user whenever it changes (also across tabs)
     Repo.setTheme('light' | 'dark' | 'system')
     Repo.APPS                  the ecosystem map used by the launcher
   ===================================================================== */
(() => {
if (window.Repo) return;
const KEY = 'repo-account';
const root = document.documentElement;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- the ecosystem: one list drives the launcher, account page and home ---------- */
const APPS = [
  { id: 'home', name: 'Home', href: '/', sub: 'Repo, start here', icon: 'home' },
  { id: 'brain', name: 'Second Brain', href: '/second-brain/', sub: 'Ask founders\u2019 second brains', icon: 'brain', group: 'Build' },
  { id: 'circle', name: 'Wisdom Circle', href: '/wisdom-circle/', sub: 'A council on one hard decision', icon: 'circle', group: 'Build' },
  { id: 'skills', name: 'Skills', href: '/skills/', sub: 'Founder skills and connectors', icon: 'skills', group: 'Build' },
  { id: 'awards', name: 'Awards', href: '/awards/', sub: 'Nominations close 8 February', icon: 'trophy', group: 'Belong' },
  { id: 'summit', name: 'Summit', href: '/summit/', sub: 'April–May 2027, Bengaluru', icon: 'users', group: 'Belong' },
  { id: 'community', name: 'Community', href: null, sub: 'Invite-only, coming soon', icon: 'users', soon: true, group: 'Belong' },
  { id: 'work', name: 'Working files', href: '/work/', sub: 'PRDs, deck and docs', icon: 'file' }
];
const ADMIN = [
  { name: 'Second Brain admin', href: '/second-brain/admin/', sub: 'Invites and owners', icon: 'shield' },
  { name: 'Wisdom Circle admin', href: '/wisdom-circle/admin/', sub: 'Create and edit councils', icon: 'gear' }
];
const P = {
  home: '<path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a2 2 0 0 0-3-1zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/>',
  circle: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="4" r="1.6"/><circle cx="19" cy="9" r="1.6"/><circle cx="17" cy="18" r="1.6"/><circle cx="7" cy="18" r="1.6"/><circle cx="5" cy="9" r="1.6"/>',
  skills: '<path d="M12 3c.5 4.5 4.5 8.5 9 9-4.5.5-8.5 4.5-9 9-.5-4.5-4.5-8.5-9-9 4.5-.5 8.5-4.5 9-9z"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a3 3 0 0 0 4 3M16 6h4v1a3 3 0 0 1-4 3M12 13v4M8 21h8M9 17h6v4H9z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0M16 4a3.5 3.5 0 0 1 0 7M18 20a7 7 0 0 0-2-5"/>',
  file: '<path d="M14 3H6v18h12V7l-4-4zM14 3v4h4"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  out: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  sys: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
};
const ic = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;
const DOTS = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="5" cy="5" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="12" cy="19" r="2"/><circle cx="19" cy="19" r="2"/></svg>';

/* ---------- state ---------- */
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } };
let U = read();
// one-time: adopt a sign-in made earlier inside Second Brain, so nobody has to sign in twice
if (!U) { try { const t = JSON.parse(localStorage.getItem('repo-twin-v1') || '{}'); if (t.user && t.user.name) { U = { ...t.user, via: 'Second Brain', admin: false, tier: 'public' }; localStorage.setItem(KEY, JSON.stringify(U)); } } catch {} }
/* Access circles. Public = anyone signed in. Outer = Awards/Summit shortlist (~150-200, can invite).
   Inner = award winners and invitees (30-50, ID verified). Pages can check Repo.tier() later. */
const TIERS = { public: 'Repo member', outer: 'Outer circle', inner: 'Inner circle' };
if (U && !U.tier) U.tier = 'public';
const subs = new Set();
const emit = () => { subs.forEach(f => { try { f(U); } catch (e) { console.error(e); } }); renderShells(); };
const write = u => { U = u; if (u) localStorage.setItem(KEY, JSON.stringify(u)); else localStorage.removeItem(KEY); emit(); };
addEventListener('storage', e => { if (e.key === KEY) { U = read(); emit(); } if (e.key === 'repo-theme') applyTheme(e.newValue); });

/* ---------- theme (same key every page already uses) ---------- */
function applyTheme(pref) { root.dataset.theme = pref === 'light' || pref === 'dark' ? pref : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); }
function setTheme(pref) { if (pref === 'system') localStorage.removeItem('repo-theme'); else localStorage.setItem('repo-theme', pref); applyTheme(pref); }

/* ---------- styles: self-contained so it looks the same on every page ---------- */
const css = `
:root{--ra-bg:#fff;--ra-ink:#1f1f1f;--ra-mute:#5f6368;--ra-line:#e3e3e3;--ra-soft:#f0f4f9;--ra-hov:#e9eef6;--ra-btn:#1f1f1f;--ra-btn-ink:#fff;--ra-sh:0 4px 8px 3px rgb(60 64 67/.15),0 1px 3px rgb(60 64 67/.3);--ra-scrim:rgb(32 33 36/.45);--ra-grad:linear-gradient(135deg,#4285f4,#9b72cb 55%,#d96570)}
:root[data-theme=dark]{--ra-bg:#1e1f20;--ra-ink:#e3e3e3;--ra-mute:#9aa0a6;--ra-line:#3c4043;--ra-soft:#282a2c;--ra-hov:#333537;--ra-btn:#e3e3e3;--ra-btn-ink:#1f1f1f;--ra-sh:0 4px 8px 3px rgb(0 0 0/.35),0 1px 3px rgb(0 0 0/.5);--ra-scrim:rgb(0 0 0/.6)}
[data-repo-shell]{display:inline-flex;align-items:center;gap:6px;flex:none}
.ra-ib{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:inherit;display:grid;place-items:center;cursor:pointer;padding:0;transition:background .15s}
.ra-ib:hover,.ra-ib[aria-expanded=true]{background:color-mix(in srgb,currentColor 9%,transparent)}
.ra-ib svg{width:20px;height:20px}
.ra-av{--s:32px;width:var(--s);height:var(--s);border-radius:50%;display:grid;place-items:center;color:#fff;font:500 calc(var(--s)*.4)/1 var(--font,'Google Sans',system-ui,sans-serif);background:var(--ra-grad);flex:none;position:relative;letter-spacing:.02em}
.ra-av.ring{box-shadow:0 0 0 2px var(--ra-bg),0 0 0 4px #9b72cb}
.ra-av .adm{position:absolute;right:-3px;bottom:-3px;width:15px;height:15px;border-radius:50%;background:#1a73e8;border:2px solid var(--ra-bg);display:grid;place-items:center}
.ra-av .adm svg{width:9px;height:9px;color:#fff;stroke-width:3}
.ra-in{height:40px;padding:0 18px;border-radius:999px;border:0;background:var(--ra-btn);color:var(--ra-btn-ink);font:500 14px/1 var(--font,'Google Sans',system-ui,sans-serif);cursor:pointer;white-space:nowrap;transition:transform .15s}
.ra-in:hover{transform:translateY(-1px)}
.ra-pop{position:fixed;z-index:1000;width:min(360px,calc(100vw - 16px));max-height:calc(100dvh - 80px);overflow:auto;background:var(--ra-bg);color:var(--ra-ink);border-radius:28px;box-shadow:var(--ra-sh);padding:10px;font-family:var(--font,'Google Sans',system-ui,sans-serif);animation:ra-in .18s cubic-bezier(.22,1,.36,1);-webkit-font-smoothing:antialiased}
@keyframes ra-in{from{opacity:0;transform:translateY(-6px) scale(.98)}to{opacity:1;transform:none}}
.ra-pop h4{font:500 12px/1 var(--font,'Google Sans',system-ui,sans-serif);color:var(--ra-mute);margin:14px 14px 8px;letter-spacing:.02em}
.ra-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px}
.ra-app{display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 6px 12px;border-radius:18px;text-decoration:none;color:inherit;text-align:center;font-size:13px;line-height:1.25;position:relative;transition:background .15s}
.ra-app:hover{background:var(--ra-soft)}
.ra-app.on{background:var(--ra-soft)}
.ra-app .g{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:var(--ra-soft);color:#4285f4}
.ra-app:nth-child(3n+2) .g{color:#9b72cb}.ra-app:nth-child(3n) .g{color:#d96570}
.ra-app.on .g,.ra-app:hover .g{background:var(--ra-bg)}
.ra-app .g svg{width:22px;height:22px}
.ra-app.ra-soon{opacity:.55;cursor:default}
.ra-app.ra-soon:hover{background:transparent}
.ra-app em{position:absolute;top:8px;right:8px;font:500 9.5px/1 var(--font,system-ui);font-style:normal;padding:3px 6px;border-radius:99px;background:var(--ra-soft);color:var(--ra-mute)}
.ra-row{display:flex;align-items:center;gap:14px;padding:11px 14px;border-radius:16px;text-decoration:none;color:inherit;font-size:14.5px;border:0;background:transparent;width:100%;text-align:left;cursor:pointer;font-family:inherit}
.ra-row:hover{background:var(--ra-soft)}
.ra-row svg{width:20px;height:20px;color:var(--ra-mute);flex:none}
.ra-row small{display:block;color:var(--ra-mute);font-size:12.5px;margin-top:2px}
.ra-me{display:flex;flex-direction:column;align-items:center;text-align:center;padding:18px 14px 14px;background:var(--ra-soft);border-radius:22px;margin-bottom:6px}
.ra-me b{font-weight:500;font-size:20px;margin-top:12px}
.ra-me span{color:var(--ra-mute);font-size:13.5px;margin-top:3px}
.ra-me a{margin-top:14px;height:38px;padding:0 18px;border:1px solid var(--ra-line);border-radius:999px;display:inline-flex;align-items:center;color:inherit;text-decoration:none;font-size:14px;background:var(--ra-bg)}
.ra-me a:hover{border-color:var(--ra-mute)}
.ra-seg{display:flex;gap:4px;margin:4px 10px 6px;padding:4px;border-radius:999px;background:var(--ra-soft)}
.ra-seg button{flex:1;height:34px;border:0;border-radius:999px;background:transparent;color:var(--ra-mute);font:500 13px/1 var(--font,system-ui);display:inline-flex;align-items:center;justify-content:center;gap:6px;cursor:pointer}
.ra-seg button svg{width:15px;height:15px}
.ra-seg button.on{background:var(--ra-bg);color:var(--ra-ink);box-shadow:0 1px 2px rgb(0 0 0/.12)}
.ra-hr{height:1px;background:var(--ra-line);margin:6px 8px}
.ra-foot{font-size:11.5px;color:var(--ra-mute);text-align:center;padding:10px 12px 6px}
.ra-scrim{position:fixed;inset:0;z-index:999;background:transparent}
.ra-scrim.dim{background:var(--ra-scrim);display:grid;place-items:center;padding:16px;animation:ra-fade .2s}
@keyframes ra-fade{from{opacity:0}}
.ra-sheet{position:relative;width:min(440px,100%);max-height:calc(100dvh - 32px);overflow:auto;background:var(--ra-bg);color:var(--ra-ink);border-radius:28px;padding:32px 28px 22px;box-shadow:var(--ra-sh);font-family:var(--font,'Google Sans',system-ui,sans-serif);animation:ra-in .25s cubic-bezier(.22,1,.36,1);-webkit-font-smoothing:antialiased}
.ra-sheet .x{position:absolute;top:12px;right:12px}
.ra-mark{display:flex;align-items:center;gap:10px;font-weight:600;font-size:18px;justify-content:center}
.ra-mark .repo-mark{width:26px}
.repo-mark{width:24px;height:auto;aspect-ratio:1;display:inline-block;flex:none;vertical-align:middle;border-radius:3px}
:root[data-theme=dark] .repo-mark{filter:invert(1)}
.ra-sheet h3{font:400 28px/1.15 var(--font,'Google Sans',system-ui,sans-serif);letter-spacing:-.02em;text-align:center;margin:18px 0 8px}
.ra-sheet h3 span{background:linear-gradient(90deg,#4285f4,#9b72cb,#d96570);-webkit-background-clip:text;background-clip:text;color:transparent}
.ra-sheet p.s{color:var(--ra-mute);text-align:center;margin:0 0 18px;font-size:15px;line-height:1.45}
.ra-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:0 0 20px}
.ra-chips span{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border-radius:99px;background:var(--ra-soft);font-size:12.5px;color:var(--ra-ink)}
.ra-chips span svg{width:14px;height:14px;color:#9b72cb}
.ra-chips span.ra-soon{color:var(--ra-mute)}
.ra-sso{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:48px;border-radius:999px;border:1px solid var(--ra-line);background:var(--ra-bg);color:var(--ra-ink);font:500 15px/1 var(--font,system-ui);cursor:pointer;margin-bottom:10px;transition:background .15s}
.ra-sso:hover{background:var(--ra-soft)}
.ra-sso svg{width:18px;height:18px}
.ra-sso .li{width:20px;height:20px;border-radius:4px;background:#0a66c2;color:#fff;font:700 12px/20px system-ui;text-align:center}
.ra-sso .gp{width:20px;height:20px;border-radius:50%;background:#10a37f;position:relative}.ra-sso .gp::after{content:'';position:absolute;inset:5px;border:2px solid #fff;border-radius:50%}
.ra-or{display:flex;align-items:center;gap:12px;color:var(--ra-mute);font-size:12.5px;margin:14px 0}
.ra-or:before,.ra-or:after{content:"";flex:1;height:1px;background:var(--ra-line)}
.ra-f{margin-bottom:14px}
.ra-f label{display:block;font-size:13px;color:var(--ra-mute);margin:0 0 6px 4px}
.ra-f input{width:100%;box-sizing:border-box;height:50px;border-radius:16px;border:1px solid var(--ra-line);background:var(--ra-bg);color:var(--ra-ink);padding:0 16px;font:400 16px/1 var(--font,system-ui);outline:none}
.ra-f input:focus{border-color:#4285f4;box-shadow:0 0 0 3px rgb(66 133 244/.2)}
.ra-pills{display:flex;flex-wrap:wrap;gap:6px}
.ra-pills button{height:36px;padding:0 14px;border-radius:99px;border:1px solid var(--ra-line);background:transparent;color:var(--ra-ink);font:400 14px/1 var(--font,system-ui);cursor:pointer}
.ra-pills button.on{background:var(--ra-ink);color:var(--ra-bg);border-color:var(--ra-ink)}
.ra-go{width:100%;height:50px;border-radius:999px;border:0;background:var(--ra-btn);color:var(--ra-btn-ink);font:500 16px/1 var(--font,system-ui);cursor:pointer;margin-top:4px}
.ra-go.grad{background:linear-gradient(90deg,#4285f4,#9b72cb,#d96570);color:#fff}
.ra-fine{font-size:12px;color:var(--ra-mute);text-align:center;margin:14px 0 0;line-height:1.45}
.ra-steps{display:flex;justify-content:center;gap:6px;margin-top:14px}
.ra-steps i{width:22px;height:4px;border-radius:9px;background:var(--ra-line)}
.ra-steps i.on{background:linear-gradient(90deg,#4285f4,#9b72cb)}
.ra-toast{position:fixed;left:50%;bottom:24px;transform:translate(-50%,20px);opacity:0;z-index:1001;background:var(--ra-btn);color:var(--ra-btn-ink);padding:12px 18px;border-radius:14px;font:500 14px/1.2 var(--font,system-ui);transition:.25s cubic-bezier(.22,1,.36,1);pointer-events:none}
.ra-toast.on{opacity:1;transform:translate(-50%,0)}
@media (max-width:560px){
  .ra-pop{left:8px!important;right:8px!important;top:auto!important;bottom:8px;width:auto;max-height:80dvh;border-radius:28px;padding-bottom:max(10px,env(safe-area-inset-bottom));animation:ra-up .25s cubic-bezier(.22,1,.36,1)}
  .ra-scrim{background:var(--ra-scrim)}
  .ra-scrim.dim{align-items:end;padding:0}
  .ra-sheet{width:100%;border-radius:28px 28px 0 0;padding:28px 20px max(20px,env(safe-area-inset-bottom));animation:ra-up .3s cubic-bezier(.22,1,.36,1)}
  .ra-in{height:36px;padding:0 14px;font-size:13.5px}
  .ra-ib{width:38px;height:38px}
}
@keyframes ra-up{from{transform:translateY(30px);opacity:0}}
@media (prefers-reduced-motion:reduce){.ra-pop,.ra-sheet,.ra-scrim.dim{animation:none}.ra-toast{transition:none}}
`;
const st = document.createElement('style'); st.id = 'repo-account-css'; st.textContent = css; document.head.appendChild(st);

/* ---------- helpers ---------- */
const initials = n => String(n || '?').split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase();
const avatar = (u, s = 32, ring = false) => `<span class="ra-av ${ring ? 'ring' : ''}" style="--s:${s}px">${esc(initials(u.name))}${u.admin ? `<span class="adm">${ic('shield')}</span>` : ''}</span>`;
const here = () => { const p = location.pathname; return APPS.filter(a => a.href && a.href !== '/').find(a => p.startsWith(a.href))?.id || (p === '/' ? 'home' : p.startsWith('/account') ? 'account' : ''); };
let tt;
function toast(msg) { let t = document.querySelector('.ra-toast'); if (!t) { t = document.createElement('div'); t.className = 'ra-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2400); }

/* ---------- popovers (launcher + account menu) ---------- */
let openPop = null;
function closePop() { if (!openPop) return; openPop.scrim.remove(); openPop.pop.remove(); openPop.btn.setAttribute('aria-expanded', 'false'); const b = openPop.btn; openPop = null; b.focus({ preventScroll: true }); }
function popover(btn, html) {
  const was = openPop && openPop.btn === btn; closePop(); if (was) return null;
  const scrim = document.createElement('div'); scrim.className = 'ra-scrim'; scrim.onclick = closePop;
  const pop = document.createElement('div'); pop.className = 'ra-pop'; pop.setAttribute('role', 'dialog'); pop.innerHTML = html;
  document.body.append(scrim, pop);
  const r = btn.getBoundingClientRect();
  pop.style.top = (r.bottom + 8) + 'px'; pop.style.right = Math.max(8, innerWidth - r.right - 4) + 'px';
  btn.setAttribute('aria-expanded', 'true');
  openPop = { scrim, pop, btn };
  pop.addEventListener('click', e => { if (e.target.closest('a[href]')) closePop(); });
  return pop;
}
addEventListener('keydown', e => { if (e.key === 'Escape') { if (openPop) closePop(); else closeSheet(); } });
addEventListener('resize', () => { if (openPop && innerWidth > 560) closePop(); });

function launcher(btn) {
  const cur = here();
  const tile = a => a.soon
    ? `<span class="ra-app ra-soon" title="${esc(a.sub)}"><em>Soon</em><span class="g">${ic(a.icon)}</span>${esc(a.name)}</span>`
    : `<a class="ra-app ${cur === a.id ? 'on' : ''}" href="${a.href}" title="${esc(a.sub)}"><span class="g">${ic(a.icon)}</span>${esc(a.name)}</a>`;
  popover(btn, `<h4>Repo apps</h4><div class="ra-grid">${APPS.map(tile).join('')}</div>
    ${U && U.admin ? `<div class="ra-hr"></div><h4>Admin</h4>${ADMIN.map(a => `<a class="ra-row" href="${a.href}">${ic(a.icon)}<span>${esc(a.name)}<small>${esc(a.sub)}</small></span></a>`).join('')}` : ''}
    <div class="ra-foot">${U ? 'One Repo account works across every app.' : '<a href="#" data-ra="signin" style="color:inherit">Sign in</a> once to use every Repo app.'}</div>`);
}
function accountMenu(btn) {
  const pref = localStorage.getItem('repo-theme') || 'system';
  const pop = popover(btn, `<div class="ra-me">${avatar(U, 72, true)}<b>Hi, ${esc(U.name.split(' ')[0])}!</b><span>${esc(TIERS[U.tier || 'public'])} \u00b7 ${esc([U.role, U.stage, U.city].filter(Boolean).join(' \u00b7 '))}</span>${U.email ? `<span>${esc(U.email)}</span>` : ''}<a href="/account/">Manage your Repo account</a></div>
    <a class="ra-row" href="/second-brain/#chats">${ic('brain')}<span>My chats<small>Second Brain</small></span></a>
    <a class="ra-row" href="/second-brain/studio/">${ic('user')}<span>My second brain<small>Studio and memory</small></span></a>
    <a class="ra-row" href="/wisdom-circle/">${ic('circle')}<span>My councils<small>Wisdom Circle</small></span></a>
    ${U.admin ? `<a class="ra-row" href="/second-brain/admin/">${ic('shield')}<span>Admin<small>Second Brain and Wisdom Circle</small></span></a>` : ''}
    <div class="ra-hr"></div>
    <div class="ra-seg" role="group" aria-label="Theme">${[['system', 'sys', 'Auto'], ['light', 'sun', 'Light'], ['dark', 'moon', 'Dark']].map(([k, i, t]) => `<button data-th="${k}" class="${pref === k ? 'on' : ''}" aria-pressed="${pref === k}">${ic(i)}${t}</button>`).join('')}</div>
    <button class="ra-row" data-ra="out">${ic('out')}<span>Sign out of Repo</span></button>
    <div class="ra-foot">Demo account, saved only in this browser.</div>`);
  if (!pop) return;
  pop.querySelectorAll('[data-th]').forEach(b => b.onclick = () => { setTheme(b.dataset.th); pop.querySelectorAll('[data-th]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); });
}

/* ---------- shells: any [data-repo-shell] on the page ---------- */
function shellHTML() {
  return `<button class="ra-ib" data-ra="apps" aria-label="Repo apps" aria-haspopup="dialog" aria-expanded="false" title="Repo apps">${DOTS}</button>` +
    (U ? `<button class="ra-ib" data-ra="me" aria-label="Your Repo account: ${esc(U.name)}" aria-haspopup="dialog" aria-expanded="false" title="${esc(U.name)}">${avatar(U, 32)}</button>`
       : `<button class="ra-in" data-ra="signin">Sign in</button>`);
}
function renderShells() { document.querySelectorAll('[data-repo-shell]').forEach(el => { el.innerHTML = shellHTML(); el.dataset.ready = '1'; }); }
function mountNew() { document.querySelectorAll('[data-repo-shell]:not([data-ready])').forEach(el => { el.innerHTML = shellHTML(); el.dataset.ready = '1'; }); }
new MutationObserver(mountNew).observe(document.documentElement, { childList: true, subtree: true });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ra]'); if (!b) return;
  const a = b.dataset.ra;
  if (a === 'apps') launcher(b);
  else if (a === 'me') accountMenu(b);
  else if (a === 'signin') { e.preventDefault(); closePop(); signIn(); }
  else if (a === 'out') { closePop(); signOut(); }
});

/* ---------- sign-in sheet ---------- */
let sheetScrim = null, sheetDone = null;
function closeSheet() { if (!sheetScrim) return; sheetScrim.remove(); sheetScrim = null; const c = sheetDone; sheetDone = null; c && c(false); }
function sheet(html) {
  if (sheetScrim) sheetScrim.remove();
  sheetScrim = document.createElement('div'); sheetScrim.className = 'ra-scrim dim';
  sheetScrim.innerHTML = `<div class="ra-sheet" role="dialog" aria-modal="true" aria-label="Sign in to Repo"><button class="ra-ib x" data-close aria-label="Close">${ic('x')}</button><div class="ra-body">${html}</div></div>`;
  sheetScrim.addEventListener('click', e => { if (e.target === sheetScrim || e.target.closest('[data-close]')) closeSheet(); });
  document.body.appendChild(sheetScrim);
  const f = sheetScrim.querySelector('input'); f && setTimeout(() => f.focus(), 80);
  return sheetScrim.querySelector('.ra-body');
}
function signIn(opt = {}) {
  if (U) { opt.then && opt.then(U); return; }
  const chips = APPS.filter(a => a.group).map(a => `<span class="${a.soon ? 'ra-soon' : ''}">${ic(a.icon)}${esc(a.name)}${a.soon ? ' \u00b7 soon' : ''}</span>`).join('');
  const m = sheet(`<div class="ra-mark"><img class="repo-mark" src="/kit/logo/repo.svg" alt="">Repo</div>
    <h3>${opt.reason ? esc(opt.reason) : 'One account for <span>all of Repo</span>'}</h3>
    <p class="s">${esc(opt.sub || 'Sign in once. Your chats, councils, skills and saved work follow you across every Repo app.')}</p>
    <div class="ra-chips">${chips}</div>
    <button class="ra-sso" data-sso="LinkedIn"><span class="li">in</span>Continue with LinkedIn</button>
    <button class="ra-sso" data-sso="ChatGPT"><span class="gp" aria-hidden="true"></span>Continue with ChatGPT</button>
    <div class="ra-or">or with email</div>
    <form id="ra-e"><div class="ra-f"><input id="ra-email" type="email" placeholder="Work email" autocomplete="email" aria-label="Work email"></div>
    <button class="ra-go" type="submit">Continue</button></form>
    <div class="ra-steps"><i class="on"></i><i></i></div>
    <p class="ra-fine">Demo prototype. Nothing is sent anywhere; your account stays in this browser.</p>`);
  sheetDone = ok => { if (!ok && opt.cancel) opt.cancel(); };
  const step2 = (name, email, via) => {
    m.innerHTML = `<div class="ra-mark"><img class="repo-mark" src="/kit/logo/repo.svg" alt="">Repo</div><h3>Tell us about you</h3><p class="s">Two taps. Every Repo app tailors itself to your stage.</p>
      <div class="ra-f"><label for="ra-name">Your name</label><input id="ra-name" value="${esc(name)}" autocomplete="name"></div>
      <div class="ra-f"><label>I am a</label><div class="ra-pills" id="ra-role">${['Founder', 'Operator', 'Investor', 'Student', 'Other'].map((r, i) => `<button type="button" class="${i ? '' : 'on'}">${r}</button>`).join('')}</div></div>
      <div class="ra-f"><label>Stage</label><div class="ra-pills" id="ra-stage">${['Idea', 'Pre-seed', 'Seed', 'Series A+', 'Profitable'].map((r, i) => `<button type="button" class="${i === 1 ? 'on' : ''}">${r}</button>`).join('')}</div></div>
      <div class="ra-f"><label for="ra-city">City</label><input id="ra-city" placeholder="Bengaluru" autocomplete="address-level2"></div>
      <button class="ra-go grad" id="ra-done">Enter Repo</button>
      <div class="ra-steps"><i class="on"></i><i class="on"></i></div>`;
    m.querySelectorAll('.ra-pills').forEach(g => g.onclick = e => { const b = e.target.closest('button'); if (!b) return; g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
    setTimeout(() => m.querySelector('#ra-name').focus(), 60);
    m.querySelector('#ra-done').onclick = () => {
      const u = { name: m.querySelector('#ra-name').value.trim() || 'Founder', email, role: m.querySelector('#ra-role .on').textContent, stage: m.querySelector('#ra-stage .on').textContent, city: m.querySelector('#ra-city').value.trim() || 'Bengaluru', via, admin: false, tier: 'public', at: Date.now() };
      sheetDone = null; sheetScrim.remove(); sheetScrim = null;
      write(u); toast('You\u2019re in, ' + u.name.split(' ')[0] + '. One login for all of Repo.');
      opt.then && opt.then(u);
    };
  };
  m.querySelectorAll('[data-sso]').forEach(b => b.onclick = () => step2(b.dataset.sso === 'LinkedIn' ? 'Aditi Rao' : '', '', b.dataset.sso));
  m.querySelector('#ra-e').onsubmit = e => { e.preventDefault(); const v = m.querySelector('#ra-email').value.trim(); step2(v.includes('@') ? v.split('@')[0].replace(/[._-]+/g, ' ').replace(/\d+/g, '').trim().replace(/\b\w/g, c => c.toUpperCase()) : '', v.includes('@') ? v : '', 'Email'); };
}
function signOut() { write(null); toast('Signed out of Repo'); }

/* ---------- admin gate (prototype: a switch on the account) ---------- */
function requireAdmin(cb) {
  const go = () => {
    if (U && U.admin) { cb && cb(); return; }
    const m = sheet(`<div class="ra-mark"><img class="repo-mark" src="/kit/logo/repo.svg" alt="">Repo</div><h3>Admin area</h3>
      <p class="s">Only Repo staff can open this page. In the live product admin access is granted by Repo, not by the user.</p>
      <div class="ra-me" style="background:var(--ra-soft)">${avatar(U, 56)}<b style="font-size:17px">${esc(U.name)}</b><span>Not an admin yet</span></div>
      <button class="ra-go grad" id="ra-adm" style="margin-top:14px">Turn on admin access (demo)</button>
      <a class="ra-sso" href="/" style="margin-top:10px;text-decoration:none">Back to Repo home</a>`);
    sheetDone = ok => { if (!ok) location.href = '/'; };
    m.querySelector('#ra-adm').onclick = () => { sheetDone = null; sheetScrim.remove(); sheetScrim = null; write({ ...U, admin: true }); toast('Admin access on'); cb && cb(); };
  };
  if (U) go(); else signIn({ reason: 'Sign in to the admin area', sub: 'Admin pages use the same Repo account as every other app.', then: go, cancel: () => { location.href = '/'; } });
}

window.Repo = {
  APPS, ADMIN, KEY,
  user: () => U,
  signIn, signOut, requireAdmin,
  require: (cb, opt = {}) => U ? cb(U) : signIn({ ...opt, then: cb }),
  update: patch => U && write({ ...U, ...patch }),
  isAdmin: () => !!(U && U.admin),
  TIERS, tier: () => (U ? U.tier || 'public' : null),
  setTier: t => U && TIERS[t] && write({ ...U, tier: t }),
  setAdmin: v => U && write({ ...U, admin: !!v }),
  on: fn => { subs.add(fn); return () => subs.delete(fn); },
  setTheme, toast, avatar, icon: ic
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountNew); else mountNew();
})();
