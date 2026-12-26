// Draws the avatar from the 3D pose, back to front.
let NAVY,DARK,SKIN,PANT,PDK,WHO;const INK='#0c0d18',WOOD='#e3b768',COL={R:'#f0621a',L:'#2f7fd6'};
const A1=1774/1200,B1=1536/1200,SC=15.6/198,pic=(f,s,x,y)=>({i:new Image,f,s,x,y});
const TEXT=pic('h_text.webp',1,0,0);
// Who can be drawn: heads by view, then clothes [main, shade], skin, trousers. `alt` is worn when both players are the same person
const CAST={
  john:{name:'John',y:59,head:{front:pic('h_front.webp',SC/A1,85*A1,202*A1),left:pic('h_left.webp',SC/A1,99*A1,201*A1),right:pic('h_right.webp',SC/A1,89*A1,201*A1),back:pic('h_back.webp',SC/A1,89*A1,195*A1),q:pic('h_q.webp',SC*1.2/B1,76*B1,174*B1),qa:pic('h_qa.webp',SC*1.2/B1,76*B1,174*B1)},cloth:['#23273f','#191c30'],alt:['#7a2436','#5c1a28'],skin:'#f7ae7c',pant:['#33343d','#25262d']},
  nora:{name:'Nora',y:59.2,head:{front:pic('nora_front.webp',0.054267,172.5,274.5),ql:pic('nora_ql.webp',0.054267,184.5,274.5),qla:pic('nora_qla.webp',0.054267,184.5,274.5),right:pic('nora_right.webp',0.054267,192,273),left:pic('nora_left.webp',0.054267,148.5,273),back:pic('nora_back.webp',0.054267,172.5,276),q:pic('nora_q.webp',0.041067,244.5,364.5),qa:pic('nora_qa.webp',0.041067,244.5,364.5)},cloth:['#d8920f','#b4740a'],alt:['#7d5596','#5f3d75'],skin:'#ea9148',pant:['#33323a','#25242b']},
  chip:{name:'Chip',y:60.6,head:{front:pic('chip_front.webp',0.056667,159,204),right:pic('chip_right.webp',0.056667,112.5,204),left:pic('chip_left.webp',0.056667,142.5,204),back:pic('chip_back.webp',0.056667,157.5,204),q:pic('chip_q.webp',0.0372,207,303)},cloth:['#f1ebec','#cfc7cc'],alt:['#a9cde6','#7fa9c8'],skin:'#fbe6c0',pant:['#3b3a42','#2a2930'],joint:'#55504f'},
  doug:{name:'Doug',y:59,head:{front:pic('doug_front.webp',.0622,126,261),ql:pic('doug_ql.webp',.0622,146,261),qla:pic('doug_qla.webp',.0622,146,261),right:pic('doug_right.webp',.0622,130,263),left:pic('doug_left.webp',.0622,149,263),back:pic('doug_back.webp',.0622,129,248),q:pic('doug_q.webp',.0416,184,383)},cloth:['#383338','#262228'],alt:['#3f6152','#2c473b'],skin:'#fba351',pant:['#4a434b','#39333b'],short:true,neck:'#dd8636'}};
// pictures are fetched the first time someone is chosen
const loadCast=id=>CAST[id].ready||=Promise.all([...Object.values(CAST[id].head),...(id=='john'?[TEXT]:[])].map(h=>{h.i.src=h.f;return h.i.decode().catch(()=>{})}));
const outfit=(id,same)=>{const o=CAST[id];return{...o,id,main:same?o.alt:o.cloth}},wear=o=>{WHO=o;[NAVY,DARK]=o.main;SKIN=o.skin;[PANT,PDK]=o.pant};
const CAST_ON={me:'john',foe:'john'},myself=()=>outfit(CAST_ON.me),mate=()=>outfit(CAST_ON.foe,CAST_ON.foe==CAST_ON.me);
let c,W=0,H=0,K=13;                            // K: pixels per inch at the body
const FOC=260;
let C={at:[0,43,260],h:PI,c:1,s:0,p:0,f:1,y:0},INSIDE=false;      // camera: place, direction, tilt, focal length, middle of the picture
function eye(v){const d=ry(sub(v,C.at),-C.h),z=d[2]*C.c-d[1]*C.s,y=d[2]*C.s+d[1]*C.c,q=C.f/max(z,3);return[W/2-d[0]*q,C.y-y*q,-z,q]}
function aimCamera(J){
  const s=min(G.zs,1),b=clamp(G.zs-1,0,1),e=smooth(b),k=min(W/G.wide,H/98)*2**(.7*s),look=43+9*max(0,s),P=clamp(G.pitch+G.lift,0,PI/4);
  const far=add([G.look[0],look+FOC*sin(P),G.look[2]],mul(fwd(G.cam),FOC*cos(P))),near=J.eye,f0=k*FOC,f1=min(W,H*1.05)*G.fov,h0=G.cam+PI;
  const at=add(far,mul(sub(near,far),e)),h=h0+wrap(J.look-h0)*e,p=mix(P,G.tilt,e),f=Math.exp(mix(Math.log(f0),Math.log(f1),e));
  C={at,h,p,c:cos(p),s:sin(p),f,y:H*mix(G.mid,.5,e)};INSIDE=len(sub(at,J.at(V(0,64,0))))<34;
  K=mix(k,f1/210,e);C.hz=mix(H*G.mid+(18-(P-.09)*170+(look-43))*k,H/2-f1*tan(p)+68*f1/210,e)}
