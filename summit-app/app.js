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
Object.assign(I, {
  calp: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/>', down: '<path d="M12 4v12M6 11l6 6 6-6M5 20h14"/>',
  bm: '<path d="M6 3h12v18l-6-4-6 4z"/>', bmf: '<path d="M6 3h12v18l-6-4-6 4z" fill="currentColor"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 12h8"/>',
  agenda: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 14h4M7 17h7"/>', meet: '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2 20a6 6 0 0 1 12 0M10 20a6 6 0 0 1 12 0"/>'
});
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
const TABS = [['today', 'Home'], ['agenda', 'Agenda'], ['meet', 'Meetings'], ['people', 'People'], ['you', 'You']];
function app() {
  const w = who(), unread = S.seen ? 0 : 3;
  A.className = 'sx inapp';
  A.innerHTML = `<header class="sx-top"><span class="sx-mk"><img class="mark" src="/kit/logo/repo.svg" alt=""></span><b>Summit</b><span class="sp"></span>
      <button class="sx-ib" data-act="scan" aria-label="Scan to connect">${ic('scan')}</button><button class="sx-ib bell" data-tab="feed" aria-label="Updates${unread ? `, ${unread} new` : ''}">${ic('bell')}${unread ? `<em>${unread}</em>` : ''}</button><button class="av" data-tab="you" aria-label="You">${esc(w.ini)}</button></header>
    <main class="tabm">${({ today, agenda, meet, people, feed, you, ai: aiPage }[S.tab] || today)(w)}</main>
    <nav class="tabs" aria-label="Summit app">${TABS.map(([k, t]) => `<button data-tab="${k}" class="${S.tab === k ? 'on' : ''}" ${S.tab === k ? 'aria-current="page"' : ''}>${ic(k)}<span>${t}</span>${k === 'meet' && meetings().some(m => m.state === 'requested') ? '<em></em>' : ''}</button>`).join('')}</nav>`;
  if (S.tab === 'people') bindSwipe();
  const gw = $('#gw'); if (gw && !gw.dataset.set) { gw.scrollLeft = Math.max(0, (NOW - T0) * PX - 60); gw.dataset.set = 1; }
}
/* ---------- programme, calendar and contacts (one-day Summit; demo date for calendar files) ---------- */
const NOW = 10 * 60 + 40;                       // the demo "now": 10:40
const DEMO_DAY = [2027, 4, 24];                 // calendar entries use this demo date until the real one is confirmed
const ROOMS = ['Main stage', 'Room A', 'Room B', 'Room C', 'Lounge'];
const TOPICS = ['AI', 'Hardware', 'Government', 'Fundraising', 'Hiring', 'Bharat'];
const SESSIONS = [
  { id: 's1', room: 'Main stage', s: '09:30', e: '10:15', title: 'Opening: why this room', who: 'The Repo founders', tags: ['Bharat'], d: 'Why 300 founders, one day, and what we hope you leave with.' },
  { id: 's2', room: 'Room B', s: '10:30', e: '11:15', title: 'Working session: hardware at scale', who: 'Farah Iqbal · Ritu Chauhan', tags: ['Hardware'], d: 'From 10,000 units to a million: suppliers, quality, cash.' },
  { id: 's3', room: 'Room A', s: '10:45', e: '11:45', title: 'Fundraising clinic: your Series A story', who: 'Arjun Mehta · Kabir Sethi', tags: ['Fundraising'], d: 'Bring your one-page story. Investors mark it up live.' },
  { id: 's4', room: 'Main stage', s: '11:30', e: '12:15', title: 'Fireside: from first cheque to IPO', who: 'A founder who has done it (to be announced)', tags: ['Fundraising'], d: 'The decisions that mattered, in the order they came.' },
  { id: 's5', room: 'Room C', s: '11:00', e: '11:45', title: 'Voice and vernacular AI', who: 'Neha Joshi · Yash Kapoor', tags: ['AI', 'Bharat'], d: 'What works in 14 languages, and what still breaks.' },
  { id: 's6', room: 'Lounge', s: '12:30', e: '13:30', title: 'Lunch', who: 'Garden lounge', tags: [], d: 'Long tables, mixed by sector.' },
  { id: 's7', room: 'Room C', s: '13:00', e: '13:45', title: 'AI agents in production', who: 'Harsh Vora · Aditya Gupta', tags: ['AI'], d: 'Evals, guardrails and the bill at the end of the month.' },
  { id: 's8', room: 'Room A', s: '14:00', e: '15:00', title: 'Craft workshop: selling to government', who: 'Meera Rao', tags: ['Government'], d: 'District pilot first, the paperwork nobody tells you about, and how long it really takes.' },
  { id: 's9', room: 'Room B', s: '15:00', e: '16:00', title: 'Hiring your first managers', who: 'Rohan Malhotra · Ananya Pillai', tags: ['Hiring'], d: 'When to promote, when to hire in, and how to help without taking over.' },
  { id: 's10', room: 'Main stage', s: '16:30', e: '17:15', title: 'Panel: building for Bharat', who: 'Lakshmi Das · Priya Nair · Vikram Reddy', tags: ['Bharat'], d: 'Customers who will never type, and the companies built for them.' },
  { id: 's11', room: 'Room C', s: '16:30', e: '17:30', title: 'Sector room: AI for India', who: 'Hosted by Repo', tags: ['AI'], d: 'Small room, one table, everyone talks.' },
  { id: 's12', room: 'Main stage', s: '19:00', e: '21:00', title: 'The Repo Awards night', who: 'Smart casual', tags: [], d: 'The winners, and dinner.' }
];
const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const hhmm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const SES = id => SESSIONS.find(x => x.id === id);
const MEET_INFO = { a: { s: '12:00', table: 'Lounge, table 4', fit: 'High', co: { what: 'Partner, Kiln Ventures. Seed to Series A in devices and voice.', nums: [['Fund', '\u20b9600 crore'], ['Cheque', '\u20b98\u201320 crore'], ['Devices backed', '2 past Series A']], team: ['Arjun Mehta, Partner', 'Diya Sen, Principal'] } },
  b: { s: '15:30', table: 'Room A foyer', fit: 'High', co: { what: 'CivicStack: software for state welfare schemes.', nums: [['ARR', '\u20b911 crore'], ['States', '4'], ['Team', '58']], team: ['Meera Rao, Founder', 'Ishaan Roy, CTO'] } },
  c: { s: '16:00', table: 'Lounge', fit: 'Medium', co: { what: 'Ran operations for a consumer device maker.', nums: [['Units shipped', '1.2 million'], ['Suppliers managed', '40+']], team: ['Farah Iqbal'] } },
  d: { s: '13:30', table: 'Garden lounge', fit: 'High', co: { what: 'KhetSense: soil sensors sold through state programmes.', nums: [['Revenue', '\u20b94 crore'], ['States', '3'], ['Raised', '\u20b912 crore']], team: ['Ritu Chauhan, Founder', 'Om Prakash, COO'] } },
  e: { s: '15:00', table: 'Co-founder table', fit: 'Medium', co: { what: 'Speech recognition engineer, 8 years. Exploring her next role.', nums: [['Experience', '8 years'], ['Languages', 'Hindi, Kannada, Tamil']], team: ['Neha Joshi'] } } };
