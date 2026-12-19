/* =====================================================================
   Wisdom Circle: councils and shared helpers.
   A council is a named set of seats. Each seat is a ROLE (believer,
   bootstrapped, funded, investor, founder, expert) filled by a person from
   the Second Brain demo data (/second-brain/data.js), so the room shows the
   same people and the same photos as Second Brain.
   Seats are ILLUSTRATIVE DEMOS built from public sources. None of these
   people has joined, reviewed or endorsed Repo.
   Default councils live here; councils created in /wisdom-circle/admin/ are
   saved in this browser (localStorage "repo-wisdom-councils") for the prototype.
   ===================================================================== */
window.WC = (() => {
const D = window.TWIN;

const ROLES = [
  { id: 'believer', name: 'The believer', short: 'Believer', ask: 'Backs the big, long bet. Asks what this could become if it works.' },
  { id: 'bootstrapped', name: 'The bootstrapper', short: 'Bootstrapped', ask: 'Built without outside money. Asks how this pays for itself.' },
  { id: 'funded', name: 'The funded founder', short: 'Funded', ask: 'Raised and scaled with capital. Asks what speed is worth here.' },
  { id: 'investor', name: 'The investor', short: 'Investor', ask: 'Writes the cheques. Asks about the market, the risk and the return.' },
  { id: 'founder', name: 'The founder', short: 'Founder', ask: 'Has been in your chair. Asks what you would actually do on Monday.' },
  { id: 'expert', name: 'The expert', short: 'Expert', ask: 'Knows the field deeply. Asks what the domain really allows.' },
];
const roleById = Object.fromEntries(ROLES.map(r => [r.id, r]));

const DEFAULTS = [
  { id: 'founders', name: "Founder's Council", blurb: 'The everyday council for any hard call: raise, hire, price, pivot or wait.', builtin: true,
    seats: [['believer', 'vinod-khosla'], ['bootstrapped', 'sridhar-vembu'], ['funded', 'deepinder-goyal'], ['investor', 'vani-kola'], ['founder', 'nithin-kamath'], ['expert', 'paul-graham', 'early-stage startups']] },
  { id: 'saas', name: 'SaaS Council', blurb: 'For building software from India for the world: pricing, sales motion, first US customers.', builtin: true,
    seats: [['believer', 'girish-mathrubootham'], ['bootstrapped', 'rob-walling'], ['funded', 'prukalpa-sankar'], ['investor', 'shekhar-kirani'], ['founder', 'abhinav-asthana'], ['expert', 'patrick-mckenzie', 'pricing software']] },
  { id: 'bharat', name: 'Bharat Council', blurb: 'For products for the next 500 million: payments, public rails, trust and distribution.', builtin: true,
    seats: [['believer', 'nandan-nilekani'], ['bootstrapped', 'kailash-nadh'], ['funded', 'harshil-mathur'], ['investor', 'sanjay-swamy'], ['founder', 'kunal-shah'], ['expert', 'pramod-varma', 'India Stack and UPI']] },
  { id: 'consumer', name: 'Consumer Brand Council', blurb: 'For D2C and consumer brands: channels, margins, marketing spend and brand heat.', builtin: true,
    seats: [['believer', 'kunal-shah'], ['bootstrapped', 'derek-sivers'], ['funded', 'falguni-nayar'], ['investor', 'kunal-bahl'], ['founder', 'shantanu-deshpande'], ['expert', 'deepinder-goyal', 'unit economics']] },
  { id: 'ai', name: 'AI Council', blurb: 'For building with AI: what to build, where the moat is, model costs, and when agents are ready.', builtin: true,
    seats: [['believer', 'sam-altman'], ['bootstrapped', 'paras-chopra'], ['funded', 'aravind-srinivas'], ['investor', 'rajan-anandan'], ['founder', 'dheeraj-pandey'], ['expert', 'arvind-jain', 'enterprise AI']] },
  { id: 'fundraising', name: 'Fundraising Council', blurb: 'For money decisions: when to raise, how much, at what price, and from whom.', builtin: true,
    seats: [['believer', 'naval-ravikant'], ['bootstrapped', 'jason-cohen'], ['funded', 'harshil-mathur'], ['investor', 'avnish-bajaj'], ['founder', 'sanjeev-bikhchandani'], ['expert', 'sajith-pai', 'venture math']] },
  { id: 'devtools', name: 'Developer Tools Council', blurb: 'For products developers use: open source, bottom-up adoption and turning users into revenue.', builtin: true,
    seats: [['believer', 'jyoti-bansal'], ['bootstrapped', 'dhh'], ['funded', 'ritesh-arora'], ['investor', 'dev-khare'], ['founder', 'tanmai-gopal'], ['expert', 'joel-spolsky', 'developer products']] },
  { id: 'deeptech', name: 'Deep Tech Council', blurb: 'For hardware, EV, space and other long, capital-heavy builds from India.', builtin: true,
    seats: [['believer', 'anand-mahindra'], ['bootstrapped', 'sridhar-vembu'], ['funded', 'tarun-mehta'], ['investor', 'karthik-reddy'], ['founder', 'pawan-kumar-chandana'], ['expert', 'mohandas-pai', 'policy and capital']] },
  { id: 'creator', name: 'Creator and Media Council', blurb: 'For audience-led businesses: content, community, courses and media.', builtin: true,
    seats: [['believer', 'nikhil-kamath'], ['bootstrapped', 'shantanu-deshpande'], ['funded', 'harkirat-singh'], ['investor', 'siddhartha-ahluwalia'], ['founder', 'raj-shamani'], ['expert', 'amit-varma', 'ideas and audience']] },
].map(c => ({ ...c, seats: c.seats.map(([role, pid, field]) => ({ role, pid, field: field || '' })) }));

const KEY = 'repo-wisdom-councils';
const loadCustom = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const saveCustom = list => localStorage.setItem(KEY, JSON.stringify(list));
const all = () => [...DEFAULTS, ...loadCustom()];
const byId = id => all().find(c => c.id === id);

/* ---------- small helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'council';

/* ---------- avatars: same photos as Second Brain (shared cache "repo-twin-photos") ---------- */
const HUES = [['#4285f4', '#9b72cb'], ['#9b72cb', '#d96570'], ['#1a73e8', '#34a853'], ['#d96570', '#f29900'], ['#0b8043', '#4285f4'], ['#7b1fa2', '#4285f4'], ['#c5221f', '#9b72cb'], ['#00897b', '#1a73e8']];
const initials = n => n.split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase();
const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const PH = (() => { try { return JSON.parse(localStorage.getItem('repo-twin-photos')) || {}; } catch { return {}; } })();
const photoOf = p => PH[p.id] || (p.x ? `https://unavatar.io/x/${p.x}?fallback=false` : null);
function av(p, size = 40, cls = '') {
  if (!p) return '';
  const [a, b] = HUES[hash(p.id) % HUES.length], src = photoOf(p);
  return `<span class="av ${cls}" data-pid="${esc(p.id)}" style="--s:${size}px;background:linear-gradient(135deg,${a},${b})">${esc(initials(p.n))}${src ? `<img src="${esc(src)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</span>`;
}
async function loadPhotos(people) {
  const need = people.filter(p => p && p.w && !PH[p.id]);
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
    $$('.av[data-pid]').forEach(el => { const src = PH[el.dataset.pid]; if (!src) return; const old = $('img', el); if (old && old.getAttribute('src') === src) return; old && old.remove(); el.insertAdjacentHTML('beforeend', `<img src="${esc(src)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">`); });
  } catch { /* offline: initials stay */ }
}
const peopleOf = c => c.seats.map(s => D.byId[s.pid]).filter(Boolean);

/* ---------- theme ---------- */
function themeToggle(btn) {
  const r = document.documentElement;
  btn.onclick = () => { r.dataset.theme = r.dataset.theme === 'dark' ? 'light' : 'dark'; localStorage.setItem('repo-theme', r.dataset.theme); };
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => { if (!localStorage.getItem('repo-theme')) r.dataset.theme = e.matches ? 'dark' : 'light'; });
}

return { D, ROLES, roleById, DEFAULTS, loadCustom, saveCustom, all, byId, $, $$, esc, slug, av, loadPhotos, peopleOf, themeToggle };
})();
