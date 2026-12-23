import { chromium } from 'playwright';
const b=await chromium.launch();
async function load(p){ await p.addInitScript(()=>{try{sessionStorage.setItem('opbc-preloader-session-v1','1')}catch{}}); await p.goto('http://localhost:3100/',{waitUntil:'networkidle',timeout:60000}).catch(()=>{}); await p.waitForTimeout(1500);}
async function scrollToRegion(p){ for(let i=0;i<24;i++){ await p.mouse.wheel(0,600); await p.waitForTimeout(220); const y=await p.evaluate(()=>document.querySelector('#region').getBoundingClientRect().top); if(y>-50&&y<350) break; } await p.waitForTimeout(1800); }
for(const [name,w,h] of [['desktop',1440,900],['tablet',768,1024],['mobile',390,844]]){
  const p=await b.newPage({viewport:{width:w,height:h}}); await load(p); await scrollToRegion(p);
  const info=await p.evaluate(()=>{
    const sec=document.querySelector('#region');
    const markers=[...sec.querySelectorAll('.ax-globe-marker')].map(el=>{const r=el.getBoundingClientRect();const lab=el.querySelector('.ax-marker-label');return {id:el.dataset.id, x:Math.round(r.x+r.width/2), y:Math.round(r.y+r.height/2), inView:r.x>=-10&&r.right<=innerWidth+10&&r.y>=-10&&r.bottom<=innerHeight+10, occluded:el.classList.contains('is-occluded'), labelVisible: lab?getComputedStyle(lab).opacity:null};});
    const canvas=sec.querySelector('canvas'); const cr=canvas?.getBoundingClientRect();
    return {markers, canvas:cr?{w:Math.round(cr.width),h:Math.round(cr.height)}:null, overflow:document.documentElement.scrollWidth>innerWidth+1};
  });
  console.log(name, JSON.stringify(info));
  await p.screenshot({path:`screenshots/after/globe-cover-${name}.png`});
  // static check: screenshot pixel sample twice 1.5s apart at globe center-right should be identical (no rotation)
  await p.close();
}
// static rotation check: marker positions unchanged over time (desktop)
{
  const p=await b.newPage({viewport:{width:1440,height:900}}); await load(p); await scrollToRegion(p);
  const pos=()=>p.evaluate(()=>[...document.querySelectorAll('#region .ax-globe-marker')].map(el=>{const r=el.getBoundingClientRect();return `${el.dataset.id}:${Math.round(r.x)},${Math.round(r.y)}`;}));
  const a=await pos(); await p.waitForTimeout(2500); const c=await pos();
  console.log('STATIC desktop before:',a); console.log('STATIC desktop after :',c); console.log('STATIC unchanged:', JSON.stringify(a)===JSON.stringify(c));
  await p.close();
}
await b.close();
