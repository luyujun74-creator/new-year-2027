(function(){
'use strict';
/* 每一幕：对面写的字（逐行）、窗外天亮到几成 */
var late=Date.now()>=Date.UTC(2026,11,31,16); /* 北京时间过了零点，她也到了 */
var SAY=[
  {t:['炫楠姐，',late?'你也到2027了。':'我先到2027了。'],d:0},
  {t:['这边挺好的，','就是周一还在。'],d:.22},
  {t:['心事不用带，','这边没地方放。'],d:.48},
  {t:['慢慢来，',late?'我们都在。':'我们等你。'],d:1}
];
var LAST='新年快乐',HINTS=['在玻璃上随便画点什么','再画一个','再来一个，凑一桌'];
var HZ=@@HZ@@;
var $=function(i){return document.getElementById(i)},win=$('win'),hint=$('hint'),keep=$('keep'),live=$('live');
var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var W=0,H=0,now=0,dawn=0,dawnTo=0,wipe=0,wipeTo=0,act=0,TAU=Math.PI*2;
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function clamp(v,a,b){return v<a?a:v>b?b:v}
function ease(p){p=clamp(p,0,1);return p*p*(3-2*p)}
function pop(p){p=clamp(p,0,1);var q=p-1;return 1+2.4*q*q*q+1.4*q*q}

/* ---------- 写字：按真实笔顺，一笔一笔 ---------- */
function ring(cx,cy,rx,ry,a0,n){var o=[];for(var i=0;i<=n;i++){var a=a0-i/n*TAU*1.03;o.push(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry)}return o}
var GL={
 '2':[[34,82,46,52,80,34,116,42,134,72,124,108,90,150,34,206,82,202,142,204]],
 '0':[ring(88,120,46,88,-1.2,18)],
 '7':[[32,46,80,44,138,42,112,96,88,150,74,208]],
 '，':[[34,196,42,200,40,214,26,230]],
 '。':[ring(40,208,14,14,-1.2,10)]
};
var ADV={'2':168,'0':168,'7':160,'，':150,'。':110};
var texts=[];
function write(lines,size,y,delay){
  var r=rng(lines.join('').length*977+y|0),out=[],t=delay||0,k=size/256,L=lines.map(function(s){var w=0;for(var i=0;i<s.length;i++)w+=(ADV[s[i]]||256)*k*.98;return w});
  var left=Math.round((W-Math.max.apply(0,L))/2);
  lines.forEach(function(s,li){var x=left+(li?size*.12:0),yy=y+li*size*1.32;
    for(var i=0;i<s.length;i++){var c=s[i],g=HZ[c]||GL[c]||[],an=(r()-.5)*.09,dy=(r()-.5)*size*.07,sc=k*(.95+r()*.1);
      g.forEach(function(p){var q=[],len=0;for(var j=0;j<p.length;j+=2){var px=(p[j]-128)*sc,py=(p[j+1]-128)*sc;q.push(x+128*k+px*Math.cos(an)-py*Math.sin(an),yy+128*k+dy+px*Math.sin(an)+py*Math.cos(an));if(j)len+=Math.hypot(q[j]-q[j-2],q[j+1]-q[j-1])}
        var dur=Math.max(.035,len/size*.066);out.push({p:q,t:t,d:dur,len:len});t+=dur+.012});
      x+=(ADV[c]||256)*k*.98;t+=c==='，'||c==='。'?.16:.02}
    t+=.12});
  var o={s:out,at:now,end:t,w:Math.max(4,size*.088),gone:0};texts.push(o);live.textContent=lines.join('');return o;
}
function trace(g,p,part,len){ /* 圆头粗线，中点平滑；part<1 时只画一段 */
  g.beginPath();g.moveTo(p[0],p[1]);
  if(part>=1){if(p.length===2){g.lineTo(p[0]+.1,p[1]);}for(var i=2;i<p.length-2;i+=2)g.quadraticCurveTo(p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2);g.lineTo(p[p.length-2],p[p.length-1])}
  else{var left=len*part;for(i=2;i<p.length;i+=2){var dx=p[i]-p[i-2],dy=p[i+1]-p[i-1],l=Math.hypot(dx,dy)||1e-6;if(left<l){g.lineTo(p[i-2]+dx*left/l,p[i-1]+dy*left/l);break}g.lineTo(p[i],p[i+1]);left-=l}}
  g.stroke();
}

/* ---------- 画的东西会活 ---------- */
var pals=[],cur=[],line=null,lastUp=0,look=null;
function born(strokes,auto){
  var a=1e9,b=1e9,c=-1e9,d=-1e9;strokes.forEach(function(p){for(var i=0;i<p.length;i+=2){a=Math.min(a,p[i]);c=Math.max(c,p[i]);b=Math.min(b,p[i+1]);d=Math.max(d,p[i+1])}});
  var w=c-a,h=d-b,cx=(a+c)/2,m=Math.max(w,h);
  if(m<34){var q=rng(now*999|0);strokes=[ring(cx,(b+d)/2,24+q()*5,22+q()*5,-1.3,14)];w=54;h=50;a=cx-27;b=(b+d)/2-25;d=b+50;m=54}
  var base=d,loc=strokes.map(function(p){return p.map(function(v,i){return i%2?v-base:v-cx})});
  function foot(x){var best=-1e9;loc.forEach(function(p){for(var i=0;i<p.length;i+=2)if(Math.abs(p[i]-x)<Math.max(9,w*.1))best=Math.max(best,p[i+1])});return best<-h*.75?-h*.12:Math.min(0,best)}
  /* 眼睛放在上半部、墨迹的重心附近 */
  var sx=0,n=0;loc.forEach(function(p){for(var i=0;i<p.length;i+=2)if(p[i+1]<-h*.45){sx+=p[i];n++}});
  var er=clamp(m*.115,8,17),ex=clamp(n?sx/n:0,-w*.22,w*.22),lx=clamp(w*.2,7,26);
  var pal={s:loc,x:cx,y:base,w:w,h:h,k:1,ex:ex,ey:-Math.max(h*.64,Math.min(h-er*.6,er*1.6)),er:er,lx:lx,f1:foot(-lx),f2:foot(lx),leg:clamp(m*.2,13,30),at:now,px:0,py:0,blink:now+2+Math.random()*2,hop:-9,walk:0,ph:Math.random()*6,mood:pals.length%3,auto:auto};
  pals.push(pal);return pal;
}
var FLOOR=0;
function seat(){ /* 排队站到窗台上 */
  var n=pals.length,big=finale?1:.8,sz=clamp(W/(n+1),52,96)*big,gap=Math.min(W/(n+.4),sz*1.45);
  pals.forEach(function(p,i){var kk=Math.min(1,sz/Math.max(p.w,p.h*.86,40));p.go={x:W/2+(i-(n-1)/2)*gap,y:FLOOR-p.leg*kk,k:kk}});
}
function drawPal(g,p){
  var age=now-p.at,e=pop((age-.05)/.38),l=pop((age-.55)/.4),hp=now-p.hop,hy=hp<.6?-Math.sin(hp/.6*Math.PI)*26:0,sq=hp>.6&&hp<.8?1-.1*Math.sin((hp-.6)/.2*Math.PI):1;
  var bob=p.walk?Math.abs(Math.sin(p.ph))*-4:Math.sin(now*1.7+p.ph)*.9;
  g.save();g.translate(p.x,p.y+hy+bob);g.rotate(p.walk?Math.sin(p.ph)*.06:0);g.scale(p.k,p.k*sq);
  g.lineWidth=11/Math.sqrt(p.k);g.strokeStyle='#f00';p.s.forEach(function(s){trace(g,s,1)});
  if(l>0){var sw=p.walk?Math.sin(p.ph)*9:0;g.lineWidth=6.5/Math.sqrt(p.k);
    [[-p.lx,p.f1,sw],[p.lx,p.f2,-sw]].forEach(function(q,i){var yb=(p.leg-(p.walk?Math.max(0,(i?-1:1)*Math.cos(p.ph))*7:0))*l;g.beginPath();g.moveTo(q[0],q[1]);g.lineTo(q[0]+q[2]*.6,yb);g.lineTo(q[0]+q[2]*.6+(i?7:-7)*l,yb);g.stroke()})}
  if(e>0){var r=p.er*e,cl=now>p.blink&&now<p.blink+.13;if(now>p.blink+.13)p.blink=now+1.6+Math.random()*3.4;
    [-1,1].forEach(function(s){var x=p.ex+s*p.er*1.12,y=p.ey;
      g.globalCompositeOperation='multiply';g.fillStyle='#0ff';g.beginPath();g.arc(x,y,r*1.34,0,TAU);g.fill();g.globalCompositeOperation='lighter';
      g.lineWidth=3.2/Math.sqrt(p.k);g.beginPath();if(cl){g.moveTo(x-r,y);g.lineTo(x+r,y);g.stroke()}
      else{g.arc(x,y,r,0,TAU);g.stroke();g.fillStyle='#f00';g.beginPath();g.arc(x+p.px*r*.42,y+p.py*r*.42,r*.44,0,TAU);g.fill()}});
    var my=p.ey+p.er*2.25,mw=p.er*(p.mood===1?.55:.95);
    g.globalCompositeOperation='multiply';g.strokeStyle='#0ff';g.lineWidth=11;g.beginPath();g.moveTo(p.ex-mw,my);g.quadraticCurveTo(p.ex,my+p.er*.9,p.ex+mw,my);g.stroke();
    g.globalCompositeOperation='lighter';g.strokeStyle='#f00';g.lineWidth=4/Math.sqrt(p.k);g.beginPath();
    if(p.mood===1)g.arc(p.ex,my+2,p.er*.36*e,0,TAU);else{g.moveTo(p.ex-mw*e,my);g.quadraticCurveTo(p.ex,my+p.er*(hp<1?1.5:.9),p.ex+mw*e,my)}g.stroke()}
  g.restore();
}
function movePals(dt){pals.forEach(function(p){
  if(look){var dx=look[0]-p.x,dy=look[1]-(p.y-p.h*p.k*.6),l=Math.hypot(dx,dy)||1;p.px+=(dx/l-p.px)*.2;p.py+=(dy/l-p.py)*.2}
  else{p.px+=(Math.sin(now*.6+p.at)*.7-p.px)*.05;p.py+=(-.35-p.py)*.05}
  p.walk=0;if(p.go&&now-p.at>1.25){var gx=p.go.x-p.x,gy=p.go.y-p.y,gl=Math.hypot(gx,gy),v=Math.min(gl,(120+gl*1.1)*dt);
    if(gl>1.5){p.x+=gx/gl*v;p.y+=gy/gl*v;p.walk=1;p.ph+=dt*13}p.k+=(p.go.k-p.k)*Math.min(1,dt*2.4)}});}

/* ---------- 水珠与水痕 ---------- */
var beads=[],drips=[];
function wet(){var r=rng(2027),n=Math.round(W*H/3800);beads=[];for(var i=0;i<n;i++){var b=Math.pow(r(),3.2);beads.push([r()*W,r()*H,.8+b*4.6])}}
function drip(x,y){if(!calm&&!finale&&drips.length<7)drips.push({x:x,y:y,y0:y,v:0,r:2.2+Math.random()*1.7,t:now+Math.random()*.8,end:y+60+Math.random()*190,a:1})}
function moveDrips(dt){drips=drips.filter(function(d){if(now<d.t)return true;if(d.y<d.end){d.v+=(24+Math.random()*90-d.v)*.08;d.y+=d.v*dt;d.x+=(Math.random()-.5)*.35}else d.a-=dt*.3;if(finale)d.a-=dt*1.2;return d.a>0})}

/* ---------- 遮罩：红＝指痕，绿＝擦亮，蓝＝水珠高度 ---------- */
var mask=document.createElement('canvas'),m=mask.getContext('2d'),MS=1.5;
function paintMask(){
  m.setTransform(1,0,0,1,0,0);m.globalCompositeOperation='source-over';m.fillStyle='#000';m.fillRect(0,0,mask.width,mask.height);
  m.setTransform(MS,0,0,MS,0,0);m.globalCompositeOperation='lighter';m.lineCap=m.lineJoin='round';
  beads.forEach(function(b){m.fillStyle='rgba(0,0,255,'+(b[2]>2?.9:.5)+')';m.beginPath();m.arc(b[0],b[1],b[2],0,TAU);m.fill()});
  drips.forEach(function(d){if(now<d.t)return;m.lineWidth=d.r*1.3;m.strokeStyle='rgba(255,0,0,'+.62*d.a+')';m.beginPath();m.moveTo(d.x,d.y0);m.lineTo(d.x,d.y);m.stroke();m.fillStyle='rgba(0,0,255,'+d.a+')';m.beginPath();m.ellipse(d.x,d.y,d.r,d.r*1.35,0,0,TAU);m.fill()});
  texts.forEach(function(t){var a=t.gone?1-(now-t.gone)/.9:1;if(a<=0)return;m.strokeStyle='rgba(255,0,0,'+a+')';m.lineWidth=t.w;t.s.forEach(function(s){var p=(now-t.at-s.t)/s.d;if(p>0)trace(m,s.p,p,s.len)})});
  texts=texts.filter(function(t){return!t.gone||now-t.gone<.9});
  pals.forEach(function(p){drawPal(m,p)});
  m.globalCompositeOperation='lighter';m.strokeStyle='#f00';m.lineWidth=11;cur.forEach(function(p){trace(m,p,1)});
}

/* ---------- 玻璃 ---------- */
var view=null,gl=null,g2=null,prog,U={},tex=[],imgs=[],ready=0;
var VS='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
var FS='precision highp float;varying vec2 v;uniform sampler2D N,D,NB,DB,M;uniform vec2 R,I;uniform float d,w,t;'+
'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}'+
'float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}'+
'vec2 cov(vec2 u){float a=R.x/R.y,b=I.x/I.y;vec2 s=a<b?vec2(a/b,1.):vec2(1.,b/a);return (u-.5)*s+.5;}'+
'vec3 sharp(vec2 u){u=cov(u);return mix(texture2D(N,u).rgb,texture2D(D,u).rgb,d);}'+
'vec3 soft(vec2 u){u=cov(u);return mix(texture2D(NB,u).rgb,texture2D(DB,u).rgb,d);}'+
'void main(){vec2 e=1./R;vec3 k=texture2D(M,v).rgb;'+
'float kx=texture2D(M,v+vec2(e.x*1.4,0.)).r-texture2D(M,v-vec2(e.x*1.4,0.)).r,ky=texture2D(M,v+vec2(0.,e.y*1.4)).r-texture2D(M,v-vec2(0.,e.y*1.4)).r;'+
'float bx=texture2D(M,v+vec2(e.x,0.)).b-texture2D(M,v-vec2(e.x,0.)).b,by=texture2D(M,v+vec2(0.,e.y)).b-texture2D(M,v-vec2(0.,e.y)).b;'+
'vec2 px=v*R;float ink=smoothstep(.30,.62,k.r);'+
'float edge=n2(px/54.)*.5+n2(px/19.)*.28+n2(px/6.)*.1;'+
'float open=smoothstep(0.,.34,w*1.75-edge-abs(v.y-.44)*.92-.12);'+
'float g=max(smoothstep(.2,.7,k.g),open);'+
'float clear=mix(g,1.-g,ink);'+
'float mott=n2(px/90.)*.55+n2(px/31.)*.3+h(floor(px*1.5))*.15;'+
'vec3 s=sharp(v+vec2(kx,ky)*.006),b=soft(v);'+
'vec3 tint=mix(vec3(.62,.66,.74),vec3(1.,.93,.86),d);'+
'vec3 fog=b*mix(1.02,.62,d)+tint*mix(.30,.42,d)*(.80+.36*mott);fog+=(h(px+.5)-.5)*.022;'+
'float dark=mix(mix(.46,.36,d),1.,open);'+
'vec3 cl=s*dark*(1.-open*.22*(1.-smoothstep(.05,.46,v.y)));'+
'vec3 frost=mix(fog,vec3(1.,.99,.975),.86*g);'+
'vec3 c=mix(mix(frost,fog,1.-g),cl,clear);'+
'float rim=abs(kx)+abs(ky);c+=rim*(1.-g)*(kx*-.35+ky*-.65>0.?.13:-.05);'+
'float bd=smoothstep(.18,.5,k.b);vec3 ref=soft(vec2(v.x-bx*.10,1.-v.y-by*.10))*1.05+max(0.,-by*.42-bx*.2)+.02;c=mix(c,mix(ref,c,.25),bd*(.8-.5*open));'+
'vec2 q=v-.5;c*=1.-dot(q,q)*.34;gl_FragColor=vec4(c,1.);}';
function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}
function put(i,src){gl.activeTexture(gl.TEXTURE0+i);if(!tex[i]){tex[i]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex[i]);[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(function(w){gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE)});[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(function(w){gl.texParameteri(gl.TEXTURE_2D,w,gl.LINEAR)})}else gl.bindTexture(gl.TEXTURE_2D,tex[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src)}
function blur(im){ /* 反复缩小再放大，处处可用，不靠 filter */
  var a=im,w=im.width,h=im.height,k;for(k=0;k<5;k++){w=Math.max(12,w>>1);h=Math.max(20,h>>1);a=scale(a,w,h)}
  for(k=0;k<3;k++){w*=2;h*=2;a=scale(a,w,h)}return a}
function scale(s,w,h){var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(s,0,0,w,h);return c}
var soft2=[];
function glass(){
  soft2=[blur(imgs[0]),blur(imgs[1])];view=document.createElement('canvas');view.setAttribute('aria-hidden','true');
  try{gl=view.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:false});if(!gl)throw 0;
    prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw 0;gl.useProgram(prog);
    var b=gl.createBuffer(),l=gl.getAttribLocation(prog,'p');gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
    tex=[];put(0,imgs[0]);put(1,imgs[1]);put(2,soft2[0]);put(3,soft2[1]);
    ['N','D','NB','DB','M','R','I','d','w','t'].forEach(function(n,i){U[n]=gl.getUniformLocation(prog,n);if(i<5)gl.uniform1i(U[n],i)});
  }catch(e){gl=null;view=document.createElement('canvas');view.setAttribute('aria-hidden','true');g2=view.getContext('2d')}
  view.addEventListener('webglcontextlost',function(e){e.preventDefault();win.removeChild(view);gl=null;glass();size()});
  win.insertBefore(view,win.firstChild);
}
function cover(g,im,a){var k=Math.max(view.width/im.width,view.height/im.height);g.globalAlpha=a;g.drawImage(im,(view.width-im.width*k)/2,(view.height-im.height*k)/2,im.width*k,im.height*k);g.globalAlpha=1}
var ink2=null;
function render(){
  paintMask();
  if(gl){gl.viewport(0,0,view.width,view.height);put(4,mask);gl.uniform2f(U.R,W,H);gl.uniform2f(U.I,imgs[0].width,imgs[0].height);gl.uniform1f(U.d,dawn);gl.uniform1f(U.w,wipe);gl.uniform1f(U.t,now);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);return}
  /* 没有 WebGL：同样的窗，只是少了水珠折光 */
  var w=view.width,h=view.height,o=ease(wipe);cover(g2,soft2[0],1);cover(g2,soft2[1],dawn);g2.fillStyle='rgba('+(158+90*dawn|0)+','+(170+62*dawn|0)+','+(190+28*dawn|0)+','+(.36+.10*dawn)+')';g2.fillRect(0,0,w,h);
  if(o){g2.save();cover(g2,imgs[0],o*(1-dawn));cover(g2,imgs[1],o*dawn);g2.restore()}
  if(!ink2)ink2=document.createElement('canvas');if(ink2.width!==mask.width||ink2.height!==mask.height){ink2.width=mask.width;ink2.height=mask.height}
  var x=ink2.getContext('2d'),id=m.getImageData(0,0,mask.width,mask.height),D=id.data,L=o>.5?255:22,i;for(i=0;i<D.length;i+=4){D[i+3]=D[i]>95?235:0;D[i]=L;D[i+1]=L;D[i+2]=o>.5?250:38}x.putImageData(id,0,0);g2.drawImage(ink2,0,0,w,h);
}

