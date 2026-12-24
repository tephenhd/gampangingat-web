/* hari.js — what gampang-ingat.com wears on a hari besar.

   The page works out today's date by itself (the small script at the top of index.html)
   and asks for this file only when today, in Surabaya, is one. Nobody has to publish
   anything for the site to change, or to change back.

   To see any of them on any day:   gampang-ingat.com/?hari=natal   (names: the keys of DAY)
   To see the plain page:           gampang-ingat.com/?hari=biasa

   House rules: a sacred day gets a greeting and nothing to buy next to it; Jumat Agung is
   remembered, not celebrated; Nyepi is dark and nothing moves. No people, no Garuda.
   Everything that moves stops with the button under the tins, and never starts for a
   visitor whose device asks for reduced motion. */
(function(){
"use strict";
var R=document.documentElement, id=R.getAttribute("data-hari"), wall=document.getElementById("wall"), paint=document.getElementById("paint"),
    floor=document.querySelector(".floor"), calm=matchMedia("(prefers-reduced-motion:reduce)").matches, now=new Date(Date.now()+252e5), Y=now.getUTCFullYear();
if(!id || !wall) return;

/* the years, counted rather than typed, so next year needs no edit */
function hijri(){ try{ var p=new Intl.DateTimeFormat("en-u-nu-latn-ca-islamic-umalqura",{year:"numeric",timeZone:"UTC"}).formatToParts(new Date(+now+(id==="muharram"?2:0)*864e5)); for(var i=0;i<p.length;i++) if(p[i].type==="year") return p[i].value; }catch(e){} return ""; }
var N={Y:id==="tahunbaru" && now.getUTCMonth()===11 ? Y+1 : Y, K:Y+551, S:Y-78, B:Y+544, R:Y-1945, U:Y-1293, H:hijri()};
function num(s){ return String(s).replace(/\{(\w)\}/g, function(_,k){ return N[k]; }); }

/* t: the greeting in id, en, zh, tw, ja ("|" breaks the line). s: the small line under it,
   Indonesian first, then the one every other language gets. o: what hangs from the edge of
   the paint — [picture, strips in from the right, drop, width, colour]; drop and width in
   strips. fx: what the air does. w: something on the wall itself. */
var DAY={
 natal:{t:["Selamat|Natal","Merry|Christmas","圣诞|快乐","聖誕|快樂","メリー|クリスマス"],fx:"salju",
   o:[["cemara",.02,-.36,2.95],["bola",.16,.62,.60,"#A61917"],["bola",.80,.92,.66,"#B8862E"],["bintang",1.52,.40,.52,"#FCCC14"],["bola",2.18,.16,.50,"#E21813"]],
   m:[["cemara",-.06,-.13,2.0],["bola",.12,.50,.50,"#A61917"],["bola",.66,.30,.40,"#B8862E"]]},
 tahunbaru:{t:["Selamat|Tahun Baru","Happy|New Year","新年|快乐","新年|快樂","謹賀|新年"],s:["{Y}","{Y}"],fx:"kembang",
   o:[["trompet",.12,.30,1.12,"#FCCC14"],["trompet",1.22,.05,.92,"#C23E8E"],["bola",2.30,.12,.46,"#B8862E"]]},
 imlek:{t:["Selamat Tahun|Baru Imlek","Happy Lunar|New Year","新春|快乐","新春|快樂","旧正月|おめでとう"],s:["{K} Kongzili","{K}"],fx:"emas",
   o:[["lampion",.06,.42,.86,"#E21813"],["lampion",.96,.10,.72,"#A61917"],["lampion",1.86,.02,.56,"#E21813"]]},
 nyepi:{t:["Selamat Hari|Raya Nyepi","Nyepi, day|of silence","静居日","靜居日","ニュピ"],s:["Tahun Baru Saka {S}","Saka {S}"],w:"langit",o:[]},
 fitri:{t:["Selamat|Idulfitri","Eid|Mubarak","开斋节|快乐","開齋節|快樂","イード|ムバラク"],s:["Mohon maaf lahir dan batin","{H} H"],w:"bintang",
   o:[["ketupat",.08,.30,.88,"#84BA28"],["ketupat",1.02,.02,.72,"#FCCC14"],["ketupat",1.86,.06,.56,"#1E7A5E"]]},
 adha:{t:["Selamat|Iduladha","Eid al-Adha|Mubarak","古尔邦节|快乐","古爾邦節|快樂","イード・|アル＝アドハー"],s:["{H} H","{H} H"],w:"bintang",
   o:[["lentera",.14,.44,.74,"#1E7A5E"],["bulan",1.0,.06,.82,"#B8862E"],["bintang",2.04,.10,.42,"#FCCC14"]]},
 ramadan:{t:["Marhaban|ya Ramadan","Ramadan|Kareem","斋月|吉祥","齋月|吉祥","ラマダン|カリーム"],s:["{H} H","{H} H"],w:"bintang",
   o:[["lentera",.14,.40,.72,"#0C7473"],["bulan",.98,.06,.84,"#FCCC14"],["lentera",1.98,.04,.52,"#C56A2B"]]},
 isra:{t:["Isra Mikraj|Nabi Muhammad|SAW","Isra|and Miraj","登霄节","登霄節","イスラーと|ミウラージュ"],s:["27 Rajab {H} H","{H} H"],w:"bintang",
   o:[["bulan",.16,.34,.98,"#FCCC14"],["bintang",1.30,.10,.46,"#B8862E"],["bintang",1.92,.30,.36,"#FCCC14"]]},
 muharram:{t:["Selamat Tahun|Baru Islam","Islamic|New Year","伊斯兰|新年","伊斯蘭|新年","イスラム暦|新年"],s:["1 Muharam {H} H","{H} H"],w:"bintang",
   o:[["bulan",.16,.34,.98,"#FCCC14"],["bintang",1.30,.10,.46,"#B8862E"],["bintang",1.92,.30,.36,"#FCCC14"]]},
 maulid:{t:["Maulid Nabi|Muhammad|SAW","Mawlid","圣纪节","聖紀節","預言者|生誕祭"],s:["{H} H","{H} H"],w:"bintang",
   o:[["bulan",.16,.34,.98,"#FCCC14"],["bintang",1.30,.10,.46,"#B8862E"],["bintang",1.92,.30,.36,"#FCCC14"]]},
 agung:{t:["Memperingati|wafat|Yesus Kristus","Good|Friday","耶稣|受难日","耶穌|受難日","聖金曜日"],o:[]},
 paskah:{t:["Selamat|Paskah","Happy|Easter","复活节|快乐","復活節|快樂","イースター|おめでとう"],w:"cahaya",
   o:[["telur",.18,.50,.58,"#1467A0"],["telur",.92,.16,.52,"#C23E8E"],["telur",1.62,.42,.46,"#84BA28"],["telur",2.22,.06,.40,"#E8641E"]]},
 kenaikan:{t:["Kenaikan|Yesus Kristus","Ascension|Day","耶稣|升天节","耶穌|升天節","キリスト|昇天祭"],w:"cahaya",o:[]},
 waisak:{t:["Selamat|Waisak","Happy|Vesak","卫塞节|快乐","衛塞節|快樂","ウェーサーカ|祭"],s:["{B} BE","{B} BE"],fx:"lentera",w:"bintang",
   o:[["teratai",.10,1.0,1.42,"#E08EA4"]]},
 kartini:{t:["Selamat|Hari Kartini","Kartini|Day","卡蒂尼日","卡蒂尼日","カルティニ|の日"],fx:"kelopak",
   o:[["melati",.26,.02,.54],["melati",1.0,-.06,.46],["melati",1.66,.02,.38]]},
 ibu:{t:["Selamat|Hari Ibu","Mother's|Day","母亲节|快乐","母親節|快樂","母の日"],fx:"kelopak",
   o:[["melati",.26,.02,.54],["melati",1.0,-.06,.46],["melati",1.66,.02,.38]]},
 buruh:{t:["Selamat|Hari Buruh","Happy|Labour Day","劳动节|快乐","勞動節|快樂","メーデー"],o:[]},
 surabaya:{t:["Dirgahayu|Surabaya","Happy birthday,|Surabaya","生日快乐，|泗水","生日快樂，|泗水","スラバヤ市|誕生日"],s:["Hari jadi ke-{U}","1293 – {Y}"],fx:"kertas",o:"bendera"},
 pancasila:{t:["Selamat Hari|Lahir Pancasila","Pancasila|Day","建国五项|原则日","建國五項|原則日","パンチャシラ|の日"],s:["1 Juni {Y}","{Y}"],o:"bendera"},
 merdeka:{t:["Dirgahayu|Indonesia","Happy birthday,|Indonesia","生日快乐，|印度尼西亚","生日快樂，|印尼","インドネシア|独立記念日"],s:["HUT ke-{R} RI","1945 – {Y}"],fx:"kertas",o:"bendera"},
 batik:{t:["Selamat Hari|Batik Nasional","National|Batik Day","印尼国家|蜡染日","印尼國家|蠟染日","バティック|の日"],w:"kawung",o:[]},
 pemuda:{t:["Selamat Hari|Sumpah Pemuda","Youth Pledge|Day","青年|誓言日","青年|誓言日","青年の|誓いの日"],s:["28 Oktober {Y}","{Y}"],o:"bendera"},
 pahlawan:{t:["Selamat Hari|Pahlawan","Heroes'|Day","英雄|纪念日","英雄|紀念日","英雄の日"],s:["Surabaya, 10 November 1945","Surabaya, 10 · 11 · 1945"],o:"bendera"}
};
var day=DAY[id]; if(!day) return;
/* natural size of each picture; those with a mask take their colour from the page */
var PIC={cemara:[594,204],bola:[192,214,1],bintang:[160,198,1],lampion:[258,358,1],ketupat:[302,424,1],lentera:[214,330,1],bulan:[297,302,1],telur:[192,214,1],trompet:[346,280,1],teratai:[429,258,1],melati:[192,434],langit:[214,280],bendera:[352,248]};
var STOP=["Hentikan animasi","Stop the animation","停止动画","停止動畫","動きを止める"], GO=["Jalankan lagi","Play it again","重新播放","重新播放","もう一度動かす"], L=["id","en","zh","tw","ja"];

/* ---------- styles ---------- */
var css=document.createElement("style"); css.textContent=
'.hb-t{position:absolute;z-index:3;left:calc(100% - var(--s)*2.86);width:calc(var(--s)*1.72);top:calc(100% - var(--scene) + 34px + max(0px,var(--s) - 120px)*.3);color:var(--ink);opacity:.9;pointer-events:none}'+
'@media(max-width:859px){.hb-t.hb-f{top:calc(100% - var(--scene) + 50px + max(0px,var(--s) - 98px)*.48)}}'+
'.hb-t b{display:block;font-weight:900;font-stretch:62%;text-transform:uppercase;letter-spacing:-.015em;line-height:.86;white-space:nowrap;width:max-content}'+
':lang(zh) .hb-t b,:lang(ja) .hb-t b{line-height:1.12}'+
'.hb-t small{display:block;white-space:nowrap;font-weight:600;font-size:13.5px;line-height:1.25;margin-top:7px}'+
'.hb-o{position:absolute;z-index:3;pointer-events:none;transform-origin:50% 0;top:0}'+
'.hb-o>i{position:absolute;left:50%;top:0;width:1.4px;margin-left:-.7px;background:color-mix(in srgb,var(--ink) 60%,transparent)}'+
'.hb-o>.hb-rak{background:linear-gradient(var(--plaster2),var(--floor) 40%);box-shadow:0 12px 14px -5px rgba(0,0,0,.34)}.hb-o .a3{position:absolute;left:0}.hb-o .a3:not([style*="--k"])::before{content:none}'+
'.hb-gerak .hb-o{animation:ayun 5.2s ease-in-out infinite alternate}@keyframes ayun{from{transform:rotate(-2.4deg)}to{transform:rotate(2.4deg)}}'+
'.hb-air{position:fixed;inset:0;width:100%;height:100%;z-index:60;pointer-events:none}'+
'.hb-caps{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none}'+
'.hb-w{position:absolute;inset:0;pointer-events:none}'+
'.tinhint{flex-wrap:nowrap}@media(max-width:859px){.tinhint>span{display:none}}.hb-stop{flex:none;margin-left:auto;display:inline-flex;align-items:center;gap:7px;min-height:40px;padding:0 14px;border-radius:99px;font-weight:600;font-size:14px;color:var(--ink);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--ink) 34%,transparent)}'+
'.hb-stop::before{content:"";width:10px;height:10px;background:currentColor}.hb-stop[aria-pressed="true"]::before{clip-path:polygon(0 0,100% 50%,0 100%)}'+
'.hb-star{animation:kerlip 4s ease-in-out infinite alternate}@keyframes kerlip{from{opacity:.25}to{opacity:1}}'+
'.hb-lan{position:absolute;bottom:-20%;animation:naikl linear infinite;filter:drop-shadow(0 0 14px rgba(255,170,70,.7))}@keyframes naikl{to{transform:translate(var(--dx),-900px) rotate(4deg)}}'+
'html:not(.hb-gerak) .hb-star,html:not(.hb-gerak) .hb-lan{animation-play-state:paused}'+
'@media(min-width:860px){.hb-t{left:calc(100% - var(--s)*3.78);width:calc(var(--s)*2.2);top:calc(var(--s)*1.5 + clamp(18px,(100svh - 700px)*.26,52px))}.hb-t small{font-size:15.5px;margin-top:9px}}';
document.head.appendChild(css);
function el(t,c,p){ var e=document.createElement(t); if(c) e.className=c; if(p) p.appendChild(e); return e; }

/* ---------- the greeting ---------- lettered straight on to the bare plaster */
var tx=el("p","hb-t"+(day.o==="bendera"?" hb-f":"")); wall.insertBefore(tx, wall.querySelector(".rol"));
var stop=null, lang="id";
function fit(){
  var w=tx.clientWidth, big=0, b=tx.querySelectorAll("b"), i, lh=lang==="id"||lang==="en"?.86:1.12, gd=wall.querySelector(".goods"), sm=tx.querySelector("small"),
      room=gd ? gd.offsetTop+gd.offsetHeight*.165-tx.offsetTop-(sm?sm.offsetHeight+8:0)-12 : 90, max=Math.max(34, Math.min(room, innerWidth>=860 ? wall.clientHeight*.24 : (day.o==="bendera" ? 58 : 86)*Math.max(1,innerWidth/520)));
  if(!w || !b.length) return;
  tx.style.fontSize="100px"; for(i=0;i<b.length;i++) big=Math.max(big,b[i].getBoundingClientRect().width);
  tx.style.fontSize=Math.min(w/big*100, max/(b.length*lh))+"px";
}
function say(l){
  lang=l; var i=Math.max(0,L.indexOf(l));
  tx.innerHTML=day.t[i].split("|").map(function(x){ return "<b>"+x+"</b>"; }).join(" ")+(day.s ? "<small>"+num(day.s[i?1:0])+"</small>" : "");
  if(stop) stop.textContent=(diam?GO:STOP)[i];
  fit(); if(caps) caps(1); settle();
}
/* measured once things have settled: a new language, a font, a turned phone */
var later=0;
function settle(){ clearTimeout(later); later=setTimeout(function(){ fit(); if(caps) caps(); },90); }

/* ---------- what hangs ---------- */
function hang(n,x,drop,w,k,d){
  var p=PIC[n], o=el("span","hb-o"), wide=innerWidth>=860, top=x<1?"--e12":x<2?"--e11":"--e10", s=drop<0?0:drop;
  o.setAttribute("aria-hidden","true");
  o.style.cssText="right:calc(var(--s)*"+x+");width:calc(var(--s)*"+w+");top:calc(var("+top+") + var(--s)*"+Math.min(0,drop)+");height:1px;animation-delay:-"+(d*1.7)+"s;animation-duration:"+(4.6+d*.7)+"s";
  o.innerHTML='<i style="height:calc(var(--s)*'+(s+.06)+')"></i><span class="a3" style="--ar:'+p[0]+'/'+p[1]+';width:100%;top:calc(var(--s)*'+s+')'+(p[2]?';--k:'+k+';--m:url(/art/o-'+n+'-m.webp)':'')+'"><picture><source type="image/avif" srcset="/art/o-'+n+'.avif"><img src="/art/o-'+n+'.webp" alt="" width="'+p[0]+'" height="'+p[1]+'"></picture></span>';
  if(n==="cemara"||n==="teratai"){ o.style.animation="none"; o.style.zIndex=n==="cemara"?4:3; o.querySelector("i").remove(); }
  if(n==="teratai") el("i","hb-rak",o).style.cssText="height:9px;width:112%;left:-6%;margin:0;top:calc(var(--s)*"+(s+w*.592)+")";
  wall.insertBefore(o, tx);
}
var phone=innerWidth<860, f;
if(day.o==="bendera") for(f=0;f<(phone?5:4);f++) hang("bendera", phone ? f*.6 : f*.98+.03, -.02, phone?.6:.98, "", f);
/* a phone has room for two, beside the greeting instead of above it */
else if(phone) (day.m || day.o.slice(0,2).map(function(o,i){ return [o[0], [.05,.62][i], [.52,.16][i], Math.min(o[3]*.66,[.60,.50][i]), o[4]]; })).forEach(function(o,i){ hang(o[0],o[1],o[2],o[3],o[4],i); });
else day.o.forEach(function(o,i){ hang(o[0],o[1],o[2],o[3],o[4],i); });

/* ---------- on the wall ---------- behind the headline, under the light */
function rnd(a,b){ return a+Math.random()*(b-a); }
if(day.w && paint){
  var w=el("div","hb-w"); w.setAttribute("aria-hidden","true"); paint.insertBefore(w, paint.firstChild);
  if(day.w==="kawung") w.style.cssText="opacity:.20;background:var(--on);-webkit-mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='72' height='72' viewBox='0 0 72 72'%3E%3Cg fill='none' stroke='%23000' stroke-width='2.4'%3E%3Cpath d='M4 4C22 8 32 20 34 34 20 32 8 22 4 4ZM68 4C64 22 52 32 38 34 40 20 50 8 68 4ZM4 68C8 50 20 40 34 38 32 52 22 64 4 68ZM68 68C50 64 40 52 38 38 52 40 64 50 68 68Z'/%3E%3C/g%3E%3Cg%3E%3Ccircle cx='36' cy='36' r='2.6'/%3E%3Ccircle cx='17' cy='17' r='1.8'/%3E%3Ccircle cx='55' cy='17' r='1.8'/%3E%3Ccircle cx='17' cy='55' r='1.8'/%3E%3Ccircle cx='55' cy='55' r='1.8'/%3E%3Ccircle r='4'/%3E%3Ccircle cx='72' r='4'/%3E%3Ccircle cy='72' r='4'/%3E%3Ccircle cx='72' cy='72' r='4'/%3E%3C/g%3E%3C/svg%3E\") 0 0/72px;mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='72' height='72' viewBox='0 0 72 72'%3E%3Cg fill='none' stroke='%23000' stroke-width='2.4'%3E%3Cpath d='M4 4C22 8 32 20 34 34 20 32 8 22 4 4ZM68 4C64 22 52 32 38 34 40 20 50 8 68 4ZM4 68C8 50 20 40 34 38 32 52 22 64 4 68ZM68 68C50 64 40 52 38 38 52 40 64 50 68 68Z'/%3E%3C/g%3E%3Cg%3E%3Ccircle cx='36' cy='36' r='2.6'/%3E%3Ccircle cx='17' cy='17' r='1.8'/%3E%3Ccircle cx='55' cy='17' r='1.8'/%3E%3Ccircle cx='17' cy='55' r='1.8'/%3E%3Ccircle cx='55' cy='55' r='1.8'/%3E%3Ccircle r='4'/%3E%3Ccircle cx='72' r='4'/%3E%3Ccircle cy='72' r='4'/%3E%3Ccircle cx='72' cy='72' r='4'/%3E%3C/g%3E%3C/svg%3E\") 0 0/72px";
  else if(day.w==="cahaya") w.style.cssText="background:conic-gradient(from 200deg at 78% -12%,transparent 0 3%,rgba(255,255,255,.20) 5% 7%,transparent 9% 13%,rgba(255,255,255,.15) 15% 18%,transparent 20% 24%,rgba(255,255,255,.20) 26% 28%,transparent 31% 36%,rgba(255,255,255,.12) 38% 41%,transparent 43%)";
  else {
    var h="", still=day.w==="langit", n=still?90:26, q;
    for(var j=0;j<n;j++){ q=still?rnd(1.2,3):rnd(6,17);
      h+=still ? '<i style="position:absolute;left:'+rnd(0,100).toFixed(1)+'%;top:'+rnd(0,100).toFixed(1)+'%;width:'+q.toFixed(1)+'px;height:'+q.toFixed(1)+'px;border-radius:9px;background:#fff;opacity:'+rnd(.2,.9).toFixed(2)+'"></i>'
        : '<i class="hb-star" style="position:absolute;left:'+rnd(0,99).toFixed(1)+'%;top:'+rnd(0,96).toFixed(1)+'%;width:'+q.toFixed(1)+'px;height:'+q.toFixed(1)+'px;background:#FFE9A8;clip-path:polygon(50% 0,58% 42%,100% 50%,58% 58%,50% 100%,42% 58%,0 50%,42% 42%);animation-delay:-'+rnd(0,8).toFixed(1)+'s"></i>'; }
    w.innerHTML=h;
  }
}
if(id==="nyepi"){ try{ if(!localStorage.getItem("gi-theme")) R.setAttribute("data-theme","dark"); }catch(e){} }

/* ---------- the air ---------- one canvas over the whole page */
var cv=null, g=null, W=0, H=0, D=1, P=[], raf=0, last=0, sy=scrollY, wind=0, hero=true, step=null, diam=false, KEY="gi-diam";
var GOLD=["#B8862E","#F2C020","#FFE39A"], PET=["#FFFFFF","#FFF4E4","#F7D5DE"], MP=["#D8232A","#FFFFFF"], CAT=["#FCCC14","#C23E8E","#1467A0","#E8641E","#84BA28","#E21813","#FFFFFF"];
function size(){ D=Math.min(1.5,devicePixelRatio||1); W=innerWidth; H=innerHeight; cv.width=W*D; cv.height=H*D; }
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
  /* new year: the sky is a wall and the fireworks are paint thrown at it */
  kembang:function(){ var next=0; return {n:function(){ return 0; }, tick:function(t){
      if(t<next || !hero) return; next=t+(t<14?rnd(.55,1.25):rnd(2.4,4.6));
      var x=rnd(W*.08,W*.92), y=rnd(H*.12,H*.52), c=CAT[Math.random()*CAT.length|0], c2=CAT[Math.random()*CAT.length|0], i, a, v, big=rnd(150,280)*(W<700?.72:1);
      for(i=0;i<46;i++){ a=i/46*6.283+rnd(-.06,.06); v=big*(i%3===0?rnd(.42,.6):rnd(.86,1.04)); P.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:0,m:rnd(1.5,2.4),r:rnd(1.8,4.2),c:i%3===0?c2:c,h:[]}); }
    }, draw:function(p,t,d){ p.l+=d; if(p.l>p.m){ p.dead=1; return; } p.h.push(p.x,p.y); if(p.h.length>14) p.h.splice(0,2); p.vx*=1-1.9*d; p.vy=p.vy*(1-1.9*d)+92*d; p.x+=p.vx*d; p.y+=p.vy*d;
      var k=1-p.l/p.m; g.globalAlpha=Math.min(1,k*1.8); g.strokeStyle=g.fillStyle=p.c; g.lineCap="round"; g.lineWidth=p.r*1.25; g.beginPath(); g.moveTo(p.h[0],p.h[1]); for(var i=2;i<p.h.length;i+=2) g.lineTo(p.h[i],p.h[i+1]); g.stroke(); g.beginPath(); g.arc(p.x,p.y,p.r*1.15,0,6.3); g.fill(); }}; },
  lentera:function(){ if(!calm) for(var i=0;i<9;i++){ var s=rnd(16,58), e=el("img","hb-lan"); e.src="/art/o-langit.webp"; e.alt=""; e.width=214; e.height=280; e.style.cssText="width:"+s.toFixed(0)+"px;height:auto;left:"+rnd(2,96).toFixed(1)+"%;--dx:"+rnd(-60,60).toFixed(0)+"px;opacity:"+(.5+s/116).toFixed(2)+";animation-duration:"+rnd(26,46).toFixed(0)+"s;animation-delay:-"+rnd(0,44).toFixed(0)+"s"; paint.querySelector(".hb-w").appendChild(e); } return null; }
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
  cv=el("canvas","hb-air",document.body); cv.setAttribute("aria-hidden","true"); g=cv.getContext("2d"); size(); step=FX[day.fx]();
  if(!step){ cv.remove(); cv=null; }
}

