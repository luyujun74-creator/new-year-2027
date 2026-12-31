"""同一机位的夜景与日出：分层山影、楼群、窗灯，带大气透视和景深"""
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
W,H=900,1600;rs=np.random.RandomState(27)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);u=xx/W;v=yy/H;HZ=.60
def noise(sx,sy,seed,oct=5):
    r=np.random.RandomState(seed);o=np.zeros((H,W),np.float32);a=1;t=0
    for k in range(oct):
        g=r.rand(max(2,int(sy*2**k)),max(2,int(sx*2**k))).astype(np.float32)
        o+=a*np.asarray(Image.fromarray(g).resize((W,H),Image.BICUBIC));t+=a;a*=.52
    return o/t
def ramp(t,stops):
    t=np.clip(t,0,1);p=[s[0] for s in stops];return np.stack([np.interp(t,p,[s[1][c] for s in stops]) for c in range(3)],-1).astype(np.float32)
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
t=v/HZ
day=ramp(t,[(0,(74,112,158)),(.35,(124,158,190)),(.62,(196,198,196)),(.82,(246,198,168)),(1,(255,196,142))])
night=ramp(t,[(0,(9,17,38)),(.5,(18,33,64)),(.85,(40,58,92)),(1,(74,78,104))])
SX,SY=.64,HZ-.052;d2=((u-SX)*W)**2+((v-SY)*H)**2;d=np.sqrt(d2)
cl=noise(2.2,14,5,6)*.7+noise(5,40,6,4)*.3;band=sm(cl,.47,.66)*sm(t,.05,.3)*(1-sm(t,.86,1.0)*.6)
warm=np.exp(-d/420)[...,None];cc=np.array([232,190,178],np.float32)*(1-warm)+np.array([255,196,128],np.float32)*warm
under=sm(cl-np.roll(cl,-9,0),-.03,.04)[...,None];cc=cc*(.80+.24*under)
day=day*(1-band[...,None]*.72)+cc*band[...,None]*.72;night=night*(1-band[...,None]*.25)+np.array([44,56,84])*band[...,None]*.25
day+=np.exp(-d/80)[...,None]*np.array([80,40,24])+np.exp(-d/320)[...,None]*np.array([44,4,-8])
disc=sm(-d,-37,-33)[...,None];day=day*(1-disc)+np.array([255,249,226])*disc
for _ in range(120):
    x,y=rs.randint(W),int(rs.rand()**1.3*H*HZ*.85);night[y,x]+=rs.rand()*120
def put(img,m,col): return img*(1-m[...,None])+col*m[...,None]
def ridge(base,amp,seed):
    r=np.random.RandomState(seed);x=np.linspace(0,1,W);y=np.zeros(W)
    for k in range(1,8): y+=np.sin(x*k*2.9+r.rand()*6.28)*amp/k**1.15*r.uniform(.5,1)
    return base+y
def haze(img,y0,y1,col,a): 
    m=sm(v,y0,y1)*a;return put(img,m,np.asarray(col,np.float32))
glow=np.exp(-np.abs(u-SX)/.30)
def layer(m,dc,nc,g=0):
    global day,night
    day=put(day,m,np.asarray(dc,np.float32)+glow[...,None]*np.array([60,34,4])*g);night=put(night,m,np.asarray(nc,np.float32))
for b,a,s,dc,nc,g in [(HZ-.045,.020,3,(196,180,178),(48,62,94),.9),(HZ-.018,.017,8,(158,152,162),(36,50,80),.7),(HZ+.008,.013,12,(122,126,144),(27,40,66),.45)]:
    r=ridge(b,a,s);layer(sm(v-r[None,:],-.0006,.0012),dc,nc,g);day=haze(day,b+.0,b+.05,(236,204,176),.34);night=haze(night,b,b+.05,(52,64,94),.25)
