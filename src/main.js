(function(){
'use strict';
var HELLO='炫楠姐，新年好',LINES=[[.10,'这段时间，多谢您关照'],[.55,'您歇会儿，剩下的灯我来点']],WISH=['祝您新的一年','平安顺心，好事常来'];
var BULBS=@@BULBS@@;
var $=function(i){return document.getElementById(i)},box=$('scene'),say=$('say'),wish=$('wish'),hint=$('hint'),keep=$('keep'),again=$('again');
var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,TAU=6.28318;
var W=0,H=0,K=1,X0=0,Y0=0,kind='',now=0,dawn=0,phase=0,lit=0,ready=false;
function clamp(v,a,b){return v<a?a:v>b?b:v}function ease(p){p=clamp(p,0,1);return p*p*(3-2*p)}
var bs=BULBS.map(function(b,i){return{x:b[0],y:b[1],s:.8+((i*37)%11)/22,ph:(i*2.4)%6.28,on:-1,v:0}});
function sx(b){return X0+b.x*K}function sy(b){return Y0+(8.25-b.y)*K}

/* ---------- 画面 ---------- */
var view=document.createElement('canvas'),top2=document.createElement('canvas'),g=top2.getContext('2d'),field=document.createElement('canvas'),f=field.getContext('2d'),gl=null,c2=null,U={},tex=[],img=[],tmp=null;
[view,top2].forEach(function(c){c.setAttribute('aria-hidden','true');box.appendChild(c)});
var VS='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
var FS='precision highp float;varying vec2 v;uniform sampler2D N,D,A,L;uniform vec2 R;uniform vec4 M;uniform float d,t,sw;uniform vec4 F;uniform vec2 C;'+
'void main(){vec2 s=v*R;vec2 u=(s-M.xy)/M.zw;'+
'vec2 c=(u-vec2(.5,.385))/C;float crown=1.-smoothstep(.72,1.12,length(c));'+
'float w=sin(t*1.1+u.x*C.y*22.+u.y*9.)+.6*sin(t*1.9-u.x*C.y*31.+u.y*17.);'+
'vec2 off=vec2(w*.9,w*.35)*sw*crown;vec2 q=s-F.xy;off+=F.zw*exp(-dot(q,q)/5200.)*crown*(.75+.25*sin(s.x*.21+t*21.)*cos(s.y*.17-t*17.));'+
'vec2 k=(s-off-M.xy)/M.zw;k=clamp(vec2(k.x,abs(k.y)),vec2(0.,.001),vec2(1.,.999));'+
'vec3 n=texture2D(N,k).rgb,y=texture2D(D,k).rgb,a=texture2D(A,k).rgb;vec3 l=texture2D(L,v).rgb;'+
'vec3 b=mix(n,y,d);a=a*a*1.5;vec3 o=b+a*l*vec3(2.55,1.36,.52)*.90*(1.-.86*d);o+=l*l*vec3(.13,.075,.03)*(1.-d);'+
'gl_FragColor=vec4(o,1.);}';
function sh(ty,s){var o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o}
function put(i,src){gl.activeTexture(gl.TEXTURE0+i);if(!tex[i]){tex[i]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex[i]);[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(function(p){gl.texParameteri(gl.TEXTURE_2D,p[0],p[1])})}else gl.bindTexture(gl.TEXTURE_2D,tex[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src)}
function boot(){tex=[];
  try{gl=view.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:false});if(!gl)throw 0;var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw 0;gl.useProgram(p);
    var b=gl.createBuffer(),l=gl.getAttribLocation(p,'p');gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
    ['N','D','A','L','R','M','d','t','sw','F','C'].forEach(function(n,i){U[n]=gl.getUniformLocation(p,n);if(i<4)gl.uniform1i(U[n],i)})}
  catch(e){gl=null;var c=document.createElement('canvas');c.setAttribute('aria-hidden','true');box.replaceChild(c,view);view=c;c2=c.getContext('2d')}}
view.addEventListener('webglcontextlost',function(e){e.preventDefault();ready=false});
view.addEventListener('webglcontextrestored',function(){boot();img.forEach(function(m,i){put(i,m)});ready=true;wake()});
function glow(r,stops){var c=document.createElement('canvas');c.width=c.height=r*2;var x=c.getContext('2d'),q=x.createRadialGradient(r,r,0,r,r,r);stops.forEach(function(s){q.addColorStop(s[0],s[1])});x.fillStyle=q;x.fillRect(0,0,r*2,r*2);return c}
var SOFT=glow(64,[[0,'rgba(255,255,255,.62)'],[.22,'rgba(255,255,255,.36)'],[.55,'rgba(255,255,255,.10)'],[1,'rgba(255,255,255,0)']]);
var HALO=glow(64,[[0,'rgba(255,246,220,1)'],[.07,'rgba(255,232,180,.95)'],[.13,'rgba(255,196,110,.42)'],[.34,'rgba(255,170,80,.13)'],[1,'rgba(255,150,60,0)']]);
var DUST=glow(24,[[0,'rgba(255,250,232,1)'],[.22,'rgba(255,226,166,.75)'],[.5,'rgba(255,196,112,.2)'],[1,'rgba(255,170,80,0)']]);

var BEAD=glow(32,[[0,'rgba(255,255,250,1)'],[.17,'rgba(255,250,234,1)'],[.24,'rgba(255,232,186,.62)'],[.5,'rgba(255,214,150,.20)'],[1,'rgba(255,200,130,0)']]);

/* ---------- 手拨树叶、光尘 ---------- */
var fx=0,fy=0,vx=0,vy=0,ox=0,oy=0,dust=[],num=[],rise=0;
function puff(x,y,n){if(calm)return;for(var i=0;i<n&&dust.length<130;i++)dust.push({x:x+(Math.random()-.5)*16,y:y+(Math.random()-.5)*16,vx:(Math.random()-.5)*26,vy:-8-Math.random()*26,r:1.6+Math.random()*3.4,t:0,d:.7+Math.random()*1.1})}
function digits(){ /* 2027：沿笔画挂一串小灯 */
  var w=Math.min(W*.54,H*.31,380),u=w/3.62,h=u*1.42,top=Math.max((Y0+2.7*K)*.55-h/2,24),x0=(W-w)/2,gap=Math.max(4.4,u*.078),o=[];
  function path(p){var L=0,i,pts=[p[0]];for(i=1;i<p.length;i++){var a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])*u;L+=l}var n=Math.max(2,Math.round(L/gap)),st=L/n,d=st,acc=0;for(i=1;i<p.length;i++){a=p[i-1];b=p[i];l=Math.hypot(b[0]-a[0],b[1]-a[1])*u;while(d<=acc+l+.001){var k=(d-acc)/l;pts.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]);d+=st}acc+=l}return pts}
  function bz(a,b,c,d){var q=[];for(var i=0;i<=26;i++){var k=i/26,m=1-k;q.push([m*m*m*a[0]+3*m*m*k*b[0]+3*m*k*k*c[0]+k*k*k*d[0],m*m*m*a[1]+3*m*m*k*b[1]+3*m*k*k*c[1]+k*k*k*d[1]])}return q}
  var two=[bz([.05,.36],[.07,-.10],[.72,-.13],[.72,.36]).concat(bz([.72,.36],[.72,.74],[.16,1.02],[.03,1.42]),[[.80,1.42]])],zero=[[]],seven=[[[.02,0],[.78,0]].concat(bz([.78,0],[.52,.42],[.36,.92],[.32,1.42]))];
  for(var i=0;i<=60;i++){var a=-1.5708+i/60*TAU;zero[0].push([.40+Math.cos(a)*.38,.71+Math.sin(a)*.71])}
  [two,zero,two,seven].forEach(function(d,k){d.forEach(function(p){path(p).forEach(function(q){o.push([x0+(k*.94+q[0])*u,top+q[1]*u])})})});
  num=o.map(function(p,i){var b=bs[(i*29)%bs.length];return{x:p[0],y:p[1],b:b,dl:((i*47)%100)/100*.38,cx:(((i*83)%100)/100-.5)*W*.5,r:gap*(.80+((i*13)%7)/28),ph:(i*1.7)%6.28}})}

