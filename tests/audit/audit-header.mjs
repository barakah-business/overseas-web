import { chromium } from 'playwright';
const b=await chromium.launch(); const out={};
for(const w of [320,360,375,390,414,430,640,768,820,1024,1280,1440,1920]){
  const p=await b.newPage({viewport:{width:w,height:900}});
  await p.goto('http://localhost:3100/',{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
  await p.waitForTimeout(900);
  const d=await p.evaluate(()=>{
    const btns=[...document.querySelectorAll('header .ax-btn')].map(el=>{const r=el.getBoundingClientRect();return {t:(el.textContent||'').trim().slice(0,28),vis:r.width>0,w:Math.round(r.width),h:Math.round(r.height),sw:el.scrollWidth,cw:el.clientWidth,sh:el.scrollHeight,ch:el.clientHeight};}).filter(x=>x.vis);
    const logo=document.querySelector('header img')?.getBoundingClientRect();
    return {overflow:document.documentElement.scrollWidth>innerWidth+1, btns, font:getComputedStyle(document.querySelector('header .ax-btn')||document.body).fontSize};
  });
  // 200% text zoom simulation: double root font-size (rem-based sizes scale)
  const z=await p.evaluate(async()=>{
    const prev=document.documentElement.style.fontSize; document.documentElement.style.fontSize='32px';
    await new Promise(r=>setTimeout(r,300));
    const de=document.documentElement; const btns=[...document.querySelectorAll('header .ax-btn')].map(el=>{const r=el.getBoundingClientRect();return {t:(el.textContent||'').trim().slice(0,28),vis:r.width>0,w:Math.round(r.width),h:Math.round(r.height),sw:el.scrollWidth,cw:el.clientWidth};}).filter(x=>x.vis);
    const res={overflow:de.scrollWidth>innerWidth+1, btns};
    document.documentElement.style.fontSize=prev; return res;
  });
  out[w]={...d, zoom200:z};
  console.log(w,'overflow:',d.overflow?'YES':'no','| zoom200 overflow:',z.overflow?'YES':'no','| btns:',JSON.stringify(d.btns),'| zoomBtns:',JSON.stringify(z.btns));
  await p.close();
}
// screenshots after
for(const w of [320,768,1280]){
  const p=await b.newPage({viewport:{width:w,height:900}});
  await p.goto('http://localhost:3100/',{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
  await p.waitForTimeout(1200); await p.screenshot({path:`screenshots/after/header-${w}.png`}); await p.close();
}
await b.close();
