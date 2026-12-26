// Kicks. Four counts: chamber, hit, chamber, floor (John, 2026-12-24). Aimed at the same 45 targets as the sticks.
// The foot always comes back to the chamber. From there he either kicks again or taps the floor, which gives some rebound for the next one (John, 2026-12-25).
// A kick is stored as leg angles in a flat plane through the hip: how far the thigh and the knee have opened. `roll` tilts the plane: 0 is upright, for the front kick; a quarter turn is level, for the roundhouse,
// where the leg sweeps in from the outside. Aiming works the angles out, so nothing is stored per target.
const LEG=17.4,KICK={
  front:{toe:6,roll:0,flat:true,chamber:e=>({el:0,th:clamp(.16+.62*e,-.12,.72),bend:1.86}),      // knee toward the target, heel up beside the other knee
    foot:[PI/2-.1,.62],lean:h=>[.07,clamp(.12+(h-36)*.011,.05,.42)],tip:()=>[0,0],yaw:[.05,.16]},      // at the hit the toes pull back and the ball of the foot lands
  round:{toe:3,roll:PI/2,chamber:()=>({el:0,th:-.62,bend:2.05}),                                      // thigh level and out to the side, knee folded, so the shin can sweep across
    foot:[.75,.22],lean:h=>[.06,clamp(.1+(h-36)*.006,.05,.26)],tip:h=>[.16,clamp(.2+(h-36)*.009,.14,.46)],yaw:[.12,.5]}};      // toes pointed, the top of the foot lands
const BEAT=.5;                                // a kick's beat, against the beat of the sticks. Lift is one beat, kick and back share one beat, down is one beat (John, 2026-12-25)
const REACH=[[27,.7],[37,.8],[47.5,.72]];       // how far away the targets are for kicks, close, medium and long, and how wide the side ones are. Long is as far as he can stretch to all 15 with his feet planted
const plane=(f,g)=>add(mul(f,cos(g)),V(0,sin(g),0)),out=s=>s=='R'?-1:1;
function setKick(leg){                        // 'R', 'L', 'both', or null to go back to the sticks
  if(leg&&G.kick){G.kick.leg=leg;return}
  if(!leg==!G.kick)return;const a=G.me,J=body(a);
  if(leg){if(G.twelve)setTwelve(null);if(G.foe)setPartner(false);G.kick={leg,kind:setKick.kind||'front',tap:setKick.tap??true,at:0,to:0,home:{h:a.h,P:[...a.P]}};G.count=12*Math.ceil((G.count+1)/12)-1;G.z=min(G.z,1);a.feet=kickStance(a.P,a.h)}
  else{const K=G.kick,m=mul(add(a.feet.R.p,a.feet.L.p),.5);setKick.kind=K.kind;setKick.tap=K.tap;G.kick=null;G.count=6*Math.ceil((G.count+1)/6)-1;a.P=V(m[0],0,m[2]);a.h=K.home.h;a.lead=dot(sub(a.feet.R.p,a.feet.L.p),fwd(a.h))>0?'R':'L';a.plan=null;reset()}
  G.r0=G.r1=0;G.dur=1;G.moving=false;G.u=0;G.hits=[];G.fade=null;a.trail={R:[],L:[]};G.blend={t:G.clock,J}}
function span(k,r,y){                         // how far ahead of the hip the foot lands, for a leg this long hitting this high
  if(!k.flat)return sqrt(max((r+k.toe-.1)**2-y*y,60));let a=-1.4,b=1.35;for(let i=0;i<24;i++){const g=(a+b)/2;r*sin(g)+k.toe*sin(g+k.foot[1])<y?a=g:b=g}return r*cos(a)+k.toe*cos(a+k.foot[1])}
