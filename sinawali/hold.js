// What is in his hands during the 12 angles, forms and kicks: no sticks, one, or two (John, 2026-12-25). And the salute that starts a set.
// No sticks: the hand itself has to land on the target point, so the target comes about 20 inches closer. The chambers stay the same; only the last half of the strike changes.
// Two sticks: the right hand does the angle. The left keeps its guard with a stick in it, and that stick is steered clear of everything the right one does.
G.hold={twelve:1,kick:2};
const holding=()=>G.kick&&!G.form?G.hold.kick:G.hold.twelve;
// ---- an empty fist: the wrist is straight, so the forearm (f) and the back of the hand (n) say everything. D runs through the fist toward the thumb
const wantBare=(a,hint,w)=>{const f=nrm(sub(a.F,a.E)),h=nrm(cross(sub(a.E,a.S),f)),n=add(mul(h,.5),mul(hint,w));return{d:f,f,h,n:sub(n,mul(f,dot(n,f)))}};
const JAB={5:1,6:1,7:1,11:1};                 // these land with the knuckles, the others with the little-finger edge of the fist
const landing=(n,a)=>add(a.F,JAB[n]?mul(nrm(sub(a.F,a.E)),2.2):mul(a.D,-1.9));
const bareArm=(a,n)=>{const f=nrm(sub(a.F,a.E));return{S:a.S,E:a.E,F:a.F,N:n,D:cross(n,f),bare:true}};
const EMPTY=[];                               // how far the fist moves from where it was with a stick, so that it lands on the same point of the target
function empty(n){if(EMPTY[n])return EMPTY[n];const p=TWELVE.hit[n][2],R=arm(p,p[11]),T=add(R.B,mul(sub(R.T,R.B),ANG[n].w)),o=[...p];o[0]=T[0];o[1]=T[1];
  for(let i=0;i<8;i++){const x=o[0]-R.S[0],y=o[1]-R.S[1];o[2]=R.S[2]+sqrt(max(21.4**2-x*x-y*y,150));const a=arm(o,p[11]),q=landing(n,bareArm(a,nrm(wantBare(a,nrm(PALM[n]),5).n)));o[0]+=T[0]-q[0];o[1]+=T[1]-q[1]}
  return EMPTY[n]=V(o[0]-p[0],o[1]-p[1],o[2]-p[2])}
function bared(o,c,u){const a=mul(empty(c.a),1-smooth(min(1,u/.45))),b=mul(empty(c.b),smooth(max(0,(u-.45)/.55))),q=[...o],S=ry(V(-8,56,0),o[11]);let F=add(V(o[0],o[1],o[2]),add(a,b));const r=sub(F,S),n=len(r);if(n>22.3)F=add(S,mul(r,22.3/n));q[0]=F[0];q[1]=F[1];q[2]=F[2];return q}
// ---- the left stick: at every moment pick a direction that clears the right arm, the right stick, the head and the body, and never turns suddenly
const LDIR=[];for(let i=0;i<260;i++){const y=1-1.6*(i+.5)/260,r=sqrt(1-y*y),g=i*2.399963;LDIR.push(V(r*cos(g),y,r*sin(g)))}
const CROWD=30,TURN=1.5;
// a few moves have no clear path with the left hand still: there it gives way for a moment. Place it goes to, when (0 to 1), and for how long. Found by solver/give.py
const GIVE={'8>9':[0,34,17,0.42,0.45],'1>8':[3,34,11,0.62,0.4],'2>8':[6,34,16,0.5,0.6],'3>1':[3,52,6,0.75,0.4],'3>8':[6,34,11,0.62,0.25],'4>2':[3,40,11,0.5,0.6],'4>8':[3,34,11,0.5,0.6],'5>8':[3,34,11,0.5,0.4],'6>2':[3,46,11,0.62,0.4],'6>8':[3,34,11,0.5,0.4],'7>8':[3,60,11,0.62,0.6],'9>8':[10,34,11,0.5,0.25],'10>8':[6,40,16,0.5,0.4],'11>2':[3,46,11,0.5,0.4],'11>8':[6,40,11,0.5,0.4],'12>8':[3,34,11,0.5,0.4],'13>8':[3,34,11,0.5,0.4],'13>14':[3,40,11,0.5,0.6],'14>2':[3,46,11,0.5,0.4],'14>8':[3,34,11,0.5,0.4],'14>13':[3,46,11,0.5,0.4]};
const give=(o,c,u)=>{const g=GIVE[c.a+'>'+c.b];if(!g)return o;const x=clamp((u-g[3]+g[4])/(2*g[4]),0,1),lim=min(1,u/.12,(1-u)/.12),k=smooth(clamp(2.6*min(x,1-x),0,1))*smooth(max(0,lim)),q=[...o];q[7]=mix(o[7],-g[0],k);q[8]=mix(o[8],g[1],k);q[9]=mix(o[9],g[2],k);return q};
const LIKE=nrm(V(.3,.85,.45));
function gap(p,q,a,b){                        // shortest distance between two segments
  const u=sub(q,p),v=sub(b,a),w=sub(p,a),A=dot(u,u),B=dot(u,v),C_=dot(v,v),D=dot(u,w),E=dot(v,w),d=A*C_-B*B;let s=d>1e-6?clamp((B*E-C_*D)/d,0,1):0,t=(B*s+E)/C_;if(t<0){t=0;s=clamp(-D/A,0,1)}else if(t>1){t=1;s=clamp((B-D)/A,0,1)}return len(sub(add(w,mul(u,s)),mul(v,t)))}
