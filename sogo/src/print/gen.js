/* 地理総合のテキスト（A4表裏）と確認テスト（A4 1枚）のPDFを作る。Playwright（Chromium）が必要。
   使い方： NODE_PATH=$(npm root -g) node gen.js 出力先 [講の番号…]
   テキストは ../../data/ の本文・図・高認ポイントから自動で組む。確認テストは q1.js〜q4.js。
   どの講も、ページにおさまるいちばん大きい文字を自動でさがす。おさまらないと × と出る。 */
const fs=require("fs"),path=require("path"),vm=require("vm"),{chromium}=require("playwright");
const F=require("./figs.js"),Y=require("./yomi.js"),Q={...require("./q1.js"),...require("./q2.js"),...require("./q3.js"),...require("./q4.js")};
const SG=path.join(__dirname,"../.."),OUT=path.resolve(process.argv[2]||"."),only=process.argv.slice(3).map(Number);
const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync(SG+"/data/index.js","utf8")+";globalThis.U=UNITS;globalThis.TM=TERMS;globalThis.BS=typeof BASES!=='undefined'?BASES:null",ctx);
for(const f of fs.readdirSync(SG+"/data").filter(f=>/^(b-|u\d).*\.js$/.test(f)).sort())vm.runInContext(fs.readFileSync(SG+"/data/"+f,"utf8"),ctx);
const U=ctx.U,TERMS=ctx.TM,BASES=ctx.BS;
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const RB=s=>s.replace(/\{([^:{}]+):([^{}]+)\}/g,"<ruby>$1<rt>$2</rt></ruby>");
/* ---------- テキスト ---------- */
// 重要語の読みから、漢字の部分だけにふりがなを付ける
const KJ=/[一-龠々〆ヶ]+/g,hira=s=>s.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
function kana(w,r){if(!r||!/[一-龠]/.test(w)||/[（(0-9０-９A-Za-z]/.test(w))return esc(w);
  const ps=w.split(/([一-龠々〆ヶ]+)/).filter(Boolean),m=hira(r).match(new RegExp("^"+ps.map(p=>/[一-龠々]/.test(p)?"(.+?)":hira(p).replace(/[.*+?^${}()|[\]\\・ ]/g,"[・ ]?")).join("")+"$"));
  if(!m)return esc(w);let i=1;return ps.map(p=>/[一-龠々]/.test(p)?`<ruby>${p}<rt>${m[i++]}</rt></ruby>`:esc(p)).join("")}
function inl(s,seen){return RB(esc(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\[\[(.+?)\]\]|\(\((.+?)\)\)/g,(m,a,b)=>{const[t,k0]=(a||b).split("="),k=k0||t.replace(/\{([^:{}]+):[^{}]+\}/g,"$1"),y=TERMS[k];
  let h=t;if(y&&t===k&&!seen.has(k)){seen.add(k);h=kana(t,y.r)}return a?`<b class="k">${h}</b>`:h}))}
// 紙では地図が小さくなるので、地図の中の言葉を、ほかの言葉や地点の印と重ならないところまで大きくする
function big(f){const[vx,vy,vw,vh]=f.v.split(" ").map(Number),z=vw/900,re=/<g class="[^"]*\bml\b[^"]*"[^>]*><rect x="([-\d.]+)" y="([-\d.]+)" width="([-\d.]+)" height="([-\d.]+)"[\s\S]*?<\/g>/g;
  const L=[...f.t.matchAll(re)].map(m=>{const[x,y,w,h]=m.slice(1,5).map(Number);return{x,y,w,h,s:1,ax:.5,ay:.5}}),P=[...f.t.matchAll(/<circle cx="([-\d.]+)" cy="([-\d.]+)"/g)].map(m=>[+m[1],+m[2]]);
  const box=(l,s,ax,ay)=>[l.x-l.w*(s-1)*ax,l.y-l.h*(s-1)*ay,l.x+l.w+l.w*(s-1)*(1-ax),l.y+l.h+l.h*(s-1)*(1-ay)],hit=(a,b,g)=>a[0]<b[2]+g&&b[0]<a[2]+g&&a[1]<b[3]+g&&b[1]<a[3]+g;
  for(let s=1.05;s<1.56;s+=.05)for(const l of L){if(l.s<s-.06)continue;const now=L.map(o=>o===l?null:box(o,o.s,o.ax,o.ay)),o0=box(l,1,0,0);
    for(const[ax,ay]of [[.5,.5],[.5,1],[.5,0],[1,.5],[0,.5],[1,1],[0,1],[1,0],[0,0]]){const b=box(l,s,ax,ay);if(b[0]<vx+2*z||b[1]<vy+2*z||b[2]>vx+vw-2*z||b[3]>vy+vh-2*z)continue;
      if(now.some(o=>o&&hit(b,o,2*z)&&!hit(o0,o,0)))continue;if(P.some(([x,y])=>{const q=[x,y,x,y];return hit(b,q,4*z)&&!hit(o0,q,4*z)}))continue;Object.assign(l,{s,ax,ay});break}}
  let i=0;big.n=(big.n||[]).concat(L.map(l=>l.s*21*z*92/vw/.3528));return f.t.replace(re,m=>{const l=L[i++],b=box(l,l.s,l.ax,l.ay);return `<g transform="translate(${(b[0]-l.x*l.s).toFixed(1)} ${(b[1]-l.y*l.s).toFixed(1)}) scale(${l.s.toFixed(2)})">${m}</g>`})}
function mapSvg(f){const b=BASES[f.b].replace(/data-c="([^"]+)" fill="[^"]+"/g,(m,c)=>f.f[c]?`fill="${f.f[c]}"`:m);return `<svg viewBox="${f.v}" class="map">${b}${f.g}${f.h}${big(f)}</svg>`}
const host=h=>`<div class="h"><template shadowrootmode="open"><link-css></link-css><div class="fig mapf">${h.replace(/ style="[^"]*max-width[^"]*"/g,"").replace(/[^>。]*タップすると、説明が出ます。?/g,"")}</div></template></div>`;
const DROP={"5④":["tbl"],"6⑤":["tbl"]};// 紙では省く表
function text(u){const seen=new Set();let n=0;const secs=u.secs.map((s,i)=>{const key=u.no+s.h[0],figs=[];
    (s.figs||[]).forEach((f,j)=>{const html=f.b?mapSvg(f)+(f.l||""):f.svg.replace("@P@",()=>BASES.polar),wide=!f.b&&(/class="figsvg lmap/.test(f.svg)||/<img/.test(f.svg)),cl=/class="clim/.test(f.svg)&&/雨温図/.test(f.cap),vb=(f.b?f.v:(f.svg.match(/viewBox="([^"]+)/)||[])[1]||"0 0 640 300").split(" ").map(Number);
      figs.push({wide,w:Math.min(188,Math.max(150,vb[2]*.2)),pri:(j?2+j*.1:1)+(cl?.5:0),html:`<figure class="${wide?"wf":"fi"+(cl?" cl":"")}" style="--ww:${(vb[2]*.165).toFixed(0)}mm;margin-inline:${wide?"auto":0}"><figcaption>${wide?s.h[0]+"の図　":""}${inl(f.cap.replace(/の雨温図/,""),new Set(Object.keys(TERMS)))}</figcaption>${host(html)}</figure>`})});
    if(s.tbl&&!(DROP[key]||[]).includes("tbl"))figs.push({wide:false,pri:1.8,html:`<div class="fi">${s.tbl.replace(/<b class="qcap">(.*?)<\/b>/g,"<figcaption>$1</figcaption>").replace(/<\/?div[^>]*>/g,"").replace(/<span class="rs"[^>]*>(.*?)<\/span>/g,"$1")}</div>`});
    figs.forEach(f=>{f.id="g"+u.no+"_"+n++});
    const h=`<h3>${inl(s.h,seen)}</h3>`,ps=s.p.map(p=>{const x=inl(p.replace(/下の(図|地図)/g,"$1"),seen);return `<p${/^\*\*手順/.test(p)?' class="stp"':""}>${x}</p>`});
    return[{html:`<div class="hp">${h}${ps[0]}</div>`,st:figs.filter(f=>f.wide)},...ps.slice(1).map(x=>({html:x})),{html:s.exam?`<div class="ex"><b>高認ポイント</b>${inl(s.exam,seen)}</div>`:"",figs,end:1}]});
  return secs.flat()}
