/* =====================================================================
   The Repo Summit app (/summit-app/). A mobile app for invited founders,
   a focus shell: no Repo menu, no launcher. Built from the Delegate app
   screens (canvas section 07).
   Journey:  gate (not invited yet: your waitlist place, or preview)
     -> invitation (pass number)  -> share that you're going
     -> AI host: talk (voice, scripted captions) or type (two questions)
     -> "Here's what I'm hearing"  -> the app:
        Today   ask your guide, what's on now, recommended for you, your day
        People  swipe to meet (Meet / Pass), each with "why you two"
        Updates one timeline: from Repo, the room's discussions, WhatsApp / X / LinkedIn
        You     pass, agenda, meetings, venue guide, theme
   Reads the shared Repo profile (kit/profile.js): the person, company and the
   Summit application (apps.summit). Own state: apps.summitApp. Demo data.
   ===================================================================== */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const root = document.documentElement, A = $('#app');
const RP = window.RepoProfile;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const I = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', back: '<path d="M19 12H5M11 6l-6 6 6 6"/>', check: '<path d="m5 12 5 5 9-10"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', kb: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
  bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 21a2 2 0 0 0 4 0"/>', send: '<path d="M12 19V5M6 11l6-6 6 6"/>', spark: '<path d="M12 3c.5 4.5 4.5 8.5 9 9-4.5.5-8.5 4.5-9 9-.5-4.5-4.5-8.5-9-9 4.5-.5 8.5-4.5 9-9z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  today: '<path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', people: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0M16 4a3.5 3.5 0 0 1 0 7M18 20a7 7 0 0 0-2-5"/>',
  feed: '<path d="M4 5h16v11H9l-5 4z"/>', you: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', pin: '<path d="M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || ''}</svg>`;

/* ---------- the person (shared profile), with the demo founder as fallback ---------- */
const who = () => {
  const u = window.Repo && Repo.user();
  const name = RP.val('person.name') || (u && u.name) || 'Aisha Naidu';
  const company = RP.val('company.name') || 'BhashaOS';
  const title = RP.val('person.title') || 'Co-founder & CEO, ' + company;
  return { name, first: name.split(' ')[0], ini: name.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase(), company, title, city: (RP.val('person.city') || 'Bengaluru').split(',')[0], stage: RP.val('company.stage') || 'Seed' };
};
const SUM = () => RP.app('summit');
const S = RP.app('summitApp');
const save = () => RP.setApp('summitApp', S);
S.stage = S.stage || 'invite'; S.tab = S.tab || 'today'; S.met = S.met || {}; S.passed = S.passed || {}; S.idx = S.idx || 0; S.log = S.log || []; S.q = S.q || 0; S.mine = S.mine || {}; S.joined = S.joined || {};
const PASS_NO = 118;

