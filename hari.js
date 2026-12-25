/* hari.js — what gampang-ingat.com wears on a hari besar.

   The page works out today's date by itself (the small script at the top of index.html)
   and asks for this file only when today, in Surabaya, is one. Nobody has to publish
   anything for the site to change, or to change back.

   To see any of them on any day:   gampang-ingat.com/?hari=natal   (names: the keys of DAY)
   To see the plain page:           gampang-ingat.com/?hari=biasa

   The greeting takes the headline's place, the day hangs from the top of the stage, and the
   truck carries it (tiga.js, muatan). House rules: Jumat Agung is remembered, not
   celebrated; Nyepi is dark and nothing moves; no people, no Garuda. Everything that moves
   stops with one button, and never starts for a visitor whose device asks for reduced motion. */
(function(){
"use strict";
var R=document.documentElement, id=R.getAttribute("data-hari"), st=document.getElementById("st"), h1=document.getElementById("hl"),
    calm=matchMedia("(prefers-reduced-motion:reduce)").matches, now=new Date(Date.now()+252e5), Y=now.getUTCFullYear();
if(!id || !st || !h1) return;

/* the years, counted rather than typed, so next year needs no edit */
function hijri(){ try{ var p=new Intl.DateTimeFormat("en-u-nu-latn-ca-islamic-umalqura",{year:"numeric",timeZone:"UTC"}).formatToParts(new Date(+now+(id==="muharram"?2:0)*864e5)); for(var i=0;i<p.length;i++) if(p[i].type==="year") return p[i].value; }catch(e){} return ""; }
var N={Y:id==="tahunbaru" && now.getUTCMonth()===11 ? Y+1 : Y, K:Y+551, S:Y-78, B:Y+544, R:Y-1945, U:Y-1293, H:hijri()};
function num(s){ return String(s).replace(/\{(\w)\}/g, function(_,k){ return N[k]; }); }

/* t: the greeting in id, en, zh, tw, ja ("|" breaks the line on a phone). s: the small line
   over it, Indonesian first, then the one every other language gets. o: what hangs from the
   top — [picture, side, inset in % of the width, drop under the headline in svh, width on a
   screen of 1366 by 860, colour]; m: the same on a phone — [picture, inset from the right in %, how far up beside
   the last line, width, colour]; p: set smaller there by that much, to make the room. fx: what the air does. w: something on the wall itself. */
var DAY={
 natal:{t:["Selamat|Natal","Merry|Christmas","圣诞|快乐","聖誕|快樂","メリー|クリスマス"],fx:"salju",o:[["bola","L",4,1.5,80,"#A61917"],["bintang","L",13.5,7,50,"#FCCC14"],["bola","R",4.4,8.5,88,"#B8862E"],["bola","R",13.6,2,60,"#E21813"],["bintang","R",20.8,8,44,"#FCCC14"]],m:[["bola",3.5,-.40,54,"#A61917"],["bintang",20,-.74,30,"#FCCC14"]]},
 tahunbaru:{t:["Selamat|Tahun Baru","Happy|New Year","新年|快乐","新年|快樂","謹賀|新年"],s:["{Y}","{Y}"],fx:"kembang",o:[]},
 imlek:{t:["Selamat Tahun|Baru Imlek","Happy Lunar|New Year","新春|快乐","新春|快樂","旧正月|おめでとう"],s:["{K} Kongzili","{K}"],fx:"emas",o:[["lampion","L",4,1,96,"#A61917"],["lampion","R",5,5,108,"#B8862E"],["lampion","R",16,1,74,"#A61917"]],m:[["lampion",4,-.7,50,"#B8862E"]]},
 nyepi:{t:["Selamat Hari|Raya Nyepi","Nyepi, day|of silence","静居日","靜居日","ニュピ"],s:["Tahun Baru Saka {S}","Saka {S}"],w:"langit"},
 fitri:{t:["Selamat|Idulfitri","Eid|Mubarak","开斋节|快乐","開齋節|快樂","イード|ムバラク"],s:["Mohon maaf lahir dan batin","{H} H"],w:"bintang",o:[["ketupat","L",4,1,92,"#84BA28"],["ketupat","L",14.4,7,62,"#FCCC14"],["ketupat","R",5,5,100,"#FCCC14"],["ketupat","R",16,1.5,72,"#84BA28"]],m:[["ketupat",4,-.66,50,"#FCCC14"]]},
 adha:{t:["Selamat|Iduladha","Eid al-Adha|Mubarak","古尔邦节|快乐","古爾邦節|快樂","イード・|アル＝アドハー"],s:["{H} H","{H} H"],w:"bintang",o:[["lentera","L",4.4,1,84,"#1E7A5E"],["bintang","L",15,8,42,"#FCCC14"],["bulan","R",5,5,112,"#B8862E"],["lentera","R",17.4,1,58,"#1E7A5E"]],m:[["bulan",4,-.6,46,"#FCCC14"]],p:1.2},
 ramadan:{t:["Marhaban|ya Ramadan","Ramadan|Kareem","斋月|吉祥","齋月|吉祥","ラマダン|カリーム"],s:["{H} H","{H} H"],w:"bintang",o:[["lentera","L",4.4,1,88,"#C56A2B"],["bintang","L",15,8,42,"#FCCC14"],["bulan","R",5,5,112,"#FCCC14"],["lentera","R",17.4,1,60,"#B8862E"]],m:[["lentera",4,-.66,46,"#C56A2B"]]},
 isra:{t:["Isra Mikraj|Nabi Muhammad|SAW","Isra|and Miraj","登霄节","登霄節","イスラーと|ミウラージュ"],s:["27 Rajab {H} H","{H} H"],w:"bintang",o:[["bulan","R",5,3,124,"#FCCC14"],["bintang","L",5,4,56,"#B8862E"],["bintang","L",15,1,40,"#FCCC14"]],m:[["bulan",4,-.6,54,"#FCCC14"]]},
 muharram:{t:["Selamat Tahun|Baru Islam","Islamic|New Year","伊斯兰|新年","伊斯蘭|新年","イスラム暦|新年"],s:["1 Muharam {H} H","{H} H"],w:"bintang",o:[["bulan","R",5,3,124,"#FCCC14"],["bintang","L",5,4,56,"#B8862E"],["bintang","L",15,1,40,"#FCCC14"]],m:[["bulan",4,-.6,54,"#FCCC14"]]},
 maulid:{t:["Maulid Nabi|Muhammad|SAW","Mawlid","圣纪节","聖紀節","預言者|生誕祭"],s:["{H} H","{H} H"],w:"bintang",o:[["bulan","R",5,3,124,"#FCCC14"],["bintang","L",5,4,56,"#B8862E"],["bintang","L",15,1,40,"#FCCC14"]],m:[["bulan",4,-.6,54,"#FCCC14"]]},
 agung:{t:["Memperingati|wafat|Yesus Kristus","Good|Friday","耶稣|受难日","耶穌|受難日","聖金曜日"]},
 paskah:{t:["Selamat|Paskah","Happy|Easter","复活节|快乐","復活節|快樂","イースター|おめでとう"],w:"cahaya"},
 kenaikan:{t:["Kenaikan|Yesus Kristus","Ascension|Day","耶稣|升天节","耶穌|升天節","キリスト|昇天祭"],w:"cahaya"},
 waisak:{t:["Selamat|Waisak","Happy|Vesak","卫塞节|快乐","衛塞節|快樂","ウェーサーカ|祭"],s:["{B} BE","{B} BE"],fx:"lentera",w:"bintang"},
 kartini:{t:["Selamat|Hari Kartini","Kartini|Day","卡蒂尼日","卡蒂尼日","カルティニ|の日"],fx:"kelopak",o:[["melati","L",5,-6,66],["melati","L",14,-8,54],["melati","R",5,-4,76],["melati","R",15,-8,56]],m:[["melati",5,-1,30]]},
 ibu:{t:["Selamat|Hari Ibu","Mother's|Day","母亲节|快乐","母親節|快樂","母の日"],fx:"kelopak",o:[["melati","L",5,-6,66],["melati","L",14,-8,54],["melati","R",5,-4,76],["melati","R",15,-8,56]],m:[["melati",5,-1,30]]},
 buruh:{t:["Selamat|Hari Buruh","Happy|Labour Day","劳动节|快乐","勞動節|快樂","メーデー"]},
 surabaya:{t:["Dirgahayu|Surabaya","Happy birthday,|Surabaya","生日快乐，|泗水","生日快樂，|泗水","スラバヤ市|誕生日"],s:["Hari jadi ke-{U}","1293 – {Y}"],fx:"kertas"},
 pancasila:{t:["Selamat Hari|Lahir Pancasila","Pancasila|Day","建国五项|原则日","建國五項|原則日","パンチャシラ|の日"],s:["1 Juni {Y}","{Y}"],fx:"kertas"},
 merdeka:{t:["Dirgahayu|Indonesia","Happy birthday,|Indonesia","生日快乐，|印度尼西亚","生日快樂，|印尼","インドネシア|独立記念日"],s:["HUT ke-{R} RI","1945 – {Y}"],fx:"kertas"},
 batik:{t:["Selamat Hari|Batik Nasional","National|Batik Day","印尼国家|蜡染日","印尼國家|蠟染日","バティック|の日"],w:"kawung"},
 pemuda:{t:["Selamat Hari|Sumpah Pemuda","Youth Pledge|Day","青年|誓言日","青年|誓言日","青年の|誓いの日"],s:["28 Oktober {Y}","{Y}"],fx:"kertas"},
 pahlawan:{t:["Selamat Hari|Pahlawan","Heroes'|Day","英雄|纪念日","英雄|紀念日","英雄の日"],s:["Surabaya, 10 November 1945","Surabaya, 10 · 11 · 1945"],fx:"kertas"}
};
var day=DAY[id]; if(!day){ R.removeAttribute("data-hari"); return; }
/* natural size of each picture; those with a mask take their colour from the page */
var PIC={bola:[192,214,1],bintang:[160,198,1],lampion:[258,358,1],ketupat:[302,424,1],lentera:[214,330,1],bulan:[297,302,1],melati:[192,434]};
var STOP=["Hentikan animasi","Stop the animation","停止动画","停止動畫","動きを止める"], GO=["Jalankan lagi","Play it again","重新播放","重新播放","もう一度動かす"], L=["id","en","zh","tw","ja"];


/* ---------- styles ---------- */
var css=document.createElement("style"); css.textContent=
'.hb-ok .hl{animation:none}.st.hb{--hw:var(--hwp)}@media(min-width:980px){.st.hb{--hw:var(--hwd)}}'+
'.hb-t{position:relative}.hb-t small{display:block;font-size:clamp(16px,1.45vw,21px);font-weight:600;letter-spacing:-.012em;line-height:1.2;word-spacing:.05em;padding-bottom:.35em}.hb-t.satu span{display:inline-block!important}'+
'.h1k{font-size:21px;font-weight:640;letter-spacing:-.036em;line-height:1.08;margin-bottom:9px;text-wrap:balance}.h1k:lang(zh),.h1k:lang(ja){letter-spacing:0;word-spacing:-.24em;line-height:1.25}.h1k span{white-space:nowrap}'+
'.st.hb .obj{margin-top:calc(var(--hs)*-.34)}@media(min-width:980px){.hb-t small{text-align:center}.st.hb .obj{margin-top:calc(var(--hs)*-.14)}}'+
'.st>.hb-w,.st>.hb-o{position:absolute;z-index:1;pointer-events:none}.hb-w{inset:0}'+
'.hb-o{top:0;transform-origin:50% 0}.hb-o>i{position:absolute;left:50%;top:0;height:100%;width:1.4px;margin-left:-.7px;background:linear-gradient(transparent 62px,color-mix(in srgb,var(--on) 50%,transparent) 150px)}.hb-o .a3{position:absolute;left:0;top:calc(100% - 2px);width:100%}.hb-o .a3:not([style*="--k"])::before{content:none}'+
'.hb-gerak .hb-o{animation:ayun 5.2s ease-in-out infinite alternate}@keyframes ayun{from{transform:rotate(-1.6deg)}to{transform:rotate(1.6deg)}}'+
'.hb-api{position:absolute;inset:0;width:100%;height:100%}.hb-air{position:fixed;inset:0;width:100%;height:100%;z-index:60;pointer-events:none}'+
'.st>.hb-caps{position:absolute;left:0;top:0;z-index:2;pointer-events:none}'+
'.hb-stop{width:44px;height:44px;border-radius:99px;display:grid;place-items:center;flex:none}.hb-stop::before{content:"";width:12px;height:13px;background:linear-gradient(90deg,currentColor 4px,transparent 4px 8px,currentColor 8px)}.hb-stop[aria-pressed="true"]::before{background:currentColor;clip-path:polygon(8% 0,100% 50%,8% 100%)}'+
'@media(hover:hover){.hb-stop:hover{background:color-mix(in srgb,currentColor 12%,transparent)}}'+
'.hb-star{animation:kerlip 4s ease-in-out infinite alternate}@keyframes kerlip{from{opacity:.25}to{opacity:1}}'+
'.hb-lan{position:absolute;bottom:-20%;animation:naikl linear infinite;filter:drop-shadow(0 0 14px rgba(255,170,70,.7))}@keyframes naikl{to{transform:translate(var(--dx),-118svh) rotate(4deg)}}'+
'html:not(.hb-gerak) .hb-star,html:not(.hb-gerak) .hb-lan{animation-play-state:paused}';
document.head.appendChild(css);
function el(t,c,p){ var e=document.createElement(t); if(c) e.className=c; if(p) p.appendChild(e); return e; }
function rnd(a,b){ return a+Math.random()*(b-a); }

/* ---------- the greeting ---------- in the headline's place; the headline itself moves down to the text */
var tx=el("p","hl hb-t"), stop=null, lang="id", sta=st.querySelector(".st-a");
st.insertBefore(tx,h1); sta.insertBefore(h1,sta.firstChild); h1.className="h1k"; st.classList.add("hb"); R.classList.add("hb-ok");
function say(l){
  lang=l; var i=Math.max(0,L.indexOf(l)), b, w=[], n=0, big=0, sp;
  tx.lang={zh:"zh-Hans",tw:"zh-Hant"}[l]||l;
  tx.innerHTML=(day.s ? "<small>"+num(day.s[i?1:0])+"</small>" : "")+day.t[i].split("|").map(function(x){ return "<span>"+x+"</span>"; }).join(" ");
  /* how wide it is, in its own ems: the stylesheet does the rest */
  tx.style.fontSize="100px"; tx.classList.add("satu"); [].forEach.call(tx.querySelectorAll("span"),function(s){ b=s.getBoundingClientRect().width/100; w.push(b); n+=b; big=Math.max(big,b); });
  sp=i>1?.02:.16; n+=(w.length-1)*sp; tx.style.fontSize=""; var satu=innerWidth>=980 || n<4.5 || innerHeight<=500 && innerWidth>innerHeight; tx.classList.toggle("satu", satu);
  st.style.setProperty("--hwd",(n+.12).toFixed(2)); st.style.setProperty("--hwp",((satu?n:big*(day.p||1))+.06).toFixed(2));
  /* and on a phone how tall, so that the first screen still ends under the tins */
  if(innerWidth<980){ b=getComputedStyle(tx); st.style.setProperty("--hlh",(tx.offsetHeight-parseFloat(b.paddingTop)-parseFloat(b.fontSize)*.34).toFixed(0)+"px"); }
  gantung(); if(stop) label(); if(caps) caps(1); settle();
}
/* measured once things have settled: a new language, a font, a turned phone, the entrance over */
var later=0;
function settle(){
  clearTimeout(later); later=setTimeout(function(){
    var a=tx.getAnimations ? tx.getAnimations({subtree:true}) : [], ya=function(){ gantung(); if(caps) caps(); };
    if(a.length) Promise.all(a.map(function(x){ return x.finished; })).then(ya,ya); else ya();
  },90);
}

/* ---------- what hangs ---------- */
function hang(n,sisi,inset,top,w,k,d){
  var p=PIC[n], o=el("span","hb-o"); o.setAttribute("aria-hidden","true");
  o.style.cssText=(sisi==="L"?"left:":"right:")+inset+"%;width:"+w+";height:"+top+";animation-delay:-"+(d*1.7)+"s;animation-duration:"+(4.6+d*.7)+"s";
  o.innerHTML='<i></i><span class="a3" style="--ar:'+p[0]+'/'+p[1]+(p[2]?';--k:'+k+';--m:url(/art/o-'+n+'-m.webp)':'')+'"><picture><source type="image/avif" srcset="/art/o-'+n+'.avif"><img src="/art/o-'+n+'.webp" alt="" width="'+p[0]+'" height="'+p[1]+'"></picture></span>';
  st.insertBefore(o, tx);
}
/* on a phone: beside the last line of the greeting where that leaves room, under it where it does not */
function gantung(){
  if(innerWidth>=980 || !day.m) return;
  var a=st.getBoundingClientRect(), s=tx.querySelectorAll("span"), rg=document.createRange(), z=(rg.selectNodeContents(s[s.length-1]),rg.getBoundingClientRect()), b=tx.getBoundingClientRect(), all=st.querySelectorAll(".hb-o"), i, m, e;
  for(i=0;i<all.length;i++){ m=day.m[i]; e=all[i]; if(!m) continue;
    var muat=a.right-z.right-a.width*m[1]/100-m[3]>10; e.style.height=Math.round(muat ? z.top-a.top+z.height*(1+m[2]) : b.bottom-a.top+i*14-2)+"px"; }
}
if(innerWidth<980) (day.m||[]).forEach(function(o,i){ hang(o[0],"R",o[1],"0px",o[3]+"px",o[4],i); });
else (day.o||[]).forEach(function(o,i){ hang(o[0],o[1],o[2],"calc(var(--nav) + var(--hs)*1.04 + "+(o[3]+1)+"svh)","clamp("+(o[4]*.62).toFixed(0)+"px,min("+(o[4]/13.66).toFixed(2)+"vw,"+(o[4]/8.6).toFixed(2)+"svh),"+(o[4]*1.4).toFixed(0)+"px)",o[5],i); });

/* ---------- on the wall ---------- behind everything, under the light */
var latar=el("div","hb-w"); latar.setAttribute("aria-hidden","true"); st.insertBefore(latar, st.querySelector(".st-g"));
if(day.w==="kawung") latar.style.cssText="opacity:.17;background:var(--on);-webkit-mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='72' height='72' viewBox='0 0 72 72'%3E%3Cg fill='none' stroke='%23000' stroke-width='2.4'%3E%3Cpath d='M4 4C22 8 32 20 34 34 20 32 8 22 4 4ZM68 4C64 22 52 32 38 34 40 20 50 8 68 4ZM4 68C8 50 20 40 34 38 32 52 22 64 4 68ZM68 68C50 64 40 52 38 38 52 40 64 50 68 68Z'/%3E%3C/g%3E%3Cg%3E%3Ccircle cx='36' cy='36' r='2.6'/%3E%3Ccircle cx='17' cy='17' r='1.8'/%3E%3Ccircle cx='55' cy='17' r='1.8'/%3E%3Ccircle cx='17' cy='55' r='1.8'/%3E%3Ccircle cx='55' cy='55' r='1.8'/%3E%3Ccircle r='4'/%3E%3Ccircle cx='72' r='4'/%3E%3Ccircle cy='72' r='4'/%3E%3Ccircle cx='72' cy='72' r='4'/%3E%3C/g%3E%3C/svg%3E\") 0 0/84px;mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='72' height='72' viewBox='0 0 72 72'%3E%3Cg fill='none' stroke='%23000' stroke-width='2.4'%3E%3Cpath d='M4 4C22 8 32 20 34 34 20 32 8 22 4 4ZM68 4C64 22 52 32 38 34 40 20 50 8 68 4ZM4 68C8 50 20 40 34 38 32 52 22 64 4 68ZM68 68C50 64 40 52 38 38 52 40 64 50 68 68Z'/%3E%3C/g%3E%3Cg%3E%3Ccircle cx='36' cy='36' r='2.6'/%3E%3Ccircle cx='17' cy='17' r='1.8'/%3E%3Ccircle cx='55' cy='17' r='1.8'/%3E%3Ccircle cx='17' cy='55' r='1.8'/%3E%3Ccircle cx='55' cy='55' r='1.8'/%3E%3Ccircle r='4'/%3E%3Ccircle cx='72' r='4'/%3E%3Ccircle cy='72' r='4'/%3E%3Ccircle cx='72' cy='72' r='4'/%3E%3C/g%3E%3C/svg%3E\") 0 0/84px";
else if(day.w==="cahaya") latar.style.cssText="background:conic-gradient(from 200deg at 78% -12%,transparent 0 3%,rgba(255,255,255,.20) 5% 7%,transparent 9% 13%,rgba(255,255,255,.15) 15% 18%,transparent 20% 24%,rgba(255,255,255,.20) 26% 28%,transparent 31% 36%,rgba(255,255,255,.12) 38% 41%,transparent 43%)";
else if(day.w){
  var h="", still=day.w==="langit", nq=still?110:30, q, j;
  for(j=0;j<nq;j++){ q=still?rnd(1.2,3):rnd(6,17);
    h+=still ? '<i style="position:absolute;left:'+rnd(0,100).toFixed(1)+'%;top:'+rnd(0,74).toFixed(1)+'%;width:'+q.toFixed(1)+'px;height:'+q.toFixed(1)+'px;border-radius:9px;background:#fff;opacity:'+rnd(.2,.9).toFixed(2)+'"></i>'
      : '<i class="hb-star" style="position:absolute;left:'+rnd(0,99).toFixed(1)+'%;top:'+rnd(0,62).toFixed(1)+'%;width:'+q.toFixed(1)+'px;height:'+q.toFixed(1)+'px;background:#FFE9A8;clip-path:polygon(50% 0,58% 42%,100% 50%,58% 58%,50% 100%,42% 58%,0 50%,42% 42%);animation-delay:-'+rnd(0,8).toFixed(1)+'s"></i>'; }
  latar.innerHTML=h;
}
if(id==="nyepi"){ try{ if(!localStorage.getItem("gi-theme")) R.setAttribute("data-theme","dark"); }catch(e){} }

/* ---------- the air ---------- one canvas over the whole page */
var cv=null, g=null, W=0, H=0, D=1, P=[], raf=0, last=0, sy=scrollY, wind=0, hero=true, step=null, diam=false, KEY="gi-diam", dalam=day.fx==="kembang", box=document.getElementById("obj"), lantai=0;   /* fireworks belong to the sky behind the car, the rest falls over the page */
var GOLD=["#B8862E","#F2C020","#FFE39A"], PET=["#FFFFFF","#FFF4E4","#F7D5DE"], MP=["#D8232A","#FFFFFF"], CAT=["#FCCC14","#C23E8E","#1467A0","#E8641E","#84BA28","#E21813","#FFFFFF"];
function size(){ D=Math.min(1.5,devicePixelRatio||1); W=dalam?st.clientWidth:innerWidth; H=dalam?st.clientHeight:innerHeight; lantai=dalam?box.offsetTop+box.offsetHeight*.82:H; cv.width=W*D; cv.height=H*D; }
function flake(){                         /* a soft, faintly cold flake, so it still reads on white paper */
  return [6,10,16].map(function(r){ var c=el("canvas"), k=c.getContext("2d"), s=r*3; c.width=c.height=s*2; var q=k.createRadialGradient(s,s,0,s,s,s); q.addColorStop(0,"rgba(236,243,249,1)"); q.addColorStop(.34,"rgba(233,241,248,.96)"); q.addColorStop(.6,"rgba(222,233,243,.55)"); q.addColorStop(1,"rgba(205,221,235,0)"); k.fillStyle=q; k.fillRect(0,0,s*2,s*2); return c; });
}
var FX={
  salju:function(){ var S=flake();
    return {n:function(){ return Math.min(190,Math.max(64,W*H/6400)); },
      make:function(a){ var z=Math.pow(Math.random(),1.7); return {x:rnd(-60,W+60),y:a?rnd(-H,H):-20,z:z,r:1.6+z*5.4,v:24+z*62,f:rnd(0,6.3),w:rnd(.4,1.2)}; },
      draw:function(p,t,d){ p.y+=p.v*d; p.x+=(wind*(.35+p.z)+Math.sin(t*p.w+p.f)*(9+p.z*13))*d; g.globalAlpha=.55+p.z*.45; var q=p.r*1.5; g.drawImage(S[p.z>.6?2:p.z>.25?1:0],p.x-q,p.y-q,q*2,q*2); }}; },
  emas:function(){ return leaf(GOLD,.5,function(p){ g.fillRect(-p.r,-p.r*.6,p.r*2,p.r*1.2); },46,2.2,4.6); },
  kertas:function(){ return leaf(MP,.7,function(p){ g.fillRect(-p.r,-p.r*.62,p.r*2,p.r*1.24); g.globalAlpha*=.25; g.strokeStyle="#5B6064"; g.lineWidth=.6; g.strokeRect(-p.r,-p.r*.62,p.r*2,p.r*1.24); },58,3,5.4); },
  kelopak:function(){ return leaf(PET,.42,function(p){ g.beginPath(); g.moveTo(0,-p.r*1.5); g.bezierCurveTo(p.r*1.3,-p.r*.6,p.r*.9,p.r*1.1,0,p.r*1.5); g.bezierCurveTo(-p.r*.9,p.r*1.1,-p.r*1.3,-p.r*.6,0,-p.r*1.5); g.fill(); g.globalAlpha*=.35; g.strokeStyle="#8C6A74"; g.lineWidth=.6; g.stroke(); },30,3.4,6.6); },
  /* new year: shells go up behind the greeting and open in the colours of the catalogue */
  kembang:function(){
    var next=0;
    function buka(x,y){
      var a, v, i, c=CAT[Math.random()*CAT.length|0], c2=Math.random()<.5?c:CAT[Math.random()*CAT.length|0], big=rnd(210,390)*(W<700?.62:1), dedalu=Math.random()<.3, n=dedalu?64:104;
      P.push({f:1,x:x,y:y,l:0,m:.5,c:c,R:big*.55});
      for(i=0;i<n;i++){ a=i*2.39996; v=big*(dedalu?rnd(.5,1):i%4===0?rnd(.2,.5):rnd(.74,1.04)); P.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:0,m:dedalu?rnd(2,3):rnd(1.2,2),r:dedalu?1.3:rnd(1.3,2.3),g:dedalu?120:70,c:dedalu?"#FFD98A":i%4===0?c2:c,h:[]}); }
    }
    return {n:function(){ return 0; }, tick:function(t){
      if(t<next || !hero || P.length>420) return; next=t+(t<16?rnd(.5,1.2):rnd(2,4.2)); P.push({u:1,x:rnd(W*.06,W*.94),y:lantai,y1:rnd(lantai*.16,lantai*.70),l:0,m:rnd(.55,.8),k:rnd(-26,26)});
    }, draw:function(p,t,d){
      p.l+=d; var k=1-p.l/p.m, i; if(k<=0){ p.dead=1; if(p.u) buka(p.x+p.k,p.y1); return; }
      if(p.u){ var q=1-k*k, y=p.y+(p.y1-p.y)*q, e=1-Math.pow(Math.min(1,k+.12),2), y2=p.y+(p.y1-p.y)*Math.max(0,e); g.globalAlpha=.75; g.strokeStyle="#FFE7B0"; g.lineWidth=1.6; g.beginPath(); g.moveTo(p.x+p.k*q,y); g.lineTo(p.x+p.k*q*.96,y2); g.stroke(); return; }
      if(p.f){ var r=p.R*(1.1-k*.5), z=g.createRadialGradient(p.x,p.y,0,p.x,p.y,r); z.addColorStop(0,p.c); z.addColorStop(1,p.c+"00"); g.globalAlpha=k*k*.42; g.fillStyle=z; g.fillRect(p.x-r,p.y-r,r*2,r*2); return; }
      p.h.push(p.x,p.y); if(p.h.length>16) p.h.splice(0,2); p.vx*=1-1.75*d; p.vy=p.vy*(1-1.75*d)+p.g*d; p.x+=p.vx*d; p.y+=p.vy*d;
      g.strokeStyle=g.fillStyle=p.c; g.lineCap="round"; g.globalAlpha=Math.min(1,k*1.7)*(k<.4&&Math.random()<.35?.25:1); g.lineWidth=p.r*(.5+.5*k);
      g.beginPath(); g.moveTo(p.h[0],p.h[1]); for(i=2;i<p.h.length;i+=2) g.lineTo(p.h[i],p.h[i+1]); g.lineTo(p.x,p.y); g.stroke();
      g.fillStyle="#FFF6DE"; g.beginPath(); g.arc(p.x,p.y,p.r*.62,0,6.3); g.fill(); }}; },
  lentera:function(){ if(!calm) for(var i=0;i<9;i++){ var s=rnd(16,58), e=el("img","hb-lan"); e.src="/art/o-langit.webp"; e.alt=""; e.width=214; e.height=280; e.style.cssText="width:"+s.toFixed(0)+"px;height:auto;left:"+rnd(2,96).toFixed(1)+"%;--dx:"+rnd(-60,60).toFixed(0)+"px;opacity:"+(.5+s/116).toFixed(2)+";animation-duration:"+rnd(26,46).toFixed(0)+"s;animation-delay:-"+rnd(0,44).toFixed(0)+"s"; latar.appendChild(e); } return null; }
};
function leaf(col,sp,shape,n,a,b){
  return {n:function(){ return Math.min(n*1.6,Math.max(n*.6,W*H/14000)); },
    make:function(al){ return {x:rnd(-20,W+20),y:al?rnd(-H,H):-20,r:rnd(a,b),v:rnd(34,74)*sp*1.5,c:col[Math.random()*col.length|0],f:rnd(0,6.3),w:rnd(.7,1.9),s:rnd(-2.2,2.2)}; },
    draw:function(p,t,d){ p.y+=p.v*d; p.x+=(wind*.5+Math.sin(t*p.w+p.f)*26)*d; g.save(); g.translate(p.x,p.y); g.rotate(t*p.s+p.f); g.scale(1,.35+.65*Math.abs(Math.cos(t*p.w*1.6+p.f))); g.globalAlpha=.95; g.fillStyle=p.c; shape(p); g.restore(); }};
}
function frame(ms){
  raf=0; if(diam) return;
  var t=ms/1000, d=Math.min(.05, t-(last||t)); last=t;
  var ds=scrollY-sy; sy=scrollY; wind=Math.sin(t*.13)*22+Math.sin(t*.41+1)*12;
  g.setTransform(D,0,0,D,0,0); g.clearRect(0,0,W,H);
  /* full strength over the hero, a third of it over the parts people came to read */
  var want=step.n()*(hero?1:.36), i, p;
  if(P.length<want && step.make) P.push(step.make(P.length<want*.5));
  if(step.tick) step.tick(t-t00);
  for(i=P.length-1;i>=0;i--){ p=P[i]; if(ds && step.make) p.y-=ds*(.12+(p.z||.4)*.34);
    step.draw(p,t,d); if(p.dead){ P.splice(i,1); continue; }
    if(step.make){ if(p.y>H+24 || p.x<-90 || p.x>W+90){ if(P.length>want) P.splice(i,1); else P[i]=step.make(0); } else if(p.y<-H) p.y=-20; }
  }
  g.globalAlpha=1; raf=requestAnimationFrame(frame);
}
var t00=0;
function run(){ if(!step || raf || document.hidden || diam) return; last=0; raf=requestAnimationFrame(function(ms){ if(!t00) t00=ms/1000; frame(ms); }); }
if(!calm && day.fx && FX[day.fx]){
  cv=el("canvas",dalam?"hb-api":"hb-air",dalam?latar:document.body); cv.setAttribute("aria-hidden","true"); g=cv.getContext("2d"); size(); step=FX[day.fx]();
  if(!step){ cv.remove(); cv=null; }
}