/* ---------- 声音：每亮一盏，走一个《友谊地久天长》的音 ---------- */
var ac=null,sound=true,step=0,lastNote=-9,osc=[];
var SONG=[[0,1],[5,1.5],[5,.5],[5,1],[9,1],[7,1.5],[5,.5],[7,1],[9,1],[5,1.5],[5,.5],[9,1],[12,1],[14,3],[14,1],[12,1.5],[9,.5],[9,1],[5,1],[7,1.5],[5,.5],[7,1],[9,1],[5,1.5],[2,.5],[2,1],[0,1],[5,3]];
var ua=navigator.userAgent,wechat=(/MicroMessenger/i.test(ua)||!!window.WeixinJSBridge)&&!/Windows NT|WindowsWechat|MacWechat|WechatPC/i.test(ua);
var clips=[],pending=null,serial=0;
function clip(name){
  for(var i=0;i<clips.length;i++){
    var c=clips[i];
    if(c.name===name&&(c.player.paused||c.player.ended))return c.player;
  }
  var a=new Audio();
  a.preload='auto';a.setAttribute('playsinline','');a.setAttribute('webkit-playsinline','');
  a.src='audio/'+name+'.mp3';
  clips.push({name:name,player:a});
  return a;
}
function retry(){
  if(!pending||!sound||document.hidden)return;
  var play=pending;pending=null;play();
}
function audio(){
  if(!sound||(wechat&&document.hidden))return;
  try{
    if(!ac||ac.state==='closed'){
      ac=new(window.AudioContext||window.webkitAudioContext)();
      if(wechat)ac.onstatechange=function(){if(ac.state==='running')retry()};
    }
    if(ac.state!=='running'){
      var p=ac.resume();
      if(p)p.then(wechat?retry:null,function(){});
    }
  }catch(_){}
  if(wechat)retry();
}
// Use media playback in mobile WeChat even if Web Audio reports "running".
function output(name,synth){
  if(!wechat){synth();return}
  var id=++serial,a,timer,done=false;
  pending=null;
  function fallback(){
    if(done)return;
    done=true;clearTimeout(timer);
    if(a&&a._request===id)a.pause();
    if(id!==serial||!sound)return;
    if(ac&&ac.state==='running')synth();
    else pending=function(){output(name,synth)};
  }
  try{
    a=clip(name);a._request=id;
    if(a.error){fallback();return}
    if(a.currentTime)a.currentTime=0;
    var p=a.play();
    if(p&&p.then){
      timer=setTimeout(function(){if(!a.currentTime)fallback()},name==='finale'?1200:300);
      p.then(function(){done=true;clearTimeout(timer)},fallback);
    }
  }catch(_){fallback()}
}
function bridgeReady(){
  audio();
  var bridge=window.WeixinJSBridge;
  if(bridge&&bridge.invoke&&(!ac||ac.state!=='running')){
    try{bridge.invoke('getNetworkType',{},audio)}catch(_){}
  }
}
if(wechat){
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(_){}
  try{SONG.forEach(function(n){clip('bell-'+n[0])});clip('finale')}catch(_){}
  document.addEventListener('WeixinJSBridgeReady',bridgeReady);
  document.addEventListener('visibilitychange',audio);
  window.addEventListener('pageshow',audio);
  ['touchstart','touchend','click'].forEach(function(type){
    document.addEventListener(type,function(e){
      if(!$('sound').contains(e.target)&&(pending||!ac||ac.state!=='running'))audio();
    },{capture:true,passive:true});
  });
  bridgeReady();
}
function note(n,at,len,v){[[1,v],[2,v*.22],[3.01,v*.05]].forEach(function(h){var o=ac.createOscillator(),a=ac.createGain();o.frequency.value=392*Math.pow(2,n/12)*h[0];a.gain.setValueAtTime(0,at);a.gain.linearRampToValueAtTime(h[1],at+.014);a.gain.exponentialRampToValueAtTime(.0001,at+len);o.connect(a);a.connect(ac.destination);o.start(at);o.stop(at+len+.05);osc.push(o);o.onended=function(){osc.splice(osc.indexOf(o),1)}})}
function ding(){
  if(!sound||now-lastNote<.15||(!wechat&&(!ac||ac.state!=='running')))return;
  lastNote=now;
  var n=SONG[step++%SONG.length][0];
  output('bell-'+n,function(){note(n,ac.currentTime+.005,2.1,.085)});
}
function song(){
  if(!sound||(!wechat&&(!ac||ac.state!=='running')))return;
  output('finale',function(){
    var t=ac.currentTime+.5,b=.6,at=0;SONG.forEach(function(n){note(n[0],t+at*b,1.6+n[1]*.5,.095);if(at%4===1)note(n[0]-12,t+at*b,2.6,.05);at+=n[1]})
  });
}
$('sound').onclick=function(){
  sound=!sound;this.setAttribute('aria-pressed',sound);
  if(sound){audio();if(wechat&&phase>=2)song();return}
  serial++;pending=null;
  clips.forEach(function(c){c.player.pause()});
  osc.slice().forEach(function(o){try{o.stop()}catch(e){}});
};

