import { chromium } from 'playwright';
const BASE='http://localhost:3104';
const login=await fetch(`${BASE}/api/users/login`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'admin@test.local',password:'TestPass123!'})}).then(r=>r.json());
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:900}});
await ctx.addCookies([{name:'payload-token',value:login.token,domain:'localhost',path:'/'}]);
const p=await ctx.newPage();
await p.goto(`${BASE}/admin/property-manager`,{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
await p.waitForTimeout(2500);
const hasTitle=await p.evaluate(()=>document.body.innerText.includes('Property Manager'));
const rowText=await p.evaluate(()=>{const r=[...document.querySelectorAll('tr')].find(x=>x.innerText.includes('Admin Edited Title'));return r?r.innerText.replace(/\n+/g,' | ').slice(0,220):null;});
console.log('manager loaded:',hasTitle,'| row:',rowText);
await p.screenshot({path:'screenshots/after/admin-property-manager.png'});
// Deactivate via UI
const row=p.locator('tr',{hasText:'Admin Edited Title'});
await row.getByRole('button',{name:'Deactivate',exact:true}).click();
await p.waitForTimeout(1800);
console.log('after deactivate row:', await row.innerText().then(t=>t.replace(/\n+/g,' | ').slice(0,200)).catch(()=>'(row gone - moved to inactive tab)'));
await p.getByRole('tab',{name:'Inactive'}).click(); await p.waitForTimeout(1000);
const inInactive=await p.evaluate(()=>document.body.innerText.includes('Admin Edited Title'));
console.log('visible in Inactive tab:',inInactive);
// public check
const pub=await b.newPage(); await pub.goto(`${BASE}/properties`,{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
await pub.waitForTimeout(1500);
console.log('public /properties contains Admin Edited Title:', await pub.evaluate(()=>document.body.innerText.includes('Admin Edited Title')));
// reactivate via UI
await p.getByRole('tab',{name:'Inactive'}).click().catch(()=>{});
const row2=p.locator('tr',{hasText:'Admin Edited Title'});
await row2.getByRole('button',{name:'Reactivate',exact:true}).click(); await p.waitForTimeout(1500);
const pub2text=await pub.evaluate(()=>{return fetch('/properties').then(r=>r.text()).then(t=>t.includes('Admin Edited Title'));}).catch(()=>null);
console.log('after reactivate public HTML contains title:', pub2text);
// soft delete + restore via UI
await p.getByRole('tab',{name:'Active',exact:true}).click().catch(()=>{}); await p.waitForTimeout(800);
const row3=p.locator('tr',{hasText:'Admin Edited Title'});
await row3.getByRole('button',{name:'Remove',exact:true}).click(); await p.waitForTimeout(500);
await row3.getByRole('button',{name:'Confirm remove'}).click(); await p.waitForTimeout(1500);
await p.getByRole('tab',{name:'Removed'}).click(); await p.waitForTimeout(1000);
console.log('in Removed tab:', await p.evaluate(()=>document.body.innerText.includes('Admin Edited Title')));
const row4=p.locator('tr',{hasText:'Admin Edited Title'});
await row4.getByRole('button',{name:'Restore',exact:true}).click(); await p.waitForTimeout(1500);
await p.getByRole('tab',{name:'Active',exact:true}).click().catch(()=>{}); await p.waitForTimeout(800);
console.log('restored to Active tab:', await p.evaluate(()=>document.body.innerText.includes('Admin Edited Title')));
await b.close();
