# Fictional approach chart: invented seabed, no official chart data used.
import numpy as np, json, contourpy
from scipy.ndimage import gaussian_filter, map_coordinates
W,H,R=20.0,14.0,0.025
nx,ny=int(W/R)+1,int(H/R)+1
X,Y=np.meshgrid(np.linspace(0,W,nx),np.linspace(0,H,ny))
rng=np.random.default_rng(2027)
def noise(s):
    n=gaussian_filter(rng.standard_normal((ny,nx)),s/R,mode='reflect'); return n/n.std()
wx,wy=noise(1.1)*.34+noise(.33)*.11+noise(.12)*.03,noise(1.1)*.34+noise(.33)*.11+noise(.12)*.03
from scipy.interpolate import splprep,splev
def smooth(P):
    k=min(3,len(P)-1);tck,_=splprep(np.array(P,float).T,s=0,k=k);return [tuple(q) for q in np.array(splev(np.linspace(0,1,36),tck)).T]
def meander(P,a,n):
    Q=np.array(smooth(P));t=np.linspace(0,1,len(Q));g=np.gradient(Q,axis=0);g/=np.hypot(*g.T)[:,None];o=a*np.sin(t*n*np.pi)*np.minimum(1,t*3);return [tuple(q) for q in Q+np.c_[-g[:,1]*o,g[:,0]*o]]
def segd(x,y,P):
    d=np.full(x.shape,1e9);t=np.zeros(x.shape);acc=0
    L=sum(np.hypot(*np.subtract(P[i+1],P[i])) for i in range(len(P)-1))
    for a,b in zip(P,P[1:]):
        v=np.subtract(b,a);l=np.hypot(*v);u=np.clip(((x-a[0])*v[0]+(y-a[1])*v[1])/l**2,0,1)
        e=np.hypot(x-a[0]-u*v[0],y-a[1]-u*v[1]);m=e<d;d=np.where(m,e,d);t=np.where(m,(acc+u*l)/L,t);acc+=l
    return d,t
x,y=X+wx,Y+wy
warp=1.0
s=x-(6.45+.13*(y-8)+.35*np.sin(y*.55+.6))
sea=np.where(s>0,np.sqrt(np.maximum(s,0))*(s<.25)+(s>=.25)*(.5+29*(1-np.exp(-np.maximum(s-.25,0)/7.6))),s*6)
amp=np.clip(s/2.2,0,1)
sea=sea+amp*(noise(.75)*.85+noise(.3)*.38+noise(.12)*.14)
def bump(cx,cy,a,b,rot,h):
    global sea
    c,q=np.cos(np.radians(rot)),np.sin(np.radians(rot));u=(x-cx)*c+(y-cy)*q;v=-(x-cx)*q+(y-cy)*c
    g=np.exp(-((u/a)**2+(v/b)**2));sea=sea-(sea-h)*g
bump(10.6,8.75,.75,.34,-20,3.6)     # Baixio Norte
bump(11.0,2.55,.95,.45,35,0.3)      # Banco da Pedra
bump(14.2,7.25,.16,.10,20,11.5)     # wreck mound
bump(8.35,9.35,1.15,.38,-32,1.1)    # ebb delta north
bump(7.75,6.35,1.15,.42,-38,.9)     # ebb delta south
bump(9.2,11.7,.42,.28,40,-22)       # Ilha do Farol
bump(9.95,12.35,.14,.1,0,-.6)
bump(13.0,11.1,.6,.3,60,9.2)
# estuary
def est(P,w0,w1,dep):
    d,t=segd(X+wx*.55,Y+wy*.55,P);r=d/(w0+(w1-w0)*t)
    return np.where(r<1,dep*(1-r**2),-3.2*(r-1)*np.minimum(1,(w0+(w1-w0)*t)/.5)-np.where(r>1.5,4*(r-1.5),0))
e=est([(7.6,7.97),(6.2,8.16),(3.74,8.49),(1.6,8.15),(-1,8.7)],.50,1.15,10.5)
for P,a,b,dp in [([(4.9,8.6),(4.3,10.1),(4.9,11.6),(4.2,13.2)],.34,.07,3.6),([(1.4,8.1),(1.9,6.2),(1.2,4.6),(1.7,3.0)],.42,.08,3.2),
  ([(4.45,10.3),(3.2,11.0),(2.6,12.4)],.15,.05,1.6),([(1.9,6.3),(3.1,5.6),(3.6,4.4)],.14,.05,1.4),([(0.8,8.8),(1.2,10.6),(.6,12.2)],.3,.07,2.4)]:
    e=np.maximum(e,est(meander(P,.16,5),a,b,dp))
