import { chromium } from 'playwright';
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:900}});
await p.goto('http://localhost:3100/',{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
await p.waitForTimeout(1200);
await p.locator('#news').scrollIntoViewIfNeeded(); await p.waitForTimeout(1000);
await p.mouse.move(640,400); await p.waitForTimeout(300); // enter section -> pauses rotation
const item=p.locator('#news ol li button').first();
await item.hover(); await p.waitForTimeout(500);
const m=await p.evaluate(()=>{
  const prev=document.querySelector('#news div.pointer-events-none');
  const btn=document.querySelector('#news ol li button');
  const br=btn.getBoundingClientRect(); const pr=prev?.getBoundingClientRect(); const sr=document.querySelector('#news').getBoundingClientRect();
  let chain=[]; let el=prev; while(el&&chain.length<7){const cs=getComputedStyle(el);chain.push({tag:el.tagName,cls:(el.className||'').toString().slice(0,70),pos:cs.position,transform:cs.transform}); el=el.parentElement;}
  return {btn:{x:Math.round(br.x),y:Math.round(br.y),w:Math.round(br.width)}, prev: pr?{x:Math.round(pr.x),y:Math.round(pr.y),w:Math.round(pr.width),h:Math.round(pr.height)}:null, section:{x:Math.round(sr.x),y:Math.round(sr.y)}, offsetParent: prev?.offsetParent?{tag:prev.offsetParent.tagName, cls:(prev.offsetParent.className||'').toString().slice(0,80), rect:(()=>{const r=prev.offsetParent.getBoundingClientRect();return {x:Math.round(r.x),y:Math.round(r.y)};})()}:null, chain};
});
console.log(JSON.stringify(m,null,1));
await p.screenshot({path:'screenshots/before/news-hover.png'});
await b.close();
