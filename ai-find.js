/* 给 AI 用的检索入口，页面上不显示。
   await workbenchFind('concept|synonym|foreign term', 'second concept', {n:12, per:2, in:'all|book|paper|grove|mgg'})
   await workbenchRead(id, page, lastPage, version)  */
window.WorkbenchAI=env=>{
 const pool=async(list,n,f,until=Infinity)=>{const o=[];let i=0;const late=new Promise(ok=>until<Infinity&&setTimeout(()=>{if(i<list.length||o.busy){o.late=true;i=list.length}ok()},Math.max(0,until-Date.now())));o.busy=n;await Promise.race([late,Promise.all(Array.from({length:n},async()=>{while(i<list.length){const k=i++;o[k]=await f(list[k]).catch(()=>{o.bad=(o.bad||0)+1;return null})}o.busy--}))]);return o};
 const {pattern,fold,hits}=window.WorkbenchInpage||{},ready=()=>{const v=env.view();if(!v?.has93?.())throw Error('The library is locked or still loading. Ask the user to unlock it, then try again.');return v};
 const strict=(s,forms)=>{let n=0;for(const[f,re]of forms){const w=/^[a-z0-9]/.test(f);for(const[a]of hits(s,re))if(!w||!/[a-z0-9\u00df-\u024f]/.test(s[a-1]||''))n++}return n};
 const family=d=>/^z-grove-vol-/.test(d.id)?'grove':/^z-mgg/.test(d.id)?'mgg':/^m-p\d/.test(d.id)?'paper':'book';
 const url=(id,v,p)=>location.origin+location.pathname+'#/doc/'+id+'?'+(v>1?'v='+v+'&':'')+(p?'p='+p:'');
 const info=(d,v)=>({id:d.id,...(v>1&&{v}),title:d.title,author:d.author||undefined,year:d.year||undefined,journal:d.journal||undefined});
 const cut=(s,forms,w)=>{const t=fold(s),at=forms.flat().map(([,re])=>hits(t,re,1)[0]?.[0]).filter(x=>x!=null);if(!at.length)return undefined;const a=Math.max(0,Math.min(...at)-w/4);return s.slice(a,a+w).replace(/\s+/g,' ')};
 const texts=new Map(),paper=async d=>{if(!texts.has(d.id))texts.set(d.id,env.paper(d).then(a=>a.pages.map(p=>[p.page,p.text||'',fold(p.text||'')])).catch(e=>{texts.delete(d.id);throw e}));return texts.get(d.id)};
 async function find(...args){
  const opt=typeof args.at(-1)==='object'?args.pop():{},{n=12,per=2,wide=false}=opt,src=opt.in||'all',view=ready(),until=Date.now()+(opt.ms||24000);let partial=false;const jobs=[];
  const words=args.map(q=>String(q).split('|').map(x=>x.trim()).filter(Boolean)).filter(x=>x.length),C=words.map(fs=>fs.map(f=>[fold(f),pattern(f)]));
  if(!C.length)throw Error("workbenchFind('concept|synonym', 'second concept')");
  await env.papersReady();
  const N=C.length,all=[...env.docs().filter(d=>d.level!=='工作区'),...env.papers()].filter((d,i,a)=>a.findIndex(x=>x.id===d.id)===i),own=new Map(),cover=s=>C.map(fs=>strict(s,fs));
  for(const d of all)d.versions.forEach((v,i)=>{if(!own.has(v.content))own.set(v.content,[d,i])});
  const out={entries:[],works:[],hits:[],errors:0};
  if(/all|grove/.test(src)){const g=await env.grove().catch(()=>null);
   out.entries=(g?._all||[]).map(e=>{const t=fold(e.t+' ¦ '+(e.z||'')),c=cover(t).filter(Boolean).length;return c&&[c+(words.flat().some(f=>t.split(' ¦ ').some(x=>x.replace(/[.\s(（\[,，].*$/,'')===fold(f)))?1:0)-t.length/1e4,e]}).filter(Boolean).sort((a,b)=>b[0]-a[0]).slice(0,5).map(([,e])=>({title:e.t,zh:e.z||undefined,id:'z-grove-vol-'+e.L.toLowerCase(),p:e.p,url:url('z-grove-vol-'+e.L.toLowerCase(),1,e.p)}))}
  const named=new Map();
  for(const d of all)if(src==='all'||src===family(d)){const c=/grove|mgg/.test(family(d))?0:cover(fold(d.title+' '+(d.author||''))).filter(Boolean).length;if(c)named.set(d.id,c)}
  out.works=all.filter(d=>named.has(d.id)).sort((a,b)=>named.get(b.id)-named.get(a.id)).slice(0,8).map(d=>({...info(d),url:url(d.id)}));
  const pages=[],add=(d,v,p,q,z)=>{const a=cover(fold(q||'')),b=z&&z!==q?cover(fold(z)):a,c=a.map((x,i)=>Math.max(x,b[i])),k=c.filter(Boolean).length;if(k)pages.push({d,v,p,q,z:z!==q?z:'',k,c,len:Math.max(300,(q||z).length)})};
  if(src!=='paper'){
   // 每个概念单独查索引，合起来看哪些书段占得最全
   const sets=await Promise.all(words.map(fs=>view.units93([fs]).catch(()=>{out.errors++;return null}))),score=new Map();
   for(const s of sets)if(s){let size=0;for(const u of s.values())size+=u.size||0;const w=Math.log(1+9000/(1+size));for(const[k,u]of s)if(Number.isFinite(u.size))for(const x of u){const id=k+'|'+x,o=score.get(id)||[0,0,k,x];o[0]++;o[1]+=w;score.set(id,o)}}
   for(const e of out.entries.slice(0,3)){const k=all.find(d=>d.id===e.id)?.versions[0].content;if(k)score.set('e'+k+e.p,[N+1,0,k,Math.floor((e.p-1)/16)])}
   const count=new Map(),top=[];
   for(const[, ,k,u]of[...score.values()].sort((a,b)=>b[0]-a[0]||b[1]-a[1])){const o=own.get(k);if(!o||src!=='all'&&family(o[0])!==src)continue;const c=count.get(k)||0;if(c>=4)continue;count.set(k,c+1);if(!top.some(t=>t[0]===k&&t[1]===u))top.push([k,u]);if(top.length>=80)break}
   const heavy=k=>/^z-grove/.test(own.get(k)[0].id),first=top.filter(([k,u])=>heavy(k)&&out.entries.slice(0,1).some(e=>e.id===own.get(k)[0].id&&u===Math.floor((e.p-1)/16)));top.sort((a,b)=>heavy(a[0])-heavy(b[0]));top.unshift(...first);
   const books=new Map(),book=k=>{if(!books.has(k))books.set(k,view.book93(k));return books.get(k)};
   jobs.push(pool(top,8,async([k,u])=>{const b=await book(k);if(!b)return;for(const get of b.reads(u))for(const[p,q,z]of await get())add(...[own.get(k)[0],own.get(k)[1]+1],p,q,z)},until))
  }
  if(/all|paper/.test(src))jobs.push(pool(env.papers().sort((a,b)=>(named.get(b.id)||0)-(named.get(a.id)||0)),12,async d=>{for(const[p,q]of await paper(d))add(d,1,p,q,'')},until));
  for(const got of await Promise.all(jobs)){out.errors+=got.bad||0;partial||=!!got.late}
  const uniq=new Set();for(let i=pages.length-1;i>=0;i--){const x=pages[i],k=x.d.id+'|'+x.v+'|'+x.p;if(uniq.has(k))pages.splice(i,1);else uniq.add(k)}
  const seen=C.map((_,i)=>pages.filter(x=>x.c[i]).length||1),mean=pages.reduce((a,x)=>a+x.len,0)/(pages.length||1);
  for(const x of pages)x.s=x.c.reduce((a,t,i)=>a+(t?Math.log(1+20000/seen[i])*t*2.2/(t+1.2*(.3+.7*x.len/mean)):0),0)*(x.k/N)**1.5*(1+.35*(named.get(x.d.id)||0)/N)*(out.entries.some(e=>e.id===x.d.id&&Math.abs(e.p-x.p)<2)?1.8:1);
  pages.sort((a,b)=>b.s-a.s);const had=new Map(),same=new Set();
  for(const x of pages){const c=had.get(x.d.id)||0,q=cut(x.q||'',C,wide?320:180),zh=x.z?cut(x.z,C,wide?320:180):undefined,key=(q||zh||'').slice(30,80);if(c>=per||same.has(key))continue;had.set(x.d.id,c+1);same.add(key);out.hits.push({...info(x.d,x.v),p:x.p,...(N>1&&{has:x.k+'/'+N}),q,zh,url:url(x.d.id,x.v,x.p)});if(out.hits.length>=n)break}
  return{...out,...(partial&&{partial:'time limit reached; run the same search again for the rest'}),pages_matched:pages.length,unmatched:words.filter((_,i)=>!pages.some(x=>x.c[i])).map(x=>x.join('|')),next:'workbenchRead(id, p, lastPage, v)'}
 }
 async function read(id,p,q=p,v=1){
  const view=ready();await env.papersReady();const d=[...env.docs(),...env.papers()].find(x=>x.id===id);if(!d)throw Error('no such work: '+id);q=Math.min(q,p+11);
  const k=d.versions[v-1].content,rows=[];
  if(family(d)==='paper')rows.push(...(await paper(d)).map(x=>[x[0],x[1]]));
  else{const b=await view.book93(k);if(!b)throw Error('no text for this work');for(let u=Math.floor((p-1)/16);u<=Math.floor((q-1)/16)&&u<b.units;u++)for(const get of b.reads(u))rows.push(...await get())}
  return{...info(d,v),url:url(id,v,p),pages:rows.filter(r=>r[0]>=p&&r[0]<=q).map(([page,text,zh])=>({page,text,...(zh&&zh!==text&&{zh})}))}
 }
 window.workbenchFind=find;window.workbenchRead=read

 // 只会开网址的 AI：#/ai?q=概念|foreign&q=第二个概念 直接出结果，#/ai?read=ID:页-末页 直接出原文。站内没有任何链接指向这里
 let turn=0;const line=(tag,text,href)=>{const e=document.createElement(tag);e.textContent=text;if(href)e.href=href;return e};
 async function page(){
  const me=++turn,m=location.hash.match(/^#\/ai\?(.*)$/),root=document.documentElement;let out=document.getElementById('ai-out');
  if(!m){if(out){out.remove();root.classList.remove('ai-view')}return}
  if(!out){out=document.createElement('main');out.id='ai-out';document.body.append(out)}
  const P=new URLSearchParams(m[1]),q=P.getAll('q').filter(Boolean),show=(state,...body)=>{if(me!==turn)return false;out.replaceChildren(line('p',state),...body);return true};
  for(let i=0;i<100&&me===turn;i++){if(env.view()?.has93?.())break;if(i===99)return show('STATUS: locked. Ask the user to unlock the site, then open this address again.');await new Promise(r=>setTimeout(r,200))}
  if(me!==turn)return;root.classList.add('ai-view');show('STATUS: searching, results appear here within seconds.');
  try{
   const r=(P.get('read')||'').match(/^([\w-]+?)(?:@(\d+))?:(\d+)(?:-(\d+))?$/);
   if(r){const a=await read(r[1],+r[3],+(r[4]||r[3]),+(r[2]||1));return show('STATUS: done. '+[a.author,a.title,a.year].filter(Boolean).join(', '),line('a','Page in the reader',a.url),...a.pages.flatMap(x=>[line('h2','Page '+x.page),line('pre',x.text||''),...(x.zh?[line('h3','Chinese'),line('pre',x.zh)]:[])]))}
   if(!q.length)return show("STATUS: add ?q=concept|synonym|foreign term (repeat &q= for a second concept) or ?read=ID:page-lastPage");
   const opt={n:Math.min(40,+P.get('n')||15),in:P.get('in')||'all'},draw=(a,state)=>{const ref=(x,p)=>'#/ai?read='+x.id+(x.v>1?'@'+x.v:'')+':'+p;
    return show(state,line('h2','Dictionary entries'),...a.entries.map(e=>{const p=line('p','');p.append(line('a',e.title+(e.zh?' / '+e.zh:''),ref(e,e.p)),' New Grove '+e.id+' p.'+e.p);return p}),
     line('h2','Titles'),...a.works.map(w=>line('p',[w.author,w.title,w.year,w.id].filter(Boolean).join(' · '))),
     line('h2','Passages'),...a.hits.map(x=>{const p=line('p','');p.append(line('a',[x.author,x.title,x.year].filter(Boolean).join(', ')+', p.'+x.p,ref(x,x.p)),(x.has?' ['+x.has+']':'')+' '+(x.q||'')+(x.zh?' ‖ '+x.zh:'')+' ',line('a','reader',x.url));return p}))};
   const first=opt.in==='all'||opt.in==='book'?await find(...q,{...opt,in:opt.in,ms:5000}):null;
   if(first&&!draw(first,first.partial?'STATUS: first results, usable now. The full list replaces them in under 30 seconds.':'STATUS: done.')||first&&!first.partial)return;
   const a=await find(...q,{...opt,ms:26000});draw(a,'STATUS: done.'+(a.partial?' Time limit reached: reload once for the rest.':'')+(a.unmatched.length?' Nothing found for: '+a.unmatched.join('; '):''))
  }catch(e){show('STATUS: error. '+e.message)}
 }
 addEventListener('hashchange',page);page()
};