/* ---------- 確認テスト ---------- */
const T=s=>RB(esc(s).replace(/→/g,"→<wbr>").replace(/\[\[(.+?)\]\]/g,'<b class="k">$1</b>'));
const N="①②③④",LEN=s=>[...String(s).replace(/\{([^:{}]+):[^{}]+\}/g,"$1")].reduce((a,c)=>a+(/[ -~]/.test(c)?.6:1),0);
const ANS=s=>[...String(s).matchAll(/⟦(.+?)⟧/g)].map(m=>m[1]);
const wid=ss=>Math.max(3.1,Math.min(12,Math.max(0,...ss.flatMap(ANS).map(LEN))*1.12+1.3)).toFixed(1);// 空欄の幅は問題ごとに同じ
const BL=(s,w)=>T(s).replace(/⟦(.+?)⟧([^\s→⟦、。（<]{0,3})/g,(m,a,r)=>`<span class="nb"><span class="bl" style="width:${w}em"></span>${r}</span>`);
const plain=s=>String(s).replace(/⟦.+?⟧/g,"□□□");
const pic=b=>b.fig?F[[].concat(b.fig)[0]](...[].concat(b.fig).slice(1)):"";
const table=t=>{const w=wid(t.flat());return `<table>${t.map((r,i)=>`<tr>${r.map((c,j)=>i?`<td class="${j?"":"z "}${LEN(plain(c))<=(j?7:5)?"nw":""}">${BL(c,w)}</td>`:`<th class="${LEN(c)<=8?"nw":""}">${T(c)}</th>`).join("")}</tr>`).join("")}</table>`};
const POS=[2,0,3,1,3,1,2,0,1,2,0,3,0,3,1,2];let cn=0;const AT=new Map();for(let n=1;n<=28;n++)for(const q of Q[n])if(q.c)AT.set(q,POS[cn++%16]);
const STEP=["ステップ1　ことばを確かめよう","ステップ2　しくみを考えよう","ステップ3　読み取ろう・計算しよう"];
// 各講の最初に出たときだけ、むずかしい言葉にふりがな（語群は毎回）
function furi(qs){const seen=new Set(),ks=Object.keys(Y).sort((a,b)=>b.length-a.length),re=new RegExp("⟦.+?⟧|"+ks.join("|"),"g");
  const r=(s,all)=>typeof s!=="string"?s:s.replace(re,m=>{if(m[0]==="⟦"||(!all&&seen.has(m)))return m;seen.add(m);return `{${m}:${Y[m]}}`});
  return qs.map(q=>({...q,o:q,bank:q.bank&&q.bank.map(x=>r(x,1)),q:r(q.q),sub:r(q.sub),ox:q.ox&&q.ox.map(([s,v])=>[r(s),v]),t:q.t&&q.t.map(x=>x.map(y=>r(y))),w:q.w&&q.w.map(x=>r(x)),c:q.c&&q.c.map(x=>r(x))}))}
