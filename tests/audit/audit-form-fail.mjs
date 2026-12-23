import { chromium } from 'playwright';
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:390,height:844}});
await p.route('https://wa.me/**', r=>r.abort());
await p.goto('http://localhost:3101/contact',{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
await p.waitForTimeout(1200);
await p.fill('#contact-name','Fail Case'); await p.fill('#contact-phone','9876543210');
await p.fill('#contact-message','Testing the failure path still offers WhatsApp.');
await p.check('#contact-privacy');
await p.click('button[type="submit"]');
await p.waitForTimeout(1800);
const state=await p.evaluate(()=>({
  banner:[...document.querySelectorAll('[role="alert"]')].map(e=>e.innerText.trim().slice(0,160)),
  nameVal:document.querySelector('#contact-name')?.value,
  msgVal:document.querySelector('#contact-message')?.value,
  wa:[...document.querySelectorAll('a[href^="https://wa.me/"]')].map(a=>a.href),
}));
console.log(JSON.stringify(state,null,1));
await p.screenshot({path:'screenshots/after/enquiry-failure.png'});
await b.close();
