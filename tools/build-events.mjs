// Builds the Repo event pages from one place:
//   /awards/  /awards/categories/  /awards/categories/<slug>/  /summit/
// Copy is from Hari's "The Repo website: Awards and Summit pages" (Awards page v2 and the Summit page, final).
// Run:  node tools/build-events.mjs
import fs from 'node:fs';
import { agendaHTML, speakersHTML } from './summit-agenda.mjs';
import { crowdHTML } from './crowd.mjs';
import vm from 'node:vm';
import path from 'node:path';
import { head, nav, mbar, foot, tail, esc } from './event-shell.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'awards/data.js'), 'utf8'), ctx);
const AWARDS = ctx.window.AWARDS, FAMS = ctx.window.AWARD_FAMILIES;
const fam = id => FAMS.find(f => f.id === id);
const TBC = t => `<span class="tbc">${t}</span>`;
const DATE = TBC('date to come');
const GO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const SEARCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
const write = (rel, html) => { const f = path.join(ROOT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); };
const people = (n, cls, what) => `<div class="people${cls}">${Array.from({ length: n }, (_, i) => `<div class="person"><div class="ph" data-person="${what}"></div><b>${what === 'jury' ? 'Juror' : 'Host'} to be announced</b><span>${what === 'jury' ? 'Role · what they’ve built' : 'Role · the room they’ll host'}</span></div>`).join('')}</div>`;
const finder = mode => `
      <div class="finder" id="finder">
        <label class="search">${SEARCH}<input id="q" type="search" placeholder="Search awards, e.g. design, agent, angel" aria-label="Search awards" autocomplete="off"></label>
        <div class="chips" id="chips" role="group" aria-label="Filter by family">
          <button type="button" data-f="all" aria-pressed="true">All</button>${FAMS.map(f => `<button type="button" data-f="${f.id}" aria-pressed="false">${esc(f.name)}</button>`).join('')}
        </div>
        <span class="count" id="count"></span>
      </div>
      <div id="awardList" data-mode="${mode}"></div>`;