/* ---------- demo content (Repo Summit, Bengaluru; date and venue to be confirmed) ---------- */
const DATE = 'Apr–May 2027', PLACE = 'Bengaluru';
const QS = [
  { q: 'What would make this Summit great for you?', chips: ['Meet hardware investors', 'Learn to sell to government', 'Find early customers'] },
  { q: 'What are you working on, or curious about?', chips: ['Scaling the speaker', 'Raising our Series A', 'Hiring a hardware lead'] }
];
const PEOPLE = [
  { id: 'a', ini: 'AM', c: 1, name: 'Arjun Mehta', role: 'Investor · voice AI and hardware', why: 'You want hardware investors. Arjun backed two device companies past Series A.', when: '12:00 · Lounge, table 4' },
  { id: 'b', ini: 'MR', c: 2, name: 'Meera Rao', role: 'Founder, CivicStack · govtech', why: 'Sold to four state governments. Ask about procurement cycles.', when: '15:30 · Room A foyer' },
  { id: 'c', ini: 'FI', c: 3, name: 'Farah Iqbal', role: 'Ex-ops lead · device supply chain', why: 'Took a device from 10,000 to a million units. Knows what breaks next.', when: '16:00 · Lounge' },
  { id: 'd', ini: 'RC', c: 4, name: 'Ritu Chauhan', role: 'Founder, KhetSense · agritech hardware', why: 'Also selling hardware to state programmes. Two years ahead of you on the same road.', when: '13:30 · Garden lounge' },
  { id: 'e', ini: 'NJ', c: 1, name: 'Neha Joshi', role: 'Engineer · speech recognition, 8 years', why: 'Looking to join a voice AI company. You mentioned hiring for ML.', when: '15:00 · Co-founder table' }
];
/* everyone else who's coming (demo names), shown in People · All members */
const MEMBERS = [
  ['KS', 'Kabir Sethi', 'Founder, Ledgerline · fintech', 'Seed'], ['AP', 'Ananya Pillai', 'Founder, Medibridge · health', 'Series A'], ['VR', 'Vikram Reddy', 'Founder, Gridwise · climate', 'Seed'],
  ['SK', 'Sana Khan', 'Founder, Loomly · D2C textiles', 'Pre-seed'], ['RM', 'Rohan Malhotra', 'Founder, Shipfast · logistics', 'Series B'], ['IB', 'Isha Bansal', 'Founder, Tutorly · edtech', 'Seed'],
  ['DT', 'Dev Thakur', 'Founder, Forge Robotics · deep tech', 'Series A'], ['PN', 'Priya Nair', 'Founder, Kiranaplus · retail', 'Pre-seed'], ['AG', 'Aditya Gupta', 'Founder, Stackcraft · dev tools', 'Seed'],
  ['LD', 'Lakshmi Das', 'Founder, Agrinet · agritech', 'Series A'], ['TS', 'Tanvi Shah', 'Founder, Policypal · insurtech', 'Seed'], ['YK', 'Yash Kapoor', 'Founder, Voxa · consumer AI', 'Building'],
  ['MS', 'Mohit Singh', 'Founder, Cargoline · trucking', 'Series B'], ['ZA', 'Zoya Ali', 'Founder, Brightcare · elder care', 'Pre-seed'], ['HV', 'Harsh Vora', 'Founder, Quantly · AI infra', 'Seed']
].map(([ini, name, role, stage], k) => ({ id: 'm' + k, ini, name, role, stage, c: (k % 4) + 1 }));
const AGENDA = [
  { t: '09:30', title: 'Registration and coffee', place: 'Foyer', tag: '' },
  { t: '10:30', title: 'Working session: hardware at scale', place: 'Room B', tag: 'Now', now: true },
  { t: '12:00', title: 'Intro: Arjun Mehta', place: 'Lounge, table 4', tag: 'Meeting', pid: 'a' },
  { t: '14:00', title: 'Craft workshop: selling to government', place: 'Room A', tag: '' },
  { t: '16:30', title: 'Sector room: AI for India', place: 'Room C', tag: '' },
  { t: '19:00', title: 'The Repo Awards night', place: 'Main stage', tag: 'Evening' }
];
const FORUMS = [
  { id: 'f1', room: 'Hardware', title: 'Manufacturing a device in India under \u20b92,000?', by: 'Farah Iqbal', ini: 'FI', c: 3, replies: 9, t: '5m', body: 'We got our BOM to \u20b91,640 at 10,000 units. Drivers and the battery were most of it. Where did you find savings?', gist: 'Quote for volume early, use stock parts where you can, and two suppliers in Noida keep coming up.',
    r: [['AM', 1, 'Arjun Mehta', 'Ask every supplier for a 50,000-unit quote, even at 5,000. It moves the price more than you\u2019d think.'], ['RC', 4, 'Ritu Chauhan', 'We swapped a custom enclosure for a stock one with our own faceplate. Saved \u20b9180 a unit.']] },
  { id: 'f2', room: 'Go-to-market', title: 'Would you charge for your very first pilot?', by: 'Rohan Kapoor', ini: 'RK', c: 2, replies: 14, t: '18m', body: 'Two retail chains want a pilot. One will pay \u20b920,000, the other wants it free. Which would you take?', gist: 'Most say charge something, even a little, so someone on their side owns the pilot.',
    r: [['MR', 2, 'Meera Rao', 'Charge. A free pilot has no owner on their side.'], ['SA', 3, 'Sana Ali', 'Take both, but agree a date when the free one converts.']] },
  { id: 'f3', room: 'Selling to government', title: 'How long did your first state contract take?', by: 'Meera Rao', ini: 'MR', c: 2, replies: 21, t: '40m', body: 'Ours took 14 months from first meeting to signed order. How does that compare?', gist: 'Replies range from 9 to 20 months. A district pilot first was the fastest route.',
    r: [['RC', 4, 'Ritu Chauhan', '11 months. A district pilot made the state order much easier.'], ['AM', 1, 'Arjun Mehta', 'Plan your runway for 18. Anything faster is a bonus.']] }
];
const TIMELINE = [
  { k: 'repo', icon: 'NOW', title: 'The working session on hardware at scale has started in Room B.', from: 'Repo team', t: 'now' },
  { k: 'social', net: 'WhatsApp', from: 'Farah Iqbal · Hardware founders group', t: '2m', title: 'Anyone sourcing speaker drivers for a sub-\u20b92,000 device? Happy to share our supplier list over lunch.' },
  { k: 'talk', ref: 'f1' },
  { k: 'repo', icon: 'FOOD', title: 'Lunch moves to the Garden lounge at 12:30.', from: 'Repo team', t: '12m' },
  { k: 'social', net: 'X', from: 'The Repo', t: '15m', title: '300 founders in one room today. Awards night at 19:00.' },
  { k: 'talk', ref: 'f2' },
  { k: 'social', net: 'LinkedIn', from: 'Arjun Mehta', t: '20m', title: 'Best founder room I have sat in this year. Hardware in India is having a moment.' },
  { k: 'talk', ref: 'f3' },
  { k: 'repo', icon: 'INTRO', title: 'Arjun Mehta accepted your intro for 12:00.', from: 'Your guide', t: '2h' }
];
const GUIDE = [['Wi-Fi', 'Network and password on your pass'], ['Food', 'Lunch 12:30, Garden lounge'], ['Help desk', 'At the entrance'], ['Venue', 'Shared with invited founders'], ['Awards night', '19:00, Main stage · smart casual']];
const ASKS = {
  'Who should I meet first?': 'Arjun Mehta. You said you want hardware investors, and he has backed two device companies past Series A. I\u2019ve booked 12:00 at the Lounge, table 4.',
  'Which room after lunch?': 'The craft workshop on selling to government, Room A at 14:00. Meera Rao is in it; she has sold to four states.',
  'What\u2019s happening now?': 'The working session on hardware at scale, Room B, until 11:15. Farah Iqbal is in the room.'
};
const VOICE = [
  { who: 'guide', t: 'Hi ${first}. What would make this Summit great for you?', ms: 2600 },
  { who: 'you', t: 'I want to meet hardware investors, and founders who sell to state governments.', ms: 3200, key: 'want' },
  { who: 'guide', t: 'Got it. And what are you working on right now?', ms: 2200 },
  { who: 'you', t: 'Taking our speaker from pilot to a lakh homes. And raising our Series A.', ms: 3000, key: 'matters' },
  { who: 'guide', t: 'Here\u2019s what I\u2019m hearing. Take a look.', ms: 1800, end: true }
];

