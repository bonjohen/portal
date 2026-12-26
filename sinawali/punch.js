// Straight punches, one hand after the other, the way they are practiced in karate (John, 2026-12-25).
// One arm goes out while the other pulls in to the chamber under the arm: a scissor. The hips go first and snap, the shoulders follow, and the fist turns over in the last part of the way.
// G.punch = {s: the arm that is out, T: where it is, ...}. Same 45 targets as everything else. The feet stay in the fighting stance.
const PREACH=[[25,.5],[30,.55],[33.5,.6]],OUT=22.1,KNUCK=2.4;
const CHAMBER=[-8.8,47.6,2.6];                // fist beside the ribs, palm up, elbow straight back
const PASS=[V(-.6,1.6,0),V(-1.6,-3.2,0)];      // the hand coming home passes under the one going out
const REST=.3;                                // the part of each beat the punch stays out, so it is seen to stop
const goOut=v=>.12*v+.88*v**2.3,hipGo=v=>{const x=clamp(v/.86,0,1);return x**2.4*(3.4-2.4*x)-.1*sin(PI*clamp(v/.45,0,1))},shoulderGo=v=>v**1.9*(1.9-.9*v**1.9);      // the hips load a touch the other way, then whip round ahead of the shoulders
const stanceFeet=(P,h,s='R')=>{const o=other(s),k=s=='L'?1:-1;return{[s]:{p:add(P,ry(V(4.9*k,0,8.5),h)),h:h+.08*k},[o]:{p:add(P,ry(V(-4.9*k,0,-8.5),h)),h:h-.55*k}}};      // John's triangle: half a meter, 30 degrees off the line to the opponent
function setPunch(on){const a=G.me;if(!!on==!!G.punch)return;G.blend={t:G.clock,J:body(a)};G.moving=false;G.u=0;G.hits=[];a.trail={R:[],L:[]};
  if(on){if(G.foe)setPartner(false);startStance();G.dur=1}
  else{G.punch=null;G.dur=1;a.plan=null;a.lead='L';a.feet=Object.fromEntries([...'RL'].map(s=>[s,{p:slot(a.P,a.h,s,s=='L'),h:a.h}]));reset()}}