const suggest = ``;
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2c.6 5.2 4.8 9.4 10 10-5.2.6-9.4 4.8-10 10-.6-5.2-4.8-9.4-10-10 5.2-.6 9.4-4.8 10-10z"/></svg>';
const strip = s => s.replace(/<[^>]+>/g, '').replace(/"/g, '&quot;');
// Every FAQ answer offers Ask Repo (kit/ask.js picks up data-ask), and the list ends with an ask box.
const faq = (qs, topic) => `<div class="faq">${qs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p><button class="faq-askq" type="button" data-ask="${strip(q)}">${STAR}Ask Repo about this</button></details>`).join('')}</div>
      <form class="faq-ask" data-ask-form><span class="fa-star">${STAR}</span><input name="q" type="text" maxlength="300" placeholder="Ask Repo anything about the ${topic}" aria-label="Ask Repo a question about the ${topic}" autocomplete="off"><button type="submit">Ask</button></form>`;

/* =========================== /awards/ =========================== */
const awardsFaq = [
  ['Who can enter?', 'Founders and operators early in their career, individuals and very early teams, building in India and backed by any firm or none. <a href="#enter">See who can enter.</a>'],
  ['Can I nominate someone?', 'Not publicly. Nominations come only from the jury, and from people we invite with a private link. Everyone else can apply.'],
  ['Does it cost anything?', 'No. Entry is free.'],
  ['Can I enter more than one award?', TBC('to be confirmed')],
  ['How are winners chosen?', 'Every entry is checked against the published criteria. Category juries recommend a shortlist, and award juries choose the winners from it.'],
  ['What do winners receive?', 'A year as The Repo’s cohort, working on hard problems with mentors who have built in India and with the AI labs. <a href="#leads">See what it leads to.</a>'],
  ['Who runs The Repo?', 'The Repo was founded by Accel and is open to founders and operators backed by any firm, or none. Independent juries decide who wins.'],
  ['What happens to my entry?', 'You’re told how your entry is used, and asked for your permission. Juries see only the entries they judge.'],
  ['Can I come to the Summit without being shortlisted?', `The Summit brings together about 300 founders, operators and partners, with the shortlist among them. How others attend: ${TBC('to be confirmed with the Summit page')}. <a href="/summit/">See the Summit.</a>`]
];
write('awards/index.html', head({ title: 'The Repo Awards 2027 · For India’s outliers, found early', desc: 'Awards for young founders and operators building in India, judged on their work by independent juries. The shortlist joins The Repo.', ev: 'awards', extra: '\n<script src="/awards/data.js"></script>' })
+ nav('awards') + `
<main>
  <!-- Fold 1 · Hero -->
  <section class="hero" aria-labelledby="t">
    <div class="wrap">
      <p class="label">The Repo Awards 2027</p>
      <h1 id="t" data-rise>For India’s outliers, <span data-a>found early.</span></h1>
      <p class="sub">Awards for young founders and operators building in India, judged on their work by independent juries. The shortlist joins The Repo.</p>
      <ul class="strip"><li>Free to enter</li><li>Entries close&nbsp;${DATE}</li><li>Winners announced at the Awards night, the evening of The Repo Summit, April–May 2027, Bengaluru</li></ul>
      <div class="btns"><button class="go pri" type="button" data-apply>Apply ${GO}</button><a class="more" href="#awards">Explore the awards ${GO.replace('<svg', '<svg width="15" height="15"')}</a></div>
    </div>
    <div class="hero-art"><div class="art" data-mosaic><div class="em"><span class="lockup" style="--lk-bg:var(--ev-l)"><img src="/kit/logo/repo.svg" alt=""><b>Awards</b></span></div></div></div>
  </section>

  <!-- Fold 2 · Why these awards -->
  <section class="stage" aria-label="What we celebrate, we become">
    <div class="pin"><p class="say" id="say">What we celebrate, <span data-a>we become.</span></p></div>
  </section>
  <section class="sec tight" id="why">
    <div class="wrap">
      <div class="split">
        <p class="eyebrow"><b>01</b> · Why these awards</p>
        <div>
          <p class="lede">Every year, The Repo Awards name the young founders and operators India will build with next, most of them in their twenties, building inside scaled companies or on something of their own. Independent juries judge the work itself, what was built, decided or made possible, so the people behind it are recognised while only a small circle knows how good they are. The shortlist joins The Repo, and the winners spend the next year with mentors and with each other.</p>
        </div>
      </div>
      <p class="after"><a class="more" href="#awards">Explore the awards ${GO.replace('<svg', '<svg width="15" height="15"')}</a></p>
    </div>
  </section>

  <!-- Fold 3 · The awards -->
  <section class="sec" id="awards">
    <div class="wrap">
      <p class="eyebrow"><b>02</b> · The awards</p>
      <h2>Five families. <em>Twenty-seven awards.</em></h2>
      <p class="lede">Each recognises one kind of work, whether you’re building your own company or inside someone else’s. For individuals and very early teams.</p>
      ${finder('preview')}
      ${suggest}
      <p class="after"><a class="go alt" href="/awards/categories/">See all 27 awards ${GO}</a></p>
    </div>
  </section>

  <!-- Fold 4 · What it leads to -->
  <section class="sec tight" id="leads">
    <div class="wrap">
      <p class="eyebrow"><b>03</b> · What it leads to</p>
      <h2>The award is <em>the way in.</em></h2>
      <p class="lede">The juries choose a shortlist and, from it, the winners. Both join The Repo.</p>
      <div class="funnel">
        <div>
          <div class="field" aria-label="The shortlist, and the winners chosen from it"></div>
          <div class="field-key"><span>The shortlist</span><span class="w">The winners</span></div>
        </div>
        <div>
          <div class="tier">
            <h3>The shortlist</h3>
            <ul class="tick">
              <li>A place at The Repo Summit and Awards, April–May 2027, Bengaluru</li>
              <li>A listing on The Repo</li>
              <li>A write-up of your work, made with you</li>
              <li>A place in The Repo community, with someone on our team making introductions</li>
            </ul>
          </div>
          <div class="tier">
            <h3>The winners</h3>
            <p>Everything the shortlist gets, and a year as The Repo’s cohort:</p>
            <ul class="tick">
              <li><b>Five or six hard problems,</b> worked on in small groups hosted by about a dozen mentors who have built companies in India</li>
              <li><b>The AI labs as they sign on,</b> with a named person inside each partner lab and early access</li>
              <li><b>Three gatherings</b> over the year</li>
              <li><b>For members building a company,</b> a day with product and engineering heads who can buy</li>
            </ul>
          </div>
        </div>
      </div>
      <p class="coda">What the cohort works out goes onto The Repo, open to every founder.</p>
      <p class="after"><a class="more" href="/">How The Repo works ${GO.replace('<svg', '<svg width="15" height="15"')}</a></p>
    </div>
  </section>