function crowd(U,d){                          // how badly a left stick pointing along d gets in the way
  const F=U.L.F,b=sub(F,mul(d,GRIP)),t=add(F,mul(d,STICK-GRIP)),f=nrm(sub(F,U.L.E)),short=(x,want)=>x<want?(want-x)**2*(x<want*.6?CROWD:1):0;let e=1.6*(1-dot(d,LIKE))+14*max(0,-.35-dot(d,f))**2+6*max(0,dot(d,f)-.8)**2;
  e+=short(gap(b,t,U.R.B,U.R.T),3.4)+short(gap(b,t,U.R.E,U.R.F),4.4)+short(gap(b,t,U.R.S,U.R.E),4.6);const h=ry(V(0,65,.5),U.yaw);e+=short(gap(b,t,h,add(h,V(0,.1,0))),7.6);
  for(let i=0;i<=5;i++){const q=ry(add(b,mul(sub(t,b),i/5)),-U.yaw);if(q[1]<58&&q[1]>34){const g=hypot(q[0]/9,q[2]/6.3);if(g<1)e+=30*(1-g)+2}}return e}
const LREST=[],leftRest=n=>LREST[n]??=(()=>{const U=arms12(TWELVE.hit[n][2]);let k=0,m=1e9;LDIR.forEach((d,i)=>{const e=crowd(U,d);if(e<m){m=e;k=i}});return k})();
function leftPath(c){if(c.left)return c.left;const M=36,n=LDIR.length,E=[],near=leftPath.near||=LDIR.map(a=>LDIR.flatMap((b,j)=>dot(a,b)>.7?[[j,TURN*acos(clamp(dot(a,b),-1,1))**2]]:[]));
  for(let i=0;i<=M;i++){const U=[0,.5].map(o=>arms12(give(pose12(c,min(1,(i+o)/M)),c,min(1,(i+o)/M))));E.push(LDIR.map(d=>max(crowd(U[0],d),crowd(U[1],d))))}
  let best=LDIR.map((_,j)=>j==leftRest(c.a)?0:1e9);const from=[];for(let i=1;i<=M;i++){const nb=[],fr=[];for(let j=0;j<n;j++){let m=1e9,k=j;for(const[q,w]of near[j]){const v=best[q]+w;if(v<m){m=v;k=q}}nb.push(m+E[i][j]);fr.push(k)}best=nb;from.push(fr)}
  let j=leftRest(c.b);const P=[LDIR[j]];for(let i=M-1;i>=0;i--){j=from[i][j];P.unshift(LDIR[j])}for(let r=0;r<3;r++){const Q=P.map(v=>v);for(let i=1;i<M;i++)P[i]=nrm(add(mul(Q[i],2),add(Q[i-1],Q[i+1])))}
  const dir=u=>{const x=clamp(u,0,1)*M,i=min(floor(x),M-1),w=x-i,g=k=>P[clamp(k,0,M)],m=k=>k<=0||k>=M?V(0,0,0):mul(sub(g(k+1),g(k-1)),.5),w2=w*w,w3=w2*w;return nrm(add(add(mul(g(i),2*w3-3*w2+1),mul(m(i),w3-2*w2+w)),add(mul(g(i+1),3*w2-2*w3),mul(m(i+1),w3-w2))))};
  const mirror=u=>leftWant(arms12(give(pose12(c,u),c,u)).L,dir(u));return c.left={dir,turn:planTurn(mirror,14)}}
