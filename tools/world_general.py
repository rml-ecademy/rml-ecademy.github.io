"""ECADEMY ECDIS: world general chart from SRTM30_PLUS (Scripps), 10-minute grid. usage: world_general.py <global.npy>"""
import sys
from scipy import ndimage
import numpy as np,json,gzip,contourpy
G=np.load(sys.argv[1],mmap_mode='r');f=20;Z=np.zeros((1080,2160));W=np.zeros_like(Z);el=np.zeros_like(Z)
for r in range(1080):
    q=np.array(G[r*f:(r+1)*f]).astype(np.float32);w=q<-.5;n=w.reshape(f,2160,f).sum((0,2));Z[r]=np.where(w,-q,0).reshape(f,2160,f).sum((0,2))/np.maximum(n,1);W[r]=n/f/f;el[r]=q.reshape(f,2160,f).mean((0,2))
D0=np.where(W<.5,np.minimum(-1,-np.maximum(el,1)),Z)[::-1];lon=-180+(np.arange(2160)+.5)/6;la=-90+(np.arange(1080)+.5)/6
D=ndimage.gaussian_filter(np.maximum(D0,-60),.7,mode=('nearest','wrap'));P=np.c_[D[:,-3:],D,D[:,:3]];D=ndimage.zoom(P,3,order=3,mode='nearest',grid_mode=True);lonp=-180-.5+(np.arange(D.shape[1])+.5)/18;la=-90+(np.arange(D.shape[0])+.5)/18;_k=(lonp>-180.06)&(lonp<180.06);D=D[:,_k];lonp=lonp[_k]
def simp(P,e):
    if len(P)<3:return P
    keep=np.zeros(len(P),bool);keep[[0,-1]]=1;st=[(0,len(P)-1)]
    while st:
        a,b=st.pop()
        if b-a<2:continue
        A,B=P[a],P[b];d=B-A;L=np.hypot(*d);Q=P[a+1:b]
        dd=np.hypot(*(Q-A).T) if L<1e-9 else abs(d[0]*(Q[:,1]-A[1])-d[1]*(Q[:,0]-A[0]))/L
        m=dd.argmax()
        if dd[m]>e:keep[a+1+m]=1;st+=[(a,a+1+m),(a+1+m,b)]
    return P[keep]
cg=contourpy.contour_generator(lonp,la,D);out={}
for lv in (30,200,1000,2000,4000,6000):
    L=[]
    for P in cg.lines(lv):
        P=np.clip(P,[-180,-84],[180,84]);P=simp(P,.028)
        if np.ptp(P,axis=0).max()<.5:continue
        L.append([round(float(v),2) for v in P.ravel()])
    out[str(lv)]=L;print(lv,len(L),sum(map(len,L))//2)
# filled shelf: shallower than 200 m, as closed areas
cf=contourpy.contour_generator(lonp,la,D,fill_type='OuterOffset')
def fill(a,b):
    F=[]
    P,O=cf.filled(a,b)
    for pts,of in zip(P,O):
        R=[]
        for q in range(len(of)-1):
            r=simp(np.clip(pts[of[q]:of[q+1]],[-180,-84],[180,84]),.028)
            if len(r)>3 and np.ptp(r,axis=0).max()>.25:R.append([round(float(v),2) for v in r.ravel()])
        if R:F.append(R)
    return F
out['sh']=fill(-9e3,30);out['md']=fill(30,200)
q=np.abs(D0);dq=np.where(q<100,1,np.where(q<1000,5,20));g=(np.round(D0/dq)*dq).astype(int).clip(-32000,32000).astype('<i2')
w=dict(src='SRTM30_PLUS, Scripps Institution of Oceanography, 10 minute grid',nx=2160,ny=1080,lon0=-180+1/12,lat0=-90+1/12,dlon=1/6,dlat=1/6,cont=out)
import base64
w['d']=base64.b64encode(np.diff(g.ravel(),prepend=0).astype('<i2').tobytes()).decode()
b=gzip.compress(json.dumps(w,separators=(',',':')).encode(),9,mtime=0);open('../assets/ecdis_worldgen.gz','wb').write(b);print(len(b)/1e6,'MB',{k:v for k,v in w.items() if k not in('cont','d')})