/* ---------- 点灯与剧情 ---------- */
var line=-1,touched=false,start=0,autoAt=0,q=[],full=0,sayAt=0,textT=0;
function tell(el,s){clearTimeout(el._t);if(!s){el.classList.add('off');return}var on=!el.classList.contains('off');el.classList.add('off');el._t=setTimeout(function(){el.textContent='';(Array.isArray(s)?s:[s]).forEach(function(x,i){if(i)el.appendChild(document.createElement('br'));el.appendChild(document.createTextNode(x))});el.classList.remove('off')},on?650:30)}
function light(b){if(b.on>=0)return;b.on=now;lit++;puff(sx(b),sy(b),4);ding();var p=lit/bs.length;
  if(line+1<LINES.length&&p>=LINES[line+1][0]&&now-sayAt>(line<0?1.2:2.4)){line++;tell(say,LINES[line][1]);sayAt=now;hint.classList.add('off');if(line===1)autoAt=now+1.1}}
function brush(x0,y0,x1,y1,r){var dx=x1-x0,dy=y1-y0,l=dx*dx+dy*dy||1;bs.forEach(function(b){if(b.on>=0)return;var x=sx(b),y=sy(b),t=clamp(((x-x0)*dx+(y-y0)*dy)/l,0,1);if(Math.hypot(x-x0-dx*t,y-y0-dy*t)<r)light(b)})}
function spread(x,y){bs.filter(function(b){return b.on<0&&b.q==null}).map(function(b){return[Math.hypot(sx(b)-x,sy(b)-y),b]}).sort(function(a,b){return a[0]-b[0]}).slice(0,5).forEach(function(o,i){if(o[0]<K*1.5)q.push([now+.05+i*.10,o[1]])})}
function story(){
  for(var i=q.length-1;i>=0;i--)if(now>=q[i][0]){light(q[i][1]);q.splice(i,1)}
  if(phase===1){
    if(!touched&&now-start>5&&!autoAt)autoAt=now;
    if(autoAt&&now>autoAt){var best=null,bd=1e9,a=0;bs.forEach(function(b){if(b.on<0){var d=Math.abs(b.x+2.5)*.55+(b.y-2)*.8+Math.sin(b.ph)*.5;if(d<bd){bd=d;best=b}}});if(best){light(best);autoAt=now+(line>=1?.10:.17)}else autoAt=0}
    /* 灯点得很快时，也保证每句话都露面 */
    if(line+1<LINES.length&&lit/bs.length>=LINES[line+1][0]&&now-sayAt>2.4){line++;tell(say,LINES[line][1]);sayAt=now;hint.classList.add('off');if(line===1)autoAt=now+1.1}
    if(lit===bs.length&&line===LINES.length-1&&now-sayAt>3){phase=2;full=now;tell(say,'');digits();song()}
  }
  if(phase===2){dawn=ease((now-full-.6)/6.2);rise=(now-full)/5.2;if(now-full>5&&wish.classList.contains('off')&&!wish._d){wish._d=1;tell(wish,WISH)}if(now-full>7.4){phase=3;keep.classList.remove('off');again.classList.remove('off')}}
}
again.onclick=function(){bs.forEach(function(b){b.on=-1;b.v=0});q=[];lit=0;line=-1;dawn=0;rise=0;num=[];step=0;touched=false;autoAt=0;wish._d=0;tell(wish,'');keep.classList.add('off');again.classList.add('off');begin();box.focus({preventScroll:true})};
function begin(){phase=1;start=now;sayAt=now;tell(say,HELLO);clearTimeout(textT);textT=setTimeout(function(){if(line<0)hint.classList.remove('off')},900)}

