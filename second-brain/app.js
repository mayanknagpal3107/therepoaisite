/* =====================================================================
   Repo second brains: shared runtime for every page.
   Theme, icons, avatars and photos, state in localStorage, modals
   (sign-up, talk to the real person, share), toast and the chat engine.
   ===================================================================== */
(() => {
const D = window.TWIN;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BASE = '/second-brain/';

/* ---------- theme ---------- */
const root = document.documentElement;
const applyTheme = pref => { const t = pref === 'light' || pref === 'dark' ? pref : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); root.dataset.theme = t; };
applyTheme(localStorage.getItem('repo-theme'));
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (!localStorage.getItem('repo-theme')) applyTheme(); });
function setTheme(pref) { if (pref === 'system') localStorage.removeItem('repo-theme'); else localStorage.setItem('repo-theme', pref); applyTheme(pref); }
function toggleTheme() { setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'); }

/* ---------- icons ---------- */
const IC = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>', left: '<path d="m15 6-6 6 6 6"/>', right: '<path d="m9 6 6 6-6 6"/>',
  shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>', heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>', share: '<path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4"/>', compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0M16 4a3.5 3.5 0 0 1 0 7M18 20a7 7 0 0 0-2-5"/>', phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>', check: '<path d="m5 12 5 5 9-10"/>', plus: '<path d="M12 5v14M5 12h14"/>', clip: '<path d="m21 11-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 7"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2zM10 21h4"/>', home: '<path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5zM19 19v2"/>',
  spark: '<path d="M12 3c.5 4.5 4.5 8.5 9 9-4.5.5-8.5 4.5-9 9-.5-4.5-4.5-8.5-9-9 4.5-.5 8.5-4.5 9-9z"/>', inbox: '<path d="M3 13h5l2 3h4l2-3h5M5 5h14l2 8v6H3v-6z"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  thumbUp: '<path d="M7 11v9H4v-9h3zm0 0 4-8a2 2 0 0 1 2 2v4h5.5a2 2 0 0 1 2 2.3l-1.2 6.5a2 2 0 0 1-2 1.7H7"/>', thumbDown: '<path d="M17 13V4h3v9h-3zm0 0-4 8a2 2 0 0 1-2-2v-4H5.5a2 2 0 0 1-2-2.3l1.2-6.5A2 2 0 0 1 6.7 4H17"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', file: '<path d="M14 3H6v18h12V7l-4-4zM14 3v4h4"/>', note: '<path d="M5 4h14v12l-4 4H5zM15 20v-4h4"/>',
  play: '<path d="M7 4v16l13-8z"/>', video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>', pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  coffee: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>', send: '<path d="M4 12 20 4l-6 16-3-7-7-1z"/>',
  wave: '<path d="M3 12h2M7 8v8M11 5v14M15 8v8M19 11v2"/>', grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a3 3 0 0 0 4 3M16 6h4v1a3 3 0 0 1-4 3M12 13v4M8 21h8M9 17h6v4H9z"/>', target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>', send2: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>', filter: '<path d="M4 5h16l-6 8v6l-4-2v-4z"/>', eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'
};
const ic = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;
const vf = `<svg class="vf-ic" viewBox="0 0 24 24" aria-label="Verified"><path fill="currentColor" d="m12 1.5 2.6 1.9 3.2-.1 1 3 2.6 1.9-1 3.1 1 3.1-2.6 1.9-1 3-3.2-.1L12 22.5l-2.6-1.9-3.2.1-1-3-2.6-1.9 1-3.1-1-3.1 2.6-1.9 1-3 3.2.1z"/><path d="m8 12.2 2.7 2.7L16.3 9" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ---------- state ---------- */
const KEY = 'repo-twin-v1';
const S = Object.assign({ user: null, likes: [], chats: {}, free: 0, requests: [], unanswered: [], custom: {}, invites: {}, verified: {}, persona: {}, sources: {}, added: [], tuned: {}, ownerId: 'mayank-nagpal' }, JSON.parse(localStorage.getItem(KEY) || '{}'));
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
/* One Repo login: the user lives in /kit/account.js (window.Repo), shared by every Repo app. */
delete S.user;
Object.defineProperty(S, 'user', { enumerable: false, get: () => window.Repo ? Repo.user() : null, set: v => { if (!window.Repo) return; if (v) Repo.update(v); else Repo.signOut(); } });
save();
/* every second brain gets a shareable username: therepo.../@nithinkamath */
D.ALL.forEach(p => { p.h = p.h || p.n.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, ''); });
D.byHandle = Object.fromEntries(D.ALL.flatMap(p => [[p.h, p], [p.id.replace(/-/g, ''), p]]));
const handleUrl = p => location.origin + '/@' + p.h;
S.edits = S.edits || {};
Object.entries(S.edits).forEach(([id, e]) => { if (D.byId[id]) Object.assign(D.byId[id], e); });

/* ---------- avatars and photos ---------- */
const HUES = [['#4285f4', '#9b72cb'], ['#9b72cb', '#d96570'], ['#1a73e8', '#34a853'], ['#d96570', '#f29900'], ['#0b8043', '#4285f4'], ['#7b1fa2', '#4285f4'], ['#c5221f', '#9b72cb'], ['#00897b', '#1a73e8']];
const initials = n => n.split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase();
const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const PH = JSON.parse(localStorage.getItem('repo-twin-photos') || '{}');
function photoOf(p) { if (PH[p.id]) return PH[p.id]; if (p.x) return `https://unavatar.io/x/${p.x}?fallback=false`; return null; }
function av(p, s = 40, extra = '') {
  if (!p) return '';
  const [a, b] = HUES[hash(p.id) % HUES.length], src = photoOf(p);
  return `<span class="av ${extra}" data-pid="${p.id}" style="--s:${s}px;background:linear-gradient(135deg,${a},${b})">${esc(initials(p.n))}${src ? `<img src="${esc(src)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</span>`;
}
const avStyle = document.createElement('style');
avStyle.textContent = '.av{overflow:visible}.av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:inherit;background:var(--t-sunk)}';
document.head.appendChild(avStyle);
async function loadPhotos() {
  const need = D.ALL.filter(p => p.w && !PH[p.id]);
  if (!need.length) return;
  try {
    for (let i = 0; i < need.length; i += 45) {
      const ch = need.slice(i, i + 45);
      const url = 'https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=400&redirects=1&format=json&origin=*&titles=' + encodeURIComponent(ch.map(p => p.w).join('|'));
      const r = await fetch(url).then(r => r.json());
      const map = {}; (r.query.normalized || []).forEach(x => map[x.to] = x.from); (r.query.redirects || []).forEach(x => map[x.to] = map[x.from] || x.from);
      Object.values(r.query.pages || {}).forEach(pg => {
        const orig = map[pg.title] || pg.title, p = ch.find(c => c.w === orig);
        if (p && pg.thumbnail && !/logo|\.svg/i.test(pg.thumbnail.source)) PH[p.id] = pg.thumbnail.source;
      });
    }
    localStorage.setItem('repo-twin-photos', JSON.stringify(PH));
    $$('.av[data-pid]').forEach(el => { const src = PH[el.dataset.pid]; if (!src) return; const old = $('img', el); if (old && old.src === src) return; old && old.remove(); el.insertAdjacentHTML('beforeend', `<img src="${esc(src)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">`); });
  } catch (e) { /* offline: initials stay */ }
}

