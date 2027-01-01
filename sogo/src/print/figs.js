/* 確認テストの図。文字も本文と同じ書体のSVG */
const R="#c62a3c",B="#1f5fae",G="#2f7d5b",K="#2b2b33",S="#6b6b75";
const svg=(w,h,b)=>`<svg viewBox="0 0 ${w} ${h}" class="fg" style="--w:${w}">${b}</svg>`;
const t=(x,y,s,o={})=>`<text x="${x}" y="${y}" font-size="${o.s||13}" fill="${o.c||K}" text-anchor="${o.a||"middle"}" font-weight="${o.b?900:700}">${s}</text>`;
const ln=(x1,y1,x2,y2,c=K,w=1.5)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;
const north=(x,y)=>ln(x,y+26,x,y+4)+`<path d="M${x} ${y}l-5 10h10z" fill="${K}"/>`+t(x,y+40,"北",{s:12});
module.exports={
 // 横棒グラフ：d=[[名前,数],…]
 bar({d,u}){const L=92,W=340,m=Math.max(...d.map(x=>x[1])),h=d.length*25+8;
  return svg(W+20,h,ln(L,2,L,h-4)+d.map(([n,v],i)=>{const y=6+i*25,w=Math.max(1.5,v/m*(W-L-82));return t(L-6,y+14,n,{a:"end"})+`<rect x="${L}" y="${y}" width="${w.toFixed(1)}" height="18" fill="#8fb8dc" stroke="${B}" stroke-width="1"/>`+t(L+w+5,y+14,v+u,{a:"start",b:1})}).join(""))},
 // 雨温図：t=気温12か月、r=降水量12か月
 clim({t:T,r}){const L=40,W=340,H=196,x=i=>L+11+i*21.6,top=22,bt=H-24,Yr=v=>bt-v/500*(bt-top),Yt=v=>bt-(v+10)/50*(bt-top);let b="";
  for(let k=0;k<=5;k++){const y=bt-k/5*(bt-top);b+=ln(L,y,W-36,y,"#d5d5db",.8)+t(L-5,y+4,k*10-10,{s:11,a:"end",c:R})+t(W-32,y+4,k*100,{s:11,a:"start",c:B})}
  b+=r.map((v,i)=>`<rect x="${(x(i)-7).toFixed(1)}" y="${Yr(v).toFixed(1)}" width="14" height="${(bt-Yr(v)).toFixed(1)}" fill="#8fb8dc" stroke="${B}" stroke-width=".7"/>`).join("");
  b+=`<polyline fill="none" stroke="${R}" stroke-width="2.4" points="${T.map((v,i)=>x(i).toFixed(1)+","+Yt(v).toFixed(1)).join(" ")}"/>`+T.map((v,i)=>`<circle cx="${x(i).toFixed(1)}" cy="${Yt(v).toFixed(1)}" r="2.6" fill="${R}"/>`).join("");
  b+=ln(L,bt,W-36,bt)+[1,3,5,7,9,11].map(m=>t(x(m-1),H-9,m,{s:11.5})).join("")+t(W-20,H-9,"月",{s:11.5})+t(L-8,13,"気温℃",{s:11,c:R})+t(W-26,13,"降水量mm",{s:11,c:B});return svg(W,H,b)},
 // 人口ピラミッド2つ
 pyr(){const one=(ox,d,nm)=>{let b=t(ox+80,15,nm,{b:1,s:15});d.forEach((v,i)=>{const y=150-i*14;b+=`<rect x="${ox+78-v}" y="${y}" width="${v}" height="13" fill="#8fb8dc" stroke="${B}" stroke-width=".7"/><rect x="${ox+82}" y="${y}" width="${v}" height="13" fill="#f2b6bd" stroke="${R}" stroke-width=".7"/>`});return b+t(ox+40,178,"男",{s:12})+t(ox+120,178,"女",{s:12})};
  return svg(360,184,one(0,[74,64,55,46,37,28,20,13,7,3],"ア")+one(190,[30,34,38,44,50,60,56,58,44,24],"イ")+[[0,"0"],[2,"20"],[4,"40"],[6,"60"],[8,"80"]].map(([i,s])=>t(175,161-i*14,s+"才",{s:10.5,c:S})).join(""))},
 // 等高線：西側がせまい。太い線は50mと100m
 contour(){let b="";for(let i=0;i<9;i++){const l=14+i*9,r=300-i*21,ry=92-i*10.2;b+=`<ellipse cx="${(l+r)/2}" cy="100" rx="${(r-l)/2}" ry="${ry}" fill="none" stroke="#9a6a2f" stroke-width="${i%5?1.1:2.8}"/>`}
  const lab=(x,y,s)=>`<rect x="${x-17}" y="${y-8}" width="34" height="16" fill="#fff"/>`+t(x,y+5,s,{s:12.5,b:1});
  return svg(345,198,b+lab(300,100,"50m")+lab(195,100,"100m")+`<path d="M108 91l6.500 11h-13z" fill="${K}"/>`+t(108,116,"山頂",{s:11.5})+`<circle cx="153" cy="100" r="3.8" fill="${R}"/>`+t(157,92,"A",{b:1,s:15,c:R})+north(330,8))},
 // 方位：駅を中心に
 houi(){const p=(x,y,n)=>`<circle cx="${x}" cy="${y}" r="5" fill="${R}"/>`+t(x,y-10,n,{b:1,s:14});
  return svg(330,170,`<rect x="1" y="1" width="328" height="168" rx="6" fill="#f6f3ea" stroke="${S}"/>`+ln(20,95,310,95,"#c9c2b2",5)+ln(165,20,165,160,"#c9c2b2",5)+p(165,95,"")+t(184,116,"駅",{b:1,s:14})+p(228,32,"学校")+p(60,95,"病院")+p(165,150,"")+t(190,155,"神社",{b:1,s:14})+north(306,14))},
 // 河岸段丘の断面
 dankyu(){return svg(350,140,`<path d="M0 32H118L140 78H226L244 112H350V140H0Z" fill="#ead9b5" stroke="${K}" stroke-width="1.6"/><path d="M262 112H332V120H262Z" fill="#8fc4e6"/>`+t(297,106,"川",{b:1})+t(58,24,"A",{b:1,s:17,c:R})+t(146,54,"B",{b:1,s:17,c:R})+`<path d="M141 56l-10 3" stroke="${R}" stroke-width="1.6"/>`)}
};