/* ---------- the truck ---------- its cargo is built in; the weather on it is asked for here */
window.giHari3=function(P){ if(id==="natal") P.salju(1); if(id==="nyepi") P.redup(.42); if(id==="agung") P.redup(.72); };
if(window.giPanggung) window.giHari3(window.giPanggung);

/* ---------- snow that settles ----------
   Christmas only. The greeting is drawn once into a hidden canvas, every edge with air
   above it is found, and snow is laid along those edges, a little deeper each second. */
var caps=null;
if(id==="natal"){
  var TILE="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='900' height='46' viewBox='0 0 900 46'%3E%3Cpath fill='%23000' fill-opacity='.16' d='M0 0V21C30 21 34 37 74 36S118 20 152 22s36 21 78 21 50-22 88-23 38 14 72 14 40-13 76-12 34 21 78 20 46-22 84-22 34 15 70 14 38-15 74-13 36 17 70 16 34-17 58-16V0Z'/%3E%3Cpath fill='%23F1F6FA' d='M0 0V17C30 17 34 33 74 32S118 16 152 18s36 21 78 21 50-22 88-23 38 14 72 14 40-13 76-12 34 21 78 20 46-22 84-22 34 15 70 14 38-15 74-13 36 17 70 16 34-17 58-16V0Z'/%3E%3Cpath fill='none' stroke='%23B4C8D9' stroke-width='3.4' d='M0 16C30 16 34 32 74 31S118 15 152 17s36 21 78 21 50-22 88-23 38 14 72 14 40-13 76-12 34 21 78 20 46-22 84-22 34 15 70 14 38-15 74-13 36 17 70 16 34-17 58-16'/%3E%3C/svg%3E\")";
  css.textContent+='.agen,.kontak{position:relative;overflow:clip}.agen::before,.kontak::before,.foto::before{content:"";position:absolute;z-index:2;left:-6px;right:-6px;top:-1px;height:46px;background:'+TILE+' 0 0/900px 46px repeat-x;pointer-events:none}'+
    '.kontak::before{background-position:-340px 0}.foto::before{background-position:-150px 0}'+
    '.hb-gerak :is(.agen,.kontak,.foto)::before{animation:tumpuk 18s cubic-bezier(.2,.6,.3,1) both}@keyframes tumpuk{from{transform:translateY(-34px)}to{transform:none}}';
  var cc=el("canvas","hb-caps"), run2=[], grow=calm?1:0; cc.setAttribute("aria-hidden","true"); st.insertBefore(cc, tx.nextSibling);
  caps=function(wipe){
    if(wipe){ run2=[]; layCaps(); return; }
    var wr=st.getBoundingClientRect(), tr=tx.getBoundingClientRect(), w=Math.ceil(wr.width), h=Math.ceil(tr.bottom-wr.top+24), m=el("canvas"), k=m.getContext("2d",{willReadFrequently:true}), x, y, i;
    if(!w || !h) return; m.width=w; m.height=h; k.fillStyle="#000"; k.textBaseline="alphabetic"; run2=[]; var fs=[];
    [].forEach.call(tx.querySelectorAll("span"), function(sp){
      var cs=getComputedStyle(sp), n=sp.firstChild, z=parseFloat(cs.fontSize), s=n?n.data:"", r=document.createRange(), b, mt; if(!n) return;
      k.font=cs.fontWeight+" "+z+"px "+cs.fontFamily; mt=k.measureText("H"); var asc=mt.fontBoundingBoxAscent/(mt.fontBoundingBoxAscent+mt.fontBoundingBoxDescent)||.807;
      for(i=0;i<s.length;i++){ if(s[i]===" ") continue; r.setStart(n,i); r.setEnd(n,i+1); b=r.getBoundingClientRect(); k.fillText(s[i],b.left-wr.left,b.top-wr.top+b.height*asc); }
      b=sp.getBoundingClientRect(); fs.push([b.top-wr.top-z*.2,b.bottom-wr.top,z]);
    });
    var px=k.getImageData(0,0,w,h).data, open=[], done=[], a;
    for(x=0;x<w;x++){
      var hits=[], clear=99;
      for(y=0;y<h;y++){ a=px[(y*w+x)*4+3]>120; if(a){ if(clear>9) hits.push(y); clear=0; } else clear++; }
      var nx=[];
      hits.forEach(function(q){ var o=null, j; for(j=0;j<open.length;j++) if(!open[j].u && Math.abs(open[j].p[open[j].p.length-1]-q)<=1.6){ o=open[j]; break; }
        if(o){ o.p.push(q); o.u=1; nx.push(o); } else { o={x:x,p:[q],u:1}; nx.push(o); } });
      open.forEach(function(o){ if(nx.indexOf(o)<0) done.push(o); }); nx.forEach(function(o){ o.u=0; }); open=nx;
    }
    run2=done.concat(open).filter(function(o){ return o.p.length>9; }).map(function(o){
      var n=o.p.length, y0=o.p[n>>1], z=60, T, t=[], e, sl; fs.forEach(function(f){ if(y0>=f[0]-4 && y0<=f[1]+4) z=f[2]; });
      T=Math.max(5,Math.min(17,z*.082)); var f1=rnd(.07,.13), f2=rnd(0,6);
      for(i=0;i<n;i++){ e=Math.min(i,n-1-i)+.6; sl=Math.abs((o.p[Math.min(n-1,i+4)]-o.p[Math.max(0,i-4)])/8); t.push(T*Math.min(1,Math.sqrt(e/(T*1.25)))*Math.max(0,1-sl*.85)*(.84+.16*Math.sin(i*f1+f2))); }
      return {x:o.x,p:o.p,t:t};
    });
    cc._w=w; cc._h=h; layCaps();
  };
  var layCaps=function(){
    var d=Math.min(2,devicePixelRatio||1), w=cc._w||1, h=cc._h||1, k=cc.getContext("2d"), q=grow; cc.width=w*d; cc.height=h*d; cc.style.width=w+"px"; cc.style.height=h+"px"; k.scale(d,d);
    run2.forEach(function(o){ var n=o.p.length, i;
      k.beginPath(); k.moveTo(o.x-1.5,o.p[0]+1.5); for(i=0;i<n;i++) k.lineTo(o.x+i,o.p[i]-o.t[i]*q); k.lineTo(o.x+n+.5,o.p[n-1]+1.5); for(i=n-1;i>=0;i-=3) k.lineTo(o.x+i,o.p[i]+1.6+o.t[i]*q*.16); k.closePath();
      k.shadowColor="rgba(10,26,38,.42)"; k.shadowBlur=3*d; k.shadowOffsetY=1.6*d; k.fillStyle="#fff"; k.fill(); k.shadowColor="transparent";
      k.beginPath(); for(i=0;i<n;i+=2) k.lineTo(o.x+i,o.p[i]+.8+o.t[i]*q*.12); k.strokeStyle="rgba(168,190,208,"+(.9*q).toFixed(2)+")"; k.lineWidth=1.3; k.stroke();
    });
  };
  var build=function(){ if(grow>=1 || diam) return; grow=Math.min(1,grow+.014); layCaps(); setTimeout(build,260); };
  if(!calm) setTimeout(build,1500);
}