/* ---------- shell ---------- */
function header(opts = {}) {
  const focus = document.documentElement.dataset.focus === 'owner';
  const home = location.pathname.replace(/\/$/, '') === BASE.replace(/\/$/, '') && !/^#(people|chats|saved)/.test(location.hash);
  const bk = focus || opts.noBack ? '' : (home ? '' : backBtn('Back', BASE, 'top-back'));
  const nChats = Object.keys(S.chats || {}).length;
  const chats = focus ? '' : `<a class="your-chats${location.hash === '#chats' ? ' on' : ''}" href="${BASE}#chats">${ic('chat')}<span>Your chats</span>${nChats ? `<i>${nChats}</i>` : ''}</a>`;
  return window.RepoNav.html({ id: 'top', cls: opts.line ? 'rn-sc' : '', current: /\/admin\//.test(location.pathname) ? 'admin' : 'platform', modeAttrs: 'data-act="theme"', noAdmin: true, extra: `<div class="mid">${bk}${opts.mid || ''}${chats}</div>` });
}
const BACK_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>';
function goBack(fallback) { let same = false; try { same = document.referrer && new URL(document.referrer).origin === location.origin && document.referrer !== location.href; } catch (e) {} if (same && history.length > 1) history.back(); else location.href = fallback || '/'; }
function backBtn(label, fallback, cls = '') { return `<a href="${fallback || '/'}" class="back-btn ${cls}" data-act="back" data-fallback="${fallback || '/'}" aria-label="${label}">${BACK_SVG}<span class="tip">${label}</span><span class="lbl">${label}</span></a>`; }
function rail(on) {
  // Second Brain owner flow (focus): one way back to the studio, nothing else from the platform
  if (document.documentElement.dataset.focus === 'owner') { const u = new URLSearchParams(location.search).get('u'); return `<nav class="rail" aria-label="Main"><a href="${BASE}studio/${u ? '?u=' + u : ''}" class="on" aria-label="Back to your studio">${ic('user')}<span class="tip">Back to your studio</span></a></nav>`; }
  const items = [['discover', 'compass', 'Discover', BASE], ['people', 'users', 'People', BASE + '#people'], ['chats', 'chat', 'Chats', BASE + '#chats'], ['likes', 'heart', 'Saved', BASE + '#saved'], ['studio', 'user', 'My second brain', BASE + 'studio/'], ['council', 'spark', 'Wisdom Circle', '/wisdom-circle/']];
  return ''; // in-page rail removed (Mayank, Dec 19): back + Your chats live in the top bar
  const bk = on === 'discover' ? backBtn('Back to Repo home', '/') : backBtn('Back', BASE);
  return `<nav class="rail" aria-label="Main">${bk}<span class="rail-sep"></span>${items.map(([k, i, t, h]) => `<a href="${h}" class="${on === k ? 'on' : ''}" aria-label="${t}">${ic(i)}<span class="tip">${t}</span></a>`).join('')}<a href="#" class="compose" data-act="perspective" aria-label="Add your perspective">${ic('edit')}<span class="tip">Add your perspective</span></a></nav>`;
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]'); if (!a) return;
  const act = a.dataset.act;
  if (act === 'theme') { toggleTheme(); }
  else if (act === 'signup' || act === 'login') { e.preventDefault(); signup({ mode: act }); }
  else if (act === 'perspective') { e.preventDefault(); addPerspective(); }
  else if (act === 'close') { closeModal(); }
  else if (act === 'back') { e.preventDefault(); goBack(a.dataset.fallback); }
});