function spline(P,close){const n=P.length,g=i=>close?P[(i+n)%n]:P[clamp(i,0,n-1)];c.moveTo(P[0][0],P[0][1]);for(let i=0;i<(close?n:n-1);i++){const a=g(i-1),b=g(i),d=g(i+1),e=g(i+2);c.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1])}if(close)c.closePath()}
function limb(A,B,ra,rb){const x=B[0]-A[0],y=B[1]-A[1],n=hypot(x,y);c.beginPath();if(n<1e-3||n<=abs(ra-rb)){const q=ra>rb?A:B;c.arc(q[0],q[1],max(ra,rb),0,7);return}const g=atan2(y,x),k=acos((ra-rb)/n);c.arc(A[0],A[1],ra,g+k,g-k+2*PI);c.arc(B[0],B[1],rb,g-k,g+k);c.closePath()}
const fill=s=>{c.fillStyle=s;c.fill()},line=(s,w)=>{c.strokeStyle=s;c.lineWidth=w;c.stroke()};
const TY=[34.5,36.5,38.5,43,48,52.5,55.5,57.3],TA_=[7.3,7.4,7.9,7.7,7.7,8.1,7.2,3.6],TB_=[4.7,4.8,5.3,5.1,5.3,5.3,4.4,3.4];
function sleeve(A,B,ra,rb,col,sh){limb(A,B,(ra+.21)*A[3],(rb+.21)*B[3]);fill(INK);limb(A,B,(ra-.21)*A[3],(rb-.21)*B[3]);fill(col);if(sh){c.save();c.clip();limb([A[0]+.2*A[3],A[1]+1.5*A[3]],[B[0]+.2*B[3],B[1]+1.3*B[3]],ra*.8*A[3],rb*.75*B[3]);c.globalAlpha=.75;fill(sh);c.restore()}}
function torso(J,tw){
  const R=(x,y,z)=>eye(J.at(V(x,y,z))),co=cos(tw),si=sin(tw),l=[],r=[];
  TY.forEach((y,i)=>{const q=R(0,y,0),w=hypot(TA_[i]*co,TB_[i]*si)*q[3];l.push([q[0]-w,q[1]]);r.unshift([q[0]+w,q[1]])});
  const O=l.concat(r),k=R(0,45,0)[3],cx=R(0,45,0)[0];c.beginPath();spline(O,1);fill(NAVY);c.save();c.clip();
  c.beginPath();c.moveTo(l[0][0],l[0][1]+20);c.bezierCurveTo(l[2][0]+1.2*k,l[2][1],l[4][0]+1.6*k,l[4][1],l[5][0]+.6*k,l[5][1]);c.lineTo(l[5][0]-90,l[5][1]);c.lineTo(l[0][0]-90,l[0][1]+20);c.globalAlpha=.8;fill(DARK);c.globalAlpha=1;
  c.beginPath();spline([[l[2][0],l[2][1]+.3*k],[cx,R(0,38.5,0)[1]+k],[r[5][0],r[5][1]+.3*k]]);line(INK,.34*k);
  const on=(x,y,s=1)=>R(x,y,s*5.25*sqrt(max(0,1-(x/8.2)**2)));
  if(WHO.id!='john')clothes(R,on,co,k,l,r);
  else if(co>.12){c.beginPath();[[-6.3,38.6],[-6.2,40.6],[-4.2,45.6],[0,45.7],[4.2,45.6],[6.2,40.6],[6.3,38.6]].forEach(([x,y],i)=>{const v=on(x,y);i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1])});line(INK,.36*k);
    for(const x of[-1.5,1.5]){const a=on(x,54.3),b=on(x,48.2+(x>0?.5:0));for(const[w,s]of[[1,INK],[.55,'#f3e8d8']]){c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);line(s,w*k)}}}
  if(WHO.id=='john'&&co<-.2&&TEXT.i.naturalWidth){const o=R(5.8,50.2,-5),x=R(-5.8,50.2,-5),y=R(5.8,43.6,-5),w=TEXT.i.naturalWidth,h=TEXT.i.naturalHeight;c.save();c.transform((x[0]-o[0])/w,(x[1]-o[1])/w,(y[0]-o[0])/h,(y[1]-o[1])/h,o[0],o[1]);c.drawImage(TEXT.i,0,0);c.restore()}
  c.restore();c.beginPath();spline(O,1);line(INK,.44*k);
  if(WHO.id!='john')return;
  if(co<-.15){c.beginPath();spline([[-5.6,56.8,2.5],[-5.8,54,4.6],[-3.2,51.7,6.4],[0,51.1,6.9],[3.2,51.7,6.4],[5.8,54,4.6],[5.6,56.8,2.5],[0,58,2.5]].map(([x,y,z])=>R(x,y,-z)),1);fill(NAVY);line(INK,.42*k);c.beginPath();spline([[-4,55.4,5.2],[0,53.4,6.6],[4,55.4,5.2]].map(([x,y,z])=>R(x,y,-z)));line(INK,.3*k)}
  if(co>.1){const v=on(0,56.3);c.beginPath();c.ellipse(v[0],v[1],2.7*max(co,.3)*v[3],2.4*v[3],0,0,7);fill('#fff7ea')}}
