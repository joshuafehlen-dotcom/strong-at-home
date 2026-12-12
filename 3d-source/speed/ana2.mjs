import fs from 'fs';
const [,,mod,id,main='Head',step0='0.05']=process.argv;
const M=await import('../src/moves-'+mod+'.js');M.default({define(){},mirror:x=>x});
const m=M.SPEC[id];
const o=JSON.parse(fs.readFileSync(new URL('./speed-'+id+'.json',import.meta.url)))[id];
let raw=m.keys; if(m.alt){raw=m.loop==='cycle'?m.keys.concat(m.keys):[m.keys[0],m.keys[1],m.keys[0],m.keys[1]]} else if(m.loop!=='cycle') raw=m.keys.concat(m.keys.slice(1,-1).reverse());
const w=raw.map(k=>k.w??1),W=w.reduce((a,b)=>a+b,0);let acc=0;const kt=[];
for(let i=0;i<raw.length;i++){kt.push((acc/W*o.T).toFixed(2)+(raw[i].via?'v':'S')+(raw[i].hold!=null?'h'+raw[i].hold:''));acc+=w[i]}
console.log(id,'T',o.T,'mhold',m.hold,'keys:',kt.join(' '));
const F=o.frames,dt=F[1].t-F[0].t,N=F.length-1;
const bones=Object.keys(F[0]).filter(k=>k!=='t');
const S={};for(const b of bones){S[b]=[];for(let i=0;i<N;i++){const a=F[i][b],c=F[i+1][b];S[b].push(Math.hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2])/dt)}}
const tot=[];for(let i=0;i<N;i++)tot.push(Math.max(...bones.map(b=>S[b][i])));
const st=Math.round(+step0/dt);let line=[];
for(let i=0;i<N;i+=st)line.push(F[i].t.toFixed(2)+':'+tot[i].toFixed(2)+'/'+S[main][i].toFixed(2));
console.log('t:max/'+main);for(let i=0;i<line.length;i+=8)console.log('  '+line.slice(i,i+8).join('  '));
// jumps grouped by frame: largest ratio among bones moving >0.1
const g={};for(const b of bones)for(let i=1;i<N;i++){const a=S[b][i-1],c=S[b][i];if(Math.max(a,c)>0.1){const r=Math.max(c,a)/Math.max(Math.min(a,c),1e-3);if(r>1.2){const k=F[i].t.toFixed(3);if(!g[k]||g[k].r<r)g[k]={r,s:b+' '+a.toFixed(2)+'->'+c.toFixed(2)}}}}
console.log('JUMPS(>20% in 1 frame):',Object.keys(g).length);for(const k of Object.keys(g).sort((x,y)=>x-y))console.log('  '+k+' '+g[k].s);
