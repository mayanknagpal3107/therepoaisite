// Shared header, mobile bar and footer for the Repo event pages.
// Used by tools/build-awards.mjs; /awards/index.html and /summit/index.html carry the same markup by hand.
const MOON = '<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function head({ title, desc, ev, extra = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="icon" href="/kit/logo/repo.svg" type="image/svg+xml">
<link rel="stylesheet" href="/kit/tokens.css">
<link rel="stylesheet" href="/kit/kit.css">
<link rel="stylesheet" href="/kit/event.css">
<script>(()=>{const s=localStorage.getItem('repo-theme');document.documentElement.dataset.theme=s&&s!=='system'?s:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')})()</script>
<script src="/kit/account.js"></script>${extra}
</head>
<body class="k-root ev-${ev}">
`;
}
export function nav(ev) {
  return `<header class="nav" id="nav">
  <a class="brand" href="/" aria-label="The Repo home"><img class="mark" src="/kit/logo/repo.svg" alt=""><span>The Repo</span></a>
  <nav class="links" aria-label="Main">
    <a href="/awards/"${ev === 'awards' ? ' aria-current="page"' : ''}>Awards</a>
    <a href="/summit/"${ev === 'summit' ? ' aria-current="page"' : ''}>Summit</a>
  </nav>
  <span class="sp"></span>
  <span class="hr">
    <button class="mode" id="mode" type="button" aria-label="Switch to dark mode">${MOON}</button>
    ${ev === 'awards' ? '<button class="nom" type="button" data-nominate>Nominate</button>' : ''}
    <span data-repo-shell></span>
    <button class="go pri ap" type="button" data-apply>Apply</button>
  </span>
</header>
`;
}
export function mbar(text) {
  return `<div class="mbar" id="mbar"><span>${text}</span><button class="go" type="button" data-apply>Apply</button></div>\n`;
}
export function foot() {
  return `    <footer class="foot">
      <span class="sign">From India's best to the world's best.</span>
      <img class="mark" src="/kit/logo/repo.svg" alt="">
      <a href="/">The Repo</a>
      <a href="/awards/">Awards</a>
      <a href="/summit/">Summit</a>
      <a href="#" data-soon="Contact details are coming soon.">Contact</a>
      <a href="#" data-soon="The privacy policy is coming soon.">Privacy policy</a>
      <span class="sp"></span>
      <span>© 2026 The Repo</span>
      <span class="about">The Repo was founded by Accel and is open to founders and operators backed by any firm, or none.</span>
    </footer>
`;
}
export function tail(ev, short, scripts = '') {
  return `<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script>window.EVENT = { name: 'The Repo ${short}', short: '${short}' };</script>${scripts}
<script src="/kit/event.js"></script>
</body>
</html>
`;
}
