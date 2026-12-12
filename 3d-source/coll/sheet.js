// node coll/sheet.js out.png "id@frac[@view[@el[@zoom[@cx,cy]]]];..." cols width movesfile(relative to coll/, e.g. ../src/moves-2.js)
const {chromium}=require('playwright');
(async()=>{const [,,out,cells,cols='3',width='1500',moves='../src/moves-1.js']=process.argv;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:+width,height:900}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${process.env.PORT||8790}/coll/sheet.html?cells=${encodeURIComponent(cells)}&cols=${cols}&moves=${moves}`);await p.waitForFunction(()=>document.title==='done',null,{timeout:600000});
await p.screenshot({path:out,fullPage:true});await b.close()})();
