/* 組み立て：node build.js
   材料：中学地理（CHU＝gamba_chugaku_seito/chugaku_chiri）、地理探究（tan/*.gz＝地理探究のページから取り出した説明・用語・図）、new.js、kq.js
   出力：../data/index.js（目次と用語）、../data/uNN.js（単元）、../data/b-*.js（地図の土台）、voice.json（声にする文） */
const fs=require("fs"),vm=require("vm"),path=require("path"),crypto=require("crypto");
const CHU=process.env.CHU||"/home/user/realizefield/gamba_chugaku_seito/chugaku_chiri",gz=f=>JSON.parse(require("zlib").gunzipSync(fs.readFileSync(path.join(__dirname,"tan",f+".gz"))));
const OUT=path.join(__dirname,"..");
const {CHAPS,PLAN}=require("./plan.js"),{SECS,TERMS:NT}=require("./new.js"),KQ=require("./kq.js");
/* ---- 材料を読む ---- */
const cx={console,document:{querySelector(){},getElementById(){},addEventListener(){}}};cx.window=cx;vm.createContext(cx);
vm.runInContext("const UNITS=[],CHAPS=[];"+["base","terms",...Array.from({length:27},(_,i)=>"u"+String(i+1).padStart(2,"0"))].map(f=>fs.readFileSync(`${CHU}/data/${f}.js`,"utf8")).join("\n")+";globalThis.U=UNITS;globalThis.T=TERMS;globalThis.B=BASES",cx);
const CU=JSON.parse(JSON.stringify(cx.U)),CT=cx.T,BASES=cx.B;
const tj=gz("tan.json"),TF=gz("tanfigs.json");
const FIX=require("./fix.js");
/* ---- 共通 ---- */
const strip=s=>s.replace(/\{([^:{}]+):[^{}]+\}/g,"$1").replace(/\*\*/g,"");
const keys=s=>[...String(s||"").matchAll(/\[\[(.+?)\]\]|\(\((.+?)\)\)/g)].map(m=>{const x=(m[1]||m[2]).split("=");return x[1]||strip(x[0])});
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
const ruby=s=>s.replace(/\{([^:{}]+):([^{}]+)\}/g,"<ruby>$1<rt>$2</rt></ruby>");
const fmt=s=>ruby(s.replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/\[\[(.+?)\]\]/g,(m,x)=>{const [t,k]=x.split("=");return `<span class="rs" data-k="${esc(k||strip(t))}" tabindex="0">${ruby(t)}</span>`}).replace(/\(\((.+?)\)\)/g,(m,x)=>{const [t,k]=x.split("=");return `<span class="gl" data-k="${esc(k||strip(t))}" tabindex="0">${ruby(t)}</span>`}));
const plain=s=>strip(String(s||"").replace(/\[\[(.+?)\]\]|\(\((.+?)\)\)/g,(m,a,b)=>(a||b).split("=")[0]));
const sent=t=>(t.match(/[^。！？]+[。！？]?/g)||[]).map(x=>x.trim()).filter(Boolean);
const N="①②③④⑤⑥⑦⑧⑨⑩";
const bare=h=>h.replace(/^[①-⑳]\s*/,"");
let uid=0;const own=s=>{const p="z"+(++uid)+"-";return s.replace(/ id="([^"]+)"/g,` id="${p}$1"`).replace(/url\(#([^)]+)\)/g,`url(#${p}$1)`).replace(/href="#([^"]+)"/g,`href="#${p}$1"`)};
const tfig=k=>(TF[k]||[]).map(f=>({cap:strip(f.cap),svg:own(f.lm?`<div class="lmapbox">${f.svg}</div>`:f.svg)+(f.note?`<small>${esc(strip(f.note))}</small>`:"")}));
/* 本文の中の言いかえ（fix.js） */
const fx=s=>FIX.text.reduce((a,[x,y])=>a.split(x).join(y),s);
/* ---- 音声の文 ---- */
const VOICE={};
function mkVo(h,s,nf){
  const L=[{t:`四国めたんです。今回のテーマは、「${bare(h)}」です。`,label:"はじまり"}];
  const push=(x,label)=>sent(x).forEach((t,i)=>L.push({t,label:i?"":label}));
  s.p.forEach(p=>push(p,""));if(s.point)push(s.point,"つながりポイント");if(s.exam)push(s.exam,"高認のポイント");
  if(nf)L[0].f=0;const body=L.length-1;for(let i=1;i<nf;i++){const k=1+Math.floor(body*i/nf);L[k].f=i}
  L.forEach(x=>{x.n="k"+crypto.createHash("md5").update(x.t).digest("hex").slice(0,10);VOICE[x.n]=x.t});
  return L}
