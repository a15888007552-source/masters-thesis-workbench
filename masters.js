/* 名师：国内西方音乐史学者的论文。左边可转的星盘，右边书目，底下刻度尺；论文正文、图表事先排好存成加密文件，笔记在 thesis:v1:m-<编号>:0 */
'use strict';
window.WorkbenchMasters=function(env){
const {h,btn,read,save}=env,docUrl=p=>'#/doc/m-'+p.id,goOn=p=>{const n=spot(p).at;return docUrl(p)+(n>1?'?v=1&p='+n:'')};
const mine=p=>(read(env.code('m-'+p.id,0),[])||[]).filter(n=>n&&!n.hidden);
const spot=p=>{const x=read('thesis:resume:m-'+p.id,null),n=x?.p||0;return{at:n,state:!n?'':n>=p.pg.length?'done':'reading'}};
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let D=null,wait=null,find='',findAt='';const P={},S={};
const load=()=>wait||=env.index().then(d=>{d.scholars.forEach(s=>S[s.id]=s);d.papers.forEach(p=>P[p.id]=p);D=d}).catch(e=>{wait=null;throw e});
const order=(a,b)=>(a.y||9999)-(b.y||9999)||(parseInt(a.iss)||0)-(parseInt(b.iss)||0)||a.t.localeCompare(b.t,'zh');
const by=id=>D.papers.filter(p=>p.who===id).sort(order),url=(...a)=>'#/masters/'+a.join('/');
const when=(y,i)=>[y?y+' 年':'',i?!/[月辑卷]/.test(i)?'第 '+i+' 期':i:''].join('');
const src=(p,showAuthor=true)=>[showAuthor&&p.au&&p.au!==S[p.who]?.name?p.au:'',p.j,when(p.y,p.iss),p.pages?'第 '+p.pages+' 页':''].filter(Boolean).join(' · ');
const at=(...a)=>{history.replaceState(history.state,'',url(...a));env.shelf(url(...a))};
const notesOf=()=>D.papers.map(p=>[p,mine(p)]).filter(x=>x[1].length).sort((a,b)=>Math.max(...b[1].map(n=>n.created||0))-Math.max(...a[1].map(n=>n.created||0))).flatMap(([p,ns])=>ns.sort((a,b)=>(a.page||1)-(b.page||1)).map(n=>[p,n]));

/* —— 十二个方向：符号取自 Bravura 制谱字体（SIL OFL） —— */
const G={"古代到文艺复兴":"M0.68 9.5C2.29 9.5 3.94 9.07 5.33 8.28C6.73 7.5 7.87 6.35 8.73 5.03C8.8 4.88 8.84 4.74 8.84 4.6C8.84 4.31 8.69 4.03 8.44 3.85C8.3 3.74 8.12 3.7 7.98 3.7C7.69 3.7 7.41 3.85 7.26 4.1C6.58 5.21 5.62 6.14 4.51 6.78C3.33 7.42 2 7.78 0.68 7.78C-1.43 7.78 -3.36 6.96 -4.83 5.49C-6.3 4.03 -7.12 2.06 -7.12 -0.02C-7.12 -2.09 -6.3 -4.03 -4.83 -5.49C-3.36 -6.96 -1.43 -7.78 0.68 -7.78C3.29 -7.78 5.73 -6.46 7.16 -4.28C7.34 -4.03 7.62 -3.88 7.91 -3.88C8.09 -3.88 8.23 -3.92 8.37 -4.03C8.62 -4.17 8.77 -4.42 8.77 -4.71C8.77 -4.88 8.69 -5.06 8.59 -5.21C6.83 -7.89 3.86 -9.5 0.68 -9.5C-1.86 -9.5 -4.26 -8.5 -6.05 -6.71C-7.84 -4.92 -8.84 -2.52 -8.84 -0.02C-8.84 2.52 -7.84 4.92 -6.05 6.71C-4.26 8.5 -1.86 9.5 0.68 9.5ZM0.75 -2.24C-0.47 -2.24 -1.47 -1.23 -1.47 -0.02C-1.47 1.23 -0.47 2.24 0.75 2.24C2 2.24 3.01 1.23 3.01 -0.02C3.01 -1.23 2 -2.24 0.75 -2.24Z",
 "巴洛克与古典":"M6.13 -4.74C4.78 -4.74 3.7 -4.13 3.7 -2.83C3.7 -1.87 4.35 -1.26 5.26 -1.26C6.52 -1.26 6.57 -2.26 7.48 -2.26C8.22 -2.26 8.91 -1.35 8.91 -0.22C8.91 1.65 7.61 2.57 6.09 2.57C4.7 2.57 3.26 1.39 1.39 -0.7C-0.74 -3.04 -2.65 -4.7 -5.48 -4.7C-8.35 -4.7 -10 -2.52 -10 0.26C-10 3.39 -8 4.74 -6.13 4.74C-4.78 4.74 -3.7 4.13 -3.7 2.83C-3.7 1.87 -4.35 1.26 -5.26 1.26C-6.52 1.26 -6.57 2.26 -7.48 2.26C-8.22 2.26 -8.91 1.35 -8.91 0.22C-8.91 -1.65 -7.61 -2.57 -6.09 -2.57C-4.7 -2.57 -3.26 -1.39 -1.39 0.7C0.74 3.04 2.65 4.7 5.48 4.7C8.35 4.7 10 2.52 10 -0.26C10 -3.39 8 -4.74 6.13 -4.74Z",
 "十九世纪音乐":"M-3.36 -4.16C-3.75 -4.16 -3.93 -3.98 -3.93 -3.59C-3.93 -3.24 -3.75 -3.07 -3.4 -3.07H-1.36C-1.15 -3.07 -1.07 -3.07 -1.07 -2.92C-1.07 -2.85 -1.11 -2.75 -1.15 -2.57L-3.36 5.14C-4.35 8.6 -4.99 9.72 -6.4 9.72C-6.85 9.72 -7.03 9.58 -7.03 9.41C-7.03 9.13 -6.71 9.3 -6.18 8.95C-5.76 8.67 -5.48 8.21 -5.48 7.65C-5.48 6.73 -6.11 6.2 -7.06 6.2C-8.12 6.2 -8.9 7.05 -8.9 8.14C-8.9 9.69 -7.73 10.5 -6.25 10.5C-3.58 10.5 -1.92 8.7 0.02 4.72C1.04 2.57 1.81 0.39 2.66 -2.57C2.66 -2.61 2.7 -2.64 2.7 -2.68C2.7 -2.75 2.98 -3.07 3.15 -3.07H5.44C5.83 -3.07 6.01 -3.24 6.01 -3.63C6.01 -3.98 5.83 -4.16 5.48 -4.16H3.36C3.12 -4.16 3.01 -4.16 3.01 -4.33C3.01 -4.44 3.05 -4.55 3.08 -4.76C3.79 -7.82 4.56 -9.69 6.32 -9.69C6.61 -9.69 6.89 -9.62 6.89 -9.41C6.89 -9.2 6.71 -9.23 6.32 -9.06C5.87 -8.84 5.58 -8.35 5.58 -7.72C5.58 -6.73 6.29 -6.24 7.17 -6.24C8.09 -6.24 8.9 -6.84 8.9 -8.14C8.9 -9.44 8.09 -10.5 5.87 -10.5C2.45 -10.5 0.55 -8.07 -0.62 -4.69C-0.79 -4.16 -0.83 -4.16 -1.32 -4.16Z",
 "二十世纪音乐":"M4.49 2.23C3.74 1.82 1.32 0.47 1.32 0C1.32 -0.94 3.54 -1.96 4.49 -2.29C4.76 -2.29 5.03 -2.23 5.3 -2.23C6.38 -2.23 7.39 -2.5 7.86 -2.9C8.2 -3.24 8.33 -4.25 8.33 -5.33C8.33 -6.48 8.13 -7.69 7.86 -8.03C7.59 -8.37 6.51 -8.5 5.36 -8.5C4.15 -8.5 2.93 -8.37 2.6 -8.03C2.33 -7.83 2.26 -6.61 2.26 -5.4C1.92 -4.65 0.84 -2.23 0.03 -2.23C-0.91 -2.23 -1.99 -4.45 -2.26 -5.4C-2.26 -6.54 -2.46 -7.76 -2.8 -8.03C-3.07 -8.37 -4.15 -8.5 -5.23 -8.5C-6.37 -8.5 -7.59 -8.37 -7.99 -8.03C-8.2 -7.89 -8.33 -6.75 -8.33 -5.53C-8.33 -4.32 -8.2 -3.1 -7.99 -2.9C-7.52 -2.5 -6.31 -2.23 -5.16 -2.23C-4.89 -2.23 -4.69 -2.29 -4.49 -2.29C-3.74 -1.89 -1.32 -0.54 -1.32 -0.07C-1.32 0.81 -3.47 1.89 -4.42 2.23H-5.09C-6.31 2.23 -7.59 2.36 -7.99 2.7C-8.2 2.9 -8.33 4.05 -8.33 5.26C-8.33 6.48 -8.2 7.69 -7.99 7.83C-7.52 8.23 -6.44 8.5 -5.3 8.5C-4.28 8.5 -3.2 8.3 -2.8 7.83C-2.39 7.49 -2.26 6.34 -2.26 5.26C-2.26 5.19 -2.19 5.06 -2.12 4.99C-1.72 4.05 -0.91 2.16 -0.03 2.16C0.84 2.16 1.99 4.32 2.26 5.26C2.26 6.48 2.33 7.62 2.6 7.83C3.07 8.23 4.15 8.5 5.3 8.5C6.38 8.5 7.39 8.3 7.86 7.83C8.2 7.49 8.33 6.48 8.33 5.4C8.33 4.25 8.13 3.04 7.86 2.7C7.52 2.36 6.31 2.23 5.16 2.23Z",
 "歌剧":"M-6.82 -10.44C-7.11 -10.44 -7.25 -10.29 -7.25 -10V10C-7.25 10.29 -7.11 10.44 -6.82 10.44H-5.03C-4.74 10.44 -4.6 10.29 -4.6 10V-10C-4.6 -10.29 -4.74 -10.44 -5.03 -10.44ZM-2.48 -10C-2.48 -10.29 -2.62 -10.44 -2.92 -10.44H-2.94C-3.23 -10.44 -3.37 -10.29 -3.37 -10V10C-3.37 10.29 -3.23 10.44 -2.94 10.44H-2.92C-2.62 10.44 -2.48 10.29 -2.48 10V0.91C-2.48 0.75 -2.38 0.77 -2.29 0.79C-1.75 0.93 -0.88 1.47 -0.45 3.82C-0.38 4.15 -0.26 4.34 -0.05 4.34C0.18 4.34 0.28 4.13 0.38 3.78C0.65 2.86 1.13 1.85 2.6 1.85C3.95 1.85 4.33 3.17 4.33 5.89C4.33 8.61 3.85 9.84 2.13 9.84C1.67 9.84 1.26 9.77 0.92 9.67C0.57 9.57 0.36 9.42 0.36 9.28C0.36 9.17 0.7 9.05 0.92 8.96C1.34 8.82 1.75 8.4 1.75 7.62C1.75 6.7 1.15 6.18 0.34 6.18C-0.55 6.18 -1.26 6.79 -1.26 7.89C-1.26 9.19 -0.11 10.5 2.36 10.5C5.76 10.5 7.25 8.11 7.25 5.96C7.25 3.09 5.68 1.1 2.92 1.1C2.31 1.1 1.92 1.2 1.65 1.29C1.44 1.35 1.23 1.39 1.05 1.27C0.76 1.08 0.3 0.42 0.3 0C0.3 -0.42 0.76 -1.08 1.05 -1.27C1.23 -1.39 1.44 -1.35 1.65 -1.29C1.92 -1.2 2.31 -1.1 2.92 -1.1C5.68 -1.1 7.25 -3.09 7.25 -5.96C7.25 -8.11 5.76 -10.5 2.36 -10.5C-0.11 -10.5 -1.26 -9.19 -1.26 -7.89C-1.26 -6.79 -0.55 -6.18 0.34 -6.18C1.15 -6.18 1.75 -6.7 1.75 -7.62C1.75 -8.4 1.34 -8.82 0.92 -8.96C0.7 -9.05 0.36 -9.17 0.36 -9.28C0.36 -9.42 0.57 -9.57 0.92 -9.67C1.26 -9.77 1.67 -9.84 2.13 -9.84C3.85 -9.84 4.33 -8.61 4.33 -5.89C4.33 -3.17 3.95 -1.85 2.6 -1.85C1.13 -1.85 0.65 -2.86 0.38 -3.78C0.28 -4.13 0.18 -4.34 -0.05 -4.34C-0.26 -4.34 -0.38 -4.15 -0.45 -3.82C-0.88 -1.47 -1.75 -0.93 -2.29 -0.79C-2.38 -0.77 -2.48 -0.75 -2.48 -0.91Z",
 "音乐史学":"M3.69 -2.67C3.69 -1.84 4.38 -1.15 5.21 -1.15C6.06 -1.15 6.73 -1.84 6.73 -2.67C6.73 -3.53 6.06 -4.19 5.21 -4.19C4.38 -4.19 3.69 -3.53 3.69 -2.67ZM-3.66 2.73C-3.66 1.9 -4.33 1.2 -5.18 1.2C-6.01 1.2 -6.71 1.9 -6.71 2.73C-6.71 3.58 -6.01 4.25 -5.18 4.25C-4.33 4.25 -3.66 3.58 -3.66 2.73ZM-3.79 -7.99C-3.63 -7.99 -3.45 -7.94 -3.37 -7.64L-3.31 -7.45C-3.13 -6.73 -2.73 -5.16 -1.36 -5.16C-1.12 -5.16 -0.88 -5.18 -0.59 -5.29C0.19 -5.56 0.48 -6.2 0.48 -6.95C0.48 -7.35 0.4 -7.77 0.27 -8.2C-0.16 -9.43 -1.95 -9.89 -3.31 -9.89C-5.18 -9.89 -7.29 -7.59 -7.29 -4.94C-7.29 -4.3 -7.16 -3.63 -6.87 -2.97C-6.01 -1.02 -2.14 1.36 -1.92 1.44C-1.82 1.5 -1.76 1.55 -1.76 1.66C-1.76 1.76 -1.82 1.9 -1.92 2.08C-2.11 2.46 -5.96 9.38 -5.96 9.38C-6.01 9.48 -6.04 9.62 -6.04 9.73C-6.04 9.99 -5.9 10.26 -5.66 10.39C-5.53 10.47 -5.42 10.5 -5.29 10.5C-5.02 10.5 -4.76 10.34 -4.62 10.1C-4.62 10.1 -0.48 2.62 -0.4 2.46C-0.4 2.48 -0.19 2.32 -0.08 2.32C0.32 2.4 5.66 3.98 5.66 6.52C5.66 7.56 5.02 8.26 4.17 8.39C4.11 8.39 4.03 8.42 3.98 8.42C3.47 8.42 3.02 8.04 3.02 7.21V6.92C3.02 5.9 2.35 5.16 1.6 5.16C1.5 5.16 1.39 5.18 1.28 5.21C0.29 5.45 -0.61 5.88 -0.61 6.95C-0.61 7.05 -0.61 7.16 -0.59 7.29C-0.4 8.44 0.8 9.99 2.62 9.99C2.97 9.99 3.34 9.94 3.74 9.81C5.88 9.08 7.29 7.35 7.29 5.13C7.29 4.89 7.27 4.62 7.24 4.35C6.84 1.42 2.62 -0.96 2.3 -1.12C1.98 -1.31 1.84 -1.42 1.84 -1.55C1.84 -1.6 1.87 -1.66 1.9 -1.71C2.03 -1.92 6.17 -9.38 6.17 -9.38C6.25 -9.51 6.28 -9.62 6.28 -9.75C6.28 -10.02 6.12 -10.29 5.88 -10.42C5.77 -10.47 5.64 -10.5 5.53 -10.5C5.26 -10.5 5 -10.37 4.86 -10.13C4.86 -10.13 0.61 -2.46 0.45 -2.22C0.37 -2.08 0.32 -2 0.21 -2C0.13 -2 0.05 -2.03 -0.05 -2.08C-0.29 -2.16 -4.33 -3.71 -5.02 -4.92C-5.18 -5.21 -5.4 -5.77 -5.4 -6.33C-5.4 -7.05 -5.08 -7.8 -3.95 -7.99Z",
 "音乐美学":"M-0.07 -2.12C7.71 -2.12 9.28 3.65 9.65 5.04C9.68 5.15 9.68 5.26 9.72 5.3C9.98 5.81 10.12 6.07 10.49 6.07C10.82 6.07 11 5.92 11 5.55C11 5.45 11 5.34 10.96 5.19C8.7 -5.99 1.06 -6.07 0 -6.07C-1.17 -6.07 -8.73 -5.99 -10.96 5.19C-11 5.34 -11 5.48 -11 5.59C-11 5.96 -10.82 6.07 -10.52 6.07C-10.2 6.07 -10.01 5.81 -9.79 5.3C-9.76 5.26 -9.72 5.12 -9.68 4.97C-9.25 3.47 -7.6 -2.12 -0.07 -2.12ZM1.97 4.06C1.97 3 1.06 2.08 -0.04 2.08C-1.1 2.08 -2.01 3 -2.01 4.06C-2.01 5.15 -1.1 6.07 -0.04 6.07C1.06 6.07 1.97 5.15 1.97 4.06Z",
 "音乐分析":"M0.56 -9V-1.15H-6.18V-9H-8.48V9H-6.18V1.15H0.56V9H2.87V-6.7H8.48V-9Z",
 "调式与调性":"M-2.36 7.63C-2.36 7.63 -2.47 5.48 -2.47 4.05C-2.47 3.48 -2.44 3.05 -2.4 2.9C-2.26 2.47 -1.33 1.68 -0.82 1.4C-0.5 1.22 -0.18 1.15 0.11 1.15C0.47 1.15 0.79 1.29 1 1.54C1.36 1.93 1.58 2.54 1.58 3.22C1.58 3.87 1.4 4.62 0.97 5.37C0.5 6.23 -0.54 7.38 -1.61 8.06C-1.76 8.13 -1.86 8.17 -1.97 8.17C-2.29 8.17 -2.36 7.81 -2.36 7.63ZM-3.62 10.82C-3.51 10.96 -3.4 11 -3.3 11C-3.19 11 -3.08 10.93 -3.08 10.93C-2.01 10.32 -1.15 9.35 -0.25 8.74C2.94 6.52 4.05 4.34 4.05 2.69C4.05 0.64 2.47 -0.64 0.82 -0.75C0.57 -0.75 0.32 -0.72 0.07 -0.64C-0.32 -0.54 -0.75 -0.39 -1.15 -0.14C-1.36 0.04 -1.76 0.36 -1.93 0.36C-2.01 0.36 -2.04 0.36 -2.11 0.32C-2.36 0.21 -2.51 -0.04 -2.51 -0.29C-2.47 -1.07 -2.26 -9.67 -2.26 -10.39C-2.26 -10.79 -2.58 -11 -2.94 -11C-3.44 -11 -4.01 -10.64 -4.05 -10C-4.05 -10 -3.91 10.46 -3.62 10.82Z",
 "体裁与技法":"M0.7 -9.5C-0.44 -9.5 -1.77 -9.2 -2.79 -8.74C-6.17 -7.26 -7.96 -3.19 -7.96 0.42C-7.96 0.76 -7.96 1.1 -7.92 1.44C-7.73 3.5 -6.75 5.43 -5.49 6.95C-4.05 8.7 -1.96 9.5 0.32 9.5C6.97 9.5 7.96 3.46 7.96 2.36C7.96 1.52 7.54 1.52 7.39 1.52C7.09 1.52 6.82 1.56 6.82 2.2C6.82 7.11 2.64 8.25 1.43 8.25C-1.65 8.25 -3.29 5.24 -3.29 -1.03C-3.29 -7.3 -0.4 -8.59 1.65 -8.59C3.63 -8.59 4.43 -7.68 4.43 -7.3C4.43 -6.95 4.31 -6.46 3.74 -6.46C2.22 -6.46 1.35 -4.83 1.35 -3.65C1.35 -1.48 3.21 -0.8 4.28 -0.8C4.28 -0.8 7.16 -0.91 7.16 -4.07C7.16 -9.04 1.43 -9.5 0.7 -9.5Z",
 "中西比较":"M9.18 -0.6H6.81C6.61 -4.34 3.83 -7.34 0.61 -7.6V-10.16C0.61 -10.42 0.39 -10.5 0.13 -10.5C-0.13 -10.5 -0.35 -10.42 -0.35 -10.16V-7.6C-3.57 -7.34 -6.33 -4.36 -6.55 -0.6H-9.18C-9.46 -0.6 -9.54 -0.38 -9.54 -0.12C-9.54 0.14 -9.46 0.36 -9.18 0.36H-6.55C-6.33 4.08 -3.57 7.1 -0.35 7.36V10.14C-0.35 10.42 -0.13 10.5 0.13 10.5C0.39 10.5 0.61 10.42 0.61 10.14V7.36C3.83 7.1 6.61 4.08 6.81 0.36H9.18C9.46 0.36 9.54 0.14 9.54 -0.12C9.54 -0.38 9.46 -0.6 9.18 -0.6ZM3.53 -0.6H0.61V-6.48C3.39 -6.24 3.53 -3.82 3.53 -0.6ZM-0.35 -6.48V-0.6H-3.17C-3.17 -3.82 -3.17 -6.24 -0.35 -6.48ZM-3.17 0.36H-0.35V6.4C-2.91 6.11 -3.15 3.42 -3.17 0.36ZM0.61 6.4V0.36H3.53C3.47 3.4 3.09 6.11 0.61 6.4Z",
 "评介与译序":"M0.22 -8.06C0.06 -8.06 -0.18 -7.98 -0.3 -7.94L-2.28 -7.3C-2.64 -7.17 -2.8 -7.05 -2.96 -6.65L-4.41 -3.1C-4.57 -2.7 -4.62 -2.62 -4.74 -2.62C-4.9 -2.62 -5.14 -2.82 -5.5 -2.98C-6.07 -3.22 -6.59 -3.35 -7.19 -3.35C-9.09 -3.35 -10.5 -2.22 -10.5 -0.52C-10.5 0.73 -9.65 1.77 -7.84 1.77C-7.36 1.77 -6.83 1.69 -6.59 1.69C-6.51 1.69 -6.47 1.73 -6.47 1.81C-6.47 1.89 -6.51 2.02 -6.59 2.22L-7.03 3.31C-7.48 4.39 -7.8 5.2 -7.8 6.05C-7.8 7.17 -7.03 8.06 -5.5 8.06C-3.41 8.06 -1.39 6.37 -1.39 3.39C-1.39 2.42 -1.55 1.53 -1.91 0.64C-2 0.44 -2.04 0.36 -2.04 0.24C-2.04 0 -1.79 -0.2 -1.15 -0.56L-0.91 -0.69C0.5 -1.53 1.47 -2.1 2.24 -2.1C2.6 -2.1 2.76 -1.98 2.76 -1.49C2.76 -1.09 2.64 -0.6 2.52 -0.32L-0.42 6.97C-0.5 7.17 -0.54 7.3 -0.54 7.42C-0.54 7.58 -0.42 7.66 -0.1 7.66H1.87C2.24 7.66 2.36 7.58 2.52 7.17L5.14 0.64C5.66 -0.69 6.95 -2.18 7.84 -2.18C8.08 -2.18 8.24 -2.1 8.24 -1.93C8.24 -1.57 7.36 -1.45 7.36 -0.32C7.36 0.48 7.96 0.97 8.81 0.97C9.77 0.97 10.5 0.16 10.5 -1.25C10.5 -2.42 9.9 -3.39 8.4 -3.39C7.36 -3.39 6.51 -2.82 5.9 -2.14C5.54 -1.73 5.5 -1.57 5.34 -1.57C5.14 -1.57 5.3 -1.85 4.98 -2.46C4.7 -2.98 4.09 -3.35 3.2 -3.35C1.59 -3.35 0.06 -2.54 -0.79 -2.1C-1.31 -1.81 -1.55 -1.65 -1.75 -1.65C-1.83 -1.65 -1.87 -1.69 -1.87 -1.77C-1.87 -1.93 -1.75 -2.18 -1.67 -2.38L0.34 -7.38C0.42 -7.58 0.46 -7.7 0.46 -7.82C0.46 -7.98 0.38 -8.06 0.22 -8.06ZM-7.19 -2.42C-6.71 -2.42 -6.11 -2.26 -5.66 -2.02C-5.3 -1.81 -5.14 -1.65 -5.14 -1.45C-5.14 -1.33 -5.22 -1.13 -5.3 -0.93L-5.46 -0.52C-5.66 0 -5.82 0.12 -6.35 0.24C-6.87 0.36 -7.36 0.44 -7.76 0.44C-9.09 0.44 -9.41 -0.2 -9.41 -0.77C-9.41 -1.49 -8.81 -2.42 -7.19 -2.42ZM-2.88 0.93C-2.76 0.93 -2.76 1.05 -2.68 1.25C-2.36 1.98 -2.32 2.7 -2.32 3.43C-2.32 5.2 -3.41 6.81 -4.57 6.81C-4.9 6.81 -5.02 6.61 -5.02 6.33C-5.02 6.01 -4.86 5.48 -4.7 5.08C-4.7 5.04 -4.66 5.04 -3.12 1.21C-3.04 1.01 -3 0.93 -2.88 0.93Z"};
const DIRS=Object.keys(G),tone=d=>'var(--k'+Math.max(0,DIRS.indexOf(d))+')';
const NS='http://www.w3.org/2000/svg',E=(t,a={},...c)=>{const x=document.createElementNS(NS,t);for(const k in a)x.setAttribute(k,a[k]);x.append(...c);return x};
const glyph=d=>{const s=E('svg',{viewBox:'-12 -12 24 24',class:'ms-g','aria-hidden':'true'},E('path',{d:G[d]||'M-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0'}));s.style.color=tone(d);return s};

/* —— 版面：左星盘，右书目，底刻度尺 —— */
// Keep the printed spelling in citations. Expand names only when searching.
const variants=[['勃拉姆斯','布拉姆斯','Brahms'],['克尔曼','科尔曼','Kerman'],['布索尼','布佐尼','Busoni'],['塔鲁斯金','塔拉斯金','Taruskin'],['瓦格纳','华格纳','Wagner'],['达尔豪斯','Dahlhaus'],['利盖蒂','Ligeti'],['马勒','Mahler'],['贝多芬','Beethoven'],['沃采克','沃泽克','Wozzeck'],['亚纳切克','雅纳切克','Janáček','Janacek']];
const forms=t=>variants.find(set=>set.some(x=>x.toLowerCase()===t.toLowerCase()))?.filter(x=>x.toLowerCase()!==t.toLowerCase())||[];
const compact=t=>String(t||'').normalize('NFKC').toLowerCase().replace(/[\s\p{P}]+/gu,'');
function matches(p,terms){
 const fields=[p.t,p.j,p.au,S[p.who].name,p.dir,p.y,...D.compare.filter(c=>c.p.includes(p.id)).map(c=>c.t)].map(compact);
 return terms.every(words=>words.some(w=>w&&fields.some(s=>s.includes(w))))}
function desk(tab,panel,stage,ruler,index){
 if(find&&findAt!==location.hash)find=''; // 从论文退回原处才留着检索结果
 const n=notesOf().length,q=h('input',{type:'search',class:'ms-find',placeholder:'搜全部 '+D.papers.length+' 篇 · 作者、题名、同题','aria-label':'检索论文',value:find,oninput:e=>{find=e.target.value.trim();findAt=location.hash;hits()},onkeydown:e=>{if(e.key==='Escape'){find=q.value='';hits();q.blur()}}}),box=h('div',{class:'ms-desk'+(stage?.classList.contains('ms-rail')?' slim':'')},stage,panel),res=h('div',{class:'ms-hits',hidden:true});
 const hits=()=>{const on=!!find,k=find.toLowerCase(),terms=k.split(/\s+/).map(t=>[t,...forms(t)].map(compact)),ps=on?D.papers.filter(p=>matches(p,terms)).sort(order):[];box.hidden=on;if(index)index.hidden=on;if(ruler)ruler.hidden=on;res.hidden=!on;if(on)res.replaceChildren(h('header',{class:'ms-top'},h('h1',{},find),h('span',{},ps.length+' 篇')),!ps.length?h('p',{class:'ms-none'},'没有匹配的书目。可用作者姓名加空格和关键词检索，如「杨燕迪 歌剧」。'):h('div',{class:'ms-list'},ps.map((p,i)=>row(p,i,{name:true,k,icon:true}))))};
 const root=h('div',{class:'ms-shell'},h('header',{class:'ms-bar'},h('nav',{class:'ms-tabs','aria-label':'名师'},[['','名师'],['same','同题'],['notes','笔记',n]].map(([a,t,c])=>h('a',{href:a?url(a):'#/masters','aria-current':a===tab?'page':null,onclick:e=>{if(!find)return;find='';if(a===tab){e.preventDefault();q.value='';hits()}}},t,c?h('small',{},c):null))),index,q),box,res,ruler);
 root.tabIndex=-1;if(find)hits();return root}
const lit=(t,k)=>{const i=k?t.toLowerCase().indexOf(k):-1;return i<0?t:[t.slice(0,i),h('mark',{},t.slice(i,i+k.length)),t.slice(i+k.length)]};
function row(p,i,o={}){const n=spot(p),k2=mine(p).length,len=p.pg.length;
 return h('a',{class:'ms-row'+(n.state?' '+n.state:''),href:goOn(p),'data-p':p.id,style:'--i:'+Math.min(i,18)},
  h('span',{class:'ms-y'},p.y||''),
  h('span',{class:'ms-t'},h('b',{},lit(p.t,o.k)),h('small',{},o.icon?glyph(p.dir):null,o.name?h('em',{},S[p.who].name):null,h('span',{},src(p)))),
  h('span',{class:'ms-s'},k2?h('i',{},'笔记 '+k2):null,n.at?h('span',{class:'ms-go'},n.at+' / '+len,h('u',{style:'--g:'+n.at/len})):h('span',{},len+' 页')))}

/* —— 星盘：内圈是分组，论文标题像刻在盘上一样放射；三点钟方向开一个视窗，转到哪篇就放大哪篇 —— */
const ease=t=>1-Math.pow(1-t,3),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),cw=c=>/[\u2010-\u2027\u2500-\u25ff\u2e80-\uffff]/.test(c)?1:.56,wide=t=>[...t].reduce((n,c)=>n+cw(c),0);
const cut=(t,n)=>{if(wide(t)<=n)return t;let s='',w=0;for(const c of t){w+=cw(c);if(w>n-1)break;s+=c}return s.replace(/[《“‘（(、，：—\s]+$/,'')+'…'};
/* 标题断行：按词断，书名号不拆，优先断在标点处，各行尽量一样长 */
const words=typeof Intl!=='undefined'&&Intl.Segmenter?new Intl.Segmenter('zh',{granularity:'word'}):null;
function bits(t,max){const T=[];let end=0,n=0;
 for(const w of words?[...words.segment(t)].map(x=>x.segment):[...t]){const p=T[T.length-1];
  if(p!=null&&(n<end||/^[》”’）)\]〕】，。、：:；;！？!?…—─·.\s-]/.test(w)||/^(?:[史性学化论家者式派]|主义|时期|时代|世纪|年代)$/.test(w)||/[《“‘（(\[〔【·]$/.test(p)||/^[新旧非超反]$/.test(p)))T[T.length-1]+=w;else T.push(w);
  if(n>=end&&/^[《“（(]/.test(w)){const q=t.indexOf({'《':'》','“':'”','（':'）','(':')'}[w[0]],n);if(q>n&&wide(t.slice(n,q+1))<=Math.min(16,max*.8))end=q+1}n+=w.length}
 return T}
function lay(t,max){
 if(wide(t)<=max)return[t];const T=bits(t,max);
 const L=T.map(wide),all=wide(t);if(L.some(w=>w>max))return null;
 let best=null;for(let n=Math.ceil(all/max);n<=Math.ceil(all/max)+1;n++){const mean=all/n,memo=new Map();
  const go=(i,k)=>{if(k===0)return i===T.length?[0,[]]:null;const key=i*9+k;if(memo.has(key))return memo.get(key);let w=0,b=null;
   for(let j=i;j<T.length;j++){w+=L[j];if(w>max)break;const q=go(j+1,k-1);if(!q)continue;const end=j===T.length-1,soft=end||/[：:；;—─]\s*$/.test(T[j])?0:/[》”，。、\s]$/.test(T[j])||/^[《“]/.test(T[j+1])?.06:.17,c=((w-mean)/mean)**2+soft+(!end&&/^[的与和及之中]/.test(T[j+1])?.12:0)+q[0];if(!b||c<b[0])b=[c,[T.slice(i,j+1).join(''),...q[1]]]}
   memo.set(key,b);return b};
  const g=go(0,n);if(g&&(!best||g[0]+.18<best[0]))best=g}
 return best&&best[1]}
function dial(m){
 const stage=h('section',{class:'ms-stage'}),svg=E('svg',{class:'ms-dial',role:'group','aria-label':m.name}),card=h('div',{class:'ms-card'}),hint=h('div',{class:'ms-tip','aria-hidden':'true'});
 const uid='msv'+(dial.n=(dial.n||0)+1),stop=(o,a)=>E('stop',{offset:o,'stop-opacity':a}),veil=E('rect',{class:'veil',fill:`url(#${uid}g)`});
 const L={defs:E('defs',{},E('linearGradient',{id:uid+'g',x1:0,y1:0,x2:0,y2:1},stop(0,0),stop(.1,.16),stop(.24,.84),stop(.32,1),stop(.68,1),stop(.76,.84),stop(.9,.16),stop(1,0))),plate:E('g',{class:'plate'}),ticks:E('path',{class:'ticks'}),majors:E('path',{class:'majors'}),veil,arcs:E('g',{class:'arcs'}),rays:E('g',{class:'rays'}),win:E('g',{class:'win'}),core:E('g',{class:'core'})};
 /* 斜排的标题是一条条独立的字条：转动时显卡直接转现成的字，停稳再描清晰 */
 const words=h('div',{class:'ms-words','aria-hidden':'true'}),flag=(o,k,v)=>{o.el.classList.toggle(k,v);o.tx.classList.toggle(k,v)};let still=0;
 svg.append(...Object.values(L));stage.append(svg,words,card,hint);
 let W=0,H=0,cx=0,cy=0,R=0,N=1,K=0,items=[],groups=[],pos=0,to=0,vel=0,raf=0,last=0,open=0,openAt=0,mix=1,mixAt=0,shown='',hot='',pick='',drag=null,snap=0,dead=false,hold=false,half=0,room=0,A=12.5,cw0=0;
 const R0=()=>R*.385;
 /* 角度：靠近视窗的地方撑开，背面收紧 */
 const warp=d=>{const s=Math.sign(d),u=Math.abs(d),e=u<1?u*u*(3-2*u):1,t=Math.min(1,u/(N/2)),g=(1+K)*t/(1+K*t);return s*(A*e+(180-A)*g)*open};
 const off=s=>{let d=(s-pos)%N;if(d>N/2)d-=N;if(d<-N/2)d+=N;return d};
 const xy=(r,a)=>[cx+r*Math.cos(a*Math.PI/180),cy+r*Math.sin(a*Math.PI/180)],f=n=>n.toFixed(1);
 const sector=(r1,r2,a,b)=>{const[x1,y1]=xy(r1,a),[x2,y2]=xy(r2,a),[x3,y3]=xy(r2,b),[x4,y4]=xy(r1,b),g=b-a>180?1:0;return`M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}A${f(r2)} ${f(r2)} 0 ${g} 1 ${f(x3)} ${f(y3)}L${f(x4)} ${f(y4)}A${f(r1)} ${f(r1)} 0 ${g} 0 ${f(x1)} ${f(y1)}Z`};
 function set(gs,keep){
  const old=new Map(items.map(o=>[o.p.id,o]));let s=0;const next=[];groups=gs.map(g=>({...g}));const gap=gs.length>1?clamp(gs.reduce((n,g)=>n+g.ps.length,0)*.03,.5,1):0;
  for(const g of groups){g.a=s-.5;for(const p of g.ps){const o=old.get(p.id)||{p};o.from=o.slot??s;o.goal=s;o.g=g;next.push(o);s++}g.b=s-.5;s+=gap}
  const oldN=N;N=Math.max(1,s);for(const o of next)if(old.size)o.from=o.from/oldN*N;
  if(!old.size||!keep){L.rays.replaceChildren();words.replaceChildren();for(const o of next){o.el=null;o.slot=o.goal}mix=1}else{mix=0;mixAt=performance.now()}
  items=next;const base=360/N;K=clamp(11/base-1,0,1.15);
  for(const o of items)if(!o.el){const st=spot(o.p);o.el=E('g',{class:'ray'+(st.state?' '+st.state:''),'data-p':o.p.id,role:'link','aria-label':o.p.t});o.y=h('i');o.t=h('b');o.tx=h('span',{class:'ms-w'},o.y,o.t);words.append(o.tx);o.hit=E('rect',{class:'hit',y:-11,height:22});o.dot=E('circle',{class:'dot',r:2.6});o.el.append(o.hit,o.dot);L.rays.append(o.el);o.txt=null;o.note=mine(o.p).length}
  L.arcs.replaceChildren(...groups.map(g=>{g.el=E('path',{class:'arc'});g.el.style.color=g.color;g.ic=E('path',{class:'aic',d:g.icon||''});const w=E('g',{class:'grp','data-g':g.id},g.el,g.icon?g.ic:(g.lb=E('text',{class:'albl','text-anchor':'middle','dominant-baseline':'central'},g.t)));return g.wrap=w}));
  const cur=items.find(o=>o.p.id===shown)||items[0];if(cur&&keep){to=pos=cur.from;aim(cur.goal);hold=true;cur.g.wrap.classList.add('now')}else{to=pos=items[0]?.goal||0}
  size();kick()}
 const aim=s=>{const k=Math.round((pos-s)/N);to=s+k*N;if(to-pos>N/2)to-=N;if(pos-to>N/2)to+=N;kick()};
 const near=()=>{let b=null,d=1e9;for(const o of items){const u=Math.abs(off(o.slot));if(u<d){d=u;b=o}}return b};
 function size(){const w=stage.clientWidth,ht=stage.clientHeight;if(!w||!ht)return;W=w;H=ht;R=Math.min(H/2-26,W*.33);cx=Math.max(R+30,W*.36);cy=H/2;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const c=(r,k)=>E('circle',{cx,cy,r:f(r),class:k});
  L.plate.replaceChildren(c(R,'p0'),c(R-15,'p1'),c(R0()-8,'p2'));
  L.win.replaceChildren(E('path',{class:'needle',d:`M${f(cx+R*.36)} ${f(cy)}l-9 -5.5v11z`}));
  /* 盘子小的时候（手机），中间只写名字；年份和篇数在旁边的目录里都有 */
  const nm=[...m.name],tiny=R<170,sz=(m.core.length>1?R*.076:R*(nm.length>3?.078:.098))*(tiny?1.18:1),nz=Math.min(15,R*.066),note=tiny?'display:none':'font-size:'+f(nz)+'px',y1=R*(m.core.length>1?.115:.085);
  L.core.replaceChildren(c(R*.25,'c0'),c(R*.25-7,'c1'),...m.core.map((t,i)=>E('text',{class:'nm',x:cx,y:f(cy+(tiny?sz*.36:-R*.028)+(i-(m.core.length-1)/2)*sz*1.25),'font-size':f(sz)},t)),m.l1=E('text',{class:'sb',style:note,x:cx,y:f(cy+y1)},m.sub),m.l2=E('text',{class:'sb',style:note,x:cx,y:f(cy+y1+Math.max(R*.052,nz*1.25))},m.sub2||''));
  card.style.left=cx+R*.405+'px';card.style.width=W-cx-R*.405-28+'px';card.style.top=cy+'px';
  cw0=W-cx-R*.405-28;const b=card.querySelector('.ms-face:not(.bye) b');if(b){fill(b,b.dataset.t);fit(b.parentNode)}else{room=R*.2;half=0}half=room;kick()}
 const fill=(b,t)=>{const k=b.classList.contains('long')?23:28,q=lay(t,cw0/k/1.03);b.dataset.t=t;b.replaceChildren(...(q||[t]).map(x=>h('span',{},x)))};
 const fit=x=>{room=clamp(x.offsetHeight/2+20,R*.14,R*.3)};
 /* 盘面靠近标题的地方渐渐隐去，不切口、不画线；高度跟着文字走 */
 const slot=()=>{A=clamp(Math.asin(Math.min(.8,(half+10)/(R*.62)))*180/Math.PI,12.5,40);const v=(half-6)/.36;veil.setAttribute('x',f(cx+R*.3));veil.setAttribute('width',f(R));veil.setAttribute('y',f(cy-v));veil.setAttribute('height',f(2*v))};
 /* 只写变了的属性 */
 const put=(o,k,el,a,v)=>{if(o[k]!==v){o[k]=v;el.setAttribute(a,v)}};
 /* 直接改文字节点：换掉子节点会牵动全页的 :has 样式重算 */
 const say=(o,k,v)=>{const n=o[k].firstChild;if(!n)o[k].append(v);else if(n.data!==v)n.data=v};
 function draw(){
  slot();const base=R0(),lim=R-22-Math.min(110,R*.3);
  for(const o of items){o.slot=mix<1?o.from+(o.goal-o.from)*ease(mix):o.goal;const d=off(o.slot),u=Math.abs(d),a=warp(d),loc=Math.abs(warp(d+.5)-warp(d-.5))*Math.PI/180*base,fs=clamp(loc*.8,8.5,17+3*Math.max(0,1-u/4)),flip=Math.abs(a)>90;
   const need=Math.abs(a)<90?(half+fs*.8)/Math.max(.02,Math.sin(Math.abs(a)*Math.PI/180)):0,r0=clamp(need,base,lim),span=R-22-r0;
   o.a=a;const y=o.p.y?o.p.y+'':'',n=Math.floor((span/fs-(m.years?2.4:0))),key=n+(flip?'f':'')+Math.round(r0/6);
   if(o.key!==key){o.key=key;const t=cut(o.p.t,n);if(m.years)say(o,'y',flip?y:y+'  ');say(o,'t',m.years&&flip?t+'  ':t);if(o._l!==flip){o._l=flip;if(m.years)flip?o.tx.append(o.y):o.tx.prepend(o.y)}o.hit.setAttribute('x',flip?-Math.round(span)-20:-6);o.hit.setAttribute('width',Math.round(span)+26)}
   const sl=(1-open)*-60;o.el.setAttribute('transform',`rotate(${a.toFixed(2)} ${f(cx)} ${f(cy)}) translate(${f(cx+r0+sl)} ${f(cy)})${flip?' rotate(180)':''}`);
   const hh=Math.max(2,Math.round(loc/2)*2);o.tx.style.transform=`translate(${f(cx)}px,${f(cy)}px) rotate(${a.toFixed(2)}deg) translate(${f(r0+sl)}px,0)${flip?' rotate(180deg)':''} scale(${(fs/20).toFixed(3)}) translate(${flip?'-100%':'0'},-50%)`;put(o,'_y',o.hit,'y',-hh/2);put(o,'_h',o.hit,'height',hh);put(o,'_c',o.dot,'cx',f((flip?-1:1)*(R-7.5-r0)));
   const v=clamp((u-.3)/.5,0,1)*(1-.42*clamp((u-N*.16)/(N*.34),0,1))*clamp(1-(need-lim)/24,0,1)*open;const q=Math.round(v*25)/25;if(o._v!==q){o._v=q;o.el.setAttribute('opacity',q);o.tx.style.opacity=q;if(o._z!==(q<.02)){o._z=q<.02;o.el.setAttribute('visibility',o._z?'hidden':'visible');o.tx.style.visibility=o._z?'hidden':''}}}
  let t='',b='';const st=clamp(Math.round(190/N),4,24);for(const o of items){for(let i=0;i<st;i++){const d=off(o.slot-.5+i/st),a=warp(d);const [x,y]=xy(R,a),[u,v]=xy(R-5,a);t+=`M${f(x)} ${f(y)}L${f(u)} ${f(v)}`}if(Math.abs(off(o.slot))>.5){const[x,y]=xy(R,o.a),[u,v]=xy(R+7,o.a);b+=`M${f(x)} ${f(y)}L${f(u)} ${f(v)}`}}
  L.ticks.setAttribute('d',t);L.majors.setAttribute('d',b);L.arcs.style.opacity=mix<1?Math.abs(2*mix-1):1;
  const r1=R*.275,r2=R*.345;for(const g of groups){let d0=off(g.a),d1=d0+(g.b-g.a),a,z;const wr=d=>{if(d>N/2)return 360*open-warp(N-d);return warp(d)};a=wr(d0);z=wr(d1);if(groups.length>1){a+=.6;z-=.6}else{z=Math.min(z,a+359.9)}
   if(z-a<.4)z=a+.4;g.el.setAttribute('d',sector(r1,r2,a,z));const mid=(a+z)/2,room=(z-a)*Math.PI/180*(r1+r2)/2,[x,y]=xy((r1+r2)/2,mid),q=clamp(room/30,0,1);
   if(g.icon){g.ic.setAttribute('transform',`translate(${f(x)} ${f(y)}) scale(${(q*R/520).toFixed(3)})`);g.ic.style.opacity=q<.42?0:1}else{const fl=((mid%360)+360)%360,up=fl>0&&fl<180;g.lb.setAttribute('transform',`translate(${f(x)} ${f(y)}) rotate(${f(up?mid-90:mid+90)})`);g.lb.style.opacity=room<wide(g.t)*16||R<200?0:1}}
 }
 /* 转得快的时候标题先淡下去，停稳了再换，不一篇一篇地闪 */
 let rush=false;
 function show(){const fast=!!shown&&!calm()&&!drag&&Math.abs(to-pos)>.7;if(fast!==rush){rush=fast;card.classList.toggle('rush',fast)}if(fast||hold&&shown)return;const o=near();if(!o||o.p.id===shown)return;const dir=vel>=0?1:-1;shown=o.p.id;const p=o.p,n=spot(p),k=mine(p).length,x=h('a',{class:'ms-face',href:goOn(p),'data-p':p.id,style:`--d:${dir};--c:${o.g.color}`},
   h('small',{},p.dir?glyph(p.dir):null,h('span',{},m.byName?S[p.who].name:p.dir),p.y?h('span',{},p.y):null),h('b',{class:wide(p.t)>30?'long':''}),h('small',{},src(p)?h('span',{},src(p)):null,h('span',{},n.at?n.at+' / '+p.pg.length+' 页':p.pg.length+' 页'),k?h('span',{},'笔记 '+k):null));
  for(const c of[...card.children]){if(c.classList.contains('bye'))c.remove();else{c.classList.add('bye');c.style.setProperty('--d',dir);setTimeout(()=>c.remove(),320)}}
  fill(x.querySelector('b'),p.t);card.append(x);fit(x);for(const q of items)flag(q,'now',q===o);for(const g of groups)g.wrap.classList.toggle('now',g===o.g);m.onshow?.(p,items.indexOf(o))}
 function tick(t){raf=0;if(dead)return;const dt=Math.min(.032,(t-last)/1000||.016);last=t;let busy=false;
  if(open<1){open=calm()?1:ease(clamp((t-openAt)/950,0,1));if(open<1)busy=true}
  if(mix<1){mix=calm()?1:clamp((t-mixAt)/720,0,1);busy=true}
  if(calm()&&!drag){pos=to;vel=0}else if(!drag){const x=to-pos,k=86,c=17.5;vel+=(k*x-c*vel)*dt;pos+=vel*dt;if(Math.abs(x)<.002&&Math.abs(vel)<.01){pos=to;vel=0}else busy=true}
  if(half!==room){half=calm()||Math.abs(room-half)<.3?room:half+(room-half)*(1-Math.exp(-dt*13));busy=true}
  if(hold&&(drag||mix>=1&&Math.abs(to-pos)<.3))hold=false;
  if(W)draw();show();if(busy||drag){if(still){clearTimeout(still);still=0}stage.classList.add('spin');kick()}else if(!still)still=setTimeout(()=>{still=0;stage.classList.remove('spin')},160)}
 const kick=()=>{if(!raf&&!dead){if(!last||performance.now()-last>80)last=performance.now();raf=requestAnimationFrame(tick)}};
 const settle=()=>{const o=items.reduce((b,o)=>{const d=Math.abs(((o.goal-to)%N+N*1.5)%N-N/2);return d<b[0]?[d,o]:b},[1e9,null])[1];if(o)aim2(o.goal)};
 const aim2=s=>{const k=Math.round((to-s)/N);to=s+k*N;kick()};
 stage.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();const y=(e.deltaY||e.deltaX)*(e.deltaMode?33:1);to+=clamp(y/100,-3,3);clearTimeout(snap);snap=setTimeout(settle,110);kick()},{passive:false});
 const ang=e=>{const b=svg.getBoundingClientRect(),z=b.width/W;return Math.atan2((e.clientY-b.top)/z-cy,(e.clientX-b.left)/z-cx)*180/Math.PI},inside=e=>{const b=svg.getBoundingClientRect(),z=b.width/W;return Math.hypot((e.clientX-b.left)/z-cx,(e.clientY-b.top)/z-cy)<R+16};
 svg.addEventListener('pointerdown',e=>{if(e.button||!inside(e))return;drag={a:ang(e),x:e.clientX,y:e.clientY,moved:false,t:e.target,v:0,at:performance.now(),id:e.pointerId}});
 svg.addEventListener('pointermove',e=>{if(!drag){const g=e.target.closest?.('.grp'),r=e.target.closest?.('.ray');tip(g?.dataset.g,e);over(r?.dataset.p||'');return}
  if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;if(!drag.moved){drag.moved=true;try{svg.setPointerCapture(drag.id)}catch{}stage.classList.add('grab');tip()}
  let d=ang(e)-drag.a;if(d>180)d-=360;if(d<-180)d+=360;drag.a=ang(e);const s=-d/360*N/(1+K*.5),n=performance.now();pos+=s;to=pos;drag.v=.6*drag.v+.4*s/Math.max(.004,(n-drag.at)/1000);drag.at=n;vel=drag.v;kick()});
 const drop=()=>{if(!drag)return;const d=drag;drag=null;stage.classList.remove('grab');if(d.moved){vel=clamp(d.v,-40,40);to=pos+vel*.16;settle();return}
  const r=d.t.closest?.('.ray'),g=d.t.closest?.('.grp');if(r)api.go(r.dataset.p);else if(g)m.onpick?.(g.dataset.g);else if(d.t.closest?.('.core'))m.onpick?.('')};
 svg.addEventListener('pointerup',drop);svg.addEventListener('pointercancel',drop);
 const over=id=>{if(id===hot)return;hot=id;for(const o of items)flag(o,'hot',o.p.id===id);m.onhover?.(id)};
 stage.addEventListener('pointerleave',()=>{over('');tip()});
 function tip(id,e){const g=id!=null&&groups.find(g=>String(g.id)===id);hint.classList.toggle('on',!!g);if(!g)return;const b=stage.getBoundingClientRect(),z=b.width/W;hint.replaceChildren(h('b',{},g.t),h('span',{},g.ps.length+' 篇'));hint.style.transform=`translate(${(e.clientX-b.left)/z+16}px,${(e.clientY-b.top)/z+14}px)`}
 const ro=new ResizeObserver(size);ro.observe(stage);
 const api={stage,set(g,keep){if(!keep){open=calm()?1:.001;openAt=performance.now();shown=''}set(g,keep)},go(id){const o=items.find(o=>o.p.id===id);if(o)aim(o.goal)},step(n){to+=n;settle()},
  dim(id){pick=id;stage.classList.toggle('some',!!id);for(const g of groups)g.wrap.classList.toggle('pick',String(g.id)===id);for(const o of items)flag(o,'pick',!!id&&(String(o.g.id)===id||o.p.dir===id))},hot:over,get now(){return shown},count:()=>items.length,
  face(x){Object.assign(m,x);size()},end(){dead=true;ro.disconnect();cancelAnimationFrame(raf)}};
 return api}