${crowdHTML({ id: 'circle', n: '04', eyebrow: 'The Inner Circle', title: 'Who you join <em>on the inside.</em>', lede: 'The awards are the door. Inside is a circle that gets smaller and closer the further in you go.', groups: [
  { label: 'The Repo community', sub: 'Founders and operators across India and APAC who learn from The Repo.' },
  { label: 'The shortlist', sub: 'Everyone the juries shortlist: a place at the Summit, a listing and a write-up of their work.' },
  { label: 'Mentors and jurors', sub: 'People who have built companies, giving time to the cohort through the year.' },
  { label: 'The winners', sub: 'A year as The Repo’s cohort: hard problems in small groups, the AI labs, three gatherings.' },
  { label: 'Grand Jury Prize', sub: 'One, chosen by the Grand Jury from across the whole shortlist.' }
], note: 'Each ring is a place you earn with your work.' })}
  <!-- Fold 5 · How it's judged -->
  <section class="sec" id="judged">
    <div class="wrap">
      <p class="eyebrow"><b>05</b> · How it’s judged</p>
      <h2>Judged by people you’d want to be <em>judged by.</em></h2>
      <p class="lede">The Repo sets what each award rewards. The juries alone decide who wins.</p>
      <ol class="path" aria-label="The path of an entry">
        <li style="--i:0"><span class="dots" aria-hidden="true"><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i></span><b>Every entry</b><span>Free to enter. Each award’s criteria are designed with KPMG and published before entries open.</span></li>
        <li style="--i:1"><span class="dots" aria-hidden="true"><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i></span><b>Checked</b><span>Every entry is checked against the criteria before a jury sees it.</span></li>
        <li style="--i:2"><span class="dots" aria-hidden="true"><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class="h"></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i></span><b>Shortlisted</b><span>Category juries recommend the shortlist from every entry that clears the bar. Anyone can see who was chosen, and who backs them.</span></li>
        <li style="--i:3"><span class="dots" aria-hidden="true"><i class="h"></i><i class="h"></i><i class="h"></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i></span><b>Winners</b><span>Award juries choose the winners and publish their reasons. If no entry clears the bar, no award is given.</span></li>
        <li style="--i:4"><span class="dots" aria-hidden="true"><i class="h"></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i></span><b>One Grand Jury Prize</b><span>Chosen by the Grand Jury from across the whole shortlist.</span></li>
      </ol>
      <div class="people-h">
        <h3>Recognised for the work, by people who’ve done it.</h3>
      </div>
      ${people(10, '', 'jury')}
      <div class="btns after"><a class="go alt" href="#" data-soon="The full jury is announced before entries open.">Meet the jury</a><a class="more" href="/awards/categories/">How judging works ${GO.replace('<svg', '<svg width="15" height="15"')}</a><button class="go pri" type="button" data-apply>Apply</button></div>
    </div>
  </section>

  <!-- Fold 6 · Who can enter -->
  <section class="sec tight" id="enter">
    <div class="wrap">
      <p class="eyebrow"><b>06</b> · Who can enter</p>
      <h2>Who can <em>enter.</em></h2>
      <div class="split" style="margin-top:40px">
        <ul class="elig">
          <li><span><b>Early in your career.</b> Individuals and very early teams.</span></li>
          <li><span><b>Founders and operators.</b> Building your own company, or building inside someone else’s.</span></li>
          <li><span><b>Backed by any firm,</b> or none.</span></li>
          <li><span><b>Building in India.</b></span></li>
          <li><span><b>Free to enter.</b></span></li>
        </ul>
        <div class="panel">
          <h3>Apply yourself</h3>
          <p>Entries come from you. There is no public nomination: the jury, and people we invite with a private link, can put someone forward. Everyone else applies with their own work.</p>
          <button class="go acc" type="button" data-apply>Apply ${GO}</button>
        </div>
      </div>
      <ol class="dates" style="--n:4">
        <li><p class="eyebrow">${DATE}</p><b>Entries open</b><span>Apply with your work.</span></li>
        <li><p class="eyebrow">${DATE}</p><b>Entries close</b><span>The last day to apply.</span></li>
        <li><p class="eyebrow">${DATE}</p><b>Shortlist announced</b><span>Made public, with who backs each entry.</span></li>
        <li><p class="eyebrow">April–May 2027</p><b>Winners announced</b><span>At the Awards night, the evening of The Repo Summit in Bengaluru.</span></li>
      </ol>
      <div class="btns after"><button class="go pri" type="button" data-apply>Apply ${GO}</button></div>
    </div>
  </section>

  <section class="sec tight" id="questions">
    <div class="wrap">
      <p class="eyebrow"><b>07</b> · Top questions</p>
      <h2>Before you <em>enter.</em></h2>
      ${faq(awardsFaq, 'Awards')}
      <p class="after"><a class="more" href="#" data-soon="The full list of questions is coming soon.">All questions ${GO.replace('<svg', '<svg width="15" height="15"')}</a></p>
    </div>
  </section>

  <!-- Fold 7 · Close -->
  <section class="close" aria-label="Show us the work">
    <img class="mark" src="/kit/logo/repo.svg" alt="">
    <p class="big">Show us the work, <span data-a>before it’s obvious.</span></p>
    <p class="line">Free to enter. Entries close ${DATE}.</p>
    <div class="btns"><button class="go pri" type="button" data-apply>Start applying</button></div>