const leftWant=(L,d)=>wantTurn(flip({S:L.S,E:L.E,F:L.F,B:sub(L.F,mul(d,GRIP)),T:add(L.F,mul(d,STICK-GRIP))}),V(0,0,0),0),mx=v=>V(-v[0],v[1],v[2]);
const armed=(L,d,N)=>({S:L.S,E:L.E,F:L.F,B:sub(L.F,mul(d,GRIP)),T:add(L.F,mul(d,STICK-GRIP)),N});
// ---- both hands on the way through a move of the 12 angles
// Fighting stance (John, 2026-12-25): one side turned forward about 60 degrees, feet on his triangle. He stands like this after the salute, until the first strike
const READY=[-5,52,8,0,.82,.57,.3,-4,53,18,.3,-1.05];
const readyW=u=>G.twelve&&G.twelve.ready?(G.moving&&!G.kick?1-smooth(min(1,u/.55)):1):0,ready=(o,w)=>w?o.map((v,i)=>mix(v,READY[i],w)):o;
function hold12(c,u,R,mod){                   // R: turn12, for the hand with a stick
  const w=readyW(u);let o=mod(pose12(c,u));const k=holding();if(k)o=ready(o,w);if(k)return hold1(c,u,o,R,k);
  o=ready(bared(o,c,u),w);const U=arms12(o),hint=u=>{const x=u*c.D,a=nearHit(x),b=nearHit(c.D-x),q=bared(pose12(c,u),c,u);return wantBare(arm(q,q[11]),add(mul(nrm(PALM[c.a]),a),mul(nrm(PALM[c.b]),b)),max(a,b)*5)};
  c.bare||=planTurn(hint,1);const f=nrm(sub(U.R.F,U.R.E));let n=c.bare(u,f);if(w)n=nrm(add(mul(n,1-w),mul(nrm(wantBare(U.R,V(0,0,0),0).n),w)));U.R=bareArm(U.R,nrm(sub(n,mul(f,dot(n,f)))));return U}
function hold1(c,u,o,R,k){const U=arms12(k==2?give(o,c,u):o);U.R.N=R(U.R);if(k==2){const p=leftPath(c),d=p.dir(u);U.L=armed(U.L,d,mx(p.turn(u,mx(d))))}return U}
// ---- and while he kicks inside a form: w is 0 at the last angle, 1 on guard
function holdForm(o,at,w,turn){const k=holding(),rd=G.twelve.ready;if(!k&&!rd){const p=empty(at);o=[...o];for(let i=0;i<3;i++)o[i]+=p[i]*(1-w)}
  const U=arms12(o);if(k)U.R.N=turn(U.R);else U.R=bareArm(U.R,nrm(wantBare(U.R,nrm(PALM[at]),rd?0:5*(1-w)).n));
  if(k==2){const d=nrm(add(mul(LDIR[leftRest(at)],1-w),mul(V(-.05,.84,.54),w)));U.L=armed(U.L,d,mx(nrm(leftWant(U.L,d).n)))}return U}
