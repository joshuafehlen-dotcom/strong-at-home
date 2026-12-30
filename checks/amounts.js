/* Checks the amount shown for every move in every workout: both lengths, all 8 weeks of the cycle,
   every swap option, plus the warm-up and cool-down. Run from the repo root: node checks/amounts.js
   It fails if a hold (plank) shows reps, a rep move shows seconds, a one-sided move is missing "/ side",
   a planned amount was changed, or an amount is out of a sensible range. */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch();const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 let src=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
 src=src.replace('showTab(tab);requestAnimationFrame(anim);initSync();','window.__t={fit,M,W,WARM,COOL,HOLD,UNI,FAST,blocksFor,repsAt};showTab(tab);requestAnimationFrame(anim);initSync();');
 await pg.route('http://app.test/**',r=>r.request().url().endsWith('/index.html')?r.fulfill({body:src,contentType:'text/html'}):r.fulfill({status:404,body:''}));
 await pg.goto('http://app.test/index.html');await pg.waitForTimeout(500);
 const res=await pg.evaluate(()=>{const {fit,M,W,WARM,COOL,HOLD,UNI,FAST,blocksFor,repsAt}=window.__t;const bad=[],seen=new Map();let n=0;
  const chk=(where,def,reps,rounds,m)=>{n++;const r=fit(m,def,reps),p=[];
   if(m===def&&r!==String(reps))p.push('changed a planned amount');
   if(HOLD.has(m)!==/sec/.test(r))p.push(HOLD.has(m)?'hold without seconds':'seconds on a rep move');
   if(m!=='ac'&&/each way/.test(r))p.push('each way');
   if(m!==def&&(UNI.has(m)&&!FAST.has(m))!==/\//.test(r))p.push(UNI.has(m)?'one-sided move missing / side':'two-sided move says / side');
   for(let i=0;i<rounds;i++){const v=parseInt(repsAt(r,i));
    const [lo,hi]=HOLD.has(m)?[15,60]:/breaths/.test(r)?[3,10]:FAST.has(m)?[10,60]:['ac','iw','ws'].includes(m)?[3,15]:[5,30];
    if(!(v>=lo&&v<=hi))p.push(`amount ${v} outside ${lo}-${hi}`)}
   const key=M[def][0]+' → '+M[m][0];if(m!==def)seen.set(key,`${reps} → ${r}`);
   if(p.length)bad.push(`${where}: ${M[def][0]} (${reps}) → ${M[m][0]} = "${r}": ${[...new Set(p)].join(', ')}`)};
  for(const w of W)for(const len of [30,60])for(let wk=1;wk<=8;wk++)for(const bl of blocksFor(w,len,wk))for(const x of bl.moves)for(const m of [x.def,...M[x.def][3]])chk(`${w.n} ${len}min wk${wk}`,x.def,x.reps,bl.rounds,m);
  for(const [def,reps] of [...WARM,...COOL])for(const m of [def,...M[def][3]])chk('warm/cool',def,reps,1,m);
  return {n,bad:[...new Set(bad)],swaps:[...seen].map(([k,v])=>k+': '+v)}});
 console.log('checked',res.n,'combinations; problems:',res.bad.length);res.bad.slice(0,40).forEach(x=>console.log(' ',x));
 if(process.argv.includes('--swaps'))res.swaps.forEach(x=>console.log('  '+x));
 console.log('page errors:',errs.length?errs:'none');await b.close();process.exit(res.bad.length||errs.length?1:0)})();