${foot()}  </section>
</main>
` + mbar(`Entries close ${DATE}`) + tail('awards', 'Awards'));

/* =========================== /awards/categories/ =========================== */
write('awards/categories/index.html', head({ title: 'The awards · The Repo Awards 2027', desc: 'Five families, twenty-seven awards. Each recognises one kind of work.', ev: 'awards', extra: '\n<script src="/awards/data.js"></script>' })
+ nav('awards') + `
<main>
  <section class="aw-hero">
    <div class="wrap">
      <p class="crumbs"><a href="/awards/">The Repo Awards 2027</a><span>/</span><span>The awards</span></p>
      <h1 class="hero-h" data-rise style="margin:0;font:500 clamp(46px,8vw,120px)/.98 var(--font);letter-spacing:-.05em;max-width:14ch">Five families. <span data-a>Twenty-seven awards.</span></h1>
      <p class="sub" style="margin:24px 0 0;max-width:56ch;color:var(--pg-ink-2);font-size:clamp(17px,1.5vw,21px);line-height:1.55">Each recognises one kind of work, whether you’re building your own company or inside someone else’s. For individuals and very early teams. Open any award for its criteria, or apply from its card.</p>
      ${finder('all')}
      ${suggest}
    </div>
  </section>
  <section class="sec">
    <div class="wrap">
      <p class="eyebrow"><b>How judging works</b></p>
      <div class="flow" aria-label="How the juries work" style="margin-top:0">
        <div><small>Category juries</small><b>Recommend the shortlist</b><span>From every entry that clears the bar.</span></div>
        <div><small>Award juries</small><b>Choose the winners</b><span>With the reasons published.</span></div>
        <div><small>The Grand Jury</small><b>Chooses the Grand Jury Prize</b><span>From across the whole shortlist.</span></div>
      </div>
      <p class="note">Each award’s criteria are designed with KPMG and published before entries open. If no entry clears the bar, no award is given.</p>
    </div>
  </section>
  <section class="close" aria-label="Show us the work">
    <img class="mark" src="/kit/logo/repo.svg" alt="">
    <p class="big">Show us the work, <span data-a>before it’s obvious.</span></p>
    <p class="line">Free to enter. Entries close ${DATE}.</p>
    <div class="btns"><button class="go pri" type="button" data-apply>Start applying</button></div>