/* ---------- the stop button, and staying out of the way ---------- */
var moves=!calm && id!=="nyepi" && (day.fx || day.o || day.w==="bintang");
function label(){ var i=Math.max(0,L.indexOf(lang)), s=(diam?GO:STOP)[i]; stop.setAttribute("aria-label",s); stop.title=s; }
if(moves){
  try{ diam=localStorage.getItem(KEY)===R.getAttribute("data-day"); }catch(e){}
  stop=el("button","hb-stop"); stop.type="button";
  /* the snow falls over the whole page, so the button that stops it is in the bar, which stays */
  var nav=document.querySelector(".nav .lang"); if(nav) nav.parentNode.insertBefore(stop,nav); else st.appendChild(stop);
  var set=function(){ stop.setAttribute("aria-pressed",diam); R.classList.toggle("hb-gerak",!diam); if(cv) cv.style.display=diam?"none":""; label(); run(); if(diam && caps){ grow=1; layCaps(); } };
  stop.addEventListener("click", function(){ diam=!diam; try{ if(diam) localStorage.setItem(KEY,R.getAttribute("data-day")); else localStorage.removeItem(KEY); }catch(e){} set(); });
  document.addEventListener("visibilitychange", function(){ if(document.hidden){ cancelAnimationFrame(raf); raf=0; } else run(); });
  if(window.IntersectionObserver) new IntersectionObserver(function(e){ hero=e[0].isIntersecting; }).observe(st);
}
var rz, lebar=innerWidth; addEventListener("resize", function(){ clearTimeout(rz); rz=setTimeout(function(){ if(cv) size(); if(innerWidth!==lebar){ lebar=innerWidth; say(lang); } },120); });
window.giHari=say;
var l0={"zh-Hans":"zh","zh-Hant":"tw"}[R.lang]||R.lang||"id";
say(l0); if(moves) set();
if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ say(lang); });
})();
