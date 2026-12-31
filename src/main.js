(function(){
'use strict';
var DIGITS=@@DIGITS@@;
var DATE='1月1日 星期五';
var HEAD=['炫楠姐，元旦快乐。','祝你新一年事事顺手。'];
var TIPS=['年假先挑三天，写进日历。','体检早点约，别拖到年底。','想吃的那家店，一月就去。'];
var FOLD=1.42;
var FONT='"Pane","PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif';

var stage=document.getElementById('stage'),canvas=document.getElementById('gl'),hint=document.getElementById('hint');
var mq=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
var calm=mq.matches;

/* 场景以 390 宽为一扇窗，其余按比例缩放 */
var UW=390,W=0,H=0,dpr=1,u=1,ox=0,HU=740,rodY=244,hemY=700,quality=1;
function measure(){
  W=Math.max(1,stage.clientWidth);H=Math.max(1,stage.clientHeight);
  var ww=Math.min(W,H*.595);
  u=ww/UW;ox=(W-ww)/2;HU=H/u;
  rodY=Math.max(196,Math.min(286,HU*.335));
  hemY=HU-62;
  dpr=Math.min(window.devicePixelRatio||1,2.25)*quality;
  canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
}

/* ---------- 布 ---------- */
var COLS=91,ROWS=52,SEG=9,GAPS=10,N=COLS*ROWS;
var X=new Float32Array(N),Y=new Float32Array(N),Z=new Float32Array(N);
var PX=new Float32Array(N),PY=new Float32Array(N),PZ=new Float32Array(N),IM=new Float32Array(N);
var CW=380,X0=5,RX=CW/(COLS-1),RY=8.6,TOP=10;
var ring=new Float32Array(GAPS+1),seat=new Float32Array(GAPS+1);
var wind=1,flat=0,done=false,settle=0,push=0,time=0,span0=.72;
function rnd(s){var x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x);}
function hang(spread){
  RY=(hemY-rodY-TOP)/(ROWS-1);
  var k,i,j,t,id,gap=[],sum=0;
  for(k=0;k<GAPS;k++){gap[k]=.62+.76*rnd(k+3.3);sum+=gap[k];}
  for(k=0;k<=GAPS;k++)seat[k]=X0+CW*k/GAPS;
  ring[0]=X0;var span=CW*spread;
  for(k=0;k<GAPS;k++){var g=gap[k]/sum*span,even=span/GAPS;g=g+(even-g)*Math.max(0,(spread-.72)/.28);ring[k+1]=ring[k]+Math.min(g,CW/GAPS);}
  for(j=0;j<ROWS;j++)for(i=0;i<COLS;i++){
    id=j*COLS+i;k=Math.min(GAPS-1,(i/SEG)|0);t=i/SEG-k;
    var gg=ring[k+1]-ring[k],r=gg/(CW/GAPS),A=gg/3.1416*Math.sqrt(Math.max(0,4*(1/r-1)))*.92;
    var v=j/(ROWS-1),drift=(k%2?-1:1);
    X[id]=ring[k]+gg*t+ (rnd(k+11)-.5)*10*v*Math.sin(3.14*v);
    Y[id]=rodY+TOP+j*RY*.985;
    Z[id]=drift*A*Math.sin(3.1416*t)*(.75+.35*v)*(j?1:.6);
    IM[id]=1;
    if(j===0&&i%SEG===0)IM[id]=i?.32:.0001;
    PX[id]=X[id];PY[id]=Y[id];PZ[id]=Z[id];
  }
}
function link(a,b,r,k){
  var dx=X[b]-X[a],dy=Y[b]-Y[a],dz=Z[b]-Z[a],l=Math.sqrt(dx*dx+dy*dy+dz*dz)+1e-6;
  var wa=IM[a],wb=IM[b],d=(l-r)/l*k/(wa+wb),da=d*wa,db=d*wb;
  X[a]+=dx*da;Y[a]+=dy*da;Z[a]+=dz*da;X[b]-=dx*db;Y[b]-=dy*db;Z[b]-=dz*db;
}
var FT=new Float32Array(COLS);
function folds(){for(var i=0;i<COLS;i++){var k=Math.min(GAPS-1,(i/SEG)|0),t=i/SEG-k,g=X[(k+1)*SEG]-X[k*SEG],r=Math.min(1,g/(CW/GAPS));FT[i]=(k%2?-1:1)*g/3.1416*Math.sqrt(Math.max(0,4*(1/r-1)))*FOLD*Math.sin(3.1416*t);}}
/* 手指 */
var held=false,grab=[],gw=[],gox=[],goy=[],tx=0,ty=0,fx=0,fy=0,effort=0,idle=0,rest=0;
function pins(prev){
  for(var k=0;k<=GAPS;k++){var id=k*SEG;Y[id]=rodY+TOP;Z[id]=0;
    if(!k||X[id]<X0)X[id]=X0;if(X[id]>X0+CW)X[id]=X0+CW;
    if(k&&X[id]<X[id-SEG]+8)X[id]=X[id-SEG]+8;}
}
var RSH;
function step(){
  var i,j,k,id,it,n;time+=1/60;
  RSH=Math.sqrt(RX*RX+RY*RY);
  var damp=calm?.90:(.986-.03*settle),dz=calm?.86:(.978-.05*settle),g=.52;
  var gust=calm?0:wind;
  /* 用力时布料之间的褶被带开，圆环顺着铜杆挪位 */
  var ease=push>0?Math.min(push,.030):0;push=Math.max(0,push-ease);
  for(k=0;k<=GAPS;k++)ring[k]=X[k*SEG];
  folds();
  for(j=0;j<ROWS;j++){
    var v=j/(ROWS-1),fk=held?.018:.030;
    for(i=0;i<COLS;i++){
      id=j*COLS+i;if(j===0&&i%SEG===0){PX[id]=X[id];continue;}
      var x=X[id],y=Y[id],z=Z[id],hz=i/(COLS-1);
      var a=Math.sin(time*.83+hz*3.1+v*1.7)+.6*Math.sin(time*1.37-hz*5.2+v*2.9);
      var fz=a*.0052*gust*(.25+v*.9)*(.6+.9*hz),fxw=Math.sin(time*.61+v*2.2)*.0035*gust*v;
      X[id]=x+(x-PX[id])*damp+fxw;Y[id]=y+(y-PY[id])*damp+g;Z[id]=z+(z-PZ[id])*dz+fz-z*(.0004+.05*settle)+(FT[i]*(.62+.55*v)*(1+.22*Math.sin(v*5.+i*.19))-z)*fk*(j?1:.4);
      PX[id]=x;PY[id]=y;PZ[id]=z;
    }
  }
  if(held){fx+=(tx-fx)*.42;fy+=(ty-fy)*.42;}
  var IT=7;
  for(it=0;it<IT;it++){
    if(held)for(n=0;n<grab.length;n++){
      id=grab[n];var w=gw[n]*.135;
      X[id]+=(fx+gox[n]-X[id])*w;Y[id]+=(fy+goy[n]-Y[id])*w;Z[id]+=(15-Z[id])*w*.5;
    }
    for(j=0;j<ROWS;j++){
      var o=j*COLS;
      for(i=0;i<COLS-1;i++)link(o+i,o+i+1,RX,1);
      if(j<ROWS-1)for(i=0;i<COLS;i++)link(o+i,o+i+COLS,RY,1);
    }
    if(it%2===0)for(j=0;j<ROWS-1;j++){o=j*COLS;for(i=0;i<COLS-1;i++){link(o+i,o+i+COLS+1,RSH,.10);link(o+i+1,o+i+COLS,RSH,.10);}}
    else for(j=0;j<ROWS;j++){o=j*COLS;
      for(i=0;i<COLS-2;i++)link(o+i,o+i+2,RX*2,.010);
      if(j<ROWS-2)for(i=0;i<COLS;i++)link(o+i,o+i+COLS*2,RY*2,.22);}
    for(i=0;i<COLS;i++)for(j=6;j<ROWS;j+=3){ /* 布不会被自己拉长 */
      id=j*COLS+i;var dx=X[id]-X[i],dy=Y[id]-Y[i],zz=Z[id]-Z[i],l=Math.sqrt(dx*dx+dy*dy+zz*zz),m=j*RY*1.012;
      if(l>m){m=m/l;X[id]=X[i]+dx*m;Y[id]=Y[i]+dy*m;Z[id]=Z[i]+zz*m;}
    }
    pins();
  }
  /* 圆环与杆的摩擦：小力不动，大力带走 */
  effort=0;var c0=0,lean=0;
  if(held&&grab.length){var c=grab[0],ex=tx-X[c],ey=ty-Y[c];c0=c%COLS;lean=X[c]-X[c0]+ex*.35;var down=Math.max(0,ey);
    effort=Math.min(1,(Math.max(0,Math.abs(lean)-10)+down*.8)/70);}
  var assist=ease+settle*.055,even=effort*.045,pull=(Math.abs(lean)<10?0:lean-(lean>0?10:-10))*.030;pull=Math.max(-1.7,Math.min(1.7,pull));
  for(k=0;k<=GAPS;k++){
    id=k*SEG;var d=X[id]-ring[k],s=held?.55:(done?9:1.5);
    d=Math.abs(d)<s?0:d-(d>0?s:-s)*.6;d=Math.max(-6,Math.min(6,d));
    var near=(k*SEG-c0)/16;d+=(seat[k]-ring[k])*assist+pull*Math.exp(-near*near);
    if(k&&k<GAPS)d+=((ring[k-1]+ring[k+1])*.5-ring[k])*even;else if(k===GAPS)d+=(seat[k]-ring[k])*effort*.013*(lean<-24?0:1);else d=0;
    X[id]=ring[k]+d;
  }
  pins();
  /* 状态 */
  var mn=9,tot=(X[GAPS*SEG]-X[0])/CW;
  for(k=0;k<GAPS;k++)mn=Math.min(mn,(X[(k+1)*SEG]-X[k*SEG])/(CW/GAPS));
  flat=Math.max(0,Math.min(1,(tot*.55+mn*.45-.62)/.36));
  if(!done&&flat>.50&&(!held||flat>.93)){idle++;if(idle>(held?30:36))done=true;}
  else if(!done)idle=0;
  rest=held||done?0:rest+1;if(rest>600){rest=0;hint.classList.remove('gone');} /* 停手十秒，提示再出来一次 */
  if(done&&held&&mn<.74){done=false;idle=0;}
  settle+=((done&&!(held&&effort>.25)?1:0)-settle)*(done?.018:.12);
  wind+=((done?.10:1)-wind)*.02;
}

/* ---------- 影子：窗上的字、窗框、窗外的枝 ---------- */
var gl,progC,progS,progR,bufP,bufN,bufU,bufI,quad,tA,tB,tW,idx,nIdx;
function glyphRun(c,h,x0,x1,top){
  var set=[ '2','0','2','7'],k=h/DIGITS.h,wsum=0,i,b;
  for(i=0;i<4;i++){b=DIGITS[set[i]].b;wsum+=(b[2]-b[0])*k;}
  var gapx=(x1-x0-wsum)/3,x=x0;
  for(i=0;i<4;i++){b=DIGITS[set[i]].b;c.save();c.translate(x-b[0]*k,top+h);c.scale(k,-k);c.fill(new Path2D(DIGITS[set[i]].d));c.restore();x+=(b[2]-b[0])*k+gapx;}
}
function branch(c,x,y,a,len,w,depth,seed){
  var n=Math.max(4,(len/9)|0),i,px=x,py=y,s=len/n;
  for(i=0;i<n;i++){
    a+=(rnd(seed+i*1.7)-.5)*.30;
    var nx=px+Math.cos(a)*s,ny=py+Math.sin(a)*s,ww=w*(1-.72*i/n);
    c.lineWidth=Math.max(.55,ww);c.beginPath();c.moveTo(px,py);c.lineTo(nx,ny);c.stroke();
    if(depth>0&&i>0&&rnd(seed+i*3.1)>.42){var sd=rnd(seed+i*5.3)>.5?1:-1;branch(c,nx,ny,a+sd*(.45+.5*rnd(seed+i)),len*(.34+.30*rnd(seed+i*2.3))*(1-.35*i/n),ww*.62,depth-1,seed*1.31+i*7.7);}
    else if(depth===0&&rnd(seed+i*9.1)>.62){c.beginPath();c.ellipse(nx,ny,1.5,.95,a+.5,0,6.3);c.fill();}
    px=nx;py=ny;
  }
}
var textTop=0;
function drawShade(k){
  var cv=document.createElement('canvas');cv.width=Math.round(UW*k);cv.height=Math.round(HU*k);
  var c=cv.getContext('2d',{willReadFrequently:true})||cv.getContext('2d');
  c.fillStyle='#000';c.fillRect(0,0,cv.width,cv.height);c.scale(cv.width/UW,cv.height/HU);c.globalCompositeOperation='lighter';
  /* 绿：窗棂 */
  c.fillStyle='#0f0';
  var bar=rodY+128;c.fillRect(0,bar,UW,8);c.fillRect(0,0,9,HU);c.fillRect(UW-9,0,9,HU);c.fillRect(0,HU-44,UW,44);
  /* 蓝：枝 */
  c.strokeStyle='#00f';c.fillStyle='#00f';c.lineCap='round';c.lineJoin='round';
  branch(c,UW+16,rodY*.36,2.86,250,8.5,3,5.2);
  branch(c,UW+20,rodY*1.32,2.50,235,6.5,3,8.9);
  branch(c,UW+14,rodY*2.15,2.75,170,4.6,2,14.4);
  branch(c,-14,HU*.90,-.62,150,3.6,2,21.7);
  /* 红：字 */
  c.fillStyle='#f00';
  var dh=206;glyphRun(c,dh,25,UW-25,rodY-dh*.5+2);
  c.textBaseline='alphabetic';c.textAlign='left';
  c.font='500 17px '+FONT;c.fillText(DATE,25,rodY-dh*.5-15);
  var y=bar+8+42;c.font='500 25px '+FONT;
  c.fillText(HEAD[0],26,y);c.fillText(HEAD[1],26,y+37);
  c.font='500 18px '+FONT;var ty0=y+37+50,lh=Math.min(33,(hemY-30-ty0)/2);
  for(var i=0;i<3;i++)c.fillText(TIPS[i],26,ty0+i*lh);
  return cv;
}
function shrink(cv,w,h){
  while(cv.width>w*2){var t=document.createElement('canvas');t.width=Math.max(w,cv.width>>1);t.height=Math.max(h,cv.height>>1);t.getContext('2d').drawImage(cv,0,0,t.width,t.height);cv=t;}
  var o=document.createElement('canvas');o.width=w;o.height=h;var c=o.getContext('2d',{willReadFrequently:true})||o.getContext('2d');c.drawImage(cv,0,0,w,h);return c.getImageData(0,0,w,h).data;
}
function box(src,w,h,r){
  var tmp=new Float32Array(src.length),p,x,y,s,n=2*r+1,a=src,b=tmp;
  for(p=0;p<3;p++){
    for(y=0;y<h;y++){var o=y*w;s=0;for(x=-r;x<=r;x++)s+=a[o+Math.min(w-1,Math.max(0,x))];for(x=0;x<w;x++){b[o+x]=s/n;s+=a[o+Math.min(w-1,x+r+1)]-a[o+Math.max(0,x-r)];}}
    for(x=0;x<w;x++){s=0;for(y=-r;y<=r;y++)s+=b[Math.min(h-1,Math.max(0,y))*w+x];for(y=0;y<h;y++){a[y*w+x]=s/n;s+=b[Math.min(h-1,y+r+1)*w+x]-b[Math.max(0,y-r)*w+x];}}
  }
  return a;
}
function tex(unit,min,wrap){var t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,min);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t;}
function shades(){
  var k=Math.min(dpr*u,2.6),max=gl.getParameter(gl.MAX_TEXTURE_SIZE);k=Math.min(k,max/HU);
  var cv=drawShade(k);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tA);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);
  var w=273,h=Math.round(HU*.7),d=shrink(cv,w,h),n=w*h,i,a=new Float32Array(n),b=new Float32Array(n);
  for(i=0;i<n;i++){a[i]=Math.min(255,d[i*4]+d[i*4+1]);b[i]=d[i*4+2];}
  var s1=box(a.slice(),w,h,1),s2=box(a.slice(),w,h,3),s3=box(a.slice(),w,h,8),bb=box(b,w,h,2),out=new Uint8Array(n*4);
  for(i=0;i<n;i++){out[i*4]=s1[i];out[i*4+1]=s2[i];out[i*4+2]=s3[i];out[i*4+3]=bb[i];}
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tB);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,out);
}
function weave(){ /* 亚麻：每根纱粗细不匀，偶尔有一截粗节 */
  var S=512,d=new Uint8Array(S*S*4),n=197,x,y,t,A=[],B=[];
  function yarn(q){var out=[],k,c;for(k=0;k<n;k++){var a=new Float32Array(S),b=rnd(k*1.93+q),c1=1+(rnd(k*2.7+q)*4|0),c2=5+(rnd(k*3.9+q)*12|0),p1=rnd(k*5.1+q)*6.283,p2=rnd(k*7.3+q)*6.283,w1=rnd(k*8.7+q),w2=rnd(k*9.9+q);w2=w2>.72?1:.25*w2;
    for(c=0;c<S;c++){var g=c/S*6.2832,h=.5+.5*Math.sin(g*c2+p2);a[c]=.46*b+.26*w1*(.5+.5*Math.sin(g*c1+p1))+.42*w2*h*h*h*h;}out[k]=a;}return out;}
  A=yarn(3.1);B=yarn(17.7);
  for(y=0;y<S;y++){var v=y/S*n,vj=v|0,vf=v-vj,vk=(vj+1)%n;vf=vf*vf*(3-2*vf);for(x=0;x<S;x++){
    var h=x/S*n,hj=h|0,hf=h-hj,hk=(hj+1)%n;hf=hf*hf*(3-2*hf);
    var a=A[hj][y]*(1-hf)+A[hk][y]*hf,b=B[vj][x]*(1-vf)+B[vk][x]*vf;
    t=(y*S+x)*4;d[t]=Math.min(255,(a*.46+b*.62)*255);d[t+1]=Math.min(255,b*255);d[t+2]=a*255;d[t+3]=255;}}
  gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tW);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,S,S,0,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);
}

