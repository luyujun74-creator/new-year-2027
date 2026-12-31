canvas.style.display='none';stage.style.display='none';hint.style.display='none';
document.getElementById('words').style.display='none';document.body.className='plain';
var m=document.createElement('main');function add(t,s,k){var e=document.createElement(t);e.textContent=s;if(k)e.className=k;m.appendChild(e);}
add('p',DATE);add('h1','2027');HEAD.forEach(function(s){add('p',s,'b');});TIPS.forEach(function(s,i){add('p',s,i?'':'t');});document.body.appendChild(m);
