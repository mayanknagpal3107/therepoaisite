/* =====================================================================
   The Repo Awards 2027: the application (for people applying themselves;
   nominating someone else is a different flow).
   Journey:  sign in (shared Repo login)  ->  "Is this you?" profile, filled from
   LinkedIn / ChatGPT / public records  ->  consent  ->  talk it through or write it
   ->  About you · Company · Categories · Evidence per award  ->  Review & submit
   ->  handed to the Jury app.
   Everything common (person, company, consent) lives in the shared Repo profile
   (/kit/profile.js), so Summit, Second Brain and the Summit app start pre-filled.
   Questions per award: /awards/apply/questions.js
   ===================================================================== */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const root = document.documentElement, A = $('#app');
const RP = window.RepoProfile, AW = window.AWARDS || [], FAMS = window.AWARD_FAMILIES || [];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MAX_CATS = 3;

/* ---------- icons ---------- */
const I = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', back: '<path d="M19 12H5M11 6l-6 6 6 6"/>', check: '<path d="m5 12 5 5 9-10"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>', clip: '<path d="M20 11.5 12.5 19a5 5 0 0 1-7-7L13 4.5a3.3 3.3 0 0 1 4.7 4.7L10.3 16.6a1.7 1.7 0 0 1-2.4-2.4L14.5 7.6"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', cam: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3z"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>', send: '<path d="M12 19V5M6 11l6-6 6 6"/>', up: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>', link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>', alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', bldg: '<path d="M4 21V5l8-2v18M12 9h8v12M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2M2 21h20"/>',
  spark: '<path d="M12 3c.5 4.5 4.5 8.5 9 9-4.5.5-8.5 4.5-9 9-.5-4.5-4.5-8.5-9-9 4.5-.5 8.5-4.5 9-9z"/>', repo: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h5"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', play: '<path d="M7 5v14l12-7z"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>', doc: '<path d="M14 3H6v18h12V7l-4-4zM14 3v4h4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', down: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>'
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || ''}</svg>`;

/* ---------- award glyph: same mirrored mosaic as the Awards pages ---------- */
const FAM_C = { grand: ['#0a0a0a', '#c1151b', '#ff8a8e'], craft: ['#42102f', '#c1151b', '#f3d6d4'], outliers: ['#0a0a0a', '#f3d6d4', '#c1151b'], breakthroughs: ['#c1151b', '#0a0a0a', '#42102f'], angels: ['#f3d6d4', '#c1151b', '#42102f'] };
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
function glyph(slug, family, cls = 'glyph') {
  const col = FAM_C[family] || FAM_C.grand; let h = hash(slug), s = `<rect width="6" height="6" style="fill:${col[0]}"/>`;
  for (let y = 0; y < 6; y++) for (let x = 0; x < 3; x++) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; const v = h % 5; if (v < 2) continue; const f = col[v === 4 ? 2 : 1];
    s += `<rect style="fill:${f}" x="${x}" y="${y}" width="1" height="1"/><rect style="fill:${f}" x="${5 - x}" y="${y}" width="1" height="1"/>`;
  }
  return `<svg class="${cls}" viewBox="0 0 6 6" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`;
}
const award = slug => AW.find(a => a.slug === slug);
const famName = id => (FAMS.find(f => f.id === id) || {}).name || '';
const shortName = a => a.slug === 'first-angel-cheque' ? 'First Check' : a.name;
const Q = slug => (window.AWARD_QUESTIONS || {})[slug] || window.AWARD_QUESTIONS_DEFAULT(award(slug));
const ENTERABLE = AW.filter(a => a.entry !== 'none');

/* ---------- the demo person's sample answers (guided mode "use a sample answer") ---------- */
const SAMPLE = {
  'person.phone': '+91 98450 21734', 'person.born': '1998',
  'agent-of-the-year.not-a-bot.a': 'Saathi answers the Karnataka and Telangana farmer helplines in 14 languages. It used to take a call-centre of 40 people; most callers gave up after 6 minutes on hold. Saathi listens, works out which scheme the caller qualifies for, checks their land record and files the application, then calls back with the reference number. A person only steps in when the record does not match.',
  'agent-of-the-year.not-a-bot.demo': 'https://youtu.be/bhashaos-saathi-demo',
  'agent-of-the-year.on-its-own.a': 'Take a PM-KISAN claim. The farmer calls and speaks in Kannada. Saathi confirms identity by OTP, pulls the land record from Bhoomi, checks eligibility, fills the form and submits it. That is 11 steps with no person. A district officer approves only the cases where the land record and the Aadhaar name differ, about 8% of calls.',
  'agent-of-the-year.production.a': 'Since 12 August: 1.9 lakh calls, 71% resolved without a person, median call 3 min 40 s. The Raichur district office confirmed 4,212 claims filed in September with zero rejections for form errors. Named failure: on 3 October Saathi misheard Tulu as Kannada for 2 days; 380 calls went to the wrong scheme. We added a language check in the first 10 seconds and called every one of those farmers back.',
  'agent-of-the-year.guardrails.a': 'Saathi can read land records and submit forms, nothing else. It cannot move money. Any caller can say "talk to a person" in any language and gets one within 2 minutes. Every action is logged with the audio, and the state IT team audits a 2% sample weekly.',
  'agent-of-the-year.gold.a': 'Call back every person the agent failed. We built the failure list into the product: every wrong turn creates a call-back task for a human the same day. It is why the state trusted us with the second helpline, and it is the cheapest thing we do.',
  'first-angel-cheque.before.a': 'I put ₹5 lakh into Kitekart in March 2019, when it was two founders and a WhatsApp group of 60 kirana owners in Mysuru. No institutional investor was in; the only other cheque was the founder\u2019s uncle.',
  'first-angel-cheque.before.seriesA': 'https://inc42.com/buzz/kitekart-series-a',
  'first-angel-cheque.spark.a': 'Ravi had already rebuilt the ordering flow four times based on what shop owners said on voice notes. He showed me every version and what each one taught him. Nobody else was talking to kirana owners in Kannada at the time. I wrote the cheque the week he moved to Mysuru to sit in the shops.',
  'first-angel-cheque.bet.a': 'Kitekart raised a Series B in 2024. Paperlane was acquired in 2022 and returned 3x. Tiffinbox shut down in 2023; I backed a good founder into a market that could not pay, and I learned to ask about willingness to pay first.',
  'first-angel-cheque.more.a': 'When Kitekart\u2019s first warehouse lease fell through two days before Diwali, I spent the weekend with Ravi calling landlords and we signed one on Sunday night. Since then I have made 30 intros to their hires and customers.',
  work: 'We cut the onboarding from nine screens to one voice prompt after watching 40 first-time users in Hubli give up on screen three. It meant dropping the profile builder the whole team had spent a quarter on.',
  proof: 'Activation went from 22% to 61% in six weeks (March to April 2026). The Mixpanel export is attached.',
  cost: 'We threw away a quarter of work and two designers\u2019 favourite feature. I also got the first version wrong: it worked in Kannada and failed in Hindi for a month.'
};
const sampleFor = key => SAMPLE[key] || SAMPLE[key.split('.').slice(-2, -1)[0]] || '';

/* ---------- state ---------- */
const params = new URLSearchParams(location.search);
const S = RP.app('awards');
S.ans = S.ans || {}; S.cats = S.cats || []; S.chat = S.chat || []; S.skip = S.skip || {}; S.probed = S.probed || {};
const VIDEOS = {};            // blob URLs of videos recorded or picked this session
let saveT, savedAt = S.savedAt || 0;
const persist = () => { S.savedAt = savedAt = Date.now(); RP.setApp('awards', S); paintSaved(); };
const soon = () => { clearTimeout(saveT); saveT = setTimeout(persist, 250); };

// arriving from an award page pre-selects it; from the landing page nothing is selected
const want = params.get('award');
if (want && award(want) && award(want).entry !== 'none' && !S.cats.includes(want) && S.stage !== 'done') {
  if (S.cats.length >= MAX_CATS) S.cats.pop();
  S.cats.unshift(want); S.from = want;
}

/* ---------- answers ---------- */
const PERSON = [['person.name', 'Full name'], ['person.title', 'Role and company'], ['person.email', 'Email'], ['person.phone', 'Mobile (for WhatsApp)'], ['person.city', 'City'], ['person.linkedin', 'LinkedIn'], ['person.born', 'Year of birth']];
const COMPANY = [['company.name', 'Company name'], ['company.website', 'Website'], ['company.oneLiner', 'What does your company do, in one line?'], ['company.founded', 'Founded'], ['company.registeredIn', 'Registered in'], ['company.team', 'Team size'], ['company.stage', 'Stage']];
const ABOUT_VIDEO = { type: 'video', id: 'video', label: 'Introduce yourself', hint: 'In your own words: who you are, what you are building, and what got you started.', note: 'Record, upload or share a link · MP4 or MOV · up to 2 min · 200 MB max' };
const CERT = { type: 'file', id: 'cert', label: 'Certificate of incorporation, or DPIIT recognition certificate', hint: 'Confirms the company exists and where it is registered.' };
const get = k => S.ans[k];
const setAns = (k, v) => { if (v === '' || v == null) delete S.ans[k]; else S.ans[k] = v; soon(); };
const filled = (it, v) => {
  if (it.need === false) return true;
  if (v == null || v === '') return false;
  if (it.type === 'table') { const f0 = tableFields(it)[0].f; return Array.isArray(v) && v.some(r => String(r[f0] || '').trim()); }
  if (it.type === 'person') return !!(v.name && v.email);
  if (it.type === 'file') return !!v.name && (v.pct ?? 100) >= 100;
  if (it.type === 'text') return String(v).trim().length > 0;
  return true;
};
/* a list in the form: it.fields [{ f, label, opts?, num?, url? }], or the older cols + status (company, year, status) */
const tableFields = it => it.fields || [{ f: 'c', label: it.cols[0] }, { f: 'y', label: it.cols[1], num: true }, { f: 's', label: it.cols[2], opts: it.status }];
const words = t => String(t || '').trim().split(/\s+/).filter(Boolean).length;

/* ---------- the sections of the application ---------- */
function sections() {
  const out = [{ id: 'about', t: 'About you' }, { id: 'company', t: 'Company' }, { id: 'categories', t: 'Categories' }];
  S.cats.forEach(slug => {
    const q = Q(slug);
    if (q.entry) out.push({ id: `ev:${slug}:entry`, cat: slug, t: 'Entry check', step: { id: 'entry', title: 'Entry check', q: q.entry.title, items: q.entry.items, note: q.entry.note, entry: true } });
    q.steps.forEach(st => out.push({ id: `ev:${slug}:${st.id}`, cat: slug, t: st.title, step: st }));
  });
  out.push({ id: 'review', t: 'Review & submit' });
  return out;
}
const secById = id => sections().find(s => s.id === id);
const keyOf = (sec, it) => sec.id === 'about' ? 'about.' + it.id : sec.id === 'company' ? 'company.' + it.id : `${sec.cat}.${sec.step.id}.${it.id}`;
function secItems(sec) {
  if (sec.id === 'about') return [...PERSON.map(([p, l]) => ({ type: 'profile', path: p, label: l })), { ...ABOUT_VIDEO }];
  if (sec.id === 'company') return [...COMPANY.map(([p, l]) => ({ type: 'profile', path: p, label: l })), { ...CERT }];
  if (sec.step) return sec.step.items;
  return [];
}
function secMissing(sec) {
  if (sec.id === 'categories') return S.cats.length ? [] : [{ label: 'Pick at least one award' }];
  if (sec.id === 'review') return S.stage === 'done' ? [] : [{ label: 'Submit' }];
  return secItems(sec).filter(it => it.type === 'profile' ? !String(RP.val(it.path)).trim() : !filled(it, get(keyOf(sec, it)))).map(it => ({ ...it, key: it.type === 'profile' ? it.path : keyOf(sec, it) }));
}
const secDone = sec => !secMissing(sec).length;
const catSecs = slug => sections().filter(s => s.cat === slug);
const allMissing = () => sections().filter(s => s.id !== 'review').flatMap(s => secMissing(s).map(m => ({ sec: s, m })));

/* ---------- theme ---------- */
function themeBtn() { return `<button class="ap-ib" data-act="theme" aria-label="${root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}">${ic(root.dataset.theme === 'dark' ? 'sun' : 'moon')}</button>`; }

/* =====================================================================
   SCREENS
   ===================================================================== */
function render() {
  const u = window.Repo && Repo.user();
  if (!u) return renderStart();
  RP.seedFromLogin();
  if (!S.stage) S.stage = 'profile';
  ({ profile: renderProfile, consent: renderConsent, mode: renderMode, app: renderApp, done: renderDone }[S.stage] || renderProfile)();
}
const go = stage => { S.stage = stage; persist(); render(); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); };

/* ---------- bare header for the pre-application screens ---------- */
const bareTop = (right = '') => `<header class="ap-top bare"><a class="ap-brand" href="/awards/" aria-label="The Repo Awards"><img class="mark" src="/kit/logo/repo.svg" alt=""><span>Awards <b>2027</b></span></a><span class="sp"></span>${right}${themeBtn()}<span data-repo-shell></span></header>`;
const pickedChip = () => {
  const a = S.from && award(S.from) || (S.cats[0] && award(S.cats[0]));
  return a ? `<span class="for">${glyph(a.slug, a.family)}<span>Applying for <b>${esc(a.name)}</b></span></span>` : '';
};

/* ---------- 0. signed out: the shared Repo login ---------- */
const siteNav = () => window.RepoNav ? RepoNav.html({ current: 'awards', modeAttrs: 'data-rn-self' }) : bareTop();
function renderStart() {
  A.className = 'ap ap-start';
  A.innerHTML = siteNav() + `<main class="start">
    <section class="s-l">
      <p class="eyebrow"><b>The Repo Awards 2027</b> · Apply</p>
      ${pickedChip()}
      <h1>Tell us about <span>the work.</span></h1>
      <p class="lead">Start with your company and the achievement you want recognised. Then add the decisions and evidence behind it.</p>
      <div class="sso">
        <button class="sso-b" data-act="sso" data-via="LinkedIn"><span class="li">in</span>Continue with LinkedIn<em>Best for your profile</em></button>
        <button class="sso-b" data-act="sso" data-via="ChatGPT"><svg class="gp" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z"/></svg>Continue with ChatGPT</button>
        <button class="sso-b ghost" data-act="sso" data-via="Email">${ic('chat')}Use my email instead</button>
      </div>
      <p class="fine">${ic('lock')} One Repo account for the Awards, the Summit and the platform. New here? Signing in creates your account.</p>
    </section>
    <aside class="s-r" aria-label="How applying works">
      <div class="mos" aria-hidden="true">${glyph(S.from || 'builder-of-the-year', (award(S.from || '') || {}).family || 'grand', 'big')}</div>
      <ol class="how">
        <li><b>We read what is already public.</b><span>LinkedIn or ChatGPT, your company website and the company registry. No forms.</span></li>
        <li><b>You check it.</b><span>Tick what is right, fix what is not. Nothing is saved until you say so.</span></li>
        <li><b>Talk it through, or write it.</b><span>Answer by voice, chat or video and the guide drafts it, or fill in the form yourself. Switch any time.</span></li>
        <li><b>The jury reads your work.</b><span>Independent juries, criteria designed with KPMG. About 20 minutes in all; save and come back.</span></li>
      </ol>
    </aside>
  </main>`;
}

/* ---------- 1. "Is this you?" ---------- */
const PROFILE_ROWS = {
  person: [['person.title', 'Role'], ['person.seniority', 'Seniority'], ['person.city', 'City'], ['person.linkedin', 'LinkedIn'], ['person.born', 'Born'], ['person.phone', 'Mobile']],
  company: [['company.sector', 'Sector'], ['company.founded', 'Founded'], ['company.registeredIn', 'Registered in'], ['company.team', 'Team'], ['company.stage', 'Stage'], ['company.funding', 'Funding']]
};
const GROUPS = via => [
  { g: 'identity', t: 'Your identity', s: via === 'ChatGPT' ? 'ChatGPT sign-in' : via === 'Email' ? 'Your email' : 'LinkedIn (OpenID Connect)' },
  { g: 'profile', t: 'Your professional profile', s: 'Matched on your email' },
  { g: 'company', t: 'Your company', s: 'Website, company registry (MCA), DPIIT' },
  { g: 'repo', t: 'Your Repo history', s: 'Second Brain, Summit and Awards' }
];
let enr = null; // running enrichment: { done:Set(groups), log:[], finished }
function renderProfile() {
  const u = Repo.user(), via = u.via || 'LinkedIn', first = (RP.val('person.name') || u.name || '').split(' ')[0];
  const again = RP.enriched() && !enr;
  if (!RP.enriched() && !enr) {
    enr = { done: new Set(), log: [], finished: false, cur: 'identity' };
    RP.enrich(via, (step, i, n) => {
      enr.log.push(step); enr.cur = step.g;
      GROUPS(via).forEach(({ g }) => { const last = [...enr.log].reverse().find(x => x.g !== g); if (enr.log.some(x => x.g === g) && step.g !== g) enr.done.add(g); });
      if (i === n - 1) { GROUPS(via).forEach(({ g }) => enr.done.add(g)); enr.finished = true; }
      paintProfile();
    }, reduce ? .15 : 1);
  }
  A.className = 'ap ap-profile';
  A.innerHTML = bareTop(`<ol class="steps3" aria-label="Setup progress"><li class="on"><i>1</i>Your profile</li><li><i>2</i>Consent</li><li><i>3</i>Your application</li></ol>`) + `<main class="prof">
    <section class="p-l" id="pl"></section>
    <section class="p-r" id="pr"></section>
  </main>`;
  paintProfile(again);
}
function rowHTML(path, label, done) {
  const v = RP.val(path), inf = RP.info(path), src = RP.source(path), ok = RP.confirmed(path), editing = path === editingPath;
  if (!done && !v) return `<div class="row sk"><span class="k">${label}</span><span class="bar"></span></div>`;
  if (editing) return `<div class="row ed"><span class="k">${label}</span><form class="v" data-act="saverow" data-path="${path}"><input value="${esc(v)}" aria-label="${label}" data-row-in><button class="mini on" type="submit">Save</button></form></div>`;
  if (!v) return `<div class="row miss"><span class="k">${label}</span><span class="v"><b class="nf">${ic('alert')}Not found</b><small>${esc(inf.why || 'Not public. Add it now, or we will ask later.')}</small></span><button class="mini" data-act="editrow" data-path="${path}">Add</button></div>`;
  const conf = src === 'You' ? 'you' : inf.c === 'est' ? 'est' : 'high';
  return `<div class="row ${ok ? 'ok' : ''}"><span class="k">${label}</span><span class="v"><b>${esc(v)}</b><small><i class="dot ${conf}" title="${conf === 'est' ? 'Estimate, please check' : 'High confidence'}"></i>${esc(src)}${conf === 'est' ? ' · please check' : ''}</small></span>
    <span class="acts"><button class="sq" data-act="editrow" data-path="${path}" aria-label="Edit ${label}">${ic('edit')}</button><button class="sq ${ok ? 'on' : ''}" data-act="okrow" data-path="${path}" aria-label="${ok ? 'Confirmed' : 'Confirm'} ${label}" aria-pressed="${ok}">${ic('check')}</button></span></div>`;
}
let editingPath = null;
function paintProfile(again) {
  const pl = $('#pl'), pr = $('#pr'); if (!pl) return;
  const u = Repo.user(), via = u.via || 'LinkedIn', first = (RP.val('person.name') || u.name || '').split(' ')[0];
  const fin = again || (enr && enr.finished);
  const P = RP.get();
  const allRows = [...PROFILE_ROWS.person, ...PROFILE_ROWS.company];
  const present = allRows.filter(([p]) => RP.val(p)), checked = present.filter(([p]) => RP.confirmed(p)).length, notFound = allRows.filter(([p]) => !RP.val(p)).length;
  const grp = GROUPS(via).map(({ g, t, s }) => { const st = fin || (enr && enr.done.has(g)) ? 'done' : enr && enr.cur === g ? 'run' : ''; return `<li class="${st}"><i>${st === 'done' ? ic('check') : st === 'run' ? '<b class="spin"></b>' : ic(g === 'company' ? 'globe' : g === 'repo' ? 'repo' : 'spark')}</i><span><b>${t}</b><small>${s}</small></span></li>`; }).join('');
  const log = (enr ? enr.log : []).map(s => `<li><span>${s.at.toFixed(1)}s</span>${esc(s.t)}</li>`).join('');
  pl.innerHTML = `<div class="orb ${fin ? '' : 'busy'}" aria-hidden="true">${glyph('the-repo-guide', 'grand')}</div>
    <p class="eyebrow">${fin ? (again ? 'Your Repo profile' : 'Done') : 'Repo is setting up your application'}</p>
    <h1>${fin ? (again ? `Welcome back, ${esc(first)}.` : 'Is this you?') : `Getting to know you, ${esc(first)}`}</h1>
    <p class="lead">${fin ? (again ? 'We already know you from Repo. Check that it is still right; anything you change updates the Summit and Second Brain too.' : 'Tick what is right, edit what is not. Nothing is used until you continue.') : 'Pulling what is already public, so you never fill a form.'}</p>
    <ol class="grp">${grp}</ol>
    ${enr ? `<details class="bts" ${fin ? '' : 'open'}><summary>${fin ? ic('check') : '<b class="spin"></b>'}Behind the scenes · ${enr.log.length} of 11 checks</summary><ol>${log}</ol></details>` : ''}
    ${fin ? `<div class="tally"><div><b>${checked}</b> of ${present.length} details checked <button class="lnk" data-act="okall">Check all</button></div>${notFound ? `<small>${ic('alert')}${notFound} not found. Add now, or the guide will ask later.</small>` : ''}</div>
    <button class="go pri wide" data-act="profile-ok">Looks right, continue ${ic('arrow')}</button>
    <button class="go alt wide" data-act="notme">${ic('user')}This isn’t me</button>` : ''}`;
  const name = RP.val('person.name') || u.name, init = name.split(/\s+/).map(w => w[0]).slice(0, 2).join('');
  const cn = RP.val('company.name');
  pr.innerHTML = `<article class="pc me ${RP.val('person.title') ? 'lit' : 'load'}">
      <header><span class="av">${esc(init)}</span><span><b>${esc(name)}</b><small>${esc(RP.val('person.email') || u.email || '')} ${RP.val('person.email') ? `<em class="ver">${ic('check')}verified</em>` : ''}</small><span class="ttl">${esc(RP.val('person.headline') || '')}</span></span></header>
      <h3>Professional <small>${fin ? 'People enrichment · 97% match' : ''}</small></h3>
      ${PROFILE_ROWS.person.map(([p, l]) => rowHTML(p, l, fin)).join('')}
    </article>
    <article class="pc co ${cn ? 'lit' : 'load'}">
      <header><span class="lg">${cn ? esc(cn.replace(/[^A-Z]/g, '').slice(0, 3) || cn.slice(0, 2)) : ''}</span><span><b>${esc(cn) || '<i class="bar w60"></i>'}</b><small>${ic('globe')}${esc(RP.val('company.website') || 'bhashaos.com')}</small></span>${cn ? '<em class="from">from domain</em>' : ''}</header>
      ${RP.val('company.oneLiner') ? `<p class="one">${esc(RP.val('company.oneLiner'))}</p>` : ''}
      ${PROFILE_ROWS.company.map(([p, l]) => rowHTML(p, l, fin)).join('')}
      ${fin && P.signals.length ? `<div class="sig">${P.signals.map(s => `<span>${esc(s)}</span>`).join('')}</div>` : ''}
    </article>`;
  const ri = $('[data-row-in]'); if (ri) { ri.focus(); ri.select(); }
}

/* ---------- 2. consent ---------- */
const CONSENT = [
  { k: 'ai', t: 'Processing with AI', d: 'Your answers, files and videos are processed with AI. It helps you draft, transcribes what you say and helps the jury read. People make every decision.', req: true },
  { k: 'jury', t: 'Sharing with the jury', d: 'Your application goes to the jurors for the awards you choose, in the Repo Jury app. A juror with a link to you steps aside. Jurors may check your claims and contact people you name.', req: true },
  { k: 'sensitive', t: 'Sensitive information', d: 'We ask for things you would not post publicly: year of birth, company documents, customer results, investment terms. They are encrypted, seen only by the jury and the Repo team, and never published.', req: true },
  { k: 'caseStudy', t: 'A case study, if you are shortlisted', d: 'If you are shortlisted or win, The Repo may publish a case study about your work, using what is in your application. You see it before it goes live and can ask for changes.', req: true },
  { k: 'declare', t: 'Your self-declaration', d: 'Everything in this application is true to the best of my knowledge, and I take responsibility for every claim in it. I understand the jury will check documents, call the references I name and look at public records, and that an award can be withdrawn if a claim turns out to be false.', req: true },
  { k: 'profile', t: 'Your Repo profile', d: 'Your name, company and contact details are saved to your Repo profile so the Summit, Second Brain and the Summit app start pre-filled. Your answers stay with the Awards.', req: false }
];
function renderConsent() {
  A.className = 'ap ap-consent';
  const c = S.consentDraft || {};
  A.innerHTML = bareTop(`<ol class="steps3" aria-label="Setup progress"><li class="did"><i>${ic('check')}</i>Your profile</li><li class="on"><i>2</i>Consent</li><li><i>3</i>Your application</li></ol>`) + `<main class="consent">
    <p class="eyebrow"><b>Before you start</b> · Two minutes to read</p>
    <h1>How we use <span>your information.</span></h1>
    <p class="lead">Plain words, no small print. You can download or delete everything from your Repo account at any time, or write to privacy@therepo.in.</p>
    <div class="cgrid">
      <section><h3>What we collect</h3><p>Your name, email and LinkedIn or ChatGPT profile, and everything you add to your application: answers, files, videos and links.</p></section>
      <section><h3>How long we keep it</h3><p>For the Awards 2027 cycle and up to 24 months after. Then we delete it, except a published case study you approved.</p></section>
    </div>
    <ul class="clist">${CONSENT.map(x => `<li><label class="cb"><input type="checkbox" data-consent="${x.k}" ${c[x.k] ? 'checked' : ''}><span class="box">${ic('check')}</span><span><b>${x.t}${x.req ? '' : ' <em>optional</em>'}</b><small>${x.d}</small></span></label></li>`).join('')}</ul>
    <div class="cfoot"><span class="fine">${ic('lock')}Data stored in India · DPDP Act 2023 consent · Read the <a href="#" data-act="soon">Terms of use</a> and <a href="#" data-act="soon">Privacy policy</a></span>
      <span class="sp"></span><button class="go alt" data-act="back-profile">${ic('back')}Back</button><button class="go acc" data-act="consent-ok" ${CONSENT.filter(x => x.req).every(x => c[x.k]) ? '' : 'disabled'}>I agree and continue ${ic('arrow')}</button></div>
  </main>`;
}

/* ---------- 3. how would you like to start? ---------- */
function renderMode() {
  A.className = 'ap ap-mode';
  const first = (RP.val('person.name') || Repo.user().name).split(' ')[0];
  A.innerHTML = bareTop(`<ol class="steps3" aria-label="Setup progress"><li class="did"><i>${ic('check')}</i>Your profile</li><li class="did"><i>${ic('check')}</i>Consent</li><li class="on"><i>3</i>Your application</li></ol>`) + `<main class="mpick">
    <h1>Welcome, ${esc(first)}.<span>How would you like to start?</span></h1>
    ${pickedChip()}
    <div class="mcards">
      <button class="mc guide" data-act="pick-mode" data-mode="guided"><span class="tag">Recommended</span><span class="ico">${ic('mic')}${ic('chat')}${ic('cam')}</span><b>Talk it through</b><small>The guide interviews you by voice, text or video and drafts your answers. You review every word.</small><em>About 15 minutes</em></button>
      <button class="mc form" data-act="pick-mode" data-mode="form"><span class="ico">${ic('edit')}</span><b>Write it yourself</b><small>Work through the questions directly and add your evidence.</small><em>About 20 minutes</em></button>
    </div>
    <p class="fine center">You can switch between the guide and the form at any time. Nothing is sent before you submit.</p>
  </main>`;
}

/* =====================================================================
   THE APPLICATION WORKSPACE
   ===================================================================== */
function renderApp() {
  const secs = sections();
  if (!S.sec || !secById(S.sec)) S.sec = 'about';
  const guided = S.mode === 'guided';
  A.className = 'ap ap-app ' + (guided ? 'is-guided' : 'is-form');
  A.innerHTML = `<header class="ap-top">
      <a class="ap-brand" href="/awards/" aria-label="The Repo Awards"><img class="mark" src="/kit/logo/repo.svg" alt=""><span class="hide-s">Awards <b>2027</b></span></a>
      <span class="ttl"><b>Your application</b><small id="saved"></small></span>
      <span class="sp"></span>
      <div class="seg" role="group" aria-label="How you answer"><button data-act="mode" data-mode="form" aria-pressed="${!guided}">${ic('edit')}<span>Fill in myself</span></button><button data-act="mode" data-mode="guided" aria-pressed="${guided}">${ic('spark')}<span>Guided mode</span></button></div>
      ${themeBtn()}<span data-repo-shell></span>
    </header>
    ${guided ? '' : '<div class="bar" aria-hidden="true"><i id="pbar"></i></div>'}
    <button class="mtrack" data-act="drawer" aria-label="Show all sections"><span id="mtrack"></span>${ic('menu')}</button>
    <div class="ws">
      <nav class="rail" id="rail" aria-label="Application sections"></nav>
      <main class="pane" id="pane"></main>
      ${guided ? '<aside class="draft" id="draft" aria-label="Your draft"></aside>' : '<aside class="side" id="side" aria-label="Your application at a glance"></aside>'}
    </div>`;
  paintRail(); paintPane(); paintSaved();
}
function paintSaved() {
  const el = $('#saved'); if (!el) return;
  const s = Math.round((Date.now() - savedAt) / 1000);
  el.textContent = !savedAt ? 'Not saved yet' : s < 20 ? 'Saved just now' : s < 90 ? 'Saved a minute ago' : `Saved ${Math.round(s / 60)} mins ago`;
}
setInterval(paintSaved, 20000);

function paintRail() {
  const rail = $('#rail'); if (!rail) return;
  const secs = sections(), cur = S.sec;
  const NUM = { about: 1, company: 2, categories: 3, review: 5 };
  const top = id => { const s = secById(id); const on = cur === id; const d = secDone(s); return `<button class="r1 ${on ? 'on' : ''} ${d ? 'done' : ''}" data-act="sec" data-sec="${id}" ${on ? 'aria-current="step"' : ''}><i>${d ? ic('check') : `<span class="n">${NUM[id]}</span>`}</i>${s.t}${id === 'categories' && S.cats.length ? `<em>${S.cats.length}</em>` : ''}</button>`; };
  const evidence = S.cats.map(slug => {
    const a = award(slug), ss = catSecs(slug), n = ss.filter(secDone).length, open = cur.startsWith('ev:' + slug + ':');
    return `<div class="rcat ${open ? 'open' : ''}"><button class="rc" data-act="sec" data-sec="${ss[0].id}">${glyph(a.slug, a.family)}<b>${esc(shortName(a))}</b><em>${open ? '–' : `${n} of ${ss.length}`}</em></button>
      ${open ? `<div class="rsub">${ss.map(s => `<button class="${s.id === cur ? 'on' : ''} ${secDone(s) ? 'done' : ''}" data-act="sec" data-sec="${s.id}" ${s.id === cur ? 'aria-current="step"' : ''}>${secDone(s) ? ic('check') : '<i></i>'}${esc(s.t)}</button>`).join('')}</div>` : ''}</div>`;
  }).join('');
  rail.innerHTML = `<div class="rin">${top('about')}${top('company')}${top('categories')}
    <div class="r1 lbl ${cur.startsWith('ev:') ? 'on' : ''}"><i>${S.cats.length && S.cats.every(sl => catSecs(sl).every(secDone)) ? ic('check') : '<span class="n">4</span>'}</i>Evidence</div>
    ${S.cats.length ? evidence : '<p class="rnone">Pick an award to see its questions.</p>'}
    ${top('review')}
    <div class="rfoot"><button class="lnk" data-act="reset">Start the demo again</button></div></div>`;
  const idx = secs.findIndex(s => s.id === cur), done = secs.filter(s => s.id !== 'review' && secDone(s)).length;
  const pb = $('#pbar'); if (pb) pb.style.width = Math.round(done / (secs.length - 1) * 100) + '%';
  paintSide();
  const mt = $('#mtrack'); if (mt) mt.innerHTML = `<b>${esc(curTitle())}</b><small>${done} of ${secs.length - 1} done</small><i class="pbar"><i style="width:${Math.round(done / (secs.length - 1) * 100)}%"></i></i>`;
}
function prevSec(id = S.sec) { const secs = sections(); const i = secs.findIndex(s => s.id === id); return i > 0 ? secs[i - 1] : null; }
/* form view: the right-hand panel, like the Summit form's proof panel */
function paintSide() {
  const el = $('#side'); if (!el) return;
  const vid = get('about.video'), cert = get('company.cert'), secs = sections(), done = secs.filter(s => s.id !== 'review' && secDone(s)).length;
  el.innerHTML = `<div class="sp-card"><div class="sp-h"><b>Your application</b><span class="cnt ${done === secs.length - 1 ? 'ok' : ''}">${done} of ${secs.length - 1} done</span></div>
    <p>The jury reads your evidence for each award. Add what you can; it saves as you go.</p>
    <div class="sp-l">${S.cats.length ? S.cats.map(sl => { const a = award(sl), ss = catSecs(sl), n = ss.filter(secDone).length; return `<button class="sp-a ${n === ss.length ? 'ok' : ''}" data-act="sec" data-sec="${(ss.find(x => !secDone(x)) || ss[0]).id}">${glyph(a.slug, a.family)}<span><b>${esc(shortName(a))}</b><small>${n} of ${ss.length} answered</small></span>${n === ss.length ? ic('check') : ic('arrow')}</button>`; }).join('') : `<button class="sp-a" data-act="sec" data-sec="categories">${ic('plus')}<span><b>Pick up to three awards</b><small>We suggest the best fits</small></span>${ic('arrow')}</button>`}</div>
    <div class="sp-v ${vid ? 'ok' : ''}">${ic('cam')}<span>${vid ? 'Intro video added' : 'Intro video still needed'}</span>${vid ? ic('check') : '<button class="lnk" data-act="sec" data-sec="about">Add</button>'}</div>
    <div class="sp-v ${cert ? 'ok' : ''}">${ic('doc')}<span>${cert ? 'Certificate added' : 'Incorporation certificate'}</span>${cert ? ic('check') : '<button class="lnk" data-act="sec" data-sec="company">Add</button>'}</div></div>
    <button class="sp-g" data-act="mode" data-mode="guided"><span class="orb"></span><span><b>Rather talk it through?</b><small>Guided mode asks the questions by voice, text or video and fills this in for you.</small></span></button>`;
}
const curTitle = () => { const s = secById(S.sec); return s.cat ? `${shortName(award(s.cat))} · ${s.t}` : s.t; };

function nextSec(id = S.sec) { const secs = sections(); const i = secs.findIndex(s => s.id === id); return secs[Math.min(i + 1, secs.length - 1)]; }
function openSec(id) { S.sec = id; persist(); closeDrawer(); if (S.mode === 'guided') { paintRail(); paintPane(); } else { paintRail(); paintPane(); } $('#pane') && $('#pane').scrollTo && $('#pane').scrollTo({ top: 0 }); scrollTo({ top: 0, behavior: 'auto' }); }

function paintPane() {
  const pane = $('#pane'); if (!pane) return;
  if (S.mode === 'guided') { paintChat(); paintDraft(); return; }
  pane.innerHTML = `<div class="form">${formFor(secById(S.sec))}</div>`;
  RP.bind(pane);
}
function paintDraft() {
  const d = $('#draft'); if (!d) return;
  const sec = secById(S.sec);
  d.innerHTML = `<div class="dh"><b>Your draft</b><small>${esc(curTitle())}</small><button class="lnk" data-act="mode" data-mode="form">Open in the form</button></div><div class="form compact">${sec.id === 'review' ? reviewHTML(true) : formFor(sec, true)}</div>`;
  RP.bind(d);
}

/* ---------- form for one section ---------- */
function field(path, label, wide) {
  const src = RP.source(path), v = RP.val(path);
  const area = path === 'company.oneLiner';
  return `<label class="fld ${wide || area ? 'wide' : ''}"><span class="lb">${label}</span>${area ? `<textarea rows="2" data-profile="${path}"></textarea>` : `<input data-profile="${path}" ${path === 'person.email' ? 'type="email"' : path === 'person.phone' ? 'type="tel" placeholder="+91"' : ''}>`}
    ${src && src !== 'You' && v ? `<small class="src"><i class="dot ${RP.info(path).c === 'est' ? 'est' : 'high'}"></i>${esc(src)}</small>` : !v ? `<small class="src miss">${ic('alert')}Needed</small>` : '<small class="src you">Added by you</small>'}</label>`;
}
function formFor(sec, compact) {
  const nxt = nextSec(sec.id);
  const prv = prevSec(sec.id), back = prv ? `<button class="go alt" data-act="sec" data-sec="${prv.id}">${ic('back')}Back</button>` : '<span></span>';
  const cta = `<div class="cta nav-b">${back}<button class="go acc" data-act="next">${nxt.id === 'review' ? 'Continue to review' : nxt.cat && nxt.cat !== sec.cat ? `Continue to ${esc(shortName(award(nxt.cat)))}` : sec.id === 'categories' ? 'Continue to evidence' : 'Continue'} ${ic('arrow')}</button></div>`;
  if (sec.id === 'about') return `<p class="kick"><b>01</b> · About you</p><h2 class="q">The person behind <span>the work.</span></h2><p class="qh">Filled in from your Repo profile. Change anything here and it changes everywhere on Repo.</p>
    <div class="grid">${PERSON.map(([p, l]) => field(p, l)).join('')}</div>${itemHTML('about.video', ABOUT_VIDEO)}${compact ? '' : cta}`;
  if (sec.id === 'company') return `<p class="kick"><b>02</b> · About the company</p><h2 class="q">The company, <span>as the jury will see it.</span></h2>
    <div class="grid">${COMPANY.map(([p, l]) => field(p, l)).join('')}</div>${itemHTML('company.cert', CERT)}${compact ? '' : cta}`;
  if (sec.id === 'categories') return categoriesHTML(compact) + (compact ? '' : `<div class="cta between nav-b"><button class="go alt" data-act="sec" data-sec="company">${ic('back')}Back</button><span class="sp"></span><button class="lnk" data-act="browse">${S.browse ? 'Show my suggestions' : 'None of these quite right? Browse the full list.'}</button><button class="go acc" data-act="next" ${S.cats.length ? '' : 'disabled'}>Continue to evidence ${ic('arrow')}</button></div>`);
  if (sec.id === 'review') return reviewHTML();
  const a = award(sec.cat), ss = catSecs(sec.cat), n = ss.filter(s => !s.step.entry).findIndex(s => s.id === sec.id) + 1, tot = ss.filter(s => !s.step.entry).length;
  const st = sec.step;
  return `<p class="kick"><b>04</b> · ${st.entry ? 'Entry check for' : `${n} of ${tot} for`} <b>${esc(a.name)}</b></p>
    <h2 class="q long">${st.entry ? '' : `<span class="tt">${esc(st.title)}</span> `}${esc(st.q)}${st.draft ? ' <em class="draft" title="Final wording to come from Mayank and KPMG">Draft question</em>' : ''}</h2>
    ${st.hint ? `<p class="qh">${esc(st.hint)}</p>` : ''}
    ${st.items.map(it => itemHTML(`${sec.cat}.${st.id}.${it.id}`, it, st)).join('')}
    ${st.note ? `<p class="note">${esc(st.note)}</p>` : ''}${compact ? '' : cta}`;
}

/* ---------- one answer item ---------- */
function itemHTML(k, it, st) {
  const v = get(k);
  const head = it.label ? `<div class="ih"><b>${esc(it.label)}</b>${it.hint ? `<small>${esc(it.hint).replace(/\n/g, '<br>')}</small>` : ''}</div>` : '';
  if (it.type === 'text') {
    const s = sampleFor(k);
    return `<div class="it">${head}<textarea class="ans" rows="${it.rows || 5}" data-k="${k}" placeholder="Write in your own words. Short and specific beats long.">${esc(v || '')}</textarea>
      <div class="meta"><span data-wc="${k}">${words(v)} words</span>${s && !v ? `<button class="lnk" data-act="sample" data-k="${k}">Use Aisha’s sample answer (demo)</button>` : ''}</div></div>`;
  }
  if (it.type === 'link') return `<div class="it">${head}<input class="ans" type="url" inputmode="url" placeholder="https://" data-k="${k}" value="${esc(v || '')}">${it.note ? `<p class="lim">${esc(it.note)}</p>` : ''}</div>`;
  if (it.type === 'file') {
    if (v && v.name) return `<div class="it">${head}<div class="file" data-file="${k}">${v.pct < 100 ? `<span class="fn">${esc(v.name)}</span><span class="up">Uploading · <b>${v.pct}%</b></span><i class="prog"><i style="width:${v.pct}%"></i></i>` : `<span class="pdf">${/\.pdf$/i.test(v.name) ? 'PDF' : ic('doc')}</span><span class="fn">${esc(v.name)}<small> · ${fmtSize(v.size)}</small></span><label class="lnk">Replace<input type="file" hidden accept="${it.accept || '.pdf,application/pdf'}" data-file-in="${k}"></label><button class="lnk" data-act="rm" data-k="${k}">Remove</button>`}</div></div>`;
    return `<div class="it">${head}<label class="drop" data-drop="${k}"><input type="file" hidden accept="${it.accept || '.pdf,application/pdf'}" data-file-in="${k}"><span class="clip">${ic('clip')}</span><span>Drag a PDF here, or <u>choose one</u></span><small>PDF · up to ${it.max || 10} MB</small></label></div>`;
  }
  if (it.type === 'video') {
    if (v) {
      const url = VIDEOS[k];
      return `<div class="it">${head}<div class="vid has">${url ? `<video src="${url}" controls playsinline></video>` : v.kind === 'link' ? `<a class="vl" href="${esc(v.url)}" target="_blank" rel="noopener">${ic('link')}${esc(v.url)}</a>` : `<div class="vph">${ic('play')}<span>${esc(v.name)}${v.dur ? ` · ${fmtDur(v.dur)}` : ''}</span></div>`}
        <div class="vbar"><span>${v.kind === 'recorded' ? 'Recorded here' : v.kind === 'link' ? 'Video link' : 'Uploaded'}${v.dur ? ' · ' + fmtDur(v.dur) : ''}</span><span class="sp"></span><button class="lnk" data-act="rec" data-k="${k}">Record again</button><button class="lnk" data-act="rm" data-k="${k}">Remove</button></div></div></div>`;
    }
    return `<div class="it">${head}<div class="vid"><div class="vopts"><button class="vo" data-act="rec" data-k="${k}">${ic('cam')}<b>Record</b><small>Here, with your camera</small></button><label class="vo">${ic('up')}<b>Upload</b><small>MP4 or MOV</small><input type="file" hidden accept="video/*" data-video-in="${k}"></label><button class="vo" data-act="vlink" data-k="${k}">${ic('link')}<b>Share a link</b><small>YouTube, Drive, Loom</small></button></div>${it.note ? `<p class="lim">${esc(it.note)}</p>` : ''}</div></div>`;
  }
  if (it.type === 'yesno') return `<div class="it">${head}<div class="yn" role="group">${['Yes', 'No'].map(o => `<button data-act="yn" data-k="${k}" data-v="${o}" aria-pressed="${v === o}">${o}</button>`).join('')}</div>${it.note ? `<p class="note">${esc(it.note)}</p>` : ''}</div>`;
  if (it.type === 'person') {
    const p = v || {};
    return `<div class="it">${head}<div class="grid three">${[['name', 'Name'], ['role', 'Role, company'], ['email', 'Email']].map(([f, l]) => `<label class="fld"><span class="lb">${l}</span><input data-k="${k}" data-f="${f}" value="${esc(p[f] || '')}" ${f === 'email' ? 'type="email"' : ''}></label>`).join('')}</div></div>`;
  }
  if (it.type === 'table') {
    const F = tableFields(it);
    const rows = Array.isArray(v) && v.length ? v : (k.startsWith('first-angel-cheque') ? [{ c: 'Kitekart', y: '2019', s: 'Raised Series B' }, { c: 'Paperlane', y: '2020', s: 'Acquired' }, { c: 'Tiffinbox', y: '2021', s: 'Shut down' }] : [{}]);
    if (!v) S.ans[k] = rows;
    const cell = (f, r, i) => f.opts
      ? `<select aria-label="${esc(f.label)}" data-k="${k}" data-row="${i}" data-f="${f.f}">${['', ...f.opts].map(o => `<option ${o === r[f.f] ? 'selected' : ''} value="${esc(o)}">${o || (it.fields ? f.label + '…' : 'Choose…')}</option>`).join('')}</select>`
      : `<input aria-label="${esc(f.label)}" placeholder="${esc(it.fields ? f.label + (f.url ? ' (https://)' : '') : '')}" ${f.num ? 'inputmode="numeric"' : ''}${f.url ? 'type="url" inputmode="url"' : ''} data-k="${k}" data-row="${i}" data-f="${f.f}" value="${esc(r[f.f] || '')}">`;
    return `<div class="it">${head}<div class="tbl${it.fields ? ' gen' : ''}" role="table"><div class="tr th" role="row">${F.map(f => `<span role="columnheader">${esc(f.label)}</span>`).join('')}<span></span></div>
      ${rows.map((r, i) => `<div class="tr" role="row">${F.map(f => cell(f, r, i)).join('')}<button class="sq" data-act="rowrm" data-k="${k}" data-row="${i}" aria-label="Remove row">${ic('x')}</button></div>`).join('')}
      </div><button class="go alt sm" data-act="rowadd" data-k="${k}">${ic('plus')}${esc(it.add || 'Add a row')}</button></div>`;
  }
  return '';
}
const fmtSize = b => !b ? '' : b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
const fmtDur = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

/* ---------- categories ---------- */
function suggestions() {
  const P = RP.get(), hay = [RP.val('company.oneLiner'), RP.val('company.sector'), RP.val('person.title'), RP.val('person.headline'), ...(P.signals || [])].join(' ').toLowerCase();
  const toks = hay.split(/[^a-z0-9]+/).filter(w => w.length > 2);
  const sc = ENTERABLE.map(a => { let s = toks.reduce((n, w) => n + (a.tags.includes(w) ? 2 : (a.name + a.line).toLowerCase().includes(w) ? 1 : 0), 0); if (a.slug === 'first-angel-cheque' && /angel/.test(hay)) s += 6; if (a.slug === 'agent-of-the-year' && /voice ai|ai/.test(hay)) s += 3; return [a, s]; });
  return sc.sort((x, y) => y[1] - x[1]).slice(0, 3).map(x => x[0]);
}
const WHY = { 'agent-of-the-year': 'Saathi, your voice agent, has run in production since August.', 'first-angel-cheque': 'You have backed founders as an angel since 2019.', 'ai-for-india': 'Voice AI in 14 Indian languages, for people who will never type.', product: 'You own BhashaOS’s product calls as CEO.' };
function catCard(a, compact) {
  const on = S.cats.includes(a.slug), full = !on && S.cats.length >= MAX_CATS;
  return `<button class="cc ${on ? 'on' : ''}" data-act="cat" data-slug="${a.slug}" aria-pressed="${on}" ${full ? 'aria-disabled="true"' : ''}>
    <span class="ct">${glyph(a.slug, a.family)}<span class="cfam">${esc(famName(a.family))}</span><i class="tick">${ic(on ? 'check' : 'plus')}</i></span>
    <b>${esc(a.name)}</b>${compact ? '' : `<small>${esc(a.line)}</small>`}${!compact && WHY[a.slug] ? `<em>${ic('spark')}${esc(WHY[a.slug])}</em>` : ''}</button>`;
}
function categoriesHTML(compact) {
  const sug = suggestions(), extra = S.cats.filter(s => !sug.some(a => a.slug === s)).map(award);
  const list = S.browse && !compact ? ENTERABLE : [...extra, ...sug];
  const company = RP.val('company.name') || 'your work';
  return `<p class="kick"><b>03</b> · Award categories · <b>${S.cats.length} of ${MAX_CATS}</b> selected</p>
    <h2 class="q">${S.browse ? 'All the awards <span>you can apply for.</span>' : `From what you’ve told us, <span>these fit ${esc(company)} best.</span>`}</h2>
    <p class="qh">Pick one, or up to three. Each one needs its own evidence, so fewer and stronger usually scores better.${S.from ? ` ${esc(award(S.from).name)} is selected because you came from its page.` : ''}</p>
    <div class="cards ${compact ? 'sm' : ''}">${list.map(a => catCard(a, compact)).join('')}</div>`;
}

/* ---------- review ---------- */
function reviewHTML(compact) {
  const miss = allMissing(), name = RP.val('person.name'), t = RP.val('person.title');
  const card = (lbl, body, sec, warn) => `<div class="rv ${warn ? 'warn' : ''}"><div class="rh"><span>${lbl}</span><button class="lnk" data-act="sec" data-sec="${sec}">Edit</button></div>${body}</div>`;
  const ev = S.cats.map(sl => { const ss = catSecs(sl), n = ss.filter(secDone).length; return `<b>${esc(shortName(award(sl)))} · <span class="${n < ss.length ? 'bad' : ''}">${n} of ${ss.length}</span></b>`; }).join('');
  const d = S.decl || {};
  const ok = !miss.length && d.a && d.b;
  return `${compact ? '' : `<p class="kick"><b>05</b> · Review &amp; submit</p><h2 class="q big">Does this reflect <em class="acc">where you are now?</em><span>Check your details and the context you want us to consider.</span></h2>`}
    <div class="rvs">
      ${card('About you', `<b>${esc(name)} · ${esc(t)}</b><small>${get('about.video') ? 'Intro video added' : '<span class="bad">Intro video still to add</span>'}</small>`, 'about', !secDone(secById('about')))}
      ${card('About the company', `<b>${esc([RP.val('company.name'), RP.val('company.registeredIn'), RP.val('company.founded')].filter(Boolean).join(' · '))}</b><small>${get('company.cert') ? 'Certificate of incorporation added' : '<span class="bad">Certificate still to add</span>'}</small>`, 'company', !secDone(secById('company')))}
      ${card('Award categories', S.cats.map(s => `<b>${esc(shortName(award(s)))}</b>`).join('') || '<b class="bad">None yet</b>', 'categories', !S.cats.length)}
      ${card('Evidence', ev || '<b class="bad">Pick an award first</b>', S.cats.length ? catSecs(S.cats[0])[0].id : 'categories', S.cats.some(sl => !catSecs(sl).every(secDone)))}
    </div>
    ${miss.length ? `<div class="miss"><p>${ic('alert')}${miss.length === 1 ? 'One item' : `${numWord(miss.length)} items`} still to add</p>${miss.slice(0, 8).map(({ sec, m }) => `<div class="mr"><span>${esc(sec.cat ? shortName(award(sec.cat)) + ' · ' + sec.t : sec.t)} · <small>${esc(m.label || RP.LABELS[m.path] || 'Your answer')}</small></span><button class="lnk" data-act="sec" data-sec="${sec.id}">Add</button></div>`).join('')}${miss.length > 8 ? `<p class="more">and ${miss.length - 8} more</p>` : ''}</div>` : `<div class="miss good"><p>${ic('check')}Everything is in. Read it through once more, then submit.</p></div>`}
    ${compact ? '' : `<div class="decl">
      <label class="cb"><input type="checkbox" data-decl="a" ${d.a ? 'checked' : ''}><span class="box">${ic('check')}</span><span>Everything in this application is true, and I take responsibility for it. <a href="#" data-act="soon">Read the declaration</a></span></label>
      <label class="cb"><input type="checkbox" data-decl="b" ${d.b ? 'checked' : ''}><span class="box">${ic('check')}</span><span>The jury may check my claims and contact the people I’ve named.</span></label>
      <p class="fine">${ic('shield')}You agreed to AI processing, jury sharing, sensitive information and a case study on ${new Date(Object.values((RP.get().consent || {}).awards || {})[0] || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}. <button class="lnk" data-act="see-consent">See or change</button></p>
    </div>
    <div class="cta between"><button class="lnk" data-act="preview">${ic('eye')}See what the jury will see</button><button class="go acc" data-act="submit" ${ok ? '' : 'disabled'}>Submit application ${ic('arrow')}</button></div>`}`;
}
const numWord = n => ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][n] || String(n);

/* ---------- the packet the Jury app reads ---------- */
function packet() {
  const P = RP.get();
  const person = {}; PERSON.forEach(([p]) => person[p.split('.')[1]] = RP.val(p));
  const company = {}; COMPANY.forEach(([p]) => company[p.split('.')[1]] = RP.val(p)); company.sector = RP.val('company.sector');
  const val = (it, v) => it.type === 'file' ? (v ? { file: v.name, size: v.size } : null) : it.type === 'video' ? (v ? { video: v.kind, name: v.name || v.url, seconds: v.dur || null } : null) : v ?? null;
  return {
    id: S.ref || 'draft', app: 'awards-2027', status: S.stage === 'done' ? 'submitted' : 'draft', submittedAt: S.submittedAt || null, answeredWith: S.mode === 'guided' ? 'guided interview' : 'form',
    applicant: person, company, sources: P.src,
    introVideo: val(ABOUT_VIDEO, get('about.video')), incorporation: val(CERT, get('company.cert')),
    categories: S.cats.map(sl => {
      const a = award(sl);
      return { slug: sl, name: a.name, family: famName(a.family), answers: catSecs(sl).map(s => ({ step: s.step.title, question: s.step.q, assesses: s.step.assesses || '', draftQuestion: !!s.step.draft, items: s.step.items.map(it => ({ type: it.type, label: it.label || 'Answer', value: val(it, get(`${sl}.${s.step.id}.${it.id}`)) })) })) };
    }),
    consent: (P.consent || {}).awards || {}, declaration: S.decl || {}
  };
}
function juryPreview() {
  const p = packet();
  const v = x => x == null || x === '' ? '<span class="bad">Not added</span>' : typeof x === 'object' ? (Array.isArray(x) ? x.filter(r => r.c).map(r => `${esc(r.c)} (${esc(r.y)}) · ${esc(r.s)}`).join('<br>') : x.file ? `${ic('doc')}${esc(x.file)}` : x.video ? `${ic('play')}${esc(x.name)}` : x.name ? `${esc(x.name)}, ${esc(x.role || '')} · ${esc(x.email || '')}` : esc(JSON.stringify(x))) : esc(x);
  modal(`<div class="jp"><p class="eyebrow"><b>Repo Jury app</b> · preview</p><h2>${esc(p.applicant.name)}</h2><p class="lead">${esc(p.applicant.title)} · ${esc(p.applicant.city)} · born ${esc(p.applicant.born)}</p>
    <div class="jpc"><b>${esc(p.company.name)}</b> · ${esc(p.company.website)} · founded ${esc(p.company.founded)} · ${esc(p.company.team)}<p>${esc(p.company.oneLiner)}</p></div>
    ${p.categories.map(c => `<h3>${esc(c.name)} <small>${esc(c.family)}</small></h3>${c.answers.map(a => `<div class="jpa"><b>${esc(a.step)}</b><small>${esc(a.question)}</small>${a.items.map(i => `<div class="jpv"><span>${esc(i.label)}</span><div>${v(i.value)}</div></div>`).join('')}</div>`).join('')}`).join('')}
    <p class="fine">Jurors see this, the intro video and the files. They do not see your contact details until you are shortlisted. The same record is saved for the Jury app under <code>repo-jury-inbox</code>.</p>
    <div class="cta between"><button class="go alt" data-act="dl">${ic('down')}Download as JSON</button><button class="go pri" data-act="close">Close</button></div></div>`);
}

/* ---------- done ---------- */
function renderDone() {
  A.className = 'ap ap-done';
  const first = (RP.val('person.name') || '').split(' ')[0];
  const sm = RP.missing('summit'), sb = RP.missing('secondBrain'), sa = RP.missing('summitApp');
  const ready = (ids, n) => `${n - ids.length} of ${n} details ready`;
  A.innerHTML = siteNav() + `<main class="fin">
    <div class="seal" aria-hidden="true">${S.cats.map(sl => glyph(sl, award(sl).family)).join('')}</div>
    <p class="eyebrow"><b>Application received</b> · ${esc(S.ref)}</p>
    <h1>Thank you, ${esc(first)}.<span>The jury will read your work.</span></h1>
    <p class="lead">You applied for ${S.cats.map(sl => `<b>${esc(award(sl).name)}</b>`).join(S.cats.length > 2 ? ', ' : ' and ')}. We sent a copy to ${esc(RP.val('person.email'))}${RP.val('person.phone') ? ' and WhatsApp' : ''}. You can edit it until entries close.</p>
    <ol class="next">
      <li class="did"><b>Submitted</b><span>Today</span></li>
      <li><b>Eligibility check</b><span>Against KPMG’s criteria, before any juror reads it</span></li>
      <li><b>Category jury</b><span>Recommends the shortlist, about 125 across all awards</span></li>
      <li><b>Winners</b><span>Announced at The Repo Summit, Bengaluru</span></li>
    </ol>
    <section class="reuse"><h2>Your Repo profile is ready for the rest of Repo</h2><p>Anything you fixed here is already filled in elsewhere. You will not type it again.</p>
      <div class="apps3">
        <a href="/summit/"><b>Summit</b><small>${ready(sm, RP.NEEDS.summit.length)}</small><i class="pbar"><i style="width:${Math.round((1 - sm.length / RP.NEEDS.summit.length) * 100)}%"></i></i></a>
        <a href="/second-brain/"><b>Second Brain</b><small>${ready(sb, RP.NEEDS.secondBrain.length)}</small><i class="pbar"><i style="width:${Math.round((1 - sb.length / RP.NEEDS.secondBrain.length) * 100)}%"></i></i></a>
        <span><b>Summit app</b><small>${ready(sa, RP.NEEDS.summitApp.length)} · opens before the day</small><i class="pbar"><i style="width:${Math.round((1 - sa.length / RP.NEEDS.summitApp.length) * 100)}%"></i></i></span>
      </div></section>
    <div class="btns"><button class="go pri" data-act="preview">${ic('eye')}See what the jury sees</button><button class="go alt" data-act="edit-app">Edit my application</button><a class="go alt" href="/awards/">Back to the Awards</a></div>
    <p class="fine center"><button class="lnk" data-act="reset">Start the demo again</button></p>
  </main>`;
}

/* =====================================================================
   GUIDED MODE: the AI interviewer (text, voice, video)
   ===================================================================== */
const PROMPTS = {
  'person.phone': 'What is the best mobile number for WhatsApp? The jury team uses it for quick questions.',
  'person.born': 'Which year were you born? The Awards are for young founders and operators, so the jury checks the age band. It is never published.',
  'person.city': 'Which city are you based in?', 'person.linkedin': 'What is your LinkedIn profile link?', 'person.title': 'What is your role, and at which company?', 'person.name': 'What is your full name?', 'person.email': 'Which email should we use?',
  'company.name': 'What is the company called?', 'company.website': 'Where can people find it online?', 'company.oneLiner': 'In one line, what does it do?', 'company.founded': 'Which year was it founded?', 'company.registeredIn': 'Where is it registered?', 'company.team': 'How many people are on the team?', 'company.stage': 'What stage is the company at? Idea, pre-seed, seed, Series A or later?'
};
function nextAsk(sec = secById(S.sec)) {
  if (sec.id === 'review') return { key: 'review', kind: 'review' };
  if (sec.id === 'categories') return S.ans['g.cats'] && S.cats.length ? null : { key: 'g.cats', kind: 'cats' };
  if (sec.id === 'about' && !S.ans['g.person']) return { key: 'g.person', kind: 'confirm-person' };
  if (sec.id === 'company' && !S.ans['g.company']) return { key: 'g.company', kind: 'confirm-company' };
  for (const it of secItems(sec)) {
    const key = it.type === 'profile' ? it.path : keyOf(sec, it);
    if (S.skip[key]) continue;
    const ok = it.type === 'profile' ? String(RP.val(it.path)).trim() : filled(it, get(key)) && it.need !== false && !(it.type === 'table' && !S.ans['g.' + key]);
    if (it.need === false && !get(key) && !S.ans['g.' + key]) return { key, it, sec, kind: it.type, optional: true };
    if (!ok) return { key, it, sec, kind: it.type };
  }
  return null;
}
function askText(a) {
  const sec = secById(S.sec);
  if (a.kind === 'confirm-person') { const n = RP.val('person.name'); return `Let’s start with you. From ${esc(Repo.user().via === 'ChatGPT' ? 'ChatGPT and your public profile' : RP.source('person.title') || 'your profile')}, I have <b>${esc(n)}</b>, ${esc(RP.val('person.title'))}, based in ${esc(RP.val('person.city'))}. Is that right?`; }
  if (a.kind === 'confirm-company') return `Now the company. I have <b>${esc(RP.val('company.name'))}</b> (${esc(RP.val('company.website'))}), founded ${esc(RP.val('company.founded'))} in ${esc(RP.val('company.registeredIn'))}, ${esc(RP.val('company.team'))}. In one line: “${esc(RP.val('company.oneLiner'))}” Anything to change?`;
  if (a.kind === 'cats') return `From what you’ve told me, these fit ${esc(RP.val('company.name'))} best. Pick one, or up to three. Each needs its own evidence, so fewer and stronger usually scores better.`;
  if (a.kind === 'review') return allMissing().length ? `That’s everything I can ask for now. ${allMissing().length} item${allMissing().length > 1 ? 's are' : ' is'} still missing; you can add them from the review. Shall we go through it?` : 'That’s everything. Your draft is complete. Let’s review it together before you submit.';
  if (a.kind === 'profile') return esc(PROMPTS[a.key] || `What is your ${RP.LABELS[a.key] || a.key}?`);
  const st = sec.step, it = a.it;
  if (a.kind === 'video') return 'Last bit about you: a short video, up to two minutes. Who you are, what you’re building, and what got you started. Record it here, upload one, or paste a link.';
  if (a.kind === 'file' && sec.id === 'company') return `Please add the company’s <b>certificate of incorporation</b>, or its DPIIT recognition certificate. It confirms the company exists and where it is registered.`;
  if (a.kind === 'text') { const first = st.items[0] === it; return `${first ? `<span class="kk">${st.entry ? 'Entry check' : esc(st.title)} · ${esc(shortName(award(sec.cat)))}</span>` : ''}${esc(st.q)}${st.hint ? `<small>${esc(st.hint)}</small>` : ''}`; }
  if (a.kind === 'file') return `${st.items[0] === it ? `<span class="kk">${st.entry ? 'Entry check' : esc(st.title)} · ${esc(shortName(award(sec.cat)))}</span>${st.entry ? esc(st.q) + ' ' : ''}` : ''}Please add the <b>${esc(it.label.replace(/^(\w)/, c => c.toLowerCase()))}</b>.`;
  if (a.kind === 'link') return `Paste the link: <b>${esc(it.label)}</b>.<small>${esc(it.hint || '')}</small>`;
  if (a.kind === 'table') return `${esc(st.q)} Start with the list of every angel investment: I’ve put in what I found publicly. Fix anything that’s wrong, then tell me the story.`;
  if (a.kind === 'yesno') return `<span class="kk">${esc(st.title)} · ${esc(shortName(award(sec.cat)))}</span>${esc(st.q)}`;
  if (a.kind === 'person') return `Last one for this award: <b>${esc(it.label.toLowerCase())}</b>? ${esc(it.hint || '')}`;
  return esc(st.q);
}
function quick(a) {
  const q = [];
  if (a.kind === 'confirm-person' || a.kind === 'confirm-company') q.push(['yes', 'Yes, that’s right'], ['fix', 'Change something']);
  if (a.kind === 'cats') q.push(['cats-ok', 'Continue with these']);
  if (a.kind === 'review') q.push(['to-review', 'Review my application']);
  if (a.kind === 'video') q.push(['rec', 'Record a video'], ['upload', 'Upload'], ['vlink', 'Paste a link']);
  if (a.kind === 'file') q.push(['upload', 'Choose a PDF']);
  if (a.kind === 'yesno') q.push(['yn-Yes', 'Yes'], ['yn-No', 'No']);
  if (a.kind === 'table') q.push(['table-ok', 'The list is right']);
  if (a.kind === 'person') q.push(['person-ok', 'Done']);
  if ((a.kind === 'text' || a.kind === 'link' || a.kind === 'profile') && sampleFor(a.key)) q.push(['sample', 'Use a sample answer (demo)']);
  if (a.it && a.kind !== 'yesno' && a.kind !== 'table') q.push(['skip', a.optional ? 'Skip, it’s optional' : 'Skip for now']);
  return q;
}
let thinking = false, probing = null;
function ensureAsk() {
  const a = nextAsk();
  if (!a) { // section done: move on
    const nx = nextSec();
    if (nx.id !== S.sec) { S.chat.push({ who: 'ai', t: `${ic('check')}Saved <b>${esc(curTitle())}</b>. Next: ${esc(nx.cat ? shortName(award(nx.cat)) + ' · ' + nx.t : nx.t)}.`, note: true }); S.sec = nx.id; persist(); paintRail(); paintDraft(); return ensureAsk(); }
    return;
  }
  const last = [...S.chat].reverse().find(m => m.who === 'ai' && m.ask);
  if (probing) return;
  if (!last || last.ask !== a.key || last.sec !== S.sec) S.chat.push({ who: 'ai', ask: a.key, sec: S.sec, t: askText(a), kind: a.kind });
}
function paintChat() {
  const pane = $('#pane'); if (!pane) return;
  if (!S.chat.length) S.chat.push({ who: 'ai', t: `Hi ${esc((RP.val('person.name') || '').split(' ')[0])}. I’m the Repo guide. I’ll ask the questions; answer by typing, speaking or on video, in your own words. I’ll put your answers into the form as we go, and you check every word before anything is sent.`, intro: true });
  if (!thinking) ensureAsk();
  const a = nextAsk();
  const lastAi = [...S.chat].reverse().find(m => m.who === 'ai' && m.ask);
  const live = a && lastAi && lastAi.ask === a.key;
  const embed = a && live && ['file', 'video', 'table', 'yesno', 'person', 'cats'].includes(a.kind);
  const msgs = S.chat.map((m, i) => {
    if (m.who === 'me') return `<div class="msg me"><div class="b">${m.video ? `${ic('cam')}<i>Video answer · ${fmtDur(m.video)}</i><br>` : ''}${esc(m.t)}</div>${m.saved ? `<div class="saved">${ic('check')}Saved to <b>${esc(m.saved)}</b><button class="lnk" data-act="sec-form" data-sec="${m.sec}">Edit</button></div>` : ''}</div>`;
    const isLive = m === lastAi && live;
    return `<div class="msg ai ${m.note ? 'note' : ''}">${m.note ? '' : `<span class="orb sm" aria-hidden="true">${glyph('the-repo-guide', 'grand')}</span>`}<div class="b">${m.t}${isLive && embed ? `<div class="emb">${a.kind === 'cats' ? `<div class="cards sm">${[...S.cats.filter(s => !suggestions().some(x => x.slug === s)).map(award), ...suggestions()].map(x => catCard(x, true)).join('')}</div>` : itemHTML(a.key, a.it)}</div>` : ''}</div></div>`;
  }).join('');
  const q = a && live && !thinking ? quick(a) : [];
  pane.innerHTML = `<div class="chat">
    <div class="msgs" id="msgs" aria-live="polite">${msgs}${thinking ? `<div class="msg ai"><span class="orb sm busy" aria-hidden="true">${glyph('the-repo-guide', 'grand')}</span><div class="b think"><i></i><i></i><i></i><i></i>Thinking</div></div>` : ''}
      ${q.length ? `<div class="qr">${q.map(([k, t]) => `<button data-act="q" data-q="${k}">${t}</button>`).join('')}</div>` : ''}</div>
    <div class="dock">
      <form class="inbar ${voice.on ? 'listen' : ''}" id="inbar">${voice.on ? `<div class="wave" aria-hidden="true">${Array.from({ length: 28 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>` : ''}
        <textarea id="say" rows="1" placeholder="${voice.on ? 'Listening… any language' : 'Type or speak your answer'}" aria-label="Your answer"></textarea>
        <div class="ibtns"><label class="ib" title="Attach a file">${ic('clip')}<input type="file" hidden data-attach></label><button class="ib ${voice.on ? 'rec' : ''}" type="button" data-act="voice" aria-label="${voice.on ? 'Stop listening' : 'Answer by voice'}" aria-pressed="${voice.on}">${ic(voice.on ? 'stop' : 'mic')}</button><button class="ib send" type="submit" aria-label="Send">${ic('send')}</button></div>
      </form>
      <div class="modes"><button data-act="gmode" data-g="chat" aria-pressed="${!voice.on}">${ic('chat')}Chat</button><button data-act="voice" aria-pressed="${voice.on}">${ic('mic')}Voice${voice.demo ? ' (demo)' : ''}</button><button data-act="gvideo">${ic('cam')}Video answer</button><span class="sp"></span><button class="lnk show-s" data-act="draft">Your draft</button></div>
    </div></div>`;
  const ms = $('#msgs'); ms.scrollTop = ms.scrollHeight;
  const say = $('#say'); if (say && !matchMedia('(pointer: coarse)').matches) say.focus({ preventScroll: true });
  if (voice.on && voice.buf) say.value = voice.buf;
}
function aiSay(fn, delay = 650) { thinking = true; paintChat(); setTimeout(() => { thinking = false; fn && fn(); paintChat(); paintRail(); paintDraft(); }, reduce ? 50 : delay); }

/* an answer arrives (typed, spoken, or transcribed from video) */
function answer(text, opt = {}) {
  text = String(text || '').trim(); if (!text && !opt.video) return;
  const a = nextAsk(); const sec = secById(S.sec);
  if (probing) { // follow-up adds to the previous answer
    const k = probing; probing = null;
    const merged = (get(k) || '') + ' ' + text; setAns(k, merged.trim());
    S.chat.push({ who: 'me', t: text, saved: labelOf(k), sec: S.sec, video: opt.video });
    return aiSay(() => S.chat.push({ who: 'ai', t: 'That’s exactly what the jury looks for. Added.' }));
  }
  if (!a) return;
  if (a.kind === 'profile') { RP.set(a.key, text, 'You'); S.chat.push({ who: 'me', t: text, saved: RP.LABELS[a.key], sec: S.sec }); return aiSay(); }
  if (a.kind === 'text') {
    setAns(a.key, text); S.chat.push({ who: 'me', t: text, saved: labelOf(a.key), sec: S.sec, video: opt.video });
    if (words(text) < 30 && !S.probed[a.key] && !opt.sample) { S.probed[a.key] = 1; probing = a.key; return aiSay(() => S.chat.push({ who: 'ai', t: 'Thanks. Could you add one specific thing the jury can check: a number, a date, or a name?', probe: true })); }
    return aiSay();
  }
  if (a.kind === 'link') { setAns(a.key, text); S.chat.push({ who: 'me', t: text, saved: labelOf(a.key), sec: S.sec }); return aiSay(); }
  if (a.kind === 'confirm-person' || a.kind === 'confirm-company') { S.chat.push({ who: 'me', t: text }); return aiSay(() => { applyFix(a.kind, text); }); }
  if (a.kind === 'yesno') { const v = /^y|ha|haan|yes/i.test(text) ? 'Yes' : 'No'; setAns(a.key, v); S.chat.push({ who: 'me', t: text, saved: labelOf(a.key), sec: S.sec }); return aiSay(); }
  // anything else: note it on the current step
  S.chat.push({ who: 'me', t: text }); aiSay(() => S.chat.push({ who: 'ai', t: 'Noted. Use the box above to add this one, or say “skip” to come back to it later.' }));
}
function applyFix(kind, text) {
  // a light, honest demo: understands "my title is…", "we are 12 people", "founded in 2022", else asks to edit in the draft
  const m = text.match(/(\d{1,4})\s*(people|person|members)/i), y = text.match(/(19|20)\d{2}/), city = text.match(/(?:in|based in|from)\s+([A-Z][a-z]+)/);
  let did = [];
  if (kind === 'confirm-company') { if (m) { RP.set('company.team', m[1] + ' people', 'You'); did.push('team size'); } if (y) { RP.set('company.founded', y[0], 'You'); did.push('founded'); } }
  if (kind === 'confirm-person' && city) { RP.set('person.city', city[1], 'You'); did.push('city'); }
  if (/^(yes|yeah|yep|correct|right|haan|ha)\b/i.test(text) || did.length) { S.ans[kind === 'confirm-person' ? 'g.person' : 'g.company'] = 1; S.chat.push({ who: 'ai', t: did.length ? `Updated your ${did.join(' and ')}. Everything else stays as it was.` : 'Great, confirmed.', note: !did.length }); persist(); }
  else S.chat.push({ who: 'ai', t: 'Got it. Edit anything directly in your draft on the right, then tell me when it’s right.' });
}
function labelOf(k) {
  if (k.startsWith('person.') || k.startsWith('company.')) return RP.LABELS[k] || k;
  const [sl, st, id] = k.split('.'); const s = catSecs(sl).find(x => x.step.id === st); if (!s) return k;
  const it = s.step.items.find(x => x.id === id); return `${shortName(award(sl))} · ${s.t}${it && it.label ? ' · ' + it.label : ''}`;
}

/* ---------- voice: the browser's speech recognition where there is one, else a clearly-labelled demo ---------- */
const voice = { on: false, rec: null, buf: '', demo: false, timer: null };
function startVoice() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  voice.on = true; voice.buf = '';
  if (SR) {
    try {
      const r = new SR(); r.lang = 'en-IN'; r.interimResults = true; r.continuous = true;
      r.onresult = e => { voice.buf = [...e.results].map(x => x[0].transcript).join(' '); const s = $('#say'); if (s) s.value = voice.buf; };
      r.onerror = () => { stopVoice(false); demoVoice(); };
      r.start(); voice.rec = r; voice.demo = false; paintChat();
      // prototype: if nothing is heard in a few seconds (no mic, no permission), show the demo transcription
      setTimeout(() => { if (voice.on && voice.rec === r && !voice.buf) { try { r.abort(); } catch {} voice.rec = null; demoVoice(); } }, 3500);
      return;
    } catch { /* fall through to demo */ }
  }
  demoVoice();
}
function demoVoice() {
  // no microphone access here: "speak" the sample answer word by word so the flow can be shown
  voice.on = true; voice.demo = true; paintChat();
  const a = nextAsk(); const txt = (a && sampleFor(a.key)) || 'Yes, that is right.';
  const w = txt.split(' '); let i = 0;
  clearInterval(voice.timer);
  voice.timer = setInterval(() => { voice.buf = w.slice(0, ++i).join(' '); const s = $('#say'); if (s) s.value = voice.buf; if (i >= w.length) clearInterval(voice.timer); }, 70);
}
function stopVoice(send = true) {
  clearInterval(voice.timer); if (voice.rec) { try { voice.rec.stop(); } catch {} voice.rec = null; }
  const t = ($('#say') || {}).value || voice.buf; voice.on = false; voice.buf = '';
  paintChat(); if (send && t.trim()) answer(t, { sample: voice.demo });
}

/* ---------- video: record with the camera, upload, or link ---------- */
let recState = null;
function recorder(k, opts = {}) {
  modal(`<div class="rec"><div class="rh"><b>${opts.title || 'Record a video'}</b><small>${opts.sub || 'Up to 2 minutes. Look at the camera and speak as you would to one juror.'}</small></div>
    <div class="stage"><video id="rv" playsinline muted autoplay></video><div class="rmsg" id="rmsg">${ic('cam')}<span>Asking for your camera…</span></div><span class="rtime" id="rtime" hidden>0:00 / 2:00</span></div>
    <div class="rbar"><button class="go acc" id="rgo" disabled>${ic('play')}Start recording</button><span class="sp"></span><label class="go alt sm">${ic('up')}Upload instead<input type="file" hidden accept="video/*" data-video-in="${k}"></label><button class="go alt sm" data-act="vlink" data-k="${k}">${ic('link')}Link</button><button class="go alt sm" data-act="close">Cancel</button></div></div>`, () => { if (recState && recState.stream) recState.stream.getTracks().forEach(t => t.stop()); recState = null; });
  const v = $('#rv'), msg = $('#rmsg'), btn = $('#rgo'), tm = $('#rtime');
  recState = { k, opts };
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { msg.innerHTML = `${ic('alert')}<span>Recording isn’t available in this browser. Upload a video or share a link instead.</span>`; demoRecBtn(btn, k, opts); return; }
  navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: true }).then(stream => {
    if (!recState) { stream.getTracks().forEach(t => t.stop()); return; }
    recState.stream = stream; v.srcObject = stream; msg.hidden = true; btn.disabled = false;
    btn.onclick = () => {
      if (recState.mr && recState.mr.state === 'recording') { recState.mr.stop(); return; }
      const chunks = []; const mr = new MediaRecorder(stream); recState.mr = mr; const t0 = Date.now();
      mr.ondataavailable = e => e.data.size && chunks.push(e.data);
      mr.onstop = () => { clearInterval(recState.iv); const blob = new Blob(chunks, { type: mr.mimeType || 'video/webm' }); const dur = (Date.now() - t0) / 1000; gotVideo(k, { kind: 'recorded', name: 'Recorded video', size: blob.size, dur }, URL.createObjectURL(blob), opts); };
      mr.start(); btn.innerHTML = `${ic('stop')}Stop`; tm.hidden = false;
      recState.iv = setInterval(() => { const s = (Date.now() - t0) / 1000; tm.textContent = `${fmtDur(s)} / 2:00`; if (s >= 120) mr.stop(); }, 250);
    };
  }).catch(() => { msg.innerHTML = `${ic('alert')}<span>We couldn’t open your camera. Allow camera access, or upload a video or share a link instead.</span>`; demoRecBtn(btn, k, opts); });
}
function demoRecBtn(btn, k, opts) { btn.disabled = false; btn.innerHTML = `${ic('play')}Use a demo recording`; btn.onclick = () => gotVideo(k, { kind: 'recorded', name: 'Demo recording', size: 18e6, dur: 94 }, null, opts); }
function gotVideo(k, meta, url, opts = {}) {
  closeModal();
  if (url) VIDEOS[k] = url;
  if (opts.answer) { // a spoken answer on video: keep the video, transcribe into the text answer
    setAns(k + '.video', meta);
    const t = sampleFor(k) || 'This is my video answer.';
    S.chat.push({ who: 'me', t: t, video: meta.dur || 60, saved: labelOf(k), sec: S.sec }); setAns(k, t); S.probed[k] = 1;
    return aiSay(() => S.chat.push({ who: 'ai', t: 'I transcribed your video into the written answer. The jury sees both; please read the transcript once and fix anything I misheard.' }), 1100);
  }
  setAns(k, meta);
  if (S.mode === 'guided' && nextAsk() && nextAsk().key === k) { S.chat.push({ who: 'me', t: meta.kind === 'link' ? meta.url : `${meta.name}${meta.dur ? ' · ' + fmtDur(meta.dur) : ''}`, saved: labelOf(k) === k ? 'Intro video' : labelOf(k), sec: S.sec }); aiSay(() => S.chat.push({ who: 'ai', t: 'Lovely. The jury watches these first, so it sets the tone.' })); }
  else { paintPane(); paintRail(); }
}

/* ---------- files (prototype: we keep the name and size, and fake the upload) ---------- */
function gotFile(k, f) {
  if (!f) return;
  if (f.size > 10 * 1048576 && !/video/.test(f.type)) { toast('That file is over 10 MB. Try a smaller PDF.'); return; }
  setAns(k, { name: f.name, size: f.size, pct: 0 });
  repaint();
  let p = 0; const iv = setInterval(() => {
    p = Math.min(100, p + 18 + Math.random() * 20); S.ans[k].pct = Math.round(p);
    const el = $(`[data-file="${CSS.escape(k)}"]`); if (el && p < 100) { el.querySelector('b').textContent = Math.round(p) + '%'; el.querySelector('.prog i').style.width = p + '%'; }
    if (p >= 100) { clearInterval(iv); persist(); if (S.mode === 'guided' && nextAsk() === null || (S.mode === 'guided')) { const a = lastAsk(); if (a === k) { S.chat.push({ who: 'me', t: `${ic('doc')}`.replace(/<[^>]+>/g, '') + f.name, saved: labelOf(k), sec: S.sec }); return aiSay(); } } repaint(); }
  }, 260);
}
const lastAsk = () => { const m = [...S.chat].reverse().find(x => x.who === 'ai' && x.ask); return m && m.ask; };
function repaint() { if (S.stage !== 'app') return render(); paintRail(); if (S.mode === 'guided') { paintChat(); paintDraft(); } else paintPane(); }

/* ---------- modal + toast ---------- */
let onClose = null;
function modal(html, cb) { closeModal(); const m = document.createElement('div'); m.className = 'ap-modal'; m.innerHTML = `<div class="mb" role="dialog" aria-modal="true">${html}</div>`; m.onclick = e => { if (e.target === m) closeModal(); }; document.body.appendChild(m); onClose = cb; const f = m.querySelector('input:not([type=file]),button'); f && f.focus({ preventScroll: true }); }
function closeModal() { const m = $('.ap-modal'); if (m) m.remove(); const c = onClose; onClose = null; c && c(); }
function toast(t) { (window.Repo && Repo.toast) ? Repo.toast(t) : alert(t); }
function linkPrompt(k, answerMode) {
  modal(`<form class="lp" data-act="linkform" data-k="${k}"><b>Share a video link</b><small>YouTube (unlisted is fine), Google Drive, Loom or Vimeo. Up to 2 minutes.</small><input type="url" required placeholder="https://" id="lpin"><div class="cta between"><button type="button" class="go alt" data-act="close">Cancel</button><button class="go acc" type="submit">Add link</button></div></form>`);
}
function closeDrawer() { document.body.classList.remove('drawer'); }

/* =====================================================================
   EVENTS
   ===================================================================== */
A.addEventListener('submit', e => {
  const f = e.target;
  if (f.id === 'inbar') { e.preventDefault(); if (voice.on) return stopVoice(true); const t = $('#say').value; $('#say').value = ''; if (/^\s*skip\s*$/i.test(t)) return quickAct('skip'); answer(t); }
  if (f.dataset.act === 'saverow') { e.preventDefault(); const p = f.dataset.path, v = f.querySelector('input').value.trim(); if (v) RP.set(p, v, 'You'); editingPath = null; paintProfile(true); }
});
document.addEventListener('submit', e => {
  const f = e.target; if (f.dataset.act !== 'linkform') return; e.preventDefault();
  const url = $('#lpin').value.trim(); if (!/^https?:\/\//.test(url)) return; gotVideo(f.dataset.k, { kind: 'link', url }, null);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if ($('.ap-modal')) closeModal(); else closeDrawer(); }
  if (e.target.id === 'say' && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#inbar').requestSubmit(); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'say') { t.style.height = 'auto'; t.style.height = Math.min(160, t.scrollHeight) + 'px'; return; }
  if (t.dataset.consent) { S.consentDraft = S.consentDraft || {}; S.consentDraft[t.dataset.consent] = t.checked; persist(); $('[data-act="consent-ok"]').disabled = !CONSENT.filter(x => x.req).every(x => S.consentDraft[x.k]); return; }
  if (t.dataset.decl) { S.decl = S.decl || {}; S.decl[t.dataset.decl] = t.checked; persist(); const b = $('[data-act="submit"]'); if (b) b.disabled = !(S.decl.a && S.decl.b && !allMissing().length); return; }
  if (t.dataset.profile) { soon(); clearTimeout(t._r); t._r = setTimeout(() => { paintRail(); if (S.mode === 'guided') paintChat(); }, 500); return; }
  const k = t.dataset.k; if (!k) return;
  if (t.dataset.row != null) { const rows = S.ans[k] || []; rows[+t.dataset.row][t.dataset.f] = t.value; S.ans[k] = rows; soon(); }
  else if (t.dataset.f) { const p = Object.assign({}, S.ans[k]); p[t.dataset.f] = t.value; setAns(k, p); }
  else { setAns(k, t.value); const wc = $(`[data-wc="${CSS.escape(k)}"]`); if (wc) wc.textContent = words(t.value) + ' words'; }
  clearTimeout(t._r); t._r = setTimeout(() => { paintRail(); if (S.mode === 'guided' && t.closest('#draft')) paintChat(); }, 500);
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.fileIn) gotFile(t.dataset.fileIn, t.files[0]);
  if (t.dataset.videoIn && t.files[0]) { const f = t.files[0]; const url = URL.createObjectURL(f); const v = document.createElement('video'); v.preload = 'metadata'; v.onloadedmetadata = () => gotVideo(t.dataset.videoIn, { kind: 'upload', name: f.name, size: f.size, dur: isFinite(v.duration) ? v.duration : 0 }, url); v.onerror = () => gotVideo(t.dataset.videoIn, { kind: 'upload', name: f.name, size: f.size }, url); v.src = url; }
  if (t.dataset.attach && t.files[0]) { const a = nextAsk(); if (a && a.kind === 'file') gotFile(a.key, t.files[0]); else if (a && a.kind === 'video') t.files[0].type.startsWith('video') ? (t.dataset.videoIn = a.key, t.dispatchEvent(new Event('change', { bubbles: true }))) : toast('This step needs a video.'); else toast('Nothing to attach for this question. Type or say your answer.'); }
});
['dragover', 'drop'].forEach(ev => document.addEventListener(ev, e => {
  const d = e.target.closest && e.target.closest('[data-drop]'); if (!d) return; e.preventDefault();
  if (ev === 'dragover') d.classList.add('over'); else { d.classList.remove('over'); gotFile(d.dataset.drop, e.dataTransfer.files[0]); }
}));

function quickAct(q) {
  const a = nextAsk(); if (!a) return;
  if (q === 'yes') { S.ans[a.kind === 'confirm-person' ? 'g.person' : 'g.company'] = 1; S.chat.push({ who: 'me', t: 'Yes, that’s right' }); persist(); return aiSay(); }
  if (q === 'fix') { S.chat.push({ who: 'me', t: 'Change something' }); return aiSay(() => S.chat.push({ who: 'ai', t: `Tell me what to change, like “we’re 12 people now” or “I’m based in Pune”. Or edit it in ${innerWidth > 1100 ? 'your draft on the right' : 'your draft'}.` })); }
  if (q === 'cats-ok') { if (!S.cats.length) return toast('Pick at least one award first.'); S.ans['g.cats'] = 1; S.chat.push({ who: 'me', t: S.cats.map(s => shortName(award(s))).join(', '), saved: 'Award categories', sec: 'categories' }); persist(); return aiSay(); }
  if (q === 'to-review') { S.mode = 'form'; S.sec = 'review'; persist(); return renderApp(); }
  if (q === 'rec') return recorder(a.key);
  if (q === 'vlink') return linkPrompt(a.key);
  if (q === 'upload') { const i = document.createElement('input'); i.type = 'file'; i.accept = a.kind === 'video' ? 'video/*' : '.pdf,application/pdf'; i.onchange = () => a.kind === 'video' ? (i.dataset.videoIn = a.key, document.dispatchEvent(Object.assign(new Event('change'), {})), (() => { const f = i.files[0]; if (!f) return; gotVideo(a.key, { kind: 'upload', name: f.name, size: f.size }, URL.createObjectURL(f)); })()) : gotFile(a.key, i.files[0]); i.click(); return; }
  if (q.startsWith('yn-')) { setAns(a.key, q.slice(3)); S.chat.push({ who: 'me', t: q.slice(3), saved: labelOf(a.key), sec: S.sec }); return aiSay(); }
  if (q === 'table-ok') { S.ans['g.' + a.key] = 1; S.chat.push({ who: 'me', t: 'The list is right', saved: labelOf(a.key), sec: S.sec }); persist(); return aiSay(); }
  if (q === 'person-ok') { if (!filled(a.it, get(a.key))) return toast('Add a name and an email first.'); S.chat.push({ who: 'me', t: `${get(a.key).name}, ${get(a.key).role || ''}`, saved: labelOf(a.key), sec: S.sec }); return aiSay(); }
  if (q === 'sample') return answer(sampleFor(a.key), { sample: true });
  if (q === 'skip') { S.skip[a.key] = 1; if (a.optional) S.ans['g.' + a.key] = 1; S.chat.push({ who: 'me', t: a.optional ? 'Skip' : 'Skip for now' }); persist(); return aiSay(() => !a.optional && S.chat.push({ who: 'ai', t: 'No problem. It’s on your review list, so you won’t miss it.', note: true })); }
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act;
  if (b.tagName === 'A') e.preventDefault();
  switch (act) {
    case 'theme': { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; Repo.setTheme(t); b.outerHTML = themeBtn(); break; }
    case 'soon': toast('Coming soon in the prototype.'); break;
    case 'sso': Repo.signIn({ quick: true, via: b.dataset.via === 'Email' ? null : b.dataset.via, reason: 'Sign in to apply', sub: 'One Repo account for the Awards, the Summit and the platform.', then: () => { S.stage = 'profile'; persist(); render(); } }); break;
    case 'editrow': editingPath = b.dataset.path; paintProfile(true); break;
    case 'okrow': { const p = b.dataset.path; RP.confirmed(p) ? RP.unconfirm(p) : RP.confirm(p); paintProfile(!enr || enr.finished); break; }
    case 'okall': [...PROFILE_ROWS.person, ...PROFILE_ROWS.company].forEach(([p]) => RP.val(p) && RP.confirm(p)); paintProfile(true); break;
    case 'profile-ok': [...PROFILE_ROWS.person, ...PROFILE_ROWS.company].forEach(([p]) => RP.val(p) && RP.confirm(p)); enr = null; go(RP.consented('awards', 'ai') ? (S.mode ? 'app' : 'mode') : 'consent'); break;
    case 'notme': if (confirm('Sign out and start again with another account?')) { RP.reset(); RP.setApp('awards', {}); Repo.signOut(); location.reload(); } break;
    case 'back-profile': go('profile'); break;
    case 'consent-ok': RP.agree('awards', CONSENT.filter(x => S.consentDraft[x.k]).map(x => x.k)); go(S.mode ? 'app' : 'mode'); break;
    case 'see-consent': go('consent'); break;
    case 'pick-mode': S.mode = b.dataset.mode; S.sec = S.sec || 'about'; go('app'); break;
    case 'mode': if (voice.on) stopVoice(false); S.mode = b.dataset.mode; persist(); renderApp(); break;
    case 'sec': case 'sec-form': if (act === 'sec-form') S.mode = 'form'; openSec(b.dataset.sec); if (act === 'sec-form') renderApp(); break;
    case 'next': { const nx = nextSec(); if (S.sec === 'categories' && !S.cats.length) return toast('Pick at least one award.'); openSec(nx.id); break; }
    case 'drawer': document.body.classList.toggle('drawer'); break;
    case 'cat': {
      const sl = b.dataset.slug, i = S.cats.indexOf(sl);
      if (i > -1) S.cats.splice(i, 1); else if (S.cats.length >= MAX_CATS) return toast(`Up to ${MAX_CATS} awards. Remove one first.`); else S.cats.push(sl);
      persist(); paintRail(); S.mode === 'guided' ? (paintChat(), paintDraft()) : paintPane(); break;
    }
    case 'browse': S.browse = !S.browse; persist(); paintPane(); break;
    case 'sample': setAns(b.dataset.k, sampleFor(b.dataset.k)); repaint(); break;
    case 'rm': setAns(b.dataset.k, null); delete VIDEOS[b.dataset.k]; repaint(); break;
    case 'rec': recorder(b.dataset.k); break;
    case 'vlink': linkPrompt(b.dataset.k); break;
    case 'yn': setAns(b.dataset.k, b.dataset.v); if (S.mode === 'guided' && lastAsk() === b.dataset.k) { S.chat.push({ who: 'me', t: b.dataset.v, saved: labelOf(b.dataset.k), sec: S.sec }); aiSay(); } else repaint(); break;
    case 'rowadd': { const r = S.ans[b.dataset.k] || []; r.push({}); S.ans[b.dataset.k] = r; persist(); repaint(); break; }
    case 'rowrm': { const r = S.ans[b.dataset.k] || []; r.splice(+b.dataset.row, 1); S.ans[b.dataset.k] = r; persist(); repaint(); break; }
    case 'q': quickAct(b.dataset.q); break;
    case 'voice': voice.on ? stopVoice(true) : startVoice(); break;
    case 'gmode': if (voice.on) stopVoice(false); break;
    case 'gvideo': { const a = nextAsk(); if (!a) return; if (a.kind === 'video') return recorder(a.key); if (a.kind !== 'text') return toast('Video answers work for written questions. Use the box above for this one.'); recorder(a.key, { answer: true, title: 'Answer on video', sub: 'Say your answer to the camera. The guide transcribes it into the written answer and keeps the video for the jury.' }); break; }
    case 'draft': document.body.classList.toggle('show-draft'); break;
    case 'preview': juryPreview(); break;
    case 'dl': { const blob = new Blob([JSON.stringify(packet(), null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `repo-awards-${(S.ref || 'draft').toLowerCase()}.json`; a.click(); break; }
    case 'close': closeModal(); break;
    case 'submit': {
      if (allMissing().length || !(S.decl && S.decl.a && S.decl.b)) return;
      S.ref = S.ref || 'RA27-' + Math.random().toString(36).slice(2, 7).toUpperCase(); S.submittedAt = new Date().toISOString(); S.stage = 'done';
      RP.submitToJury(packet()); persist(); render(); scrollTo({ top: 0 }); break;
    }
    case 'edit-app': S.stage = 'app'; S.mode = 'form'; S.sec = 'review'; persist(); render(); break;
    case 'reset': if (confirm('Clear this demo application and your Repo profile, and start again?')) { RP.reset(); RP.setApp('awards', {}); localStorage.removeItem('repo-jury-inbox'); location.href = location.pathname + location.search; } break;
  }
});

/* re-render when someone signs in or out (also from another tab) */
if (window.Repo) Repo.on(u => { if (!u && S.stage) { /* signed out */ } render(); });
render();
})();
