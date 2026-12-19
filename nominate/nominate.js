/* Nomination from people who are not Jury: /nominate/?k=<token>. A focused page, no Repo platform around it.
   Nominations go to RepoNominators (localStorage "repo-nominator-inbox"), which the Jury app reads. */
(() => {
const A = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const NM = window.RepoNominators, AW = window.AWARDS || [], FAM = window.AWARD_FAMILIES || [];
const k = new URLSearchParams(location.search).get('k') || '';
const me = NM.decode(k);
let view = 'form', last = null;
const top = `<div class="nm-top"><span class="lg"><img src="/kit/logo/repo.svg" alt=""><b>The Repo</b><span>Awards 2027</span></span><button class="tg" id="tg" aria-label="Switch light or dark"><svg class="i" viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg></button></div>`;
const mine = () => NM.inbox().filter(x => x.nominatedBy.id === me.id);
const awards = () => AW.filter(a => a.entry !== 'none' && (!me.awards.length || me.awards.includes(a.slug)));
const first = () => (me.name || '').split(' ')[0];

function render() {
  if (!me) { A.innerHTML = top + `<h1>This link doesn't work.</h1><p class="lede">It may have been copied only in part. Ask the person who sent it to you for a fresh link.</p>`; return bind(); }
  if (NM.revoked(me.id)) { A.innerHTML = top + `<h1>This link has been turned off.</h1><p class="lede">Nominations you already sent are still with the jury. If you think this is a mistake, reply to the email the link came in.</p>`; return bind(); }
  const sent = mine(), left = me.limit ? me.limit - sent.length : Infinity;
  if (view === 'done') {
    A.innerHTML = top + `<div class="ok"><svg class="i" viewBox="0 0 24 24" style="width:28px;height:28px"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg></div>
      <h1>Thank you, ${esc(first())}.</h1><p class="lede"><b>${esc(last.name)}</b> is now with the jury for <b>${esc((AW.find(a => a.slug === last.award) || {}).name)}</b>. We will build a profile from public sources and invite them to apply, so the jury hears it in their own words. We won't tell them who nominated them unless you say so.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap">${left > 0 ? `<button class="b blue" id="again">Nominate someone else</button>` : ''}</div>${sentList(sent)}`;
    return bind();
  }
  const opts = FAM.map(f => { const list = awards().filter(a => a.family === f.id); return list.length ? `<optgroup label="${esc(f.name)}">${list.map(a => `<option value="${a.slug}">${esc(a.name)}</option>`).join('')}</optgroup>` : ''; }).join('');
  A.innerHTML = top + `<p class="eb">Nomination from people who are not Jury</p>
    <h1>${esc(first())}, who should the jury look at?</h1>
    <p class="lede">The Repo Awards honour India's outlier founders and operators, found early. You know people we don't. Name them here; this link is just for you${me.org ? `, ${esc(me.org)}` : ''}.</p>
    <div class="meta"><span class="tag blue">${me.limit ? `${Math.max(0, left)} of ${me.limit} nominations left` : 'No limit'}</span><span class="tag">${me.awards.length ? me.awards.length + ' award' + (me.awards.length > 1 ? 's' : '') : 'Any award'}</span><span class="tag">Entries close 8 February</span></div>
    ${left <= 0 ? `<div class="card"><h3 style="margin:0 0 6px;font-weight:500">You've used every nomination on this link.</h3><p style="color:var(--mute);margin:0">Thank you. Ask the Repo team if you'd like to nominate more people.</p></div>` :
    `<form class="card" id="f">
      <label class="fld"><span>Award</span><select class="sel" name="award" required><option value="">Choose an award</option>${opts}</select></label>
      <p id="line" style="color:var(--mute);font-size:14px;margin:-6px 0 14px;line-height:1.5" hidden></p>
      <div class="two"><label class="fld"><span>Their full name</span><input class="in" name="name" required></label><label class="fld"><span>Their role</span><input class="in" name="title" required placeholder="Co-founder & CEO"></label></div>
      <div class="two"><label class="fld"><span>Company or organisation</span><input class="in" name="company"></label><label class="fld"><span>City (optional)</span><input class="in" name="city"></label></div>
      <label class="fld"><span>LinkedIn, website or email (optional)</span><input class="in" name="link" placeholder="linkedin.com/in/…"></label>
      <label class="fld"><span>Why them?</span><textarea class="ta" name="why" required rows="5" placeholder="What did they do, and what would the jury miss without you?"></textarea></label>
      <label class="fld"><span>Something the jury can check (optional)</span><input class="in" name="evidence" placeholder="A link, a number, a customer who'd vouch"></label>
      <label class="fld"><span>How do you know them?</span><select class="sel" name="rel"><option>I've worked with them</option><option>I've invested in them</option><option>I've seen their work from outside</option><option>Other</option></select></label>
      <label class="fld" style="display:flex;gap:10px;align-items:flex-start"><input type="checkbox" name="ok" required style="margin-top:3px"><span style="text-transform:none;letter-spacing:0;font:inherit;font-size:14px;color:var(--ink2);line-height:1.5">I'm nominating in good faith, and I'm happy for the Repo team to contact me about it.</span></label>
      <button class="b blue wide" style="min-height:50px">Send nomination</button>
    </form>`}
    <div class="steps3"><div><b>1. You nominate</b>A name and a reason is enough.</div><div><b>2. We invite them</b>They apply, so the jury reads their own words.</div><div><b>3. The jury decides</b>Every nomination is reviewed by the Grand Jury.</div></div>
    ${sentList(sent)}
    <p class="foot">The Repo · a not-for-profit for India's outlier founders. This link is private: please don't share it.</p>`;
  bind();
}
function sentList(sent) {
  return sent.length ? `<div class="sent"><p class="grp">Your nominations (${sent.length})</p>${sent.map(x => `<div class="cm"><div class="hd"><b style="font-weight:500">${esc(x.name)}</b><span class="tag" style="margin-left:auto">${esc((AW.find(a => a.slug === x.award) || {}).name || x.award)}</span></div><p style="color:var(--mute);font-size:14px">${esc(x.title)}${x.company ? ' · ' + esc(x.company) : ''}</p></div>`).join('')}</div>` : '';
}
function bind() {
  document.getElementById('tg').onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; localStorage.setItem('repo-theme', t); };
  const ag = document.getElementById('again'); if (ag) ag.onclick = () => { view = 'form'; render(); scrollTo({ top: 0 }); };
  const f = document.getElementById('f'); if (!f) return;
  f.award.onchange = () => { const a = AW.find(x => x.slug === f.award.value), l = document.getElementById('line'); l.hidden = !a; if (a) l.textContent = a.line; };
  f.onsubmit = e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(f));
    last = NM.submit({ id: 'nm::' + me.id + '::' + Date.now().toString(36), award: d.award, name: d.name.trim(), title: d.title.trim(), company: d.company.trim(), city: d.city.trim(), link: d.link.trim(), why: d.why.trim(), evidence: d.evidence.trim(), relationship: d.rel, at: new Date().toISOString(), nominatedBy: { id: me.id, name: me.name, org: me.org } });
    view = 'done'; render(); scrollTo({ top: 0 });
  };
}
render();
})();
