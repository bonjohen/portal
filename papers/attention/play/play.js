// Plays a paper as a set of talking slides. Everything on the stage is worked out from one number, the time:
// frame(t) gives the same picture for the same t, whether it plays, is dragged to, or is recorded.
//
// PLAY comes from play-data.js (made by tools/build_play.py): size, duration, audio, scenes, words, mouth, avatar.
// A scene has a start and end, a kind (one of KINDS below), its numbers, and cues: a name and the second it happens.
'use strict';
const Play = (() => {
  const D = window.PLAY, W = D.size[0], H = D.size[1];
  const C = {paper: '#F4F1EA', raised: '#FBF9F4', ink: '#14161A', muted: '#62666D', signal: '#E0531F', rule: '#D9D4C7', manage: '#7A2A0E'};
  const SERIF = 'font-family="Newsreader, Georgia, serif" font-weight="600"';
  const SANS = 'font-family="Geist, system-ui, sans-serif" font-weight="500"';
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const mix = (a, b, k) => a + (b - a) * k;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
  const text = (x, y, size, s, o = {}) => `<text x="${x}" y="${y}" font-size="${size}" fill="${o.fill || C.ink}" text-anchor="${o.anchor || 'middle'}" opacity="${o.opacity ?? 1}" ${o.serif ? SERIF : SANS}${o.serif ? ' letter-spacing="-.02em"' : ''}>${esc(s)}</text>`;
  const group = (opacity, inner, move = 0) => opacity <= .001 ? '' : `<g opacity="${opacity.toFixed(3)}" transform="translate(0 ${move.toFixed(1)})">${inner}</g>`;
  const rect = (x, y, w, h, fill, more = '') => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(0, w).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" fill="${fill}" ${more}/>`;
  const slot = (x, y, s, tall = s) => rect(x, y, s, tall, 'none', `stroke="${C.rule}" stroke-width="3"`);
  const near = n => String(Math.round(n * 10) / 10);

  // on('cue') is how far along a change is, 0 to 1, that starts at that cue. Text fades in quickly.
  const cuesOf = (s, t) => (name, length = .5) => {
    const at = s.cues[name];
    if (at === undefined) throw new Error(`Scene ${s.id} has no cue "${name}"`);
    return ease((t - at) / length);
  };

  // Each kind draws in the picture area, 1080 wide, from y 300 to y 1060.
  const KINDS = {
    // What one agent takes from my week, then the total for one agent, two, and so on. Each square is a tenth of a week.
    load(s, t) {
      const on = cuesOf(s, t), first = 1 - on('1', .4), each = Math.round((s.share + s.managing) * 10), mine = Math.round(s.share * 10);
      const pct = v => `${Math.round(v * 100)}%`;
      let a = text(90, 380, 40, 'one person\u2019s work', {anchor: 'start', fill: C.muted});
      for (let i = 0; i < 10; i++) {
        const x = 90 + i * 91, me = i >= 10 - mine;
        a += slot(x, 410, 81) + group(on(me ? 'rest' : 'agents'), rect(x, 410, 81, 81, me ? C.signal : C.ink));
      }
      a += group(on('agents'), text(90, 550, 40, `${pct(1 - s.share)} agent`, {anchor: 'start'}));
      a += group(on('rest'), text(990, 550, 40, `${pct(s.share)} me`, {anchor: 'end', fill: C.signal}));
      for (let i = 0; i < Math.round(s.managing * 10); i++) a += group(on('managing'), rect(909 - i * 91, 610, 81, 81, C.manage));
      a += group(on('managing'), text(885, 664, 40, `+ ${pct(s.managing)} managing it`, {anchor: 'end', fill: C.manage}));
      a += group(on('sum'), text(W / 2, 910, 210, pct(s.share + s.managing), {serif: 1}) + text(W / 2, 990, 44, 'of my week, for every agent'), 30 * (1 - on('sum')));
      const counts = Object.keys(s.cues).filter(k => /^\d+$/.test(k)).map(Number).sort((x, y) => x - y);
      const n = counts.filter(k => t >= s.cues[k]).pop() || 0, over = n > s.most;
      let b = '';
      const [step, tall, label, top] = s.people.length > 3 ? [92, 50, 30, 356] : [158, 81, 36, 380];     // more rows, shorter squares
      s.people.forEach((who, r) => {
        const y = top + r * step, show = r ? on(String(counts.find(k => k * each > r * 10)), .3) : 1;
        b += group(show, text(90, y - label * .4, label, who, {anchor: 'start', fill: C.muted}) + Array.from({length: 10}, (_, i) => slot(90 + i * 91, y, 81, tall)).join(''));
      });
      for (let k = 1; k <= counts[counts.length - 1]; k++) for (let j = 0; j < each; j++) {     // a count the talk skips fills in with the next one
        const said = counts.find(c => c >= k), before = counts.filter(c => c < said).pop() || 0;
        const i = (k - 1) * each + j, show = ease((t - s.cues[said] - ((k - before - 1) * each + j) * (said - before > 1 ? .03 : .07)) / .2);
        b += group(show, rect(90 + (i % 10) * 91, top + Math.floor(i / 10) * step, 81, tall, j < mine ? C.signal : C.manage));
      }
      if (n) b += text(90, 975, 190, String(n), {anchor: 'start', serif: 1}) + text(90, 1040, 44, n > 1 ? 'agents' : 'agent', {anchor: 'start'})
        + text(990, 975, 190, pct(n * (s.share + s.managing)), {anchor: 'end', serif: 1, fill: over ? '#B23C0E' : C.ink}) + text(990, 1040, 44, 'of my week', {anchor: 'end'});
      return group(first, a) + group(on('1', .4), b);
    },

    // One person, several agents. The lines carry questions; the ones he loses track of go quiet.
    fanout(s, t) {
      const on = cuesOf(s, t), n = s.agents, cx = W / 2, cy = 900, left = Math.round(n * (1 - s.drop)), lost = on('lost', 1.2);
      let lines = '', dots = '', nodes = '';
      for (let i = 0; i < n; i++) {
        const a = Math.PI * (1 + (i + .5) / n), x = cx + Math.cos(a) * 400, y = cy + Math.sin(a) * 440, show = ease((t - s.start - .3 - i * .12) / .4);
        const quiet = i < left ? 0 : lost, col = quiet > .5 ? C.rule : C.ink;
        lines += `<line x1="${cx}" y1="${cy}" x2="${mix(cx, x, show).toFixed(1)}" y2="${mix(cy, y, show).toFixed(1)}" stroke="${col}" stroke-width="5" ${quiet > .5 ? 'stroke-dasharray="4 16" stroke-linecap="round"' : ''}/>`;
        const q = ((t * .45 + i * .37) % 1);
        if (show > .99 && quiet < .5) dots += `<circle cx="${mix(x, cx, q).toFixed(1)}" cy="${mix(y, cy, q).toFixed(1)}" r="13" fill="${C.signal}"/>`;
        nodes += group(show, rect(x - 62, y - 48, 124, 96, quiet > .5 ? C.paper : C.ink, `stroke="${col}" stroke-width="5"`) + text(x, y + 13, 36, 'agent', {fill: quiet > .5 ? C.muted : C.paper}));
      }
      const you = `<circle cx="${cx}" cy="${cy}" r="92" fill="${C.signal}"/>` + text(cx, cy + 17, 50, 'me', {fill: C.ink});
      return lines + dots + nodes + you + group(on('cut'), text(cx, 1050, 40, s.note, {fill: C.muted}));
    },

    // Two costs over time: the same AI ability, falling by a fixed factor a year, and an hour of mine.
    cost(s, t) {
      const on = cuesOf(s, t), x0 = 110, x1 = 970, y0 = 940, y1 = 400, years = 2, k = on('fall', 2.6), hour = on('hour', .8), top = y1 + 40;
      let path = '';
      for (let i = 0; i <= 80 * k; i++) {
        const u = i / 80;
        path += `${i ? 'L' : 'M'}${mix(x0, x1, u).toFixed(1)} ${mix(y0, top, Math.pow(s.factor, -u * years)).toFixed(1)}`;
      }
      let o = `<path d="M${x0} ${y1}V${y0}H${x1}" fill="none" stroke="${C.ink}" stroke-width="4"/>`;
      o += text(x0, y0 + 56, 36, 'now', {anchor: 'start', fill: C.muted}) + text((x0 + x1) / 2, y0 + 56, 36, 'a year', {fill: C.muted}) + text(x1, y0 + 56, 36, 'two years', {anchor: 'end', fill: C.muted});
      o += `<path d="${path || 'M0 0'}" fill="none" stroke="${C.ink}" stroke-width="10" stroke-linejoin="round"/>`;
      o += group(on('fall'), text(x0 + 175, 640, 44, 'the same AI ability', {anchor: 'start'}));
      o += group(ease((t - s.cues.fall - 1.6) / .5), text((x0 + x1) / 2 + 70, 830, 44, `1/${s.factor} of the cost`));
      if (hour) o += `<line x1="${x0}" x2="${mix(x0, x1, hour).toFixed(1)}" y1="${top}" y2="${top}" stroke="${C.signal}" stroke-width="${mix(10, 22, on('most')).toFixed(1)}"/>`;
      o += group(hour, text(x1, top - 34, 48, 'an hour of my time', {anchor: 'end', fill: C.signal}));
      return o + group(on('fall'), text(x1, y0 + 112, 32, s.note, {anchor: 'end', fill: C.muted}));
    },

    // A conversation: my message, its answer, my next message. It scrolls up as it grows.
    chat(s, t) {
      const on = cuesOf(s, t), rows = s.mine.flatMap((m, i) => [[m, 1], [s.theirs[i], 0]]).filter(x => x[0]), every = (s.cues.one - s.cues.talk) / rows.length;
      const at = rows.map((_, i) => ease((t - s.cues.talk - i * every) / .4)), up = Math.max(0, at.reduce((a, k) => a + k, 0) - 4) * 140, end = on('one');
      const talk = rows.map(([line, me], i) => {
        const w = 90 + line.length * 24, x = me ? 990 - w : 90, y = 380 + i * 140 - up;
        return group(at[i] * ease((y - 300) / 60), rect(x, y, w, 104, me ? C.signal : C.ink) + text(x + w / 2, y + 67, 46, line, {fill: me ? C.ink : C.paper}));
      }).join('');
      const past = s.past ? group(on('past') * (1 - on('now', .4)), text(W / 2, 640, 330, s.past.figure, {serif: 1}) + s.past.lines.map((l, i) => text(W / 2, 760 + i * 60, 46, l)).join('')
        + text(W / 2, 960, 34, s.past.note, {fill: C.muted})) : '';
      return past + group(1 - end, talk) + group(end, s.finish ? s.finish.map((l, i) => text(W / 2, 640 + i * 128, 116, l, {serif: 1})).join('')
        : text(W / 2, 740, 420, '1', {serif: 1}) + text(W / 2, 850, 56, 'agent at a time'));
    },

    // Questions to ask before starting, each with what to do if the answer is no. "lead" shows until the first one.
    ask(s, t) {
      const on = cuesOf(s, t);
      return group(1 - on('ask1', .3), s.lead.map((l, i) => text(W / 2, 640 + i * 128, 116, l, {serif: 1})).join(''))
        + s.asks.map((a, i) => { const y = 400 + i * 360; return group(on(`ask${i + 1}`), a.question.map((l, j) => text(90, y + j * 84, 76, l, {anchor: 'start', serif: 1})).join(''))
          + group(on(`no${i + 1}`), rect(90, y + 124, 900, 96, C.signal) + text(125, y + 187, 46, a.no, {anchor: 'start'})); }).join('');
    },

    // A goal on one page, filled in part by part. Each row is the part's name and what this goal says there.
    card(s, t) {
      const on = cuesOf(s, t);
      return group(on('card'), rect(90, 310, 900, 750, C.raised, `stroke="${C.ink}" stroke-width="5"`) + text(140, 410, 76, s.card, {anchor: 'start', serif: 1})
        + s.rows.map(([part, line], i) => { const y = 484 + i * 114, k = on(`line${i + 1}`, .4); return rect(140, y - 4, 50, 50, 'none', `stroke="${C.ink}" stroke-width="5"`)
          + text(225, y - 1, 37, part, {anchor: 'start', fill: C.muted}) + group(k, rect(150, y + 6, 30, 30, C.signal) + text(225, y + 48, 46, line, {anchor: 'start'})); }).join(''));
    },

    // An agent that can't pass a check shrinks the check. The rule puts it back, and the goal keeps the rule.
    cheat(s, t) {
      const on = cuesOf(s, t), gone = on('change') * (1 - on('rule')), found = s.found;
      let a = text(90, 380, 40, s.what, {anchor: 'start', fill: C.muted});
      for (let i = 0; i < 10; i++) a += i < found ? slot(90 + i * 91, 410, 81) + group(ease((t - s.start - .4 - i * .12) / .2), rect(90 + i * 91, 410, 81, 81, C.ink)) : group(1 - gone, slot(90 + i * 91, 410, 81));
      const score = (n, k, says, fill) => group(k, text(W / 2, 740, 200, `${found} of ${n}`, {serif: 1, fill}) + text(W / 2, 830, 50, says, {fill}));
      a += score(10, 1 - gone, 'not finished', C.ink) + score(found, gone, '\u201cfinished\u201d', '#B23C0E');
      a += group(on('rule'), rect(90, 900, 900, 110, C.signal) + text(W / 2, 972, 52, s.rule));
      const b = rect(90, 380, 900, 560, C.raised, `stroke="${C.ink}" stroke-width="5"`) + text(140, 490, 76, s.card, {anchor: 'start', serif: 1})
        + s.kept.map((l, i) => { const y = 630 + i * 140; return group(i ? on(`kept${i}`, .4) : 1, rect(140, y - 38, 46, 46, C.signal) + text(225, y, 48, l, {anchor: 'start'})); }).join('');
      return group(1 - on('keep', .3), a) + group(on('keep'), b);
    },

    // A goal written down, then more agents fitting in the same week as each one does more.
    climb(s, t) {
      const on = cuesOf(s, t);
      const a = rect(90, 380, 900, 600, C.raised, `stroke="${C.ink}" stroke-width="5"`) + text(140, 490, 76, s.card.title, {anchor: 'start', serif: 1})
        + s.card.lines.map((l, i) => { const y = 610 + i * 120, k = on(`line${i + 1}`, .4); return rect(140, y - 40, 50, 50, 'none', `stroke="${C.ink}" stroke-width="5"`) + group(k, rect(150, y - 30, 30, 30, C.signal) + text(225, y, 50, l, {anchor: 'start'})); }).join('');
      // The same week each time: an agent that does more takes less of it, so more agents fit.
      const week = (y, w, k) => {
        const mine = Math.round((1 - w.does) * 10), each = mine + Math.round(s.managing * 10);
        let o = '';
        for (let i = 0; i < 10; i++) {
          const x = 90 + i * 91;
          o += slot(x, y, 81) + (i < w.agents * each ? group(ease(k * w.agents - Math.floor(i / each)), rect(x, y, 81, 81, i % each < mine ? C.signal : C.manage)) : '');
        }
        return text(90, y - 28, 100, String(w.agents), {anchor: 'start', serif: 1}) + text(158, y - 28, 44, 'agents', {anchor: 'start'}) + text(990, y - 28, 44, `each does ${Math.round(w.does * 100)}%`, {anchor: 'end', fill: C.muted}) + o;
      };
      return group(on('card') * (1 - on('step1', .3)), a) + s.steps.map((w, i) => group(on(`step${i + 1}`, .3), week(450 + i * 245, w, on(`step${i + 1}`, 1.2)))).join('');
    },

    close(s, t) {
      const on = cuesOf(s, t);
      // the longest line sets the size, so it always fits
      const block = ls => { const size = Math.min(116, 1750 / Math.max(...ls.map(l => l.length))); return ls.map((l, i) => text(W / 2, 520 + i * 128, size, l, {serif: 1})).join(''); };
      const lines = block(s.question), first = s.first ? group(ease((t - s.start - .3) / .5) * (1 - on('ask', .3)), block(s.first)) : '';
      return first + group(on('ask'), lines, 24 * (1 - on('ask'))) + (s.link ? group(ease((t - s.cues.ask - .8) / .5), rect(140, 900, 800, 100, C.signal) + text(W / 2, 966, 44, s.link)) : '');
    },
  };

  // ---- the avatar
  const SHAPE = {X: [0, 0, 0], A: [0, 0, 0], B: [.75, 2.2, 1], C: [.85, 6, .7], D: [.95, 10.5, .8], E: [.7, 7, .3], F: [.42, 4.5, 0], G: [.8, 3, 1], H: [.8, 6.5, .6]};
  const findLast = (list, t, key) => { let a = 0, b = list.length; while (a < b) { const m = (a + b) >> 1; if (key(list[m]) <= t) a = m + 1; else b = m; } return a - 1; };
  const shapeAt = t => SHAPE[(D.mouth[findLast(D.mouth, t, m => m[0])] || [0, 'X'])[1]] || SHAPE.X;
  const mouthAt = t => [0, 1, 2].map(i => [-.03, -.01, .01, .03].reduce((sum, d) => sum + shapeAt(t + .03 + d)[i], 0) / 4);
  const poseAt = t => D.poses[Math.max(0, findLast(D.poses, t, p => p[0]))];
  const place = (name, t) => {
    const [x0, y0, x1, y1] = D.avatar[name].box, k = 680 / 500, w = (x1 - x0) * k, h = (y1 - y0) * k;
    const head = {open: 190, shrug: 725, think: 225, point: 690, show: 1140}[name] ?? (x0 + x1) / 2;
    const since = t - poseAt(t)[0], hop = since < .35 && poseAt(t)[0] > 0 ? Math.sin(Math.PI * since / .35) * 10 : 0;
    const x = 480 - (head - x0) * k, y = H - h + 4 - hop, lean = Math.sin(t * 1.7) * .5 + Math.sin(t * .73) * .4;
    return {x, y, w, h, k, x0, y0, move: `rotate(${lean.toFixed(3)} 480 ${H})`};
  };
  function face(name, t) {
    const A = D.avatar[name], [[lx, ly], [mx, my], [rx, ry]] = A.mouth, [wd, op, teeth] = mouthAt(t);
    let o = '';
    if (op > .8) {
      const hw = Math.hypot(rx - lx, ry - ly) / 2, k = hw / 27, w = hw * wd, d = op * 1.25 * k, turn = Math.atan2(ry - ly, rx - lx) * 180 / Math.PI;
      const lip = `M${-w} ${-2.5 * k}Q0 ${1.5 * k} ${w} ${-2.5 * k}C${w * .8} ${d * 1.05} ${-w * .8} ${d * 1.05} ${-w} ${-2.5 * k}Z`;
      const th = 3.4 * k * teeth, y = -3 * k;
      o += `<g transform="translate(${(lx + rx) / 2} ${(ly + ry) / 2 + 2 * k}) rotate(${turn.toFixed(2)})"><clipPath id="lip"><path d="${lip}"/></clipPath><path d="${lip}" fill="#3a0f10"/><g clip-path="url(#lip)"><ellipse cy="${d * 1.02}" rx="${w * .55}" ry="${d * .4}" fill="#d2605a"/>`
        + (teeth > .2 ? `<path d="M${-w} ${y}Q0 ${1.5 * k} ${w} ${y}V${y + th + 1}Q0 ${1.5 * k + th} ${-w} ${y + th + 1}Z" fill="#fff"/>` : '') + `</g><path d="${lip}" fill="none" stroke="#1a0c08" stroke-width="${2.6 * k}" stroke-linejoin="round"/></g>`;
    } else {
      o += `<path d="M${lx} ${ly}Q${2 * mx - (lx + rx) / 2} ${2 * my - (ly + ry) / 2} ${rx} ${ry}" fill="none" stroke="#1a0c08" stroke-width="2.4" stroke-linecap="round"/>`;
    }
    const blink = [1.9, 5.2, 9.1, 12, 16.4].some(v => Math.abs((t % 17.3) - v) < .08);
    if (blink) for (const [x, y, a, b] of A.eyes) o += `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#f9aa78"/><path d="M${x - a * .95} ${y + 1}Q${x} ${y + b * .9} ${x + a * .95} ${y + 1}" fill="none" stroke="#1a0c08" stroke-width="2.2" stroke-linecap="round"/>`;
    return o;
  }

  // ---- captions: short groups of words, the one being said in color
  const GROUPS = [];
  D.words.forEach((w, i) => {
    const g = GROUPS[GROUPS.length - 1], before = i && D.words[i - 1];
    if (!g || g.scene !== w[3] || /[.?!,][")]*$|\)$/.test(before[0]) || w[0][0] === '(' || g.words.map(x => x[0]).join(' ').length + w[0].length > 25) GROUPS.push({scene: w[3], start: w[1], words: [w]});
    else g.words.push(w);
  });
  function caption(t) {
    const g = GROUPS[findLast(GROUPS, t + .05, x => x.start)];
    if (!g || t > g.words[g.words.length - 1][2] + 1.2) return '';
    return `<text x="${W / 2}" y="1190" font-size="66" text-anchor="middle" ${SANS} fill="${C.ink}">` + g.words.map((w, i) => {
      const said = t >= w[1] - .02 && (i === g.words.length - 1 || t < g.words[i + 1][1] - .02);
      return `<tspan${said ? ` fill="#B23C0E"` : ''}>${esc(w[0])}</tspan>`;
    }).join(' ') + '</text>';
  }

  const sceneAt = t => D.scenes[Math.max(0, findLast(D.scenes, t, s => s.start))];
  function back(t) {
    const s = sceneAt(t), title = ease((t - s.start) / .4);
    return rect(0, 0, W, H, C.paper)
      + `<g transform="translate(72 70) scale(1.7)" fill="none"><path d="M6 19H18M30 19H42" stroke="${C.ink}" stroke-width="2"/><path d="M18 18V22A6 6 0 0 0 30 22V2" stroke="${C.signal}" stroke-width="4.5"/></g>`
      + text(172, 114, 40, 'John Boen', {anchor: 'start', serif: 1})
      + group(title, text(82, 240, 76, s.title, {anchor: 'start', serif: 1}), 14 * (1 - title))
      + KINDS[s.kind](s, t);
  }
  const front = (t, name = poseAt(t)[1], p = place(name, t)) => `<g transform="${p.move}"><g transform="translate(${p.x} ${p.y}) scale(${p.k}) translate(${-p.x0} ${-p.y0})">${face(name, t)}</g></g>`
    + rect(0, H - 14, W, 14, C.rule) + rect(0, H - 14, W * t / D.duration, 14, C.signal) + caption(t);
  const image = (name, t, src) => { const p = place(name, t); return `<image href="${src}" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" transform="${p.move}"/>`; };

  // One whole picture as text, for the slide list
  const picture = t => back(t) + image(poseAt(t)[1], t, D.avatar[poseAt(t)[1]].src) + front(t);

  // The stage keeps its pictures of the avatar loaded and only moves them
  function stage(svg) {
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = '<g></g><g></g><g></g>';
    const [a, b, c] = svg.children;
    b.innerHTML = Object.keys(D.avatar).map(n => image(n, 0, D.avatar[n].src).replace('<image', `<image data-pose="${n}"`)).join('');
    return t => {
      t = clamp(t, 0, D.duration);
      a.innerHTML = back(t);
      for (const im of b.children) {
        const n = im.dataset.pose, live = n === poseAt(t)[1], p = place(n, t);
        im.style.display = live ? '' : 'none';
        if (live) { im.setAttribute('y', p.y); im.setAttribute('transform', p.move); }
      }
      c.innerHTML = front(t);
    };
  }
  return {data: D, stage, picture, sceneAt};
})();
