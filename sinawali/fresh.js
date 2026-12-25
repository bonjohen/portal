// Keeps an open or cached page up to date (John, 2026-12-25). tools/site_copy.py writes the version into the page and into version.txt.
// Looks on arrival, whenever he comes back to the page, and every 10 minutes. A newer version reloads the page: at once on arrival or on coming back, otherwise after a minute without a touch, and never during the game.
{const now=document.documentElement.dataset.version,KEY='sinawali-fresh',keep=o=>{try{sessionStorage.setItem(KEY,JSON.stringify(o))}catch(e){}},kept=()=>{try{return JSON.parse(sessionStorage.getItem(KEY))||{}}catch(e){return{}}};
if(now){
  let touched=0,due='',asking=false,looked=0;const MIN=60000,url=new URL(location.href);
  if(url.searchParams.has('v')){url.searchParams.delete('v');history.replaceState(null,'',url)}
  for(const t of['pointerdown','keydown'])addEventListener(t,()=>{touched=Date.now()},{passive:true,capture:true});
  const go=()=>{if(!due||(typeof G!='undefined'&&G.play))return;const k=kept();if(k.tried==due&&Date.now()-k.at<9*MIN)return;      // the page itself can lag behind version.txt for a few minutes. Don't reload in circles
    const tab=document.querySelector('#tabs .seg [aria-pressed=true]');keep({tried:due,at:Date.now(),tab:tab&&tab.id});url.searchParams.set('v',due);location.replace(url)};
  const look=async soon=>{if(asking)return;asking=true;looked=Date.now();try{const r=await fetch('version.txt?t='+Date.now(),{cache:'no-store'}),v=r.ok?(await r.text()).trim():'';if(/^[0-9a-f]{8}$/.test(v)){due=v==now?'':v;if(soon)go()}}catch(e){}asking=false};
  const k=kept();if(k.tab&&k.tried==now){keep({});addEventListener('load',()=>{const b=document.getElementById(k.tab);if(b&&k.tab!='si')b.click()})}      // back to the tab he was on
  look(true);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)look(true)});addEventListener('pageshow',e=>{if(e.persisted)look(true)});
  setInterval(()=>{if(document.hidden)return;if(Date.now()-looked>10*MIN)look(false);if(Date.now()-touched>MIN)go()},15000)}}
