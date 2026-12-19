/* =====================================================================
   The Repo Jury app  (/jury/)
   Three roles, as in the jury-platform wireframes: Jury Member, Grand Jury,
   Administrator. Nominees are the people who applied through /awards/apply/
   (localStorage "repo-jury-inbox", written by RepoProfile.submitToJury) plus
   demo applicants (jury/seed.js), plus anyone a juror suggests or an admin adds.
   Categories come from awards/data.js; each award's criteria are its question
   steps in awards/apply/questions.js.
   Prototype: all state lives in this browser (localStorage "repo-jury-state").
   Every action is written to the audit trail.
   ===================================================================== */
(() => {
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const KEY = 'repo-jury-state', SKEY = 'repo-jury-session', INBOX = 'repo-jury-inbox';
const APP = document.getElementById('app');
const YEAR = 'The Repo Awards 2027';

/* ---------- icons ---------- */
const IP = {
  link: '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  award: '<circle cx="12" cy="9" r="5"/><path d="m8.5 13.2-1.5 7.8 5-3 5 3-1.5-7.8"/>',
  doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a3 3 0 0 0 4 3M16 6h4v1a3 3 0 0 1-4 3M12 13v4M8 21h8M9 17h6v4H9z"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 4 6"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  vote: '<path d="M4 13h16v7H4zM8 13V5h8v8M10 9l1.5 1.5L14 8"/>',
  medal: '<circle cx="12" cy="15" r="5"/><path d="M8.5 11 6 3h4l2 5 2-5h4l-2.5 8"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  audit: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 12h6M9 16h4"/>',
  useradd: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M19 8v6M16 11h6"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', left: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
  chev: '<path d="m6 9 6 6 6-6"/>', right: '<path d="m9 6 6 6-6 6"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  check: '<path d="m5 12 5 5 9-10"/>', checkc: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3"/>',
  flag: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>', shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  spark: '<path d="M12 3c.5 4.5 4.5 8.5 9 9-4.5.5-8.5 4.5-9 9-.5-4.5-4.5-8.5-9-9 4.5-.5 8.5-4.5 9-9z"/>',
  send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4M21 4v5h-5"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>', link: '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
  down: '<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', edit: '<path d="M4 20h4L20 8l-4-4L4 16z"/>',
  warn: '<path d="M12 3 2 21h20z"/><path d="M12 10v4M12 17.5v.5"/>'
};
const ic = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${IP[n] || ''}</svg>`;

/* ---------- time ---------- */
const fmt = iso => { if (!iso) return ''; const d = new Date(iso); return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }); };
const fmtD = iso => iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
const now = () => new Date().toISOString();

/* ---------- people helpers ---------- */
const initials = n => String(n || '?').replace(/[^A-Za-z ]/g, ' ').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase() || '?';
const HUES = ['#1a5fd6', '#7c4dbd', '#c2416b', '#0f7a6c', '#b45309', '#2f6f3e', '#5b5fc7', '#a23b72', '#1d6f99', '#8a5a00'];
const hue = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return HUES[h % HUES.length]; };
const avatar = (name, cls = 'ph0') => `<div class="${cls}" style="background:${hue(name)}">${esc(initials(name))}</div>`;

/* ---------- awards ---------- */
const FAMS = window.AWARD_FAMILIES || [];
const famName = id => (FAMS.find(f => f.id === id) || {}).name || id || '';
function criteriaFor(a) {
  const spec = (window.AWARD_QUESTIONS || {})[a.slug] || (window.AWARD_QUESTIONS_DEFAULT ? window.AWARD_QUESTIONS_DEFAULT(a) : { steps: [] });
  return spec.steps.map(s => ({ title: s.title, q: s.q, assesses: s.assesses || '', draft: !!s.draft }));
}

/* =====================================================================
   STATE
   ===================================================================== */
const USERS0 = window.JURY_USERS || [];
const inbox = () => { try { return JSON.parse(localStorage.getItem(INBOX)) || []; } catch { return []; } };
let S = load();
function load() { let s; try { s = JSON.parse(localStorage.getItem(KEY)); } catch {} if (!s || s.v !== 3) { const o = s; s = seed(); if (o) { /* keep what people made in the earlier version */ if (o.nominators) s.nominators = o.nominators; Object.values(o.custom || {}).forEach(c => { if (/^sg-/.test(c.id) && c.id !== 'sg-devika') s.custom[c.id] = c; }); Object.keys(o.nom || {}).forEach(k => { if (/^nm::/.test(k)) s.nom[k] = o.nom[k]; }); } localStorage.setItem(KEY, JSON.stringify(s)); } if (!s.nominators) { s.nominators = NOMINATORS0(); localStorage.setItem(KEY, JSON.stringify(s)); } return s; }
function NOMINATORS0() { return [
  { id: 'nm-ravi', name: 'Ravi Menon', org: 'Founder, Tessel Labs (fictional)', email: 'ravi@example.in', awards: [], limit: 5, active: true, createdAt: '2026-12-10T06:30:00.000Z', invitedBy: 'u-priya', note: 'Repo Circle founder' },
  { id: 'nm-shalini', name: 'Shalini Gupta', org: 'Partner, Monsoon Capital (fictional)', email: 'shalini@example.in', awards: ['first-angel-cheque', 'ten-people-or-fewer', 'the-unpopular-decision'], limit: 3, active: true, createdAt: '2026-12-12T08:00:00.000Z', invitedBy: 'u-priya', note: 'Angels and Outliers only' }
]; }
function save() { localStorage.setItem(KEY, JSON.stringify(S)); }
let ME = (() => { try { const m = JSON.parse(localStorage.getItem(SKEY)); if (m && m.role === 'head_jury') m.role = 'grand_jury'; return m; } catch { return null; } })();
const user = id => S.users.find(u => u.id === id) || { id, name: id, role: 'jury' };
const ROLE_LBL = { jury: 'Jury Member', grand_jury: 'Grand Jury', admin: 'Administrator', applicant: 'Applicant' };

function seed() {
  const d = (day, h = 10, m = 0) => new Date(Date.UTC(2026, 11, day, h - 5, m - 30)).toISOString();
  const st = {};
  (window.AWARDS || []).forEach(a => st[a.slug] = { voting: true, nominations: true, start: '2026-12-15T09:00', end: '2027-01-31T18:00', published: false, deleted: false });
  Object.assign(st['builder-of-the-year'], { voting: true, nominations: false, start: '2026-12-15T09:00', end: '2027-01-31T18:00' });
  Object.assign(st['agent-of-the-year'], { voting: true, nominations: false, start: '2026-12-15T09:00', end: '2027-01-31T18:00' });
  const s = {
    v: 3, awards: st, customAwards: [], nom: {}, custom: {}, votes: {}, confirmations: {}, comments: [], audit: [],
    users: USERS0.map(u => ({ ...u })), seenInbox: []
  };
  /* Grand Jury Prize: moved up from the category shortlists by the Grand Jury */
  [['RA27-AISHA', 'Aisha Naidu'], ['RA27-FARHAN', 'Farhan Shaikh'], ['RA27-LAKSHMI', 'Lakshmi Iyer']].forEach(([pid, n]) => {
    s.custom['gjp::' + pid] = { id: 'gjp::' + pid, award: 'grand-jury-prize', fromPacket: pid, name: n, source: 'shortlist', status: 'active', verified: true, addedBy: 'u-nandini', at: d(12, 15) };
  });
  /* a juror's suggestion, waiting for the Grand Jury */
  s.custom['sg-devika'] = { id: 'sg-devika', award: 'ai-for-india', name: 'Devika Sharma', title: 'Founder', company: 'Vaakya Labs', city: 'Bengaluru', source: 'suggested', status: 'pending', verified: false, addedBy: 'u-kabir', at: d(14, 17, 10),
    dossier: { about: ['Founder of Vaakya Labs, which builds sign-language translation for Indian Sign Language (ISL).', 'Previously a research engineer on speech systems.', 'Profile built from public data: check before relying on it.'], rationale: ['ISL is used by millions of people and is poorly served by global tools, which fits "where existing tools fell short".', 'Needs evidence of use: no public numbers found yet.'], activity: ['Demoed ISL translation at a Delhi accessibility conference, November 2026.'] } };
  s.votes['builder-of-the-year'] = { 'u-kabir': { first: 'RA27-FARHAN::builder-of-the-year', second: 'RA27-AISHA::builder-of-the-year', third: 'RA27-ZOYA::builder-of-the-year', at: d(16, 11, 5) } };
  s.votes['design'] = {
    'u-meera': { first: 'RA27-SANA::design', second: 'RA27-RHEA::design', third: 'RA27-ANJALI::design', at: d(12, 10, 20) },
    'u-kabir': { first: 'RA27-ANJALI::design', second: 'RA27-SANA::design', third: 'RA27-RHEA::design', at: d(13, 16, 45) },
    'u-nandini': { first: 'RA27-SANA::design', second: 'RA27-ANJALI::design', third: 'RA27-RHEA::design', at: d(15, 9, 30) }
  };
  s.confirmations['design'] = ['u-meera', 'u-kabir', 'u-nandini'];
  s.confirmations['ai-for-india'] = ['u-meera'];
  s.comments = [
    { id: 'c1', nominee: 'RA27-AISHA::ai-for-india', award: 'ai-for-india', by: 'u-meera', kind: 'note', text: 'Strong, checkable numbers: the helpline publishes them monthly. I want to see the Tulu failure write-up before ranking.', at: d(11, 12, 15) },
    { id: 'c2', nominee: 'RA27-ROHAN::agent-of-the-year', award: 'agent-of-the-year', by: 'u-kabir', kind: 'flag', text: 'The credit-note error touched 17 firms. Ask whether those customers were told, and when.', at: d(12, 18, 2) },
    { id: 'c3', nominee: 'RA27-FARHAN::builder-of-the-year', award: 'builder-of-the-year', by: 'u-nandini', kind: 'note', text: 'Strong governance and a real turnaround. Recommend shortlisting.', at: d(13, 9, 40) },
    { id: 'c4', nominee: 'RA27-ZOYA::agent-of-the-year', award: 'agent-of-the-year', by: 'u-meera', kind: 'note', text: 'The hand-off rule is exactly what this award is for. Live demo should show a low-confidence case.', at: d(15, 14, 25) }
  ];
  const A = (day, h, m, by, action, details) => s.audit.push({ at: d(day, h, m), by, role: (USERS0.find(u => u.id === by) || {}).role, action, details });
  A(1, 10, 0, 'u-priya', 'create award', { award_name: 'Builder of the Year' });
  A(1, 10, 4, 'u-priya', 'create award', { award_name: 'Agent of the Year' });
  A(1, 10, 9, 'u-priya', 'import categories', { source: 'awards/data.js', awards: 17 });
  A(2, 11, 30, 'u-priya', 'add user', { name: 'Tara Sen', role: 'jury', reserve: true });
  A(10, 9, 0, 'u-priya', 'update vote control', { award_id: 'design', voting_enabled: true, nominations_open: false });
  A(11, 12, 15, 'u-meera', 'add comment', { nominee: 'Aisha Naidu', award_id: 'ai-for-india', comment: 'Strong, checkable numbers…' });
  A(12, 10, 20, 'u-meera', 'cast vote', { award_id: 'design', first: 'Sana Qureshi', second: 'Rhea Thomas', third: 'Anjali Nair' });
  A(12, 15, 0, 'u-nandini', 'add nominee', { nominee_name: 'Aisha Naidu', award_id: 'grand-jury-prize', from: 'category shortlist' });
  A(12, 18, 2, 'u-kabir', 'flag nominee', { nominee: 'Rohan Kulkarni', award_id: 'agent-of-the-year', reason: 'Customer notification' });
  A(13, 9, 40, 'u-nandini', 'add comment', { nominee: 'Farhan Shaikh', comment: 'Strong governance and a real turnaround. Recommend shortlisting.' });
  A(13, 16, 45, 'u-kabir', 'cast vote', { award_id: 'design', first: 'Anjali Nair', second: 'Sana Qureshi', third: 'Rhea Thomas' });
  A(14, 11, 0, 'u-meera', 'confirm nominations', { award_id: 'ai-for-india' });
  A(14, 17, 10, 'u-kabir', 'suggest nominee', { name: 'Devika Sharma', award_id: 'ai-for-india' });
  A(15, 9, 0, 'u-priya', 'update vote control', { award_id: 'builder-of-the-year', voting_enabled: true, nominations_open: false });
  A(15, 9, 2, 'u-priya', 'update vote control', { award_id: 'agent-of-the-year', voting_enabled: true, nominations_open: false });
  A(15, 9, 30, 'u-nandini', 'cast vote', { award_id: 'design', first: 'Sana Qureshi', second: 'Anjali Nair', third: 'Rhea Thomas' });
  A(16, 11, 5, 'u-kabir', 'cast vote', { award_id: 'builder-of-the-year', first: 'Farhan Shaikh', second: 'Aisha Naidu', third: 'Zoya Khan' });
  A(16, 18, 0, 'u-priya', 'update vote control', { award_id: 'design', voting_enabled: false });
  localStorage.setItem(KEY, JSON.stringify(s));
  return s;
}
function log(action, details) { S.audit.push({ at: now(), by: ME ? ME.id : 'system', role: ME ? ME.role : 'system', action, details }); save(); }

/* ---------- awards list (data.js + custom, minus deleted) ---------- */
function awards() {
  const base = (window.AWARDS || []).concat(S.customAwards || []);
  return base.filter(a => !(S.awards[a.slug] || {}).deleted).map(a => ({ ...a, ...ctl(a.slug) }));
}
function ctl(slug) { return S.awards[slug] || (S.awards[slug] = { voting: false, nominations: true, start: '', end: '', published: false, deleted: false }); }
const award = slug => awards().find(a => a.slug === slug);
function inWindow(c) { const t = Date.now(); if (c.start && t < new Date(c.start).getTime()) return false; if (c.end && t > new Date(c.end).getTime()) return false; return true; }
function status(a) {
  const c = ctl(a.slug);
  if (c.published) return { k: 'pub', t: 'Results published' };
  if (c.voting && inWindow(c)) return { k: 'vote', t: 'Voting open' };
  if (c.nominations) return { k: 'nom', t: 'Nominations open' };
  return { k: 'closed', t: 'Voting closed' };
}
const votingOpen = slug => { const c = ctl(slug); return c.voting && !c.published && inWindow(c); };

/* ---------- nominees: inbox packets + demo packets + custom ---------- */
function packets() {
  const real = inbox().filter(p => p && p.status === 'submitted' && p.applicant);
  const names = new Set(real.map(p => (p.applicant.name || '').toLowerCase()));
  const demo = (window.JURY_DEMO_PACKETS || []).filter(p => !names.has(p.applicant.name.toLowerCase()));
  return real.map(p => ({ ...p, live: true })).concat(demo);
}
let PK = {};
function nominees() {
  PK = {}; const out = [];
  packets().forEach(p => {
    PK[p.id] = p;
    (p.categories || []).forEach(c => {
      const id = p.id + '::' + c.slug, o = S.nom[id] || {};
      out.push({
        id, award: c.slug, packet: p.id, name: p.applicant.name, title: roleOnly(p.applicant.title, p.company.name), company: p.company.name,
        city: p.applicant.city, born: p.applicant.born, bio: p.company.oneLiner, source: p.live ? 'applied' : 'applied-demo',
        status: o.status || 'active', verified: !!o.verified, at: p.submittedAt, cat: c
      });
    });
  });
  Object.values(S.custom).forEach(c => {
    const p = c.fromPacket && PK[c.fromPacket];
    const o = S.nom[c.id] || {};
    out.push({ ...c, packet: c.fromPacket || null, title: c.title || (p ? roleOnly(p.applicant.title, p.company.name) : ''), company: c.company || (p ? p.company.name : ''), city: c.city || (p ? p.applicant.city : ''), born: p ? p.applicant.born : c.born, bio: c.bio || (p ? p.company.oneLiner : (c.dossier && c.dossier.about ? c.dossier.about[0] : '')), status: o.status || c.status, verified: o.verified != null ? o.verified : c.verified });
  });
  (window.RepoNominators ? RepoNominators.inbox() : []).forEach(x => {
    const o = S.nom[x.id] || {};
    out.push({ ...x, source: 'nominator', packet: null, bio: x.why || '', status: o.status || 'pending', verified: !!o.verified,
      dossier: { about: [`${x.title}${x.company ? ', ' + x.company : ''}.`, x.city ? `Based in ${x.city}.` : '', x.link ? `Profile: ${x.link}` : 'No profile link given.'].filter(Boolean), rationale: [x.why, x.evidence ? 'Evidence: ' + x.evidence : ''].filter(Boolean), activity: [] } });
  });
  return out.filter(n => n.status !== 'removed' && award(n.award));
}
const roleOnly = (title, co) => String(title || '').replace(new RegExp(',?\\s*' + String(co || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'), '') || title;
const nomsFor = (slug, all) => nominees().filter(n => n.award === slug && (all || n.status === 'active'));
const nomById = id => nominees().find(n => n.id === id) || (S.custom[id] ? { ...S.custom[id] } : null);
const visibleFor = slug => nominees().filter(n => n.award === slug && (n.status === 'active' || (n.status === 'pending' && (ME.role !== 'jury' || n.addedBy === ME.id))));

/* ---------- voters ---------- */
/* ranked ballot: key, label, points, counter */
const RANKS = [['first', '1st', 3, 'firsts'], ['second', '2nd', 2, 'seconds'], ['third', '3rd', 1, 'thirds']];
const rankOf = (P, id) => RANKS.findIndex(r => P[r[0]] === id) + 1;
const rankLbl = r => RANKS[r - 1][1];
const ballotBox = v => `<div class="box">${RANKS.map(([k, l], i) => { const n = nomById(v[k]); return n ? `<div class="choice"><span class="m m${i + 1}">${i + 1}</span><div><small>${l} choice</small><b>${esc(n.name)}</b>${n.company ? `<em>${esc(n.company)}</em>` : ''}</div></div>` : ''; }).join('')}</div>`;
const voters = () => S.users.filter(u => (u.role === 'jury' || u.role === 'grand_jury') && u.active && !u.reserve);
function tally(slug) {
  const V = S.votes[slug] || {}, t = {};
  Object.values(V).forEach(v => RANKS.forEach(([k, , pts, cnt]) => { if (!v[k]) return; t[v[k]] = t[v[k]] || { id: v[k], votes: 0, firsts: 0, seconds: 0, thirds: 0 }; t[v[k]].votes += pts; t[v[k]][cnt]++; }));
  return Object.values(t).sort((a, b) => b.votes - a.votes || b.firsts - a.firsts || b.seconds - a.seconds);
}

/* =====================================================================
   ROUTER
   ===================================================================== */
function route() {
  const h = location.hash.replace(/^#\/?/, '').replace(/(^|\/)head_jury(?=\/|$)/, '$1grand_jury'); /* old links */
  const [path, qs] = h.split('?');
  return { parts: path.split('/').filter(Boolean), q: Object.fromEntries(new URLSearchParams(qs || '')) };
}
const go = (p) => { if (location.hash === '#/' + p) render(); else location.hash = '#/' + p; };
addEventListener('hashchange', () => { closeModal(); render(); scrollTo({ top: 0 }); });
addEventListener('storage', e => { if (e.key === INBOX || e.key === KEY) { if (e.key === KEY) S = load(); render(); } });

const NAV = {
  jury: [['awards', 'Award Categories', 'award'], ['nominees', 'Nominees', 'doc'], ['nominate', 'Nominate', 'plus'], ['ranking', 'Jury Ranking', 'trophy'], ['results', 'Results', 'chart']],
  grand_jury: [['awards', 'Awards', 'award'], ['nominees', 'Nominees', 'users'], ['nominate', 'Nominate', 'plus'], ['comments', 'Jury Comments', 'chat'], ['progress', 'Voting Progress', 'chart'], ['vote', 'Your Vote', 'vote'], ['results', 'Results', 'medal']],
  admin: [['awards', 'Awards', 'award'], ['nominees', 'View Nominees', 'users'], ['vote-control', 'Vote Control', 'gear'], ['comments', 'Jury Comments', 'chat'], ['vote-status', 'Jury Vote Status', 'chart'], ['publish', 'Publish Awards', 'trophy'], ['nominators', 'Nominators', 'link'], ['audit', 'Audit Trail', 'audit'], ['users', 'Manage Users', 'useradd']]
};
const PORTAL = { jury: 'Jury Portal', grand_jury: 'Grand Jury Portal', admin: 'Administration Console' };

function render() {
  const { parts, q } = route();
  APP.dataset.role = ME ? ME.role : '';
  if (!parts.length) return renderRoles();
  if (parts[0] === 'login') return renderLogin(parts[1] || 'jury', q);
  const role = parts[0];
  if (!NAV[role]) return go('');
  if (!ME || ME.role !== role) return go('login/' + role);
  const page = parts[1] || 'awards';
  const P = PAGES[role + '/' + page] || PAGES['*/' + page];
  if (!P) return go(role + '/awards');
  shell(role, page, P(q));
  if (q.n) openDossier(q.n);
}

/* =====================================================================
   ROLE SELECT + SIGN IN
   ===================================================================== */
function renderRoles() {
  APP.innerHTML = `<main class="rs">
    <p class="eb c">Select your role</p>
    <h1>How will you be accessing the platform?</h1>
    <p class="lede">${YEAR}. Review every entry with the applicant's dossier, suggest names, and cast your vote. Every action is recorded.</p>
    <div class="roles">
      ${[['grand_jury', 'Grand Jury Member'], ['jury', 'Jury Member']].map(([r, t]) => `<a class="role" href="#/login/${r}">
        <div class="top"><img src="/kit/logo/repo.svg" alt=""></div>
        <div class="body"><small>I am a</small><h2>${t}</h2><p>${YEAR}</p>
        <div class="go">Sign in <i>${ic('arrow')}</i></div></div></a>`).join('')}
    </div>
    <p class="foot">Secured · Auditable · Enterprise-grade</p>
    <p class="adm"><a href="#/login/admin" class="lnk" style="color:var(--mute)">Administrator sign-in</a></p>
  </main>`;
}

const LOGIN = {
  jury: { title: 'Jury Member', sub: 'Nominee Evaluation & Scoring', org: 'The Repo', steps: ['Sign In', 'Review Nominees', 'Submit Nominations', 'Cast Your Vote'], who: 'Jury Member · The Repo Awards', def: 'Meera Iyer' },
  grand_jury: { title: 'Grand Jury', sub: 'Nominee Validation & Final Vote', org: 'The Repo', steps: ['Sign In', 'Validate Nominees', 'Track Voting', 'Cast Your Vote'], who: 'Grand Jury · The Repo Awards', def: 'Nandini Rao' },
  admin: { title: 'Administrator', sub: 'Platform Administration & Oversight', org: 'KPMG', steps: ['Sign In', 'Manage Awards', 'Review Nominees', 'Publish Results'], who: 'Administrator · KPMG', def: 'Priya Menon' }
};
function renderLogin(role, q) {
  const L = LOGIN[role] || LOGIN.jury, reg = q.mode === 'register' && role === 'admin';
  APP.innerHTML = `<div class="si">
    <aside class="si-l">
      <div class="lg"><img src="/kit/logo/repo.svg" alt=""><b>The Repo</b><span>Awards 2027</span></div>
      <p class="eb">${esc(L.org)}</p>
      <h1>${esc(L.title)}<em>Portal</em></h1>
      <p class="sub">${esc(L.sub)}</p>
      <ol class="steps">${L.steps.map((s, i) => `<li class="${i === 0 ? 'ok1' : ''}">${esc(s)}</li>`).join('')}</ol>
      <p class="saved">Your progress is saved automatically at every step.</p>
      <p class="copy">© 2026 The Repo · Eligibility checks with KPMG in India</p>
    </aside>
    <section class="si-r"><form class="si-f" id="lf" autocomplete="off">
      <button type="button" class="back" data-go="">${ic('left')}Back to role selection</button>
      ${role === 'admin' ? `<div class="seg"><button type="button" aria-pressed="${!reg}" data-go="login/admin">Sign In</button><button type="button" aria-pressed="${reg}" data-go="login/admin?mode=register">Register</button></div>` : ''}
      <h2>${reg ? 'Create an admin account' : 'Sign in to your account'}</h2>
      <p class="who">${esc(L.who)}</p>
      ${reg ? `<label class="fld"><span>Full name</span><input class="in" name="name" required placeholder="Your name"></label>
        <label class="fld"><span>Work email</span><input class="in" name="email" type="email" required placeholder="you@kpmg.com"></label>
        <label class="fld"><span>Organisation</span><select class="sel" name="org"><option>KPMG</option><option>The Repo</option></select></label>` :
        `<label class="fld"><span class="sr">Username</span><div class="inw">${ic('user')}<input class="in" name="name" value="${esc(L.def)}" list="ul" required aria-label="Username"></div></label>
        <datalist id="ul">${S.users.filter(u => u.role === role && u.active).map(u => `<option value="${esc(u.name)}">`).join('')}</datalist>`}
      <label class="fld"><span class="sr">Password</span><div class="inw">${ic('lock')}<input class="in" name="pw" type="password" placeholder="Password" aria-label="Password"><button type="button" class="eye" data-act="peek" aria-label="Show password">${ic('eye')}</button></div></label>
      <p class="err" id="lerr" hidden></p>
      <button class="b blue wide" style="min-height:48px;letter-spacing:.06em">${reg ? 'CREATE ACCOUNT' : 'SIGN IN'}</button>
      ${role === 'admin' && !reg ? `<p style="text-align:center;color:var(--mute);font-size:14px">Don't have an account? <button type="button" class="lnk" data-go="login/admin?mode=register">Register</button></p>` : ''}
      <p class="demo">Demo: any password works. Try ${S.users.filter(u => u.role === role).map(u => `<b>${esc(u.name)}</b>`).join(' or ')}.</p>
    </form></section></div>`;
  $('#lf').onsubmit = e => {
    e.preventDefault();
    const f = new FormData(e.target), name = String(f.get('name') || '').trim();
    let u = S.users.find(x => x.role === role && x.name.toLowerCase() === name.toLowerCase());
    if (reg) {
      u = { id: 'u-' + Date.now().toString(36), name, role: 'admin', org: 'Administrator · ' + f.get('org'), email: f.get('email'), active: true };
      S.users.push(u); ME = u; log('register', { name, role: 'admin', org: f.get('org') });
    } else if (!u || !u.active) {
      const e2 = $('#lerr'); e2.hidden = false; e2.textContent = u ? 'This account is deactivated. Ask an administrator.' : `No ${ROLE_LBL[role]} account called "${name}". Pick one from the list.`; return;
    }
    ME = { id: u.id, name: u.name, role: u.role, org: u.org };
    localStorage.setItem(SKEY, JSON.stringify(ME));
    u.lastActive = now(); log('sign in', { role: u.role }); go(role + '/awards');
  };
}

/* =====================================================================
   SHELL
   ===================================================================== */
const CRUMB = { nominate: 'Nominate', nominators: 'Nominators', awards: 'Awards', nominees: 'Nominees', ranking: 'Jury Ranking', results: 'Results', comments: 'Jury Comments', progress: 'Voting Progress', vote: 'Your Vote', 'vote-control': 'Vote Control', 'vote-status': 'Jury Vote Status', publish: 'Publish Awards', audit: 'Audit Trail', users: 'Manage Users' };
function shell(role, page, body) {
  const pend = nominees().filter(n => n.status === 'pending').length;
  const flags = S.comments.filter(c => c.kind === 'flag' && !c.resolved).length;
  const { q } = route(); const a = q.award && award(q.award);
  APP.innerHTML = `<div class="sh">
    <aside class="side">
      <div class="lg"><img src="/kit/logo/repo.svg" alt=""><b>The Repo</b><span>Awards 2027</span><div class="ttl">${esc(PORTAL[role])}</div></div>
      <div class="me"><div class="av" style="background:${hue(ME.name)}">${esc(initials(ME.name))}</div><div><b>${esc(ME.name)}</b><small>${esc(ME.org || ROLE_LBL[role])}</small></div></div>
      <nav class="nav">${NAV[role].map(([k, t, i]) => `<a href="#/${role}/${k}"${k === page ? ' aria-current="page"' : ''}>${ic(i)}${t}${k === 'nominees' && role !== 'jury' && pend ? `<span class="n">${pend}</span>` : ''}${k === 'comments' && flags ? `<span class="n">${flags}</span>` : ''}</a>`).join('')}
        <a href="#" data-act="signout" class="mout" style="display:none">Sign out</a></nav>
      <div class="out"><button data-act="signout">${ic('out')}Sign Out</button></div>
    </aside>
    <div class="main">
      <div class="crumb">${a && page !== 'awards' ? `<a href="#/${role}/awards">Awards</a><span>›</span><a href="#/${role}/nominees?award=${a.slug}">${esc(a.name)}</a><span>›</span>` : ''}<b>${esc(CRUMB[page] || '')}</b>
        <button class="help" data-act="help" data-page="${page}">${ic('info')}What do I do here?</button></div>
      <div class="pg">${body}</div>
    </div></div>`;
  const after = AFTER[role + '/' + page] || AFTER['*/' + page]; if (after) after(route().q);
}
const head = (title, sub, acts = '') => `<div class="ph"><div><p class="eb">The Repo · ${esc(PORTAL[ME.role])}</p><h1>${title}</h1><p>${sub}</p></div>${acts ? `<div class="acts">${acts}</div>` : ''}</div>`;
const awardPicker = (slug, page, label = 'Select award') => `<div class="picker"><label class="fld"><span>${label}</span><select class="sel" data-pick="${page}">${awards().map(a => `<option value="${a.slug}"${a.slug === slug ? ' selected' : ''}>${esc(a.name)}</option>`).join('')}</select></label></div>`;
const pickAward = q => (q.award && award(q.award)) ? q.award : (sessionStorage.getItem('jury-last-award') && award(sessionStorage.getItem('jury-last-award')) ? sessionStorage.getItem('jury-last-award') : (awards()[0] || {}).slug);

/* =====================================================================
   PAGES
   ===================================================================== */
const PAGES = {}, AFTER = {};
let FAM_FILTER = 'all';

/* ---------- award categories (all roles) ---------- */
PAGES['*/awards'] = () => {
  const role = ME.role, admin = role === 'admin';
  const list = awards().filter(a => FAM_FILTER === 'all' || a.family === FAM_FILTER);
  const all = nominees();
  return head(admin ? 'Award Categories' : role === 'grand_jury' ? 'Awards' : 'Award Categories',
    admin ? `Configure categories for ${YEAR}` : role === 'grand_jury' ? 'Review award categories and their nominees' : 'Select an award to view nominees and cast your vote',
    admin ? `<button class="b" data-act="dossier-all">${ic('doc')}Download Dossier</button><button class="b" data-act="new-award">${ic('plus')}New Award</button>` : '') +
    `<div class="fam">${[['all', 'All awards']].concat(FAMS.map(f => [f.id, f.name])).map(([k, t]) => `<button class="chip" data-fam="${k}" aria-pressed="${FAM_FILTER === k}">${esc(t)}</button>`).join('')}</div>
    <div class="grid">${list.map(a => {
      const s = status(a), n = all.filter(x => x.award === a.slug && x.status === 'active').length, cr = criteriaFor(a).length;
      return `<article class="ac">
        <div class="hd">${admin ? `<span class="st ${s.k}">${s.t}</span>` : `<span class="ico">${ic('award')}</span><span class="st ${s.k}">${s.t}</span>`}${admin ? `<button class="del" data-act="del-award" data-award="${a.slug}" aria-label="Delete ${esc(a.name)}">${ic('trash')}</button>` : ''}</div>
        <div class="fm">${esc(famName(a.family))}</div>
        <h3>${esc(a.name)}</h3><p>${esc(a.line)}</p>
        <div class="meta"><span>${ic('users')}${n} nominee${n === 1 ? '' : 's'}</span>${admin ? `<span>${ic('checkc')}${cr} criteria</span>` : ''}${a.entry === 'none' ? '<span>Jury-chosen</span>' : ''}</div>
        <button class="vn" data-go="${role}/nominees?award=${a.slug}">View nominees ${ic('right')}</button>
      </article>`;
    }).join('') || '<div class="empty"><h3>No awards here</h3></div>'}</div>`;
};
AFTER['*/awards'] = () => {};

/* ---------- nominees (all roles) ---------- */
PAGES['*/nominees'] = q => {
  const slug = pickAward(q); sessionStorage.setItem('jury-last-award', slug);
  const a = award(slug); if (!a) return '<div class="empty"><h3>No awards yet</h3></div>';
  const role = ME.role, s = status(a), c = ctl(slug), tab = q.tab || 'all';
  const vis = visibleFor(slug), act = vis.filter(n => n.status === 'active'), pend = vis.filter(n => n.status === 'pending');
  const shown = role === 'jury' ? vis : (tab === 'pending' ? pend : act);
  const confirmed = (S.confirmations[slug] || []).includes(ME.id);
  const acts = role === 'admin'
    ? `<button class="b" data-act="dossier-award" data-award="${slug}">${ic('doc')}Generate Dossier</button><button class="b gold" data-act="ai-search" data-award="${slug}">${ic('spark')}AI Search</button><button class="b blue" data-act="add-nominee" data-award="${slug}">${ic('plus')}Add Nominee</button>`
    : `<button class="b" data-act="dossier-award" data-award="${slug}">${ic('doc')}Download Dossier</button><button class="b blue" data-act="suggest" data-award="${slug}">${ic('plus')}Suggest Nominee</button>`;
  const sbar = s.k === 'vote' ? `<div class="sbar vote">${ic('checkc')}<b>Voting Open</b>${c.end ? `<small>Closes ${fmt(c.end)}</small>` : ''}</div>`
    : s.k === 'pub' ? `<div class="sbar pub">${ic('trophy')}<b>Results published</b><div class="r"><a class="b sm" href="#/${role}/results">See results</a></div></div>`
    : s.k === 'nom' ? `<div class="sbar nom">${ic('users')}<b>Nominations Open</b><small>Suggest names; voting opens once the Grand Jury has approved them.</small>${role !== 'admin' ? `<div class="r">${confirmed ? `<span class="tag ok">${ic('check')} You confirmed nominations</span>` : `<button class="b sm" data-act="confirm-noms" data-award="${slug}">Confirm Nominations</button>`}</div>` : ''}</div>`
    : `<div class="sbar closed">${ic('lock')}<b>Voting Closed</b>${role !== 'admin' ? `<div class="r">${confirmed ? `<span class="tag ok">${ic('check')} Nominations confirmed</span>` : `<button class="b sm" data-act="confirm-noms" data-award="${slug}">Confirm Nominations</button>`}</div>` : ''}</div>`;
  const cards = shown.map(n => nomCard(n, role)).join('');
  return head('Nominees', role === 'admin' ? 'Manage, approve, and review nominees for each award' : role === 'grand_jury' ? 'Suggest a name — their profile is built for you' : 'Review nominees, or suggest a name — their profile is built for you', acts) +
    awardPicker(slug, 'nominees') +
    `<div class="ban">${ic('award')}<div><b>${esc(a.name)}</b><p>${esc(a.line)}</p></div><div class="ct"><b>${act.filter(n => n.verified).length}</b> / ${act.length}<br>approved</div></div>` +
    (role === 'admin' ? '' : sbar) +
    (role !== 'jury' ? `<div class="tabs"><button class="tab" data-tab="all" aria-pressed="${tab !== 'pending'}">All Nominees (${act.length})</button><button class="tab" data-tab="pending" aria-pressed="${tab === 'pending'}">Pending Approval (${pend.length})</button></div>` : '') +
    (cards ? `<div class="grid">${cards}</div>` : `<div class="empty">${ic('users')}<h3>${tab === 'pending' ? 'Nothing waiting for approval' : 'No nominees yet'}</h3><p>${tab === 'pending' ? 'Names suggested by jurors appear here until the Grand Jury approves them.' : 'Suggest a name, or wait for applications from the Awards form.'}</p></div>`) +
    (role === 'admin' ? '' : votingOpen(slug) ? `<button class="b blue fab" data-go="${role}/${role === 'jury' ? 'ranking' : 'vote'}?award=${slug}">Proceed to voting <i>${ic('arrow')}</i></button>` : s.k === 'pub' ? '' : `<button class="b fab" aria-disabled="true" style="background:var(--soft);color:var(--mute)">${ic('lock')}Voting closed</button>`);
};
function nomCard(n, role) {
  const flags = S.comments.filter(c => c.nominee === n.id && c.kind === 'flag' && !c.resolved).length;
  const src = { applied: ['Applied', 'blue'], 'applied-demo': ['Applied', 'blue'], suggested: ['Nominated by ' + user(n.addedBy).name, ''], nominator: ['Nominated by ' + ((n.nominatedBy || {}).name || 'a nominator'), 'blue'], added: ['Added by admin', ''], ai: ['Found by AI search', ''], shortlist: ['From category shortlist', ''] }[n.source] || ['', ''];
  let ops = '';
  if (role === 'grand_jury') ops = n.status === 'pending' ? `<div class="ops"><button class="b sm blue" data-act="approve-pending" data-id="${n.id}">${ic('check')}Approve</button><button class="b sm danger" data-act="reject" data-id="${n.id}">Reject</button></div>` : `<div class="ops"><button class="b sm" data-act="remove" data-id="${n.id}">${ic('trash')}Remove</button></div>`;
  if (role === 'admin') ops = `<div class="ops">${n.status === 'pending' ? `<button class="b sm blue" data-act="approve-pending" data-id="${n.id}">${ic('check')}Approve</button>` : `<button class="b sm${n.verified ? ' gold' : ''}" data-act="verify" data-id="${n.id}">${ic('shield')}${n.verified ? 'Approved' : 'Approve'}</button>`}<button class="b sm ic" data-act="flag" data-id="${n.id}" aria-label="Flag">${ic('flag')}</button><button class="b sm ic danger" data-act="remove" data-id="${n.id}" aria-label="Delete">${ic('trash')}</button></div>`;
  return `<article class="nc" data-open="${n.id}" tabindex="0">
    ${avatar(n.name)}<h3>${esc(n.name)}</h3><div class="ttl">${esc([n.title, n.company].filter(Boolean).join(' · '))}</div>
    <div class="bio">${esc(n.bio || '')}</div>
    <div class="tags">${src[0] ? `<span class="tag ${src[1]}">${src[0]}</span>` : ''}${n.status === 'pending' ? '<span class="tag warn">Pending approval</span>' : ''}${n.verified ? '<span class="tag ok">Eligibility checked</span>' : ''}${flags ? `<span class="tag bad">${flags} flag${flags > 1 ? 's' : ''}</span>` : ''}</div>
    ${ops}</article>`;
}

/* ---------- ranking / your vote ---------- */
let PICK = {};
PAGES['jury/ranking'] = q => rankingPage(q, 'Jury Ranking', 'Tap to rank your 1st, 2nd and 3rd choice nominees');
PAGES['grand_jury/vote'] = q => rankingPage(q, 'Your Vote', 'Tap to rank your 1st, 2nd and 3rd choice nominees');
function rankingPage(q, title, sub) {
  const slug = pickAward(q); sessionStorage.setItem('jury-last-award', slug);
  const a = award(slug); const role = ME.role, base = role === 'jury' ? 'ranking' : 'vote';
  const mine = (S.votes[slug] || {})[ME.id];
  const top = `<div class="rk-top"><button class="b sm" data-go="${role}/nominees?award=${slug}">${ic('left')}Back</button><span class="pill">${ic('award')}${esc(a.name)}</span></div>`;
  if (mine) return voteRecorded(a, mine);
  if (!votingOpen(slug)) {
    const c = ctl(slug);
    const why = c.published ? 'Results for this award are published.' : (c.voting && !inWindow(c)) ? `Voting runs ${c.start ? 'from ' + fmt(c.start) : ''}${c.end ? ' to ' + fmt(c.end) : ''}.` : 'All jury-suggested nominees must be approved by Grand Jury before voting opens.';
    return head(title, sub) + awardPicker(slug, base) + top + `<div class="sbar closed" style="color:var(--ink2);background:var(--card);border-color:var(--line)">${ic('lock')}<div><b>Voting is closed for this award</b><br><small>${esc(why)}</small></div></div>`;
  }
  const list = nomsFor(slug);
  const P = PICK[slug] || (PICK[slug] = {});
  const need = Math.min(RANKS.length, list.length), filled = RANKS.slice(0, need).filter(r => P[r[0]]).length, step = filled >= need && need >= 2 ? 4 : filled + 1;
  const flow = `<div class="flow">${RANKS.slice(0, Math.max(need, 2)).map(([, l], i) => `<span class="${step >= i + 1 ? 'on' : ''}"><i>${i + 1}</i>Tap your ${l} choice</span><s>→</s>`).join('')}<span class="c">Confirm</span></div>`;
  return head(title, sub) + awardPicker(slug, base) + top + flow +
    `<div class="grid">${list.map(n => {
      const rec = S.custom[n.id] && S.custom[n.id].coi && S.custom[n.id].addedBy === ME.id;
      if (rec) return `<article class="nc rc off">${avatar(n.name)}<h3>${esc(n.name)}</h3><div class="ttl">${esc(n.company || '')}</div><div class="sel">Recused: you declared a connection</div></article>`;
      const c = rankOf(P, n.id), off = !c && step === 4;
      return `<article class="nc rc${c ? ' c' + c : ''}${off ? ' off' : ''}" data-rank="${n.id}" data-award="${slug}" tabindex="0">
        ${c ? `<span class="badge">${rankLbl(c)} Choice</span>` : ''}
        ${avatar(n.name)}<h3>${esc(n.name)}</h3><div class="ttl">${esc(n.title)}</div><div class="ttl">${esc(n.company)}</div>
        <div class="sel">${c ? `${ic('check')} Selected — ${rankLbl(c)} Choice` : off ? 'All ranks filled' : 'Tap to select'}</div>
        <button class="lnk" style="margin-top:10px;font-size:13px" data-open="${n.id}">Read dossier</button></article>`;
    }).join('') || '<div class="empty"><h3>No approved nominees yet</h3></div>'}</div>` +
    (step === 4 ? `<div class="confirmbar"><button class="b blue" data-act="confirm-vote" data-award="${slug}">${ic('send')}Confirm My Vote</button></div>` : list.length < 2 ? '<p class="demo">This award needs at least two approved nominees before you can rank.</p>' : '');
}
function voteRecorded(a, v) {
  return `<div class="done"><div class="ok">${ic('checkc')}</div><h2>Your vote has been recorded</h2>
    <p>Thank you for your participation in ${YEAR}. Recorded ${fmt(v.at)} for <b>${esc(a.name)}</b>.</p>
    ${ballotBox(v)}
    <p style="font-size:14px">You may close this window or continue reviewing other award categories. Votes cannot be changed once confirmed.</p>
    <button class="b blue wide" data-go="${ME.role}/awards">Back to Award Categories</button></div>`;
}

/* ---------- results ---------- */
PAGES['*/results'] = () => {
  const pub = awards().filter(a => ctl(a.slug).published);
  if (!pub.length) return `<div class="empty" style="padding:60px 20px">${ic('lock')}<h3>Results Not Published Yet</h3><p>The admin will publish the final results after voting closes. Check back soon.</p></div>`;
  return head('Results', `${pub.length} of ${awards().length} awards published`) + pub.map(resultCard).join('') +
    (pub.length < awards().length ? `<p class="demo" style="margin-top:16px">${ic('lock')} The other ${awards().length - pub.length} awards are not published yet.</p>` : '');
};
function resultCard(a) {
  const t = tally(a.slug), w = t[0] && nomById(t[0].id);
  return `<div class="res"><span class="st pub">${esc(famName(a.family))}</span><h3 style="margin:10px 0 0;font-weight:500;font-size:20px">${esc(a.name)}</h3>
    ${w ? `<div class="w">${avatar(w.name)}<div><small style="color:var(--gold);font:500 11px var(--mono);letter-spacing:.08em;text-transform:uppercase">Winner</small><b>${esc(w.name)}</b><span style="color:var(--mute)">${esc(w.title)} · ${esc(w.company)}</span></div></div>` : '<p class="demo">No votes were cast.</p>'}
    ${t.slice(1, 3).map((r, i) => { const n = nomById(r.id); return n ? `<div class="choice"><span class="m ${i === 0 ? 's' : ''}" style="${i ? 'background:#b4703e' : ''}">${i + 2}</span><div><b>${esc(n.name)}</b><em>${esc(n.company)} · ${r.votes} point${r.votes !== 1 ? 's' : ''}</em></div></div>` : ''; }).join('')}
    <p style="color:var(--mute);font-size:13px;margin:10px 0 0">Published ${fmt(ctl(a.slug).publishedAt)}</p></div>`;
}

/* ---------- jury comments (grand jury + admin) ---------- */
let CM_FILTER = 'all';
PAGES['*/comments'] = () => {
  if (ME.role === 'jury') return go('jury/awards');
  const list = S.comments.filter(c => CM_FILTER === 'all' || (CM_FILTER === 'flag' ? c.kind === 'flag' && !c.resolved : c.kind === CM_FILTER)).slice().sort((a, b) => b.at.localeCompare(a.at));
  const by = {}; list.forEach(c => (by[c.award] = by[c.award] || []).push(c));
  return head('Jury Comments', 'Assessment notes and concerns from the jury, by award') +
    `<div class="tabs">${[['all', 'All'], ['note', 'Notes'], ['flag', 'Open flags']].map(([k, t]) => `<button class="tab" data-cm="${k}" aria-pressed="${CM_FILTER === k}">${t} (${S.comments.filter(c => k === 'all' || (k === 'flag' ? c.kind === 'flag' && !c.resolved : c.kind === k)).length})</button>`).join('')}</div>` +
    (Object.keys(by).length ? Object.entries(by).map(([slug, cs]) => `<p class="grp">${esc((award(slug) || { name: slug }).name)}</p>` + cs.map(commentRow).join('')).join('') : `<div class="empty">${ic('chat')}<h3>No comments yet</h3><p>Notes jurors add in a nominee's dossier show up here.</p></div>`);
};
function commentRow(c) {
  const u = user(c.by), n = nomById(c.nominee);
  return `<div class="cm ${c.kind === 'flag' ? 'flag' : ''} ${c.resolved ? 'resolved' : ''}"><div class="hd"><span class="who"><span class="av" style="background:${hue(u.name)}">${esc(initials(u.name))}</span>${esc(u.name)}</span><span class="rl ${u.role}">${esc(u.role)}</span>${c.kind === 'flag' ? `<span class="tag bad">${ic('flag')} Concern${c.resolved ? ' · resolved' : ''}</span>` : ''}<span class="ts">${ic('clock')}${fmt(c.at)}</span></div>
    <p>${esc(c.text)}</p><div style="display:flex;gap:12px;flex-wrap:wrap">${n ? `<button class="lnk" data-open="${n.id}">On ${esc(n.name)}'s dossier</button>` : ''}${c.kind === 'flag' && !c.resolved && ME.role !== 'jury' ? `<button class="lnk" data-act="resolve" data-id="${c.id}">Mark resolved</button>` : ''}</div></div>`;
}

/* ---------- voting progress (grand jury) ---------- */
let OPEN = {};
PAGES['grand_jury/progress'] = () => {
  const vs = voters();
  return head('Voting Progress', "Tap an award to see who's voted and who's still pending", `<button class="b" data-act="refresh">${ic('refresh')}Refresh</button>`) +
    `<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,420px),1fr))">${awards().map(a => {
      const V = S.votes[a.slug] || {}, n = vs.filter(u => V[u.id]).length, pct = vs.length ? Math.round(n / vs.length * 100) : 0, o = OPEN[a.slug];
      return `<div class="pc${o ? ' open' : ''}"><div class="row" data-prog="${a.slug}"><span class="ico">${ic('award')}</span><h3>${esc(a.name)}</h3><span class="st ${status(a).k}">${status(a).t}</span>${ic('chev', 'chev')}</div>
        <div class="num"><b>${pct}%</b><small>${n} of ${vs.length} voted</small></div><div class="bar"><i style="width:${pct}%"></i></div>
        ${o ? `<div class="voters">${vs.map(u => `<div class="voter"><span class="av" style="background:${hue(u.name)}">${esc(initials(u.name))}</span>${esc(u.name)} <small style="color:var(--mute)">${ROLE_LBL[u.role]}</small><span>${V[u.id] ? `<span class="tag ok">Voted · ${fmtD(V[u.id].at)}</span>` : '<span class="tag warn">Pending</span>'}</span></div>`).join('')}</div>` : ''}</div>`;
    }).join('')}</div>`;
};

/* ---------- vote control (admin) ---------- */
let DRAFT = {};
PAGES['admin/vote-control'] = () => head('Vote Control', 'Control when jury and grand jury can nominate and vote, per award category') +
  awards().map(a => {
    const c = { ...ctl(a.slug), ...(DRAFT[a.slug] || {}) }, dirty = !!DRAFT[a.slug];
    const sv = c.published ? ['pub', 'Results published'] : c.voting ? ['vote', 'Voting Open'] : ['closed', 'Voting Closed'];
    return `<section class="vc"><div class="top"><div><h3>${esc(a.name)}</h3><p>${esc(a.line)}</p></div><button class="b sm blue" data-act="save-vc" data-award="${a.slug}"${dirty ? '' : ' disabled'}>SAVE</button></div>
      <div class="cols"><div class="cell"><div class="tg">${ic('vote')}<div><b>Voting Enabled</b><small>Allow jury to cast votes</small></div><button class="sw" role="switch" aria-checked="${!!c.voting}" data-sw="voting" data-award="${a.slug}" aria-label="Voting enabled"></button></div></div>
        <div class="cell"><div class="tg">${ic('edit')}<div><b>Nominations Open</b><small>Allow adding/editing nominees</small></div><button class="sw" role="switch" aria-checked="${!!c.nominations}" data-sw="nominations" data-award="${a.slug}" aria-label="Nominations open"></button></div></div>
        <div class="cell"><label class="fld" style="margin:0"><span>${ic('cal')} Voting start</span><input class="in" type="datetime-local" value="${esc(c.start)}" data-dt="start" data-award="${a.slug}"></label></div>
        <div class="cell"><label class="fld" style="margin:0"><span>${ic('clock')} Voting end</span><input class="in" type="datetime-local" value="${esc(c.end)}" data-dt="end" data-award="${a.slug}"></label></div></div>
      <div class="chips"><span class="st ${sv[0]}">${sv[1]}</span><span class="st ${c.nominations ? 'nom' : 'closed'}">${c.nominations ? 'Nominations Open' : 'Nominations Closed'}</span>${c.voting && !inWindow(c) ? '<span class="st pend">Outside voting window</span>' : ''}${dirty ? '<span class="dirty">Unsaved changes</span>' : ''}</div></section>`;
  }).join('');

/* ---------- jury vote status (admin) ---------- */
let VS_TAB = 'top';
PAGES['admin/vote-status'] = q => {
  const slug = pickAward(q); const a = award(slug), t = tally(slug), vs = voters(), V = S.votes[slug] || {};
  const tabs = [['top', 'Top 3 Rankings'], ['scores', 'Vote Scores'], ['log', 'Activity Log'], ['members', 'Jury Members']];
  let body = '';
  if (VS_TAB === 'top') body = `<div class="rv"><div class="hd"><span class="ico">${ic('medal')}</span><div><b>${esc(a.name)}</b><small>Aggregate votes from all jury members · ${Object.keys(V).length} of ${vs.length} voted</small></div></div>
    <div class="bd">${t.length ? t.slice(0, 3).map((r, i) => { const n = nomById(r.id); return `<div class="rrow"><span class="pos p${i + 1}">${i + 1}</span><div><b>${esc(n ? n.name : r.id)}</b><small>${esc(n ? n.company : '')}</small><div class="bar"><i style="width:${Math.round(r.votes / Math.max(1, vs.length * 3) * 100)}%"></i></div></div><div class="sc"><b>${r.votes}</b>point${r.votes !== 1 ? 's' : ''} · ${r.firsts} first</div></div>`; }).join('') : '<p style="text-align:center;color:var(--mute);padding:30px 0">No votes submitted yet for this award.</p>'}</div>
    <p class="note">Each jury member picks a 1st, 2nd and 3rd choice. A 1st choice earns 3 points, a 2nd choice 2 and a 3rd choice 1. The nominee with the most points ranks highest. Ties go to the most 1st choices, then the most 2nd choices.</p></div>`;
  if (VS_TAB === 'scores') body = `<div class="tw"><table class="tbl"><thead><tr><th>Nominee</th>${vs.map(u => `<th>${esc(u.name)}</th>`).join('')}<th>1st</th><th>2nd</th><th>3rd</th><th>Points</th></tr></thead><tbody>${nomsFor(slug).map(n => { const r = t.find(x => x.id === n.id) || { votes: 0, firsts: 0, seconds: 0, thirds: 0 }; return `<tr><td><b style="font-weight:500">${esc(n.name)}</b><br><small style="color:var(--mute)">${esc(n.company)}</small></td>${vs.map(u => { const v = V[u.id]; return `<td>${v ? (v.first === n.id ? '<span class="tag" style="background:var(--gold-bg);color:var(--gold)">1st</span>' : v.second === n.id ? '<span class="tag">2nd</span>' : v.third === n.id ? '<span class="tag">3rd</span>' : '·') : '<span style="color:var(--faint)">—</span>'}</td>`; }).join('')}<td>${r.firsts}</td><td>${r.seconds}</td><td>${r.thirds}</td><td><b>${r.votes}</b></td></tr>`; }).join('')}</tbody></table></div><p class="demo">— means that juror has not voted yet. Ballots stay sealed from other jurors until results are published.</p>`;
  if (VS_TAB === 'log') { const rows = S.audit.filter(e => JSON.stringify(e.details || {}).includes(slug) || (e.details && e.details.award_id === slug)).slice().reverse(); body = rows.length ? auditTable(rows) : `<div class="empty"><h3>No activity on this award yet</h3></div>`; }
  if (VS_TAB === 'members') body = `<div class="tw"><table class="tbl"><thead><tr><th>Juror</th><th>Role</th><th>Confirmed nominations</th><th>Vote</th><th>Comments</th></tr></thead><tbody>${vs.map(u => `<tr><td><span class="who"><span class="av" style="background:${hue(u.name)}">${esc(initials(u.name))}</span>${esc(u.name)}</span></td><td><span class="rl ${u.role}">${u.role}</span></td><td>${(S.confirmations[slug] || []).includes(u.id) ? '<span class="tag ok">Yes</span>' : '<span class="tag">Not yet</span>'}</td><td>${V[u.id] ? `<span class="tag ok">Voted · ${fmtD(V[u.id].at)}</span>` : '<span class="tag warn">Pending</span>'}</td><td>${S.comments.filter(c => c.by === u.id && c.award === slug).length}</td></tr>`).join('')}</tbody></table></div>`;
  return head('Jury Vote Status', 'Track rankings, jury activity, and member participation', `<button class="b" data-act="refresh">${ic('refresh')}Refresh</button>`) +
    `<div class="tabs">${tabs.map(([k, l]) => `<button class="tab" data-vs="${k}" aria-pressed="${VS_TAB === k}">${l}</button>`).join('')}</div>` + awardPicker(slug, 'vote-status') + body;
};

/* ---------- publish (admin) ---------- */
PAGES['admin/publish'] = () => {
  const list = awards(), pub = list.filter(a => ctl(a.slug).published).length, ready = list.filter(a => !ctl(a.slug).published && !votingOpen(a.slug) && tally(a.slug).length).length;
  return head('Publish Awards', 'Close voting, check the result, then publish it to the jury and, on the night, to the site') +
    `<div class="kpis"><div class="kpi"><b>${pub}</b><small>Published</small></div><div class="kpi"><b>${ready}</b><small>Ready to publish</small></div><div class="kpi"><b>${list.filter(a => votingOpen(a.slug)).length}</b><small>Voting still open</small></div><div class="kpi"><b>${list.length}</b><small>Awards</small></div></div>` +
    `<div class="tw"><table class="tbl"><thead><tr><th>Award</th><th>Status</th><th>Votes in</th><th>Leading</th><th></th></tr></thead><tbody>${list.map(a => {
      const c = ctl(a.slug), t = tally(a.slug), w = t[0] && nomById(t[0].id), vin = Object.keys(S.votes[a.slug] || {}).length, s = status(a);
      const btn = c.published ? `<button class="b sm" data-act="unpublish" data-award="${a.slug}">Unpublish</button>` : votingOpen(a.slug) ? `<button class="b sm" disabled title="Close voting first">Close voting first</button>` : t.length ? `<button class="b sm blue" data-act="publish" data-award="${a.slug}">${ic('trophy')}Publish</button>` : `<button class="b sm" disabled>No votes</button>`;
      return `<tr><td><b style="font-weight:500">${esc(a.name)}</b><br><small style="color:var(--mute)">${esc(famName(a.family))}</small></td><td><span class="st ${s.k}">${s.t}</span></td><td>${vin} of ${voters().length}</td><td>${w ? `${esc(w.name)} <small style="color:var(--mute)">· ${t[0].votes} points</small>` : '<span style="color:var(--faint)">—</span>'}</td><td style="text-align:right">${btn}</td></tr>`;
    }).join('')}</tbody></table></div>`;
};

/* ---------- audit trail (admin) ---------- */
let AU = { q: '', role: '', action: '' };
function auditRows() {
  const apps = packets().filter(p => p.live).map(p => ({ at: p.submittedAt, by: 'applicant:' + p.applicant.name, role: 'applicant', action: 'submit application', details: { ref: p.id, awards: (p.categories || []).map(c => c.slug), answered_with: p.answeredWith } }));
  const nm = (window.RepoNominators ? RepoNominators.inbox() : []).map(x => ({ at: x.at, by: 'nominator:' + x.nominatedBy.name, role: 'nominator', action: 'submit nomination', details: { name: x.name, award_id: x.award, link_id: x.nominatedBy.id, organisation: x.nominatedBy.org } }));
  return S.audit.concat(apps, nm).slice().sort((a, b) => String(b.at).localeCompare(String(a.at)));
}
const whoName = by => String(by).startsWith('applicant:') ? by.slice(10) : String(by).startsWith('nominator:') ? by.slice(10) : by === 'system' ? 'System' : user(by).name;
function auditTable(rows) {
  return `<div class="tw"><table class="tbl"><thead><tr><th>User</th><th>Role</th><th>Action</th><th>Details</th><th>When</th></tr></thead><tbody>${rows.map(e => { const n = whoName(e.by); return `<tr><td><span class="who"><span class="av" style="background:${hue(n)}">${esc(initials(n))}</span>${esc(n)}</span></td><td><span class="rl ${e.role}">${esc(e.role)}</span></td><td><span class="ax">${esc(e.action)}</span></td><td class="js">${esc(JSON.stringify(e.details || {}))}</td><td><span class="ts">${ic('clock')}${fmt(e.at)}</span></td></tr>`; }).join('')}</tbody></table></div>`;
}
PAGES['admin/audit'] = () => {
  const all = auditRows();
  const rows = all.filter(e => (!AU.role || e.role === AU.role) && (!AU.action || e.action === AU.action) && (!AU.q || (whoName(e.by) + ' ' + e.action + ' ' + JSON.stringify(e.details)).toLowerCase().includes(AU.q.toLowerCase())));
  const acts = [...new Set(all.map(e => e.action))].sort();
  return head('Audit Trail', 'Every action on the platform: who did it, what changed and when. Entries cannot be edited or deleted.', `<button class="b" data-act="export-audit">${ic('down')}Export CSV</button>`) +
    `<div class="filters"><input class="in" type="search" placeholder="Search user, action or detail" value="${esc(AU.q)}" data-au="q" aria-label="Search audit trail">
      <select class="sel" data-au="role" aria-label="Role"><option value="">All roles</option>${['admin', 'grand_jury', 'jury', 'nominator', 'applicant'].map(r => `<option${AU.role === r ? ' selected' : ''}>${r}</option>`).join('')}</select>
      <select class="sel" data-au="action" aria-label="Action"><option value="">All actions</option>${acts.map(a => `<option${AU.action === a ? ' selected' : ''}>${esc(a)}</option>`).join('')}</select></div>
    <p style="color:var(--mute);font-size:13px;margin:0 0 10px">${rows.length} of ${all.length} entries</p>` + auditTable(rows);
};

/* ---------- nominate anyone (jury + grand jury) ---------- */
PAGES['*/nominate'] = q => {
  if (ME.role === 'admin') return go('admin/nominators');
  const mine = nominees().filter(n => n.source === 'suggested' && n.addedBy === ME.id).concat(Object.values(S.custom).filter(c => c.addedBy === ME.id && (S.nom[c.id] || {}).status === 'removed').map(c => ({ ...c, status: 'removed' })));
  const slug = q.award && award(q.award) ? q.award : '';
  return head('Nominate', 'Nominate anyone you think should be in front of the jury, for any award, at any time') +
    `<div class="nomwrap"><form class="box nomf" id="nomf">
      <label class="fld"><span>Award</span><select class="sel" name="award" required><option value="">Choose an award</option>${FAMS.map(f => `<optgroup label="${esc(f.name)}">${awards().filter(a => a.family === f.id).map(a => `<option value="${a.slug}"${a.slug === slug ? ' selected' : ''}>${esc(a.name)}${ctl(a.slug).nominations ? '' : ' · nominations closed'}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <div class="two"><label class="fld"><span>Full name</span><input class="in" name="name" required></label><label class="fld"><span>Role</span><input class="in" name="title" required placeholder="Co-founder & CEO"></label></div>
      <div class="two"><label class="fld"><span>Company or organisation</span><input class="in" name="org"></label><label class="fld"><span>City (optional)</span><input class="in" name="city"></label></div>
      <label class="fld"><span>LinkedIn, website or email (optional)</span><input class="in" name="link" placeholder="linkedin.com/in/…"></label>
      <label class="fld"><span>Why them?</span><textarea class="ta" name="why" required rows="4" placeholder="What did they do this year, and why does it fit this award?"></textarea></label>
      <label class="fld" style="display:flex;gap:10px;align-items:flex-start"><input type="checkbox" name="coi" style="margin-top:3px"><span style="text-transform:none;letter-spacing:0;font:inherit;font-size:14px;color:var(--ink2)">I have a personal or financial connection to this person. (You can still nominate; you will be recused from voting on them.)</span></label>
      <p class="demo" style="margin:0 0 14px">${ME.role === 'grand_jury' ? 'Your nominations go straight onto the list.' : 'The Grand Jury approves every nomination before voting opens. If nominations for the award are closed, the Grand Jury can still accept it.'} We build a profile from public data and invite the person to apply, so the jury gets their own answers too.</p>
      <button class="b blue">${ic('plus')}Nominate</button></form>
      <div><p class="grp" style="margin-top:0">Your nominations (${mine.length})</p>${mine.length ? mine.map(n => `<div class="cm"><div class="hd"><span class="who"><span class="av" style="background:${hue(n.name)}">${esc(initials(n.name))}</span>${esc(n.name)}</span><span class="tag ${n.status === 'active' ? 'ok' : n.status === 'removed' ? 'bad' : 'warn'}" style="margin-left:auto">${n.status === 'active' ? 'On the list' : n.status === 'removed' ? 'Not accepted' : 'Waiting for Grand Jury'}</span></div><p style="color:var(--mute);font-size:14px">${esc(n.title || '')}${n.company ? ' · ' + esc(n.company) : ''} · ${esc((award(n.award) || {}).name || n.award)}</p>${n.status !== 'removed' ? `<button class="lnk" data-open="${n.id}">Open dossier</button>` : ''}</div>`).join('') : `<div class="empty" style="padding:30px 16px">${ic('users')}<p>Nobody yet. Anyone you nominate shows up here with where it stands.</p></div>`}</div></div>`;
};
AFTER['*/nominate'] = () => {
  const f = $('#nomf'); if (!f) return;
  f.onsubmit = e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(f)); const a = award(d.award);
    const id = 'sg-' + Date.now().toString(36), grandj = ME.role === 'grand_jury';
    S.custom[id] = { id, award: d.award, name: d.name.trim(), title: d.title.trim(), company: d.org.trim(), city: d.city.trim(), source: 'suggested', status: grandj ? 'active' : 'pending', verified: false, addedBy: ME.id, at: now(), coi: !!d.coi,
      dossier: { about: [`${d.title.trim()}${d.org ? ', ' + d.org.trim() : ''}.`, d.city ? `Based in ${d.city.trim()}.` : '', d.link ? `Profile: ${d.link.trim()}` : 'Public profile matched by name; confirm it is the right person.', 'Profile built from public data: check before relying on it.'].filter(Boolean), rationale: [d.why.trim()], activity: [] } };
    log('nominate', { name: d.name.trim(), award_id: d.award, nominated_by: ME.name, conflict_declared: !!d.coi, nominations_open: ctl(d.award).nominations });
    toast(grandj ? `${d.name} added to ${a.name}` : `${d.name} nominated for ${a.name}. The Grand Jury will review it.`); render();
  };
};

/* ---------- nominator links (admin) ---------- */
PAGES['admin/nominators'] = () => {
  const inb = window.RepoNominators ? RepoNominators.inbox() : [];
  return head('Nominators', 'Industry leaders who are not on the jury, each with a private link to nominate people', `<button class="b blue" data-act="new-nominator">${ic('plus')}New nominator link</button>`) +
    `<div class="kpis"><div class="kpi"><b>${S.nominators.filter(n => n.active).length}</b><small>Active links</small></div><div class="kpi"><b>${inb.length}</b><small>Nominations received</small></div><div class="kpi"><b>${inb.filter(x => (S.nom[x.id] || {}).status === 'active').length}</b><small>Accepted by Grand Jury</small></div></div>
    <div class="tw"><table class="tbl"><thead><tr><th>Nominator</th><th>Awards</th><th>Used</th><th>Created</th><th>Status</th><th></th></tr></thead><tbody>${S.nominators.map(n => { const used = inb.filter(x => x.nominatedBy.id === n.id).length; return `<tr><td><span class="who"><span class="av" style="background:${hue(n.name)}">${esc(initials(n.name))}</span><span>${esc(n.name)}<br><small style="color:var(--mute);font-weight:400">${esc(n.org || '')}</small></span></span></td><td style="font-size:13px;color:var(--mute);max-width:240px">${n.awards.length ? n.awards.map(sl => esc((award(sl) || { name: sl }).name)).join(', ') : 'Any award'}</td><td>${used}${n.limit ? ' of ' + n.limit : ''}</td><td style="font-size:13px;color:var(--mute)">${fmtD(n.createdAt)}</td><td>${n.active ? '<span class="tag ok">Active</span>' : '<span class="tag bad">Revoked</span>'}</td><td style="text-align:right;white-space:nowrap">${n.active ? `<button class="b sm" data-act="copy-link" data-id="${n.id}">${ic('copy')}Copy link</button> <a class="b sm" href="${esc(RepoNominators.url(n))}" target="_blank" rel="noopener">Open</a> ` : ''}<button class="b sm${n.active ? ' danger' : ''}" data-act="toggle-nominator" data-id="${n.id}">${n.active ? 'Revoke' : 'Restore'}</button></td></tr>`; }).join('')}</tbody></table></div>
    <p class="grp">Nominations from these links (${inb.length})</p>${inb.length ? `<div class="grid">${inb.slice().reverse().map(x => { const n = nomById(x.id); return n ? nomCard(n, 'admin') : ''; }).join('')}</div>` : `<div class="empty" style="padding:30px 16px"><p>Nothing yet. Each nomination waits for the Grand Jury before voting.</p></div>`}
    <p class="demo">Each link is private to one person: it shows only the nominate form, with no Repo platform around it, and you can revoke it at any time. Prototype: nominations made on another device are not shared yet, because everything is saved in the browser.</p>`;
};
function nominatorModal() {
  const w = modal(mh('New nominator link', 'For an industry leader who is not on the jury') + `<form id="nmf"><div class="mb">
    <label class="fld"><span>Full name</span><input class="in" name="name" required></label>
    <label class="fld"><span>Role and organisation</span><input class="in" name="org" placeholder="Founder, Acme"></label>
    <label class="fld"><span>Email (optional)</span><input class="in" name="email" type="email"></label>
    <label class="fld"><span>Awards they can nominate for</span><select class="sel" name="awards" multiple size="6">${awards().map(a => `<option value="${a.slug}">${esc(a.name)}</option>`).join('')}</select><small style="color:var(--mute)">Leave empty for any award. Ctrl/Cmd-click to pick several.</small></label>
    <label class="fld"><span>Most nominations</span><select class="sel" name="limit"><option value="3">3</option><option value="5" selected>5</option><option value="10">10</option><option value="0">No limit</option></select></label></div>
    <div class="mf"><button class="b blue grow">${ic('link')}Create link</button><button type="button" class="b" data-act="close">Cancel</button></div></form>`);
  $('#nmf', w).onsubmit = e => {
    e.preventDefault(); const f = e.target; const n = { id: 'nm-' + Date.now().toString(36), name: f.elements.name.value.trim(), org: f.org.value.trim(), email: f.email.value.trim(), awards: [...f.awards.selectedOptions].map(o => o.value), limit: +f.limit.value, active: true, createdAt: now(), invitedBy: ME.id };
    S.nominators.push(n); log('create nominator link', { name: n.name, organisation: n.org, awards: n.awards.length ? n.awards : 'any', limit: n.limit || 'none' });
    const url = RepoNominators.url(n);
    $('.md', w).innerHTML = mh('Link ready', esc(n.name)) + `<div class="mb"><p style="margin-top:0">Send this private link to ${esc(n.name.split(' ')[0])}. It opens a simple nominate form, nothing else.</p><input class="in" readonly value="${esc(url)}" onclick="this.select()"></div><div class="mf"><button class="b blue grow" data-act="copy-link" data-id="${n.id}">${ic('copy')}Copy link</button><button class="b" data-act="close">Done</button></div>`;
    render();
  };
}

/* ---------- manage users (admin) ---------- */
PAGES['admin/users'] = () => head('Manage Users', 'Who can sign in, in which role, and whether they count towards the voting panel', `<button class="b blue" data-act="add-user">${ic('plus')}Add user</button>`) +
  `<div class="tw"><table class="tbl"><thead><tr><th>Name</th><th>Role</th><th>Email</th><th>Panel</th><th>Votes cast</th><th>Last active</th><th></th></tr></thead><tbody>${S.users.map(u => `<tr><td><span class="who"><span class="av" style="background:${hue(u.name)}">${esc(initials(u.name))}</span>${esc(u.name)}</span></td><td><span class="rl ${u.role}">${u.role}</span></td><td style="color:var(--mute)">${esc(u.email || '')}</td><td>${u.role === 'admin' ? '—' : u.reserve ? '<span class="tag">Reserve</span>' : '<span class="tag ok">Voting</span>'}</td><td>${Object.values(S.votes).filter(v => v[u.id]).length}</td><td style="color:var(--mute);font-size:13px">${u.lastActive ? fmt(u.lastActive) : '—'}</td><td style="text-align:right;white-space:nowrap">${u.role !== 'admin' ? `<button class="b sm" data-act="toggle-reserve" data-id="${u.id}">${u.reserve ? 'Add to panel' : 'Make reserve'}</button> ` : ''}${u.id !== ME.id ? `<button class="b sm${u.active ? ' danger' : ''}" data-act="toggle-user" data-id="${u.id}">${u.active ? 'Deactivate' : 'Reactivate'}</button>` : '<span class="tag blue">You</span>'}</td></tr>`).join('')}</tbody></table></div>
  <p class="demo">The voting panel is everyone marked "Voting". Progress shows "x of ${voters().length} voted" against this panel.</p>`;

/* =====================================================================
   DOSSIER
   ===================================================================== */
function dossierData(n) {
  const p = n.packet && PK[n.packet] ? PK[n.packet] : null;
  const d = (S.custom[n.id] && S.custom[n.id].dossier) || n.dossier || (p && p.dossier) || {};
  const ap = p ? p.applicant : {}, co = p ? p.company : {};
  const about = d.about || (p ? [
    `${ap.title || n.title}${co.name ? '' : ''}.`,
    co.name ? `${co.name}: ${co.oneLiner || ''} Founded ${co.founded || '—'}${co.registeredIn ? ', registered in ' + co.registeredIn : ''}, ${co.team || 'team size not given'}${co.stage ? ', ' + co.stage : ''}.` : '',
    ap.city ? `Based in ${ap.city}.` : '',
    co.sector ? `Sector: ${co.sector}.` : ''
  ].filter(Boolean) : [`${n.title || ''}${n.company ? ', ' + n.company : ''}.`, 'Profile built from public data: check before relying on it.']);
  const cats = p ? (n.cat ? [n.cat] : (p.categories || [])) : [];
  const firstSentence = s => (String(s || '').match(/^.*?[.!?](\s|$)/) || [String(s || '')])[0].trim();
  const rationale = d.rationale && !p ? d.rationale : cats.flatMap(c => (c.answers || []).map(a => { const t = (a.items || []).find(i => i.type === 'text' && i.value); return t ? `${a.step}: ${firstSentence(t.value)}` : null; })).filter(Boolean);
  return { p, d, ap, co, about, rationale: rationale.length ? rationale : (d.rationale || []), activity: d.activity || [], signals: d.signals || [], cats };
}
const val = v => v == null || v === '' ? null : typeof v === 'object' ? (Array.isArray(v) ? v.filter(r => r.c).map(r => `${r.c} (${r.y}) · ${r.s}`).join('; ') : v.file ? v.file : v.video ? v.name : v.name ? `${v.name}${v.role ? ', ' + v.role : ''}` : JSON.stringify(v)) : String(v);
function dossierHTML(n, forPrint) {
  const D = dossierData(n), a = award(n.award) || { name: n.award };
  const age = D.ap.born ? 2027 - Number(D.ap.born) : null;
  const notes = S.comments.filter(c => c.nominee === n.id);
  const checks = D.p ? [
    [!!D.p.incorporation, 'Certificate of incorporation or DPIIT recognition', D.p.incorporation ? D.p.incorporation.file : 'Not uploaded'],
    [!!D.p.introVideo, 'Intro video', D.p.introVideo ? `${D.p.introVideo.name}${D.p.introVideo.seconds ? ' · ' + Math.round(D.p.introVideo.seconds) + 's' : ''}` : 'Not added'],
    [!!age, 'Age in 2027', age ? `${age} (born ${D.ap.born}) · checked against KPMG's age band` : 'Year of birth missing'],
    [/india|bengaluru|mumbai|delhi|pune|chennai|hyderabad|kolkata|jaipur|surat|kochi|lucknow|indore|nashik|coimbatore|ahmedabad|gurugram|thiruvananthapuram/i.test(D.co.registeredIn || D.ap.city || ''), 'Built in India', D.co.registeredIn || D.ap.city || 'Unknown'],
    [!!(D.p.consent && (D.p.consent.jury || D.p.consent.ai)), 'Consent to jury review and AI processing', D.p.consent && D.p.consent.jury ? 'Given' : 'Not recorded'],
    [!!(D.p.declaration && D.p.declaration.a), 'Declaration signed', D.p.declaration && D.p.declaration.a ? 'Yes' : 'No']
  ] : [[false, 'No application on file', n.source === 'suggested' ? 'Suggested by a juror; ask them to apply' : 'Added without an application'], [n.verified, 'Eligibility checked by admin', n.verified ? 'Yes' : 'Not yet']];
  const files = D.cats.flatMap(c => (c.answers || []).flatMap(x => (x.items || []).filter(i => i.type !== 'text' && i.value).map(i => [i.label, val(i.value), i.type])));
  const ev = { file: 'doc', video: 'play', link: 'link', person: 'user', table: 'chart', yesno: 'check' };
  return `<div class="ds">
    <div class="dh"><p class="eb">${esc(a.name)}</p>${avatar(n.name)}<div><h2>${esc(n.name)}</h2><div class="co">${esc(n.company || '')}<br>${esc(n.title || '')}</div>
      <div class="tags">${D.p ? `<span class="tag blue">Applied · ${esc(D.p.id)}${D.p.answeredWith ? ' · ' + esc(D.p.answeredWith) : ''}</span>` : `<span class="tag">${n.source === 'ai' ? 'Found by AI search' : n.source === 'suggested' ? 'Nominated by ' + esc(user(n.addedBy).name) + ' (' + esc(ROLE_LBL[user(n.addedBy).role] || 'jury') + ')' : n.source === 'nominator' ? 'Nominated by ' + esc(n.nominatedBy.name) + (n.nominatedBy.org ? ', ' + esc(n.nominatedBy.org) : '') + ' · not on the jury' : 'Added by admin'}</span>`}${n.status === 'pending' ? '<span class="tag warn">Pending Grand Jury approval</span>' : ''}${n.verified ? '<span class="tag ok">Eligibility checked</span>' : ''}${D.ap.city ? `<span class="tag">${esc(D.ap.city)}</span>` : ''}${D.p && D.p.live ? '<span class="tag ok">Live from the Awards form</span>' : ''}</div></div>
      ${forPrint ? '' : `<div class="tools"><button class="b sm ic" data-act="dossier-one" data-id="${n.id}" aria-label="Download dossier">${ic('down')}</button><button class="b sm ic" data-act="close" aria-label="Close">${ic('x')}</button></div>`}</div>
    <div class="db">
      <h4>About the nominee:</h4><ul>${D.about.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      ${D.signals.length ? `<div class="srcs" style="margin-top:12px">${D.signals.map(s => `<span class="tag blue">${esc(s)}</span>`).join('')}</div>` : ''}
      <h4>Selection rationale: <small>AI summary against the award's criteria · draft, check against the answers below</small></h4>
      <div class="aibox"><ul style="margin-top:10px">${(D.rationale.length ? D.rationale : ['No application answers yet. Ask the nominee to apply, or add notes below.']).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      ${D.activity.length ? `<h4>Recent activity:</h4><ul>${D.activity.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${D.cats.map(c => `<h4>In their own words · ${esc(c.name)} <small>${esc(c.family || '')} · ${(c.answers || []).length} criteria</small></h4>` + (c.answers || []).map(x => `<div class="qa"><b>${esc(x.step)}</b><small>${x.assesses ? `<span class="tag" style="margin-right:6px">Judged on ${esc(x.assesses)}</span>` : ''}${esc(x.question)}${x.draftQuestion ? ' (draft question)' : ''}</small>
        ${(x.items || []).map(i => i.type === 'text' ? `<div class="ans">${i.value ? esc(i.value) : '<span style="color:var(--red)">Not answered</span>'}</div>` : `<div class="ev">${ic(ev[i.type] || 'doc')}<b style="font-weight:500">${esc(i.label)}</b><span>${val(i.value) ? esc(val(i.value)) : 'Not added'}</span></div>`).join('')}</div>`).join('')).join('')}
      <h4>Eligibility & evidence checks:</h4><div class="chk">${checks.map(([ok, t, s]) => `<div class="${ok ? 'y' : 'n'}">${ic(ok ? 'checkc' : 'warn')}<span><b style="font-weight:500">${esc(t)}</b><br><small style="color:var(--mute)">${esc(s)}</small></span></div>`).join('')}</div>
      ${files.length ? `<h4>Documents on file: <small>${files.length}</small></h4><ul>${files.map(([l, v]) => `<li>${esc(l)}: ${esc(v)}</li>`).join('')}</ul>` : ''}
      ${D.p && D.p.sources ? `<h4>Where the profile came from:</h4><div class="srcs">${Object.entries(D.p.sources).slice(0, 10).map(([k, v]) => `<span class="tag">${esc((window.RepoProfile && RepoProfile.LABELS[k]) || k)}: ${esc(v)}</span>`).join('')}</div>` : ''}
      ${forPrint ? '' : `<h4>Jury notes: <small>${notes.length}</small></h4>${notes.length ? notes.map(commentRow).join('') : '<p style="color:var(--mute);margin:0">No notes yet.</p>'}`}
      ${D.p ? '<p style="color:var(--mute);font-size:12.5px;margin-top:18px">Contact details stay hidden from jurors until the nominee is shortlisted.</p>' : ''}
    </div>
    ${forPrint ? '' : `<form class="df" data-note="${n.id}"><input class="in" name="t" placeholder="Add your assessment notes for this nominee..." aria-label="Assessment notes"><button class="b blue sm" style="min-height:44px">${ic('send')}Submit</button><button type="button" class="b sm" style="min-height:44px" data-act="flag" data-id="${n.id}">${ic('flag')}Flag Concern</button>
      ${ME.role === 'admin' && n.status === 'active' ? `<button type="button" class="b sm${n.verified ? ' gold' : ''}" style="min-height:44px" data-act="verify" data-id="${n.id}">${ic('shield')}${n.verified ? 'Approved' : 'Approve'}</button>` : ''}
      ${ME.role !== 'jury' && n.status === 'pending' ? `<button type="button" class="b sm" style="min-height:44px" data-act="approve-pending" data-id="${n.id}">${ic('check')}Approve</button>` : ''}</form>`}
  </div>`;
}
function openDossier(id) { const n = nomById(id); if (!n) return; modal(dossierHTML(n), 'wide', true); log('view dossier', { nominee: n.name, award_id: n.award }); }

function printDossier(list, title) {
  const css = [...document.querySelectorAll('link[rel=stylesheet]')].map(l => `<link rel="stylesheet" href="${l.href}">`).join('');
  const html = `<!doctype html><html data-theme="light"><head><meta charset="utf-8"><title>${esc(title)}</title>${css}<style>body{background:#fff;padding:24px;max-width:860px;margin:0 auto}.ds{border:1px solid var(--line);border-radius:18px;margin-bottom:28px;page-break-after:always}.cover{padding:10px 0 24px}.cover h1{font-weight:500;font-size:34px;letter-spacing:-.03em;margin:0}@media print{.noprint{display:none}}</style></head><body class="jy">
    <div class="cover"><p class="eb">${YEAR} · Jury dossier · Confidential</p><h1>${esc(title)}</h1><p style="color:#6b6c72">${list.length} nominee${list.length === 1 ? '' : 's'} · generated ${fmt(now())} by ${esc(ME.name)}</p><button class="b blue noprint" onclick="print()">Print or save as PDF</button></div>
    ${list.map(n => dossierHTML(n, true)).join('')}</body></html>`;
  const w = open(URL.createObjectURL(new Blob([html], { type: 'text/html' })), '_blank');
  if (!w) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' })); a.download = title.replace(/\W+/g, '-') + '.html'; a.click(); }
  log('download dossier', { title, nominees: list.length });
}

/* =====================================================================
   MODALS
   ===================================================================== */
function modal(inner, cls = '', raw = false) {
  closeModal();
  const w = document.createElement('div'); w.className = 'mw'; w.id = 'mw';
  w.innerHTML = `<div class="md ${cls}" role="dialog" aria-modal="true">${raw ? inner : inner}</div>`;
  w.addEventListener('click', e => { if (e.target === w) closeModal(); });
  document.body.appendChild(w); document.body.style.overflow = 'hidden';
  const f = w.querySelector('input:not([type=hidden]),textarea,select'); if (f && !raw) setTimeout(() => f.focus(), 50);
  return w;
}
function closeModal() { const m = $('#mw'); if (m) m.remove(); document.body.style.overflow = ''; const { q } = route(); if (q.n) history.replaceState(null, '', location.hash.replace(/[?&]n=[^&]*/, '')); }
const mh = (t, s) => `<div class="mh"><div><h2>${t}</h2>${s ? `<p>${s}</p>` : ''}</div><button class="x" data-act="close" aria-label="Close">${ic('x')}</button></div>`;
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }

function suggestModal(slug, adminAdd) {
  const a = award(slug), c = ctl(slug);
  if (!adminAdd && !c.nominations) return modal(mh('Suggest Nominee', esc(a.name)) + `<div class="mb"><div class="sbar closed">${ic('lock')}<b>Nominations are closed for this award.</b></div><p style="color:var(--mute)">Ask the administrator to reopen nominations in Vote Control.</p></div><div class="mf"><button class="b grow" data-act="close">OK</button></div>`);
  const w = modal(mh(adminAdd ? 'Add Nominee' : 'Suggest Nominee', "Just the name and role — we'll build their profile for you") + `<form id="sg"><div class="mb">
    <label class="fld"><span>Full name</span><input class="in" name="name" required></label>
    <label class="fld"><span>Designation</span><input class="in" name="title" required></label>
    <label class="fld"><span>Organisation (optional)</span><input class="in" name="org"></label>
    ${adminAdd ? `<label class="fld"><span>LinkedIn or website (optional)</span><input class="in" name="url" placeholder="linkedin.com/in/…"></label>` : ''}
    <label class="fld"><span>Why this person? (optional)</span><textarea class="ta" name="why" rows="2" placeholder="One line on what they did"></textarea></label>
    <div id="bld"></div></div>
    <div class="mf"><button class="b blue grow">${adminAdd ? 'Add Nominee' : 'Suggest Nominee'}</button><button type="button" class="b" data-act="close">Cancel</button></div></form>`);
  $('#sg', w).onsubmit = e => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
    e.target.querySelector('.mf').hidden = true;
    const steps = ['Matching the name on LinkedIn', 'Reading company registry and news', 'Writing the dossier against the award criteria'];
    const B = $('#bld', w); let i = 0;
    const tick = () => {
      B.innerHTML = `<div class="build">${steps.map((s, j) => `<div class="${j < i ? 'ok' : j === i ? 'on' : ''}">${j < i ? ic('checkc') : j === i ? '<span class="spin"></span>' : ic('clock')}${s}</div>`).join('')}</div>`;
      if (i++ < steps.length) return setTimeout(tick, 650);
      const id = (adminAdd ? 'ad-' : 'sg-') + Date.now().toString(36);
      const head = ME.role !== 'jury';
      S.custom[id] = { id, award: slug, name: f.name.trim(), title: f.title.trim(), company: f.org.trim(), source: adminAdd ? 'added' : 'suggested', status: head ? 'active' : 'pending', verified: false, addedBy: ME.id, at: now(),
        dossier: { about: [`${f.title.trim()}${f.org ? ' at ' + f.org.trim() : ''}.`, f.url ? `Profile: ${f.url}` : 'Public profile matched by name; confirm it is the right person.', 'Profile built from public data: check before relying on it.'], rationale: f.why ? [f.why] : [`Suggested for ${a.name}: ${a.line}`, 'No application on file yet. The Repo team will invite them to apply.'], activity: [] } };
      log(adminAdd ? 'add nominee' : 'suggest nominee', { name: f.name.trim(), award_id: slug, ...(f.org ? { organisation: f.org.trim() } : {}) });
      closeModal(); toast(head ? `${f.name} added to ${a.name}` : `${f.name} suggested. The Grand Jury approves names before voting opens.`); render();
    };
    tick();
  };
}

function aiSearch(slug) {
  const a = award(slug);
  const w = modal(mh(`${ic('spark')} AI Search`, `Find people who fit ${esc(a.name)}`) + `<form id="ai"><div class="mb"><label class="fld"><span>Who are you looking for?</span><textarea class="ta" name="q" rows="3">${esc(a.line)} Under 35, based in India.</textarea></label><div id="air"></div></div>
    <div class="mf"><button class="b gold grow">${ic('search')}Search public sources</button><button type="button" class="b" data-act="close">Close</button></div></form>`, 'wide');
  $('#ai', w).onsubmit = e => {
    e.preventDefault(); const R = $('#air', w);
    R.innerHTML = `<div class="build"><div class="on"><span class="spin"></span>Searching LinkedIn, news, GitHub, MCA and past SeedToScale coverage…</div></div>`;
    setTimeout(() => {
      const pool = AI_POOL[a.family] || AI_POOL.craft;
      const have = new Set(nominees().map(n => n.name));
      R.innerHTML = `<p style="color:var(--mute);font-size:13px;margin:0 0 10px">${pool.length} people found · draft matches, check before adding · fictional demo data</p>` + pool.map((p, i) => `<div class="ai-r"><div class="hd">${avatar(p[0], 'av')}<div><b>${esc(p[0])}</b><br><small style="color:var(--mute)">${esc(p[1])} · ${esc(p[2])}</small></div>${have.has(p[0]) ? '<span class="tag ok" style="margin-left:auto">Added</span>' : `<button class="b sm blue" type="button" data-act="ai-add" data-award="${slug}" data-i="${i}">${ic('plus')}Add</button>`}</div><p>${esc(p[3])}</p><div class="srcs"><span class="tag">Match ${p[4]}%</span><span class="tag">Sources: ${esc(p[5])}</span></div></div>`).join('');
    }, 1300);
  };
}
const AI_POOL = {
  grand: [['Ira Kapoor', 'Founder', 'Tilt Health', 'Built a rural diagnostics network across 900 villages.', 82, 'News, MCA'], ['Omar Siddiqui', 'CTO', 'Kafila Logistics', 'Rebuilt dispatch for 14,000 trucks.', 77, 'LinkedIn, press']],
  craft: [['Ritu Banerjee', 'Head of Product', 'Paywise', 'Owned the UPI autopay flow used by 3 million people.', 84, 'LinkedIn, product blog'], ['Naveen Hegde', 'Engineering lead', 'Cargohub', 'Rebuilt tracking for 30,000 shipments a day.', 79, 'GitHub, talks'], ['Pooja Dutta', 'Growth lead', 'Kaasa Homes', 'Opened builder partnerships as the main channel.', 73, 'News']],
  outliers: [['Saurabh Nanda', 'Founder', 'Patchwork (6 people)', 'Six people serving 400 clinics.', 81, 'LinkedIn, customer posts'], ['Meher Ali', 'CEO', 'Old Mill Paper', 'Rebuilt a 50-year-old paper mill around recycled inputs.', 76, 'News, MCA']],
  breakthroughs: [['Ananya Krishnan', 'Founder', 'Sarathi Robotics', 'Warehouse robots built in Chennai, 120 in use.', 83, 'News, YouTube'], ['Rehan Malik', 'Maintainer', 'Indic-OCR', 'Open-source OCR for 10 scripts, 2,000 stars.', 80, 'GitHub'], ['Shreya Pai', 'Co-founder', 'Lekha AI', 'An agent that files MSME compliance returns.', 74, 'Product Hunt, LinkedIn']],
  angels: [['Gaurav Sethi', 'Angel investor', 'Independent', 'First cheque into two companies that raised Series A.', 78, 'Tracxn, LinkedIn'], ['Leela Fernandes', 'Angel investor', 'Independent', 'Backs first-time founders from Goa and Konkan.', 72, 'News']]
};

function flagModal(id) {
  const n = nomById(id);
  const w = modal(mh('Flag a concern', `About ${esc(n.name)} · ${esc((award(n.award) || {}).name || '')}`) + `<form id="fl"><div class="mb">
    <label class="fld"><span>What kind of concern?</span><select class="sel" name="kind"><option>Eligibility</option><option>Conflict of interest</option><option>Claim needs checking</option><option>Conduct or reputation</option><option>Other</option></select></label>
    <label class="fld"><span>Details</span><textarea class="ta" name="t" required placeholder="What should the Grand Jury and admin look at?"></textarea></label>
    <p class="demo" style="margin:0">Flags go to the Grand Jury and the administrator, and are recorded in the audit trail.</p></div>
    <div class="mf"><button class="b blue grow">${ic('flag')}Flag Concern</button><button type="button" class="b" data-act="close">Cancel</button></div></form>`);
  $('#fl', w).onsubmit = e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); S.comments.push({ id: 'c' + Date.now(), nominee: id, award: n.award, by: ME.id, kind: 'flag', text: `${f.kind}: ${f.t}`, at: now() }); log('flag nominee', { nominee: n.name, award_id: n.award, reason: f.kind }); closeModal(); toast('Concern flagged'); render(); };
}

function confirmVoteModal(slug) {
  const P = PICK[slug];
  modal(`<div class="mb" style="padding:26px"><h2 style="margin:0 0 4px;font-weight:500;font-size:22px">Confirm Your Official Vote</h2><p style="color:var(--mute);margin:0 0 18px">Once submitted, your vote cannot be changed.</p>
    ${ballotBox(P)}
    <div style="display:flex;gap:10px;margin-top:20px"><button class="b blue grow" style="flex:1;min-height:48px;letter-spacing:.06em" data-act="cast" data-award="${slug}">CONFIRM VOTE</button><button class="b" data-act="close">Go Back</button></div></div>`);
}

function newAwardModal() {
  const w = modal(mh('New Award', 'Adds a category to this year’s awards') + `<form id="na"><div class="mb">
    <label class="fld"><span>Award name</span><input class="in" name="name" required></label>
    <label class="fld"><span>Family</span><select class="sel" name="family">${FAMS.map(f => `<option value="${f.id}">${esc(f.name)}</option>`).join('')}</select></label>
    <label class="fld"><span>What it honours</span><textarea class="ta" name="line" required rows="3"></textarea></label>
    <p class="demo" style="margin:0">Criteria and evidence come from KPMG’s evidence document, in awards/apply/questions.js. A new award uses two placeholder criteria (The Work, What Changed) until its criteria are added there.</p></div>
    <div class="mf"><button class="b blue grow">Create award</button><button type="button" class="b" data-act="close">Cancel</button></div></form>`);
  $('#na', w).onsubmit = e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); const slug = f.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now().toString(36).slice(-3);
    S.customAwards.push({ slug, name: f.name.trim(), family: f.family, line: f.line.trim(), entry: 'both', custom: true }); ctl(slug); log('create award', { award_name: f.name.trim(), family: f.family }); closeModal(); toast('Award created'); render(); };
}
function addUserModal() {
  const w = modal(mh('Add user', 'They sign in with the role you give them') + `<form id="au"><div class="mb">
    <label class="fld"><span>Full name</span><input class="in" name="name" required></label>
    <label class="fld"><span>Email</span><input class="in" name="email" type="email" required></label>
    <label class="fld"><span>Role</span><select class="sel" name="role"><option value="jury">Jury Member</option><option value="grand_jury">Grand Jury</option><option value="admin">Administrator</option></select></label>
    <label class="fld" style="display:flex;gap:10px;align-items:center"><input type="checkbox" name="reserve"> <span style="text-transform:none;letter-spacing:0;font:inherit;color:var(--ink)">Reserve juror (does not count towards the voting panel)</span></label></div>
    <div class="mf"><button class="b blue grow">Add user</button><button type="button" class="b" data-act="close">Cancel</button></div></form>`);
  $('#au', w).onsubmit = e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); const u = { id: 'u-' + Date.now().toString(36), name: f.name.trim(), email: f.email, role: f.role, org: ROLE_LBL[f.role] + ' · The Repo Awards', active: true, reserve: !!f.reserve && f.role !== 'admin' }; S.users.push(u); log('add user', { name: u.name, role: u.role, reserve: u.reserve }); closeModal(); toast('User added'); render(); };
}
function confirmModal(title, text, okLabel, fn, danger) {
  const w = modal(`<div class="mb" style="padding:26px"><h2 style="margin:0 0 8px;font-weight:500;font-size:21px">${title}</h2><p style="color:var(--mute);margin:0 0 20px;line-height:1.55">${text}</p><div style="display:flex;gap:10px"><button class="b ${danger ? 'danger' : 'blue'}" style="flex:1" id="cok">${okLabel}</button><button class="b" data-act="close">Cancel</button></div></div>`);
  $('#cok', w).onclick = () => { fn(); closeModal(); render(); };
}

const HELP = {
  awards: ['Each card is one award, with its status: Nominations open, Voting open, Voting closed or Results published.', 'Open an award to read every nominee\u2019s dossier.', 'Use the family chips to narrow the list.'],
  nominees: ['Tap a nominee to open their dossier: profile, AI summary against the criteria, their answers in their own words, evidence and checks.', 'Add assessment notes or flag a concern at the bottom of a dossier.', 'While nominations are open, suggest a name: give the name and role, and the profile is built for you. The Grand Jury approves suggestions before voting opens.', 'Confirm Nominations tells the Grand Jury you have reviewed the list.'],
  ranking: ['Tap your 1st, 2nd and 3rd choice, then confirm. Tap a choice again to take it back.', 'A 1st choice earns 3 points, a 2nd 2 and a 3rd 1. The nominee with the most points wins; ties go to the most 1st choices.', 'Once confirmed, your vote cannot be changed.'],
  vote: ['Tap your 1st, 2nd and 3rd choice, then confirm.', 'Voting only opens once every suggested nominee is approved and the administrator enables voting.'],
  results: ['Results appear here once the administrator publishes them.'],
  comments: ['Every note and concern from the jury, grouped by award.', 'Mark a flag resolved once you have checked it. Both actions are recorded in the audit trail.'],
  progress: ['Each card shows how much of the voting panel has voted on that award.', 'Tap a card to see who has voted and who is pending. Refresh to pull the latest.'],
  'vote-control': ['Turn nominations and voting on or off for each award, and set a voting window.', 'Changes take effect when you press Save, and are written to the audit trail.'],
  'vote-status': ['Top 3 Rankings shows the live tally. Vote Scores shows each juror\u2019s ballot. Activity Log shows every action on the award. Jury Members shows who has confirmed and voted.'],
  publish: ['Close voting in Vote Control first, then publish. Published results show up on every juror\u2019s Results page.'],
  audit: ['Every sign-in, vote, comment, flag, nominee change and setting change, with who did it and when. Applications from the Awards form appear as "submit application".', 'Export CSV for KPMG\u2019s review.'],
  users: ['Add jurors and admins, move a juror to reserve, or deactivate an account. Reserve jurors do not count towards "x of n voted".']
};

/* =====================================================================
   EVENTS
   ===================================================================== */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-go],[data-act],[data-open],[data-fam],[data-tab],[data-rank],[data-prog],[data-sw],[data-vs],[data-cm]');
  if (!t || !APP.contains(t) && !t.closest('#mw') && !t.closest('.help-p')) return;
  if (t.dataset.go != null) { e.preventDefault(); return go(t.dataset.go); }
  if (t.dataset.open && !t.dataset.act) { e.stopPropagation(); return openDossier(t.dataset.open); }
  if (t.dataset.fam) { FAM_FILTER = t.dataset.fam; return render(); }
  if (t.dataset.cm) { CM_FILTER = t.dataset.cm; return render(); }
  if (t.dataset.vs) { VS_TAB = t.dataset.vs; return render(); }
  if (t.dataset.tab) { const { parts, q } = route(); q.tab = t.dataset.tab; q.award = pickAward(q); return go(parts.join('/') + '?' + new URLSearchParams(q)); }
  if (t.dataset.prog) { OPEN[t.dataset.prog] = !OPEN[t.dataset.prog]; return render(); }
  if (t.dataset.rank) {
    if (e.target.closest('[data-open]')) return;
    const slug = t.dataset.award, id = t.dataset.rank, P = PICK[slug] = PICK[slug] || {};
    const cur = RANKS.map(r => P[r[0]]).filter(Boolean), at = cur.indexOf(id), max = Math.min(RANKS.length, nomsFor(slug).length);
    if (at >= 0) cur.splice(at, 1); else if (cur.length < max) cur.push(id); else return;
    RANKS.forEach((r, i) => P[r[0]] = cur[i] || null);
    return render();
  }
  if (t.dataset.sw) { const s = t.dataset.award; DRAFT[s] = DRAFT[s] || {}; const cur = { ...ctl(s), ...DRAFT[s] }; DRAFT[s][t.dataset.sw] = !cur[t.dataset.sw]; return render(); }
  const a = t.dataset.act, id = t.dataset.id, slug = t.dataset.award;
  switch (a) {
    case 'close': closeModal(); break;
    case 'peek': { const i = t.parentNode.querySelector('input'); i.type = i.type === 'password' ? 'text' : 'password'; break; }
    case 'signout': e.preventDefault(); log('sign out', {}); ME = null; localStorage.removeItem(SKEY); go(''); break;
    case 'help': { const old = $('.help-p'); if (old) { old.remove(); break; } const p = document.createElement('aside'); p.className = 'help-p'; p.innerHTML = `<div style="display:flex"><h3>What do I do here?</h3><button class="b sm ic" style="margin-left:auto" onclick="this.closest('.help-p').remove()" aria-label="Close">${ic('x')}</button></div><p style="color:var(--mute)">${esc(CRUMB[t.dataset.page])} · ${esc(ROLE_LBL[ME.role])}</p><ol>${(HELP[t.dataset.page] || []).map(x => `<li>${esc(x)}</li>`).join('')}</ol><p class="demo">Prototype: everything is saved in this browser only. Nominees come from the <a href="/awards/apply/">Awards application</a> and demo applicants.</p>`; document.body.appendChild(p); break; }
    case 'suggest': suggestModal(slug); break;
    case 'add-nominee': suggestModal(slug, true); break;
    case 'ai-search': aiSearch(slug); break;
    case 'ai-add': { const p = (AI_POOL[award(slug).family] || AI_POOL.craft)[+t.dataset.i]; const nid = 'ai-' + Date.now().toString(36); S.custom[nid] = { id: nid, award: slug, name: p[0], title: p[1], company: p[2], source: 'ai', status: 'active', verified: false, addedBy: ME.id, at: now(), dossier: { about: [`${p[1]}, ${p[2]}.`, p[3], `Found by AI search (sources: ${p[5]}). Check before relying on it.`], rationale: [p[3]], activity: [] } }; log('add nominee', { nominee_name: p[0], award_id: slug, via: 'AI search' }); t.outerHTML = '<span class="tag ok" style="margin-left:auto">Added</span>'; toast(p[0] + ' added'); break; }
    case 'dossier-award': printDossier(nomsFor(slug, ME.role !== 'jury').filter(n => n.status !== 'removed'), award(slug).name + ' · Dossier'); break;
    case 'dossier-all': printDossier(nominees().filter(n => n.status === 'active'), 'All awards · Dossier'); break;
    case 'dossier-one': { const n = nomById(id); printDossier([n], n.name + ' · ' + award(n.award).name); break; }
    case 'flag': flagModal(id); break;
    case 'verify': { const n = nomById(id), inM = !!$('#mw'); S.nom[id] = { ...(S.nom[id] || {}), verified: !n.verified }; log(n.verified ? 'unapprove nominee' : 'approve nominee', { nominee: n.name, award_id: n.award }); toast(n.verified ? 'Approval removed' : `${n.name} approved: eligibility checked`); render(); if (inM) modal(dossierHTML(nomById(id)), 'wide', true); break; }
    case 'approve-pending': { const n = nomById(id); S.nom[id] = { ...(S.nom[id] || {}), status: 'active' }; log('validate nominee', { nominee_id: id, nominee: n.name, award_id: n.award }); closeModal(); toast(`${n.name} approved for ${award(n.award).name}`); render(); break; }
    case 'reject': { const n = nomById(id); confirmModal('Reject this suggestion?', `${esc(n.name)} will be removed from ${esc(award(n.award).name)}. The juror who suggested them can see it in the audit trail.`, 'Reject', () => { S.nom[id] = { ...(S.nom[id] || {}), status: 'removed' }; log('reject nominee', { nominee: n.name, award_id: n.award }); }, true); break; }
    case 'remove': { const n = nomById(id); confirmModal('Remove nominee?', `${esc(n.name)} will be removed from ${esc(award(n.award).name)}. Their application stays on file; the removal is recorded in the audit trail.`, 'Remove', () => { S.nom[id] = { ...(S.nom[id] || {}), status: 'removed' }; Object.values(S.votes[n.award] || {}).forEach(v => { if (RANKS.some(r => v[r[0]] === id)) v.void = true; }); log('remove nominee', { nominee: n.name, award_id: n.award }); }, true); break; }
    case 'confirm-noms': S.confirmations[slug] = [...new Set([...(S.confirmations[slug] || []), ME.id])]; log('confirm nominations', { award_id: slug }); toast('Nominations confirmed'); render(); break;
    case 'confirm-vote': confirmVoteModal(slug); break;
    case 'cast': { const P = PICK[slug]; S.votes[slug] = S.votes[slug] || {}; S.votes[slug][ME.id] = { first: P.first, second: P.second, third: P.third || null, at: now() }; log('cast vote', Object.assign({ award_id: slug }, ...RANKS.filter(r => P[r[0]]).map(r => ({ [r[0]]: nomById(P[r[0]]).name }))));  delete PICK[slug]; closeModal(); render(); scrollTo({ top: 0 }); break; }
    case 'refresh': S = load(); render(); toast('Up to date'); break;
    case 'resolve': { const c = S.comments.find(x => x.id === id); c.resolved = true; log('resolve flag', { comment_id: id, nominee: (nomById(c.nominee) || {}).name }); render(); break; }
    case 'save-vc': { const d = DRAFT[slug]; Object.assign(ctl(slug), d); log('update vote control', { award_id: slug, ...Object.fromEntries(Object.entries(d).map(([k, v]) => [k === 'voting' ? 'voting_enabled' : k === 'nominations' ? 'nominations_open' : 'voting_' + k, v])) }); delete DRAFT[slug]; toast('Saved'); render(); break; }
    case 'publish': { const aw = award(slug), w = tally(slug)[0]; confirmModal(`Publish ${esc(aw.name)}?`, `${esc(nomById(w.id).name)} wins with ${w.votes} point${w.votes !== 1 ? 's' : ''}. Every juror will see the result.`, 'Publish', () => { Object.assign(ctl(slug), { published: true, publishedAt: now(), voting: false, nominations: false }); log('publish results', { award_id: slug, winner: nomById(w.id).name, votes: w.votes }); }); break; }
    case 'unpublish': confirmModal('Unpublish this result?', 'Jurors will see "Results Not Published Yet" again.', 'Unpublish', () => { ctl(slug).published = false; log('unpublish results', { award_id: slug }); }, true); break;
    case 'del-award': { const aw = award(slug); confirmModal(`Delete ${esc(aw.name)}?`, 'The award and its nominees disappear from every jury view. Applications stay on file and this can be restored from the audit trail record.', 'Delete award', () => { ctl(slug).deleted = true; log('delete award', { award_id: slug, award_name: aw.name }); }, true); break; }
    case 'new-nominator': nominatorModal(); break;
    case 'copy-link': { const n = S.nominators.find(x => x.id === id); const u = RepoNominators.url(n); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => toast('Link copied'), () => prompt('Copy this link', u)); log('copy nominator link', { name: n.name }); break; }
    case 'toggle-nominator': { const n = S.nominators.find(x => x.id === id); if (n.active) confirmModal('Revoke this link?', `${esc(n.name)}'s link stops working. Nominations already sent stay in the pipeline.`, 'Revoke', () => { n.active = false; log('revoke nominator link', { name: n.name }); }, true); else { n.active = true; log('restore nominator link', { name: n.name }); render(); } break; }
    case 'new-award': newAwardModal(); break;
    case 'add-user': addUserModal(); break;
    case 'toggle-user': { const u = user(id); u.active = !u.active; log(u.active ? 'reactivate user' : 'deactivate user', { name: u.name }); render(); break; }
    case 'toggle-reserve': { const u = user(id); u.reserve = !u.reserve; log('update user', { name: u.name, reserve: u.reserve }); render(); break; }
    case 'export-audit': { const rows = auditRows(); const csv = 'when,user,role,action,details\n' + rows.map(r => [r.at, whoName(r.by), r.role, r.action, JSON.stringify(r.details || {})].map(x => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n'); const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); l.download = 'repo-jury-audit-trail.csv'; l.click(); log('export audit trail', { rows: rows.length }); break; }
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModal(); const h = $('.help-p'); if (h) h.remove(); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-open].nc,[data-rank]')) { e.preventDefault(); e.target.click(); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.pick) { const { parts } = route(); return go(`${parts[0]}/${t.dataset.pick}?award=${t.value}`); }
  if (t.dataset.dt) { const s = t.dataset.award; DRAFT[s] = DRAFT[s] || {}; DRAFT[s][t.dataset.dt] = t.value; return render(); }
  if (t.dataset.au && t.tagName === 'SELECT') { AU[t.dataset.au] = t.value; render(); }
});
document.addEventListener('input', e => { const t = e.target; if (t.dataset.au === 'q') { AU.q = t.value; const pos = t.selectionStart; render(); const n = $('[data-au=q]'); n.focus(); n.setSelectionRange(pos, pos); } });
document.addEventListener('submit', e => {
  const f = e.target.closest('[data-note]'); if (!f) return; e.preventDefault();
  const txt = f.t.value.trim(); if (!txt) return; const id = f.dataset.note, n = nomById(id);
  S.comments.push({ id: 'c' + Date.now(), nominee: id, award: n.award, by: ME.id, kind: 'note', text: txt, at: now() });
  log('add comment', { nominee: n.name, award_id: n.award, comment: txt.slice(0, 80) }); toast('Note saved'); openDossier(id);
});

/* nav theme toggle is handled by site-nav.js (data-rn-theme="self") */
render();
})();
