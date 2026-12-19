/* The Summit agenda and speakers rings (illustrative line-up until the real one is announced).
   Imported by tools/build-events.mjs. Edit AGENDA below; the rings are drawn from it. */

const T = { keynote: 'Keynote', panel: 'Panel', workshop: 'Workshop', fireside: 'Fireside' };

// [time, type or 'break', title, description, speakers: [name, role, company]]
export const AGENDA = [
  ['09:00', 'break', 'Registration and breakfast'],
  ['10:00', 'keynote', 'Building for India, again', 'Why the next decade of Indian companies will be built differently from the last, and what that asks of founders now.',
    [['Radhika Menon', 'Founder & CEO', 'Lattice Health']]],
  ['10:45', 'panel', 'The long road to deep tech', 'Four founders on the decade-long build: raising patient capital, hiring scientists, and staying alive until the science works.',
    [['Siddharth Bose', 'Co-founder & CTO', 'Ionwave'], ['Tara Kulkarni', 'Founder', 'Seedline Bio'], ['Imran Qureshi', 'Partner', 'Early-stage fund'], ['Nandini Rao', 'CEO', 'Halden Robotics']]],
  ['11:45', 'fireside', 'From first cheque to first factory', 'What changes when a hardware company moves from prototype to plant, told by the founder and the investor who backed them.',
    [['Vikram Desai', 'Founder & CEO', 'Forgeline Motors'], ['Ananya Pillai', 'Partner', 'Seed fund']]],
  ['12:30', 'break', 'Lunch'],
  ['13:45', 'workshop', 'Your first enterprise deal', 'A working hour on pricing, the pilot that converts, and the procurement call nobody warns you about. Bring a live deal.',
    [['Zoya Siddiqui', 'Co-founder', 'Ledgerly'], ['Rehan Shaikh', 'Head of Sales', 'Parcelwise'], ['Aditya Rao', 'Head of Talent', 'Tessera']]],
  ['14:45', 'panel', 'AI in a regulated sector', 'Shipping AI where a wrong answer has a regulator attached: health, money and law.',
    [['Priya Natarajan', 'Founder & CEO', 'Clausewise'], ['Kabir Anand', 'CTO', 'Medisure'], ['Meher Gill', 'General Counsel', 'Northpay']]],
  ['15:30', 'break', 'Coffee and one-on-ones'],
  ['16:00', 'panel', 'Global from India', 'Selling to the world from day one: the first ten customers abroad, and the team that wins them.',
    [['Isha Bhandari', 'Founder', 'Northfield Studio'], ['Karan Sethi', 'Co-founder & CEO', 'Parcelwise']]],
  ['17:00', 'keynote', 'What the next decade asks of founders', 'A closing talk on craft, patience and the companies worth building.',
    [['Leela Mathew', 'Founder & CEO', 'Common Ground']]],
  ['17:45', 'break', 'Break'],
  ['19:00', 'night', 'The Repo Awards', 'The evening ceremony. Winners are announced and the juries share their reasons.'],
  ['21:00', 'break', 'Dinner']
];

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ini = n => n.split(' ').map(w => w[0]).slice(0, 2).join('');
const DATE = '<span class="tbc">April–May 2027 · date to come</span>';

