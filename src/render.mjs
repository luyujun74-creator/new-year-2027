import {chromium} from 'playwright-core';import fs from 'fs';
const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu']});
const sets={m:{hw:3.175,W:1080,H:1920,v:[-3.175,3.175,8.25,-3.04]},w:{hw:9.03,W:1920,H:1200,v:[-9.03,9.03,8.25,-3.04]}};
await Promise.all((process.argv[2]||'m').split('').map(async k=>{const s=sets[k];const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+process.cwd()+'/src/tree.html?hw='+s.hw);
 console.log(k,await p.evaluate(()=>stat()));if(k=='m')fs.writeFileSync('src/bulbs.json',JSON.stringify(await p.evaluate(()=>bulbs())));
 for(const[i,n]of['night','day','alb'].entries()){const d=await p.evaluate(([W,H,v,i])=>go(W*2,H*2,v,i),[s.W,s.H,s.v,i]);fs.writeFileSync(`out/${k}_${n}.png`,Buffer.from(d.split(',')[1],'base64'))}}));await b.close();
