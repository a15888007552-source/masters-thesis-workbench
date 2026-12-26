/* 引文著录、笔记备份、论点证据、年表、译名表、导出 Word */
'use strict';
window.WorkbenchDesk107=function(env){
const {h,btn,link,slug,read,save,message,byId,code,noteData,sessionDB,chapterList,chapterData,route,statusName,shortName,plain19,quoteText}=env;
const table=()=>env.desk()||{};
const han=s=>/[\u3400-\u9fff]/.test(String(s||''));
const dash=s=>String(s||'').replace(/\s*[–—]\s*/g,'-');

/* ---------- 引文 ---------- */
const natural=n=>n.includes(',')?n.split(',').map(x=>x.trim()).reverse().join(' '):n;
const joinEn=(a,and=' and ')=>a.length<3?a.join(and):a.slice(0,-1).join(', ')+','+and+a.at(-1);
function groveRecord(e){
 return {t:'C',au:e.names,ti:e.title.replace(/\s*\[[^\]]*\]?/g,'').replace(/\s+,/g,',').replace(/[\s.,]+$/,''),grove:1,...(e.ck?{ck:e.ck}:{})}
}
const GROVE={co:'The New Grove Dictionary of Music and Musicians',ca:['Stanley Sadie','John Tyrrell'],edn:'2nd ed.',pl:'London',pu:'Macmillan',y:'2001'};
function record(d,entry){
 if(entry)return groveRecord(entry);
 if(/^z-grove-vol-/.test(d?.id||''))return {...GROVE,t:'M',ti:GROVE.co,ed:GROVE.ca,ca:null,co:'',ck:'这是整部辞典。引具体词条时，请先翻到那一条，再点“引文”'};
 const all=table().cites||{};
 return all[d?.id]||all[env.twin(d?.id)]||null
}
function format(r,{page='',quote='',id='ref',ref=''}={}){
 if(r.grove){r={...GROVE,...r};page=''}
 const au=(r.au||[]),ed=(r.ed||[]),lead=au.length?au:ed,zh=han(lead[0]||r.ti.replace(/【[^】]*】/g,''));
 const c=zh?'，':', ',colon=zh?'：':': ',year=r.y||(r.yk?'【出版年待核】':'');
 const p=String(page||'').trim(),range=p||r.pp||'';
 const some=a=>a.length>3?a.slice(0,3).map(natural).join(c)+(zh?'，等':', et al.'):a.map(natural).join(c);
 const ti=r.ti+(r.note?', '+r.note:'');
 const trG=r.tr?some(r.tr)+(zh?'，译':r.ted?', ed. and trans.':', trans.'):'';
 const edG=au.length&&ed.length?some(ed)+(ed.length>1?', eds.':', ed.'):'';
 const dot=parts=>parts.filter(Boolean).map(x=>x.replace(/[.．]$/,'')).join('. ')+'.';
 const at=[r.pl,r.pu].filter(Boolean).join(colon);
 const tail=(a,b,pg)=>[a,b].filter(Boolean).join(c)+(pg?colon+dash(pg):'');
 const plainPage=p.replace(/^(?:第|pp?\.|S\.)\s*/i,'').replace(/\s*页$/,'');
 const G=r.t==='J'?dot([some(lead),ti+'[J]',trG,zh?r.co+'，'+year+(r.vol?'，'+r.vol:'')+(r.iss?'（'+r.iss+'）':'')+(range?'：'+dash(plainPage||range):''):tail(r.co,year+(r.vol?', '+r.vol:'')+(r.iss?'('+r.iss+')':''),plainPage||range)])
  :r.t==='C'?dot([some(lead),ti+(/Kongress/.test(r.co)?'[C]':'[M]')+'//'+(r.ca?.length?some(r.ca)+(/Kongress/.test(r.co)?', Hrsg':r.grove?', eds':'')+'. ':'')+r.co,r.edn,tail(at,year,plainPage||range)])
  :r.t==='D'?dot([some(lead),ti+'[D]',tail(at,year,plainPage)])
  :r.t==='N'?dot([some(lead),ti+'[N]',tail(r.co,r.date||year,plainPage||range)])
  :r.t==='A'?dot([some(lead),ti+(r.url?'[A/OL]':'[A]'),[tail(at,r.sig),ti.includes(year)?'':year].filter(Boolean).join(', ')+(plainPage?': '+dash(plainPage):''),r.url])
  :dot([some(lead)+(!au.length&&ed.length&&!zh?(ed.length>1?', eds':', ed'):''),ti+'[M]',edG,trG,r.edn,r.ser,tail(at,year,plainPage||range)]);
 // 中文脚注
 const pz=plainPage||'',whole=!pz&&r.pp;
 let F;
 if(zh){
  const T='《'+r.ti.replace(/《/g,'〈').replace(/》/g,'〉')+'》',P=pz?'第'+pz+'页':whole?'第'+r.pp+'页':'',W=lead.join('、')+'：';
  F=r.t==='J'?W+[T,r.tr?r.tr.join('、')+'译':'','《'+r.co+'》'+year+'年'+(r.vol?'第'+r.vol+'卷':'')+(r.iss?'第'+r.iss+'期':''),P].filter(Boolean).join('，')+'。'
   :r.t==='D'?W+[T,r.deg+'学位论文',r.pu,year+'年',P].filter(Boolean).join('，')+'。'
   :W+[T,at,year+'年',P].filter(Boolean).join('，')+'。'
 }else{
  const W=joinEn(lead.map(natural))+(!au.length&&ed.length?(ed.length>1?', eds.':', ed.'):''),n=pz||(whole?r.pp:''),P=n?(/[-–—,]/.test(n)?'pp. ':/^\d|^[ivxlc]+$/i.test(n)?'p. ':'')+n.replace(/-/g,'–'):'';
  const Q='“'+ti.replace(/“/g,'‘').replace(/”/g,'’')+(/[?!]$/.test(ti)?'” ':',” ');
  const pub='('+[at,year].filter(Boolean).join(', ')+')';
  const body=r.t==='J'?Q+[r.co+(r.vol?' '+r.vol:'')+(r.iss?', no. '+r.iss:'')+' ('+year+')',P].filter(Boolean).join(pz||whole?': ':'').replace(/: pp?\. /,': ')
   :r.t==='C'?Q+'in '+r.co+(r.edn?', '+r.edn:'')+(r.ca?.length&&!r.ca.every(x=>au.includes(x))?', ed. '+joinEn(r.ca):'')+' '+pub+(P?', '+P:'')
   :r.t==='D'?Q.replace(/, ?” $/,'” ').replace(/,” $/,'” ')+'('+(r.deg==='PhD'?'PhD diss.':r.deg==='MA'?'MA thesis':r.deg)+', '+r.pu+', '+year+')'+(P?', '+P:'')
   :r.t==='N'?Q+r.co+', '+(r.date||year)+(P?', '+P:'')
   :r.t==='A'?[ti,at.replace(/^([^:]+): (.*)$/,'$2, $1'),r.sig,ti.includes(year)?'':year,P,r.url].filter(Boolean).join(', ')
   :ti+[r.tr?', '+(r.ted?'ed. and trans. ':'trans. ')+joinEn(r.tr):'',edG?', ed. '+joinEn(ed):'',r.edn?', '+r.edn:'',r.ser?', '+r.ser:''].join('')+' '+pub+(P?', '+P:'');
  F=(W?W+', ':'')+body.replace(/\.$/,'')+'.'
 }
 // BibTeX
 const esc=s=>String(s||'').replace(/([&%$#_])/g,'\\$1').trim(),names=a=>a.map(n=>esc(n.replace(/,\s*/,', '))).join(' and ');
 const kind={J:'article',C:r.t==='C'&&/Kongress/.test(r.co)?'inproceedings':'incollection',D:r.deg==='PhD'||r.deg==='副博士'?'phdthesis':'mastersthesis',N:'article',A:'unpublished',M:'book'}[r.t];
 const f=[['author',names(au)],['editor',names(r.t==='C'?r.ca||[]:ed)],['translator',names(r.tr||[])],['title','{'+esc(ti)+'}'],[r.t==='C'?'booktitle':'journal',r.t==='C'||r.t==='J'||r.t==='N'?esc(r.co):''],['series',esc(r.ser)],['edition',esc(r.edn)],[r.t==='D'?'school':'publisher',r.t==='A'?'':esc(r.pu)],['address',esc(r.pl)],['year',esc((year.match(/\d{4}(?:–\d{4})?/)||[year])[0])],['volume',esc(r.vol)],['number',esc(r.iss)],['pages',esc(r.pp||(r.t==='M'||r.t==='D'?'':plainPage)).replace(/[–—-]/g,'--')],['doi',esc(r.doi)],['url',esc(r.url||(!r.doi&&/^https?:/.test(ref)?ref:''))],['note',esc([r.t==='A'?[r.pu,r.sig].filter(Boolean).join(', '):'',r.t==='N'?r.date:''].filter(Boolean).join('; '))]].filter(x=>x[1]&&x[1]!=='{}');
 const key=(natural(lead[0]||'').split(' ').pop().normalize('NFD').toLowerCase().replace(/[^a-z]/g,'')||String(id).replace(/[^a-z0-9]/gi,'').slice(0,12))+(year.match(/\d{4}/)?.[0]||'nd')+((r.ti.match(/[A-Za-zÀ-ž]{4,}/)||[''])[0].normalize('NFD').toLowerCase().replace(/[^a-z]/g,''));
 const B='@'+kind+'{'+key+',\n'+f.map(([a,b])=>'  '+a.padEnd(10)+' = {'+b+'}').join(',\n')+'\n}';
 const w=s=>quote?'“'+quote+'”\n—— '+s:s;
 return {gbt:w(G),footnote:w(F),bibtex:B,pageStr:p,pageFmt:p}
}

/* ---------- 新格罗夫：按页找词条和署名 ---------- */
const fold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'');
const notName=/^(?:WORKS|WRITINGS|BIBLI?O?I?GRAPHY|BIBILIOGRAPHY|EDITIONS|DISCOGRAPHY|RECORDINGS|LITERATURE|FILMOGRAPHY|SOURCES|APPENDIX|CONTENTS)\b/;
function byline(line){
 const s=String(line||'').trim().replace(/\s*\/\s*R$/,'').replace(/\s*\([^)]*\)/g,'').replace(/\s*,\s*/g,', ').trim();
 if(s.length<5||s.length>160||/[\d\[\]:;=“”‘"]/.test(s)||s!==s.toUpperCase()||notName.test(s))return [];
 const names=s.split(/\s*\/\s*|,\s+(?:WITH\s+)?|\s+AND\s+|\s+WITH\s+/).map(x=>x.trim()).filter(Boolean);
 if(!names.length||names.some(n=>!/^\p{Lu}[\p{Lu}.'’\-]*(?: [\p{Lu}.'’\-]+)+$/u.test(n)||!/\p{Lu}{3}/u.test(n)))return [];
 const cap=w=>w.replace(/\p{L}+/gu,x=>x[0]+x.slice(1).toLowerCase()).replace(/^Mc(\p{L})/u,(m,x)=>'Mc'+x.toUpperCase());
 return names.map(n=>n.split(' ').map((w,i)=>i&&/^(?:VAN|VON|DE|DER|DEN|DI|DA|DEL|DU|LA|Y|ZU)$/.test(w)?w.toLowerCase():cap(w)).join(' '))
}
function authors(rows,title,next){
 const lines=rows.flatMap(t=>String(t||'').split('\n').map(x=>x.trim())).filter(Boolean);
 const head=(x,T)=>T&&!/\(cont\.\)\]?$/.test(x)&&fold(x).startsWith(T),T=fold(title),N=fold(next);
 const from=lines.findIndex(x=>head(x,T));if(from<0)return [];
 let to=lines.findIndex((x,i)=>i>from&&head(x,N));if(to<0)to=lines.length;
 return [...new Set(lines.slice(from,to).flatMap(byline))]
}
async function groveEntries(d,page){
 const L=String(d.id).match(/^z-grove-vol-([a-z])$/)?.[1]?.toUpperCase();if(!L||!page)return [];
 const all=await env.groveLetter(L);let last=-1;
 all.forEach((e,i)=>{if(e.p<=page)last=i});
 const here=all.map((e,i)=>[e,i]).filter(([e])=>e.p===page);
 const before=all.findLastIndex(e=>e.p<page);
 const list=[...here,...(before>=0?[[all[before],before]]:[])];
 return list.map(([e,i])=>({title:e.t,zh:e.z,page:e.p,async load(){
  const end=Math.min(all[i+1]?.p||e.p+1,e.p+240),rows=[];
  for(let p=e.p;p<=end;p+=16)rows.push(...await env.pageTexts(d,p,Math.min(end,p+15)));
  this.names=authors(rows,e.t,all[i+1]?.t);
  this.ck=(this.names.length?'':'这条没有读到署名（参见条本来就没有）；')+'电子本没有卷号和页码，提交前按纸本或 Grove Music Online 补';
  return this
 }}))
}

/* ---------- 每日备份 ---------- */
const DAY='wb:backup107:',INDEX=DAY+'index',DONE='wb:history107';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const unzip=async b=>JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
const live=v=>Array.isArray(v)?v.filter(x=>x&&!x.hidden):[];
const tally=data=>Object.values(data).reduce((n,v)=>n+live(v).length,0);
const S24=()=>window.WorkbenchSync24;
let writing=Promise.resolve(),cloudCopy=null;
// 页面可能比云端先画好，等它接上
async function cloud(){for(let i=0;i<75&&!env.cloud();i++)await new Promise(r=>setTimeout(r,200));if(!env.cloud())throw Error('offline');return env.cloud()}
async function history(){
 const c=await cloud();
 return cloudCopy=await c.readHistory(cloudCopy)
}
function snapshot(name,label=''){
 return writing=writing.catch(()=>{}).then(async()=>{
  env.flush();const data=noteData();if(!Object.keys(data).length)return false;
  for(let turn=0;;turn++)try{
   const h0=await history();if(h0.data.days.some(x=>x.name===name))return false;
   cloudCopy=await env.cloud().writeHistory(S24().addDay(h0.data,{name,label,time:Date.now(),notes:tally(data)},data),h0.version);
   return true
  }catch(e){if(e.message!=='retry'||turn>2)throw e;cloudCopy=null}
 })
}
// 先前存在这个浏览器里的几份搬上云端，确认存好以后再从浏览器里清掉
async function moveUp(){
 const old=await sessionDB('get',INDEX);if(!old)return;
 let {data,version}=await history();
 for(const x of [...old].reverse()){
  if(data.days.some(y=>y.name===x.name))continue;
  const box=await sessionDB('get',DAY+x.name);if(box)data=S24().addDay(data,{name:x.name,label:x.label||'',time:x.time,notes:x.notes},await unzip(box))
 }
 cloudCopy=await env.cloud().writeHistory(data,version);
 for(const x of old)await sessionDB('del',DAY+x.name);
 await sessionDB('del',INDEX)
}
function daily(){
 let busy=false;
 const go=async()=>{
  if(busy||!env.cloud()||!env.synced()||localStorage.getItem(DONE)===today())return;
  busy=true;const day=today();
  try{await moveUp();await snapshot(day);localStorage.setItem(DONE,day)}catch{}finally{busy=false}
 };
 setTimeout(go,15000);setInterval(go,120000)
}
const idOf=x=>String(x?.key??x?.created??JSON.stringify([x?.page,x?.quote,x?.source,x?.lang,x?.at]));
const same=(a,b)=>{if(a===b)return true;if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;const k=Object.keys(a);return k.length===Object.keys(b).length&&k.every(x=>Object.hasOwn(b,x)&&same(a[x],b[x]))};
function mergeBack(old,now){
 // 编号相同的几条各算各的，不并成一条
 const ids=arr=>{const n=new Map();return (arr||[]).map(x=>{const id=idOf(x),i=n.get(id)||0;n.set(id,i+1);return [id+'~'.repeat(i),x]})};
 const list=(a,b)=>[...new Map([...ids(b),...ids(a)]).values()];
 // 撤销删除：旧笔记回来时，删除标记也要一起拿掉
 if(Array.isArray(old)&&Array.isArray(now))return list(old,now.filter(x=>!(x.hidden&&x.from&&!old.some(y=>idOf(y)===idOf(x)))));
 if(old?.cards&&now?.cards)return {...now,...old,cards:list(old.cards,now.cards),updated:Date.now()};
 if(old&&typeof old==='object'&&!Array.isArray(old)&&'updated' in old)return {...old,updated:Date.now()};
 return old
}
function nameKey(k){
 const x=k.replace('thesis:v1:',''),ch=id=>chapterList().find(c=>c.id===id)?.title||id,doc=id=>byId(id)?.title||id;
 let m;
 if(m=x.match(/^chapter:(.*)$/))return '章节材料：'+ch(m[1]);
 if(m=x.match(/^paper:(.*)$/))return '论文：'+(read(k,null)?.title||m[1]);
 if(m=x.match(/^cites:(.*)$/))return '引文核对：'+(read('thesis:v1:paper:'+m[1],null)?.title||m[1]);
 if(m=x.match(/^booknote:(.*)$/))return '全书笔记：'+doc(m[1]);
 if(m=x.match(/^bookmap:(.*)$/))return '读书导图：'+doc(m[1]);
 const fixed={jot:'随手记',rank60:'文献重要程度',outline:'章节名',project:'论文进度',claims:'论点补的依据',timeline:'年表里你加的',voicemap:'说唱图',names:'译名里你加的'};
 if(fixed[x])return fixed[x];
 if(m=x.match(/^(.*):(\d+)$/))return '批注：'+doc(m[1])+(+m[2]?'（第 '+(+m[2]+1)+' 版本）':'');
 return x
}
function compare(old,now){
 return Object.keys(old).filter(k=>!same(old[k],now[k])).map(k=>{
  const a=old[k],b=now[k];let what='';
  if(Array.isArray(a)){
   const B=new Map(live(b).map(x=>[idOf(x),x])),gone=live(a).filter(x=>!B.has(idOf(x))),diff=live(a).filter(x=>B.has(idOf(x))&&!same(x,B.get(idOf(x)))),more=live(b).length-(live(a).length-gone.length);
   if(!gone.length&&!diff.length)return null;
   what=[gone.length?gone.length+' 条现在没有了':'',diff.length?diff.length+' 条后来改过':'',more>0?'之后新写的 '+more+' 条会保留':''].filter(Boolean).join('，');
   return {k,what,peek:[...gone,...diff].slice(0,12).map(x=>plain19(x.body||'')||'仅高亮：'+String(x.quote||'').slice(0,80))}
  }
  const text=v=>v==null?'':typeof v==='string'?v:v.html?v.html.replace(/<[^>]+>/g,''):v.text!=null?v.text+(v.cards?'':''):JSON.stringify(v);
  const A=text(a).length,C=text(b).length;
  if(a?.cards){const B=new Set((b?.cards||[]).map(idOf)),gone=a.cards.filter(x=>!B.has(idOf(x)));what=[gone.length?gone.length+' 条材料现在没有了':'',a.text!==b?.text||!same(a.sections||{},b?.sections||{})?'章节笔记后来改过':''].filter(Boolean).join('，')||'材料的写法或顺序后来改过'}
  else what=b==null?'现在没有了':'后来改过：当时 '+A+' 字，现在 '+C+' 字';
  return {k,what,peek:[plain19(text(a)).replace(/\s+/g,' ').slice(0,400)].filter(Boolean)}
 }).filter(Boolean)
}
function openRestore(title,old){
 const box=h('div',{class:'bk107-list'}),dlg=h('dialog',{class:'cite bk107','aria-label':'恢复笔记'},h('header',{class:'cite88-head'},h('h2',{},title),btn('×',()=>dlg.close(),{class:'cite88-x','aria-label':'关闭'})),box);
 const put=async keys=>{
  const stamp=Date.now();
  try{await snapshot('before-'+stamp,'恢复之前')}catch{message('没能先把现在的笔记存上云端，所以没有恢复。');return}
  const now=noteData();
  if(!keys.every(k=>save(k,mergeBack(structuredClone(old[k]),now[k])))){message('没有全部写进去，请看备份列表里的“恢复之前”。');return}
  env.refresh();dlg.close();message(keys.length>1?'已恢复 '+keys.length+' 项':'已恢复');route()
 };
 const rows=compare(old,noteData());
 if(!rows.length)box.append(h('p',{class:'bk107-none'},'和现在的笔记一样，没有要恢复的。'));
 for(const x of rows)box.append(h('details',{},h('summary',{},h('span',{},h('b',{},nameKey(x.k)),h('small',{},x.what)),btn('恢复这一项',e=>{e.preventDefault();put([x.k])})),h('ul',{},x.peek.map(t=>h('li',{},t)))));
 if(rows.length>1)box.append(h('footer',{class:'cite88-foot'},btn('全部恢复',()=>put(rows.map(x=>x.k)),{class:'cite88-primary'})));
 dlg.onclick=e=>{if(e.target===dlg)dlg.close()};dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal()
}
function backupView(){
 const box=h('section',{class:'bk107-page'},h('h2',{},'每天的备份')),needOpen='进入完整书库后，这里会列出每天的备份。',list=h('div',{class:'bk107-days'},h('p',{class:'bk107-none'},env.cloud()?'正在载入…':needOpen));box.append(list);
 // 两台设备改了同一处时，没有留下的那一份
 (async()=>{
  const rows=await (await cloud()).drafts();if(!rows.length)return;
  box.append(h('h2',{},'两台设备同时改过的'),h('div',{class:'bk107-days'},rows.map(x=>h('div',{class:'bk107-day'},h('b',{},x.mine?'这台设备的那份':'另一台设备的那份'),h('span',{},new Date(x.time).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})),h('span',{},x.count+' 处不同'),btn('查看和恢复',async()=>{try{openRestore('没有留下的那份笔记',await x.open())}catch{message('这一份读不出来。')}})))))
 })().catch(()=>{});
 const pick=h('input',{type:'file',accept:'.json',hidden:true,onchange:async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{let j=JSON.parse(await f.text());if(j.format==='thesis-notes-enc-v1')j={format:'thesis-notes-v1',data:await (await cloud()).openBox(j.box)};if(j.format!=='thesis-notes-v1'||!j.data||Object.keys(j.data).some(k=>!k.startsWith('thesis:v1:')))throw 0;openRestore(f.name.replace(/\.json$/,''),S24().validate(j.data))}catch{message('这不是工作台的笔记备份。')}
 }});
 const draw=async()=>{
  let H;try{H=(await history()).data}catch{list.replaceChildren(h('p',{class:'bk107-none'},env.cloud()?'云端备份没有载入，联网后再打开。':needOpen));return}
  const rows=H.days;
  list.replaceChildren(...rows.map(x=>h('div',{class:'bk107-day'},h('b',{},x.label?x.label:x.name),h('span',{},new Date(x.time).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+' 存'),h('span',{},x.notes+' 条批注'),btn('查看和恢复',async()=>{try{openRestore(x.label?'恢复之前的笔记':x.name+' 的笔记',S24().dayData(H,x.name))}catch{message('这份备份读不出来。')}}))));
  if(!rows.length)list.append(h('p',{class:'bk107-none'},'还没有备份。'))
 };
 draw();
 box.append(h('div',{class:'data-row'},btn('现在存一份',async()=>{const n=today()+' '+new Date().toTimeString().slice(0,5).replace(':','.');const ok=await snapshot(n).catch(()=>false);message(ok?'已存到云端':'没有存成');draw()}),btn('从备份文件恢复',()=>pick.click()),pick));
 return box
}

