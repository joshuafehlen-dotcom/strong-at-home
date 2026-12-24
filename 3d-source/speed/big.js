const {chromium}=require('playwright');
(async()=>{const [,,out,ids,t,qs='',width='1700']=process.argv;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:+width,height:600}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error'||m.text().startsWith('PROBE'))console.log(m.text())});
await p.goto(`http://localhost:${process.env.PORT||8782}/speed/big.html?ids=${ids}&t=${t}&${qs}`);await p.waitForFunction(()=>document.title==='done',null,{timeout:300000});
await p.screenshot({path:out,fullPage:true});await b.close()})();