/* ---------- 着色 ---------- */
var COMMON='precision highp float;uniform sampler2D tA,tB,tW;uniform vec2 uWin;uniform vec4 uAir;uniform vec2 uSun;uniform float uRod,uGlow;'+
'vec3 film(vec3 c){c*=.86;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(.4545));}'+
'uniform vec2 uPx;vec3 lens(vec3 c){vec2 v=gl_FragCoord.xy/uPx-.5;float d=dot(v*vec2(1.05,.92),v*vec2(1.05,.92));return c*(1.-.95*smoothstep(.10,.62,d));}'+
'float grain(vec2 p){return fract(52.9829189*fract(dot(floor(p),vec2(.06711056,.00583715))))-.5;}'+
'vec2 sway(vec2 p){float k=clamp(1.-p.x/uWin.x,0.,1.);return uAir.xy*(.25+k*k*2.4);}';
var VS_C='attribute vec3 aP;attribute vec4 aN;attribute vec2 aU;uniform vec4 uView;varying vec3 vP;varying vec4 vN;varying vec2 vU;void main(){vP=aP;vN=aN;vU=aU;float k=1.+aP.z/1500.;vec2 q=(aP.xy-vec2(195.,360.))*k+vec2(195.,360.);gl_Position=vec4(q.x*uView.x+uView.z-1.,1.-q.y*uView.y,-aP.z/220.,1.);}';
var FS_C=COMMON+'varying vec3 vP;varying vec4 vN;varying vec2 vU;uniform float uPass;uniform vec2 uRest;'+
'float letter(vec2 p,float b){vec2 q=p/uWin;vec4 s=texture2D(tB,q);vec4 t=texture2D(tA,q);float o=min(1.,t.r+t.g);o=mix(o,s.r,clamp(b/1.9,0.,1.));o=mix(o,s.g,clamp((b-1.9)/3.6,0.,1.));return mix(o,s.b,clamp((b-5.5)/8.,0.,1.));}'+
'void main(){vec3 n=normalize(vN.xyz);float nz=max(abs(n.z),.42),slant=1./nz;'+
'vec2 r=vU*uRest;vec4 w=texture2D(tW,r/256.);vec4 w2=texture2D(tW,r.yx/1210.+.37);'+
'float hem=uRest.y-r.y,side=min(r.x,uRest.x-r.x),layers=1.;'+
'layers+=.72*smoothstep(17.6,16.8,hem)+.42*smoothstep(5.8,5.0,side)+.62*smoothstep(9.4,8.8,r.y);'+
'float st=smoothstep(.75,.25,abs(hem-15.6))*step(.38,fract(r.x/3.1))+smoothstep(.7,.2,abs(side-4.1))*step(.38,fract(r.y/3.1));'+
'float od=layers*mix(1.,slant,.92)*(.66+.66*w.r+.20*w2.g)+st*.45;'+
'vec3 T=pow(vec3(.80,.305,.112),vec3(od))*.985+vec3(.010,.005,.004);'+
'if(uPass>.5){gl_FragColor=vec4(pow(T,vec3(.24)),1.);return;}'+
'vec2 L=vec2(.92,-.52);vec2 sp=vP.xy+L*vP.z;float b=abs(vP.z)*.36+(slant-1.)*1.3;'+
'float g=letter(sp,b);vec2 bq=(sp+sway(sp))/uWin;float br=mix(texture2D(tA,bq).b,texture2D(tB,bq).a,.82);'+
'float S=(1.-.97*g)*(1.-.60*br);'+
'vec2 dv=(vP.xy-uSun)/vec2(300.,470.);float d2=dot(dv,dv);'+
'float I=.34+1.02*exp(-d2*1.35)+.8*exp(-d2*10.);'+
'vec3 ld=vec3(.60,-.42,-.68);float lam=mix(1.,abs(dot(n,ld))/.68,.85);'+
'vec3 light=vec3(1.42,1.24,1.00)*S*I*lam*(1.+.18*uGlow)+vec3(.085,.100,.130);'+
'vec3 c=T*light;'+
'vec3 nf=n*sign(n.z);float rim=pow(1.-nz,2.);c+=vec3(.030,.022,.018)*(.35+.65*clamp(nf.x*-.5+nf.y*.3+.6,0.,1.))*w.r+rim*vec3(.030,.012,.006);'+
'c+=vec3(.36,.27,.16)*exp(-d2*7.)*.5;'+
'c=film(lens(c))+grain(gl_FragCoord.xy)*.016;gl_FragColor=vec4(c,1.);}';
var VS_Q='attribute vec2 aQ;uniform vec4 uView;uniform vec4 uBox;varying vec2 vP;void main(){vec2 p=mix(uBox.xy,uBox.zw,aQ);vP=p;gl_Position=vec4(p.x*uView.x+uView.z-1.,1.-p.y*uView.y,.95,1.);}';
var FS_S=COMMON+'varying vec2 vP;'+
'void main(){vec2 p=vP,q=p/uWin;float d=length(p-uSun);'+
'vec3 c=mix(vec3(.23,.39,.58),vec3(.62,.74,.83),smoothstep(-.05,.50,q.y));'+
'c=mix(c,vec3(.84,.80,.74),smoothstep(.45,.95,q.y)*.75);'+
'float hz=.60+.018*sin(q.x*7.+1.)+.012*sin(q.x*17.)+.008*sin(q.x*41.+2.);float far=smoothstep(hz-.035,hz+.05,q.y);c=mix(c,vec3(.36,.43,.49),far*.62);c=mix(c,vec3(.80,.77,.72),smoothstep(.72,.90,q.y)*.85);float core=exp(-d*d/620.),halo=exp(-d/84.);c+=vec3(1.5,1.32,1.02)*core*2.2+vec3(1.05,.88,.62)*halo;'+
'vec2 bq=(p+sway(p))/uWin;float br=mix(texture2D(tA,bq).b,texture2D(tB,bq).a,.86);'+
'c=mix(c,vec3(.075,.070,.075)+vec3(.60,.42,.24)*halo,min(1.,br*1.25)*(.80-.45*core));'+
'vec4 t=texture2D(tA,q);'+
'float bev=texture2D(tA,q+vec2(0.,-2.2)/uWin).g;'+
'float bvx=texture2D(tA,q+vec2(p.x<195.?2.2:-2.2,0.)/uWin).g;c=mix(c,vec3(.040,.043,.044)+vec3(.16,.12,.08)*halo+(1.-min(bev,bvx))*vec3(.30,.29,.27),t.g);'+
'float wrap=1.-smoothstep(.55,1.,texture2D(tB,q).r);c=mix(c,vec3(.010,.017,.015)+vec3(.10,.07,.04)*halo+c*.055*wrap,t.r*(1.-.10*core));'+
'float sy=p.y-(uWin.y-44.);if(sy>0.&&p.x>0.&&p.x<uWin.x){float on=smoothstep(uAir.z+46.,uAir.z-34.,p.x);vec3 l=mix(vec3(.46,.40,.33),vec3(.36,.105,.026),on)*(.55+.45*smoothstep(uWin.x*1.1,uWin.x*.3,abs(p.x-uSun.x)));c=vec3(.036,.034,.032)+l*(exp(-sy/7.)*.62+exp(-sy/30.)*.10);c*=.92+.16*texture2D(tW,vec2(p.x/900.,p.y/70.)).g;}if(p.x<0.||p.x>uWin.x){float e=p.x<0.?-p.x:p.x-uWin.x;float yy=clamp((p.y-uRod)/uWin.y,-.4,1.);'+
'vec3 wall=vec3(.085,.082,.080)*exp(-e/420.)+vec3(.20,.105,.035)*exp(-e/95.)*smoothstep(-.1,.25,yy)+vec3(.09,.10,.11)*exp(-e/70.);'+
'wall*=.94+.12*texture2D(tB,fract(p/713.)).b;'+
'if(e<22.){wall=vec3(.115,.12,.12)*(e<1.6?.35:1.)*(e>20.?.5:1.)+vec3(.12,.075,.035)*exp(-e/16.);}c=wall;}'+
'c=film(lens(c))+grain(gl_FragCoord.xy)*.016;gl_FragColor=vec4(c,1.);}';
var FS_R=COMMON+'varying vec2 vP;uniform float uRing[11];uniform vec4 uScale;'+
'void main(){vec2 p=vP;float px=uScale.x,R=3.5,t=(p.y-uRod)/R,a=smoothstep(R+px,R-px,abs(p.y-uRod))*step(0.,p.x)*step(p.x,uWin.x);'+
'float d=length(p-uSun),halo=exp(-d/110.);'+
'float n=clamp(t,-1.,1.);vec3 c=vec3(.050,.028,.010)+vec3(1.15,.80,.40)*(.22+halo*1.5)*exp(-pow((n+.72)*4.6,2.))+vec3(.34,.13,.025)*exp(-pow((n-.62)*3.4,2.));'+
'float best=0.;vec3 rc=vec3(0.);'+
'for(int i=0;i<11;i++){vec2 e=p-vec2(uRing[i],uRod+3.6);if(abs(e.x)<7.){float yy=e.y/9.2,xx=e.x/3.5;float r=length(vec2(xx,yy));float w=.21;float m=smoothstep(w+px*.30,w-px*.12,abs(r-1.));'+
'float front=e.x<0.4?1.:(1.-a);m*=front;float s=clamp((r-1.)/w,-1.,1.);vec3 q=vec3(.060,.033,.012)+vec3(1.1,.74,.36)*(.25+halo)*exp(-pow((s*sign(e.x)+.25)*2.6,2.))*(.55-.45*yy);if(m>best){best=m;rc=q;}}}'+
'c=mix(c,rc,best);a=max(a,best);gl_FragColor=vec4(film(lens(c)),1.)*a;}';

