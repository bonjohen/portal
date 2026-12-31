// The controls around the stage: play, slider, step, the slide list, and the address (#cost or #t=31.5).
'use strict';
(() => {
  const $ = id => document.getElementById(id), D = Play.data, draw = Play.stage($('stage')), audio = $('audio');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let t = 0, playing = false, last = 0, soundAt = -1, shown = -1;
  const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}.${Math.floor(s * 10 % 10)}`;

  function show() {
    draw(t);
    const s = Play.sceneAt(t), n = D.scenes.indexOf(s);
    $('slider').value = t;
    $('slider').setAttribute('aria-valuetext', `${clock(t)}, slide ${n + 1}, ${s.title}`);
    $('where').textContent = `Slide ${n + 1} of ${D.scenes.length}`;
    $('time').textContent = `${clock(t)} / ${clock(D.duration)}`;
    [...$('slides').children].forEach((li, i) => li.firstElementChild.setAttribute('aria-current', i === n ? 'true' : 'false'));
    if (n !== shown) { const list = $('slides'), li = list.children[n]; shown = n; if (li) list.scrollLeft = li.offsetLeft - list.offsetLeft - 4; }
  }
  function seek(v) {
    t = Math.max(0, Math.min(D.duration, v)); soundAt = -1;
    if (audio.readyState) audio.currentTime = t;
    show();
  }
  function setPlaying(on) {
    playing = on; $('play').textContent = on ? 'Pause' : 'Play';
    if (!on) { audio.pause(); return; }
    if (t >= D.duration - .05) seek(0);
    audio.currentTime = t; last = performance.now(); soundAt = -1;
    audio.play().catch(() => { setPlaying(false); $('note').textContent = 'The sound couldn\u2019t start. Press Play again.'; });
    requestAnimationFrame(tick);
  }
  function tick(now) {
    if (!playing) return;
    // The sound is the clock. Browsers report its position in jumps, so carry on smoothly between them.
    if (audio.currentTime !== soundAt) { soundAt = audio.currentTime; if (Math.abs(soundAt - t) > .08) t = soundAt; else t += (now - last) / 1000 + (soundAt - t) * .1; }
    else if (!audio.paused && audio.readyState > 2) t += Math.min(.1, (now - last) / 1000);
    last = now; t = Math.min(t, D.duration);
    if (audio.ended) { t = D.duration; show(); setPlaying(false); return; }
    show(); requestAnimationFrame(tick);
  }
  const step = by => { setPlaying(false); seek(Math.round((t + by) * 10) / 10); };
  const go = by => { const n = D.scenes.indexOf(Play.sceneAt(t)), s = D.scenes[Math.max(0, Math.min(D.scenes.length - 1, n + by))]; seek(s.start + (by < 0 && n === 0 ? 0 : .01)); };

  // Some web servers can't start a sound from the middle: it falls back to the beginning. Holding the whole file here
  // avoids that. If the browser won't allow it, the sound plays straight from the file as usual.
  const file = audio.getAttribute('src');
  audio.onloadedmetadata = () => { if (Math.abs(audio.currentTime - t) > .05) audio.currentTime = t; };
  if (location.protocol !== 'file:') fetch(file).then(r => r.ok ? r.blob() : Promise.reject()).then(b => {
    if (playing) return;
    audio.onerror = () => { audio.onerror = null; audio.src = file; };
    audio.src = URL.createObjectURL(b);
  }).catch(() => {});

  $('slider').max = D.duration;
  $('slider').oninput = e => { setPlaying(false); seek(+e.target.value); };
  $('play').onclick = () => { $('note').textContent = ''; setPlaying(!playing); };
  $('stage').onclick = () => $('play').click();
  $('back').onclick = () => step(-.1); $('ahead').onclick = () => step(.1);
  $('prev').onclick = () => go(-1); $('next').onclick = () => go(1);
  $('slides').innerHTML = D.scenes.map((s, i) => `<li><button type="button" data-i="${i}"><svg viewBox="0 0 ${D.size[0]} ${D.size[1]}" aria-hidden="true">${Play.picture(s.end - .35).replace(/id="(\w+)"/g, `id="$1-${i}"`).replace(/url\(#(\w+)\)/g, `url(#$1-${i})`)}</svg><span></span></button></li>`).join('');
  [...$('slides').children].forEach((li, i) => { li.querySelector('span').textContent = `${i + 1}. ${D.scenes[i].title}`; });
  $('slides').onclick = e => { const b = e.target.closest('button'); if (b) { seek(D.scenes[+b.dataset.i].start + .01); $('stage').scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'nearest'}); } };
  document.addEventListener('keydown', e => {
    if (e.target.closest('button, a, input') && (e.key === ' ' || e.target.type === 'range')) return;
    const act = {' ': () => $('play').click(), ArrowRight: () => step(e.shiftKey ? 1 : .1), ArrowLeft: () => step(e.shiftKey ? -1 : -.1), PageDown: () => go(1), PageUp: () => go(-1)}[e.key];
    if (act) { e.preventDefault(); act(); }
  });
  function fromAddress() {
    const h = decodeURIComponent(location.hash.slice(1)), s = D.scenes.find(x => x.id === h), m = /^t=([\d.]+)$/.exec(h);
    if (s) seek(s.start + .01); else if (m) seek(+m[1]);
  }
  addEventListener('hashchange', fromAddress);
  // For recording: index.html?record draws only the stage, and seek(t) sets the picture
  if (new URLSearchParams(location.search).has('record')) document.documentElement.classList.add('record');
  window.player = {duration: D.duration, seek};
  window.Film = {size: D.size, duration: D.duration, draw: seek, ready: Promise.all([...$('stage').querySelectorAll('image')].map(i => i.decode()))};
  show(); fromAddress();
  document.fonts.ready.then(show);
})();
