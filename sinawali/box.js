// Boxing by number (John, 2026-12-25): 1 jab, 2 cross, 3 lead hook, left foot forward. A number is the punch; where it lands is the target, any of the same 45.
// Fists wait at nose level. G.box is the combination being repeated, 0 meaning back to guard; null means the traditional punches in punch.js, which owns the timing.
const BOXES={'1':[1,0],'2':[2,0],'3':[3,0],'1-2':[1,2,0],'1-2-3':[1,2,3,0]};
const GUARDS={R:V(-4.9,64,8.4),L:V(-4.7,64,12.2)};        // written for a right hand; the left one is mirrored
const BLOW={0:{s:null,yaw:-.45,hips:-.3},1:{s:'L',yaw:-.85,hips:-.45},2:{s:'R',yaw:.8,hips:.62},3:{s:'L',yaw:-1.0,hips:-.8,hook:1}};
const FACE_={guard:V(-.85,.1,.5),down:V(0,1,0)};              // which way the back of the hand looks
const FLURRY=[[1,0],[1,2,0],[1,2,0],[1,2,3,0],[1,2,3,0],[1,2,3,2,0],[2,3,0],[2,3,2,0],[3,2,0],[1,0,1,2,0]];
function setBox(name){const a=G.me,was=G.punch&&body(a),list=name?BOXES[name]:null;G.boxName=name||null;G.block=G.blockName=null;G.box=list;if(!G.punch)return;G.blend={t:G.clock,J:was};G.moving=false;G.u=0;G.dur=1;G.hits=[];a.trail={R:[],L:[]};startStance()}
function startStance(){const a=G.me;a.feet=stanceFeet(a.P,a.h,G.box?'L':'R');if(G.box){const q=planBox(0);G.punch={s:'L',now:q,next:q,i:-1,line:G.box}}else if(G.block){const q=planBlock('L',G.block[0]);G.punch={s:'L',now:q,next:q,i:-1}}else{G.punch={};const q=planPunch('L');G.punch={s:'L',now:q,next:q}}}
function planBox(n){
  const a=G.me,B=BLOW[n],Q=G.punch,old=Q&&Q.next;if(!n)return{n,...B,T:old&&old.T||G.T,aim:old&&old.aim||{...G.aim},crouch:3,go:0};
  const aim=G.flow?{h:[4,4,4,4,3,2][floor(Math.random()*6)],s:[0,1,1,1,2][floor(Math.random()*5)],r:[0,1,1][floor(Math.random()*3)]}:(A=>({...A,h:max(1,A.h)}))(nextAim(1)),[d,w]=PREACH[aim.r],y=HEIGHT[aim.h][1],T=add(add(add(a.P,mul(fwd(a.h),d)),mul(side(a.h),SIDE[aim.s][1]*w)),V(0,y,0)),o=B.s=='R'?1:-1,want=B.hook?16.5:OUT+KNUCK;
  let crouch=3,go=0;for(let i=0;i<30;i++){crouch=3+max(0,50-y)*.42+max(0,go-4)*.42;const S=add(add(add(a.P,mul(fwd(a.h),go)),ry(V(-o*8,56,0),a.h+B.yaw)),V(0,-crouch,0));go=clamp(go+(len(sub(landAt(B,T,a.h),S))-want),-7,13)}
  return{n,...B,T,aim,crouch,go}}