function path(P,close){c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));if(close)c.closePath()}
function clothes(R,on,co,k,l,r){                // drawn inside the outline of the body
  const seen=co>.12,lerp=(y,a)=>{const q=R(0,y,0);return q[1]};
  if(WHO.id=='nora'){
    const hem=lerp(36.9);c.beginPath();c.moveTo(l[0][0]-20,hem);c.quadraticCurveTo(R(0,36.9,0)[0],hem+.9*k,r[0][0]+20,hem);line(INK,.3*k);
    for(let i=0;i<15;i++){const g=(i-7)/7*1.45,a=hypot(7.4*co,4.8*sqrt(max(0,1-co*co)))*sin(g),x=R(0,36,0)[0]+a*k;c.beginPath();c.moveTo(x,hem+(.9*cos(g))*k);c.lineTo(x,hem+4*k);line(DARK,.28*k)}
    if(!seen)return;
    const V1=[[-3.6,57.4],[-2.2,51],[-1.25,46.5],[-1.2,40],[-1.5,33]],a=V1.map(([x,y])=>on(x,y)),b=V1.map(([x,y])=>on(-x,y));
    path([...a,...[...b].reverse()],1);fill('#fdf0de');c.save();c.clip();path([on(-3,37),on(3,37),on(3,30),on(-3,30)],1);fill(PANT);line(INK,.35*k);c.restore();
    for(const q of[a,b]){path(q);line(INK,.4*k)}for(const s of[-1,1]){path(V1.map(([x,y])=>on(s*(-x+1.45),y)));line(DARK,.34*k)}
    for(const y of[46,42.6,39.2]){const q=on(1.95,y);c.beginPath();c.arc(q[0],q[1],.52*k,0,7);fill('#2b2523');line(INK,.2*k)}
    for(const s of[-1,1]){path([[3.2,42.6],[6.5,42.4],[6.4,37.7],[3.5,37.6]].map(([x,y])=>on(s*x,y)),1);line(INK,.32*k)}
  }else if(WHO.id=='doug'){
    const hem=lerp(36.1);path([[l[0][0]-20,hem-.4*k],[R(0,36,0)[0],hem+.9*k],[r[0][0]+20,hem-.4*k]]);line(INK,.26*k);
    if(!seen){path([[-7,52.6],[0,53.1],[7,52.6]].map(([x,y])=>on(x,y,-1)));line(INK,.26*k);return}
    for(const x of[-.95,.95]){path([[x,54],[x,46],[x,37]].map(([x,y])=>on(x,y)));line(INK,.26*k)}
    for(const y of[51,47.4,43.8,40.2]){const q=on(0,y);c.beginPath();c.arc(q[0],q[1],.42*k,0,7);fill('#6b636b');line(INK,.2*k)}
    for(const[P]of[[[[-6,41.5],[-4.4,40.4],[-2.4,40.2]]],[[[5.6,46.5],[4,44],[2.6,42.6]]]]){path(P.map(([x,y])=>on(x,y)));line(INK,.24*k)}
  }else{
    const y0=lerp(37.6),y1=lerp(36);c.fillStyle=PANT;c.fillRect(l[0][0]-40,y1,r[0][0]-l[0][0]+80,20*k);c.fillStyle='#1d1c22';c.fillRect(l[0][0]-40,y0,r[0][0]-l[0][0]+80,y1-y0);for(const y of[y0,y1]){path([[l[0][0]-40,y],[r[0][0]+40,y]]);line(INK,.3*k)}
    path([[-3,44],[-5.4,40.5]].map(([x,y])=>on(x,y,seen?1:-1)));line(DARK,.35*k);
    if(!seen)return;
    path([[-1.1,37.4],[1.1,37.4],[1.1,36.2],[-1.1,36.2]].map(([x,y])=>on(x,y)),1);fill('#9a9698');line(INK,.28*k);
    path([[2.7,51.6],[5.3,51.6],[5.3,48.5],[2.7,48.5]].map(([x,y])=>on(x,y)),1);fill('#fff');line(INK,.32*k);path([[4,52.4],[4,51.2]].map(([x,y])=>on(x,y)));line('#55504f',.75*k);
    path([[-.75,54],[.75,54],[.9,42],[-.7,39.4],[-2.2,42.4]].map(([x,y])=>on(x,y)),1);fill('#ff7a1c');line(INK,.38*k)}}
function neckline(J,front){                     // neck and collar of Nora and Chip. The near half is drawn over the head, the far half behind it
  const R=(x,y,z)=>eye(J.at(V(x,y,z))),m=R(0,57,0),zc=m[2],k=m[3],chip=WHO.id=='chip',doug=WHO.id=='doug',rx=chip?3.5:3.9,rz=chip?3.4:3.6;
  if(!front){const a=R(0,56,0),b=R(0,WHO.y+1.2,.2),w=chip?2:1.75;limb(a,b,w*k+.21*k,w*k+.21*k);fill(INK);limb(a,b,w*k-.21*k,w*k-.21*k);fill(chip?WHO.joint:WHO.neck||'#d27a35');if(chip)for(const y of[58.4,59.6]){const q=R(0,y,0);path([[q[0]-1.9*k,q[1]],[q[0],q[1]+.4*k],[q[0]+1.9*k,q[1]]]);line(INK,.25*k)}}
  const P=[];for(let i=0;i<=48;i++){const g=2*PI*i/48,f=max(0,cos(g));P.push([...R(rx*sin(g),57.2-(chip?.9:1.5)*f**1.5,rz*cos(g)),cos(g)])}
  const T=chip||doug?[[2.5,INK,0],[1.8,NAVY,0]]:[[1.9,INK,0],[1.25,NAVY,0]];
  for(const[w,s]of T)for(let i=0;i<48;i++){const a=P[i],b=P[i+1];if((a[2]+b[2]>=2*zc)!=front)continue;path([a,b]);line(!chip&&!doug&&s!=INK&&a[4]>.35?'#fdf0de':s,w*k)}
  if(doug&&front&&dot(sub(J.at(V(0,57,4)),J.at(V(0,57,0))),fwd(C.h+PI))>.2){path([[-2.6,56.6,3.9],[2.6,56.6,3.9],[0,51.8,5.6]].map(v=>R(...v)),1);fill(WHO.skin);path([[-1.9,55.2,4.6],[1.9,55.2,4.6],[0,51.8,5.6]].map(v=>R(...v)),1);fill('#1d1a1f');for(const s of[-1,1]){path([[3,58,2.6],[4.6,55.6,3.6],[3.6,52.4,5.2],[.3,51.6,5.7],[2.3,55.4,4.4]].map(([x,y,z])=>R(s*x,y,z)),1);fill(NAVY);line(INK,.36*k)}}
  if(chip&&front&&dot(sub(J.at(V(0,57,4)),J.at(V(0,57,0))),fwd(C.h+PI))>.6){for(const s of[-1,1]){path([[.2,56.2,4.4],[3.3,57.6,2.6],[3.7,54.2,4.6],[1.7,53.2,5.4]].map(([x,y,z])=>R(s*x,y,z)),1);fill(NAVY);line(INK,.36*k)}
    path([[-1.1,56,5.2],[1.1,56,5.2],[.7,53.6,5.7],[-.7,53.6,5.7]].map(v=>R(...v)),1);fill('#ff7a1c');line(INK,.36*k)}}