/* ---------- 论点和依据 ---------- */
const CLAIMS='thesis:v1:claims';
const claimId=t=>{let a=5381;for(const c of fold2(t))a=(a*33^c.codePointAt(0))>>>0;return a.toString(36)};
function fold2(t){return String(t||'').replace(/[\s，。；：、“”‘’（）()《》〈〉,.;:!?？！→=＝-]+/g,'')}
const scoreKinds=['总谱','缩谱','手稿'];
function allNotes(id,v){return read(code(id,v),[]).concat(env.extraNotes(id,v)).filter(x=>!x.hidden)}
function claimsOf(s,sec,data){
 const part=data?.parts?.[s.id];if(!part)return [];
 const keys=s.sections?.length?(sec?[String(sec)]:s.sections.map((_,i)=>String(i+1))):['0'];
 const mine=read(CLAIMS,{});
 return keys.map(k=>({k,title:s.sections?.length?s.sections[+k-1]:'',rows:(part.sections?.[k]?.nodes||[]).map(n=>{const id=s.id+'/'+k+'/'+claimId(n.t);return {...n,id,src:n.src||[],add:(mine[id]?.src||[]).filter(x=>!x.hidden)}}),
  lost:Object.entries(mine).filter(([id,x])=>id.startsWith(s.id+'/'+k+'/')&&!(part.sections?.[k]?.nodes||[]).some(n=>id.endsWith('/'+claimId(n.t)))&&x.src?.some(y=>!y.hidden)).map(([id,x])=>({id,...x}))}))
}
function sourceBox(id,v,p,label,remove){
 const d=byId(id),notes=d?allNotes(id,v).filter(x=>+x.page===+p):[];
 const q=notes.map(x=>quoteText(x)).filter(Boolean).slice(0,2);
 return h('div',{class:'cl107-src'},
  h('a',{href:slug(id,{v:v+1,p})},h('i',{},scoreKinds.includes(d?.kind)?'谱例':'文献'),h('b',{},shortName(d,id)),label?h('span',{},label):null),
  remove?btn('移除',remove,{class:'cl107-x'}):null,
  q.map(t=>h('blockquote',{title:t},t.length>150?t.slice(0,150)+'…':t)))
}
function addSource(c){
 const docs=env.formal(),input=h('input',{type:'search',placeholder:'题名或作者','aria-label':'找文献'}),found=h('div',{class:'ch-found cl107-found'}),page=h('input',{type:'number',min:1,placeholder:'工作台里的页','aria-label':'页'}),label=h('input',{placeholder:'写成什么，如 印页 186','aria-label':'页码说明'});
 let chosen=null,filled='';
 const draw=()=>{const q=input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);found.replaceChildren(...docs.filter(d=>q.every(t=>env.norm(d.title+' '+(d.author||'')+' '+(d.year||'')).includes(env.norm(t)))).slice(0,24).map(d=>h('button',{type:'button','aria-pressed':String(d===chosen),onclick:()=>{chosen=d;input.value=d.title;if(!page.value||page.value===filled)page.value=filled=String(env.resume(d).p||'');draw()}},h('b',{},d.title),h('small',{},[d.author,d.year].filter(Boolean).join('，')))))};
 input.oninput=()=>{chosen=null;draw()};draw();
 const dlg=h('dialog',{class:'cite ch-modal'},h('h2',{},'补依据'),h('blockquote',{},c.t),input,found,page,label,h('div',{},btn('取消',()=>dlg.close()),btn('保存',()=>{
  if(!chosen||!(+page.value>0)){message('选一份文献，再填页。');return}
  const all=read(CLAIMS,{}),row=all[c.id]||{t:c.t,src:[]};row.src.push({key:crypto.randomUUID(),doc:chosen.id,v:(env.resume(chosen).v||1)-1,p:+page.value,label:label.value.trim()});all[c.id]=row;
  if(save(CLAIMS,all)){dlg.close();route()}
 },{class:'wb-btn'})));
 dlg.onclick=e=>{if(e.target===dlg)dlg.close()};dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal()
}
function claimsView(s,sec,data){
 if(!data)return h('p',{class:'loading'},'正在载入…');
 const groups=claimsOf(s,sec,data),all=groups.flatMap(g=>g.rows),none=all.filter(c=>!c.src.length&&!c.add.length).length;
 const box=h('div',{class:'cl107'});
 if(!all.length){box.append(h('p',{class:'ch-none'},'这里还没有论点。'));return box}
 const only=btn('只看缺依据的',()=>{const on=box.classList.toggle('only-none');only.setAttribute('aria-pressed',String(on))},{'aria-pressed':'false',...(none?{}:{disabled:true})});
 box.append(h('div',{class:'cl107-bar'},h('span',{},all.length+' 条论点'),h('span',{class:none?'is-none':''},none+' 条还没有依据'),only));
 const drop=(id,key)=>()=>{const m=read(CLAIMS,{});for(const x of m[id]?.src||[])if(x.key===key)x.hidden=true;if(save(CLAIMS,m))route()};
 for(const g of groups){
  if(!g.rows.length&&!g.lost.length)continue;
  const t=h('div',{class:'cl107-table',role:'table'});
  for(const c of g.rows){
   const empty=!c.src.length&&!c.add.length;
   t.append(h('div',{class:'cl107-row'+(empty?' is-none':''),role:'row'},
    h('div',{class:'cl107-claim',role:'cell'},h('p',{},c.t),h('small',{},[statusName[c.s]||'',c.who==='mine'?'你的判断':c.who==='lead'?'我提的线索':''].filter(Boolean).join('　'))),
    h('div',{class:'cl107-srcs',role:'cell'},c.src.map(([id,v,p,label])=>sourceBox(id,v,p,label)),c.add.map(x=>sourceBox(x.doc,x.v,x.p,x.label,drop(c.id,x.key))),empty?h('em',{},'还没有依据'):null,btn('＋ 补依据',()=>addSource(c),{class:'cl107-add'}))))
  }
  for(const x of g.lost)t.append(h('div',{class:'cl107-row',role:'row'},h('div',{class:'cl107-claim'},h('p',{},x.t),h('small',{},'这条论点后来改写了，你补的依据还在')),h('div',{class:'cl107-srcs'},x.src.filter(y=>!y.hidden).map(y=>sourceBox(y.doc,y.v,y.p,y.label,drop(x.id,y.key))))));
  box.append(h('section',{class:'ch-sec'},g.title&&!sec?h('h2',{},g.title,h('small',{},g.rows.length+' 条')):null,t))
 }
 return box
}