function shader(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o)||'shader');return o;}
function program(v,f){var p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,v));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('link');
  var o={p:p,u:{},a:{}},i,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(i=0;i<n;i++){var w=gl.getActiveUniform(p,i).name;o.u[w.replace('[0]','')]=gl.getUniformLocation(p,w);}
  n=gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES);for(i=0;i<n;i++){w=gl.getActiveAttrib(p,i).name;o.a[w]=gl.getAttribLocation(p,w);}return o;}
var PB=new Float32Array(N*3),NB=new Float32Array(N*4),SX=new Float32Array(N),SY=new Float32Array(N),SZ=new Float32Array(N),SQ=new Float32Array(N);
function soft(src,out){var i,j,o,a;for(j=0;j<ROWS;j++){o=j*COLS;SQ[o]=src[o];SQ[o+COLS-1]=src[o+COLS-1];for(i=1;i<COLS-1;i++)SQ[o+i]=(src[o+i-1]+2*src[o+i]+src[o+i+1])*.25;}
  for(i=0;i<COLS;i++){out[i]=SQ[i];a=(ROWS-1)*COLS+i;out[a]=SQ[a];for(j=1;j<ROWS-1;j++){a=j*COLS+i;out[a]=(SQ[a-COLS]+2*SQ[a]+SQ[a+COLS])*.25;}}}