/* —— 刻度尺：一格一篇，一段一人 —— */
function ruler(sets,go){
 const all=sets.reduce((n,s)=>n+s.ps.length,0),el=h('nav',{class:'ms-ruler','aria-label':'切换'}),mark=h('i',{class:'ms-needle'}),flat=[];
 el.append(...sets.map((s,i)=>h('button',{type:'button',style:'--n:'+s.ps.length,onclick:e=>{const t=e.target.closest('[data-k]')||null;go(i,t?+t.dataset.k:0)}},h('span',{class:'ms-ticks'},s.ps.map((p,k)=>{const t=h('i',{'data-k':k,class:k?k%5?'':'mid':'big'});flat.push(t);return t})),h('b',{},s.t),h('small',{},s.ps.length))),mark);
 let boxes=null,cur=-1,k=0;const z=()=>el.getBoundingClientRect().width/el.offsetWidth||1;
 const measure=()=>{const b=el.getBoundingClientRect(),q=z();boxes=flat.map(t=>{const r=t.getBoundingClientRect();return(r.left+r.width/2-b.left)/q})};
 el.addEventListener('pointerenter',measure);
 el.addEventListener('pointermove',e=>{if(!boxes)measure();const b=el.getBoundingClientRect(),x=(e.clientX-b.left)/z();flat.forEach((t,i)=>{const d=Math.abs(boxes[i]-x),v=d<78?Math.cos(d/78*Math.PI/2)**2:0;t.style.setProperty('--m',v.toFixed(3))})});
 el.addEventListener('pointerleave',()=>flat.forEach(t=>t.style.removeProperty('--m')));
 const put=()=>{const t=el.children[cur]?.querySelectorAll('[data-k]')[k];if(!t||!el.offsetWidth)return;const b=el.getBoundingClientRect(),r=t.getBoundingClientRect();mark.style.transform=`translateX(${(r.left-b.left)/z()+el.scrollLeft}px)`};
 new ResizeObserver(()=>{boxes=null;put()}).observe(el);
 el.set=(i,n=0)=>{if(i!==cur){el.children[cur]?.removeAttribute('aria-current');const b=el.children[i];b.setAttribute('aria-current','true');if(el.scrollWidth>el.clientWidth+2)el.scrollTo({left:b.offsetLeft-el.clientWidth/2+b.offsetWidth/2,behavior:cur<0||calm()?'auto':'smooth'})}cur=i;k=n;put()};return el}