function test(no){const h=[],a=[];furi(Q[no]).forEach((q,i)=>{if([0,3,7].includes(i))h.push(`<div class="b band">${STEP[[0,3,7].indexOf(i)]}</div>`);
    let b=`<p class="qq">${T(q.q)}</p>`,an=[];
    if(q.sub){const it=q.sub.split(/　+(?=[ア-オ] )/);b+=`<p class="sb${it.some(x=>LEN(x)>13)?" ln":""}">${it.map(x=>`<span>${T(x)}</span>`).join("")}</p>`}
    if(q.bank)b+=`<p class="bk"><i>語群</i>${[...q.bank].sort((x,y)=>[...x].reverse().join("").localeCompare([...y].reverse().join(""),"ja")).map(x=>`<span class="nb">${T(x)}</span>`).join("　／　")}</p>`;
    if(q.fig)b+=`<div class="fig">${pic(q)}</div>`;
    if(q.t){b+=table(q.t);an.push(...q.t.map(r=>r.flatMap(ANS).join("、")).filter(Boolean))}
    if(q.ox){b+=q.ox.map(([s],j)=>`<div class="ox"><b>(${j+1})</b><span>${T(s)}</span><u></u></div>`).join("");an=q.ox.map(([,v],j)=>`(${j+1})${v?"○":"×"}`)}
    if(q.w){const ws=wid(q.w);b+=`<div class="ws">${q.w.map(s=>{const m=s.match(/^([^⟦]+)…\s*(⟦[^⟧]+⟧)$/);return m?`<div class="w fx"><span>${T(m[1])}</span>${BL(m[2],ws)}</div>`:`<div class="w">${BL(s,q.bank||q.sub?ws:wid([s]))}</div>`}).join("")}</div>`;an.push(...q.w.map(s=>ANS(s).join("、")).filter(Boolean))}
    if(q.c){const at=AT.get(q.o),r=q.c.slice(1);r.splice(at,0,q.c[0]);b+=`<div class="op${q.c.every(c=>LEN(c)<=9)?" two":""}">${r.map((c,j)=>`<div><b>${N[j]}</b><span>${T(c)}</span></div>`).join("")}</div>`;an.push(N[at])}
    h.push(`<div class="b q"><b class="n">${i+1}</b>${b}</div>`);a.push(`<p class="a"><b>${i+1}　${esc(an.join(q.ox?" ":"／"))}</b>　${T(q.e)}</p>`)});return[h,a]}
