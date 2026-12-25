// Sinawali engine. All motion comes from motion.js: 3 chambers and 6 strokes for the right hand. The left hand is the mirror image.
// A "cell" is one count of time: the hand that just hit goes to its chamber while the other hand leaves its chamber and hits.
const {sin,cos,tan,PI,hypot,max,min,sqrt,acos,atan2,abs,exp,floor}=Math;
const V=(x,y,z)=>[x,y,z],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>sqrt(dot(a,a)+1e-12),nrm=a=>mul(a,1/len(a)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const ry=(p,a)=>{const c=cos(a),s=sin(a);return[p[0]*c+p[2]*s,p[1],-p[0]*s+p[2]*c]},mix=(a,b,u)=>a+(b-a)*u,smooth=u=>u*u*(3-2*u),clamp=(x,a,b)=>max(a,min(b,x));
const wrap=d=>((d+PI)%(2*PI)+2*PI)%(2*PI)-PI;

const KN=[0,2,1],CTO=[0,1,2],CFR=[2,0,1],TA=[0,.14,.5,1],TB=[0,.45,.75,1],UA=12,FA=11,GRIP=3,STICK=30;
const m=(i,r=1)=>MOTIONS[r].slice(i,i+7),LOW=[2,1],HIGH=[0,3];      // which stored line is the low and the high one, for down and up strikes
const stroke=(k,d,j,t,r)=>{const a=m(42+(k*4+LOW[d])*35+j*7,r),b=m(42+(k*4+HIGH[d])*35+j*7,r);return a.map((v,i)=>mix(v,b[i],t))};
function curve(P,T,t0,t1,k0,k1,u){           // smooth path through four stored poses
  const i=u<T[1]?0:u<T[2]?1:2,dt=T[i+1]-T[i],q=(u-T[i])/dt,q2=q*q,q3=q2*q,o=[];
  for(let c=0;c<7;c++){
    const S=[0,1,2].map(j=>(P[j+1][c]-P[j][c])/(T[j+1]-T[j])),M=[t0?t0[c]:k0*S[0],0,0,t1?t1[c]:k1*S[2]];
    for(let j=1;j<3;j++){const a=T[j]-T[j-1],b=T[j+1]-T[j];M[j]=(S[j-1]*b+S[j]*a)/(a+b)}
    o[c]=(2*q3-3*q2+1)*P[i][c]+(q3-2*q2+q)*dt*M[i]+(3*q2-2*q3)*P[i+1][c]+(q3-q2)*dt*M[i+1]}
  return o}
const back=(k,{dir:d,t,r},u)=>curve([stroke(k,d,2,t,r),stroke(k,d,3,t,r),stroke(k,d,4,t,r),m(CTO[k]*7)],TA,null,m(21+CTO[k]*7),1,0,u);      // return: target -> chamber
const strike=(k,{dir:d,t,r},u)=>curve([m(CFR[k]*7),stroke(k,d,0,t,r),stroke(k,d,1,t,r),stroke(k,d,2,t,r)],TB,m(21+CFR[k]*7),null,0,1.35,u);   // strike: chamber -> target
const hitTwist=(k,d,t,r)=>mix(MOTIONS[r][462+k*4+LOW[d]],MOTIONS[r][462+k*4+HIGH[d]],t);
function twist(n,{dir:a,t:ta,r:ra},{dir:b,t:tb,r:rb},u){const s=hitTwist(KN[n],a,ta,ra),e=-hitTwist(KN[(n+1)%3],b,tb,rb),q=(i,j)=>(MOTIONS[ra][474+n*16+i*4+j]+MOTIONS[rb][474+n*16+i*4+j])/2,t=e-s,h=mix(mix(q(LOW[a],LOW[b]),q(LOW[a],HIGH[b]),tb),mix(q(HIGH[a],LOW[b]),q(HIGH[a],HIGH[b]),tb),ta);
  if(u<.5){const d=u*2;return s+(h-s)*smooth(d)+(d**3-d*d)*.5*t}const d=u*2-1;return h+(e-h)*smooth(d)+(d**3-2*d*d+d)*.5*t}
function arm(k,yaw){                          // fist and stick come from the data; the elbow is worked out
  const F=V(k[0],k[1],k[2]),d=nrm(V(k[3],k[4],k[5])),S=ry(V(-8,56,0),yaw),r=sub(F,S),n=min(len(r),22.6),u=nrm(r),q=(UA*UA-FA*FA+n*n)/(2*n),h=sqrt(max(UA*UA-q*q,0));
  const dn=nrm(sub(V(0,-1,0),mul(u,-u[1])));let ot=cross(u,dn);if(dot(ot,ry(V(-1,0,0),yaw))<0)ot=mul(ot,-1);
  return{S,E:add(add(S,mul(u,q)),mul(add(mul(dn,cos(k[6])),mul(ot,sin(k[6]))),h)),F,B:sub(F,mul(d,GRIP)),T:add(F,mul(d,STICK-GRIP))}}
const flip=a=>Object.fromEntries(Object.entries(a).map(([k,p])=>[k,V(-p[0],p[1],p[2])]));
function upper(c,A,B,u){                      // after count c: hit A = {dir,t} returns while hit B leaves its chamber. Counts 4-6 are the mirror of 1-3
  const n=c%3,y=twist(n,A,B,u),X=arm(back(KN[n],A,u),y),Y=flip(arm(strike(KN[(n+1)%3],B,u),-y));
  return c%2?{R:flip(Y),L:flip(X),yaw:-y}:{R:X,L:Y,yaw:y}}

// ---- 45 targets: 5 heights x left/front/right of the avatar x short/medium/long
const HEIGHT=[['Knee',22],['Hip',36],['Elbow',44],['Hand',52],['Head',62]],SIDE=[['left',16.5],['front',0],['right',-16.5]];
// range: which part of the stick lands (0 butt, 1 tip), the section to highlight, distance to the target, left/right spread, distance between partners
const RANGE=[{name:'short',w:.25,sec:[0,.3],dist:10,wide:.6,sep:20},{name:'medium',w:.5,sec:[.25,.75],dist:24,wide:.95,sep:48},{name:'long',w:.75,sec:[.75,1],dist:54,wide:1.3,sep:82}];
const attacker=count=>(((count%6)+6)%6)<3;   // long range with a partner: you jump in on 1 2 3, the partner on 4 5 6, and the other one backs up
const reach=(r,count)=>r==2&&G.foe&&!attacker(count)?RANGE[2].sep-RANGE[2].dist:RANGE[r].dist;
const BOBHIT=-3;
function aimHit(count,dir,aim){               // pick the line that reaches this height
  const k=KN[((count%3)+3)%3],r=aim.r,w=RANGE[r].w,y=HEIGHT[aim.h][1]-BOBHIT,at=t=>{const a=arm(stroke(k,dir,2,t,r),hitTwist(k,dir,t,r));return add(a.B,mul(sub(a.T,a.B),w))};
  const lo=at(0)[1],hi=at(1)[1];let t=clamp((y-lo)/(hi-lo),-.25,1.26);for(let i=0;i<3;i++)t=clamp(t+(y-at(t)[1])/(hi-lo),-.25,1.26);const q=at(t);
  q[0]+=k==0?.72:-.72;if(((count%2)+2)%2)q[0]=-q[0];      // half a stick to one side, so partners' sticks meet surface to surface
  return{dir,t,q,w,r}}
function place(hit,T,P,h){                    // turn and shift the whole upper body so the contact point lands exactly on the target
  const v=ry(sub(T,P),-h),psi=atan2(v[0],v[2])-atan2(hit.q[0],hit.q[2]),o=sub(v,ry(hit.q,psi)),n=hypot(o[0],o[2]),k=n>32?32/n:1;return{...hit,psi,o:V(o[0]*k,clamp(o[1]-BOBHIT,-11,3.6),o[2]*k)}}

// ---- game state
const agent=(P,h)=>({P,h,lead:'L',feet:{R:{p:add(P,ry(V(-5.6,0,-7),h)),h},L:{p:add(P,ry(V(5.6,0,7),h)),h}},plan:null,A:null,B:null,trail:{R:[],L:[]}});
const G={count:-1,u:0,cur:[0,0,0,0,0,0],want:[0,0,0,0,0,0],free:false,anyCount:false,auto:true,queue:0,speed:1.1,move:'',moving:false,hits:[],clock:0,aim:{h:4,s:1,r:1},
  me:agent([0,0,0],0),foe:null,wide:78,pitch:.09,follow:0,z:0,zs:0,play:false,tilt:.2,cam:0,camTo:0,dur:1,mid:.53,look:[0,0,0],T:[0,62,24]};
const D=14,LAT=5.6,fwd=h=>V(sin(h),0,cos(h)),side=h=>V(cos(h),0,-sin(h)),striker=c=>G.twelve?'R':((c%2)+2)%2?'L':'R',other=s=>s=='R'?'L':'R';
const slot=(P,h,s,front)=>add(add(P,mul(fwd(h),front?D/2:-D/2)),mul(side(h),s=='R'?-LAT:LAT)),flat=(a,b)=>hypot(a[0]-b[0],a[2]-b[2]);
function planMe(mv,dist){                     // which foot moves on this count, and where it lands. It lands with the stick
  const a=G.me,s=striker(G.count+1),o=other(s),f=fwd(a.h),along=k=>dot(sub(a.feet[k].p,a.P),f);let h1=a.h,P1=a.P,lead=a.lead,foot=null,to;
  if(mv=='F'){lead=s;foot=s;P1=add(a.P,mul(f,along(s)>along(o)?D*.55:D));to=slot(P1,h1,s,true)}
  else if(mv=='B'){lead=s;foot=o;P1=add(a.P,mul(f,along(o)<along(s)?-D*.55:-D));to=slot(P1,h1,o,false)}
  else if(mv=='l'||mv=='r'){h1=a.h+(mv=='l'?-1:1)*.33;P1=sub(add(a.P,mul(f,dist)),mul(fwd(h1),dist))}
  finish(a,P1,h1,lead,foot,to,mv)}
function finish(a,P1,h1,lead,foot,to,mv,exact){
  if(!foot){const off=k=>flat(a.feet[k].p,slot(P1,h1,k,k==lead));foot=off('R')>off('L')?'R':'L';if(off(foot)<5)foot=null;else to=slot(P1,h1,foot,foot==lead)}
  if(foot&&!exact){const q=a.feet[other(foot)].p,c=mul(add(q,to),.5);P1=mv=='l'||mv=='r'?mul(add(P1,c),.5):c;P1[1]=0}
  a.plan={foot,from:foot&&{...a.feet[foot]},to,h0:a.h,h1,P0:a.P,P1,mv,lead0:a.lead,lead1:lead}}
const swap={F:'B',B:'F'};
function begin(){                             // a count starts: choose the next strike, its target and the step
  const c=(G.count+1)%6;
  if(c==0&&G.free&&!G.anyCount)G.want=G.want.map(()=>Math.random()<.5?0:1);
  if(G.free&&G.anyCount)G.want[c]=Math.random()<.5?0:1;
  if(c==0||G.anyCount)G.cur=[...G.want];
  if(c==0&&G.play&&window.moveTarget)moveTarget();
  const aim={...G.aim},R=reach(aim.r,G.count+1);planMe(G.move,G.foe?RANGE[aim.r].sep/2:R);
  const p=G.me.plan,axis=add(p.P1,mul(fwd(p.h1),R));G.T=add(add(axis,mul(side(p.h1),SIDE[aim.s][1]*RANGE[aim.r].wide)),V(0,HEIGHT[aim.h][1],0));G.next=aim;
  const hit=aimHit(G.count+1,G.cur[c],aim);G.me.B=place(hit,G.T,p.P1,p.h1);
  if(G.foe){finish(G.foe,add(p.P1,mul(fwd(p.h1),RANGE[aim.r].sep)),p.h1+PI,p.lead1,null,null,swap[p.mv]||p.mv,true);G.foe.B=place(hit,G.T,G.foe.plan.P1,G.foe.plan.h1)}
  G.moving=true;G.u=0}
function land(){                              // stick and foot arrive together
  for(const a of[G.me,G.foe])if(a){const p=a.plan;if(p.foot)a.feet[p.foot]={p:p.to,h:p.h1};a.P=p.P1;a.h=p.h1;a.lead=p.lead1;a.A=a.B}
  G.count++;G.u=0;G.moving=false;const s=striker(G.count),f=G.me.plan.foot;
  G.hits.push({t:G.clock,p:G.T,s,slice:G.next.r==0,run:[],feet:[G.me,G.foe].filter(a=>a&&a.plan.foot).map(a=>({p:a.plan.to,s:a.plan.foot}))});if(G.hits.length>4)G.hits.shift();G.landed=G.clock;onHit(s,G.next.r)}
function reset(){                             // a resting start: count 6 has just landed
  const T=add(add(G.me.P,mul(fwd(G.me.h),24)),V(0,62,0));G.me.A=G.me.B=place(aimHit(G.count,0,{h:4,s:1,r:1}),T,G.me.P,G.me.h)}
function setPartner(on){if(on){const P=add(G.me.P,mul(fwd(G.me.h),RANGE[G.aim.r].sep));G.foe=agent(P,G.me.h+PI);G.foe.lead=G.me.lead;for(const s of'RL')G.foe.feet[s]={p:slot(P,G.foe.h,s,s==G.foe.lead),h:G.foe.h};const T=add(add(G.me.P,mul(fwd(G.me.h),RANGE[G.aim.r].sep/2)),V(0,62,0));G.foe.A=G.foe.B=place(G.me.A,T,P,G.foe.h);if(G.moving){G.u=0;G.moving=false}}else G.foe=null}
function body(a){
  const p=a.plan,go=G.moving&&p,u=go?G.u:0,c=((G.count%6)+6)%6,A=a.A,B=go?a.B:{...a.A,dir:0},U=upper(c,A,B,u),J={feet:{}};let P=a.P,h=a.h;
  if(go){const m0=p.mv=='F'?.5:p.mv=='B'?1.4:.6,m1=p.mv=='F'?1.55:.4,w=(u**3-2*u*u+u)*m0+(3*u*u-2*u**3)+(u**3-u*u)*m1;P=add(p.P0,mul(sub(p.P1,p.P0),w));h=mix(p.h0,p.h1,smooth(u))}
  const out=1-smooth(min(1,u/.55)),inn=go?smooth(max(0,(u-.45)/.55)):0,off=add(mul(A.o,out),mul(B.o,inn)),psi=go?mix(A.psi,B.psi,smooth(u)):A.psi;    // in and back out on every strike
  const near=u<.5?u:1-u,up=add(V(0,-1.9-1.1*exp(-((near/.16)**2))+.5*sin(PI*u),0),ry(off,h)),t=h+psi,W=v=>add(add(ry(v,t),P),up);
  for(const s of'RL')J[s]=Object.fromEntries(Object.entries(U[s]).map(([k,v])=>[k,W(v)]));
  const lead=k=>k=='R'?.26:-.26,hip=(go?mix(lead(p.lead0),lead(p.lead1),smooth(u)):lead(a.lead))+psi*.5;
  const mate=a===G.me?G.foe:G.me;J.h=t;J.tw=t+U.yaw;J.P=P;J.gaze=mate&&mate!==a?atan2(mate.P[0]-P[0]-up[0],mate.P[2]-P[2]-up[2]):null;J.eye=add(add(ry(V(0,68,-9),h+psi*.4),P),V(up[0],up[1]*.6,up[2]));J.look=h+psi*.4;J.at=v=>add(add(ry(ry(v,U.yaw),t),P),up);
  for(const s of'RL'){
    let F=a.feet[s].p,fh=a.feet[s].h,lift=0;
    if(go&&p.foot==s){const w=clamp((u-.1)/.9,0,1),e=smooth(w);lift=2.8*sin(PI*w);F=add(p.from.p,mul(sub(p.to,p.from.p),e));fh=mix(p.from.h,p.h1,e)}
    // long range: lunge with the side that strikes, then bring the foot home. Backing up, the other foot goes behind
    const at=dot(sub(F,P),fwd(h)),go1=(hit,count,w)=>{const o=hit.o[2],mine=s==striker(count);if(hit.r<2||abs(o)<3||w<=0||(o>0)!=mine)return 0;
      const e=o>0?max(0,D/2+o-at):min(0,-D/2+o-at);if(abs(e)>1)lift=max(lift,3*sin(PI*w));return e*w};
    const e=go1(A,G.count,out)+(go?go1(B,G.count+1,inn):0);if(abs(e)>.05)F=add(F,mul(fwd(h),e));
    const H=add(add(ry(V(s=='R'?-3.7:3.7,35,0),h+U.yaw*.35+hip),P),up);let K=add(F,V(0,3.2+lift,0));
    {const x=K[0]-H[0],z=K[2]-H[2],g=hypot(x,z),r=sqrt(max(34.5**2-(K[1]-H[1])**2,1));if(g>r)K=V(H[0]+x*r/g,K[1],H[2]+z*r/g)}      // the back foot drags in a long lunge
    const q=sub(K,H),n=min(len(q),34.7),d=nrm(q),b=sqrt(max(17.4**2-n*n/4,0));
    let k=ry(V(s=='L'?.25:-.25,0,1),fh);k=nrm(sub(k,mul(d,dot(k,d))));J.feet[s]={H,K:add(add(H,mul(d,n/2)),mul(k,b)),A:K,h:fh+(s=='L'?.24:-.24)}}
  return J}
function tick(dt){                            // dt in seconds
  G.clock+=dt;
  if(!G.moving&&(G.auto||G.queue>0)){if(!G.auto)G.queue--;begin()}
  if(G.moving){G.u+=dt*(G.auto?G.speed:max(G.speed,2.2))/G.dur;if(G.u>=1){const over=G.u-1;land();if(G.auto||G.queue>0){if(!G.auto)G.queue--;begin();G.u=min(over,.5)}}}
  G.cam+=wrap(G.camTo-G.cam)*(1-exp(-dt*7));const at=G.foe?mul(add(G.me.P,G.foe.P),.5):add(G.me.P,mul(fwd(G.me.h),G.twelve?14:RANGE[G.aim.r].dist*.36)),wide=G.twelve?100:G.foe?[82,102,138][G.aim.r]:[80,84,108][G.aim.r],behind=G.foe&&abs(wrap(G.cam-G.me.h))>1.8;G.pitch+=((behind?.2:.09)-G.pitch)*(1-exp(-dt*4));if(G.z>1.05)G.follow=PI;if(G.follow!=null)G.camTo=G.me.h-G.follow;
  const round=abs(wrap(G.cam-G.me.h-PI))<.6;G.zs+=((round?G.z:min(G.z,1))-G.zs)*(1-exp(-dt*4.5));       // swing behind him first, then move in
  const T=G.moving?G.T:G.hits.length?G.hits[G.hits.length-1].p:G.T;G.tilt+=(clamp(.2+.5*(atan2(68-T[1],flat(T,G.me.P)+9)-.2),.05,.75)-G.tilt)*(1-exp(-dt*4));G.wide+=(wide-G.wide)*(1-exp(-dt*4));G.look=add(G.look,mul(sub(at,G.look),1-exp(-dt*6)))}
reset();
