// Kicks. Four counts: chamber, hit, chamber, floor (John, 2026-12-24). Aimed at the same 45 targets as the sticks.
// A kick is stored as two leg angles, how high the thigh is and how far the knee is bent, in the upright plane that runs from the hip to the target. Aiming sets the angles, so nothing is stored per target.
const LEG=17.4,TOE=6,KICK={front:{name:'Front kick',
  chamber:e=>({th:clamp(.16+.62*e,-.12,.72),bend:1.86}),      // knee toward the target, heel up beside the other knee
  hit:e=>({bend:.06}),foot:[PI/2-.1,.62]}};                    // foot against the shin: square in the chamber; at the hit the toes pull back and the ball of the foot lands
const UPV=V(0,1,0),plane=(f,g)=>add(mul(f,cos(g)),mul(UPV,sin(g))),EV=[0,1,2,1];      // the four resting places: floor, chamber, hit, chamber
function setKick(leg){                        // 'R', 'L', 'both', or null to go back to the sticks
  if(leg&&G.kick){G.kick.leg=leg;return}
  if(!leg==!G.kick)return;const a=G.me,J=body(a);
  if(leg){if(G.twelve)setTwelve(null);if(G.foe)setPartner(false);G.kick={leg,s:leg=='L'?'L':'R',at:0,P:[...a.P]};G.count=12*Math.ceil((G.count+1)/12)-1;G.z=min(G.z,1)}
  else{G.kick=null;G.count=6*Math.ceil((G.count+1)/6)-1;a.plan=null;reset()}
  G.r0=G.r1=0;G.dur=1;G.moving=false;G.u=0;G.hits=[];G.fade=null;a.trail={R:[],L:[]};G.blend={t:G.clock,J}}
function span(r,y){let a=-1.4,b=1.35;for(let i=0;i<24;i++){const g=(a+b)/2;r*sin(g)+TOE*sin(g+KICK.front.foot[1])<y?a=g:b=g}return r*cos(a)+TOE*cos(a+KICK.front.foot[1])}      // how far ahead of the hip the ball of the foot is, for a leg this long hitting this high
function planKick(){                          // choose the leg, the standing foot and the leg angles for this target
  const K=G.kick,a=G.me,aim={...G.aim};if(K.leg!='both')K.s=K.leg;else K.s=K.used=='R'?'L':'R';K.used=K.s;
  const s=K.s,o=other(s),f0=fwd(a.h),R=RANGE[aim.r],T=add(add(add(a.P,mul(f0,R.dist)),mul(side(a.h),SIDE[aim.s][1]*R.wide)),V(0,HEIGHT[aim.h][1],0)),sx=s=='R'?-3.7:3.7;
  let F=a.feet[o].p,h=a.h,q;
  for(let i=0;i<14;i++){                      // the body stands over the other foot and turns to face the target
    const mid=add(F,mul(side(h),s=='R'?-2.6:2.6));h=atan2(T[0]-mid[0],T[2]-mid[2])-sx*.012;const f=fwd(h),y=T[1]-36.2;
    const pel=add(mid,mul(f,.6)),hip=add(pel,mul(side(h),sx)),want=span(34.2,y),have=flat(T,hip),near=span(aim.r?33.8:30.5,y);
    const move=have>want?have-want:have<near?have-near:0;if(abs(move)>.02)F=add(F,mul(f,move));q={f,h}}
  const step=flat(F,a.feet[o].p)>.4;
  K.p={s,o,aim,T,h,F1:step?F:a.feet[o].p,step,lean:[0,.07,clamp(.12+(HEIGHT[aim.h][1]-36)*.011,.05,.42),.09]};
  G.T=T;G.next=aim}
function kickRest(i){                          // everything about the body at one of the four resting places, except the kicking leg
  const K=G.kick,p=K.p,a=G.me;if(!i||!p)return{h:a.h,P:a.P,lean:0,crouch:1.9,yaw:0};const f=fwd(p.h),mid=add(p.F1,mul(side(p.h),p.s=='R'?-2.6:2.6));
  return{h:p.h,P:add(mid,mul(f,i==2?.6:-.8)),lean:p.lean[i],crouch:i==2?-1.2:-.2,yaw:(p.s=='R'?-1:1)*(i==2?.16:.05)}}