${foot()}  </section>
</main>
` + mbar(`Entries close ${DATE}`) + tail('awards', 'Awards'));

/* =========================== /awards/categories/<slug>/ =========================== */
const forWho = { grand: 'Founders and operators across the whole shortlist', craft: 'Operators, by function, inside a team', outliers: 'Founders, before it’s obvious', breakthroughs: 'Builders working with AI and hardware in India', angels: 'Angels, and the companies that make founders: alumni networks and first customers' };
const entryText = a => a.entry === 'none' ? 'No entry. Chosen by the Grand Jury from the shortlist.' : a.entry === 'founder' ? 'By private invitation only.' : 'Apply with your work.';
const decidedBy = a => a.family === 'grand' ? 'The Grand Jury' : 'The award jury';
AWARDS.forEach((a, i) => {
  const f = fam(a.family), prev = AWARDS[(i - 1 + AWARDS.length) % AWARDS.length], next = AWARDS[(i + 1) % AWARDS.length];
  const sib = AWARDS.filter(x => x.family === a.family && x.slug !== a.slug);
  const cta = a.entry === 'none'
    ? `<a class="go alt" href="/awards/categories/">See the awards you can enter ${GO}</a>`
    : a.entry === 'founder'
      ? `<a class="go alt" href="/awards/categories/">See the awards you can enter ${GO}</a>`
      : `<button class="go pri" type="button" data-apply data-award="${esc(a.name)}">Apply for ${esc(a.name)} ${GO}</button>`;
  write(`awards/categories/${a.slug}/index.html`, head({ title: `${a.name} · The Repo Awards 2027`, desc: a.line, ev: 'awards', extra: '\n<script src="/awards/data.js"></script>' })
  + nav('awards') + `
