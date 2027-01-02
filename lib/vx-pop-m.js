/* 中学数学 計算GAMBA：「音声で解説（ポップ解説）」  VOICEVOX:四国めたん
   2027-01 追加: grp(まとめて1つのボタン+セットえらび) / f(図) / en(英語の発音) / あとから作られるページにも対応
   各単元の vx_data.js が window.VXDATA=[{at,nth,pos,title,q,steps:[{b,r,say,a,quiz}]}] を入れる */
(function(){
const D=window.VXDATA||[];if(!D.length)return;
const css=`
.vxb{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:10px 0 12px;padding:8px 12px;border:2px solid #f5a3c7;border-radius:14px;background:linear-gradient(135deg,#fff0f6,#fff9db)}
.vxb .ava,.vxp .ava{width:38px;height:38px;border-radius:50%;background:#e64980;color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center;font-size:11px;letter-spacing:-.05em;flex:0 0 auto;box-shadow:0 2px 0 #a61e4d}
.vxb .t{font-weight:700;color:#a61e4d;font-size:.95em}
.vxb button,.vxp button{font-family:inherit;font-size:.92em;font-weight:700;border:none;border-radius:999px;padding:7px 14px;cursor:pointer;background:#e64980;color:#fff;box-shadow:0 2px 0 #a61e4d;width:auto;min-height:0}
.vxb button:active,.vxp button:active{transform:translateY(2px);box-shadow:none}
.vxb .cr{font-size:10.5px;color:#868e96;margin-left:auto}
.vxo{position:fixed;inset:0;background:rgba(30,41,59,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:10px;animation:vxfade .2s}
@keyframes vxfade{from{opacity:0}to{opacity:1}}
.vxp{background:#fff;border-radius:20px;width:min(720px,100%);max-height:96vh;overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.35);border:3px solid #f5a3c7;animation:vxin .35s cubic-bezier(.3,1.5,.6,1);font-family:'BIZ UDPGothic','BIZ UDP Gothic','Meiryo',sans-serif;color:#1e293b}
@keyframes vxin{from{transform:scale(.8);opacity:0}to{transform:scale(1);opacity:1}}
.vxp .hd{display:flex;align-items:center;gap:10px;padding:10px 14px;background:linear-gradient(135deg,#fff0f6,#fff9db);border-bottom:1px solid #fcc2d7;position:sticky;top:0;z-index:2}
.vxp .hd .tt{font-weight:700;color:#a61e4d;flex:1;line-height:1.35}
.vxp .hd .x{background:#fff;color:#a61e4d;border:1.5px solid #f5a3c7;box-shadow:none;padding:4px 11px;white-space:nowrap;flex:none;width:auto;margin:0}
.vxp.play .hd .ava{animation:vxbob .5s ease-in-out infinite alternate}
@keyframes vxbob{from{transform:translateY(0)}to{transform:translateY(-4px)}}
.vxp .qq{margin:12px 14px 0;padding:10px 14px;border-radius:12px;background:#dbeafe;color:#1a56a0;font-weight:700;font-size:1.05em;line-height:1.9}
.vxp .bd{margin:10px 14px 0;padding:12px 14px;min-height:96px;border-radius:12px;background:#24423a;color:#f8f9fa;font-size:1.22em;line-height:2.05;box-shadow:inset 0 0 0 4px #8d6e4a}
.vxp .bd .ln{padding:2px 8px;border-radius:8px;transition:background .3s}
.vxp .bd .ln.now{background:rgba(255,236,153,.18);box-shadow:inset 3px 0 0 #ffd43b}
.vxp .bd .ln.pop{animation:vxpop .45s cubic-bezier(.3,1.7,.6,1)}
@keyframes vxpop{0%{transform:scale(.6);opacity:0}100%{transform:scale(1);opacity:1}}
.vxp .bd .y{color:#ffd43b;font-weight:700}.vxp .bd .p{color:#ff8fab;font-weight:700}.vxp .bd .c{color:#74c0fc;font-weight:700}.vxp .bd .g{color:#8ce99a;font-weight:700}
.vxp .bd .ans{display:inline-block;margin-top:4px;padding:2px 12px;border:2px solid #ffd43b;border-radius:10px;color:#ffd43b;font-weight:700}
.vxp .bd .sm{font-size:.8em;opacity:.9}
.vxp .vf{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.08;margin:0 .14em;font-size:.92em}
.vxp .vf>span{display:block;padding:0 .2em}
.vxp .vf>span:first-child{border-bottom:2px solid currentColor}
.vxp .bub{margin:10px 14px 0;background:#fff;border:1.5px solid #fcc2d7;border-radius:14px;padding:9px 13px;font-size:1.02em;line-height:1.85;min-height:3.8em;position:relative}
.vxp .bub:before{content:'';position:absolute;top:-9px;left:22px;border:8px solid transparent;border-bottom-color:#fcc2d7;border-top:0}
.vxp .bub .rest{color:#c9ced6}
.vxp .qz{margin:8px 14px 0;display:none;gap:8px;flex-wrap:wrap;align-items:center}
.vxp .qz.on{display:flex;animation:vxpop .4s cubic-bezier(.3,1.7,.6,1)}
.vxp .qz .k{font-weight:700;color:#d9480f;width:100%;font-size:.95em}
.vxp .qz button{background:#fff;color:#1a56a0;border:2px solid #74c0fc;box-shadow:0 2px 0 #74c0fc;font-size:1.05em}
.vxp .qz button.ok{background:#d3f9d8;border-color:#40c057;color:#2b8a3e}
.vxp .qz button.ng{background:#ffe3e3;border-color:#fa5252;color:#c92a2a;animation:vxshake .35s}
@keyframes vxshake{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.vxp .qz .hint{width:100%;color:#c92a2a;font-size:.92em}
.vxb select{font-family:inherit;font-size:.95em;font-weight:700;color:#a61e4d;border:1.5px solid #f5a3c7;border-radius:10px;padding:6px 8px;background:#fff;max-width:100%}
.vxp .fg .wf{background:#fff;border-radius:12px;padding:8px;color:#222}.vxp svg .cv{display:none}.vxp .katex{font-size:1.05em}
.vxp .fg{margin:10px 14px 0;text-align:center}.vxp .fg:empty{display:none}.vxp .fg svg,.vxp .fg img{max-width:100%;max-height:34vh;height:auto}
.vxp .bd .big{font-size:1.5em;font-weight:700;letter-spacing:.02em}.vxp .bd rt{font-size:.5em}
.vxp .bd .snd{font-size:.7em;padding:3px 10px;margin-left:8px;vertical-align:middle;background:#1a56a0;box-shadow:0 2px 0 #0f3c73}
.vxb{line-height:1.4;text-align:left;font-size:16px;color:#1e293b;font-family:'BIZ UDPGothic','BIZ UDP Gothic','Meiryo',sans-serif}.vxp{font-size:16px;text-align:left}
@media(prefers-reduced-motion:reduce){.vxo,.vxp,.vxp *{animation:none!important}}
.vxp .ctl{display:flex;align-items:center;gap:7px;flex-wrap:wrap;padding:10px 14px 4px}
.vxp .ctl .g{background:#fff;color:#a61e4d;border:1.5px solid #f5a3c7;box-shadow:none}
.vxp .dots{display:flex;gap:5px;margin-left:auto;flex-wrap:wrap}
.vxp .dots i{width:10px;height:10px;border-radius:50%;background:#fcc2d7;cursor:pointer}
.vxp .dots i.on{background:#e64980;transform:scale(1.3)}
.vxp .bar{height:4px;background:#fcc2d7;border-radius:2px;margin:4px 14px 0;overflow:hidden}
.vxp .bar b{display:block;height:100%;width:0;background:#e64980}
.vxp .ft{display:flex;align-items:center;gap:8px;padding:8px 14px 12px}
.vxp .ft .cr{font-size:10.5px;color:#868e96;margin-left:auto}
.vxp .try{display:none;background:#16a34a;box-shadow:0 2px 0 #0f7a36}
.vxp .try.on{display:inline-block;animation:vxpop .45s cubic-bezier(.3,1.7,.6,1)}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const base=(document.currentScript&&document.currentScript.src)||'';
const LIB=base.replace(/[^\/]*$/,'');
const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;');
function open(ex,card){
  const ov=document.createElement('div');ov.className='vxo';
  const S=ex.steps;
  ov.innerHTML=`<div class="vxp" role="dialog"><div class="hd"><div class="ava">めたん</div><div class="tt">🔊 ${ex.title||'例題の解説'}</div><button class="x" data-x>✕ とじる</button></div>
  <div class="qq">${ex.q}</div><div class="fg"></div><div class="bd"></div><div class="bub">▶ を押すと、めたんが一つずつ説明します。</div>
  <div class="qz"></div><div class="bar"><b></b></div>
  <div class="ctl"><button data-p>▶ 解説スタート</button><button class="g" data-b>◀ 前</button><button class="g" data-n>次 ▶</button>
  <span class="dots">${S.map((_,i)=>`<i data-i="${i}"></i>`).join('')}</span></div>
  <div class="ft"><button class="try" data-t>${ex.tb||'✏️ 自分で解いてみる'}</button><span class="cr">VOICEVOX:四国めたん</span></div></div>`;
  document.body.appendChild(ov);document.body.style.overflow='hidden';
  const P=ov.querySelector('.vxp'),bd=P.querySelector('.bd'),bub=P.querySelector('.bub'),qz=P.querySelector('.qz'),bar=P.querySelector('.bar b'),pb=P.querySelector('[data-p]');
  const fg=P.querySelector('.fg');let gen=0;const syn=window.speechSynthesis;
  function tex(el){if(window.renderMathInElement&&el.textContent.indexOf('$')>=0)try{renderMathInElement(el,{delimiters:[{left:'$',right:'$',display:false}],throwOnError:false});}catch(e){}}
  function english(t,cb){let d=0;const fin=()=>{if(!d){d=1;cb&&cb();}};if(!syn){fin();return;}try{syn.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=.85;u.onend=u.onerror=fin;syn.speak(u);setTimeout(fin,1500+t.length*130);}catch(e){fin();}}
  bd.addEventListener('click',e=>{const b=e.target.closest('.snd');if(b)english(b.dataset.en);});
  const dots=[...P.querySelectorAll('.dots i')];
  const au=new Audio(),fx=new Audio();au.preload='none';
  let cur=-1,playing=false,waitQ=false;
  function board(k){ // 0..k の板書を組み立てる
    const L=[];for(let i=0;i<=k;i++){const s=S[i];if(s.clr)L.length=0;if(s.b!=null){if(s.r&&L.length)L[L.length-1]=[s.b,i];else L.push([s.b,i]);}}
    let F='';for(let i=0;i<=k;i++)if(S[i].f!=null)F=S[i].f;if(fg.dataset.k!==F){fg.dataset.k=F;fg.innerHTML=F;}
    bd.innerHTML=L.map(([h,i])=>`<div class="ln${i===k?' now pop':''}">${h}</div>`).join('');tex(bd);
    const nw=bd.querySelector('.now');if(nw&&P.scrollHeight>P.clientHeight){const r=nw.getBoundingClientRect(),pr=P.getBoundingClientRect();if(r.bottom>pr.bottom-170)P.scrollTop+=r.bottom-pr.bottom+170;}
  }
  function show(k,p){const t=S[k].say,n=Math.round(t.length*p);bub.innerHTML=esc(t.slice(0,n))+'<span class="rest">'+esc(t.slice(n))+'</span>';}
  function setPlay(on){playing=on;P.classList.toggle('play',on);pb.textContent=on?'⏸ 一時停止':(cur>=S.length-1&&au.ended?'↻ もう一度':'▶ つづき');}
  function quiz(k){const q=S[k].quiz;waitQ=true;
    qz.innerHTML=`<div class="k">🤔 ${q.ask||'どれでしょう？ タップしてください。'}</div>`+q.opts.map((o,i)=>`<button data-o="${i}">${o}</button>`).join('')+'<div class="hint"></div>';
    tex(qz);qz.classList.add('on');
    qz.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{
      if(!waitQ)return;const i=+b.dataset.o;
      if(i===q.ok){b.classList.add('ok');waitQ=false;fx.src=LIB+'vx/ok.mp3';fx.play().catch(()=>{});
        qz.querySelector('.hint').innerHTML='<span style="color:#2b8a3e">⭕ 正解です！</span>';
        setTimeout(()=>{qz.classList.remove('on');go(k+1,true);},1500);}
      else{b.classList.remove('ng');void b.offsetWidth;b.classList.add('ng');fx.src=LIB+'vx/ng.mp3';fx.play().catch(()=>{});
        qz.querySelector('.hint').textContent='💡 '+(q.hint||'もう一度考えてみましょう。');}
    });
  }
  function go(k,auto){
    if(k<0||k>=S.length)return;cur=k;gen++;if(syn)syn.cancel();waitQ=false;qz.classList.remove('on');
    dots.forEach((d,i)=>d.classList.toggle('on',i===k));board(k);show(k,0);bar.style.width='0';
    P.querySelector('.try').classList.toggle('on',k===S.length-1);
    au.src=S[k].a;if(S[k+1]){const n=new Audio();n.preload='auto';n.src=S[k+1].a;}
    const nq=()=>{if(S[k].quiz)quiz(k);};
    const g=gen;if(auto){setPlay(true);au.play().catch(()=>{if(g!==gen)return;show(k,1);setPlay(false);nq();});}else{au.pause();show(k,1);setPlay(false);nq();}
  }
  au.addEventListener('timeupdate',()=>{if(!au.duration)return;const r=au.currentTime/au.duration;bar.style.width=(r*100)+'%';show(cur,Math.min(1,r*1.08));});
  au.addEventListener('ended',()=>{show(cur,1);bar.style.width='100%';
    const g=gen,nx=()=>{if(g!==gen||!document.body.contains(ov))return;
    if(S[cur].quiz){setPlay(false);pb.textContent='▶ つづき';quiz(cur);return;}
    if(cur<S.length-1)setTimeout(()=>{if(playing&&g===gen)go(cur+1,true);},S[cur].en?250:650);else setPlay(false);};
    if(S[cur].en)english(S[cur].en,nx);else nx();});
  pb.onclick=()=>{if(playing){au.pause();setPlay(false);return;}
    if(cur<0||(cur===S.length-1&&au.ended)){go(0,true);return;}
    if(waitQ)return;if(au.ended){go(cur+1,true);return;}
    au.play().then(()=>setPlay(true)).catch(()=>{});};
  P.querySelector('[data-b]').onclick=()=>go(Math.max(0,cur-1),playing);
  P.querySelector('[data-n]').onclick=()=>go(Math.min(S.length-1,cur+1),playing);
  dots.forEach(d=>d.onclick=()=>go(+d.dataset.i,playing));
  const close=()=>{gen++;if(syn)syn.cancel();au.pause();fx.pause();ov.remove();document.body.style.overflow='';};
  P.querySelector('[data-x]').onclick=close;ov.addEventListener('click',e=>{if(e.target===ov)close();});
  P.querySelector('[data-t]').onclick=()=>{close();if(ex.tb){const nx=ex.tgo&&document.querySelector(ex.tgo);if(nx)nx.scrollIntoView({behavior:'smooth',block:'start'});return;}const inp=card&&card.querySelector('input,button.next-btn,.next-btn');if(card)card.scrollIntoView({behavior:'smooth',block:'center'});if(inp&&inp.tagName==='INPUT')setTimeout(()=>inp.focus(),400);};
  document.addEventListener('keydown',function k(e){if(e.key==='Escape'&&document.body.contains(ov)){close();document.removeEventListener('keydown',k);}});
  go(0,true);
}
const set=(c,b,pos)=>{if(pos==='before')c.before(b);else if(pos==='in')c.prepend(b);else if(pos==='end')c.append(b);else c.after(b);};
const made=new Map();
function run(){
  const G=new Map();D.forEach((ex,i)=>{const k=ex.grp||'#'+i;G.has(k)?G.get(k).push(ex):G.set(k,[ex]);});
  G.forEach((L,k)=>{const ex=L[0];
    const old=made.get(k);if(old&&document.body.contains(old))return;
    const c=document.querySelectorAll(ex.at)[ex.nth||0];if(!c)return;
    const b=document.createElement('div');b.className='vxb';made.set(k,b);
    const lab=L.length>1?'':(ex.lab?`（${ex.lab}）`:'');
    b.innerHTML=`<div class="ava">めたん</div><span class="t">音声で解説${lab}</span>${L.length>1?'<select aria-label="解説するところをえらぶ">'+L.map((x,i)=>`<option value="${i}">${x.lab||x.title}</option>`).join('')+'</select>':''}<button type="button">▶ ポップ解説をひらく</button><span class="cr">VOICEVOX:四国めたん</span>`;
    const se=b.querySelector('select');
    if(se&&ex.qs){const v=new URLSearchParams(location.search).get(ex.qs);const j=L.findIndex(x=>String(x.key)===v);if(j>=0)se.value=j;}
    b.querySelector('button').onclick=e=>{e.stopPropagation();open(L[se?+se.value:0],c);};
    set(c,b,ex.pos);
  });
}
function start(){run();let t=0;new MutationObserver(()=>{if(!t)t=setTimeout(()=>{t=0;run();},120);}).observe(document.body,{childList:true,subtree:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
