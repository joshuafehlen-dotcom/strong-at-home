# Clean garment edges: work per texel in 3D. Rasterize every triangle's rest-pose position and normal into UV space,
# then cut the waistband, leg hems and the top's lower band along smooth planes, and smooth the rest (neckline,
# straps, armholes) with a 3D majority filter. Writes mask_smooth.png.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
S=1024
uv=np.fromfile('uv.bin',np.float32).reshape(-1,2);idx=np.fromfile('idx.bin',np.uint32).reshape(-1,3)
pos=np.fromfile('pos.bin',np.float32).reshape(-1,3)
P=uv[idx]*S
fn=np.cross(pos[idx[:,1]]-pos[idx[:,0]],pos[idx[:,2]]-pos[idx[:,0]])
vn=np.zeros_like(pos);[np.add.at(vn,idx[:,k],fn) for k in range(3)];vn/=np.linalg.norm(vn,axis=1,keepdims=True)+1e-9
tc=np.load('tc.npy')
armw=np.fromfile('armw.bin',np.float32);AW=np.zeros((S,S),np.float32)
PM=np.zeros((S,S,3),np.float32);NM=np.zeros((S,S,3),np.float32);TM=np.full((S,S),-1,np.int32)
for tol,t in [(tol,t) for tol in (-.004,) for t in range(len(idx))]:
    p=P[t];x0,y0=np.floor(p.min(0)).astype(int);x1,y1=np.ceil(p.max(0)).astype(int)
    x0=max(x0,0);y0=max(y0,0);x1=min(x1,S-1);y1=min(y1,S-1)
    xs,ys=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5)
    a,b,c=p;den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
    if abs(den)<1e-12:continue
    w0=((b[1]-c[1])*(xs-c[0])+(c[0]-b[0])*(ys-c[1]))/den;w1=((c[1]-a[1])*(xs-c[0])+(a[0]-c[0])*(ys-c[1]))/den;w2=1-w0-w1
    m=(w0>=tol)&(w1>=tol)&(w2>=tol)
    if not m.any():continue
    yy=(ys[m]-.5).astype(int);xx=(xs[m]-.5).astype(int)
    if tol<-.01:
        f=TM[yy,xx]<0;yy,xx=yy[f],xx[f];W0=np.stack([w0[m],w1[m],w2[m]],1)[f]
        if not len(yy):continue
        PM[yy,xx]=W0@pos[idx[t]];NM[yy,xx]=W0@vn[idx[t]];TM[yy,xx]=t;continue
    W=np.stack([w0[m],w1[m],w2[m]],1)
    PM[yy,xx]=W@pos[idx[t]];NM[yy,xx]=W@vn[idx[t]];TM[yy,xx]=t;AW[yy,xx]=W@armw[idx[t]]
cov=TM>=0
lab=np.where(cov,tc[np.maximum(TM,0)],-1)
pts=PM[cov];nor=NM[cov];L=lab[cov];yy,xx=np.where(cov)
print('texels',cov.sum())
# fixed regions: hair and the eye/face patch keep their class (tri.py already decided them)
old=np.asarray(Image.open('mask_tri.png'))
hair=(lab[cov]==1)
o=old[cov];L=np.where(o[:,1]>0,2,np.where(o[:,2]>0,3,0));L[hair]=1
# --- 3D majority filter (normal-aware so the arm resting on the hip can't pick up the shorts)
rng=np.random.default_rng(0)
def majority(r,k=48,n=90000):
    sub=rng.choice(len(pts),n,replace=False);kd=cKDTree(pts[sub]);Ls=L[sub];Ns=nor[sub]
    out=L.copy()
    for s0 in range(0,len(pts),60000):
        sl=slice(s0,s0+60000);d,j=kd.query(pts[sl],k=k,distance_upper_bound=r,workers=2)
        ok=np.isfinite(d);jj=np.where(ok,j,0)
        ok&=(np.einsum('nkd,nd->nk',Ns[jj],nor[sl])>.3)
        lab=np.where(ok,Ls[jj],-1)
        h=np.stack([(lab==c).sum(1) for c in range(4)],1);h[:,1]=0
        o=h.argmax(1);o=np.where(h.sum(1)>0,o,L[sl]);out[sl]=o
    out[hair]=L[hair];return out
r=0.022

# --- planes: fit the waistband top, each leg hem and the top's lower band to a plane y=a+bx+cz
def edge_plane(sel,top,nbins=36,cx=None):
    q=pts[sel];c=q.mean(0) if cx is None else cx
    ang=np.arctan2(q[:,0]-c[0],q[:,2]-c[2]);bins=np.digitize(ang,np.linspace(-np.pi,np.pi,nbins+1))
    E=[]
    for b in np.unique(bins):
        qq=q[bins==b]
        if len(qq)<30:continue
        yv=np.percentile(qq[:,1],98 if top else 2);E.append([qq[:,0].mean(),qq[:,2].mean(),yv])
    E=np.array(E);A=np.c_[np.ones(len(E)),E[:,0],E[:,1]];coef=np.linalg.lstsq(A,E[:,2],rcond=None)[0]
    res=E[:,2]-A@coef;keep=np.abs(res)<2.5*res.std()+1e-6;coef=np.linalg.lstsq(A[keep],E[keep,2],rcond=None)[0]
    return coef