function antenna(J,h){                          // on his right, so it is placed in space and stays right from every side
  const o=J.at(V(0,59,.3)),at=(x,y,z)=>eye(add(o,ry(V(x,y-59,z),h))),a=at(-3.7,70.9,0),m=at(-4.3,72.8,-1),b=at(-5.8,74.4,-2.4),k=a[3];
  for(const[w,s]of[[1.5,INK],[.85,WHO.joint]]){c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo(m[0],m[1],b[0],b[1]);line(s,w*k)}c.beginPath();c.arc(b[0],b[1],1.05*k,0,7);fill('#ff7a1c');line(INK,.4*k)}
function collar(J,front,tw){
  if(WHO.id!='john')return neckline(J,front);
  const R=(x,y,z)=>eye(J.at(V(x,y,z))),zc=R(0,57,0)[2],k=R(0,57,0)[3],P=[];for(let i=0;i<=40;i++){const g=2*PI*i/40;P.push(R(4.6*sin(g),57.6-2.3*max(0,cos(g))**1.5+.3*max(0,-cos(g)),4.3*cos(g)))}
  for(const[w,s,dy]of[[4.5,INK,0],[3.6,NAVY,0],[.3,INK,.5]]){c.beginPath();let on=0;for(const q of P){const v=(q[2]>=zc)==front;if(v)on?c.lineTo(q[0],q[1]+dy*k):c.moveTo(q[0],q[1]+dy*k);on=v}line(s,w*k)}
  if(front)for(const x of[-2.9,2.9])if(cos(tw+(x>0?.5:-.5))>.05){const a=R(x,56.6,5.3),b=R(x*.92,53,6.3);limb(a,b,.95*a[3],.95*b[3]);fill(INK);c.lineCap='butt';c.beginPath();c.moveTo(mix(a[0],b[0],.3),mix(a[1],b[1],.3));c.lineTo(mix(a[0],b[0],.58),mix(a[1],b[1],.58));line(COL.R,1.7*a[3]);c.lineCap='round'}}
function head(J){
  const dir=J.gaze!=null?J.gaze:J.h+.35*(J.tw-J.h),g=wrap(dir-(C.h+PI))*180/PI,a=abs(g),john=WHO.id=='john',near=J.gaze!=null?(INSIDE?40:24):17,q=J.gaze!=null&&john&&!G.flow?0:58;
  let n,f=false;const turned=wrap(J.h-(C.h+PI)),beat=G.clock/5+(THEIRS?.45:0),away=!INSIDE&&!J.face&&beat%1>.25;      // from the front and from three quarters, his eyes are on the camera a quarter of the time. In Join your partner still watches you
  if(a<near&&away){n='q';if(abs(turned)>.06?turned<0:floor(beat)%2){if(WHO.head.ql)n='ql';else f=true}}else if(a<near)n='front';else if(a<q){n='q';if(g<0){if(WHO.head.ql)n='ql';else f=true}}else if(a<(J.gaze!=null?135:128))n=g>0?'right':'left';else{n='back';f=john&&g<0}
  if(away&&n[0]=='q'&&WHO.head[n+'a'])n+='a';      // in some of these pictures the eyes were on the camera as well
  if(WHO.id=='chip')antenna(J,dir);
  const h=WHO.head[n],v=eye(J.at(V(0,WHO.y,.3))),s=h.s*v[3];if(!h.i.naturalWidth)return;c.save();c.translate(v[0],v[1]);if(J.nod){const r=g*PI/180;c.translate(sin(r)*J.nod*2.2*v[3],cos(r)*J.nod*3.4*v[3]);c.rotate(J.nod*sin(r));c.scale(1,1-.2*J.nod*max(0,cos(r)))}c.scale(f?-s:s,s);c.drawImage(h.i,-h.x,-h.y);if(J.face){c.translate(-h.x,-h.y);J.face(n)}c.restore()}
const FINGER=[[.3,1.5],[1.3,1.12],[1.72,.05],[1.25,-1.15],[.3,-1.62],[-.5,-1.45]],THUMB=[[-1.55,-.35,1.2],[-.75,-1.75,1.8],[.95,-2.15,1.15]];      // across the palm, toward the back of the hand (and along the stick for the thumb), in inches from the middle of the grip
// the same hand opened out: a.open goes from 0, a fist, to 1, flat. In between the fingers are hooked
const FLAT=[[.7,.75],[1.9,.72],[2.8,.62],[3.6,.48],[4.2,.3],[4.75,.1]],THUMBO=[[-1.3,-.2,1.3],[-.05,-.45,2.45],[1.35,-.6,3]];
// Where two parts meet, the one on top has no outline: its lines stop short and its skin runs on into the other (John, 2026-12-25)
const sides=(A,B,ra,rb,w,from=0,to=1)=>{      // just the two long edges of a part, with soft pen ends
  const x=B[0]-A[0],y=B[1]-A[1],n=hypot(x,y);if(n<1)return;c.lineCap='round';for(const o of[-1,1]){const at=q=>[mix(A[0],B[0],q)-o*y/n*mix(ra*A[3],rb*B[3],q),mix(A[1],B[1],q)+o*x/n*mix(ra*A[3],rb*B[3],q)],P=at(from),Q=at(to);c.beginPath();c.moveTo(P[0],P[1]);c.lineTo(Q[0],Q[1]);line(INK,w*(A[3]+B[3])/2)}};
const flush=(A,B,ra,rb,col)=>{                 // a wrist, or a forearm with no sleeve: outlined along its sides, open at the hand end
  const n=hypot(B[0]-A[0],B[1]-A[1]);sides(A,B,ra,rb,.42,0,max(0,1-1.4*B[3]/max(n,1)));limb(A,B,(ra-.21)*A[3],(rb-.21)*B[3]);fill(col)};
