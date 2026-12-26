// The 12 angles: one stick in the right hand, a live left hand, and footwork of their own. Poses come from twelve-data.js.
// Every angle connects to every other one, so a sequence is any path through the 12.
// how the back of the hand faces as each angle lands: palm up on 1 3 5 7 9, palm down on 2 4 6 10, thumb up on 8 11 12
const PALM=[null,V(-1,-1,0),V(-.6,1,0),V(-.2,-1,0),V(-.2,1,0),V(-.2,-1,0),V(-.45,1,0),V(.1,-1,0),V(-1,-.1,0),V(-.35,-1,0),V(-.3,1,0),V(-1,-.2,0),V(-1,-.1,0),V(-.1,-1,0),V(-.1,1,0)];
const SEQ={all:n=>n%12+1,'1-2':n=>n==1?2:1,'9-10':n=>n==9?10:9,'8-9':n=>n==8?9:8,fan:n=>n==13?14:13,free:n=>{let k;do k=1+floor(Math.random()*12);while(k==n);return k}};
// what lands (w: 0 butt, 1 tip), the section to highlight, the lead foot (R, L, E even), how the weight rocks at the hit
const ANG=[null,
  {w:.85,sec:[.75,1],lead:'R',rock:4},{w:.65,sec:[.5,.8],lead:'R',rock:-2},{w:.75,sec:[.6,.9],lead:'R',rock:3},{w:.75,sec:[.6,.9],lead:'L',rock:-1},
  {w:1,sec:[.9,1],lead:'R',rock:4},{w:1,sec:[.9,1],lead:'E',rock:1},{w:1,sec:[.9,1],lead:'R',rock:3},{w:.8,sec:[.65,.95],lead:'R',rock:-1},
  {w:.75,sec:[.6,.9],lead:'L',rock:4},{w:.75,sec:[.6,.9],lead:'L',rock:-4},{w:.85,sec:[.7,1],lead:'L',rock:4},{w:.8,sec:[.65,.95],lead:'L',rock:4},
  {w:.8,sec:[.65,.95],rock:2,name:'palm up'},{w:.8,sec:[.65,.95],rock:2,name:'palm down'}];      // 13 and 14, the horizontal abanico: right side of the target, then left
// Flow through the 12 angles: short combinations in any order, 4-8-4-2-12 among them, turning a little as he goes
const COMBO=[[1,2],[1,2,3,4],[9,10],[8,9],[8,9,10],[4,8,4,2,12],[11,12],[5,6,7],[9,10,11,12],[3,4,1,2],[5,6,7,8],[1,2,5],[3,4,6],[13,14,13,14]];
function flow12(T){if(!T.line||!T.line.length){let q;do q=COMBO[floor(Math.random()*COMBO.length)];while(q[0]==T.at||q==T.last);T.last=q;T.line=[...q];T.turn=coin(.6)?pick(-.32,.32):0}return T.line.shift()}
function steps(n,R,L){                        // John's footwork. Takes and returns how far forward each foot is, and whether both hop
  const lead=R>L+4?'R':L>R+4?'L':'E';let r=R,l=L,hop=false;
  if(n>12)return{R,L,hop};
  if(n==1){if(lead=='R'){r=R+14;l=r-26;hop=true}else r=L+23}                  // long lunge
  else if(n==2){if(lead=='R'){r=R-15;l=r-14;hop=true}else if(lead=='L')l=R-14;else l=R-14}      // hop back, defensive
  else if(n==3){if(lead=='R'){r=R+14;l=r-16;hop=true}else r=L+16}             // hop forward
  else if(n==4){if(lead!='L')r=L-16}                                          // the right foot steps back
  else if(n==5||n==7){if(lead=='R'){r=R+6;l=r-16;hop=true}else r=L+16}        // the right foot steps in
  else if(n==6){if(lead=='L')r=L;else l=R}                                    // feet come level
  else if(n==8){if(lead!='R')l=R-14}                                          // stay on the right foot while the stick wraps
  else if(n==10){if(lead!='L')r=L-16}                                         // rock back
  else if(lead!='L')l=R+16;                                                   // 9 steps through under the stick, 11 and 12 stay forward
  return{R:r,L:l,hop}}