export function agendaHTML(n, rooms = '') {
  let opened = false;
  const rows = AGENDA.map(([t, ty, title, desc, sp]) => {
    if (ty === 'break') return `<li class="ag-row brk"><time>${t}</time><span class="ag-t">${esc(title)}</span></li>`;
    if (ty === 'night') return `<li class="ag-row night"><time>${t}</time><span class="ag-k">Evening</span><a class="ag-t" href="/awards/"><b>${esc(title)}</b><small>${esc(desc)}</small></a></li>`;
    const names = sp.map(([nm, r, c]) => `<span class="ag-p"><b>${esc(nm)}</b><small>${esc(r)}<br>${esc(c)}</small></span>`).join('');
    const tiles = sp.map(([nm, r, c], i) => `<div class="ag-tile${i === 0 ? ' on' : ''}"><div><b>${esc(nm)}</b><small>${esc(r)}<br>${esc(c)}</small></div><span class="ag-av" aria-hidden="true">${ini(nm)}</span></div>`).join('');
    const op = !opened && sp.length > 2 ? (opened = true, ' open') : '';
    return `<li class="ag-row" data-t="${ty}"><details${op}><summary><time>${t}</time><span class="ag-k">${T[ty]}</span><span class="ag-t"><b>${esc(title)}</b></span><span class="ag-ps">${names}</span><span class="ag-x" aria-hidden="true"></span></summary>
        <div class="ag-more"><p>${esc(desc)}</p><div class="ag-tiles">${tiles}</div></div></details></li>`;
  }).join('\n      ');
  return `
  <!-- Fold · Agenda -->
  <section class="sec" id="agenda">
    <div class="wrap">
      <p class="eyebrow"><b>${n}</b> · Agenda</p>
      <h2>Summit 2027 <em>agenda.</em></h2>
      <p class="lede">One day. The Summit runs through the day, built around what you’re building, and The Repo Awards close it at night. Four kinds of room run through the day.</p>
      ${rooms}
      <div class="ag-bar"><p class="ag-day">Bengaluru · ${DATE}</p><span class="ag-note">All times in IST</span><button class="ag-all" type="button" aria-pressed="false">Expand all</button></div>
      <ol class="ag">
      ${rows}
      </ol>
      <p class="ag-ill">An illustrative day. Sessions and speakers are examples until the programme is announced.</p>
    </div>
  </section>
`;
}

/* ---------- the rings: each session's people on concentric half rings ---------- */
const COL = { keynote: 'var(--sp-k)', panel: 'var(--sp-p)', workshop: 'var(--sp-w)', fireside: 'var(--sp-f)' };
function arc(cx, cy, r0, r1, a0, a1) {
  const p = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)].map(v => v.toFixed(1)).join(' ');
  const lg = a1 - a0 > Math.PI ? 1 : 0;
  return `M${p(r1, a0)} A${r1} ${r1} 0 ${lg} 1 ${p(r1, a1)} L${p(r0, a1)} A${r0} ${r0} 0 ${lg} 0 ${p(r0, a0)}Z`;
}
function mid(cx, cy, r, a0, a1) {
  const p = a => [cx + r * Math.cos(a), cy + r * Math.sin(a)].map(v => v.toFixed(1)).join(' ');
  return `M${p(a0)} A${r} ${r} 0 0 1 ${p(a1)}`;
}

