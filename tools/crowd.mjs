/* Concentric rings with leader lines: who's in the room (Summit) and the Inner Circle (Awards).
   groups run from the outermost ring to the centre. Imported by tools/build-events.mjs. */

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function crowdHTML({ id, n, eyebrow, title, lede, groups, note }) {
  const W = 1200, H = 700, cx = 860, cy = 760, rMax = 600, rMin = 70;
  const k = groups.length, step = (rMax - rMin) / k, phi = 68 * Math.PI / 180;
  let rings = '', lines = '', labels = '';
  groups.forEach((g, i) => {
    const r1 = rMax - i * step, r0 = i === k - 1 ? 0 : r1 - step;
    rings += `<circle class="cr-r r${i}" cx="${cx}" cy="${cy}" r="${r1.toFixed(1)}" style="--i:${i}"/>`;
    const m = i === k - 1 ? r1 * .62 : (r0 + r1) / 2;
    const px = cx - m * Math.cos(phi), py = cy - m * Math.sin(phi);
    const ly = py;
    // label row, then an elbow to the ring
    lines += `<path class="cr-l" d="M40 ${ly.toFixed(1)} H${px.toFixed(1)}" style="--i:${i}"/><circle class="cr-d" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5" style="--i:${i}"/>`;
    labels += `<text class="cr-t" x="40" y="${(ly - 14).toFixed(1)}" style="--i:${i}">${g.count ? `<tspan class="cr-n">${esc(g.count)}</tspan> ` : ''}${esc(g.label)}</text>`;
  });
  const list = groups.map((g, i) => `<li style="--i:${i}"><i class="r${i}"></i><div><b>${g.count ? `<em>${esc(g.count)}</em> ` : ''}${esc(g.label)}</b>${g.sub ? `<span>${esc(g.sub)}</span>` : ''}</div></li>`).join('');
  return `
  <!-- Fold · ${esc(eyebrow)} -->
  <section class="sec crowd" id="${id}">
    <div class="wrap">
      <p class="eyebrow"><b>${n}</b> · ${esc(eyebrow)}</p>
      <h2>${title}</h2>
      ${lede ? `<p class="lede">${lede}</p>` : ''}
      <div class="cr-wrap">
        <svg class="cr-svg" viewBox="0 140 ${W} ${H - 140}" role="img" aria-label="${esc(groups.map(g => (g.count ? g.count + ' ' : '') + g.label).join(', '))}">
          <defs><pattern id="${id}-dots" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="currentColor"/></pattern><clipPath id="${id}-clip"><rect width="${W}" height="${H}"/></clipPath></defs>
          <g clip-path="url(#${id}-clip)">${rings}<rect class="cr-tex" width="${W}" height="${H}" fill="url(#${id}-dots)"/></g>
          ${lines}${labels}
        </svg>
        <ul class="cr-list">${list}</ul>
      </div>
      ${note ? `<p class="ag-ill">${note}</p>` : ''}
    </div>
  </section>
`;
}

/* styles live in kit/event.css (rings: who's in the room / the Inner Circle) */
