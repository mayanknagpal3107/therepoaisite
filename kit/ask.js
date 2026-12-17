/* =====================================================================
   Ask Repo: the website answers people's questions about The Repo.
   Loaded on public pages by kit/site-nav.js (never in focus flows: Jury,
   Second Brain owner, Community, nor admin or working files).
   Floating button + panel; on /ask/ it mounts full page into #ask-page.
   Talks to /api/ask (streams text), which answers only from ask/knowledge.md.
   Open from anywhere: <a href="#ask" data-ask="Who can enter?">, or RepoAsk.open('question').
   ===================================================================== */
(() => {
if (window.RepoAsk) return;
const root = document.documentElement;
const P = location.pathname;
const PUBLIC = /^\/($|awards\/|summit\/|originals\/|thesis\/|skills\/|ask\/)/;
const BLOCK = /^\/(awards\/apply\/)/;
const inline = document.getElementById('ask-page');
if (!inline && (root.dataset.focus || !PUBLIC.test(P) || BLOCK.test(P))) return;

const KEY = 'repo-ask-v1';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inl = s => esc(s)
  .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
  .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>')
  .replace(/\[([^\]]+)\]\(((?:\/|https:\/\/)[^)\s]*)\)/g, (m, t, u) => `<a href="${u}"${u.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`);