const openD=(a,tw)=>nrm(add(mul(nrm(sub(a.F,a.E)),.75),ry(V(-.1,.55,.25),tw)));
function holdKick(J){const k=G.hold.kick;for(const s of'RL'){if(k>(s=='L'?1:0))continue;const a=J[s];if(k){J[s]={S:a.S,E:a.E,F:a.F,D:openD(a,J.tw)};continue}
    const f=nrm(sub(a.F,a.E)),h=nrm(cross(sub(a.E,a.S),f)),n=nrm(s=='R'?h:mul(h,-1));J[s]={S:a.S,E:a.E,F:a.F,N:n,D:s=='R'?cross(n,f):cross(f,n),bare:true}}}
function setHold(n){const a=G.me;if(G.kick&&!G.form){G.hold.kick=n;return}if(n==G.hold.twelve)return;G.fade={t:G.clock,J:body(a)};G.hold.twelve=n;if(G.twelve&&G.moving&&!G.kick)G.T=target12()}
const target12=()=>{const T=G.twelve,u=G.u,f=G.fade;G.u=.99999;G.fade=null;const A=body(G.me).R;G.u=u;G.fade=f;return A.bare?landing(T.to,A):add(A.B,mul(sub(A.T,A.B),ANG[T.to].w))};

// ---- The salute (John, 2026-12-25): the right hand lifts the stick level and touches its middle to the forehead, then brings the butt down to the navel with the stick pointing out and slightly up.
// Everyone on the floor does it together, in whatever hands they are holding. G.salute.wait counts down first; nothing else starts until it is over.
tall=()=>{const q=G.salute;return q&&q.t>=0?TALL*bowed(q.t):0};
const bowed=t=>(G.salute.from?1:smooth(clamp(t/BOW[1],0,1)))*(1-smooth(clamp((t-BOW[4])/(BOW[5]-BOW[4]),0,1)));
const BOW=[0,.95,1.45,1.83,2.6,3.4],LEVEL=3.6;      // up, held, down fast, held, and out to the stance
const BOW_R=[[-12,68.6,6.2,1,0,0,.75],[0,43.6,8.8,0,.27,.963,.55]],BOW_BARE=[[-2.5,67.6,7.2,1,0,0,.75],[0,43.5,7.6,0,.27,.963,.55]],BOW_L=[-9.6,34.2,1.2,0,-.42,.91,.1];
function salute(wait=0){if(G.play||(G.kick&&!G.form))return;const at=G.salute;if(at&&at.att&&at.t>=BOW[1]&&!at.out){const f={};for(const s in at.feet||{})f[s]=[at.feet[s][1],at.feet[s][1],at.feet[s][0]];G.salute={wait:0,t:0,from:true,old:{me:at.me,foe:at.foe},feet:at.feet&&f,back:at.back};return}      // already at attention
  if(at&&at.t>=0&&!at.att)return;
  if(G.fade&&G.twelve)G.twelve.ready=true;G.salute={wait,t:-1}}