function boot(){
  progS=program(VS_Q,FS_S);progC=program(VS_C,FS_C);progR=program(VS_Q,FS_R);
  quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);
  bufP=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bufP);gl.bufferData(gl.ARRAY_BUFFER,PB,gl.DYNAMIC_DRAW);
  bufN=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bufN);gl.bufferData(gl.ARRAY_BUFFER,NB,gl.DYNAMIC_DRAW);
  var U=new Float32Array(N*2),i,j,q=[];for(j=0;j<ROWS;j++)for(i=0;i<COLS;i++){U[(j*COLS+i)*2]=i/(COLS-1);U[(j*COLS+i)*2+1]=j/(ROWS-1);}
  bufU=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bufU);gl.bufferData(gl.ARRAY_BUFFER,U,gl.STATIC_DRAW);
  for(j=0;j<ROWS-1;j++)for(i=0;i<COLS-1;i++){var a=j*COLS+i;if((i+j)&1)q.push(a,a+1,a+COLS,a+1,a+COLS+1,a+COLS);else q.push(a,a+1,a+COLS+1,a,a+COLS+1,a+COLS);}
  bufI=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bufI);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(q),gl.STATIC_DRAW);nIdx=q.length;
  tA=tex(0,gl.LINEAR,gl.CLAMP_TO_EDGE);tB=tex(1,gl.LINEAR,gl.CLAMP_TO_EDGE);tW=tex(2,gl.LINEAR_MIPMAP_LINEAR,gl.REPEAT);
  weave();shades();
}
function common(p){
  gl.useProgram(p.p);var U=p.u,s=2/W*u,t=2/H*u;
  gl.uniform1i(U.tA,0);gl.uniform1i(U.tB,1);if(U.tW)gl.uniform1i(U.tW,2);
  gl.uniform4f(U.uView,s,t,2*ox/W,0);gl.uniform2f(U.uWin,UW,HU);gl.uniform2f(U.uSun,318,rodY*.40);gl.uniform1f(U.uRod,rodY);if(U.uPx)gl.uniform2f(U.uPx,canvas.width,canvas.height);
  if(U.uGlow)gl.uniform1f(U.uGlow,settle);
  var a=calm?0:(done?.45:1);if(U.uAir)gl.uniform4f(U.uAir,(Math.sin(time*.7)+.5*Math.sin(time*1.63))*1.5*a,(Math.sin(time*.9+1.)*.8)*a,(X[GAPS*SEG]+X[N-1])*.5,0);
}
function normals(){
  var i,j,id,l,r,t,b,ax,ay,az,bx,by,bz,nx,ny,nz,m;
  soft(X,SX);soft(Y,SY);soft(Z,SZ);soft(SZ,SZ);
  for(j=0;j<ROWS;j++)for(i=0;i<COLS;i++){
    id=j*COLS+i;l=i?id-1:id;r=i<COLS-1?id+1:id;t=j?id-COLS:id;b=j<ROWS-1?id+COLS:id;
    ax=SX[r]-SX[l];ay=SY[r]-SY[l];az=SZ[r]-SZ[l];bx=SX[b]-SX[t];by=SY[b]-SY[t];bz=SZ[b]-SZ[t];
    nx=ay*bz-az*by;ny=az*bx-ax*bz;nz=ax*by-ay*bx;m=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)+1e-6);
    PB[id*3]=SX[id];PB[id*3+1]=SY[id];PB[id*3+2]=SZ[id];NB[id*4]=nx*m;NB[id*4+1]=ny*m;NB[id*4+2]=nz*m;NB[id*4+3]=0;
  }
}
function attr(loc,buf,n){if(loc===undefined||loc<0)return;gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,0,0);}
function off(p){for(var k in p.a)gl.disableVertexAttribArray(p.a[k]);}
var ringU=new Float32Array(11);
function paint(){
  normals();
  gl.viewport(0,0,canvas.width,canvas.height);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.depthMask(false);common(progS);gl.uniform4f(progS.u.uBox,-ox/u,0,(W-ox)/u,HU);attr(progS.a.aQ,quad,2);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);off(progS);
  gl.depthMask(true);common(progC);gl.uniform2f(progC.u.uRest,CW,(ROWS-1)*RY);
  gl.bindBuffer(gl.ARRAY_BUFFER,bufP);gl.bufferSubData(gl.ARRAY_BUFFER,0,PB);gl.bindBuffer(gl.ARRAY_BUFFER,bufN);gl.bufferSubData(gl.ARRAY_BUFFER,0,NB);
  attr(progC.a.aP,bufP,3);attr(progC.a.aN,bufN,4);attr(progC.a.aU,bufU,2);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bufI);
  gl.uniform1f(progC.u.uPass,0);gl.drawElements(gl.TRIANGLES,nIdx,gl.UNSIGNED_SHORT,0);
  gl.depthMask(false);gl.depthFunc(gl.GREATER);gl.enable(gl.BLEND);gl.blendFunc(gl.ZERO,gl.SRC_COLOR);
  gl.uniform1f(progC.u.uPass,1);gl.drawElements(gl.TRIANGLES,nIdx,gl.UNSIGNED_SHORT,0);off(progC);
  gl.disable(gl.DEPTH_TEST);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);common(progR);
  for(var k=0;k<=GAPS;k++)ringU[k]=X[k*SEG];
  gl.uniform1fv(progR.u.uRing,ringU);gl.uniform4f(progR.u.uScale,1/(dpr*u),0,0,0);gl.uniform4f(progR.u.uBox,-8,rodY-9,UW+8,rodY+17);attr(progR.a.aQ,quad,2);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);off(progR);
}

