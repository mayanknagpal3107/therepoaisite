(() => {
  const $ = s => document.querySelector(s);
  const S = [...document.querySelectorAll('.slides > section')], n = S.length;
  const frame = $('#frame'), slides = $('#slides'), stage = $('#stage'), notes = $('#notes'), dots = $('#dots');
  let i = Math.max(0, Math.min(n - 1, (+location.hash.slice(1) || 1) - 1));
  dots.innerHTML = S.map((s, k) => `<button role="tab" aria-label="Slide ${k + 1}" data-k="${k}"></button>`).join('');
  function fit() {
    const r = stage.getBoundingClientRect(), pad = document.fullscreenElement ? 0 : 48;
    const sc = Math.min((r.width - pad) / 1920, (r.height - pad) / 1080);
    frame.style.width = 1920 * sc + 'px'; frame.style.height = 1080 * sc + 'px';
    slides.style.transform = `scale(${sc})`;
  }
  function go(k) {
    i = Math.max(0, Math.min(n - 1, k));
    S.forEach((s, j) => s.classList.toggle('on', j === i));
    dots.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-selected', j === i));
    $('#count').textContent = `${i + 1} / ${n}`;
    const a = S[i].querySelector('aside'); notes.textContent = a ? a.textContent : 'No notes for this slide.';
    history.replaceState(null, '', '#' + (i + 1));
  }
  $('#prev').onclick = () => go(i - 1); $('#next').onclick = () => go(i + 1);
  dots.onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.k); };
  frame.onclick = e => { const b = frame.getBoundingClientRect(); go(e.clientX - b.left < b.width / 3 ? i - 1 : i + 1); };
  const toggleNotes = () => { notes.hidden = !notes.hidden; $('#notesBtn').setAttribute('aria-pressed', !notes.hidden); fit(); };
  const fs = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
  $('#notesBtn').onclick = toggleNotes; $('#fsBtn').onclick = fs;
  addEventListener('keydown', e => {
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(i + 1); }
    else if (['ArrowLeft', 'PageUp'].includes(e.key)) go(i - 1);
    else if (e.key === 'Home') go(0); else if (e.key === 'End') go(n - 1);
    else if (e.key.toLowerCase() === 'n') toggleNotes(); else if (e.key.toLowerCase() === 'f') fs();
  });
  addEventListener('resize', fit); document.addEventListener('fullscreenchange', fit);
  fit(); go(i);
})();