// Attention (John, 2026-12-25): feet together, standing tall, hands flat at the sides, sticks held down along the legs. He stays like that until the button is pressed again. A salute can start from here
function attention(){const q=G.salute;if(G.play)return;if(q&&q.att&&!q.out){if(q.t<0)G.salute=null;else q.out=true;return}if(q&&q.t>=0){q.then=true;return}G.salute={wait:0,t:-1,att:true}}
together=()=>{const q=G.salute;return q&&q.t>=0&&q.t<BOW[4]?1:0};
function startSalute(){const q=G.salute,T=G.twelve;if(T&&!T.ready){G.fade={t:G.clock,J:body(G.me)};T.ready=true;return}q.t=0;G.u=0;PAIR.wT=PAIR.vT=0;const a=G.me;q.back=!!(G.punch||G.kick);if(!G.foe){q.feet={};for(const s of'RL')q.feet[s]=[a.feet[s],{p:add(a.P,mul(side(a.h),s=='R'?-LEVEL:LEVEL)),h:a.h}]}}
const swingOf=a=>{const u=nrm(sub(a.F,a.S)),v=sub(a.E,a.S),e=nrm(sub(v,mul(u,dot(u,v)))),dn=nrm(sub(V(0,-1,0),mul(u,-u[1])));let ot=cross(u,dn);if(ot[0]>0)ot=mul(ot,-1);return atan2(dot(e,ot),dot(e,dn))};
const swing=(a,b,e)=>{a=nrm(a);b=nrm(b);const x=add(cross(a,b),V(dot(a,b)<0?.004:0,1e-9,0)),k=nrm(sub(x,mul(a,dot(x,a)))),g=acos(clamp(dot(a,b),-1,1))*e;return nrm(add(mul(a,cos(g)),mul(cross(k,a),sin(g))))};      // turn at an even rate, even when the stick has to come nearly all the way round
function bowPose(s,base,t,bare){               // the seven numbers of one arm, t seconds in
  const q=G.salute,K=s=='L'||q.att?[BOW_L,BOW_L]:bare?BOW_BARE:BOW_R,apart=k=>G.foe?[k[0],k[1],k[2],k[3]-(k[3]<.5?.15:0),...k.slice(4)]:k,P=[q.from?BOW_L:base,apart(K[0]),apart(K[0]),apart(K[1]),apart(K[1]),base];let i=0;while(i<4&&t>BOW[i+1])i++;const v=clamp((t-BOW[i])/(BOW[i+1]-BOW[i]),0,1),e=i==2?.1*v+.9*v**1.9:smooth(v),o=P[i].map((x,j)=>mix(x,P[i+1][j],e));o[2]+=(i==0||i==4?3.5:2)*(i==1||i==3?0:s=='L'&&i==2?0:sin(PI*(i==2?e:v))*(i==2?3.2:1));const d=swing(V(P[i][3],P[i][4],P[i][5]),V(P[i+1][3],P[i+1][4],P[i+1][5]),e);o[3]=d[0];o[4]=d[1];o[5]=d[2];return o}