/* =====================================================================
   RENDER
   ===================================================================== */
/* the admin portal (/admin/) writes the council's decision and announcements */
const LS = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const REV = () => ((LS('repo-summit-review') || {})[(RP.val('person.email') || (window.Repo && Repo.user() && Repo.user().email) || '').toLowerCase()] || {}).status || '';
const NEWS = () => (LS('repo-summit-announcements') || []).filter(n => n.to === 'Everyone invited' || (n.to === 'Seed and earlier') === (SUM().band !== 'later')).map(n => ({ k: 'repo', icon: 'NEWS', title: n.title + (n.body ? ': ' + n.body : ''), from: n.by || 'Repo team', t: ago(n.at) }));
const ago = t => { const m = Math.max(0, Math.round((Date.now() - (t || Date.now())) / 60000)); return m < 1 ? 'now' : m < 60 ? m + 'm' : m < 1440 ? Math.round(m / 60) + 'h' : Math.round(m / 1440) + 'd'; };
const invited = () => SUM().status === 'approved' || REV() === 'invited' || S.preview;
function render() {
  clearInterval(VI);
  if (!invited()) return gate();
  ({ invite, share, host, voice, ask, summary, app }[S.stage] || invite)();
  A.scrollTop = 0;
}
const go = stage => { S.stage = stage; save(); render(); };
const top = (back, title = '') => `<header class="sx-top">${back ? `<button class="sx-ib" data-go="${back}" aria-label="Back">${ic('back')}</button>` : `<span class="sx-mk"><img class="mark" src="/kit/logo/repo.svg" alt=""></span>`}<b>${esc(title)}</b><span class="sp"></span></header>`;

/* ---------- gate: not invited yet ---------- */
function gate() {
  const s = SUM(), w = who();
  const place = s.place ? Math.max(1, s.place - Object.values(s.shares || {}).reduce((a, b) => a + b, 0)) : 0;
  A.className = 'sx gate';
  A.innerHTML = `${top('', 'Summit')}<main class="pad">
    <div class="lockc">${ic('lock')}</div>
    <h1>${REV() === 'declined' ? `Not this time, <span>${esc(w.first)}.</span>` : s.status === 'sent' ? `You\u2019re on the waitlist, <span>${esc(w.first)}.</span>` : `This app opens <span>with your invite.</span>`}</h1>
    <p class="mut">${REV() === 'declined' ? 'The council couldn\u2019t offer you a seat this year. Your Repo account still opens Second Brain, the Skills library and Wisdom Circle.' : s.status === 'sent' ? `Your place is <b>#${place.toLocaleString('en-IN')}</b>. The council reads applications in batches every two weeks. When you\u2019re invited, your pass, your guide and your people appear here.` : 'The Summit is invite only. Apply for a seat; when the council invites you, your pass, your guide and the people worth meeting appear here.'}</p>
    <a class="btn pri" href="/summit/apply/">${s.status === 'sent' ? 'See my application' : 'Apply for a seat'} ${ic('arrow')}</a>
    <button class="btn ghost" data-act="preview">Preview the app (demo)</button>
  </main>`;
}

/* ---------- invitation ---------- */
function passCard(w, big) {
  /* a door code drawn from the pass number: a small 7x7 grid, the same every time */
  let h = PASS_NO * 2654435761 >>> 0; const cells = [];
  for (let k = 0; k < 49; k++) { h = (h ^ (h << 13)) >>> 0; h = (h ^ (h >>> 17)) >>> 0; h = (h ^ (h << 5)) >>> 0; const x = k % 7, y = (k / 7) | 0, corner = (x < 2 && y < 2) || (x > 4 && y < 2) || (x < 2 && y > 4); if (corner || h % 3 === 0) cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`); }
  return `<div class="pass ${big ? 'big' : ''}" role="img" aria-label="Summit pass number ${PASS_NO} for ${esc(w.name)}, founder delegate">
    <div class="ps-top"><img class="ps-mark" src="/kit/logo/repo.svg" alt=""><span class="ps-ev"><b>The Repo Summit</b><small>${DATE} · ${PLACE}</small></span><em class="ps-tag">Invite only</em></div>
    <div class="ps-mid"><span class="ps-l">Founder delegate</span><b class="ps-no"><small>\u2116</small>${PASS_NO}</b></div>
    <div class="ps-cut" aria-hidden="true"></div>
    <div class="ps-bot"><i class="ps-av">${esc(w.ini)}</i><span class="ps-who"><b>${esc(w.name)}</b><small>${esc(w.company)} · Founder</small><small class="ps-d">Date and venue to come</small></span>
      <svg class="ps-qr" viewBox="-1 -1 9 9" aria-hidden="true">${cells.join('')}</svg></div></div>`;
}
function invite() {
  const w = who();
  A.className = 'sx inv';
  A.innerHTML = `<main class="pad inv-m">
    <p class="kick">The Repo Summit · a place in the room</p>
    <h1 class="big">${esc(w.first)},<br><span>you\u2019re invited.</span></h1>
    ${passCard(w, true)}
    <div class="stack"><button class="btn pri" data-go="host">Step inside ${ic('arrow')}</button><button class="btn ghost" data-go="share">Share that you\u2019re in</button></div>
  </main>`;
}
let SHARE_TXT = "";
function share() {
  const w = who(), txt = `I\u2019ll be at The Repo Summit in ${PLACE} as a founder delegate. 300 founders, one working day. See you there?`;
  A.className = 'sx';
  A.innerHTML = `${top('invite', 'Your invitation')}<main class="pad">
    <h2>Tell people <span>you\u2019re going.</span></h2>
    <div class="post"><div class="post-c"><img class="mark inv" src="/kit/logo/repo.svg" alt=""><b>I\u2019m attending</b><span>The Repo Summit 2027</span><div class="post-p"><i>${esc(w.ini)}</i><span><b>${esc(w.name)}</b><small>Founder, ${esc(w.company)}</small></span></div><small class="post-n">\u2116 ${PASS_NO} · ${PLACE}</small></div>
      <p class="mut sm">Your LinkedIn photo and title, added for you.</p>
      <p class="post-t">${esc(txt)}</p></div>
    <div class="grid2">${[['linkedin', '<span class="li">in</span>', 'LinkedIn'], ['x', '<span class="xx">\ud835\udd4f</span>', 'X'], ['whatsapp', ic('wa'), 'WhatsApp'], ['copy', ic('copy'), 'Copy text']].map(([k, i, t]) => `<button class="btn tile ${S['sh_' + k] ? 'on' : ''}" data-share="${k}">${i}${t}${S['sh_' + k] ? ic('check') : ''}</button>`).join('')}</div>
    <button class="btn pri" data-go="host" style="margin-top:14px">Step inside ${ic('arrow')}</button>
  </main>`;
  SHARE_TXT = txt;
}