Y=lambda co,q:co[0]+co[1]*q[:,0]+co[2]*q[:,1+1]
sh=L==3;tp=L==2
waist=edge_plane(sh,True)
hemL=edge_plane(sh&(pts[:,0]>0)&(pts[:,1]<pts[sh,1].mean()),False)
hemR=edge_plane(sh&(pts[:,0]<0)&(pts[:,1]<pts[sh,1].mean()),False)
band=edge_plane(tp&(pts[:,1]<pts[tp,1].mean()),False)
waist[0]+=.016;hemL[0]-=.034;hemR[0]-=.034;band[0]-=.018
print('waist',waist,'hemL',hemL,'hemR',hemR,'band',band)
# region near a garment (normal-aware, within 5 cm), so planes only act on the torso/legs, not arms or hands
from collections import defaultdict
key=np.round(pos/2e-4).astype(np.int64);_,wid=np.unique(key,axis=0,return_inverse=True);Wd=wid.ravel()[idx]
vt3=defaultdict(list)
for t,(a,b,c) in enumerate(Wd):vt3[a].append(t);vt3[b].append(t);vt3[c].append(t)
def rings(seed,n):
    m=seed.copy()
    for r in range(n):
        g=m.copy()
        for t in np.where(m)[0]:
            for v in Wd[t]:g[vt3[v]]=True
        m=g
    return m
TL=TM[cov]
def near(sel,rad):
    tri=np.zeros(len(idx),bool);tri[np.unique(TL[sel])]=True
    return rings(tri,16)[TL]
def near_old(sel,rad):
    k2=cKDTree(pts[sel]);d,j=k2.query(pts,distance_upper_bound=rad,workers=2)
    ok=np.isfinite(d);jj=np.where(ok,j,0);return ok&((nor[sel][jj]*nor).sum(1)>.3)
def close(sel,rad):
    k2=cKDTree(pts[sel]);d,_=k2.query(pts,distance_upper_bound=rad,workers=2);return np.isfinite(d)
nsh=near(sh,0.06);ntp=near(tp,0.06)
def xbound(sel,margin=.006):
    # per 1 cm height band and side, how far out the existing fabric reaches; arms and hands lie further out
    yb=np.floor(pts[:,1]/.012).astype(int);ok=np.zeros(len(pts),bool)
    for side in (1,-1):
        q=sel&(np.sign(pts[:,0])==side);lim={}
        for b in np.unique(yb[q]):lim[b]=np.percentile(np.abs(pts[q&(yb==b),0]),99.5)
        ks=np.array(sorted(lim));vs=np.array([lim[k] for k in ks])
        on=(np.sign(pts[:,0])==side)
        li=np.interp(yb[on],ks,vs)  # beyond the fabric's height range use the nearest band
        ok[on]=np.abs(pts[on,0])<=li+margin
    return ok
notarm=AW[cov]<0.5
csh=notarm;ctp=notarm
yv=pts[:,1]
inshorts=nsh&(yv<=Y(waist,pts))&(yv>=np.where(pts[:,0]>0,Y(hemL,pts),Y(hemR,pts)))
L[(L==3)&~inshorts]=0;L[inshorts&~hair&csh]=3
below=ntp&(yv<Y(band,pts))&(L==2);L[below]=0
fill=ntp&(yv>=Y(band,pts))&(yv<pts[tp,1].mean())&(L==0)&~hair
# fill only the lower band area of the top (under the bust), never the arms: must also be close in x to the torso
L[fill&ctp&(np.abs(pts[:,0])<np.abs(pts[tp,0]).max()*.95)]=2
# light second majority pass to round off what the planes left
# straps and neckline: grow the top 5 mm, then a deterministic 3D majority vote along its edge
U=(yv>Y(band,pts)+.04)&notarm&~hair
tpU=(L==2)&U
kU=cKDTree(pts[tpU]);dd,_=kU.query(pts[U],distance_upper_bound=.006,workers=2)
ui=np.where(U)[0];L[ui[np.isfinite(dd)&(L[ui]==0)]]=2
kA=cKDTree(pts[U]);LU=L[ui]
bd=ui[np.isfinite(kU.query(pts[U],distance_upper_bound=.012,workers=2)[0])]
newL=L.copy()
for s0 in range(0,len(bd),20000):
    b=bd[s0:s0+20000];nb=kA.query_ball_point(pts[b],.008,workers=2)
    for i,n in zip(b,nb):
        n=np.array(n);n=n[(nor[ui[n]]@nor[i])>.3];h=np.bincount(LU[n],minlength=4)
        newL[i]=2 if h[2]>h[0] else (0 if L[i]==2 else L[i])
print('strap smooth',(newL!=L).sum());L=newL
#L2=majority(0.009,k=24,n=250000);print('round',(L2!=L).sum());L=L2
M=np.zeros((S,S,3),np.uint8)
M[yy[L==1],xx[L==1],0]=255;M[yy[L==2],xx[L==2],1]=255;M[yy[L==3],xx[L==3],2]=255
M[...,0][cov]=np.where(hair,255,0)
skin=cov&(M.max(-1)==0)
# tiny holes inside a garment (single unlabelled texels) are filled
for ch in (1,2):
    m=M[...,ch]>0;h=nd.binary_fill_holes(m)&~m;lb,n=nd.label(h)
    if n:
        sz=nd.sum(h,lb,range(1,n+1));small=np.isin(lb,np.where(sz<40)[0]+1)
        M[small,ch]=255;M[small,0]=0;M[small,3-ch]=0
# texels between triangles (sampled by bilinear filtering) copy their nearest covered texel in UV space
d,(iy,ix)=nd.distance_transform_edt(~cov,return_indices=True)
g=(~cov)&(d<=4)
M[g]=M[iy[g],ix[g]]
Image.fromarray(M).save('mask_smooth.png');print('classes',[(L==k).sum() for k in range(4)])
