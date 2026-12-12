// node sheet.js out.png "ids" "t-fractions" cols width
const {chromium}=require('playwright');
(async()=>{const [,,out,ids='',t='0,.25,.5',cols='3',width='1500',moves='./src/test-moves.js']=process.argv;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:+width,height:900}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});
await p.goto(`http://localhost:${process.env.PORT||8766}/sheet.html?ids=${ids}&t=${t}&cols=${cols}&moves=${moves}`);await p.waitForFunction(()=>document.title==='done',null,{timeout:300000});
await p.screenshot({path:out,fullPage:true});await b.close()})();