/* ---------- 年表 ---------- */
const TIME='thesis:v1:timeline',NAMES='thesis:v1:names';
function layered(key,seed){const m=read(key,{});return [...(seed||[]).map(x=>({...x,...(m.edit?.[x.id]||{}),seed:true})),...(m.added||[])].filter(x=>!x.hidden)}
function keep(key,x,patch){
 const m=read(key,{});
 if(x?.seed){m.edit||={};m.edit[x.id]={...(m.edit[x.id]||{}),...patch}}
 else if(x){m.added=(m.added||[]).map(y=>y.key===x.key?{...y,...patch,updated:Date.now()}:y)}
 else{m.added=[...(m.added||[]),{key:crypto.randomUUID(),id:crypto.randomUUID(),...patch,created:Date.now()}]}
 return save(key,m)
}
function form(title,fields,x,key){
 const els=fields.map(([k,name,area])=>[k,h(area?'textarea':'input',{placeholder:name,'aria-label':name,...(area?{rows:3}:{})})]);
 for(const [k,el] of els)el.value=Array.isArray(x?.[k])?x[k].join('、'):x?.[k]||'';
 const dlg=h('dialog',{class:'cite ch-modal'},h('h2',{},title),fields.map(([k,name],i)=>h('label',{class:'tb107-field'},h('span',{},name),els[i][1])),h('div',{},x?btn('删掉',e=>{if(e.target.textContent==='删掉'){e.target.textContent='确认删掉';return}if(keep(key,x,{hidden:true})){dlg.close();route()}}):null,btn('取消',()=>dlg.close()),btn('保存',()=>{
  const v=Object.fromEntries(els.map(([k,el])=>[k,el.value.trim()]));
  if(!v[fields[0][0]]||!v[fields[1][0]]){message('前两项要填。');return}
  if('date' in v)v.at=(v.date.match(/\d{4}(?:-\d{1,2})?(?:-\d{1,2})?/)||['9999'])[0].split('-').map((n,i)=>i?n.padStart(2,'0'):n).join('-');
  if('zh' in v){v.zh=v.zh.split(/[、,，;；\/]+/).map(t=>t.trim()).filter(Boolean);if(!v.zh.length){message('前两项要填。');return}}
  if(keep(key,x,v)){dlg.close();route()}
 },{class:'wb-btn'})));
 dlg.onclick=e=>{if(e.target===dlg)dlg.close()};dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal()
}
const srcLinks=src=>(src||[]).filter(x=>byId(x[0])).map(([id,v,p,label])=>h('a',{href:slug(id,{v:v+1,p})},shortName(byId(id),id),label?h('span',{},label):null));
function timeView(){
 const F=[['date','日期，如 1917-05-11'],['text','发生了什么',1],['kind','类别'],['from','出处'],['note','存疑处',1]];
 const rows=layered(TIME,table().time).map(x=>({...x,at:String(x.at||'9999')})).sort((a,b)=>a.at<b.at?-1:a.at>b.at?1:0),kinds=[...new Set(rows.map(x=>x.kind).filter(Boolean))];
 const list=h('div',{class:'tb107-time'});let year='';
 for(const x of rows){const y=x.at.slice(0,4);if(y!==year){year=y;list.append(h('h2',{},/^\d{4}$/.test(y)&&y!=='9999'?y:'日期不明'))}
  list.append(h('div',{class:'tb107-ev','data-k':x.kind||''},h('b',{},x.date),h('i',{},x.kind||''),h('div',{},h('p',{},x.text),x.note?h('p',{class:'tb107-note'},x.note):null,h('div',{class:'tb107-src'},srcLinks(x.src),x.from?h('span',{},x.from):null)),btn('改',()=>form('修改这一条',F,x,TIME),{class:'tb107-edit'})))}
 const chips=h('div',{class:'tb107-chips'},['全部',...kinds].map((k,i)=>btn(k,e=>{for(const b of chips.children)b.setAttribute('aria-pressed',String(b===e.target));for(const el of list.querySelectorAll('.tb107-ev'))el.hidden=i>0&&el.dataset.k!==k;for(const y of list.querySelectorAll('h2')){let n=y.nextElementSibling,on=false;while(n&&n.tagName!=='H2'){on||=!n.hidden;n=n.nextElementSibling}y.hidden=!on}},{'aria-pressed':String(!i)})));
 return h('main',{class:'ch-main ch-clean-main tb107'},h('div',{class:'ch-heading'},h('h1',{},'创作与版本年表'),btn('＋ 加一条',()=>form('加一条',F,null,TIME))),chips,list)
}