const knob=(E,r)=>{c.beginPath();c.arc(E[0],E[1],r*E[3],0,7)},crook=(S,E,F)=>{for(const[P,w]of[[S,3.2],[F,3.1]]){c.lineCap='round';c.beginPath();c.moveTo(E[0],E[1]);const n=hypot(P[0]-E[0],P[1]-E[1])||1,q=min(1,2.6*E[3]/n);c.lineTo(mix(E[0],P[0],q),mix(E[1],P[1],q));line(SKIN,w*E[3])}};      // a bare elbow: outlined on the outside of the bend, skin running through the inside
function cuffed(A,B,ra,rb,col,sh){             // a forearm in a sleeve. The far end is a round opening seen at an angle, and the wrist comes out of it
  const x=B[0]-A[0],y=B[1]-A[1],n=hypot(x,y)||1,g=atan2(y,x),dz=abs(A[2]-B[2]),f=dz/(hypot(dz,n/A[3])||1),u=-y/n,v=x/n;
  const shape=e=>{const p=(ra+e)*A[3],q=(rb+e)*B[3],h=e*B[3],X=B[0]+x/n*h,Y=B[1]+y/n*h;c.beginPath();c.arc(A[0],A[1],p,0,7);c.closePath();c.moveTo(A[0]-u*p,A[1]-v*p);c.lineTo(X-u*q,Y-v*q);c.lineTo(X+u*q,Y+v*q);c.lineTo(A[0]+u*p,A[1]+v*p);c.closePath();c.moveTo(X+cos(g)*q*f,Y+sin(g)*q*f);c.ellipse(X,Y,q*f,q,g,0,2*PI);c.closePath()};
  shape(.21);fill(INK);shape(-.21);fill(col);if(sh){c.save();c.clip();limb([A[0]+.2*A[3],A[1]+1.5*A[3]],[B[0]+.2*B[3],B[1]+1.3*B[3]],ra*.8*A[3],rb*.75*B[3]);c.globalAlpha=.75;fill(sh);c.restore()}}
function fist(a,d,s,skin){const o=a.open||0,mx3=(p,q)=>p.map((v,i)=>mix(v,q[i],o));                      // closed hand around the stick. Every part is always drawn, the far ones first, so nothing pops in or out as the hand turns
  const n=a.N,k=s=='R'?cross(d,n):cross(n,d),at=(x,y,t)=>eye(add(a.F,add(add(mul(k,x),mul(n,y)),mul(d,t)))),L=[];c.lineCap='round';c.lineJoin='round';
  const bar=(A,B,w,col)=>{c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1]);line(col,w*(A[3]+B[3])/2)},part=(A,B,q)=>[mix(A[0],B[0],q),mix(A[1],B[1],q),0,A[3]],roots=[];
  const tube=(P,w,root)=>{roots.push([root,part(P[0],P[1],.45),w]);for(let i=0;i<P.length-1;i++){const A=P[i],B=P[i+1];
    L.push([(A[2]+B[2])/2,()=>{if(i)bar(A,B,w+.56,INK);else{sides(A,B,w/2+.13,w/2+.13,.3,.2);c.beginPath();c.arc(B[0],B[1],(w+.56)/2*B[3],0,7);fill(INK)}bar(A,B,w,skin);bar(A,i?part(A,P[i-1],.3):root,w,skin);if(P[i+2])bar(B,part(B,P[i+2],.3),w,skin)}])}};      // the skin runs over each joint, so a finger reads as one piece
  const T4=[-1.5,-.5,.5,1.5],back=T4.map(t=>[at(-1.15,.35,t*.8),at(FINGER[0][0]*.6,1.3,t)]),heel=[at(-1.05,-.6,-1.1),at(-1.05,-.55,1)],all=[...back,heel,[back[0][0],back[3][0]],[back[0][1],back[3][1]],[back[0][0],heel[0]],[back[3][0],heel[1]]];
  for(const t of T4){const r=t==-1.5?.9:1;tube(FINGER.map((p,i)=>{const[x,y]=mx3(p,FLAT[i]);return at(x*r,y*r,t*(1+.05*o*i))}),t==-1.5?.76:.86,at(-.45,1.25,t*.95))}
  tube(THUMB.map((v,i)=>at(...mx3(v,THUMBO[i]))),1.02,at(-1.4,.1,.75));
  const f=nrm(sub(a.F,a.E)),w0=eye(sub(a.F,mul(f,2.3))),w1=at(-.6,.35,0);
  L.push([[...back,heel].reduce((z,[A,B])=>z+A[2]+B[2],0)/10,()=>{for(const[w,col]of[[1.86,INK],[1.3,skin]])for(const[A,B]of all)bar(A,B,w,col);c.lineCap='butt';bar(w0,w1,2.4,skin);c.lineCap='round';for(const[A,B,w]of roots)bar(A,B,w,skin)}]);      // palm, opened toward the wrist and toward each finger
  L.sort((p,q)=>p[0]-q[0]).forEach(o=>o[1]())}
