import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
uv=np.fromfile('uv.bin',np.float32).reshape(-1,2);idx=np.fromfile('idx.bin',np.uint32).reshape(-1,3)
print('uv range',uv.min(0),uv.max(0))
S=1024
cls=np.asarray(Image.open('cls_full.png'))  # 0 skin/other,1 hair,2 top,3 shorts,9 bg
P=uv[idx]*S  # (T,3,2)
# sample 7 barycentric points per triangle
B=np.array([[1/3,1/3,1/3],[.6,.2,.2],[.2,.6,.2],[.2,.2,.6],[.45,.45,.1],[.1,.45,.45],[.45,.1,.45]])
pts=np.einsum('bk,tkd->tbd',B,P)
x=np.clip(pts[...,0].astype(int),0,S-1);y=np.clip(pts[...,1].astype(int),0,S-1)
c=cls[y,x]
votes=np.stack([(c==k).sum(1) for k in range(4)],1)
pos=np.fromfile('pos.bin',np.float32).reshape(-1,3);C=pos[idx].mean(1)
head=C[:,1]>0.78
hairz=head|((C[:,1]>0.70)&(C[:,2]<-0.01))  # the nape under the bun
# eyes: find triangles that show eye-white (bright, unsaturated texels) on the front of the head, then grow
# a few rings so the iris and pupil are included; those keep their original colours
base=np.asarray(Image.open('base.png')).astype(float)/255
px=base[y,x];pv=px.max(-1);ps=(pv-px.min(-1))/np.maximum(pv,1e-6)
zone=head&(C[:,1]<0.93)&(C[:,2]>0.035)
face=zone&((pv>.72)&(ps<.22)).any(1)
from collections import defaultdict as _dd
vt2=_dd(list)
for t,(a,b,cc) in enumerate(idx):vt2[a].append(t);vt2[b].append(t);vt2[cc].append(t)
for ring in range(4):
    grow=face.copy()
    for t in np.where(face)[0]:
        for v in idx[t]:grow[vt2[v]]=True
    face=grow&zone
print('eye tris',face.sum())
votes[~hairz|face,1]=-1                     # hair only on the head, never on the face
tc=votes.argmax(1)
# body triangles that looked like hair (dark) get their class from their neighbours instead
unk=np.where((~hairz)&(votes[:,[0,2,3]].max(1)<=0))[0]
tc[unk]=-1
from collections import defaultdict as _d2
vtx=_d2(list)
for t,(a,b,cc) in enumerate(idx):vtx[a].append(t);vtx[b].append(t);vtx[cc].append(t)
for it in range(30):
    left=np.where(tc<0)[0]
    if not len(left):break
    for t in left:
        nb=[n for v in idx[t] for n in vtx[v] if tc[n]>=0]
        if nb:tc[t]=np.bincount(tc[nb],minlength=4).argmax()
tc[tc<0]=0
print('reassigned',len(unk))
# smooth: triangles sharing vertices -> neighbour majority (2 passes), only flip between classes when surrounded
from collections import defaultdict
vt=defaultdict(list)
for t,(a,b,cc) in enumerate(idx):
    vt[a].append(t);vt[b].append(t);vt[cc].append(t)
for it in range(2):
    pass
for it in range(2):
    new=tc.copy()
    for t,(a,b,cc) in enumerate(idx):
        nb=set(vt[a]+vt[b]+vt[cc]);nb.discard(t)
        h=np.bincount(tc[list(nb)],minlength=4)
        if h.max()>=0.7*h.sum() and h.argmax()!=tc[t] and not (h.argmax()==1 and (face[t] or not hairz[t])):new[t]=h.argmax()
    tc=new
# clothing zones: inside the height band of the top / shorts, anything that isn't skin-coloured belongs to the garment
mc=base[y,x].mean(1);mv=mc.max(-1);ms=(mv-mc.min(-1))/np.maximum(mv,1e-6)
mr,mg,mb=mc[:,0],mc[:,1],mc[:,2]
skinlike=(mv>.55)&(ms>.1)&(ms<.55)&(mr>=mg)&(mg>=mb*0.9)
for k in (2,3):
    yk=C[tc==k,1];lo,hi=np.percentile(yk,[1,99]);pad=(hi-lo)*.06
    if k==2:hi=0.75  # straps reach the shoulders
    z=(C[:,1]>lo-pad)&(C[:,1]<hi+pad)&(tc==0)&~skinlike&~hairz
    print('zone',k,round(lo,3),round(hi,3),'added',z.sum());tc[z]=k
