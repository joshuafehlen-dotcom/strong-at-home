from PIL import Image
import numpy as np
from scipy import ndimage as nd
im=np.asarray(Image.open('base.png')).astype(float)/255
r,g,b=im[...,0],im[...,1],im[...,2]
mx=im.max(-1);mn=im.min(-1);v=mx;s=(mx-mn)/np.maximum(mx,1e-6)
d=np.maximum(mx-mn,1e-6)
h=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60
bg=(np.abs(r-.77)<.06)&(np.abs(g-.355)<.06)&(np.abs(b-.26)<.06)&(s>.55)
bg=nd.binary_opening(bg,iterations=1)
warm=(h<45)|(h>340)
hair=warm&(v<.52)&(s>.28)&~bg
top=(s<.17)&(v>.36)&~bg
sh=(v<.4)&~warm&~bg | ((s<.2)&(v<.3)&~bg&~hair)
cls=np.zeros(r.shape,np.uint8);cls[hair]=1;cls[top]=2;cls[sh]=3;cls[bg]=9
# clean: majority filter on class 1..3 within non-bg
for k in (1,2,3):
    m=cls==k;m=nd.binary_opening(m,iterations=1);m=nd.binary_closing(m,iterations=2)
    cls[(cls==k)&~m]=0;cls[m&(cls!=9)]=k
# remove tiny components (eyebrows/eye detail stay hair-ish but tiny specks out)
for k in (1,2,3):
    lab,n=nd.label(cls==k);sz=nd.sum(np.ones_like(lab),lab,range(1,n+1))
    small=np.isin(lab,np.where(sz<120)[0]+1);cls[small]=0
# holes and specks inside clothing become clothing
for k in (2,3):
    m=nd.binary_closing(cls==k,iterations=4)&(cls!=9);m=nd.binary_fill_holes(m)&(cls!=9);cls[m]=k
# hair-coloured patches that sit inside the shorts are shorts
lab,n=nd.label(cls==1)
for i in range(1,n+1):
    comp=lab==i;ring=nd.binary_dilation(comp,iterations=3)&~comp;rc=cls[ring]
    if rc.size and ((rc==3).mean()>.35):cls[comp]=3
# fill background with nearest island colour/class (fixes seam bleed)
bgw=nd.binary_dilation(cls==9,iterations=3)
idx=nd.distance_transform_edt(bgw,return_distances=False,return_indices=True)
fill=im[idx[0],idx[1]];im2=np.where(bgw[...,None],fill,im)
cls2=np.where(bgw,cls[idx[0],idx[1]],cls)
Image.fromarray((im2*255).astype(np.uint8)).save('base_fixed.png')
pal=np.array([[200,200,200],[255,0,0],[0,200,0],[0,0,255]]+[[0,0,0]]*6,np.uint8)
Image.fromarray(pal[cls]).resize((512,512),Image.NEAREST).save('cls.png');Image.fromarray(cls).save('cls_full.png')
mask=np.zeros(r.shape+(3,),np.uint8)
for k,ch in ((1,0),(2,1),(3,2)):mask[...,ch]=nd.gaussian_filter(nd.binary_dilation(cls2==k,iterations=1).astype(float),.6)*255
Image.fromarray(mask).save('mask.png')
for k,n in ((1,'hair'),(2,'top'),(3,'shorts')):
    m=cls==k;print(n,round(m.mean(),3),'mean lum',round(float((0.3*r+0.59*g+0.11*b)[m].mean()),3))