/* ---------- 一幕一幕 ---------- */
var finale=false,busy=true,timer=0,phase=0,since=0,note=null;
function tell(s){hint.textContent=s;hint.classList.remove('off')}
function topY(){return Math.max(H*.115,38)}
function size0(){return Math.min(W*.128,H*.083,66)}
function scene(i){act=i;var s=SAY[i];dawnTo=s.d;texts.forEach(function(t){if(!t.gone)t.gone=now});note=write(s.t,size0(),topY(),i?.7:.35);busy=false;since=now+note.end;phase=1}
var turn=false;
function next(){ /* 她一画完就活过来；等上一句写完、读完，对面再接话 */
  busy=false;hint.classList.add('off');if(pals.length>=7)pals.shift();var p=born(cur,false);cur=[];p.hop=now+.95;seat();if(!finale)turn=true}
function end(){finale=true;act=3;texts.forEach(function(t){if(!t.gone)t.gone=now});seat();dawnTo=1;wipeTo=1;
  note=write(SAY[3].t.concat([LAST]),size0(),topY(),1.9);phase=2;since=now+note.end;busy=false;
  pals.forEach(function(p,i){p.party=now+3.2+i*.28})}
function doodle(){ /* 她还没动手，对面先画一个打样 */
  var i=pals.length%3,cx=W*(.5+(i-1)*.12),cy=H*.60,r=Math.min(W*.13,52),p;
  if(i===0)p=[ring(cx,cy,r,r*.86,-1.3,22)];
  else if(i===1){p=[];for(var a=0;a<=30;a++){var q=-1.57+a/30*TAU,k=r*(a%6<3?1.12:.78);p.push(cx+Math.cos(q)*k,cy+Math.sin(q)*k)}p=[p]}
  else{p=[[cx-r,cy+r*.8,cx-r*.95,cy-r*.2,cx-r*.8,cy-r,cx-r*.3,cy-r*.5,cx+r*.3,cy-r*.5,cx+r*.8,cy-r,cx+r*.95,cy-r*.2,cx+r,cy+r*.8,cx,cy+r*.92,cx-r,cy+r*.8]]}
  busy=true;var L=p[0],n=0,full=L.slice();cur=[[full[0],full[1]]];
  var step=full.length/2,at=now;demo={p:full,at:at,d:.9,n:step}}
