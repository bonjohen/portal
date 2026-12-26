// Pugay, the salute most widely taught in the Philippines, and standing at attention (John, 2026-12-25). Sources are in docs/motions.md.
// Ready: feet apart, the stick level in front of the thighs, a hand on each end. Pugay: the left foot comes in, the right hand goes to the left chest with the stick upright, the left hand hangs open, and the head bows. Then ready again, and into the stance.
// With two sticks both go to the right hand. Everyone on the floor does it together. G.salute runs in seconds; .wait counts down first, and nothing else starts until it is over.
const BOW=[0,.7,1.15,1.8,2.75,3.35,3.55,4.3],AWAY=BOW[6],OVER=BOW[7];      // to ready, held, to the chest, held for the bow, back to ready, held, to the stance
const READYR=[-12,35.8,7,1,0,0,.25],READYL=[-11,35.8,7,1,0,0,.25],CHEST=[4.5,50.3,7.2,.2,.98,.03,.5],SIDEHAND=[-9.6,34.2,1.2,0,-.42,.91,.1];
const FACES={H:V(0,0,1),P:V(0,0,1),A:V(-1,0,0)},PAIRUP=1.3;      // how the back of the hand faces at each place, and how far apart two sticks lie in one hand
const share=(a,b,t)=>smooth(clamp((t-a)/(b-a),0,1)),bowed=t=>(G.salute.from?1:share(0,BOW[1],t))*(1-share(AWAY,OVER,t)),bowing=()=>G.salute&&G.salute.t>=0;
tall=()=>bowing()?TALL*bowed(G.salute.t):0;together=()=>bowing()&&G.salute.t<AWAY?1:0;
function salute(wait=0){if(G.play||(G.kick&&!G.form))return;const q=G.salute;
  if(q&&q.att&&q.t>=BOW[1]&&!q.out){G.salute={wait:0,t:0,from:true,old:q.arms,back:q.back};walkFeet(q.home);return}      // already at attention
  if(bowing())return;if(G.fade&&G.twelve)G.twelve.ready=true;G.salute={wait,t:-1}}
function attention(){const q=G.salute;if(G.play)return;if(q&&q.att&&!q.out){if(q.t<0)G.salute=null;else q.out=true;return}if(bowing()){q.then=true;return}G.salute={wait:0,t:-1,att:true}}
const everyone=()=>[G.me,G.foe].filter(Boolean);
function walkFeet(home){                       // where each foot goes and when. home: where they stood before
  const q=G.salute;q.home=home||everyone().map(a=>({R:a.feet.R,L:a.feet.L}));q.feet=everyone().map((a,i)=>{const at=x=>({p:add(a.P,mul(side(a.h),x)),h:a.h}),o={};for(const s of'RL'){const m=s=='R'?-1:1,L=[a.feet[s]];
      if(q.att)L.push([s=='L'?0:.26,.42,at(3.6*m)]);else{L.push([s=='L'?.05:.25,.42,at(5.5*m)]);if(s=='L')L.push([BOW[2]+.05,.5,at(1.7)],[BOW[4]+.05,.5,at(5.5)])}
      if(q.back)L.push([AWAY+(s=='L'?0:.25),.45,q.home[i][s]]);o[s]=L}return o})}
function footAt(L,t){let from=L[0];for(const[t0,d,to]of L.slice(1)){if(t<=t0)break;const e=clamp((t-t0)/d,0,1),w=smooth(e),far=flat(from.p,to.p)>1;from={p:add(add(V(from.p[0],0,from.p[2]),mul(sub(to.p,V(from.p[0],0,from.p[2])),w)),V(0,from.p[1]*(1-w)+(far?2.4*sin(PI*e):0),0)),h:from.h+wrap(to.h-from.h)*w}}return from}
function startSalute(){const q=G.salute,T=G.twelve;if(T&&!T.ready){G.fade={t:G.clock,J:body(G.me)};T.ready=true;return}q.t=0;G.u=0;PAIR.wT=PAIR.vT=0;for(const a of everyone()){for(const s of'RL'){const k=a.step&&a.step[s];if(k){const u=clamp(k.u,0,1),p=add(k.from,mul(sub(k.to,k.from),smooth(u)));a.feet[s]={p:V(p[0],2.9*sin(PI*u),p[2]),h:k.h0+wrap(k.h1-k.h0)*smooth(u)}}}a.step=null}      // a foot in the air goes on from where it is
  q.back=!!(G.punch||G.kick);walkFeet()}