/* ---------- AI host ---------- */
function host() {
  const w = who();
  A.className = 'sx host';
  A.innerHTML = `${top('invite', 'Your invitation')}<main class="pad host-m">
    <div class="orb" aria-hidden="true"><i></i><i></i><i></i></div>
    <p class="kick">Your personal AI host</p>
    <h1 class="big">Hi ${esc(w.first)}.<br><span>I\u2019m your Summit guide.</span></h1>
    <p class="mut">I\u2019ll help you find your people and make the most of the day. Two quick questions, then I\u2019ll plan it with you.</p>
    <div class="stack"><button class="btn pri" data-go="voice">${ic('mic')}Talk it through</button><button class="btn ghost" data-go="ask">${ic('kb')}Type instead</button></div>
    <p class="mut xs">${ic('lock')} I only use what you tell me here and your Summit application.</p>
  </main>`;
}

/* voice: scripted captions with a live waveform */
let VI = null;
function voice() {
  const w = who(); let i = 0, f = 0;
  A.className = 'sx voice';
  A.innerHTML = `${top('host', 'Your guide')}<main class="pad v-m">
    <p class="live"><span></span>LIVE · <b id="vt">0:00</b></p>
    <div class="wave" id="wave" aria-hidden="true">${Array.from({ length: 28 }, () => '<i></i>').join('')}</div>
    <p class="cap g" id="cg"></p><p class="cap y" id="cy"></p>
    <div class="v-end" id="vend" hidden><button class="btn pri" data-go="summary">See what I heard ${ic('arrow')}</button></div>
    <div class="v-bar"><button class="btn ghost sm" data-go="ask">${ic('kb')}Type</button><button class="btn end sm" data-go="summary">End</button></div>
  </main>`;
  const bars = $$('#wave i'), cg = $('#cg'), cy = $('#cy'), vt = $('#vt'); let secs = 0, tick = 0;
  const say = () => {
    const st = VOICE[i], txt = st.t.replace('${first}', w.first), n = Math.ceil(txt.length * Math.min(1, f));
    if (st.who === 'guide') { cg.innerHTML = `<small>Guide</small>${esc(txt.slice(0, n))}`; cy.innerHTML = ''; } else cy.innerHTML = `<small>You</small>${esc(txt.slice(0, n))}`;
  };
  VI = setInterval(() => {
    const st = VOICE[i]; tick++; if (tick % 11 === 0) { secs++; vt.textContent = `0:${String(secs).padStart(2, '0')}`; }
    bars.forEach(b => b.style.transform = `scaleY(${(0.15 + Math.random() * (st.who === 'you' ? 1 : .8)).toFixed(2)})`);
    f += 90 / st.ms; say();
    if (f >= 1) { if (st.key) S[st.key] = st.t; if (st.end) { clearInterval(VI); $('#vend').hidden = false; bars.forEach(b => b.style.transform = 'scaleY(.15)'); save(); return; } i++; f = 0; }
  }, reduce ? 30 : 90);
}

