// Flow works with the partner hidden too (G.ghost): he moves just as he would with someone there.
// Two partners moving together. The pair has a middle, a direction and a distance; strikes are aimed inside the pair, so they land however fast it circles. Feet step on their own to keep up.
// Flow lets the pair roam: circling, closing and opening, trading sides, changing height. Level 1 to 6 decides how much. From John's example of two experienced people, 2026-12-24.
const FLOW=[null,
  {turn:[.4,.9]},
  {turn:[.6,1.3],gap:[54,68]},
  {turn:[.7,1.7],gap:[50,68],heights:.4},
  {turn:[.9,2.2],gap:[44,68],heights:.7,sides:.2,long:.1},
  {turn:[1.2,2.6],gap:[44,68],heights:.85,sides:.25,long:.15,swap:.12},
  {turn:[1.4,3],gap:[44,68],heights:.9,sides:.3,long:.18,swap:.22}];
const PAIR={C:[0,0,0],h:0,sep:62,s0:62,s1:62,w:0,wT:0,v:0,vT:0,left:0,d:31,x:0,y:62};
const lerp3=(a,b,t)=>add(a,mul(sub(b,a),t)),pick=(a,b)=>a+Math.random()*(b-a),coin=p=>Math.random()<p;
function pairPlace(){const p=PAIR,f=fwd(p.h);G.me.P=add(p.C,mul(f,-p.sep/2));G.me.h=p.h;G.foe.P=add(p.C,mul(f,p.sep/2));G.foe.h=p.h+PI;G.T=add(add(add(p.C,mul(f,p.d-p.s1/2)),mul(side(p.h),p.x)),V(0,p.y,0));
  for(const a of[G.me,G.foe])a.plan={foot:null,P0:a.P,P1:a.P,h0:a.h,h1:a.h,lead0:a.lead,lead1:a.lead,mv:'',to:null}}
function roam(aim){                            // once a count: what the pair does next
  const L=FLOW[G.flow],p=PAIR;if(--p.left<=0){const swap=L.swap&&coin(L.swap),dir=coin(.35)?-Math.sign(p.wT||1):Math.sign(p.wT||(coin(.5)?1:-1));
      p.wT=dir*(swap?3.8:coin(.12)?.15:pick(...L.turn));p.left=max(2,Math.round((swap?.85:pick(1,2.4))*G.speed));p.vT=pick(-16,16);p.far=!!L.long&&coin(L.long);p.want=p.far?92:L.gap?pick(...L.gap):62;if(p.far)p.left=max(2,Math.round(G.speed));if(coin(.3))for(const a of[G.me,G.foe])a.lead=other(a.lead)}
  if(L.heights&&coin(L.heights)){let h;do h=[4,4,4,3,3,2,1,1,0][floor(Math.random()*9)];while(h==p.lastH);p.lastH=h}else if(!L.heights)p.lastH=4;
  return{h:p.lastH??4,s:L.sides&&coin(L.sides)?(coin(.5)?0:2):1,r:1}}
