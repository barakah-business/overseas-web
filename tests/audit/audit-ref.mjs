import { chromium } from 'playwright';
const b=await chromium.launch();
for(const [name,w,h] of [['desktop',1440,900],['tablet',768,1024],['mobile',390,844]]){
  const p=await b.newPage({viewport:{width:w,height:h}});
  await p.goto('https://www.taameergroup.com/en',{waitUntil:'domcontentloaded',timeout:60000}).catch(e=>console.log(name,'ERR',e.message.slice(0,120)));
  await p.waitForTimeout(3500);
  const info=await p.evaluate(()=>{
    const heads=[...document.querySelectorAll('h1,h2,h3')].filter(e=>/TAAMEER around/i.test(e.textContent||''));
    if(!heads.length) return {found:false, title:document.title};
    const sec=heads[0].closest('section')||heads[0].parentElement.parentElement;
    sec.scrollIntoView({block:'start'});
    return {found:true, secTag:sec.tagName, text:(sec.innerText||'').slice(0,1200)};
  }).catch(e=>({error:String(e).slice(0,200)}));
  console.log('==='+name, JSON.stringify(info).slice(0,900));
  await p.waitForTimeout(1200);
  await p.screenshot({path:`screenshots/before/taameer-${name}.png`});
  // scroll within section a bit for motion feel
  await p.mouse.wheel(0,600); await p.waitForTimeout(900);
  await p.screenshot({path:`screenshots/before/taameer-${name}-scroll.png`});
  await p.close();
}
await b.close();