function drawBody(J,trail,L,cloth){
  const put=(z,f)=>L.push([z,()=>{wear(cloth);f()}]),bot=cloth.id=='chip',tw=wrap(J.tw-(C.h+PI)),mid=eye(J.at(V(0,47,0)))[2];c.lineCap='round';c.lineJoin='round';
  // the shirt is always on top of the legs (John, 2026-12-25). Only a shin and foot kicked out toward the camera, well in front of him, are drawn over it
  for(const s of'RL'){const f=J.feet[s],h=eye(f.H),k=eye(f.K),a=eye(f.A),high=f.d&&f.A[1]>9,near=high&&min(k[2],a[2])>mid+9,z=near?(k[2]+a[2])/2:high?mid-1.4:mid-70+.1*h[2],z2=high?mid-.8:z+1,q=f.d?(y,z)=>eye(add(f.A,add(mul(f.n,y),mul(f.d,z)))):(y,z)=>eye(add(f.A,ry(V(0,y,z),f.h))),t=q(-1.7,-2.2),e=q(-1.9,6);
    put(z-.5,()=>{limb(t,e,2.35*t[3],2*e[3]);fill(INK);limb(t,e,1.95*t[3],1.6*e[3]);fill(COL[s])});put(z,()=>sleeve(k,a,2.9,2.2,PANT,PDK));put(z2,()=>{sleeve(h,k,3.7,3,PANT,PDK);c.beginPath();c.arc(k[0],k[1],2.5*k[3],0,7);fill(PANT)});
    if(near){const m=eye(add(f.H,mul(sub(f.K,f.H),.42)));put(z-.2,()=>{knob(k,3.2);fill(INK);flush(k,m,3,3.4,PANT)});put(z+.1,()=>{knob(k,2.5);fill(PANT)})}}
  put(mid,()=>torso(J,tw));put(mid-.6,()=>collar(J,false,tw));put(mid+.3,()=>head(J));put(mid+.35,()=>collar(J,true,tw));
  for(const s of'RL'){const a=J[s],S=eye(a.S),E=eye(a.E),F=eye(a.F),cu=eye(add(a.E,mul(sub(a.F,a.E),.76))),cb=eye(add(a.E,mul(sub(a.F,a.E),.68))),z1=(S[2]+E[2])/2+1.2,z2=(E[2]+F[2])/2+1.2;
    if(bot){const hs=eye(add(a.S,mul(sub(a.E,a.S),.58)));put(z1,()=>{sleeve(S,E,1.9,1.7,SKIN);sleeve(S,hs,2.75,2.75,NAVY,DARK)});put(z2,()=>{flush(E,F,1.75,1.35,SKIN);sleeve(cu,eye(add(a.E,mul(sub(a.F,a.E),.87))),1.6,1.6,WHO.joint)});put(max(z1,z2)+.01,()=>{c.beginPath();c.arc(E[0],E[1],2.1*E[3],0,7);fill(WHO.joint);line(INK,.42*E[3])})}
    else if(cloth.short){const m=[.64,.6].map(q=>add(a.S,mul(sub(a.E,a.S),q))),hs=eye(m[0]);put(z1,()=>{sleeve(S,E,2,1.85,SKIN);cuffed(S,hs,2.75,2.6,NAVY,DARK)});put(z2,()=>{knob(E,2.06);fill(INK);flush(E,F,1.85,1.4,SKIN)});put(max(z1,z2)+.01,()=>{crook(S,E,F);if(z1>=z2)cuffed(S,hs,2.75,2.6,NAVY,DARK)})}
    else{put(z1,()=>sleeve(S,E,2.75,2.3,NAVY,DARK));put(z2-.3,()=>flush(cu,F,1.35,1.45,SKIN));put(z2,()=>cuffed(E,cu,2.3,1.75,NAVY,DARK));
    put(max(z1,z2)+.01,()=>{c.beginPath();c.arc(E[0],E[1],2.02*E[3],0,7);fill(NAVY);const p=atan2(S[1]-E[1],S[0]-E[0]),q=wrap(atan2(cu[1]-E[1],cu[0]-E[0])-p),g=p+q/2;if(1-abs(q)/PI>.12)for(const o of[-.42,.42]){c.beginPath();c.moveTo(E[0]+cos(g+o)*2*E[3],E[1]+sin(g+o)*2*E[3]);c.lineTo(E[0]+cos(g+o*1.9)*.55*E[3],E[1]+sin(g+o*1.9)*.55*E[3]);line(INK,.33*E[3])}});
    put(z2+.02,()=>{const x=cu[0]-cb[0],y=cu[1]-cb[1],n=hypot(x,y);if(n>.3*cb[3]){const r=1.75*cb[3];c.beginPath();c.moveTo(cb[0]-y/n*r,cb[1]+x/n*r);c.quadraticCurveTo(cb[0]+x/n*.7*cb[3],cb[1]+y/n*.7*cb[3],cb[0]+y/n*r,cb[1]-x/n*r);line(INK,.32*cb[3])}});}
    if(!a.T||a.away){put(F[2]+1.3,()=>a.bare?fist(a,a.D,s,SKIN):openHand(a,s,SKIN));if(!a.T)continue}      // away: the other hand is holding this one's stick
    const d=mul(sub(a.T,a.B),1/STICK);
    if(!a.away)put(F[2]+1.3,()=>fist(a,d,s,SKIN));
    const N=20,[from,to]=section(s);for(let i=0;i<N;i++){const A=eye(add(a.B,mul(d,STICK*i/N))),B=eye(add(a.B,mul(d,STICK*(i+1)/N))),k=(A[3]+B[3])/2,n=hypot(B[0]-A[0],B[1]-A[1])||1,x=(B[0]-A[0])/n,y=(B[1]-A[1])/n,end=i==0||i==N-1,col=(i+.5)/N>from&&(i+.5)/N<to?COL[s]:i==0?'#7a4b22':WOOD;       // the section that is meant to land wears the hand's colour
      put((A[2]+B[2])/2,()=>{c.lineCap=end?'round':'butt';for(const[w,q,e]of[[1.75*k,INK,end?0:.2],[1.15*k,col,.8]]){c.beginPath();c.moveTo(A[0]-x*e,A[1]-y*e);c.lineTo(B[0]+x*e,B[1]+y*e);line(q,w)}if((i==6||i==11||i==16)&&col==WOOD){c.lineCap='butt';c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(A[0]+x*.35*k,A[1]+y*.35*k);line('#b98a3e',1.15*k)}c.lineCap='round'})}
    const T=trail[s];for(let i=1;i<T.length;i++){const A=eye(T[i-1].p),B=eye(T[i].p),f=1-(G.clock-T[i].t)/.22;if(f>0)put((A[2]+B[2])/2-.6,()=>{c.lineCap='butt';c.globalAlpha=.45*f;c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1]);line(COL[s],1.6*f*A[3]);c.globalAlpha=1;c.lineCap='round'})}}
}
function hands(J,L){                            // your own arms and sticks, seen from your eyes
  const own=myself(),bot=own.id=='chip',near=5,depth=v=>-eye(v)[2],put=(z,f)=>L.push([z,()=>{wear(own);f()}]);
  const cut=(a,b)=>{const p=depth(a),q=depth(b);if(p<near&&q<near)return null;if(p<near)a=add(b,mul(sub(a,b),(q-near)/(q-p)));else if(q<near)b=add(a,mul(sub(b,a),(p-near)/(p-q)));return[eye(a),eye(b)]};
  c.lineCap='round';c.lineJoin='round';
  for(const s of'RL'){const a=J[s],w=add(a.E,mul(sub(a.F,a.E),.76)),F=eye(a.F),d=a.T&&mul(sub(a.T,a.B),1/STICK),[from,to]=section(s);
    if(own.short){const h=add(a.S,mul(sub(a.E,a.S),.64)),up=cut(a.S,h),mi=cut(h,a.E),fo=cut(a.E,a.F),E=eye(a.E);if(up)put((up[0][2]+up[1][2])/2+.02,()=>cuffed(up[0],up[1],2.7,2.55,NAVY,DARK));if(mi)put((up?(up[0][2]+up[1][2])/2:(mi[0][2]+mi[1][2])/2),()=>sleeve(mi[0],mi[1],1.95,1.85,SKIN));if(fo){const z=(fo[0][2]+fo[1][2])/2+.4;const el=-E[2]>near;put(z,()=>{if(el){knob(E,2.06);fill(INK)}flush(fo[0],fo[1],1.85,1.4,SKIN)});if(el&&mi)put(z+.01,()=>crook(mi[0],E,fo[1]))}}
    const up=!own.short&&cut(a.S,a.E),fo=!own.short&&cut(a.E,w),wr=!own.short&&cut(w,a.F);if(up)put((up[0][2]+up[1][2])/2,()=>sleeve(up[0],up[1],bot?1.9:2.6,bot?1.7:2.3,bot?SKIN:NAVY,bot?'':DARK));if(fo)put((fo[0][2]+fo[1][2])/2+.5,()=>(bot?sleeve:cuffed)(fo[0],fo[1],bot?1.75:2.3,bot?1.5:1.75,bot?SKIN:NAVY,bot?'':DARK));if(wr)put(fo&&!bot?(fo[0][2]+fo[1][2])/2+.49:(wr[0][2]+wr[1][2])/2+.4,()=>{flush(wr[0],wr[1],1.35,1.45,SKIN);if(bot)sleeve(wr[0],[mix(wr[0][0],wr[1][0],.4),mix(wr[0][1],wr[1][1],.4),wr[0][2],wr[0][3]],1.65,1.65,WHO.joint)});
    if(!d||a.away){if(-F[2]>near)put(F[2]+1.3,()=>a.bare?fist(a,a.D,s,SKIN):openHand(a,s,SKIN));if(!d)continue}
    for(let i=0;i<20;i++){const g=cut(add(a.B,mul(d,STICK*i/20)),add(a.B,mul(d,STICK*(i+1)/20)));if(!g)continue;const[A,B]=g,n=hypot(B[0]-A[0],B[1]-A[1])||1,x=(B[0]-A[0])/n,y=(B[1]-A[1])/n,k=(A[3]+B[3])/2,col=(i+.5)/20>from&&(i+.5)/20<to?COL[s]:i==0?'#7a4b22':WOOD;
      const bar=(t,col,e)=>{c.beginPath();c.moveTo(A[0]-x*e-y*t*A[3],A[1]-y*e+x*t*A[3]);c.lineTo(B[0]+x*e-y*t*B[3],B[1]+y*e+x*t*B[3]);c.lineTo(B[0]+x*e+y*t*B[3],B[1]+y*e-x*t*B[3]);c.lineTo(A[0]-x*e+y*t*A[3],A[1]-y*e-x*t*A[3]);c.closePath();fill(col)};
      put((A[2]+B[2])/2,()=>{if(i==0||i==19){const q=i?B:A;c.beginPath();c.arc(q[0],q[1],.875*q[3],0,7);fill(INK);c.beginPath();c.arc(q[0],q[1],.575*q[3],0,7);fill(col)}bar(.875,INK,.3);bar(.575,col,1)})}
    if(-F[2]>near&&!a.away)put(F[2]+1.3,()=>fist(a,d,s,SKIN))}}