function md(src) {
  const L = src.replace(/\r/g, '').split('\n'); let o = '', i = 0;
  const li = /^\s*([-*+]|\d+[.)])\s+/;
  while (i < L.length) {
    const l = L[i];
    if (!l.trim()) { i++; continue; }
    if (/^#{1,6}\s/.test(l)) { o += `<p class="ak-h">${inl(l.replace(/^#+\s*/, ''))}</p>`; i++; continue; }
    if (li.test(l)) {
      const ord = /^\s*\d/.test(l), it = [];
      while (i < L.length && (li.test(L[i]) || (/^\s{2,}\S/.test(L[i]) && it.length))) { if (li.test(L[i])) it.push(L[i].replace(li, '')); else it[it.length - 1] += ' ' + L[i].trim(); i++; }
      o += `<${ord ? 'ol' : 'ul'}>${it.map(t => `<li>${inl(t)}</li>`).join('')}</${ord ? 'ol' : 'ul'}>`; continue;
    }
    const p = []; while (i < L.length && L[i].trim() && !li.test(L[i]) && !/^#{1,6}\s/.test(L[i])) p.push(L[i++]);
    o += `<p>${p.map(inl).join('<br>')}</p>`;
  }
  return o;
}

/* questions to start with, by page */
const SUGGEST = {
  awards: ['Who can enter the Awards?', 'How are winners chosen?', 'What do winners get?', 'Which award fits an engineer?'],
  summit: ['Who is the Summit for?', 'How do I get a seat?', 'What happens on the day?', 'When is the Summit?'],
  originals: ['What is Repo Originals?', 'When does the documentary premiere?', 'What is Off the Record?', 'What happened to SeedToScale?'],
  skills: ['What is a skill?', 'Which skill should I start with?', 'Is anything sent anywhere?', 'What else is on The Repo?'],
  home: ['What is The Repo?', 'Who can enter the Awards?', 'How do I get into the Summit?', 'Who runs The Repo?']
};
const where = P.startsWith('/awards') ? 'awards' : P.startsWith('/summit') ? 'summit' : P.startsWith('/originals') ? 'originals' : P.startsWith('/skills') ? 'skills' : 'home';

/* ---------- styles ---------- */
const css = `
.ak{--ak-bg:#fff;--ak-ink:#1f1f1f;--ak-mute:#5f6368;--ak-line:#e3e3e3;--ak-soft:#f0f4f9;--ak-user:#e9eef6;--ak-link:#0b57d0;--ak-sh:0 12px 40px rgb(0 0 0/.14),0 2px 6px rgb(0 0 0/.08);
  --ak-g:linear-gradient(90deg,#4285f4,#9b72cb,#d96570);font-family:'Google Sans','Inter',system-ui,sans-serif;color:var(--ak-ink);-webkit-font-smoothing:antialiased}
:root[data-theme=dark] .ak{--ak-bg:#1b1c1d;--ak-ink:#e3e3e3;--ak-mute:#9aa0a6;--ak-line:#3c4043;--ak-soft:#282a2c;--ak-user:#2c3033;--ak-link:#a8c7fa;--ak-sh:0 12px 40px rgb(0 0 0/.55),0 2px 6px rgb(0 0 0/.4)}
@media (prefers-color-scheme:dark){:root:not([data-theme]) .ak{--ak-bg:#1b1c1d;--ak-ink:#e3e3e3;--ak-mute:#9aa0a6;--ak-line:#3c4043;--ak-soft:#282a2c;--ak-user:#2c3033;--ak-link:#a8c7fa;--ak-sh:0 12px 40px rgb(0 0 0/.55),0 2px 6px rgb(0 0 0/.4)}}
.ak *{box-sizing:border-box}
.ak-fab{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:calc(18px + env(safe-area-inset-bottom));z-index:60;display:flex;align-items:center;gap:8px;height:48px;padding:0 18px 0 14px;border-radius:999px;border:1px solid var(--ak-line);
  background:var(--ak-bg);color:var(--ak-ink);font-size:15px;font-weight:500;line-height:1;font-family:inherit;cursor:pointer;box-shadow:var(--ak-sh);transition:transform .25s cubic-bezier(.22,1,.36,1),opacity .2s}
.ak-fab:hover{transform:translateY(-2px)} .ak-fab:focus-visible{outline:2px solid var(--ak-link);outline-offset:3px}
.ak-fab.lift{bottom:calc(84px + env(safe-area-inset-bottom))}
.ak.open .ak-fab{opacity:0;pointer-events:none;transform:scale(.9)}
.ak-star{width:22px;height:22px;flex:none}
.ak-panel{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:calc(18px + env(safe-area-inset-bottom));z-index:61;width:min(420px,calc(100vw - 32px));height:min(640px,calc(100dvh - 110px));display:flex;flex-direction:column;
  background:var(--ak-bg);border:1px solid var(--ak-line);border-radius:24px;box-shadow:var(--ak-sh);overflow:hidden;transform-origin:bottom right;
  opacity:0;transform:translateY(12px) scale(.98);pointer-events:none;visibility:hidden;transition:opacity .22s,transform .3s cubic-bezier(.22,1,.36,1),visibility 0s .3s}
.ak.open .ak-panel{opacity:1;transform:none;pointer-events:auto;visibility:visible;transition:opacity .22s,transform .3s cubic-bezier(.22,1,.36,1)}
.ak-inline .ak-panel{position:relative;inset:auto;width:100%;height:100%;opacity:1;transform:none;pointer-events:auto;visibility:visible;border:0;border-radius:0;box-shadow:none;background:transparent}
.ak-inline .ak-hi .ak-star{display:none}
.ak-top{display:flex;align-items:center;gap:10px;padding:14px 12px 12px 18px;border-bottom:1px solid var(--ak-line)}
.ak-inline .ak-top{display:none}
.ak-top b{font-weight:500;font-size:16px;display:block} .ak-top small{display:block;color:var(--ak-mute);font-size:12.5px;margin-top:2px}
.ak-top .ak-t{flex:1;min-width:0}
.ak-ib{width:36px;height:36px;border-radius:50%;border:0;background:transparent;color:var(--ak-mute);display:grid;place-items:center;cursor:pointer;text-decoration:none}
.ak-ib:hover{background:var(--ak-soft);color:var(--ak-ink)} .ak-ib svg{width:20px;height:20px}
.ak-log{flex:1;overflow-y:auto;padding:18px 18px 8px;overscroll-behavior:contain;scroll-behavior:smooth}
.ak-inline .ak-log{padding:8px 0 16px}
.ak-hi h3{margin:6px 0 6px;font-weight:500;font-size:24px;line-height:1.25;letter-spacing:-.01em}
.ak-hi h3 span{background:var(--ak-g);-webkit-background-clip:text;background-clip:text;color:transparent}
.ak-inline .ak-hi h3{font-size:clamp(28px,5vw,44px)}
.ak-hi p{margin:0 0 16px;color:var(--ak-mute);font-size:14.5px;line-height:1.5}
.ak-chips{display:flex;flex-wrap:wrap;gap:8px}
.ak-chip{border:1px solid var(--ak-line);background:var(--ak-bg);color:var(--ak-ink);border-radius:999px;padding:9px 14px;font:inherit;font-size:14px;cursor:pointer;text-align:left;transition:background .15s}
.ak-chip:hover{background:var(--ak-soft)}
.ak-m{margin:0 0 16px;font-size:15px;line-height:1.6;word-wrap:break-word}
.ak-m.u{margin-left:auto;max-width:85%;width:fit-content;background:var(--ak-user);padding:10px 15px;border-radius:20px 20px 6px 20px;white-space:pre-wrap}
.ak-m.a{display:flex;gap:10px}
.ak-m.a .ak-star{margin-top:2px}
.ak-m.a .ak-b{flex:1;min-width:0}
.ak-m p{margin:0 0 10px} .ak-m p:last-child{margin-bottom:0} .ak-m .ak-h{font-weight:500}
.ak-m ul,.ak-m ol{margin:0 0 10px;padding-left:20px} .ak-m li{margin:3px 0}
.ak-m a{color:var(--ak-link);text-decoration:underline;text-underline-offset:2px}
.ak-m i{font-style:italic}
.ak-dots{display:inline-flex;gap:4px;padding:8px 0}
.ak-dots i{width:7px;height:7px;border-radius:50%;background:var(--ak-g);animation:akd 1s infinite ease-in-out}
.ak-dots i:nth-child(2){animation-delay:.15s}.ak-dots i:nth-child(3){animation-delay:.3s}
@keyframes akd{0%,80%,100%{opacity:.25;transform:scale(.8)}40%{opacity:1;transform:none}}
.ak-busy .ak-star{animation:aks 2.4s linear infinite} @keyframes aks{to{transform:rotate(360deg)}}
.ak-form{padding:10px 12px 12px;border-top:1px solid transparent}
.ak-inline .ak-form{padding:0 0 calc(8px + env(safe-area-inset-bottom));position:sticky;bottom:0;background:var(--ak-page,transparent)}
.ak-box{display:flex;align-items:flex-end;gap:6px;background:var(--ak-soft);border-radius:26px;padding:6px 6px 6px 18px;border:1px solid transparent;transition:border-color .15s}
.ak-box:focus-within{border-color:var(--ak-line)}
.ak-box textarea{flex:1;border:0;background:transparent;color:var(--ak-ink);font:inherit;font-size:16px;line-height:1.45;resize:none;max-height:140px;padding:9px 0;outline:0}
.ak-box textarea::placeholder{color:var(--ak-mute)}
.ak-send{width:40px;height:40px;flex:none;border-radius:50%;border:0;background:var(--ak-ink);color:var(--ak-bg);display:grid;place-items:center;cursor:pointer}
.ak-send:disabled{opacity:.3;cursor:default} .ak-send svg{width:20px;height:20px}
.ak-note{margin:8px 6px 0;color:var(--ak-mute);font-size:11.5px;line-height:1.4;text-align:center}
.ak-note button{font:inherit;color:inherit;background:none;border:0;padding:0;text-decoration:underline;cursor:pointer}
@media (max-width:560px){
  .ak-panel{right:0;left:0;bottom:0;width:100%;height:calc(100dvh - 48px);border-radius:24px 24px 0 0;border-bottom:0}
  .ak-fab{height:46px;padding:0 16px 0 12px}
  .ak-fab span{font-size:14.5px}
  .ak-top a.ak-ib{display:none}
}
@media (prefers-reduced-motion:reduce){.ak *, .ak{transition:none!important;animation:none!important}}
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

let gid = 0;
const star = () => { const id = 'akg' + (++gid); return `<svg class="ak-star" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4285f4"/><stop offset=".55" stop-color="#9b72cb"/><stop offset="1" stop-color="#d96570"/></linearGradient></defs><path fill="url(#${id})" d="M12 2c.6 5.2 4.8 9.4 10 10-5.2.6-9.4 4.8-10 10-.6-5.2-4.8-9.4-10-10 5.2-.6 9.4-4.8 10-10z"/></svg>`; };
const I = {
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  full: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
  new: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>'
};

/* ---------- DOM ---------- */
const host = document.createElement('div');
host.className = 'ak' + (inline ? ' ak-inline' : '');
host.innerHTML = `
  ${inline ? '' : `<button class="ak-fab" type="button" aria-haspopup="dialog" aria-controls="ak-panel">${star()}<span>Ask Repo</span></button>`}
  <section class="ak-panel" id="ak-panel" role="${inline ? 'region' : 'dialog'}" aria-label="Ask Repo"${inline ? '' : ' aria-modal="false"'}>
    <header class="ak-top">${star()}<div class="ak-t"><b>Ask Repo</b><small>Answers from what The Repo has published</small></div>
      <button class="ak-ib" type="button" data-new title="New conversation" aria-label="New conversation">${I.new}</button>
      <a class="ak-ib" href="/ask/" title="Open full page" aria-label="Open full page">${I.full}</a>
      <button class="ak-ib" type="button" data-close title="Close" aria-label="Close">${I.x}</button></header>
    <div class="ak-log" aria-live="polite"></div>
    <form class="ak-form"><div class="ak-box"><textarea rows="1" maxlength="1500" placeholder="Ask anything about The Repo" aria-label="Your question"></textarea>
      <button class="ak-send" type="submit" aria-label="Send" disabled>${I.up}</button></div>
      <p class="ak-note">AI answers from the site's own pages. Anything not decided yet shows as “to be confirmed”.${inline ? ' <button type="button" data-new>New conversation</button>' : ''}</p></form>
  </section>`;
(inline || document.body).appendChild(host);
const $ = s => host.querySelector(s);
const log = $('.ak-log'), ta = $('textarea'), send = $('.ak-send'), form = $('form'), fab = $('.ak-fab');

let msgs = []; try { msgs = JSON.parse(sessionStorage.getItem(KEY)) || []; } catch {}
let busy = false, ctrl = null;
const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(msgs.slice(-20))); } catch {} };

