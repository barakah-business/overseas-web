import { chromium, webkit, firefox } from 'playwright';
import fs from 'node:fs'; import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const axeSrc=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const BASE=process.env.BASE_URL||'http://localhost:3100';
const PAGES=['/','/about','/expertise','/destinations','/destinations/turkiye','/destinations/greece','/properties','/properties/downtown-dubai-tower-residences','/news','/news/guide-turkiye-process','/partnerships','/careers','/contact','/privacy-policy','/terms','/disclaimer','/cookie-policy'];
async function run(engine,label,pages){
  const b=await engine.launch(); const out={};
  for(const path of pages){
    const p=await b.newPage({viewport:{width:1280,height:900}});
    await p.addInitScript(()=>{try{sessionStorage.setItem('opbc-preloader-session-v1','1')}catch{}});
    await p.goto(BASE+path,{waitUntil:'networkidle',timeout:60000}).catch(()=>{});
    await p.waitForTimeout(1800);
    await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight*0.35)).catch(()=>{});
    await p.waitForTimeout(700);
    await p.addScriptTag({content:axeSrc});
    const res=await p.evaluate(async()=>{ const r=await window.axe.run(document,{resultTypes:['violations']}); return r.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,nodes:v.nodes.length,samples:v.nodes.slice(0,3).map(n=>n.target.join(' ').slice(0,90))})); });
    const heads=await p.evaluate(()=>({h1:document.querySelectorAll('h1').length, lang:document.documentElement.lang, title:document.title}));
    out[path]={heads,violations:res};
    console.log(label,path,'h1:',heads.h1,'violations:',res.map(v=>`${v.id}(${v.impact}x${v.nodes})`).join(', ')||'none');
    await p.close();
  }
  await b.close(); return out;
}
const report={};
report.chromium=await run(chromium,'chromium',PAGES);
report.webkit=await run(webkit,'webkit',['/','/contact','/properties']);
report.firefox=await run(firefox,'firefox',['/','/contact','/properties']);
fs.writeFileSync('screenshots/after/axe-report.json',JSON.stringify(report,null,1));
console.log('wrote screenshots/after/axe-report.json');
