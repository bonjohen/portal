// Sinawali engine. All motion comes from motion.js: 3 chambers and 6 strokes for the right hand. The left hand is the mirror image.
// A "cell" is one count of time: the hand that just hit goes to its chamber while the other hand leaves its chamber and hits.
const {sin,cos,tan,PI,hypot,max,min,sqrt,acos,atan2,abs,exp,floor}=Math;
const V=(x,y,z)=>[x,y,z],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>sqrt(dot(a,a)+1e-12),nrm=a=>mul(a,1/len(a)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const ry=(p,a)=>{const c=cos(a),s=sin(a);return[p[0]*c+p[2]*s,p[1],-p[0]*s+p[2]*c]},mix=(a,b,u)=>a+(b-a)*u,smooth=u=>u*u*(3-2*u),clamp=(x,a,b)=>max(a,min(b,x));
const wrap=d=>((d+PI)%(2*PI)+2*PI)%(2*PI)-PI;

const KN=[0,2,1],CTO=[0,1,2],CFR=[2,0,1],TA=[0,.14,.5,1],TB=[0,.45,.75,1],UA=12,FA=11,GRIP=3,STICK=30;
let RISE=0;                                   // 0 at arm's length, 1 really close. Close in, the hands come up between mid chest and shoulder, so there is less to get jammed up (John, 2026-12-25)
const num=(i,r)=>r==2?MOTIONS[2][i]:mix(MOTIONS[1][i],MOTIONS[0][i],RISE),m=(i,r=1)=>[0,1,2,3,4,5,6].map(j=>num(i+j,r)),LOW=[2,1],HIGH=[0,1],LIFT=[0,.8,1,.9,0],SINK=[0,.25,1,.5,0];      // which stored line is the low and the high one. Up strikes have one line, raised whole, so the hand stays above the target and the tip hangs down
const stroke=(k,d,j,t,r,lo)=>{const a=m(42+(k*4+LOW[d])*35+j*7,r),b=m(42+(k*4+HIGH[d])*35+j*7,r);if(d)b[1]+=27*LIFT[j];const o=a.map((v,i)=>mix(v,b[i],t));if(lo){o[1]-=lo[0]*SINK[j];o[2]+=lo[1]*SINK[j]}return o};      // lo: how far the hand itself comes down, and out, for a low target
function curve(P,T,t0,t1,k0,k1,u){           // smooth path through four stored poses
  const i=u<T[1]?0:u<T[2]?1:2,dt=T[i+1]-T[i],q=(u-T[i])/dt,q2=q*q,q3=q2*q,o=[];
  for(let c=0;c<7;c++){
    const S=[0,1,2].map(j=>(P[j+1][c]-P[j][c])/(T[j+1]-T[j])),M=[t0?t0[c]:k0*S[0],0,0,t1?t1[c]:k1*S[2]];
    for(let j=1;j<3;j++){const a=T[j]-T[j-1],b=T[j+1]-T[j];M[j]=(S[j-1]*b+S[j]*a)/(a+b)}
    o[c]=(2*q3-3*q2+1)*P[i][c]+(q3-2*q2+q)*dt*M[i]+(3*q2-2*q3)*P[i+1][c]+(q3-q2)*dt*M[i+1]}
  return o}
const back=(k,{dir:d,t,r,lo},u)=>curve([stroke(k,d,2,t,r,lo),stroke(k,d,3,t,r,lo),stroke(k,d,4,t,r,lo),m(CTO[k]*7)],TA,null,m(21+CTO[k]*7),1,0,u);      // return: target -> chamber
const strike=(k,{dir:d,t,r,lo},u)=>curve([m(CFR[k]*7),stroke(k,d,0,t,r,lo),stroke(k,d,1,t,r,lo),stroke(k,d,2,t,r,lo)],TB,m(21+CFR[k]*7),null,0,1.35,u);   // strike: chamber -> target
const hitTwist=(k,d,t,r)=>mix(num(462+k*4+LOW[d],r),num(462+k*4+HIGH[d],r),t);
function twist(n,{dir:a,t:ta,r:ra},{dir:b,t:tb,r:rb},u){const s=hitTwist(KN[n],a,ta,ra),e=-hitTwist(KN[(n+1)%3],b,tb,rb),q=(i,j)=>(num(474+n*16+i*4+j,ra)+num(474+n*16+i*4+j,rb))/2,t=e-s,h=mix(mix(q(LOW[a],LOW[b]),q(LOW[a],HIGH[b]),tb),mix(q(HIGH[a],LOW[b]),q(HIGH[a],HIGH[b]),tb),ta);
  if(u<.5){const d=u*2;return s+(h-s)*smooth(d)+(d**3-d*d)*.5*t}const d=u*2-1;return h+(e-h)*smooth(d)+(d**3-2*d*d+d)*.5*t}
function arm(k,yaw){                          // fist and stick come from the data; the elbow is worked out
  const F=V(k[0],k[1],k[2]),d=nrm(V(k[3],k[4],k[5])),S=ry(V(-8,56,0),yaw),r=sub(F,S),n=min(len(r),22.6),u=nrm(r),q=(UA*UA-FA*FA+n*n)/(2*n),h=sqrt(max(UA*UA-q*q,0));
  const dn=nrm(sub(V(0,-1,0),mul(u,-u[1])));let ot=cross(u,dn);if(dot(ot,ry(V(-1,0,0),yaw))<0)ot=mul(ot,-1);
  return{S,E:add(add(S,mul(u,q)),mul(add(mul(dn,cos(k[6])),mul(ot,sin(k[6]))),h)),F,B:sub(F,mul(d,GRIP)),T:add(F,mul(d,STICK-GRIP))}}
// Which way the back of the hand (N) faces. Worked out for a right hand; the left is mirrored. The grip never changes: thumb and index finger toward the tip, little finger at the butt.
// Mostly the forearm and stick decide it. When they line up, the elbow's natural turn does, and near a hit the knuckles lead the strike.
const LEADS=[[V(-1,-1,0),V(-.35,-1,0)],[V(-1,.6,0),V(-.3,1,0)]];      // forehand down and up (palm up), backhand down and up (palm down)
function wantTurn(a,hint,w){const d=nrm(sub(a.T,a.B)),f=nrm(sub(a.F,a.E)),h=nrm(cross(sub(a.E,a.S),f));let n=add(cross(f,d),mul(h,.3));if(w)n=add(n,mul(hint,w*.8));return{d,f,h,n:sub(n,mul(d,dot(n,d)))}}
// Plans the turn over a whole move: follow the wish above, never past what a wrist (about 45 degrees) and forearm can do, and never in a sudden flip
function planTurn(at,limit=1){const M=48,A=72,Q=[],e=[];let best=null;const from=[];
  for(let i=0;i<=M;i++){const q=at(i/M);Q.push(q);let r=i?sub(e[i-1],mul(q.d,dot(e[i-1],q.d))):q.n;e.push(nrm(r));const g=cross(q.d,e[i]),pin=i==0||i==M?30*limit:1,E=new Float64Array(A);
    for(let j=0;j<A;j++){const p=j/A*2*PI,n=add(mul(e[i],cos(p)),mul(g,sin(p))),bend=abs(asin1(dot(q.f,n))),t=sub(n,mul(q.f,dot(n,q.f))),tw=dot(nrm(t),q.h)*min(1,len(t)*2);E[j]=-dot(pin>1?nrm(q.n):q.n,n)*pin+(pin>1?0:9*limit*max(0,bend-.8)**2+2.5*max(0,-.3-tw)**2)}
    if(!i){best=E;continue}const nb=new Float64Array(A),fr=new Int16Array(A);for(let j=0;j<A;j++){let m=1e9,k=0;for(let o=-7;o<=7;o++){const v=best[(j+o+A)%A]+.035*o*o;if(v<m){m=v;k=o}}nb[j]=m+E[j];fr[j]=k}best=nb;from.push(fr)}
  let j=best.indexOf(Math.min(...best)),p=j;const P=[p];for(let i=M-1;i>=0;i--){const o=from[i][((p%A)+A)%A];p+=o;P.unshift(p)}
  for(let r=0;r<3;r++)for(let i=1;i<M;i++)P[i]=(P[i-1]+2*P[i]+P[i+1])/4;
  return(u,d)=>{const x=clamp(u,0,1)*M,i=min(floor(x),M-1),w=x-i,g=k=>{const p=P[k]/A*2*PI;return add(mul(e[k],cos(p)),mul(cross(Q[k].d,e[k]),sin(p)))},n=add(mul(g(i),1-w),mul(g(i+1),w));return nrm(sub(n,mul(d,dot(n,d))))}}
const asin1=x=>Math.asin(clamp(x,-1,1)),stickDir=a=>nrm(sub(a.T,a.B));
const nearHit=x=>exp(-((x/.24)**2));
const flip=a=>Object.fromEntries(Object.entries(a).map(([k,p])=>[k,V(-p[0],p[1],p[2])]));
const closeness=sep=>smooth(clamp((62-sep)/14,0,1)),riseAt=u=>mix(G.r0,G.r1,smooth(u));
function upper(c,A,B,u,v=u,lost=false){                      // after count c: hit A = {dir,t} returns while hit B leaves its chamber. Counts 4-6 are the mirror of 1-3
  RISE=riseAt(G.moving?G.u:0);const n=c%3,q=KN[(n+1)%3],y=twist(n,A,B,u),        // v: how far the new strike has come, when it waits for the player. lost: the last strike never left, so its hand goes home from where it waited
    rx=(u,y)=>{let k=back(KN[n],A,u);if(lost){const w=smooth(min(1,u/.6)),m=strike(KN[n],A,.3);k=k.map((z,i)=>mix(m[i],z,w))}return arm(k,y)},ry_=(u,y)=>arm(strike(q,B,u),-y),X=rx(u,y),Y0=ry_(v,y),hx=LEADS[KN[n]?1:0][A.dir],hy=LEADS[q?1:0][B.dir];
  if(u<=0){X.N=nrm(wantTurn(X,hx,1).n);Y0.N=nrm(wantTurn(Y0,hy,0).n)}
  else{let T=B.turn;if(!T||T.A!==A||T.n!=n||T.lost!=lost)T=B.turn={A,n,lost,X:planTurn(u=>wantTurn(rx(u,twist(n,A,B,u)),hx,nearHit(u))),Y:planTurn(u=>wantTurn(ry_(u,twist(n,A,B,u)),hy,nearHit(1-u)))};X.N=T.X(u,stickDir(X));Y0.N=T.Y(v,stickDir(Y0))}
  const Y=flip(Y0);
  return c%2?{R:flip(Y),L:flip(X),yaw:-y}:{R:X,L:Y,yaw:y}}

// ---- 45 targets: 5 heights x left/front/right of the avatar x short/medium/long
const HEIGHT=[['Knee',22],['Hip',36],['Elbow',44],['Hand',52],['Head',62]],SIDE=[['left',16.5],['front',0],['right',-16.5]];
// range: which part of the stick lands (0 butt, 1 tip), the section to highlight, distance to the target, left/right spread, distance between partners
const RANGE=[{name:'close',w:.5,sec:[.3,.7],dist:23,wide:.8,sep:46},{name:'medium',w:.6,sec:[.4,.8],dist:31,wide:.95,sep:62},{name:'long',w:.8,sec:[.75,1],dist:57,wide:1.3,sep:92}];
const attacker=count=>(((count%6)+6)%6)<3;   // long range with a partner: you jump in on 1 2 3, the partner on 4 5 6, and the other one backs up
const reach=(r,count)=>r==2&&G.foe&&!attacker(count)?RANGE[2].sep-RANGE[2].dist:RANGE[r].dist;
const BOBHIT=-3;
const UPMOST=1,lower=(aim,dir)=>dir?{...aim,h:min(aim.h,UPMOST)}:aim;      // up strikes meet tip down with the hand above the target, so they aim at the hip or the knee whatever height is picked
// Down strikes at the hip and the knee (John, 2026-12-25): don't fold the wrist and don't lean in. Lower the body, bring the hand down, and land nearer the tip
const LOWHIT={},LOWS=[];for(const y of[0,2,4,6,8,10,12])for(const z of[0,2,4])LOWS.push([y,z]);
function lowHit(k,r,y){const key=[k,r,y,G.r1.toFixed(2)];if(LOWHIT[key])return LOWHIT[key];const w0=r==1?mix(RANGE[1].w,RANGE[0].w,G.r1):RANGE[r].w;let best=null,m=1e9;
  for(let t=-.1;t<=1;t+=.1)for(const lo of LOWS){const a=arm(stroke(k,0,2,t,r,lo),hitTwist(k,0,t,r)),far=len(sub(a.F,a.S));if(far>22)continue;const d=stickDir(a),f=nrm(sub(a.F,a.E)),fold=acos(clamp(dot(d,f),-1,1))*57.3,z0=a.B[2]+(a.T[2]-a.B[2])*w0;
    for(let w=w0;w<=.93;w+=.02){const q=add(a.B,mul(sub(a.T,a.B),w)),drop=q[1]-y,e=(max(0,fold-22)/9)**2+(max(0,drop)/5.5)**2+(max(0,-drop)/2)**2+((w-w0)/.3)**2+((q[2]-z0)/9)**2+(G.r1>.5?(max(0,.27+d[1])/.07)**2:0)+(lo[0]/9)**2+(lo[1]/6)**2+(drop>10.5?(drop-10.5)**2*9:0);if(e<m){m=e;best={t,w,lo}}}}
  return LOWHIT[key]=best}
function aimHit(count,dir,aim){               // pick the line that reaches this height
  RISE=G.r1;const k=KN[((count%3)+3)%3],r=aim.r,y=HEIGHT[aim.h][1]-BOBHIT,low=!dir&&r<2&&aim.h<(G.r1>.5?3:2)&&lowHit(k,r,y),w=low?low.w:r==1?mix(RANGE[1].w,RANGE[0].w,G.r1):RANGE[r].w,at=t=>{const a=arm(stroke(k,dir,2,t,r,low&&low.lo),hitTwist(k,dir,t,r));return add(a.B,mul(sub(a.T,a.B),w))};
  const lo=at(0)[1],hi=at(1)[1],T0=mix(dir&&r?0:-.25,-.15,G.r1);let t=clamp((y-lo)/(hi-lo),T0,1.26);for(let i=0;i<3;i++)t=clamp(t+(y-at(t)[1])/(hi-lo),T0,1.26);if(low)t=low.t;const q=at(t);
  q[0]+=k==0?.72:-.72;if(((count%2)+2)%2)q[0]=-q[0];      // half a stick to one side, so partners' sticks meet surface to surface
  return{dir,t,q,w,r,lo:low?low.lo:null}}
function place(hit,T,P,h){                    // turn and shift the whole upper body so the contact point lands exactly on the target
  const v=ry(sub(T,P),-h),psi=atan2(v[0],v[2])-atan2(hit.q[0],hit.q[2]),o=sub(v,ry(hit.q,psi)),n=hypot(o[0],o[2]),k=n>32?32/n:1;return{...hit,psi,o:V(o[0]*k,clamp(o[1]-BOBHIT,-11,3.6),o[2]*k)}}

// ---- game state
let together=()=>0;                           // 1 while he stands with his feet together
const TALL=3.2;let tall=()=>0;                               // how much straighter than usual he stands, in inches (the salute)
const agent=(P,h)=>({P,h,lead:'L',feet:{R:{p:add(P,ry(V(-5.6,0,-7),h)),h},L:{p:add(P,ry(V(5.6,0,7),h)),h}},plan:null,A:null,B:null,trail:{R:[],L:[]}});
const G={count:-1,u:0,cur:[0,0,0,0,0,0],want:[0,0,0,0,0,0],free:false,anyCount:false,auto:true,queue:0,speed:1.1,move:'',r0:0,r1:0,moving:false,hits:[],clock:0,aim:{h:4,s:1,r:1,any:true},
  me:agent([0,0,0],0),foe:null,wide:78,pitch:.09,lift:0,follow:0,z:0,zs:0,play:false,tilt:.2,cam:0,camTo:0,dur:1,mid:.53,fov:.62,flow:0,ghost:false,look:[0,0,0],T:[0,62,24]};
const D=14,LAT=5.6,fwd=h=>V(sin(h),0,cos(h)),side=h=>V(cos(h),0,-sin(h)),striker=c=>G.twelve?'R':((c%2)+2)%2?'L':'R',other=s=>s=='R'?'L':'R';
const slot=(P,h,s,front,k=together())=>{const d=D/2*(1-k),w=mix(LAT,3.6,k);return add(add(P,mul(fwd(h),front?d:-d)),mul(side(h),s=='R'?-w:w))},flat=(a,b)=>hypot(a[0]-b[0],a[2]-b[2]);
function planMe(mv,dist){                     // which foot moves on this count, and where it lands. It lands with the stick
  const a=G.me,s=striker(G.count+1),o=other(s),f=fwd(a.h),along=k=>dot(sub(a.feet[k].p,a.P),f);let h1=a.h,P1=a.P,lead=a.lead,foot=null,to;
  if(mv=='F'){lead=s;foot=s;P1=add(a.P,mul(f,along(s)>along(o)?D*.55:D));to=slot(P1,h1,s,true)}
  else if(mv=='B'){lead=s;foot=o;P1=add(a.P,mul(f,along(o)<along(s)?-D*.55:-D));to=slot(P1,h1,o,false)}
  else if(mv=='l'||mv=='r'){h1=a.h+(mv=='l'?-1:1)*.6;P1=sub(add(a.P,mul(f,dist)),mul(fwd(h1),dist))}
  finish(a,P1,h1,lead,foot,to,mv)}
function finish(a,P1,h1,lead,foot,to,mv,exact){
  if(!foot){const off=k=>flat(a.feet[k].p,slot(P1,h1,k,k==lead));foot=off('R')>off('L')?'R':'L';if(off(foot)<5)foot=null;else to=slot(P1,h1,foot,foot==lead)}
  if(foot&&!exact){const q=a.feet[other(foot)].p,c=mul(add(q,to),.5);P1=mv=='l'||mv=='r'?mul(add(P1,c),.5):c;P1[1]=0}
  a.plan={foot,from:foot&&{...a.feet[foot]},to,h0:a.h,h1,P0:a.P,P1,mv,lead0:a.lead,lead1:lead}}
// With no target picked (G.aim.any), every strike, punch or kick gets a new one, at the range that is selected (John, 2026-12-25)
const nextAim=(low=0)=>{if(G.aim.any){let h,s;do{h=low+floor(Math.random()*(5-low));s=floor(Math.random()*3)}while(h==G.aim.h&&s==G.aim.s);G.aim={h,s,r:G.aim.r,any:true}}return{...G.aim}};
const swap={F:'B',B:'F'};
function begin(){                             // a count starts: choose the next strike, its target and the step
  const c=(G.count+1)%6;
  if(c==0&&G.free&&!G.anyCount)G.want=G.want.map(()=>Math.random()<.5?0:1);
  if(G.free&&G.anyCount)G.want[c]=Math.random()<.5?0:1;
  if(c==0||G.anyCount)G.cur=[...G.want];
  if(c==0&&G.play&&window.gameRound){gameRound();G.cur=[...G.want]}
  const aim=lower(nextAim(),G.cur[c]),R=reach(aim.r,G.count+1);G.r0=G.r1;G.r1=aim.r?0:1;planMe(G.move,G.foe?RANGE[aim.r].sep/2:R);
  const p=G.me.plan,axis=add(p.P1,mul(fwd(p.h1),R));G.T=add(add(axis,mul(side(p.h1),SIDE[aim.s][1]*RANGE[aim.r].wide)),V(0,HEIGHT[aim.h][1],0));G.next=aim;
  const hit=aimHit(G.count+1,G.cur[c],aim);G.me.B=place(hit,G.T,p.P1,p.h1);
  if(G.foe){finish(G.foe,add(p.P1,mul(fwd(p.h1),RANGE[aim.r].sep)),p.h1+PI,p.lead1,null,null,swap[p.mv]||p.mv,true);G.foe.B=place(hit,G.T,G.foe.plan.P1,G.foe.plan.h1)}
  G.moving=true;G.u=0}
function land(){                              // stick and foot arrive together
  for(const a of[G.me,G.foe])if(a){const p=a.plan;if(p.foot)a.feet[p.foot]={p:p.to,h:p.h1};a.P=p.P1;a.h=p.h1;a.lead=p.lead1;a.A=a.B}
  G.r0=G.r1;G.count++;G.u=0;G.moving=false;const s=striker(G.count),f=G.me.plan.foot;
  G.hits.push({t:G.clock,p:G.T,s,slice:false,run:[],feet:[G.me,G.foe].filter(a=>a&&a.plan.foot).map(a=>({p:a.plan.to,s:a.plan.foot}))});if(G.hits.length>4)G.hits.shift();G.landed=G.clock;if(G.gate)gameLand();if(G.gate&&G.me.lost)G.hits.pop();onHit(s,G.next.r)}
function reset(){                             // a resting start: count 6 has just landed
  const T=add(add(G.me.P,mul(fwd(G.me.h),24)),V(0,62,0));G.me.A=G.me.B=place(aimHit(G.count,0,{h:4,s:1,r:1}),T,G.me.P,G.me.h)}
function setPartner(on){if(on){const P=add(G.me.P,mul(fwd(G.me.h),RANGE[G.aim.r].sep));G.foe=agent(P,G.me.h+PI);G.foe.lead=G.me.lead;for(const s of'RL')G.foe.feet[s]={p:slot(P,G.foe.h,s,s==G.foe.lead),h:G.foe.h};const T=add(add(G.me.P,mul(fwd(G.me.h),RANGE[G.aim.r].sep/2)),V(0,62,0));G.foe.A=G.foe.B=place(G.me.A,T,P,G.foe.h);if(G.moving){G.u=0;G.moving=false}}else G.foe=null}
function body(a){
  const p=a.plan,go=G.moving&&p,u=go?G.u:0,c=((G.count%6)+6)%6,A=a.A,B=go?a.B:{...a.A,dir:0},gate=a===G.me&&G.gate,v=!gate?u:gate.us==null?min(u,.3):gate.us<=.3?u:.3+.7*clamp((u-gate.us)/(1-gate.us),0,1),U=upper(c,A,B,u,v,!!(gate&&a.lost)),J={feet:{}};let P=a.P,h=a.h;
  if(go){const m0=p.mv=='F'?.5:p.mv=='B'?1.4:.6,m1=p.mv=='F'?1.55:.4,w=(u**3-2*u*u+u)*m0+(3*u*u-2*u**3)+(u**3-u*u)*m1;P=add(p.P0,mul(sub(p.P1,p.P0),w));h=mix(p.h0,p.h1,smooth(u))}
  const out=1-smooth(min(1,u/.55)),inn=go?smooth(max(0,(u-.45)/.55)):0,rel=1-tall()/TALL,off=mul(add(mul(A.o,out),mul(B.o,inn)),rel),psi=(go?mix(A.psi,B.psi,smooth(u)):A.psi)*rel;    // in and back out on every strike
  const near=u<.5?u:1-u,up=add(V(0,tall()-1.9-1.1*exp(-((near/.16)**2))+.5*sin(PI*u),0),ry(off,h)),t=h+psi,W=v=>add(add(ry(v,t),P),up);
  for(const s of'RL')J[s]=Object.fromEntries(Object.entries(U[s]).map(([k,v])=>[k,k=='N'?ry(v,t):W(v)]));
  const lead=k=>k=='R'?.26:-.26,hip=(go?mix(lead(p.lead0),lead(p.lead1),smooth(u)):lead(a.lead))+psi*.5;
  const mate=a===G.me?G.foe:G.me;J.h=t;J.tw=t+U.yaw;J.P=P;J.gaze=mate&&mate!==a?atan2(mate.P[0]-P[0]-up[0],mate.P[2]-P[2]-up[2]):null;J.eye=add(add(ry(V(0,68,-9),h+psi*.4),P),V(up[0],up[1]*.6,up[2]));J.look=h+psi*.4;J.at=v=>add(add(ry(ry(v,U.yaw),t),P),up);
  for(const s of'RL'){
    let F=a.feet[s].p,fh=a.feet[s].h,lift=0;
    const st=a.step&&a.step[s];if(st){const e=smooth(clamp(st.u,0,1));lift=2.9*sin(PI*clamp(st.u,0,1));F=add(st.from,mul(sub(st.to,st.from),e));fh=st.h0+wrap(st.h1-st.h0)*e}
    else if(go&&p.foot==s){const w=clamp((u-.1)/.9,0,1),e=smooth(w);lift=2.8*sin(PI*w);F=add(p.from.p,mul(sub(p.to,p.from.p),e));fh=mix(p.from.h,p.h1,e)}
    // long range: lunge with the side that strikes, then bring the foot home. Backing up, the other foot goes behind
    const at=dot(sub(F,P),fwd(h)),go1=(hit,count,w)=>{const o=hit.o[2],mine=s==striker(count);if(hit.r<2||abs(o)<3||w<=0||(o>0)!=mine)return 0;
      const e=o>0?max(0,D/2+o-at):min(0,-D/2+o-at);if(abs(e)>1)lift=max(lift,3*sin(PI*w));return e*w};
    const e=(go1(A,G.count,out)+(go?go1(B,G.count+1,inn):0))*rel;if(abs(e)>.05)F=add(F,mul(fwd(h),e));
    const H=add(add(ry(V(s=='R'?-3.7:3.7,35,0),h+U.yaw*.35+hip),P),up);let K=add(F,V(0,3.2+lift,0));
    {const x=K[0]-H[0],z=K[2]-H[2],g=hypot(x,z),r=sqrt(max(34.5**2-(K[1]-H[1])**2,1));if(g>r)K=V(H[0]+x*r/g,K[1],H[2]+z*r/g)}      // the back foot drags in a long lunge
    const q=sub(K,H),n=min(len(q),34.7),d=nrm(q),b=sqrt(max(17.4**2-n*n/4,0));
    let k=ry(V(s=='L'?.25:-.25,0,1),fh);k=nrm(sub(k,mul(d,dot(k,d))));J.feet[s]={H,K:add(add(H,mul(d,n/2)),mul(k,b)),A:K,h:fh+(s=='L'?.24:-.24)}}
  return J}
function tick(dt){                            // dt in seconds
  G.clock+=dt;
  if(!G.moving&&(G.auto||G.queue>0)){if(!G.auto)G.queue--;begin()}
  if(G.moving){G.u+=dt*(G.auto?G.speed:max(G.speed,2.2))/G.dur;if(G.u>=1){const over=G.u-1;land();if(G.auto||G.queue>0){if(!G.auto)G.queue--;begin();G.u=min(over,.5)}}}
  G.cam+=wrap(G.camTo-G.cam)*(1-exp(-dt*7));const at=G.foe&&!G.ghost?mul(add(G.me.P,G.foe.P),.5):add(G.me.P,mul(fwd(G.me.h),G.twelve?14:RANGE[G.aim.r].dist*.36)),wide=G.twelve?100:G.flow?(G.kick?104:G.ghost?98:122):G.foe?[82,102,138][G.aim.r]:[80,84,108][G.aim.r],behind=G.foe&&abs(wrap(G.cam-G.me.h))>1.8;G.pitch+=((behind?.2:.09)-G.pitch)*(1-exp(-dt*4));if(G.z>1.05)G.follow=PI;if(G.follow!=null)G.camTo=G.me.h-G.follow;
  const round=abs(wrap(G.cam-G.me.h-PI))<.6;G.zs+=((round?G.z:min(G.z,1))-G.zs)*(1-exp(-dt*4.5));       // swing behind him first, then move in
  const T=G.moving?G.T:G.hits.length?G.hits[G.hits.length-1].p:G.T;G.tilt+=(clamp(.2+.5*(atan2(68-T[1],flat(T,G.me.P)+9)-.2),.05,.75)-G.tilt)*(1-exp(-dt*4));G.wide+=(wide-G.wide)*(1-exp(-dt*4));G.look=add(G.look,mul(sub(at,G.look),1-exp(-dt*6)))}
reset();
