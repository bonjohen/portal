// Model Analysis page. Renders everything from JSON files in ./data/.
// Data contract: https://github.com/bonjohen/portal/blob/main/docs/model-analysis/data-contract.md
(() => {
  const DATA = new URL('data/', document.currentScript.src).href;
  const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const IMPORTANT_MIN = 6, IMPORTANT_MAX = 5;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmtDate = iso => { const [y,m,d] = iso.split('-').map(Number); return `${MON[m-1]} ${d}, ${y}`; };
  const days = (a, b) => (Date.parse(a) - Date.parse(b)) / 864e5;
  const load = name => fetch(DATA + name, {cache: 'no-cache'}).then(r => { if (!r.ok) throw new Error(name + ': ' + r.status); return r.json(); });
  const el = id => document.getElementById(id);
  const fail = (id, err) => { const n = el(id); if (n) n.innerHTML = `<p class="ma-error">Could not load data (${esc(err.message)}).</p>`; };

  // Articles whose only topics are muted are hidden everywhere.
  function visible(articles, topics) {
    const follow = Object.fromEntries(topics.map(t => [t.id, t.follow]));
    return articles.filter(a => !a.topics.length || a.topics.some(t => follow[t] !== 'muted'));
  }

  // Window ends at the newest article date, so a stale data file still shows its latest stories.
  function inWindow(articles, windowDays) {
    if (!articles.length) return [];
    const end = articles.map(a => a.date).sort().at(-1);
    return articles.filter(a => days(end, a.date) <= windowDays);
  }

  // Lead paragraph clear; following sentences step grayer and wider.
  function teaser(a) {
    const rest = a.paragraphs.slice(1).join(' ').split(/(?<=[.!?])\s+/).slice(0, 6);
    const spans = rest.map((s, i) => {
      const k = (i + 1) / (rest.length + 1);
      const gray = Math.round(232 - k * 130);
      return `<span style="color:rgb(${gray},${gray},${gray + 13});letter-spacing:${(0.02 + k * 0.23).toFixed(2)}em">${esc(s)} </span>`;
    }).join('');
    const href = `article.html?id=${encodeURIComponent(a.id)}`;
    return `<article class="ma-teaser">
      <h3><a href="${href}">${esc(a.title)}</a></h3>
      <p class="ma-meta">${fmtDate(a.date)} · ${a.sources.length} sources · <span class="ma-score">importance ${a.score}/10</span></p>
      <p class="ma-why">${esc(a.score_reason)}</p>
      <p class="ma-lead">${esc(a.paragraphs[0])}</p>
      ${spans ? `<p class="ma-fade" aria-hidden="true">${spans}</p>` : ''}
      <a class="ma-more" href="${href}">Read more →</a>
    </article>`;
  }

  function renderNews(ad, td) {
    const arts = visible(ad.articles, td.topics);
    const win = inWindow(arts, ad.window_days || 10);
    const top = win.filter(a => a.score >= IMPORTANT_MIN)
      .sort((x, y) => y.score - x.score || y.date.localeCompare(x.date)).slice(0, IMPORTANT_MAX);
    el('important').innerHTML = top.length ? top.map(teaser).join('') : '<p class="ma-note">Nothing important in the window yet.</p>';

    const followed = td.topics.filter(t => t.follow === 'all');
    const names = Object.fromEntries(td.topics.map(t => [t.id, t.name]));
    el('topic-chips').innerHTML = td.topics.map(t =>
      `<span class="ma-chip${t.follow === 'muted' ? ' muted' : ''}" title="${esc(t.follow)}">${esc(t.name)}${t.follow === 'all' ? ' ★' : ''}</span>`).join('');
    const fids = new Set(followed.map(t => t.id));
    const items = arts.filter(a => a.topics.some(t => fids.has(t))).sort((x, y) => y.date.localeCompare(x.date));
    el('followed').innerHTML = items.length ? `<ul class="ma-list">${items.map(a =>
      `<li><span class="d">${fmtDate(a.date)}</span><span><a href="article.html?id=${encodeURIComponent(a.id)}">${esc(a.title)}</a>
       <span class="ma-meta"> · ${a.topics.filter(t => fids.has(t)).map(t => esc(names[t] || t)).join(', ')}</span></span></li>`).join('')}</ul>`
      : '<p class="ma-note">No stories on followed topics yet.</p>';
    if (ad.sample || td.sample) el('banner').hidden = false;
    el('updated').textContent = fmtDate(ad.updated);
  }

  // ---- Charts (inline SVG, no library) ----
  function lineChart(bd, s) {
    const W = 760, H = 300, L = 44, R = 16, T = 20, B = 40;
    const qs = bd.quarters.slice(bd.quarters.indexOf(s.points[0].q));
    const x = q => L + (qs.indexOf(q) / Math.max(1, qs.length - 1)) * (W - L - R);
    const y = v => T + (1 - v / 100) * (H - T - B);
    let g = '';
    for (const v of [0, 25, 50, 75, 100]) g += `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}%</text>`;
    qs.forEach((q, i) => { if (q.endsWith('Q1') || qs.length <= 8) g += `<text x="${x(q)}" y="${H - B + 18}" text-anchor="middle">${q.endsWith('Q1') ? q.slice(0, 4) : q.slice(5)}</text>`; });
    const pts = s.points.filter(p => qs.includes(p.q));
    const path = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.q).toFixed(1)},${y(p.value).toFixed(1)}`).join('');
    let dots = '';
    pts.forEach((p, i) => { if (i === 0 || p.value > pts[i - 1].value) dots += `<circle class="dot" cx="${x(p.q)}" cy="${y(p.value)}" r="4"><title>${esc(p.q)}: ${p.value}% — ${esc(p.model)} (${esc(p.lab)})</title></circle>`; });
    const last = pts.at(-1);
    const lbl = `<text class="lbl" x="${Math.min(x(last.q), W - R - 4)}" y="${y(last.value) - 10}" text-anchor="end">${last.value}% · ${esc(last.model)}</text>`;
    return `<svg class="ma-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(s.name)} best score by quarter">${g}<path class="line" d="${path}"/>${dots}${lbl}</svg>`;
  }

  function lifespanChart(bd) {
    const rows = bd.series, W = 760, rowH = 24, L = 230, R = 60, T = 16, H = T + rows.length * rowH + 30;
    const qs = bd.quarters, x = q => L + (qs.indexOf(q) / (qs.length - 1)) * (W - L - R);
    let g = '';
    qs.forEach(q => { if (q.endsWith('Q1')) g += `<line class="grid" x1="${x(q)}" x2="${x(q)}" y1="${T - 6}" y2="${H - 26}"/><text x="${x(q)}" y="${H - 10}" text-anchor="middle">${q.slice(0, 4)}</text>`; });
    rows.forEach((s, i) => {
      const yy = T + i * rowH, x1 = x(s.first_quarter), x2 = Math.max(x(s.last_record_quarter), x1 + 6);
      g += `<text x="${L - 8}" y="${yy + 15}" text-anchor="end">${esc(s.name.replace(' (Diamond where stated)', ' Diamond'))}</text>
        <rect class="bar-${s.status}" x="${x1}" y="${yy + 5}" width="${x2 - x1}" height="13" rx="3"><title>${esc(s.name)}: ${esc(s.status)}. ${esc(s.note)}</title></rect>
        <text x="${x2 + 6}" y="${yy + 15}">${s.best.value}%</text>`;
    });
    return `<svg class="ma-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Benchmark lifespans">${g}</svg>`;
  }

  function renderBench(bd) {
    const chips = el('bench-chips'), box = el('bench-line'), cap = el('bench-caption');
    const active = bd.series.filter(s => s.status === 'active');
    const others = bd.series.filter(s => s.status !== 'active');
    const all = [...active, ...others];
    const pick = id => {
      const s = all.find(z => z.id === id);
      chips.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
      box.innerHTML = lineChart(bd, s);
      cap.textContent = `${s.name} — ${s.status}. ${s.note}`;
    };
    chips.innerHTML = all.map(s => `<button class="ma-chip" data-id="${s.id}" aria-pressed="false">${esc(s.name.replace(' (Diamond where stated)', ' Diamond'))}</button>`).join('');
    chips.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(b.dataset.id); });
    pick((active.find(s => s.id === 'swe-bench-pro') || all[0]).id);
    el('bench-life').innerHTML = lifespanChart(bd);
  }

  function renderTrust(tr) {
    el('trust-lead').textContent = tr.lead;
    el('trust').innerHTML = tr.items.map(i => `<div><h3>${esc(i.title)}</h3><p>${esc(i.summary)}</p>
      ${i.evidence.map(e => `<a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.publisher)} ↗</a>`).join('')}</div>`).join('');
  }

  function renderArticle(ad) {
    const id = new URLSearchParams(location.search).get('id');
    const a = ad.articles.find(z => z.id === id);
    const box = el('article');
    if (!a) { box.innerHTML = '<p class="ma-error">Article not found.</p>'; return; }
    document.title = `${a.title} — Model Analysis`;
    box.innerHTML = `<p class="ma-kicker">Model Analysis · ${fmtDate(a.date)}</p>
      <h1 class="ma-title">${esc(a.title)}</h1>
      <p class="ma-meta"><span class="ma-score">importance ${a.score}/10</span> · ${esc(a.score_reason)}</p>
      <div class="ma-article">${a.paragraphs.map(p => `<p>${esc(p)}</p>`).join('')}</div>
      <h2 class="ma-h2">Sources</h2>
      <ul class="ma-sources">${a.sources.map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a> — ${esc(s.publisher)}, ${fmtDate(s.date)}</li>`).join('')}</ul>`;
    if (ad.sample) el('banner').hidden = false;
  }

  window.ModelAnalysis = {
    index() {
      Promise.all([load('articles.json'), load('topics.json')]).then(([a, t]) => renderNews(a, t)).catch(e => { fail('important', e); fail('followed', e); });
      load('benchmarks.json').then(renderBench).catch(e => fail('bench-line', e));
      load('trust.json').then(renderTrust).catch(e => fail('trust', e));
    },
    article() { load('articles.json').then(renderArticle).catch(e => fail('article', e)); }
  };
})();
