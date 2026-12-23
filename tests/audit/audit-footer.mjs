import { chromium } from 'playwright';
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:900}});
await p.addInitScript(()=>{try{sessionStorage.setItem('opbc-preloader-session-v1','1')}catch{}});
await p.goto('http://localhost:3100/',{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
await p.waitForTimeout(1500);
const footer=p.locator('footer'); await footer.scrollIntoViewIfNeeded(); await p.waitForTimeout(1200);
console.log(await p.evaluate(()=>{
  const heads=[...document.querySelectorAll('footer h3')].map(e=>e.textContent.trim());
  const adv=[...document.querySelectorAll('footer h3')].find(e=>e.textContent.trim()==='Advisory Desk');
  const col=adv?.parentElement; return {heads, advisoryText:col?.innerText?.replace(/\n+/g,' | ').slice(0,300)};
}));
await p.screenshot({path:'screenshots/after/footer-advisory.png'});
await b.close();