/* ---------- snow that settles ----------
   Christmas only. The headline is drawn once into a hidden canvas, every edge with air
   above it is found, and snow is laid along those edges, a little deeper each second. */
var caps=null;
if(id==="natal"){
  var TILE="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='900' height='46' viewBox='0 0 900 46'%3E%3Cpath fill='%23000' fill-opacity='.16' d='M0 0V21C30 21 34 37 74 36S118 20 152 22s36 21 78 21 50-22 88-23 38 14 72 14 40-13 76-12 34 21 78 20 46-22 84-22 34 15 70 14 38-15 74-13 36 17 70 16 34-17 58-16V0Z'/%3E%3Cpath fill='%23fff' d='M0 0V17C30 17 34 33 74 32S118 16 152 18s36 21 78 21 50-22 88-23 38 14 72 14 40-13 76-12 34 21 78 20 46-22 84-22 34 15 70 14 38-15 74-13 36 17 70 16 34-17 58-16V0Z'/%3E%3Cpath fill='none' stroke='%23C6D4E0' stroke-width='2.4' d='M0 16C30 16 34 32 74 31S118 15 152 17s36 21 78 21 50-22 88-23 38 14 72 14 40-13 76-12 34 21 78 20 46-22 84-22 34 15 70 14 38-15 74-13 36 17 70 16 34-17 58-16'/%3E%3C/svg%3E\")";
  css.textContent+='.agen::before,.kontak::before,footer::before,.peta::before{content:"";position:absolute;z-index:2;left:0;right:0;top:-1px;height:46px;background:'+TILE+' 0 0/900px 46px repeat-x;pointer-events:none}footer{position:relative}'+
    '.kontak::before{background-position:-340px 0}footer::before{background-position:-610px 0}'+
    '.hb-gerak .agen::before,.hb-gerak .kontak::before,.hb-gerak footer::before,.hb-gerak .peta::before{animation:tumpuk 18s cubic-bezier(.2,.6,.3,1) both}@keyframes tumpuk{from{transform:translateY(-34px);clip-path:inset(34px 0 0)}to{transform:none;clip-path:inset(0)}}'+
    '.hb-s{opacity:1}.hb-gerak .hb-s{animation:putih 9s ease-out both}@keyframes putih{from{opacity:0}}'+
    '.floor{background:linear-gradient(#F3F7FA,#DDE6ED)}:root[data-theme="dark"] .floor{background:linear-gradient(#59646E,#3C454D)}@media(prefers-color-scheme:dark){:root:not([data-theme="light"]) .floor{background:linear-gradient(#59646E,#3C454D)}}'+
    '.floor::before{content:"";position:absolute;left:0;right:0;top:-15px;height:17px;z-index:-1;background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'640\' height=\'17\'%3E%3Cpath fill=\'%23F3F7FA\' d=\'M0 17V9C40 9 60 2 110 3s60 8 110 7S300 1 350 2s60 9 110 8 60-8 100-7 50 6 80 6V17Z\'/%3E%3C/svg%3E") 0 0/640px 17px repeat-x}:root[data-theme="dark"] .floor::before{filter:brightness(.40)}';
  var goods=wall.querySelector(".goods");
  if(goods){ var pc=el("picture","",goods); pc.innerHTML='<source type="image/avif" srcset="/art/barang-salju.avif"><img class="hb-s" src="/art/barang-salju.webp" alt="" width="1180" height="1060">'; }
  var cc=el("canvas","hb-caps"), run2=[], grow=calm?1:0, tick=0; cc.setAttribute("aria-hidden","true"); wall.insertBefore(cc, wall.querySelector(".rol"));
  caps=function(wipe){
    if(wipe){ run2=[]; layCaps(); return; }
    var h1=paint.querySelector(".hl"), wr=wall.getBoundingClientRect(), w=Math.ceil(wr.width), h=Math.ceil(wr.height), m=el("canvas"), k=m.getContext("2d",{willReadFrequently:true}), x, y, i;
    if(!h1 || !w || !h) return; m.width=w; m.height=h; k.fillStyle="#000"; k.textBaseline="alphabetic"; run2=[]; var fs=[];
    [].forEach.call(h1.children, function(sp){
      var cs=getComputedStyle(sp), n=sp.firstChild, z=parseFloat(cs.fontSize), s=n?n.data:"", r=document.createRange(), c, b, mt, up=cs.textTransform==="uppercase"; if(!n) return;
      k.font=cs.fontWeight+" "+z+"px "+cs.fontFamily; try{ k.fontStretch=parseFloat(cs.fontStretch)<80?"extra-condensed":parseFloat(cs.fontStretch)>115?"expanded":"normal"; }catch(e){}
      mt=k.measureText("H"); var asc=mt.fontBoundingBoxAscent/(mt.fontBoundingBoxAscent+mt.fontBoundingBoxDescent)||.807;
      for(i=0;i<s.length;i++){ if(s[i]===" ") continue; r.setStart(n,i); r.setEnd(n,i+1); b=r.getBoundingClientRect(); c=up?s[i].toUpperCase():s[i];
        k.save(); k.translate(b.left-wr.left, b.top-wr.top+b.height*asc); mt=k.measureText(c).width; if(mt && Math.abs(mt/b.width-1)>.05) k.scale(b.width/mt,1); k.fillText(c,0,0); k.restore(); }
      b=sp.getBoundingClientRect(); fs.push([b.top-wr.top,b.bottom-wr.top,z]);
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
      T=Math.max(4.5,Math.min(15,z*.062)); var f1=rnd(.07,.13), f2=rnd(0,6);
      for(i=0;i<n;i++){ e=Math.min(i,n-1-i)+.6; sl=Math.abs((o.p[Math.min(n-1,i+4)]-o.p[Math.max(0,i-4)])/8); t.push(T*Math.min(1,Math.sqrt(e/(T*1.25)))*Math.max(0,1-sl*.85)*(.84+.16*Math.sin(i*f1+f2))); }
      return {x:o.x,p:o.p,t:t};
    });
    layCaps();
  };
  var layCaps=function(){
    var d=Math.min(2,devicePixelRatio||1), w=wall.clientWidth, h=wall.clientHeight, k=cc.getContext("2d"), q=grow; cc.width=w*d; cc.height=h*d; k.scale(d,d);
    run2.forEach(function(o){ var n=o.p.length, i;
      k.beginPath(); k.moveTo(o.x-1.5,o.p[0]+1.5); for(i=0;i<n;i++) k.lineTo(o.x+i,o.p[i]-o.t[i]*q); k.lineTo(o.x+n+.5,o.p[n-1]+1.5); for(i=n-1;i>=0;i-=3) k.lineTo(o.x+i,o.p[i]+1.6+o.t[i]*q*.16); k.closePath();
      k.shadowColor="rgba(10,26,38,.42)"; k.shadowBlur=3*d; k.shadowOffsetY=1.6*d; k.fillStyle="#fff"; k.fill(); k.shadowColor="transparent";
      k.beginPath(); for(i=0;i<n;i+=2) k.lineTo(o.x+i,o.p[i]+.8+o.t[i]*q*.12); k.strokeStyle="rgba(168,190,208,"+(.9*q).toFixed(2)+")"; k.lineWidth=1.3; k.stroke();
    });
  };
  var build=function(){ if(grow>=1 || diam) return; grow=Math.min(1,grow+.012); layCaps(); setTimeout(build,260); };
  if(!calm) setTimeout(build,1500);
}

