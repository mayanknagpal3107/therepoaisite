/* =====================================================================
   The Repo admin portal (/admin/)
   A focus app: when you open it, the rest of Repo goes away. The only way
   out is "Back to site" in the top bar.
   Routes: #<tab>/<sub>[?query]   e.g. #awards/applications, #jury/vote-control
   Tabs that already have a tool (Second Brain admin, Wisdom Circle admin,
   Jury app admin, Community admin) open it inside the portal with ?embed=1,
   which makes kit/site-nav.js hide that page's own top bar.
   Data read here (all localStorage, all prototype):
     repo-jury-inbox        Awards applications (kit/profile.js submitToJury)
     repo-jury-state        Jury app state (awards, votes, nominators, custom nominees)
     repo-nominator-inbox   nominations from private nominator links (/nominate/)
     repo-summit-inbox      Summit applications (/summit/apply/)
     repo-summit-review     admin decisions on Summit applications (written here)
     repo-summit-announcements  Summit app announcements (written here)
     repo-community-v1, repo-twin-v1, repo-wisdom-councils
   ===================================================================== */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } };
const put = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const fmtD = iso => iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
const initials = n => String(n || '?').replace(/[^A-Za-z ]/g, ' ').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase() || '?';
const HUES = ['#1a5fd6', '#7c4dbd', '#c2416b', '#0f7a6c', '#b45309', '#2f6f3e', '#5b5fc7', '#a23b72', '#1d6f99', '#8a5a00'];
const hue = s => HUES[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % HUES.length];
const av = n => `<span class="av" style="background:${hue(n)}">${esc(initials(n))}</span>`;
const plural = (n, w, p) => `${n} ${n === 1 ? w : (p || w + 's')}`;
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }

