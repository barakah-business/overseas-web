import { chromium } from 'playwright';
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:900}});
await p.addInitScript(()=>{try{sessionStorage.setItem('opbc-preloader-session-v1','1')}catch{}});
for(const [name,url] of [['home','http://localhost:3100/'],['expertise','http://localhost:3100/expertise'],['contact','http://localhost:3100/contact'],['property','http://localhost:3100/properties/downtown-dubai-tower-residences']]){
  await p.goto(url,{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
  await p.waitForTimeout(1500);
  const d=await p.evaluate(()=>[...document.querySelectorAll('a[href^="https://wa.me"]')].map(a=>{const r=a.getBoundingClientRect();const cs=getComputedStyle(a);return {text:(a.textContent||'').trim().slice(0,30),bg:cs.backgroundColor,color:cs.color,w:Math.round(r.width),h:Math.round(r.height),vis:r.width>0&&r.height>0};}).filter(x=>x.vis));
  console.log(name, JSON.stringify(d));
  if(name==='home'){ await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight)); await p.waitForTimeout(1200); await p.screenshot({path:'screenshots/after/whatsapp-footer.png'}); }
}
await b.close();