/* type: two questions */
function ask() {
  const done = S.q >= QS.length;
  A.className = 'sx ask';
  A.innerHTML = `${top('host', 'Your guide')}<main class="chat" id="chat">
    <p class="mut xs c">Your Summit guide · ${Math.min(S.q + 1, QS.length)} of ${QS.length}</p>
    ${S.log.map(m => `<div class="m g">${esc(m.q)}</div><div class="m y">${esc(m.a)}</div>`).join('')}
    ${done ? '' : `<div class="m g">${esc(QS[S.q].q)}</div>`}
    ${S.thinking ? '<div class="m g think"><i></i><i></i><i></i></div>' : ''}
  </main>
  ${done ? `<div class="composer"><button class="btn pri" data-go="summary">That\u2019s enough, show my plan ${ic('arrow')}</button></div>` : `<div class="composer">
    <div class="chp">${QS[S.q].chips.map(c => `<button data-chip>${esc(c)}</button>`).join('')}</div>
    <form class="inbar" data-form="ask"><input id="ain" placeholder="Your answer" aria-label="Your answer" autocomplete="off"><button class="sx-ib send" aria-label="Send">${ic('send')}</button></form>
    <button class="lnk" data-go="voice">${ic('mic')}Speak instead</button></div>`}`;
  const c = $('#chat'); c.scrollTop = c.scrollHeight;
}
function answer(a) {
  a = (a || '').trim(); if (!a || S.thinking) return;
  S.log.push({ q: QS[S.q].q, a }); if (S.q === 0) S.want = a; else S.matters = a;
  S.thinking = true; render();
  setTimeout(() => { S.thinking = false; S.q++; save(); if (S.q >= QS.length) go('summary'); else render(); }, reduce ? 100 : 1000);
}

/* summary */
function summary() {
  const w = who(), ap = SUM().a || {};
  A.className = 'sx';
  A.innerHTML = `${top('host', 'Your guide')}<main class="pad">
    <p class="kick">Your Summit guide</p>
    <h1 class="big sm">Here\u2019s what <span>I\u2019m hearing.</span></h1>
    <div class="cd hear"><small>What you want from the Summit</small><p>${esc(S.want || ap.success || 'Meet hardware investors, and founders who sell to state governments.')}</p></div>
    <div class="cd hear"><small>What you\u2019re working on</small><p>${esc(S.matters || ap.stuck || 'Scaling the ' + w.company + ' speaker.')}</p></div>
    <div class="cd hear"><small>From your Summit application</small><div class="tags"><span>${esc(w.company)}</span><span>${esc(w.stage)}</span><span>${esc(w.city)}</span>${(ap.get || []).slice(0, 2).map(g => `<span>${esc(g)}</span>`).join('')}</div></div>
    <div class="stack"><button class="btn pri" data-act="mine">Yes, make it mine ${ic('arrow')}</button><button class="btn ghost" data-act="more">Tell you a little more</button></div>
  </main>`;
}