const IP = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a3 3 0 0 0 4 3M16 6h4v1a3 3 0 0 1-4 3M12 13v4M8 21h8M9 17h6v4H9z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  skills: '<path d="M4 19V5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM4 19a2 2 0 0 1 2-2h12M9 7h5"/>',
  brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3h0a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3h0a3 3 0 0 1-3-3"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  gavel: '<path d="m14 13-7.5 7.5a2.1 2.1 0 0 1-3-3L11 10M16 16l6-6M8 8l6-6M9 7l8 8M21 11l-8-8"/>',
  pen: '<path d="M4 20h4L20 8l-4-4L4 16z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 4 6"/>',
  out: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  reload: '<path d="M21 12a9 9 0 1 1-2.6-6.4M21 4v5h-5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>', check: '<path d="m5 12 5 5 9-10"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', plus: '<path d="M12 5v14M5 12h14"/>', send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
  link: '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
  flows: '<circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="12" cy="18" r="2"/><path d="M7 6h10M6 8l5 8M18 8l-5 8"/>'
};
const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${IP[n] || ''}</svg>`;

/* ---------------- data ---------------- */
const AW = () => window.AWARDS || [], FAMS = () => window.AWARD_FAMILIES || [];
const awardName = slug => (AW().find(a => a.slug === slug) || {}).name || slug;
const jury = () => get('repo-jury-state', null);
function packets() {
  const real = get('repo-jury-inbox', []).filter(p => p && p.status === 'submitted' && p.applicant);
  const names = new Set(real.map(p => (p.applicant.name || '').toLowerCase()));
  return real.map(p => ({ ...p, live: true })).concat((window.JURY_DEMO_PACKETS || []).filter(p => !names.has(p.applicant.name.toLowerCase())));
}
const apps = packets;
const nomInbox = () => window.RepoNominators ? RepoNominators.inbox() : get('repo-nominator-inbox', []);
function nominators() { const s = jury(); return s && s.nominators ? s.nominators : []; }
function juryNoms() { const s = jury(); return s ? Object.values(s.custom || {}).filter(c => c.source !== 'shortlist') : []; }
function juryUsers() { const s = jury(); return s ? s.users : []; }
function awardCtl(slug) { const s = jury(); return s && s.awards && s.awards[slug]; }
function awardStatus(slug) {
  const c = awardCtl(slug); if (!c) return ['Nominations open', ''];
  if (c.deleted) return ['Removed', 'bad'];
  if (c.published) return ['Results published', 'ok'];
  if (c.voting) return ['Voting open', 'acc'];
  if (c.nominations) return ['Nominations open', ''];
  return ['Voting closed', 'warn'];
}

/* Summit: applications come from /summit/apply/ (built in another thread). Demo rows until real ones exist. */
const SUMMIT_DEMO = [
  { email: 'ira@demo.example', name: 'Ira Kapoor', company: 'Loomstack (fictional)', stage: 'Seed', band: 'early', at: '2026-12-09T08:10:00Z', demo: true, a: { why: 'Building an AI tailor for India\'s 40,000 small garment units. Want to learn pricing from people who sold to MSMEs.' }, proofs: [{ k: 'website', v: 'loomstack.example' }, { k: 'github', v: 'github.com/loomstack', gh: { commits: 412, active: 58, repos: 6, langs: ['TypeScript', 'Python'] } }], video: { kind: 'rec', name: 'ira-intro.webm' } },
  { email: 'dev@demo.example', name: 'Dev Raghavan', company: 'Pallet Robotics (fictional)', stage: 'Series A', band: 'later', at: '2026-12-11T12:40:00Z', demo: true, a: { why: 'Scaling warehouse robots from 3 to 30 sites. Need operators who have done multi-site rollouts.' }, proofs: [{ k: 'demo', v: 'youtu.be/demo-pallet' }, { k: 'bts', v: 'Notion post-mortem of our first failed site' }], video: { kind: 'link', name: 'Loom', url: 'https://loom.example/pallet' } },
  { email: 'sana@demo.example', name: 'Sana Mir', company: 'Kahaani Health (fictional)', stage: 'Pre-seed', band: 'early', at: '2026-12-13T05:20:00Z', demo: true, a: { why: 'Voice-first health records for ASHA workers. First 200 users in Kashmir.' }, proofs: [{ k: 'idea', v: 'One-page memo plus 14 user interviews' }, { k: 'github', v: 'github.com/kahaani', gh: { commits: 188, active: 31, repos: 3, langs: ['Kotlin'] } }], video: { kind: 'file', name: 'sana-why.mp4' } },
  { email: 'arjun@demo.example', name: 'Arjun Batra', company: 'Ledgerline (fictional)', stage: 'Series B', band: 'later', at: '2026-12-15T10:05:00Z', demo: true, a: { why: 'We crossed ₹100 Cr ARR. I want to meet founders who rebuilt their exec team at this stage.' }, proofs: [{ k: 'website', v: 'ledgerline.example' }], video: { kind: 'rec', name: 'arjun.webm' } }
];
function summitApps() {
  const real = get('repo-summit-inbox', []).filter(x => x && x.email);
  const seen = new Set(real.map(x => x.email.toLowerCase()));
  return real.map(x => ({ ...x, live: true })).concat(SUMMIT_DEMO.filter(x => !seen.has(x.email)));
}
const review = () => get('repo-summit-review', {});
const decision = e => (review()[String(e).toLowerCase()] || {}).status || 'new';
const DEC = { new: ['To review', ''], invited: ['Invited', 'ok'], waitlist: ['Waitlist', 'warn'], declined: ['Not this year', 'bad'] };
/* the council meets every two weeks: next review is the next alternate Friday from 4 Dec 2026 */
function nextCouncil() { const d = new Date('2026-12-04T11:00:00+05:30'); while (d < new Date()) d.setDate(d.getDate() + 14); return d; }
const announcements = () => get('repo-summit-announcements', []);

const community = () => get('repo-community-v1', null);
const twin = () => get('repo-twin-v1', {});
const councils = () => get('repo-wisdom-councils', null);
const SK = () => window.REPO_SKILLS || { groups: [], skills: [], connectors: [], clients: [] };

/* Make sure the embedded Jury app opens on the administrator console (prototype session). */
function juryAdmin() {
  const me = get('repo-jury-session', null);
  if (!me || me.role !== 'admin') put('repo-jury-session', { id: 'u-repo', name: 'Repo Awards team', role: 'admin', org: 'Administrator · The Repo' });
}

/* ---------------- tabs ---------------- */
const J = p => ({ src: '/jury/?embed=1#/admin/' + p, jury: true });
const TABS = [
  { id: 'home', name: 'Overview', icon: 'grid' },
  { h: 'Programmes' },
  { id: 'awards', name: 'Awards', icon: 'trophy', line: 'The Repo Awards 2027: five families, twenty-seven awards, every application in one place.',
    subs: [['overview', 'Overview'], ['applications', 'Applications'], ['categories', 'Categories']], count: () => apps().length },
  { id: 'summit', name: 'Summit', icon: 'mic', line: 'Invite only. A council reviews applications every two weeks and invites the most serious builders.',
    subs: [['applications', 'Applications'], ['invited', 'Invited'], ['council', 'Council']], count: () => summitApps().filter(a => decision(a.email) === 'new').length },
  { id: 'nominations', name: 'Nominations', icon: 'pen', line: 'No public nominations. The jury nominates, and industry leaders nominate through private links.',
    subs: [['overview', 'Overview'], ['links', 'Nominator links', J('nominators')], ['pipeline', 'Nominee pipeline', J('nominees')]], count: () => nomInbox().length + juryNoms().filter(n => n.status === 'pending').length },
  { h: 'Apps' },
  { id: 'jury', name: 'Jury App', icon: 'gavel', line: 'The administrator console of the Jury app: vote control, jury vote status, publishing and the audit trail.',
    subs: [['awards', 'Awards', J('awards')], ['vote-control', 'Vote control', J('vote-control')], ['vote-status', 'Jury vote status', J('vote-status')], ['comments', 'Jury comments', J('comments')], ['publish', 'Publish', J('publish')], ['audit', 'Audit trail', J('audit')], ['users', 'Jury and users', J('users')]] },
  { id: 'summit-app', name: 'Summit App', icon: 'phone', line: 'The phone app invited founders use on the day: agenda, people and announcements.',
    subs: [['preview', 'Preview'], ['announcements', 'Announcements'], ['attendees', 'Attendees']] },
  { id: 'brain', name: 'Second Brain', icon: 'brain', line: 'The digital twins: draft a second brain from public sources, invite the person, watch them claim it. Plus Wisdom Circle councils.',
    subs: [['brains', 'Second brains', { src: '/second-brain/admin/?embed=1' }], ['circles', 'Wisdom Circles', { src: '/wisdom-circle/admin/?embed=1' }]] },
  { id: 'skills', name: 'Skill Library', icon: 'skills', line: 'Outlier-grade founder skills and the connectors they run on. Shown on the Second Brain home and at /skills/.',
    subs: [['skills', 'Skills'], ['connectors', 'Connectors'], ['publish', 'How to publish']], count: () => SK().skills.length },
  { id: 'community', name: 'Community', icon: 'users', line: 'Invite-only Inner and Outer Circles: invites, then WhatsApp, LinkedIn and ID checks before anyone gets in.',
    subs: [['admin', 'Review and invites', { src: '/community/admin/?embed=1' }]] }
];
const tab = id => TABS.find(t => t.id === id);

function route() {
  const h = decodeURI(location.hash.replace(/^#/, '')), [path, qs] = h.split('?'), [t, s] = path.split('/');
  const T = tab(t) || tab('home');
  const sub = T.subs ? (T.subs.find(x => x[0] === s) || T.subs[0]) : null;
  return { T, sub, q: Object.fromEntries(new URLSearchParams(qs || '')) };
}

function rail(T) {
  $('#rail').innerHTML = TABS.map(t => t.h ? `<h6>${t.h}</h6>` : `<a href="#${t.id}"${t.id === T.id ? ' aria-current="page"' : ''}>${ic(t.icon)}<span>${t.name}</span>${t.count && t.count() ? `<span class="n">${t.count()}</span>` : ''}</a>`).join('') +
    `<h6>Working files</h6><a href="/flows/" target="_blank" rel="noopener">${ic('flows')}<span>User flows</span></a>
     <p class="foot">Prototype. Everything here is saved in this browser only.</p>`;
}

function head(T, sub, acts = '') {
  return `<div class="ph"><div><p class="eb"><a href="#home">Admin</a><span>/</span>${esc(T.name)}</p><h1>${esc(T.name)}</h1><p class="lede">${esc(T.line || '')}</p></div>${acts ? `<div class="acts">${acts}</div>` : ''}</div>
    ${T.subs && T.subs.length > 1 ? `<nav class="subs" aria-label="${esc(T.name)} sections">${T.subs.map(s => `<a href="#${T.id}/${s[0]}"${s === sub ? ' aria-current="page"' : ''}>${s[2] ? ic('out') : ''}${esc(s[1])}</a>`).join('')}</nav>` : ''}`;
}

/* embedded existing tool */
function embed(src, label) {
  if (src.includes('/jury/')) juryAdmin();
  const full = src.replace(/[?&]embed=1/, '').replace(/\?#/, '#').replace(/\?$/, '');
  return `<div class="emb"><div class="emb-bar"><code>${esc(full)}</code>
    <button class="b sm" data-act="reload">${ic('reload')}Reload</button>
    <a class="b sm" href="${esc(full)}" target="_blank" rel="noopener">${ic('out')}Open full screen</a></div>
    <iframe id="tool" src="${esc(src)}" title="${esc(label)}" loading="eager"></iframe></div>`;
}
function fitTool() { const f = $('#tool'); if (!f) return; const top = f.getBoundingClientRect().top + scrollY; f.style.height = Math.max(520, innerHeight - Math.min(top, 260) - 24) + 'px'; }
addEventListener('resize', fitTool);

/* ---------------- pages ---------------- */
const P = {};

P.home = () => {
  const A = apps(), live = A.filter(a => a.live).length, S = summitApps(), C = community(), tw = twin(), sk = SK();
  const card = (id, icon, title, text, stats) => `<a class="card" href="#${id}"><div class="hd"><span class="ic">${ic(icon)}</span><b>${title}</b></div><p>${text}</p><div class="st">${stats.map(([n, l]) => `<span><i>${n}</i>${l}</span>`).join('')}</div></a>`;
  const U = window.Repo && Repo.user();
  return `<p class="eb">Admin portal</p><h1>Run <em>the Repo.</em></h1>
    <p class="lede">${U ? 'Hi ' + esc(U.name.split(' ')[0]) + '. ' : ''}Every programme and app in one place. The rest of the site is hidden while you're here; "Back to site" takes you out.</p>
    <div class="cards">
      ${card('awards', 'trophy', 'Awards', 'Twenty-seven awards in five families. Applications, categories and their status.', [[A.length, 'applications'], [live, 'live'], [AW().length, 'awards']])}
      ${card('summit', 'mic', 'Summit', 'Applications for the invite-only Summit, the council review and who is invited.', [[S.filter(a => decision(a.email) === 'new').length, 'to review'], [S.filter(a => decision(a.email) === 'invited').length, 'invited']])}
      ${card('nominations', 'pen', 'Nominations', 'Jury nominations, and nomination links for people who are not Jury.', [[nominators().filter(n => n.active !== false).length, 'live links'], [nomInbox().length, 'via links'], [juryNoms().length, 'by jury']])}
      ${card('jury', 'gavel', 'Jury App', 'Vote control, jury vote status, publishing and the audit trail.', [[juryUsers().filter(u => u.role !== 'admin' && u.active).length || 4, 'jurors'], [(jury() ? jury().audit.length : 0), 'audit entries']])}
      ${card('summit-app', 'phone', 'Summit App', 'What invited founders see on the day, and the announcements you send them.', [[announcements().length, 'announcements'], [S.filter(a => decision(a.email) === 'invited').length, 'attendees']])}
      ${card('brain', 'brain', 'Second Brain', 'Digital twins of founders: drafts, invites, verification. Plus Wisdom Circle councils.', [[Object.keys(tw.invites || {}).length, 'invited'], [Object.keys(tw.verified || {}).length, 'verified'], [(councils() || []).length || '—', 'custom councils']])}
      ${card('skills', 'skills', 'Skill Library', 'Founder skills and MCP connectors, and how a change gets published.', [[sk.skills.length, 'skills'], [sk.skills.filter(s => s.tier === 'outlier').length, 'outlier'], [sk.connectors.length, 'connectors']])}
      ${card('community', 'users', 'Community', 'Invites to the Inner and Outer Circle and the checks before anyone joins.', C ? [[C.members.inner, 'inner'], [C.members.outer, 'outer'], [C.queue.filter(q => q.status === 'pending').length, 'to check']] : [['34', 'inner'], ['162', 'outer']])}
    </div>
    <p class="note"><b>Who sees this:</b> Repo staff only. Jurors, second brain owners and community members never see the admin portal. Each of them has their own focused app. Every journey is mapped on <a href="/flows/#admin" target="_blank" rel="noopener">User flows</a>.</p>`;
};

/* ---- Awards ---- */
function appRow(p) {
  return `<button class="row" data-app="${esc(p.id)}" style="--cols:minmax(0,1.6fr) minmax(0,1.6fr) minmax(0,.8fr) auto">
    <span class="who">${av(p.applicant.name)}<span><b>${esc(p.applicant.name)}</b><small>${esc(p.company.name)}${p.applicant.city ? ' · ' + esc(p.applicant.city) : ''}</small></span></span>
    <span class="m">${(p.categories || []).map(c => esc(c.name)).join(', ')}</span>
    <span class="m">${fmtD(p.submittedAt)}</span>
    <span class="r">${p.live ? '<span class="chip ok">Live form</span>' : '<span class="chip dash">Demo</span>'}</span></button>`;
}
P['awards/overview'] = () => {
  const A = apps(), byAward = {}; A.forEach(p => (p.categories || []).forEach(c => byAward[c.slug] = (byAward[c.slug] || 0) + 1));
  const st = AW().map(a => awardStatus(a.slug)[0]);
  return `<div class="kpis">
      <div class="kpi"><small>Applications</small><b>${A.length}</b><span>${A.filter(a => a.live).length} from the live form</span></div>
      <div class="kpi"><small>Award entries</small><b>${Object.values(byAward).reduce((a, b) => a + b, 0)}</b><span>one person can enter several</span></div>
      <div class="kpi"><small>Voting open</small><b>${st.filter(s => s === 'Voting open').length}</b><span>of ${AW().length} awards</span></div>
      <div class="kpi"><small>Published</small><b>${st.filter(s => s === 'Results published').length}</b><span>shortlist ~125, winners 20–25</span></div>
    </div>
    <div class="acts" style="margin-top:16px"><a class="b dark" href="#awards/applications">Review applications ${ic('arrow')}</a><a class="b" href="#jury/vote-control">Vote control</a><a class="b" href="/awards/" target="_blank" rel="noopener">${ic('out')}Public Awards page</a><a class="b" href="/awards/apply/?award=builder-of-the-year" target="_blank" rel="noopener">${ic('out')}Try the application</a></div>
    <h2>Latest applications <small><a href="#awards/applications">See all</a></small></h2>
    <div class="list">${A.slice().sort((a, b) => String(b.submittedAt).localeCompare(String(a.submittedAt))).slice(0, 5).map(appRow).join('')}</div>
    <h2>Entries by award</h2>
    ${FAMS().map(f => `<div class="fam"><header><b>${esc(f.name)}</b><span>${esc(f.line)}</span></header>${AW().filter(a => a.family === f.id).map(a => { const [t, k] = awardStatus(a.slug); return `<a class="row" href="#awards/applications?award=${a.slug}" style="--cols:minmax(0,2fr) minmax(0,.7fr) auto"><span><b>${esc(a.name)}</b><small>${esc(a.line)}</small></span><span class="m">${plural(byAward[a.slug] || 0, 'entry', 'entries')}</span><span class="r"><span class="chip ${k}">${t}</span></span></a>`; }).join('')}</div>`).join('')}`;
};
P['awards/applications'] = q => {
  const sel = q.award || '';
  return `<div class="tools"><input class="search" id="q" type="search" placeholder="Search name, company or city" value="${esc(q.s || '')}">
      <select class="sel" id="aw" style="width:auto;min-height:42px;border-radius:999px"><option value="">All awards</option>${AW().map(a => `<option value="${a.slug}"${a.slug === sel ? ' selected' : ''}>${esc(a.name)}</option>`).join('')}</select></div>
    <div class="list" id="al"></div>
    <p class="note">Applications arrive from <code>/awards/apply/</code>. Contact details stay hidden from jurors until someone is shortlisted. Open a row to see the entry, then open the full dossier in the Jury app.</p>`;
};
function drawApps() {
  const el = $('#al'); if (!el) return;
  const s = ($('#q').value || '').toLowerCase(), aw = $('#aw').value;
  const L = apps().filter(p => (!aw || (p.categories || []).some(c => c.slug === aw)) && (!s || [p.applicant.name, p.company.name, p.applicant.city].join(' ').toLowerCase().includes(s)));
  el.innerHTML = `<div class="row h" style="--cols:minmax(0,1.6fr) minmax(0,1.6fr) minmax(0,.8fr) auto"><span>Applicant</span><span>Awards</span><span>Submitted</span><span>Source</span></div>` + (L.map(appRow).join('') || '<p class="empty">No applications match.</p>');
}
P['awards/categories'] = () => `${FAMS().map(f => `<div class="fam"><header><b>${esc(f.name)}</b><span>${esc(f.line)}</span></header>${AW().filter(a => a.family === f.id).map(a => { const [t, k] = awardStatus(a.slug); return `<div class="row" style="--cols:minmax(0,2.2fr) auto"><span><b>${esc(a.name)}</b><small>${esc(a.line)}</small></span><span class="r"><span class="chip ${k}">${t}</span><a class="b sm" href="/awards/categories/${a.slug}/" target="_blank" rel="noopener">${ic('out')}Page</a></span></div>`; }).join('')}</div>`).join('')}
  <p class="note"><b>Editing categories:</b> the award list lives in <code>awards/data.js</code> and the public pages are generated by <code>node tools/build-events.mjs</code>. Voting windows, nominations and publishing are set in <a href="#jury/vote-control">Jury App → Vote control</a>. Repo plans 24 categories; 7 are still to come from Mayank.</p>`;

function openApp(id) {
  const p = apps().find(x => x.id === id); if (!p) return;
  const cats = p.categories || [];
  drawer(`<p class="eb">${p.live ? 'Live application' : 'Demo application'} · ${esc(p.id)}</p><h3>${esc(p.applicant.name)}</h3>
    <p class="sub">${esc(p.applicant.title || '')}${p.company.name ? ' · ' + esc(p.company.name) : ''}${p.applicant.city ? ' · ' + esc(p.applicant.city) : ''}</p>
    ${p.company.oneLiner ? `<p>${esc(p.company.oneLiner)}</p>` : ''}
    <h4>Entered for</h4><div class="acts">${cats.map(c => `<a class="b sm" href="#jury/awards?dossier=${encodeURIComponent(p.id + '::' + c.slug)}&award=${c.slug}">${esc(c.name)} ${ic('arrow')}</a>`).join('')}</div>
    ${cats.slice(0, 1).map(c => `<h4>${esc(c.name)}: first answers</h4><dl>${(c.answers || []).slice(0, 3).map(a => `<div><dt>${esc(a.step)}</dt><dd>${esc(((a.items || []).find(i => typeof i.value === 'string') || {}).value || '—')}</dd></div>`).join('')}</dl>`).join('')}
    <h4>Submitted</h4><p>${fmtD(p.submittedAt)} · answered with ${esc(p.answeredWith || 'form')}</p>
    <div class="acts">${cats[0] ? `<a class="b dark" href="#jury/awards?dossier=${encodeURIComponent(p.id + '::' + cats[0].slug)}&award=${cats[0].slug}">${ic('gavel')}Open dossier in the Jury app</a>` : ''}</div>`);
}

/* ---- Summit ---- */
function sRow(a) {
  const [t, k] = DEC[decision(a.email)];
  return `<button class="row" data-sapp="${esc(a.email)}" style="--cols:minmax(0,1.6fr) minmax(0,.8fr) minmax(0,1.6fr) auto">
    <span class="who">${av(a.name || a.email)}<span><b>${esc(a.name || a.email)}</b><small>${esc(a.company || '')}${a.stage ? ' · ' + esc(a.stage) : ''}</small></span></span>
    <span class="m">${a.band === 'later' ? 'Series A–B' : 'Seed and earlier'}</span>
    <span class="m">${(a.proofs || []).map(p => esc({ website: 'Website', idea: 'Idea', demo: 'Demo', github: 'GitHub', bts: 'Behind the scenes' }[p.k] || p.k)).join(' · ')}${a.video ? ' · Video' : ''}</span>
    <span class="r">${a.live ? '' : '<span class="chip dash">Demo</span>'}<span class="chip ${k}">${t}</span></span></button>`;
}
P['summit/applications'] = q => {
  const S = summitApps(), f = q.f || 'new';
  const cnt = k => S.filter(a => k === 'all' || decision(a.email) === k).length;
  return `<div class="kpis"><div class="kpi"><small>Applications</small><b>${S.length}</b><span>${S.filter(a => a.live).length} from the live form</span></div>
      <div class="kpi"><small>To review</small><b>${cnt('new')}</b><span>next council ${fmtD(nextCouncil().toISOString())}</span></div>
      <div class="kpi"><small>Invited</small><b>${cnt('invited')}</b><span>few seats, about 300 in the room</span></div>
      <div class="kpi"><small>Waitlist</small><b>${cnt('waitlist')}</b><span>reconsidered each round</span></div></div>
    <div class="tools" style="margin-top:16px">${[['new', 'To review'], ['invited', 'Invited'], ['waitlist', 'Waitlist'], ['declined', 'Not this year'], ['all', 'All']].map(([k, t]) => `<a class="b sm" href="#summit/applications?f=${k}" aria-pressed="${f === k}">${t} · ${cnt(k)}</a>`).join('')}
      <a class="b sm" href="/summit/apply/" target="_blank" rel="noopener" style="margin-left:auto">${ic('out')}Try the application</a></div>
    <div class="list">${S.filter(a => f === 'all' || decision(a.email) === f).map(sRow).join('') || '<p class="empty">Nothing here.</p>'}</div>
    <p class="note">Applications arrive from <code>/summit/apply/</code>: about them, proof of the idea, GitHub activity, a video and the behind the scenes. Rows marked Demo are fictional until real ones come in. Decisions are saved in this browser.</p>`;
};
P['summit/invited'] = () => {
  const L = summitApps().filter(a => decision(a.email) === 'invited');
  return `<div class="list">${L.map(sRow).join('') || '<p class="empty">Nobody invited yet. Open an application and choose "Invite".</p>'}</div>
    <p class="note">Invited founders get the Summit app (<a href="#summit-app">Summit App tab</a>). The Summit is in Bengaluru, April–May 2027; the exact date is <span class="chip dash">to be confirmed</span></p>`;
};
P['summit/council'] = () => {
  const n = nextCouncil(), rounds = [-14, 0, 14, 28].map(d => { const x = new Date(n); x.setDate(x.getDate() + d); return x; });
  return `<div class="two"><div><h2 style="margin-top:0">How selection works</h2>
      <div class="list">${[['Apply', 'Founders from anywhere in India and APAC apply, from the idea stage to scaled founders.'], ['Council reviews', 'Every two weeks the council reads every new application.'], ['Invite, waitlist or not this year', 'Invited founders get a seat. The waitlist is reconsidered next round.'], ['The day', 'Invited founders use the Summit app on the day.']].map(([t, d], i) => `<div class="row" style="--cols:auto minmax(0,1fr)"><span class="chip">${i + 1}</span><span><b>${t}</b><small>${d}</small></span></div>`).join('')}</div></div>
      <div><h2 style="margin-top:0">Review rounds</h2><div class="list">${rounds.map((d, i) => `<div class="row" style="--cols:minmax(0,1fr) auto"><span><b>${d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</b><small>${i === 0 ? 'Last round' : i === 1 ? 'Next round' : 'Planned'}</small></span><span class="r"><span class="chip ${i === 1 ? 'acc' : ''}">${i === 0 ? 'Done' : i === 1 ? 'Next' : 'Planned'}</span></span></div>`).join('')}</div>
      <p class="note">Council members and the exact cadence are placeholders until Repo confirms them.</p></div></div>`;
};
function openSummit(email) {
  const a = summitApps().find(x => x.email === email); if (!a) return;
  const Q = window.SUMMIT_Q, qText = id => { const all = Array.isArray(Q) ? Q : Q ? Object.values(Q).flat() : []; const f = all.find(x => x && (x.id === id)); return f ? (f.q || f.label || f.title || id) : ({ why: 'Why the Summit, and what they are building' }[id] || String(id).replace(/[-_]/g, ' ').replace(/^./, c => c.toUpperCase())); };
  const d = decision(a.email);
  drawer(`<p class="eb">${a.live ? 'Live application' : 'Demo application'} · ${DEC[d][0]}</p><h3>${esc(a.name || a.email)}</h3>
    <p class="sub">${esc(a.company || '')}${a.stage ? ' · ' + esc(a.stage) : ''} · applied ${fmtD(a.at)}</p>
    <h4>Answers</h4><dl>${Object.entries(a.a || {}).map(([k, v]) => `<div><dt>${esc(qText(k))}</dt><dd>${esc(Array.isArray(v) ? v.join(', ') : typeof v === 'object' ? JSON.stringify(v) : v)}</dd></div>`).join('') || '<p class="sub">No answers.</p>'}</dl>
    <h4>Proof</h4><dl>${(a.proofs || []).map(p => `<div><dt>${esc({ website: 'Website', idea: 'Proof of the idea', demo: 'Demo', github: 'GitHub', bts: 'Behind the scenes' }[p.k] || p.k)}</dt><dd>${esc(p.v)}${p.gh ? `\n${p.gh.commits} commits · ${p.gh.active} active days · ${p.gh.repos} repos${p.gh.langs ? ' · ' + p.gh.langs.join(', ') : ''}` : ''}</dd></div>`).join('') || '<p class="sub">None given.</p>'}</dl>
    <h4>Video</h4><p>${a.video ? esc(a.video.kind === 'link' ? (a.video.url || a.video.name) : a.video.name) : 'No video'}</p>
    <h4>Decision</h4><div class="acts">
      <button class="b ${d === 'invited' ? 'dark' : 'ok'}" data-dec="invited" data-email="${esc(a.email)}">${ic('check')}Invite</button>
      <button class="b ${d === 'waitlist' ? 'dark' : 'warn'}" data-dec="waitlist" data-email="${esc(a.email)}">${ic('clock')}Waitlist</button>
      <button class="b ${d === 'declined' ? 'dark' : 'bad'}" data-dec="declined" data-email="${esc(a.email)}">${ic('x')}Not this year</button>
      ${d !== 'new' ? `<button class="b" data-dec="new" data-email="${esc(a.email)}">Undo</button>` : ''}</div>
    <p class="sub" style="font-size:13px">Demo: nothing is sent. In the live product the founder gets the invite on email and WhatsApp.</p>`);
}

/* ---- Nominations ---- */
P['nominations/overview'] = () => {
  const N = nominators(), I = nomInbox(), JN = juryNoms(), U = juryUsers();
  const uname = id => (U.find(u => u.id === id) || {}).name || id;
  const rows = I.map(x => ({ name: x.name, sub: [x.title, x.company].filter(Boolean).join(', '), award: x.award, by: (x.nominatedBy || {}).name || 'Nominator link', kind: 'Private link', at: x.at, st: 'pending' }))
    .concat(JN.map(c => ({ name: c.name, sub: [c.title, c.company].filter(Boolean).join(', '), award: c.award, by: uname(c.addedBy), kind: c.source === 'suggested' ? 'Juror' : 'Jury', at: c.at, st: c.status })))
    .sort((a, b) => String(b.at).localeCompare(String(a.at)));
  return `<div class="kpis"><div class="kpi"><small>Nominator links</small><b>${N.filter(n => n.active !== false).length}</b><span>${N.filter(n => n.active === false).length} turned off</span></div>
      <div class="kpi"><small>Via private links</small><b>${I.length}</b><span>land as pending</span></div>
      <div class="kpi"><small>By the jury</small><b>${JN.length}</b><span>${JN.filter(n => n.status === 'pending').length} waiting for the Grand Jury</span></div></div>
    <div class="acts" style="margin-top:16px"><a class="b dark" href="#nominations/links">${ic('link')}Create a nominator link</a><a class="b" href="#nominations/pipeline">Nominee pipeline</a></div>
    <h2>All nominations</h2>
    <div class="list"><div class="row h" style="--cols:minmax(0,1.6fr) minmax(0,1.2fr) minmax(0,1fr) auto"><span>Nominee</span><span>Award</span><span>Nominated by</span><span>Status</span></div>
      ${rows.map(r => `<div class="row" style="--cols:minmax(0,1.6fr) minmax(0,1.2fr) minmax(0,1fr) auto"><span class="who">${av(r.name)}<span><b>${esc(r.name)}</b><small>${esc(r.sub)}</small></span></span><span class="m">${esc(awardName(r.award))}</span><span class="m">${esc(r.by)}<small>${esc(r.kind)} · ${fmtD(r.at)}</small></span><span class="r"><span class="chip ${r.st === 'active' ? 'ok' : r.st === 'pending' ? 'warn' : ''}">${r.st === 'active' ? 'On the list' : esc(r.st)}</span></span></div>`).join('') || '<p class="empty">No nominations yet. Open the Jury app once to load the demo data, or send a nominator link.</p>'}</div>
    <p class="note"><b>The rule:</b> there are no public nominations on the Awards pages. Jury and Grand Jury nominate inside the Jury app (Grand Jury straight onto the list, jurors as pending). Industry leaders outside the jury get a private link at <code>/nominate/?k=…</code> with their own award list and limit.</p>`;
};

/* ---- Summit App ---- */
let appOK = null;
P['summit-app/preview'] = () => `<div class="phone-wrap"><div class="phone" id="phone"><iframe id="ph" src="/summit-app/" title="Summit app preview"></iframe></div>
  <div><h2 style="margin-top:0">What invited founders see</h2>
    <p class="lede" style="font-size:15.5px">A focused phone app: the day's agenda, who else is in the room, and announcements from Repo. Only invited founders can open it.</p>
    <div class="acts"><a class="b dark" href="/summit-app/" target="_blank" rel="noopener">${ic('out')}Open the Summit app</a><a class="b" href="#summit-app/announcements">Send an announcement</a></div>
    <div id="appstate"></div></div></div>`;
P['summit-app/announcements'] = () => {
  const L = announcements();
  return `<div class="two"><form class="form" id="annf"><b style="font-weight:500;font-size:17px">New announcement</b>
      <label class="fld"><span>Title</span><input class="in" name="t" required maxlength="80" placeholder="Doors open at 9:00"></label>
      <label class="fld"><span>Message</span><textarea class="ta" name="b" required maxlength="400" placeholder="Registration is at the main hall. Bring the QR code from your invite."></textarea></label>
      <label class="fld"><span>Send to</span><select class="sel" name="to"><option>Everyone invited</option><option>Seed and earlier</option><option>Series A–B</option></select></label>
      <button class="b dark">${ic('send')}Post to the Summit app</button>
      <p class="sub" style="margin:0;color:var(--mute);font-size:13px">Saved in <code>repo-summit-announcements</code>; the Summit app shows the latest ones. Demo: no push notification is sent.</p></form>
    <div><h2 style="margin-top:0">Posted <small>${L.length}</small></h2>${L.map((a, i) => `<div class="ann"><small>${fmtD(a.at)} · ${esc(a.to || 'Everyone invited')}</small><b>${esc(a.title)}</b><p>${esc(a.body)}</p><button class="b sm" data-del-ann="${i}" style="margin-top:10px">${ic('x')}Remove</button></div>`).join('') || '<p class="empty" style="border:1px dashed var(--line2);border-radius:16px">Nothing posted yet.</p>'}</div></div>`;
};
P['summit-app/attendees'] = () => {
  const L = summitApps().filter(a => decision(a.email) === 'invited');
  return `<div class="list">${L.map(sRow).join('') || '<p class="empty">No attendees yet. Invite founders in <a href="#summit/applications">Summit → Applications</a>.</p>'}</div>`;
};

/* ---- Skills ---- */
P['skills/skills'] = q => {
  const K = SK();
  return `<div class="kpis"><div class="kpi"><small>Skills</small><b>${K.skills.length}</b><span>${K.skills.filter(s => s.tier === 'outlier').length} outlier · ${K.skills.filter(s => s.tier !== 'outlier').length} basics</span></div>
      <div class="kpi"><small>Groups</small><b>${K.groups.length}</b><span>shelves on /skills/</span></div>
      <div class="kpi"><small>Starred</small><b>${K.skills.filter(s => s.star).length}</b><span>shown first</span></div>
      <div class="kpi"><small>Connectors</small><b>${K.connectors.length}</b><span>${K.clients.length} AI apps supported</span></div></div>
    <div class="tools" style="margin-top:16px"><input class="search" id="sq" type="search" placeholder="Search skills, people, tags" value="${esc(q.s || '')}">
      <select class="sel" id="sg" style="width:auto;min-height:42px;border-radius:999px"><option value="">All groups</option>${K.groups.map(g => `<option value="${g.id}">${esc(g.name)}</option>`).join('')}</select>
      <a class="b sm" href="/skills/" target="_blank" rel="noopener">${ic('out')}Open the library</a></div>
    <div class="list" id="sl"></div>`;
};
function drawSkills() {
  const el = $('#sl'); if (!el) return; const K = SK(), s = $('#sq').value.toLowerCase(), g = $('#sg').value;
  const gname = id => (K.groups.find(x => x.id === id) || {}).name || id;
  const L = K.skills.filter(k => (!g || k.group === g) && (!s || [k.title, k.after, k.line, (k.tags || []).join(' ')].join(' ').toLowerCase().includes(s)));
  el.innerHTML = `<div class="row h" style="--cols:minmax(0,2fr) minmax(0,1.1fr) auto"><span>Skill</span><span>Group</span><span>Tier</span></div>` +
    (L.map(k => `<a class="row" href="/skills/#${k.id}" target="_blank" rel="noopener" style="--cols:minmax(0,2fr) minmax(0,1.1fr) auto"><span><b>${k.star ? '★ ' : ''}${esc(k.title)}</b><small>${esc(k.line)}${k.after ? ' · after ' + esc(k.after) : ''}</small></span><span class="m">${esc(gname(k.group))}</span><span class="r"><span class="chip ${k.tier === 'outlier' ? 'acc' : ''}">${k.tier === 'outlier' ? 'Outlier' : 'Low priority'}</span></span></a>`).join('') || '<p class="empty">No skills match.</p>');
}
P['skills/connectors'] = () => {
  const K = SK();
  return `<div class="list">${K.connectors.map(c => `<div class="row" style="--cols:minmax(0,2fr) minmax(0,.8fr) auto"><span><b>${esc(c.name)}</b><small>${esc(c.line)}</small></span><span class="m">${esc(c.cat)}</span><span class="r">${c.own ? '<span class="chip warn">Live at launch</span>' : c.url ? `<a class="b sm" href="${esc(c.url)}" target="_blank" rel="noopener">${ic('out')}Docs</a>` : ''}</span></div>`).join('')}</div>
    <h2>Works in</h2><div class="list">${K.clients.map(c => `<div class="row" style="--cols:minmax(0,1fr) auto"><span><b>${esc(c.name)}</b><small>${esc((c.steps || [])[0] || '')}</small></span><span class="r"><span class="chip">${esc(c.how)}</span></span></div>`).join('')}</div>`;
};
P['skills/publish'] = () => `<div class="list">${[
  ['Edit the source', 'Every skill, connector and AI app lives in <code>skills/data.js</code>. Add or change a skill there.'],
  ['Regenerate the files', 'Run <code>node tools/build-skills.mjs</code>. It rewrites each <code>SKILL.md</code>, <code>skills.json</code> and the install script.'],
  ['Push to main', 'Vercel deploys main. The library at <code>/skills/</code> and the Second Brain home pick it up.'],
  ['Keep the bar high', 'Only what outlier founders actually run goes in as "outlier". Basics stay as low priority.']
].map(([t, d], i) => `<div class="row" style="--cols:auto minmax(0,1fr)"><span class="chip">${i + 1}</span><span><b>${t}</b><small>${d}</small></span></div>`).join('')}</div>
  <p class="note">In the live product this becomes an editor with review. For the prototype the data file is the source of truth, so changes go through the repository.</p>`;

/* ---------------- render ---------------- */
function render() {
  const { T, sub, q } = route();
  rail(T);
  const m = $('#main');
  if (T.id === 'home') { m.innerHTML = P.home(); document.title = 'Admin · The Repo'; return; }
  let body;
  if (sub[2]) {
    let src = sub[2].src;
    if (T.id === 'jury' && q.dossier) src = '/jury/?embed=1#/admin/nominees?award=' + encodeURIComponent(q.award || '') + '&n=' + encodeURIComponent(q.dossier);
    body = embed(src, T.name + ': ' + sub[1]);
  } else body = (P[T.id + '/' + sub[0]] || (() => '<p class="empty">Coming soon.</p>'))(q);
  m.innerHTML = head(T, sub) + body;
  document.title = `${T.name} · Admin · The Repo`;
  if ($('#tool')) { fitTool(); $('#tool').addEventListener('load', fitTool); }
  if ($('#al')) { drawApps(); $('#q').oninput = drawApps; $('#aw').onchange = drawApps; }
  if ($('#sl')) { drawSkills(); $('#sq').oninput = drawSkills; $('#sg').onchange = drawSkills; }
  if ($('#annf')) $('#annf').onsubmit = e => {
    e.preventDefault(); const f = new FormData(e.target);
    const L = announcements(); L.unshift({ id: 'an-' + Date.now().toString(36), title: String(f.get('t')).trim(), body: String(f.get('b')).trim(), to: f.get('to'), at: new Date().toISOString(), by: (window.Repo && Repo.user() || {}).name || 'Repo team' });
    put('repo-summit-announcements', L); toast('Posted to the Summit app'); render();
  };
  if ($('#phone')) checkApp();
}
async function checkApp() {
  if (appOK === null) { try { const r = await fetch('/summit-app/', { method: 'HEAD', cache: 'no-store' }); appOK = r.ok; } catch { appOK = false; } }
  const el = $('#appstate'); if (!el) return;
  if (!appOK) { $('#phone').innerHTML = `<div class="emb" style="height:100%;border:0;border-radius:34px;display:grid;place-items:center"><div class="gone"><b>Being built</b>The Summit app lands at /summit-app/ shortly.</div></div>`; el.innerHTML = '<p class="note">The Summit app is being built in parallel. This preview fills in by itself once it is live.</p>'; }
}

function drawer(html) {
  closeDrawer();
  $('#drawer').innerHTML = `<div class="dw-scrim" data-act="close"></div><aside class="dw" role="dialog" aria-modal="true"><button class="x" data-act="close" aria-label="Close">${ic('x')}</button>${html}</aside>`;
  document.body.style.overflow = 'hidden'; $('.dw .x').focus();
}
function closeDrawer() { $('#drawer').innerHTML = ''; document.body.style.overflow = ''; }

document.addEventListener('click', e => {
  const t = e.target.closest('[data-act],[data-app],[data-sapp],[data-dec],[data-del-ann]'); if (!t) return;
  if (t.dataset.act === 'close') return closeDrawer();
  if (t.dataset.act === 'reload') { const f = $('#tool'); if (f) f.src = f.src; return; }
  if (t.dataset.app) return openApp(t.dataset.app);
  if (t.dataset.sapp) return openSummit(t.dataset.sapp);
  if (t.dataset.dec) {
    const r = review(), k = t.dataset.email.toLowerCase();
    if (t.dataset.dec === 'new') delete r[k]; else r[k] = { status: t.dataset.dec, at: new Date().toISOString(), by: (window.Repo && Repo.user() || {}).name || 'Repo team' };
    put('repo-summit-review', r); toast(t.dataset.dec === 'new' ? 'Decision undone' : DEC[t.dataset.dec][0]); render(); openSummit(t.dataset.email); return;
  }
  if (t.dataset.delAnn != null) { const L = announcements(); L.splice(+t.dataset.delAnn, 1); put('repo-summit-announcements', L); render(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });
$('#mode').onclick = () => {
  const r = document.documentElement, t = r.dataset.theme === 'dark' ? 'light' : 'dark';
  if (window.Repo && Repo.setTheme) Repo.setTheme(t); else localStorage.setItem('repo-theme', t);
  r.dataset.theme = t;
  const f = $('#tool'); if (f) f.src = f.src;
  const p = $('#ph'); if (p) p.src = p.src;
};
addEventListener('hashchange', () => { closeDrawer(); render(); scrollTo({ top: 0 }); });
addEventListener('storage', () => { if (!$('#tool')) render(); });

/* First visit: the Jury app seeds its demo state (votes, nominator links, audit). Load it once, hidden, so the numbers here are real. */
function seedJury() {
  if (jury()) return;
  const f = document.createElement('iframe'); f.hidden = true; f.src = '/jury/?embed=1'; f.setAttribute('aria-hidden', 'true');
  f.onload = () => { setTimeout(() => { if (!$('#tool')) render(); f.remove(); }, 300); };
  document.body.appendChild(f);
}
const start = () => { render(); seedJury(); };
if (window.Repo && Repo.requireAdmin) Repo.requireAdmin(start); else start();
})();
