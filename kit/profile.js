/* =====================================================================
   Repo shared profile. ONE profile behind every Repo app.
   Load after account.js:  <script src="/kit/profile.js"></script>

   The login (kit/account.js) says WHO you are. This file holds WHAT we know
   about you, so nobody types the same thing twice:
     person   name, email, phone, city, LinkedIn, role ...  (common to every app)
     company  name, website, one line, founded, team ...   (common to every app)
     consent  what you agreed to, when, and for which app
     apps     each app's own answers: apps.awards, apps.summit, apps.secondBrain ...
   Awards, Summit, Second Brain, the Jury app and the Summit app all read and
   write this same record, so whatever one app learns pre-fills the others.

   Prototype: saved in this browser (localStorage "repo-profile"); the
   "enrichment" returns one demo person, Aisha Naidu of BhashaOS.
   Swap enrich() for real LinkedIn / ChatGPT / company-registry lookups later.

   window.RepoProfile API
     get()                      whole record
     val('company.name')        one value          set('company.name', v, source)
     confirm(path) / confirmed(path)               the person ticked it as right
     source(path)               where it came from ('LinkedIn', 'You', ...)
     enrich(via, onStep)        Promise: fills person + company from public data
     missing(appId)             required common fields still empty for that app
     NEEDS                      which common fields each app needs
     app(id) / setApp(id, patch) each app's own state
     agree(appId, keys[])       record consent      consented(appId, key)
     bind(root)                 two-way binds every [data-profile="path"] input under root
     submitToJury(packet)       hands a finished application to the Jury app inbox
     juryInbox()                what the Jury app will read
     on(fn) / reset()
   ===================================================================== */
