import { chromium } from 'playwright';
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900}});
await p.goto('https://www.taameergroup.com/en',{waitUntil:'domcontentloaded',timeout:60000}).catch(e=>console.log('ERR',e.message.slice(0,150)));
await p.waitForTimeout(4000);
const info=await p.evaluate(()=>{
  const all=[...document.querySelectorAll('*')].filter(e=>e.children.length===0 && /around the region/i.test(e.textContent||''));
  const hits=all.map(e=>({tag:e.tagName,cls:(e.className||'').toString().slice(0,80),text:e.textContent.trim().slice(0,80)}));
  const bodyText=document.body.innerText.slice(0,600);
  return {hits, bodyStart:bodyText};
});
console.log(JSON.stringify(info,null,1).slice(0,2500));
await p.screenshot({path:'screenshots/before/taameer-desktop-full.png',fullPage:true}).catch(()=>{});
await b.close();
