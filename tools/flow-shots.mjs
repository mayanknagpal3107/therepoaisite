/* =====================================================================
   Retakes every screenshot on /flows/ from the real pages.
   Run from the repo root:   node tools/flow-shots.mjs            (all)
                             node tools/flow-shots.mjs jury owner (some journeys)
   Writes /flows/shots/<step id>.jpg and /flows/shots/manifest.json.
   RULE (Mayank): any change that affects a journey updates /flows/ and
   reruns this script, so the flows page is always current.
   Shot ids must match the `shot` (or `id`) of each stage in the J list in flows/index.html.
   ===================================================================== */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const ROOT = process.cwd(), OUT = path.join(ROOT, 'flows/shots');
const NOM = '/nominate/?k=nm-demo.eyJuIjoiUml0dSBEZXNhaSIsIm8iOiJOb3J0aHN0YXIgQW5nZWxzIiwiYSI6W10sImwiOjMsImJ5IjoiUmVwbyB0ZWFtIn0';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.md': 'text/markdown', '.webp': 'image/webp' };

/* a tiny static server with the site's rewrites (/@handle) and folder index pages */
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.startsWith('/@')) p = '/second-brain/profile/';
  let f = path.join(ROOT, p);
  if (!f.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
  if (!fs.existsSync(f)) { res.writeHead(404).end('not found'); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise(r => server.listen(0, r));
const B = 'http://localhost:' + server.address().port;

const AISHA = { name: 'Aisha Naidu', email: 'aisha@bhashaos.com', role: 'Founder', stage: 'Seed', city: 'Bengaluru', via: 'LinkedIn', admin: false, tier: 'public', at: Date.now() };
const wait = ms => new Promise(r => setTimeout(r, ms));
async function ctx(browser, account) {
  const c = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  await c.addInitScript(a => {
    if (sessionStorage.getItem('shot-init')) return; sessionStorage.setItem('shot-init', '1');
    localStorage.setItem('repo-theme', 'light'); localStorage.setItem('repo-intro', String(Date.now()));
    if (a && !localStorage.getItem('repo-account')) localStorage.setItem('repo-account', JSON.stringify(a));
  }, account || null);
  await c.route(/^https?:\/\/(?!localhost)/, r => (/fonts\.(googleapis|gstatic)\.com/.test(r.request().url()) ? r.continue() : r.abort()));
  const p = await c.newPage();
  p.on('pageerror', e => console.warn('  page error:', e.message));
  return p;
}
const go = async (p, url, ms = 700) => { await p.goto(B + url, { waitUntil: 'load' }); await wait(ms); };
const hash = async (p, h, ms = 500) => { await p.evaluate(x => { location.hash = x; }, h); await wait(ms); };
const toastGone = () => wait(2800);
async function juryLogin(p, role, name) {
  await go(p, '/jury/', 300);
  await p.evaluate(() => localStorage.removeItem('repo-jury-session'));
  await go(p, '/jury/#/login/' + role, 500);
  await p.fill('input[name=name]', name); await p.fill('input[name=pw]', 'demo');
  await p.click('#lf button.b.blue'); await wait(600);
}

/* recipes: one per step id, run in order inside each journey's own browser context */
const R = {
  consumer: { account: null, steps: {
    'consumer-originals': p => go(p, '/originals/', 1200),
    'consumer-thesis': p => go(p, '/thesis/', 1000)
  } },
  founder: { account: null, steps: {
    'founder-home': async p => { await go(p, '/', 400); await p.mouse.wheel(0, 1); await p.keyboard.press('Shift'); await wait(1600); await p.evaluate(() => scrollTo(0, 0)); await wait(400); },
    'founder-ask': p => go(p, '/ask/', 900),
    'awards-page': p => go(p, '/awards/', 2600),
    'founder-award': p => go(p, '/awards/categories/builder-of-the-year/', 900),
    'awards-apply-landing': p => go(p, '/awards/apply/?award=builder-of-the-year', 1200),
    'awards-login': async p => { await p.click('[data-act=sso][data-via=LinkedIn]'); await wait(700); },
    'founder-signin': async p => { await go(p, '/awards/', 600); await p.evaluate(() => Repo.signIn()); await wait(500); },
    'founder-apply': async p => { await p.evaluate(a => localStorage.setItem('repo-account', JSON.stringify(a)), AISHA); await go(p, '/awards/apply/?award=builder-of-the-year', 9000); },
    'awards-consent': async p => { await p.click('[data-act=profile-ok]'); await wait(900); },
    'awards-mode': async p => { await p.click('[data-act=consent-ok]'); await wait(900); },
    'awards-form': async p => { await p.click('[data-act=pick-mode][data-mode=form]'); await wait(1200); },
    'awards-done': async p => { await p.evaluate(() => { RepoProfile.setApp('awards', { stage: 'done', cats: ['builder-of-the-year', 'first-angel-cheque'], ref: 'RA27-K4Q2M', submittedAt: new Date().toISOString() }); }); await go(p, '/awards/apply/', 1500); },
    'founder-summit': p => go(p, '/summit/', 2600),
    'founder-learn': p => go(p, '/second-brain/', 1200),
    'founder-handle': p => go(p, '/@sridharvembu', 1200),
    'founder-invited': p => go(p, '/community/?invite=RC-OUTER-4M9P', 700)
  } },
  jury: { account: null, steps: {
    'jury-added': async p => { await juryLogin(p, 'admin', 'Priya Menon'); await hash(p, '#/admin/users', 700); },
    'jury-open': async p => { await p.evaluate(() => localStorage.removeItem('repo-jury-session')); await go(p, '/jury/', 700); },
    'jury-signin': p => go(p, '/jury/#/login/jury', 700),
    'jury-nominees': async p => { await juryLogin(p, 'jury', 'Meera Iyer'); await hash(p, '#/jury/nominees', 800); },
    'jury-nominate': p => hash(p, '#/jury/nominate', 800),
    'jury-vote': p => hash(p, '#/jury/ranking', 800),
    'jury-results': p => hash(p, '#/jury/results', 800)
  } },
  admin: { account: { ...AISHA, name: 'Priya Menon', admin: true }, steps: {
    'admin-hub': p => go(p, '/admin/', 1500),
    'admin-awards': p => go(p, '/admin/#awards/applications', 1000),
    'admin-jury': p => go(p, '/admin/#jury/vote-control', 2200),
    'admin-nominators': p => go(p, '/admin/#nominations', 1000),
    'admin-summit': async p => { await go(p, '/admin/#summit', 1000); await p.click('[data-sapp]'); await wait(500); },
    'admin-summit-app': p => go(p, '/admin/#summit-app/announcements', 1000),
    'admin-brains': p => go(p, '/admin/#brain', 2200),
    'admin-skills': p => go(p, '/admin/#skills', 1000),
    'admin-community': p => go(p, '/admin/#community', 1800)
  } },
  owner: { account: { ...AISHA, admin: true }, steps: {
    'owner-invite': p => go(p, '/second-brain/admin/', 1200),
    'owner-welcome': p => go(p, '/second-brain/studio/?u=sridhar-vembu&invite=demo', 1200),
    'owner-verify': p => go(p, '/second-brain/studio/?u=sridhar-vembu&invite=demo&step=1', 1000),
    'owner-summary': p => go(p, '/second-brain/studio/?u=sridhar-vembu&invite=demo&step=2', 1200),
    'owner-try': async p => { await go(p, '/second-brain/studio/?u=sridhar-vembu&invite=demo&step=5', 1200); await p.click('#tq [data-q]:nth-child(3)'); await wait(400); await p.click('#tlog .try [data-no]'); await wait(400); await p.evaluate(() => scrollTo(0, 0)); await wait(300); },
    'owner-interview': async p => { await p.evaluate(() => { T.S.verified['sridhar-vembu'] = { how: 'LinkedIn', at: Date.now() }; ['linkedin', 'youtube', 'podcast', 'website'].forEach(k => { T.S.sources['sridhar-vembu'][k] = true; }); T.save(); }); await go(p, '/second-brain/studio/?u=sridhar-vembu#interview', 1200); },
    'owner-collected': p => go(p, '/second-brain/studio/?u=sridhar-vembu#data', 1200),
    'owner-voice': p => go(p, '/second-brain/studio/?u=sridhar-vembu#voice', 1200),
    'owner-stances': p => go(p, '/second-brain/studio/?u=sridhar-vembu#stances', 1200),
    'owner-add': async p => { await go(p, '/second-brain/studio/?u=sridhar-vembu#add', 1000); await p.click('[data-add=audio]'); await wait(300); await p.click('#rb'); await wait(3300); },
    'owner-answers': p => go(p, '/second-brain/studio/?u=sridhar-vembu#tune', 1200),
    'owner-publish': p => go(p, '/second-brain/studio/?u=sridhar-vembu#publish', 1200),
    'owner-home': p => go(p, '/second-brain/studio/?u=sridhar-vembu#home', 1200),
    'owner-share': p => go(p, '/second-brain/profile/?u=sridhar-vembu&focus=owner', 1400)
  } },
  brain: { account: null, steps: {
    'brain-signin': p => go(p, '/second-brain/profile/?u=sridhar-vembu&tab=chat', 1500),
    'brain-chat': async p => { await p.evaluate(a => localStorage.setItem('repo-account', JSON.stringify(a)), AISHA); await go(p, '/second-brain/profile/?u=sridhar-vembu&tab=chat&q=' + encodeURIComponent('How do you think about pricing in the first year?'), 4000); },
    'brain-ttw': async p => { await go(p, '/second-brain/profile/?u=sridhar-vembu', 1200); await p.click('#ttw'); await wait(700); },
    'brain-skills': p => go(p, '/skills/', 1200),
    'brain-circle': p => go(p, '/wisdom-circle/', 1400)
  } },
  community: { account: AISHA, steps: {
    'community-invite': p => go(p, '/community/?invite=RC-INNER-7Q2K', 700),
    'community-whatsapp': async p => { await p.click('#nx'); await wait(200); await p.click('#send'); await wait(200); await p.keyboard.type('20'); await wait(300); },
    'community-linkedin': async p => { await p.keyboard.type('27'); await wait(800); await p.click('#li'); await wait(1100); },
    'community-id': async p => { await p.click('#nx'); await wait(200); await p.click('[data-id="0"]'); await wait(1200); },
    'community-rules': async p => { await p.click('#nx'); await wait(200); for (const c of await p.$$('[data-r]')) await c.check(); await wait(200); },
    'community-review': async p => { await p.click('#nx'); await wait(500); },
    'community-home': async p => { await p.click('#ap'); await toastGone(); },
    'community-feed': p => hash(p, 'feed', 600),
    'community-profile': p => hash(p, 'm/meera-iyer', 600),
    'community-intro': async p => { await p.click('#ask'); await wait(300); await p.fill('#why', 'We are hiring our first VP Engineering and you have done it at our stage.'); await wait(200); },
    'community-perks': async p => { await p.keyboard.press('Escape'); await hash(p, 'perks', 600); }
  } },
  nominator: { account: null, steps: {
    'nominator-link': async p => { await juryLogin(p, 'admin', 'Priya Menon'); await hash(p, '#/admin/nominators', 800); },
    'nominator-open': p => go(p, NOM, 900),
    'nominator-sent': async p => {
      await p.selectOption('select[name=award]', { index: 1 });
      await p.fill('input[name=name]', 'Kavya Reddy'); await p.fill('input[name=title]', 'Co-founder, Fernline');
      await p.fill('textarea[name=why]', 'Took a lab project to 40 hospital customers in two years with no outside money.');
      await p.check('input[name=ok]'); await p.click('form button[type=submit], form .b.blue'); await wait(900);
    }
  } },
  summit: { account: null, steps: {
    'summit-signin': p => go(p, '/summit/apply/', 900),
    'summit-login': async p => { await p.click('[data-act=sso][data-via=LinkedIn]'); await wait(700); },
    'summit-mode': async p => { await p.evaluate(a => localStorage.setItem('repo-account', JSON.stringify(a)), AISHA); await go(p, '/summit/apply/', 4200); },
    'summit-profile': async p => { await p.click('[data-act=pick][data-mode=form]'); await wait(4200); await p.fill('[data-profile="person.phone"]', '+91 98450 21734'); await wait(300); },
    'summit-stage': async p => { await p.click('.nav-b .go.pri'); await wait(300); await p.click('[data-stage=seed]'); await wait(400); },
    'summit-ai': async p => { await p.click('[data-act=mode][data-mode=ai]'); await wait(900); await p.click('[data-act=ai-sample]'); await wait(1100); await p.fill('#ai-in', 'Saathi went live with the Karnataka farmer helpline on 12 August'); await wait(300); },
    'summit-build': async p => { await p.click('[data-act=mode][data-mode=form]'); await wait(400); await p.click('.nav-b .go.pri'); await wait(300); for (let i = 0; i < 4; i++) { const s = await p.$('[data-sample]'); if (s) { await s.click(); await wait(120); } } { const t = await p.$('.chips[data-q=team] button:not(.on) >> text=With a co-founder'); if (t && !(await p.$('.chips[data-q=team] button.on'))) await t.click(); } await p.evaluate(() => scrollTo(0, 0)); await wait(300); },
    'summit-video': async p => { await p.click('.nav-b .go.pri'); await wait(500); },
    'summit-proof': async p => { await p.click('[data-act=vid-sample]'); await wait(200); await p.click('.nav-b .go.pri'); await wait(300); await p.click('.sa-main [data-proof=website]'); await p.click('[data-sp]'); await p.click('[data-ok]'); await wait(300); await p.click('.sa-main [data-proof=github]'); await p.click('[data-sp]'); await p.click('[data-ok]'); await wait(1300); },
    'summit-why': async p => { await p.click('.md [data-ok]'); await wait(300); await p.click('.nav-b .go.pri'); await wait(300); for (let i = 0; i < 4; i++) { const s = await p.$('[data-sample]'); if (s) { await s.click(); await wait(120); } } await p.evaluate(() => scrollTo(0, 0)); await wait(2800); },
    'summit-waitlist': async p => { await p.click('.nav-b .go.pri'); await wait(300); await p.click('[data-act=agree]'); await wait(200); await p.click('[data-act=send]'); await wait(800); await p.evaluate(() => document.querySelector('.wl').scrollIntoView({ block: 'center' })); await wait(400); },
    'summit-share': async p => { await p.evaluate(() => { window.open = () => {}; }); await p.click('[data-share=linkedin]'); await wait(1200); await p.evaluate(() => document.querySelector('.sh').scrollIntoView({ block: 'center' })); await wait(2800); },
    'summit-eco': async p => { await p.evaluate(() => document.querySelector('.eco').scrollIntoView({ block: 'start' })); await wait(500); },
    'summit-invited': async p => { await p.click('[data-act=approve]'); await wait(700); await p.evaluate(() => scrollTo(0, 0)); await wait(300); }
  } },
  summitapp: { account: AISHA, steps: {
    'summitapp-gate': p => go(p, '/summit-app/', 900),
    'summitapp-invite': async p => { await p.click('[data-act=preview]'); await wait(500); },
    'summitapp-share': async p => { await p.click('[data-go=share]'); await wait(500); },
    'summitapp-host': async p => { await p.click('[data-go=host]'); await wait(600); },
    'summitapp-voice': async p => { await p.click('.host-m [data-go=voice]'); await wait(5200); },
    'summitapp-summary': async p => { await p.click('.v-bar [data-go=summary]'); await wait(500); },
    'summitapp-today': async p => { await p.click('[data-act=mine]'); await wait(300); await p.click('[data-ask]'); await wait(3200); },
    'summitapp-people': async p => { await p.click('.tabs [data-tab=people]'); await wait(500); },
    'summitapp-updates': async p => { await p.click('[data-act=meet]'); await wait(3400); await p.click('.sx-top [data-tab=feed]'); await wait(500); },
    'summitapp-you': async p => { await p.click('.tabs [data-tab=you]'); await wait(500); },
    'summitapp-agenda': async p => { await p.click('.tabs [data-tab=agenda]'); await wait(700); },
    'summitapp-meetings': async p => { await p.keyboard.press('Escape'); await p.click('.tabs [data-tab=meet]'); await wait(500); await p.click('.mtc .mt-n'); await wait(600); },
    'summitapp-scan': async p => { await p.keyboard.press('Escape'); await p.click('.sx-top [data-act=scan]'); await wait(600); },
    'summitapp-ai': async p => { await p.keyboard.press('Escape'); await p.click('.tabs [data-tab=you]'); await wait(300); await p.click('.tabm [data-tab=ai]'); await wait(300); await p.click('[data-ai=claude]'); await wait(400); await p.click('[data-ok]'); await wait(300); await p.click('[data-try]'); await wait(400); await p.evaluate(() => document.querySelector('.try').scrollIntoView({ block: 'center' })); await wait(3400); }
  } }
};

const only = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const made = [];
for (const [jid, J] of Object.entries(R)) {
  if (only.length && !only.includes(jid)) continue;
  console.log(jid);
  const p = await ctx(browser, J.account);
  for (const [id, fn] of Object.entries(J.steps)) {
    try { await fn(p); await p.screenshot({ path: path.join(OUT, id + '.jpg'), type: 'jpeg', quality: 72 }); made.push(id); console.log('  ✓', id); }
    catch (e) { console.warn('  ✗', id, e.message.split('\n')[0]); }
  }
  await p.context().close();
}
await browser.close(); server.close();
const have = fs.readdirSync(OUT).filter(f => f.endsWith('.jpg')).map(f => f.slice(0, -4)).sort();
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify({ at: new Date().toISOString(), shots: have }, null, 1) + '\n');
console.log(`${made.length} taken, ${have.length} in the manifest`);