function hipOf(b,s){return add(add(b.P,ry(V(s=='R'?-3.7:3.7,0,0),b.h+b.yaw*1.5)),V(0,35-b.crouch,0))}
function legAt(i){                             // leg angles in the chamber or at the hit
  const p=G.kick.p,b=kickRest(i),H=hipOf(b,p.s),k=KICK.front,az=atan2(p.T[0]-H[0],p.T[2]-H[2]),f=fwd(az),X=flat(p.T,H),Y=p.T[1]-H[1],e=atan2(Y,X);
  if(i!=2)return{az,...k.chamber(e),ft:k.foot[0]};
  let sh=e,th=e,bend=.06;for(let n=0;n<14;n++){const g=sh+k.foot[1],x=X-TOE*cos(g),y=Y-TOE*sin(g),r=min(hypot(x,y),34.75),d=atan2(y,x),c=acos(clamp(r/(2*LEG),-1,1));th=d+c;bend=2*c;sh=th-bend}
  return{az,th,bend,ft:k.foot[1]}}
{const begin0=begin,land0=land,body0=body;
begin=function(){const K=G.kick;if(!K)return begin0();if(K.at==0)planKick();G.me.plan={foot:null,P0:G.me.P,P1:G.me.P,h0:G.me.h,h1:G.me.h,lead0:G.me.lead,lead1:G.me.lead,mv:''};G.moving=true;G.u=0};
land=function(){const K=G.kick;if(!K)return land0();const p=K.p;K.at=(K.at+1)%4;G.count++;G.u=0;G.moving=false;G.landed=G.clock;
  if(K.at==2){G.hits.push({t:G.clock,p:p.T,s:p.s,slice:false,run:[],feet:[]});if(G.hits.length>4)G.hits.shift();onHit(p.s,2)}
  if(K.at==0)G.hits.push({t:G.clock-.34,p:p.T,s:p.s,slice:false,run:[],feet:[{p:G.me.feet[p.s].p,s:p.s}]})};
const guard=(s,t)=>{const o=arm([-6.8,51.5+t,11,.08,.84,.54,.25],0);return s=='R'?o:flip(o)};
function kickBody(a){
  const K=G.kick,p=K.p,go=G.moving,i=K.at,j=(i+1)%4,u=go?G.u:0,floorUp=go&&i==0,floorDown=go&&i==3;
  // when things happen inside a count: the standing foot steps first, then the knee comes up; coming down it is the other way round
  const st=!p||!p.step?0:floorUp?smooth(clamp(u/.5,0,1)):floorDown?1-smooth(clamp((u-.52)/.48,0,1)):i==0?0:1,late=p&&p.step?.36:0,lift=floorUp?clamp((u-late)/(1-late),0,1):floorDown?clamp(u/(1-late),0,1):u;
  // the hit snaps: slow to leave, fast to land. The way back leaves fast
  const w=!go?0:i==1?.25*u+.75*u**2.6:i==2?1-(.25*(1-u)+.75*(1-u)**2.6):smooth(u),A=kickRest(i),B=go?kickRest(j):A,M=(x,y)=>mix(x,y,w),b={h:M(A.h,B.h),lean:M(A.lean,B.lean),crouch:M(A.crouch,B.crouch),yaw:M(A.yaw,B.yaw),P:add(A.P,mul(sub(B.P,A.P),w))};
  const li=v=>{const c=cos(b.lean),s=sin(b.lean),y=v[1]-35;return V(v[0],35+y*c,v[2]-y*s)},W=v=>add(add(ry(li(v),b.h),b.P),V(0,-b.crouch,0)),turn=v=>{const c=cos(b.lean),s=sin(b.lean);return ry(V(v[0],v[1]*c+v[2]*s,v[2]*c-v[1]*s),b.h)};
  const J={feet:{},h:b.h,tw:b.h+b.yaw,P:b.P,gaze:null,at:v=>W(ry(v,b.yaw))};
  for(const s of'RL'){const o=guard(s,.35*sin(G.clock*2.2)),n=wantTurn(s=='R'?o:flip(o),V(-1,-.1,.3),1).n,N=s=='R'?nrm(n):flip({n:nrm(n)}).n;J[s]={N:turn(ry(N,b.yaw))};for(const k in o)J[s][k]=J.at(o[k])}
  J.eye=W(V(0,68,-9));J.look=b.h;
  for(const s of'RL'){const H=hipOf(b,s),kick=p&&s==p.s&&(i||go);
    if(!kick){const F=p&&s==p.o&&st?add(a.feet[s].p,mul(sub(p.F1,a.feet[s].p),st)):a.feet[s].p,moving=p&&s==p.o&&p.step&&(floorUp||floorDown)&&st>0&&st<1,fh=p&&s==p.o?mix(a.feet[s].h,p.h+(s=='L'?.3:-.3),i==0&&!go?0:i==0?st||w:i==3&&go?1-smooth(clamp((u-.5)*2,0,1)):1):a.feet[s].h;
      J.feet[s]=stand(H,add(F,V(0,3.2+(moving?2.6*sin(PI*st):0),0)),fh,s);continue}
    if(i==1||i==2||(i==3&&!go)){           // in the air: blend the angles
      const a0=legAt(i),a1=go?legAt(j):a0,g=go?(i==1?u**2.3:1-(1-u)**2.3):0,t=go?(i==1?1-(1-u)**1.7:u**1.7):0;J.feet[s]=raised(H,a0.az+wrap(a1.az-a0.az)*w,mix(a0.th,a1.th,t),mix(a0.bend,a1.bend,g),mix(a0.ft,a1.ft,g))}
    else{                                      // floor to chamber, and chamber to floor
      const q=floorUp?lift:1-lift,C0=legAt(1),Hc=hipOf(kickRest(1),s),up=raised(Hc,C0.az,C0.th,C0.bend,C0.ft),F=add(a.feet[s].p,V(0,3.2,0)),e=smooth(q);
      const mid=add(mul(add(F,up.A),.5),V(0,1.5+max(0,(up.A[1]-F[1])*.18),0)),Q=v=>add(add(mul(F,(1-v)**2),mul(mid,2*v*(1-v))),mul(up.A,v*v)),A0=add(Q(e),mul(sub(H,Hc),e)),k=smooth(clamp(q*1.15,0,1));
      const L=stand(H,A0,a.feet[s].h+wrap(C0.az-a.feet[s].h)*k,s,nrm(sub(up.K,mul(add(Hc,up.A),.5))),smooth(clamp(q*1.4-.4,0,1)));
      if(q>0){const f=fwd(a.feet[s].h+(s=='L'?.24:-.24)+wrap(C0.az-a.feet[s].h-(s=='L'?.24:-.24))*k),dr=.55*sin(PI*clamp(q*1.1,0,1)),g0=atan2(up.d[1],hypot(up.d[0],up.d[2])),g=g0*smooth(clamp((q-.3)/.7,0,1))-dr;L.d=plane(f,g);L.n=plane(f,g+PI/2)}
      J.feet[s]=L}}
  J.toe=p&&J.feet[p.s].d&&(i==1||i==2)?add(J.feet[p.s].A,mul(J.feet[p.s].d,TOE)):null;J.leg=p&&p.s;return J}
function stand(H,A,fh,s,pole,w=0){const x=A[0]-H[0],z=A[2]-H[2],r=hypot(x,z),m=sqrt(max(34.6**2-(A[1]-H[1])**2,1));if(r>m)A=V(H[0]+x*m/r,A[1],H[2]+z*m/r);
  const q=sub(A,H),n=min(len(q),34.7),d=nrm(q),b=sqrt(max(LEG*LEG-n*n/4,0));let k=ry(V(s=='L'?.2:-.2,.0,1),fh);if(w)k=add(mul(k,1-w),mul(pole,w));k=nrm(sub(k,mul(d,dot(k,d))));return{H,K:add(add(H,mul(d,n/2)),mul(k,b)),A,h:fh+(s=='L'?.24:-.24)}}
function raised(H,az,th,bend,ft){const f=fwd(az),K=add(H,mul(plane(f,th),LEG)),A=add(K,mul(plane(f,th-bend),LEG));return{H,K,A,h:az,d:plane(f,th-bend+ft),n:plane(f,th-bend+ft+PI/2)}}
body=function(a){let J=G.kick&&a===G.me?kickBody(a):body0(a);const B=a===G.me&&G.blend;
  if(B){const e=smooth(clamp((G.clock-B.t)/.4,0,1));if(e>=1)G.blend=null;else for(const s of'RL'){for(const k of['S','E','F','B','T'])if(B.J[s][k]&&J[s][k])J[s][k]=add(mul(B.J[s][k],1-e),mul(J[s][k],e));for(const k of'HKA')J.feet[s][k]=add(mul(B.J.feet[s][k],1-e),mul(J.feet[s][k],e))}}
  return J}}