function hello() {
  const s = SUGGEST[where];
  return `<div class="ak-hi">${inline ? '' : star()}<h3><span>Hello.</span> Ask anything about The Repo.</h3>
    <p>The Awards, the Summit, Second Brain, Skills, Originals. Answers come only from what's published here.</p>
    <div class="ak-chips">${s.map(q => `<button class="ak-chip" type="button" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div></div>`;
}
const bubble = m => m.role === 'user'
  ? `<div class="ak-m u">${esc(m.content)}</div>`
  : `<div class="ak-m a">${star()}<div class="ak-b">${md(m.content)}</div></div>`;
function render() {
  log.innerHTML = msgs.length ? msgs.map(bubble).join('') : hello();
  log.scrollTop = log.scrollHeight;
}
render();

function grow() { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 140) + 'px'; send.disabled = busy || !ta.value.trim(); }
ta.addEventListener('input', grow);
ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
form.addEventListener('submit', e => { e.preventDefault(); ask(ta.value); });

async function ask(q) {
  q = String(q || '').trim(); if (!q || busy) return;
  busy = true; ta.value = ''; grow();
  msgs.push({ role: 'user', content: q }); save(); render();
  const row = document.createElement('div'); row.className = 'ak-m a ak-busy';
  row.innerHTML = `${star()}<div class="ak-b"><span class="ak-dots" aria-label="Thinking"><i></i><i></i><i></i></span></div>`;
  log.appendChild(row); log.scrollTop = log.scrollHeight;
  const body = row.querySelector('.ak-b');
  let out = '';
  try {
    ctrl = new AbortController();
    const r = await fetch('/api/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, signal: ctrl.signal,
      body: JSON.stringify({ page: P, messages: msgs.slice(-12) }) });
    if (!r.ok || !r.body) {
      out = r.status === 429 ? 'You’ve asked a lot in a short time. Please try again in a few minutes.'
        : r.status === 503 ? 'Ask Repo isn’t switched on yet. Meanwhile, the [Awards](/awards/) and [Summit](/summit/) pages answer the top questions.'
        : 'Sorry, I couldn’t answer that just now. Please try again.';
    } else {
      const rd = r.body.getReader(), dec = new TextDecoder();
      let t = 0;
      for (;;) {
        const { done, value } = await rd.read(); if (done) break;
        out += dec.decode(value, { stream: true });
        if (!t) t = requestAnimationFrame(() => { t = 0; body.innerHTML = md(out); const near = log.scrollHeight - log.scrollTop - log.clientHeight < 140; if (near) log.scrollTop = log.scrollHeight; });
      }
    }
  } catch (err) {
    if (err?.name !== 'AbortError') out = out || 'Sorry, the connection dropped. Please try again.';
  }
  busy = false; ctrl = null;
  if (out.trim()) { msgs.push({ role: 'assistant', content: out.trim() }); save(); }
  else msgs.pop();
  render(); grow();
  if (!matchMedia('(pointer:coarse)').matches) ta.focus();
}

function reset() { ctrl?.abort(); busy = false; msgs = []; save(); render(); grow(); ta.focus(); }
host.addEventListener('click', e => {
  const c = e.target.closest('[data-q]'); if (c) return ask(c.dataset.q);
  if (e.target.closest('[data-new]')) return reset();
  if (e.target.closest('[data-close]')) return close();
});

/* ---------- open / close (floating mode) ---------- */
function open(q) {
  if (inline) { if (q) ask(q); ta.focus(); return; }
  host.classList.add('open'); fab?.setAttribute('aria-expanded', 'true');
  if (q) ask(q); else setTimeout(() => ta.focus(), 60);
}
function close() { host.classList.remove('open'); fab?.setAttribute('aria-expanded', 'false'); fab?.focus(); }
fab?.addEventListener('click', () => open());
document.addEventListener('keydown', e => { if (e.key === 'Escape' && host.classList.contains('open')) close(); });
document.addEventListener('click', e => {
  const a = e.target.closest('[data-ask], a[href="#ask"]'); if (!a || host.contains(a)) return;
  e.preventDefault(); open(a.dataset.ask || '');
});
document.addEventListener('submit', e => {
  const f = e.target.closest('[data-ask-form]'); if (!f) return;
  e.preventDefault(); const i = f.querySelector('input,textarea'); const q = i?.value || ''; if (i) i.value = ''; open(q);
});
// Links inside answers go to other pages: close the panel on the way.
log.addEventListener('click', e => { if (e.target.closest('a[href^="/"]') && !inline) host.classList.remove('open'); });

/* keep clear of the mobile Apply bar on Awards and Summit */
function lift() {
  if (!fab) return;
  const bar = document.querySelector('.mbar');
  fab.classList.toggle('lift', !!bar && getComputedStyle(bar).display !== 'none' && bar.getBoundingClientRect().height > 0);
}
lift(); addEventListener('resize', lift, { passive: true }); addEventListener('scroll', () => requestAnimationFrame(lift), { passive: true });

if (!inline && (location.hash === '#ask' || new URLSearchParams(location.search).get('ask'))) open(new URLSearchParams(location.search).get('ask') || '');
if (inline) { const q = new URLSearchParams(location.search).get('q'); if (q) ask(q); }

window.RepoAsk = { open, close, ask };
})();
