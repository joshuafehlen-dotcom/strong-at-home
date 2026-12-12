// node ana.mjs mod id  -> speed analysis
import fs from 'fs';
const [,,mod,id,focus='']=process.argv;
const M=await import('../src/moves-'+mod+'.js');M.default({define(){},mirror:x=>x});
const m=M.SPEC[id];
const o=JSON.parse(fs.readFileSync(new URL('./speed-'+id+'.json',import.meta.url)))[id];
// key times
let raw=m.keys; if(m.alt){raw=m.loop==='cycle'?m.keys.concat(m.keys):[m.keys[0],m.keys[1],m.keys[0],m.keys[1]]} else if(m.loop!=='cycle') raw=m.keys.concat(m.keys.slice(1,-1).reverse());
const w=raw.map(k=>k.w??1),W=w.reduce((a,b)=>a+b,0);let acc=0;const kt=[];
for(let i=0;i<raw.length;i++){kt.push((acc/W*o.T).toFixed(3)+(raw[i].via?'v':'S')+(raw[i].hold!=null?'h'+raw[i].hold:''));acc+=w[i]}
console.log(id,'T',o.T,'keys:',kt.join(' '));
const F=o.frames, dt=F[1].t-F[0].t;
const bones=(focus||'Hips,Head,LeftArm,LeftFoot,RightFoot,LeftHand,RightHand,LeftLeg,RightLeg,LeftForeArm,RightForeArm').split(',');
const sp=(b,i)=>{const a=F[i][b],c=F[i+1][b];return Math.hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2])/dt};
const N=F.length-1;
const S={};for(const b of bones){S[b]=[];for(let i=0;i<N;i++)S[b].push(sp(b,i))}
// total speed = max over bones
const tot=[];for(let i=0;i<N;i++)tot.push(Math.max(...bones.map(b=>S[b][i])));
// print downsampled table
const step=Math.max(1,Math.round(0.05/dt));
console.log('t     max  '+bones.map(b=>b.slice(0,6).padStart(6)).join(' '));
for(let i=0;i<N;i+=step)console.log(F[i].t.toFixed(2).padStart(5),tot[i].toFixed(2).padStart(5),bones.map(b=>S[b][i].toFixed(2).padStart(6)).join(' '));
// velocity discontinuity: per bone, |v_{i+1}-v_i| vector
let spikes=[];
for(const b of bones){for(let i=1;i<N-1;i++){const d=k=>F[k+1][b].map((x,j)=>(x-F[k][b][j])/dt);const v0=d(i-1),v1=d(i),v2=d(i+1);
 const a1=Math.hypot(...v1.map((x,j)=>x-v0[j]))/dt, a2=Math.hypot(...v2.map((x,j)=>x-v1[j]))/dt; // accel
 spikes.push({b,t:F[i].t,a:a1})}}
// accel jerk: compare accel to its neighbours median
const byb={};for(const s of spikes)(byb[s.b]??=[]).push(s);
console.log('top accel per bone (m/s2) and median:');
for(const b of bones){const arr=byb[b];const med=[...arr].map(s=>s.a).sort((x,y)=>x-y)[arr.length>>1];const top=[...arr].sort((x,y)=>y.a-x.a).slice(0,4);
 console.log(b.padEnd(13),'med',med.toFixed(1),'top',top.map(s=>s.a.toFixed(1)+'@'+s.t.toFixed(3)).join(' '))}
// speed jumps: frames where a moving bone's speed changes >15% in one frame (cosine ease changes <2%)
const jumps=[];
for(const b of bones){for(let i=1;i<N;i++){const a=S[b][i-1],c=S[b][i];if(Math.max(a,c)>0.08){const r=c/Math.max(a,1e-4);if(r>1.15||r<1/1.15)jumps.push(F[i].t.toFixed(3)+' '+b+' '+a.toFixed(2)+'->'+c.toFixed(2))}}}
console.log('JUMPS ('+jumps.length+'):');console.log(jumps.sort().join('\n'));