function room(){
  const hz=C.hz;c.fillStyle='#f3e6cd';c.fillRect(0,0,W,H);            // wall with a row of capiz-shell windows that slides as the view turns
  const w=17*K,off=(((-C.h*120-C.at[0]*cos(C.h)*.3+C.at[2]*sin(C.h)*.3)*K*.45)%w+w)%w,base=hz-80*K;
  for(let top=base;top>-52*K;top-=66*K)if(top<H)for(let x=off-w;x<W+w;x+=w){c.fillStyle='#8a5a34';c.fillRect(x,top,w-1.6*K,52*K);for(let i=0;i<4;i++)for(let j=0;j<13;j++){c.fillStyle=['#fff9e8','#f7eccd','#fdf3da'][(i*5+j*3)%3];c.fillRect(x+.7*K+i*3.55*K,top+.8*K+j*3.9*K,3.2*K,3.55*K)}}
  c.fillStyle='#d9b27a';c.fillRect(0,hz,W,H-hz);c.fillStyle='#8a5a34';c.fillRect(0,hz-1.4*K,W,1.4*K);
  c.save();c.beginPath();c.rect(0,hz,W,H-hz);c.clip();const S=28,gx=floor(G.look[0]/S)*S,gz=floor(G.look[2]/S)*S;
  for(const ax of[0,1])for(let i=-7;i<=8;i++){c.beginPath();let on=0;for(let j=-14;j<=16;j++){const v=ax?V(gx+i*S,0,gz+j*S/2):V(gx+j*S/2,0,gz+i*S),q=eye(v),ok=q[2]<-14&&q[1]>hz;if(ok)on?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]);on=ok}line('#bd945c',1.5)}c.restore()}