var demo=null;
function story(){
  if(demo){var k=Math.floor((now-demo.at)/demo.d*demo.n);cur=[demo.p.slice(0,clamp(k,1,demo.n)*2)];if(k>=demo.n+6){demo=null;next()}return}
  if(phase===1&&!busy){
    if(turn&&now>since+.9&&!line&&!cur.length&&now>pals[pals.length-1].at+.5){turn=false;if(act===2)end();else scene(act+1);return}
    if(!turn&&now>since-.4&&hint.classList.contains('off')&&!cur.length)tell(HINTS[act]);
    if(cur.length&&!line&&now-lastUp>1.05)next();
    else if(!turn&&!cur.length&&!line&&now-since>(act?3:4))doodle();
  }
  if(phase===2){if(now>since+.5&&keep.classList.contains('off')){hint.classList.add('off');keep.classList.remove('off')}
    if(cur.length&&!line&&now-lastUp>1.05)next();
    pals.forEach(function(p){if(p.party&&now>p.party){p.hop=now;p.party=now+2.6+Math.random()*3.5}})}
}

/* ---------- 手指 ---------- */
var pid=null,downAt=0;
function at(e){var r=win.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
function hit(p){for(var i=pals.length-1;i>=0;i--){var q=pals[i];if(Math.abs(p[0]-q.x)<Math.max(26,q.w*q.k*.55)&&p[1]<q.y+q.leg*q.k+8&&p[1]>q.y-q.h*q.k-10)return q}return null}
win.addEventListener('pointerdown',function(e){if(!e.isPrimary||e.button||!ready)return;var p=at(e);look=p;
  if(demo){demo=null;cur=[];busy=false}
  var q=!cur.length&&hit(p);if(q){q.hop=now;q.mood=(q.mood+1)%3;q.blink=now;return}
  if(phase===0)return;pid=e.pointerId;line=[p[0],p[1]];cur.push(line);try{win.setPointerCapture(pid)}catch(_){}});
win.addEventListener('pointermove',function(e){if(!e.isPrimary)return;var p=at(e);if(e.pointerType==='mouse'||pid!==null)look=p;if(e.pointerId!==pid||!line)return;
  var ev=e.getCoalescedEvents?e.getCoalescedEvents():[];if(!ev.length)ev=[e];ev.forEach(function(v){var q=at(v),n=line.length;if(Math.hypot(q[0]-line[n-2],q[1]-line[n-1])>3)line.push(q[0],q[1])});if(Math.random()<.035)drip(p[0],p[1])});
function up(e){if(e.pointerId!==pid)return;pid=null;if(line&&line.length>8)drip(line[line.length-2],line[line.length-1]);line=null;lastUp=now;setTimeout(function(){if(pid===null)look=null},900)}
win.addEventListener('pointerup',up);win.addEventListener('pointercancel',up);
win.addEventListener('contextmenu',function(e){e.preventDefault()});
win.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&!demo&&!busy&&phase===1&&!cur.length){e.preventDefault();doodle()}});
keep.onclick=function(){render();var u=view.toDataURL('image/jpeg',.92);$('pic').src=u;var d=$('shot');if(d.showModal)d.showModal();else d.setAttribute('open','')};