function startPair(){const p=PAIR;Object.assign(p,{h:G.me.h,sep:RANGE[G.aim.r].sep,w:0,wT:0,v:0,vT:0,left:0,lastH:4});p.s0=p.s1=p.want=p.sep;p.C=add(G.me.P,mul(fwd(p.h),p.sep/2));for(const a of[G.me,G.foe]){a.step=null;a.was=null}}
{const begin1=begin,land1=land,tick1=tick,partner1=setPartner;
setPartner=function(on){partner1(on);if(on){startPair();pairPlace()}else{G.flow=0;G.ghost=false;G.me.step=null;G.me.plan=null;G.moving=false;G.u=0}};
const paired=()=>G.foe&&!G.twelve;
begin=function(){if(!paired())return begin1();
  const c=(G.count+1)%6,p=PAIR;if(c==0&&G.free&&!G.anyCount)G.want=G.want.map(()=>coin(.5)?0:1);if(G.free&&G.anyCount)G.want[c]=coin(.5)?0:1;
  if(c==0&&G.flow&&!G.play&&!G.free)G.want=coin(.75)?[0,0,0,0,0,0]:[...[[0,1,0,0,1,0],[1,1,1,1,1,1],[0,0,0,1,1,1]][floor(Math.random()*3)]];      // mostly Heaven
  if(c==0||G.anyCount)G.cur=[...G.want];if(c==0&&G.play&&window.gameRound){gameRound();G.cur=[...G.want]}
  const aim=lower(G.flow?roam(G.aim):G.play?{...G.aim}:nextAim(),G.cur[c]),goal=G.flow?p.want:RANGE[aim.r].sep,most=clamp(75/G.speed,14,34);p.s0=p.sep;p.s1=p.s0+clamp(goal-p.s0,-most,most);
  if(G.flow){if(p.s1>69&&p.s1<82)p.s1=goal>75?82:p.s0>75?69:p.s1;aim.r=p.s1>75?2:1}
  p.d=aim.r==2?(attacker(G.count+1)?p.s1-35:35):p.s1/2;p.x=SIDE[aim.s][1]*RANGE[aim.r].wide;G.r0=G.r1;G.r1=aim.r==2?0:closeness(p.s1);p.y=HEIGHT[aim.h][1];G.next=aim;
  const hit=aimHit(G.count+1,G.cur[c],aim),O=V(0,0,0);G.me.B=place(hit,V(p.x,p.y,p.d),O,0);G.foe.B=place(hit,V(-p.x,p.y,p.s1-p.d),O,0);G.moving=true;G.u=0;pairPlace()};
land=function(){if(!paired())return land1();const p=PAIR;p.sep=p.s1;pairPlace();for(const a of[G.me,G.foe])a.A=a.B;
  G.r0=G.r1;G.count++;G.u=0;G.moving=false;const s=striker(G.count);G.hits.push({t:G.clock,p:G.T,s,slice:false,run:[],feet:[]});if(G.hits.length>4)G.hits.shift();G.landed=G.clock;if(G.gate)gameLand();if(G.gate&&G.me.lost)G.hits.pop();onHit(s,G.next.r)};
tick=function(dt){tick1(dt);if(!paired())return;const p=PAIR,m=G.move;
  if(!G.flow||m){p.wT=m=='l'?-2.8:m=='r'?2.8:G.flow?p.wT:0;p.vT=m=='F'?34:m=='B'?-34:G.flow?p.vT:0}
  p.w+=(p.wT-p.w)*(1-exp(-dt*7));p.v+=(p.vT-p.v)*(1-exp(-dt*5));p.h+=p.w*dt;p.C=add(p.C,mul(fwd(p.h),p.v*dt));p.sep=G.moving?mix(p.s0,p.s1,smooth(G.u)):p.sep;pairPlace();
  if((G.flow||abs(p.w)>.1)&&G.z<1.05)G.follow=null;                 // the camera stays put, so you can see them circle
  for(const a of[G.me,G.foe])stepFeet(a,dt)}}
function stepFeet(a,dt){                       // a foot lifts when it is too far from where it belongs, and lands ahead of where the body is going
  const v=a.was?mul(sub(a.P,a.was),1/max(dt,1e-3)):V(0,0,0),sp=min(len(v),160);a.was=a.P;const w=PAIR.w,home=(s,ahead,front=s==a.lead,k)=>slot(add(a.P,mul(v,min(1,160/max(len(v),1))*ahead)),a.h+w*ahead,s,front,k);
  a.step||={};for(const s of'RL'){const q=a.step[s];if(!q)continue;q.u+=dt/q.d;const left=(1-min(q.u,1))*q.d;q.to=home(s,left+q.d*.5,q.front,q.k);      // a foot in the air keeps the place it set out for, even if the lead changes
    q.h1=a.h+w*(left+q.d*.5);if(q.u>=1){a.feet[s]={p:q.to,h:q.h1};a.step[s]=null}}
  const off=s=>a.step[s]?0:flat(a.feet[s].p,home(s,0))+9*abs(wrap(a.feet[s].h-a.h)),s=off('R')>off('L')?'R':'L',o=a.step[other(s)];
  if(off(s)>(sp>50?3.5:5.5)&&(!o||o.u>(sp>60?.45:.8)))a.step[s]={u:0,d:clamp(.29-sp*.0015,.12,.29),from:a.feet[s].p,h0:a.feet[s].h,to:home(s,.2),front:s==a.lead,k:together(),h1:a.h}}