/* ---------- the app ---------- */
const TABS = [['today', 'Today'], ['people', 'People'], ['feed', 'Updates'], ['you', 'You']];
function app() {
  const w = who(), unread = S.seen ? 0 : 3;
  A.className = 'sx inapp';
  A.innerHTML = `<header class="sx-top"><span class="sx-mk"><img class="mark" src="/kit/logo/repo.svg" alt=""></span><b>Summit</b><span class="sp"></span>
      <button class="sx-ib bell" data-tab="feed" aria-label="Updates${unread ? `, ${unread} new` : ''}">${ic('bell')}${unread ? `<em>${unread}</em>` : ''}</button><button class="av" data-tab="you" aria-label="You">${esc(w.ini)}</button></header>
    <main class="tabm">${({ today, people, feed, you }[S.tab] || today)(w)}</main>
    <nav class="tabs" aria-label="Summit app">${TABS.map(([k, t]) => `<button data-tab="${k}" class="${S.tab === k ? 'on' : ''}" ${S.tab === k ? 'aria-current="page"' : ''}>${ic(k)}<span>${t}</span>${k === 'feed' && unread ? '<em></em>' : ''}</button>`).join('')}</nav>`;
  if (S.tab === 'people') bindSwipe();
}
function today(w) {
  const recs = [
    { b: 'Meeting', t: 'Arjun Mehta at 12:00', why: 'Hardware investor. Booked from what you told me.', cta: 'See why', tab: 'people' },
    { b: 'Room', t: 'Craft workshop: selling to government', why: '14:00, Room A. Meera Rao is in it.', cta: S.joined.gov ? 'Added' : 'Add to my day', act: 'join-gov' },
    { b: 'Discussion', t: 'Manufacturing a device under \u20b92,000?', why: '9 replies. Farah Iqbal is here until 17:00.', cta: 'Open', thread: 'f1' }
  ];
  return `<section class="pad">
    <h1 class="hi">Morning, ${esc(w.first)}.</h1>
    <div class="askg ${S.answer ? 'open' : ''}"><div class="askg-h">${ic('spark')}<b>Ask your guide</b></div>
      ${S.answer ? `<p class="ans">${esc(S.answer)}</p><button class="lnk" data-act="ask-done">Done</button>` : `<div class="chp">${Object.keys(ASKS).map(k => `<button data-ask>${esc(k)}</button>`).join('')}</div>`}
    </div>
    <div class="nowc"><small>${ic('clock')}10:30 · Now</small><b>Working session: hardware at scale</b><span>Room B · ends 11:15</span></div>
    <div class="cd wa"><span class="wai">${ic('wa')}</span><div><b>Summit WhatsApp group</b><span>${S.wa ? 'You\u2019re in. 212 founders.' : '212 founders are in it today.'}</span></div><button class="btn sm ${S.wa ? 'ghost' : 'pri'}" data-act="wa">${S.wa ? 'Open' : 'Join'}</button></div>
    <h3 class="lbl">Recommended for you</h3>
    ${recs.map(r => `<div class="cd rec"><small>${esc(r.b)}</small><b>${esc(r.t)}</b><span>${esc(r.why)}</span><button class="lnk" ${r.tab ? `data-tab="${r.tab}"` : r.thread ? `data-thread="${r.thread}"` : `data-act="${r.act}"`}>${esc(r.cta)} ${ic('arrow')}</button></div>`).join('')}
    <h3 class="lbl">Your day</h3>${agendaList()}
  </section>`;
}
const agendaList = () => `<ol class="agenda">${AGENDA.filter(d => !d.pid || S.met[d.pid]).map(d => (d.t === '14:00' && S.joined.gov ? { ...d, tag: 'Added' } : d)).map(d => `<li class="${d.now ? 'cur' : ''}"><time>${d.t}</time><div><b>${esc(d.title)}</b><span>${esc(d.place)}</span></div>${d.tag ? `<em>${esc(d.tag)}</em>` : ''}</li>`).join('')}</ol>`;
function people() {
  const left = PEOPLE.filter(p => !S.met[p.id] && !S.passed[p.id]), p = left[0], met = [...PEOPLE, ...MEMBERS].filter(x => S.met[x.id]), n = met.length;
  const all = [...PEOPLE.map(x => ({ ...x, stage: '' })), ...MEMBERS];
  const pv = S.pv || (p ? 'suggest' : n ? 'meeting' : 'all');
  const tabs = `<div class="seg ppl-seg" role="tablist" aria-label="People">${[['suggest', `Suggested${left.length ? ` · ${left.length}` : ''}`], ['meeting', `Meeting · ${n}`], ['all', `All members · ${all.length}`]].map(([k, t]) => `<button role="tab" aria-selected="${pv === k}" data-pv="${k}">${t}</button>`).join('')}</div>`;
  const row = x => { const on = S.met[x.id], sug = PEOPLE.some(y => y.id === x.id);
    return `<li class="pr"><i class="pav c${x.c}">${esc(x.ini)}</i><span class="pr-t"><b>${esc(x.name)}</b><small>${esc(x.role)}${x.stage ? ` · ${esc(x.stage)}` : ''}</small>${on && x.when ? `<em>${ic('clock')}${esc(x.when)}</em>` : ''}</span>
      ${on ? `<span class="pr-s">${ic('check')}Meeting</span>` : `<button class="btn sm pr-b" data-meet="${x.id}">${sug ? 'Meet' : 'Say hello'}</button>`}</li>`; };
  let body;
  if (pv === 'suggest' && p) body = `<div class="deck">
      ${left[1] ? `<div class="pc behind"></div>` : ''}
      <article class="pc" id="pc" data-id="${p.id}"><span class="stamp meet">MEET</span><span class="stamp pass">PASS</span>
        <i class="pav c${p.c}">${esc(p.ini)}</i><b>${esc(p.name)}</b><span class="role">${esc(p.role)}</span>
        <div class="why"><small>Why you two</small><p>${esc(p.why)}</p></div>
        <span class="cnt">${PEOPLE.length - left.length + 1} of ${PEOPLE.length} · swipe</span></article></div>
      <div class="sw"><button class="swb pass" data-act="pass" aria-label="Pass on ${esc(p.name)}">${ic('x')}</button><button class="swb meet" data-act="meet" aria-label="Meet ${esc(p.name)}">${ic('heart')}</button></div>`;
  else if (pv === 'suggest') body = `<p class="ppl-note">You\u2019ve seen everyone your guide picked for you. ${n ? `You\u2019re meeting ${n}.` : ''} Here\u2019s everyone who\u2019s coming.</p><ul class="plist">${all.map(row).join('')}</ul><button class="lnk" data-act="ppl-reset">Start the suggestions again (demo)</button>`;
  else if (pv === 'meeting') body = n ? `<ul class="plist">${met.map(row).join('')}</ul><p class="ppl-note">Your guide sets the time and the table. You\u2019ll get a nudge 10 minutes before.</p>`
    : `<div class="cd emp"><b>No meetings yet.</b><span>Swipe right on someone in Suggested, or say hello from All members.</span><button class="btn pri sm" data-pv="${p ? 'suggest' : 'all'}">${p ? 'See suggestions' : 'See all members'}</button></div>`;
  else body = `<ul class="plist">${all.map(row).join('')}</ul>`;
  return `<section class="pad ppl">
    <div class="ppl-h"><h1 class="hi">${pv === 'all' ? 'Who\u2019s coming.' : pv === 'meeting' ? 'Who you\u2019re meeting.' : 'Worth meeting.'}</h1></div>
    ${tabs}${body}
  </section>`;
}
function swipe(dir) {
  const el = $('#pc'); if (!el) return; const id = el.dataset.id;
  const doit = () => { if (dir > 0) { S.met[id] = true; toast(`Intro requested. Your guide will find a time with ${PEOPLE.find(p => p.id === id).name.split(' ')[0]}.`); } else S.passed[id] = true; save(); app(); };
  if (reduce) return doit();
  el.style.transition = 'transform .3s ease, opacity .3s'; el.style.transform = `translateX(${dir * 420}px) rotate(${dir * 18}deg)`; el.style.opacity = '0'; setTimeout(doit, 260);
}
function bindSwipe() {
  const el = $('#pc'); if (!el) return; let x0 = null, dx = 0;
  el.addEventListener('pointerdown', e => { x0 = e.clientX; el.setPointerCapture(e.pointerId); el.style.transition = 'none'; });
  el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; el.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; el.classList.toggle('m', dx > 40); el.classList.toggle('p', dx < -40); });
  const up = () => { if (x0 == null) return; x0 = null; if (Math.abs(dx) > 90) swipe(Math.sign(dx)); else { el.style.transition = 'transform .25s'; el.style.transform = ''; el.classList.remove('m', 'p'); } dx = 0; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}
