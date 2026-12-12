// node drift.mjs id bone[,bone] [t0 t1] -> range of x,y,z over time window
import fs from 'fs';
const [,,id,bs,t0='0',t1='999']=process.argv;
const o=JSON.parse(fs.readFileSync(new URL('./speed-'+id+'.json',import.meta.url)))[id];
for(const b of bs.split(',')){const F=o.frames.filter(f=>f.t>=+t0&&f.t<=+t1);
 const r=[0,1,2].map(j=>{const v=F.map(f=>f[b][j]);return [Math.min(...v),Math.max(...v)]});
 console.log(id,b,`[${t0},${t1}]`,'x',r[0].map(x=>x.toFixed(3)).join('..'),'y',r[1].map(x=>x.toFixed(3)).join('..'),'z',r[2].map(x=>x.toFixed(3)).join('..'),'range cm',r.map(a=>((a[1]-a[0])*100).toFixed(1)).join('/'))}