<main>
  <section class="aw-hero">
    <div class="wrap">
      <p class="crumbs"><a href="/awards/">The Repo Awards 2027</a><span>/</span><a href="/awards/categories/">The awards</a><span>/</span><a href="/awards/categories/?family=${f.id}">${esc(f.name)}</a></p>
      <div class="aw-top">
        <div>
          <p class="eyebrow"><b>${esc(f.name)}</b> · ${esc(f.line)}</p>
          <h1>${esc(a.name)}</h1>
          <p class="one">${esc(a.line)}</p>
          <div class="btns">${cta}</div>
        </div>
        <svg class="glyph" data-glyph="${a.slug}"></svg>
      </div>
      <div class="facts">
        <div class="fact"><p class="eyebrow">Family</p><b>${esc(f.name)}</b></div>
        <div class="fact"><p class="eyebrow">Who it’s for</p><b>${forWho[a.family]}</b></div>
        <div class="fact"><p class="eyebrow">How to enter</p><b>${entryText(a)}</b></div>
        <div class="fact"><p class="eyebrow">Entries close</p><b>${DATE}</b></div>
      </div>
    </div>
  </section>
  <section class="sec">
    <div class="wrap">
      <div class="cols">
        <div class="col tint">
          <h3>What this award recognises</h3>
          <p>${esc(a.line)}</p>
          <p>Judged on the work itself: what was built, decided or made possible, on evidence.</p>
        </div>
        <div class="col">
          <h3>The criteria and weightings</h3>
          <p>Designed with KPMG and published here before entries open. Every entry is checked against them before a jury sees it.</p>
          <p>${TBC('criteria to come from KPMG')}</p>
        </div>
        <div class="col">
          <h3>Who decides</h3>
          <p>${a.family === 'grand' ? 'The Grand Jury chooses from across the whole shortlist.' : 'The category jury recommends the shortlist. The award jury chooses the winner.'} A juror with a link to an entrant steps aside, and if no entry clears the bar, no award is given.</p>
        </div>
        <div class="col">
          <h3>What it leads to</h3>
          <p>The shortlist joins The Repo, with a place at the Summit in April or May 2027 in Bengaluru. Winners spend the next year as The Repo’s cohort.</p>
          <p><a class="more" href="/awards/#leads">What it leads to ${GO.replace('<svg', '<svg width="15" height="15"')}</a></p>
        </div>
      </div>
      ${sib.length ? `<div class="fam" style="margin-top:72px"><div class="fam-h"><h3>Also in ${esc(f.name)}</h3><p>${esc(f.line)}</p></div><div class="cards">${sib.map(s => `<article class="card"><div class="top"><svg class="glyph" data-glyph="${s.slug}"></svg><span class="tag">${esc(f.name)}</span></div><h4><a href="/awards/categories/${s.slug}/">${esc(s.name)}</a></h4><p>${esc(s.line)}</p></article>`).join('')}</div></div>` : ''}
      <nav class="pager" aria-label="More awards">
        <a href="/awards/categories/${prev.slug}/"><small>Previous award</small><b>${esc(prev.name)}</b></a>
        <a class="nx" href="/awards/categories/${next.slug}/"><small>Next award</small><b>${esc(next.name)}</b></a>
      </nav>
    </div>
  </section>
  <section class="close" aria-label="Show us the work">
    <img class="mark" src="/kit/logo/repo.svg" alt="">
    <p class="big">Show us the work, <span data-a>before it’s obvious.</span></p>
    <p class="line">Free to enter. Entries close ${DATE}.</p>
    <div class="btns">${a.entry === 'none' ? '<a class="go pri" href="/awards/categories/">See all 27 awards</a>' : (a.entry === 'founder' ? '<a class="go pri" href="/awards/categories/">See all awards</a>' : `<button class="go pri" type="button" data-apply data-award="${esc(a.name)}">Start applying</button>`)}<a class="go alt" href="/awards/categories/">All awards</a></div>
${foot()}  </section>
</main>
` + mbar(`Entries close ${DATE}`) + tail('awards', 'Awards'));
});

/* =========================== /summit/ =========================== */
const summitFaq = [
  ['Who can apply?', 'The most serious builders: people building a company now, from the idea stage to scaled founders. The Summit is invite only. <a href="#for">See how it works.</a>'],
  ['Does it cost anything?', TBC('to be confirmed')],
  ['How are founders selected?', 'A council reads every application every two weeks. It looks at you, the proof behind your idea, your commits, your video and what you’ve done so far. Selected founders are invited. There are only a few seats.'],
  ['Can I apply to the Summit and the Awards?', 'Yes. They’re separate applications, and applying to one doesn’t enter you for the other. <a href="/awards/">See the Awards.</a>'],
  ['Can I host a room?', `If you’ve built a company before and would like to host, write to us at ${TBC('email to come')}.`]
];
const viz = (n, h) => `<div class="viz" aria-hidden="true">${Array.from({ length: n }, (_, k) => `<i class="${k < h ? 'h' : ''}" style="--k:${k}"></i>`).join('')}</div>`;
write('summit/index.html', head({ title: 'The Repo Summit 2027 · A working day with founders who’ve done it', desc: 'One working day in Bengaluru, in April or May 2027, with founders and operators who have done it, on what you are building now.', ev: 'summit' })
+ nav('summit') + `
<main>
  <!-- Fold 1 · Hero -->
  <section class="hero" aria-labelledby="t">
    <div class="wrap">
      <p class="label">The Repo Summit 2027</p>
      <h1 id="t" data-rise>A working day with founders <span data-a>who’ve done it.</span></h1>
      <p class="sub">Invite only, for the most serious builders.</p>
      <ul class="strip"><li>Invite only</li><li>April–May 2027, Bengaluru</li><li>Exact date&nbsp;<span class="tbc">to be confirmed</span></li></ul>
      <div class="btns"><button class="go pri" type="button" data-apply>Apply ${GO}</button><a class="go alt" href="#agenda">See the agenda</a></div>
    </div>
    <div class="hero-art"><div class="art" data-mosaic><div class="em"><span class="lockup" style="--lk-bg:var(--ev-d)"><img src="/kit/logo/repo.svg" alt=""><b>Summit</b></span></div></div></div>
  </section>

  <!-- Fold 2 · Why the Summit -->
  <section class="stage" aria-label="The fastest way to grow is to learn from people who've done it">
    <div class="pin"><p class="say" id="say">The fastest way to grow is to learn from people <span data-a>who’ve done it.</span></p></div>
  </section>
  <section class="sec tight" id="why">
    <div class="wrap">
      <div class="split">
        <div>
          <p class="eyebrow"><b>01</b> · Why the Summit</p>
          <h2>One day, <em>small rooms.</em></h2>
          <p class="lede">About ten founders to a room, led by someone who has already made the calls you face now. Bring a real decision, leave with a clearer way forward.</p>
        </div>
        <div>
          <div class="room" aria-label="About ten founders and a host to a room"><div class="tb">About ten<br>to a room</div></div>
          <div class="room-key"><span class="h">The host</span><span>Founders</span></div>
        </div>
      </div>
      <p class="after"><a class="more" href="#agenda">See the agenda ${GO.replace('<svg', '<svg width="15" height="15"')}</a></p>
    </div>
  </section>

