import { chromium } from 'playwright';
const b=await chromium.launch();
const out={};
for(const [name,w,h] of [['desktop',1440,900],['tablet',768,1024],['mobile',390,844]]){
  const p=await b.newPage({viewport:{width:w,height:h}});
  await p.goto('http://localhost:3100/',{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
  await p.waitForTimeout(4500);
  await p.locator('#region').scrollIntoViewIfNeeded(); await p.waitForTimeout(1400);
  const info=await p.evaluate(()=>{
    const sec=document.querySelector('#region');
    const overflow=document.documentElement.scrollWidth>innerWidth+1;
    const activeH=sec.querySelector('h3');
    // any text element intersecting another text element badly? check canvas absence + h-overflow only (layout is normal flow)
    return {overflow, hasCanvas:!!sec.querySelector('canvas'), activeLabel:document.querySelector('#region [aria-live]')?.textContent?.trim(), h3:[...sec.querySelectorAll('h3')].map(e=>e.textContent.trim())};
  });
  out[name]=info;
  await p.screenshot({path:`screenshots/after/globe-${name}.png`});
  // keyboard next
  await p.getByRole('button',{name:'Next market'}).focus();
  await p.keyboard.press('Enter'); await p.waitForTimeout(700);
  const after=await p.evaluate(()=>document.querySelector('#region [aria-live="polite"]')?.textContent?.trim());
  out[name].afterNext=after;
  await p.screenshot({path:`screenshots/after/globe-${name}-next.png`});
  await p.close();
}
// reduced motion: no auto-advance
{
  const ctx=await b.newContext({viewport:{width:1280,height:900},reducedMotion:'reduce'});
  const p=await ctx.newPage();
  await p.goto('http://localhost:3100/',{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
  await p.waitForTimeout(4000);
  await p.locator('#region').scrollIntoViewIfNeeded(); await p.waitForTimeout(8500);
  out.reducedMotionPosition=await p.evaluate(()=>document.querySelector('#region [aria-live="polite"]')?.textContent?.trim());
  await ctx.close();
}
// widths overflow sweep for section page
for(const w of [320,360,375,390,414,430,820,1024,1280,1920]){
  const p=await b.newPage({viewport:{width:w,height:900}});
  await p.goto('http://localhost:3100/',{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
  await p.waitForTimeout(2500);
  out['w'+w]=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1?'OVERFLOW':'ok');
  await p.close();
}
console.log(JSON.stringify(out,null,1));
await b.close();