/* ---------- 手势 ---------- */
function at(e){var r=stage.getBoundingClientRect();return [(e.clientX-r.left-ox)/u,(e.clientY-r.top)/u];}
function pinch(x,y){
  var i,best=1e9,id=-1,d;
  for(i=0;i<N;i++){d=(X[i]-x)*(X[i]-x)+(Y[i]-y)*(Y[i]-y)-Z[i]*1.5;if(d<best){best=d;id=i;}}
  if(best>95*95)return false;
  var c0=id%COLS,r0=(id/COLS)|0;if(r0<2){r0=2;id=r0*COLS+c0;}
  grab=[id];gw=[1];gox=[0];goy=[0];
  for(i=0;i<N;i++){if(i===id)continue;var a=(i%COLS-c0)*RX,b=(((i/COLS)|0)-r0)*RY;d=a*a+b*b;if(d<30*30){grab.push(i);gw.push(Math.exp(-d/260));gox.push((X[i]-X[id])*.62);goy.push((Y[i]-Y[id])*.62);}}
  fx=X[id];fy=Y[id];tx=x;ty=y;return true;
}
function gust(x,y,p){for(var i=0;i<N;i++){var d=Math.exp(-((X[i]-x)*(X[i]-x)+(Y[i]-y)*(Y[i]-y))/9000);PZ[i]-=p*d*((i/COLS)|0)/ROWS;}}
var touched=false,lastX=0,lastY=0,downT=0,moved=0,pid=null;
function release(){if(held){held=false;stage.classList.remove('held');}pid=null;}
function seen(){hint.classList.add('gone');}
stage.addEventListener('pointerdown',function(e){
  if(!e.isPrimary||e.button){release();return;}
  touched=true;push=0;clearTimeout(tidy);
  var p=at(e);pid=e.pointerId;downT=performance.now();moved=0;lastX=p[0];lastY=p[1];
  try{stage.setPointerCapture(pid);}catch(_){}
  if(pinch(p[0],p[1])){held=true;stage.classList.add('held');}else gust(p[0],Math.max(p[1],rodY+120),2.2);
  wake();
});
stage.addEventListener('pointermove',function(e){
  if(e.pointerId!==pid)return;var p=at(e);var m=Math.hypot(p[0]-lastX,p[1]-lastY);moved+=m;lastX=p[0];lastY=p[1];
  if(held){tx=p[0];ty=p[1];if(moved>46)seen();}wake();
});
function up(e){
  if(e.pointerId!==pid)return;
  if(e.type==='pointerup'&&moved<8&&performance.now()-downT<420&&held){tug(1,lastX,lastY);} /* 轻点也算拽一下 */
  release();wake();clearTimeout(tidy);tidy=setTimeout(function(){if(!held&&!done){push=9;wake();}},1300); /* 松手后自己慢慢展平 */
}
var tidy=0;
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);stage.addEventListener('lostpointercapture',up);
stage.addEventListener('touchmove',function(e){if(held&&e.touches.length===1)e.preventDefault();},{passive:false});
stage.addEventListener('contextmenu',function(e){e.preventDefault();});
function tug(dir,x,y){
  if(dir>0){push=Math.min(1.6,push+.42);gust(x,y,calm?0:1.6);}
  else{done=false;settle=0;var c=X0+CW*.10,s;for(var k=0;k<=GAPS;k++){s=k*SEG;X[s]=X[s]+(c-X[s])*.10*(k/GAPS);}gust(x,y,calm?0:2);}
  seen();wake();
}
stage.addEventListener('keydown',function(e){
  var k=e.key;if(k!=='Tab')touched=true;if(k==='ArrowRight'||k==='ArrowUp'||k===' '||k==='Enter'){tug(1,300,rodY+230);}
  else if(k==='ArrowLeft'||k==='ArrowDown'){tug(-1,300,rodY+230);}
  else if(k==='End'){push=9;seen();wake();}
  else if(k==='Home'){done=false;settle=0;hang(span0);wake();}
  else return;e.preventDefault();
});

