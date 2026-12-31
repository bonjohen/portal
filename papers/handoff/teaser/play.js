// Plays a paper as a set of talking slides. Everything on the stage is worked out from one number, the time:
// frame(t) gives the same picture for the same t, whether it plays, is dragged to, or is recorded.
//
// PLAY comes from play-data.js (made by tools/build_play.py): size, duration, audio, scenes, words, mouth, avatar.
// A scene has a start and end, a kind (one of KINDS below), its numbers, and cues: a name and the second it happens.
'use strict';
const Play = (() => {
  const D = window.PLAY, W = D.size[0], H = D.size[1];
  // Upright: the picture is above the avatar. Wide: beside him. CX is the middle of the picture area, 1080 wide in both.
  const WIDE = W > H, CX = 540, AX = WIDE ? 330 : 480, PIC = WIDE ? 'translate(810 -165)' : 'translate(0 0)', CAP = WIDE ? [1350, 1004] : [W / 2, 1190];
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
  // About how wide serif text is, in ems: enough to keep a big figure inside the picture area
  const wide = s => [...String(s)].reduce((a, c) => a + (/[MW%−½]/.test(c) ? .95 : /[A-Z+×]/.test(c) ? .74 : /[0-9]/.test(c) ? .57 : /[ .,:]/.test(c) ? .27 : .53), 0);
  // The same for the plain type, one word at a time
  const across = word => [...word].reduce((a, c) => a + (/[mw]/.test(c) ? .84 : /[A-Z]/.test(c) ? .68 : /[iljI.,'/\u2019 ]/.test(c) ? .29 : /[tfr]/.test(c) ? .38 : .58), 0);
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
      a += group(on('sum'), text(CX, 910, 210, pct(s.share + s.managing), {serif: 1}) + text(CX, 990, 44, 'of my week, for every agent'), 30 * (1 - on('sum')));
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
      const on = cuesOf(s, t), n = s.agents, cx = CX, cy = 900, left = Math.round(n * (1 - s.drop)), lost = on('lost', 1.2);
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
      const past = s.past ? group(on('past') * (1 - on('now', .4)), text(CX, 640, 330, s.past.figure, {serif: 1}) + s.past.lines.map((l, i) => text(CX, 760 + i * 60, 46, l)).join('')
        + text(CX, 960, 34, s.past.note, {fill: C.muted})) : '';
      return past + group(1 - end, talk) + group(end, s.finish ? s.finish.map((l, i) => text(CX, 640 + i * 128, 116, l, {serif: 1})).join('')
        : text(CX, 740, 420, '1', {serif: 1}) + text(CX, 850, 56, 'agent at a time'));
    },

    // Questions to ask before starting, each with what to do if the answer is no. "lead" shows until the first one.
    ask(s, t) {
      const on = cuesOf(s, t);
      return group(1 - on('ask1', .3), s.lead.map((l, i) => text(CX, 640 + i * 128, 116, l, {serif: 1})).join(''))
        + s.asks.map((a, i) => { const y = 400 + i * 360; return group(on(`ask${i + 1}`), a.question.map((l, j) => text(90, y + j * 84, 76, l, {anchor: 'start', serif: 1})).join(''))
          + group(on(`no${i + 1}`), rect(90, y + 124, 900, 96, C.signal) + text(125, y + 187, 46, a.no, {anchor: 'start'})); }).join('');
    },

    // A goal on one page, filled in part by part. Each row is the part's name and what this goal says there.
    card(s, t) {
      const on = cuesOf(s, t);
      return group(on('card'), rect(90, 310, 900, 180 + 114 * s.rows.length, C.raised, `stroke="${C.ink}" stroke-width="5"`) + text(140, 410, 76, s.card, {anchor: 'start', serif: 1})
        + s.rows.map(([part, line], i) => { const y = 484 + i * 114, k = on(`line${i + 1}`, .4); return rect(140, y - 4, 50, 50, 'none', `stroke="${C.ink}" stroke-width="5"`)
          + text(225, y - 1, 37, part, {anchor: 'start', fill: C.muted}) + group(k, rect(150, y + 6, 30, 30, C.signal) + text(225, y + 48, Math.min(46, 1500 / line.length), line, {anchor: 'start'})); }).join(''));
    },

    // An agent that can't pass a check shrinks the check. The rule puts it back, and the goal keeps the rule.
    cheat(s, t) {
      const on = cuesOf(s, t), gone = on('change') * (1 - on('rule')), found = s.found;
      let a = text(90, 380, 40, s.what, {anchor: 'start', fill: C.muted});
      for (let i = 0; i < 10; i++) a += i < found ? slot(90 + i * 91, 410, 81) + group(ease((t - s.start - .4 - i * .12) / .2), rect(90 + i * 91, 410, 81, 81, C.ink)) : group(1 - gone, slot(90 + i * 91, 410, 81));
      const score = (n, k, says, fill) => group(k, text(CX, 740, 200, `${found} of ${n}`, {serif: 1, fill}) + text(CX, 830, 50, says, {fill}));
      a += score(10, 1 - gone, 'not finished', C.ink) + score(found, gone, '\u201cfinished\u201d', '#B23C0E');
      a += group(on('rule'), rect(90, 900, 900, 110, C.signal) + text(CX, 972, 52, s.rule));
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

    // One big figure at a time, each with a line or two under it.
    big(s, t) {
      const on = cuesOf(s, t);
      return s.items.map((it, i) => { const last = i === s.items.length - 1, k = on(`i${i + 1}`) * (last ? 1 : 1 - on(`i${i + 2}`, .3));
        return group(k, text(CX, 640, Math.min(330, 1500 / it.figure.length, 900 / wide(it.figure)), it.figure, {serif: 1, fill: it.hot ? '#B23C0E' : C.ink}) + it.lines.map((l, j) => text(CX, 760 + j * 62, Math.min(48, 1700 / l.length), l)).join('')
          + (it.note ? text(CX, 990, 34, it.note, {fill: C.muted}) : ''), 20 * (1 - on(`i${i + 1}`))); }).join('');
    },

    // Bars that arrive one at a time. rows: [label, value], and a third item, 1, for a bar to notice.
    bars(s, t) {
      const on = cuesOf(s, t), n = s.rows.length, step = Math.min(170, 620 / n), top = Math.max(...s.rows.map(x => x[1]), s.max || 0);
      return text(90, 350, 40, s.head, {anchor: 'start', fill: C.muted}) + s.rows.map(([label, v, hot], i) => {
        const y = 440 + i * step, k = on(`b${i + 1}`, .3), grow = on(`b${i + 1}`, .8);
        return group(k, text(90, y, 46, label, {anchor: 'start'}) + text(990, y + 6, 78, `${s.before || ''}${v}${s.unit ?? '%'}`, {anchor: 'end', serif: 1, fill: hot ? '#B23C0E' : C.ink})
          + rect(90, y + 24, 900, 34, 'none', `stroke="${C.rule}" stroke-width="3"`) + rect(90, y + 24, 900 * v / top * grow, 34, hot ? C.signal : C.ink)); }).join('')
        + (s.note ? text(990, 1055, 32, s.note, {anchor: 'end', fill: C.muted}) : '');
    },

    // A hundred steps in a row. marks: [step, chance that nothing has gone wrong]. At "fail" one step goes wrong, and so does all that follows.
    steps(s, t) {
      const on = cuesOf(s, t), bad = s.cues.fail === undefined ? 0 : on('fail', .3);
      let o = '', from = 0;
      s.marks.forEach(([to], m) => {
        for (let i = from; i < to; i++) {
          const x = 90 + (i % 10) * 57, y = 330 + Math.floor(i / 10) * 70, k = ease((t - s.cues[`m${m + 1}`] - (i - from) / (to - from) * .9) / .15), after = bad * ease((t - (s.cues.fail || 0) - (i - s.bad) * .02) / .2);
          o += slot(x, y, 48) + group(k, rect(x, y, 48, 48, C.ink)) + (i >= s.bad - 1 ? group(after, rect(x, y, 48, 48, i === s.bad - 1 ? C.signal : C.manage)) : '');
        }
        from = to;
        const last = m === s.marks.length - 1, k = on(`m${m + 1}`) * (last ? 1 : 1 - on(`m${m + 2}`, .3));
        o += group(k, text(990, 560, 150, `${s.marks[m][1]}%`, {anchor: 'end', serif: 1, fill: last ? '#B23C0E' : C.ink}) + text(990, 630, 40, `after ${to} steps`, {anchor: 'end'}));
      });
      return o;
    },

    // The same hundred steps with a check after every ten. One stretch fails its check and is done again.
    checks(s, t) {
      const on = cuesOf(s, t), row = s.fail - 1, pace = (s.cues.fail - s.cues.go) / (row + 1);
      let o = '';
      for (let r = 0; r < 10; r++) {
        const y = 330 + r * 70, at = r <= row ? s.cues.go + r * pace : s.cues.rest + (r - row - 1) * .35, ok = r === row ? on('redo', .3) * ease((t - s.cues.redo - .7) / .2) : ease((t - at - .4) / .2);
        for (let i = 0; i < 10; i++) {
          const x = 90 + i * 57, k = ease((t - at - i * .03) / .15), wrong = r === row ? on('fail', .3) * (1 - ease((t - s.cues.redo - i * .06) / .15)) : 0;
          o += slot(x, y, 48) + group(k, rect(x, y, 48, 48, C.ink)) + group(wrong, rect(x, y, 48, 48, C.signal));
        }
        o += group(ok, `<path d="M672 ${y + 25}l14 15 26-32" fill="none" stroke="${C.ink}" stroke-width="8"/>`);
        if (r === row) o += group(on('fail', .3) * (1 - on('redo', .3)), `<path d="M675 ${y + 9}l30 30m0-30l-30 30" stroke="${C.signal}" stroke-width="8"/>`);
      }
      return o + group(on('total'), text(990, 700, 140, s.total, {anchor: 'end', serif: 1}) + s.says.map((l, i) => text(990, 764 + i * 48, 38, l, {anchor: 'end'})).join(''));
    },

    // Where the minutes go. rows: a label, parts as [minutes, "run" | "recall" | "me"], and how many agents that allows.
    share(s, t) {
      const on = cuesOf(s, t), most = Math.max(...s.rows.map(x => x.parts.reduce((a, p) => a + p[0], 0))), INK = {run: C.ink, recall: C.manage, me: C.signal}, step = Math.min(240, 700 / s.rows.length);
      return s.rows.map((row, i) => {
        const y = 370 + i * step, k = on(`r${i + 1}`, .3), grow = on(`r${i + 1}`, 1);
        let x = 90, o = text(90, y, 42, row.label, {anchor: 'start'});
        for (const [m, kind] of row.parts) {
          const w = 640 * m / most * grow, says = `${{run: 'it runs', recall: 'I remember', me: 'me'}[kind]} ${m}`;
          o += rect(x, y + 28, w, 84, INK[kind]) + (w > says.length * 17 + 12 ? text(x + w / 2, y + 82, 32, says, {fill: kind === 'me' ? C.ink : C.paper}) : '');
          x += w;
        }
        return group(k, o) + group(ease((t - s.cues[`r${i + 1}`] - .9) / .4), text(990, y + 96, 130, row.agents, {anchor: 'end', serif: 1, fill: row.hot ? '#B23C0E' : C.ink}) + text(990, y + 142, 36, 'agents', {anchor: 'end'}));
      }).join('');
    },

    // Everything the agent wrote, scrolling by. With "rows" it becomes a short note at the cue "card".
    wall(s, t) {
      const up = ((t - s.start) * 46) % 104, gone = s.rows ? cuesOf(s, t)('card', .4) : 0;
      let o = '';
      for (let i = 0; i < 16; i++) {
        const n = i + Math.floor((t - s.start) * 46 / 104) * 2, y = 330 + i * 52 - up, w = 560 + ((n * 7919) % 340), show = ease((y - 300) / 50) * ease((1062 - y) / 50);
        o += group(show, rect(90, y, n % 6 === 5 ? w * .45 : w, 24, C.rule));
      }
      return group(1 - gone, o) + (s.rows ? KINDS.card(s, t) : '');
    },

    // The same correction again and again, then written once where every agent reads it.
    repeat(s, t) {
      const on = cuesOf(s, t), said = Object.keys(s.cues).filter(k => /^s\d+$/.test(k)).length, w = 90 + s.says.length * 25, rule = s.cues.rule === undefined ? 0 : on('rule', .4);
      const talk = Array.from({length: said}, (_, i) => { const y = 350 + i * 170; return group(on(`s${i + 1}`, .3), text(90, y + 66, 40, `agent ${i + 1}`, {anchor: 'start', fill: C.muted}) + rect(990 - w, y, w, 104, C.signal) + text(990 - w / 2, y + 67, 46, s.says)); }).join('');
      if (!rule) return talk;
      const n = s.agents, one = 900 / n;
      let who = '';
      for (let i = 0; i < n; i++) {
        const k = ease((t - s.cues.read - i * .18) / .3), x = 90 + one * (i + .5);
        who += group(k, `<path d="M${x} 640V${640 + 130 * k}" stroke="${C.ink}" stroke-width="5"/>` + rect(x - one / 2 + 10, 770, one - 20, 100, C.ink) + text(x, 832, 36, `agent ${i + 1}`, {fill: C.paper}));
      }
      return group(1 - rule, talk) + group(rule, rect(90, 400, 900, 240, C.raised, `stroke="${C.ink}" stroke-width="5"`) + text(140, 470, 36, s.where, {anchor: 'start', fill: C.muted}) + text(140, 565, Math.min(70, 1650 / s.says.length), s.says, {anchor: 'start', serif: 1}) + who);
    },

    // What is said on this slide, word by word, over the real sound wave. At the cue "times", each word gets its time.
    file(s, t) {
      const on = cuesOf(s, t), said = D.words.filter(w => w[3] === s.id), size = 42;
      let x = 130, y = 430, o = rect(90, 310, 900, 580, C.raised, `stroke="${C.ink}" stroke-width="5"`) + text(130, 372, 32, s.name, {anchor: 'start', fill: C.muted});
      for (const [word, a, b] of said) {
        const w = Math.max(56, across(word) * size) + 14;
        if (x + w > 975) { x = 130; y += 82; }
        o += group(t >= a ? 1 : .35, text(x, y, size, word, {anchor: 'start', fill: t >= a && t < b ? '#B23C0E' : C.ink})) + group(on('times') * (t >= a ? 1 : 0), text(x, y + 26, 21, a.toFixed(2), {anchor: 'start', fill: C.muted}));
        x += w;
      }
      const from = Math.floor(s.start * 50), n = Math.floor((s.end - s.start) * 50), at = (t - s.start) / (s.end - s.start);
      let past = '', next = '';
      for (let i = 0; i < n; i += 2) { const h = 3 + (D.wave[from + i] || 0) * .72, d = `M${(90 + 900 * i / n).toFixed(1)} ${(980 - h).toFixed(1)}v${(2 * h).toFixed(1)}`; if (i / n < at) past += d; else next += d; }
      return o + `<path d="${next || 'M0 0'}" stroke="${C.rule}" stroke-width="2.4"/><path d="${past || 'M0 0'}" stroke="${C.signal}" stroke-width="2.4"/>`;
    },

    // The nine mouth shapes, with the one in use lit. At the cue "word" it slows one word down: its real shapes, one at a time.
    mouths(s, t) {
      const on = cuesOf(s, t), now = (D.mouth[findLast(D.mouth, t, m => m[0])] || [0, 'X'])[1], NAMES = {X: 'resting', A: 'M, B, P', B: 'EE, S, T', C: 'EH', D: 'AH', E: 'ER', F: 'OO', G: 'F, V', H: 'L'};
      const tiles = Object.keys(NAMES).map((k, i) => { const x = 90 + (i % 3) * 306, y = 320 + Math.floor(i / 3) * 246, lit = k === now;
        return rect(x, y, 288, 228, lit ? C.signal : C.raised, `stroke="${C.ink}" stroke-width="${lit ? 6 : 3}"`) + `<g transform="translate(${x + 144} ${y + 84})">${lips(78, SHAPE[k], 'm' + k)}</g>` + text(x + 144, y + 200, 32, NAMES[k]); }).join('');
      const word = D.words.find(w => w[1] >= s.cues.word - .01), inside = D.mouth.filter((m, i) => m[0] < word[2] && (D.mouth[i + 1] || [1e9])[0] > word[1] + .02 && m[1] !== 'X');
      const open = inside.reduce((b, m, i) => SHAPE[m[1]][1] > SHAPE[inside[b][1]][1] ? i : b, 0), stops = [[s.cues.word, 0], [s.cues.shut, 0], [s.cues.open, open], [s.cues.end, inside.length - 1]];
      let at = 0;
      for (const [c, i] of stops) at = mix(at, i, ease((t - c) / .5));
      const lo = SHAPE[inside[Math.floor(at)][1]], hi = SHAPE[inside[Math.ceil(at)][1]], sh = lo.map((v, i) => mix(v, hi[i], at % 1)), step = 900 / inside.length;
      const slow = text(CX, 430, 150, s.slow, {serif: 1}) + `<g transform="translate(${CX} 590)">${lips(210, sh, 'big')}</g>`
        + inside.map((m, i) => { const x = 90 + step * i + 8, lit = Math.round(at) === i; return rect(x, 860, step - 16, 150, lit ? C.signal : C.raised, `stroke="${C.ink}" stroke-width="${lit ? 6 : 3}"`) + `<g transform="translate(${x + step / 2 - 8} 920)">${lips(Math.min(60, step * .3), SHAPE[m[1]], 'w' + i)}</g>`; }).join('');
      return group(1 - on('word', .3), tiles) + group(on('word', .3), slow);
    },

    // The timing file, scrolling by. At the cue "script" it becomes the script itself, with its /commands where they were typed.
    timing(s, t) {
      const on = cuesOf(s, t), step = 88, said = D.words.filter(w => w[3] === s.id), i = Math.max(0, findLast(said, t, w => w[1])), at = i ? mix(i - 1, i, ease((t - said[i][1]) / .18)) : 0;
      const list = rect(90, 606, 900, 80, 'none', `stroke="${C.signal}" stroke-width="5"`) + said.map(([word, when], j) => { const y = 660 + (j - at) * step;
        return group(ease((y - 330) / 60) * ease((980 - y) / 60), text(130, y, 52, word, {anchor: 'start'}) + text(950, y, 44, `${when.toFixed(2)} s`, {anchor: 'end', fill: C.muted})); }).join('');
      const size = 58, tokens = said.filter(w => w[1] >= s.cues.from - .01).flatMap(w => [...D.commands.filter(c => Math.abs(c[0] - w[1]) < .005).map(c => [`/${c[1]}${c[2] ? ' ' + c[2] : ''}`, c[0], 1]), [w[0], w[1], 0]]);
      let x = 135, y = 440, page = '', up = 0;      // up: how far the page has scrolled, a line at a time once five are showing
      for (const [word, when, command] of tokens) {
        const w = across(word) * size + (command ? 34 : 0);
        if (x + w > 960) { x = 135; y += 98; if (y > 900) up += 98 * ease((t - when + .25) / .3); }
        const done = command ? ease((t - when) / .15) : 0;
        page += command ? rect(x, y - 54, w, 74, done ? C.ink : C.paper, `stroke="${C.ink}" stroke-width="4"`) + text(x + w / 2, y, size * .92, word, {fill: done ? C.paper : '#B23C0E'}) : text(x, y, size, word, {anchor: 'start'});
        x += w + 18;
      }
      return group(1 - on('script', .3), list) + group(on('script', .3), rect(90, 310, 900, 640, C.raised, `stroke="${C.ink}" stroke-width="5"`) + text(135, 362, 32, 'the script', {anchor: 'start', fill: C.muted})
        + `<clipPath id="page"><path d="M93 380H987V947H93Z"/></clipPath><g clip-path="url(#page)"><g transform="translate(0 ${-up.toFixed(1)})">${page}</g></g>`);
    },

    // The commands a script can use, each lit when it runs
    commands(s, t) {
      const step = 730 / s.rows.length, last = D.commands.filter(c => c[3] === s.id && t >= c[0]).pop();
      return s.rows.map(([command, what], i) => {
        const y = 362 + i * step, lit = last && command === `/${last[1]}${last[2] ? ' ' + last[2] : ''}` && t < last[0] + 1.8;
        return group(ease((t - s.start - .15 - i * .07) / .25), (lit ? rect(80, y - 54, 920, step - 6, C.signal) : '') + text(100, y, 54, command, {anchor: 'start', serif: 1}) + text(980, y, 42, what, {anchor: 'end', fill: lit ? C.ink : C.muted})); }).join('');
    },

    // Every frame of this video as a small box, counted up to the cue "all"
    frames(s, t) {
      const on = cuesOf(s, t), total = Math.round(D.duration * 30), n = Math.round(total * ease((t - s.start - .3) / (s.cues.all - s.start - .3)));
      let d = '', rest = '';
      for (let i = 0; i < total; i++) { const box = `M${(90 + (i % 71) * 12.7).toFixed(1)} ${320 + Math.floor(i / 71) * 13}h9.7v10h-9.7z`; if (i < n) d += box; else rest += box; }
      return `<path d="${rest || 'M0 0'}" fill="${C.rule}"/><path d="${d || 'M0 0'}" fill="${C.ink}"/>` + text(CX, 1000, 150, n.toLocaleString('en-US'), {serif: 1}) + text(CX, 1055, 38, 'pictures, 30 for every second');
    },

    close(s, t) {
      const on = cuesOf(s, t);
      // the longest line sets the size, so it always fits
      const block = ls => { const size = Math.min(116, 1750 / Math.max(...ls.map(l => l.length))); return ls.map((l, i) => text(CX, 520 + i * 128, size, l, {serif: 1})).join(''); };
      const lines = block(s.question), first = s.first ? group(ease((t - s.start - .3) / .5) * (1 - on('ask', .3)), block(s.first)) : '';
      return first + group(on('ask'), lines, 24 * (1 - on('ask'))) + (s.link ? group(ease((t - s.cues.ask - .8) / .5), rect(140, 900, 800, 100, C.signal) + text(CX, 966, 44, s.link)) : '');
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
    const x = AX - (head - x0) * k, y = H - h + 4 - hop, lean = Math.sin(t * 1.7) * .5 + Math.sin(t * .73) * .4;
    return {x, y, w, h, k, x0, y0, move: `rotate(${lean.toFixed(3)} ${AX} ${H})`};
  };
  // A mouth around 0 0, hw wide to each side. id names its clip, so every mouth in one picture needs its own
  function lips(hw, [wd, op, teeth], id, light) {
    const k = hw / 27, w = hw * wd, d = op * 1.25 * k, th = 3.4 * k * teeth, y = -3 * k;
    if (light) return op <= .8 ? `<path d="M${-hw * .8} 0Q0 ${11 * k} ${hw * .8} 0" fill="none" stroke="${light}" stroke-width="${6 * k}" stroke-linecap="round"/>`     // a mouth on a screen
      : `<path d="M${-w * .85} 0Q0 ${3 * k} ${w * .85} 0C${w * .7} ${d * 1.3 + 4 * k} ${-w * .7} ${d * 1.3 + 4 * k} ${-w * .85} 0Z" fill="${light}" stroke="${light}" stroke-width="${4 * k}" stroke-linejoin="round"/>`;
    if (op <= .8) return `<path d="M${-hw * .8} 0Q0 ${4 * k} ${hw * .8} 0" fill="none" stroke="#1a0c08" stroke-width="${2.6 * k}" stroke-linecap="round"/>`;
    const lip = `M${-w} ${-2.5 * k}Q0 ${1.5 * k} ${w} ${-2.5 * k}C${w * .8} ${d * 1.05} ${-w * .8} ${d * 1.05} ${-w} ${-2.5 * k}Z`;
    return `<clipPath id="${id}"><path d="${lip}"/></clipPath><path d="${lip}" fill="#3a0f10"/><g clip-path="url(#${id})"><ellipse cy="${d * 1.02}" rx="${w * .55}" ry="${d * .4}" fill="#d2605a"/>`
      + (teeth > .2 ? `<path d="M${-w} ${y}Q0 ${1.5 * k} ${w} ${y}V${y + th + 1}Q0 ${1.5 * k + th} ${-w} ${y + th + 1}Z" fill="#fff"/>` : '') + `</g><path d="${lip}" fill="none" stroke="#1a0c08" stroke-width="${2.6 * k}" stroke-linejoin="round"/>`;
  }
  function face(name, t) {
    const A = D.avatar[name], [[lx, ly], [mx, my], [rx, ry]] = A.mouth, [wd, op, teeth] = mouthAt(t);
    let o = '';
    if (op > .8 || A.light) {
      const hw = Math.hypot(rx - lx, ry - ly) / 2, turn = Math.atan2(ry - ly, rx - lx) * 180 / Math.PI;
      o += `<g transform="translate(${(lx + rx) / 2} ${(ly + ry) / 2 + 2 * hw / 27}) rotate(${turn.toFixed(2)})">${lips(hw, [wd, op, teeth], 'lip', A.light)}</g>`;
    } else {
      o += `<path d="M${lx} ${ly}Q${2 * mx - (lx + rx) / 2} ${2 * my - (ly + ry) / 2} ${rx} ${ry}" fill="none" stroke="#1a0c08" stroke-width="2.4" stroke-linecap="round"/>`;
    }
    const blink = [1.9, 5.2, 9.1, 12, 16.4].some(v => Math.abs((t % 17.3) - v) < .08);
    if (blink && A.light) for (const [x, y, a, b] of A.eyes) o += `<rect x="${x - a - 3}" y="${y - b - 3}" width="${2 * a + 6}" height="${2 * b + 6}" fill="#212121"/><path d="M${x - a} ${y}h${2 * a}" stroke="${A.light}" stroke-width="6" stroke-linecap="round"/>`;
    else if (blink) for (const [x, y, a, b] of A.eyes) o += `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${A.skin || '#f9aa78'}"/><path d="M${x - a * .95} ${y + 1}Q${x} ${y + b * .9} ${x + a * .95} ${y + 1}" fill="none" stroke="#1a0c08" stroke-width="2.2" stroke-linecap="round"/>`;
    return o;
  }

  // ---- captions: short groups of words, the one being said in color
  const GROUPS = [];
  D.words.forEach((w, i) => {
    const g = GROUPS[GROUPS.length - 1], before = i && D.words[i - 1];
    if (!g || g.scene !== w[3] || /[.?!,][")]*$|\)$/.test(before[0]) || w[0][0] === '(' || g.words.map(x => x[0]).join(' ').length + w[0].length > 25) GROUPS.push({scene: w[3], start: w[1], words: [w]});
    else g.words.push(w);
  });
  // ---- commands typed in the script: /screen blue runs on the word after it. How far along one is: 0, up to 1, and back to 0.
  const running = (name, t, hold, inn = .12, out = .4) => D.commands.filter(c => c[1] === name && t >= c[0] && t < c[0] + hold + out)
    .map(c => [Math.min(ease((t - c[0]) / inn), 1 - ease((t - c[0] - hold) / out)), c[2], t - c[0]]).pop() || [0, '', 0];
  const COLORS = {orange: '#E0531F', blue: '#4E8FD0', green: '#4F9D69', yellow: '#E8B83A'};
  const flash = t => { const [k, color] = running('screen', t, 1.4); return [COLORS[color], k]; };
  const drained = t => running('gray', t, 2, .5)[0];
  function moved(t) {       // what shake, zoom, tilt and spin do to the whole picture
    const [shake, , since] = running('shake', t, .5, .05, .3), [zoom] = running('zoom', t, 1.4, .4), [tilt] = running('tilt', t, 1.2, .3), spin = running('spin', t, .9, .01, .01)[2];
    const x = Math.sin(since * 55) * 26 * shake, y = Math.sin(since * 41) * 14 * shake, turn = tilt * -7 + (spin ? 360 * ease(spin / .9) : 0), size = 1 + zoom * .45;
    return shake || zoom || tilt || spin ? `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${turn.toFixed(2)} ${W / 2} ${H / 2}) translate(${AX} ${H - 480}) scale(${size.toFixed(4)}) translate(${-AX} ${480 - H})` : '';
  }
  function confetti(t) {
    const [k, , since] = running('confetti', t, 2.2, .05, .5);
    if (!k) return '';
    const rnd = (i, n) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
    let o = '';
    for (let i = 0; i < 110; i++) {
      const x = rnd(i, 1) * W + Math.sin(since * 3 + i) * 34, y = -60 - rnd(i, 2) * 700 + since * (620 + rnd(i, 3) * 420), turn = since * (120 + rnd(i, 4) * 300);
      o += `<rect x="-13" y="-8" width="26" height="16" fill="${Object.values(COLORS)[i % 4]}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)})"/>`;
    }
    return group(k, o);
  }
  // /whack chip: he pops up a second early, so the mallet lands on the word. a is seconds from the hit.
  const whack = t => D.commands.filter(c => c[1] === 'whack' && t >= c[0] - 1.1 && t < c[0] + 1.5).map(c => [c[2], t - c[0]]).pop();
  const CAST_X = WIDE ? 760 : 850, CAST_H = 330;
  function struck(who, a) {     // where the head is, and how squashed
    const tall = CAST_H, up = ease((a + 1.1) / .3) * (1 - ease((a - 1.1) / .3));
    const bounce = a < 0 ? 0 : Math.exp(-a * 5) * Math.cos(a * 22), sy = 1 - .5 * bounce, sx = 1 + .28 * bounce;
    return {move: `translate(${CAST_X} ${(H + 6 + (1 - up) * (tall + 40)).toFixed(1)}) rotate(${(a < 0 ? 0 : Math.exp(-a * 3) * Math.sin(a * 16) * 9).toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})`};
  }
  function mallet(a) {
    const show = ease((a + .85) / .2) * (1 - ease((a - .45) / .25)), top = H - CAST_H + 14 + (a > 0 ? CAST_H * .5 * Math.exp(-a * 5) * Math.max(0, Math.cos(a * 22)) : 0);
    const turn = a < -.16 ? 78 + 8 * ease((a + .6) / .4) : a < 0 ? 86 * (1 - Math.pow((a + .16) / .16, 2)) : 34 * ease((a - .1) / .35);
    let o = `<g opacity="${show.toFixed(3)}" transform="translate(${CAST_X + 205} ${top - 52}) rotate(${turn.toFixed(2)})"><rect x="-215" y="-13" width="235" height="26" rx="12" fill="#B9834A" stroke="${C.ink}" stroke-width="6"/><rect x="-262" y="-98" width="116" height="152" rx="26" fill="${C.signal}" stroke="${C.ink}" stroke-width="7"/><path d="M-262 -66h116M-262 22h116" stroke="${C.ink}" stroke-width="6"/></g>`;
    if (a >= 0 && a < 1) for (let i = 0; i < 7; i++) {
      const way = Math.PI * (1.08 + i * .14), far = 90 + 190 * ease(a / .5), x = CAST_X + Math.cos(way) * far, y = H - CAST_H + 60 + Math.sin(way) * far;
      o += `<path d="M0-24L7-7L24 0L7 7L0 24L-7 7L-24 0L-7-7Z" fill="#E8B83A" stroke="${C.ink}" stroke-width="4" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a * 200 + i * 30).toFixed(1)})" opacity="${(1 - ease((a - .5) / .5)).toFixed(3)}"/>`;
    }
    return o;
  }
  function caption(t) {
    const g = GROUPS[findLast(GROUPS, t + .05, x => x.start)];
    if (!g || t > g.words[g.words.length - 1][2] + 1.2) return '';
    return `<text x="${CAP[0]}" y="${CAP[1]}" font-size="66" text-anchor="middle" ${SANS} fill="${C.ink}">` + g.words.map((w, i) => {
      const said = t >= w[1] - .02 && (i === g.words.length - 1 || t < g.words[i + 1][1] - .02);
      return `<tspan${said ? ` fill="${flash(t)[1] > .5 ? '#FFFFFF' : '#B23C0E'}"` : ''}>${esc(w[0])}</tspan>`;
    }).join(' ') + '</text>';
  }

  const sceneAt = t => D.scenes[Math.max(0, findLast(D.scenes, t, s => s.start))];
  const titleLines = s => {     // the wide stage has a narrow column for the title, so a long one takes two lines
    if (!WIDE || s.length < 20) return [s];
    const w = s.split(' '), at = w.map((_, i) => Math.abs(w.slice(0, i).join(' ').length - s.length / 2)), i = at.indexOf(Math.min(...at));
    return [w.slice(0, i).join(' '), w.slice(i).join(' ')];
  };
  function back(t) {
    const s = sceneAt(t), title = ease((t - s.start) / .4);
    const [color, k] = flash(t);
    return rect(0, 0, W, H, C.paper) + (k ? group(k, rect(0, 0, W, H, color)) : '')
      + `<g transform="translate(72 70) scale(1.7)" fill="none"><path d="M6 19H18M30 19H42" stroke="${C.ink}" stroke-width="2"/><path d="M18 18V22A6 6 0 0 0 30 22V2" stroke="${C.signal}" stroke-width="4.5"/></g>`
      + text(172, 114, 40, 'John Boen', {anchor: 'start', serif: 1})
      + group(title, titleLines(s.title).map((l, i) => text(82, 240 + i * 80, 76, l, {anchor: 'start', serif: 1})).join(''), 14 * (1 - title))
      + `<g transform="${PIC}">${KINDS[s.kind](s, t)}</g>`;
  }
  const front = (t, name = poseAt(t)[1], p = place(name, t)) => `<g transform="${p.move}"><g transform="translate(${p.x} ${p.y}) scale(${p.k}) translate(${-p.x0} ${-p.y0})">${face(name, t)}</g></g>`
    + rect(0, H - 14, W, 14, C.rule) + rect(0, H - 14, W * t / D.duration, 14, C.signal) + caption(t) + confetti(t);
  const image = (name, t, src) => { const p = place(name, t); return `<image href="${src}" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" transform="${p.move}"/>`; };

  // One whole picture as text, for the slide list
  const picture = t => back(t) + image(poseAt(t)[1], t, D.avatar[poseAt(t)[1]].src) + front(t);

  // The stage keeps its pictures of the avatar loaded and only moves them
  function stage(svg) {
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = '<g></g><g></g><g></g><g></g>';
    svg.style.background = C.paper;
    const [a, b, c, d] = svg.children;
    d.innerHTML = '<g>' + Object.entries(D.cast || {}).flatMap(([who, x]) => ['before', 'after'].map(f => `<image data-who="${who}-${f}" href="${x[f]}" x="${-x.w * CAST_H / x.h / 2}" y="${-CAST_H}" width="${x.w * CAST_H / x.h}" height="${CAST_H}"/>`)).join('') + '</g><g></g>';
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
      const hit = whack(t), face = hit && `${hit[0]}-${hit[1] < 0 ? 'before' : 'after'}`;
      for (const im of d.children[0].children) { im.style.display = im.dataset.who === face ? '' : 'none'; if (im.dataset.who === face) im.setAttribute('transform', struck(...hit).move); }
      d.children[1].innerHTML = hit ? mallet(hit[1]) : '';
      const move = moved(t);
      for (const g of [a, b, c, d]) if (move) g.setAttribute('transform', move); else g.removeAttribute('transform');
      const gone = drained(t);
      svg.style.filter = gone ? `grayscale(${gone.toFixed(3)})` : '';
    };
  }
  // flow.js, loaded next, adds its kinds with the same tools
  return {data: D, stage, picture, sceneAt, kinds: KINDS, C, clamp, ease, mix, text, group, rect, cuesOf};
})();