const pose12=(c,u)=>rawPose(c,c.warp?c.warp(u*c.D):u*c.D);
const rawPose=(c,x)=>{const t=c.t,n=t.length;let i=1;while(i<n-3&&x>t[i+1])i++;const dt=t[i+1]-t[i],q=(x-t[i])/dt,q2=q*q,q3=q2*q,o=[],K=c.K;
  for(let j=0;j<12;j++){const M=k=>{const a=t[k]-t[k-1],b=t[k+1]-t[k];return((K[k][j]-K[k-1][j])/a*b+(K[k+1][j]-K[k][j])/b*a)/(a+b)};o[j]=(2*q3-3*q2+1)*K[i][j]+(q3-2*q2+q)*dt*M(i)+(3*q2-2*q3)*K[i+1][j]+(q3-q2)*dt*M(i+1)}return o};
// 8, 11 and 12 wind up in a circle. The last part is paced by how far the tip travels, so it keeps speeding up until it lands
const WIND={8:.88,11:.8,12:.72,13:.95,14:.95};
function speedUp(c,w){const x0=c.D-w,N=48,S=[0];let p=null;for(let i=0;i<=N;i++){const o=rawPose(c,x0+w*i/N),q=add(V(o[0],o[1],o[2]),mul(nrm(V(o[3],o[4],o[5])),27));if(p)S.push(S[i-1]+len(sub(q,p)));p=q}
  return x=>{if(x<=x0||x>=c.D)return x;const v=(x-x0)/w,s=S[N]*(c.b>12?.7*v+.3*v*v:.3*v+.7*v**2.3);let i=1;while(i<N&&S[i]<s)i++;return x0+w*(i-1+(s-S[i-1])/max(S[i]-S[i-1],1e-6))/N}}
function clip12(a,b){const A=TWELVE.hit[a],B=TWELVE.hit[b],[D,m]=TWELVE.clip[a+'>'+b];const c={a,b,D,t:[-A[0],0,A[3],...m.map(q=>q[0]),D-B[0],D,D+B[3]],K:[A[1],A[2],A[4],...m.map(q=>q[1]),B[1],B[2],B[4]]};if(a>12){c.t[0]=-c.t[2];c.K[0]=A[2].map((v,i)=>2*v-A[4][i])}if(b>12){c.t[c.t.length-1]=D+B[0];c.K[c.K.length-1]=B[2].map((v,i)=>2*v-B[1][i])}if(WIND[b])c.warp=speedUp(c,WIND[b]);return c}
function arms12(o){const y=o[11],R=arm(o,y),L=flip(arm([-o[7],o[8],o[9],0,0,1,o[10]],-y)),f=nrm(sub(L.F,L.E));return{R,L:{S:L.S,E:L.E,F:L.F,D:nrm(add(mul(f,.75),V(-.1,.55,.25)))},yaw:y}}
const crouch=g=>1.9+max(0,g-14)*.24;
// loose (0 to 1) is for lessons, when he leaves the stored move to stand on guard
function turn12(c,u,R,loose){const want=u=>{const x=u*c.D,a=nearHit(x),b=nearHit(c.D-x);return wantTurn(arm(pose12(c,u),pose12(c,u)[11]),add(mul(nrm(PALM[c.a]),a),mul(nrm(PALM[c.b]),b)),max(a,b)*5)};
  c.turn||=planTurn(want,14);const d=stickDir(R),n=c.turn(u,d);return loose?nrm(add(mul(n,1-loose),mul(nrm(wantTurn(R,n,0).n),loose))):n}
