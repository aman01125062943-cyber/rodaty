const fs=require('fs'),vm=require('vm');
const _root=process.argv[2]||'.';
const _html=fs.readFileSync(_root+'/index.html','utf8');
const files=[..._html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(m=>m[1].split('?')[0]).filter(f=>!f.startsWith('vendor/')&&fs.existsSync(_root+'/'+f));
const ctx={console,window:{},localStorage:{getItem:()=>null,setItem:()=>{}},
  document:{getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>({style:{},classList:{add(){},remove(){}}}),addEventListener(){},body:{appendChild(){},classList:{add(){},remove(){}}}}};
ctx.window=ctx;ctx.globalThis=ctx;
ctx.addEventListener=()=>{};ctx.removeEventListener=()=>{};
ctx.setTimeout=(f,t)=>0;ctx.setInterval=(f,t)=>0;ctx.clearTimeout=clearTimeout;ctx.clearInterval=clearInterval;
ctx.requestAnimationFrame=()=>0;ctx.location={href:'',hash:'',search:''};ctx.navigator={userAgent:'node',language:'ar'};
ctx.matchMedia=()=>({matches:false,addEventListener(){},addListener(){}});
ctx.MutationObserver=function(){return{observe(){},disconnect(){}}};ctx.IntersectionObserver=ctx.MutationObserver;ctx.alert=()=>{};ctx.fetch=()=>Promise.resolve({json:()=>Promise.resolve({})});
ctx.speechSynthesis={getVoices:()=>[],speak(){},cancel(){}};ctx.Audio=function(){return{play(){},pause(){},addEventListener(){}}};
ctx.document.body={appendChild(){},classList:{add(){},remove(){}},style:{},addEventListener(){}};
ctx.document.head=ctx.document.body;ctx.document.documentElement=ctx.document.body;
ctx.document.createElement=()=>({style:{},classList:{add(){},remove(){}},appendChild(){},addEventListener(){},setAttribute(){},querySelector:()=>null,querySelectorAll:()=>[]});
vm.createContext(ctx);
const parts=files.map(f=>'\n/*'+f+'*/\n'+fs.readFileSync(_root+'/'+f,'utf8'));
const epi='\n;globalThis.__EXPORT={CURRICULUM:typeof CURRICULUM!=="undefined"?CURRICULUM:null,TEST_BANKS:typeof TEST_BANKS!=="undefined"?TEST_BANKS:null};';
try{vm.runInContext(parts.join('\n')+epi,ctx,{filename:'bundle.js'});}catch(e){console.error('LOADFAIL bundle',e.message);}
ctx.CURRICULUM=ctx.__EXPORT&&ctx.__EXPORT.CURRICULUM;ctx.TEST_BANKS=ctx.__EXPORT&&ctx.__EXPORT.TEST_BANKS;
const C=ctx.CURRICULUM, TB=ctx.TEST_BANKS;
if(!C||!TB){console.error('missing globals',!!C,!!TB);process.exit(1);}
// collect all lessons with book/level info
const rows=[];
C.forEach(lv=>(lv.subjects||[]).forEach(su=>(su.books||[]).forEach(bk=>(bk.lessons||[]).forEach(l=>{
  rows.push({level:lv.id,subject:su.id,subjectTitle:su.title,book:bk.id,bookTitle:bk.title,id:l.id,title:l.title||''});
}))));
const _qm={};Object.keys(TB).forEach(k=>(TB[k].lessons||[]).forEach(L=>{_qm[L.lesson_id]=L.questions||[];}));
const isAdab=r=>{const qs=_qm[r.id]||[];return qs.some(q=>/أهم حاجة اتعلمناها/.test(q.prompt||''))||/آداب|اداب|أداب|سلوك|أخلاق|اخلاق/.test((r.bookTitle||'')+(r.title||''))||/adab|man-/.test(r.id);};
const adab=rows.filter(r=>isAdab(r)&&(r.book==='kg1-adab2'||r.book==='kg2-manners'));
console.log('TOTAL LESSONS',rows.length,'ADAB CANDIDATES',adab.length);
const byBook={};adab.forEach(r=>byBook[r.level+'/'+r.book]=(byBook[r.level+'/'+r.book]||0)+1);
console.log(JSON.stringify(byBook,null,0));
// bank questions
const qmap={};Object.keys(TB).forEach(k=>(TB[k].lessons||[]).forEach(L=>{qmap[L.lesson_id]=L.questions||[];}));
const wc=s=>String(s||'').trim().split(/\s+/).filter(Boolean).length;
let stats={lessons:0,noBank:0,qs:0,longOpt:0,negPrompt:0,matchMulti:0,noImg:0,dupOpt:0,multiCorrect:0,zeroCorrect:0};
const offenders=[];
adab.forEach(r=>{
  const qs=qmap[r.id];
  stats.lessons++;
  if(!qs||!qs.length){stats.noBank++;return;}
  let bad=0;
  qs.forEach(q=>{
    stats.qs++;
    const opts=q.options||[];
    opts.forEach(o=>{ if(wc(o.text||o) >3){stats.longOpt++;bad++;} });
    if(/مش من درس|مش من الدرس/.test(q.prompt||'')){stats.negPrompt++;bad++;}
    if((q.type||'')==='match'){stats.matchMulti++;bad++;}
    const imgs=q.option_images||[];
    if(opts.length && (!imgs.length || imgs.filter(Boolean).length<opts.length)){stats.noImg++;bad++;}
    const texts=opts.map(o=>String(o.text||o).trim());
    if(new Set(texts).size!==texts.length){stats.dupOpt++;bad++;}
    const ai=q.answer_index;
    if(ai===undefined||ai===null){stats.zeroCorrect++;bad++;}
    else if(ai<0||ai>=texts.length){stats.multiCorrect++;bad++;}
    else if(q.answer!==undefined&&String(q.answer).trim()!==texts[ai]){stats.multiCorrect++;bad++;}
  });
  if(bad)offenders.push({id:r.id,book:r.level+'/'+r.book,bad});
});
console.log('STATS',JSON.stringify(stats));
console.log('OFFENDER LESSONS',offenders.length);
console.log('SAMPLE',JSON.stringify(offenders.slice(0,4)));console.log('ZERO-CORRECT IDS',JSON.stringify(offenders.filter(o=>o.bad>0).slice(0,0)));

process.exit(0);
