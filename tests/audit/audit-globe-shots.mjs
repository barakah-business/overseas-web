import { chromium } from 'playwright';
const b=await chromium.launch();
async function load(p){ await p.addInitScript(()=>{try{sessionStorage.setItem('opbc-preloader-session-v1','1')}catch{}}); await p.goto('http://localhost:3100/',{waitUntil:'networkidle',timeout:60000}).catch(()=>{}); await p.waitForTimeout(1500);}
async function scrollToRegion(p){ for(let i=0;i<24;i++){ await p.mouse.wheel(0,600); await p.waitForTimeout(220); const y=await p.evaluate(()=>document.querySelector('#region').getBoundingClientRect().top); if(y>-50&&y<350) break; } await p.waitForTimeout(1200); }
for(const [name,w,h] of [['desktop',1440,900],['tablet',768,1024],['mobile',390,844]]){
  const p=await b.newPage({viewport:{width:w,height:h}}); await load(p); await scrollToRegion(p);
  await p.screenshot({path:`screenshots/after/globe-${name}.png`});
  await p.getByRole('button',{name:'Next market'}).focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(900);
  await p.screenshot({path:`screenshots/after/globe-${name}-next.png`});
  console.log(name,'done', await p.evaluate(()=>document.querySelector('#region [aria-live="polite"]')?.textContent?.trim()));
  await p.close();
}
await b.close();