function setTwelve(seq){                      // turn the 12 angles on, change the sequence, or (null) go back to two sticks
  if(seq&&G.twelve){G.twelve.seq=seq;return}
  const a=G.me;G.fade={t:G.clock,J:body(a)};G.moving=false;G.u=0;a.trail={R:[],L:[]};G.hits=[];
  if(seq){if(G.foe)setPartner(false);G.twelve={seq,at:12,to:0,want:0,clip:clip12(12,1),pose:0,rock:0};G.count=12*Math.ceil((G.count+1)/12)-1;const m=mul(add(a.feet.R.p,a.feet.L.p),.5);a.P=V(m[0],0,m[2]);G.twelve.P=a.P;G.dur=1}
  else{G.twelve=null;G.dur=1;G.count=6*Math.ceil((G.count+1)/6)-1;const m=mul(add(a.feet.R.p,a.feet.L.p),.5);a.P=V(m[0],0,m[2]);a.lead=dot(sub(a.feet.R.p,a.feet.L.p),fwd(a.h))>0?'R':'L';a.plan=null;reset()}}
{const begin6=begin,land6=land,body6=body;
begin=function(){const T=G.twelve;if(!T)return begin6();
  const a=G.me,n=T.to=T.want||(G.flow?flow12(T):SEQ[T.seq](T.at));T.want=0;T.clip=clip12(T.at,n);G.dur=T.clip.D;const g=ANG[n],h1=a.h+(G.move=='l'?-.3:G.move=='r'?.3:G.flow?T.turn||0:0),f=fwd(h1),z=s=>dot(sub(a.feet[s].p,a.P),f),q=steps(n,z('R'),z('L')),to={};
  const mid=(q.R+q.L)/2,off=mul(side(h1),dot(sub(mul(add(a.feet.R.p,a.feet.L.p),.5),a.P),side(h1))*.0);
  for(const s of'RL'){const p=add(add(add(a.P,mul(f,q[s])),mul(side(h1),s=='R'?-LAT:LAT)),off);to[s]=flat(p,a.feet[s].p)>3?p:null}
  a.plan={foot:null,moves:to,from:{R:a.feet.R,L:a.feet.L},hop:q.hop,through:n==9,P0:a.P,P1:add(a.P,mul(f,mid)),r0:T.rock,r1:g.rock,h0:a.h,h1,g0:abs(z('R')-z('L')),g1:abs(q.R-q.L),mv:''};
  G.moving=true;G.u=0;G.T=target12();G.next={...G.aim,r:1}};
land=function(){const T=G.twelve;if(!T)return land6();
  const a=G.me,p=a.plan,feet=[];for(const s of'RL')if(p.moves[s]){a.feet[s]={p:p.moves[s],h:p.h1};feet.push({p:p.moves[s],s})}else a.feet[s]={p:a.feet[s].p,h:p.h1};a.P=p.P1;a.h=p.h1;T.rock=p.r1;T.at=T.to;T.ready=false;T.clip=clip12(T.at,SEQ.all(T.at));
  G.count++;G.u=0;G.moving=false;G.hits.push({t:G.clock,p:G.T,s:'R',slice:false,run:[],feet});if(G.hits.length>4)G.hits.shift();G.landed=G.clock;onHit('R',1)};
body=function(a){
  let J;if(!G.twelve||a!==G.me)J=body6(a);else{
    const T=G.twelve,go=G.moving,p=go?a.plan:null,u=go?G.u:0,uf=T.uf??u,w=smooth(uf),h=go?mix(p.h0,p.h1,w):a.h,gap=k=>abs(dot(sub(a.feet.R.p,a.feet.L.p),fwd(a.h))),g=go?mix(p.g0,p.g1,w):gap(),rock=go?mix(p.r0,p.r1,w):T.rock,P=go?add(p.P0,mul(sub(p.P1,p.P0),w)):a.P;
    const near=u<.5?u:1-u,air=go&&p.hop?sin(PI*clamp((uf-.2)/.75,0,1)):0,up=add(V(0,tall()-crouch(g)-.8*exp(-((near/.16)**2))+1.3*air,0),mul(fwd(h),rock)),U=hold12(T.clip,u,R=>turn12(T.clip,u,R,max(T.loose||0,readyW(u))),T.mod||(o=>o)),W=v=>add(add(ry(v,h),P),up);
    J={feet:{},h,tw:h+U.yaw,P,gaze:null,at:v=>add(add(ry(ry(v,U.yaw),h),P),up)};
    for(const s of'RL')J[s]=Object.fromEntries(Object.entries(U[s]).map(([k,v])=>[k,typeof v!='object'?v:k=='D'||k=='N'?ry(v,h):W(v)]));
    J.eye=add(add(ry(V(0,68,-9),h),P),V(up[0],up[1]*.6,up[2]));J.look=h;
    const zf={},legs={};for(const s of'RL'){let F=a.feet[s].p,fh=a.feet[s].h,lift=0;if(go){const to=p.moves[s];if(to){const e=p.through?clamp((uf-.12)/.6,0,1):clamp((uf-.2)/.75,0,1),k=smooth(e);lift=(p.hop?2:3.4)*sin(PI*e);F=add(p.from[s].p,mul(sub(to,p.from[s].p),k))}fh=mix(a.feet[s].h,p.h1,w)}legs[s]={F,fh,lift};zf[s]=dot(F,fwd(h))}
    const hip=clamp((zf.R-zf.L)/16,-1,1)*.26+U.yaw*.35;
    for(const s of'RL'){const{F,fh,lift}=legs[s],H=add(add(ry(V(s=='R'?-3.7:3.7,35,0),h+hip),P),up);let K=add(F,V(0,3.2+lift,0));const x=K[0]-H[0],z=K[2]-H[2],q=hypot(x,z),r=sqrt(max(34.5**2-(K[1]-H[1])**2,1));if(q>r)K=V(H[0]+x*r/q,K[1],H[2]+z*r/q);
      const v=sub(K,H),n=min(len(v),34.7),d=nrm(v),b=sqrt(max(17.4**2-n*n/4,0));let k=ry(V(s=='L'?.25:-.25,0,1),fh);k=nrm(sub(k,mul(d,dot(k,d))));J.feet[s]={H,K:add(add(H,mul(d,n/2)),mul(k,b)),A:K,h:fh+(s=='L'?.24:-.24)}}}
  const f=a===G.me&&G.fade;if(f){const e=smooth(clamp((G.clock-f.t)/.45,0,1));if(e>=1)G.fade=null;else for(const s of'RL')for(const k in J[s])if(k!='D'&&k!='N'&&typeof J[s][k]=='object'&&f.J[s][k])J[s][k]=add(mul(f.J[s][k],1-e),mul(J[s][k],e))}
  return J}}
