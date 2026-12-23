import { webkit, firefox } from 'playwright';
for (const [name, engine] of [['webkit',webkit],['firefox',firefox]]){
  const b=await engine.launch();
  for(const w of [320,640,768,820,1024,1280,1440,1920]){
    const p=await b.newPage({viewport:{width:w,height:900}});
    await p.goto('http://localhost:3100/',{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
    await p.waitForTimeout(1000);
    const d=await p.evaluate(()=>{
      const de=document.documentElement;
      const btns=[...document.querySelectorAll('header button.ax-btn, header button')].map(el=>{const r=el.getBoundingClientRect();return {t:(el.textContent||'').trim().slice(0,30),w:Math.round(r.width),sw:el.scrollWidth,cw:el.clientWidth,vis:r.width>0};}).filter(x=>x.vis);
      return {overflow:de.scrollWidth>window.innerWidth+1, sw:de.scrollWidth, iw:innerWidth, btns};
    });
    console.log(name,w,'overflow:',d.overflow?`${d.sw}>${d.iw}`:'ok', JSON.stringify(d.btns));
    await p.close();
  }
  await b.close();
}
