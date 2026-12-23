import { chromium } from 'playwright';
const b=await chromium.launch();
for(const [name,w,h] of [['desktop',1440,900],['tablet',768,1024],['mobile',390,844]]){
  const p=await b.newPage({viewport:{width:w,height:h}});
  await p.goto('http://localhost:3100/',{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
  await p.waitForTimeout(4500);
  await p.locator('#region').scrollIntoViewIfNeeded(); await p.waitForTimeout(1600);
  const info=await p.evaluate(()=>{
    const sec=document.querySelector('#region'); const sr=sec.getBoundingClientRect();
    const canvas=sec.querySelector('canvas'); const cr=canvas?.getBoundingClientRect();
    const els=[...sec.querySelectorAll('h2,h3,p')].map(el=>{const r=el.getBoundingClientRect();return {t:(el.textContent||'').trim().slice(0,30),x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)};}).filter(e=>e.w>0&&e.y>-200&&e.y<innerHeight+200);
    return {sec:{y:Math.round(sr.y),h:Math.round(sr.height)}, canvas: cr?{x:Math.round(cr.x),y:Math.round(cr.y),w:Math.round(cr.width),h:Math.round(cr.height)}:null, els:els.slice(0,12)};
  });
  console.log(name, JSON.stringify(info).slice(0,700));
  await p.screenshot({path:`screenshots/before/globe-${name}.png`});
  await p.close();
}
await b.close();
