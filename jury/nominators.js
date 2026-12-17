/* Private nominator links, shared by the Jury app (/jury/) and the nominator flow (/nominate/).
   A link is /nominate/?k=<token>. The token carries the nominator's id, name, organisation,
   allowed awards and limit, so the link works on any device in this prototype.
   Nominations land in localStorage "repo-nominator-inbox"; the Jury app reads them into
   the nominee pipeline as pending, with "Nominated by" recorded.
   Revoked links are listed in the Jury app state (repo-jury-state.nominators[].active). */
(() => {
const INBOX = 'repo-nominator-inbox';
const b64 = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
function token(n) { return n.id + '.' + b64(JSON.stringify({ n: n.name, o: n.org || '', a: n.awards || [], l: n.limit || 0, by: n.invitedBy || '' })); }
function decode(t) {
  try { const i = String(t).indexOf('.'); if (i < 1) return null; const d = JSON.parse(unb64(t.slice(i + 1))); return { id: t.slice(0, i), name: d.n, org: d.o, awards: d.a || [], limit: d.l || 0, invitedBy: d.by || '' }; } catch { return null; }
}
const url = n => location.origin + '/nominate/?k=' + token(n);
const inbox = () => { try { return JSON.parse(localStorage.getItem(INBOX)) || []; } catch { return []; } };
function submit(nom) { const l = inbox(); l.push(nom); localStorage.setItem(INBOX, JSON.stringify(l)); return nom; }
function revoked(id) { try { const s = JSON.parse(localStorage.getItem('repo-jury-state')); const n = s && (s.nominators || []).find(x => x.id === id); return !!(n && n.active === false); } catch { return false; } }
window.RepoNominators = { INBOX, token, decode, url, inbox, submit, revoked };
})();
