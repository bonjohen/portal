// Forms: a string of angles and kicks played as one piece, such as "4 8 4 2 12 fr rl" (John, 2026-12-25). One stick, live left hand.
// Numbers are the 12 angles. f and r are the front kick and the roundhouse, followed by the leg: fr fl rr rl. a is the abanico, there and back.
// The 12 angles stay switched on (G.twelve) the whole time. For a kick, G.kick is set too and takes over the legs until the foot is back on the floor.
const FORM_KICK={fr:['front','R'],fl:['front','L'],rr:['round','R'],rl:['round','L']},FORM_NAME={fr:'Front R',fl:'Front L',rr:'Round R',rl:'Round L',13:'\u21b6',14:'\u21b7'};
function readForm(s){                          // what was typed, as a list, and anything that makes no sense
  const list=[],bad=[];for(const w of s.toLowerCase().replace(/(front|round)(house)?\s*(kick)?\s*(right|left|r\b|l\b)?/g,(_,k,h,q,leg)=>' '+k[0]+(leg||'r')[0]+' ').split(/[\s,;.>-]+/).filter(Boolean)){
    const n=+w,k=w.length==1&&'fr'.includes(w)?w+'r':w;if(n>=1&&n<=12&&n%1==0)list.push(n);else if(FORM_KICK[k])list.push(k);else if(w=='a'||w=='abanico')list.push(13,14);else bad.push(w)}
  return{list,bad}}
function setForm(list){                        // a list to play, or null to stop
  const a=G.me;if(list&&list.length){if(!G.twelve)setTwelve('all');if(G.kick)dropKick();G.form={list,i:0,now:-1,wait:G.clock+.5}}
  else if(G.form){if(G.kick)dropKick();G.form=null}}
function dropKick(){G.blend={t:G.clock,J:body(G.me)};G.kick=null;G.moving=false;G.u=0}
const FORM_GUARD=[-7,52.5,12,.05,.84,.54,.3,3.5,52,10,.15,0];
function formKick(t,first){                    // stands where the last angle left him
  const [kind,leg]=FORM_KICK[t],a=G.me,T=G.twelve,z=s=>dot(sub(a.feet[s].p,a.P),fwd(a.h)),yaw=T.ready?READY[11]:pose12(T.clip,0)[11],hip=clamp((z('R')-z('L'))/16,-1,1)*.26+yaw*.35;
  return{leg,kind,tap:true,at:0,to:0,form:true,arms:[first?0:1,0],home:{h:a.h,P:add(a.P,mul(fwd(a.h),T.rock)),crouch:crouch(abs(z('R')-z('L')))+.8,yaw:hip/1.5}}}
function formArms(K,go,u){                     // one stick: from the last angle to a guard while he kicks, and back
  const T=G.twelve,w=!go?(K.at?1:K.arms[0]):K.at==0?mix(K.arms[0],1,smooth(u)):K.to==0?mix(1,K.arms[1],smooth(u)):1,p=T.ready?READY:pose12(T.clip,0),o=p.map((v,i)=>mix(v,FORM_GUARD[i],w)),U=holdForm(o,T.at,w,R=>turn12(T.clip,0,R,T.ready?1:w));U.w=w;return U}
{const begin0=begin,land0=land;
begin=function(){const f=G.form;if(!f)return begin0();const K=G.kick,L=f.list,next=L[f.i],isKick=t=>FORM_KICK[t];
  if(K&&K.at){if(K.at==3){const go=isKick(next)&&FORM_KICK[next][1]==K.leg;K.tap=!go;if(go){K.kind=FORM_KICK[next][0];f.now=f.i++}K.arms[1]=isKick(L[f.i])&&!go?1:0}return begin0()}      // same leg again: straight from the chamber
  if(f.i>=L.length){f.i=0;f.now=-1;G.kick=null;f.wait=G.clock+1.1;salute(.8);return}      // every time through starts with the salute
  if(G.auto&&G.clock<f.wait)return;
  if(isKick(next))G.kick=formKick(next,!K);else{G.kick=null;G.twelve.want=next}
  f.now=f.i++;begin0()}}