function bow(J,a){
  const q=G.salute,t=q.t,w=bowed(t),y=wrap(J.tw-J.h),at0=J.at,o0=at0(V(0,0,0)),tw0=J.tw,tw=tw0-y*w,at=v=>at0(ry(v,-y*w)),mine=q[a===G.me?'me':'foe']||={};
  for(const s of'RL'){const A=J[s],m=s=='L'?mx:v=>v;
    if(!mine[s]){const L=v=>m(ry(sub(v,o0),-tw0)),b={S:L(A.S),E:L(A.E),F:L(A.F)},d=m(ry(A.T?stickDir(A):A.D,-tw0)),was=q.old&&q.old[a===G.me?'me':'foe']?.[s],base=was?was.base:[...b.F,...d,swingOf(b)],N=was?was.N:A.N&&m(ry(A.N,-tw0));
      const hint=(s=='R'&&!q.att?[V(0,0,-1),V(-.9,.45,0)]:[V(-1,0,0),V(-1,0,0)]),plan=N&&planTurn(u=>{const t=u*BOW[5],p=arm(bowPose(s,base,t,A.bare),0),g=smooth(clamp((t-BOW[2])/(BOW[3]-BOW[2]),0,1)),g0=q.from&&s=='R'?1-smooth(clamp(t/BOW[1],0,1)):0,hn=add(mul(add(mul(hint[0],1-g),mul(hint[1],g)),1-g0),V(-g0,0,0)),z=(A.bare?wantBare:wantTurn)(p,hn,3),k=max(q.from?0:1-smooth(clamp(t/BOW[1],0,1)),smooth(clamp((t-BOW[4])/(BOW[5]-BOW[4]),0,1)));z.n=add(mul(nrm(z.n),1-k),mul(N,k));z.n=sub(z.n,mul(z.d,dot(z.n,z.d)));return z},14);mine[s]={base,N,plan}}
    const p=bowPose(s,mine[s].base,t,A.bare),u=arm(p,0),out=v=>at(m(v)),dir=v=>ry(m(v),tw),f=nrm(sub(u.F,u.E)),r={S:out(u.S),E:out(u.E),F:out(u.F)};
    if(A.T){r.B=out(u.B);r.T=out(u.T);r.N=dir(mine[s].plan(t/BOW[5],stickDir(u)))}else if(A.bare&&!(w>.5&&(s=='L'||q.att||(q.from&&t<.35)))){const n=mine[s].plan(t/BOW[5],f);r.N=dir(n);r.D=dir(cross(n,f));r.bare=true}else{const d=nrm(add(mul(A.bare?f:V(p[3],p[4],p[5]),1-w),mul(f,w)));r.D=dir(d);r.flat=w;r.out=dir(V(0,0,-1))}      // flat against the leg, thumb to the front
    J[s]=r}
  J.at=at;J.tw=tw}
{const begin0=begin,body0=body,tick0=tick,form0=setForm;
begin=function(){if(G.salute&&!(G.kick&&G.kick.at))return;begin0()};      // a kick in the air is finished first
setForm=function(list){form0(list);if(G.form)salute(.4);else if(G.salute)G.salute=null};
tick=function(dt){const q=G.salute;tick0(dt);if(!q||q!==G.salute)return;
  if(q.t<0){if(G.moving||G.fade||G.blend||(G.kick&&G.kick.at))return;if((q.wait-=dt)<=0)startSalute();return}
  q.t+=dt;if(q.att){if(!q.out)q.t=min(q.t,BOW[1]);else if(q.t<BOW[4])q.t=BOW[4]}
  if(q.feet&&!q.step&&!(q.back&&q.t>=BOW[4])){const a=G.me;for(const s of'RL'){const e=clamp((q.t-(s=='L'?0:.32))/.5,0,1),[A,B]=q.feet[s],w=smooth(e),far=flat(A.p,B.p)>1;a.feet[s]={p:add(add(A.p,mul(sub(B.p,A.p),w)),V(0,far?2.4*sin(PI*e):0,0)),h:A.h+wrap(B.h-A.h)*w}}}
  if(q.back&&q.feet&&q.t>=BOW[4]){const a=G.me;for(const s of'RL'){const e=clamp((q.t-BOW[4]-(s=='L'?0:.25))/.45,0,1),A=q.feet[s][2]||q.feet[s][0],B=q.feet[s][1],w=smooth(e);a.feet[s]={p:add(add(B.p,mul(sub(A.p,B.p),w)),V(0,2.2*sin(PI*e),0)),h:B.h+wrap(A.h-B.h)*w}}}      // back into the stance he came from
  if(G.twelve){const a=G.me,e=clamp((q.t-BOW[4])/(BOW[5]-BOW[4]-.1),0,1),w=smooth(e);if(e>0&&q.feet){q.step||={P:a.P,R:a.feet.R,L:a.feet.L,to:{p:add(a.feet.L.p,ry(V(9.8,0,17),a.h)),h:a.h+.08}};const s=q.step;      // half a meter, 30 degrees off the line
      a.feet.L={p:add(add(s.L.p,mul(sub(s.to.p,s.L.p),w)),V(0,2.6*sin(PI*e),0)),h:mix(s.L.h,s.to.h,w)};a.feet.R={p:s.R.p,h:s.R.h-.55*w};const m=mul(add(s.to.p,s.R.p),.5);a.P=add(s.P,mul(sub(V(m[0],s.P[1],m[2]),s.P),w))}}
  if(q.t>=BOW[5]){if(q.feet&&!q.step)for(const s of'RL')G.me.feet[s]=q.back?q.feet[s][2]||q.feet[s][0]:q.feet[s][1];G.salute=null;if(q.then)attention();if(G.form)G.form.wait=G.clock+.15}};
body=function(a){const J=body0(a);if(a===G.me&&G.kick&&!G.form&&G.hold.kick<2)holdKick(J);if(G.salute&&G.salute.t>=0)bow(J,a);return J}}