S=2;lights=[]
def city(base,hmin,hmax,wmin,wmax,seed,dc,nc,g,win,lit,blur):
    global day,night
    r=np.random.RandomState(seed);M=Image.new('L',(W*S,H*S),0);L=Image.new('RGB',(W*S,H*S),0);D=ImageDraw.Draw(M);E=ImageDraw.Draw(L);x=-30*S;SH=Image.new('L',(W*S,H*S),0);F=ImageDraw.Draw(SH)
    while x<W*S:
        w=int(r.uniform(wmin,wmax)*S);h=r.uniform(hmin,hmax)*(1.45 if r.rand()<.13 else 1);top=int((base-h)*H*S)
        D.rectangle([x,top,x+w,H*S],fill=255);F.rectangle([x,top,x+int(w*.42),H*S],fill=int(r.uniform(60,200)))
        if r.rand()<.55: q=int(w*r.uniform(.2,.45));xx0=x+int(w*r.uniform(.1,.5));D.rectangle([xx0,top-int(r.uniform(5,13)*S),xx0+q,top],fill=255)
        if r.rand()<.16: D.line([x+w//2,top-int(r.uniform(18,40)*S),x+w//2,top],fill=255,width=S)
        cw,ch=win;ny=int((H*S-top)/(ch*S));nx=int((w/S-4)/cw)
        for j in range(1,min(ny,60)):
            for i in range(nx):
                if r.rand()<lit:
                    k=r.rand();c=(255,206,132) if k<.62 else (255,228,184) if k<.86 else (196,218,244);b=r.uniform(.35,1);X=x+(3+i*cw)*S;Y=top+j*ch*S
                    E.rectangle([X,Y,X+int(cw*.52*S),Y+int(ch*.46*S)],fill=tuple(int(q*b) for q in c))
        x+=w+int(r.uniform(-4,10)*S)
    f=lambda im:im.resize((W,H),Image.LANCZOS).filter(ImageFilter.GaussianBlur(blur))
    m=np.asarray(f(M),np.float32)/255;l=np.asarray(f(L),np.float32);s=np.asarray(f(SH),np.float32)/255
    dd=np.asarray(dc,np.float32)*(1.06-.24*s[...,None]);nn=np.asarray(nc,np.float32)*(1.08-.3*s[...,None])
    day=put(day,m,dd+glow[...,None]*np.array([70,38,2])*g)+l*m[...,None]*.13;night=put(night,m,nn)+l*m[...,None]
    bloom=np.asarray(Image.fromarray(np.clip(l,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(9)),np.float32);night+=bloom*.9
city(HZ+.045,.018,.050,20,52,21,(176,158,158),(30,42,68),.75,(7,8),.22,2.2);day=haze(day,HZ+.0,HZ+.12,(250,204,178),.62);night=haze(night,HZ,HZ+.12,(50,58,84),.22)
city(HZ+.125,.030,.078,40,96,34,(132,124,136),(22,32,54),.45,(10,12),.22,4.2);day=haze(day,HZ+.08,HZ+.23,(240,202,176),.55);night=haze(night,HZ+.08,HZ+.24,(38,44,66),.2)
city(HZ+.265,.050,.115,90,190,47,(98,94,110),(16,24,42),.26,(17,21),.18,8);day=haze(day,HZ+.2,HZ+.42,(196,166,158),.42)
city(HZ+.43,.040,.085,170,330,58,(70,70,86),(12,18,32),.12,(30,36),.12,15)
B=Image.new('RGB',(W,H),0);D=ImageDraw.Draw(B)
for _ in range(74):
    x,y=rs.randint(W),int(H*rs.uniform(HZ+.1,.99));q=rs.uniform(6,10+26*(y/H-HZ)/.4);k=rs.rand();c=(255,182,96) if k<.7 else (255,232,200) if k<.88 else (255,96,70);b=rs.uniform(.22,.62);D.ellipse([x-q,y-q,x+q,y+q],fill=tuple(int(z*b) for z in c))
bk=np.asarray(B.filter(ImageFilter.GaussianBlur(1.6)),np.float32);night+=bk;night+=np.asarray(B.filter(ImageFilter.GaussianBlur(30)),np.float32)*1.0
night+=(sm(v,HZ-.06,HZ+.10)*(1-sm(v,.80,1.1)))[...,None]*np.array([40,24,8])
day+=np.exp(-d/170)[...,None]*np.array([44,18,6])
soft=lambda a:np.where(a>205,205+50*(1-np.exp(-(a-205)/50)),a)
day=soft(day);night=soft(night)
g=rs.normal(0,2.4,(H,W,1)).astype(np.float32)
for n,a,q in(('night',night,82),('dawn',day,84)): Image.fromarray(np.clip(a+g,0,255).astype(np.uint8)).save(n+'.jpg',quality=q,optimize=True,progressive=True)