/* ---- 節 ---- */
const warn=[];
function sec(d,i,ti){
  let r,q=[],g=[],j=[];
  if(d.k==="c"){const u=CU[d.u-1],s=JSON.parse(JSON.stringify(u.secs[d.s]));r=s;r.h=bare(d.h||s.h);r.vo.forEach(x=>{if(x.label==="テストに出る")x.label="高認のポイント"});
    q=u.quiz.filter(x=>x.s===d.s);g=(u.gq||[]).filter(x=>x.s===d.s);j=(u.jq||[]).filter(x=>x.s===d.s)}
  else{
    if(d.k==="n"){const s=SECS[d.x];if(!s)throw d.x;r={h:s.h,p:s.p,figs:(s.figs||[]).map(f=>({cap:f.cap,svg:f.svg})),tbl:s.tbl,point:s.point,exam:s.exam};if(s.figOf)r.figs.push(...tfig(Array.isArray(s.figOf)?s.figOf.join(":"):s.figOf));q=(FIX.quiz[d.x]||[]).map(([q,c,e])=>({q,c,e}))}
    else{const u=tj.U.find(x=>x.id===d.id),s=u.flow[d.s],cut=t=>t&&d.del?sent(t).filter(x=>!d.del.some(w=>x.includes(w))).join(""):t;
      r={h:bare(d.h||s.h),p:s.p.map(cut).filter(Boolean),point:cut(s.point),exam:cut(s.exam),figs:tfig(d.id+":"+d.s)};
      if(d.fig)r.figs.push(...tfig(d.fig.join(":")));if(d.figOf)r.figs.push(...tfig(d.figOf.join(":")));
      if(d.sea)r.figs.push({cap:"海面が上がる前と後",svg:`<div class="duo">${TF.sea.v.map((x,k)=>`<div><b class="qcap">${k?"海面が上がった後":"海面が上がる前"}</b><img src="${x}" alt="${k?"海面が上がった後の海岸":"海面が上がる前の海岸"}" style="width:100%;border-radius:10px"></div>`).join("")}</div>`});
      const tk=t=>keys(JSON.stringify(t.rows)),hit=(t,z)=>{const K=new Set(keys([...z.p,z.point,z.exam].join("")));return tk(t).filter(k=>K.has(k)).length};
      const tb=(u.tables||[]).filter(t=>t.at===d.s||(t.at==null&&(()=>{const v=u.flow.map(z=>hit(t,z)),m=Math.max(...v);return m>0&&v.indexOf(m)===d.s})()));
      if(tb.length)r.tbl=tb.map(t=>`<b class="qcap">${esc(strip(t.title))}</b><div class="scroll"><table class="qt"><thead><tr>${t.head.map(x=>`<th>${fmt(x)}</th>`).join("")}</tr></thead><tbody>${t.rows.map(a=>`<tr>${a.map(x=>`<td>${fmt(String(x))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`).join("");
      /* 地理探究の一問一答は、答えの語がいちばん多く出てくる節のもの */
      const cnt=(z,a)=>plain([...z.p,z.point,z.exam].join("")).split(a).length-1;
      q=u.quiz.filter(x=>x.c&&x.c.length===4&&x.t!=="n"&&(()=>{const v=u.flow.map(z=>cnt(z,x.c[0])),m=Math.max(...v);return m>0&&v.indexOf(m)===d.s&&(!d.del||cnt(r,x.c[0])>0)})()).map(x=>({q:x.q,c:x.c,e:x.e||""}));
      if(d.quiz===0)q=[]}
    ["h","point","exam"].forEach(k=>{if(r[k])r[k]=fx(r[k])});r.p=r.p.map(fx);if(r.tbl)r.tbl=fx(r.tbl);
    r.vo=mkVo(r.h,r,r.figs.length);
    if(!r.figs.length)delete r.figs;
  }
  for(const k in r)if(r[k]==null)delete r[k];
  r.h=N[i]+" "+r.h;
  return {r,q:q.map(x=>({...x,s:i})),g:g.map(x=>({...x,s:i})),j:j.map(x=>({...x,s:i}))}}
/* ---- 単元 ---- */
const units=PLAN.map((p,i)=>{
  let P=p;if(p.copy){const u=CU[p.copy-1];P={...p,era:u.era,catch:u.catch,flowSteps:u.flowSteps,secs:u.secs.map((_,s)=>({k:"c",u:p.copy,s}))}}
  const S=P.secs.map((d,k)=>sec(d,k,i)),src=p.copy&&CU[p.copy-1];
  const u={no:i+1,ch:p.ch,title:p.title,short:p.short,era:P.era,catch:fx(P.catch),flowSteps:P.flowSteps,secs:S.map(x=>x.r),quiz:S.flatMap(x=>x.q)};
  const g=S.flatMap(x=>x.g),j=S.flatMap(x=>x.j);
  if(g.length){u.gq=g;const gn=CU.find(c=>(c.gq||[]).some(x=>x.q===g[0].q&&x.f===g[0].f)).gn;if(gn)u.gn=gn}
  if(j.length)u.jq=j;if(p.ugoku)u.ugoku=p.ugoku;
  u.kq=(KQ[p.title]||[]).map(([s,q,c,e,f,pr])=>({s,q,c,e,...(f?{f}:{}),...(pr?{pr:1}:{})}));
  u.kq.forEach(q=>{if(q.c.length!==4||new Set(q.c).size!==4||!u.secs[q.s])warn.push("類題 "+u.no+" "+q.q)});
  if(u.flowSteps.length!==u.secs.length)warn.push(`流れの数 ${u.no} ${u.flowSteps.length}/${u.secs.length}`);
  u.b=[...new Set(u.secs.flatMap(s=>(s.figs||[]).map(f=>f.b)).filter(Boolean))];if(JSON.stringify(u).includes("@P@"))u.b.push("polar");
  return u});
/* ---- 用語：中学地理 → 地理探究 → 新しい語 ---- */
const CAT={場所:"国・都市",人物:"語句",地名:"国・都市"},TERMS={};
const find=k=>CT[k]||(tj.T[k]&&{...tj.T[k],c:CAT[tj.T[k].c]||tj.T[k].c})||NT[k];
const put=k=>{if(!TERMS[k]&&find(k)){const t=find(k);TERMS[k]={r:t.r,c:t.c,d:fx(t.d),...(t.tip?{tip:fx(t.tip)}:{}),...(t.rel?{rel:t.rel}:{})}}return !!TERMS[k]};
const need=new Map();const use=(k,w)=>{if(!need.has(k))need.set(k,w)};
units.forEach(u=>{u.secs.forEach(s=>{[...s.p,s.point,s.exam,s.wide].forEach(x=>keys(x).forEach(k=>use(k,u.no)));(s.ill||[]).forEach(x=>keys(x.cap).forEach(k=>use(k,u.no)));
  (JSON.stringify([s.figs,s.tbl,s.html]).match(/data-k=\\"[^"\\]+/g)||[]).forEach(m=>use(m.slice(9),u.no));(s.figs||[]).forEach(f=>(f.q||[]).forEach(q=>find(q[0])&&use(q[0],u.no)))})});
const miss=[...need].filter(([k])=>!put(k)).map(([k,n])=>k+"("+n+")");
[...need.keys()].forEach(k=>TERMS[k]&&(TERMS[k].rel||[]).forEach(put));
Object.values(TERMS).forEach(t=>{if(t.rel){t.rel=t.rel.filter(x=>TERMS[x]);if(!t.rel.length)delete t.rel}});
/* ---- 地図問題のまちがいの選択肢 ---- */
const DEC={};units.forEach(u=>u.secs.forEach(s=>(s.figs||[]).forEach(f=>{if(f.b&&!f.ask)(f.q||[]).forEach(q=>{(DEC[q[3]]=DEC[q[3]]||[]).includes(q[0])||DEC[q[3]].push(q[0])})})));
/* ---- 書き出し ---- */
const D=OUT+"/data";fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D,{recursive:true});
const w=(f,s)=>fs.writeFileSync(D+"/"+f,s);
w("index.js",`const CHAPS=${JSON.stringify(CHAPS)},UNITS=${JSON.stringify(units.map(({no,ch,title,short,b})=>({no,ch,title,short,b})))},DECOYS=${JSON.stringify(DEC)},BASES={},TERMS=${JSON.stringify(TERMS)};\n`);
units.forEach(u=>w("u"+String(u.no).padStart(2,"0")+".js",`Object.assign(UNITS[${u.no-1}],${JSON.stringify(u)});\n`));
[...new Set(units.flatMap(u=>u.b))].forEach(b=>w(`b-${b}.js`,`BASES[${JSON.stringify(b)}]=${JSON.stringify(BASES[b])};\n`));
const mp3=[...new Set(units.flatMap(u=>u.secs.flatMap(s=>s.vo.map(x=>x.n))))];
fs.writeFileSync(__dirname+"/voice.json",JSON.stringify({make:VOICE,all:mp3,read:Object.fromEntries(Object.entries(TERMS).map(([k,t])=>[k,t.r]))}));
/* ---- 検査 ---- */
units.forEach(u=>u.quiz.concat(u.gq||[],u.jq||[]).forEach(q=>{if(new Set(q.c).size!==q.c.length||q.c.length<3)warn.push(`選択肢 ${u.no} ${q.q}`)}));
units.forEach(u=>u.secs.forEach((s,i)=>{if(!u.quiz.some(q=>q.s===i))warn.push(`一問一答なし ${u.no}-${i+1} ${s.h}`)}));
if(miss.length)warn.push("用語の説明なし："+miss.join("、"));
units.forEach(u=>console.log(u.no,u.title,"節"+u.secs.length,"一問一答"+u.quiz.length,"類題"+u.kq.length,u.gq?"グラフ"+u.gq.length:"",u.jq?"時差"+u.jq.length:"",u.b.join(),Math.round(fs.statSync(D+"/u"+String(u.no).padStart(2,"0")+".js").size/1024)+"KB"));
console.log("用語",Object.keys(TERMS).length,"声",mp3.length,"新しく作る声",Object.keys(VOICE).length);console.log(warn.join("\n"));