function feed() {
  if (S.thread) return thread(FORUMS.find(f => f.id === S.thread));
  const ut = S.utab || 'all';
  const items = NEWS().concat(TIMELINE).filter(it => ut === 'all' || (ut === 'repo' && it.k === 'repo') || (ut === 'talk' && it.k === 'talk') || (ut === 'social' && it.k === 'social'));
  return `<section class="pad">
    <h1 class="hi">Updates.</h1>
    <div class="seg" role="tablist">${[['all', 'All'], ['repo', 'From Repo'], ['talk', 'Discussions'], ['social', 'Social']].map(([k, t]) => `<button role="tab" aria-selected="${ut === k}" data-utab="${k}">${t}</button>`).join('')}</div>
    <div class="tl">${items.map(it => {
      if (it.k === 'talk') { const f = FORUMS.find(x => x.id === it.ref); return `<button class="cd tlk" data-thread="${f.id}"><small>${esc(f.room)} · ${f.t}</small><b>${esc(f.title)}</b><span>${esc(f.by)} · ${f.replies + (S.mine[f.id] || []).length} replies</span></button>`; }
      if (it.k === 'social') return `<div class="cd soc"><small><em>${esc(it.net)}</em>${esc(it.from)} · ${it.t}</small><p>${esc(it.title)}</p></div>`;
      return `<div class="cd rp"><span class="ri">${esc(it.icon)}</span><div><p>${esc(it.title)}</p><small>${esc(it.from)} · ${it.t}</small></div></div>`;
    }).join('')}</div>
    <button class="btn ghost" data-act="topic">${ic('plus')}Start a topic</button>
  </section>`;
}
function thread(f) {
  const mine = S.mine[f.id] || [], w = who();
  return `<section class="pad th">
    <button class="lnk" data-act="unthread">${ic('back')}Updates</button>
    <small class="mut xs">${esc(f.room)} · ${f.replies + mine.length} replies</small>
    <h1 class="hi sm">${esc(f.title)}</h1>
    <div class="post2"><i class="pav c${f.c}">${f.ini}</i><div><b>${esc(f.by)}</b><p>${esc(f.body)}</p></div></div>
    <div class="cd gist"><small>${ic('spark')}The gist so far</small><p>${esc(f.gist)}</p></div>
    ${f.r.map(([ini, c, n, t]) => `<div class="post2"><i class="pav c${c}">${ini}</i><div><b>${esc(n)}</b><p>${esc(t)}</p></div></div>`).join('')}
    ${mine.map(t => `<div class="post2 me"><i class="pav">${esc(w.ini)}</i><div><b>${esc(w.name)}</b><p>${esc(t)}</p></div></div>`).join('')}
    <form class="inbar" data-form="reply"><input id="rin" placeholder="Add a reply" aria-label="Add a reply" autocomplete="off"><button class="sx-ib send" aria-label="Send">${ic('send')}</button></form>
  </section>`;
}
function you(w) {
  const yt = S.ytab || 'agenda', met = [...PEOPLE, ...MEMBERS].filter(p => S.met[p.id]);
  return `<section class="pad">
    ${passCard(w)}
    <div class="stats"><span><b>${met.length}</b>meetings</span><span><b>${AGENDA.length}</b>sessions</span><span><b>${Object.keys(S.mine).length}</b>discussions</span></div>
    <div class="seg" role="tablist">${[['agenda', 'Agenda'], ['meetings', 'Meetings'], ['guide', 'Venue']].map(([k, t]) => `<button role="tab" aria-selected="${yt === k}" data-ytab="${k}">${t}</button>`).join('')}</div>
    ${yt === 'agenda' ? agendaList() : yt === 'meetings' ? (met.length ? `<div class="mlist">${met.map(p => `<div class="cd mt"><i class="pav c${p.c}">${p.ini}</i><div><b>${esc(p.name)}</b><span>${esc(p.when || 'Your guide is finding a time')}</span></div><em>${p.when ? 'Confirmed' : 'Requested'}</em></div>`).join('')}</div>` : `<div class="cd emp"><b>No meetings yet.</b><span>Swipe right on someone in People.</span><button class="btn pri sm" data-tab="people">Find people</button></div>`)
    : `<dl class="guide">${GUIDE.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`}
    <div class="setr"><span>Appearance</span><button class="btn ghost sm" data-act="theme">${ic(root.dataset.theme === 'dark' ? 'sun' : 'moon')}${root.dataset.theme === 'dark' ? 'Light' : 'Dark'}</button></div>
    <a class="lnk" href="/summit/">About the Summit ${ic('arrow')}</a>
  </section>`;
}

/* ---------- toast ---------- */
let tt; function toast(m) { let t = $('.sx-toast'); if (!t) { t = document.createElement('div'); t.className = 'sx-toast'; t.setAttribute('role', 'status'); A.parentElement.appendChild(t); } t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3000); }

