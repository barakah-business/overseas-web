import { chromium } from 'playwright';
const b=await chromium.launch();
for(const [name,w,h] of [['desktop',1440,900],['tablet',768,1024],['mobile',390,844]]){
  const p=await b.newPage({viewport:{width:w,height:h}});
  await p.goto('https://www.taameergroup.com/en',{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await p.waitForTimeout(3500);
  const loc=p.locator('text=Around the region').first();
  await loc.scrollIntoViewIfNeeded().catch(()=>{});
  await p.waitForTimeout(1500);
  await p.screenshot({path:`screenshots/before/taameer-${name}.png`});
  await p.mouse.wheel(0,500); await p.waitForTimeout(900);
  await p.screenshot({path:`screenshots/before/taameer-${name}-scroll.png`});
  await p.close(); console.log(name,'done');
}
await b.close();