/* ---------- 循环 ---------- */
var raf=0,last=0,acc=0,slow=0,said=-1,quiet=0;
function frame(t){
  raf=0;if(document.hidden||!gl)return;
  var dt=last?Math.min(50,t-last):16.7;last=t;acc+=dt;var n=0;
  while(acc>=16.6&&n<2){step();acc-=16.667;n++;}if(acc>34)acc=0;
  paint();
  var p=Math.round(flat*100);if(done)p=100;if(Math.abs(p-said)>4||(p===100&&said!==100)){said=p;stage.setAttribute('aria-valuenow',p);stage.setAttribute('aria-valuetext',p===100?'已拉平':'拉平了'+p+'%');}
  slow=slow*.95+(dt>25?1:0)*.05;if(slow>.7&&quality>.6){quality*=.8;slow=0;measure();shades();}
  if(calm&&!held&&push<=0){quiet++;if(quiet>90&&(!done||settle>.98))return;}else quiet=0;
  raf=requestAnimationFrame(frame);
}
function wake(){quiet=0;if(!raf&&!document.hidden){last=0;raf=requestAnimationFrame(frame);}}
document.addEventListener('visibilitychange',function(){if(document.hidden){release();if(raf)cancelAnimationFrame(raf);raf=0;}else wake();});
window.addEventListener('blur',release);window.addEventListener('pageshow',wake);
var rz=0;window.addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){var a=HU,b=W;measure();if(Math.abs(a-HU)>3||b!==W){var s=done?1:Math.max(span0,(X[GAPS*SEG]-X[0])/CW);hang(s);for(var i=0;i<40;i++)step();}shades();wake();},140);});
if(mq.addEventListener)mq.addEventListener('change',function(){calm=mq.matches;wake();});

function start(){
  measure();hang(span0);
  for(var i=0;i<(calm?150:70);i++)step();time=0;
  boot();wake();
  setTimeout(function(){if(!touched&&!done)push=9;wake();},3400); /* 她没碰，帘子也会自己展平，祝福总能读到 */
}
function plain(){@@PLAIN@@}
function init(){
  try{var o={alpha:false,antialias:true,depth:true,powerPreference:'high-performance',preserveDrawingBuffer:false};gl=canvas.getContext('webgl',o)||canvas.getContext('experimental-webgl',o);if(!gl)throw 0;start();}
  catch(e){if(window.console)console.warn(e&&e.message||e);plain();}
}
canvas.addEventListener('webglcontextlost',function(e){e.preventDefault();if(raf)cancelAnimationFrame(raf);raf=0;});
canvas.addEventListener('webglcontextrestored',function(){boot();wake();});
var ready=document.fonts&&document.fonts.load?document.fonts.load('500 27px Pane',HEAD[0]):Promise.resolve();
var once=false;function go(){if(!once){once=true;init();}}
ready.then(go,go);setTimeout(go,900);
})();