/* ---------- 译名表 ---------- */
function corpora(){
 const out=[],data=noteData(),text=t=>new DOMParser().parseFromString(t,'text/html').body.textContent.replace(/\s+/g,' ');
 for(const [k,v] of Object.entries(data))if(k.startsWith('thesis:v1:paper:')&&v?.html)out.push({name:v.title||'论文',paper:true,text:text(v.html)});
 const mine=[];
 for(const [k,v] of Object.entries(data)){if(k.includes(':paper:')||k===NAMES||k===TIME)continue;if(Array.isArray(v))for(const x of live(v))mine.push(plain19(x.body||''));else if(k.includes(':booknote:'))mine.push(plain19(v?.text||''));else if(k.includes(':bookmap:'))mine.push(text(v?.html||''))}
 out.push({name:'笔记',text:mine.join('\n')});return out
}
function countForms(forms,text){
 const n=Object.fromEntries(forms.map(f=>[f,[]])),re=new RegExp([...forms].sort((a,b)=>b.length-a.length).map(f=>f.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
 for(const m of text.matchAll(re))n[m[0]].push(m.index);return n
}
function namesView(){
 const F=[['orig','原文'],['zh','译名，第一个是选定的，其余用顿号隔开'],['kind','类别'],['from','出处'],['note','说明',1]];
 const texts=corpora(),papers=texts.filter(x=>x.paper),notes=texts.filter(x=>!x.paper);
 const rows=layered(NAMES,table().names).filter(x=>x.zh?.length),t=h('div',{class:'tb107-names',role:'table'},h('div',{class:'tb107-nm tb107-th',role:'row'},['原文','选定译名','论文里的写法','笔记里的写法','依据',''].map(x=>h('span',{role:'columnheader'},x))));
 const uses=(forms,group)=>{
  const cell=h('span',{class:'tb107-uses',role:'cell'});
  const sum=Object.fromEntries(forms.map(f=>[f,[]]));
  for(const x of group){const c=countForms(forms,x.text);for(const f of forms)for(const i of c[f])sum[f].push([x.name,x.text.slice(Math.max(0,i-16),i),f,x.text.slice(i+f.length,i+f.length+16)])}
  for(const f of forms)if(sum[f].length)cell.append(h('button',{type:'button',class:f===forms[0]?'':'is-other',onclick:()=>{
   const dlg=h('dialog',{class:'cite bk107'},h('header',{class:'cite88-head'},h('h2',{},f+'，'+sum[f].length+' 处'),btn('×',()=>dlg.close(),{class:'cite88-x','aria-label':'关闭'})),h('ul',{class:'tb107-kwic'},sum[f].slice(0,200).map(([n,a,b,c])=>h('li',{},h('small',{},n),a,h('mark',{},b),c))));
   dlg.onclick=e=>{if(e.target===dlg)dlg.close()};dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal()}},f,h('b',{},sum[f].length)));
  return cell
 };
 for(const kind of [...new Set(rows.map(x=>x.kind||'其他'))]){
  t.append(h('h2',{},kind));
  for(const x of rows.filter(y=>(y.kind||'其他')===kind))t.append(h('div',{class:'tb107-nm',role:'row'},h('span',{role:'cell',lang:'de'},x.orig),h('b',{role:'cell'},x.zh[0]),uses(x.zh,papers),uses(x.zh,notes),h('span',{class:'tb107-src',role:'cell'},srcLinks(x.src),x.from?h('span',{},x.from):null,x.note?h('small',{},x.note):null),btn('改',()=>form('修改译名',F,x,NAMES),{class:'tb107-edit'})))
 }
 return h('main',{class:'ch-main ch-clean-main tb107'},h('div',{class:'ch-heading'},h('h1',{},'译名表'),btn('＋ 加一条',()=>form('加一条',F,null,NAMES))),t)
}
// 搜一个写法时，同一行的其他写法也算。医生、神父这类平常词只在自己被搜时用，不由别的词带出来
const COMMON=new Set(['医生','神父','修道院长','丑角','情节剧','说话者']),LATIN={'Ser Matteo del Sarto':'Matteo','Abbate Cospicuo':'Cospicuo','Dottor Bombasto':'Bombasto'};
function forms(word){
 const w=env.norm(word);if(w.length<2)return [];
 for(const x of layered(NAMES,table().names)){
  const orig=x.orig.replace(/（.*$/,'').trim(),latin=LATIN[orig]||(/^\S+$/.test(orig)?orig:x.kind==='人物'?orig.split(' ').pop():''),all=[...(x.zh||[]),latin].filter(f=>f&&!/\s/.test(f));
  if(all.some(f=>env.norm(f)===w))return all.filter((f,i)=>env.norm(f)!==w&&!COMMON.has(f)&&all.indexOf(f)===i&&!all.some(g=>g!==f&&!COMMON.has(g)&&env.norm(f).includes(env.norm(g)))&&!env.norm(f).includes(w))
 }
 return []
}
const tool=name=>name==='time'?timeView():name==='names'?namesView():null;

/* ---------- 导出 Word ---------- */
const xml=s=>String(s??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const crcT=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^n>>>1:n>>>1;return n>>>0});
const crc=b=>{let c=~0;for(const x of b)c=crcT[(c^x)&255]^c>>>8;return ~c>>>0};
async function pack(files){
 const E=new TextEncoder(),parts=[],dir=[];let at=0;
 for(const [name,text] of files){
  const raw=typeof text==='string'?E.encode(text):text,n=E.encode(name),z=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
  const mk=(sig,size)=>{const b=new DataView(new ArrayBuffer(size));b.setUint32(0,sig,true);return b},c=crc(raw);
  const a=mk(0x04034b50,30);a.setUint16(4,20,true);a.setUint16(6,0x800,true);a.setUint16(8,8,true);a.setUint16(12,0x5a21,true);a.setUint32(14,c,true);a.setUint32(18,z.length,true);a.setUint32(22,raw.length,true);a.setUint16(26,n.length,true);
  const d=mk(0x02014b50,46);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,0x800,true);d.setUint16(10,8,true);d.setUint16(14,0x5a21,true);d.setUint32(16,c,true);d.setUint32(20,z.length,true);d.setUint32(24,raw.length,true);d.setUint16(28,n.length,true);d.setUint32(42,at,true);
  parts.push(a.buffer,n,z);dir.push(d.buffer,n);at+=30+n.length+z.length
 }
 const size=dir.reduce((n,x)=>n+x.byteLength,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,size,true);e.setUint32(16,at,true);
 return new Blob([...parts,...dir,e.buffer],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})
}
function pageOf(id,v,p,label=''){
 const s=String(label||''),m=s.match(/(?:原页|印页|预发本第?|\bS\.|\bpp?\.)\s*([0-9ivxlc]+(?:\s*[-–—]\s*[0-9]+)?)/i);
 if(id==='knyt')return {cite:'',say:'预发本第 '+(m?m[1]:p)+' 页'};
 if(m)return {cite:m[1].replace(/\s/g,''),say:s.replace(m[0],'').replace(/^[\s，,·]+|[\s，,·]+$/g,'')};
 if(id==='1918'&&!v&&p>7)return {cite:String(p-7),say:s};
 const off=env.offset(id);if(off!=null&&!s)return {cite:String(p-off),say:''};
 return {cite:'',say:s||'工作台第 '+p+' 页'}
}
async function chapterDocx(s,data,all=true){
 const notes=[],used=new Map();
 const run=(t,o='')=>String(t).split('\n').map((x,i)=>'<w:r>'+(o?'<w:rPr>'+o+'</w:rPr>':'')+(i?'<w:br/>':'')+'<w:t xml:space="preserve">'+xml(x)+'</w:t></w:r>').join('');
 const para=(inner,style='')=>'<w:p>'+(style?'<w:pPr><w:pStyle w:val="'+style+'"/></w:pPr>':'')+inner+'</w:p>';
 // 用空格摆的示意图：量出每段字在网页里的横向位置，换成制表位；字不小于 9 磅，放不下的长句按缩进换行
 const pen=document.createElement('canvas').getContext('2d');pen.font='16px '+(getComputedStyle(document.body).getPropertyValue('--db-sans')||'sans-serif');
 const GAP=/[ \u00a0\u3000]{3,}|\t+/;
 const prose=(text,end='',style='')=>{
  const lines=String(text).replace(/\*\*/g,'').split('\n'),out=[];
  for(let i=0;i<lines.length;){
   const flat=!GAP.test(lines[i].trimEnd());let j=i;while(j<lines.length&&!GAP.test(lines[j].trimEnd())===flat)j++;
   const part=lines.slice(i,j),tail=j===lines.length?end:'';i=j;
   if(flat){const t=part.join('\n').replace(/^\n+|\n+$/g,'');if(t||tail)out.push(para((t?run(t):'')+tail,style));continue}
   const rows=part.map(l=>{l=l.trimEnd();const bits=[];let at=0;for(const m of l.matchAll(/[ \u00a0\u3000]{3,}|\t+/g)){if(m.index>at)bits.push([at,l.slice(at,m.index)]);at=m.index+m[0].length}if(at<l.length)bits.push([at,l.slice(at)]);return bits.map(([a,t])=>[pen.measureText(l.slice(0,a)).width,t,pen.measureText(t).width])});
   const wide=Math.max(1,...rows.map(b=>{const [x,,w]=b.at(-1)||[0,'',0];return x+(b.length>1?w:Math.min(w,48))})),k=Math.max(.5625,Math.min(.75,415/wide)),size=Math.round(16*k*2);
   const far=Math.max(1,...rows.filter(b=>b.length&&(b.at(-1)[0]+b.at(-1)[2])*k>415).map(b=>b.at(-1)[0])),kp=Math.min(k,300/far,400/wide),at=x=>Math.round(x*kp*20);
   rows.forEach((bits,n)=>{const last=bits.length?at(bits.at(-1)[0]):0,first=bits.length===1?0:last;
    out.push('<w:p><w:pPr><w:pStyle w:val="Diagram"/>'+(bits.length>1?'<w:tabs>'+bits.filter(b=>b[0]>0).map(b=>'<w:tab w:val="left" w:pos="'+at(b[0])+'"/>').join('')+'</w:tabs>':'')+'<w:ind w:left="'+last+'" w:hanging="'+first+'"/></w:pPr>'+bits.map(([x,t])=>(x>0&&bits.length>1?'<w:r><w:tab/></w:r>':'')+run(t,'<w:sz w:val="'+size+'"/>')).join('')+(n===rows.length-1?tail:'')+'</w:p>')})
  }
  return out.join('')
 };
 const cite=(id,v,p,label)=>{
  const d=byId(id);if(!d)return run('（'+id+'）');
  const r=record(d),at=pageOf(id,v,p,label),out=r?format(r,{page:at.cite,id}):env.oldCite(d,at.cite);
  if(!used.has(id))used.set(id,r?format(r,{id}).gbt:env.oldCite(d,'').gbt);
  notes.push([out.gbt.replace(r&&!at.cite&&r.pp?new RegExp('[:：]\\s*'+dash(r.pp).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\.$'):/$^/,'.'),at.say].filter(Boolean).join('（')+(at.say?'）':''));
  return '<w:r><w:rPr><w:rStyle w:val="FootnoteReference"/></w:rPr><w:footnoteReference w:id="'+(notes.length+1)+'"/></w:r>'
 };
 const body=[para(run(s.title),'Title')],ch=chapterData(s.id),groups=claimsOf(s,0,data),docs=new Map();
 if(ch.text?.trim())body.push(para(run('本章笔记'),'Heading1'),...ch.text.trim().split(/\n+/).map(t=>para(run(plain19(t)))));
 const secs=s.sections?.length?[[0,''],...s.sections.map((t,i)=>[i+1,t])]:[[0,'']]; // 归到全章、没分节的材料放在最前面
 for(const [k,title] of secs){
  if(title)body.push(para(run(title),'Heading1'));
  const g=groups.find(x=>x.k===String(k)),own=k&&ch.sections?.[k]?.trim();
  if(own)body.push(para(run('本节笔记'),'Heading2'),...own.split(/\n+/).map(t=>para(run(plain19(t)))));
  if(g?.rows.length)body.push(para(run('论点与依据'),'Heading2'));
  for(const c of g?.rows||[]){
   const src=[...c.src,...c.add.map(x=>[x.doc,x.v,x.p,x.label])];
   body.push(para(run(c.t)+src.map(x=>cite(...x)).join(run(', ','<w:vertAlign w:val="superscript"/>'))+run('　'+[statusName[c.s],src.length?'':'缺依据'].filter(Boolean).join('，'),'<w:color w:val="808080"/><w:sz w:val="20"/>'),'ListParagraph'));
  }
  const cards=!all?[]:ch.cards.filter(c=>(secs[+c.section||0]?+c.section||0:0)===k&&env.visible(c)&&(c.text?.trim()||c.quote?.trim()||c.excerpt?.trim()));
  if(cards.length)body.push(para(run(title?'归入本节的材料':'归入本章的材料'),'Heading2'));
  for(const c of cards){if(c.quote)body.push(para(run(quoteText(c))+cite(c.doc,c.v,c.p,c.label),'Quote'));const t=[...new Set([c.excerpt,c.text].filter(Boolean).map(x=>plain19(x).trim()))].filter(x=>x!==quoteText(c).trim()).join('\n');if(t)body.push(prose(t,c.quote?'':cite(c.doc,c.v,c.p,c.label)))}
 }
 if(all)for(const c of ch.cards)if(env.visible(c)&&byId(c.doc))docs.set(c.doc,new Set([...(docs.get(c.doc)||[]),c.v||0]));
 if(all)for(const g of groups)for(const c of g.rows)for(const [id,v] of c.src)if(byId(id))docs.set(id,new Set([...(docs.get(id)||[]),v]));
 const quoted=[];
 for(const [id,vs] of docs)for(const v of vs){
  const inCh=x=>{const z=[...(x.scopes||[]),x.scope].filter(y=>y?.kind==='chapter');return !z.length||z.some(y=>y.id===s.id)};
  const mine=allNotes(id,v).filter(x=>inCh(x)&&(plain19(x.body||'').trim()||x.quote)).sort((a,b)=>a.page-b.page);
  if(mine.length)quoted.push(para(run(byId(id).title),'Heading2'),...mine.flatMap(x=>{const o=x.lang==='translation'&&x.origin?.quote?quoteText(x.origin).trim():'',q=[quoteText(x).trim(),o].filter(Boolean).join('\n'),b=plain19(x.body||'').trim();return [q?para(run(q)+cite(id,v,x.page,x.label),'Quote'):'',b?prose(b,q?'':cite(id,v,x.page,x.label)):'']}))
 }
 if(quoted.length)body.push(para(run('摘录与批注'),'Heading1'),...quoted);
 for(const id of docs.keys())if(!used.has(id)){const d=byId(id),r=record(d);used.set(id,r?format(r,{id}).gbt:env.oldCite(d,'').gbt)}
 const refs=[...used.values()],zhs=refs.filter(x=>han(x[0])).sort((a,b)=>a.localeCompare(b,'zh-CN')),ens=refs.filter(x=>!han(x[0])).sort((a,b)=>a.localeCompare(b,'en'));
 if(refs.length)body.push(para(run('参考文献'),'Heading1'),...[...zhs,...ens].map(x=>para(run(x),'Bibliography')));
 const W='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"',H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
 const font='<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="宋体"/>';
 const st=(id,name,p,r,type='paragraph',base='Normal')=>'<w:style w:type="'+type+'" w:styleId="'+id+'"><w:name w:val="'+name+'"/>'+(base&&type==='paragraph'?'<w:basedOn w:val="'+base+'"/>':'')+(type==='paragraph'?'<w:qFormat/>':'')+(p?'<w:pPr>'+p+'</w:pPr>':'')+(r?'<w:rPr>'+r+'</w:rPr>':'')+'</w:style>';
 const hei='<w:rFonts w:eastAsia="黑体"/><w:b/>';
 const styles=H+'<w:styles '+W+'><w:docDefaults><w:rPrDefault><w:rPr>'+font+'<w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="en-US" w:eastAsia="zh-CN"/></w:rPr></w:rPrDefault></w:docDefaults>'
  +'<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:line="360" w:lineRule="auto"/><w:ind w:firstLineChars="200" w:firstLine="480"/><w:jc w:val="both"/></w:pPr></w:style>'
  +st('Title','Title','<w:spacing w:after="240"/><w:ind w:firstLineChars="0" w:firstLine="0"/><w:jc w:val="center"/>',hei+'<w:sz w:val="36"/>')
  +st('Heading1','heading 1','<w:keepNext/><w:spacing w:before="320" w:after="120"/><w:ind w:firstLineChars="0" w:firstLine="0"/><w:jc w:val="left"/><w:outlineLvl w:val="0"/>',hei+'<w:sz w:val="30"/>')
  +st('Heading2','heading 2','<w:keepNext/><w:spacing w:before="200" w:after="80"/><w:ind w:firstLineChars="0" w:firstLine="0"/><w:jc w:val="left"/><w:outlineLvl w:val="1"/>',hei+'<w:sz w:val="26"/>')
  +st('ListParagraph','List Paragraph','<w:numPr><w:numId w:val="1"/></w:numPr><w:ind w:left="480" w:hanging="480" w:firstLineChars="0"/>','')
  +st('Quote','Quote','<w:spacing w:before="60" w:after="60"/><w:ind w:left="480" w:right="480" w:firstLineChars="0" w:firstLine="0"/>','<w:rFonts w:eastAsia="楷体"/>')
  +st('Bibliography','Bibliography','<w:ind w:left="480" w:hanging="480" w:firstLineChars="0"/><w:jc w:val="left"/>','')
  +st('Diagram','Diagram','<w:spacing w:line="300" w:lineRule="auto"/><w:ind w:firstLineChars="0" w:firstLine="0"/><w:jc w:val="left"/>','')
  +st('FootnoteText','footnote text','<w:spacing w:line="240" w:lineRule="auto"/><w:ind w:firstLineChars="0" w:firstLine="0"/><w:jc w:val="left"/>','<w:sz w:val="18"/>')
  +'<w:style w:type="character" w:styleId="FootnoteReference"><w:name w:val="footnote reference"/><w:rPr><w:vertAlign w:val="superscript"/></w:rPr></w:style></w:styles>';
 const foot=H+'<w:footnotes '+W+'><w:footnote w:type="separator" w:id="0"><w:p><w:r><w:separator/></w:r></w:p></w:footnote><w:footnote w:type="continuationSeparator" w:id="1"><w:p><w:r><w:continuationSeparator/></w:r></w:p></w:footnote>'+notes.map((t,i)=>'<w:footnote w:id="'+(i+2)+'"><w:p><w:pPr><w:pStyle w:val="FootnoteText"/></w:pPr><w:r><w:rPr><w:rStyle w:val="FootnoteReference"/></w:rPr><w:footnoteRef/></w:r>'+run(' '+t)+'</w:p></w:footnote>').join('')+'</w:footnotes>';
 const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships/',mt='application/vnd.openxmlformats-officedocument.wordprocessingml.';
 return pack([
  ['[Content_Types].xml',H+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+[['document','document.main'],['styles','styles'],['footnotes','footnotes'],['numbering','numbering'],['settings','settings'],['footer1','footer']].map(([a,b])=>'<Override PartName="/word/'+a+'.xml" ContentType="'+mt+b+'+xml"/>').join('')+'</Types>'],
  ['_rels/.rels',H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+rel+'officeDocument" Target="word/document.xml"/></Relationships>'],
  ['word/document.xml',H+'<w:document '+W+'><w:body>'+body.join('')+'<w:sectPr><w:footerReference w:type="default" r:id="rId5"/><w:footnotePr><w:numRestart w:val="eachPage"/></w:footnotePr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1701" w:bottom="1440" w:left="1701" w:header="851" w:footer="992" w:gutter="0"/></w:sectPr></w:body></w:document>'],
  ['word/styles.xml',styles],['word/footnotes.xml',foot],
  ['word/numbering.xml',H+'<w:numbering '+W+'><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="decimal"/><w:lvlText w:val="%1."/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="480" w:hanging="480"/></w:pPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>'],
  ['word/settings.xml',H+'<w:settings '+W+'><w:footnotePr><w:footnote w:id="0"/><w:footnote w:id="1"/></w:footnotePr><w:compat><w:doNotExpandShiftReturn/><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>'],
  ['word/footer1.xml',H+'<w:ftr '+W+'><w:p><w:pPr><w:ind w:firstLineChars="0" w:firstLine="0"/><w:jc w:val="center"/></w:pPr><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>'],
  ['word/_rels/document.xml.rels',H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+['styles','footnotes','numbering','settings'].map((x,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+rel+x+'" Target="'+x+'.xml"/>').join('')+'<Relationship Id="rId5" Type="'+rel+'footer" Target="footer1.xml"/></Relationships>']
 ])
}
function exportDialog(s,b){
 const go=all=>{dlg.close();exportWord(s,b,all)};
 const dlg=h('dialog',{class:'cite ch-modal ex110','aria-label':'导出 Word'},h('h2',{},'导出 Word'),btn('论点和依据',()=>go(false),{class:'wb-btn'}),btn('全部材料，含摘录和批注',()=>go(true)),btn('取消',()=>dlg.close()));
 dlg.onclick=e=>{if(e.target===dlg)dlg.close()};dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal()
}
async function exportWord(s,b,all){
 b.disabled=true;
 try{
  const data=await env.loadOutline(),file=await chapterDocx(s,data,all),url=URL.createObjectURL(file),a=h('a',{href:url,download:s.title.replace(/[\\/:*?"<>|　\s]+/g,' ').trim()+(all?' 材料 ':' 论点 ')+today()+'.docx'});
  a.click();setTimeout(()=>URL.revokeObjectURL(url),20000);message('已导出 Word')
 }catch(e){console.error(e);message('没有导出成功。')}finally{b.disabled=false}
}
return {pack,xml,layered,keep,claimsOf,record,format,groveEntries,daily,backupView,claimsView,tool,forms,exportDialog,exportWord,chapterDocx,compare,mergeBack,snapshot,byline,authors}
};