export function speakersHTML(n) {
  const people = [];
  AGENDA.forEach(([, ty, , , sp]) => { if (sp) sp.forEach(([nm, r, c]) => people.push({ nm, r, c, ty })); });
  const cx = 500, cy = 520;
  const RINGS = [[96, 150, 4], [158, 238, 6], [246, 336, 8], [344, 440, 10]];
  const named = [[0, 2], [1, 3, 5], [0, 2, 3, 5, 7], [0, 1, 3, 5, 6, 8]];
  let k = 0, h = 7, segs = '', defs = '';
  const fill = ['var(--sp-x1)', 'var(--sp-x2)', 'var(--sp-x3)'];
  RINGS.forEach(([r0, r1, slots], ri) => {
    const span = Math.PI / slots, gap = 0.012;
    for (let s = 0; s < slots; s++) {
      const a0 = Math.PI + s * span + gap, a1 = Math.PI + (s + 1) * span - gap;
      const who = named[ri].includes(s) ? people[k++] : null;
      if (who) {
        const id = `sp${ri}-${s}`;
        defs += `<path id="${id}a" d="${mid(cx, cy, r1 - (r1 - r0) * .4, a0, a1)}"/><path id="${id}b" d="${mid(cx, cy, r1 - (r1 - r0) * .72, a0, a1)}"/>`;
        const L = (r1 - (r1 - r0) * .4) * (a1 - a0) - 10, co = who.c.toUpperCase();
        const fs = Math.min(15, L / (who.nm.length * .56)).toFixed(1), fr = Math.min(8, L / (co.length * .78)).toFixed(1);
        segs += `<g class="seg ${who.ty}" tabindex="0" aria-label="${esc(who.nm)}, ${esc(who.r)}, ${esc(who.c)}, ${T[who.ty]}"><path d="${arc(cx, cy, r0, r1, a0, a1)}" fill="${COL[who.ty]}"/>`
          + `<text class="nm" font-size="${fs}"><textPath href="#${id}a" startOffset="50%" text-anchor="middle">${esc(who.nm)}</textPath></text>`
          + `<text class="rl" font-size="${fr}"><textPath href="#${id}b" startOffset="50%" text-anchor="middle">${esc(co)}</textPath></text></g>`;
      } else {
        h = (h * 48271) % 2147483647;
        const ty = ['keynote', 'panel', 'workshop', 'fireside'][h % 4];
        const sub = (h >> 3) % 3; // split some filler cells into two
        if (sub === 0) segs += `<path class="seg fill ${ty}" d="${arc(cx, cy, r0, r1, a0, a1)}" fill="${fill[h % 3]}"/>`;
        else {
          const rm = (r0 + r1) / 2;
          segs += `<path class="seg fill ${ty}" d="${arc(cx, cy, r0, rm - 2, a0, a1)}" fill="${sub === 1 ? COL[ty] : fill[(h >> 5) % 3]}"/><path class="seg fill ${ty}" d="${arc(cx, cy, rm + 2, r1, a0, a1)}" fill="${fill[(h >> 7) % 3]}"/>`;
        }
      }
    }
  });
  segs += `<path d="${arc(cx, cy, 0.1, 86, Math.PI, 2 * Math.PI)}" fill="var(--sp-k)"/>`;
  const chips = [['all', 'All speakers'], ['keynote', 'Keynote'], ['panel', 'Panels'], ['workshop', 'Workshops'], ['fireside', 'Fireside chats']]
    .map(([f, t], i) => `<button type="button" class="sp-chip" data-f="${f}" aria-pressed="${i === 0}"><i style="background:${f === 'all' ? 'currentColor' : COL[f]}"></i>${t}</button>`).join('');
  const list = people.map(p => `<li class="${p.ty}"><i style="background:${COL[p.ty]}"></i><b>${esc(p.nm)}</b><span>${esc(p.r)}, ${esc(p.c)}</span></li>`).join('');
  return `
  <!-- Fold · Speakers -->
  <section class="sec" id="speakers">
    <div class="wrap">
      <p class="eyebrow"><b>${n}</b> · Speakers</p>
      <h2>The <em>speakers.</em></h2>
      <div class="sp-chips" role="group" aria-label="Filter by session">${chips}</div>
      <div class="sp-ring" data-f="all"><svg viewBox="40 60 920 470" role="img" aria-label="Speakers, arranged in rings by session"><defs>${defs}</defs>${segs}</svg></div>
      <ul class="sp-list" data-f="all">${list}</ul>
      <p class="ag-ill">Illustrative speakers, not the real line-up. Names are announced closer to the day.</p>
    </div>
  </section>
  <script>(() => {
    const sec = document.getElementById('speakers'), ring = sec.querySelector('.sp-ring'), list = sec.querySelector('.sp-list');
    sec.querySelectorAll('.sp-chip').forEach(b => b.onclick = () => {
      sec.querySelectorAll('.sp-chip').forEach(c => c.setAttribute('aria-pressed', c === b));
      ring.dataset.f = list.dataset.f = b.dataset.f;
    });
    const ag = document.getElementById('agenda'), all = ag.querySelector('.ag-all');
    all.onclick = () => { const open = all.getAttribute('aria-pressed') !== 'true'; ag.querySelectorAll('details').forEach(d => d.open = open); all.setAttribute('aria-pressed', open); all.textContent = open ? 'Collapse all' : 'Expand all'; };
    ag.querySelectorAll('.ag-tiles').forEach(t => t.querySelectorAll('.ag-tile').forEach(x => x.onmouseenter = () => { t.querySelectorAll('.ag-tile').forEach(y => y.classList.toggle('on', y === x)); }));
  })();</script>
`;
}
