// Screen behaviour for the reference sheets.
// Every screen shows the printed page, scaled to fit. On small screens each section is
// tappable and opens full-screen: diagrams at drawn size (pan and pinch), text reflowed.
{
  const wrap = document.getElementById('wrap');
  const PAGE = 816; // 8.5in at 96px
  // layout width, not innerWidth: a phone may zoom out to fit the unscaled page before this runs
  // space beside the rail: the body's left padding, so an overlay rail (narrow screens) doesn't shrink the page
  const vw = () => (document.documentElement.clientWidth || innerWidth) - (parseFloat(getComputedStyle(document.body).paddingLeft) || 0);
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
      const hc = h && h.cloneNode(true); if (hc) hc.querySelectorAll('.jt,.sa,.k-tagline').forEach(e => e.remove());
      // a block that opens with a labelled diagram is named for the diagram, not the panel beside it
      const sv = b.querySelector('svg[role=img],svg[aria-label]');
      const lead = sv && (!h || (sv.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING));
      // no heading of its own: a formula box is named by its first line; anything else by the heading it follows
      const prevH = () => {
        const hs = [...b.closest('.sheet').querySelectorAll('h2')].filter(x => x.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
        const x = hs.length && hs[hs.length - 1].cloneNode(true); if (x) x.querySelectorAll('.jt,.sa,.k-tagline').forEach(e => e.remove());
        return x ? x.textContent.trim() + ', continued' : null;
      };
      const eqName = () => {
        const e = b.matches('.eq') ? b : b.querySelector(':scope > .eq'); if (!e || h) return null;
        const first = (e.innerText || e.textContent).split('\n').map(t => t.trim()).find(Boolean) || '';
        return 'formula ' + (first.length > 40 ? first.slice(0, 40) + '…' : first);
      };
      const name = lead ? 'diagram' : h ? hc.textContent.trim() : eqName() || (b.querySelector('svg') ? 'diagram' : lab ? lab.textContent.trim().toLowerCase() : prevH() || 'section ' + (i + 1));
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

  // --- rail: open shows sheet names, closed shows numbers. Wide screens remember the choice.
  const root = document.documentElement, nav = document.querySelector('.snav'), tog = nav && nav.querySelector('.rtog');
  const narrow = () => matchMedia('(max-width:820px)').matches;
  const isOpen = () => root.classList.contains('rail-open');
  const setRail = (open, save) => {
    root.classList.toggle('rail-open', open); root.classList.toggle('rail-closed', !open);
    root.classList.toggle('rail-overlay', narrow());
    if (tog) {
      tog.setAttribute('aria-expanded', String(open));
      tog.querySelector('span').textContent = open ? 'Hide names' : 'Show names';
      tog.setAttribute('aria-label', open ? 'Hide sheet names' : 'Show sheet names');
    }
    if (save && !narrow()) { try { localStorage.setItem('ai-map-rail', open ? 'open' : 'closed'); } catch (e) {} }
    if (!narrow()) all();
  };
  if (tog) {
    setRail(isOpen(), false);
    tog.addEventListener('click', () => setRail(!isOpen(), true));
    // overlay rail on narrow screens: tap outside or Escape closes it
    document.addEventListener('click', e => {
      if (narrow() && isOpen() && !e.target.closest('.snav')) { e.preventDefault(); e.stopPropagation(); setRail(false, false); }
    }, true);
    addEventListener('keydown', e => { if (e.key === 'Escape' && narrow() && isOpen()) { setRail(false, false); tog.focus(); } });
    let wasNarrow = narrow();
    addEventListener('resize', () => {
      const n = narrow(); if (n === wasNarrow) return; wasNarrow = n;
      let p = null; try { p = localStorage.getItem('ai-map-rail'); } catch (e) {}
      setRail(n ? false : p !== 'closed', false);
    });
  }

  // --- keep the rail pinned at normal size while the browser is pinch-zoomed
  // (the browser zooms the page; we move and shrink the rail back so it stays put and readable)
  const vv = window.visualViewport;
  if (vv && nav) {
    let q = 0;
    const pin = () => {
      q = 0;
      const s = vv.scale || 1;
      if (s <= 1.01 && Math.abs(vv.offsetLeft) < 1 && Math.abs(vv.offsetTop) < 1) {
        nav.style.transform = ''; nav.style.height = ''; nav.style.bottom = ''; return;
      }
      nav.style.bottom = 'auto';
      nav.style.height = (vv.height * s) + 'px';
      nav.style.transform = 'translate(' + vv.offsetLeft + 'px,' + vv.offsetTop + 'px) scale(' + (1 / s) + ')';
    };
    const req = () => { if (!q) q = requestAnimationFrame(pin); };
    vv.addEventListener('resize', req); vv.addEventListener('scroll', req);
  }

  // --- deep links from the lens page: #b=<block name slug> or #d=<n> (nth labelled diagram)
  const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const target = () => {
    const m = /^#([bd])=(.+)$/.exec(location.hash); if (!m) return null;
    const sides = [...document.querySelectorAll('.sheet')].filter(s => !s.closest('#key') && !s.id.startsWith('key'));
    if (m[1] === 'd') {
      const svgs = sides.flatMap(s => [...s.querySelectorAll('svg[aria-label]')]);
      return svgs[parseInt(m[2], 10)] || null;
    }
    const want = decodeURIComponent(m[2]);
    for (const s of sides) for (const h of s.querySelectorAll('h2')) {
      const c = h.cloneNode(true); c.querySelectorAll('.jt,.sa,.k-tagline').forEach(e => e.remove());
      if (slug(c.textContent).startsWith(want)) return h;
    }
    return null;
  };
  const jump = () => {
    const t = target(); if (!t) return;
    const b = t.closest('.tap') || t;
    b.scrollIntoView({ block: 'center' });
    b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 2400);
    if (small() && b.classList.contains('tap')) open(b);
  };

  all(); mark(); addEventListener('resize', all);
  if (location.hash.length > 3) (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(jump, 60));
  addEventListener('hashchange', jump);
  document.fonts && document.fonts.ready.then(guard);
  addEventListener('beforeprint', () => { close(false); if (wrap) wrap.style.zoom = 1; guard(); });
  addEventListener('afterprint', all);
  const p = document.getElementById('print');
  if (p) p.addEventListener('click', () => { try { window.print(); } catch (e) {} });
}
