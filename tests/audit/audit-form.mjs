import { chromium } from 'playwright';
const b=await chromium.launch();
// --- success path (DB server on 3100), block wa.me navigation
const ctx=await b.newContext({viewport:{width:1280,height:900}});
await ctx.route('https://wa.me/**', r=>r.abort());
const p=await ctx.newPage();
await p.goto('http://localhost:3100/contact',{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
await p.waitForTimeout(1200);
await p.fill('#contact-name','Test Enquirer'); await p.fill('#contact-phone','9876543210');
// email left blank on purpose (optional)
await p.fill('#contact-message','I am interested in Dubai Marina apartments.');
await p.check('#contact-privacy');
await p.click('button[type="submit"]');
await p.waitForTimeout(1000); // before 1500ms auto-redirect
const success=await p.evaluate(()=>document.body.innerText.slice(0,1200));
const link=await p.locator('a[href^="https://wa.me/"]').first().getAttribute('href').catch(()=>null);
console.log('SUCCESS TEXT:', success.replace(/\n+/g,' | ').slice(0,500));
console.log('WA LINK:', link);
console.log('WA contains name:', link?.includes(encodeURIComponent('Test Enquirer')), '| contains message:', link?.includes('Dubai'), '| wa number:', link?.includes('919848035871'));
await p.screenshot({path:'screenshots/after/enquiry-success.png'});
await ctx.close();
// verify saved row via authenticated API
const login=await fetch('http://localhost:3100/api/users/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'admin@test.local',password:'TestPass123!'})}).then(r=>r.json());
const list=await fetch('http://localhost:3100/api/form-submissions?limit=5&sort=-createdAt',{headers:{Authorization:`JWT ${login.token}`}}).then(r=>r.json());
const doc=(list.docs||[])[0];
console.log('DB ROW:', doc?{ticket:doc.ticketNumber,name:doc.fullName,email:doc.email??null,consentAt:doc.consentAt??null,status:doc.status,formKey:doc.formKey}:null);
const unauth=await fetch('http://localhost:3100/api/form-submissions?limit=5').then(r=>r.status);
console.log('UNAUTH LIST STATUS:', unauth);
await b.close();
