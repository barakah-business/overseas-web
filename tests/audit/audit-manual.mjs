import { chromium } from 'playwright';
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:390,height:844}});
await p.addInitScript(()=>{try{sessionStorage.setItem('opbc-preloader-session-v1','1')}catch{}});
await p.goto('http://localhost:3100/',{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
await p.waitForTimeout(1800);
// touch targets on home + contact
for(const url of ['http://localhost:3100/','http://localhost:3100/contact']){
  await p.goto(url,{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
  await p.waitForTimeout(1200);
  const small=await p.evaluate(()=>{
    const out=[];
    document.querySelectorAll('a,button,input,select,textarea').forEach(el=>{
      const r=el.getBoundingClientRect(); const cs=getComputedStyle(el);
      if(r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'&&(r.width<24||r.height<24)){
        // only count elements whose center is within viewport-ish page area (all page)
        out.push({tag:el.tagName,text:(el.textContent||el.getAttribute('aria-label')||'').trim().slice(0,30),w:Math.round(r.width),h:Math.round(r.height)});
      }
    });
    return out.slice(0,25);
  });
  console.log(url,'targets<24px:',JSON.stringify(small));
}
// keyboard: tab from top, record focused element + outline/box-shadow
await p.goto('http://localhost:3100/',{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
await p.waitForTimeout(1500);
await p.keyboard.press('Tab'); await p.waitForTimeout(200);
console.log('first tab:', await p.evaluate(()=>{const e=document.activeElement;const cs=getComputedStyle(e);return {tag:e.tagName,text:(e.textContent||'').trim().slice(0,30),href:e.href||'',outline:cs.outlineStyle+' '+cs.outlineWidth,shadow:cs.boxShadow!=='none'};}));
for(let i=0;i<6;i++){ await p.keyboard.press('Tab'); await p.waitForTimeout(120); }
console.log('after 7 tabs:', await p.evaluate(()=>{const e=document.activeElement;return {tag:e.tagName,text:(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,40)};}));
// Escape closes mobile drawer
await p.setViewportSize({width:390,height:844}); await p.waitForTimeout(600);
await p.getByRole('button',{name:'Open menu'}).click(); await p.waitForTimeout(700);
const drawerOpen=await p.evaluate(()=>!!document.querySelector('[role="dialog"][aria-label="Menu"]'));
await p.keyboard.press('Escape'); await p.waitForTimeout(500);
const drawerAfter=await p.evaluate(()=>!!document.querySelector('[role="dialog"][aria-label="Menu"]'));
console.log('drawer open:',drawerOpen,'after Escape:',drawerAfter,'focus returned to:',await p.evaluate(()=>document.activeElement?.getAttribute('aria-label')||document.activeElement?.tagName));
await b.close();
