// Compares today's app with the new layout: every control and every line of text, on every page, for both kinds of person.
import {serve,launch,OUT} from './lib.mjs';import fs from 'node:fs';
const {s,url}=await serve({p:[OUT]});const b=await launch();let bad=0;const rep=[];
const PG=['body','workout','guide','gym','settings','history'];
async function op(t,W,H,e){const c=await b.newContext({viewport:{width:W,height:H},timezoneId:'Asia/Bangkok',locale:'en-GB',reducedMotion:'reduce'});const p=await c.newPage();p.setDefaultTimeout(4000);p.errs=[];p.on('pageerror',x=>p.errs.push(x.message));
 await p.clock.setFixedTime(new Date('2026-12-28T18:00:00+07:00'));await p.goto(`${url}/p/${t}.html${e?'#new-person':''}`);await p.waitForTimeout(600);if(e){await p.click('#abNever');await p.click('#tourSkip');await p.waitForTimeout(100)}return p}
const grab=()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
 const root=[...document.querySelectorAll('.wrap,body>#tabs')];const norm=x=>x.replace(/Show \d+ older/,'Show older').replace(/\s+/g,' ').replace(/^\s*·\s*/,'').trim();
 const ctl=[],txt=[];root.forEach(r=>{r.querySelectorAll('button,input,select,textarea,a,summary,[data-day]').forEach(e=>{if(!vis(e)||e.closest('.subtabs')||e.matches('.why>summary,.method>summary,.openall,.listmore,#weekAll'))return;
   const d=Object.entries(e.dataset).filter(([k])=>k!=='i18n'&&k!=='i18nTitle').map(([k,v])=>k+'='+(/^r_/.test(v)?'routine':v)).join('&');const host=e.closest('[data-chart]')?.dataset.chart||(e.closest('.chartseg')?e.closest('.card').querySelector('svg').id:'');ctl.push([e.tagName,/^in_/.test(e.id)?'':e.id,d,host,e.dataset.fold||e.matches('[data-day]')?'':norm(e.textContent).slice(0,60),e.closest('.mobrow')?.dataset.k||'',e.closest('.page')?.id||'top'].join('|'))});
  const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const pe=n.parentElement;if(!pe||!vis(pe)||pe.closest('option,script,style,.subtabs,.weekline,.ct,.why>summary,.openall,.listmore'))continue;const x=norm(n.data);if(x&&!/^[▾▸·.\s]+$/.test(x))txt.push((pe.closest('.page')?.id||'top')+'|'+x)}});
 return {ctl,txt}};
const openAll=()=>{document.querySelectorAll('details').forEach(d=>d.open=true);document.querySelectorAll('.listmore').forEach(x=>x.click());const w=document.getElementById('weekAll');if(w&&w.offsetHeight&&w.getAttribute('aria-expanded')==='false')w.click()};
async function all(t,W,H,e){const p=await op(t,W,H,e);const C=new Map(),T=new Map();const add=g=>{for(const [k,M] of [['ctl',C],['txt',T]]){const n=new Map();g[k].forEach(x=>n.set(x,(n.get(x)||0)+1));n.forEach((v,x)=>M.set(x,Math.max(M.get(x)||0,v)))}};
 for(const g of PG){await p.click(`#tabs button[data-pg="${g}"]`);if(g==='history')for(let i=0;i<(t==='new'?4:0);i++)await p.click('#histMore').catch(()=>{});
  const n=t==='new'?await p.locator(`#pg-${g} .subtabs button`).count():0;let sumC=new Map(),sumT=new Map();
  for(let i=0;i<Math.max(1,n);i++){if(n)await p.locator(`#pg-${g} .subtabs button`).nth(i).click();await p.waitForTimeout(60);await p.evaluate(openAll);await p.waitForTimeout(120);add(await p.evaluate(grab))}}
 if(p.errs.length)console.log('ERRORS',t,p.errs);await p.context().close();return {C,T}}
for(const [vp,W,H] of [['phone',390,844],['computer',1360,900]])for(const e of [false,true]){const [a,c]=await Promise.all([all('today',W,H,e),all('new',W,H,e)]);
 const miss=(M,N)=>[...M].filter(([k])=>!N.has(k)).map(([k])=>k),fewer=(M,N)=>[...M].filter(([k,v])=>N.has(k)&&N.get(k)<v).map(([k,v])=>k+' '+v+'->'+N.get(k));
 const mc=miss(a.C,c.C),mt=miss(a.T,c.T);bad+=mc.length+mt.length;console.log(`${vp} ${e?'new person':'with data'}: controls ${a.C.size}, missing ${mc.length}; text lines ${a.T.size}, missing ${mt.length}; controls only in new ${miss(c.C,a.C).length}`);
 mc.slice(0,15).forEach(x=>console.log('  C',x));mt.slice(0,15).forEach(x=>console.log('  T',x));miss(c.C,a.C).slice(0,8).forEach(x=>console.log('  +',x));fewer(a.C,c.C).slice(0,8).forEach(x=>console.log('  <',x));}
await b.close();s.close();console.log(bad?'DIFFERENCES '+bad:'EVERYTHING IS THERE');
