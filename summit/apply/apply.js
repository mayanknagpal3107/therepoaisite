/* =====================================================================
   The Repo Summit 2027 · apply for a seat.
   Journey:  sign in (LinkedIn, ChatGPT or email; shared Repo login)
     -> 1 You          "Is this you?", filled from LinkedIn / ChatGPT (shared profile)
     -> 2 Stage        early (idea to seed) or later (Series A on); the questions change
     -> 3 What you're building   questions for that stage (questions.js)
     -> 4 Your video   required: record, upload or a link
     -> 5 Proof        at least one: website, the idea, a demo, GitHub commits, behind the scenes
     -> 6 Why the Summit         why now, what you want, what success looks like, expectations
     -> 7 Review and send
     -> Waitlist: your place, review batches every two weeks, share to move up,
        then the Repo ecosystem (circles, Second Brain, Skills) and the Summit app.
   Proof can be added at ANY step from the "Proof" panel (desktop) or button (mobile).
   State: shared Repo profile (kit/profile.js) apps.summit, so the Summit app and
   the Awards read the same person. The waitlist is a demo kept in this browser.
   ===================================================================== */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const root = document.documentElement, A = $('#app');
const RP = window.RepoProfile, Q = window.SUMMIT_Q, STAGES = window.SUMMIT_STAGES;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- icons ---------- */
const I = {
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', send: '<path d="M4 12 20 4l-6 16-3-7z"/>', list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', back: '<path d="M19 12H5M11 6l-6 6 6 6"/>', check: '<path d="m5 12 5 5 9-10"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>', bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  cam: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3z"/>', gh: '<path d="M9 19c-4 1.3-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.8 2.8 5.8 3.1 5.8 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4.4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', clip: '<path d="M20 11.5 12.5 19a5 5 0 0 1-7-7L13 4.5a3.3 3.3 0 0 1 4.7 4.7L10.3 16.6a1.7 1.7 0 0 1-2.4-2.4L14.5 7.6"/>',
  up: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>', link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>', rec: '<circle cx="12" cy="12" r="6"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>', plus: '<path d="M12 5v14M5 12h14"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  spark: '<path d="M12 3c.5 4.5 4.5 8.5 9 9-4.5.5-8.5 4.5-9 9-.5-4.5-4.5-8.5-9-9 4.5-.5 8.5-4.5 9-9z"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a2 2 0 0 0-3-1zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/>',
  circle: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="4" r="1.6"/><circle cx="19" cy="9" r="1.6"/><circle cx="17" cy="18" r="1.6"/><circle cx="7" cy="18" r="1.6"/><circle cx="5" cy="9" r="1.6"/>',
  film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>', phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', doc: '<path d="M14 3H6v18h12V7l-4-4zM14 3v4h4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-2-2l.8-1-1-2z"/>'
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || ''}</svg>`;
const GPT = '<svg class="gp" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M22.28 9.82a5.98 5.98 0 0 0-.52-4.91 6.05 6.05 0 0 0-6.51-2.9A6.07 6.07 0 0 0 4.98 4.18a5.98 5.98 0 0 0-4 2.9 6.05 6.05 0 0 0 .75 7.1 5.98 5.98 0 0 0 .51 4.91 6.05 6.05 0 0 0 6.51 2.9A5.98 5.98 0 0 0 13.26 24a6.06 6.06 0 0 0 5.77-4.21 5.99 5.99 0 0 0 4-2.9 6.06 6.06 0 0 0-.75-7.07zm-9.02 12.61a4.48 4.48 0 0 1-2.88-1.04l.14-.08 4.78-2.76a.79.79 0 0 0 .39-.68v-6.74l2.02 1.17a.07.07 0 0 1 .04.05v5.58a4.5 4.5 0 0 1-4.49 4.5zm-9.66-4.13a4.47 4.47 0 0 1-.53-3.01l.14.09 4.78 2.76a.77.77 0 0 0 .78 0l5.84-3.37v2.33a.08.08 0 0 1-.03.06l-4.84 2.79a4.5 4.5 0 0 1-6.14-1.65zM2.34 7.9a4.49 4.49 0 0 1 2.37-1.97v5.68a.77.77 0 0 0 .39.68l5.81 3.35-2.02 1.17a.08.08 0 0 1-.07 0l-4.83-2.79A4.5 4.5 0 0 1 2.34 7.87zm16.6 3.86-5.84-3.39 2.02-1.16a.08.08 0 0 1 .07 0l4.83 2.79a4.49 4.49 0 0 1-.68 8.1v-5.68a.79.79 0 0 0-.4-.67zm2-3.02-.14-.09-4.77-2.78a.78.78 0 0 0-.79 0L9.41 9.23V6.9a.07.07 0 0 1 .03-.06l4.83-2.79a4.5 4.5 0 0 1 6.68 4.66zM8.31 12.86l-2.02-1.16a.08.08 0 0 1-.04-.06V6.07a4.5 4.5 0 0 1 7.38-3.45l-.14.08L8.7 5.46a.79.79 0 0 0-.39.68zm1.1-2.37 2.6-1.5 2.61 1.5v3l-2.6 1.5-2.61-1.5z"/></svg>';

/* ---------- state (shared Repo profile, apps.summit) ---------- */
const S = RP.app('summit');
S.a = S.a || {}; S.proofs = S.proofs || []; S.shares = S.shares || {};
let VIDEO_URL = null;            // the recorded / picked video, this session only
let saveT;
const persist = () => RP.setApp('summit', S);
const soon = () => { clearTimeout(saveT); saveT = setTimeout(persist, 250); };
const band = () => (STAGES.find(s => s.id === S.stageId) || {}).band || '';
const stageName = () => (STAGES.find(s => s.id === S.stageId) || {}).t || '';
const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

/* ---------- the steps ---------- */
const STEPS = [
  { id: 'you', t: 'You', h: 'Is this <span>you?</span>' },
  { id: 'stage', t: 'Stage', h: 'Where is the company <span>today?</span>' },
  { id: 'build', t: 'What you\u2019re building', h: 'What are you <span>building?</span>' },
  { id: 'video', t: 'Your video', h: 'Say hello, <span>on video.</span>' },
  { id: 'proof', t: 'Proof', h: 'Show us you\u2019re <span>building.</span>' },
  { id: 'why', t: 'Why the Summit', h: 'Why this <span>room?</span>' },
  { id: 'review', t: 'Review', h: 'Check it, <span>then send.</span>' }
];
const PERSON = [['person.name', 'Full name'], ['person.title', 'Role and company'], ['person.email', 'Email'], ['person.phone', 'Mobile (WhatsApp)'], ['person.city', 'City'], ['person.linkedin', 'LinkedIn']];
const COMPANY = [['company.name', 'Company'], ['company.website', 'Website'], ['company.oneLiner', 'What it does, in one line']];
const qset = () => Q[band()] || [];
const answered = q => { const v = S.a[q.id]; return Array.isArray(v) ? v.length > 0 : !!String(v || '').trim(); };
function missing(id) {
  if (id === 'you') return PERSON.filter(([p]) => p !== 'person.linkedin' && !String(RP.val(p)).trim()).map(([, l]) => l);
  if (id === 'stage') return [!S.stageId && 'Pick a stage', ...COMPANY.filter(([p]) => p !== 'company.website' && !String(RP.val(p)).trim()).map(([, l]) => l)].filter(Boolean);
  if (id === 'build') return band() ? qset().filter(q => q.need && !answered(q)).map(q => q.q) : ['Pick a stage first'];
  if (id === 'video') return S.video ? [] : ['A short video'];
  if (id === 'proof') return S.proofs.length ? [] : ['At least one proof'];
  if (id === 'why') return Q.why.filter(q => q.need && !answered(q)).map(q => q.q);
  if (id === 'review') return S.agree ? [] : ['Your OK to share it with the council'];
  return [];
}
const stepIdx = () => Math.max(0, STEPS.findIndex(s => s.id === S.step));
const allMissing = () => STEPS.filter(s => s.id !== 'review').flatMap(s => missing(s.id).map(m => ({ s, m })));

/* ---------- proof kinds ---------- */
const PROOF = [
  { k: 'website', icon: 'globe', t: 'Website', s: 'Your product, a landing page or a live demo.', field: 'url', ph: 'bhashaos.com' },
  { k: 'idea', icon: 'bulb', t: 'The idea', s: 'Write it up: the problem, your insight, why now.', field: 'text', ph: 'The problem, the insight, why you, why now.' },
  { k: 'demo', icon: 'film', t: 'A demo video', s: 'The product working. Loom, YouTube, Drive or a file.', field: 'urlfile', ph: 'loom.com/share/…' },
  { k: 'github', icon: 'gh', t: 'GitHub commits', s: 'Connect GitHub. We read commit activity, never your code.', field: 'github', ph: 'your GitHub username or organisation' },
  { k: 'bts', icon: 'eye', t: 'Behind the scenes', s: 'What it really took: a doc, photos, a deck, your numbers.', field: 'urlfile', ph: 'A link, or attach a file' }
];
const SAMPLE_PROOF = { website: 'bhashaos.com', idea: 'Half of India will reach the internet by voice, not by typing. Every helpline, bank and government service is still built for people who read English. We are building the voice layer: an agent that listens in 14 languages and a ₹1,900 speaker for homes without a smartphone.', demo: 'youtu.be/bhashaos-saathi-demo', github: 'bhashaos', bts: 'drive.google.com/bhashaos-pilot-notes' };
const proofOf = k => S.proofs.find(p => p.k === k);
const PK = k => PROOF.find(p => p.k === k);

/* GitHub: a simulated read of commit activity, seeded on the name */
function ghData(name) {
  let h = hash(name.toLowerCase()); const rnd = () => (h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0) / 4294967296;
  const days = Array.from({ length: 84 }, (_, i) => { const r = rnd(), wk = (i % 7) > 4; return r < (wk ? .45 : .14) ? 0 : Math.ceil(r * (wk ? 4 : 9)); });
  return { name, days, commits: days.reduce((a, b) => a + b, 0), active: days.filter(Boolean).length, repos: 3 + (hash(name) % 9), langs: ['Python', 'TypeScript', 'Rust', 'Kotlin', 'Go'].filter((_, i) => (hash(name) >> i) & 1).slice(0, 3).join(', ') || 'Python' };
}
const ghGraph = d => `<div class="gh-grid" role="img" aria-label="${d.commits} commits on ${d.active} days in the last 12 weeks">${d.days.map(n => `<i class="l${n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : 3}"></i>`).join('')}</div>`;

/* =====================================================================
   SCREENS
   ===================================================================== */
const siteNav = () => window.RepoNav ? RepoNav.html({ current: 'summit', modeAttrs: 'data-rn-self' }) : '';
function render() {
  const u = window.Repo && Repo.user();
  if (!u) return renderStart();
  RP.seedFromLogin();
  if (S.status === 'sent' || S.status === 'approved') return renderDone();
  if (!S.step) S.step = 'you';
  if (!S.mode) return renderPick();
  renderFlow();
}
const go = id => { S.step = id; persist(); renderFlow(); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); const h = $('.sa-main h1'); h && h.focus({ preventScroll: true }); };

/* ---------- 0. signed out ---------- */
function renderStart() {
  A.className = 'sa sa-start';
  A.innerHTML = siteNav() + `<main class="st">
    <section class="st-l">
      <p class="eyebrow"><b>The Repo Summit 2027</b> · Apply for a seat</p>
      <h1>A seat in <span>the room.</span></h1>
      <p class="lead">One working day with founders who\u2019ve done it. Invite only, for the most serious builders from India and APAC. Tell us who you are, show us what you\u2019re building, and why this room matters to you now.</p>
      <div class="sso">
        <button class="sso-b" data-act="sso" data-via="LinkedIn"><span class="li">in</span>Continue with LinkedIn<em>Best for your profile</em></button>
        <button class="sso-b" data-act="sso" data-via="ChatGPT">${GPT}Continue with ChatGPT</button>
        <button class="sso-b ghost" data-act="sso" data-via="Email">${ic('chat')}Use my email instead</button>
      </div>
      <p class="fine">${ic('lock')} One Repo account for the Summit, the Awards and the platform. If you applied to the Awards, your answers come with you.</p>
    </section>
    <aside class="st-r" aria-label="How applying works">
      <div class="rings" aria-hidden="true"><i></i><i></i><i></i><b></b></div>
      <ol class="how">
        <li><b>Sign in, check your profile.</b><span>We read LinkedIn or ChatGPT so you don\u2019t type it again.</span></li>
        <li><b>Tell us what you\u2019re building.</b><span>Different questions for early and later stage. About 10 minutes.</span></li>
        <li><b>Add a short video and proof.</b><span>Your website, the idea, a demo, your GitHub commits, behind the scenes.</span></li>
        <li><b>A council reads it.</b><span>Applications are read in batches, every two weeks. Seats are very limited.</span></li>
      </ol>
      <p class="when">April–May 2027 · Bengaluru · <span class="tbc">date to come</span></p>
    </aside>
  </main>`;
}

/* ---------- the flow shell: rail, main, proof panel ---------- */
function renderFlow() {
  if (S.mode === 'ai') return renderAI();
  const i = stepIdx(), st = STEPS[i], n = S.proofs.length;
  A.className = 'sa sa-flow';
  A.innerHTML = `<header class="sa-top">
      <a class="sa-brand" href="/summit/" aria-label="The Repo Summit"><img class="mark" src="/kit/logo/repo.svg" alt=""><span>Summit <b>2027</b></span></a>
      <span class="ttl"><b>Apply for a seat</b><small>Step ${i + 1} of ${STEPS.length}</small></span>
      <span class="sp"></span>
      <span class="saved" aria-live="polite">${ic('check')} Saved</span>
      ${modeSeg()}
      <button class="proof-pill" data-act="proofs" aria-haspopup="dialog">${ic('bolt')}<span>Proof</span><b>${n}</b></button>
      <button class="sa-ib th" data-act="theme" aria-label="Switch light or dark">${ic('moon', 'mo')}${ic('sun', 'su')}</button>
      <span data-repo-shell></span>
    </header>
    <div class="bar" aria-hidden="true"><i style="width:${Math.round((i + 1) / STEPS.length * 100)}%"></i></div>
    <div class="sa-body">
      <nav class="rail" aria-label="Application steps"><ol>${STEPS.map((s, j) => { const done = !missing(s.id).length && s.id !== 'review'; return `<li><button data-go="${s.id}" class="${j === i ? 'on' : ''} ${done ? 'did' : ''}" ${j === i ? 'aria-current="step"' : ''}><i>${done ? ic('check') : j + 1}</i><span>${esc(s.t)}</span></button></li>`; }).join('')}</ol>
        <p class="fine">Your answers save as you go. Come back any time.</p></nav>
      <main class="sa-main" id="main">
        <p class="eyebrow"><b>${String(i + 1).padStart(2, '0')}</b> · ${esc(st.t)}${st.id === 'build' && band() ? ` · ${band() === 'early' ? 'Early stage' : 'Later stage'} questions` : ''}</p>
        <h1 tabindex="-1">${st.h}</h1>
        ${({ you: stepYou, stage: stepStage, build: stepBuild, video: stepVideo, proof: stepProof, why: stepWhy, review: stepReview }[st.id])()}
        <div class="nav-b">
          ${i > 0 ? `<button class="go alt" data-go="${STEPS[i - 1].id}">${ic('back')}Back</button>` : '<span></span>'}
          ${st.id === 'review' ? `<button class="go acc" data-act="send" ${allMissing().length || !S.agree ? 'disabled' : ''}>Send my application ${ic('arrow')}</button>` : `<button class="go pri" data-go="${STEPS[i + 1].id}">${missing(st.id).length ? 'Continue, finish later' : 'Continue'} ${ic('arrow')}</button>`}
        </div>
      </main>
      <aside class="side" aria-label="Proof that you're building">${proofPanel()}</aside>
    </div>`;
  RP.bind(A);
  const rl = $('.rail'), on = $('.rail .on'); if (rl && on && rl.scrollWidth > rl.clientWidth) rl.scrollLeft = on.offsetLeft - 16;
  if (st.id === 'you' && !RP.enriched() && !ENRICHING) enrichNow();
}

/* ---------- 1. You ---------- */
function stepYou() {
  const u = Repo.user(), via = u.via || 'LinkedIn';
  const fld = ([p, l]) => { const src = RP.source(p) || (RP.info(p).src || ''), v = RP.val(p); return `<label class="fld"><span class="lb">${esc(l)}</span><input data-profile="${p}" value="${esc(v)}" ${p === 'person.email' ? 'type="email" autocomplete="email"' : p === 'person.phone' ? 'type="tel" autocomplete="tel" inputmode="tel"' : ''} placeholder="${p === 'person.phone' ? '+91' : ''}"><span class="src ${v ? '' : 'miss'}">${v ? `<span class="dot"></span>From ${esc(src || 'you')}` : p === 'person.linkedin' ? 'Optional' : 'Needed'}</span></label>`; };
  return `<p class="lead">${ENRICHING ? `Reading your ${esc(via)} profile\u2026` : `We filled this from ${esc(via)} and public records. Fix anything that\u2019s wrong. Nothing is shared until you send.`}</p>
    ${ENRICHING ? `<div class="enr">${[['identity', 'Your identity'], ['profile', 'Your professional profile'], ['company', 'Your company'], ['repo', 'Your Repo history']].map(([g, t], k) => `<div class="enr-r ${ENR_DONE.has(g) ? 'ok' : ''}" data-g="${g}" style="--d:${k * .15}s"><span class="spin"></span>${ic('check', 'ck')}${t}</div>`).join('')}</div>` : `
    <div class="grid2">${PERSON.map(fld).join('')}</div>
    ${RP.app('awards').stage ? `<p class="note">${ic('spark')} You started an Awards application. Your profile is shared, so anything you fix here is fixed there too.</p>` : ''}`}`;
}
let ENRICHING = false; const ENR_DONE = new Set();
function enrichNow() {
  ENRICHING = true; ENR_DONE.clear(); renderFlow();
  const u = Repo.user();
  RP.enrich(u.via || 'LinkedIn', st => { const prev = [...ENR_DONE]; ['identity', 'profile', 'company', 'repo'].slice(0, ['identity', 'profile', 'company', 'repo'].indexOf(st.g)).forEach(g => ENR_DONE.add(g)); if (ENR_DONE.size !== prev.length && S.step === 'you') $$('.enr-r').forEach((r, k) => r.classList.toggle('ok', ENR_DONE.has(r.dataset.g))); }, reduce ? 0.05 : 0.32)
    .then(() => { ENRICHING = false; persist(); if ((S.step === 'you' || S.mode === 'ai') && !S.status) renderFlow(); });
}

/* ---------- 2. Stage ---------- */
function stepStage() {
  return `<p class="lead">The questions change with your stage. Early stage is about what you\u2019ve shipped and learned; later stage is about what\u2019s breaking and what you can pass on.</p>
    <div class="stages" role="radiogroup" aria-label="Stage">${STAGES.map(s => `<button role="radio" aria-checked="${S.stageId === s.id}" class="stg ${S.stageId === s.id ? 'on' : ''}" data-stage="${s.id}"><small>${s.band === 'early' ? 'Early' : 'Later'}</small><b>${esc(s.t)}</b><span>${esc(s.s)}</span></button>`).join('')}</div>
    <div class="grid2" style="margin-top:22px">${COMPANY.map(([p, l]) => `<label class="fld ${p === 'company.oneLiner' ? 'wide' : ''}"><span class="lb">${esc(l)}</span><input data-profile="${p}" value="${esc(RP.val(p))}"><span class="src">${RP.val(p) ? `<span class="dot"></span>From ${esc(RP.source(p) || RP.info(p).src || 'you')}` : p === 'company.website' ? 'Optional' : 'Needed'}</span></label>`).join('')}</div>`;
}

/* ---------- questions ---------- */
function qBlock(q) {
  const v = S.a[q.id];
  let input;
  if (q.type === 'chips' || q.type === 'multi') input = `<div class="chips" ${q.type === 'multi' ? 'data-multi' : ''} data-q="${q.id}" role="group" aria-label="${esc(q.q)}">${q.opts.map(o => { const on = q.type === 'multi' ? (v || []).includes(o) : v === o; return `<button type="button" class="${on ? 'on' : ''}" aria-pressed="${on}">${esc(o)}</button>`; }).join('')}</div>`;
  else if (q.type === 'line') input = `<input class="ans" data-a="${q.id}" value="${esc(v || '')}" aria-label="${esc(q.q)}" placeholder="If I leave with \u2026, it was worth it.">`;
  else input = `<textarea class="ans" data-a="${q.id}" rows="4" aria-label="${esc(q.q)}">${esc(v || '')}</textarea><span class="wc" data-wc="${q.id}">${words(v)} words</span>`;
  return `<div class="q"><div class="q-h"><b>${esc(q.q)}${q.need ? '' : ' <em>Optional</em>'}</b>${q.hint ? `<span>${esc(q.hint)}</span>` : ''}</div>${input}
    ${!answered(q) && q.sample ? `<button class="lnk sm" data-sample="${q.id}" data-set="${band() && Q[band()].includes(q) ? band() : 'why'}">${ic('spark')}Use a sample answer (demo)</button>` : ''}</div>`;
}
const words = t => String(t || '').trim().split(/\s+/).filter(Boolean).length;
function stepBuild() {
  if (!band()) return `<p class="lead">Pick your stage first, so we ask the right questions.</p><button class="go alt" data-go="stage">${ic('back')}Choose a stage</button>`;
  return `<p class="lead">${band() === 'early' ? `You\u2019re at <b>${esc(stageName())}</b>. Tell us what you\u2019ve shipped and what you\u2019ve learned. Plain words beat polish.` : `You\u2019re at <b>${esc(stageName())}</b>. Tell us what\u2019s changing, what\u2019s breaking, and what you could teach an earlier founder.`} <button class="lnk" data-go="stage">Change stage</button></p>
    ${qset().map(qBlock).join('')}`;
}
function stepWhy() {
  return `<p class="lead">Seats are very limited, so this is where the council reads most closely. Be honest about what you want from the day.</p>${Q.why.map(qBlock).join('')}`;
}

/* ---------- 4. Video ---------- */
let rec = null;
function stepVideo() {
  const v = S.video;
  return `<p class="lead">Up to 90 seconds, in your own words: who you are, what you\u2019re building and why you. Phone video is perfect. This one is required.</p>
    ${v ? `<div class="vid-done">
        ${VIDEO_URL ? `<video src="${VIDEO_URL}" controls playsinline></video>` : `<div class="vid-ph">${ic('film')}<span>${v.kind === 'link' ? 'Linked video' : 'Video added'}</span></div>`}
        <div><b>${esc(v.kind === 'link' ? v.url : v.name)}</b><span>${v.kind === 'rec' ? `Recorded here · ${v.secs || 0}s` : v.kind === 'file' ? `Uploaded · ${esc(v.size || '')}` : 'Link'}</span>
        <button class="lnk" data-act="vid-clear">${ic('x')}Replace the video</button></div></div>`
    : `<div class="vopts">
        <div class="vopt rec"><div class="cam" id="cam">${ic('cam')}<span>Your camera stays off until you press record.</span></div>
          <div class="row"><button class="go acc" data-act="rec">${ic('rec')}Record now</button><span class="tmr" id="tmr" aria-live="polite"></span></div></div>
        <div class="vopt"><b>${ic('up')}Upload a file</b><span>MP4 or MOV, up to 90 seconds, 200 MB.</span><label class="go alt sm file">Choose a file<input type="file" accept="video/*" data-act="vid-file" hidden></label></div>
        <div class="vopt"><b>${ic('link')}Share a link</b><span>Loom, YouTube (unlisted is fine) or Google Drive.</span><div class="row"><input class="ans" id="vid-url" placeholder="loom.com/share/…" aria-label="Video link"><button class="go alt sm" data-act="vid-link">Add</button></div></div>
      </div>
      <button class="lnk sm" data-act="vid-sample">${ic('spark')}Use a sample video (demo)</button>`}
    <ul class="tips"><li>Look at the camera, not the screen.</li><li>Say one thing only you would say.</li><li>Don\u2019t script it. We\u2019re listening for you, not production.</li></ul>`;
}
async function startRec() {
  const cam = $('#cam'), btn = $('[data-act=rec]'), tmr = $('#tmr');
  if (rec) { rec.stop(); return; }
  if (!navigator.mediaDevices || !window.MediaRecorder) { toast('Recording isn\u2019t available in this browser. Upload a file or share a link.'); return; }
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true }); } catch { toast('No camera access. Upload a file or share a link instead.'); return; }
  cam.innerHTML = '<video autoplay muted playsinline></video>'; const vEl = cam.querySelector('video'); vEl.srcObject = stream;
  const chunks = []; rec = new MediaRecorder(stream); let secs = 0;
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  const iv = setInterval(() => { secs++; tmr.textContent = `● ${secs}s / 90s`; if (secs >= 90) rec.stop(); }, 1000);
  rec.onstop = () => { clearInterval(iv); stream.getTracks().forEach(t => t.stop()); VIDEO_URL = URL.createObjectURL(new Blob(chunks, { type: 'video/webm' })); S.video = { kind: 'rec', name: 'Your intro video', secs }; rec = null; persist(); renderFlow(); };
  rec.start(); btn.innerHTML = ic('stop') + 'Stop'; tmr.textContent = '● 0s / 90s';
}

/* ---------- 5. Proof ---------- */
function proofCard(p, compact) {
  const have = proofOf(p.k);
  if (have) return `<div class="pf on">${ic(p.icon)}<div><b>${esc(p.t)}</b>${have.gh ? `<span>${have.gh.commits} commits · ${have.gh.active} active days · ${have.gh.repos} repos</span>${compact ? '' : ghGraph(have.gh)}` : `<span class="v">${esc(have.v.length > 90 ? have.v.slice(0, 90) + '\u2026' : have.v)}</span>`}</div><button class="sa-ib sm" data-unproof="${p.k}" aria-label="Remove ${esc(p.t)}">${ic('x')}</button></div>`;
  return `<button class="pf" data-proof="${p.k}">${ic(p.icon)}<div><b>${esc(p.t)}</b><span>${esc(p.s)}</span></div>${ic('plus', 'pl')}</button>`;
}
function stepProof() {
  return `<p class="lead">Add at least one. The more real it is, the better: a live website, your commits, a demo that works. You can add proof from any step using the <b>Proof</b> panel.</p>
    <div class="pfs">${PROOF.map(p => proofCard(p)).join('')}</div>`;
}
function proofPanel() {
  const n = S.proofs.length;
  return `<div class="pp"><div class="pp-h"><b>Proof you\u2019re building</b><span class="cnt ${n ? 'ok' : ''}">${n ? `${n} added` : 'None yet'}</span></div>
    <p>Add it at any point. The council looks at this first.</p>
    <div class="pfs compact">${PROOF.map(p => proofCard(p, true)).join('')}</div>
    <div class="pp-v ${S.video ? 'ok' : ''}">${ic('film')}<span>${S.video ? 'Video added' : 'Video still needed'}</span>${S.video ? ic('check') : `<button class="lnk sm" data-go="video">Add</button>`}</div></div>`;
}
function openProof(k) {
  const p = PK(k), have = proofOf(k);
  const m = modal(`<div class="md-h">${ic(p.icon)}<b>${esc(p.t)}</b><button class="sa-ib sm" data-close aria-label="Close">${ic('x')}</button></div>
    <p class="md-s">${esc(p.s)}</p>
    ${p.field === 'text' ? `<textarea class="ans" id="pv" rows="7" placeholder="${esc(p.ph)}">${esc(have ? have.v : '')}</textarea>`
      : p.field === 'github' ? `<div class="row"><span class="gh-at">github.com/</span><input class="ans" id="pv" placeholder="${esc(p.ph)}" value="${esc(have ? have.v : '')}" autocapitalize="off" spellcheck="false"></div><div id="ghv"></div>
        <p class="fine">${ic('lock')} Simulated. The real version asks GitHub for read-only access to commit activity on public and chosen private repos. We never read your code.</p>`
      : `<input class="ans" id="pv" placeholder="${esc(p.ph)}" value="${esc(have ? have.v : '')}">${p.field === 'urlfile' ? `<label class="go alt sm file" style="margin-top:10px">${ic('clip')}Attach a file instead<input type="file" id="pfile" hidden></label>` : ''}`}
    <div class="md-f"><button class="lnk sm" data-sp>${ic('spark')}Use a sample (demo)</button><span class="sp"></span><button class="go pri" data-ok>${p.field === 'github' ? 'Connect GitHub' : 'Add proof'}</button></div>`);
  const pv = $('#pv', m);
  $('[data-sp]', m).onclick = () => { pv.value = SAMPLE_PROOF[k]; pv.focus(); };
  const f = $('#pfile', m); if (f) f.onchange = () => { if (f.files[0]) pv.value = f.files[0].name; };
  $('[data-ok]', m).onclick = () => {
    const v = pv.value.trim(); if (!v) { pv.focus(); return; }
    const save = extra => { S.proofs = S.proofs.filter(x => x.k !== k).concat([{ k, v, at: Date.now(), ...extra }]); persist(); closeModal(); refresh(); toast(`${p.t} added as proof.`); };
    if (p.field === 'github') {
      const b = $('[data-ok]', m); b.disabled = true; b.innerHTML = '<span class="spin"></span>Reading commits\u2026';
      setTimeout(() => { const d = ghData(v.replace(/^.*github\.com\//, '').replace(/\/.*$/, '')); $('#ghv', m).innerHTML = `<div class="gh-card"><b>${d.commits} commits in the last 12 weeks</b><span>${d.active} active days · ${d.repos} repos · ${esc(d.langs)}</span>${ghGraph(d)}</div>`; b.disabled = false; b.textContent = 'Add as proof'; b.onclick = () => save({ gh: d }); }, reduce ? 50 : 900);
    } else save();
  };
  setTimeout(() => pv.focus(), 60);
}
const refresh = () => (S.status === 'sent' ? renderDone() : renderFlow());

/* ---------- 7. Review ---------- */
function stepReview() {
  const miss = allMissing();
  const row = (k, v, step) => `<div class="rv-r"><span>${esc(k)}</span><b>${v ? esc(Array.isArray(v) ? v.join(', ') : v) : '<em class="bad">Missing</em>'}</b><button class="lnk sm" data-go="${step}">${ic('edit')}Edit</button></div>`;
  return `<p class="lead">This is what the council will read. ${miss.length ? `<b class="bad">${miss.length} thing${miss.length > 1 ? 's' : ''} still to do.</b>` : 'Everything is in.'}</p>
    ${miss.length ? `<ul class="miss">${miss.map(({ s, m }) => `<li><button class="lnk" data-go="${s.id}">${esc(s.t)}: ${esc(m)}</button></li>`).join('')}</ul>` : ''}
    <section class="rv"><h3>You</h3>${row('Name', RP.val('person.name'), 'you')}${row('Role', RP.val('person.title'), 'you')}${row('City', RP.val('person.city'), 'you')}${row('Company', RP.val('company.name'), 'stage')}${row('Stage', stageName(), 'stage')}</section>
    <section class="rv"><h3>What you\u2019re building</h3>${qset().map(q => row(q.q, S.a[q.id], 'build')).join('') || row('Questions', '', 'stage')}</section>
    <section class="rv"><h3>Video and proof</h3>${row('Intro video', S.video ? (S.video.url || S.video.name) : '', 'video')}${S.proofs.length ? S.proofs.map(p => row(PK(p.k).t, p.gh ? `${p.gh.commits} commits, ${p.gh.active} active days` : p.v, 'proof')).join('') : row('Proof', '', 'proof')}</section>
    <section class="rv"><h3>Why the Summit</h3>${Q.why.map(q => row(q.q, S.a[q.id], 'why')).join('')}</section>
    <label class="agree"><input type="checkbox" data-act="agree" ${S.agree ? 'checked' : ''}><span>I\u2019m happy for the Summit council to read this application and watch my video. Repo uses AI to summarise it for them; a person decides. <a href="#" data-soon>Privacy policy</a> <span class="tbc">to come</span></span></label>`;
}

/* ---------- sent: the waitlist, share to move up, the ecosystem ---------- */
const BATCH = 200;
const placeNow = () => Math.max(1, S.place - Object.values(S.shares).reduce((a, b) => a + b, 0));
const SHARES = [
  { k: 'linkedin', t: 'LinkedIn', up: 220, icon: '<span class="li">in</span>' },
  { k: 'x', t: 'X', up: 140, icon: '<span class="xx">\ud835\udd4f</span>' },
  { k: 'whatsapp', t: 'WhatsApp', up: 110, icon: ic('wa') },
  { k: 'copy', t: 'Copy your link', up: 60, icon: ic('copy') }
];
const refCode = () => 'S27-' + (hash(RP.val('person.email') || Repo.user().email || 'x') % 46656).toString(36).toUpperCase().padStart(3, '0');
const shareText = () => `I\u2019ve applied for a seat at The Repo Summit 2027: one working day in Bengaluru with founders who\u2019ve done it. Invite only, and seats are very limited. If you\u2019re building, apply:`;
const shareUrl = () => `${location.origin}/summit/?ref=${refCode()}`;
function renderDone() {
  const first = (RP.val('person.name') || Repo.user().name || '').split(' ')[0];
  let rev = ''; try { rev = ((JSON.parse(localStorage.getItem('repo-summit-review') || '{}'))[(RP.val('person.email') || '').toLowerCase()] || {}).status || ''; } catch {}
  const p = placeNow(), b = Math.ceil(p / BATCH), total = S.total, approved = S.status === 'approved' || rev === 'invited';
  const toB1 = Math.max(0, p - BATCH);
  A.className = 'sa sa-done';
  A.innerHTML = siteNav() + `<main class="dn">
    <section class="dn-hero">
      <p class="eyebrow"><b>The Repo Summit 2027</b> · ${approved ? 'Approved' : rev === 'declined' ? 'Decision' : 'Application sent'}</p>
      ${approved ? `<h1>You\u2019re in, <span>${esc(first)}.</span></h1>
        <p class="lead">The council said yes. Your invitation, your pass and the people worth meeting are waiting in the Summit app.</p>
        <div class="btns"><a class="go acc" href="/summit-app/">${ic('phone')}Open the Summit app ${ic('arrow')}</a><button class="go alt" data-act="unapprove">Back to the waitlist (demo)</button></div>`
      : rev === 'declined' ? `<h1>Not this time, <span>${esc(first)}.</span></h1><p class="lead">The council couldn\u2019t offer you a seat this year. Seats are very limited and it was a hard call. Everything below is still yours.</p>`
      : `<h1>You\u2019re on <span>the waitlist.</span></h1>
        <p class="lead">Thanks, ${esc(first)}. Your application is with the Summit council. Seats are very limited, and every application is read by a person.</p>`}
    </section>
    ${approved || rev === 'declined' ? '' : `<section class="wl">
      <div class="wl-num">
        <span class="k">Your place</span>
        <b data-count="${p}">#${p.toLocaleString('en-IN')}</b>
        <span class="of">of ${total.toLocaleString('en-IN')} applications so far</span>
        <div class="wl-b ${b === 1 ? 'one' : ''}">${b === 1 ? `${ic('check')}You\u2019re in the first batch` : `Batch ${b} · ${toB1.toLocaleString('en-IN')} places from the first batch`}</div>
      </div>
      <div class="wl-how">
        <h2>We read applications <span>in batches.</span></h2>
        <p>The council reads a batch every two weeks, in waitlist order. Earlier batches are read while there are still seats to give. You hear back either way, by email and WhatsApp.</p>
        <ol class="batches">${[1, 2, 3, 4].map(n => `<li class="${n === b ? 'you' : ''} ${n < b ? 'past' : ''}"><b>Batch ${n}</b><span>${n === 1 ? 'Read first' : `${(n - 1) * 2} weeks later`}</span><small>Places ${((n - 1) * BATCH + 1).toLocaleString('en-IN')}–${(n * BATCH).toLocaleString('en-IN')}</small>${n === b ? '<em>You</em>' : ''}</li>`).join('')}</ol>
        <p class="fine">Batch dates <span class="tbc">to be confirmed</span> · Waitlist numbers are a demo.</p>
      </div>
    </section>
    <section class="sh">
      <div class="sh-l"><h2>Share it, <span>move up.</span></h2>
        <p>Share that you\u2019ve applied and you move up the waitlist, into an earlier batch. Every founder who applies with your link moves you up again. Seats are very limited, so earlier batches matter.</p>
        <div class="sh-prev"><p>${esc(shareText())}</p><span>${esc(shareUrl())}</span></div></div>
      <div class="sh-r">${SHARES.map(s => { const done = S.shares[s.k]; return `<button class="sh-b ${done ? 'on' : ''}" data-share="${s.k}">${s.icon}<span><b>${esc(s.t)}</b><small>${done ? `Shared · moved up ${s.up} places` : `Move up ${s.up} places`}</small></span>${done ? ic('check') : ic('arrow')}</button>`; }).join('')}
        <p class="fine">${ic('lock')} We only check that the post exists. We never post for you.</p></div>
    </section>`}
    ${ecosystem(approved)}
    <section class="dn-foot">
      <div><b>Your application</b><span>Sent ${new Date(S.sentAt || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · ${esc(stageName())} · ${S.proofs.length} proof${S.proofs.length === 1 ? '' : 's'} · video</span></div>
      <div class="btns"><button class="go alt sm" data-act="edit">${ic('edit')}Edit my application</button>${approved ? '' : `<button class="go alt sm" data-act="approve">${ic('eye')}Preview: approved (demo)</button>`}<button class="lnk sm" data-act="restart">Start over (demo)</button></div>
    </section>
  </main>`;
  if (!reduce) { const el = $('[data-count]'); if (el && S.lastShown && S.lastShown !== p) countTo(el, S.lastShown, p); }
  S.lastShown = p; persist();
}
function countTo(el, from, to) { const t0 = performance.now(), d = 900; const f = t => { const k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3); el.textContent = '#' + Math.round(from + (to - from) * e).toLocaleString('en-IN'); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }

function ecosystem(approved) {
  return `<section class="eco">
    <div class="eco-h"><p class="eyebrow"><b>While you wait</b> · The Repo</p>
      <h2>The Summit is one door <span>into Repo.</span></h2>
      <p class="lead">Repo is built by founders for the founders who come next: what one generation learned the hard way, the next one starts with. Here\u2019s how it fits together, and what you can use today.</p></div>
    <div class="eco-g">
      <div class="circles" role="img" aria-label="Three circles: Repo for everyone, the Outer Circle, the Inner Circle">
        <svg viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="190" class="c1"/><circle cx="200" cy="200" r="128" class="c2"/><circle cx="200" cy="200" r="64" class="c3"/>
          <text x="200" y="40" class="t1">Repo · everyone</text><text x="200" y="104" class="t2">Outer Circle</text><text x="200" y="196" class="t3">Inner</text><text x="200" y="214" class="t3">Circle</text>
          <circle cx="${approved ? 200 : 316}" cy="${approved ? 128 : 300}" r="9" class="you"/><text x="${approved ? 200 : 316}" y="${approved ? 154 : 326}" class="ty">You${approved ? '' : ' now'}</text></svg>
      </div>
      <ol class="rings-l">
        <li><i class="r1"></i><div><b>Repo, for everyone</b><span>Where you are now. Your Repo account opens the platform: second brains, the skills library, Wisdom Circles and Originals.</span></div></li>
        <li><i class="r2"></i><div><b>The Outer Circle · 150 to 200</b><span>The Awards and Summit shortlist. Invite only: a private WhatsApp circle, introductions, more of the platform and the events. Outer Circle members can invite others into Repo.</span></div></li>
        <li><i class="r3"></i><div><b>The Inner Circle · 30 to 50</b><span>Mostly Award winners, and people the jury and members invite. ID verified, small on purpose, the closest access to the people who\u2019ve done it. Inner Circle members can nominate.</span></div></li>
      </ol>
    </div>
    <h3 class="eco-u">What you can use today</h3>
    <div class="tools">
      <a class="tool" href="/second-brain/"><span class="ti">${ic('brain')}</span><b>Second Brain</b><span>Ask the second brains of founders, operators and investors. Their thinking, with a source for every claim. Their time doesn\u2019t scale; their second brain does.</span><em>Open ${ic('arrow')}</em></a>
      <a class="tool" href="/skills/"><span class="ti">${ic('spark')}</span><b>Skills library</b><span>The skills the best operators actually run: first principles, inversion, working backwards, bar-raiser hiring. Install them once into the AI you already use.</span><em>Open ${ic('arrow')}</em></a>
      <a class="tool" href="/wisdom-circle/"><span class="ti">${ic('circle')}</span><b>Wisdom Circle</b><span>Bring one hard decision. A council of seats debates it and gives you a scored verdict.</span><em>Open ${ic('arrow')}</em></a>
      <a class="tool" href="/originals/"><span class="ti">${ic('film')}</span><b>Originals</b><span>What founders only say behind closed doors: the documentary, the show, the map.</span><em>Open ${ic('arrow')}</em></a>
      <a class="tool app" href="/summit-app/"><span class="ti">${ic('phone')}</span><b>The Summit app</b><span>For invited founders: your invitation, an AI guide that plans your day, people worth meeting, the agenda and the room\u2019s discussions.</span><em>${approved ? 'Open' : 'Preview'} ${ic('arrow')}</em></a>
    </div>
  </section>`;
}

/* ---------- modal, toast ---------- */
let MD = null;
function modal(html) { closeModal(); MD = document.createElement('div'); MD.className = 'md-scrim'; MD.innerHTML = `<div class="md" role="dialog" aria-modal="true">${html}</div>`; document.body.appendChild(MD); MD.addEventListener('click', e => { if (e.target === MD || e.target.closest('[data-close]')) closeModal(); }); return MD.firstChild; }
function closeModal() { if (MD) { MD.remove(); MD = null; } }
addEventListener('keydown', e => { if (e.key === 'Escape' && MD) closeModal(); });
let tt; function toast(msg) { let t = $('.sa-toast'); if (!t) { t = document.createElement('div'); t.className = 'sa-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3400); }
function flashSaved() { const s = $('.saved'); if (!s) return; s.classList.add('on'); clearTimeout(s._t); s._t = setTimeout(() => s.classList.remove('on'), 1200); }

/* =====================================================================
   AI MODE · talk or type, the guide fills the form as you go.
   Also "Bring your own AI": copy a prompt to ChatGPT or Claude, paste
   the reply back, and every ### block lands in the right field.
   ===================================================================== */
const modeSeg = () => `<div class="seg" role="group" aria-label="How you answer"><button data-act="mode" data-mode="form" aria-pressed="${S.mode !== 'ai'}">${ic('edit')}<span>Form</span></button><button data-act="mode" data-mode="ai" aria-pressed="${S.mode === 'ai'}">${ic('spark')}<span>AI mode</span></button></div>`;
/* already signed in: show what Repo knows, so they never sign in or retype it */
function knownCard() {
  const u = Repo.user(), via = u.via || 'LinkedIn';
  const rows = [['person.title', 'Role'], ['company.name', 'Company'], ['company.oneLiner', 'What it does'], ['person.city', 'City'], ['person.email', 'Email']]
    .map(([p, l]) => [l, RP.val(p)]).filter(r => String(r[1] || '').trim());
  const aw = RP.app('awards').stage;
  return `<section class="known" aria-label="What we already know">
    <div class="kn-h"><span class="kn-av">${esc((RP.val('person.name') || u.name || '?').split(' ').map(w => w[0]).slice(0, 2).join(''))}</span>
      <div><b>${esc(RP.val('person.name') || u.name || '')}</b><small>Signed in with ${esc(via)}. You don\u2019t need to sign in again.</small></div>
      <button class="lnk sm" data-act="notme">Not you?</button></div>
    ${!RP.enriched() ? `<p class="fine" style="margin-top:12px"><span class="dots"><i></i><i></i><i></i></span> Reading your ${esc(via)} profile\u2026</p>` : ''}
    ${rows.length ? `<dl>${rows.map(([l, v]) => `<div><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
    <p class="fine">${ic('spark')} ${aw ? 'Carried over from your Awards application. ' : ''}This fills your application. You can change any of it in the first step.</p>
  </section>`;
}
function renderPick() {
  if (!RP.enriched() && !renderPick.busy) { renderPick.busy = true; RP.enrich((Repo.user().via) || 'LinkedIn', () => { if (!S.mode && Repo.user()) renderPick(); }, .4).then(() => { persist(); if (!S.mode && Repo.user()) renderPick(); }); }
  const first = (RP.val('person.name') || Repo.user().name || '').split(' ')[0];
  A.className = 'sa sa-pick';
  A.innerHTML = siteNav() + `<main class="pick">
    <p class="eyebrow"><b>The Repo Summit 2027</b> · Apply for a seat</p>
    <h1>Welcome, ${esc(first)}. <span>How would you like to apply?</span></h1>
    ${knownCard()}
    <div class="picks">
      <button class="pk ai" data-act="pick" data-mode="ai"><em class="tag">Recommended</em><span class="ico">${ic('mic')}${ic('chat')}${ic('cam')}</span><b>Talk it through with AI</b><small>Answer by voice or text, like a conversation. The guide fills your application as you talk, and you check every word before it goes.</small><i>About 8 minutes</i></button>
      <button class="pk" data-act="pick" data-mode="form"><span class="ico">${ic('edit')}</span><b>Fill in the form</b><small>Seven short steps. Your profile is already filled in from your sign-in.</small><i>About 10 minutes</i></button>
      <button class="pk byo" data-act="byo"><span class="ico">${ic('brain')}</span><b>Draft it with your own AI</b><small>Copy one prompt into ChatGPT or Claude, which already knows your work. Paste its reply back and we fill every field.</small><i>About 5 minutes</i></button>
    </div>
    <p class="fine">${ic('lock')} You can switch between AI and the form at any time. Nothing is sent until you press Send.</p>
  </main>`;
}

/* what the guide asks next, worked out from what's still empty */
function nextAsk() {
  const skip = S.skip || [];
  for (const [p, l] of PERSON) if (p !== 'person.linkedin' && !String(RP.val(p)).trim()) return { k: 'p:' + p, kind: 'text', p, l, step: 'you' };
  if (!S.stageId) return { k: 'stage', kind: 'stage', step: 'stage' };
  for (const [p, l] of COMPANY) if (p !== 'company.website' && !String(RP.val(p)).trim()) return { k: 'p:' + p, kind: 'text', p, l, step: 'stage' };
  for (const q of qset()) if (!answered(q) && !skip.includes(q.id)) return { k: 'q:' + q.id, kind: q.type, q, step: 'build' };
  if (!S.video) return { k: 'video', kind: 'video', step: 'video' };
  if (!S.proofs.length) return { k: 'proof', kind: 'proof', step: 'proof' };
  for (const q of Q.why) if (!answered(q) && !skip.includes(q.id)) return { k: 'q:' + q.id, kind: q.type, q, step: 'why' };
  return { k: 'review', kind: 'review', step: 'review' };
}
const P_ASK = {
  'person.name': 'First, what\u2019s your full name?', 'person.title': 'What\u2019s your role, and at which company?', 'person.email': 'Which email should the council write to?',
  'person.phone': 'What\u2019s the best mobile number for you on WhatsApp? It\u2019s only used for the Summit.', 'person.city': 'Which city are you based in?',
  'company.name': 'What\u2019s the company called?', 'company.oneLiner': () => `In one line, what does ${esc(RP.val('company.name') || 'the company')} do?`
};
const P_SAMPLE = { 'person.phone': '+91 98450 12345', 'person.city': 'Bengaluru', 'company.oneLiner': 'Voice AI for India\u2019s next 500 million internet users, in 14 languages.' };
function askText(a) {
  if (a.kind === 'stage') return `Where is ${esc(RP.val('company.name') || 'the company')} today? Early and later stage founders get different questions.`;
  if (a.p) { const t = P_ASK[a.p]; return typeof t === 'function' ? t() : t || `What should I put down for ${esc(a.l.toLowerCase())}?`; }
  if (a.q) return `${esc(a.q.q)}${a.q.hint ? `<small>${esc(a.q.hint)}</small>` : ''}`;
  if (a.kind === 'video') return `Now the one thing that\u2019s required: a short video. Up to 90 seconds, in your own words: who you are, what you\u2019re building and why you. Phone video is perfect.`;
  if (a.kind === 'proof') return `Show the council you\u2019re building. Add at least one: your website, the idea written up, a demo, your GitHub commits, or behind the scenes. The council looks at this first.`;
  return `That\u2019s everything. I\u2019ve filled in your whole application on the right. Check it, give your OK, and send it to the council.`;
}
const ACK = {
  'q:what': 'Clear and specific. That\u2019s the first thing the council reads.', 'q:shipped': 'Dates help. The council likes seeing real things go out.', 'q:users': 'Good, a real user beats a big number.',
  'q:stuck': 'That\u2019s exactly the kind of problem this room is for.', 'q:changed': 'Noted. That\u2019s the decision they\u2019ll ask you about.', 'q:breaking': 'Honest answers like this get read closely.',
  'q:give': 'Good. The Summit pairs people who\u2019ve done it with people about to.', 'q:why': 'Thank you. This is the answer that matters most.', 'q:success': 'Saved. We\u2019ll hold the day to that.',
  'p:person.phone': 'Saved. Only the Summit team will use it.', 'video': 'Lovely. The council watches these first.', 'proof': 'That\u2019s in. You can add more proof any time from the panel.'
};
const ACKS = ['Got it.', 'Saved.', 'Noted, that\u2019s in.', 'Thanks, filled in.'];
const ackFor = k => ACK[k] || ACKS[(S.chat || []).length % ACKS.length];

let THINK = false, AI_FLASH = '', AI_MULTI = { id: '', v: [] };
function ensureAsk() {
  S.chat = S.chat || [];
  if (!S.chat.length) {
    const first = (RP.val('person.name') || '').split(' ')[0], via = Repo.user().via || 'LinkedIn';
    S.chat.push({ who: 'ai', t: `Hi ${esc(first || 'there')}. I\u2019ll fill in your Summit application as we talk. I\u2019ve already read your ${esc(via)} profile, so I\u2019ll only ask what I couldn\u2019t find. Answer by typing or with the mic, and fix anything on the right.` });
  }
  const a = nextAsk();
  if (S.askK === a.k) return a;
  if (S.askK === 'video' && S.video) S.chat.push({ who: 'me', t: `${ic('film')} ${esc(S.video.kind === 'link' ? S.video.url : S.video.name)}` }, { who: 'ai', t: ackFor('video'), note: 1 });
  if (S.askK === 'proof' && S.proofs.length) S.chat.push({ who: 'me', t: S.proofs.map(p => `${ic(PK(p.k).icon)} ${esc(PK(p.k).t)}`).join(' · ') }, { who: 'ai', t: ackFor('proof'), note: 1 });
  S.chat.push({ who: 'ai', t: askText(a), k: a.k }); S.askK = a.k; persist();
  return a;
}
function aiProgress() { const total = 5 + 3 + (band() ? qset().filter(q => q.need).length : 5) + 2 + Q.why.filter(q => q.need).length; return Math.max(0, Math.min(1, 1 - allMissing().length / total)); }

function renderAI() {
  if (!RP.enriched() && !ENRICHING) { enrichNow(); return; }
  const a = ENRICHING || THINK ? null : ensureAsk(), pct = Math.round(aiProgress() * 100);
  A.className = 'sa sa-flow sa-ai';
  A.innerHTML = `<header class="sa-top">
      <a class="sa-brand" href="/summit/" aria-label="The Repo Summit"><img class="mark" src="/kit/logo/repo.svg" alt=""><span>Summit <b>2027</b></span></a>
      <span class="ttl"><b>Apply for a seat</b><small>${pct}% filled in</small></span>
      <span class="sp"></span>
      <span class="saved" aria-live="polite">${ic('check')} Saved</span>
      ${modeSeg()}
      <button class="proof-pill" data-act="draft" aria-haspopup="dialog">${ic('list')}<span>Application</span><b>${pct}%</b></button>
      <button class="sa-ib th" data-act="theme" aria-label="Switch light or dark">${ic('moon', 'mo')}${ic('sun', 'su')}</button>
      <span data-repo-shell></span>
    </header>
    <div class="bar" aria-hidden="true"><i style="width:${pct}%"></i></div>
    <div class="ai-body">
      <main class="ai-chat" id="main">
        <div class="ai-h"><span class="orb" aria-hidden="true"></span><div><b>Summit guide</b><small>Fills your application as you talk. A person on the council decides.</small></div>
          <button class="lnk sm" data-act="byo">${ic('brain')}Use my own AI</button></div>
        <ol class="msgs" id="msgs" aria-live="polite">${(S.chat || []).map(m => `<li class="m ${m.who}${m.note ? ' note' : ''}">${m.t}</li>`).join('')}
          ${ENRICHING ? `<li class="m ai"><span class="dots"><i></i><i></i><i></i></span> Reading your ${esc(Repo.user().via || 'LinkedIn')} profile\u2026</li>` : ''}
          ${THINK ? '<li class="m ai"><span class="dots"><i></i><i></i><i></i></span></li>' : ''}
          ${!ENRICHING && !THINK ? widget(a) : ''}</ol>
        ${!ENRICHING && !THINK ? composer(a) : '<div class="cmp"></div>'}
      </main>
      <aside class="ai-draft" aria-label="Your application">${draftHTML()}</aside>
    </div>`;
  RP.bind(A);
  const ms = $('#msgs'); if (ms) ms.scrollTop = ms.scrollHeight;
  const last = $('#msgs li:last-child'); last && last.scrollIntoView({ block: 'nearest' });
  const ta = $('#ai-in'); if (ta && !matchMedia('(pointer: coarse)').matches) ta.focus({ preventScroll: true });
  AI_FLASH = '';
}
function widget(a) {
  if (!a) return '';
  if (a.kind === 'stage') return `<li class="w"><div class="stages sm" role="radiogroup" aria-label="Stage">${STAGES.map(s => `<button role="radio" aria-checked="false" class="stg" data-aistage="${s.id}"><small>${s.band === 'early' ? 'Early' : 'Later'}</small><b>${esc(s.t)}</b><span>${esc(s.s)}</span></button>`).join('')}</div></li>`;
  if (a.kind === 'video') return `<li class="w"><div class="vmini"><div class="cam sm" id="cam">${ic('cam')}<span>Camera stays off until you press record.</span></div>
      <div class="row wrap"><button class="go acc sm" data-act="rec">${ic('rec')}Record now</button><span class="tmr" id="tmr" aria-live="polite"></span>
      <label class="go alt sm file">${ic('up')}Upload<input type="file" accept="video/*" data-act="vid-file" hidden></label>
      <button class="go alt sm" data-act="vid-sample">${ic('spark')}Sample video (demo)</button></div>
      <div class="row"><input class="ans" id="vid-url" placeholder="Or paste a Loom, YouTube or Drive link" aria-label="Video link"><button class="go alt sm" data-act="vid-link">Add</button></div></div></li>`;
  if (a.kind === 'proof') return `<li class="w"><div class="pfs compact">${PROOF.map(p => proofCard(p, true)).join('')}</div></li>`;
  if (a.kind === 'review') return `<li class="w"><button class="go acc" data-act="ai-review">Check and send ${ic('arrow')}</button></li>`;
  if (a.kind === 'chips' || a.kind === 'multi') { const v = AI_MULTI.id === a.q.id ? AI_MULTI.v : []; return `<li class="w"><div class="chips" data-aichips="${a.q.id}" ${a.kind === 'multi' ? 'data-m' : ''}>${a.q.opts.map(o => `<button type="button" class="${a.kind === 'multi' && v.includes(o) ? 'on' : ''}" aria-pressed="${a.kind === 'multi' && v.includes(o)}">${esc(o)}</button>`).join('')}</div>${a.kind === 'multi' ? `<button class="go pri sm" data-act="ai-multi" ${v.length ? '' : 'disabled'}>Done ${ic('arrow')}</button>` : ''}</li>`; }
  return '';
}
function composer(a) {
  if (!a) return '';
  const opt = a.q && !a.q.need, sample = a.q ? a.q.sample : P_SAMPLE[a.p];
  const extras = `${sample && (a.kind === 'text' || a.kind === 'line' || a.p) ? `<button class="lnk sm" data-act="ai-sample">${ic('spark')}Use a sample answer (demo)</button>` : ''}${opt ? `<button class="lnk sm" data-act="ai-skip">Skip, it\u2019s optional</button>` : ''}<span class="sp"></span><button class="lnk sm" data-act="ai-form" data-step="${a.step}">${ic('edit')}Answer in the form</button>`;
  if (a.kind === 'text' || a.kind === 'line') return `<div class="cmp"><div class="cmp-in"><textarea id="ai-in" rows="${a.kind === 'line' || a.p ? 1 : 2}" placeholder="${a.kind === 'line' ? 'If I leave with \u2026, it was worth it.' : 'Type, or press the mic and talk'}" aria-label="Your answer"></textarea>
      <button class="sa-ib mic ${VOICE ? 'live' : ''}" data-act="ai-mic" aria-label="${VOICE ? 'Stop listening' : 'Answer by voice'}">${ic(VOICE ? 'stop' : 'mic')}</button>
      <button class="sa-ib snd" data-act="ai-send" aria-label="Send">${ic('send')}</button></div><div class="cmp-x">${extras}</div></div>`;
  return `<div class="cmp"><div class="cmp-x">${extras}</div></div>`;
}
function draftHTML() {
  const val = v => Array.isArray(v) ? v.join(', ') : v;
  const row = (l, v, k) => `<div class="dr ${v ? 'ok' : ''} ${AI_FLASH === k ? 'flash' : ''}"><span>${esc(l)}</span><b>${v ? esc(String(val(v)).length > 120 ? String(val(v)).slice(0, 120) + '\u2026' : val(v)) : '<em>Not yet</em>'}</b></div>`;
  const grp = (t, step, rows) => `<section class="dg"><div class="dg-h"><b>${t}</b><button class="lnk sm" data-act="ai-form" data-step="${step}">${ic('edit')}Edit</button></div>${rows}</section>`;
  return `<div class="dh"><b>Your application</b><small>Filling in as you talk</small></div>
    ${grp('You', 'you', PERSON.filter(([p]) => p !== 'person.linkedin').map(([p, l]) => row(l, RP.val(p), 'p:' + p)).join(''))}
    ${grp('Company', 'stage', row('Stage', stageName(), 'stage') + COMPANY.filter(([p]) => p !== 'company.website').map(([p, l]) => row(l, RP.val(p), 'p:' + p)).join(''))}
    ${grp('What you\u2019re building', 'build', band() ? qset().map(q => row(q.q, S.a[q.id], 'q:' + q.id)).join('') : '<p class="dn-e">Comes after your stage.</p>')}
    ${grp('Video and proof', 'proof', row('Intro video', S.video ? (S.video.url || S.video.name) : '', 'video') + row('Proof', S.proofs.map(p => PK(p.k).t).join(', '), 'proof'))}
    ${grp('Why the Summit', 'why', Q.why.map(q => row(q.q, S.a[q.id], 'q:' + q.id)).join(''))}`;
}
function aiAnswer(text, shown) {
  const a = nextAsk(); if (!a) return;
  if (a.p) RP.set(a.p, text, 'You');
  else if (a.q) S.a[a.q.id] = a.kind === 'multi' ? text : text;
  S.chat.push({ who: 'me', t: esc(shown || (Array.isArray(text) ? text.join(', ') : text)) });
  if (VOICE) stopVoice();
  AI_FLASH = a.k; const ack = ackFor(a.k);
  THINK = true; persist(); renderAI();
  setTimeout(() => { THINK = false; S.chat.push({ who: 'ai', t: ack, note: 1 }); AI_FLASH = a.k; renderAI(); }, reduce ? 30 : 650);
}

/* voice: the browser's speech recognition where it exists, a typed-out demo where it doesn't */
let VOICE = null;
function startVoice() {
  const a = nextAsk(), ta = $('#ai-in'); if (!ta) return;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) {
    const r = new SR(); r.lang = 'en-IN'; r.interimResults = true; r.continuous = true; const base = ta.value ? ta.value + ' ' : '';
    r.onresult = e => { let t = ''; for (const x of e.results) t += x[0].transcript; const el = $('#ai-in'); if (el) el.value = base + t; };
    r.onerror = () => { stopVoice(); toast('The mic didn\u2019t work. Typing works the same.'); };
    r.onend = () => { if (VOICE === r) stopVoice(); };
    try { r.start(); VOICE = r; } catch { return; }
  } else {
    const smp = (a.q && a.q.sample) || P_SAMPLE[a.p];
    if (!smp || typeof smp !== 'string') { toast('Voice isn\u2019t available in this browser. Typing works the same.'); return; }
    toast('Voice isn\u2019t available here, so this plays a demo answer.');
    VOICE = { demo: true }; let i = 0; ta.value = '';
    VOICE.iv = setInterval(() => { const el = $('#ai-in'); if (!el || !VOICE) return; i = Math.min(smp.length, i + 3); el.value = smp.slice(0, i); if (i >= smp.length) stopVoice(); }, reduce ? 1 : 24);
  }
  const v = $('#ai-in').value; renderAI(); $('#ai-in').value = v;
}
function stopVoice() {
  const v = VOICE; VOICE = null; if (!v) return;
  if (v.iv) clearInterval(v.iv); else try { v.stop(); } catch {}
  const el = $('#ai-in'), t = el ? el.value : '';
  const b = $('[data-act=ai-mic]'); if (b) { b.classList.remove('live'); b.innerHTML = ic('mic'); b.setAttribute('aria-label', 'Answer by voice'); }
  if (el) { el.value = t; el.focus(); }
}

/* bring your own AI: one prompt out, one reply back */
function byoPrompt() {
  const b = band(), sets = b ? [[b, Q[b]]] : [['early', Q.early], ['later', Q.later]];
  const block = (q, extra = '') => `### ${q.id}\n${q.q}${q.hint ? ' (' + q.hint + ')' : ''}${q.opts ? `\nPick ${q.type === 'multi' ? 'one or more, comma separated' : 'one'}: ${q.opts.join(' | ')}` : ''}${extra}`;
  return `I'm applying for a seat at The Repo Summit 2027, an invite-only working day in Bengaluru for serious founders. Use what you know about me and my company to draft my answers. Be specific and honest, plain words, no hype. Where you don't know something, write [CHECK] instead of guessing.

Reply ONLY in this format: a line "### id" then the answer, for every block below.

### stage
Pick one: ${STAGES.map(s => s.id).join(' | ')}

### oneLiner
What the company does, in one line.
${sets.map(([k, qs]) => `\n${sets.length > 1 ? `(${k === 'early' ? 'If the stage is idea, building, pre-seed or seed, answer these' : 'If the stage is series-a or later, answer these instead'})\n` : ''}${qs.map(q => block(q)).join('\n\n')}`).join('\n')}

${Q.why.map(q => block(q)).join('\n\n')}`;
}
function byoParse(txt) {
  const parts = String(txt).split(/^\s*#{2,3}\s*([\w-]+)\s*:?\s*$/m), got = {};
  for (let i = 1; i < parts.length; i += 2) got[parts[i].toLowerCase()] = parts[i + 1].trim();
  let n = 0;
  if (got.stage) { const st = STAGES.find(s => got.stage.toLowerCase().includes(s.id) || got.stage.toLowerCase().includes(s.t.toLowerCase())); if (st) { S.stageId = st.id; RP.set('company.stage', st.t, 'Your AI'); n++; } }
  if (got.oneliner && !/\[CHECK\]/i.test(got.oneliner)) { RP.set('company.oneLiner', got.oneliner, 'Your AI'); n++; }
  const qs = [...(band() ? qset() : Q.early), ...Q.why];
  for (const q of qs) {
    const v = got[q.id.toLowerCase()]; if (!v || /^\[CHECK\]$/i.test(v)) continue;
    if (q.type === 'chips') { const o = q.opts.find(o => v.toLowerCase().includes(o.toLowerCase())); if (o) { S.a[q.id] = o; n++; } }
    else if (q.type === 'multi') { const os = q.opts.filter(o => v.toLowerCase().includes(o.toLowerCase().replace(/\u2019/g, "'")) || v.toLowerCase().includes(o.toLowerCase())); if (os.length) { S.a[q.id] = os; n++; } }
    else { S.a[q.id] = v.replace(/\s+\n/g, '\n'); n++; }
  }
  return n;
}
function openBYO() {
  const m = modal(`<div class="md-h">${ic('brain')}<b>Draft it with your own AI</b><button class="sa-ib sm" data-close aria-label="Close">${ic('x')}</button></div>
    <ol class="byo"><li><b>Copy this prompt</b> into ChatGPT, Claude or Gemini, where it already knows your work.
      <textarea class="ans mono" id="byo-p" rows="6" readonly>${esc(byoPrompt())}</textarea>
      <div class="row"><button class="go alt sm" data-copy>${ic('copy')}Copy prompt</button><a class="go alt sm" href="https://chatgpt.com/" target="_blank" rel="noopener">Open ChatGPT</a><a class="go alt sm" href="https://claude.ai/new" target="_blank" rel="noopener">Open Claude</a></div></li>
      <li><b>Paste its reply here.</b> Every <code>### id</code> block lands in the right field. Anything marked [CHECK] stays empty.
      <textarea class="ans" id="byo-r" rows="6" placeholder="### stage&#10;seed&#10;&#10;### what&#10;\u2026"></textarea></li></ol>
    <div class="md-f"><button class="lnk sm" data-sp>${ic('spark')}Use a sample reply (demo)</button><span class="sp"></span><button class="go pri" data-ok>Fill my application</button></div>`);
  m.classList.add('wide');
  $('[data-copy]', m).onclick = () => { navigator.clipboard && navigator.clipboard.writeText(byoPrompt()).then(() => toast('Prompt copied.'), () => {}); const t = $('#byo-p', m); t.select(); };
  $('[data-sp]', m).onclick = () => { const b = band() || 'early'; $('#byo-r', m).value = `### stage\n${S.stageId || 'seed'}\n\n### oneLiner\n${P_SAMPLE['company.oneLiner']}\n\n` + [...Q[b], ...Q.why].map(q => `### ${q.id}\n${Array.isArray(q.sample) ? q.sample.join(', ') : q.sample}`).join('\n\n'); };
  $('[data-ok]', m).onclick = () => {
    const n = byoParse($('#byo-r', m).value);
    if (!n) { toast('Nothing matched. Check the reply keeps the ### lines.'); return; }
    S.mode = 'ai'; S.chat = S.chat || []; S.askK = '';
    S.chat.push({ who: 'me', t: `${ic('brain')} Pasted a draft from my own AI` }, { who: 'ai', t: `I filled in ${n} answer${n > 1 ? 's' : ''} from your AI. Read them on the right and fix anything that doesn\u2019t sound like you. I\u2019ll ask for what\u2019s left.`, note: 1 });
    persist(); closeModal(); renderFlow(); toast(`${n} answers filled in.`);
  };
}

/* =====================================================================
   EVENTS
   ===================================================================== */
A.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.a) { S.a[t.dataset.a] = t.value; soon(); flashSaved(); const w = $(`[data-wc="${t.dataset.a}"]`); if (w) w.textContent = words(t.value) + ' words'; }
  if (t.dataset.profile) flashSaved();
});
A.addEventListener('keydown', e => { if (e.target.id === 'ai-in' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); const t = e.target.value.trim(); if (t) aiAnswer(t); } });
A.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.act === 'agree') { S.agree = t.checked; persist(); renderFlow(); }
  if (t.dataset.act === 'vid-file' && t.files[0]) { const f = t.files[0]; VIDEO_URL = URL.createObjectURL(f); S.video = { kind: 'file', name: f.name, size: (f.size / 1048576).toFixed(1) + ' MB' }; persist(); renderFlow(); }
});
A.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); go(g.dataset.go); return; }
  const stg = e.target.closest('[data-stage]'); if (stg) { const prev = band(); S.stageId = stg.dataset.stage; RP.set('company.stage', stageName(), 'You'); persist(); if (prev && prev !== band()) toast(`Switched to ${band() === 'early' ? 'early' : 'later'} stage questions.`); renderFlow(); return; }
  const chip = e.target.closest('.chips[data-q] button'); if (chip) {
    const wrap = chip.parentElement, id = wrap.dataset.q, o = chip.textContent;
    if (wrap.hasAttribute('data-multi')) { const cur = S.a[id] || []; S.a[id] = cur.includes(o) ? cur.filter(x => x !== o) : cur.concat(o); } else S.a[id] = S.a[id] === o ? '' : o;
    persist(); $$('button', wrap).forEach(b => { const on = wrap.hasAttribute('data-multi') ? S.a[id].includes(b.textContent) : S.a[id] === b.textContent; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); flashSaved(); return;
  }
  const sm = e.target.closest('[data-sample]'); if (sm) { const q = (Q[sm.dataset.set] || []).find(x => x.id === sm.dataset.sample); if (q) { S.a[q.id] = q.sample; persist(); renderFlow(); } return; }
  const pf = e.target.closest('[data-proof]'); if (pf) { openProof(pf.dataset.proof); return; }
  const up = e.target.closest('[data-unproof]'); if (up) { S.proofs = S.proofs.filter(x => x.k !== up.dataset.unproof); persist(); refresh(); return; }
  const sh = e.target.closest('[data-share]'); if (sh) { share(sh.dataset.share); return; }
  const as = e.target.closest('[data-aistage]'); if (as) { S.stageId = as.dataset.aistage; RP.set('company.stage', stageName(), 'You'); const st = STAGES.find(x => x.id === S.stageId); S.chat.push({ who: 'me', t: esc(st.t) }); AI_FLASH = 'stage'; S.chat.push({ who: 'ai', t: `Got it, ${esc(st.t)}. I\u2019ll ask the ${band() === 'early' ? 'early' : 'later'} stage questions.`, note: 1 }); persist(); renderAI(); return; }
  const ac = e.target.closest('[data-aichips] button'); if (ac) { const w = ac.parentElement, q = [...qset(), ...Q.why].find(x => x.id === w.dataset.aichips); if (!q) return; if (w.hasAttribute('data-m')) { if (AI_MULTI.id !== q.id) AI_MULTI = { id: q.id, v: [] }; const o = ac.textContent; AI_MULTI.v = AI_MULTI.v.includes(o) ? AI_MULTI.v.filter(x => x !== o) : AI_MULTI.v.concat(o); renderAI(); } else aiAnswer(ac.textContent); return; }
  const b = e.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act;
  switch (act) {
    case 'pick': S.mode = b.dataset.mode; persist(); renderFlow(); scrollTo({ top: 0 }); break;
    case 'mode': if (VOICE) stopVoice(); S.mode = b.dataset.mode; if (S.mode === 'form' && !S.step) S.step = 'you'; persist(); renderFlow(); break;
    case 'byo': openBYO(); break;
    case 'draft': { const m = modal(`<div class="md-h">${ic('list')}<b>Your application</b><button class="sa-ib sm" data-close aria-label="Close">${ic('x')}</button></div><div class="ai-draft in-md">${draftHTML()}</div>`); m.addEventListener('click', ev => { const f = ev.target.closest('[data-act=ai-form]'); if (f) { closeModal(); S.mode = 'form'; S.step = f.dataset.step; persist(); renderFlow(); } }); break; }
    case 'ai-send': { const t = ($('#ai-in') || {}).value || ''; if (!t.trim()) { $('#ai-in') && $('#ai-in').focus(); return; } aiAnswer(t.trim()); break; }
    case 'ai-sample': { const a = nextAsk(), smp = a.q ? a.q.sample : P_SAMPLE[a.p]; if (smp) aiAnswer(smp); break; }
    case 'ai-skip': { const a = nextAsk(); if (a.q) { S.skip = (S.skip || []).concat(a.q.id); S.chat.push({ who: 'me', t: 'Skip' }); persist(); renderAI(); } break; }
    case 'ai-multi': { const a = nextAsk(); if (a.q && AI_MULTI.id === a.q.id && AI_MULTI.v.length) { const v = AI_MULTI.v; AI_MULTI = { id: '', v: [] }; aiAnswer(v); } break; }
    case 'ai-mic': VOICE ? stopVoice() : startVoice(); break;
    case 'ai-form': S.mode = 'form'; S.step = b.dataset.step; persist(); renderFlow(); scrollTo({ top: 0 }); break;
    case 'ai-review': S.mode = 'form'; S.step = 'review'; persist(); renderFlow(); scrollTo({ top: 0 }); break;
    case 'notme': if (confirm('Sign out and start again with another account?')) { Repo.signOut(); location.reload(); } break;
    case 'sso': Repo.signIn({ quick: true, via: b.dataset.via === 'Email' ? null : b.dataset.via, reason: 'Sign in to apply for the Summit', sub: 'One Repo account for the Summit, the Awards and the platform.', then: () => { S.step = S.step || 'you'; persist(); render(); } }); break;
    case 'theme': { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; root.dataset.theme = t; localStorage.setItem('repo-theme', t); break; }
    case 'proofs': { const m = modal(`<div class="md-h">${ic('bolt')}<b>Proof you\u2019re building</b><button class="sa-ib sm" data-close aria-label="Close">${ic('x')}</button></div><div class="pfs compact">${PROOF.map(p => proofCard(p, true)).join('')}</div>`); m.addEventListener('click', ev => { const p = ev.target.closest('[data-proof]'), u = ev.target.closest('[data-unproof]'); if (p) openProof(p.dataset.proof); if (u) { S.proofs = S.proofs.filter(x => x.k !== u.dataset.unproof); persist(); closeModal(); refresh(); } }); break; }
    case 'rec': startRec(); break;
    case 'vid-link': { const v = $('#vid-url').value.trim(); if (!v) { $('#vid-url').focus(); return; } S.video = { kind: 'link', url: v, name: v }; persist(); renderFlow(); break; }
    case 'vid-sample': S.video = { kind: 'link', url: 'loom.com/share/aisha-bhashaos-intro', name: 'Sample intro video' }; persist(); renderFlow(); break;
    case 'vid-clear': S.video = null; VIDEO_URL = null; persist(); renderFlow(); break;
    case 'send': {
      if (allMissing().length || !S.agree) return;
      S.status = 'sent'; S.sentAt = Date.now();
      S.total = 1180 + (hash(RP.val('person.email') || 'x') % 240);
      S.place = 520 + (hash((RP.val('person.email') || 'x') + 'p') % 180);
      S.shares = {}; S.lastShown = 0;
      try { const inbox = JSON.parse(localStorage.getItem('repo-summit-inbox') || '[]').filter(x => x.email !== RP.val('person.email')); inbox.push({ email: RP.val('person.email'), name: RP.val('person.name'), company: RP.val('company.name'), stage: stageName(), band: band(), a: S.a, proofs: S.proofs, video: S.video, at: S.sentAt }); localStorage.setItem('repo-summit-inbox', JSON.stringify(inbox)); } catch {}
      persist(); renderDone(); scrollTo({ top: 0 }); break;
    }
    case 'edit': S.status = ''; S.step = 'review'; persist(); renderFlow(); scrollTo({ top: 0 }); break;
    case 'approve': S.status = 'approved'; persist(); renderDone(); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); break;
    case 'unapprove': S.status = 'sent'; persist(); renderDone(); break;
    case 'restart': { RP.setApp('summit', { a: {}, proofs: [], shares: {}, step: 'you', status: '', stageId: '', video: null, agree: false, place: 0, mode: '', chat: [], askK: '', skip: [] }); location.reload(); } break;
  }
});
function share(k) {
  const s = SHARES.find(x => x.k === k); if (!s) return;
  const txt = shareText(), url = shareUrl();
  const open = { linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, x: `https://x.com/intent/post?text=${encodeURIComponent(txt)}&url=${encodeURIComponent(url)}`, whatsapp: `https://wa.me/?text=${encodeURIComponent(txt + ' ' + url)}` }[k];
  if (open) window.open(open, '_blank', 'noopener');
  else navigator.clipboard && navigator.clipboard.writeText(txt + ' ' + url).catch(() => {});
  if (S.shares[k]) { toast(k === 'copy' ? 'Link copied again.' : 'Already counted. Thanks for sharing again.'); return; }
  const from = placeNow(); S.shares[k] = s.up; persist();
  const to = placeNow(), b0 = Math.ceil(from / BATCH), b1 = Math.ceil(to / BATCH);
  S.lastShown = from; renderDone();
  toast(b1 < b0 ? `You moved into batch ${b1}.` : `You moved up ${s.up} places.`);
}

Repo.on && Repo.on(() => render());
render();
})();
