{const $=i=>document.getElementById(i),cv=$('cv');c=cv.getContext('2d');let ac=null,drag=null;const held=new Set;
const pats=[...document.querySelectorAll('[data-p]')];
// ---- the 12 angles: tap a number to go straight to it, or pick a sequence
const ang=$('ang'),seqs=[...document.querySelectorAll('[data-s]')];ang.innerHTML=[...Array(12)].map((_,i)=>`<button data-n="${i+1}" aria-label="Angle ${i+1}">${i+1}</button>`).join('');
const kick=s=>{if(G.play)play(false);if(s&&G.twelve)twelve(null);if(s&&G.flow)flow(false);setKick(s);const on=!!G.kick;show();if(on&&(G.follow==0||G.follow==null))G.follow=.95;shown='';size()};
// what each of the three ways to practice shows. A checkbox that doesn't apply is disabled, and the style sheet hides it
const show=()=>{const k=!!G.kick,t=!!G.twelve,off=(ids,v)=>ids.forEach(i=>$(i).disabled=v);$('pats').hidden=k||t;$('rng').hidden=$('seq').hidden=t;$('seq').hidden=!t;$('kt').hidden=!k;ang.hidden=!t||G.twelve.seq!='free';document.body.classList.toggle('kicking',k);
  off(['mate','flow','any'],k||t);off(['joinb','numb'],k);off(['tap'],!k||G.kick.leg=='both');document.querySelectorAll('.pad').forEach(b=>b.disabled=k||(t&&'FB'.includes(b.dataset.m)));$('mate').checked=!!G.foe;$('low').style.gridTemplateColumns=t?'44px 44px minmax(0,1fr)':'';sp()};
$('si').onclick=()=>{if(G.twelve)twelve(null);if(G.kick)kick(null)};$('ki').onclick=()=>{if(!G.kick)kick('both')};$('kt').onclick=e=>{const t=e.target.dataset;if(t.t)G.kick.kind=t.t;if(t.k)setKick(t.k);show();shown=''};$('tap').onchange=e=>{G.kick.tap=e.target.checked};
const twelve=s=>{if(G.play)play(false);if(s&&G.kick)kick(null);if(s&&G.flow)flow(false);setTwelve(s);const on=!!G.twelve;show();if(on&&G.follow==0)G.follow=.75;shown='';size()};
ang.onclick=e=>{const n=+e.target.dataset.n;if(n)G.twelve.want=n};seqs.forEach(b=>b.onclick=()=>{setTwelve(b.dataset.s);show();shown=''});$('tw').onclick=()=>{if(!G.twelve)twelve('all')};
let shown='';const rng=[...document.querySelectorAll('[data-r]')];rng.forEach(b=>b.onclick=()=>{if(G.flow)flow(false);G.aim.r=+b.dataset.r;shown=''});
// Flow: two people who know what they're doing
let calm=1.1;const flow=on=>{if(on){if(!G.foe)mate(true);calm=G.speed;G.flow=5;$('speed').value=2.8}else{G.flow=0;$('speed').value=calm;PAIR.wT=PAIR.vT=0}sp();$('flow').checked=on;shown=''};$('flow').onchange=e=>flow(e.target.checked);
const mate=on=>{if(on==!!G.foe)return;if(!on&&G.flow&&!G.play)flow(false);loadCast(CAST_ON.foe);setPartner(on);$('mate').checked=!!G.foe;if(G.foe&&G.follow==0)G.follow=PI/2;size()};$('mate').onchange=e=>mate(e.target.checked);
$('dots').onchange=e=>{G.bare=!e.target.checked};$('numb').onchange=()=>{shown=''};
function ui(){const w=G.want.join(''),wait=!G.anyCount&&!G.free&&w!=G.cur.join(''),k=[w,G.cur.join(''),G.count,G.moving,$('numb').checked,G.free,wait,G.anyCount,G.play&&GAME.good+'/'+GAME.all,G.twelve&&[G.twelve.seq,G.twelve.at,G.twelve.want],G.kick&&[G.kick.leg,G.kick.at,G.kick.used,G.kick.kind,G.kick.tap]].join();if(k==shown)return;shown=k;
  {const on=$('numb').checked&&!G.kick&&!G.play&&(G.moving||G.count>=0),n=G.moving?G.count+1:G.count,e=$('num'),w=on?String(label(angle(n))):'';if(e.textContent!=w)e.textContent=w;e.style.setProperty('--c',`var(--${G.twelve||striker(n)=='R'?'r':'l'})`)}
  rng.forEach(b=>b.setAttribute('aria-pressed',!G.flow&&b.dataset.r==G.aim.r));pats.forEach(b=>b.setAttribute('aria-pressed',!G.twelve&&!G.kick&&(b.dataset.p=='free'?G.free:!G.free&&b.dataset.p==w)));$('si').setAttribute('aria-pressed',!G.twelve&&!G.kick);$('tw').setAttribute('aria-pressed',!!G.twelve);$('ki').setAttribute('aria-pressed',!!G.kick);if(G.kick){document.querySelectorAll('[data-t]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t==G.kick.kind));$('tap').checked=G.kick.tap;[...$('kl').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==G.kick.leg))}if(G.twelve){[...ang.children].forEach((b,i)=>{b.classList.toggle('on',i+1==G.twelve.at);b.classList.toggle('next',i+1==G.twelve.want)});seqs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.s==G.twelve.seq))};$('score').textContent=G.play&&GAME.all?`${GAME.good} of ${GAME.all}`:''}
window.uiNow=ui;
pats.forEach(b=>b.onclick=()=>{if(G.twelve)twelve(null);if(G.kick)kick(null);G.free=b.dataset.p=='free';if(!G.free)G.want=[...b.dataset.p].map(Number)});
$('any').onchange=e=>{G.anyCount=e.target.checked};
const setAuto=v=>{G.auto=v;G.queue=0;$('auto').checked=!v;$('autobox').hidden=!v;$('strike').hidden=v};$('auto').onchange=e=>setAuto(!e.target.checked);
const strike=()=>{G.queue=min(G.queue+1,2)};$('strike').onpointerdown=e=>{e.preventDefault();strike()};$('strike').onclick=e=>{if(e.detail==0)strike()};
const sp=()=>{G.speed=+$('speed').value;$('sp').textContent=G.kick?(G.speed/3/BEAT).toFixed(1)+' kicks/sec':G.speed.toFixed(1)+'/sec'};$('speed').oninput=sp;sp();
const steer=()=>{G.move=[...held].pop()||'';document.querySelectorAll('.pad').forEach(b=>b.classList.toggle('held',held.has(b.dataset.m)))};
document.querySelectorAll('.pad').forEach(b=>{const m=b.dataset.m;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.add(m);steer()};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{held.delete(m);steer()};b.oncontextmenu=e=>e.preventDefault()});
const keys={ArrowUp:'F',w:'F',ArrowDown:'B',s:'B',ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r'};
addEventListener('keydown',e=>{if(G.play&&e.key!='Escape'){return}if(e.key=='Escape'){if(G.play)play(false);else if(G.z>1)G.z=0;return}if(e.target.type=='range'&&e.key.startsWith('Arrow'))return;const m=keys[e.key];if(m){held.add(m);steer();e.preventDefault()}else if(e.key>='1'&&e.key<='4'&&!$('pats').hidden)pats[e.key-1].click();else if(e.key==' '&&e.target.tagName!='BUTTON'&&!e.repeat){e.preventDefault();G.auto?setAuto(false):strike()}});
addEventListener('keyup',e=>{const m=keys[e.key];if(m){held.delete(m);steer()}});addEventListener('blur',()=>{held.clear();steer()});
let far=0;cv.onpointerdown=e=>{drag=[e.clientX,e.clientY];far=0;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(drag!=null&&!G.play){const x=e.clientX-drag[0],y=e.clientY-drag[1];far+=hypot(x,y);if(far<6){drag=[e.clientX,e.clientY];return}if(x){G.follow=null;G.camTo-=x*.009;G.cam=G.camTo}G.lift=clamp(G.pitch+G.lift+y*.006,-PI/4,PI/4)-G.pitch;drag=[e.clientX,e.clientY]}};cv.onpointercancel=()=>{drag=null};
cv.onpointerup=e=>{drag=null;if(far>=6||G.play||G.twelve)return;const r=cv.getBoundingClientRect(),q=W/r.width,x=(e.clientX-r.left)*q,y=(e.clientY-r.top)*q,o=spots().filter(s=>s.r||!G.aim.r).map(s=>({...s,d:hypot(s.q[0]-x,s.q[1]-y)})).sort((a,b)=>a.d-b.d);{const m=o.find(s=>s.r==G.aim.r);if(m.d<26*q&&m!=o[0]&&m.d<o[0].d+14*q){o.splice(o.indexOf(m),1);o.unshift(m)}}if(o[0].d>30*q)return;
  const near=o.filter(s=>s.r==o[0].r&&s.h==o[0].h&&hypot(s.q[0]-o[0].q[0],s.q[1]-o[0].q[1])<16*q);let t=o[0];if(near.length>1&&G.aim.h==t.h)t=near.sort((a,b)=>a.s-b.s)[(near.findIndex(s=>s.s==G.aim.s)+1)%near.length];G.aim={h:t.h,s:t.s,r:t.r}};
$('snd').onchange=e=>{if(ac){ac.close();ac=null}else ac=new(window.AudioContext||webkitAudioContext);e.target.checked=!!ac};
window.onHit=(s,r)=>{if(!ac)return;const lost=G.gate&&G.me.lost,t=ac.currentTime,n=(f,d,v,ty)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.7,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)};if(lost){n(110,.2,.6,'sine');return}n(s=='R'?1150:960,.07,.35,'triangle');n(s=='R'?2900:2500,.03,.15,'square');if(r==0)n(5200,.22,.05,'sawtooth');if(G.move||r==2)n(70,.13,.5,'sine')};
// ---- who you are, and who your partner is
{const keep=()=>{try{localStorage.setItem('sinawali-cast',JSON.stringify(CAST_ON))}catch(e){}};try{const o=JSON.parse(localStorage.getItem('sinawali-cast'))||{};for(const k in CAST_ON)if(CAST[o[k]])CAST_ON[k]=o[k]}catch(e){}
const want={...CAST_ON};loadCast(CAST_ON.me);
for(const[box,k]of[['w1','me'],['w2','foe']]){const el=$(box),show=()=>[...el.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.c==CAST_ON[k]));
  for(const id in CAST){const b=document.createElement('button'),m=new Image;m.src=`face_${id}.webp`;m.alt='';b.dataset.c=id;b.append(m,CAST[id].name);b.onclick=()=>{want[k]=id;loadCast(id).then(()=>{if(want[k]!=id)return;CAST_ON[k]=id;show();keep()})};el.append(b)}show()}}
function size(){$('w2').hidden=!G.foe;const r=$('stage').getBoundingClientRect(),q=min(devicePixelRatio||1,2);cv.width=r.width*q;cv.height=r.height*q;W=cv.width;H=cv.height}
const ro=new ResizeObserver(size);ro.observe($('stage'));size();
// ---- Join moves the camera to his eyes. The wheel or a pinch does the same thing in small steps
$('joinb').onchange=e=>{if(!e.target.checked)G.z=0;else{if(!G.twelve)mate(true);G.z=2}};
const zoom=v=>{if(G.play)return;G.z=clamp(G.z+v,-1,G.kick?1:2)};cv.addEventListener('wheel',e=>{e.preventDefault();zoom(-clamp(e.deltaY*(e.deltaMode?30:1),-120,120)*.0022)},{passive:false});
{const pts=new Map;let gap=0;const span=()=>{const[a,b]=[...pts.values()];return hypot(a[0]-b[0],a[1]-b[1])};
cv.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size==2){gap=span();drag=null;far=99}});
cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size==2){drag=null;const g=span();zoom((g-gap)*.008);gap=g}});
for(const t of['pointerup','pointercancel'])cv.addEventListener(t,e=>pts.delete(e.pointerId))}
// ---- Play: the crossing game, in game.js
let kept=null;const at=e=>{const r=cv.getBoundingClientRect(),q=W/r.width;return[(e.clientX-r.left)*q,(e.clientY-r.top)*q]};
function play(on){if(on==G.play)return;if(on){if(G.twelve)twelve(null);if(G.kick)kick(null);setAuto(true);kept={aim:{...G.aim},speed:G.speed,want:[...G.want],flow:G.flow,free:G.free,any:G.anyCount,z:G.z,foe:!!G.foe,follow:G.follow};loadCast(CAST_ON.foe);mate(true);held.clear();steer();G.flow=0;PAIR.wT=PAIR.vT=0;G.z=2;gameStart()}
  else{const g={...GAME};gameStop();G.aim=kept.aim;G.speed=kept.speed;G.want=kept.want;G.free=kept.free;G.anyCount=kept.any;G.z=kept.z;G.flow=kept.flow;PAIR.wT=PAIR.vT=0;if(!kept.foe)mate(false);G.follow=kept.follow;if(g.all)gameSay(`${g.good} of ${g.all}. Best run ${g.best}`,4,true)}
  document.body.classList.toggle('playing',on);$('play').setAttribute('aria-pressed',on);$('play').textContent=on?'Stop':'Play';shown='';size()}
