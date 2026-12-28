// Presses every visible button in the new layout, on every tab, starting afresh when a press leaves the page changed. Looks for script errors, sideways scrolling and things drawn over the edge.
import {serve,launch,OUT} from './lib.mjs';
const [,,,vp='phone',e='']=process.argv,W=vp==='phone'?390:1360,H=vp==='phone'?844:900;
const {s,url}=await serve({p:[OUT]});const b=await launch();const c=await b.newContext({viewport:{width:W,height:H},timezoneId:'Asia/Bangkok',locale:'en-GB',reducedMotion:'reduce'});
const p=await c.newPage();const errs=[];p.on('pageerror',x=>errs.push(x.message+(x.stack||'').split('\n').slice(1,4).join(' ')));p.on('dialog',d=>d.dismiss());p.on('popup',x=>x.close());
const start=async()=>{await p.goto('about:blank');await p.goto(`${url}/p/new.html${e?'#new-person':''}`);await p.waitForFunction(()=>document.querySelector('#sched .day .ct'));await p.waitForTimeout(150);if(e){await p.evaluate(()=>{document.getElementById('abNever').click()});await p.waitForTimeout(30);await p.evaluate(()=>document.getElementById('tourSkip')?.click())}};
await start();let n=0,wide=new Set(),dead=[];
for(const g of ['body','workout','guide','gym','settings','history']){const tabs=await p.evaluate(g=>Math.max(1,document.querySelectorAll(`#pg-${g} .subtabs button`).length),g);
 for(let t=0;t<tabs;t++){
  const r=await p.evaluate(async({g,t,W})=>{const Z=ms=>new Promise(r=>setTimeout(r,ms));const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
   const goto=()=>{document.querySelectorAll('.shwrap.show .sh-x,#dpWrap.show #dpCancel').forEach(x=>x.click());document.getElementById('tourSkip')?.click();document.querySelector(`#tabs [data-pg="${g}"]`).click();const s=document.querySelectorAll(`#pg-${g} .subtabs button`)[t];if(s)s.click()};
   goto();await Z(20);const pg=document.getElementById('pg-'+g);const key=b=>b.id||[b.className,...Object.entries(b.dataset).flat(),b.textContent.trim()].join('|');
   const seen=new Set(),out={n:0,wide:[],fail:[]};let guard=0;
   while(guard++<900){const list=[...pg.querySelectorAll('button,summary,select')].filter(b=>vis(b)&&!b.disabled&&!b.closest('.subtabs')&&!seen.has(key(b)));if(!list.length)break;const b=list[0];seen.add(key(b));if(b.matches('.del,#updCheck,#fileBtn,#backupBtn,.foldbtn')&&!b.matches('.foldbtn'))continue;
    try{if(b.tagName==='SELECT'){if(b.options.length>1){b.selectedIndex=b.options.length-1;b.dispatchEvent(new Event('change',{bubbles:true}))}}else b.click();out.n++}catch(x){out.fail.push(key(b)+x)}
    await Z(b.matches('.libadd,[data-add],[data-sxadd],[data-cdadd]')?5:1);
    const D=[...document.querySelectorAll('.shwrap.show,.dpwrap.show')];if(D.length){for(const d of D){const bx=(d.querySelector('.sh,.dp')).getBoundingClientRect();if(bx.right>innerWidth+1||bx.bottom>innerHeight+1||bx.left<-1)out.wide.push('dialog '+d.id)}}
    if(document.documentElement.scrollWidth>innerWidth+1)out.wide.push('page after '+key(b));
    if(b.matches('.foldbtn')){await Z(25);b.click();await Z(25)}
    if(D.length||!document.querySelector(`#pg-${g}`).classList.contains('on')||(document.querySelectorAll(`#pg-${g} .subtabs button`)[t]&&!document.querySelectorAll(`#pg-${g} .subtabs button`)[t].classList.contains('on')))goto();
   }
   // anything cut off inside a card
   const cut=[];pg.querySelectorAll('.card').forEach(c=>{if(!vis(c))return;const R=c.getBoundingClientRect().right;c.querySelectorAll('button,input,select,.val,.cs-val,.lbl').forEach(x=>{if(vis(x)&&!x.closest('.tablescroll')&&x.getBoundingClientRect().right>R+1)cut.push(key(x).slice(0,50))})});out.cut=[...new Set(cut)];return out},{g,t,W});
  n+=r.n;process.stdout.write(g+t+':'+r.n+' ');r.wide.forEach(x=>wide.add(g+t+' '+x));if(r.cut.length)console.log('CUT',g+t,r.cut.slice(0,5));if(r.fail.length)dead.push(...r.fail);
  await start();
 }}
console.log(vp,e||'data','presses',n,'errors',[...new Set(errs)],'wide',[...wide].slice(0,10),'fail',dead.slice(0,5));await b.close();s.close();
