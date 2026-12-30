// node coll/grip.js <moves file e.g. ../src/moves-1.js> [ids] [--shots out.png]   (server from 3d-source on PORT, default 8790)
const {chromium}=require('playwright');const a=process.argv.slice(2);const si=a.indexOf('--shots');const shot=si>=0?a.splice(si,2)[1]:null;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1600,height:900}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${process.env.PORT||8790}/coll/grip.html?mod=${a[0]}&ids=${a[1]||''}&n=${process.env.N||60}&shots=${shot?1:0}&off=${encodeURIComponent(process.env.OFF||"")}&at=${process.env.AT||""}`);
await p.waitForFunction(()=>document.title==='done',null,{timeout:3600000,polling:1000});const o=await p.evaluate(()=>window.OUT);
for(const id in o){const r=o[id];console.log(`${id.padEnd(5)} ${String(r.db).padEnd(10)} hand-in-head max ${String(r.maxcm).padStart(4)} cm (${r.cnt} verts >5mm) at ${r.frac} ${r.hand}`)}
if(shot)await p.screenshot({path:shot,fullPage:true});await b.close()})();