/* —— 名师、同题共用：星盘、书目、刻度尺三处同步 —— */
function board(tab,sets,start,make,put){
 const panel=h('section',{class:'ms-panel'}),top=h('header',{class:'ms-top'}),chips=h('div',{class:'ms-chips'}),body=h('div',{class:'ms-scroll'});let cur=-1,mode=read('thesis:masters:by','dir'),pick='',lock=0,seek=0,first=true;
 if(tab)mode='who';
 const m={name:'',core:[''],sub:'',years:!tab,byName:!!tab,onshow:(p,i)=>{if(cur<0)return;bar.set(cur,sets[cur].ps.indexOf(p));mark(p.id,true)},onhover:id=>mark(id||disc.now,!!id),onpick:id=>choose(id===pick?'':id)};
 const disc=dial(m),bar=ruler(sets,(i,k)=>{const p=sets[i].ps[k];if(i!==cur)turn(i,k?p.id:'');else disc.go(p.id)});
 const jump=h('select',{class:'ms-jump','aria-label':tab?'选择专题':'选择学者',onchange:e=>turn(+e.target.value)},sets.map((s,i)=>h('option',{value:String(i)},s.t+' · '+s.ps.length+' 篇')));
 const index=h('label',{class:'ms-index'},h('span',{},tab?sets.length+' 个专题':sets.length+' 位学者'),jump);
 panel.append(top,chips,body);
 let lit=null,mx=0,my=0,over=null;
 const mark=(id,scroll)=>{let r=null;r=[...body.querySelectorAll('.ms-row')].find(x=>x.dataset.p===id)||null;if(lit!==r){lit?.classList.remove('lit');r?.classList.add('lit');lit=r}if(r&&scroll&&Date.now()>lock){const b=body.getBoundingClientRect(),q=r.getBoundingClientRect();if(q.top<b.top+60||q.bottom>b.bottom-20)body.scrollTo({top:body.scrollTop+(q.top-b.top-b.height*.38)/(b.width/body.offsetWidth||1),behavior:calm()||first?'auto':'smooth'})}};
 const list=()=>{const gs=make(sets[cur],mode),flat=mode==='year';let i=0;
  body.replaceChildren(...gs.filter(g=>!pick||flat||String(g.id)===pick).map(g=>{const ps=flat&&pick?g.ps.filter(p=>p.dir===pick):g.ps;return h('section',{class:'ms-grp'},flat?null:h('h2',{},g.icon?glyph(g.t):null,h('span',{},g.t),h('small',{},ps.length)),ps.map(p=>row(p,i++,{icon:flat||!!tab})))}));if(disc.now)mark(disc.now,true);return gs};
 const choose=id=>{pick=id;chips.querySelectorAll('[data-d]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.d===id));body.scrollTop=0;const gs=list();disc.dim(id);if(id){const g=gs.find(g=>String(g.id)===id),p=g?g.ps[0]:sets[cur].ps.find(p=>p.dir===id);if(p)disc.go(p.id)}};
 const swap=v=>{if(v===mode)return;mode=v;save('thesis:masters:by',v);top.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));disc.set(list(),true);disc.dim(pick)};
 function turn(i,id){i=(i+sets.length)%sets.length;cur=i;jump.value=String(i);pick='';const s=sets[i],ys=s.ps.map(p=>p.y).filter(Boolean),span=ys.length?`${Math.min(...ys)} — ${Math.max(...ys)}`:'';
  const name=[...s.t],k=Math.ceil(name.length/2);disc.face({name:s.t,core:name.length<6?[s.t]:[name.slice(0,k).join(''),name.slice(k).join('')],sub:span,sub2:s.ps.length+' 篇'});
  const gs0=make(s,tab?'who':'dir');top.replaceChildren(h('h1',{},s.t),tab?h('span',{},s.ps.length+' 篇'):h('div',{class:'ms-seg',role:'group','aria-label':'排列'},[['dir','方向'],['year','年份']].map(([v,t])=>h('button',{type:'button','data-v':v,'aria-pressed':String(v===mode),onclick:()=>swap(v)},t))));
  chips.replaceChildren(...gs0.map(g=>h('button',{type:'button','data-d':String(g.id),'aria-pressed':'false',onclick:()=>choose(pick===String(g.id)?'':String(g.id))},g.icon?glyph(g.t):null,g.t,h('small',{},g.ps.length))));
  body.scrollTop=0;first=true;const gs=list();disc.dim('');disc.set(gs);bar.set(i,0);if(id)disc.go(id);setTimeout(()=>first=false,60);put(i)}
 /* 滚动书目时行会自己滑到指针底下，那不算指着它；鼠标真的动了，星盘才跟过去 */
 body.addEventListener('wheel',()=>{lock=Date.now()+900;clearTimeout(seek);over=null},{passive:true});
 body.addEventListener('pointermove',e=>{if(e.clientX===mx&&e.clientY===my)return;mx=e.clientX;my=e.clientY;const r=e.target.closest?.('.ms-row')||null;if(r===over)return;over=r;clearTimeout(seek);if(r)seek=setTimeout(()=>{lock=Date.now()+900;disc.go(r.dataset.p)},140)},{passive:true});body.addEventListener('pointerleave',()=>{clearTimeout(seek);over=null});
 body.addEventListener('focusin',e=>{const r=e.target.closest?.('.ms-row');if(r)disc.go(r.dataset.p)});
 const keys=e=>{if(!disc.stage.isConnected){document.removeEventListener('keydown',keys);disc.end();return}if(e.target.closest?.('input,textarea,select,[contenteditable],dialog,.ms-panel')&&e.key!=='ArrowLeft'&&e.key!=='ArrowRight'||e.target.closest?.('input,textarea,select,[contenteditable],dialog')||e.ctrlKey||e.metaKey||e.altKey)return;
  const d={ArrowRight:1,ArrowLeft:-1}[e.key],u={ArrowDown:1,ArrowUp:-1}[e.key];if(d){e.preventDefault();turn(cur+d)}else if(u){e.preventDefault();disc.step(u)}else if(e.key==='Enter'&&!e.target.closest?.('a,button')&&disc.now)location.hash=goOn(P[disc.now]).slice(1)};
 setTimeout(()=>document.addEventListener('keydown',keys));
 turn(start);return desk(tab,panel,disc.stage,bar,index)}
const dirsOf=ps=>[...new Set(ps.map(p=>p.dir))].map(d=>({id:d,t:d,icon:G[d],color:tone(d),ps:ps.filter(p=>p.dir===d)})).sort((a,b)=>b.ps.length-a.ps.length);
function masters(id){id=S[id]?id:read('thesis:masters:who','');const sets=D.scholars.map(s=>({id:s.id,t:s.name,ps:by(s.id)}));
 return board('',sets,Math.max(0,sets.findIndex(s=>s.id===id)),(s,mode)=>mode==='year'?runs(s.ps):dirsOf(s.ps),i=>{save('thesis:masters:who',sets[i].id);at('who',sets[i].id)})}
/* 年份排列时，内圈按相邻同方向合成小段 */
const runs=ps=>{const o=[];for(const p of ps){const l=o.at(-1);if(l&&l.t===p.dir)l.ps.push(p);else o.push({id:'r'+o.length,t:p.dir,icon:G[p.dir],color:tone(p.dir),ps:[p]})}return o};
function same(i){const sets=D.compare.map((c,k)=>({id:k,t:c.t,ps:c.p.map(x=>P[x]).filter(Boolean).sort(order)}));
 return board('same',sets,sets[i]?+i:0,s=>[...new Set(s.ps.map(p=>p.who))].map((w,k)=>({id:w,t:S[w].name,color:`var(--k${(k*5+2)%12})`,ps:s.ps.filter(p=>p.who===w)})),i=>at('same',i))}

function notes(){
 const all=notesOf(),panel=h('section',{class:'ms-panel'}),rail=h('div',{class:'ms-rail'}),body=h('div',{class:'ms-scroll'}),top=h('h1'),num=h('span');let who='';
 const draw=()=>{const now=all.filter(([p])=>!who||p.who===who);top.textContent=who?S[who].name:'全部笔记';num.textContent=now.length+' 条';let last='';
  body.replaceChildren(...now.flatMap(([p,n],k)=>[p.id!==last?(last=p.id,h('h2',{class:'ms-book'},p.t,h('small',{},S[p.who].name+' · '+src(p)))):null,h('a',{class:'ms-note',href:docUrl(p)+'?v=1&p='+(n.page||1)+(n.created?'&created='+n.created:''),style:`--t:${env.color(n.ink)};--i:${Math.min(k,12)}`},n.quote?h('blockquote',{},n.quote):null,n.body?h('div',{},...[env.rich(n.body)].flat(3)):null,h('small',{},[n.kind||'',n.title||'','第 '+(n.page||1)+' 页'].filter(Boolean).join(' · ')))].filter(Boolean)));body.scrollTop=0};
 const hi=h('i',{class:'ms-hi'}),slide=on=>{rail.querySelectorAll('[aria-current]').forEach(x=>x.removeAttribute('aria-current'));on.setAttribute('aria-current','true');const set=()=>{hi.style.height=on.offsetHeight+'px';hi.style.transform=`translateY(${on.offsetTop}px)`};rail.isConnected?set():requestAnimationFrame(set)};
 const item=(id,t,n)=>h('button',{type:'button',class:'ms-pickrow',onclick:e=>{who=id;slide(e.currentTarget);draw()}},h('b',{},t),h('small',{},n));
 rail.append(hi,item('','全部',all.length),...D.scholars.map(s=>[s,all.filter(([p])=>p.who===s.id).length]).filter(x=>x[1]).map(([s,n])=>item(s.id,s.name,n)));slide(rail.children[1]);
 rail.addEventListener('keydown',e=>{const d=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0,b=[...rail.querySelectorAll('button')],n=b[b.indexOf(document.activeElement)+d];if(d&&n){e.preventDefault();n.focus();n.click()}});
 panel.append(h('header',{class:'ms-top'},top,num),body);draw();return desk('notes',panel,rail)}

