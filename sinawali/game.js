// The game, John's design (2026-12-24): your partner's stick comes in, and you draw a line across its coloured section, from the other side, before the flash. The two lines make an X.
// The pattern decides which strike you throw. A good swipe lets it go; without one your stick waits in its chamber and theirs gets through. Six counts to a round, and the partner may change sinawali only after a 6.
const DRILLS=[['Heaven',[0,0,0,0,0,0]],['Standard',[0,1,0,0,1,0]],['Earth',[1,1,1,1,1,1]]];      // add a sinawali here and it joins the mix
const GAME={on:false};
const OPEN=.2,WAIT=.3;                         // their stick has left its chamber; how far yours comes out while it waits for you
function gameStart(){Object.assign(GAME,{on:true,round:0,good:0,all:0,run:0,best:0,pips:[],marks:[],swipe:null,trail:null,said:null,fresh:true,name:'Heaven',last:'',lv:0,calm:G.count+1+(5-((G.count+1)%6+6)%6),slow:.75});
  G.play=true;G.gate={us:null};G.speed=2.2;G.aim={h:4,s:1,r:1};G.free=false;G.anyCount=false;G.want=[0,0,0,0,0,0];gameSay('Cross the colored part before the flash',9)}
function gameStop(){GAME.on=false;G.play=false;G.gate=null;G.me.lost=false}
const gameSay=(w,t=1,good)=>{GAME.said={w,until:G.clock+t,good}};
const live=n=>n>GAME.calm;                     // the rest of the round you joined in the middle of doesn't count
function gameRound(){                          // called as a new six begins: choose the sinawali
  if(G.count<GAME.calm)return;const p=GAME.pips;
  if(p.length){const g=p.filter(Boolean).length;GAME.last=`${GAME.name}: ${g} of 6`;gameSay(g==6?`Clean six! ${GAME.name}`:GAME.last,1.6,g==6);GAME.slow=clamp(GAME.slow*(g==6?1.12:g<4?.9:1),.6,3.4);G.speed=GAME.slow;GAME.lv=clamp(GAME.lv+(g>=5?.5:g<3?-.5:0),0,6);G.flow=floor(GAME.lv);if(!G.flow)PAIR.wT=PAIR.vT=0}
  if(!GAME.round)G.speed=GAME.slow;GAME.round++;GAME.pips=[];const d=GAME.round==1||Math.random()<.4?DRILLS[0]:DRILLS[floor(Math.random()*DRILLS.length)];GAME.name=d[0];G.want=[...d[1]]}
function gameLand(){                           // the flash
  const n=G.count,ok=G.gate.us!=null;G.me.lost=!ok;G.gate={us:null,shut:false};if(!live(n)){G.me.lost=false;return}
  GAME.all++;GAME.pips.push(ok);if(ok){GAME.good++;GAME.run++;GAME.best=max(GAME.best,GAME.run)}else{GAME.run=0;GAME.hurt=G.clock;GAME.why={w:GAME.reason||'',t:G.clock}}GAME.reason=null}
// which side they come from: their right forehand and left backhand come from your left. x -1: swipe leftward, starting on your right
const needSide=n=>(striker(n)=='R')==(KN[((n%3)+3)%3]==0)?-1:1;
function theirLine(u){const s=striker(G.count+1),k=G.u;G.u=u;const a=body(G.foe)[s];G.u=k;const[f,t]=RANGE[G.aim.r].sec,q=v=>eye(add(a.B,mul(sub(a.T,a.B),v)));return[q(f),q(t)]}
function crossing(p,q,a,b){const r=[q[0]-p[0],q[1]-p[1]],s=[b[0]-a[0],b[1]-a[1]],d=r[0]*s[1]-r[1]*s[0];if(abs(d)<1e-6)return null;const t=((a[0]-p[0])*s[1]-(a[1]-p[1])*s[0])/d,v=((a[0]-p[0])*r[1]-(a[1]-p[1])*r[0])/d,R=hypot(...r),S=hypot(...s),e=18*W/400;
  return t>-e/R&&t<1+e/R&&v>-(e*.8)/S&&v<1+(e*.8)/S?{x:p[0]+r[0]*t,y:p[1]+r[1]*t}:null}