/* ---------- modal + toast ---------- */
let onClose = null;
function modal(html, cls = '', cb) {
  closeModal(true);
  const s = document.createElement('div'); s.className = 'scrim'; s.id = 'scrim';
  s.innerHTML = `<div class="modal ${cls}" role="dialog" aria-modal="true"><button class="icon-btn x" data-act="close" aria-label="Close">${ic('x')}</button>${html}</div>`;
  s.addEventListener('click', e => { if (e.target === s) closeModal(); });
  document.body.appendChild(s); onClose = cb || null;
  const f = $('input,textarea', s); f && setTimeout(() => f.focus(), 60);
  return $('.modal', s);
}
function closeModal(silent) { const s = $('#scrim'); if (s) s.remove(); if (!silent && onClose) { const c = onClose; onClose = null; c(); } }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
let tt;
function toast(msg) { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); } t.innerHTML = ic('check') + esc(msg); t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); }

/* ---------- sign-in: the shared Repo account ---------- */
function signup(opt = {}) {
  Repo.signIn({ reason: opt.reason && opt.reason !== 'Join Repo' ? opt.reason : '', sub: opt.sub, then: () => { refreshHeader(); opt.then && opt.then(); } });
}
function requireUser(cb, opt) { if (S.user) cb(); else signup({ ...opt, then: cb }); }
function refreshHeader() { const t = $('#top'); if (!t) return; const mid = $('.mid', t).innerHTML; const line = t.classList.contains('line'); t.outerHTML = header({ mid, line }); window.dispatchEvent(new Event('twin:header')); loadPhotos(); }
window.Repo && Repo.on(() => refreshHeader());