/* ---------- 組む（ブラウザの中で動く） ---------- */
function layoutTest(g){for(let f=11.4;f>=8;f-=.1)for(const k of [1.05,.95,.85]){const p=document.createElement("div");p.className="pg k";p.dataset.g=g.id;p.style.setProperty("--f",f+"pt");p.style.setProperty("--k",k);
    p.innerHTML=g.top+`<div class="cols"><div class="c"></div><div class="c"></div></div><div class="ansb"><i>答えと解説</i><div class="in2">${g.ans.join("")}</div></div>`+g.foot;document.body.append(p);
    const cs=[...p.querySelectorAll(".c")],H=cs[0].clientHeight,used=c=>c.lastElementChild.getBoundingClientRect().bottom-c.getBoundingClientRect().top;cs[0].innerHTML=g.b.join("");
    const bs=[...cs[0].children],tp=bs.map(e=>e.getBoundingClientRect().top),bt=bs[bs.length-1].getBoundingClientRect().bottom;let best=null;
    for(let n=1;n<bs.length;n++){if(bs[n-1].matches(".band"))continue;const m=Math.max(tp[n]-tp[0],bt-tp[n]);if(!best||m<best[1])best=[n,m]}
    if(best[1]>H-2){p.remove();continue}bs.slice(best[0]).forEach(e=>cs[1].append(e));
    if(cs.some(c=>used(c)>H+.5||c.scrollWidth>c.clientWidth+1)||cs.some(c=>{const x=c.getBoundingClientRect().right+1;return[...c.querySelectorAll(".q :not(svg *)")].some(e=>e.getBoundingClientRect().right>x)})){p.remove();continue}
    for(const c of cs){const e=[...c.children],gp=e.filter((x,j)=>j&&!e[j-1].matches(".band")),add=Math.min((H-used(c)-1)/Math.max(1,gp.length),26);gp.forEach(x=>x.style.marginTop=`calc(${add}px + .55em)`)}
    return `${g.id} ${f.toFixed(1)}pt 図${k} 余り ${cs.map(c=>Math.round((H-used(c))/3.78)).join("/")}mm`}return "×おさまらない "+g.id}