// Flow: a different kick, leg and target each time, sometimes a second or third from the chamber, sometimes a step to a new place first
const kickAim=()=>({h:[4,4,3,3,2,2,1,1,0][floor(Math.random()*9)],s:floor(Math.random()*3),r:[0,1,1,1,2,2][floor(Math.random()*6)]});
function kickStep(){const K=G.kick,a=G.me,go=floor(Math.random()*4),d=REACH[1][0],h1=a.h+(go==0?-1:go==1?1:0)*pick(.35,.7),f=fwd(a.h),P1=go<2?sub(add(a.P,mul(f,d)),mul(fwd(h1),d)):add(a.P,mul(f,(go==2?1:-1)*pick(8,14)));
  K.step={P0:a.P,h0:a.h,P1,h1,first:go==0?'R':go==1?'L':coin(.5)?'R':'L',feet:kickStance(P1,h1)}}
const kickStance=(P,h)=>Object.fromEntries([...'RL'].map(s=>[s,{p:add(add(P,mul(side(h),out(s)*5.5)),mul(fwd(h),out(s)*2)),h:h+out(s)*.12}]));
function planKick(from){                      // choose the leg and work out how far he has to stretch. His feet stay where they are (John, 2026-12-25)
  const K=G.kick,a=G.me,aim=K.form?{h:K.kind=='front'?2:3,s:1,r:1}:G.flow?kickAim():nextAim(),k=KICK[G.flow?(coin(.5)?'front':'round'):K.kind],s=from?from.s:G.flow?(coin(.65)?(K.used=='R'?'L':'R'):K.used||'R'):K.leg!='both'?K.leg:K.used=='R'?'L':'R';K.used=s;
  const o=other(s),[dist,wide]=REACH[aim.r],H=HEIGHT[aim.h][1],T=add(add(add(a.P,mul(fwd(a.h),dist)),mul(side(a.h),SIDE[aim.s][1]*wide)),V(0,H,0)),F1=a.feet[o].p,mid=add(F1,mul(side(a.h),out(s)*2.6));if(K.form)T.splice(0,3,...add(add(mid,mul(fwd(a.h),41)),V(0,H,0)));const h=atan2(T[0]-mid[0],T[2]-mid[2]),f=fwd(h);
  let go=0,hipY=36.2,rise=0,yaw=k.yaw[1],P=mid;
  for(let i=0;i<30;i++){                      // the hips drive forward over the standing foot until the straight leg reaches. The standing leg slants, and the heel comes up
    const x=max(go,0);yaw=k.yaw[1]+.018*x;rise=3.4*smooth(clamp((x-3)/9,0,1));P=add(mid,mul(f,go));const own=add(P,ry(V(-out(s)*3.7,0,0),h-out(s)*yaw*1.5));hipY=min(36.2,3.2+rise+sqrt(max(34.3**2-flat(own,add(F1,mul(f,rise*.25)))**2,400)));
    const hip=add(P,ry(V(out(s)*3.7,0,0),h-out(s)*yaw*1.5)),want=span(k,34.2,H-hipY);go=clamp(go+.7*(flat(T,hip)-want),-4,20)}
  return{s,o,k,aim,T,h,F1,go,lean:[k.lean(H)[0],min(.5,k.lean(H)[1]+.014*max(go,0))],tip:k.tip(H),hit:{P,yaw,rise,crouch:35-hipY},fh:h-out(s)*.3}}
function rest(i,p){                            // the body at a chamber (1 and 3) or at the hit (2)
  const c=i==2?1:0,mid=add(p.F1,mul(side(G.me.h),out(p.s)*2.6)),o=out(p.s);
  return{h:p.h,P:c?p.hit.P:add(mid,mul(fwd(p.h),-.8)),lean:p.lean[c],tip:-o*p.tip[c],crouch:c?p.hit.crouch:-.2,yaw:-o*(c?p.hit.yaw:p.k.yaw[0]),rise:c?p.hit.rise:0}}
