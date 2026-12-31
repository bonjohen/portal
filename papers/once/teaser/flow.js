// Two slide kinds for showing work: "flow" (boxes, arrows and work moving through them) and "lanes" (rows of work over time).
// They draw in the same picture area as the kinds in play.js. Like those, everything comes from the time t.
'use strict';
(() => {
  const {kinds, C, clamp, ease, mix, text, group, rect, cuesOf} = Play;
  const LEFT = 90, WIDTH = 900, TOP = 320, BOTTOM = 1050, HOT = '#B23C0E';

  // Boxes go left to right, then back right to left on the next row, so each step sits beside the one before it.
  function layout(s) {
    const n = s.boxes.length, cols = n < 3 ? n : n === 4 ? 2 : 3, rows = Math.ceil(n / cols), gap = n > 6 ? 56 : cols > 2 ? 78 : 130;
    const w = (WIDTH - gap * (cols - 1)) / cols, room = (BOTTOM - TOP) / rows, h = Math.min(170, room * (n > 6 ? .66 : .58)), at = {};
    s.boxes.forEach(([id, label], i) => {
      const row = Math.floor(i / cols), c = i % cols, col = row % 2 ? cols - 1 - c : c;
      at[id] = {i, id, label, w, h, x: LEFT + col * (w + gap) + w / 2, y: TOP + room * (row + .5)};
    });
    return at;
  }
  // A label's lines: "|" breaks one by hand. A long one in a big flow breaks at the space nearest its middle.
  const lines = (label, many) => {
    if (label.includes('|') || !many || label.length < 10 || !label.includes(' ')) return label.split('|');
    const cuts = [...label].map((c, i) => c === ' ' ? i : -1).filter(i => i > 1), i = cuts.sort((a, b) => Math.abs(a - label.length / 2) - Math.abs(b - label.length / 2))[0];
    return i ? [label.slice(0, i), label.slice(i + 1)] : [label];
  };
  // Where the straight line from a to b leaves a's box
  const edge = (a, b, out = 0) => { const dx = b.x - a.x, dy = b.y - a.y, k = Math.min(dx ? (a.w / 2 + out) / Math.abs(dx) : 9, dy ? (a.h / 2 + out) / Math.abs(dy) : 9); return [a.x + dx * k, a.y + dy * k]; };
  // An arrow is a curve with one bend point. Neighbors get a straight one. The rest bow out, so work going back doesn't hide work going on.
  function curve(a, b) {
    if (b.i - a.i === 1) { const p = edge(a, b, 4), q = edge(b, a, 12); return {p, q, c: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], back: false}; }
    const back = b.i < a.i, sameRow = Math.abs(a.y - b.y) < 1, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (sameRow) { const up = back ? 1 : -1, y = a.y + up * a.h / 2, o = Math.sign(dx) * a.w * .22; return {p: [a.x + o, y + up * 4], q: [b.x - o, y + up * 12], c: [(a.x + b.x) / 2, y + up * 74], back}; }
    if (Math.abs(dx) < 1) { const side = a.x < 540 ? -1 : 1, x = a.x + side * a.w / 2; return {p: [x + side * 4, a.y], q: [x + side * 12, b.y], c: [x + side * 80, (a.y + b.y) / 2], back}; }
    const bend = {x: (a.x + b.x) / 2 - dy / d * 60, y: (a.y + b.y) / 2 + dx / d * 60};
    return {p: edge(a, bend, 4), q: edge(b, bend, 12), c: [bend.x, bend.y], back};
  }
  const along = (k, u) => [0, 1].map(i => (1 - u) ** 2 * k.p[i] + 2 * u * (1 - u) * k.c[i] + u * u * k.q[i]);

  // Each item's stops: [box, second it arrives]. Routes without times start one after another and take equal steps.
  const MOVE = .55;
  function stops(s) {
    if (s.stops) return s.stops;
    const from = s.cues.run, to = (s.cues.done ?? s.end - .8), timed = Array.isArray(s.items[0][0]);
    if (timed) {
      const all = s.items.flat().map(x => x[1]), a = Math.min(...all), b = Math.max(...all);
      return s.stops = s.items.map(r => r.map(([id, m]) => [id, from + (m - a) / (b - a || 1) * (to - from)]));
    }
    const long = Math.max(...s.items.map((r, i) => i * .8 + r.length - 1)), step = (to - from) / long;
    return s.stops = s.items.map((r, i) => r.map((id, k) => [id, from + (i * .8 + k) * step]));
  }
  // Where everything is at t: how many in each box, and what is on the way. Checked by tests: nothing gets lost.
  function where(s, t) {
    const here = Object.fromEntries(s.boxes.map(b => [b[0], 0])), moving = [];
    if (!s.items) return {here, moving, started: 0};
    let started = 0;
    stops(s).forEach((r, n) => {
      if (t < r[0][1]) return;
      started++;
      let k = r.length - 1;
      while (r[k][1] > t) k--;
      const next = r[k + 1], span = next && Math.min(MOVE, (next[1] - r[k][1]) * .7);
      if (next && t > next[1] - span) moving.push({n, from: r[k][0], to: next[0], u: ease((t - next[1] + span) / span)});
      else here[r[k][0]]++;
    });
    return {here, moving, started};
  }

  // Boxes appear at the cue with their id, or at the start, or are simply there if work starts moving right away. Arrows appear once both their boxes are there, or at the cue "a>b".
  // More than six boxes get smaller ones, and no notes on the arrows: there is no room to read them.
  // "run" starts the work moving, and "done" (or the end of the slide) is when the last of it arrives.
  kinds.flow = (s, t) => {
    const at = layout(s), on = cuesOf(s, t), seen = id => s.cues[id] === undefined ? s.items && s.cues.run - s.start < 1 ? 1 : ease((t - s.start - .2 - at[id].i * .1) / .4) : on(id, .4);
    const many = s.boxes.length > 6, now = where(s, t), first = s.items && s.items[0], end = first && first[first.length - 1], last = end ? Array.isArray(end) ? end[0] : end : s.boxes[s.boxes.length - 1][0], running = s.items && t >= s.cues.run;
    const size = Math.min(many ? 34 : 52, ...s.boxes.map(b => (at[b[0]].w - 20) / (Math.max(...lines(b[1], many).map(l => l.length)) * .55)));
    let arrows = '', boxes = '', dots = '';
    for (const [a, b, note] of s.arrows) {
      const k = curve(at[a], at[b]), cue = `${a}>${b}`, show = s.cues[cue] === undefined ? Math.min(seen(a), seen(b)) : on(cue, .5);
      if (show <= .001) continue;
      const col = k.back ? HOT : C.ink, [ex, ey] = k.q, g = Math.atan2(ey - k.c[1], ex - k.c[0]), tip = o => `${(ex - Math.cos(g + o) * 20).toFixed(1)} ${(ey - Math.sin(g + o) * 20).toFixed(1)}`;
      const level = Math.abs(at[a].y - at[b].y) < 1 && !k.back && k.c[1] === at[a].y, mid = level ? [k.c[0], at[a].y - at[a].h / 2 + 10] : along(k, .5), out = Math.sign(k.c[1] - (at[a].y + at[b].y) / 2) || 1;
      arrows += group(show, `<path d="M${k.p.map(v => v.toFixed(1)).join(' ')}Q${k.c.map(v => v.toFixed(1)).join(' ')} ${k.q.map(v => v.toFixed(1)).join(' ')}" fill="none" stroke="${col}" stroke-width="5" ${k.back ? 'stroke-dasharray="12 9"' : ''}/>`
        + `<path d="M${tip(.5)}L${ex.toFixed(1)} ${ey.toFixed(1)}L${tip(-.5)}" fill="none" stroke="${col}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`
        + (note && !many ? text(mid[0], mid[1] + (out > 0 && !level ? 44 : -20), 34, note, {fill: k.back ? HOT : C.muted}) : ''));
    }
    // the box just named stands out until the next one is
    const named = s.boxes.map(b => [b[0], s.cues[b[0]] ?? -1]).filter(x => x[1] >= 0 && x[1] <= t).sort((x, y) => y[1] - x[1])[0];
    for (const [id, label] of s.boxes) {
      const b = at[id], n = now.here[id], busy = running ? n > 0 && id !== last : named && named[0] === id && !running && t < named[1] + 2.5, fill = busy ? C.signal : id === last && n ? C.ink : C.raised;
      const ls = lines(label, many), side = many && running && n, ink = id === last && n ? C.paper : C.ink;
      boxes += group(seen(id), rect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, fill, `stroke="${C.ink}" stroke-width="5"`)
        + ls.map((l, i) => text(b.x - (side ? 18 : 0), b.y + size * .35 + (i - (ls.length - 1) / 2) * size * 1.1 - (running && !many ? 14 : 0), size, l, {fill: ink})).join('')
        + (running && n ? side ? text(b.x + b.w / 2 - 10, b.y + b.h / 2 - 10, 40, n, {serif: 1, fill: ink, anchor: 'end'}) : text(b.x, b.y + b.h / 2 - 16, 40, n, {serif: 1, fill: ink}) : ''), 12 * (1 - seen(id)));
    }
    for (const m of now.moving) { const [x, y] = along(curve(at[m.from], at[m.to]), m.u); dots += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="17" fill="${C.signal}" stroke="${C.ink}" stroke-width="4"/>`; }
    return arrows + boxes + dots;
  };

  // Rows of work from "from" to "to" (minutes). Work is [start, end], or [moment] for a single mark. It fills in from the cue
  // "run" to "done". "ticks" are [minute, label]. "count" is what the big number counts: rows with work so far, or marks.
  kinds.lanes = (s, t) => {
    const on = cuesOf(s, t), n = s.lanes.length, top = 350, base = s.count ? 860 : 1000, row = Math.min(96, (base - top) / n), x0 = LEFT, x1 = LEFT + WIDTH;
    const to = s.cues.done ?? s.end - .8, m = mix(s.from, s.to, clamp((t - s.cues.run) / (to - s.cues.run))), X = v => mix(x0, x1, (v - s.from) / (s.to - s.from));
    let o = '', busy = 0, marks = 0;
    s.lanes.forEach(([name, work], i) => {
      const y = top + i * row, show = ease((t - s.start - .2 - i * .08) / .35), h = row * .4;
      const done = work.filter(w => w[0] <= m && t >= s.cues.run);
      busy += done.length > 0; marks += done.length;
      o += group(show, text(x0, y + row * .34, Math.min(32, row * .36), name, {anchor: 'start', fill: C.muted}) + rect(x0, y + row * .46, WIDTH, h, C.raised)
        + done.map(w => { const a = X(w[0]), b = w.length > 1 ? X(Math.min(w[1], m)) : a + 9; return rect(Math.min(a, x1 - 9), y + row * .46, Math.max(b - a, 9), h, w[2] ? HOT : C.signal); }).join(''));
    });
    const foot = top + n * row + 8;
    o += group(ease((t - s.start - .5) / .4), (s.ticks || []).map(([v, l]) => text(clamp(X(v), x0 + 40, x1 - 40), foot + 34, 30, l, {fill: C.muted})).join(''));
    if (t >= s.cues.run && m < s.to) o += rect(X(m) - 2, top, 4, n * row, C.ink);
    if (s.count) o += group(on('run', .4), text(LEFT, 1030, 130, s.count === 'lanes' ? busy : marks, {anchor: 'start', serif: 1}) + text(LEFT + 60 + String(s.count === 'lanes' ? busy : marks).length * 76, 1030, 44, s.says, {anchor: 'start'}));
    return o;
  };
  Play.flow = {where, layout, curve};       // for tests
})();