function layoutText(g){
  const css=document.getElementById("sitecss").textContent;
  const mk=(side,us,on,f)=>{const p=document.createElement("div");p.className="pg tx";p.dataset.g=g.id;p.style.setProperty("--f",f+"pt");const fg=s=>(s.figs||[]).filter(x=>on.has(x.id));
    p.setHTMLUnsafe(g.top[side]+`<div class="mc">${us.map(s=>fg(s).filter(x=>!x.wide).map(x=>x.html).join("")+s.html+(s.end?'<div class="en"></div>':"")).join("")}</div><div class="wides">${us.flatMap(s=>((g.early?s.st:s.figs)||[]).filter(x=>x.wide&&on.has(x.id)).map(x=>x.html)).join("")}</div>`+g.foot[side]);
    p.querySelectorAll(".h").forEach(h=>{const r=h.shadowRoot,st=document.createElement("style");st.textContent=css;r.querySelector("link-css").replaceWith(st)});document.body.append(p);return p};
  const ok=p=>{const m=p.querySelector(".mc");return m.clientHeight>200&&m.scrollWidth<=m.clientWidth+1&&p.scrollHeight<=p.clientHeight+1};
  const S=g.secs,all=S.flatMap(s=>s.figs||[]).map((x,i)=>({...x,i})).sort((a,b)=>a.pri-b.pri||a.i-b.i);
  const T=(side,us,on,f)=>{const p=mk(side,us,on,f),o=ok(p);p.remove();return o};
  // 文字の大きさ f で、図 on をのせて、表と裏に分けられるか（表に入るだけ入れて、残りが裏に入るか）
  const fit=(f,on)=>{let lo=0,hi=S.length-1;while(lo<hi){const k=(lo+hi+1)>>1;T(0,S.slice(0,k),on,f)?lo=k:hi=k-1}
    for(let k=lo;k>Math.max(0,lo-2);k--)if(!(S[k]&&S[k].end&&!S[k].html)&&T(1,S.slice(k),on,f))return k;return 0};
  // 表と裏の空きをそろえる：行間が広くとれる分け目を選ぶ
  const lhs=(side,us,on,f)=>{const p=mk(side,us,on,f);let v=1.6;if(!ok(p)){p.remove();return 0}while(v<1.95){p.style.setProperty("--lh",v+.05);if(!ok(p))break;v+=.05}p.remove();return v};
  // 大きい図を、節の始まりのページに置く場合と、終わりのページに置く場合の、よいほうを使う
  let B=null;for(const early of [1,0]){g.early=early;let on=new Set(),k=0,f;for(f of [10.2,9.9,9.6,9.3,9]){on=new Set();k=fit(f,on);if(!k)continue;
      for(const x of all){const t=new Set([...on,x.id]),r=fit(f,t);if(r){on=t;k=r}}if(on.size>=Math.min(3,all.length))break}
    if(!k)continue;while(f<12.2){const x=fit(f+.2,on);if(!x)break;k=x;f+=.2}
    let best=null;for(let j=k;j>Math.max(0,k-8);j--){if(S[j].end)continue;const a=lhs(0,S.slice(0,j),on,f),b=lhs(1,S.slice(j),on,f);if(!b)break;if(a&&(!best||Math.min(a,b)>best[1]))best=[j,Math.min(a,b),a,b]}
    if(!best)best=[k,1.6,1.6,1.6];const sc=Math.min(on.size,6)*.35+f+best[1]*2;if(!B||sc>B.sc)B={sc,early,on,f,best}}
  if(!B)return "×おさまらない "+g.id;const{on,f,best}=B;g.early=B.early;
  [mk(0,S.slice(0,best[0]),on,f),mk(1,S.slice(best[0]),on,f)].forEach((p,i)=>{p.style.setProperty("--lh",best[2+i]);const m=p.querySelector(".mc");m.style.columnFill="balance";if(!ok(p))m.style.columnFill="auto"});
  return `${g.id} ${f.toFixed(1)}pt 行${best[2].toFixed(2)}/${best[3].toFixed(2)} 図${on.size}/${all.length}`}
