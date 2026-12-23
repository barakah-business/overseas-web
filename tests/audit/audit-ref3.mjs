import { chromium } from 'playwright';
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900}});
await p.goto('https://www.taameergroup.com/en',{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
await p.waitForTimeout(4000);
const info=await p.evaluate(()=>{
  const txt=document.body.innerText;
  const idxs=[]; let i=-1; const lo=txt.toLowerCase();
  while((i=lo.indexOf('around',i+1))>=0 && idxs.length<5) idxs.push(txt.slice(Math.max(0,i-120),i+220).replace(/\n+/g,' | '));
  const idx2=lo.indexOf('region');
  return {idxs, aroundRegion: idx2>=0?txt.slice(Math.max(0,idx2-200),idx2+300).replace(/\n+/g,' | '):null, len:txt.length};
});
console.log(JSON.stringify(info,null,1));
// scroll to element containing 'around the region' if text exists in DOM nodes with split spans: search all elements innerText includes
const loc=p.locator('text=Around the region').first();
console.log('locator count', await p.locator('text=Around the region').count());
await b.close();
