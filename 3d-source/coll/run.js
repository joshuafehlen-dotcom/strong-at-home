// generic: node coll/run.js page.html?query  -> prints window.OUT as JSON
const {chromium}=require('playwright');
(async()=>{const url=process.argv[2];
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();
p.on('pageerror',e=>console.error('ERR',e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='log')console.error('CON',m.text())});
await p.goto(`http://localhost:${process.env.PORT||8790}/coll/${url}`);await p.waitForFunction(()=>document.title==='done',null,{timeout:3600000});
const o=await p.evaluate(()=>window.OUT);console.log(JSON.stringify(o));await b.close()})();
