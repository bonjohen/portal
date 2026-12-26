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
const GIVE={'1>2':[6,60,11,0.62,0.6],'2>8':[3,34,16,0.62,0.4],'3>13':[10,60,6,0.62,0.4],'4>7':[3,34,11,0.62,0.4],'4>8':[3,34,16,0.62,0.4],'4>14':[3,40,11,0.5,0.6],'5>2':[3,40,16,0.5,0.4],'5>8':[6,34,16,0.5,0.4],'5>14':[6,60,6,0.35,0.4],'6>2':[3,34,11,0.5,0.4],'6>8':[3,34,11,0.5,0.4],'6>14':[10,34,11,0.5,0.6],'7>2':[3,46,11,0.35,0.4],'7>8':[3,34,11,0.35,0.4],'8>2':[6,46,6,0.35,0.4],'8>9':[10,34,6,0.35,0.6],'9>1':[3,52,11,0.62,0.4],'9>8':[10,46,16,0.5,0.4],'10>14':[3,46,11,0.62,0.4],'11>7':[10,52,11,0.5,0.4],'11>8':[3,34,11,0.5,0.4],'12>2':[3,34,11,0.5,0.6],'12>8':[6,34,11,0.62,0.4],'12>14':[3,40,6,0.5,0.25],'13>8':[6,34,16,0.5,0.4],'13>10':[10,60,6,0.5,0.4],'13>14':[3,40,11,0.5,0.6],'14>2':[3,46,11,0.35,0.4],'14>8':[3,34,11,0.5,0.4],'14>12':[3,52,6,0.5,0.6],'14>13':[3,46,11,0.5,0.4]};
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
// Fighting stance (John, 2026-12-25): one side turned forward about 60 degrees, feet on his triangle, right foot in front as in the school books. He stands like this after the salute, until the first strike
const READY=[-4,52,18,.05,.82,.57,.3,-3,53,8.5,.3,1.05];
const readyW=u=>G.twelve&&G.twelve.ready?(G.moving&&!G.kick?1-smooth(min(1,u/.55)):1):0,ready=(o,w)=>w?o.map((v,i)=>mix(v,READY[i],w)):o;
function hold12(c,u,R,mod){                   // R: turn12, for the hand with a stick
  const w=readyW(u);let o=mod(pose12(c,u));const k=holding();if(k)o=ready(o,w);if(k)return hold1(c,u,o,R,k);
  o=ready(bared(o,c,u),w);const U=arms12(o),hint=u=>{const x=u*c.D,a=nearHit(x),b=nearHit(c.D-x),q=bared(pose12(c,u),c,u);return wantBare(arm(q,q[11]),add(mul(nrm(PALM[c.a]),a),mul(nrm(PALM[c.b]),b)),max(a,b)*5)};
  c.bare||=planTurn(hint,1);const f=nrm(sub(U.R.F,U.R.E));let n=c.bare(u,f);if(w)n=nrm(add(mul(n,1-w),mul(nrm(wantBare(U.R,V(0,0,0),0).n),w)));U.R=bareArm(U.R,nrm(sub(n,mul(f,dot(n,f)))));U.L=offHand(c,u,U.L);return U}
function hold1(c,u,o,R,k){const U=arms12(k==2?give(o,c,u):o);U.R.N=R(U.R);if(k==2){const p=leftPath(c),d=p.dir(u);U.L=armed(U.L,d,mx(p.turn(u,mx(d))))}else U.L=offHand(c,u,U.L);return U}
// ---- and while he kicks inside a form: w is 0 at the last angle, 1 on guard
function holdForm(o,at,w,turn){const k=holding(),rd=G.twelve.ready;if(!k&&!rd){const p=empty(at);o=[...o];for(let i=0;i<3;i++)o[i]+=p[i]*(1-w)}
  const U=arms12(o);if(k)U.R.N=turn(U.R);else U.R=bareArm(U.R,nrm(wantBare(U.R,nrm(PALM[at]),rd?0:5*(1-w)).n));
  if(k==2){const d=nrm(add(mul(LDIR[leftRest(at)],1-w),mul(V(-.05,.84,.54),w)));U.L=armed(U.L,d,mx(nrm(leftWant(U.L,d).n)))}else{const A=OFFH[at][1],g=q=>mix(A[q],GUARD[q],w);U.L=handOn(U.L,mx(nrm(offWant(U.L,add(mul(nrm(A[0]),1-w),mul(nrm(GUARD[0]),w)),3).n)),{open:g(1),cock:g(2)})}return U}
const openD=(a,tw)=>nrm(add(mul(nrm(sub(a.F,a.E)),.75),ry(V(-.1,.55,.25),tw)));
function holdKick(J){const k=G.hold.kick;for(const s of'RL'){if(k>(s=='L'?1:0))continue;const a=J[s];if(k){J[s]={S:a.S,E:a.E,F:a.F,D:openD(a,J.tw)};continue}
    const f=nrm(sub(a.F,a.E)),h=nrm(cross(sub(a.E,a.S),f)),n=nrm(s=='R'?h:mul(h,-1));J[s]={S:a.S,E:a.E,F:a.F,N:n,D:s=='R'?cross(n,f):cross(f,n),bare:true}}}
function setHold(n){const a=G.me;if(G.kick&&!G.form){G.hold.kick=n;return}if(n==G.hold.twelve)return;G.fade={t:G.clock,J:body(a)};G.hold.twelve=n;if(G.twelve&&G.moving&&!G.kick)G.T=target12()}
const target12=()=>{const T=G.twelve,u=G.u,f=G.fade;G.u=.99999;G.fade=null;const A=body(G.me).R;G.u=u;G.fade=f;return A.bare?landing(T.to,A):add(A.B,mul(sub(A.T,A.B),ANG[T.to].w))};