# close gaps along texture seams: neighbours across seams in 3D (vertices welded by position)
key=np.round(pos/2e-4).astype(np.int64);_,wid=np.unique(key,axis=0,return_inverse=True);wid=wid.ravel()
W=wid[idx]
vt3=_d2(list)
for t,(a,b,cc) in enumerate(W):vt3[a].append(t);vt3[b].append(t);vt3[cc].append(t)
for it in range(3):
    new=tc.copy();ch=0
    for t in range(len(W)):
        if tc[t]==1 and hairz[t]:continue
        nb=set(vt3[W[t,0]]+vt3[W[t,1]]+vt3[W[t,2]]);nb.discard(t)
        h=np.bincount(tc[list(nb)],minlength=4)
        k=h.argmax()
        if k in (2,3) and tc[t]!=k and h[k]>=0.6*h.sum():new[t]=k;ch+=1
        elif k==0 and tc[t] in (2,3) and h[0]>=0.85*h.sum():new[t]=0;ch+=1
    tc=new;print('seam pass',it,ch)
# frayed edges: a skin triangle that touches a garment and has any texel that isn't skin-coloured joins the garment
pv2=px.max(-1);ps2=(pv2-px.min(-1))/np.maximum(pv2,1e-6)
sk=(pv2>.55)&(ps2>.12)&(ps2<.55)&(px[...,0]>=px[...,1])&(px[...,1]>=px[...,2]*0.9)
odd=(~sk).sum(1)>=2
for it in range(3):
    new=tc.copy();ch=0
    for t in np.where((tc==0)&odd&~hairz&~face)[0]:
        nb=set(vt3[W[t,0]]+vt3[W[t,1]]+vt3[W[t,2]]);nb.discard(t)
        h=np.bincount(tc[list(nb)],minlength=4)
        k=2 if h[2]>=h[3] else 3
        if h[k]>=0.3*h.sum() and h[1]==0:new[t]=k;ch+=1
    tc=new;print('fray pass',it,ch)
# dark garments show every frayed edge: grow each garment by one ring of triangles (welded across seams), then drop
# small stray garment islands (specks on the skin)
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
for k in (2,3):
    ids=np.where(tc==k)[0];loc={t:i for i,t in enumerate(ids)};r=[];c=[]
    for t in ids:
        for v in W[t]:
            for n in vt3[v]:
                if n in loc:r.append(loc[t]);c.append(loc[n])
    nc,lab=connected_components(coo_matrix((np.ones(len(r)),(r,c)),shape=(len(ids),len(ids))))
    sz=np.bincount(lab);small=sz[lab]<60
    print('garment',k,'islands',nc,'removed tris',small.sum());tc[ids[small]]=0
print('tri classes',np.bincount(tc,minlength=4))
np.save('tc.npy',tc)
mask=Image.new('RGB',(S,S),(0,0,0));d=ImageDraw.Draw(mask)
col={1:(255,0,0),2:(0,255,0),3:(0,0,255)}
for k in (1,2,3):
    for t in np.where(tc==k)[0]:
        poly=[tuple(p) for p in P[t]]
        d.polygon(poly,fill=col[k],outline=col[k],width=2)
# PIL fills only pixels whose centres are inside; the GPU's bilinear sampling at a triangle edge also reads the
# texel outside it, so grow each region 2 px into empty texels
cov=Image.new('L',(S,S),0);dc=ImageDraw.Draw(cov)
for t in np.where(tc==0)[0]:
    dc.polygon([tuple(p) for p in P[t]],fill=255)
skin=np.asarray(cov)>0
M=np.asarray(mask).copy()
M[skin&(M.max(-1)>0)&False]=0
for it in range(2):
    empty=(M.max(-1)==0)&~skin
    for ch in range(3):
        g=nd.grey_dilation(M[...,ch],size=3)
        take=empty&(g>0)
        M[...,ch]=np.where(take,g,M[...,ch])
        empty=empty&~take
# frayed hems: the scan's garment edges are pale grey, not skin; extend each garment over nearby non-skin texels
bp_=np.asarray(Image.open('base.png').convert('RGB')).astype(float)/255
v_=bp_.max(-1);s_=(v_-bp_.min(-1))/np.maximum(v_,1e-6)
skinpx=(s_>.26)&(bp_[...,0]>=bp_[...,1])&(bp_[...,1]>=bp_[...,2]*.9)&(v_>.45)
# only triangles that border a garment on the body (2 rings, welded across seams) may take the fringe fill
near=(tc==2)|(tc==3)
for r in range(2):
    g=near.copy()
    for t in np.where(near)[0]:
        for v in W[t]:g[vt3[v]]=True
    near=g
cand=near&(tc==0)&~hairz&~face
ci=Image.new('L',(S,S),0);dci=ImageDraw.Draw(ci)
for t in np.where(cand)[0]:dci.polygon([tuple(p) for p in P[t]],fill=255,outline=255)
candpx=np.asarray(ci)>0
for it in range(12):
    for ch in (1,2):
        g=nd.grey_dilation(M[...,ch],size=3)
        take=(g>0)&(M.max(-1)==0)&~skinpx&(candpx|~skin)
        M[...,ch]=np.where(take,g,M[...,ch])
print('fringe filled',((M[...,1]>0)|(M[...,2]>0)).sum())
Image.fromarray(M).save('mask_tri.png')