$('play').onclick=()=>play(!G.play);
cv.addEventListener('pointerdown',e=>{if(G.play&&e.isPrimary)swipeDown(...at(e))});cv.addEventListener('pointermove',e=>{if(G.play&&e.isPrimary)for(const p of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e])swipeMove(...at(p))});for(const t of['pointerup','pointercancel'])cv.addEventListener(t,e=>{if(e.isPrimary)swipeUp()});
function tell(){const m=GAME.said,e=$('judge').firstChild,w=m&&G.clock<m.until?m.w:'';if(e.textContent!=w){e.textContent=w;e.style.background=m&&m.good?'#ffcf1f':'#fff6e6'}G.fov+=((G.play?.95:.62)-G.fov)*.08}
const trace=window.trace=(a,J)=>{for(const s of'RL'){const T=a.trail[s];if(G.kick&&a===G.me){if(J.toe&&J.leg==s)T.push({p:J.toe,t:G.clock})}else if(J[s].T)T.push({p:J[s].T,t:G.clock});while(T.length&&G.clock-T[0].t>.22)T.shift()}};
let t0=0;function loop(t){const dt=min(.05,(t-t0)/1000||0);t0=t;tick(dt);const J=body(G.me),E=G.foe&&body(G.foe);trace(G.me,J);if(E)trace(G.foe,E);draw(J,E);drawGame();ui();tell();$('joinb').checked=G.z>1.5;if(!window.HOLD)requestAnimationFrame(loop)}
show();requestAnimationFrame(loop)}