function star(q,e,col){const k=q[3],f=e/.34,r=(e<.05?.6+e*8:1)*5.6*k*(G.punch||G.twelve&&!G.kick&&!holding()?.55:1);      // smaller over a bare fist, so the hand still shows
  c.save();c.translate(q[0],q[1]);
  c.globalAlpha=1-f;c.beginPath();c.arc(0,0,(5+9*f)*k,0,7);line(col,(1.5*(1-f)+.2)*k);c.globalAlpha=e<.16?1:1-(e-.16)/.18;
  for(const[R,s]of[[r,'#ffcf1f'],[r*.55,'#fffdf0']]){c.beginPath();for(let j=0;j<18;j++){const w=j%2?R*.45:R*(j%4?1:.8);c.lineTo(w*cos(j*PI/9+.15),w*sin(j*PI/9+.15))}c.closePath();fill(s);if(R==r)line(INK,.42*k)}c.restore()}
function flash(h,J){                           // drawn last, over everything, so it shows from every side
  const e=G.clock-h.t;if(e>.5)return;
  if(h.slice){                                 // short range: the contact slides along the stick, so the flash follows it
    const a=J[h.s],d=sub(a.T,a.B),u=clamp(dot(sub(h.p,a.B),d)/dot(d,d),0,1),q=add(a.B,mul(d,u));if(e<.3&&len(sub(q,h.p))<7)h.run.push(q);
    const R=h.run.map(eye);if(R.length>1){c.save();c.globalAlpha=1-e/.5;for(const[w,s]of[[3.2,INK],[2.4,'#ffcf1f'],[1,'#fffdf0']]){c.beginPath();R.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));line(s,w*R[0][3])}c.restore()}
    if(e<.34&&h.run.length)star(eye(h.run[h.run.length-1]),e,COL[h.s])}
  else if(e<.34)star(eye(h.p),e,COL[h.s])}
function spots(){                              // all 45 targets, one grid for each range. Tap one to aim
  const a=G.me,p=G.moving?a.plan:{P1:a.P,h1:a.h},n=G.moving?G.count+1:G.count,o=[];
  RANGE.forEach((g,r)=>HEIGHT.forEach(([,y],h)=>SIDE.forEach(([,x],s)=>o.push({h,s,r,q:eye(add(add(add(p.P1,mul(fwd(p.h1),G.kick?REACH[r][0]:reach(r,n))),mul(side(p.h1),x*(G.kick?REACH[r][1]:g.wide))),V(0,y,0)))}))));return o}
function drawSpots(){if(G.play||(G.flow&&G.foe)||G.bare)return;const my=G.punch?{...(G.flow&&G.next||G.aim),h:max(1,(G.flow&&G.next||G.aim).h)}:G.flow&&G.kick&&G.next||G.aim;if(G.twelve){fanBall();const q=eye(G.T),k=q[3];if(G.moving&&q[2]<-7&&G.twelve.to<13){c.beginPath();c.arc(q[0],q[1],2.6*k,0,7);line('#ffcf1f',.9*k);line(INK,.25*k)}return}const o=spots(),nx=(G.count+7)%6,aimAt=G.kick||G.punch?my:lower(G.aim,(nx?G.cur:G.want)[nx]),grid=[2,1,0].sort((a,b)=>(a==my.r)-(b==my.r)||o[a*15].q[2]-o[b*15].q[2]);
  for(const r of grid){const g=o.slice(r*15,r*15+15),live=r==my.r,seen=v=>v.q[2]<-7;c.lineCap='round';c.globalAlpha=live?.55:.28;
    for(let h=0;h<5;h++)for(let s=0;s<3;s++){const v=g[h*3+s];for(const w of[s<2&&g[h*3+s+1],h<4&&g[h*3+s+3]])if(w&&seen(v)&&seen(w)){c.beginPath();c.moveTo(v.q[0],v.q[1]);c.lineTo(w.q[0],w.q[1]);line('#1b1f38',live?2:1.2)}}
    for(const v of g){if(!seen(v))continue;const on=live&&v.h==aimAt.h&&v.s==my.s,k=v.q[3];c.beginPath();c.arc(v.q[0],v.q[1],(on?2.6:1.15)*k,0,7);if(on){c.globalAlpha=.95;line('#ffcf1f',.9*k);line(INK,.25*k)}else{c.globalAlpha=live?.75:.4;fill('#fffdf0');line(INK,.3*k)}}}
  c.globalAlpha=1}
function draw(J,E){
  aimCamera(J);
  room();for(const b of INSIDE?[E]:[J,E])if(b){const g=eye(V(b.P[0],0,b.P[2]));c.beginPath();c.ellipse(g[0],g[1],13*g[3],3.6*g[3],0,0,7);fill('rgba(60,30,0,.2)')}
  for(const h of G.hits)for(const f of h.feet){if(INSIDE)break;const e=(G.clock-h.t)/.35;if(e<1){const q=eye(f.p);c.globalAlpha=1-e;c.beginPath();c.ellipse(q[0],q[1],(5+9*e)*q[3],(1.6+3*e)*q[3],0,0,7);line(COL[f.s],(1-e)*.8*q[3]+1);c.globalAlpha=1}}
  const behind=INSIDE||abs(wrap(C.h+PI-J.h))>PI/2;if(behind)drawSpots();       // seen from the back, the targets are on his far side
  const L=[];INSIDE?hands(J,L):drawBody(J,G.me.trail,L,myself());if(E){THEIRS=true;drawBody(E,G.foe.trail,L,mate());THEIRS=false}L.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]());
  if(!behind)drawSpots();G.hits.forEach(h=>flash(h,J));}
const angle=n=>G.twelve?(n>G.count?G.twelve.to||SEQ[G.twelve.seq](G.twelve.at):G.twelve.at):(KN[((n%3)+3)%3]==0?1:2)+(G.cur[((n%6)+6)%6]?8:0);      // forehand 1, backhand 2; rising 9 and 10
const label=n=>n==13?'\u21b6':n==14?'\u21b7':n;                              // the abanico shows which way the fist turns
