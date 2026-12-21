// Screen behaviour for the reference sheets.
// Every screen shows the printed page, scaled to fit. On small screens each section is
// tappable and opens full-screen: diagrams at drawn size (pan and pinch), text reflowed.
{
  const wrap = document.getElementById('wrap');
  const PAGE = 816; // 8.5in at 96px
  // layout width, not innerWidth: a phone may zoom out to fit the unscaled page before this runs
  const vw = () => {
    const nav = document.querySelector('.snav');
    const rail = nav && getComputedStyle(nav).position === 'fixed' ? nav.offsetWidth : 0;
    return (document.documentElement.clientWidth || innerWidth) - rail;
  };
  // fill the width beside the rail: the page is drawn at page width, larger or smaller than print size
  const scale = () => (vw() - 16) / PAGE;
  const small = () => scale() < 0.85;
  const fit = () => {
    if (wrap) wrap.style.zoom = scale();
    const inv = (1 / scale()).toFixed(3);
    document.querySelectorAll('.xbtn').forEach(x => { x.style.zoom = inv; });
  };
  const guard = () => document.querySelectorAll('.lower,.bottom').forEach(b => {
    b.style.zoom = 1;
    for (let i = 0; i < 8 && b.scrollHeight > b.clientHeight + 1; i++) b.style.zoom = (parseFloat(b.style.zoom) * 0.97).toFixed(3);
  });

  // --- find tappable sections: top-level blocks, split one or two levels into grid/flex columns
  const skip = new Set(['STYLE', 'SCRIPT', 'HEADER', 'FOOTER', 'LINK']);
  const blocks = [];
  const split = (el, depth) => {
    const kids = [...el.children].filter(k => !skip.has(k.tagName) && k.offsetHeight > 0);
    const d = getComputedStyle(el).display;
    const multi = kids.length > 1 && kids.every(k => k.offsetWidth < el.offsetWidth * 0.8);
    if (depth < 2 && /grid|flex/.test(d) && multi && !el.querySelector(':scope > svg')) kids.forEach(k => split(k, depth + 1));
    else if (el.offsetHeight > 24) blocks.push(el);
  };
  const mark = () => {
    if (blocks.length) return;
    document.querySelectorAll('.sheet').forEach(s =>
      [...s.children].filter(c => !skip.has(c.tagName) && c.offsetHeight > 0).forEach(c => split(c, 0)));
    // Each section stays plain content for screen readers; a small named button opens it.
    // tables, lists and bare SVGs can't hold a button: give them a plain wrapper
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      if (!/^(TABLE|UL|OL|svg|DL)$/.test(b.tagName)) continue;
      const w = document.createElement('div'); w.className = 'tapwrap';
      b.parentNode.insertBefore(w, b); w.appendChild(b); blocks[i] = w;
    }
    blocks.forEach((b, i) => {
      b.classList.add('tap');
      const h = b.querySelector('h2,h3');
      const lab = b.querySelector('.lab,th');
      const name = h ? h.textContent.trim() : (b.querySelector('svg') ? 'diagram' : lab ? lab.textContent.trim().toLowerCase() : 'section ' + (i + 1));
      const x = document.createElement('button');
      x.type = 'button'; x.className = 'xbtn'; x.textContent = '+';
      x.setAttribute('aria-label', 'Expand ' + name);
      x.addEventListener('click', e => { e.stopPropagation(); open(b); });
      b.prepend(x);
    });
    fit();
  };

  // --- reader overlay
  const lb = document.createElement('div');
  lb.className = 'lb'; lb.hidden = true; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
  lb.innerHTML = '<div class="lb-bar"><span></span><button type="button">Close</button></div><div class="lb-body"></div>';
  document.body.appendChild(lb);
  const title = lb.querySelector('.lb-bar span'), body = lb.querySelector('.lb-body');
  let last = null, pushed = false;
  const close = (fromPop) => {
    if (lb.hidden) return;
    lb.hidden = true; body.textContent = ''; document.documentElement.style.overflow = '';
    if (pushed && !fromPop) { pushed = false; try { history.back(); } catch (e) {} }
    pushed = false;
    const xb = last && last.querySelector('.xbtn'); if (xb) xb.focus({ preventScroll: true });
  };
  const open = (b) => {
    last = b;
    const h = b.querySelector('h2,h3') || b.closest('.sheet').querySelector('h1');
    title.textContent = h ? h.textContent.trim() : 'Section';
    const w = b.offsetWidth, hasSvg = !!b.querySelector('svg');
    const page = document.createElement('div'); page.className = 'sheet';
    const c = b.cloneNode(true);
    c.classList.remove('tap'); c.style.zoom = 1;
    c.querySelectorAll('.xbtn').forEach(x => x.remove());
    page.appendChild(c); body.textContent = ''; body.appendChild(page);
    const avail = vw() - 24;
    if (hasSvg) {                       // keep the drawing as drawn; enlarge, pan, pinch
      const z = Math.min(2.2, Math.max(avail / w, 1.35));
      page.style.width = w + 'px'; page.style.zoom = z;
      if (w * z > avail + 4) { const n = document.createElement('p'); n.className = 'lb-note'; n.textContent = 'Drag to pan. Pinch to zoom.'; body.prepend(n); }
    } else {                            // text, tables, lists: reflow to the screen
      const z = 1.6; page.classList.add('reflow'); page.style.width = (avail / z) + 'px'; page.style.zoom = z;
    }
    lb.hidden = false; body.scrollTop = 0; body.scrollLeft = 0;
    document.documentElement.style.overflow = 'hidden';
    try { history.pushState({ lb: 1 }, ''); pushed = true; } catch (e) {}
    lb.querySelector('.lb-bar button').focus({ preventScroll: true });
  };
  lb.querySelector('.lb-bar button').addEventListener('click', () => close(false));
  addEventListener('popstate', () => close(true));
  addEventListener('keydown', e => {
    if (e.key === 'Escape') close(false);
  });
  document.addEventListener('click', e => {
    if (!small() || !lb.hidden || e.target.closest('a,button,.snav')) return;
    const b = e.target.closest('.tap'); if (b) open(b);
  });

  const all = () => { fit(); guard(); };
  all(); mark(); addEventListener('resize', all);
  document.fonts && document.fonts.ready.then(guard);
  addEventListener('beforeprint', () => { close(false); if (wrap) wrap.style.zoom = 1; guard(); });
  addEventListener('afterprint', all);
  const p = document.getElementById('print');
  if (p) p.addEventListener('click', () => { try { window.print(); } catch (e) {} });
}