function swipeDown(x,y){if(GAME.on)GAME.swipe=[[x,y,G.clock]]}
function swipeMove(x,y){const w=GAME.swipe;if(!w)return;w.push([x,y,G.clock]);while(w.length>2&&G.clock-w[0][2]>.35)w.shift();GAME.trail={P:w.map(p=>[p[0],p[1]]),t:G.clock};judge(false)}
function swipeUp(){if(GAME.swipe)judge(true);GAME.swipe=null}
function judge(done){
  const w=GAME.swipe,n=G.count+1,g=G.gate;if(!w||w.length<2||!G.moving)return;const p=w[0],q=w[w.length-1],dx=q[0]-p[0],dy=q[1]-p[1],L=hypot(dx,dy);if(L<.085*min(W,H))return;
  if(G.u<OPEN){if(GAME.why&&GAME.why.w==''&&G.clock-GAME.why.t<.3&&live(n-1)){GAME.why.w='Late';gameSay('Late, beat the flash')}return}      // too soon for the next one, but maybe late for the last
  if(!live(n)||g.us!=null||g.shut)return;
  const lines=[G.u,max(0,G.u-.07),max(0,G.u-.14),.96].map(theirLine),turn=l=>{const a=abs(wrap2(atan2(l[1][1]-l[0][1],l[1][0]-l[0][0])-atan2(dy,dx)));return a};
  let best=null;for(const l of lines){const c=crossing(p,q,l[0],l[1]);if(c&&(!best||turn(l)>best.a))best={...c,a:turn(l),l}}
  if(!best){if(done){GAME.reason='Off the color';}return}
  const need=needSide(n);
  if(dx*need<.2*L){g.shut=true;GAME.reason=need<0?'Wrong side, hit from your right':'Wrong side, hit from your left';gameSay(GAME.reason,1.1);GAME.swipe=null;return}
  if(best.a<.42){if(done){g.shut=true;GAME.reason='Not an X, cut across it';gameSay(GAME.reason,1.1)}return}
  g.us=G.u;GAME.reason=null;GAME.swipe=null;GAME.marks.push({x:best.x,y:best.y,g:atan2(dy,dx),b:atan2(best.l[1][1]-best.l[0][1],best.l[1][0]-best.l[0][0]),t:G.clock});if(GAME.marks.length>3)GAME.marks.shift()}
const wrap2=a=>{a=((a%PI)+PI)%PI;return min(a,PI-a)};       // angle between two lines, 0 to 90 degrees
function drawGame(){                           // over the scene
  if(!GAME.on)return;const k=W/400;c.lineCap='round';
  const h=G.clock-(GAME.hurt??-9);if(h<.45){const g=c.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,H*.75);g.addColorStop(0,'rgba(200,30,20,0)');g.addColorStop(1,`rgba(200,30,20,${.75*(1-h/.45)})`);c.fillStyle=g;c.fillRect(0,0,W,H)}
  if(GAME.why&&GAME.why.w==''&&G.clock-GAME.why.t>.22){GAME.why.w='Missed';gameSay('Missed, it got through')}
  else if(GAME.why&&GAME.why.w=='Off the color'){gameSay('Off the color');GAME.why.w='-'}
  const T=GAME.trail;if(T&&G.clock-T.t<.28){c.globalAlpha=1-(G.clock-T.t)/.28;for(const[w,s]of[[11,INK],[6,'#fffdf0']]){c.beginPath();T.P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));line(s,w*k)}c.globalAlpha=1}
  for(const m of GAME.marks){const e=G.clock-m.t;if(e>.6)continue;c.save();c.globalAlpha=1-e/.6;c.translate(m.x,m.y);const r=(24+30*e)*k;for(const[w,s]of[[15,INK],[9,'#ffcf1f']])for(const a of[m.g,m.b]){c.beginPath();c.moveTo(-cos(a)*r,-sin(a)*r);c.lineTo(cos(a)*r,sin(a)*r);line(s,w*k)}c.restore()}
  const y=88*k*min(1,H/W*1.1);for(let i=0;i<6;i++){const v=GAME.pips[i],x=W/2+(i-2.5)*30*k;c.beginPath();c.arc(x,y,10*k,0,7);fill(v===undefined?'rgba(255,253,240,.75)':v?'#ffcf1f':'#c8443a');line(INK,2.5*k);if(v===undefined&&i==GAME.pips.length&&GAME.round){c.beginPath();c.arc(x,y,4*k,0,7);fill(INK)}}}