const sinSec=s=>{const a=G.me,h=G.moving&&s==striker(G.count+1)?a.B:s==striker(G.count)?a.A:null;return h&&h.lo&&h.w>.62?[h.w-.16,min(1,h.w+.1)]:RANGE[G.aim.r].sec};      // a low strike lands nearer the tip
let THEIRS=false;                             // while the partner is being drawn. In the game only the stick that is coming at you wears colour
const section=s=>THEIRS&&G.play&&s!=striker(G.count+1)?[2,2]:G.twelve?s=='L'?[2,2]:ANG[G.moving&&G.u>.5?G.twelve.to:G.twelve.at].sec:sinSec(s);     // the part of the stick that is meant to land
// an open hand given by where its fingers point (D). flat: laid against something, with the little finger toward out. Otherwise the fingers are a little hooked
function openHand(a,s,skin){const w=a.flat||0,f=nrm(sub(a.F,a.E)),D=nrm(a.D),o0=nrm(cross(D,f)),o1=nrm(w?add(mul(o0,1-w),mul(a.out,w)):o0),o=nrm(sub(o1,mul(D,dot(o1,D)))),d=mul(o,-1);
  fist({...a,F:add(a.F,mul(D,1.2)),N:s=='R'?cross(D,d):cross(d,D),open:mix(.72,1,w)},d,s,skin)}