const hipOf=(b,s)=>add(add(b.P,ry(V(out(s)*3.7,0,0),b.h+b.yaw*1.5)),V(0,35-b.crouch,0));
function legAt(i,p){                          // leg angles in the chamber or at the hit
  const H=hipOf(rest(i,p),p.s),k=p.k,az=atan2(p.T[0]-H[0],p.T[2]-H[2]),X=flat(p.T,H),Y=p.T[1]-H[1],e=atan2(Y,X);
  if(i!=2)return{az,roll:k.roll,...k.chamber(e),ft:k.foot[0]};
  const tx=k.flat?X:hypot(X,Y),ty=k.flat?Y:0;let sh=k.flat?e:0,th=0,bend=.06;
  for(let n=0;n<14;n++){const g=sh+k.foot[1],x=tx-k.toe*cos(g),y=ty-k.toe*sin(g),r=min(hypot(x,y),34.75),d=atan2(y,x),c=acos(clamp(r/(2*LEG),-1,1));th=d+c;bend=2*c;sh=th-bend}
  return{az,el:k.flat?0:e,roll:k.roll,th,bend,ft:k.foot[1]}}
const blendLeg=(a,b,w,t=w,g=w)=>({az:a.az+wrap(b.az-a.az)*w,el:mix(a.el,b.el,w),roll:mix(a.roll,b.roll,w),th:mix(a.th,b.th,t),bend:mix(a.bend,b.bend,g),ft:mix(a.ft,b.ft,g)});
function raised(H,L,s){const f=fwd(L.az),p=plane(f,L.el),q=add(mul(plane(f,L.el+PI/2),cos(L.roll)),mul(side(L.az),-out(s)*sin(L.roll))),at=g=>add(mul(p,cos(g)),mul(q,sin(g))),K=add(H,mul(at(L.th),LEG)),A=add(K,mul(at(L.th-L.bend),LEG)),g=L.th-L.bend+L.ft;return{H,K,A,h:L.az,d:at(g),n:at(g+PI/2)}}
function stand(H,A,fh,s,pole,w=0){            // a leg that carries weight, or is on its way up
  const x=A[0]-H[0],z=A[2]-H[2],r=hypot(x,z),m=sqrt(max(34.6**2-(A[1]-H[1])**2,1));if(r>m)A=V(H[0]+x*m/r,A[1],H[2]+z*m/r);
  const q=sub(A,H),n=min(len(q),34.7),d=nrm(q),b=sqrt(max(LEG*LEG-n*n/4,0));let k=ry(V(out(s)*.2,0,1),fh);if(w)k=add(mul(k,1-w),mul(pole,w));k=nrm(sub(k,mul(d,dot(k,d))));return{H,K:add(add(H,mul(d,n/2)),mul(k,b)),A,h:fh+out(s)*.24}}
{const begin0=begin,land0=land,body0=body;
begin=function(){const K=G.kick;if(!K)return begin0();
  if(K.at==0&&G.flow&&!K.stepped&&coin(.4)){kickStep();K.stepped=true;K.to=0;K.pre=0;const a=G.me,q=K.step;G.dur=BEAT;a.plan={foot:null,P0:q.P0,P1:q.P1,h0:q.h0,h1:q.h1,lead0:a.lead,lead1:a.lead,mv:''};G.moving=true;G.u=0;return}
  K.stepped=false;if(K.at==0){K.p=planKick();K.run=G.flow&&coin(.45)?1+coin(.35):0;K.to=1;K.pre=0}
  else if(K.at==3&&(G.flow?K.run-->0:!K.tap&&K.leg==K.p.s)){const p=K.p;K.q=p;K.p=planKick(p);K.to=2;K.pre=K.p.k!=p.k||K.p.aim.h!=p.aim.h||K.p.aim.s!=p.aim.s?.42:0}      // again, without touching the floor
  else{K.to=(K.at+1)%4;K.pre=0}
  G.dur=BEAT*(K.to==2?.5/(1-K.pre):K.at==2?.5:1);      // turning to a new target comes before the kick and doesn't slow it
  G.T=K.p.T;G.next=K.p.aim;const a=G.me;a.plan={foot:null,P0:a.P,P1:a.P,h0:a.h,h1:a.h,lead0:a.lead,lead1:a.lead,mv:''};G.moving=true;G.u=0};
land=function(){const K=G.kick;if(!K)return land0();const p=K.p,a=G.me;if(K.step){const q=K.step;K.step=null;a.P=q.P1;a.h=q.h1;a.feet=q.feet;K.home={P:q.P1,h:q.h1};G.count++;G.u=0;G.moving=false;G.landed=G.clock;return}
  K.at=K.to;K.q=null;G.count++;G.u=0;G.moving=false;G.landed=G.clock;
  if(K.at==2){G.hits.push({t:G.clock,p:p.T,s:p.s,slice:false,run:[],feet:[]});if(G.hits.length>4)G.hits.shift();onHit(p.s,2)}
  if(K.at==0){G.hits.push({t:G.clock-.34,p:p.T,s:p.s,slice:false,run:[],feet:[{p:a.feet[p.s].p,s:p.s}]})}};
const guard=(s,t)=>{const o=arm([-6.8,51.5+t,11,.08,.84,.54,.25],0);return s=='R'?o:flip(o)};
function kickBody(a){
  const K=G.kick,p=K.p,go=G.moving,i=K.at,j=go?K.to:i,u=go?G.u:0,again=go&&i==3&&j==2,walk=go&&K.step,up=go&&i==0&&!walk,down=go&&j==0&&!walk,old=again?K.q:p;
  const wk=walk?smooth(u):0,floor={...(walk?{h:walk.h0+(walk.h1-walk.h0)*wk,P:add(walk.P0,mul(sub(walk.P1,walk.P0),wk))}:K.home),lean:0,tip:0,crouch:K.home.crouch||1.9,yaw:K.home.yaw||0,rise:0},A=walk||!p||!i?floor:rest(i,old),B=!go?A:j?rest(j,p):floor;
  // The hit snaps: slow to leave, fast to land. The way back leaves fast
  const v=again?clamp((u-K.pre)/(1-K.pre),0,1):u,snap=.25*v+.75*v**2.6;
  const w=!go?0:j==2?(again&&K.pre?.45*smooth(clamp(u/K.pre,0,1))+.55*snap:snap):i==2?1-(.25*(1-u)+.75*(1-u)**2.6):smooth(u),M=(x,y)=>mix(x,y,w),b={h:A.h+wrap(B.h-A.h)*w,lean:M(A.lean,B.lean),tip:M(A.tip,B.tip),crouch:M(A.crouch,B.crouch)-tall(),yaw:M(A.yaw,B.yaw),rise:M(A.rise,B.rise),P:add(A.P,mul(sub(B.P,A.P),w))};
  const bow=v=>{const c=cos(b.lean),s=sin(b.lean),y=v[1]*c+v[2]*s,z=v[2]*c-v[1]*s,C=cos(b.tip),S=sin(b.tip);return V(v[0]*C+y*S,y*C-v[0]*S,z)},turn=v=>ry(bow(v),b.h),W=v=>add(add(turn(sub(v,V(0,35,0))),b.P),V(0,35-b.crouch,0));      // leans back, and tips away from the kicking leg
  const J={feet:{},h:b.h,tw:b.h+b.yaw,P:b.P,gaze:null,at:v=>W(ry(v,b.yaw))};
  for(const s of'RL'){const o=guard(s,.35*sin(G.clock*2.2)),n=wantTurn(s=='R'?o:flip(o),V(-1,-.1,.3),1).n,N=s=='R'?nrm(n):flip({n:nrm(n)}).n;J[s]={N:turn(ry(N,b.yaw))};for(const k in o)J[s][k]=J.at(o[k])}
  if(K.form){const U=formArms(K,go,u),q=b.yaw-(K.home.yaw||0)*(1-U.w),t=q+U.yaw;J.tw=b.h+t;J.at=v=>W(ry(v,t));for(const s of'RL'){J[s]={};for(const k in U[s])J[s][k]=typeof U[s][k]!='object'?U[s][k]:k=='D'||k=='N'?turn(ry(U[s][k],q)):W(ry(U[s][k],q))}}
  J.eye=W(V(0,68,-9));J.look=b.h;
  for(const s of'RL'){const H=hipOf(b,s),foot=a.feet[s];
    if(walk){const e=clamp(s==walk.first?u/.55:(u-.45)/.55,0,1),t=walk.feet[s],w=smooth(e);J.feet[s]=stand(H,add(add(foot.p,mul(sub(t.p,foot.p),w)),V(0,3.2+2.8*sin(PI*e),0)),foot.h+(t.h-foot.h)*w,s);continue}
    if(!p||s!=p.s||(!i&&!go)){                // standing. The foot stays put; in a long stretch the heel comes up and he is on the ball of the foot
      const own=p&&s==p.o,near=own?(up?w:down?1-w:i||go?1:0):0,to=own?(again?K.q.fh+wrap(p.fh-K.q.fh)*w:p.fh):foot.h,hd=foot.h+wrap(to-foot.h)*near,r=own?b.rise:0,g=Math.asin(r/6),fd=fwd(hd+out(s)*.24),L=stand(H,add(add(foot.p,V(0,3.2+r,0)),mul(fd,6*(1-cos(g)))),hd,s);
      if(r>.01){L.d=plane(fd,-g);L.n=plane(fd,PI/2-g)}J.feet[s]=L;continue}
    if(up||down){                             // floor to chamber, and chamber to floor
      const q=up?u:1-u,Hc=hipOf(rest(1,p),s),C=raised(Hc,legAt(1,p),s),F0=foot,F=add(F0.p,V(0,3.2,0)),e=smooth(q),Q=v=>add(add(mul(F,(1-v)**2),mul(mid,2*v*(1-v))),mul(C.A,v*v)),mid=add(mul(add(F,C.A),.5),V(0,1.5+max(0,(C.A[1]-F[1])*.18),0));
      const k=smooth(clamp(q*1.15,0,1)),fh=F0.h+wrap(p.h-F0.h)*k,L=stand(H,add(Q(e),mul(sub(H,Hc),e)),fh,s,nrm(sub(C.K,mul(add(Hc,C.A),.5))),smooth(clamp(q*1.4-.4,0,1)));
      if(q>0){const t=smooth(clamp((q-.3)/.7,0,1)),dr=-.55*sin(PI*clamp(q*1.1,0,1))*(1-t),f=fwd(fh+out(s)*.24*(1-t));L.d=nrm(add(mul(plane(f,dr),1-t),mul(C.d,t)));const n=add(mul(plane(f,dr+PI/2),1-t),mul(C.n,t));L.n=nrm(sub(n,mul(L.d,dot(n,L.d))))}
      J.feet[s]=L;continue}
    let L=legAt(i,old);                       // in the air: blend the angles. The thigh leads and the shin follows
    if(go){if(j==2){if(K.pre)L=blendLeg(L,legAt(1,p),smooth(clamp(u/K.pre,0,1)));L=blendLeg(L,legAt(2,p),snap,1-(1-v)**1.7,v**2.3)}else L=blendLeg(L,legAt(j,p),w,u**1.7,1-(1-u)**2.3)}
    J.feet[s]=raised(H,L,s)}
  J.toe=p&&!walk&&J.feet[p.s].d&&go&&(j==2||i==2)?add(J.feet[p.s].A,mul(J.feet[p.s].d,p.k.toe)):null;J.leg=p&&p.s;return J}
body=function(a){let J=G.kick&&a===G.me?kickBody(a):body0(a);const B=a===G.me&&G.blend;
  if(B){const e=smooth(clamp((G.clock-B.t)/.4,0,1));if(e>=1)G.blend=null;else for(const s of'RL'){for(const k of['S','E','F','B','T'])if(B.J[s][k]&&J[s][k])J[s][k]=add(mul(B.J[s][k],1-e),mul(J[s][k],e));for(const k of'HKA')J.feet[s][k]=add(mul(B.J.feet[s][k],1-e),mul(J.feet[s][k],e))}}
  return J}}
