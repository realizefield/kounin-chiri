/* グラフ・表・絵の部品（文字は #33313a、背景は白） */
const e=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
const T=(x,y,s,o={})=>`<text x="${x}" y="${y}" font-size="${o.s||15}" font-weight="${o.b?900:600}" text-anchor="${o.a||"middle"}"${o.c?` style="fill:${o.c}"`:""}>${e(s)}</text>`;
const svg=(w,h,b,l)=>`<svg viewBox="0 0 ${w} ${h}" class="shr${w>=560?" wd":""}" role="img" aria-label="${e(l)}"><rect width="${w}" height="${h}" fill="#fff"/>${b}</svg>`;
const COL=["#5b9bd5","#f4a259","#7cc47f","#c39bd3","#f2c94c","#9aa5b1"];
/* 表：[[見出し…],[行…]…] */
const tbl=(rows,cap)=>`${cap?`<b class="qcap">${e(cap)}</b>`:""}<div class="scroll"><table class="qt"><thead><tr>${rows[0].map(x=>`<th>${e(x)}</th>`).join("")}</tr></thead><tbody>${rows.slice(1).map(r=>`<tr>${r.map(x=>`<td>${e(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
/* 横棒：[[名前,値]…] */
const hbar=(cap,D,u="",o={})=>{const m=o.max||Math.max(...D.map(d=>d[1])),L=o.l||110,W=410,k=(W-L-62)/m;return svg(W,44+D.length*34+(o.src?20:0),T(12,24,cap,{a:"start",b:1})+D.map(([n,v],i)=>T(L-8,58+i*34,n,{a:"end"})+`<rect x="${L}" y="${40+i*34}" width="${(v*k).toFixed(1)}" height="25" rx="3" fill="${o.c||COL[0]}"/>`+T(L+v*k+6,58+i*34,v.toLocaleString("ja-JP")+u,{a:"start"})).join("")+(o.src?T(W-10,40+D.length*34+16,o.src,{a:"end",s:11}):""),cap)};
/* たて棒（なかま分け）：X=["2000年"…], S=[["名前",[値…]]…] */
const vbar=(cap,X,S,u="",o={})=>{const m=o.max||Math.max(...S.flatMap(s=>s[1]))*1.12,W=410,H=300,x0=58,y0=244,ph=170,g=(W-x0-16)/X.length,bw=Math.min(38,(g-18)/S.length);let b=T(12,24,cap,{a:"start",b:1})+T(x0-6,62,u?`(${u})`:"",{a:"end",s:12});
 const st=o.step||m/4;for(let v=0;v<=m+1e-9;v+=st){const y=y0-v/m*ph;b+=`<path d="M${x0} ${y.toFixed(1)}H${W-12}" stroke="#d5d8de"/>`+T(x0-6,y+5,+v.toFixed(1),{a:"end",s:12})}
 X.forEach((x,i)=>{const c=x0+g*i+g/2;S.forEach((s,j)=>{const h=s[1][i]/m*ph,xx=c-bw*S.length/2+bw*j;b+=`<rect x="${(xx+1).toFixed(1)}" y="${(y0-h).toFixed(1)}" width="${(bw-2).toFixed(1)}" height="${h.toFixed(1)}" fill="${COL[j]}" stroke="#444" stroke-width=".7"/>`+T(xx+bw/2,y0-h-4,s[1][i],{s:12})});b+=T(c,y0+19,x,{s:14})});
 let lx=x0;if(S.length>1)S.forEach((s,j)=>{b+=`<rect x="${lx}" y="${H-24}" width="14" height="14" fill="${COL[j]}" stroke="#444" stroke-width=".7"/>`+T(lx+19,H-12,s[0],{a:"start",s:13});lx+=36+s[0].length*13.5});
 return svg(W,H,b,cap)};
/* 折れ線：X, S=[["名前",[値…]]…] */
const line=(cap,X,S,u="",o={})=>{const m=o.max,lo=o.min||0,W=410,H=300,x0=58,y0=240,ph=166,g=(W-x0-60)/(X.length-1),Y=v=>y0-(v-lo)/(m-lo)*ph;let b=T(12,24,cap,{a:"start",b:1})+T(x0-6,60,u?`(${u})`:"",{a:"end",s:12});
 for(let v=lo;v<=m+1e-9;v+=o.step)b+=`<path d="M${x0} ${Y(v).toFixed(1)}H${W-50}" stroke="#d5d8de"/>`+T(x0-6,Y(v)+5,+v.toFixed(1),{a:"end",s:12});
 X.forEach((x,i)=>b+=T(x0+g*i,y0+19,x,{s:13}));
 S.forEach((s,j)=>{const p=s[1].map((v,i)=>[x0+g*i,Y(v)]);b+=`<path d="M${p.map(q=>q.map(z=>z.toFixed(1)).join(" ")).join("L")}" fill="none" stroke="${COL[j]}" stroke-width="3.5"${j%2?' stroke-dasharray="8 5"':""}/>`+p.map(q=>j%2?`<rect x="${q[0]-4.5}" y="${q[1]-4.5}" width="9" height="9" fill="${COL[j]}"/>`:`<circle cx="${q[0]}" cy="${q[1]}" r="5" fill="${COL[j]}"/>`).join("");const z=p[p.length-1];b+=T(z[0]+10,z[1]+5,s[0],{a:"start",s:13,b:1})});
 return svg(W,H,b,cap)};
/* 帯グラフ：D=[["日本",[a,b,c]]…], N=内訳の名前 */
const band=(cap,N,D,o={})=>{const W=410,L=o.l||110,w=W-L-14;let b=T(12,24,cap,{a:"start",b:1});D.forEach(([n,v],i)=>{const y=40+i*44,s=v.reduce((a,c)=>a+c,0);let x=L;b+=T(L-8,y+22,n,{a:"end"});v.forEach((q,j)=>{const z=q/s*w;b+=`<rect x="${x.toFixed(1)}" y="${y}" width="${z.toFixed(1)}" height="32" fill="${COL[j]}" stroke="#fff"/>`+(z>30?T(x+z/2,y+21,q,{s:13}):"");x+=z})});
 let lx=14,ly=40+D.length*44+6;N.forEach((n,j)=>{const z=34+n.length*13.5;if(lx+z>W){lx=14;ly+=22}b+=`<rect x="${lx}" y="${ly}" width="14" height="14" fill="${COL[j]}"/>`+T(lx+19,ly+12,n,{a:"start",s:13});lx+=z});return svg(W,ly+26,b,cap)};
/* 人口ピラミッド：左右同じ形。v＝下の段からの割合（％） */
const pyr=(cap,v)=>{const W=260,m=9,k=100/m,h=15;return svg(W,58+v.length*h+20,T(W/2,22,cap,{b:1})+v.map((q,i)=>{const y=34+(v.length-1-i)*h,z=q*k,c=i<3?"#8fd0f5":i<13?"#a9dba0":"#f7b59c";return `<rect x="${(129-z).toFixed(1)}" y="${y}" width="${z.toFixed(1)}" height="${h-1.5}" fill="${c}"/><rect x="131" y="${y}" width="${z.toFixed(1)}" height="${h-1.5}" fill="${c}"/>`}).join("")+T(70,50+v.length*h,"男",{s:12})+T(190,50+v.length*h,"女",{s:12}),cap)};
const row=(...a)=>`<div class="qrow">${a.map(x=>`<div>${x}</div>`).join("")}</div>`;
const memo=(t,...L)=>`<div class="memo"><b>${e(t)}</b>${L.map(x=>`<p>${e(x)}</p>`).join("")}</div>`;
/* 雨温図：[気温12],[降水12] */
const uon=(cap,t,r)=>{const W=270,H=250,x0=34,y0=206,ph=160,g=17,Yt=v=>y0-(v+20)/60*ph,Yr=v=>v/400*ph;return svg(W,H,T(W/2,20,cap,{b:1})+[-20,0,20,40].map(v=>`<path d="M${x0} ${Yt(v)}H${x0+g*12}" stroke="${v?"#dfe2e7":"#8a93a0"}"/>`+T(x0-4,Yt(v)+4,v,{a:"end",s:11})).join("")+[0,200,400].map(v=>T(x0+g*12+4,y0-Yr(v)+4,v,{a:"start",s:11})).join("")+r.map((v,i)=>`<rect x="${x0+g*i+2}" y="${(y0-Yr(v)).toFixed(1)}" width="${g-4}" height="${Yr(v).toFixed(1)}" fill="#6db3e8"/>`).join("")+`<path d="M${t.map((v,i)=>(x0+g*i+g/2)+" "+Yt(v).toFixed(1)).join("L")}" fill="none" stroke="#e2384a" stroke-width="3"/>`+[1,4,7,10].map(m=>T(x0+g*(m-1)+g/2,y0+16,m,{s:11})).join("")+T(x0+6,y0+32,"℃",{s:11})+T(x0+g*12,y0+32,"mm",{s:11}),cap)};
module.exports={e,T,svg,tbl,hbar,vbar,line,band,pyr,row,memo,uon,COL};
