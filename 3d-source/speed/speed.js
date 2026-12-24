// node speed.js mod ids [dt] -> writes speed-<ids>.json
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [,,mod,ids,dt='0.008333']=process.argv;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${process.env.PORT||8782}/speed/speed.html?mod=${mod}&ids=${ids}&dt=${dt}`);await p.waitForFunction(()=>document.title==='done',null,{timeout:600000});
const o=await p.evaluate(()=>window.OUT);fs.writeFileSync(__dirname+'/speed-'+ids.replace(/,/g,'_')+'.json',JSON.stringify(o));console.log('ok');await b.close()})();
