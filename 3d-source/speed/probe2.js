// node probe2.js mod ids "secs" [band] [names]
const {chromium}=require('playwright');
(async()=>{const [,,mod,ids,s,band='',names='',under='']=process.argv;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${process.env.PORT||8782}/speed/probe2.html?mod=${mod}&ids=${ids}&s=${s}&band=${band}${names?'&names='+names:''}${under?'&under='+under:''}`);await p.waitForFunction(()=>document.title==='done',null,{timeout:300000});
const o=await p.evaluate(()=>window.OUT);
for(const id in o){console.log('== '+id);for(const r of o[id]){const s=Object.entries(r).map(([k,v])=>k==='t'?'t='+v:k==='under'?'UNDER '+JSON.stringify(v):k==='band'?'BAND '+JSON.stringify(v):k.replace(/Left/,'L').replace(/Right/,'R')+':'+v.map(x=>x.toFixed(2)).join(',')).join(' ');console.log(s)}}
await b.close()})();