const swingOf=a=>{const u=nrm(sub(a.F,a.S)),v=sub(a.E,a.S),e=nrm(sub(v,mul(u,dot(u,v)))),dn=nrm(sub(V(0,-1,0),mul(u,-u[1])));let ot=cross(u,dn);if(ot[0]>0)ot=mul(ot,-1);return atan2(dot(e,ot),dot(e,dn))};
const swing=(a,b,e)=>{a=nrm(a);b=nrm(b);const x=add(cross(a,b),V(dot(a,b)<0?.004:0,1e-9,0)),k=nrm(sub(x,mul(a,dot(x,a)))),g=acos(clamp(dot(a,b),-1,1))*e;return nrm(add(mul(a,cos(g)),mul(cross(k,a),sin(g))))};      // turn at an even rate, even when the stick has to come nearly all the way round
const places=(s,none)=>{const q=G.salute,o=q.att?'AAAAAA':s=='L'?none?'AAAAAA':'HHAAHH':none?'AAPPAA':'HHPPHH';return(q.from?'A':'b')+o+'b'};      // one letter for each time in BOW: base, ready, chest, at the side
const spot=(c,s,base,two)=>c=='b'?base:c=='A'?SIDEHAND:c=='P'?CHEST:s=='R'?READYR:two?READYL.map((v,i)=>i==2?v+PAIRUP:v):READYL;
function bowPose(s,base,t,none,two){           // the seven numbers of one arm, t seconds in, and how much of each place is in it
  const k=places(s,none);let i=0;while(i<BOW.length-2&&t>BOW[i+1])i++;const v=clamp((t-BOW[i])/(BOW[i+1]-BOW[i]),0,1),e=smooth(v),A=spot(k[i],s,base,two),B=spot(k[i+1],s,base,two),o=A.map((x,j)=>mix(x,B[j],e)),d=swing(V(A[3],A[4],A[5]),V(B[3],B[4],B[5]),e),w={b:0,H:0,P:0,A:0};
  if(k[i]!=k[i+1])o[2]+=3*sin(PI*v);o[3]=d[0];o[4]=d[1];o[5]=d[2];w[k[i]]+=1-e;w[k[i+1]]+=e;return{o,w}}