/* ---------- events ---------- */
A.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { go(g.dataset.go); return; }
  const pvb = e.target.closest('[data-pv]'); if (pvb) { S.pv = pvb.dataset.pv; save(); app(); return; }
  const mb = e.target.closest('[data-meet]'); if (mb) { const x = PEOPLE.find(y => y.id === mb.dataset.meet) || MEMBERS.find(y => y.id === mb.dataset.meet); S.met[x.id] = true; save(); app(); toast(`Intro requested. Your guide will find a time with ${x.name.split(' ')[0]}.`); return; }
  const tb = e.target.closest('[data-tab]'); if (tb) { S.tab = tb.dataset.tab; S.thread = ''; S.answer = ''; if (tb.dataset.ytab) S.ytab = tb.dataset.ytab; if (S.tab === 'feed') S.seen = true; save(); app(); A.scrollTop = 0; return; }
  const ut = e.target.closest('[data-utab]'); if (ut) { S.utab = ut.dataset.utab; save(); app(); return; }
  const yt = e.target.closest('[data-ytab]'); if (yt) { S.ytab = yt.dataset.ytab; save(); app(); return; }
  const th = e.target.closest('[data-thread]'); if (th) { S.tab = 'feed'; S.thread = th.dataset.thread; S.seen = true; save(); app(); A.scrollTop = 0; return; }
  const ch = e.target.closest('[data-chip]'); if (ch) { answer(ch.textContent); return; }
  const ak = e.target.closest('[data-ask]'); if (ak) { S.answer = ASKS[ak.textContent]; app(); return; }
  const sh = e.target.closest('[data-share]'); if (sh) {
    const k = sh.dataset.share, txt = SHARE_TXT, url = location.origin + '/summit/';
    const open = { linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, x: `https://x.com/intent/post?text=${encodeURIComponent(txt)}&url=${encodeURIComponent(url)}`, whatsapp: `https://wa.me/?text=${encodeURIComponent(txt + ' ' + url)}` }[k];
    if (open) window.open(open, '_blank', 'noopener'); else { navigator.clipboard && navigator.clipboard.writeText(txt).catch(() => {}); toast('Copied.'); }
    S['sh_' + k] = true; save(); share(); return;
  }
  const b = e.target.closest('[data-act]'); if (!b) return;
  switch (b.dataset.act) {
    case 'preview': S.preview = true; save(); render(); break;
    case 'mine': S.stage = 'app'; S.tab = 'today'; save(); render(); toast('Your day is ready.'); break;
    case 'more': S.q = 0; S.log = []; save(); go('ask'); break;
    case 'ask-done': S.answer = ''; app(); break;
    case 'wa': if (S.wa) toast('Opens the WhatsApp group (demo).'); S.wa = true; save(); app(); break;
    case 'join-gov': S.joined.gov = true; save(); app(); toast('Added to your day: 14:00, Room A.'); break;
    case 'meet': swipe(1); break;
    case 'pass': swipe(-1); break;
    case 'ppl-reset': S.met = {}; S.passed = {}; S.pv = 'suggest'; save(); app(); break;
    case 'unthread': S.thread = ''; save(); app(); break;
    case 'topic': toast('Starting a topic opens here at the Summit (demo).'); break;
    case 'theme': { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; root.dataset.theme = t; localStorage.setItem('repo-theme', t); app(); break; }
  }
});
A.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.dataset.form === 'ask') answer($('#ain').value);
  if (e.target.dataset.form === 'reply') { const v = $('#rin').value.trim(); if (!v) return; (S.mine[S.thread] = S.mine[S.thread] || []).push(v); save(); app(); }
});
addEventListener('keydown', e => { if (S.stage === 'app' && S.tab === 'people' && !e.target.closest('input')) { if (e.key === 'ArrowRight') swipe(1); if (e.key === 'ArrowLeft') swipe(-1); } });
const rs = document.querySelector('[data-reset]'); if (rs) rs.onclick = () => { RP.get().apps.summitApp = {}; RP.setApp('summitApp', { stage: 'invite', tab: 'today', met: {}, passed: {}, idx: 0, log: [], q: 0, mine: {}, joined: {}, preview: S.preview }); location.reload(); };
render();
})();