e=e+noise(.2)*.28*(e>0)
D=np.maximum(sea,e)
g=np.exp(-(((X-1.35)/.42)**2+((Y-8.95)/.17)**2));D=D-(D+4)*g   # river island
D=gaussian_filter(D,1.3)
def at(px,py): return float(map_coordinates(D,[[py/R],[px/R]],order=1)[0])
def simp(p,tol):
    keep=np.zeros(len(p),bool);keep[0]=keep[-1]=True;st=[(0,len(p)-1)]
    while st:
        a,b=st.pop()
        if b<=a+1: continue
        q=p[a+1:b];v=p[b]-p[a];l=np.hypot(*v)
        d=np.hypot(*(q-p[a]).T) if l<1e-9 else abs(v[0]*(q[:,1]-p[a,1])-v[1]*(q[:,0]-p[a,0]))/l
        i=d.argmax()
        if d[i]>tol: keep[a+1+i]=True;st+=[(a,a+1+i),(a+1+i,b)]
    return p[keep]
def area(p): return abs(np.sum(p[:-1,0]*p[1:,1]-p[1:,0]*p[:-1,1]))/2
def fl(p): return [round(float(v),3) for v in p.ravel()]
cg=contourpy.contour_generator(X,Y,D,fill_type='OuterOffset')
LV=[-99,-1.2,0,2,5,10,15,20,25,99];bands=[]
for a,b in zip(LV,LV[1:]):
    rings=[]
    pts,offs=cg.filled(a,b)
    for p,o in zip(pts,offs):
        for i,j in zip(o,o[1:]):
            q=p[i:j]
            if area(q)<.003: continue
            rings.append(fl(simp(q,.004)))
    bands.append(dict(lo=a,hi=b,r=rings))
cl=contourpy.contour_generator(X,Y,D)
lines={}
for l in [-1.2,0,2,5,10,15,20,25]:
    lines[str(l)]=[fl(simp(p,.004)) for p in cl.lines(l) if len(p)>14 and not(np.allclose(p[0],p[-1]) and area(p)<.003)]
hill=D.copy()
# land relief (form lines)
hh=np.clip(-sea,0,None)**.92*4+noise(.8)*26+noise(.35)*7; hh=np.where(D<-1.2,hh*np.clip((-D-1.2)/5,0,1),0)
ch=contourpy.contour_generator(X,Y,gaussian_filter(hh,3))
rel={str(l):[fl(simp(p,.007)) for p in ch.lines(l) if len(p)>40] for l in (40,80,120,160)}
# soundings, Poisson-like, several density levels
S=[]
occ=np.zeros((0,2))
for lev,r in enumerate([1.05,.72,.5,.36,.25,.17,.115]):
    n=int(W*H/r**2*7);c=rng.uniform([.1,.1],[W-.1,H-.1],(n,2))
    for p in c:
        d=at(*p)
        if d<-1.1: continue
        if lev>=5 and d>12: continue
        rr=r*(1.0 if d>10 else .85)
        if len(occ) and np.min(np.hypot(*(occ-p).T))<rr: continue
        occ=np.vstack([occ,p]);v=np.floor(d*10)/10 if d<21 else np.floor(d*2)/2
        S.append([round(p[0],3),round(p[1],3),round(float(v),1),lev])
    # shoal-biased spot depths always shown early
json.dump(dict(bands=bands,lines=lines,relief=rel,snd=S),open('chart-data.json','w'),separators=(',',':'))
Bx,By=7.6,7.95
print('depths along leg1 (dist,depth):',[(l,round(at(Bx+l*.829,By-l*.559),1)) for l in np.arange(0,8.1,.5)])
for n,p in dict(frontLt=(6.27,8.84),rearLt=(5.45,9.39),wreck=(14.2,7.25),norte=(10.6,8.75),pedra=(11,2.55),anch1=(16.4,6.2),anch2=(16.6,1.9),pilot=(14.6,3.4),isl=(9.2,11.7),quay=(3.2,8.1)).items(): print(n,round(at(*p),1))
def mn(x0,x1,y0,y1):
    m=(X>x0)&(X<x1)&(Y>y0)&(Y<y1);i=np.where(m,D,99).argmin();return round(X.flat[i],2),round(Y.flat[i],2),round(D.flat[i],1)
print('minima',mn(9.9,12,1.5,3.6),mn(9.8,12,8,9.4))
import os;print(len(S),os.path.getsize('chart-data.json'))
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
f=plt.figure(figsize=(13,9));plt.contourf(X,Y,D,[-99,-1.2,0,2,5,10,15,20,25,99],colors=['#e8cf8f','#a9c48f','#7fb8e0','#a5d0ee','#cfe6f5','#fff','#f4f4f4','#eee','#ddd']);plt.contour(X,Y,D,[-1.2,2,5,10,15,20],colors='k',linewidths=.5)
plt.plot([Bx,Bx+6*.829],[By,By-6*.559],'m');plt.plot([7.6,3.74,2.85],[7.95,8.49,8.37],'m');plt.gca().set_aspect(1);plt.grid(alpha=.3);plt.savefig('p.png',dpi=70)
np.savez_compressed('field.npz',D=D)