/* ---------- talk to the real person ---------- */
const WAYS = [
  ['online', 'video', '20-minute video call', 'Pick a slot from their open office hours'],
  ['online', 'mic', 'Async voice note', 'Send a 2-minute question, get a voice reply'],
  ['online', 'mail', 'Warm intro by email', 'Repo introduces you with context from your chat'],
  ['offline', 'coffee', 'Coffee in their city', 'When you are both in the same city'],
  ['offline', 'trophy', 'Repo Summit office hours', 'Mid-2027, Bengaluru, 15-minute slots'],
  ['offline', 'users', 'Repo circle dinner', 'Small founder dinners, shortlist members']
];
function talkToReal(p, preset) {
  requireUser(() => {
    const first = p.n.split(' ')[0];
    const m = modal(`<div style="display:flex;justify-content:center;margin-bottom:10px">${av(p, 64, 'sq')}</div><h3>Talk to the real ${esc(first)}</h3>
      <p class="sub">Your second brain chat gives them context, so the real conversation starts deeper.</p>
      <div class="seg" style="display:flex;margin:0 auto 14px;width:max-content" id="tr-seg"><button class="on" data-k="online">${ic('globe')}Online</button><button data-k="offline">${ic('pin')}Offline</button></div>
      <div class="optlist" id="tr-ways"></div>
      <div class="field" style="margin-top:14px"><label>What do you want to talk about?</label><textarea class="textarea" id="tr-msg" style="min-height:80px" placeholder="I'm raising a seed round for a B2B SaaS and want your take on pricing for US customers."></textarea></div>
      <button class="btn grad block lg" id="tr-go">Send request</button>
      <p class="fine">Demo second brain built from public sources. ${esc(p.n)} has not joined Repo; in the live product requests go only to people who have claimed their second brain.</p>`, 'wide');
    let kind = preset && preset.startsWith('off') ? 'offline' : 'online', way = null;
    const draw = () => {
      $$('#tr-seg button', m).forEach(b => b.classList.toggle('on', b.dataset.k === kind));
      $('#tr-ways', m).innerHTML = WAYS.filter(w => w[0] === kind).map((w, i) => `<button class="opt ${i === 0 ? 'on' : ''}" data-w="${w[2]}"><span class="ic">${ic(w[1])}</span><span><b>${w[2]}</b><small>${w[3]}</small></span></button>`).join('');
      way = WAYS.find(w => w[0] === kind)[2];
    };
    draw();
    $('#tr-seg', m).onclick = e => { const b = e.target.closest('button'); if (b) { kind = b.dataset.k; draw(); } };
    $('#tr-ways', m).onclick = e => { const b = e.target.closest('.opt'); if (!b) return; $$('.opt', m).forEach(x => x.classList.remove('on')); b.classList.add('on'); way = b.dataset.w; };
    const ctx = (S.chats[p.id] || []).filter(x => x.r === 'me').map(x => x.t).slice(-2).join(' / ');
    if (ctx) $('#tr-msg', m).value = 'Following up on my second brain chat: ' + ctx;
    $('#tr-go', m).onclick = () => {
      S.requests.unshift({ id: Date.now(), to: p.id, from: S.user.name, role: S.user.role, stage: S.user.stage, city: S.user.city, kind, way, msg: $('#tr-msg', m).value.trim() || 'Would love 20 minutes of your time.', at: Date.now(), status: 'pending' });
      save();
      m.innerHTML = `<div style="text-align:center;padding:10px 0"><canvas class="k-orb" data-orb data-mood="happy" style="width:110px;margin:0 auto 6px;display:block"></canvas><h3>Request sent</h3><p class="sub">${esc(way)} with ${esc(p.n)}. You\u2019ll hear back here and by email. Meanwhile, keep chatting with the second brain.</p><button class="btn dark" data-act="close">Done</button></div>`;
      window.orbMount && window.orbMount();
    };
  }, { reason: 'Sign up to reach the real ' + p.n.split(' ')[0], sub: 'Free for founders. We share your name, stage and question with them, nothing else.' });
}