// where the fist is when it lands. A hook comes in from his left, so the fist is beside the target
const landAt=(B,T,h)=>B.hook?add(T,ry(V(KNUCK*.93,0,-KNUCK*.3),h)):T;
// upper arm 12, forearm 11, with the elbow toward pole
function bend(S,F,pole){const r=sub(F,S),n=min(len(r),22.55),u=nrm(r),q=(23+n*n)/(2*n),e=nrm(sub(pole,mul(u,dot(pole,u))));return{S,E:add(add(S,mul(u,q)),mul(e,Math.sqrt(max(0,144-q*q)))),F:add(S,mul(u,n))}}
function nextBox(){const Q=G.punch;Q.i++;if(Q.i>=Q.line.length){Q.i=0;Q.line=G.flow?FLURRY[floor(Math.random()*FLURRY.length)]:G.box}const n=Q.line[Q.i];G.dur=n?1:Q.line.length==2?.8:1.1;return planBox(n)}
function boxBody(a){
  const Q=G.punch,A=Q.now,B=G.moving?Q.next:A,v=G.moving?clamp((G.u-REST)/(1-REST),0,1):0,g=goOut(v),wh=G.moving?hipGo(v):0,ws=G.moving?shoulderGo(v):0,M=(k,w)=>mix(A[k],B[k],w),h=a.h,
    load=G.moving&&B.hook&&A.s!='R'?.4*sin(PI*clamp(v/.6,0,1)):0,yaw=M('yaw',ws)+load,hips=M('hips',wh)+load*.5,                  // a hook with no cross before it has to wind up first
    bent=1-tall()/TALL,P=add(a.P,mul(fwd(h),M('go',smooth(v))*bent)),up=V(0,(1-bent)*.9-M('crouch',smooth(v))*bent-.5*sin(PI*v)+(G.moving?0:.25*sin(G.clock*3)),0),at=q=>add(add(ry(q,h+yaw),P),up),near=q=>add(add(ry(q,h+yaw*.45),P),up),J={feet:{},h,tw:h+yaw,P,gaze:h,at,look:h};
  const share_=s=>{const o1=B.s==s,o0=A.s==s;return G.moving?(o1&&o0?1:o1?g:o0?1-smooth(clamp(v/.8,0,1)):0):o0?1:0};
  for(const s of'RL'){const out_=B.s==s,m=s=='L'?mx:q=>q,X=out_?B:A.s==s?A:null,home=near(m(GUARDS[s])),S=at(m(V(-8,56,0))),k=share_(s),hook=X&&X.hook?1:0;let F=home,turn=0,pole=ry(m(V(-.15,-1,-.1)),h);
    if(X){const T=X.T,side_=ry(m(V(-1,-.12,0)),h);let F1=hook?landAt(X,T,h):sub(T,mul(nrm(sub(T,S)),KNUCK));if(hook)for(let i=0;i<4;i++){const q=bend(S,F1,side_);F1=sub(T,mul(nrm(sub(q.F,q.E)),KNUCK))}const arc=sin(PI*k);F=add(add(home,mul(sub(F1,home),k)),ry(m(hook?V(-6.2,-1.2,-1.5):out_?V(0,1.2,0):V(-2,-3.4,0)),h).map(q=>q*arc));
      turn=out_&&G.moving?smooth(clamp((v-(hook?.25:.55))/(hook?.45:.45),0,1)):!out_&&G.moving?1-smooth(clamp(v/.5,0,1)):1; if(hook){const e=smooth(clamp(k/.45,0,1));pole=add(mul(pole,1-e),mul(side_,e))}}
    const c=bend(S,F,pole),back=q=>m(ry(q,-h-yaw));      // back: into the right arm's own frame, for the hand
    const f=back(nrm(sub(c.F,c.E))),want=nrm(add(mul(FACE_.guard,1-turn),mul(FACE_.down,turn))),N=nrm(sub(want,mul(f,dot(want,f)))),D=q=>ry(m(q),h+yaw);J[s]={...c,N:D(N),D:D(cross(N,f)),bare:true}}
  J.eye=add(add(ry(V(0,68,-9),h),P),up);
  // the foot under the punch turns on its ball: the back one on a cross, the front one on a hook
  const w2=mix(A.n==2?1:0,B.n==2?1:0,wh)*bent,w3=mix(A.n==3?1:0,B.n==3?1:0,wh)*bent;
  for(const s of'RL'){const w=s=='R'?w2:w3;J.feet[s]=stand(add(add(ry(V(s=='R'?-3.7:3.7,35,0),h+hips),P),up),add(a.feet[s].p,V(0,3.2+1.7*w,0)),a.feet[s].h+(s=='R'?.75:-.85)*w,s)}
  return J}
