import { chromium } from 'playwright';
const b=await chromium.launch();
// --- Preloader (fresh context, no session skip)
{
  const p=await b.newPage({viewport:{width:1280,height:900}});
  await p.goto('http://localhost:3100/',{waitUntil:'domcontentloaded',timeout:60000});
  await p.waitForTimeout(900);
  const samples=[];
  for(let i=0;i<6;i++){
    samples.push(await p.evaluate(()=>{
      const top=document.querySelector('.ax-pre-logo-top');
      const shine=document.querySelector('.ax-pre-shine');
      return {opacity: top?getComputedStyle(top).opacity:null, anim: top?getComputedStyle(top).animationName:null, shinePresent:!!shine, preloaderPresent:!!document.querySelector('[data-preloader]')};
    }));
    await p.waitForTimeout(450);
  }
  console.log('PRELOADER samples:', JSON.stringify(samples));
  await p.screenshot({path:'screenshots/after/preloader-colour.png'});
  await p.close();
}
// --- Globe drag + no auto-rotation
{
  const p=await b.newPage({viewport:{width:1440,height:900}});
  await p.addInitScript(()=>{try{sessionStorage.setItem('opbc-preloader-session-v1','1')}catch{}});
  await p.goto('http://localhost:3100/',{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
  await p.waitForTimeout(1500);
  await p.locator('#region').scrollIntoViewIfNeeded(); await p.waitForTimeout(1800);
  const pos=()=>p.evaluate(()=>[...document.querySelectorAll('#region .ax-globe-marker')].map(el=>{const r=el.getBoundingClientRect();return `${el.dataset.id}:${Math.round(r.x)},${Math.round(r.y)}`;}).join(' '));
  const before=await pos();
  await p.waitForTimeout(2200);
  const idle2=await pos();
  console.log('GLOBE idle unchanged (load):', before===idle2);
  // drag on canvas right side
  await p.mouse.move(1040,470); await p.mouse.down(); await p.mouse.move(780,430,{steps:18}); await p.mouse.up();
  await p.waitForTimeout(900);
  const afterDrag=await pos();
  console.log('GLOBE after drag:', afterDrag);
  console.log('GLOBE drag moved markers:', before!==afterDrag);
  await p.waitForTimeout(2200);
  const afterIdle=await pos();
  console.log('GLOBE idle unchanged (after release):', afterDrag===afterIdle);
  await p.screenshot({path:'screenshots/after/globe-dragged.png'});
  await p.close();
}
await b.close();