S.bm = S.bm || { s2: 1, s8: S.joined.gov ? 1 : 0, s11: 1, s12: 1 };
/* meetings Repo curates for each founder: on their list from the start */
const CURATED = ['a', 'd', 'b'];
if (!S.curInit) { S.curInit = 1; CURATED.forEach(id => { S.met[id] = true; }); }
S.acc = S.acc || {};
S.mdone = S.mdone || {}; S.contacts = S.contacts || []; S.ai = S.ai || { on: {}, perms: { agenda: 'on', people: 'on', meet: 'ask', bm: 'on', cal: 'on', sum: 'on' }, log: [] };
const PERSON = id => PEOPLE.find(y => y.id === id) || MEMBERS.find(y => y.id === id);
/* every meeting the founder has, with its state */
function meetings() {
  return [...PEOPLE, ...MEMBERS].filter(p => S.met[p.id]).map(p => { const i = MEET_INFO[p.id] || {}; return { p, s: i.s, table: i.table, fit: i.fit, co: i.co, cur: CURATED.includes(p.id), state: S.mdone[p.id] ? 'done' : i.s && (CURATED.includes(p.id) || S.acc[p.id]) ? 'confirmed' : 'requested' }; });
}
/* my day: bookmarked sessions plus confirmed meetings, in time order */
function myDay() {
  const ses = SESSIONS.filter(x => S.bm[x.id]).map(x => ({ k: 'ses', id: x.id, s: x.s, e: x.e, title: x.title, place: x.room, sub: x.who }));
  const mt = meetings().filter(m => m.state === 'confirmed').map(m => ({ k: 'meet', id: m.p.id, s: m.s, e: hhmm(mins(m.s) + 25), title: 'Meeting: ' + m.p.name, place: m.table, sub: m.p.role }));
  return [...ses, ...mt].sort((a, b) => mins(a.s) - mins(b.s));
}
/* calendar: a Google Calendar link and an .ics file, both real; the date is a demo until confirmed */
const utc = t => { const [y, mo, d] = DEMO_DAY, m = mins(t) - 330, dt = new Date(Date.UTC(y, mo - 1, d, 0, m)); return dt.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
const gcal = it => `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(it.title + ' · The Repo Summit')}&dates=${utc(it.s)}/${utc(it.e)}&location=${encodeURIComponent(it.place + ', Bengaluru')}&details=${encodeURIComponent((it.sub || '') + '\nThe Repo Summit 2027. Demo date: the real date is still to be confirmed.')}`;
function icsFile(items, name) {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//The Repo//Summit app//EN', 'CALSCALE:GREGORIAN'];
  items.forEach((it, k) => lines.push('BEGIN:VEVENT', `UID:${it.k}-${it.id}-${k}@summit.therepo`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`, `DTSTART:${utc(it.s)}`, `DTEND:${utc(it.e)}`, `SUMMARY:${(it.title + ' · The Repo Summit').replace(/[,;]/g, '\\$&')}`, `LOCATION:${(it.place + ', Bengaluru').replace(/[,;]/g, '\\$&')}`, `DESCRIPTION:${((it.sub || '') + ' — Demo date until the Summit date is confirmed.').replace(/[,;]/g, '\\$&')}`, 'END:VEVENT'));
  lines.push('END:VCALENDAR');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
}
const itemOf = (k, id) => k === 'ses' ? (x => ({ k, id, s: x.s, e: x.e, title: x.title, place: x.room, sub: x.who }))(SES(id)) : (m => ({ k, id, s: m.s, e: hhmm(mins(m.s) + 25), title: 'Meeting: ' + m.p.name, place: m.table, sub: m.p.role }))(meetings().find(m => m.p.id === id));
const calBtn = (k, id, cls = '') => `<button class="sx-ib cal ${cls}" data-cal="${k}:${id}" aria-label="Add to calendar">${ic('calp')}</button>`;

/* ---------- sheets (bottom sheets inside the phone) ---------- */
function sheet(html, cls = '') {
  closeSheet(); const d = document.createElement('div'); d.className = 'sh-scrim'; d.innerHTML = `<div class="sh ${cls}" role="dialog" aria-modal="true"><span class="sh-grab"></span>${html}</div>`;
  A.parentElement.appendChild(d); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) closeSheet(); }); return d.firstChild;
}
function closeSheet() { const d = document.querySelector('.sh-scrim'); if (d) d.remove(); stopCam(); }
function calSheet(k, id) {
  const it = itemOf(k, id);
  const m = sheet(`<b class="sh-t">Add to calendar</b><p class="mut sm">${esc(it.title)} · ${it.s}\u2013${it.e} · ${esc(it.place)}</p>
    <div class="stack"><a class="btn ghost" href="${gcal(it)}" target="_blank" rel="noopener">${ic('calp')}Google Calendar</a><button class="btn ghost" data-ics>${ic('down')}Apple, Outlook or any calendar (.ics)</button></div>
    <p class="mut xs">${ic('lock')} Uses a demo date until the Summit date is confirmed.</p>`);
  $('[data-ics]', m).onclick = () => { icsFile([it], 'repo-summit-' + id + '.ics'); toast('Calendar file downloaded.'); closeSheet(); };
}
function sessionSheet(id) {
  const x = SES(id), on = !!S.bm[id], live = mins(x.s) <= NOW && NOW < mins(x.e);
  const m = sheet(`<small class="kick">${x.s}\u2013${x.e} · ${esc(x.room)}${live ? ' · Now' : ''}</small><b class="sh-t">${esc(x.title)}</b><p class="mut sm">${esc(x.who)}</p><p class="sh-d">${esc(x.d)}</p>${REC[id] ? `<div class="cd hear"><small>${ic('spark')}AI recommends you attend</small><p>${esc(REC[id])}</p></div>` : ''}
    ${x.tags.length ? `<div class="tags">${x.tags.map(t => `<span>${t}</span>`).join('')}</div>` : ''}
    <div class="grid2"><button class="btn ${on ? 'ghost' : 'pri'}" data-bm="${id}">${ic(on ? 'check' : 'bm')}${on ? 'In my agenda' : 'Add to my agenda'}</button><button class="btn ghost" data-cal="ses:${id}">${ic('calp')}Calendar</button></div>`);
  m.addEventListener('click', e => { const b = e.target.closest('[data-bm]'); if (b) { toggleBm(id); sessionSheet(id); } const c = e.target.closest('[data-cal]'); if (c) calSheet('ses', id); });
}
function toggleBm(id) { S.bm[id] = S.bm[id] ? 0 : 1; save(); app(); toast(S.bm[id] ? 'Added to your agenda.' : 'Removed from your agenda.'); }
function personSheet(id) {
  const p = PERSON(id), i = MEET_INFO[id] || {}, co = i.co || { what: p.role, nums: [['Stage', p.stage || '\u2014']], team: [p.name] }, tab = S.ptab || 'over';
  const m = sheet(`<div class="ph"><i class="pav c${p.c}">${esc(p.ini)}</i><div><b class="sh-t">${esc(p.name)}</b><span class="mut sm">${esc(p.role)}</span></div>${i.fit ? `<em class="fit ${i.fit.toLowerCase()}">Fit: ${i.fit.toLowerCase()}</em>` : ''}</div>
    <div class="seg" role="tablist">${[['over', 'Overview'], ['nums', 'Numbers'], ['team', 'Team']].map(([k, t]) => `<button role="tab" aria-selected="${tab === k}" data-ptab="${k}">${t}</button>`).join('')}</div>
    ${tab === 'over' ? `<p class="sh-d">${esc(co.what)}</p>${p.why ? `<div class="cd hear"><small>${ic('spark')}Why you two</small><p>${esc(p.why)}</p></div>` : ''}`
      : tab === 'nums' ? `<dl class="nums">${co.nums.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl><p class="mut xs">Shared by them for the Summit (demo).</p>`
      : `<ul class="plist">${co.team.map(t => `<li class="pr"><i class="pav c${p.c}">${esc(t.split(' ').map(w => w[0]).slice(0, 2).join(''))}</i><span class="pr-t"><b>${esc(t.split(',')[0])}</b><small>${esc(t.split(',')[1] || '')}</small></span></li>`).join('')}</ul>`}
    ${S.met[id] ? `<p class="mut sm">${CURATED.includes(id) ? 'Curated by Repo: you’re meeting.' : 'You’ve asked to meet.'}</p>` : `<button class="btn pri" data-meet="${id}">Request a meeting</button>`}`);
  m.addEventListener('click', e => { const t = e.target.closest('[data-ptab]'); if (t) { S.ptab = t.dataset.ptab; personSheet(id); } const r = e.target.closest('[data-meet]'); if (r) { S.met[id] = true; save(); closeSheet(); app(); toast(`Request sent to ${p.name}.`); } });
}

function reqSheet() {
  const q = (S.rq || '').toLowerCase(), all = [...PEOPLE, ...MEMBERS].filter(p => !S.met[p.id] && (!q || (p.name + ' ' + p.role).toLowerCase().includes(q)));
  const m = sheet(`<div class="sc-h"><b class="sh-t">Request a meeting</b><button class="sx-ib" data-close aria-label="Close">${ic('x')}</button></div>
    <label class="srch">${ic('search')}<input id="rq" value="${esc(S.rq || '')}" placeholder="Search by name, company or sector" aria-label="Search people"></label>
    <ul class="plist">${all.map(p => `<li class="pr"><i class="pav c${p.c}">${esc(p.ini)}</i><button class="pr-t rq-p" data-person="${p.id}"><b>${esc(p.name)}</b><small>${esc(p.role)}${p.stage ? ` · ${esc(p.stage)}` : ''}</small></button><button class="btn sm pr-b" data-rq="${p.id}">Request</button></li>`).join('') || '<p class="mut sm">No one matches.</p>'}</ul>
    <p class="mut xs">${ic('lock')} They see your profile with the request, and choose a time.</p>`, 'tall');
  m.addEventListener('click', e => { const r = e.target.closest('[data-rq]'); if (r) { const p = PERSON(r.dataset.rq); S.met[p.id] = true; S.mv = 'requested'; save(); app(); toast(`Request sent to ${p.name}.`); reqSheet(); return; } const pp = e.target.closest('[data-person]'); if (pp) { S.ptab = 'over'; personSheet(pp.dataset.person); } });
  const inp = $('#rq', m); inp.addEventListener('input', () => { S.rq = inp.value; const pos = inp.selectionStart; reqSheet(); const n = $('#rq'); n.focus(); n.setSelectionRange(pos, pos); });
}

/* ---------- scan to connect: my QR, or the camera ---------- */
function qrSvg(seed, n = 25) {
  let h = (seed * 2654435761) >>> 0; const cells = [];
  const finder = (x, y) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7);
  const ring = (x, y) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([a, b]) => { const dx = x - a, dy = y - b; return dx >= 0 && dx < 7 && dy >= 0 && dy < 7 && (dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4)); });
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { h = (h ^ (h << 13)) >>> 0; h = (h ^ (h >>> 17)) >>> 0; h = (h ^ (h << 5)) >>> 0; if (finder(x, y) ? ring(x, y) : h % 2 === 0) cells.push(`<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`); }
  return `<svg class="qr" viewBox="-2 -2 ${n + 4} ${n + 4}" role="img" aria-label="Your Summit QR code">${cells.join('')}</svg>`;
}
let CAM = null;
function stopCam() { if (CAM) { CAM.getTracks().forEach(t => t.stop()); CAM = null; } }
function scanSheet() {
  const mode = S.smode || 'qr', w = who();
  const m = sheet(`<div class="sc-h"><b class="sh-t">Scan to connect</b><span class="mut xs">${S.contacts.length} / 50 scans</span><button class="sx-ib" data-close aria-label="Close">${ic('x')}</button></div>
    <div class="sc-box">${mode === 'qr' ? `<div class="sc-qr">${qrSvg(PASS_NO + 7)}<b>${esc(w.name)}</b><span>${esc(w.company)} · \u2116 ${PASS_NO}</span></div>`
      : `<div class="sc-cam"><video id="scv" playsinline muted></video><span class="sc-f" aria-hidden="true"></span><p id="scs">Point at someone\u2019s Summit QR</p></div>`}
      <div class="seg sc-seg" role="tablist"><button role="tab" aria-selected="${mode === 'qr'}" data-smode="qr">My QR</button><button role="tab" aria-selected="${mode === 'scan'}" data-smode="scan">Scan</button></div></div>
    ${mode === 'scan' ? `<button class="btn ghost" data-sim>${ic('plus')}Simulate a scan (demo)</button>` : ''}
    <div class="sc-c"><div class="sc-ch"><b>Your contacts</b>${S.contacts.length ? `<button class="lnk" data-csv>${ic('down')}Export CSV</button>` : ''}</div>
      ${S.contacts.length ? `<div class="sc-l">${S.contacts.map(id => { const p = PERSON(id); return `<button class="sc-p" data-person="${id}"><i class="pav c${p.c}">${esc(p.ini)}</i><span>${esc(p.name)}</span></button>`; }).join('')}</div>` : '<p class="mut sm">People you scan show up here, with their company and how to reach them.</p>'}</div>`, 'tall');
  m.addEventListener('click', e => {
    const t = e.target.closest('[data-smode]'); if (t) { S.smode = t.dataset.smode; save(); stopCam(); scanSheet(); return; }
    if (e.target.closest('[data-sim]')) { addContact(); return; }
    if (e.target.closest('[data-csv]')) { csv(); return; }
    const p = e.target.closest('[data-person]'); if (p) personSheet(p.dataset.person);
  });
  if (mode === 'scan') startCam();
}
function addContact(id) {
  const pool = [...MEMBERS, ...PEOPLE].filter(p => !S.contacts.includes(p.id)); const p = id ? PERSON(id) : pool[0]; if (!p) return toast('You\u2019ve scanned everyone here.');
  S.contacts.unshift(p.id); save(); toast(`Connected with ${p.name}.`); scanSheet();
}
async function startCam() {
  const s = $('#scs'), v = $('#scv'); if (!v) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { s.textContent = 'No camera here. Use the demo button below.'; return; }
  try { CAM = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); } catch { s.textContent = 'Camera not allowed. Use the demo button below.'; return; }
  v.srcObject = CAM; v.play().catch(() => {});
  if (!('BarcodeDetector' in window)) { s.textContent = 'This browser can\u2019t read QR codes yet. Use the demo button below.'; return; }
  const det = new BarcodeDetector({ formats: ['qr_code'] });
  const loop = async () => { if (!CAM) return; try { const r = await det.detect(v); if (r[0]) { const m = /repo-summit:(\w+)/.exec(r[0].rawValue); stopCam(); addContact(m && PERSON(m[1]) ? m[1] : undefined); return; } } catch {} requestAnimationFrame(loop); };
  loop();
}
function csv() {
  const rows = [['Name', 'Role', 'Stage'], ...S.contacts.map(id => { const p = PERSON(id); return [p.name, p.role, p.stage || '']; })];
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv' })); a.download = 'repo-summit-contacts.csv'; document.body.appendChild(a); a.click(); a.remove();
  toast('Contacts downloaded.');
}

/* ---------- your AI (MCP): a demo of connecting ChatGPT, Claude or Gemini ---------- */
const AIS = [['chatgpt', 'ChatGPT', 'gpt'], ['claude', 'Claude', 'cl'], ['gemini', 'Gemini', 'gm']];
const TOOLS = [['agenda', 'Read my agenda', 'Sessions, meetings, rooms and times.'], ['people', 'Find people', 'Search who\u2019s coming, with why you\u2019d meet.'], ['meet', 'Request meetings', 'Asks the guide to book a time and table.'], ['bm', 'Bookmark sessions', 'Adds or removes sessions in your agenda.'], ['cal', 'Add to calendar', 'Sends sessions and meetings to your calendar.'], ['sum', 'Summarise my day', 'Who you met, notes, and follow-ups.']];
const mcpUrl = () => location.origin + '/mcp/summit';
function aiPage() {
  const on = AIS.filter(([k]) => S.ai.on[k]);
  return `<section class="pad">
    <button class="lnk" data-tab="you">${ic('back')}You</button>
    <p class="kick">Your AI · demo</p>
    <h1 class="hi">Bring your own AI <span>to the Summit.</span></h1>
    <p class="mut">Connect the AI you already use. It can read your agenda, find people and plan your day. It never sends a message for you without your OK.</p>
    <div class="ais">${AIS.map(([k, n, c]) => `<div class="ai-c ${S.ai.on[k] ? 'on' : ''}"><span class="ai-l ${c}">${n[0]}</span><div><b>${n}</b><span>${S.ai.on[k] ? 'Connected (demo)' : 'Not connected'}</span></div><button class="btn sm ${S.ai.on[k] ? 'ghost' : 'pri'}" data-ai="${k}">${S.ai.on[k] ? 'Disconnect' : 'Connect'}</button></div>`).join('')}</div>
    <h3 class="lbl">What it can do</h3>
    <div class="perms">${TOOLS.map(([k, t, d]) => { const v = S.ai.perms[k]; return `<div class="pm"><div><b>${t}</b><span>${d}</span></div><div class="tri" role="group" aria-label="${t}">${[['on', 'On'], ['ask', 'Ask me'], ['off', 'Off']].map(([o, l]) => `<button data-perm="${k}:${o}" aria-pressed="${v === o}">${l}</button>`).join('')}</div></div>`; }).join('')}</div>
    <h3 class="lbl">What your AI did</h3>
    ${S.ai.log.length ? `<ol class="alog">${S.ai.log.map(l => `<li><b>${esc(l.who)}</b> ${esc(l.t)}<small>${esc(l.at)}</small></li>`).join('')}</ol>` : `<p class="mut sm">${on.length ? 'Nothing yet.' : 'Connect an AI to see what it does here.'}</p>`}
    ${on.length ? `<div class="cd try"><small>${ic('spark')}Try asking ${esc(on[0][1])}</small><div class="chp">${['What\u2019s my afternoon?', 'Who should I meet about hardware?', 'Add the government workshop'].map(q => `<button data-try="${esc(q)}">${esc(q)}</button>`).join('')}</div>${S.aiAns ? `<p class="ans">${S.aiAns}</p>` : ''}</div>` : ''}
    <p class="mut xs">${ic('lock')} Demo. The real version is a Repo MCP server: you approve each AI once, and can switch it off here at any time.</p>
  </section>`;
}
function connectSheet(k) {
  const n = AIS.find(a => a[0] === k)[1];
  const steps = { chatgpt: ['Open ChatGPT, then Settings, then Connectors.', 'Add a custom connector and paste the link below.', 'Sign in with your Repo account and approve.'], claude: ['Open Claude, then Settings, then Connectors.', 'Add a custom connector and paste the link below.', 'Sign in with your Repo account and approve.'], gemini: ['Open Gemini and add an MCP server (where your plan supports it).', 'Paste the link below.', 'Sign in with your Repo account and approve.'] }[k];
  const m = sheet(`<b class="sh-t">Connect ${n}</b><ol class="steps">${steps.map(s => `<li>${s}</li>`).join('')}</ol>
    <div class="mcp"><code>${esc(mcpUrl())}</code><button class="sx-ib" data-copy aria-label="Copy link">${ic('copy')}</button></div>
    <p class="mut xs">${ic('lock')} Demo link: the Summit MCP server isn\u2019t live yet.</p>
    <button class="btn pri" data-ok>I\u2019ve connected ${n} (demo)</button>`);
  $('[data-copy]', m).onclick = () => { navigator.clipboard && navigator.clipboard.writeText(mcpUrl()).catch(() => {}); toast('Link copied.'); };
  $('[data-ok]', m).onclick = () => { S.ai.on[k] = true; S.ai.log.unshift({ who: n, t: 'read your agenda (6 items)', at: 'just now' }); save(); closeSheet(); app(); toast(`${n} connected (demo).`); };
}
const TRY = {
  'What\u2019s my afternoon?': () => myDay().filter(x => mins(x.s) >= 12 * 60).map(x => `<b>${x.s}</b> ${esc(x.title)}, ${esc(x.place)}`).join('<br>') || 'Nothing booked after noon yet.',
  'Who should I meet about hardware?': () => 'Farah Iqbal (took a device to a million units) and Ritu Chauhan (sells hardware to state programmes). Want me to request both?',
  'Add the government workshop': () => { if (S.ai.perms.bm === 'off') return 'I\u2019m not allowed to change your agenda. Turn on "Bookmark sessions" first.'; if (S.ai.perms.bm === 'ask') return 'I\u2019d like to add "Craft workshop: selling to government" (14:00, Room A). Tap the session in Agenda to confirm.'; S.bm.s8 = 1; return 'Done: "Craft workshop: selling to government", 14:00 in Room A, is in your agenda.'; }
};

/* ---------- Home ---------- */
function today(w) {
  const day = myDay(), next = day.filter(x => mins(x.e) > NOW), live = SESSIONS.filter(x => mins(x.s) <= NOW && NOW < mins(x.e));
  const anyAI = AIS.some(([k]) => S.ai.on[k]);
  return `<section class="pad home">
    <div class="hello"><div><h1 class="hi">Hello, ${esc(w.first)}.</h1><p class="mut">A working day with founders who\u2019ve done it.</p></div><span class="pav big-av">${esc(w.ini)}</span></div>
    ${S.calOn ? '' : `<button class="cd row-c" data-act="cal-connect"><span class="ri2">${ic('calp')}</span><div><b>Connect your calendar</b><span>See your Summit day next to everything else.</span></div>${ic('arrow')}</button>`}
    <div class="sec-h"><h3>Your day <span>· ${next.length} to go</span></h3><button class="lnk" data-tab="agenda" data-av="mine">All ${ic('arrow')}</button></div>
    <div class="hs">${next.map(x => `<div class="dc ${x.k} ${mins(x.s) <= NOW ? 'now' : ''}"><button class="dc-b" ${x.k === 'ses' ? `data-ses="${x.id}"` : `data-person="${x.id}"`}><small>${x.s}\u2013${x.e}${mins(x.s) <= NOW ? ' · Now' : ''}</small><b>${esc(x.title)}</b><span>${esc(x.place)}</span></button>${calBtn(x.k, x.id)}</div>`).join('') || '<p class="mut sm">Nothing left today. Add sessions from the Agenda.</p>'}</div>
    <div class="sec-h"><h3>Happening now</h3><button class="lnk" data-tab="agenda" data-av="prog">Programme ${ic('arrow')}</button></div>
    <div class="hs">${live.map(x => `<button class="lc" data-ses="${x.id}"><small><i class="dot"></i>${esc(x.room)} · until ${x.e}</small><b>${esc(x.title)}</b><span>${esc(x.who)}</span></button>`).join('')}</div>
    <div class="askg ${S.answer ? 'open' : ''}"><div class="askg-h">${ic('spark')}<b>Ask your guide</b></div>
      ${S.answer ? `<p class="ans">${esc(S.answer)}</p><button class="lnk" data-act="ask-done">Done</button>` : `<div class="chp">${Object.keys(ASKS).map(k => `<button data-ask>${esc(k)}</button>`).join('')}</div>`}
    </div>
    <button class="cd row-c ai-row" data-tab="ai"><span class="ri2 ai">${ic('spark')}</span><div><b>${anyAI ? 'Your AI is connected' : 'Bring your own AI'}</b><span>${anyAI ? AIS.filter(([k]) => S.ai.on[k]).map(a => a[1]).join(', ') + ' can read your agenda (demo).' : 'Let ChatGPT, Claude or Gemini manage your meetings and agenda.'}</span></div>${ic('arrow')}</button>
    <div class="cd wa"><span class="wai">${ic('wa')}</span><div><b>Summit WhatsApp group</b><span>${S.wa ? 'You\u2019re in. 212 founders.' : '212 founders are in it today.'}</span></div><button class="btn sm ${S.wa ? 'ghost' : 'pri'}" data-act="wa">${S.wa ? 'Open' : 'Join'}</button></div>
  </section>`;
}

/* ---------- Agenda: the programme grid, or my agenda ---------- */
const REC = { s3: 'You’re raising next. Investors mark up your story live.', s5: 'BhashaOS works in 14 languages. This is your room.', s8: 'You sell to state programmes. Meera Rao runs it.', s11: 'A small table of AI founders you’ll want to know.' };
const PX = 3, T0 = 9 * 60, T1 = 21 * 60;
function agenda() {
  const av = S.av || 'prog', q = (S.aq || '').toLowerCase(), tf = S.at || '';
  const match = x => (!q || (x.title + ' ' + x.who + ' ' + x.room).toLowerCase().includes(q)) && (!tf || x.tags.includes(tf));
  const head = `<section class="pad ag"><h1 class="hi">Agenda.</h1>
    <div class="seg" role="tablist">${[['prog', 'Programme'], ['mine', `My agenda · ${myDay().length}`]].map(([k, t]) => `<button role="tab" aria-selected="${av === k}" data-av="${k}">${t}</button>`).join('')}</div>`;
  if (av === 'mine') {
    const d = myDay();
    return head + `${d.length ? `<ol class="agenda">${d.map(x => `<li class="${mins(x.s) <= NOW && NOW < mins(x.e) ? 'cur' : ''}"><time>${x.s}</time><button class="ag-b" ${x.k === 'ses' ? `data-ses="${x.id}"` : `data-person="${x.id}"`}><b>${esc(x.title)}</b><span>${esc(x.place)}</span></button>${calBtn(x.k, x.id, 'sm')}</li>`).join('')}</ol>
      <button class="btn ghost" data-act="ics-all">${ic('down')}Add my whole day to my calendar</button>` : `<div class="cd emp"><b>Nothing in your agenda yet.</b><span>Bookmark sessions in the programme.</span></div>`}
      <p class="mut xs">${ic('lock')} Calendar entries use a demo date until the Summit date is confirmed.</p></section>`;
  }
  const hours = []; for (let t = T0; t <= T1; t += 60) hours.push(t);
  const recs = Object.keys(REC).map(SES);
  return head + `<div class="cd recs"><small>${ic('spark')}AI recommends you attend</small>${recs.map(x => `<div class="rc"><button class="rc-b" data-ses="${x.id}"><time>${x.s}</time><span><b>${esc(x.title)}</b><i>${esc(REC[x.id])}</i></span></button><button class="sx-ib sm-ib ${S.bm[x.id] ? 'on' : ''}" data-bmq="${x.id}" aria-label="${S.bm[x.id] ? 'In your agenda' : 'Add to your agenda'}">${ic(S.bm[x.id] ? 'check' : 'plus')}</button></div>`).join('')}
      ${recs.some(x => !S.bm[x.id]) ? `<button class="lnk" data-act="rec-all">Add all to my agenda ${ic('arrow')}</button>` : ''}</div>
    <div class="ag-tools"><label class="srch">${ic('search')}<input id="aq" value="${esc(S.aq || '')}" placeholder="Search sessions or people" aria-label="Search"></label></div>
    <div class="chp tf">${['', ...TOPICS].map(t => `<button data-at="${t}" class="${tf === t ? 'on' : ''}" aria-pressed="${tf === t}">${t || 'All'}</button>`).join('')}</div>
  </section>
  <div class="grid-w" id="gw"><div class="grid" style="--w:${(T1 - T0) * PX}px">
    <div class="g-hd"><span class="g-rm"></span><div class="g-t">${hours.map(t => `<span style="left:${(t - T0) * PX}px">${hhmm(t)}</span>`).join('')}<i class="g-now" style="left:${(NOW - T0) * PX}px"></i></div></div>
    ${ROOMS.map(r => `<div class="g-row"><span class="g-rm">${esc(r)}</span><div class="g-l">${SESSIONS.filter(x => x.room === r).map(x => `<button class="g-s ${S.bm[x.id] ? 'bm' : ''} ${REC[x.id] ? 'rec' : ''} ${match(x) ? '' : 'dim'} ${mins(x.s) <= NOW && NOW < mins(x.e) ? 'live' : ''}" data-ses="${x.id}" style="left:${(mins(x.s) - T0) * PX}px;width:${(mins(x.e) - mins(x.s)) * PX - 6}px"><small>${REC[x.id] ? ic('spark') : ''}${x.s}\u2013${x.e}</small><b>${esc(x.title)}</b>${S.bm[x.id] ? `<i class="g-bm">${ic('bmf')}</i>` : ''}</button>`).join('')}</div></div>`).join('')}
  </div></div>
  <p class="mut xs g-note">Tap a session to add it to your agenda or calendar. Scroll sideways for the rest of the day.</p>`;
}

/* ---------- Meetings ---------- */
function meet() {
  const mv = S.mv || 'confirmed', all = meetings(), list = all.filter(m => m.state === mv);
  const card = m => `<div class="cd mtc"><div class="mt-h"><i class="pav c${m.p.c}">${esc(m.p.ini)}</i><button class="mt-n" data-person="${m.p.id}"><b>${esc(m.p.name)}</b><span>${esc(m.p.role)}</span></button>${m.cur ? `<em class="cur">${ic('spark')}Curated by Repo</em>` : m.fit ? `<em class="fit ${m.fit.toLowerCase()}">Fit: ${m.fit.toLowerCase()}</em>` : ''}</div>
    ${m.state === 'requested' ? `<p class="mut sm">Sent. ${esc(m.p.name.split(' ')[0])} sees your profile and picks a time. ${m.s ? `<button class="lnk" data-acc="${m.p.id}">Simulate a yes (demo)</button>` : ''}</p>` : `<p class="mt-w">${ic('clock')}${m.s}\u2013${hhmm(mins(m.s) + 25)} · ${esc(m.table)}</p>`}
    ${m.p.why ? `<p class="mut sm">${esc(m.p.why)}</p>` : ''}
    <div class="mt-a"><button class="btn sm ghost" data-person="${m.p.id}">${ic('you')}Profile</button>${m.state === 'confirmed' ? `<button class="btn sm ghost" data-cal="meet:${m.p.id}">${ic('calp')}Calendar</button><button class="btn sm ghost" data-resched="${m.p.id}">Reschedule</button><button class="btn sm ghost" data-done="${m.p.id}">${ic('check')}Done</button>`
      : m.state === 'done' ? `<button class="btn sm ghost" data-note="${m.p.id}">${S['note_' + m.p.id] ? 'Edit note' : 'Add a note'}</button>` : `<button class="btn sm ghost" data-cancel="${m.p.id}">Cancel request</button>`}</div>
    ${m.state === 'done' && S['note_' + m.p.id] ? `<p class="mt-note">${esc(S['note_' + m.p.id])}</p>` : ''}</div>`;
  const cur = all.filter(m => m.cur && m.state === 'confirmed').length;
  return `<section class="pad"><div class="mt-top"><h1 class="hi">Meetings.</h1><button class="btn sm pri" data-act="req">${ic('plus')}Request</button></div>
    ${cur && mv === 'confirmed' ? `<p class="mut sm cur-n">${ic('spark')}Repo picked ${cur} people for you from everyone coming. Request more yourself.</p>` : ''}
    <div class="seg" role="tablist">${[['confirmed', 'Confirmed'], ['requested', 'Requested'], ['done', 'Done']].map(([k, t]) => `<button role="tab" aria-selected="${mv === k}" data-mv="${k}">${t} · ${all.filter(m => m.state === k).length}</button>`).join('')}</div>
    ${list.length ? list.map(card).join('') : `<div class="cd emp"><b>${mv === 'done' ? 'No meetings done yet.' : mv === 'requested' ? 'No open requests.' : 'No confirmed meetings yet.'}</b><span>Find people worth meeting, or scan someone\u2019s QR.</span><button class="btn pri sm" data-tab="people">Find people</button></div>`}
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
  const ms = meetings(), anyAI = AIS.filter(([k]) => S.ai.on[k]);
  return `<section class="pad">
    ${passCard(w)}
    <div class="stats"><span><b>${ms.filter(m => m.state !== 'requested').length}</b>meetings</span><span><b>${myDay().filter(x => x.k === 'ses').length}</b>sessions</span><span><b>${S.contacts.length}</b>contacts</span></div>
    <div class="ylist">
      <button class="cd row-c" data-tab="ai"><span class="ri2 ai">${ic('spark')}</span><div><b>Your AI</b><span>${anyAI.length ? anyAI.map(a => a[1]).join(', ') + ' connected (demo)' : 'Connect ChatGPT, Claude or Gemini'}</span></div>${ic('arrow')}</button>
      <button class="cd row-c" data-act="scan"><span class="ri2">${ic('scan')}</span><div><b>Scan to connect</b><span>${S.contacts.length ? S.contacts.length + ' contacts · export as CSV' : 'Your QR, and people you scan'}</span></div>${ic('arrow')}</button>
      <button class="cd row-c" data-act="cal-connect"><span class="ri2">${ic('calp')}</span><div><b>Calendar</b><span>${S.calOn ? esc(S.calOn) + ' connected (demo)' : 'Connect your calendar'}</span></div>${ic('arrow')}</button>
    </div>
    <h3 class="lbl">Venue</h3>
    <dl class="guide">${GUIDE.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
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
  const tb = e.target.closest('[data-tab]'); if (tb) { S.tab = tb.dataset.tab; S.thread = ''; S.answer = ''; if (tb.dataset.ytab) S.ytab = tb.dataset.ytab; if (tb.dataset.av) S.av = tb.dataset.av; S.aiAns = ''; if (S.tab === 'feed') S.seen = true; save(); app(); A.scrollTop = 0; return; }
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
  const sb = e.target.closest('[data-ses]'); if (sb) { sessionSheet(sb.dataset.ses); return; }
  const psb = e.target.closest('[data-person]'); if (psb) { S.ptab = 'over'; personSheet(psb.dataset.person); return; }
  const cb = e.target.closest('[data-cal]'); if (cb) { const [k, id] = cb.dataset.cal.split(':'); calSheet(k, id); return; }
  const avb = e.target.closest('[data-av]'); if (avb) { S.av = avb.dataset.av; save(); app(); return; }
  const atb = e.target.closest('[data-at]'); if (atb) { S.at = atb.dataset.at; save(); app(); return; }
  const mvb = e.target.closest('[data-mv]'); if (mvb) { S.mv = mvb.dataset.mv; save(); app(); return; }
  const rsb = e.target.closest('[data-resched]'); if (rsb) { const p = PERSON(rsb.dataset.resched); toast(`Your guide will ask ${p.name.split(' ')[0]} for another time (demo).`); return; }
  const dnb = e.target.closest('[data-done]'); if (dnb) { S.mdone[dnb.dataset.done] = 1; S.mv = 'done'; save(); app(); toast('Marked as done. Add a note while it\u2019s fresh.'); return; }
  const ntb = e.target.closest('[data-note]'); if (ntb) { const id = ntb.dataset.note, p = PERSON(id); const m = sheet(`<b class="sh-t">Note on ${esc(p.name)}</b><textarea id="ntx" rows="4" placeholder="What you talked about, and what happens next">${esc(S['note_' + id] || '')}</textarea><button class="btn pri" data-sv>Save note</button>`); $('[data-sv]', m).onclick = () => { S['note_' + id] = $('#ntx').value.trim(); save(); closeSheet(); app(); }; return; }
  const acb = e.target.closest('[data-acc]'); if (acb) { S.acc[acb.dataset.acc] = 1; S.mv = 'confirmed'; save(); app(); toast('They said yes. It\u2019s on your agenda.'); return; }
  const bq = e.target.closest('[data-bmq]'); if (bq) { toggleBm(bq.dataset.bmq); return; }
  const cnb = e.target.closest('[data-cancel]'); if (cnb) { delete S.met[cnb.dataset.cancel]; save(); app(); toast('Request cancelled.'); return; }
  const aib = e.target.closest('[data-ai]'); if (aib) { const k = aib.dataset.ai; if (S.ai.on[k]) { delete S.ai.on[k]; save(); app(); toast('Disconnected.'); } else connectSheet(k); return; }
  const pmb = e.target.closest('[data-perm]'); if (pmb) { const [k, v] = pmb.dataset.perm.split(':'); S.ai.perms[k] = v; save(); app(); return; }
  const tyb = e.target.closest('[data-try]'); if (tyb) { const q = tyb.dataset.try, n = AIS.find(([k]) => S.ai.on[k])[1]; S.aiAns = TRY[q] ? TRY[q]() : ''; S.ai.log.unshift({ who: n, t: q === 'Add the government workshop' && S.ai.perms.bm === 'on' ? 'added a session to your agenda' : q === 'Who should I meet about hardware?' ? 'searched people for hardware' : 'read your agenda', at: 'just now' }); S.ai.log = S.ai.log.slice(0, 6); save(); app(); return; }
  const b = e.target.closest('[data-act]'); if (!b) return;
  switch (b.dataset.act) {
    case 'preview': S.preview = true; save(); render(); break;
    case 'mine': S.stage = 'app'; S.tab = 'today'; save(); render(); toast('Your day is ready.'); break;
    case 'more': S.q = 0; S.log = []; save(); go('ask'); break;
    case 'ask-done': S.answer = ''; app(); break;
    case 'wa': if (S.wa) toast('Opens the WhatsApp group (demo).'); S.wa = true; save(); app(); break;
    case 'join-gov': S.joined.gov = true; S.bm.s8 = 1; save(); app(); toast('Added to your day: 14:00, Room A.'); break;
    case 'meet': swipe(1); break;
    case 'pass': swipe(-1); break;
    case 'ppl-reset': S.met = {}; S.passed = {}; S.pv = 'suggest'; save(); app(); break;
    case 'unthread': S.thread = ''; save(); app(); break;
    case 'topic': toast('Starting a topic opens here at the Summit (demo).'); break;
    case 'req': S.rq = ''; reqSheet(); break;
    case 'rec-all': Object.keys(REC).forEach(k => { S.bm[k] = 1; }); save(); app(); toast('Added the AI picks to your agenda.'); break;
    case 'scan': S.smode = 'qr'; scanSheet(); break;
    case 'ics-all': icsFile(myDay(), 'repo-summit-my-day.ics'); toast('Your day is in a calendar file.'); break;
    case 'cal-connect': { const m = sheet(`<b class="sh-t">Connect your calendar</b><p class="mut sm">Your Summit sessions and meetings show up next to everything else, and update if a time moves.</p><div class="stack">${['Google Calendar', 'Outlook', 'Apple Calendar'].map(c => `<button class="btn ghost" data-c="${c}">${ic('calp')}${c}</button>`).join('')}</div><p class="mut xs">${ic('lock')} Demo: nothing is connected. Use “Add my whole day” in Agenda for a real calendar file.</p>`); m.addEventListener('click', e2 => { const c = e2.target.closest('[data-c]'); if (c) { S.calOn = c.dataset.c; save(); closeSheet(); app(); toast(`${c.dataset.c} connected (demo).`); } }); break; }
    case 'theme': { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; root.dataset.theme = t; localStorage.setItem('repo-theme', t); app(); break; }
  }
});
A.addEventListener('input', e => { if (e.target.id === 'aq') { S.aq = e.target.value; const pos = e.target.selectionStart, gx = $('#gw') && $('#gw').scrollLeft; app(); const n = $('#aq'); n.focus(); n.setSelectionRange(pos, pos); if ($('#gw')) $('#gw').scrollLeft = gx; } });
A.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.dataset.form === 'ask') answer($('#ain').value);
  if (e.target.dataset.form === 'reply') { const v = $('#rin').value.trim(); if (!v) return; (S.mine[S.thread] = S.mine[S.thread] || []).push(v); save(); app(); }
});
addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
addEventListener('keydown', e => { if (S.stage === 'app' && S.tab === 'people' && !e.target.closest('input')) { if (e.key === 'ArrowRight') swipe(1); if (e.key === 'ArrowLeft') swipe(-1); } });
const rs = document.querySelector('[data-reset]'); if (rs) rs.onclick = () => { RP.get().apps.summitApp = {}; RP.setApp('summitApp', { stage: 'invite', tab: 'today', met: {}, passed: {}, idx: 0, log: [], q: 0, mine: {}, joined: {}, preview: S.preview }); location.reload(); };
render();
})();