/* ---------- 手 ---------- */
var pid=null,px=0,py=0,downT=0,far=0;
box.addEventListener('pointerdown',function(e){if(!e.isPrimary||e.button)return;pid=e.pointerId;px=e.clientX;py=e.clientY;far=0;fx=px;fy=py;audio();if(phase===1){touched=true;if(line<1)autoAt=0;brush(px,py,px,py,34)}puff(px,py,5);try{box.setPointerCapture(pid)}catch(_){}});
box.addEventListener('pointermove',function(e){if(e.pointerId!==pid)return;var x=e.clientX,y=e.clientY,dx=x-px,dy=y-py;far+=Math.abs(dx)+Math.abs(dy);if(phase===1)brush(px,py,x,y,30);fx=x;fy=y;vx+=dx*1.5;vy+=dy*1.5;if(Math.random()<.55)puff(x,y,1);px=x;py=y});
function up(e){if(e.pointerId!==pid)return;pid=null;if(far<10){vy+=26;if(phase===1)spread(px,py)}audio();if(phase===1&&line<1){touched=true;start=now;}}
box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);box.addEventListener('contextmenu',function(e){e.preventDefault()});
box.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&phase===1){e.preventDefault();touched=true;audio();var b=bs.filter(function(b){return b.on<0})[0];if(b)spread(sx(b),sy(b))}});

