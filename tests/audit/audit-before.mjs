import { chromium, webkit, firefox } from 'playwright';
const BASE='http://localhost:3100';
const widths=[320,360,375,390,414,430,768,820,1024,1280,1440,1920];
const report={overflow:{},header:{},newsPreview:{},globe:{}};
const browser=await chromium.launch();
for(const w of widths){
  const page=await browser.newPage({viewport:{width:w,height:900}});
  await page.goto(BASE,{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
  await page.waitForTimeout(1500);
  const data=await page.evaluate(()=>{
    const de=document.documentElement;
    const btns=[...document.querySelectorAll('header button, header a')].map(el=>{
      const r=el.getBoundingClientRect(); const cs=getComputedStyle(el);
      return {text:(el.textContent||'').trim().slice(0,40), visible:r.width>0&&cs.display!=='none', w:Math.round(r.width), h:Math.round(r.height), scrollW:el.scrollWidth, clientW:el.clientWidth, left:Math.round(r.left), right:Math.round(r.right)};
    }).filter(b=>b.visible);
    const logo=document.querySelector('header a[href="/"], header img')?.getBoundingClientRect();
    return {scrollW:de.scrollWidth, innerW:window.innerWidth, hOverflow:de.scrollWidth>window.innerWidth+1, btns, logo: logo?{left:Math.round(logo.left),right:Math.round(logo.right)}:null};
  });
  report.overflow[w]=data.hOverflow?`scrollW=${data.scrollW} inner=${data.innerW}`:'ok';
  const advisor=data.btns.find(b=>b.text.includes('Advisor'));
  const partner=data.btns.find(b=>b.text.includes('Become a Partner'));
  const collisions=[];
  if(advisor&&data.logo&&advisor.left<data.logo.right) collisions.push('advisor overlaps logo');
  report.header[w]={advisor,partner,collisions,btns:data.btns};
  await page.screenshot({path:`screenshots/before/home-${w}.png`});
  // landscape spot
  if(w===390){ await page.setViewportSize({width:844,height:390}); await page.waitForTimeout(600); await page.screenshot({path:'screenshots/before/home-844x390.png'}); await page.setViewportSize({width:w,height:900});}
  await page.close();
}
// News preview offset at several scroll positions (desktop 1280)
{
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  await page.goto(BASE,{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
  await page.waitForTimeout(1200);
  await page.locator('#news').scrollIntoViewIfNeeded(); await page.waitForTimeout(1200);
  const item=page.locator('#news ol li button').first();
  const box=await item.boundingBox();
  if(box){
    for(const frac of [0.2,0.5,0.8]){
      const x=box.x+box.width*frac, y=box.y+box.height/2;
      await page.mouse.move(x,y); await page.waitForTimeout(450);
      const m=await page.evaluate(({x,y})=>{
        const imgs=[...document.querySelectorAll('#news img')];
        // preview img is the one in the -rotate container (w-60)
        const prev=document.querySelector('#news div[class*="-rotate-3"]')||document.querySelector('#news .pointer-events-none.absolute');
        const r=prev?prev.getBoundingClientRect():null;
        const sec=document.querySelector('#news'); const sr=sec?.getBoundingClientRect();
        let chain=[]; let el=prev; while(el&&chain.length<8){const cs=getComputedStyle(el);chain.push({tag:el.tagName,cls:(el.className||'').toString().slice(0,60),transform:cs.transform,filter:cs.filter,willChange:cs.willChange,position:cs.position});el=el.parentElement;}
        return {previewRect:r?{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}:null, sectionRect:sr?{x:Math.round(sr.x),y:Math.round(sr.y)}:null, offsetParent: prev?.offsetParent?{tag:prev.offsetParent.tagName,cls:(prev.offsetParent.className||'').toString().slice(0,80)}:null, chain};
      },{x,y});
      report.newsPreview[frac]={mouse:{x:Math.round(x),y:Math.round(y)},...m, dx: m.previewRect?Math.round(m.previewRect.x-x):null, dy: m.previewRect?Math.round(m.previewRect.y-y):null};
    }
    // also after scrolling page down/up
    await page.evaluate(()=>window.scrollBy(0,300)); await page.waitForTimeout(600);
    const box2=await item.boundingBox();
    if(box2){ const x=box2.x+box2.width/2,y=box2.y+box2.height/2; await page.mouse.move(x,y); await page.waitForTimeout(450);
      const m=await page.evaluate(()=>{const prev=document.querySelector('#news .pointer-events-none.absolute');const r=prev?.getBoundingClientRect();return r?{x:Math.round(r.x),y:Math.round(r.y)}:null;});
      report.newsPreview.afterScroll={mouse:{x:Math.round(x),y:Math.round(y)},preview:m,dy:m?Math.round(m.y-y):null};
    }
    await page.screenshot({path:'screenshots/before/news-hover.png'});
  }
  await page.close();
}
// Globe overlap: canvas/globe container vs text blocks in #globe or section containing canvas
{
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  await page.goto(BASE,{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
  await page.waitForTimeout(1500);
  await page.evaluate(()=>{document.querySelector('canvas')?.scrollIntoView({block:'center'});});
  // find SpaceGlobeTour section by canvas ancestor section
  const g=await page.evaluate(()=>{
    const canvas=document.querySelector('canvas'); if(!canvas) return {error:'no canvas'};
    const sec=canvas.closest('section'); const sr=sec.getBoundingClientRect(); const cr=canvas.getBoundingClientRect();
    const texts=[...sec.querySelectorAll('h2,h3,p,button,a')].slice(0,25).map(el=>{const r=el.getBoundingClientRect();return {tag:el.tagName,text:(el.textContent||'').trim().slice(0,35),x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),overlap: r.width>0&&r.x<cr.right&&r.right>cr.left&&r.y<cr.bottom&&r.bottom>cr.top};}).filter(t=>t.w>0);
    return {section:{x:Math.round(sr.x),y:Math.round(sr.y),w:Math.round(sr.width),h:Math.round(sr.height)},canvas:{x:Math.round(cr.x),y:Math.round(cr.y),w:Math.round(cr.width),h:Math.round(cr.height)},overlapping:texts.filter(t=>t.overlap),id:sec.id};
  });
  report.globe=g;
  await page.screenshot({path:'screenshots/before/globe-desktop.png'});
  await page.setViewportSize({width:390,height:844}); await page.waitForTimeout(800);
  await page.evaluate(()=>{document.querySelector('canvas')?.scrollIntoView({block:'center'});});
  await page.waitForTimeout(500);
  await page.screenshot({path:'screenshots/before/globe-mobile.png'});
  await page.close();
}
await browser.close();
import fs from 'node:fs'; fs.writeFileSync('screenshots/before/report.json', JSON.stringify(report,null,1)); console.log('OVERFLOW', JSON.stringify(report.overflow)); for(const [w,h] of Object.entries(report.header)){console.log(w,'advisor:',JSON.stringify(h.advisor),'partner:',JSON.stringify(h.partner),'collisions:',h.collisions.join(',')||'none')} console.log('NEWS',JSON.stringify(report.newsPreview)); console.log('GLOBE overlaps:', report.globe.overlapping?.length, JSON.stringify(report.globe.canvas));