function bow(J,a){
  const q=G.salute,t=q.t,w=bowed(t),y=wrap(J.tw-J.h),at0=J.at,o0=at0(V(0,0,0)),tw0=J.tw,tw=tw0-y*w,at=v=>at0(ry(v,-y*w)),who=a===G.me?'me':'foe',mine=(q.arms||={})[who]||={},none=!!J.R.bare,two=!!J.L.T,out=(v,m)=>at(m(v)),dir=(v,m)=>ry(m(v),tw),same=v=>v;let right=null;
  for(const s of'RL'){const A=J[s],m=s=='L'?mx:same;
    if(!mine[s]){const L=v=>m(ry(sub(v,o0),-tw0)),b={S:L(A.S),E:L(A.E),F:L(A.F)},d=m(ry(A.T?stickDir(A):A.D,-tw0)),was=q.old&&q.old[who]?.[s],base=was?was.base:[...b.F,...d,swingOf(b)],N=was?was.N:A.N&&m(ry(A.N,-tw0));
      const plan=(N||!none)&&planTurn(u=>{const{o,w}=bowPose(s,base,u*OVER,none,two),p=arm(o,0),h=add(add(mul(FACES.H,w.H),mul(FACES.P,w.P)),mul(FACES.A,w.A)),z=(none?wantBare:wantTurn)(p,h,4),n=nrm(z.n);if(N)z.n=add(mul(n,1-w.b),mul(N,w.b));z.n=sub(z.n,mul(z.d,dot(z.n,z.d)));return z},14);mine[s]={base,N,plan}}
    const{o,w:W}=bowPose(s,mine[s].base,t,none,two),p=arm(o,0),f=nrm(sub(p.F,p.E)),r={S:out(p.S,m),E:out(p.E,m),F:out(p.F,m)},open=()=>{const d=nrm(add(mul(A.bare||A.T?f:V(o[3],o[4],o[5]),1-W.A),mul(f,W.A)));r.D=dir(d,m);r.flat=W.A;r.out=dir(V(0,0,-1),m)};      // flat against the leg, thumb to the front
    if(s=='R'){if(none){if(W.A>.5||(!A.bare))open();else{const n=mine.R.plan(t/OVER,f);r.N=dir(n,m);r.D=dir(cross(n,f),m);r.bare=true}}
      else{const d=stickDir(p),n=mine.R.plan(t/OVER,d);r.B=out(p.B,m);r.T=out(p.T,m);r.N=dir(n,m);right={F:p.F,d,n}}}
    else if(two&&!q.att&&t>BOW[2]&&t<BOW[5]){const e=add(right.F,mul(right.n,PAIRUP));open();r.away=true;r.B=at(add(e,mul(right.d,26)));r.T=at(add(e,mul(right.d,-4)))}      // the right hand has both
    else if(A.T||(!none&&W.H>.55)){const d=stickDir(p),n=mine.L.plan(t/OVER,d);r.N=dir(n,m);if(A.T){r.B=out(p.B,m);r.T=out(p.T,m)}else{r.D=dir(d,m);r.bare=true}}
    else if(A.bare&&W.A<.5){const n=mine.L.plan(t/OVER,f);r.N=dir(n,m);r.D=dir(cross(n,f),m);r.bare=true}
    else open();
    J[s]=r}
  J.at=at;J.tw=tw;if(!q.att)J.nod=.42*share(BOW[3]-.05,BOW[3]+.25,t)*(1-share(BOW[4]-.3,BOW[4],t))}
{const begin0=begin,body0=body,tick0=tick,form0=setForm,feet0=stepFeet;
stepFeet=function(a,dt){if(!bowing())feet0(a,dt)};
begin=function(){if(G.salute&&!(G.kick&&G.kick.at))return;begin0()};      // a kick in the air is finished first
setForm=function(list){form0(list);if(G.form)salute(.4);else if(G.salute)G.salute=null};
tick=function(dt){const q=G.salute;tick0(dt);if(!q||q!==G.salute)return;
  if(q.t<0){if(G.moving||G.fade||G.blend||(G.kick&&G.kick.at))return;if((q.wait-=dt)<=0)startSalute();return}
  q.t+=dt;if(q.att){if(!q.out)q.t=min(q.t,BOW[1]);else if(q.t<AWAY)q.t=AWAY}
  everyone().forEach((a,i)=>{if(q.feet[i])for(const s of'RL')a.feet[s]=footAt(q.feet[i][s],q.t)});
  if(G.twelve){const a=G.me,e=clamp((q.t-AWAY)/(OVER-AWAY-.1),0,1),w=smooth(e);if(e>0){q.go||={P:a.P,R:a.feet.R,L:a.feet.L,to:{p:add(a.feet.R.p,ry(V(-9.8,0,17),a.h)),h:a.h-.08}};const s=q.go;      // into the stance: the right foot goes half a meter, 30 degrees off the line
      a.feet.R={p:add(add(s.R.p,mul(sub(s.to.p,s.R.p),w)),V(0,2.6*sin(PI*e),0)),h:mix(s.R.h,s.to.h,w)};a.feet.L={p:s.L.p,h:s.L.h+.55*w};const m=mul(add(s.to.p,s.L.p),.5);a.P=add(s.P,mul(sub(V(m[0],s.P[1],m[2]),s.P),w))}}
  if(q.t>=OVER){for(const a of everyone())for(const s of'RL')a.feet[s]={p:V(a.feet[s].p[0],0,a.feet[s].p[2]),h:a.feet[s].h};G.salute=null;if(q.then)attention();if(G.form)G.form.wait=G.clock+.15}};
body=function(a){const J=body0(a);if(a===G.me&&G.kick&&!G.form&&G.hold.kick<2)holdKick(J);if(bowing())bow(J,a);return J}}