// ---- the off hand in the 12 angles (John, 2026-12-25). For each angle: on the way in, at the hit, after it. Which way the palm faces, how open the hand is, how far it is cocked back to push
const GUARD=[V(-1,.1,.25),.75,0],PALMUP=V(-.1,1,-.15),UP=[PALMUP,.9,0],OFFH=[null,[UP,UP,UP],[UP,UP,UP],
  [UP,[PALMUP,.7,0],[PALMUP,.55,0]],[[V(0,-1,.1),.6,0],[V(0,-1,.1),.8,0],[V(0,-1,.2),.9,0]],          // 3 and 4: it catches going one way, turns over, and catches going back
  [[V(0,-.4,-1),0,0],[V(0,-.4,-1),0,0],[V(0,.1,1),1,.95]],                                             // 5: a fistful of shirt, pulled in; then the palm pushes away
  [GUARD,GUARD,GUARD],[GUARD,GUARD,GUARD],[GUARD,GUARD,GUARD],
  [[V(0,-1,.2),.9,0],[V(0,-1,.1),.9,0],[V(0,-1,0),.7,0]],[[V(-.3,-1,0),.6,0],GUARD,[V(-.2,-1,.2),.8,0]],
  [[V(0,-1,0),.95,0],[V(0,-1,0),.95,0],[V(0,-1,0),.95,0]],[[V(0,-.7,-.5),.5,0],[V(-.8,-.2,.4),.7,0],[V(0,-1,.25),1,.2]],      // 11: a flat palm on his own wrist. 12: hooked fingers rake down, then the palm pushes off
  [GUARD,GUARD,GUARD],[GUARD,GUARD,GUARD]],GRABS=[V(0,-.8,.6),1,.25],GRAB=[.56,.4],HIGH12=[V(0,-.1,1),1,.45];                    // 5: open while it reaches, closed this long before the stab lands
function offWish(c,u){const x=u*c.D,A=OFFH[c.a],B=OFFH[c.b],K=[[0,A[1]],[c.t[2],A[2]]],n=c.t.length;if(c.b==5)K.push([c.D-GRAB[0]-.16,GRABS],[c.D-GRAB[0],GRABS],[c.D-GRAB[1],B[0]]);else{if(c.b==12&&c.D-.84>c.t[2])K.push([c.D-.84,HIGH12]);K.push([c.t[n-3],B[0]])}K.push([c.D,B[1]]);
  let i=0;while(i<K.length-2&&x>K[i+1][0])i++;const[t0,p]=K[i],[t1,q]=K[i+1],w=smooth(clamp((x-t0)/max(t1-t0,.01),0,1));return{palm:add(mul(nrm(p[0]),1-w),mul(nrm(q[0]),w)),open:mix(p[1],q[1],w),cock:mix(p[2],q[2],w)}}
// the hand on arm L: N and D as for a fist, turned back at the wrist by cock
function handOn(L,n,w){const f=nrm(sub(L.F,L.E));n=nrm(sub(n,mul(f,dot(n,f))));const s=sin(w.cock),k=cos(w.cock);return{S:L.S,E:L.E,F:L.F,D:cross(f,n),N:nrm(sub(mul(n,k),mul(f,s))),open:w.open,bare:true}}
const offWant=(L,palm,w)=>wantBare(flip({S:L.S,E:L.E,F:L.F}),V(palm[0],-palm[1],-palm[2]),w);         // mirrored, like every left hand: the back of the hand is opposite the palm
function offHand(c,u,L){c.off||=planTurn(u=>offWant(arms12(pose12(c,u)).L,offWish(c,u).palm,3),4);const m=flip({S:L.S,E:L.E,F:L.F}),f=nrm(sub(m.F,m.E));return handOn(L,mx(c.off(u,f)),offWish(c,u))}
// the abanico needs something to bounce off: a ball on a stand, straight ahead at head height
function fanBall(){const T=G.twelve;if(!T||(T.at<13&&!(G.moving&&T.to>12)))return;const h=G.me.h,P=G.moving?G.me.plan.P1:G.me.P,o=add(add(P,mul(fwd(h),42.5)),V(0,58,0)),q=eye(o),g=eye(V(o[0],0,o[2])),k=q[3];if(q[2]>-7)return;
  c.lineCap='round';for(const[w,s]of[[1.9,INK],[1.1,'#8a5a34']]){c.beginPath();c.moveTo(g[0],g[1]);c.lineTo(q[0],q[1]);line(s,w*k)}c.beginPath();c.ellipse(g[0],g[1],6*g[3],1.8*g[3],0,0,7);fill('#8a5a34');line(INK,.4*g[3]);
  const e=G.hits.length?G.clock-G.hits[G.hits.length-1].t:9,s=e<.25?(T.at==13?1:-1)*.9*sin(PI*e/.25):0,sd=mul(side(h),s),b=eye(add(o,sd));c.beginPath();c.arc(b[0],b[1],3.3*k,0,7);fill('#c8443a');line(INK,.45*k);c.beginPath();c.arc(b[0]-1*k,b[1]-1.1*k,.8*k,0,7);fill('#f0968c')}
