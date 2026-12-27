/* 论文工作台 ⇄ Gus的书桌。四个菱形散开，重新拼成一本打开的书；十二种情绪扫过屏幕。两边共用这一个文件。 */
(()=>{
const BAND=['#D2202F','#F48DB6','#F2441D','#E9B58C','#F4B60A','#0B4A3A','#CDD02B','#C6D6C4','#82C6EC','#1B2F8F','#36345E','#B9B7CC'];
const ROMB=[[32,6,45,19,32,32,19,19],[45,19,58,32,45,45,32,32],[32,32,45,45,32,58,19,45],[19,19,32,32,19,45,6,32]];
const BOOK=[[5,13,30.6,20,30.6,36.4,5,29.8],[33.4,20,59,13,59,29.8,33.4,36.4],[33.4,39.2,59,32.6,59,49.4,33.4,56.2],[5,32.6,30.6,39.2,30.6,56.2,5,49.4]];
const INK=['#D2202F','#F4B60A','#1B2F8F','#F48DB6'],KEY='gusdesk:switch';
const d=a=>'M'+a[0]+' '+a[1]+'L'+a[2]+' '+a[3]+'L'+a[4]+' '+a[5]+'L'+a[6]+' '+a[7]+'Z';
const mix=(a,b,t)=>a.map((v,i)=>+(v+(b[i]-v)*t).toFixed(2));
const svg=(set,fill)=>'<svg viewBox="0 0 64 64" aria-hidden="true">'+set.map((q,i)=>`<path d="${d(q)}" fill="${fill?fill[i]:'currentColor'}"/>`).join('')+'</svg>';
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const morph=(el,from,to,ms,done)=>{const p=el.querySelectorAll('path'),t0=performance.now();const f=now=>{const t=Math.min(1,(now-t0)/ms);p.forEach((x,i)=>{const u=Math.max(0,Math.min(1,(t*1.3-i*.1)));x.setAttribute('d',d(mix(from[i],to[i],u*u*(3-2*u))))});t<1?requestAnimationFrame(f):done&&done()};requestAnimationFrame(f)};
const layer=on=>{const o=document.createElement('div');o.className='gd-sw'+(on?' on':'');o.innerHTML=BAND.map((c,i)=>`<i style="background:${c};--n:${i}"></i>`).join('');return o};
function go(url,btn,toBook){
 if(calm()){location.href=url;return}
 if(document.querySelector('.gd-sw'))return;
 const r=btn.getBoundingClientRect(),s=Math.min(innerWidth,innerHeight)*.34,o=layer();
 o.insertAdjacentHTML('beforeend',svg(toBook?ROMB:BOOK,['#fff','#fff','#fff','#fff']));document.documentElement.append(o);
 const v=o.querySelector('svg');v.style.cssText=`width:${s}px;height:${s}px;left:${(innerWidth-s)/2}px;top:${(innerHeight-s)/2}px;transform:translate(${r.left+r.width/2-innerWidth/2}px,${r.top+r.height/2-innerHeight/2}px) scale(${Math.max(r.height,18)/s})`;
 v.getBoundingClientRect();
 o.classList.add('on');v.style.transform='none';
 setTimeout(()=>morph(v,toBook?ROMB:BOOK,toBook?BOOK:ROMB,520),300);
 try{sessionStorage.setItem(KEY,String(Date.now()))}catch{}
 setTimeout(()=>{location.href=url},980);
}
function arrive(book){
 let t=0;try{t=+sessionStorage.getItem(KEY);sessionStorage.removeItem(KEY)}catch{}
 if(!t||Date.now()-t>9000||calm())return;
 const o=layer(true),s=Math.min(innerWidth,innerHeight)*.34;o.querySelectorAll('i').forEach(i=>i.style.transition='none');
 o.insertAdjacentHTML('beforeend',svg(book?BOOK:ROMB,['#fff','#fff','#fff','#fff']));o.querySelector('svg').style.cssText=`width:${s}px;height:${s}px;left:calc(50% - ${s/2}px);top:calc(50% - ${s/2}px)`;
 document.documentElement.append(o);
 const out=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{o.querySelectorAll('i').forEach(i=>i.style.transition='');o.getBoundingClientRect();o.classList.remove('on');o.classList.add('out');setTimeout(()=>o.remove(),1100)}));
 const w=()=>setTimeout(out,160);document.readyState==='loading'?addEventListener('DOMContentLoaded',w):w();setTimeout(()=>o.remove(),5000);
}
addEventListener('pageshow',e=>{if(e.persisted)document.querySelectorAll('.gd-sw').forEach(x=>x.remove())});
window.DeskSwitch={go,arrive,svg,ROMB,BOOK,INK,morph};
const site=document.currentScript&&document.currentScript.dataset.site;
if(site!=='thesis')arrive(true);else{
 // 论文工作台：右上角放一个书桌标志
 arrive(false);
 const put=()=>{const box=document.querySelector('.wb-head-actions');if(!box||document.querySelector('#to-desk'))return;
  const b=document.createElement('button');b.type='button';b.id='to-desk';b.title='Gus的书桌';b.setAttribute('aria-label','去 Gus的书桌');b.innerHTML=svg(BOOK,INK);box.append(b);
  let on=0;b.addEventListener('mouseenter',()=>{if(!on&&!calm()){on=1;morph(b,BOOK,ROMB,260)}});b.addEventListener('mouseleave',()=>{if(on){on=0;morph(b,ROMB,BOOK,260)}});
  b.addEventListener('click',()=>go('../gus-desk/',b,true))};
 document.readyState==='loading'?addEventListener('DOMContentLoaded',put):put()}
})();