function planPunch(s){                        // how far the body has to come forward and down for this target
  const a=G.me,aim=G.flow?{h:[4,4,3,3,3,2,2,1][floor(Math.random()*8)],s:[0,1,1,2][floor(Math.random()*4)],r:[0,1,1,2][floor(Math.random()*4)]}:(A=>({...A,h:max(1,A.h)}))(nextAim(1)),[d,w]=PREACH[aim.r],y=HEIGHT[aim.h][1],T=add(add(add(a.P,mul(fwd(a.h),d)),mul(side(a.h),SIDE[aim.s][1]*w)),V(0,y,0)),o=s=='R'?1:-1;
  let crouch=3,go=0;const yaw=o*.8;for(let i=0;i<30;i++){crouch=3+max(0,50-y)*.42+max(0,go-4)*.42;const S=add(add(add(a.P,mul(fwd(a.h),go)),ry(V(-o*8,56,0),a.h+yaw)),V(0,-crouch,0)),r=len(sub(T,S));go=clamp(go+(r-OUT-KNUCK),-7,13)}
  return{s,T,aim,crouch,go,yaw}}
{const begin0=begin,land0=land,body0=body,spots0=spots;
begin=function(){const Q=G.punch;if(!Q||G.salute)return begin0();const a=G.me;G.dur=1;Q.next=G.block?nextBlock():G.box?nextBox():planPunch(other(Q.s));G.T=Q.next.T;G.next=Q.next.aim;a.plan={foot:null,P0:a.P,P1:a.P,h0:a.h,h1:a.h,lead0:a.lead,lead1:a.lead,mv:''};G.moving=true;G.u=0};
land=function(){const Q=G.punch;if(!Q)return land0();Q.now=Q.next;Q.s=Q.now.s||Q.s;G.count++;G.u=0;G.moving=false;if(G.box&&!Q.now.n)return;if(G.block)Q.now.T=metAt();G.hits.push({t:G.clock,p:Q.now.T,s:Q.s,slice:false,run:[],feet:[]});if(G.hits.length>4)G.hits.shift();G.landed=G.clock;onHit(Q.s,1)};
function punchBody(a){
  const Q=G.punch,A=Q.now,B=G.moving?Q.next:A,v=G.moving?clamp((G.u-REST)/(1-REST),0,1):0,g=goOut(v),wh=G.moving?hipGo(v):0,ws=G.moving?shoulderGo(v):0,M=(k,w)=>mix(A[k],B[k],w),h=a.h,yaw=M('yaw',ws),hips=M('yaw',wh)*.72,
    bent=1-tall()/TALL,P=add(a.P,mul(fwd(h),M('go',smooth(v))*bent)),up=V(0,(1-bent)*.9-M('crouch',smooth(v))*bent-.5*sin(PI*v),0),at=q=>add(add(ry(q,h+yaw),P),up),at0=q=>ry(q,h+yaw),J={feet:{},h,tw:h+yaw,P,gaze:h,at,look:h};
  for(const s of'RL'){const out_=s==B.s,m=s=='L'?mx:q=>q,home=at(m(CHAMBER)),Q0=out_?B:A,k=G.moving?(out_?g:1-goOut(v)**.8):s==A.s?1:0,T=Q0.T,S=at(m(V(-8,56,0)));
    const F1=sub(T,mul(nrm(sub(T,S)),KNUCK)),F=add(add(home,mul(sub(F1,home),k)),mul(at0(m(PASS[out_?0:1])),sin(PI*k))),turn=G.moving?(out_?smooth(clamp((v-.58)/.42,0,1)):1-smooth(clamp(v/.45,0,1))):s==A.s?1:0;      // out: turns over at the end. In: turns back at the start
    const l=m(ry(sub(sub(F,P),up),-h-yaw)),c=arm([...l,0,0,1,.1+.12*k],0),r=sub(l,c.S),n=len(r);if(n>22.55)c.F=add(c.S,mul(r,22.55/n));
    const f=nrm(sub(c.F,c.E)),y=nrm(sub(V(0,1,0),mul(f,f[1]))),x=cross(y,f),o=x[0]>0?mul(x,-1):x,N=add(mul(y,-cos(PI*turn)),mul(o,sin(PI*turn))),W=q=>at(m(q)),D=q=>ry(m(q),h+yaw);J[s]={S:W(c.S),E:W(c.E),F:W(c.F),N:D(N),D:D(cross(N,f)),bare:true}}
  J.eye=add(add(ry(V(0,68,-9),h),P),up);
  for(const s of'RL')J.feet[s]=stand(add(add(ry(V(s=='R'?-3.7:3.7,35,0),h+hips),P),up),add(a.feet[s].p,V(0,3.2,0)),a.feet[s].h,s);
  return J}
body=function(a){if(!G.punch||a!==G.me)return body0(a);const J=(G.block?blockBody:G.box?boxBody:punchBody)(a),B=G.blend;if(bowing())bow(J,a);
  if(B){const e=smooth(clamp((G.clock-B.t)/.45,0,1));if(e>=1)G.blend=null;else for(const s of'RL'){for(const k of'SEF')J[s][k]=add(mul(B.J[s][k],1-e),mul(J[s][k],e));for(const k of'HKA')J.feet[s][k]=add(mul(B.J.feet[s][k],1-e),mul(J.feet[s][k],e))}}
  return J};
spots=function(){if(!G.punch)return spots0();const a=G.me,o=[];PREACH.forEach(([d,w],r)=>HEIGHT.forEach(([,y],h)=>SIDE.forEach(([,x],s)=>o.push({h,s,r,q:eye(add(add(add(a.P,mul(fwd(a.h),d)),mul(side(a.h),x*w)),V(0,y,0)))}))));return o}}
