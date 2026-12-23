import { chromium } from 'playwright';
const b=await chromium.launch();
for(const w of [320,390,768,1280,1920]){
  const p=await b.newPage({viewport:{width:w,height:900}});
  await p.addInitScript(()=>{try{sessionStorage.setItem('opbc-preloader-session-v1','1')}catch{}});
  await p.goto('http://localhost:3100/',{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
  await p.waitForTimeout(1500);
  const d=await p.evaluate(()=>{
    const img=document.querySelector('header img'); const r=img.getBoundingClientRect();
    const btn=document.querySelector('header .ax-btn'); const br=btn?.getBoundingClientRect();
    return {overflow:document.documentElement.scrollWidth>innerWidth+1, logo:{w:Math.round(r.width),h:Math.round(r.height),right:Math.round(r.right)}, advisor:br?{left:Math.round(br.left),w:Math.round(br.width)}:null, headerH:Math.round(document.querySelector('header').getBoundingClientRect().height)};
  });
  console.log(w, JSON.stringify(d));
  if(w===320||w===1280){ await p.screenshot({path:`screenshots/after/logo-header-${w}.png`}); }
  if(w===1280){ await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight)); await p.waitForTimeout(1500); await p.screenshot({path:'screenshots/after/logo-footer-1280.png'}); }
  await p.close();
}
await b.close();
