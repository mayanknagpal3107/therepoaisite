/* =====================================================================
   Repo Community: shared state for the invite-only entry and the admin queue.
   Prototype: everything lives in this browser (localStorage "repo-community-v1").

   Rules (Mayank, Dec 2026): invite only, nobody can apply. WhatsApp-first.
   Joining needs a WhatsApp OTP, a real-name LinkedIn profile and a government ID.
   Inner circle: 30-50 people, mostly award winners (plus jury referrals).
   Outer circle: 150-200 people from the Awards and Summit shortlist.
   ===================================================================== */
window.RC = (() => {
const KEY = 'repo-community-v1';
const CIRCLES = {
  inner: { name: 'Inner Circle', cap: '30 to 50', who: 'Award winners, jury referrals and founders who have made it', perks: ['A private WhatsApp group with the circle', 'Small dinners with founders who have done it', 'First look at every Repo Original', 'Up to 3 invites you can send to the outer circle'], invites: 3 },
  outer: { name: 'Outer Circle', cap: '150 to 200', who: 'The Awards and Summit shortlist', perks: ['A WhatsApp community for the shortlist', 'City meetups and Summit side events', 'Office hours with the inner circle', 'Up to 1 invite you can send, checked by Repo'], invites: 1 }
};
const SEED = () => ({
  v: 1,
  invites: {
    'RC-INNER-7Q2K': { code: 'RC-INNER-7Q2K', name: 'Aisha Naidu', phone: '+91 98450 12345', circle: 'inner', by: 'Repo team', note: 'Winner, Builder of the Year', at: Date.now() - 864e5 * 2, status: 'sent' },
    'RC-OUTER-4M9P': { code: 'RC-OUTER-4M9P', name: 'Aisha Naidu', phone: '+91 98450 12345', circle: 'outer', by: 'Repo team', note: 'Shortlisted, Awards 2027', at: Date.now() - 864e5, status: 'sent' },
    'RC-INNER-2HXA': { code: 'RC-INNER-2HXA', name: 'Rohan Kulkarni', phone: '+91 99000 41120', circle: 'inner', by: 'Nandini Rao (Grand Jury)', note: 'Jury referral', at: Date.now() - 864e5 * 4, status: 'sent' }
  },
  /* people waiting for a Repo check, newest first */
  queue: [
    { id: 'q-ira', name: 'Ira Khanna', circle: 'outer', code: 'RC-OUTER-9TTR', phone: '+91 98111 20931', li: 'linkedin.com/in/ira-khanna', liName: 'Ira Khanna', idType: 'Aadhaar via DigiLocker', idLast: '4821', idName: 'Ira Khanna', at: Date.now() - 36e5 * 5, status: 'pending' },
    { id: 'q-dev', name: 'Dev Malhotra', circle: 'inner', code: 'RC-INNER-5KLM', phone: '+91 98200 77310', li: 'linkedin.com/in/devmalhotra', liName: 'Devansh Malhotra', idType: 'PAN', idLast: '7F', idName: 'Devansh Malhotra', at: Date.now() - 36e5 * 20, status: 'pending', flag: 'Name on the invite is short for the name on LinkedIn and the ID' },
    { id: 'q-sam', name: 'Sameer Joshi', circle: 'outer', code: 'RC-OUTER-1PQA', phone: '+91 90040 55102', li: 'linkedin.com/in/sameer-j', liName: 'Sam J', idType: 'Passport', idLast: '93', idName: 'Sameer Joshi', at: Date.now() - 36e5 * 30, status: 'pending', flag: 'LinkedIn does not show a full real name' }
  ],
  members: { inner: 34, outer: 162 },
  me: null
});
const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return s; } catch {} return SEED(); };
let S = load();
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
addEventListener('storage', e => { if (e.key === KEY) { S = load(); window.dispatchEvent(new Event('rc:change')); } });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const initials = n => String(n || '?').split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase();
const ago = t => { const m = Math.round((Date.now() - t) / 6e4); return m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; };
const P = {
  check: '<path d="m5 12 5 5L20 7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', left: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  id: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M5.5 16a3.6 3.6 0 0 1 7 0M14 10h4M14 13h3"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0M16 4a3.5 3.5 0 0 1 0 7M18 20a7 7 0 0 0-2-5"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.8 7L4 20l1.1-4.6A8 8 0 1 1 21 12z"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>', shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>', rules: '<path d="M14 3H6v18h12V7l-4-4zM14 3v4h4M9 12h6M9 16h6"/>',
  wa: '<path d="M20.5 3.5A11 11 0 0 0 3.3 17.2L2 22l4.9-1.3A11 11 0 0 0 20.5 3.5z" fill="currentColor" stroke="none"/><path d="M8.6 7.5c.3-.6.5-.6.8-.6h.6c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.6.7c-.1.2-.2.3 0 .6.5.9 1.2 1.7 2 2.3.7.5 1.3.8 1.6.9.3.1.4.1.6-.1l.8-.9c.2-.2.4-.2.6-.1l1.8.9c.3.1.4.2.4.4 0 .5-.1 1.2-.7 1.6-.6.5-1.6.7-2.4.5-1.2-.3-2.9-1-4.4-2.5S8.6 11.2 8.3 10c-.2-1 0-1.9.3-2.5z" fill="#fff" stroke="none"/>'
};
const ic = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;
let tt;
const toast = m => { let t = document.querySelector('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); };
const code = circle => 'RC-' + circle.toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
return { get S() { return S; }, save, reset: () => { S = SEED(); save(); }, CIRCLES, esc, initials, ago, ic, toast, code };
})();