const hd=(u,kd,nm)=>`<header><b>江原予備校</b><span>高認 地理総合</span><span class="sp"></span>${nm?`<span class="nm">名前<u></u>日付<u class="s"></u>得点<u class="s"></u>／10</span>`:""}<span class="kd">${kd}</span></header>`;
const ti=u=>`<div class="ti"><span class="no">第${u.no}講</span><h1>${esc(u.title)}</h1><span class="su">${esc(u.era)}</span></div>`;
const ft=(a,b)=>`<footer><span>江原予備校　〜 わかる・できる・自信がつく 〜</span><span>${a}</span><span>${b}</span></footer>`;
module.exports={Q,U,AT};
if(require.main===module)(async()=>{const b=await chromium.launch(),us=U.filter(u=>!only.length||only.includes(u.no));fs.mkdirSync(OUT,{recursive:true});
  const site=fs.readFileSync(SG+"/index.html","utf8").match(/<style>([\s\S]*?)<\/style>/)[1].replace(/:root/g,":host")+":host{color-scheme:light;display:block;font-family:'Zen Maru Gothic','Noto Sans JP',sans-serif}.fig,.mapf{margin:0;padding:0;border:0;background:none;box-shadow:none}svg{width:100%!important;max-width:none!important;min-width:0!important;height:auto!important;display:block}.lmapbox{overflow:visible}img{width:100%}";
  const g1=us.map(u=>({id:"第"+u.no+"講テキスト",secs:text(u),top:[hd(u,"テキスト")+ti(u)+`<p class="lead">${esc(u.catch)}</p>`,hd(u,"テキスト")+`<div style="height:2mm"></div>`],foot:[ft("裏に続きます。",`第${u.no}講　表`),ft("読み終わったら、確認テストにちょうせんしよう。",`第${u.no}講　裏`)]}));
  const g2=us.map(u=>{const[h,a]=test(u.no);return{id:"第"+u.no+"講テスト",b:h,ans:a,top:hd(u,"確認テスト",1)+ti(u),foot:ft("答えは、紙をさかさにすると読めます。",`第${u.no}講　確認テスト`)}});
  const p=await b.newPage(),f=path.join(require("os").tmpdir(),"chiri-print.html");
  const chars=[...new Set(JSON.stringify([g1.map(g=>[g.secs.map(s=>s.html+(s.figs||[]).map(x=>x.html.replace(/ d="[^"]*"/g,"")).join("")),g.top,g.foot]),g2]))].join("");
  fs.writeFileSync(f,`<!DOCTYPE html><html lang="ja"><meta charset="utf-8"><title>高認 地理総合</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;700;900&display=block"><style>${fs.readFileSync(__dirname+"/print.css","utf8")}</style><script id="sitecss" type="text/plain">${site}</script><body><div id="pre" style="visibility:hidden;position:absolute;width:150mm">${[500,700,900].map(w=>`<p style="font-weight:${w}">${esc(chars)}</p>`).join("")}</div></body></html>`);
  await p.goto("file://"+f,{waitUntil:"networkidle"});await p.evaluate(async()=>{await document.fonts.ready;document.getElementById("pre").remove()});
  const ids=[];for(let i=0;i<us.length;i++){console.log(await p.evaluate(layoutText,g1[i]));console.log(await p.evaluate(layoutTest,g2[i]));ids.push([us[i].no,g1[i].id,g2[i].id])}
  await p.evaluate(()=>Promise.all([...document.querySelectorAll(".h")].flatMap(h=>[...h.shadowRoot.querySelectorAll("img")]).map(i=>i.decode())));
  const show=s=>p.evaluate(s=>{document.querySelectorAll(".pg").forEach(e=>e.style.display=!s||s.includes(e.dataset.g)?"":"none");const v=[...document.querySelectorAll(".pg")].filter(e=>e.style.display!=="none");document.querySelectorAll(".pg").forEach(e=>e.style.breakAfter="");v[v.length-1].style.breakAfter="auto"},s);
  const pdf=(n)=>p.pdf({path:path.join(OUT,n),preferCSSPageSize:true,printBackground:true});
  for(const[no,a,c]of ids){const k="u"+String(no).padStart(2,"0");await show([a]);await pdf(k+"-text.pdf");await show([c]);await pdf(k+"-test.pdf")}
  const q=(big.n||[]).sort((x,y)=>x-y);if(q.length)console.log(`地図の言葉の大きさ：最小${q[0].toFixed(1)}pt 中央${q[q.length>>1].toFixed(1)}pt`);
  await b.close()})().catch(e=>{console.error(e);process.exit(1)});
