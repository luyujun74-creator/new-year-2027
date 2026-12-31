"""把渲染好的树放进蓝调时刻与日出两套天空里：远山、层雾、逆光溢出"""
import numpy as np,sys
from PIL import Image,ImageFilter
K=sys.argv[1];W,H=(1080,1920) if K=='m' else (1920,1200)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);px=(xx-W/2)/H*11.29;py=8.25-yy/H*11.29  # 世界坐标，两种画幅共用
def noise(fx,fy,seed,oct=5):
    r=np.random.RandomState(seed);o=np.zeros((H,W),np.float32);a=1;s=0
    for k in range(oct):
        gx,gy=max(2,int(fx*W/H*1.8*2**k)),max(2,int(fy*2**k));o+=a*np.asarray(Image.fromarray(r.rand(gy,gx).astype(np.float32)).resize((W,H),Image.BICUBIC));s+=a;a*=.52
    return o/s
def ramp(t,st):
    t=np.clip(t,0,1);p=[s[0] for s in st];return np.stack([np.interp(t,p,[s[1][c] for s in st]) for c in range(3)],-1).astype(np.float32)
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
bl=lambda a,r:np.asarray(Image.fromarray(np.clip(a,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)),np.float32)
t=np.clip((8.25-py)/8.1,0,1)
day=ramp(t,[(0,(86,118,158)),(.30,(142,166,190)),(.55,(208,198,190)),(.78,(248,208,170)),(1,(255,200,146))])
nig=ramp(t,[(0,(8,15,34)),(.35,(15,29,60)),(.68,(33,56,96)),(.9,(66,88,124)),(1,(98,112,138))])
SX,SY=2.35,1.35;d=np.hypot(px-SX,py-SY)
c1=noise(1.3,7,11,6);c2=noise(3,18,12,5);cl=c1*.72+c2*.28
band=sm(cl,.50,.70)*sm(py,1.6,3.4)*(1-sm(py,6.6,8.3)*.55)
warm=np.exp(-d/2.6)[...,None];cc=np.array([222,190,186],np.float32)*(1-warm)+np.array([255,206,150],np.float32)*warm
rim=np.clip((cl-np.roll(np.roll(cl,-10,0),-6,1))*9,-.5,.6)[...,None];cc=cc*(1+.16*rim)
day=day*(1-.62*band[...,None])+cc*.62*band[...,None];nig=nig*(1-.30*band[...,None])+np.array([40,56,90],np.float32)*.30*band[...,None]
day+=np.exp(-d/.62)[...,None]*np.array([86,62,36])+np.exp(-d/2.2)[...,None]*np.array([44,16,0])
r=np.random.RandomState(4)
for _ in range(int(150*W/H*1.6)):
    y=int((r.rand()**1.5)*H*.5);x=r.randint(1,W-1);b=(r.rand()**3)*130+12;nig[y,x]+=b;nig[y,x-1]+=b*.25;nig[y,x+1]+=b*.25
def ridge(base,amp,seed,f):
    q=np.random.RandomState(seed);y=np.zeros(W,np.float32);X=px[0]
    for k in range(1,9): y+=np.sin(X*f*k*.8+q.rand()*6.28)*amp/k**1.2*q.uniform(.5,1)
    return base+y
def over(img,m,col): return img*(1-m[...,None])+np.asarray(col,np.float32)*m[...,None]
mist=noise(1.1,5,31,5)
g=np.exp(-np.abs(px-SX)/2.8)[...,None]
for base,amp,sd,f,dc,nc in [(1.75,.20,3,.55,(206,190,190),(58,78,114)),(1.28,.17,8,.8,(178,170,180),(44,63,98)),(.86,.13,12,1.1,(148,148,164),(33,50,82))]:
    m=sm(ridge(base,amp,sd,f)[None,:]-py,-.008,.012)
    day=day*(1-m[...,None])+(np.array(dc,np.float32)+g*np.array([46,24,-6]))*m[...,None];nig=over(nig,m,nc)
    f2=sm(base-py,.0,.55)*(.45+.75*mist);f2=np.clip(f2,0,1)
    day=day*(1-.62*f2[...,None])+(np.array([244,214,192],np.float32)+g*np.array([11,8,-14]))*.62*f2[...,None];nig=over(nig,.50*f2,(84,102,134))
def fg(n):
    a=np.asarray(Image.open(f'out/{K}_{n}.png').convert('RGBA').resize((W,H),Image.LANCZOS),np.float32);return a[...,:3],a[...,3:]/255
dn,am=fg('day');nn,_=fg('night');al,_=fg('alb')
# 逆光：天空的亮度从树叶边缘漫进来
sp=bl(day*(1-am),16);dn=dn+sp*.20*(1-np.exp(-1/(.35+d[...,None]*.4)))+bl(day*(1-am),46)*.09
nn=nn+bl(nig*(1-am),16)*.10
day=day*(1-am)+dn*am;nig=nig*(1-am)+nn*am
# 草地贴地雾与暗角
lo=np.clip(sm(.32-py,-.35,.25)*(1-sm(.32-py,.25,1.5))*(.25+1.1*mist),0,1)
day=over(day,lo*.34,(246,212,180));nig=over(nig,lo*.34,(70,90,122))
bt=sm(-py,.35,3.0)[...,None];day*=1-.58*bt;nig*=1-.62*bt
rays=np.exp(-d/3.4)[...,None];day=day+rays*np.array([40,22,4])*.7
soft=lambda a:np.where(a>214,214+41*(1-np.exp(-(a-214)/41)),a)
gr=np.random.RandomState(9).normal(0,1.7,(H,W,1)).astype(np.float32)
sv=lambda a,n,q:Image.fromarray(np.clip(soft(a)+gr,0,255).astype(np.uint8)).save(f'{K}-{n}.webp',quality=q,method=6)
sv(nig,'night',72);sv(day,'dawn',74)
lit=al*am*(1-.75*sm(-py,.2,1.6)[...,None]);Image.fromarray(np.clip(lit,0,255).astype(np.uint8)).save(f'{K}-leaf.webp',quality=70,method=6)
if K=='m':
    im=[Image.open(f'm-{n}.webp').convert('RGB').resize((540,960),Image.LANCZOS) for n in('night','dawn','leaf')];o=Image.new('RGB',(1640,960));[o.paste(i,(k*548,0)) for k,i in enumerate(im)];o.save('out/look.png')
else: Image.open('w-dawn.webp').convert('RGB').resize((960,600)).save('out/lookw.png')