/* ---------- the stop button, and staying out of the way ---------- */
var moves=!calm && id!=="nyepi" && (day.fx || day.o.length);
if(moves){
  try{ diam=localStorage.getItem(KEY)===R.getAttribute("data-day"); }catch(e){}
  stop=el("button","hb-stop"); stop.type="button"; (floor.querySelector(".tinhint")||floor).appendChild(stop);
  var set=function(){ stop.setAttribute("aria-pressed",diam); R.classList.toggle("hb-gerak",!diam); if(cv) cv.style.display=diam?"none":""; stop.textContent=(diam?GO:STOP)[Math.max(0,L.indexOf(lang))]; run(); if(diam && caps){ grow=1; layCaps(); } };
  stop.addEventListener("click", function(){ diam=!diam; try{ if(diam) localStorage.setItem(KEY,R.getAttribute("data-day")); else localStorage.removeItem(KEY); }catch(e){} set(); });
  document.addEventListener("visibilitychange", function(){ if(document.hidden){ cancelAnimationFrame(raf); raf=0; } else run(); });
  if(window.IntersectionObserver) new IntersectionObserver(function(e){ hero=e[0].isIntersecting; }).observe(wall);
}
var rz; addEventListener("resize", function(){ clearTimeout(rz); rz=setTimeout(function(){ if(cv) size(); settle(); },120); });
window.giHari=say;
var l0={"zh-Hans":"zh","zh-Hant":"tw"}[R.lang]||R.lang||"id";
say(l0); if(moves) set();
if(document.fonts && document.fonts.ready) document.fonts.ready.then(settle);
})();