/* ---------- 循环 ---------- */
function paint(dt){
  var fw=field.width,fh=field.height,a=fw/W;f.globalCompositeOperation='source-over';f.fillStyle='#000';f.fillRect(0,0,fw,fh);f.globalCompositeOperation='lighter';
  bs.forEach(function(b){if(b.on<0)return;var p=clamp((now-b.on)/.75,0,1);b.v=p*(1+(1-p)*.9*Math.sin(p*3.14))*(calm?1:1+.07*Math.sin(now*1.7+b.ph));var r=K*.86*b.s*a;f.globalAlpha=Math.min(1,.80*b.v);f.drawImage(SOFT,sx(b)*a-r,sy(b)*a-r,r*2,r*2)});
  var s=lit/bs.length,gx=W/2*a,gy=(Y0+8.38*K)*a;f.globalAlpha=.55*s;f.drawImage(SOFT,gx-K*2.9*a,gy-K*.62*a,K*5.8*a,K*1.24*a);f.globalAlpha=1;
  var iw=(kind==='m'?6.35:18.06)*K,ih=11.29*K,ix=W/2-iw/2,cx=2.95/(kind==='m'?6.35:18.06);
  if(gl){gl.viewport(0,0,view.width,view.height);put(3,field);gl.uniform2f(U.R,W,H);gl.uniform4f(U.M,ix,Y0,iw,ih);gl.uniform1f(U.d,dawn);gl.uniform1f(U.t,now%600);gl.uniform1f(U.sw,calm?0:1);gl.uniform4f(U.F,fx,fy,calm?0:ox,calm?0:oy);gl.uniform2f(U.C,cx,.165);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  else{var k=view.width/W,im=function(x,m){x.drawImage(m,ix*k,Y0*k,iw*k,ih*k)};c2.globalAlpha=1;c2.globalCompositeOperation='source-over';c2.fillStyle=dawn>.5?'#567692':'#080f22';c2.fillRect(0,0,view.width,view.height);im(c2,img[0]);if(dawn){c2.globalAlpha=dawn;im(c2,img[1]);c2.globalAlpha=1}
    tmp=tmp||document.createElement('canvas');if(tmp.width!==view.width||tmp.height!==view.height){tmp.width=view.width;tmp.height=view.height}var x=tmp.getContext('2d');x.globalCompositeOperation='source-over';x.drawImage(field,0,0,tmp.width,tmp.height);x.globalCompositeOperation='multiply';x.fillStyle='#ffb45c';x.fillRect(0,0,tmp.width,tmp.height);im(x,img[2]);c2.globalCompositeOperation='lighter';c2.globalAlpha=.85-.72*dawn;c2.drawImage(tmp,0,0);c2.drawImage(tmp,0,0);c2.globalAlpha=1}
  /* 灯泡、光尘、2027 */
  g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,W,H);
  bs.forEach(function(b){var x=sx(b),y=sy(b);if(b.on<0){g.globalAlpha=.55;g.fillStyle='#9fb4d6';g.beginPath();g.arc(x,y,1.5,0,TAU);g.fill();return}
    var r=K*.50*b.s*(.55+.45*b.v);g.globalCompositeOperation='lighter';g.globalAlpha=clamp(b.v,0,1)*(1-.72*dawn);g.drawImage(HALO,x-r,y-r,r*2,r*2);g.globalCompositeOperation='source-over'});
  g.globalCompositeOperation=dawn>.4?'source-over':'lighter';
  dust=dust.filter(function(p){p.t+=dt;if(p.t>p.d)return false;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx+=Math.sin(now*3+p.y*.05)*dt*30;var o=p.t/p.d;g.globalAlpha=Math.sin(Math.min(1,o*4)*1.57)*(1-o);g.drawImage(DUST,p.x-p.r*2.4,p.y-p.r*2.4,p.r*4.8,p.r*4.8);return true});
  if(num.length){num.forEach(function(p){var u=calm?1:ease((rise-p.dl)/.62);if(u<=0)return;var x0=sx(p.b),y0=sy(p.b),x=x0+(p.x-x0)*u+Math.sin(u*3.1416)*p.cx,y=y0+(p.y-y0)*u,r=p.r*(calm?1:1+.10*Math.sin(now*2+p.ph));g.globalAlpha=Math.min(1,u*6)*(.9+.1*Math.sin(now*2.3+p.ph*3));g.drawImage(BEAD,x-r*2.2,y-r*2.2,r*4.4,r*4.4)})}
  g.globalAlpha=1;g.globalCompositeOperation='source-over';
}
var raf=0,last=0,DPR=1,Q=1,slow=0;
function tick(t){raf=0;if(document.hidden||!ready)return;var dt=last?Math.min(.05,(t-last)/1000):.016;last=t;now+=dt;
  vx+=(-ox*95-vx*7.5)*dt;vy+=(-oy*95-vy*7.5)*dt;ox=clamp(ox+vx*dt*1.9,-9,9);oy=clamp(oy+vy*dt*1.9,-9,9);
  story();paint(dt);slow=slow*.95+(dt>.027?.05:0);if(slow>.75&&Q>.55){Q*=.8;slow=0;size(true)}raf=requestAnimationFrame(tick)}