/* —— 论文正文：按存好的排版直接生成，编号、注释、文献、图表一一对应 —— */
/* 识别留下的小毛病：拆散的数字合上（拍号除外），公式记号还原成字，半个括号补齐 */
const neat=t=>(/[$\\{}]|[\^_]\{/.test(t)?t.replace(/[{\[]{1,2}(\d{1,3})\]/g,'[$1]').replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g,'$1/$2').replace(/\\(?:flat|sharp|natural)\b\s*/g,m=>({f:'♭',s:'♯',n:'♮'})[m[1]]).replace(/\\(?:rightarrow|to)\b/g,'→').replace(/\\(?:times)\b/g,'×').replace(/\\(?:text|mathrm|mathbf|mathit|operatorname|textcircled)\s*\{([^{}]*)\}/g,'$1').replace(/[\^_]\s*\{([^{}]*)\}/g,'$1').replace(/\\(?:left|right|cdots?|l?dots|quad|qquad|overline|underline|hat|bar|vec|dot|prime|circ|mathcal|mathbb|textbf|textit|frac|rm|bf|it)(?![a-zA-Z])\s?/g,'').replace(/\\[,;:! ]|[$^{}]|_(?=[a-g\d-])/g,''):t)
 .replace(/(?<=[\u4e00-\u9fff”》）]),(?=[\u4e00-\u9fff“《])/g,'，').replace(/“([，。；：、])(?=[\u4e00-\u9fff《])/g,(m,c,at,all)=>{const q=all.slice(0,at);return q.split('“').length>q.split('”').length?'”'+c:/[“”]/.exec(all.slice(at+1))?.[0]==='”'&&!/”[^“”，。；：]{1,14}$/.test(q)?c+'“':m}).replace(/(?<![\d.]|\d )[12](?: \d){3}(?![\d.]| \d| ?拍)/g,m=>m.replace(/ /g,'')).replace(/(?<![\d .])(\d) (\d)(?= ?(?:世纪|年代|年|页|日|月|岁|小节|首|部|卷))/g,'$1$2').replace(/\[(\d{1,2})(?=[\u4e00-\u9fff])(?!世纪|年|月|日|页|首|个|卷|岁|世)/g,'[$1]');
/* 逐篇核对的版面位置。仅匹配对应版本，所有偏移均指原始块的 UTF-16 位置。
   p 正文，h 小标题，c 跨页接排，m 刊头，a 摘要，k 关键词，v 诗节，e 外文标题，
   x 同页其他材料，o 保留的原识别结果。页号从 1 开始，块、行和注释下标从 0 开始。 */
const circled=n=>String.fromCodePoint(n>35?0x32b0+n-35:n>20?0x3250+n-20:0x245f+n);
const pageLines=new WeakMap();
const layouts={
 "m-p4":{"tx":"34b6d8f35714c7d0","ops":{"42":{"parts":[[0,"m"]]},"43":{"parts":[[0,"m"]]},"13":{"parts":[[0,"h"],[7,"p"]]},"14":{"parts":[[0,"h"],[5,"p"]]},"15":{"parts":[[0,"h"],[6,"p"]]},"16":{"parts":[[0,"h"],[7,"p"]]},"17":{"parts":[[0,"h"],[7,"p"]]},"21":{"parts":[[0,"h"],[7,"p"]]},"24":{"parts":[[0,"h"],[7,"p"]]},"29":{"parts":[[0,"h"],[7,"p"]]},"32":{"parts":[[0,"h"],[5,"p"]]}}},
 "m-p7":{"tx":"a2fdf66dbd6e4a94","ops":{"59":{"parts":[[1047,"p"]]}}},
 "m-p8":{"tx":"7d0c2f90e5184820","ops":{"24":{"parts":[[0,"h"],[6,"p"]]},"29":{"parts":[[0,"h"],[2,"p"]]},"31":{"parts":[[0,"h"],[3,"p"]]},"33":{"parts":[[0,"h"],[5,"p"]]},"34":{"parts":[[0,"h"],[2,"p"]]},"35":{"parts":[[0,"h"],[3,"p"]]},"37":{"parts":[[0,"h"],[3,"p"]]}}},
 "m-p10":{"tx":"6659e149dab1b51b","ops":{"43":{"parts":[[0,"x"]]}},"notes":[24,25,26],"cutNote":[23,88],"symbols":{"27":30,"28":31},"addNotes":[[28,7,[62]],[29,7,[63]]],"links":{"n24":29,"n25":30},"insertNotes":27},
 "m-p11":{"tx":"540efa259dd94f61","ops":{"47":{"parts":[[0,"m"]]}},"cutNote":[19,267],"notes":[20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38]},
 "m-p14":{"tx":"5ad5c7ce87e8f0d8","ops":{"30":{"parts":[[0,"x"]]},"31":{"parts":[[0,"x"]]},"32":{"parts":[[0,"x"]]},"33":{"parts":[[0,"x"]]},"34":{"parts":[[0,"x"]]}},"notes":[3,4,5,6,7,8],"cutNote":[2,282],"symbols":{"9":4,"10":5,"11":6,"12":7,"13":8,"14":9,"15":10,"16":11},"appendNote":[2,6,[46,48,50,52,54,56,58,60,62]],"links":{"n3":9,"n5":11,"n7":14}},
 "m-p19":{"tx":"f6afa215a452f172","ops":{"36":{"parts":[[0,"m"]]}},"cutNote":[8,36],"notes":[9,10,11,12,13,14,15,16]},
 "m-p21":{"tx":"957c65386f580f9c","ops":{"29":{"parts":[[0,"m"]]},"32":{"parts":[[0,"o"]],"fac":[[5,0,75.6,100,88.6,"abstract"]]},"33":{"parts":[[0,"o"]]},"34":{"parts":[[0,"o"]]},"35":{"parts":[[0,"o"]]},"36":{"parts":[[0,"o"]]},"37":{"parts":[[0,"o"]]},"38":{"parts":[[0,"o"]]},"39":{"parts":[[0,"o"]]},"40":{"parts":[[0,"o"]]},"41":{"parts":[[0,"o"]]},"42":{"parts":[[0,"o"]]},"43":{"parts":[[0,"o"]]},"44":{"parts":[[0,"o"]]},"45":{"parts":[[0,"o"]]},"46":{"parts":[[0,"o"]]},"30":{"parts":[[0,"x"]]},"31":{"parts":[[0,"x"]]}}},
 "m-p28":{"tx":"5c556e4218126c26","ops":{"84":{"parts":[[0,"o"]],"fac":[[21,0,84.65,100,97.6,"abstract"]]},"85":{"parts":[[0,"o"]]},"86":{"parts":[[0,"o"]]},"87":{"parts":[[0,"o"]]},"88":{"parts":[[0,"o"]]},"89":{"parts":[[0,"o"]]},"90":{"parts":[[0,"o"]]},"91":{"parts":[[0,"o"]]},"92":{"parts":[[0,"o"]]},"93":{"parts":[[0,"o"]]},"94":{"parts":[[0,"o"]]},"95":{"parts":[[0,"o"]]},"96":{"parts":[[0,"o"]]},"97":{"parts":[[0,"o"]]},"98":{"parts":[[0,"o"]]}}},
 "m-p29":{"tx":"12fa06669eb4db7c","ops":{"22":{"parts":[[0,"o"]],"fac":[[7,0,26.4,100,35.3,"abstract"]]},"23":{"parts":[[0,"o"]]},"24":{"parts":[[0,"o"]]},"25":{"parts":[[0,"o"]]},"26":{"parts":[[0,"o"]]},"27":{"parts":[[0,"o"]]},"28":{"parts":[[0,"o"]]},"29":{"parts":[[0,"o"]]},"30":{"parts":[[0,"o"]]},"31":{"parts":[[0,"o"]]},"32":{"parts":[[0,"o"]]},"33":{"parts":[[0,"o"]]},"34":{"parts":[[0,"o"]]},"35":{"parts":[[0,"o"]]}}},
 "m-p30":{"tx":"cb19cdb81f3ed570","ops":{"5":{"parts":[[327,"p"]]}}},
 "m-p34":{"tx":"705f4ebc28366648","ops":{"36":{"parts":[[0,"m"],[11,"x"]]},"37":{"parts":[[0,"x"]]},"38":{"parts":[[0,"x"]]},"39":{"parts":[[0,"x"]]},"40":{"parts":[[0,"x"]]},"41":{"parts":[[0,"x"]]},"42":{"parts":[[0,"x"]]},"43":{"parts":[[0,"x"]]},"44":{"parts":[[0,"x"]]},"45":{"parts":[[0,"x"]]},"46":{"parts":[[0,"x"]]},"47":{"parts":[[0,"x"]]},"48":{"parts":[[0,"x"]]},"49":{"parts":[[0,"x"]]},"50":{"parts":[[0,"x"]]},"51":{"parts":[[0,"x"]]},"52":{"parts":[[0,"x"]]},"53":{"parts":[[0,"x"]]},"54":{"parts":[[0,"x"]]},"55":{"parts":[[0,"x"]]},"56":{"parts":[[0,"x"]]},"57":{"parts":[[0,"x"]]},"58":{"parts":[[0,"x"]]},"59":{"parts":[[0,"x"]]}}},
 "m-p37":{"tx":"6bf864667f3d1418","ops":{"40":{"parts":[[0,"x"]]},"41":{"parts":[[0,"x"]]},"42":{"parts":[[0,"x"]]},"43":{"parts":[[0,"x"]]},"44":{"parts":[[0,"x"]]},"45":{"parts":[[0,"x"]]},"46":{"parts":[[0,"x"]]},"47":{"parts":[[0,"x"]]},"48":{"parts":[[0,"x"]]}}},
 "m-p41":{"tx":"0835607ba0ff1c6e","ops":{"71":{"parts":[[0,"o"]],"fac":[[11,0,27.6,100,41.5,"abstract"]]},"72":{"parts":[[0,"o"]]},"73":{"parts":[[0,"o"]]},"74":{"parts":[[0,"o"]]},"75":{"parts":[[0,"o"]]},"76":{"parts":[[0,"o"]]},"77":{"parts":[[0,"o"]]},"78":{"parts":[[0,"o"]]},"79":{"parts":[[0,"o"]]},"80":{"parts":[[0,"o"]]},"81":{"parts":[[0,"o"]]},"82":{"parts":[[0,"o"]]},"83":{"parts":[[0,"o"]]},"84":{"parts":[[0,"o"]]},"85":{"parts":[[0,"o"]]}}},
 "m-p43":{"tx":"84a666e94e332f25","ops":{"30":{"dots":true}}},
 "m-p44":{"tx":"b8e55e6c74a1f44f","ops":{"43":{"parts":[[199,"x"]]},"44":{"parts":[[0,"x"]]}},"info":[6]},
 "m-p45":{"tx":"833155780a658bd9","ops":{"50":{"parts":[[0,"x"]]},"51":{"parts":[[0,"x"]]},"48":{"parts":[[0,"o"]]},"49":{"parts":[[0,"o"]]}},"refs":[1,2,3,4,5,6],"notes":[0],"addNotes":[[9,7,[3,5,6,8,10]],[10,7,[12,14,16,18,20]]]},
 "m-p49":{"tx":"01bc09249b850514","ops":{"39":{"parts":[[0,"o"]],"fac":[[9,0,19,100,31.8,"abstract"]]},"40":{"parts":[[0,"o"]]},"41":{"parts":[[0,"o"]]},"42":{"parts":[[0,"o"]]},"43":{"parts":[[0,"o"]]},"44":{"parts":[[0,"o"]]},"45":{"parts":[[0,"o"]]},"46":{"parts":[[0,"o"]]},"47":{"parts":[[0,"o"]]},"48":{"parts":[[0,"o"]]}}},
 "m-p55":{"tx":"e087d9d51f5c7ede","ops":{"56":{"parts":[[0,"x"]]}},"refs":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20],"info":[4],"cutRef":[0,198],"links":{"r1":25}},
 "m-p59":{"tx":"7357aee622eec29f","ops":{"101":{"parts":[[0,"m"]]},"82":{"parts":[[0,"p"]]}}},
 "m-p63":{"tx":"3243ebaa675d2f59","ops":{"0":{"parts":[[499,"p"]]},"1":{"parts":[[307,"p"],[1396,"p"],[2098,"p"]]},"3":{"parts":[[396,"p"],[1665,"p"]],"spaces":[6,18]},"19":{"parts":[[1528,"p"]]},"21":{"parts":[[0,"o"]],"fac":[[12,0,86.5,100,96.95,"abstract"]]},"22":{"parts":[[0,"o"]]},"23":{"parts":[[0,"o"]]},"24":{"parts":[[0,"o"]]},"25":{"parts":[[0,"o"]]},"26":{"parts":[[0,"o"]]},"27":{"parts":[[0,"o"]]},"28":{"parts":[[0,"o"]]},"29":{"parts":[[0,"o"]]},"30":{"parts":[[0,"o"]]},"31":{"parts":[[0,"o"]]},"32":{"parts":[[0,"o"]]},"33":{"parts":[[0,"o"]]},"34":{"parts":[[0,"o"]]},"35":{"parts":[[0,"o"]]},"36":{"parts":[[0,"o"]]},"37":{"parts":[[0,"o"]]},"38":{"parts":[[0,"o"]]},"39":{"parts":[[0,"o"]]},"40":{"parts":[[0,"o"]]},"4":{"spaces":[109,116,148,155,215,223,228,231,234,241,243,296,303,366,371,384,389,400,402]}}},
 "m-p65":{"tx":"5e4a14477fbcb870","ops":{"45":{"parts":[[0,"x"]]},"46":{"parts":[[0,"x"]]},"47":{"parts":[[0,"x"]]},"43":{"parts":[[25,"a"]]},"44":{"parts":[[0,"k"]]}},"swap":[43,7,25]},
 "m-p72":{"tx":"7c703d9daeda728f","ops":{"27":{"parts":[[0,"o"]],"fac":[[14,0,34.4,100,45.1,"abstract"]]},"28":{"parts":[[0,"o"]]},"29":{"parts":[[0,"o"]]},"30":{"parts":[[0,"o"]]},"31":{"parts":[[0,"o"]]},"32":{"parts":[[0,"o"]]},"33":{"parts":[[0,"o"]]},"34":{"parts":[[0,"o"]]},"35":{"parts":[[0,"o"]]},"36":{"parts":[[0,"o"]]},"37":{"parts":[[0,"o"]]},"38":{"parts":[[0,"o"]]},"39":{"parts":[[0,"o"]]},"40":{"parts":[[0,"o"]]},"41":{"parts":[[0,"o"]]},"42":{"parts":[[0,"o"]]},"43":{"parts":[[0,"o"]]}}},
 "m-p77":{"tx":"3649d38ba2e1aaf1","ops":{"18":{"parts":[[151,"p"]]},"42":{"parts":[[0,"o"]]},"43":{"parts":[[0,"o"]]},"44":{"parts":[[0,"o"]]},"45":{"parts":[[0,"o"]]},"39":{"parts":[[0,"o"]],"fac":[[15,0,10,100,36.1,"abstract"]]},"40":{"parts":[[0,"o"]]},"41":{"parts":[[0,"o"]]}},"notes":[25,26,27,28,29,30,31,32,33]},
 "m-p78":{"tx":"44f314cf80e0f45a","ops":{"34":{"parts":[[0,"h"],[11,"v"],[248,"v"],[302,"h"],[314,"v"],[732,"v"],[858,"h"],[870,"v"],[1244,"v"],[1334,"h"],[1346,"v"]]},"35":{"parts":[[0,"v"],[78,"h"],[91,"v"]]},"36":{"parts":[[0,"v"]]},"37":{"parts":[[0,"v"],[135,"h"],[149,"v"],[282,"v"],[309,"p"]]},"13":{"parts":[[0,"p"]]}}},
 "m-p80":{"tx":"7a9c8f40dd1dc96e","ops":{"21":{"parts":[[192,"x"]]},"22":{"parts":[[0,"x"]]},"23":{"parts":[[0,"x"]]},"24":{"parts":[[0,"x"],[64,"c"]]}},"refs":[0,1,2,3]},
 "m-p83":{"tx":"1e235cc357ee025f","ops":{"21":{"parts":[[1050,"p"]]},"39":{"parts":[[207,"o"]],"fac":[[12,12,29,53,65,"abstract"]]},"40":{"parts":[[0,"o"]]},"41":{"parts":[[0,"o"]]},"42":{"parts":[[0,"o"]]},"43":{"parts":[[0,"o"]]},"44":{"parts":[[0,"o"]]},"45":{"parts":[[0,"o"]]},"46":{"parts":[[0,"o"]]},"47":{"parts":[[0,"o"]]},"48":{"parts":[[0,"o"]]},"49":{"parts":[[0,"o"]]},"50":{"parts":[[0,"o"]]},"51":{"parts":[[0,"o"]]},"52":{"parts":[[0,"o"]]},"53":{"parts":[[0,"o"]]},"54":{"parts":[[0,"o"]]},"55":{"parts":[[0,"o"]]},"56":{"parts":[[0,"o"]]},"57":{"parts":[[0,"o"]]},"58":{"parts":[[0,"o"]]},"59":{"parts":[[0,"o"]]},"60":{"parts":[[0,"o"]]},"61":{"parts":[[0,"o"]]},"62":{"parts":[[0,"o"]]},"63":{"parts":[[0,"o"]]},"64":{"parts":[[0,"o"]]}}},
 "m-p85":{"tx":"4d4d37ceb13502c3","ops":{"76":{"parts":[[0,"x"]]},"77":{"parts":[[0,"x"]]},"78":{"parts":[[0,"x"]]},"79":{"parts":[[0,"x"]]},"80":{"parts":[[0,"x"]]}},"info":[2],"cutNote":[2,170]},
 "m-p88":{"tx":"fc3e59bdc51bc3cd","ops":{"62":{"parts":[[249,"p"],[582,"p"]]}}},
 "m-p92":{"tx":"82ab0f9b7d9f1816","ops":{"36":{"parts":[[0,"m"],[22,"x"]]},"37":{"parts":[[0,"x"]]},"38":{"parts":[[0,"x"]]}}},
 "m-p98":{"tx":"c21ac27ad0fe1846","ops":{"104":{"parts":[[440,"p"],[629,"p"],[990,"p"]]},"107":{"parts":[[0,"m"],[10,"x"]]},"5":{"parts":[[95,"m"]]},"6":{"parts":[[0,"m"],[56,"c"]]},"0":{"parts":[[0,"m"]]},"2":{"parts":[[0,"o"]]},"3":{"parts":[[0,"m"]]},"108":{"parts":[[0,"e"]]},"109":{"parts":[[0,"e"]]},"110":{"parts":[[0,"a"]]},"111":{"parts":[[0,"k"]]}},"refs":[23,24,25,26,27,28,29,30]},
 "m-p108":{"tx":"ca16aa2cf3b44c3b","ops":{"104":{"parts":[[0,"x"]]},"105":{"parts":[[0,"x"]]},"106":{"parts":[[0,"x"]]},"107":{"parts":[[0,"x"]]},"100":{"parts":[[0,"m"]]},"101":{"parts":[[0,"m"]]},"102":{"parts":[[0,"m"]]},"103":{"parts":[[0,"m"]]},"26":{"parts":[[0,"o"]]}},"notes":[62]},
 "m-p112":{"tx":"3ec74bf4c4aa499f","ops":{"31":{"parts":[[0,"x"]]},"32":{"parts":[[0,"x"]]},"33":{"parts":[[0,"x"]]},"30":{"parts":[[0,"m"]]}},"notes":[14]},
 "m-p113":{"tx":"cd4589944312c13e","ops":{"112":{"parts":[[0,"x"]]}},"refs":[23],"notes":[60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75],"addRefs":[[23,24,18,[25,27,29]],[24,25,18,[31,33]],[25,26,18,[35,37,39]],[26,27,18,[41,43]],[27,28,18,[45,47]],[28,29,18,[49,51]],[29,30,18,[24,26,28]],[30,31,18,[30,32]],[31,32,18,[34]],[32,33,18,[36,38]],[33,34,18,[40]],[34,35,18,[42,44]],[35,36,18,[46]],[36,37,18,[48,50]]]},
 "m-p116":{"tx":"ea11c4743bc5b906","ops":{"47":{"parts":[[0,"o"]],"fac":[[7,0,86.1,100,93.6,"abstract"],[8,0,11.5,100,13.8,"abstract"]]},"48":{"parts":[[0,"o"]]},"49":{"parts":[[0,"o"]]},"50":{"parts":[[0,"o"]]},"51":{"parts":[[0,"o"]]},"52":{"parts":[[0,"o"]]},"53":{"parts":[[0,"o"]]},"54":{"parts":[[0,"o"]]},"55":{"parts":[[0,"o"]]},"56":{"parts":[[0,"o"]]},"57":{"parts":[[0,"o"]]},"58":{"parts":[[0,"o"]]},"59":{"parts":[[0,"o"]]},"60":{"parts":[[0,"o"]]},"61":{"parts":[[0,"o"]]},"62":{"parts":[[0,"o"]]},"63":{"parts":[[0,"o"]]},"64":{"parts":[[0,"o"]]},"65":{"parts":[[0,"o"]]},"66":{"parts":[[0,"o"]]},"67":{"parts":[[0,"o"]]},"68":{"parts":[[0,"o"]]},"69":{"parts":[[0,"o"]]},"70":{"parts":[[0,"o"]]},"71":{"parts":[[0,"o"]]},"72":{"parts":[[0,"o"]]},"73":{"parts":[[0,"o"]]},"74":{"parts":[[0,"o"]]},"75":{"parts":[[0,"o"]]},"76":{"parts":[[0,"o"]]},"77":{"parts":[[0,"o"]]},"78":{"parts":[[0,"o"]]},"79":{"parts":[[0,"o"]]}}},
 "m-p117":{"tx":"abab738c01b665c7","ops":{"1":{"spaces":[143,155]}}},
 "m-p119":{"tx":"67727df3520cbc46","ops":{"51":{"parts":[[0,"o"]],"fac":[[8,0,21.5,100,25.8,"abstract"]]},"52":{"parts":[[0,"o"]]},"53":{"parts":[[0,"o"]]},"54":{"parts":[[0,"o"]]},"55":{"parts":[[0,"o"]]},"56":{"parts":[[0,"o"]]},"57":{"parts":[[0,"o"]]},"58":{"parts":[[0,"o"]]},"59":{"parts":[[0,"o"]]},"60":{"parts":[[0,"o"]]},"61":{"parts":[[0,"o"]]},"62":{"parts":[[0,"o"]]},"63":{"parts":[[0,"o"]]},"64":{"parts":[[0,"o"]]},"65":{"parts":[[0,"o"]]},"66":{"parts":[[0,"o"]]},"67":{"parts":[[0,"o"]]},"68":{"parts":[[0,"o"]]},"69":{"parts":[[0,"o"]]},"70":{"parts":[[0,"o"]]}}},
 "m-p125":{"tx":"24f1c0eeb49c1068","ops":{"4":{"parts":[[0,"m"]]},"37":{"parts":[[0,"o"]],"fac":[[6,0,36.6,100,44.9,"abstract"]]},"38":{"parts":[[0,"o"]]},"39":{"parts":[[0,"o"]]},"40":{"parts":[[0,"o"]]},"41":{"parts":[[0,"o"]]},"42":{"parts":[[0,"o"]]},"43":{"parts":[[0,"o"]]},"44":{"parts":[[0,"o"]]},"45":{"parts":[[0,"o"]]},"46":{"parts":[[0,"o"]]},"47":{"parts":[[0,"o"]]},"48":{"parts":[[0,"o"]]}}},
 "m-p126":{"tx":"739945e6d29a21d9","ops":{"68":{"parts":[[0,"x"]]},"69":{"parts":[[0,"x"]]},"70":{"parts":[[0,"o"]],"fac":[[11,0,18.4,100,30,"abstract"]]},"71":{"parts":[[0,"o"]]},"72":{"parts":[[0,"o"]]},"73":{"parts":[[0,"o"]]},"74":{"parts":[[0,"o"]]},"75":{"parts":[[0,"o"]]},"76":{"parts":[[0,"o"]]},"77":{"parts":[[0,"o"]]},"78":{"parts":[[0,"o"]]},"79":{"parts":[[0,"o"]]},"80":{"parts":[[0,"o"]]},"81":{"parts":[[0,"o"]]},"82":{"parts":[[0,"o"]]},"83":{"parts":[[0,"o"]]}},"refs":[0,1]},
 "m-p128":{"tx":"25c882c7bdd616ef","ops":{"26":{"parts":[[0,"o"]],"fac":[[5,0,76.35,100,85.7,"abstract"]]},"27":{"parts":[[0,"o"]]},"28":{"parts":[[0,"o"]]},"29":{"parts":[[0,"o"]]},"30":{"parts":[[0,"o"]]},"31":{"parts":[[0,"o"]]},"32":{"parts":[[0,"o"]]},"33":{"parts":[[0,"o"]]},"34":{"parts":[[0,"o"]]},"35":{"parts":[[0,"o"]]},"36":{"parts":[[0,"o"]]},"37":{"parts":[[0,"o"]]},"38":{"parts":[[0,"o"]]},"39":{"parts":[[0,"o"]]}}},
 "m-p130":{"tx":"14b7baf2980f087b","ops":{"37":{"parts":[[0,"x"]]}},"refs":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],"notes":[0,1,2],"info":[3]},
 "m-p132":{"tx":"de913aa56560d9d0","ops":{"34":{"parts":[[0,"x"]]}},"refs":[0],"notes":[22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39],"symbols":{"40":23},"restore":[[8,"p",[76,78,80,82]],[8,"p",[84,86,88,90,92,93,77,79,81,83,85,87,89,91]]]},
 "m-p133":{"tx":"f56a37ab756972f5","ops":{"0":{"parts":[[787,"p"],[926,"p"]]},"39":{"parts":[[0,"x"]]},"40":{"parts":[[0,"x"]]},"41":{"parts":[[0,"x"]]}},"info":[5]},
 "m-p135":{"tx":"3ffb9e5b9f167a24","ops":{"8":{"dots":true}}},
 "m-p136":{"tx":"50857656b70304a9","ops":{"54":{"parts":[[390,"p"],[689,"x"]]},"55":{"parts":[[0,"x"]]},"56":{"parts":[[0,"x"]]}},"refs":[16,17,18,19,20,21,22,23,24],"info":[5],"links":{"r22":25},"addRefs":[[6,7,11,[67]]]},
 "m-p138":{"tx":"7ee1786d8b9e7ba8","ops":{},"cutNote":[13,104],"notes":[14,15,16,17,18,19,20,21,22,23,24,25,26,27,28],"symbols":{"29":15,"30":16,"31":17,"32":18,"33":19,"34":20,"35":21,"36":22},"links":{"n14":33}},
 "m-p139":{"tx":"66dfcfe5c6aeeeb4","ops":{"51":{"parts":[[0,"x"]]},"52":{"parts":[[0,"x"]]},"53":{"parts":[[0,"x"]]},"54":{"parts":[[0,"x"]]},"55":{"parts":[[0,"x"]]},"56":{"parts":[[0,"x"]]},"57":{"parts":[[0,"x"]]},"58":{"parts":[[0,"o"]],"fac":[[6,0,69,100,95,"abstract"]]},"59":{"parts":[[0,"o"]]},"60":{"parts":[[0,"o"]]},"61":{"parts":[[0,"o"]]},"62":{"parts":[[0,"o"]]},"47":{"parts":[[0,"p"]]}},"refs":[7,8,9,10,11,12,13,14]},
 "m-p143":{"tx":"f7c519d6e75b7058","ops":{"11":{"spaces":[45,57,72,86,89,94,97,103,203]}}},
 "m-p144":{"tx":"284434918e382b1b","ops":{"70":{"parts":[[0,"x"]]},"71":{"parts":[[0,"x"]]},"72":{"parts":[[0,"x"]]},"73":{"parts":[[0,"x"]]},"74":{"parts":[[0,"x"]]}}},
 "m-p155":{"tx":"e0ba1402db2a4f22","ops":{"73":{"parts":[[0,"x"]]},"74":{"parts":[[0,"e"]]},"75":{"parts":[[0,"a"]]},"76":{"parts":[[0,"a"]]}},"refs":[58,59,60,61,62,63,64,65,66]},
 "m-p156":{"tx":"fb7972bd8ce34028","ops":{"34":{"parts":[[0,"x"]]},"35":{"parts":[[0,"x"]]},"36":{"parts":[[0,"x"]]},"37":{"parts":[[0,"x"]]},"33":{"parts":[[0,"m"]]}}},
 "m-p161":{"tx":"5fe1fd81b6ce193b","ops":{"32":{"parts":[[0,"e"]]},"33":{"parts":[[0,"a"]]},"34":{"parts":[[0,"a"]]},"35":{"parts":[[0,"a"]]},"36":{"parts":[[0,"a"]]},"37":{"parts":[[0,"a"]]}}},
 "m-p162":{"tx":"3704d27cf450ff70","ops":{"2":{"parts":[[0,"m"]]}}},
 "m-p165":{"tx":"26e87b7da401747a","ops":{},"cutNote":[14,69],"notes":[15,16,17,18,19],"links":{"n6":5,"n8":20,"n9":4,"n10":21,"n11":2,"n12":6,"n13":8,"n14":21,"n15":21,"n16":2,"n17":8,"n19":1},"groups":{"2":[5,15,20],"3":[7],"4":[8,11,13],"5":[9,10],"6":[16,25,29],"8":[17,21],"9":[26],"10":[27],"11":[31],"12":[32],"13":[33],"14":[34],"21":[14,18,19]},"symbols":{"2":5,"3":7,"4":8,"5":9,"6":16,"8":17,"9":26,"10":27,"11":31,"12":32,"13":33,"14":34},"addNotes":[[12,6,[18,20],0],[14,6,[22,24],0]],"insertNotes":6,"cutEnd":[5,32]},
 "m-p167":{"tx":"3cf0c0cb67065907","ops":{"45":{"parts":[[0,"x"]]},"46":{"parts":[[0,"x"]]},"47":{"parts":[[0,"x"]]},"48":{"parts":[[0,"x"]]},"49":{"parts":[[0,"x"]]}}},
 "m-p169":{"tx":"459ff1da87f8a618","ops":{"39":{"parts":[[0,"o"]],"fac":[[9,0,5.6,100,92,"contents"],[10,0,5.6,100,92,"contents"]]},"40":{"parts":[[0,"o"]]}}},
 "m-p170":{"tx":"29601f8384294d48","ops":{"50":{"parts":[[160,"o"]],"fac":[[16,0,39.5,100,58.4,"abstract"]]},"51":{"parts":[[0,"o"]]}}},
 "m-p171":{"tx":"e41214f5a26f7f8c","ops":{"63":{"parts":[[0,"x"]]}},"notes":[0,1,2,3,4,5,6,7,8,9,10,11,12],"links":{"n0":13,"n1":14,"n2":15},"symbols":{"13":1,"14":2,"15":3}},
 "m-p173":{"tx":"ffa3c0061c48085d","ops":{"65":{"parts":[[97,"x"]]},"66":{"parts":[[0,"x"]]},"67":{"parts":[[0,"x"]]},"68":{"parts":[[0,"x"]]},"69":{"parts":[[0,"x"]]},"70":{"parts":[[0,"x"],[60,"c"]]},"72":{"parts":[[0,"m"]]}}},
 "m-p174":{"tx":"339f9cd78c4a19d0","ops":{"34":{"parts":[[544,"x"]]},"35":{"parts":[[0,"x"]]},"36":{"parts":[[0,"x"]]},"37":{"parts":[[0,"x"]]},"38":{"parts":[[0,"x"]]},"39":{"parts":[[0,"x"],[63,"c"]]}},"notes":[38,39]},
 "m-p175":{"tx":"390d4af1994b80f4","ops":{"47":{"parts":[[0,"x"]]},"48":{"parts":[[0,"x"]]},"49":{"parts":[[0,"x"]]},"46":{"parts":[[0,"m"]]}}},
 "m-p177":{"tx":"904a51893cff7af0","ops":{"27":{"parts":[[0,"m"],[14,"x"]]},"28":{"parts":[[0,"x"]]}}},
 "m-p187":{"tx":"583779f927e0c148","ops":{"67":{"parts":[[0,"x"]]},"68":{"parts":[[0,"x"]]},"69":{"parts":[[0,"x"]]},"66":{"parts":[[427,"x"]]}},"refs":[2,3,4,5,6,7,8,9],"info":[3],"links":{"r3":17,"r5":10,"r6":11,"r7":12,"r8":13},"cutRef":[1,138]},
 "m-p189":{"tx":"edcf32ead3ac377d","ops":{"26":{"parts":[[190,"x"]]},"27":{"parts":[[0,"x"]]},"28":{"parts":[[0,"x"]]},"29":{"parts":[[0,"x"]]},"30":{"parts":[[0,"x"]]},"31":{"parts":[[0,"x"]]},"32":{"parts":[[0,"x"],[8,"c"]]},"34":{"parts":[[0,"m"]]}}},
 "m-p192":{"tx":"049b83d7608f0594","ops":{"68":{"parts":[[0,"x"]]}},"refs":[2,3,4,5,6,7],"info":[4]},
 "m-p194":{"tx":"8c607f26eb6677d3","ops":{"12":{"parts":[[0,"k"]]},"8":{"parts":[[0,"a"]]},"9":{"parts":[[0,"a"]]},"10":{"parts":[[0,"a"]]},"11":{"parts":[[0,"a"]]}}},
 "m-p195":{"tx":"e0725dcec35586bf","ops":{"11":{"parts":[[0,"e"]]},"12":{"parts":[[0,"a"]]},"13":{"parts":[[0,"a"]]},"14":{"parts":[[0,"a"]]},"15":{"parts":[[0,"a"]]},"16":{"parts":[[0,"a"]]},"10":{"parts":[[0,"m"]]}}},
 "m-p199":{"tx":"5050ef343b4a4a91","ops":{"61":{"parts":[[0,"x"]]}},"refs":[12,13,14,15,16,17,18,19,20]},
 "m-p202":{"tx":"7d974a0b101940ad","ops":{"27":{"parts":[[0,"x"]]},"28":{"parts":[[0,"x"]]},"29":{"parts":[[0,"x"]]},"30":{"parts":[[0,"x"]]},"31":{"parts":[[0,"x"]]}}},
 "m-p205":{"tx":"9f1393a53a642a5d","ops":{"57":{"parts":[[0,"m"]]}}},
 "m-p210":{"tx":"1df62055e4bb0409","ops":{"9":{"parts":[[730,"p"]]},"12":{"parts":[[837,"p"]]},"18":{"parts":[[1512,"p"]]},"22":{"parts":[[0,"o"]],"fac":[[8,0,52.55,100,62.8,"abstract"]]},"23":{"parts":[[0,"o"]]},"24":{"parts":[[0,"o"]]},"25":{"parts":[[0,"o"]]},"26":{"parts":[[0,"o"]]},"27":{"parts":[[0,"o"]]},"28":{"parts":[[0,"o"]]},"29":{"parts":[[0,"o"]]},"30":{"parts":[[0,"o"]]},"31":{"parts":[[0,"o"]]},"32":{"parts":[[0,"o"]]},"33":{"parts":[[0,"o"]]},"34":{"parts":[[0,"o"]]},"35":{"parts":[[0,"o"]]},"36":{"parts":[[0,"o"]]},"37":{"parts":[[0,"o"]]},"38":{"parts":[[0,"o"]]},"39":{"parts":[[0,"o"]]},"40":{"parts":[[0,"o"]]},"41":{"parts":[[0,"o"]]},"42":{"parts":[[0,"o"]]},"43":{"parts":[[0,"o"]]}}},
 "m-p211":{"tx":"66835b11e3b35eed","ops":{"28":{"parts":[[0,"o"]],"fac":[[6,0,5.7,100,84,"abstract"]]},"29":{"parts":[[0,"o"]]},"30":{"parts":[[0,"o"]]},"31":{"parts":[[0,"o"]]},"32":{"parts":[[0,"o"]],"fac":[[7,0,5.7,100,90,"contents"],[8,0,5.7,100,91,"contents"],[9,0,5.7,100,81,"contents"]]},"33":{"parts":[[0,"o"]]},"34":{"parts":[[0,"o"]]},"35":{"parts":[[0,"o"]]},"36":{"parts":[[0,"o"]]},"37":{"parts":[[0,"o"]]},"38":{"parts":[[0,"o"]]},"39":{"parts":[[0,"o"]]},"40":{"parts":[[0,"o"]]},"41":{"parts":[[0,"o"]]},"42":{"parts":[[0,"o"]]},"43":{"parts":[[0,"o"]]},"44":{"parts":[[0,"o"]]},"45":{"parts":[[0,"o"]]},"46":{"parts":[[0,"o"]]},"47":{"parts":[[0,"o"]]},"265":{"parts":[[0,"p"]]},"621":{"parts":[[0,"p"]]},"1047":{"parts":[[0,"p"]]},"104":{"parts":[[0,"o"]]},"138":{"parts":[[0,"o"]]},"148":{"parts":[[0,"o"]]},"173":{"parts":[[0,"o"]]},"218":{"parts":[[0,"o"]]},"346":{"parts":[[0,"o"]]},"519":{"parts":[[0,"o"]]},"908":{"parts":[[0,"o"]]},"1009":{"parts":[[0,"o"]]}}},
 "m-p214":{"tx":"8c6aaf9e8be0d7a9","ops":{"54":{"spaces":[97,105,107,141,143,150,156,161,163]}}},
 "m-p220":{"tx":"2d6203e60f10b70a","ops":{"2":{"spaces":[70,78,80,87,246,299]},"6":{"spaces":[120,130,133,135,206,217,221,223,234,275,278,284,287,292,296,322,328,394,397,403,405]},"13":{"spaces":[43,46,52,55,60,64]},"25":{"spaces":[91,97,107,113,116,121,137,142,146,156,161,170,171,247,250,256,258,301,303,306,309,312,326,329,343,350,360,364,374]}}},
 "m-p222":{"tx":"392fb85089ca2028","ops":{"24":{"parts":[[0,"k"]]},"25":{"parts":[[0,"c"]]},"20":{"parts":[[0,"a"]]},"21":{"parts":[[0,"a"]]},"22":{"parts":[[0,"a"]]},"23":{"parts":[[0,"a"]]},"32":{"parts":[[0,"o"]],"fac":[[6,0,8,100,84,"contents"]]},"33":{"parts":[[0,"o"]]}}},
 "m-p230":{"tx":"1ca55c636217c453","ops":{"52":{"parts":[[0,"x"]]},"53":{"parts":[[0,"x"]]},"54":{"parts":[[0,"x"]]},"55":{"parts":[[0,"x"]]},"56":{"parts":[[0,"x"]]}}},
 "m-p304":{"tx":"cf85ef5d318c73da","ops":{"14":{"parts":[[137,"x"]]},"15":{"parts":[[0,"x"]]},"16":{"parts":[[0,"x"]]},"17":{"parts":[[0,"x"],[24,"c"]]},"21":{"parts":[[0,"m"]]}}},
 "m-p312":{"tx":"e068e723e9096d45","ops":{"26":{"parts":[[541,"x"]]},"27":{"parts":[[0,"x"]]},"28":{"parts":[[0,"x"]]},"29":{"parts":[[0,"x"]]},"30":{"parts":[[0,"x"]]},"31":{"parts":[[0,"x"]]},"32":{"parts":[[0,"x"]]},"33":{"parts":[[0,"x"]]},"34":{"parts":[[0,"x"],[61,"c"]]},"36":{"parts":[[0,"m"]]}}},
 "m-p313":{"tx":"8a0db6592f623985","ops":{"14":{"parts":[[254,"p"],[660,"p"]]},"43":{"parts":[[0,"x"]]},"44":{"parts":[[0,"x"]]},"45":{"parts":[[0,"x"]]},"46":{"parts":[[0,"x"]]}}},
 "m-p314":{"tx":"3fde31f04a2842a9","ops":{"47":{"parts":[[0,"e"]]},"48":{"parts":[[0,"e"],[120,"a"]]},"49":{"parts":[[0,"k"]]}}},
 "m-p315":{"tx":"361e8d5d835a946d","ops":{"49":{"parts":[[0,"o"]],"fac":[[9,0,59,100,91,"abstract"]]},"50":{"parts":[[0,"o"]]},"51":{"parts":[[0,"o"]]}}},
 "m-p317":{"tx":"7c78ea68ce5a8f3e","ops":{"63":{"parts":[[0,"m"],[11,"x"]]},"64":{"parts":[[0,"x"]]},"65":{"parts":[[0,"x"]]},"66":{"parts":[[0,"x"]]},"67":{"parts":[[0,"x"]]},"68":{"parts":[[0,"x"]]},"69":{"parts":[[0,"x"]]},"70":{"parts":[[0,"x"]]},"71":{"parts":[[0,"x"]]},"72":{"parts":[[0,"x"]]},"73":{"parts":[[0,"x"]]},"74":{"parts":[[0,"x"]]}}},
 "m-p321":{"tx":"91157e30386babd7","ops":{"0":{"parts":[[396,"p"]]},"52":{"parts":[[0,"x"]]}},"refs":[2,3,4],"notes":[5],"info":[4]},
 "m-p325":{"tx":"0ed9f38eeb33b843","ops":{"21":{"parts":[[452,"x"]]},"22":{"parts":[[0,"x"]]},"23":{"parts":[[0,"x"]]},"24":{"parts":[[0,"x"]]},"25":{"parts":[[0,"x"]]}},"refs":[0,1,2,3,4,5,6,7]},
 "m-p326":{"tx":"a0bf632eb2b37b94","ops":{"0":{"parts":[[0,"m"]]},"1":{"parts":[[0,"m"]]},"2":{"parts":[[0,"m"]]},"3":{"parts":[[0,"m"]]},"4":{"parts":[[0,"m"],[43,"p"]]}}},
 "m-p327":{"tx":"63a9a64615ac9847","ops":{"117":{"parts":[[72,"x"]]},"118":{"parts":[[0,"x"]]}},"notes":[35,36],"info":[3]},
 "m-p330":{"tx":"0bfd02fc811007d1","ops":{"45":{"parts":[[0,"m"]]},"25":{"parts":[[0,"a"]]}}},
 "m-p334":{"tx":"07c532a33c4a0a4a","ops":{"9":{"parts":[[410,"p"],[927,"p"],[1356,"p"]]},"30":{"parts":[[0,"x"]]},"31":{"parts":[[0,"x"]]}},"refs":[0,1,2,3,4,5]},
 "m-p337":{"tx":"8c39327c7fff96c7","ops":{"0":{"parts":[[0,"x"],[39,"m"]]},"1":{"parts":[[0,"m"]]},"2":{"parts":[[0,"x"]]}}},
 "m-p338":{"tx":"effbdd0ef130e945","ops":{"49":{"parts":[[80,"x"]]},"50":{"parts":[[0,"x"]]},"51":{"parts":[[0,"x"]]},"52":{"parts":[[0,"x"]]},"53":{"parts":[[0,"x"]]},"54":{"parts":[[0,"x"]]},"55":{"parts":[[0,"x"]]},"56":{"parts":[[0,"x"],[14,"c"]]},"57":{"parts":[[0,"x"]]},"58":{"parts":[[0,"m"]]},"32":{"parts":[[0,"p"]]},"34":{"parts":[[0,"p"]]},"37":{"parts":[[0,"p"]]},"40":{"parts":[[0,"p"]]},"42":{"parts":[[0,"p"]]},"44":{"parts":[[0,"p"]]},"47":{"parts":[[0,"p"]]}},"refs":[0,1],"prefix":[58,8,29]},
 "m-p339":{"tx":"a55012e2f1b2c596","ops":{"77":{"parts":[[0,"x"]]},"78":{"parts":[[0,"x"]]},"1":{"dots":true}}},
 "m-p343":{"tx":"79d145a5486e6471","ops":{"51":{"parts":[[0,"o"]],"fac":[[10,12,33.6,51.8,62.4,"abstract"]]},"52":{"parts":[[0,"o"]]},"53":{"parts":[[0,"o"]]},"54":{"parts":[[0,"o"]]},"55":{"parts":[[0,"o"]]},"56":{"parts":[[0,"o"]]},"57":{"parts":[[0,"o"]]},"58":{"parts":[[0,"o"]]},"59":{"parts":[[0,"o"]]},"60":{"parts":[[0,"o"]]},"61":{"parts":[[0,"o"]]},"62":{"parts":[[0,"o"]]},"63":{"parts":[[0,"o"]]},"64":{"parts":[[0,"o"]]},"65":{"parts":[[0,"o"]]},"66":{"parts":[[0,"o"]]},"67":{"parts":[[0,"o"]]},"68":{"parts":[[0,"o"]]},"69":{"parts":[[0,"o"]]},"70":{"parts":[[0,"o"]]},"71":{"parts":[[0,"o"]]},"72":{"parts":[[0,"o"]]},"73":{"parts":[[0,"o"]]},"74":{"parts":[[0,"o"]]},"75":{"parts":[[0,"o"]]},"76":{"parts":[[0,"o"]]},"77":{"parts":[[0,"o"]]},"78":{"parts":[[0,"o"]]},"79":{"parts":[[0,"o"]]},"80":{"parts":[[0,"o"]]},"81":{"parts":[[0,"o"]]},"82":{"parts":[[0,"o"]]},"83":{"parts":[[0,"o"]]},"84":{"parts":[[0,"o"]]},"85":{"parts":[[0,"o"]]},"86":{"parts":[[0,"o"]]},"47":{"spaces":[134,140,142,145,154,157,166,168]}}},
 "m-p346":{"tx":"346fe47ae1fefade","ops":{"36":{"parts":[[0,"m"],[35,"x"]]},"37":{"parts":[[0,"x"]]},"38":{"parts":[[0,"x"]]},"39":{"parts":[[0,"x"]]},"40":{"parts":[[0,"x"]]},"41":{"parts":[[0,"x"]]}}},
 "m-p348":{"tx":"099ecfa0dfd4edd5","ops":{"74":{"parts":[[250,"x"]]},"75":{"parts":[[0,"x"]]},"76":{"parts":[[0,"x"]]},"77":{"parts":[[0,"x"]]},"78":{"parts":[[0,"x"],[51,"m"]]},"80":{"parts":[[0,"x"]]},"81":{"parts":[[0,"x"]]},"82":{"parts":[[0,"x"]]},"83":{"parts":[[0,"x"]]},"79":{"parts":[[0,"m"]]}},"info":[2]},
 "m-p354":{"tx":"a0276ba5355e2918","ops":{"91":{"parts":[[0,"o"]],"fac":[[14,0,77.2,100,88.35,"abstract"]]},"92":{"parts":[[0,"o"]]},"93":{"parts":[[0,"o"]]},"94":{"parts":[[0,"o"]]},"95":{"parts":[[0,"o"]]},"96":{"parts":[[0,"o"]]},"97":{"parts":[[0,"o"]]},"98":{"parts":[[0,"o"]]},"99":{"parts":[[0,"o"]]},"100":{"parts":[[0,"o"]]},"101":{"parts":[[0,"o"]]},"102":{"parts":[[0,"o"]]},"103":{"parts":[[0,"o"]]},"104":{"parts":[[0,"o"]]},"105":{"parts":[[0,"o"]]},"106":{"parts":[[0,"o"]]},"107":{"parts":[[0,"o"]]},"108":{"parts":[[0,"o"]]},"109":{"parts":[[0,"o"]]},"110":{"parts":[[0,"o"]]},"111":{"parts":[[0,"o"]]},"112":{"parts":[[0,"o"]]}}},
 "m-p355":{"tx":"ba9ca57132bde275","ops":{"47":{"parts":[[180,"x"]]},"48":{"parts":[[0,"x"]]},"49":{"parts":[[0,"x"],[47,"p"]]},"6":{"parts":[[0,"m"]]},"52":{"parts":[[0,"o"]]},"53":{"parts":[[0,"o"]]}},"refs":[0,1],"info":[1],"byRefs":[[6,[66,67]],[6,[24,25,27]]]},
 "m-p356":{"tx":"a5d5eed40b095e5e","ops":{"48":{"parts":[[189,"x"]]},"49":{"parts":[[0,"x"]]},"50":{"parts":[[0,"x"]]},"51":{"parts":[[0,"x"]]},"52":{"parts":[[0,"x"]]},"53":{"parts":[[0,"x"]]},"56":{"parts":[[0,"m"]]},"55":{"parts":[[0,"m"]]}},"notes":[18,19,20]},
 "m-p357":{"tx":"1615f95c469b0c44","ops":{"18":{"parts":[[0,"x"]]}},"refs":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18]},
 "m-p366":{"tx":"f45b690cb3937011","ops":{"28":{"parts":[[0,"x"]]},"29":{"parts":[[0,"x"]]},"30":{"parts":[[0,"x"]]}},"info":[5],"notes":[3,4,5,6,7,8,9,10,11],"cutNote":[2,54],"links":{"n3":12,"n4":13,"n5":14,"n6":15,"n7":12,"n8":16,"n9":16,"n10":16,"n11":16,"n12":17,"n13":16,"n14":20,"n15":20,"n16":20,"n17":20,"n18":20,"n19":15},"symbols":{"12":4,"13":5,"14":6,"15":7,"16":16,"17":23,"18":34,"19":37},"cutEnd":[17,59],"addNotes":[[26,8,[53,55,57],10]],"insertNotes":18,"groups":{"12":[4,14,15,21],"13":[5],"14":[6,22],"15":[7,8,9,10,11,12,13,31,32,36],"16":[16,17,18,19,20,24,25,33],"17":[23],"18":[34,35],"19":[37,38],"20":[26,27,28,29,30]}},
 "m-p407":{"tx":"0f7d527e2caaf833","ops":{"51":{"spaces":[218,225,228]}}},
 "m-p426":{"tx":"7ebc59af2607dec2","ops":{"3":{"spaces":[83,162,174,182,185,190,201,203,206,212,413]},"4":{"spaces":[62,128,171,182,184,212,262,265,276,279,326,403,424,436,438,441,446,451,453]}},"cutRef":[8,63]},
 "m-p442":{"tx":"ee79342d28326c18","ops":{"14":{"spaces":[40,165,170,172,179,184]}}},
 "m-p455":{"tx":"2f37514d9f18e282","ops":{"8":{"parts":[[0,"e"]]},"9":{"parts":[[0,"a"]]}}},
 "m-p461":{"tx":"e5c30d6f859d987c","ops":{"0":{"parts":[[0,"o"]]},"1":{"parts":[[0,"o"]]},"2":{"parts":[[0,"o"]]},"3":{"parts":[[0,"o"]]},"4":{"parts":[[0,"o"]]},"5":{"parts":[[0,"o"]]},"6":{"parts":[[0,"o"]]},"7":{"parts":[[0,"o"]]},"8":{"parts":[[0,"o"]]},"9":{"parts":[[0,"o"]]},"10":{"parts":[[0,"o"]]},"11":{"parts":[[0,"o"]]},"12":{"parts":[[0,"o"]]},"13":{"parts":[[0,"o"]]},"14":{"parts":[[0,"o"]]},"15":{"parts":[[0,"o"]]},"16":{"parts":[[0,"o"]]},"17":{"parts":[[0,"o"]]},"18":{"parts":[[0,"o"]]},"19":{"parts":[[0,"o"]]},"20":{"parts":[[0,"o"]]},"21":{"parts":[[0,"o"]]},"22":{"parts":[[0,"o"]]},"23":{"parts":[[0,"o"]]},"24":{"parts":[[0,"o"]]},"25":{"parts":[[0,"o"]]},"26":{"parts":[[0,"o"]]},"27":{"parts":[[0,"o"]]},"28":{"parts":[[0,"o"]]},"29":{"parts":[[0,"o"]]},"30":{"parts":[[0,"o"]]},"31":{"parts":[[0,"o"]]},"32":{"parts":[[0,"o"]]},"33":{"parts":[[0,"o"]]},"34":{"parts":[[0,"o"]]},"35":{"parts":[[0,"o"]]},"36":{"parts":[[0,"o"]]},"37":{"parts":[[0,"o"]]},"38":{"parts":[[0,"o"]]},"39":{"parts":[[0,"o"]]},"40":{"parts":[[0,"o"]]},"41":{"parts":[[0,"o"]]},"42":{"parts":[[0,"o"]]},"43":{"parts":[[0,"o"]]},"44":{"parts":[[0,"o"]]},"45":{"parts":[[0,"o"]]},"46":{"parts":[[0,"o"]]},"47":{"parts":[[0,"o"]]},"48":{"parts":[[0,"o"]]},"49":{"parts":[[0,"o"]]},"50":{"parts":[[0,"o"]]},"51":{"parts":[[0,"o"]]},"52":{"parts":[[0,"o"]]},"53":{"parts":[[0,"o"]]},"54":{"parts":[[0,"o"]]},"55":{"parts":[[0,"o"]]},"56":{"parts":[[0,"o"]]},"57":{"parts":[[0,"o"]]},"58":{"parts":[[0,"o"]]},"59":{"parts":[[0,"o"]]},"60":{"parts":[[0,"o"]]},"61":{"parts":[[0,"o"]]},"62":{"parts":[[0,"o"]]},"63":{"parts":[[0,"o"]]},"64":{"parts":[[0,"o"]]},"65":{"parts":[[0,"o"]]},"66":{"parts":[[0,"o"]]},"67":{"parts":[[0,"o"]]},"68":{"parts":[[0,"o"]]},"69":{"parts":[[0,"o"]]},"70":{"parts":[[0,"o"]]},"71":{"parts":[[0,"o"]]},"72":{"parts":[[0,"o"]]},"73":{"parts":[[0,"o"]]},"74":{"parts":[[0,"o"]]},"75":{"parts":[[0,"o"]]},"76":{"parts":[[0,"o"]]},"77":{"parts":[[0,"o"]]},"78":{"parts":[[0,"o"]]},"79":{"parts":[[0,"o"]]},"80":{"parts":[[0,"o"]]},"81":{"parts":[[0,"o"]]},"82":{"parts":[[0,"o"]]},"83":{"parts":[[0,"o"]]},"84":{"parts":[[0,"o"]]},"85":{"parts":[[0,"o"]]},"86":{"parts":[[0,"o"]]},"87":{"parts":[[0,"o"]]},"89":{"parts":[[0,"m"]]}},"restore":[[1,"p",[15,18,21,24,27,30,33,36,38,41,44,47,50,53,56]],[1,"p",[63,66,69,72,75,78,81,84,87,90,93,96,99]],[1,"p",[102,105,108,111,114,16,19]],[1,"p",[22,25,28,31]],[1,"p",[34,[37,0,15],39,42,45,48,51,54,57,59,61,64]],[1,"p",[67,70,73,76,79,82,85,88,91,94,97,100]],[1,"p",[103,106,109,112,115,1,2,3,5,6,7,8,9,10,12,13,14]],[1,"p",[17,20,23,26,29,32,35,[37,16],40]],[1,"p",[43,46,49,52,55,58,60,62,65,68,71,74,77,80,83,86]],[1,"p",[89,92,95,98,101,104,107,110,113,116]],[2,"c",[0]],[2,"p",[[3,0,13],5,[8,0,15],[10,0,15],13,16,19,22,25,28]],[2,"p",[[31,0,15],[33,0,15],35,38,41,43,45,47,50,53,56,59,62,65,68,71,74]],[2,"p",[77,80,83,[86,0,15],[88,0,15],91]],[2,"p",[92,95,98,101,104,107,110,113,116,119,122,125,128,1,[3,14],6,[8,16]]],[2,"p",[11,14,17,20,23,26,29,[31,16],[33,15]]],[2,"p",[36,39,[42,0,15],[44,0,15],[46,0,15]]],[2,"c",[48,51,54,57,60,63,66,69,72]],[2,"p",[75,78,81,84,[86,16]]],[2,"h",[89]],[2,"p",[93,96,99,102,105,108,111,114,117,120,123,126,[129,0,15],2,4,7,9,12,15,18,21,24,27,30,32,34,37,40,[42,16],[44,15],[46,15]]],[2,"p",[49,52,55,58,61,[64,1],67,70,73,76,79,82,85,87]],[2,"h",[90]],[2,"p",[94,97,100,103,106,109,112,115,118,121,124,127,[129,15]]],[3,"c",[0,3,6,9,12,15,18,21,24,27,30,33,36,39,42,45,48,51,54,57,60,63,66]],[3,"p",[69,72,75,78,81,84,87,90,93,96,99,102,105,[108,0,17],110,113,115,118,121,124,127,130,133,136,1,4,7,10,13,16,19,22,25,28,31,34,37,40,43]],[3,"p",[46,49,52,55,58,61,64,67,70,73,76,79,82]],[3,"p",[85,88,91,94,97,100,103,106,[108,18]]],[3,"h",[112]],[3,"p",[116,119,122,125,128,131,134,137,2,5]],[3,"p",[8,11,14,17,20,23,26,29,32,35,38,41,44,47,50,53,56,59,62,65,68,71,74,77,80,83,86,89,92,95,98,101,104]]]},
 "m-p471":{"tx":"b0f363a30f3025de","ops":{"149":{"parts":[[0,"o"]],"fac":[[18,0,29.4,100,42.9,"abstract"]]}}},
 "m-p472":{"tx":"1ab70923f27c8261","ops":{"171":{"parts":[[6,"o"]],"fac":[[17,0,50.45,100,62.75,"abstract"]]},"172":{"parts":[[0,"o"]]},"173":{"parts":[[0,"o"]]},"174":{"parts":[[0,"o"]]}}},
 "m-p473":{"tx":"086d18cf952d1cc3","ops":{"163":{"parts":[[6,"o"]],"fac":[[16,0,18.55,100,30.86,"abstract"]]}}},
 "m-p6":{"tx":"f6c0be289772dda9","ops":{"33":{"parts":[[0,"p"]]}}},
 "m-p9":{"tx":"f87049b99c7da7ed","ops":{"41":{"parts":[[0,"p"]]}}},
 "m-p50":{"tx":"5c3d4679c98592d5","ops":{"83":{"parts":[[0,"p"]]}}},
 "m-p68":{"tx":"f1f2eff400740dd5","ops":{"7":{"parts":[[0,"p"]]}}},
 "m-p74":{"tx":"7d8bb8bc32695e67","ops":{"12":{"parts":[[0,"p"]]}}},
 "m-p84":{"tx":"0fbcef87c761d7b4","ops":{"50":{"parts":[[0,"p"]]}}},
 "m-p93":{"tx":"11cf0c585cab50e8","ops":{"18":{"parts":[[0,"p"]]}}},
 "m-p95":{"tx":"f0566afcd3102b79","ops":{"72":{"parts":[[0,"v"]]},"74":{"parts":[[0,"v"]]},"75":{"parts":[[0,"v"]]},"77":{"parts":[[0,"v"]]},"92":{"parts":[[0,"o"]]}}},
 "m-p97":{"tx":"3ada6e142d3bfe06","ops":{"9":{"parts":[[0,"o"]]}}},
 "m-p103":{"tx":"ebd96cd73bbd3c5c","ops":{"63":{"parts":[[0,"p"]]}}},
 "m-p106":{"tx":"8edcdc4246b284a9","ops":{"1610":{"parts":[[0,"o"]]},"1344":{"parts":[[0,"o"]]}}},
 "m-p122":{"tx":"a1a21cce7b23fdbe","ops":{"35":{"parts":[[0,"p"]]}}},
 "m-p176":{"tx":"8e5282a5be77dd09","ops":{"8":{"parts":[[0,"p"]]}}},
 "m-p206":{"tx":"1d1d27c244ef6ab1","ops":{"48":{"parts":[[0,"o"],[55,"h"]]}}},
 "m-p318":{"tx":"8a77259d01f9854c","ops":{"154":{"parts":[[0,"p"]]}}},
 "m-p319":{"tx":"50e9b061a2c1e266","ops":{"20":{"parts":[[0,"p"]]}}},
 "m-p322":{"tx":"42939e5f08ebaa9a","ops":{"29":{"parts":[[0,"p"]]}}},
 "m-p350":{"tx":"9a3cca13eb3c2dac","ops":{"37":{"parts":[[0,"o"]]}}},
 "m-p352":{"tx":"2524dd77f4b4f07b","ops":{"16":{"parts":[[0,"p"]]}}},
 "m-p448":{"tx":"dc98aa59f1f38b80","ops":{"31":{"parts":[[0,"p"]]},"105":{"parts":[[0,"p"]]},"139":{"parts":[[0,"p"]]}}},
 "m-p94":{"tx":"681abfe099b7dd4f","ops":{"44":{"parts":[[0,"p"]]}}}
};
/* 英文摘要不显示。逐篇核对过的块：a-b 整段去掉，a.n 从第 n 个字起去掉，前面带 n、r、i 的是注释、文献、信息；开头是文字版本 */
const english={
 "m-p20":"db0202f9f4212f38 91-104",
 "m-p21":"957c65386f580f9c 32-46",
 "m-p26":"dc43af61ab713cb0 62-78",
 "m-p27":"1af89f9d5c34f6d6 34-37",
 "m-p28":"5c556e4218126c26 84-98",
 "m-p29":"12fa06669eb4db7c 22-35",
 "m-p30":"cb19cdb81f3ed570 30.497 31-69 n16.71",
 "m-p37":"6bf864667f3d1418 37-39 41-43",
 "m-p38":"c84fcd05cb2456e2 68-70",
 "m-p39":"f54df4fe6e4e7e27 59-61",
 "m-p40":"ed8e2e6b39f36eb1 78-80",
 "m-p41":"0835607ba0ff1c6e 71-85",
 "m-p42":"8f707a540237d30b 40-51",
 "m-p49":"01bc09249b850514 39-48 n17.8",
 "m-p51":"595929efd411be58 68-70",
 "m-p53":"a3cd49623228332d 26-29",
 "m-p58":"c823c487465f3762 24-39",
 "m-p63":"3243ebaa675d2f59 21-40",
 "m-p64":"a00890118827cb19 63-65",
 "m-p65":"5e4a14477fbcb870 43.25 44-45 46-47",
 "m-p66":"8a062adb31e03c64 25-28",
 "m-p67":"0d50735f06c4d2c5 49-64",
 "m-p69":"2ad042419e06e75e 29-45",
 "m-p72":"7c703d9daeda728f 27-43",
 "m-p77":"3649d38ba2e1aaf1 39-41 43-45",
 "m-p83":"1e235cc357ee025f 39.207 40-64",
 "m-p86":"3f3fb2277a041399 132.46 133-147",
 "m-p88":"fc3e59bdc51bc3cd 62.881 63-63",
 "m-p93":"11cf0c585cab50e8 55-58",
 "m-p95":"f0566afcd3102b79 98-101",
 "m-p98":"c21ac27ad0fe1846 108-111",
 "m-p99":"a1c395d854a5edba 57-73",
 "m-p101":"da4b9e592dd2bfd5 83-84",
 "m-p102":"e69842ffebd00e45 34-36",
 "m-p106":"8edcdc4246b284a9 30-38",
 "m-p110":"fe517b0ebe71a173 123-125",
 "m-p114":"571828adb9df06c2 93-106",
 "m-p115":"2114aa18640e88fd 82-98",
 "m-p116":"ea11c4743bc5b906 46.109 47-79",
 "m-p118":"01aa8b97574ea7ed 88-104",
 "m-p119":"67727df3520cbc46 51-70",
 "m-p123":"a0da074ce2450c60 52-73",
 "m-p125":"24f1c0eeb49c1068 37-48",
 "m-p126":"739945e6d29a21d9 70-83",
 "m-p128":"25c882c7bdd616ef 26-39",
 "m-p129":"863b36c050ffaf7e 47-62",
 "m-p135":"3ffb9e5b9f167a24 45-48",
 "m-p139":"66dfcfe5c6aeeeb4 52-56 58-62",
 "m-p144":"284434918e382b1b 67-69 71-74",
 "m-p148":"1c9c4d412470c1da 74-77",
 "m-p155":"e0ba1402db2a4f22 74-76",
 "m-p157":"5650721c1256f1ba 30-47 n33.48",
 "m-p158":"283c5fb0adee0b25 42-44",
 "m-p161":"5fe1fd81b6ce193b 32-37",
 "m-p162":"3704d27cf450ff70 42-46",
 "m-p168":"2efe5250682496e8 21-25",
 "m-p169":"459ff1da87f8a618 15-21",
 "m-p170":"29601f8384294d48 50.160 51-51",
 "m-p178":"49fd42e11abf1bc3 30-49",
 "m-p190":"bc9ee1ff81166f42 30-48",
 "m-p194":"8c607f26eb6677d3 13-19",
 "m-p195":"e0725dcec35586bf 10-16",
 "m-p200":"bbe888e79ac11c04 52-65",
 "m-p206":"1d1d27c244ef6ab1 46-47",
 "m-p210":"1df62055e4bb0409 22-43",
 "m-p211":"66835b11e3b35eed 28-31",
 "m-p218":"4850e74548966e4d 50-55",
 "m-p222":"392fb85089ca2028 26-31",
 "m-p224":"6bbb610f47094ebd 65-67",
 "m-p230":"1ca55c636217c453 54-55",
 "m-p302":"5547bd19de6a7938 39-58",
 "m-p303":"54307413076341f0 15-16",
 "m-p311":"47b1311eab0fd990 36-57",
 "m-p313":"8a0db6592f623985 40-42 44-46",
 "m-p314":"3fde31f04a2842a9 47-49",
 "m-p315":"361e8d5d835a946d 49-51",
 "m-p319":"50e9b061a2c1e266 70-71",
 "m-p325":"0ed9f38eeb33b843 22-24 26-28",
 "m-p328":"22018622c044ed23 50-66",
 "m-p331":"4f0b513f25218cbd 53-70",
 "m-p332":"203fbf56c8ebe557 31.4 32-49",
 "m-p333":"6a2fb226f56f3690 49-72",
 "m-p343":"79d145a5486e6471 50.7 51-86",
 "m-p347":"8a8fde3cf5b2b55b 79-81",
 "m-p354":"a0276ba5355e2918 91-112",
 "m-p358":"324ac3bbb215a24f 30-59",
 "m-p363":"172f0b6e0c182191 35-52",
 "m-p367":"a9275d6c6f3cd0ae 0-1",
 "m-p409":"f4fda9a4b21b3d5a 0-0",
 "m-p414":"1c7f36f5162cc00c 25-26",
 "m-p418":"be4d18d75cf7c908 0-0",
 "m-p442":"ee79342d28326c18 0-0",
 "m-p455":"2f37514d9f18e282 8-9",
 "m-p466":"0f5efc4de67fd38d 92-93",
 "m-p471":"b0f363a30f3025de 148-149",
 "m-p472":"1ab70923f27c8261 171.6 172-174",
 "m-p473":"086d18cf952d1cc3 163.6",
 "m-p400":"62c6d52da08c3d57 r17.45",
 "m-p474":"a91865d49e791333 r7.26 r8-8",
 "m-p475":"ab855b5e2ec6fde3 r3.139",
 "m-p424":"7723683041e9fe46 i6.10",
 "m-p105":"7e251adff628f055 i3-3",
 "m-p401":"fac303af8e6ac86a i1-6",
 "m-p407":"0f7d527e2caaf833 i5-5",
 "m-p425":"bc5d2f38396ea5a5 i6-9",
 "m-p447":"a27443c9e59248be i5-16",
 "m-p428":"ee25c29e223cf480 i7-10"
};
/* 断开的段落按原页顺序接回：槽=片+片，片=段号:起-止，@页.行为补回的整行，/ 另起一段，空为去掉 */
const joins={
 "m-p2":"ab1be838 0=0:21-+0:0-21+1 1= 11=11:0-649 12=12:0-20+11:649-/12:20-",
 "m-p3":"f8926752 32=33:0-74+32 33=33:74-",
 "m-p6":"f6c0be28 3=4:0-87+3 4=4:87-",
 "m-p7":"a2fdf66d 28=29:0-111+28:1- 29=29:111- 57=58:0-159+57 58=58:159-",
 "m-p9":"f87049b9 45=47:0-129+45 47=47:129-",
 "m-p12":"41fb2e3f 15=15:0-338 16=16+15:338-",
 "m-p14":"5ad5c7ce 15=16+15 16= 28=29:0-88+28 29=29:88-",
 "m-p15":"0170192a 47=47+49 49= 65=65+68 68= 18=18:1-",
 "m-p17":"f57776fe 40=41:0-111+40 41=41:111- 11=11:1-",
 "m-p18":"f7685821 15=16:0-16+15 16=16:16-",
 "m-p20":"db0202f9 83=84:0-79+83 84=84:79-",
 "m-p22":"6ab3b1bb 7=8:0-55+7 8=8:55-",
 "m-p23":"63cfdb0f 21=22:0-45+21 22=22:45- 50=50+52 52=",
 "m-p25":"3aaa78b9 3=3+6 6=",
 "m-p26":"dc43af61 51=52:0-56+51 52=52:56-",
 "m-p27":"1af89f9d 27=28:0-42+27 28=28:42-",
 "m-p29":"12fa0666 16=16+17 17=",
 "m-p31":"f05fd8c5 42=42:0-238+46 44=44:0-139+42:238-/44:139- 46= 48= 52=52:0-58+53:400-/52:58- 53=53:0-400+48",
 "m-p32":"4314588a 73=74:0-104+73 74=74:104-",
 "m-p33":"02514d3a 1=5:20-41+1 5=5:0-20+5:41- 22=23:0-20+22 23=23:20-",
 "m-p34":"705f4ebc 13=14:0-93+13 14=14:93-",
 "m-p35":"8cb39950 39=41:0-91+39 41=41:91- 52=53:0-108+52 53=53:108- 75=76:0-36+75 76=76:36-",
 "m-p36":"510e7f32 17=18+17 18=",
 "m-p37":"6bf86466 14=14:0-312+@2.90+14:312- 28=32:247-268+28 32=32:0-247+32:268-+33 33=",
 "m-p40":"ed8e2e6b 33=34:0-36+33 34=34:36-",
 "m-p45":"83315578 6=6:0-385+@1.66+6:385-",
 "m-p46":"c1e211b4 3=3+5 5=",
 "m-p47":"1584c3fa 49=49+50+51+52 50= 51= 52=",
 "m-p48":"b90e5967 19=25:58-78+19 25=25:0-58+25:78-",
 "m-p51":"595929ef 1=1:0-278+1:300- 2=2:0-20+1:278-300+2:20- 4=5:0-159+4 5=5:159-",
 "m-p52":"ffc117a1 1=1+2 2= 17=18:0-20+17 18=18:20- 31=32:0-20+31 32=32:20- 34=35+34 35=",
 "m-p57":"681d8b6d 20=21:0-60+20 21=21:60- 24=25:0-59+24 25=25:59-",
 "m-p59":"7357aee6 58=59:0-43+58 59=59:43- 23=23+24 24=",
 "m-p60":"d5a24df0 39=40:0-72+39 40=40:72-",
 "m-p64":"a0089011 28=29:0-60+28 29=29:60-",
 "m-p68":"f1f2eff4 3=4:0-90+3 4=4:90- 12=12:0-34 13=13:0-129+12:34-/13:129-",
 "m-p69":"2ad04241 27=28+27 28=",
 "m-p73":"51766e1e 6=7:0-171+6 7=7:171-",
 "m-p75":"6a35322f 12=12:542-+14:0-77+12:0-542+14:77- 14= 25=26:0-111+25 26=26:111-",
 "m-p77":"3649d38b 28=29:0-157+28 29=29:157-",
 "m-p86":"3f3fb227 98=98+99 99=",
 "m-p95":"f0566afc 68=69:0-220+68 69=69:220-",
 "m-p97":"3ada6e14 36=37:0-25+36 37=37:25-",
 "m-p102":"e69842ff 14=15:0-40+14 15=15:40-",
 "m-p103":"ebd96cd7 7=7:277-320+7:0-277+7:320- 42=43:0-44+42 43=43:44- 75=76:0-44+75 76=76:44-",
 "m-p106":"8edcdc42 558=558+559 559= 1525=1525+1526+1527+1528 1526= 1527= 1528= 1609=1609+1611 1611=",
 "m-p108":"ca16aa2c 41=43:0-88+41 43=43:88- 58=59:0-70+58 59=59:70- 87=87:459-476+87:0-459+87:476- 66=66:0-17+66:34-41 88=88:0-19+88:38-41 49=49:0-5+49:12-19 61=61:0-18 86=86:0-11 91=91:0-12 93=93:0-12 95=95:0-13 98=98:0-13",
 "m-p109":"33cec77a 24=24:0-92 25=25:0-52+24:92-/25:52- 34=35:0-16+34 35=35:16-",
 "m-p110":"fe517b0e 52=52:0-147+54/c52:147- 54= 90=90:0-58+94 94=90:58-",
 "m-p111":"c1aef023 0=0:24-+0:0-24 10=12:0-50+10 12=12:50-",
 "m-p113":"cd458994 106=107:0-115+106 107=107:115-",
 "m-p122":"a1a21cce 53=53+@7.63",
 "m-p124":"cb027dcd 50=50:0-148+@5.69+50:148- 55=55:0-8+@6.38+55:8-",
 "m-p127":"ecbbbc34 77=77:0-226+@6.32+77:226- 91=91+92 92= 94=94:0-262+94:272-293+94:262-272+94:293- 99=100:0-17+99 100=100:17-",
 "m-p132":"de913aa5 16=17:0-93+16 17=17:93-",
 "m-p133":"f56a37ab 24=@3.75+24 28=28:0-63+@4.47+28:63-",
 "m-p134":"65d7127d 81=83:0-17+81 83=83:17-",
 "m-p135":"3ffb9e5b 0=",
 "m-p140":"840a47ea 33=@4.95+33",
 "m-p144":"28443491 0=",
 "m-p147":"5f8f066b 62=62:0-177+66:38-58+62:177- 66=66:0-38+66:59-",
 "m-p148":"1c9c4d41 0=",
 "m-p155":"e0ba1402 0=",
 "m-p156":"fb7972bd 13=13:0-120 14=14:0-38+13:120-/14:38- 21=22:0-90+21 22=22:90- 2=2+4 4= 3=",
 "m-p159":"f13934ea 11=12:0-55+11 12=12:55-",
 "m-p160":"4032d23e 27=28:0-55+27 28=28:55- 31=32:0-18+31 32=32:18-",
 "m-p162":"3704d27c 14=14:0-213+@2.43+14:213-",
 "m-p163":"40fc9929 37=37:13-357+@5.44+@5.45+37:0-13/37:357-",
 "m-p164":"5d1ae5c5 22=24:0-17+22 24=24:17- 29=30:0-75+29 30=30:75-",
 "m-p167":"3cf0c0cb 15=15:232-546+15:0-232+15:546-558/15:558-",
 "m-p170":"29601f83 46=47:0-34+46 47=47:34-",
 "m-p174":"339f9cd7 4=4:0-472+@2.42+4:472- 16=17:0-112+16 17=17:112- 25=26:0-36+25 26=26:36-",
 "m-p175":"390d4af1 17=17:0-111 18=18:0-35+17:111-/18:35-",
 "m-p176":"8e5282a5 25=26:0-55+25 26=26:55- 29=30:0-75+29 30=30:75-",
 "m-p177":"904a5189 4=6:0-20+4 6=6:20-",
 "m-p179":"35a6acef 44=44:265-329+44:0-265/44:329-",
 "m-p180":"e894c952 6=7:0-232+6 7=7:232-",
 "m-p181":"cdff418b 9=11:0-19+9 11=11:19- 30=31:0-38+30 31=31:38-",
 "m-p185":"bdd680f4 2=2+4 4=",
 "m-p190":"bc9ee1ff 28=28:0-436 29=29:0-65+28:436-",
 "m-p197":"725b4c54 2=2:0-374+@1.33+2:374- 6=6:0-305+@2.49+6:305- 10=10:0-55+@2.96+10:55- 22=22:0-156+@4.82+22:156- 26=26:0-322+@5.55+26:322-",
 "m-p198":"819e7144 6=6:493-527+6:0-493+6:527- 57=60:0-54+57 60=60:54-",
 "m-p202":"7d974a0b 21=22:0-98+21 22=22:98-",
 "m-p211":"66835b11 549= 550=549+550:3- 195=195:2- 213=213:2- 233=233:2- 242=242:2- 248=248:2- 258=258:2- 274=274:2- 301=301:2- 391=391:3- 395=395:3- 422=422:3- 555=555:3- 576=576:3- 588=588:3- 957=957:3- 965=965:3- 1085=1085:3-",
 "m-p222":"392fb850 189=189:0-33+191:0-70+193/c189:33-/c191:70- 191= 193= 195=195:0-115+197/c195:115- 197=",
 "m-p226":"2d8bca9d 14=14:0-251/14:343- 18=18:0-88+14:251-343+18:88-",
 "m-p231":"1ba0bc84 6=6:0-22+7+8 7= 8= 12=12+13 13= 16=16+17 17= 19=19+20 20= 21=21+22 22= 30=30+31+32 31= 32= 39=39+41 41= 47=47+48 48= 59=59+60 60= 61=61+62 62= 64=64+65 65= 70=70+71 71=",
 "m-p301":"9d3654ff 6=7:0-14+6 7=7:14- 4=4:0-338",
 "m-p304":"cf85ef5d 6=7:0-34+6 7=7:34-",
 "m-p313":"8a0db659 20=20:0-283+@5.91+20:283-",
 "m-p316":"b8569e64 10=11:0-79+10 11=11:79- 28=28:0-523",
 "m-p317":"7c78ea68 51=52:0-136+51 52=52:136- 55=55:47-162+55:0-47/55:162-",
 "m-p318":"8a77259d 145=146:0-77+145 146=146:77- 166=166:0-161 167=167:0-77+166:161-/167:77-",
 "m-p321":"91157e30 46=47:0-386+46 47=47:386-",
 "m-p324":"38d9bc66 9=10:0-64+9 10=10:64-",
 "m-p327":"63a9a646 0=",
 "m-p329":"a7f7f896 20=21:0-73+20 21=21:73-",
 "m-p330":"0bfd02fc 4=5:0-15+4 5=5:15-",
 "m-p334":"07c532a3 4=4:0-497 5=5:0-20+4:497-/5:20- 26=26:0-89+@7.90+26:89-",
 "m-p338":"effbdd0e 43=43:0-17+@7.44+43:17-",
 "m-p340":"704a7a9e 11=11:0-349+14:44-67+11:349- 12=13:0-67+12 13=13:67- 14=14:0-44+14:67- 28=29:0-115+28 29=29:115- 36=37:0-132+36 37=37:132- 41=43:0-163+41 43=43:163- 45=45:0-112+47:224-247+45:112- 47=47:0-224+47:247- 42=42:1-",
 "m-p341":"6cf7a9df 43=44:0-172+43 44=44:172- 58=59:0-78+58 59=59:81-",
 "m-p342":"527768f6 13=13:0-42+@2.82+13:42- 34=34:0-20+@4.53+34:20- 47=47:0-20+@6.33+47:20- 57=57:0-476+@7.41+57:476-",
 "m-p343":"79d145a5 7=9:0-22+7 9=9:22-",
 "m-p345":"5884ae58 0=",
 "m-p346":"346fe47a 5=5:0-242+@2.43+5:242- 15=15:0-181+@4.78+15:181- 23=24:0-280+@6.45+23 24=24:280-",
 "m-p349":"5960df55 8=8:0-179 9=9:0-43+8:179-/9:43- 32=32:0-161+35:0-23+32:161- 35=37+35:23- 37=",
 "m-p350":"9a3cca13 16=17:0-52+16 17=17:52-",
 "m-p351":"16e6b8c9 10=11:0-16+10 11=11:16- 26=27:0-53+26 27=27:53-",
 "m-p352":"2524dd77 5=6:0-137+5 6=6:137- 18=18:0-208 19=19:0-26+18:208-/19:26-",
 "m-p355":"ba9ca571 5=5+7 7= 28=30+28 30=",
 "m-p356":"a5d5eed4 7=8:0-97+7 8=8:97- 22=22:0-117+21/22:117- 21=",
 "m-p362":"b73fc94f 2=2+4:465- 4=4:0-465+5 5=",
 "m-p366":"f45b690c 23=24:0-20+23 24=24:20-",
 "m-p400":"62c6d52d 27=27:0-332+@4.93+27:334-",
 "m-p401":"fac303af 75=75+78 78=",
 "m-p403":"ef03f3d5 9=9:0-130+13:19-41+9:130- 13=13:0-19+13:41-+14+15+16+17+18+19+20+21 14= 15= 16= 17= 18= 19= 20= 21= 26=26:0-42+26:64- 30=30:0-199+26:42-64+30:199- 35=35:0-40+35:61-229+36 36= 37=37+38+39+40+41+42+43+44+45+46+47+48+49+50+51+52+53+54+55+56/57+58+59+60+35:40-61+61+62+63+64+65+66+67+35:229- 38= 39= 40= 41= 42= 43= 44= 45= 46= 47= 48= 49= 50= 51= 52= 53= 54= 55= 56= 57= 58= 59= 60= 61= 62= 63= 64= 65= 66= 67= 74=74+75+76+77+78 75= 76= 77= 78=",
 "m-p405":"a4e40275 9=10+9 10= 20=20:0-783 21=21+20:783- 42=42+47 47= 43= 44= 45= 46=",
 "m-p407":"0f7d527e 1=1+4 4=",
 "m-p408":"7c199710 26=26+29 29= 37=37+40 40=",
 "m-p410":"a3986e91 0= 3=4+3 4=",
 "m-p411":"aff2e630 19=21:0-131+_+19 20=20+21:131- 21= 31=32+31 32= 48=48+51 51= 58=59+58 59= 62=62:0-544 63=63+62:544-",
 "m-p412":"3db1cbd3 4=5+4 5= 15=15:0-1+16:0-1+15:1-+16:1- 16=",
 "m-p415":"a4773e07 27=27+29 29= 39=39+43 43= 45=45+51 51= 53=53+60 60=",
 "m-p417":"4bf5fce9 14=14+15 15=",
 "m-p420":"5c60195b 22=22:0-80+22:261-",
 "m-p421":"eea1aa67 0=",
 "m-p422":"245a7421 8=8:601-618+8:0-601+8:618- 25=25+26 26=",
 "m-p425":"bc5d2f38 14=14+15 15= 18=18+19 19= 99=99+100 100= 84=84+85 85=",
 "m-p427":"14b9dea4 4=4+11 11= 19=19+20:11- 20= 21=21:0-319+24 24=",
 "m-p428":"ee25c29e 7=7+11 11= 12=12+15 15= 19=19+23 23= 49=49+52 52=",
 "m-p430":"bce51e23 58=59+58 59=",
 "m-p431":"81d8f1be 3=4+3 4= 33=34+33 34= 90=91+90 91=",
 "m-p435":"0e2dd910 0=6:0-38+6:67-96+0 5=5:0-172+5:196-248 6=5:248-+20:29-65+20:94-125+6:38-67+6:96-+7+8+9+10+11 7= 8= 9= 10= 11= 17=17+5:172-196 19=19+20:0-29+20:65-94+20:125-183+32:27-56+20:183- 20=22 22=23:0-56+23:84- 23= 27=27:0-84+27:104- 32=32:0-27+32:56-+33+34+35+36 33= 34= 35= 36= 39=39+23:56-84 45=45+46+47+48+27:84-104 46= 47= 48= 51=51:0-258+51:274-390+51:406-464+51:479- 62=62:0-56+62:70- r0=r0+51:258-274 r2=r2+51:390-406 r3=r3+51:464-479 r21=r21+62:56-70",
 "m-p440":"d3ca626d 11=12+11 12= 21=22+21 22=",
 "m-p446":"abf0701d 6=7+6 7=",
 "m-p448":"dc98aa59 49=49+51 51= 57=59+57 59= 60=60+61 61= 70=70+71 71= 72=72+73 73= 93=94+93 94= 121=121+122 122= 142=142+143 143= 150=151+150 151=",
 "m-p453":"ebe50fd7 4=5+4 5=",
 "m-p457":"ffcc6271 14=14:0-100+@4.69+14:100- 30=31:0-38+@8.48+30+31:38- 31=",
 "m-p459":"77450c4e 5=5:0-78+5:98- 8=8:0-38+5:78-98+8:38- 14=14+15 15= 22=22:0-255+35:20-41+22:255- 27=27+28+29+30+31+32+33+34+35:0-20+35:41- 28= 29= 30= 31= 32= 33= 34= 35= 37=37+'分……",
 "m-p460":"472f3a9f 15=15+16:0-166+16:193- 16= 21=21:0-24+16:166-193+21:24- 22=22:0-133+22:146-173+22:197- 78=78+79 79=",
 "m-p462":"f40dc3f4 10=10:0-44+14:382-409+14:432-454+10:44- 14=14:0-382+14:409-432+14:454-+15+16+17+18+19+20+21+22+23+24+25 15= 16= 17= 18= 19= 20= 21= 22= 23= 24= 25= 27=27+28+29+30+31+32+33+34+35+36+37+38+39+40+41+42+43+44+45+46 28= 29= 30= 31= 32= 33= 34= 35= 36= 37= 38= 39= 40= 41= 42= 43= 44= 45= 46= 48=48+49+50+51+57:584-612+53 49= 50= 51= 52= 53= 57=57:0-584+57:612-+58+59+60 58= 59= 60=",
 "m-p466":"0f5efc4d 7=8+7 8= 32=33+32 33=",
 "m-p467":"319ed56d 5=5:0-59+10:0-21+5:59-100+12:20-41+5:100- 6=6:0-19+6:33- 10=48:20-39+10:21-+11 11= 12=12:0-20+12:42-+13 13= 14=14+15+6:19-33 15= 16=16+17+18+19+20+21+22+23+24+25+26+27+28+29+30+31+32+33+34+35+36+37+38+39+40+41+42+43+44+45+46+47+48:0-20+48:39- 17= 18= 19= 20= 21= 22= 23= 24= 25= 26= 27= 28= 29= 30= 31= 32= 33= 34= 35= 36= 37= 38= 39= 40= 41= 42= 43= 44= 45= 46= 47= 48= 50=50:0-705+50:720- 54=54+50:705-720 49=49:0-85",
 "m-p469":"dd59fd8a 65=65+66+67 66= 67= 36=36:1- 46=46:1-",
 "m-p470":"1bb53600 135=135+138 138= 144=144+146 146= 158=158+160 160= 86=86:1-",
 "m-p221":"c1d328dc 31=31+33 33= 32=",
 "m-p438":"808d0960 9=9+10 10=",
 "m-p465":"dbad771b 0=0+1 1=",
 "m-p306":"2f569e1c 61=61+73 73= 62= 63= 64= 65= 66= 67= 68= 69= 70= 71= 72=",
 "m-p333":"6a2fb226 41=41:0-139+39/41:139- 39=",
 "m-p229":"b5f60281 5=5:0-149+6 6=",
 "m-p200":"bbe888e7 10=@3.2+10",
 "m-p118":"01aa8b97 6=@2.2+6",
 "m-p444":"4aaf55c0 12=12:0-131+'。——+13 13=",
 "m-p456":"efc20a7d 35=35+@15.16 37=@15.20+37",
 "m-p201":"3b0a3403 8=8:0-287",
 "m-p307":"1781d2fb 16=16:0-741 25=25:1-",
 "m-p308":"46f9896b 10=10:0-393",
 "m-p309":"f5c7d24f n1=n1+42 42=",
 "m-p107":"27725754 0= 1=a:0-208/a:208-+1 a=",
 "m-p121":"1afa0625 84=84:1-",
 "m-p310":"7f70e424 27=27:1-"
};
const half=t=>t.replace(/[０-９Ａ-Ｚａ-ｚ]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248));
/* 注释错位的三篇：补回漏掉的脚注，正文注号重新对上 */
const remark=(X,f)=>{const go=b=>({...b,...(Array.isArray(b.t)&&{t:b.t.map(([p,t])=>[p,f(p,t)])}),...(b.more&&{more:b.more.map(go)})});X.blocks=X.blocks.map(go)};
const numbered=(t,f)=>t.replace(/\x01n(\d+)\|([^\x02]*)\x02/g,(_,i,s)=>'\x01n'+f(+i,s)+'\x02');
const renote={
 'm-p211':X=>{if(X.blocks[881]?.t==='0')X.blocks[881].t='O';if(X.blocks[968]?.t==='0')X.blocks[968].t='O'},
 'm-p107':X=>remark(X,(p,t)=>p===1?t.replace('①','\x01n0|①\x02').replace('②','\x01n1|②\x02'):t),
 'm-p229':(X,N,B)=>{
  const t=B[5].t.map(x=>x[1]).join(''),own=t.slice(t.indexOf('\x01n6|⑦\x02')+6);
  X.notes.splice(4,3,{...N[5],s:'⑤'},{...N[6],s:'⑥'},{p:2,s:'⑦',t:own},{...N[4],s:'⑧'});
  remark(X,(p,t)=>numbered(t,(i,s)=>i===7?'7|⑧':(i>7?i+1:i)+'|'+s))
 },
 'm-p405':(X,N,B)=>{
  X.notes.splice(16,0,...[43,44,45,46].map((i,j)=>({p:8,s:'①②③④'[j],t:B[i].t.map(x=>x[1]).join('').replace(/^(\x01[^\x02]*\x02|④)\s*/,'')})));
  remark(X,(p,t)=>p===8?numbered(t,(i,s)=>16+'①②③'.indexOf(s)+'|'+s).replace('更多的作为④','更多的作为\x01n19|④\x02'):p===9?numbered(t,(i,s)=>i+4+'|'+s):t)
 }
};
function rejoin(d,m,X,pages){
 const [tx,...rows]=(joins[d.id]||'').split(' ');
 if(!tx||!m.tx.startsWith(tx))return;
 const B=X.blocks.slice(),F=X.refs.slice(),N=X.notes.slice(),abs={k:'p',p:1,t:X.abs||''};
 for(const row of rows){
  const [to,rhs]=row.split('='),ref=to[0]==='r'||to[0]==='n';
  if(to==='a'){X.abs='';continue}
  const made=!rhs?[]:rhs.split('/').map(para=>{
   const cap=para[0]==='c',t=[];let base=null,p=0;
   const put=(pg,s)=>{const z=t.at(-1);if(z&&z[0]===pg)z[1]+=s;else t.push([pg,s])};
   for(const z of para.slice(cap?1:0).split('+')){
    if(z==='_'){t.at(-1)[1]+=' ';continue}
    if(z[0]==="'"){t.at(-1)[1]+=z.slice(1);continue}
    if(z[0]==='@'){const [pg,j]=z.slice(1).split('.').map(Number);if(pages?.[pg-1])put(pg,half(pages[pg-1].ocr53[j][4]).replace(/\s*[\n\t]\s*|[\ue000-\uf8ff]/g,'').trim());continue}
    const [,k,a,e]=z.match(/^([rn]?\d+|a)(?::(\d+)-(\d*))?$/),b=k==='a'?abs:k[0]==='r'?F[+k.slice(1)]:k[0]==='n'?N[+k.slice(1)]:B[+k];
    base??=b;if(b.k==='p')p||=b;
    let at=0;const from=+(a||0),end=e?+e:Infinity,got=[];
    for(const [pg,s] of Array.isArray(b.t)?b.t:[[b.p,b.t||'']]){const q=s.slice(Math.max(0,from-at),Math.max(0,end-at));at+=s.length;if(q)got.push([pg,q])}
    if(got.length){got[0][1]=got[0][1].trimStart();got.at(-1)[1]=got.at(-1)[1].trimEnd()}
    for(const [pg,s] of got)put(pg,s)
   }
   if(!ref&&p)return{...p,t,cap};
   return{...base,p:t[0][0],t:t.map(x=>x[1]).join('')}
  });
  if(ref){X[to[0]==='n'?'notes':'refs'][+to.slice(1)]=made[0];continue}
  const [first,...more]=made;
  X.blocks[+to]=first?more.length?{...first,more}:first:{k:'gone',p:0,t:''}
 }
 renote[d.id]?.(X,N,B)
}
function chinese(d,m,A){
 const each=(rows,f)=>(rows||[]).map(r=>typeof r==='string'?f(r):typeof r.t==='string'?{...r,t:f(r.t)}:Array.isArray(r.t)?{...r,t:r.t.map(([p,t])=>[p,f(t)])}:r);
 const X={...A,blocks:each(A.blocks,half),notes:each(A.notes,half),refs:each(A.refs,half),info:each(A.info,half)};
 for(const k of ['abs','kw'])if(A[k])X[k]=half(A[k]).replace(/(?<![A-Za-z])Abstract\s*[:：][^\u4e00-\u9fff]*$/i,'').trim();
 const [tx,...cuts]=(english[d.id]||'').split(' ');
 if(tx&&m.tx.startsWith(tx))for(const c of cuts){
  const [,k,i,to,n]=c.match(/^([nri]?)(\d+)(?:-(\d+))?(?:\.(\d+))?$/),rows=X[{n:'notes',r:'refs',i:'info'}[k]||'blocks'];
  if(to){for(let j=+i;j<=+to;j++)rows[j]=k==='i'?'':{k:'gone',p:0,t:''};continue}
  const b=rows[i];let left=+n;
  if(typeof b==='string'){rows[i]=b.slice(0,left);continue}
  if(typeof b.t==='string'){b.t=b.t.slice(0,left);continue}
  b.t=b.t.map(([p,t])=>{const s=t.slice(0,Math.max(0,left));left-=t.length;return[p,s]}).filter(r=>r[1])
 }
 rejoin(d,m,X,pageLines.get(A));
 X.refs=X.refs.filter(r=>r.k!=='gone');
 if(pageLines.has(A))pageLines.set(X,pageLines.get(A));
 return X
}
function readingOrder(d,m,X){
 const plan=layouts[d.id],pages=pageLines.get(X);
 if(!plan||!m.tx.startsWith(plan.tx)||(!pages&&(plan.restore||plan.addNotes||plan.addRefs)))return {main:(X.blocks||[]).filter(b=>b.k!=='gone').flatMap(b=>[b,...(b.more||[])]),plan:{}};
 const main=[],other=[],notes=[...X.notes],refs=[...X.refs],extra=[];
 const lines=(pg,ids,sep='')=>ids.map(i=>{
  const [index,start,end]=Array.isArray(i)?i:[i];
  return pages[pg-1].ocr53[index][4].slice(start,end)
 }).join(sep);
 function place(b,type){
  if(type==='x'||type==='o'){other.push(b);return}
  if(type==='c'){
   const prev=main.findLast(z=>z.k==='p'&&z.type!=='m');
   if(prev){prev.t=prev.t.concat(b.t);return}
  }
  main.push(b)
 }
 for(const [pg,type,ids] of plan.restore||[]){
  const t=lines(pg,ids);
  const text=d.id==='m-p461'?t.replace('另-个','另一个').replace('新否典','新古典').replace('抛奔','抛弃').replace('Minimalmusic','Minimal music'):t;
  const suffix=d.id==='m-p132'&&ids[0]===76?'\x01n40|㉓\x02':'';
  place(type==='h'?{k:'h',l:2,p:pg,t:text}:{k:'p',p:pg,t:[[pg,text+suffix]]},type)
 }
 const ordered=d.id==='m-p132'?main.splice(0):[];
 X.blocks.forEach((b,i)=>{
  if(b.k==='gone')return;
  const op=plan.ops[i];
  if(!op){main.push({...b},...(b.more||[]));return}
  if(plan.swap?.[0]===i){
   const [,a,z]=plan.swap,[[pg,s]]=b.t;
   b={...b,t:[[pg,s.slice(a,z)+s.slice(0,a)+s.slice(z)]]}
  }
  if(plan.prefix?.[0]===i){
   const [,p,line]=plan.prefix;
   b={...b,t:[[p,lines(p,[line])+' '],...b.t]}
  }
  const spans=Array.isArray(b.t)?b.t:[[b.p,b.t||'']];
  const cuts=op.parts?[...op.parts]:[];
  if(!cuts.length||cuts[0][0])cuts.unshift([0,null]);
  cuts.forEach(([start,type],j)=>{
   if(b.k==='fig'){place({...b},type);return}
   const stop=cuts[j+1]?.[0]??Infinity,t=[];
   let offset=0;
   for(const [pg,src] of spans){
    const a=Math.max(offset,start),z=Math.min(offset+src.length,stop);
    if(z>a){
     let s=src.slice(a-offset,z-offset);
     for(const at of (op.spaces||[]).slice().reverse())if(at>=a&&at<z)s=s.slice(0,at-a)+' '+s.slice(at-a);
     if(op.dots)s=s.replace(/獉+/g,'');
     if(s)t.push([pg,s])
    }
    offset+=src.length
   }
   if(!t.length)return;
   const p=t[0][0];
   if(type==='h')place({k:'h',l:3,p,t:t.map(r=>r[1]).join('')},type);
   else if(b.k!=='p'&&(!type||type==='x'||type==='o'))place({...b},type);
   else place({...b,k:'p',type,p,t},type)
  });
  if(op.dots)other.push(b);
  for(const rect of op.fac||[])if(rect[5]!=='abstract')main.push({k:'fac',p:rect[0],rect})
 });
 main.push(...ordered);
 for(const [cut,src] of [[plan.cutNote,notes],[plan.cutRef,refs]])if(cut){
  const [i,at]=cut,row=src[i];
  other.push({k:'p',p:row.p,t:[[row.p,row.t.slice(at)]]});
  src[i]={...row,t:row.t.slice(0,at)}
 }
 if(plan.appendNote){
  const [i,p,ids]=plan.appendNote;
  notes[i]={...notes[i],t:notes[i].t+lines(p,ids)}
 }
 if(plan.cutEnd){
  const [i,at]=plan.cutEnd;
  other.push({k:'p',p:notes[i].p,t:[[notes[i].p,notes[i].t.slice(at)]]});
  notes[i]={...notes[i],t:notes[i].t.slice(0,at)}
 }
 for(const [sym,p,ids,cut=1] of plan.addNotes||[])notes.push({s:circled(sym),p,t:lines(p,ids).slice(cut)});
 for(const [before,sym,p,ids] of plan.addRefs||[]){
  const t=lines(p,ids,' ').replace(/^[［\[]?\d+[\]］〕]\s*/,'').replace(/- ([a-z])/g,'$1')
   .replace('Brahmsand','Brahms and').replace('cismandPolitics','cism and Politics').replace('19thCentury','19th Century').replace('revisededition','revised edition').replace('ThomasGrey','Thomas Grey');
  extra.push([before,refs.length]);refs.push({p,t:'['+sym+']'+t})
 }
 for(const [j,[p,ids]] of (plan.byRefs||[]).entries()){
  extra.push([j+2,refs.length]);refs.push({p,t:lines(p,ids)})
 }
 return {plan,main,other,notes,refs,extra}
}