/* ---------- 循环 ---------- */
var raf=0,last=0,slow=0,Q=1;
function size(){var w=win.clientWidth,h=win.clientHeight;if(!w||!h)return;var ox=W,oy=H;W=w;H=h;FLOOR=H-78;
  var r=Math.min(window.devicePixelRatio||1,2)*Q;view.width=W*r;view.height=H*r;MS=Math.min(1.5,1400/Math.max(W,H));mask.width=W*MS;mask.height=H*MS;wet();
  if(ox&&(ox!==W||oy!==H)){pals.forEach(function(p){p.x*=W/ox;p.y*=H/oy});if(note&&texts.length){texts=[];note=write(finale?SAY[3].t.concat([LAST]):SAY[act].t,size0(),topY(),0)}if(pals.length)seat()}}
function frame(t){raf=0;if(document.hidden)return;var dt=last?Math.min(.05,(t-last)/1000):.016;last=t;now+=dt;
  dawn+=clamp(dawnTo-dawn,-dt*.3,dt*.3);wipe+=clamp(wipeTo-wipe,0,dt*.36);
  story();movePals(dt);moveDrips(dt);render();
  slow=slow*.95+(dt>.027?.05:0);if(slow>.75&&Q>.55){Q*=.78;slow=0;size()}
  raf=requestAnimationFrame(frame)}
function wake(){if(!raf&&ready&&!document.hidden){last=0;raf=requestAnimationFrame(frame)}}
document.addEventListener('visibilitychange',wake);window.addEventListener('pageshow',wake);window.addEventListener('resize',function(){if(ready)size()});
var left=2;['night.jpg','dawn.jpg'].forEach(function(u,i){var im=new Image();im.onload=function(){imgs[i]=im;if(!--left){glass();ready=1;size();scene(0);wake()}};im.src=u});
window.__w={s:function(){return{act:act,phase:phase,pals:pals.length,finale:finale,wipe:wipe,dawn:dawn,gl:!!gl,since:since-now}}};
})();