${agendaHTML('02', `<ol class="ag-rooms">
        <li>${viz(11, 1)}<b>Working sessions</b><span>About ten founders and a host, working through a real decision together.</span></li>
        <li>${viz(8, 1)}<b>Craft workshops</b><span>One hour on a single craft, such as hiring, pricing or go-to-market.</span></li>
        <li>${viz(12, 3)}<b>Sector rooms</b><span>Rooms by sector, for questions specific to your market.</span></li>
        <li>${viz(2, 1)}<b>One-on-ones</b><span>Matched ahead of the day with people relevant to what you’re building.</span></li>
      </ol>`)}${speakersHTML('03')}${crowdHTML({ id: 'crowd', n: '04', eyebrow: 'Who’s in the room', title: 'A small room, <em>chosen with care.</em>', lede: 'Around three hundred people, and every one of them is there to work. Most are founders.', groups: [
  { count: '~180', label: 'Founders building now', sub: 'From the idea stage to scaled companies, selected by the council.' },
  { count: '~50', label: 'Operators', sub: 'People who have run product, growth, hiring and finance at companies that scaled.' },
  { count: '~30', label: 'Hosts and speakers', sub: 'Founders and operators who have done it, each leading a room.' },
  { count: '~25', label: 'Investors', sub: 'Partners from firms across stages, there to help rather than to pitch.' },
  { count: '~15', label: 'Ecosystem builders', sub: 'The people behind India’s public rails, policy and communities.' }
], note: 'Illustrative numbers, to be confirmed. The final room is set by the council.' })}
  <!-- Fold · Once you're in: the Summit app -->
  <section class="sec" id="app">
    <div class="wrap">
      <p class="eyebrow"><b>05</b> · Once you’re in</p>
      <h2>Selected founders get <em>the Summit app.</em></h2>
      <p class="lede">Your pass, your day and the people worth meeting, in one place from the moment you’re invited.</p>
      <div class="sa-shots">
        ${[['today', 'Today', 'An AI guide, what’s on now and what’s recommended for you.'], ['people', 'People', 'Swipe to meet, with the reason you two should talk.'], ['feed', 'Updates', 'One timeline: the Repo team, your rooms, and WhatsApp, X and LinkedIn.'], ['you', 'You', 'Your pass, agenda, meetings and the venue.']].map(([k, t, d]) => `<figure><div class="sa-ph"><img class="lt" src="/summit/shots/${k}-light.jpg" alt="The Summit app, ${t} screen" loading="lazy" width="390" height="844"><img class="dk" src="/summit/shots/${k}-dark.jpg" alt="" loading="lazy" width="390" height="844"></div><figcaption><b>${t}</b><span>${d}</span></figcaption></figure>`).join('')}
      </div>
      <p class="ag-ill">Screens from the demo app. Real names and sessions appear once the programme is set.</p>
    </div>
  </section>

  <!-- Fold 4 · The hosts, and what the day asks of you -->
  <section class="sec tight" id="hosts">
    <div class="wrap">
      <p class="eyebrow"><b>06</b> · The hosts</p>
      <h2>Good company builds <em>great companies.</em></h2>
      <p class="lede">The rooms are hosted by founders and operators who have built and scaled companies in India and beyond.</p>
      ${people(8, ' p4', 'host')}
      <div class="people-h"><h3>What the day asks of you</h3></div>
      <ol class="asks">
        <li><b>Bring a case or a question.</b><span>Something you’re working through now.</span></li>
        <li><b>Come prepared.</b><span>You’ll get a short brief before the day.</span></li>
        <li><b>Take part.</b><span>Every session is a working session.</span></li>
        <li><b>Pass it on.</b><span>Share what you learn with the founders who come after you.</span></li>
      </ol>
      <div class="btns after"><a class="go alt" href="#" data-soon="The hosts are announced soon.">Meet the hosts</a><button class="go pri" type="button" data-apply>Apply</button></div>
    </div>
  </section>

  <!-- Fold 5 · Who it's for, and how to apply -->
  <section class="sec" id="for">
    <div class="wrap">
      <p class="eyebrow"><b>07</b> · Who it’s for</p>
      <h2>Invite only. <em>A few seats.</em></h2>
      <div class="split" style="margin-top:40px">
        <ul class="elig">
          <li><span><b>For the most serious builders:</b> people building a company, from the idea stage to scaled founders.</span></li>
          <li><span><b>You apply, a council selects, then you’re invited.</b> Applying doesn’t get you a seat.</span></li>
          <li><span><b>Apply from anywhere in India and APAC.</b></span></li>
        </ul>
        <div class="panel">
          <h3>What you’ll share</h3>
          <ol class="share">
            <li>Who you are, in your own words.</li>
            <li>Proof of the idea you’re working on.</li>
            <li>Your GitHub commits.</li>
            <li>A short video.</li>
            <li>Behind the scenes: what you’ve done so far.</li>
          </ol>
          <h3 style="font-size:20px;margin-top:8px">What happens next</h3>
          <p>A council reviews applications every two weeks. If you’re selected, you’re invited, and the venue and details are shared with you directly. There are only a few seats.</p>
          <button class="go acc" type="button" data-apply>Apply ${GO}</button>
        </div>
      </div>
      <ol class="dates" style="--n:3">
        <li><p class="eyebrow">Now</p><b>Applications open</b><span>Show us what you’re building.</span></li>
        <li><p class="eyebrow">Every two weeks</p><b>The council reviews</b><span>Selected founders are invited.</span></li>
        <li><p class="eyebrow">April–May 2027</p><b>The Summit</b><span>One working day in Bengaluru, invite only.</span></li>
      </ol>
    </div>
  </section>

  <section class="sec tight" id="questions">
    <div class="wrap">
      <p class="eyebrow"><b>08</b> · Top questions</p>
      <h2>Before you <em>apply.</em></h2>
      ${faq(summitFaq, 'Summit')}
      <p class="after"><a class="more" href="#" data-soon="The full list of questions is coming soon.">All questions ${GO.replace('<svg', '<svg width="15" height="15"')}</a></p>
    </div>
  </section>

  <!-- Fold 6 · Close -->
  <section class="close" aria-label="Learn from the best">
    <img class="mark" src="/kit/logo/repo.svg" alt="">
    <p class="big">Learn from the best. <span data-a>Let it compound.</span></p>
    <p class="line">Invite only. A council reviews applications every two weeks.</p>
    <div class="btns"><button class="go pri" type="button" data-apply>Apply</button><a class="go alt" href="#agenda">See the agenda</a></div>
${foot()}  </section>
</main>
` + mbar(`Invite only · a few seats`) + tail('summit', 'Summit'));

console.log(`Built /awards/, /awards/categories/, ${AWARDS.length} award pages and /summit/.`);