/* 学位论文：封面、声明、目录不当正文排。封面收成一段小字的题名页，栏目和内容分开；目录排成题目对页码 */
function thesisFront(art,m){
 if(!/(博士|硕士)(学位)?论文/.test(m.j||''))return;
 const kids=[...art.children].filter(c=>c.dataset.page),body=kids.findIndex(c=>c.tagName==='H2');
 if(body<1)return;
 const head=kids.slice(0,body),txt=c=>c.textContent.replace(/\s+/g,' ').trim(),isH=c=>/^H[23]$/.test(c.tagName);
 const START=/^(摘\s*要|论文提要|内容提要|中文文摘|英文文摘|abstract|关键词|献给)/i,DECL=/原创性声明|独创性声明|使用授权|授权书|授权的说明/,TOC=/^(目\s*录|contents)$/i;
 const LAB=/(Title(?=[ \u4e00-\u9fff])|学校代码|单位代码|学校编号|图书分类号|学号|论文题目|作者姓名|学科专业|研究方向|指导教师|提交答辩时间|修改定稿时间|论文提交日期|论文评阅人|论文答辩日期|答辩委员会主席|学位授予单位|学位授予日期|申请学位级别|导师姓名职称|专业名称|评阅人)[：:]?|(学科|专业方向|专业|作者|导师|完成时间)[：:]/g;
 const size={};for(const c of head)size[c.dataset.page]=(size[c.dataset.page]||0)+txt(c).length;
 const first=head[0].dataset.page,cover=!head.some(c=>c.dataset.page===first&&isH(c)&&START.test(txt(c)));
 const rows=c=>{
  if(c.tagName==='FIGURE'||c.querySelector('a'))return;
  const t=txt(c),hits=[...t.matchAll(LAB)];if(!hits.length)return;
  const pg=c.querySelector(':scope>.mp-pg'),pre=t.slice(0,hits[0].index).trim(),out=[],line=x=>out.push(h('span',{class:'mp-fp'},x));
  if(pre)line(pre);
  hits.forEach((k,i)=>{
   const l=k[1]||k[2];let v=t.slice(k.index+k[0].length,hits[i+1]?.index).trim(),more='';
   const cut=/代码|编号|学号|分类号/.test(l)?/^[A-Za-z0-9.\-]*/:/时间|日期/.test(l)?/^[\d\s年月日〇零○一二三四五六七八九十.\-—\/]*/:null;
   if(cut){const m=v.match(cut)[0];more=v.slice(m.length).trim();v=m.trim()}
   if(v)out.push(h('span',{class:'mp-fr'},h('span',{class:'mp-fl'},l),v));
   if(more.length>60)c.after(h('p',{},more));else if(more)line(more)
  });
  c.replaceChildren(...(pg?[pg]:[]),...out)
 };
 const toc=c=>{
  if(c.querySelector('a'))return;
  const t=txt(c),pg=c.querySelector(':scope>.mp-pg');
  let hits=[...t.matchAll(/(.+?)\s*[.…·]{2,}\s*([\dIVXivx]+)\s*/g)];
  if(hits.length<3){const old=hits;
   hits=[...t.matchAll(/(.+?[^\d\s.．)）])\s*(\d{1,3})(?=\s+|$|[\u4e00-\u9fff《（(]|\d[)）.．])\s*/g)];
   if(hits.length<3||hits.some((k,i)=>i&&+k[2]<+hits[i-1][2]))hits=old
  }
  if(!hits.length)return;
  const end=hits.at(-1).index+hits.at(-1)[0].length,rest=t.slice(end).trim();
  c.replaceChildren(...(pg?[pg]:[]),...hits.map(k=>h('span',{class:'mp-tr'},h('span',{},k[1].replace(/[.…·\s]+$/,'')),h('i',{}),h('span',{},k[2]))),...(rest?[h('span',{class:'mp-tr'},h('span',{},rest))]:[]))
 };
 const open=head.findIndex(c=>(isH(c)&&(START.test(txt(c))||TOC.test(txt(c))))||/mp-abstract|mp-keywords|pp-abs/.test(c.className));
 /* 识别错字、扫进来的印章、作者本人的电话：不照排 */
 const scrub=c=>{
  if(c.tagName==='FIGURE')return;
  const w=document.createTreeWalker(c,NodeFilter.SHOW_TEXT);
  for(let x;x=w.nextNode();){
   const v=x.data.replace(/上海言樂学院/g,'上海音乐学院').replace(/照母楼上音研究生部/g,'').replace(/导师签名([:：])极燕迪/,'导师签名$1杨燕迪').replace(/学位论文作者毕业后去向[:：].*$/,'').replace(/(电话|手机)?[:：]?\s*1[3-9]\d{9}/g,'');
   if(v!==x.data)x.data=v
  }
  if(!txt(c))c.style.display='none'
 };
 /* 西文目录：标题常被拆在几段里，按页合起来再分行 */
 const latin=list=>{
  const by=new Map();for(const c of list){const k=c.dataset.page;by.has(k)||by.set(k,[]);by.get(k).push(c)}
  for(const cs of by.values()){
   if(cs.some(c=>c.querySelector('a')))continue;
   const t=cs.map(txt).join(' ').replace(/([A-Za-z”"])\.(\d{1,3})(?=\s+\d+[.\s])/g,'$1……$2'),out=[];let end=0;
   for(const k of t.matchAll(/(.+?)\s*[.…·]{2,}\s*((?:\d+|[IVXivx]+)(?![A-Za-z]|\.\d))?\s*/g)){out.push([k[1].trim(),k[2]||'']);end=k.index+k[0].length}
   if(out.length<3)continue;
   const rest=t.slice(end).trim();if(rest)out.push([rest,'']);
   const pg=cs[0].querySelector(':scope>.mp-pg');
   cs[0].replaceChildren(...(pg?[pg]:[]),...out.map(([a,b])=>h('span',{class:'mp-tr'},h('span',{},a),...(b?[h('i',{}),h('span',{},b)]:[]))));
   cs.slice(1).forEach(c=>{c.replaceChildren();c.style.display='none'})
  }
 };
 let mode='',last=null,west=false;const lat=[];
 for(const [n,c] of head.entries()){
  const t=txt(c),pg=c.dataset.page;
  if(isH(c)){mode=DECL.test(t)?'decl':TOC.test(t)?'toc':'';west=/^contents$/i.test(t)}
  const front=mode==='decl'||(cover&&pg===first)||(mode===''&&size[pg]<(n<open?400:24)&&!START.test(t)&&!/^谨以/.test(t)&&(n<open||c.tagName!=='FIGURE'));
  if(front){c.classList.add('mp-front');if(mode==='decl'&&!isH(c))c.classList.add('mp-decl');scrub(c);rows(c);last=c}
  else if(mode==='toc'){c.classList.add('mp-toc');if(!isH(c))west?lat.push(c):toc(c)}
 }
 latin(lat);
 if(last&&last.style.display==='none')last=[...head].reverse().find(c=>c.classList.contains('mp-front')&&c.style.display!=='none');
 last?.classList.add('mp-front-end')
}
/* 期刊文章开头夹带的分类号、刊名、作者简介：收成小字 */
function journalHead(art,m){
 const kids=[...art.children].filter(c=>c.dataset.page).slice(0,4),au=(m.au||'').trim();
 const HEAD=[/^\s*中图分类[号法]\s*[:：]\s*[A-Z][\w.\-—–]*(\s*文献标识码\s*[:：]\s*[A-Z])?(\s*文章编号\s*[:：]\s*[\d\-()（）]+)?/,/^[·\s]*DOI\s*[:：]\s*10[.．]\d+\s*[\/／]\s*[\w.\-\/／．]+/i,/^\s*栏目策划\s*[:：]\s*陈瑜/];
 for(const c of kids){
  if(c.tagName!=='P'||c.className)continue;
  const t=c.textContent.replace(/\s+/g,' ').trim();
  if(t.length<200&&/^(中图分类[号法]|文献标识码|文章编号|栏目策划|[·\s]*DOI\s*[:：])|JOURNAL OF|(作者|译者)简介[:：]/i.test(t)){c.classList.add('mp-imprint');continue}
  /* 刊头和正文粘在同一段：刊头拆出去排小字；段首的作者署名页眉已有，去掉 */
  const x=[...c.childNodes].find(n=>n.nodeType===3&&n.data.trim());if(!x)continue;
  const hit=HEAD.map(r=>x.data.match(r)).find(Boolean);
  if(hit&&x.data.length-hit[0].length>20){c.before(h('p',{class:'mp-imprint'},hit[0].replace(/^[·\s]+/,'').trim()));x.data=x.data.slice(hit[0].length).trimStart()}
  else if(/^[\u4e00-\u9fff]{2,4}$/.test(au)&&x.data.trimStart().startsWith(au)&&x.data.length>80&&!/^(先生|教授|老师|同志|的|在|是|曾|认为|指出|提出|说|与|和)/.test(x.data.trimStart().slice(au.length)))x.data=x.data.trimStart().slice(au.length)
 }
}
function buildPaper(d,v,A){
 const m=v.master,[main,...rest]=String(d.title||'').split(/——/),sub=rest.join('——').trim(),X=A?chinese(d,m,A):{blocks:[],notes:[],refs:[],info:[],by:[]};
 const proof=readingOrder(d,m,X),plan=proof.plan;
 const pgs=new Set(),mark=n=>{if(pgs.has(n))return null;pgs.add(n);return h('span',{class:'mp-pg','data-page':String(n),'data-scan-page':String(n),'data-n':String(n),role:'button','aria-label':'第 '+n+' 页'})};
 const run=(t,original=false)=>neat(t).split(/(\x01[^\x02]*\x02)/).filter(Boolean).map(s=>{const k=s.match(/^\x01([nr])(\d+)\|([^\x02]*)\x02$/);if(!k)return s;const i=1+((!original?plan.links?.[k[1]+k[2]]:undefined)??+k[2]);return k[1]==='n'?h('a',{class:'pp-fn',href:'#pp-fn-'+i,'data-fn':String(i)},k[3]):h('a',{class:'pp-fn mp-ref',href:'#pp-rf-'+i,'data-rf':String(i)},k[3])});
 const inline=t=>t.includes('\x01')?run(t):[t];
 const art=h('article',{class:'pp-paper mp-paper'},h('header',{class:'pp-head'},m.dir?h('p',{class:'pp-kicker mp-genre',style:'--c:'+tone(m.dir)},glyph(m.dir),h('span',{},m.dir)):null,h('h1',{},bits(main.trim(),14).map(w=>w.length>1&&wide(w)<=14?h('span',{class:'mp-w'},w):w)),sub?h('p',{class:'pp-sub'},...sub.split(/(《[^《》]{1,10}》)/).map(t=>/^《[^《》]{1,10}》$/.test(t)?h('span',{class:'mp-w'},t):t),...(X.subtitleMark?run(X.subtitleMark):[])):null,h('p',{class:'pp-meta-line'},[d.author,src(m,false)].filter(Boolean).join('　·　'))));
 if(X.abs||X.kw)art.append(h('div',{class:'pp-abs'},X.abs?h('p',{},h('span',{class:'pp-lab'},'摘要'),X.abs):null,X.kw?h('p',{class:'pp-kw'},h('span',{class:'pp-lab'},'关键词'),X.kw):null));
 /* 图里漏出来的碎字不进正文 */
 const bare=t=>t.replace(/\x01[^\x02]*\x02/g,'').replace(/[\s\p{P}\p{S}]/gu,''),lead=[],NO='\\d{4}\\s*[—–－-]+\\s*\\d{3}[\\dXx]\\s*[—–－-]*\\s*[（(]\\s*\\d{4}\\s*[）)]\\s*\\d{1,2}\\s*[—–－-]+\\s*\\d{3,4}\\s*[—–－-]+\\s*\\d{2}',
  HEAD=new RegExp('^[^。]{0,90}?(?:中[图国]分类号|文献[标识][识志别]码)[^。]{0,140}?'+NO+'(?:\\s*DOI\\s*[:：]\\s*10[^\\u4e00-\\u9fff]{0,50}?[.．]\\d{4}[.．]\\d{2}[.．]\\d{3})?\\s*');
 /* 分类号、单位这类刊头信息收到文末，重复的题目和署名不再出现 */
 const front=bs=>{let k=0;return bs.flatMap(b=>{if(b.type||b.k==='fig'||k++>5)return[b];const t=raw(b).replace(/※/g,'');if(bare(t)===bare(d.title)||bare(t)===bare(main)||d.author&&bare(t)===bare(d.author))return[];if(b.k!=='p')return[b];
  const m=t.match(HEAD);if(m||/^[^。]{0,60}中[图国]分类号[^。]{0,70}$/.test(t)||/^[（(][^（）()。]{4,60}\d{6}[）)]?$/.test(t)){const c=m?m[0]:t;lead.push(c.trim());if(t.length-c.length<6)return[];const[[p,x],...z]=b.t;const y=x.replace(/\x01[^\x02]*\x02/g,'');return x.replace(/\x01[^\x02]*\x02/g,'').startsWith(c)?[{...b,t:[[p,x.startsWith(c)?x.slice(c.length):y.slice(c.length)],...z]}]:[b]}return[b]})};
 const raw=b=>(typeof b.t==='string'?b.t:(b.t||[]).map(x=>x[1]).join('')).replace(/\x01[^\x02]*\x02/g,'※').trim(),figs=new Set((X.blocks||[]).filter(b=>b.k==='fig').map(b=>b.p));
 const B=front(proof.main).filter(b=>{if(b.type)return true;if(b.k!=='p'&&b.k!=='cap')return true;const t=raw(b);return!(/^[·\s]*$/.test(t)||/^[\u4e00-\u9fff]$/.test(t)||b.k==='p'&&figs.has(b.p)&&t.length<=16&&/^[\x20-\x7e]+$/.test(t))}),cap=new Map(),used=new Set();
 /* 连在一起的图题、照片说明逐条分行 */
 const many=t=>[/(?=(?:图表|图|谱例|例|表)\s*\d{1,3}\s*[.．、](?!\d))/,/(?=(?<!\d)\d{1,2}[.．]\s*(?:19|20)\d\d年)/].map(r=>t.split(r).filter(x=>x.trim())).find((q,i)=>q.length>1&&(i?/^\d/:/^(?:图|谱例|例|表)/).test(t));
 /* 图题挨着哪张图就归哪张 */
 B.forEach((b,i)=>{if(b.k!=='cap')return;const c=[i-1,i+1,i-2,i+2].filter(j=>B[j]?.k==='fig'&&B[j].p===b.p&&!cap.has(j)).map(j=>[j,Math.min(Math.abs(B[j].q[1]-b.q[3]),Math.abs(b.q[1]-B[j].q[3]))]).sort((x,y)=>x[1]-y[1])[0];if(c&&c[1]<190){cap.set(c[0],[b,b.q[1]<B[c[0]].q[1]]);used.add(i)}});
 let first=true;B.forEach((b,i)=>{
  if(b.k==='fac'){
   const [pg,x,y,r,z]=b.rect,[hash,w,height]=m.pg[pg-1];
   const title='目录 · 第 '+pg+' 页';
   const image=h('img',{'data-h':hash,alt:title});
   image.style.cssText='width:'+10000/(r-x)+'%;height:'+10000/(z-y)+'%!important;left:'+(-100*x/(r-x))+'%;top:'+(-100*y/(z-y))+'%';
   const frame=h('button',{type:'button',class:'mp-cut','data-scan-page':String(pg),'aria-label':title+'，查看原页'},image);
   frame.style.aspectRatio=String((w*(r-x))/(height*(z-y)));
   art.append(h('figure',{class:'mp-fac','data-page':String(pg)},mark(pg),frame,h('figcaption',{},title+' · 查看原页',h('button',{type:'button','data-scan-page':String(pg),'aria-label':'打开第 '+pg+' 页'},' ↗'))))
  }else if(b.k==='h')art.append(h(b.l===2?'h2':'h3',{'data-page':String(b.p),class:b.l===4?'mp-h4':null},mark(b.p),...inline(b.t)));
  else if(b.k==='p'&&!b.type&&b.t.length===1&&many(raw(b))){for(const t of many(b.t[0][1])||[b.t[0][1]])art.append(h('p',{class:t.length<60?'pp-cap':null,'data-page':String(b.t[0][0])},mark(b.t[0][0]),...run(t)))}
  else if(b.k==='p'){const p=h('p',{'data-page':String(b.t[0][0]),class:({a:'mp-abstract',k:'mp-keywords',m:'mp-imprint',v:'mp-verse',e:'mp-english'})[b.type]||(b.cap?'pp-cap':b.quote?'mp-quote':null)});for(const[n,t]of b.t){const k=mark(n);if(k)p.append(k);p.append(...run(t))}art.append(p)}
  else if(b.k==='cap'){if(!used.has(i))art.append(h('p',{class:'pp-cap','data-page':String(b.p)},mark(b.p),...inline(b.t)))}
  else if(b.k==='fig'){const c=cap.get(i),t=c?h('figcaption',{},...inline(c[0].t)):null,img=h('img',{alt:c?t.textContent:'第 '+b.p+' 页图',width:String(b.w),height:String(b.h),'data-h':b.f});img.style.width=Math.min(100,Math.max(34,Math.round(b.pw*(b.pw<.5?150:112))))+'%';art.append(h('figure',{class:'pp-fig mp-fig'+(b.col?' mp-fig-color':b.ph?' mp-fig-photo':''),'data-page':String(b.p)},mark(b.p),c?.[1]?t:null,img,c?.[1]?null:t))}
 });
 const N=proof.notes||X.notes||[],F=proof.refs||X.refs||[],I=[...lead,...(X.info||[]).filter((t,i)=>t&&!plan.info?.includes(i))];
 const noteText=t=>d.id!=='m-p402'?[neat(t)]:run(t.replace(/［\d+］/g,sym=>{
  const j=F.findIndex(r=>r.t.startsWith(sym));
  return j<0?sym:'\x01r'+j+'|'+sym+'\x02'
 }));
 const back=h('section',{class:'pp-back'}),source=h('details',{class:'mp-source'},h('summary',{},'同页材料与原识别文字'));
 for(const b of proof.other||[]){
  if(b.k==='fig'){
   source.append(h('figure',{class:'mp-fig','data-page':String(b.p)},h('img',{alt:'第 '+b.p+' 页图','data-h':b.f})))
  }else{
   const chunks=typeof b.t==='string'?[[b.p,b.t]]:b.t;
   for(const [pg,t] of chunks)source.append(h('p',{'data-page':String(pg)},...run(t,true)))
  }
 }
 function list(rows,isNote){
  const cls=isNote?'pp-notes mp-notes':'pp-refs mp-refs',ol=h('ol',{class:cls}),aside=h('ol',{class:cls});
  const hidden=isNote?plan.notes:plan.refs;
  const order=rows.map((_,i)=>i);
  if(isNote&&plan.insertNotes)order.splice(plan.insertNotes,0,...order.splice(X.notes.length));
  if(!isNote)for(const [before,id]of proof.extra||[]){order.splice(order.indexOf(id),1);order.splice(before,0,id)}
  for(const i of order){
   const r=rows[i],num=plan.symbols?.[i],k=!isNote&&r.t.match(/^([\[［〔【(（]?\d{1,3}[\]］〕】)）.．、])\s*/);
   const sym=isNote?(num?circled(num):r.s||'·'):k?'['+k[1].replace(/\D/g,'')+']':'·';
   const group=isNote&&plan.groups?.[i];
   const body=group?r.t.replace(/^[①-⑳㉑-㉟0-9]+(?=分别|均出自|季羡林|张洪岛|余秋雨)/,''):r.t;
   const li=h('li',{id:(isNote?'pp-fn-':'pp-rf-')+(i+1),'data-page':String(r.p),'data-sym':sym},
    h('p',{},...(isNote?[...(group?.slice(1).map(circled)||[]),...noteText(body)]:[k?r.t.slice(k[0].length):r.t])));
   (hidden?.includes(i)?aside:ol).append(li)
  }
  if(ol.children.length)back.append(h('h2',{},isNote?'注释':'参考文献'),ol);
  if(aside.children.length)source.append(aside)
 }
 list(N,true);list(F,false);
 if(I.length)back.append(h('p',{class:'pp-author-bio'},I.flatMap((t,i)=>[i?h('br'):null,t])));
 for(const i of plan.info||[])source.append(h('p',{},X.info[i]));
 if(source.children.length>1){
  back.append(source);
  source.addEventListener('toggle',()=>{if(art.isConnected)window.dispatchEvent(new Event('resize'))});
  const obs=new MutationObserver(()=>{if(source.querySelector('mark[data-note]'))source.open=true});
  obs.observe(source,{childList:true,subtree:true});
  art.addEventListener('click',e=>{const a=e.target.closest('a.pp-fn');if(a&&source.querySelector(a.getAttribute('href')))source.open=true},true)
 }
 thesisFront(art,m);journalHead(art,m);
 if(back.children.length)art.append(back);
 return{article:art,charts:charts?.[d.id]||[]}}

/* 论文交给书库阅读页：返回同一种条目，图和文字取自加密文件 */
const docs=new Map();
function doc(id){const p=D&&P[id.slice(2)];if(!p||!id.startsWith('m-'))return null;
 if(!docs.has(id))docs.set(id,{id,title:p.t,level:'名师',region:'国内',kind:'论文',author:p.au,year:p.y?String(p.y):'',journal:p.j,publisher:'',volume:'',issue:p.iss,pages:p.pages||'',versions:[{title:'原文',scan:'paper',master:p,start:1,count:p.pg.length,citation:'',filename:p.t}]});
 return docs.get(id)}
/* 同一位学者的其他论文：和「我的论文」同款的篇目条，换篇时下划线滑过去，正文顺着方向换 */
const kept=new Map(),bring=k=>{if(!kept.has(k)){const q=env.text(k);kept.set(k,q);q.catch(()=>kept.delete(k));if(kept.size>8)kept.delete(kept.keys().next().value)}return kept.get(k)};
let hop=null;
function strip(id,bar){
 const p=P[id.slice(2)],ps=p?by(p.who):[],at=ps.indexOf(p);if(ps.length<2)return null;
 let cur=at,busy=0;const ink=h('i',{class:'mp-ink','aria-hidden':'true'}),as=ps.map((q,i)=>h('a',{href:goOn(q),title:q.t,'aria-current':i===at?'page':null},h('span',{},q.t.split('——')[0].trim())));
 const row=h('div',{class:'mp-row'},as,ink),side=(d,t)=>h('button',{type:'button',class:'mp-side','aria-label':t,onclick:()=>row.scrollBy({left:d*row.clientWidth*.7,behavior:calm()?'auto':'smooth'})},d<0?'‹':'›');
 const nav=h('nav',{class:'mp-switch','aria-label':S[p.who].name+'的论文'},side(-1,'向前'),row,side(1,'向后'));
 const under=i=>{const a=as[i];ink.style.width=a.offsetWidth+'px';ink.style.transform=`translateX(${a.offsetLeft}px)`},mid=i=>as[i].offsetLeft+as[i].offsetWidth/2-row.clientWidth/2;
 const ends=()=>{const m=row.scrollWidth-row.clientWidth;nav.classList.toggle('l',row.scrollLeft>4);nav.classList.toggle('r',row.scrollLeft<m-4)};
 row.addEventListener('scroll',ends,{passive:true});
 row.addEventListener('wheel',e=>{const m=row.scrollWidth-row.clientWidth;if(m<2||e.ctrlKey||e.metaKey)return;const d=(e.deltaY||e.deltaX)*(e.deltaMode?33:1);e.preventDefault();row.scrollLeft+=d},{passive:false});
 as.forEach((a,i)=>{const q=ps[i];
  a.addEventListener('pointerenter',()=>{if(i!==cur)bring(q.tx).catch(()=>{})});
  a.addEventListener('click',e=>{if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();if(i===cur)return;
   const dir=i>at?1:-1,k=++busy,grid=nav.parentNode?.querySelector('.pp-grid');as[cur].removeAttribute('aria-current');cur=i;a.setAttribute('aria-current','page');under(i);row.scrollTo({left:mid(i),behavior:calm()?'auto':'smooth'});
   const out=calm()||!grid?null:grid.animate([{opacity:1,transform:'none'},{opacity:0,transform:`translateX(${-dir*40}px)`}],{duration:190,easing:'cubic-bezier(.5,0,.9,.4)',fill:'forwards'});
   Promise.all([bring(q.tx).catch(()=>{}),out?.finished]).then(()=>{if(k!==busy||!nav.isConnected)return;hop={id:'m-'+q.id,dir,left:row.scrollLeft};location.hash=goOn(q)})})});
 /* 往下读时收起，往上一滚就回来 */
 let y=scrollY,quiet=performance.now()+1200;const roll=()=>{if(!nav.isConnected){removeEventListener('scroll',roll);return}const n=scrollY,d=n-y;if(Math.abs(d)<8)return;y=n;if(performance.now()<quiet)return;nav.classList.toggle('away',d>0&&n>180&&!nav.querySelector(':focus-visible'))};
 addEventListener('scroll',roll,{passive:true});
 const ro=new ResizeObserver(()=>{if(!nav.isConnected){ro.disconnect();return}nav.style.setProperty('--bar',bar.offsetHeight+'px');under(cur);ends()});
 queueMicrotask(()=>{if(!nav.isConnected)return;ro.observe(row);ro.observe(bar);const from=hop&&hop.id===id?hop:null,grid=nav.parentNode?.querySelector('.pp-grid');hop=null;ink.style.transition='none';under(at);void ink.offsetWidth;ink.style.transition='';
  row.scrollLeft=from?from.left:mid(at);ends();if(!from)return;row.scrollTo({left:mid(at),behavior:calm()?'auto':'smooth'});
  if(!calm())grid?.animate([{opacity:0,transform:`translateX(${from.dir*56}px)`},{opacity:1,transform:'none'}],{duration:480,easing:'cubic-bezier(.2,.8,.2,1)'})});
 document.fonts?.ready.then(()=>{if(nav.isConnected)under(cur)});
 return nav}
/* 图表笔记：加密存放，只有这里列出的论文才去取；取不到或太慢时照常打开论文 */
const charted=new Set(['p198']);let charts=null,chartWait=null;
const chartsOf=id=>!charted.has(id)||charts?null:Promise.race([chartWait||=env.charts().then(x=>{charts=x}).catch(()=>{chartWait=null}),new Promise(ok=>setTimeout(ok,6000))]);
const content=v=>Promise.all([bring(v.master.tx),chartsOf(v.master.id)]).then(([x])=>{const all=x.L||x;const data={notes:[],flow:x.A||null,pages:all.map((L,i)=>{const H=v.master.pg[i][2]/v.master.pg[i][1]*1000;return{page:i+1,text:L.map(l=>l[4]).join('\n'),ocr53:L.map(([x,y,w,b,t])=>[x/10,y/H*100,w/10,b/H*100,t]),words87:true}})};if(x.A)pageLines.set(x.A,data.pages);return data});
const used=()=>Object.keys(localStorage).some(k=>/^thesis:v1:(booknote:)?m-p\d/.test(k)||k.startsWith('thesis:v1:chapter')&&/"m-p\d+"/.test(localStorage[k]));
const warm=()=>{if(!D&&env.ready()&&used())load().then(()=>{if(/^#\/(chapters|nav)/.test(location.hash)&&!document.activeElement?.matches('input,textarea,select,[contenteditable]'))env.again()}).catch(()=>{})};

/* 原页模式划选吸附 */
const near=(layer,x,y)=>{let q=null,d=1e12,r;for(const n of layer.querySelectorAll('span')){const b=n.getBoundingClientRect(),u=Math.max(b.left-x,0,x-b.right),v=Math.max(b.top-y,0,y-b.bottom)*2,z=u*u+v*v||Math.abs(y-(b.top+b.bottom)/2)/1e4;if(z<d){d=z;q=n;r=b}}
 if(!q)return null;const t=q.firstChild,len=t.length;if(x<=r.left)return[t,0];if(x>=r.right)return[t,len];const k=document.caretRangeFromPoint?.(x,r.top+r.height/2);return k?.startContainer===t?[t,k.startOffset]:[t,Math.round((x-r.left)/r.width*len)]};
document.addEventListener('mousedown',e=>{const layer=document.body.classList.contains('on-master')&&!e.button&&e.detail<2&&!e.shiftKey&&e.target.closest?.('.scanText span')?.parentElement;if(!layer)return;
 const a=near(layer,e.clientX,e.clientY);if(!a)return;e.preventDefault();document.activeElement?.blur?.();getSelection().removeAllRanges();
 const move=m=>{if(!layer.isConnected)return up();if(Math.hypot(m.clientX-e.clientX,m.clientY-e.clientY)<4)return;const z=near(layer,m.clientX,m.clientY);if(z)getSelection().setBaseAndExtent(...a,...z)};
 const up=()=>{document.removeEventListener('mousemove',move);document.removeEventListener('mouseup',up)};
 document.addEventListener('mousemove',move);document.addEventListener('mouseup',up)});

return{doc,content,buildPaper,strip,page:env.page,warm,get hopping(){return!!hop},
 forms,known:async()=>{if(env.ready())await load().catch(()=>{})},
 all:()=>D?D.papers.map(p=>doc('m-'+p.id)):[],
 noted:()=>D?D.papers.filter(p=>mine(p).length).map(p=>doc('m-'+p.id)):[],
 wait(id){if(D||!env.ready())return false;load().then(()=>{if(location.hash.includes(id))env.again()},()=>{});return true},
 view(r){
  const[a,b]=r.seg,root=h('div',{class:'ms'});if(!env.ready()){root.append(h('div',{class:'ms-door'},btn('进入工作台',env.unlock)));return root}
  const go=()=>root.append(a==='same'?same(b):a==='notes'?notes():masters(a==='who'?b:''));
  if(D)go();else load().then(()=>{if(root.isConnected)go()},()=>{if(root.isConnected)root.append(h('div',{class:'ms-door'},btn('重新载入',env.again)))});
  return root}
}};