function wake(){if(!raf&&ready&&!document.hidden){last=0;raf=requestAnimationFrame(tick)}}
function size(keepSet){var w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;W=w;H=h;var want=W/H<.66?'m':'w';
  if(want==='m')K=clamp(H/11.29,W/6.35,W/5.6);else K=Math.max(H/11.29,W/18.06);
  X0=W/2;Y0=want==='m'?H-11.29*K:Math.min(0,(H-11.29*K)*.5);
  DPR=Math.min(window.devicePixelRatio||1,2);var d=Math.min(window.devicePixelRatio||1,2.5)*Q;view.width=W*d;view.height=H*d;top2.width=W*DPR;top2.height=H*DPR;field.width=Math.round(W/3);field.height=Math.round(H/3);if(num.length)digits();
  if(want!==kind)load(want)}
function load(k){kind=k;var n=0,m=[];['night','leaf','dawn'].forEach(function(s,i){var im=new Image();im.onload=function(){if(kind!==k)return;m[[0,2,1][i]]=im;if(++n<3)return;img=m;if(gl)img.forEach(function(x,j){put(j,x)});if(!ready){ready=true;box.classList.add('ready');begin()}wake()};im.src=k+'-'+s+'.webp'})}
document.addEventListener('visibilitychange',wake);window.addEventListener('pageshow',wake);window.addEventListener('resize',function(){size()});
keep.onclick=function(){paint(0);var c=document.createElement('canvas'),k=Math.max(1,1080/W);c.width=W*k;c.height=H*k;var x=c.getContext('2d');x.drawImage(view,0,0,c.width,c.height);x.drawImage(top2,0,0,c.width,c.height);x.scale(k,k);x.fillStyle='#fff6e4';x.textAlign='center';x.shadowColor='rgba(6,12,28,.6)';x.shadowBlur=14*k;var s=parseFloat(getComputedStyle(wish).fontSize),r=wish.getBoundingClientRect();x.font=s+'px ZQ,serif';if('letterSpacing' in x)x.letterSpacing=s*.04+'px';WISH.forEach(function(t,i){x.fillText(t,W/2,r.top+s*1.65*(i+.68))});
  $('pic').src=c.toDataURL('image/jpeg',.92);var d=$('shot');if(d.showModal)d.showModal();else d.setAttribute('open','')};
window.__t={s:function(){return{phase:phase,lit:lit,n:bs.length,line:line,dawn:dawn,gl:!!gl,kind:kind,say:say.textContent,wish:wish.textContent}},b:function(){return bs.map(function(b){return[sx(b),sy(b),b.on>=0]})}};
boot();var go=function(){size()};if(document.fonts&&document.fonts.load){var one=false,G=function(){if(!one){one=true;go()}};document.fonts.load('30px ZQ',HELLO).then(G,G);setTimeout(G,1200)}else go();
})();