/* ---------- share ---------- */
function loadQR(cb) { if (window.qrcode) return cb(); const s = document.createElement('script'); s.src = '/kit/qrcode.js'; s.onload = cb; s.onerror = cb; document.head.appendChild(s); }
function qrSvg(text) { if (!window.qrcode) return `<svg class="qr" viewBox="0 0 29 29" shape-rendering="crispEdges">${qr(text)}</svg>`; const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }).replace('<svg ', '<svg class="qr" '); }
function shareTwin(p) {
  const url = handleUrl(p), handle = '@' + p.h, first = p.n.split(' ')[0];
  const text = `Talk to ${first}\u2019s brain on Repo`;
  const enc = encodeURIComponent, links = [
    ['WhatsApp', `https://wa.me/?text=${enc(text + ' ' + url)}`, '#25D366', 'W'],
    ['X', `https://x.com/intent/post?text=${enc(text)}&url=${enc(url)}`, '#111', 'X'],
    ['LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`, '#0A66C2', 'in'],
    ['Email', `mailto:?subject=${enc(text)}&body=${enc(url)}`, '#5f6368', '@']];
  loadQR(() => {
    const m = modal(`<div class="sh-card"><div class="sh-who">${av(p, 56)}<div><b>${esc(p.n)}</b><span class="sh-h">${esc(handle)}</span></div></div>
      <div class="sh-qr">${qrSvg(url)}</div>
      <p class="sub" style="margin:0">Scan to talk to ${esc(first)}\u2019s brain</p></div>
      <div class="copy"><span>${esc(url.replace(/^https?:\/\//, ''))}</span><button class="btn soft sm" id="cp">${ic('copy')}Copy</button></div>
      <div class="share-row">${navigator.share ? `<button class="btn dark sm" id="nshare">${ic('share')}Share</button>` : ''}${links.map(([n, h, c, l]) => `<a class="sh-l" href="${h}" target="_blank" rel="noopener" aria-label="Share on ${n}"><i style="background:${c}">${l}</i><span>${n}</span></a>`).join('')}</div>
      <p class="fine">Demo second brain from public sources; not affiliated with or endorsed by ${esc(p.n)}.</p>`, 'share-m');
    typeof loadPhotos === "function" && loadPhotos(m);
    $('#cp', m).onclick = () => { (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => toast('Link copied'), () => { const t = document.createElement('textarea'); t.value = url; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); toast('Link copied'); }); };
    const ns = $('#nshare', m); if (ns) ns.onclick = () => navigator.share({ title: text, text, url }).catch(() => {});
  });
}
/* ---------- take this brain to where you work ---------- */
const MCP_HOW = 'Add the URL below as a custom connector (MCP). Then ask: \u201cWhat would {f} do about my pricing?\u201d';
const TOOLS = [
  ['chatgpt', 'ChatGPT', 'G', '#10a37f', MCP_HOW + ' In ChatGPT: Settings, Connectors, Add custom.'],
  ['claude', 'Claude', 'C', '#d97757', MCP_HOW + ' In Claude: Settings, Connectors. Works in chat, Projects and Claude Code.'],
  ['gemini', 'Gemini', 'G', 'linear-gradient(135deg,#4285f4,#9b72cb,#d96570)', 'Add {f}\u2019s brain as a Gem extension, or connect it in Gemini CLI as an MCP server.'],
  ['grok', 'Grok', 'X', '#000', MCP_HOW],
  ['perplexity', 'Perplexity', 'P', '#20808d', MCP_HOW + ' Answers keep their sources.'],
  ['deepseek', 'DeepSeek', 'D', '#4d6bfe', MCP_HOW],
  ['kimi', 'Kimi', 'K', '#111', MCP_HOW],
  ['copilot', 'Microsoft Copilot', 'Co', 'linear-gradient(135deg,#0078d4,#7b61ff,#e3008c)', 'Add as a Copilot agent connector in Copilot Studio, then ask in Teams or Outlook.'],
  ['metaai', 'Meta AI', 'M', '#0866ff', 'Message the Repo account and start with @{f}.'],
  ['mistral', 'Mistral Le Chat', 'M', '#fa520f', MCP_HOW],
  ['cursor', 'Cursor, Windsurf or any MCP app', '{}', '#333', 'Paste the MCP URL into your app\u2019s MCP settings. {f}\u2019s brain shows up as a tool.'],
  ['slack', 'Slack', '#', '#4a154b', 'Install the Repo app, then type /ask-{id} in any channel or DM.'],
  ['whatsapp', 'WhatsApp', 'W', '#25d366', 'Save the Repo number and start your message with @{f}.'],
  ['api', 'API', '</>', '#5f6368', 'POST your question to the URL below with your Repo key. Answers come back with sources.']
];
const toolMark = (t, s = 30) => `<span class="tmk" style="--s:${s}px;background:${t[3]}">${esc(t[2])}</span>`;
const toolStack = (n = 6) => `<span class="tstack">${TOOLS.slice(0, n).map(t => toolMark(t, 26)).join('')}</span>`;
function takeToWork(p) {
  const f = p.n.split(' ')[0], mcp = location.origin + '/mcp/brain/' + p.id, fill = t => t.replace(/\{f\}/g, f).replace(/\{id\}/g, p.id);
  const m = modal(`<div style="display:flex;justify-content:center;margin-bottom:10px">${av(p, 56, 'sq')}</div><h3>Take ${esc(f)}\u2019s brain to where you work</h3>
    <p class="sub">Ask it from the tools you already use. Same answers, same sources.</p>
    <div class="tgrid" id="tw-list">${TOOLS.map((t, j) => `<button class="${j ? '' : 'on'}" data-tw="${t[0]}">${toolMark(t)}<span>${t[1]}</span></button>`).join('')}</div>
    <div class="panel" style="margin-top:12px;padding:14px" id="tw-how"></div>
    <p class="fine">Connectors go live at launch. Demo brain built from public sources; not affiliated with or endorsed by ${esc(p.n)}.</p>`);
  const show = k => { const t = TOOLS.find(x => x[0] === k); $('#tw-how', m).innerHTML = `<div style="display:flex;align-items:center;gap:10px">${toolMark(t, 28)}<b style="font-weight:500">${t[1]}</b></div><p class="note" style="margin:8px 0 10px">${esc(fill(t[4]))}</p><div class="copy"><span>${esc(mcp)}</span><button class="btn soft sm" id="tw-cp">${ic('copy')}Copy</button></div>`; $('#tw-cp', m).onclick = () => { navigator.clipboard && navigator.clipboard.writeText(mcp); toast('Copied. Paste it into ' + t[1]); }; };
  $('#tw-list', m).onclick = e => { const b = e.target.closest('[data-tw]'); if (!b) return; $$('[data-tw]', m).forEach(x => x.classList.toggle('on', x === b)); show(b.dataset.tw); };
  show('chatgpt');
}
function qr(seed) {
  let h = hash(seed), out = '';
  const fin = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="#111"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="#111"/>`;
  for (let y = 0; y < 29; y++) for (let x = 0; x < 29; x++) { if ((x < 8 && y < 8) || (x > 20 && y < 8) || (x < 8 && y > 20)) continue; h = (h * 1103515245 + 12345) >>> 0; if (h % 100 < 46) out += `<rect x="${x}" y="${y}" width="1" height="1" fill="#111"/>`; }
  return out + fin(0, 0) + fin(22, 0) + fin(0, 22);
}

/* ---------- add your perspective ---------- */
function addPerspective(topic) {
  requireUser(() => {
    const me = { id: 'me-' + S.user.name, n: S.user.name };
    const m = modal(`<h3 style="text-align:left">Add your perspective</h3><p class="sub" style="text-align:left">${topic ? esc(topic) : 'Share a lesson from building. It goes into your own second brain too.'}</p>
      <div style="display:flex;gap:12px">${av(me, 36)}<div style="flex:1"><b style="font-weight:500">${esc(S.user.name)}</b><textarea class="textarea" id="ap" style="border:0;padding:6px 0;box-shadow:none;min-height:90px" placeholder="What's on your mind?"></textarea></div></div>
      <div style="display:flex;align-items:center;gap:6px;border-top:1px solid var(--t-line-2);padding-top:12px"><button class="icon-btn" id="ap-mic" aria-label="Record">${ic('mic')}</button><span class="sp" style="flex:1"></span><button class="btn grad sm" id="ap-go" disabled>Add</button></div>`);
    const ta = $('#ap', m), go = $('#ap-go', m);
    ta.oninput = () => go.disabled = !ta.value.trim();
    $('#ap-mic', m).onclick = () => { ta.value = 'The thing nobody told me: your first ten customers will tell you exactly what to build if you sit next to them while they use it.'; go.disabled = false; toast('Voice note transcribed'); };
    go.onclick = () => { S.added.unshift({ kind: 'Perspective', title: ta.value.trim().slice(0, 80), at: Date.now() }); save(); closeModal(true); toast('Perspective added. Your second brain learned it too.'); };
  }, { reason: 'Sign up to add your perspective' });
}

/* ---------- chat engine ---------- */
const STOP = new Set('a an the and or but of to in on for with at by from is are was were be been am i you your my me we our it this that what how why when which who do does did can could should would will have has had about into as if so not no just than then there their they them very more most also get got any some much many think tell take like want know say said your yours things thing really'.split(' '));
const TOPIC_WORDS = {
  start: 'start starting idea ideas founding begin first company quit job cofounder', pmf: 'product market fit pmf users customers build feedback mvp want',
  raise: 'raise raising fundraising investor investors vc seed funding round valuation pitch deck angel capital money', gtm: 'marketing sales sell channel distribution customers growth audience brand content',
  saas: 'saas global us customers india export b2b enterprise software', boot: 'bootstrap bootstrapping profitable profit revenue without funding frugal',
  hire: 'hire hiring team culture people engineers first employees remote', scale: 'scale scaling growth fast speed later org board',
  price: 'price pricing charge expensive cheap discount plan', mind: 'stress burnout fear failure lonely motivation mental quit keep going',
  ai: 'ai llm models gpt agents automation', bharat: 'bharat india upi aadhaar stack tier rural consumer', inv: 'investing invest bet portfolio returns'
};
const toks = s => (s.toLowerCase().match(/[a-z0-9]+/g) || []).filter(w => !STOP.has(w) && w.length > 1);
const memKey = (kind, text) => kind + ':' + String(text).slice(0, 80);
const forgotten = (pid, kind, text) => (((S.forgot || {})[pid]) || []).includes(memKey(kind, text));
/* three layers, in priority order:
   1. stance cards written or approved by the person (override everything)
   2. corpus: talks, posts, essays, their own answers, retrieved with citations
   3. voice guide: tone, bluntness, pet phrases (applied to the wording only) */
const stancesFor = (pid, draft) => draft ? (S.stances && S.stances[pid] || []).filter(x => x.status !== 'superseded' && x.status !== 'rejected') : ((S.pub && S.pub[pid] && S.pub[pid].stances) || []);
const stanceText = x => x.position + (x.applies ? ' This applies when ' + x.applies.replace(/\.$/, '') + '.' : '') + (x.exception ? ' The exception: ' + x.exception.replace(/\.$/, '') + '.' : '') + (x.story ? ' ' + x.story : '');
function corpus(p, opts = {}) {
  const c = [], gone = (k, t) => forgotten(p.id, k, t);
  stancesFor(p.id, opts.draft).forEach(x => c.push({ text: x.topic + ' ' + x.topic + ' ' + x.position + ' ' + (x.applies || ''), a: stanceText(x), src: 'Stance card \u00b7 ' + new Date(x.at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) + (x.status === 'draft' ? ' \u00b7 draft' : ''), w: 3.5, stance: true }));
  (S.custom[p.id] || []).filter(x => !gone('answer', x.q + ' ' + x.a)).forEach(x => c.push({ text: x.q + ' ' + x.a, a: x.a, src: 'Answered by ' + p.n.split(' ')[0], w: 2.2 }));
  (p.kb || []).filter(([k, a]) => !gone('note', a)).forEach(([k, a, s]) => c.push({ text: k + ' ' + a, a, src: s, w: 1.4 }));
  p.pv.filter(v => !gone('perspective', v.q)).forEach(v => c.push({ text: v.q + ' ' + (TOPIC_WORDS[v.t] || ''), a: v.q, src: (D.TOPICS.find(t => t.id === v.t) || {}).name + ' \u00b7 public talk', w: 1 }));
  if (!gone('thesis', p.th)) c.push({ text: p.th + ' thesis believe worldview philosophy', a: p.th, src: 'Thesis', w: .9 });
  const ach = p.a.filter(x => !gone('achievement', x));
  if (ach.length) c.push({ text: ach.join(' ') + ' achievements built company career story background done', a: 'A few things I have done: ' + ach.join('; ') + '.', src: 'Public profile', w: .9 });
  return c;
}
function answer(p, q, opts = {}) {
  const t = toks(q), first = p.n.split(' ')[0];
  if (!t.length || /^(hi|hey|hello|yo|namaste)\b/i.test(q.trim())) return { a: `Hey! I\u2019m ${first}\u2019s brain. I think the way ${first} thinks, built from what ${first} has said in public. Ask me about ${p.ab.slice(0, 2).join(' or ').toLowerCase()}, or anything about building a company.`, src: [], fu: p.ab.slice(0, 3) };
  const qs = new Set(t); let best = null, bs = 0;
  corpus(p, opts).forEach(c => { const ct = new Set(toks(c.text)); let sc = 0; qs.forEach(w => { if (ct.has(w)) sc += 1; else if ([...ct].some(x => x.length > 3 && w.length > 3 && x.slice(0, 4) === w.slice(0, 4))) sc += .75; }); if (sc < (c.stance ? 2 : Math.min(1.5, qs.size * .5))) sc = 0; sc *= c.w; if (sc > bs) { bs = sc; best = c; } });
  if (!best || bs < 1.5) return infer(p, q, t, opts);
  if (bs < 2.5 && !best.stance && !opts.test) logWeak(p, q);
  const tone = S.persona[p.id] || {};
  let a = best.a;
  if (tone.phrase && (tone.blunt || 50) > 55 && !a.includes(tone.phrase)) a = a + ' ' + tone.phrase;
  if ((tone.length || 50) > 65 && best.a !== p.th) a += ' ' + p.th;
  if ((tone.warm || 50) > 65) a = 'Good question. ' + a;
  const fu = p.ab.filter(x => !q.toLowerCase().includes(x.toLowerCase())).slice(0, 2).concat(['What would you do in my shoes?']);
  return { a, src: [best.src], fu };
}

/* nothing in layers 1 or 2 covers it: say the person hasn't spoken on it, never invent a view */
function logWeak(p, q) { S.unanswered = S.unanswered || []; if (!S.unanswered.some(x => x.to === p.id && x.q === q)) S.unanswered.unshift({ id: Date.now(), to: p.id, q, from: S.user ? S.user.name : 'Anonymous visitor', at: Date.now(), weak: true }); }
function infer(p, q, t, opts = {}) {
  const first = p.n.split(' ')[0], gone = (k, x) => forgotten(p.id, k, x);
  const qs = new Set(t); let topic = null, ts = 0;
  Object.entries(TOPIC_WORDS).forEach(([k, w]) => { const n = w.split(' ').filter(x => qs.has(x) || [...qs].some(y => y.length > 4 && (x.startsWith(y) || y.startsWith(x)))).length; if (n > ts) { ts = n; topic = k; } });
  const pick = ts ? p.pv.filter(v => !gone('perspective', v.q)).find(v => v.t === topic) : null;
  const parts = [`${first} hasn\u2019t spoken on this, in public or in a stance card, so I won\u2019t make up a view for ${first}.`];
  if (pick) parts.push(`The closest thing ${first} has said is about ${(D.TOPICS.find(x => x.id === pick.t) || {}).name.toLowerCase()}: \u201c${pick.q}\u201d`);
  else parts.push(`Ask me about ${p.ab.slice(0, 2).join(' or ').toLowerCase()} instead, where ${first} has said a lot.`);
  if (!opts.test) logWeak(p, q);
  return { a: parts.join(' '), src: pick ? [(D.TOPICS.find(x => x.id === pick.t) || {}).name + ' \u00b7 public talk', 'Not covered'] : ['Not covered'], fu: p.ab.slice(0, 3), uncovered: true };
}

/* ---------- misc ---------- */
const fmtAgo = ts => { const s = (Date.now() - ts) / 1000; if (s < 60) return 'now'; if (s < 3600) return Math.floor(s / 60) + 'm'; if (s < 86400) return Math.floor(s / 3600) + 'h'; return Math.floor(s / 86400) + 'd'; };
const covTag = c => `<span class="tag ${c === 'Rich' ? 'green' : c === 'Workable' ? 'blue' : 'amber'}">${c} coverage</span>`;
const groupName = g => (D.GROUPS.find(x => x.id === g) || {}).name || '';
const topicName = t => (D.TOPICS.find(x => x.id === t) || {}).name || '';
function orbMount() { if (window.orbMood || window.__orbLoaded) return; window.__orbLoaded = true; const s = document.createElement('script'); s.src = '/kit/orb.js'; document.body.appendChild(s); }
window.orbMount = orbMount;

window.T = { backBtn, goBack, handleUrl, stancesFor, stanceText, toolStack, takeToWork, memKey, forgotten, TOPIC_WORDS, D, $, $$, esc, ic, vf, S, save, av, loadPhotos, header, rail, modal, closeModal, toast, signup, requireUser, talkToReal, shareTwin, addPerspective, answer, fmtAgo, covTag, groupName, topicName, setTheme, BASE, toks, hash, initials };
})();