(() => {
if (window.RepoProfile) return;
const KEY = 'repo-profile', JURY = 'repo-jury-inbox';

/* Which common fields each Repo app needs. The rest of an app's questions live in apps.<id>. */
const NEEDS = {
  awards: ['person.name', 'person.email', 'person.phone', 'person.title', 'person.city', 'person.linkedin', 'person.born', 'company.name', 'company.website', 'company.oneLiner', 'company.founded', 'company.team', 'company.registeredIn'],
  summit: ['person.name', 'person.email', 'person.phone', 'person.title', 'person.city', 'person.linkedin', 'company.name', 'company.website', 'company.stage'],
  secondBrain: ['person.name', 'person.email', 'person.title'],
  jury: ['person.name', 'person.email', 'person.title', 'company.name'],
  summitApp: ['person.name', 'person.email', 'person.phone', 'person.title', 'company.name']
};
const LABELS = {
  'person.name': 'Full name', 'person.email': 'Email', 'person.phone': 'Mobile', 'person.title': 'Role', 'person.seniority': 'Seniority', 'person.city': 'City',
  'person.linkedin': 'LinkedIn', 'person.x': 'X', 'person.born': 'Year of birth', 'person.headline': 'Headline',
  'company.name': 'Company', 'company.website': 'Website', 'company.oneLiner': 'What it does, in one line', 'company.founded': 'Founded', 'company.team': 'Team size',
  'company.registeredIn': 'Registered in', 'company.stage': 'Stage', 'company.sector': 'Sector', 'company.funding': 'Funding'
};

/* ---------- the one demo person: what LinkedIn, ChatGPT and public records would return ---------- */
const DEMO = {
  person: {
    name: { v: 'Aisha Naidu', src: 'LinkedIn', c: 'high' },
    email: { v: 'aisha@bhashaos.com', src: 'LinkedIn', c: 'high' },
    title: { v: 'Co-founder & CEO, BhashaOS', src: 'LinkedIn', c: 'high' },
    headline: { v: 'Building voice AI for the next billion Indians', src: 'LinkedIn', c: 'high' },
    seniority: { v: 'Founder · 6 years building voice products', src: 'Estimated from your roles', c: 'est' },
    city: { v: 'Bengaluru, Karnataka', src: 'LinkedIn', c: 'high' },
    linkedin: { v: 'linkedin.com/in/aisha-naidu', src: 'Matched on your email', c: 'high' },
    x: { v: '@aishabuilds', src: 'Linked from your LinkedIn', c: 'est' },
    born: { v: '1998', src: 'Estimated from your graduation year', c: 'est' },
    phone: { v: '', src: 'Not public', c: 'none', why: 'Needed for WhatsApp updates from the jury.' }
  },
  company: {
    name: { v: 'BhashaOS', src: 'LinkedIn', c: 'high' },
    website: { v: 'bhashaos.com', src: 'Company domain', c: 'high' },
    oneLiner: { v: 'Voice AI that works in 14 Indian languages, and a low-cost speaker for people who will never type.', src: 'Company website', c: 'high' },
    sector: { v: 'AI · Voice · Indic languages', src: 'Company website', c: 'high' },
    founded: { v: '2023', src: 'Company registry (MCA)', c: 'high' },
    registeredIn: { v: 'Bengaluru', src: 'Company registry (MCA)', c: 'high' },
    team: { v: '9 people', src: 'Estimated from LinkedIn', c: 'est' },
    stage: { v: 'Seed', src: 'Public funding news', c: 'est' },
    funding: { v: '', src: 'Not public', c: 'none', why: 'Optional. Private companies rarely publish it.' }
  },
  signals: ['Live with 3 state helplines', '14 Indian languages', 'Angel investor since 2019', 'Hiring ML engineers'],
  chatgpt: {
    'company.oneLiner': 'From your ChatGPT memory',
    'person.headline': 'From your ChatGPT memory'
  }
};

/* What the enrichment "does", second by second, for the Behind the scenes panel */
const STEPS = via => [
  { at: 0.2, t: 'Verifying your sign-in', g: 'identity' },
  { at: 1.1, t: via === 'ChatGPT' ? 'Reading name, email and what you allowed from ChatGPT' : 'Reading name, photo and email from LinkedIn', g: 'identity', fill: ['person.name', 'person.email'] },
  { at: 2.3, t: 'Searching public professional profiles for your email', g: 'profile' },
  { at: 3.4, t: 'Profile matched · 97% confidence', g: 'profile', fill: ['person.title', 'person.headline', 'person.city', 'person.linkedin'] },
  { at: 4.2, t: 'Estimating seniority and age band from your roles', g: 'profile', fill: ['person.seniority', 'person.born', 'person.x', 'person.phone'] },
  { at: 5.2, t: 'Opening bhashaos.com', g: 'company', fill: ['company.name', 'company.website'] },
  { at: 6.1, t: 'Reading the About, Product and Press pages', g: 'company', fill: ['company.oneLiner', 'company.sector'] },
  { at: 7.0, t: 'Looking up company registration (MCA)', g: 'company', fill: ['company.founded', 'company.registeredIn'] },
  { at: 7.8, t: 'Estimating team size and stage from public data', g: 'company', fill: ['company.team', 'company.stage', 'company.funding'] },
  { at: 8.7, t: 'Checking your Repo history: Second Brain, Summit, Awards', g: 'repo' },
  { at: 9.5, t: 'Nothing earlier on Repo · starting your profile', g: 'repo' }
];

/* ---------- storage ---------- */
const blank = () => ({ v: 1, person: {}, company: {}, src: {}, ok: {}, consent: {}, apps: {}, signals: [], at: 0 });
const read = () => { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch { return blank(); } };
let P = read();
const subs = new Set();
const save = () => { P.at = Date.now(); localStorage.setItem(KEY, JSON.stringify(P)); subs.forEach(f => { try { f(P); } catch (e) { console.error(e); } }); };
addEventListener('storage', e => { if (e.key === KEY) { P = read(); subs.forEach(f => f(P)); } });

const split = path => path.split('.');
const val = path => { const [g, k] = split(path); return (P[g] || {})[k] ?? ''; };
function set(path, v, src = 'You') {
  const [g, k] = split(path); P[g] = P[g] || {}; P[g][k] = v; P.src[path] = src;
  if (src === 'You') P.ok[path] = true;
  save();
  // keep the login in step with the profile, so every header shows the same name and city
  if (window.Repo && Repo.user() && (path === 'person.name' || path === 'person.city' || path === 'person.title')) {
    const patch = path === 'person.name' ? { name: v } : path === 'person.city' ? { city: String(v).split(',')[0] } : { role: /founder/i.test(v) ? 'Founder' : Repo.user().role };
    Repo.update(patch);
  }
}

/* Seed the profile from the login the first time we see someone */
function seedFromLogin() {
  const u = window.Repo && Repo.user(); if (!u) return;
  let ch = false;
  if (!P.person.name && u.name) { P.person.name = u.name; P.src['person.name'] = u.via || 'Repo account'; ch = true; }
  if (!P.person.email && u.email) { P.person.email = u.email; P.src['person.email'] = u.via || 'Repo account'; ch = true; }
  if (!P.person.city && u.city) { P.person.city = u.city; P.src['person.city'] = 'Repo account'; ch = true; }
  const ab = u.about || {};
  if (!P.person.linkedin && ab.linkedin) { P.person.linkedin = ab.linkedin; P.src['person.linkedin'] = 'You'; ch = true; }
  if (!P.company.oneLiner && ab.building && u.role === 'Founder') { P.company.oneLiner = ab.building; P.src['company.oneLiner'] = 'You'; ch = true; }
  if (!P.company.stage && u.stage) { P.company.stage = u.stage; P.src['company.stage'] = 'You'; ch = true; }
  if (ab.wants && !P.apps.repo) { P.apps.repo = ab; ch = true; }
  if (ch) save();
}

/* ---------- enrichment (demo) ---------- */
function enrich(via = 'LinkedIn', onStep = () => {}, speed = 1) {
  const steps = STEPS(via);
  return new Promise(res => {
    let i = 0;
    const tick = () => {
      const s = steps[i];
      (s.fill || []).forEach(path => {
        const [g, k] = split(path), d = DEMO[g][k];
        if (!d) return;
        if (!P[g][k] || !P.ok[path]) { P[g][k] = d.v; P.src[path] = via === 'ChatGPT' && DEMO.chatgpt[path] ? DEMO.chatgpt[path] : d.src; }
      });
      onStep(s, i, steps.length);
      i++;
      if (i < steps.length) setTimeout(tick, (steps[i].at - s.at) * 1000 * speed);
      else { P.signals = DEMO.signals.slice(); P.enrichedVia = via; P.enrichedAt = Date.now(); save(); res(P); }
    };
    setTimeout(tick, steps[0].at * 1000 * speed);
  });
}
const info = path => { const [g, k] = split(path); return (DEMO[g] || {})[k] || {}; };

/* ---------- per-app state, consent ---------- */
const app = id => (P.apps[id] = P.apps[id] || {});
const setApp = (id, patch) => { P.apps[id] = Object.assign(app(id), patch); save(); return P.apps[id]; };
const agree = (id, keys) => { P.consent[id] = P.consent[id] || {}; keys.forEach(k => P.consent[id][k] = new Date().toISOString()); save(); };
const consented = (id, key) => !!(P.consent[id] && P.consent[id][key]);
const missing = id => (NEEDS[id] || []).filter(p => !String(val(p)).trim());

/* ---------- two-way binding for any page: <input data-profile="company.name"> ---------- */
function bind(root = document) {
  root.querySelectorAll('[data-profile]').forEach(el => {
    const p = el.dataset.profile;
    if (el.dataset.bound) { if (document.activeElement !== el) el.value = val(p); return; }
    el.dataset.bound = '1'; el.value = val(p);
    el.addEventListener('input', () => set(p, el.value, 'You'));
  });
}

/* ---------- the hand-off to the Jury app (same origin, so the Jury prototype can read it) ---------- */
const juryInbox = () => { try { return JSON.parse(localStorage.getItem(JURY)) || []; } catch { return []; } };
function submitToJury(packet) {
  const list = juryInbox().filter(x => x.id !== packet.id);
  list.push(packet); localStorage.setItem(JURY, JSON.stringify(list));
  return packet;
}

window.RepoProfile = {
  KEY, NEEDS, LABELS, DEMO,
  get: () => P, val, set, info,
  source: p => P.src[p] || '', confirm: p => { P.ok[p] = true; save(); }, unconfirm: p => { delete P.ok[p]; save(); }, confirmed: p => !!P.ok[p],
  enriched: () => !!P.enrichedAt, enrich, seedFromLogin,
  app, setApp, agree, consented, missing, bind,
  submitToJury, juryInbox,
  on: fn => { subs.add(fn); return () => subs.delete(fn); },
  reset: () => { P = blank(); localStorage.removeItem(KEY); save(); }
};
seedFromLogin();
if (window.Repo) Repo.on(u => { if (u) seedFromLogin(); });
})();
