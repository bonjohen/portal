// The four traditional blocks (John, 2026-12-25): inside, outside, up, down. One arm blocks while the other pulls back to the chamber, then they trade.
// Named here by the way the arm travels: inside sweeps in across the body, outside sweeps out from it. punch.js owns the timing. G.block is the list being repeated.
const BLOCKS={in:['in'],out:['out'],up:['up'],down:['down'],all:['in','in','out','out','up','up','down','down']};
// For a right arm, facing forward. load: where the fist winds up. end: where it stops. Each is fist, side the elbow is on, way the back of the hand looks. via: how the hand turns between them.
// pull: where the other hand reaches on its way home, in its own frame
const BLK={
  in:{load:[V(-14.5,64,3),V(-1,-.3,-.2),V(0,.1,-1)],end:[V(-1,61,16),V(-.25,-1,0),V(0,.1,1)],via:V(-1,0,0),pull:V(-6,54,17)},
  out:{load:[V(7,45.5,10),V(-.6,-.6,0),V(0,1,.3)],end:[V(-11.5,61,16),V(-.1,-1,0),V(0,.1,1)],via:V(0,0,0),pull:V(-5,58,17)},
  up:{load:[V(3,47,12),V(-.6,-1,0),V(0,.1,1)],end:[V(3,74,13),V(-1,.1,.4),V(0,-.3,-1)],via:V(0,1,0),pull:V(-6,59,16)},
  down:{load:[V(6,60.5,10.5),V(-.5,-1,.2),V(0,.2,1)],end:[V(-9.5,37,12.5),V(-1,.1,-.4),V(0,.6,.8)],via:V(0,0,0),pull:V(-4,42,17)}};
const TWIST=.55,WIND_B=-.35;                  // the blocking shoulder starts back and snaps forward
function setBlock(name){const a=G.me,was=G.punch&&body(a);G.blockName=name||null;G.block=name?BLOCKS[name]:null;if(name){G.box=null;G.boxName=null}if(!G.punch)return;G.blend={t:G.clock,J:was};G.moving=false;G.u=0;G.dur=1;G.hits=[];a.trail={R:[],L:[]};startStance()}
const planBlock=(s,kind)=>({s,kind,T:G.T,aim:G.aim});
function nextBlock(){const Q=G.punch;Q.i=(Q.i+1)%G.block.length;return planBlock(other(Q.s),G.flow?Object.keys(BLK)[floor(Math.random()*4)]:G.block[Q.i])}
function blockBody(a){
  const Q=G.punch,A=Q.now,B=G.moving?Q.next:A,v=G.moving?clamp((G.u-REST)/(1-REST),0,1):1,h=a.h,sg=s=>s=='R'?1:-1,
    lo=smooth(clamp(v/.5,0,1)),go=smooth(clamp((v-.34)/.66,0,1))**1.35,hip=smooth(clamp((v-.3)/.58,0,1))**1.3,                      // wind up, then go, hips a little ahead
    turn=(w,k)=>G.moving?mix(mix(sg(A.s)*TWIST,sg(B.s)*WIND_B,lo),sg(B.s)*TWIST,w)*k:sg(A.s)*TWIST*k,yaw=turn(go,1),hips=turn(hip,.7),
    bent=1-tall()/TALL,P=a.P,up=V(0,(1-bent)*.9-(3+.7*(G.moving?sin(PI*v):0))*bent,0),at=q=>add(add(ry(q,h+yaw),P),up),face=q=>add(add(ry(q,h),P),up),J={feet:{},h,tw:h+yaw,P,gaze:h,at,look:h};
  for(const s of'RL'){const m=s=='L'?mx:q=>q,blocks=s==B.s,S=at(m(V(-8,56,0))),home=at(m(CHAMBER)),K=BLK[blocks?B.kind:A.kind],w=q=>face(m(q)),d=q=>ry(m(q),h),HP=d(V(-.2,-.5,-1)),HN=V(0,-1,0);let F,pole,N;
    if(blocks){const[l,e]=[K.load,K.end];F=add(mul(add(mul(home,1-lo),mul(w(l[0]),lo)),1-go),mul(w(e[0]),go));pole=add(mul(add(mul(HP,1-lo),mul(d(l[1]),lo)),1-go),mul(d(e[1]),go));
      N=add(add(mul(add(mul(HN,1-lo),mul(d(l[2]),lo)),1-go),mul(d(e[2]),go)),mul(d(K.via),1.2*sin(PI*go)));if(B.kind=='out')N=add(N,mul(d(V(-.8,0,.6)),1.2*sin(PI*lo)*(1-go)))}
    else{const e=K.end,flat_=A.kind=='in'||A.kind=='out',r=w(BLK[B.kind].pull);F=add(mul(add(mul(w(e[0]),1-lo),mul(r,lo)),1-go),mul(home,go));pole=add(mul(add(mul(d(e[1]),1-lo),mul(d(V(-.3,-1,0)),lo)),1-go),mul(HP,go));
      N=add(add(mul(add(mul(d(e[2]),1-lo),mul(V(0,flat_?-1:1,0),lo)),1-go),mul(HN,go)),mul(d(V(-1,0,0)),flat_?0:1.2*sin(PI*go)))}
    const c=bend(S,F,nrm(pole)),back=q=>m(ry(q,-h-yaw)),f=back(nrm(sub(c.F,c.E))),n0=back(N),n=nrm(sub(n0,mul(f,dot(n0,f)))),D=q=>ry(m(q),h+yaw);J[s]={...c,N:D(n),D:D(cross(n,f)),bare:true}}
  J.eye=add(add(ry(V(0,68,-9),h),P),up);
  for(const s of'RL')J.feet[s]=stand(add(add(ry(V(s=='R'?-3.7:3.7,35,0),h+hips),P),up),add(a.feet[s].p,V(0,3.2,0)),a.feet[s].h,s);
  return J}
// the part of the forearm that meets the strike
const metAt=()=>{const X=body(G.me)[G.punch.now.s];return add(X.F,mul(sub(X.E,X.F),.3))};
{const s0=spots,d0=drawSpots;spots=function(){return G.punch&&G.block?[]:s0()};drawSpots=function(){if(!(G.punch&&G.block))d0()}}
