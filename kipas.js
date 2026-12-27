/* kipas.js — the fan deck on the first screen of gampang-ingat.com.

   A small WebGL 2 renderer of its own, no library and nothing to download: every blade is
   the same thin card, every colour on it is a real row of the catalogue with its name printed
   under it, and the light knows a metallic from a candy from a hammertone. Loaded after the
   page; where it cannot run the page shows a still picture of the same fan instead.
   Frames are drawn only while something moves.

   giKipas(o): o.cv the canvas (covers the stage), o.box the element whose bottom centre is the
   rivet and whose height is the length of a blade, o.stage the stage, o.bilah the blades
   [[colour, …], …] with colour = {n: name, h: "#RRGGBB", f: finish 0-4}. Calls back
   o.sorot(colour|null, x, y) under a mouse and o.pilih(colour) on a tap. */
(function(){
"use strict";
var PI=Math.PI, sin=Math.sin, cos=Math.cos, abs=Math.abs, min=Math.min, max=Math.max, exp=Math.exp;
function cl(x,a,b){ return x<a?a:x>b?b:x; }

/* ---------- one blade ---------- all lengths in blade lengths, the rivet at 0,0 */
var L=1, EKOR=.066, TEBAL=.0026, DZ=.0024, R0=.262, ATAS=.991, SETRIP=.17, SUDUT=.017;

var VS=`#version 300 es
precision highp float; precision highp sampler2D;
layout(location=0) in vec3 p; layout(location=1) in vec3 n;
uniform sampler2D uB; uniform vec4 uP; uniform vec2 uW; uniform mat3 uM; uniform float uD, uH;
flat out int vI; out vec3 vN, vQ; out vec2 vL, vF; out float vS;
void main(){
  vI=gl_InstanceID; vec4 b=texelFetch(uB,ivec2(vI,0),0);
  float x=p.x*uH, y=p.y+b.y, c=cos(b.x), s=sin(b.x), z=float(vI)*${DZ}+p.z*${TEBAL}+b.z*y*y;
  vec3 q=vec3(x*c+y*s,-x*s+y*c,z), m=normalize(vec3(n.xy,n.z)-vec3(0.,2.*b.z*y,0.)*n.z);
  m=vec3(m.x*c+m.y*s,-m.x*s+m.y*c,m.z);
  vL=vec2(p.x*uH,p.y); vF=q.xy; vS=n.z; vN=uM*m; q=uM*q; vQ=q;
  float w=(uD-q.z)/uD;
  gl_Position=vec4((uP.x*2./uW.x-1.)*w+q.x*uP.z*2./uW.x,(1.-uP.y*2./uW.y)*w+q.y*uP.z*2./uW.y,-q.z*.32*w,w);
}`;
var FS=`#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray;
flat in int vI; in vec3 vN, vQ; in vec2 vL, vF; in float vS; out vec4 o;
uniform sampler2D uB, uK; uniform sampler2DArray uT; uniform float uD, uH, uGelap; uniform vec2 uG; uniform int uN, uM1; uniform vec2 uSc;
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float kotak(vec2 p, vec2 b, float r){ p=abs(p)-b+r; return length(max(p,0.))+min(max(p.x,p.y),0.)-r; }
/* the studio: one long softbox high on the left, a weaker one opposite, seen in the lacquer. uG: where it stands,
   and how wide and strong it is: sweeping over the whole deck it stays slim, or it bleaches the paint */
float studio(vec3 r){ vec2 q=r.xy/max(r.z,.15); float a=q.x*.83+q.y*.56, b=q.x*-.56+q.y*.83;
  float s=smoothstep(.17,.05,abs(a-uG.x)/uG.y)*smoothstep(1.3,.5,abs(b-.1)); s+=.34*smoothstep(.09,.02,abs(a-uG.x-.36)/uG.y)*smoothstep(1.,.3,abs(b)); return s*uG.y; }
void main(){
  vec3 N=normalize(vN), V=normalize(vec3(0.,0.,uD)-vQ), Ld=normalize(vec3(-.42,.62,1.)); vec4 B=texelFetch(uB,ivec2(vI,0),0);
  float r=vL.y, k=0.; vec3 a=vec3(.905,.900,.880); bool sampul=vI==uN-1; int f=9; float tepi=1.;
  if(vS>.5){
    float v=(r-${R0})/${(L-R0).toFixed(4)};
    if(v>0.) a=texture(uT,vec3(vL.x/uH*.5+.5,1.-v,float(vI))).rgb;
    else if(sampul) a=vec3(.0080,.0365,.1560);
    float q=(${ATAS}-r)/uSc.x, i=floor(q);
    if(!sampul && q>=0. && int(i)<uM1 && fract(q)<1.-uSc.y && abs(vL.x)<uH-.0035) f=int(texelFetch(uK,ivec2(int(i),vI),0).r*255.+.5);
  } else { a=sampul?vec3(.02,.05,.17):vec3(.80,.79,.765); }
  /* each card lies a hair differently from the next: that is what breaks up the reflection */
  vec2 palu=vec2(0.); float e=(h1(vec2(float(vI),3.7))-.5)*.075; N=normalize(N+vec3(e,B.w,0.)+vec3(vL.x*1.15,0.,0.));
  if(f==3){ vec2 c=vL*88., g=floor(c), dq=vec2(0.); float sw=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 j=vec2(float(x),float(y)), t=j+vec2(h1(g+j),h1(g+j+7.3))*.7+.15-fract(c); float w=exp(-dot(t,t)*7.); dq+=t*w; sw+=w; } palu=dq/sw; N=normalize(N+vec3(palu*.30,0.)); }
  float nl=max(dot(N,Ld)/length(Ld),0.), nv=max(dot(N,V),0.); vec3 R=reflect(-V,N); float S=studio(R);
  float F=.042+.958*pow(1.-nv,5.), kilap=f==9?.10:f==4?.12:f==2?1.35:f==3?1.1:f==1?.9:1.; if(sampul) kilap=.55;
  /* the shadow of the cards above on this one */
  float g=1.; if(vS>.5) for(int j=1;j<4;j++){ int m=vI+j; if(m>=uN) break; vec4 b=texelFetch(uB,ivec2(m,0),0); float h=float(j), c=cos(b.x), s=sin(b.x);
    vec2 p=vF+vec2(.0036,-.0030)*h, q=vec2(p.x*c-p.y*s,p.x*s+p.y*c-b.y); float d=kotak(q-vec2(0.,${((L-EKOR)/2).toFixed(4)}),vec2(uH,${((L+EKOR)/2).toFixed(4)}),${SUDUT});
    g=min(g,mix(1.,mix(.50+.10*h,1.,smoothstep(-.002,.0125+.009*h,d)),1.-.16*h)); }
  vec3 c=a;
  if(f==1){ float w=.5+.5*S, fl=h1(floor(vL*760.)+float(vI)), ph=fract(fl*17.+uG.x*1.6+dot(vQ.xy,vec2(.9,.6))); c=a*(.80+.55*pow(w,1.4)); c+=(a*.7+.12)*smoothstep(.93,1.,fl)*smoothstep(.55,1.,ph)*1.1; }
  else if(f==3) c=a*(.92+.9*dot(palu,vec2(-.55,.75)));
  else if(f==2){ c=pow(a,vec3(1.16))*(.86+.4*S); }
  c*=(.80+.24*nl)*g;
  c+=vec3(1.,.985,.96)*S*F*kilap*9.*mix(.55,1.,g);
  if(vS<.5) c=a*(.62+.5*max(dot(normalize(vN),Ld)/length(Ld),0.));
  c*=uGelap;
  c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));
  o=vec4(c,1.);
}`;
/* what it throws on the backdrop */
var VG=`#version 300 es
precision highp float; out vec2 v; uniform vec4 uP; uniform vec2 uW;
void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; gl_Position=vec4(q,.999,1.); v=vec2((q.x*.5+.5)*uW.x-uP.x,uP.y-(.5-q.y*.5)*uW.y)/uP.z; }`;
var FG=`#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform vec4 uA; uniform vec3 uC;
void main(){ vec2 p=(v+vec2(-.020,.045))*vec2(1.,1.10); float r=length(p), t=atan(p.x,p.y), h=uA.z, d=max(max(uA.x-t,t-uA.y)*r-h,r-1.);
  d=min(d,length(p)-.085); float a=.30*(1.-smoothstep(-.035,.060,d)); a+=.13*(1.-smoothstep(-.05,.26,d)); o=vec4(uC*a,a)*uA.w; }`;
/* the rivet */
var VR=`#version 300 es
precision highp float; layout(location=0) in vec3 p; layout(location=1) in vec3 n; uniform vec4 uP; uniform vec2 uW; uniform mat3 uM; uniform float uD, uZ; out vec3 vN, vQ;
void main(){ vec3 q=uM*vec3(p.xy,p.z+uZ); vQ=q; vN=uM*n; float w=(uD-q.z)/uD; gl_Position=vec4((uP.x*2./uW.x-1.)*w+q.x*uP.z*2./uW.x,(1.-uP.y*2./uW.y)*w+q.y*uP.z*2./uW.y,-q.z*.32*w,w); }`;
var FR=`#version 300 es
precision highp float; in vec3 vN, vQ; out vec4 o; uniform float uD, uGelap;
void main(){ vec3 N=normalize(vN), V=normalize(vec3(0.,0.,uD)-vQ), R=reflect(-V,N); float t=R.y*.75-R.x*.5;
  vec3 g=vec3(.72,.43,.12); float l=mix(.16,1.05,smoothstep(-.75,.75,t)); l+=1.5*smoothstep(.55,.80,t)*smoothstep(1.05,.85,t); l*=mix(.5,1.,smoothstep(-.1,.12,abs(t+.12)));
  vec3 c=g*l+.05; c*=uGelap; c=1.055*pow(c,vec3(1./2.4))-.055; o=vec4(c,1.); }`;

function kartu(){                                  /* the card: a face in strips, and its edge all round */
  var y=[], i, P=[], I=[], b=-EKOR, rb=EKOR*.98, n;
  function hw(t){ var d; if(t>L-SUDUT){ d=t-(L-SUDUT); return [1,SUDUT-Math.sqrt(max(0,SUDUT*SUDUT-d*d))]; } return [1,0]; }
  for(i=0;i<=9;i++) y.push(b+rb*(1-cos(i/9*PI/2)));
  for(i=1;i<=22;i++) y.push(mix(b+rb,L-SUDUT,i/22));
  for(i=1;i<=7;i++) y.push(L-SUDUT+SUDUT*sin(i/7*PI/2));
  return {y:y,hw:hw,b:b,rb:rb};
}
function mix(a,b,t){ return a+(b-a)*t; }
function jala(H){
  var K=kartu(), P=[], I=[], y=K.y, m=y.length, i, w=[], s;
  y.forEach(function(t){ var a=H; if(t>L-SUDUT){ var d=t-(L-SUDUT); a=H-SUDUT+Math.sqrt(max(0,SUDUT*SUDUT-d*d)); } else if(t<K.b+K.rb){ var u=(K.b+K.rb-t)/K.rb; a=H*Math.sqrt(max(0,1-u*u)); } w.push(a/H); });
  function v(x,t,z,nx,ny,nz){ P.push(x,t,z,nx,ny,nz); return P.length/6-1; }
  for(i=0;i<m;i++){ v(-w[i],y[i],1,0,0,1); v(w[i],y[i],1,0,0,1); }
  for(i=0;i<m-1;i++){ s=i*2; I.push(s,s+1,s+2,s+1,s+3,s+2); }
  [-1,1].forEach(function(S){ var o=[];
    for(i=0;i<m;i++){ var a=max(0,i-1), c=min(m-1,i+1), dx=(w[c]-w[a])*H, dy=y[c]-y[a], l=Math.hypot(dx,dy)||1, nx=S*dy/l, ny=-dx/l; if(i===m-1){ nx=0; ny=1; } o.push([v(S*w[i],y[i],1,nx,ny,0),v(S*w[i],y[i],0,nx,ny,0)]); }
    for(i=0;i<m-1;i++){ var A=o[i], B=o[i+1]; if(S<0) I.push(A[0],B[0],A[1],B[0],B[1],A[1]); else I.push(A[0],A[1],B[0],B[0],A[1],B[1]); } });
  s=m-1; var a=v(-w[s],y[s],1,0,1,0), b=v(w[s],y[s],1,0,1,0), c=v(-w[s],y[s],0,0,1,0), d=v(w[s],y[s],0,0,1,0); I.push(a,b,c,b,d,c);
  return {p:new Float32Array(P),i:new Uint16Array(I)};
}
function paku(){                                   /* a domed rivet with a rim */
  var Q=[[.036,0],[.036,.004],[.033,.0075],[.0285,.0075],[.0275,.0065],[.0265,.0085],[.021,.0135],[.012,.0168],[0,.0178]], P=[], I=[], n=44, i, j, m=Q.length;
  for(j=0;j<m;j++){ var a=Q[max(0,j-1)], b=Q[min(m-1,j+1)], dr=b[0]-a[0], dz=b[1]-a[1], l=Math.hypot(dr,dz)||1, nr=dz/l, nz=-dr/l; if(j===m-1){ nr=0; nz=1; }
    for(i=0;i<=n;i++){ var t=i/n*2*PI; P.push(cos(t)*Q[j][0],sin(t)*Q[j][0],Q[j][1],cos(t)*nr,sin(t)*nr,nz); } }
  for(j=0;j<m-1;j++) for(i=0;i<n;i++){ var s=j*(n+1)+i; I.push(s,s+1,s+n+1,s+1,s+n+2,s+n+1); }
  return {p:new Float32Array(P),i:new Uint16Array(I)};
}

function giKipas(o){
  var cv=o.cv, gl=null, B=o.bilah, n=B.length+1, m=B[0].length, W=0,H=0,D=1, px=0,py=0,U=1, hidup=true;
  try{ gl=cv.getContext("webgl2",{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:"low-power",failIfMajorPerformanceCaveat:!o.paksa}); }catch(e){}
  if(!gl) return null;
  var LB=o.lebar||.076, PITCH=(ATAS-R0)/m, STR=o.setrip||SETRIP;
  function prog(a,b){ var p=gl.createProgram(); [[gl.VERTEX_SHADER,a],[gl.FRAGMENT_SHADER,b]].forEach(function(x){ var s=gl.createShader(x[0]); gl.shaderSource(s,x[1]); gl.compileShader(s); if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p,s); });
    gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); var u={}, k=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS), i, z; for(i=0;i<k;i++){ z=gl.getActiveUniform(p,i).name; u[z]=gl.getUniformLocation(p,z); } return {p:p,u:u}; }
  var P1, P2, P3;
  try{ P1=prog(VS,FS); P2=prog(VG,FG); P3=prog(VR,FR); }catch(e){ if(window.console) console.warn("kipas:",e.message); return null; }
  function mesh(g){ var a=gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,g.p,gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,g.i,gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12); gl.bindVertexArray(null); return {a:a,n:g.i.length}; }
  var MB=mesh(jala(LB)), MR=mesh(paku()), kosong=gl.createVertexArray();

  /* ---------- the print ---------- one layer of a texture per blade, drawn once the typeface is there */
  var TB=gl.createTexture(), TK=gl.createTexture(), TA=gl.createTexture(), th, tw;
  (function(){ var a=new Uint8Array(m*n), i, k; for(i=0;i<n;i++) for(k=0;k<m;k++) a[i*m+k]=B[i]&&B[i][k]?B[i][k].f:9;
    gl.bindTexture(gl.TEXTURE_2D,TK); gl.pixelStorei(gl.UNPACK_ALIGNMENT,1); gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,m,n,0,gl.RED,gl.UNSIGNED_BYTE,a); [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(function(x){ gl.texParameteri(gl.TEXTURE_2D,x,gl.NEAREST); }); })();
  function cetak(){
    var c=document.createElement("canvas"), g=c.getContext("2d",{willReadFrequently:true}), i, k, px1=min(2,window.devicePixelRatio||1)*U;
    th=px1>760?1400:px1>420?1024:720; tw=Math.round(th*LB*2/(L-R0)); c.width=tw; c.height=th;
    gl.bindTexture(gl.TEXTURE_2D_ARRAY,TA); gl.texStorage3D(gl.TEXTURE_2D_ARRAY,Math.floor(Math.log2(max(tw,th)))+1,gl.SRGB8_ALPHA8,tw,th,n);
    var y1=function(r){ return (1-(r-R0)/(L-R0))*th; }, p=PITCH/(L-R0)*th, s=p*STR, mg=Math.round(.0035/(LB*2)*tw)+1;
    for(i=0;i<n;i++){
      g.fillStyle="#F5F4F0"; g.fillRect(0,0,tw,th);
      if(i===n-1){ g.fillStyle="#16356E"; g.fillRect(0,0,tw,th); g.fillStyle="#D6A33F"; g.fillRect(0,th*.875,tw,th*.010); sampul(g); }
      else for(k=0;k<m;k++){ var w=B[i][k], y=y1(ATAS)+k*p; if(!w) continue;
        g.fillStyle=w.h; g.fillRect(mg,y,tw-mg*2,p-s);
        g.fillStyle="#23272B"; g.textBaseline="middle"; g.font="700 extra-condensed "+(s*.70).toFixed(1)+"px 'Archivo GI',Arial Narrow,sans-serif"; g.fillText(w.n,mg+tw*.02,y+p-s*.47,tw*.92); }
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,tw,th,1,gl.RGBA,gl.UNSIGNED_BYTE,c);
    }
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    var x=gl.getExtension("EXT_texture_filter_anisotropic"); if(x) gl.texParameterf(gl.TEXTURE_2D_ARRAY,x.TEXTURE_MAX_ANISOTROPY_EXT,min(8,gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  }
  /* the cover: the shop's own mark, reading along the blade */
  function sampul(g){ g.save(); g.translate(tw/2,th*.46); g.rotate(-PI/2); var s=tw/150; g.scale(s,s); g.lineWidth=14; g.strokeStyle=g.fillStyle="#FFFFFF"; g.translate(-250,-50);
    g.stroke(new Path2D("M 71.796 18.872 A 38 38 0 1 0 88 50")); g.fillRect(58,43,37,14); g.fillRect(105,8,14,84); g.fillStyle="#D6A33F"; g.fill(new Path2D("M 43.2 23.6 C 54.276 38 57.4 44.796 57.4 53.6 A 14.2 14.2 0 0 1 29 53.6 C 29 44.796 32.124 38 43.2 23.6 Z"));
    g.fillStyle="#FFFFFF"; g.textBaseline="middle"; g.font="800 extra-condensed 74px 'Archivo GI',Arial Narrow,sans-serif"; g.fillText("GAMPANG INGAT",150,54); g.restore(); }

  /* ---------- where every blade is ---------- */
  var A0=-.9, A1=.9, sb=[], i, dat=new Float32Array(n*4), KUR=[];
  for(i=0;i<n;i++){ sb.push({s:0,l:0,lt:0}); KUR.push(((i*7919)%13/13-.5)*.018); }
  var buka=o.diam?1:0, tBuka=0, lipat=0, lipatT=0, yaw=0, yawT=0, pit=0, pitT=0, pil=-1, kunci=-1, chip=-1, jalan=0, lalu=0, om=-9, terlihat=true, sampai=!!o.diam;
  function lebarSebar(){ return buka*(1-.62*lipat); }
  function dasar(i){ var a=mix(A0,A1,i/(n-1)), mid=mix(A0,A1,.5)-lipat*.10; return mid+(a-mix(A0,A1,.5))*lebarSebar(); }
  /* a blade that is asked for slides out, and those lying on it make room */
  function sudut(i){ return dasar(i)+sb[i].s; }
  function matriks(){ var a=-.30+pit, b=yaw, ca=cos(a), sa=sin(a), cb=cos(b), sn=sin(b); return [cb,sa*sn,-ca*sn, 0,ca,sa, sn,-sa*cb,ca*cb]; }   /* column by column: tilt, then turn */
  var DK=3.1;
  function gambar(){
    var M=matriks(), i, G=.02+yaw*1.9+pit*.8+lipat*.5+(om>-9?om:0);
    for(i=0;i<n;i++){ dat[i*4]=sudut(i); dat[i*4+1]=sb[i].l; dat[i*4+2]=.052; dat[i*4+3]=KUR[i]; }
    gl.viewport(0,0,cv.width,cv.height); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
    gl.useProgram(P2.p); gl.bindVertexArray(kosong); gl.uniform4f(P2.u.uP,px,py,U,0); gl.uniform2f(P2.u.uW,W,H); gl.uniform4f(P2.u.uA,sudut(0),sudut(n-1),LB*.8,(o.bayang===undefined?1:o.bayang)*min(1,buka*3)); gl.uniform3f(P2.u.uC,.035,.055,.105); gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.useProgram(P1.p); gl.bindVertexArray(MB.a); var u=P1.u;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,TB); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,n,1,0,gl.RGBA,gl.FLOAT,dat); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,TK); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D_ARRAY,TA);
    gl.uniform1i(u.uB,0); gl.uniform1i(u.uK,1); gl.uniform1i(u.uT,2); gl.uniform4f(u.uP,px,py,U,0); gl.uniform2f(u.uW,W,H); gl.uniformMatrix3fv(u.uM,false,M); gl.uniform1f(u.uD,DK); gl.uniform1f(u.uH,LB); gl.uniform2f(u.uG,G,om>-9?.48:1); gl.uniform1f(u.uGelap,o.gelap||1); gl.uniform1i(u.uN,n); gl.uniform1i(u.uM1,m); gl.uniform2f(u.uSc,PITCH,STR);
    gl.drawElementsInstanced(gl.TRIANGLES,MB.n,gl.UNSIGNED_SHORT,0,n);
    gl.useProgram(P3.p); gl.bindVertexArray(MR.a); u=P3.u; gl.uniform4f(u.uP,px,py,U,0); gl.uniform2f(u.uW,W,H); gl.uniformMatrix3fv(u.uM,false,M); gl.uniform1f(u.uD,DK); gl.uniform1f(u.uZ,(n-1)*DZ+TEBAL); gl.uniform1f(u.uGelap,o.gelap||1); gl.drawElements(gl.TRIANGLES,MR.n,gl.UNSIGNED_SHORT,0);
    gl.bindVertexArray(null);
  }
  /* ---------- time ---------- */
  function dekat(a,b,t,d){ return a+(b-a)*(1-exp(-d/t)); }
  function gelombang(t){ return t; }
  function langkah(ms){
    jalan=0; if(!hidup) return; var d=min(.05,(ms-(lalu||ms))/1000), sibuk=false, i; lalu=ms;
    if(buka<1 || tBuka){ if(!tBuka) tBuka=ms; var t=cl((ms-tBuka)/1500,0,1), e=1-Math.pow(1-t,3.6); buka=max(.012,e*(1+.05*sin(PI*min(1,t*1.12)))); if(t>=1){ buka=1; tBuka=0; } else sibuk=true; if(t>.62 && !sampai){ sampai=true; if(o.sampai) o.sampai(); } }
    yaw=dekat(yaw,yawT,.16,d); pit=dekat(pit,pitT,.16,d); lipat=dekat(lipat,lipatT,.09,d);
    if(abs(yaw-yawT)+abs(pit-pitT)+abs(lipat-lipatT)>.0006) sibuk=true;
    if(om>-9){ om+=d*1.05; if(om>1.5) om=-9; else sibuk=true; }
    var p=kunci>=0?kunci:pil;
    for(i=0;i<n;i++){ var b=sb[i], T=i===p&&i<n-1?(kunci>=0?.105:.058):0, S=p>=0&&p<n-1&&i>p?.100*exp(-(i-p-1)/3.2):p>=0&&i<p?-.018*exp(-(p-i-1)/2):0, r=riak(i,ms); if(i===n-1) r=0;   /* the cover stays on its rivet */
      if(r>.001) sibuk=true; b.l=dekat(b.l,T+r*.045,.085,d); b.s=dekat(b.s,S*lebarSebar(),.085,d); if(abs(b.l-T)+abs(b.s-S*lebarSebar())>.0004) sibuk=true; }
    gambar(); if(sibuk) minta();
  }
  /* a ripple through the whole deck, to say that it can be touched */
  var tR=0; function riak(i,ms){ if(!tR) return 0; var x=(ms-tR)/1000*1.35-i/n; if(x>.42 && i===n-1) tR=0; return x>0&&x<.40?Math.pow(sin(x/.40*PI),2):0; }
  function minta(){ if(!jalan && hidup && terlihat && !document.hidden){ jalan=1; requestAnimationFrame(langkah); } }
  function bangun(){ if(!jalan) lalu=0; minta(); }

  /* ---------- which colour is under a point ---------- */
  function bidang(x,y,z){                          /* the point on the plane of the fan, z above it */
    var M=matriks(), s=[(x-px)/U,(py-y)/U,-DK], c=[M[6],M[7],M[8]], q=[c[0]*z,c[1]*z,c[2]*z-DK], t=(q[0]*c[0]+q[1]*c[1]+q[2]*c[2])/(s[0]*c[0]+s[1]*c[1]+s[2]*c[2]), p=[s[0]*t,s[1]*t,s[2]*t+DK];
    return [p[0]*M[0]+p[1]*M[1]+p[2]*M[2], p[0]*M[3]+p[1]*M[4]+p[2]*M[5]];
  }
  function dalam(i,x,y,a,l){ var p=bidang(x,y,i*DZ+.02), c=cos(a), s=sin(a), u=p[0]*c-p[1]*s, v=p[0]*s+p[1]*c-l; return abs(u)<=LB && v>-EKOR && v<=L ? v : -9; }
  function kena(x,y){
    var i, v, p=kunci>=0?kunci:pil;
    if(p>=0 && p<n-1 && (v=dalam(p,x,y,sudut(p),sb[p].l))>-9){ for(i=p+1;i<n;i++) if(dalam(i,x,y,sudut(i),sb[i].l)>-9) break; if(i===n) return hasil(p,v); }
    for(i=n-1;i>=0;i--) if((v=dalam(i,x,y,dasar(i),0))>-9) return hasil(i,v);
    return null;
  }
  function hasil(i,v){ var k=Math.floor((ATAS-v)/PITCH); return {i:i,k:k>=0&&k<m?k:-1,c:B[i]&&k>=0&&k<m?B[i][k]:null}; }

  /* ---------- the hand ---------- */
  function lain(e){ return e.target && e.target.closest && e.target.closest("a,button,input,label,search,[data-lepas]"); }
  function posisi(e){ var r=cv.getBoundingClientRect(); return [e.clientX-r.left,e.clientY-r.top]; }
  function gerak(e){
    if(e.pointerType && e.pointerType!=="mouse" || o.calm && !o.pilih) return; var q=posisi(e), h=sampai && !lain(e) ? kena(q[0],q[1]) : null;
    if(!o.calm){ yawT=cl((q[0]/W-.5)*.20,-.12,.12); pitT=cl((q[1]/H-.5)*.10,-.06,.06); }
    var b=h&&h.i<n-1?h.i:-1; pil=o.calm?-1:b; o.stage.classList.toggle("kena",!!(h&&h.c)); if(o.sorot) o.sorot(h&&h.c||null,q[0],q[1]); bangun();
  }
  function pergi(){ pil=-1; yawT=pitT=0; o.stage.classList.remove("kena"); if(o.sorot) o.sorot(null); bangun(); }
  function ketuk(e){ if(lain(e)) return; var q=posisi(e), h=kena(q[0],q[1]); if(!h||!h.c) return; if(!o.calm){ kunci=h.i; bangun(); } if(o.pilih) o.pilih(h.c); }
  o.stage.addEventListener("pointermove",gerak); o.stage.addEventListener("pointerleave",pergi); o.stage.addEventListener("click",ketuk);

  function ukur(){
    W=cv.clientWidth; H=cv.clientHeight; if(!W||!H) return; var a=cv.getBoundingClientRect(), b=o.box.getBoundingClientRect(), s=getComputedStyle(o.box); D=min(o.dpr||2,window.devicePixelRatio||1);
    var pw=Math.round(W*D), ph=Math.round(H*D); if(cv.width!==pw||cv.height!==ph){ cv.width=pw; cv.height=ph; }
    px=b.left-a.left+b.width/2; py=b.bottom-a.top; U=b.height; A0=(parseFloat(s.getPropertyValue("--a0"))||-60)*PI/180; A1=(parseFloat(s.getPropertyValue("--a1"))||60)*PI/180;
    if(th){ gambar(); bangun(); }
  }
  cv.addEventListener("webglcontextlost",function(e){ e.preventDefault(); hidup=false; if(o.gagal) o.gagal(); });
  if(window.IntersectionObserver) new IntersectionObserver(function(es){ terlihat=es[es.length-1].isIntersecting; if(terlihat) bangun(); }).observe(cv);
  document.addEventListener("visibilitychange",function(){ if(!document.hidden) bangun(); });
  ukur(); if(!U) U=600;
  var fnt=document.fonts&&document.fonts.load?document.fonts.load("700 extra-condensed 20px 'Archivo GI'","Aa"):null, mulai=function(){ if(th) return; cetak(); if(o.siap) o.siap(); if(o.diam){ gambar(); if(o.sampai) o.sampai(); } bangun(); };
  if(fnt) Promise.race([fnt,new Promise(function(r){ setTimeout(r,1200); })]).then(mulai,mulai); else mulai();
  return {
    ukur:ukur, kena:kena,
    lipat:function(v){ v=cl(v,0,1); if(o.calm||abs(v-lipatT)<.002) return; lipatT=v; if(v>.03){ pil=-1; if(o.sorot) o.sorot(null); } bangun(); },
    lepas:function(){ kunci=-1; bangun(); },
    riak:function(){ if(o.calm||tR||pil>=0||kunci>=0||lipat>.1) return; tR=performance.now(); om=-1.1; bangun(); },
    /* where a colour lies on the screen now, for whoever wants to point at it */
    titik:function(i,k){ var r=ATAS-(k+.4)*PITCH, a=sudut(i)-.03, M=matriks(), x=r*sin(a), y=r*cos(a), z=i*DZ+.052*r*r, X=M[0]*x+M[3]*y+M[6]*z, Y=M[1]*x+M[4]*y+M[7]*z, Z=M[2]*x+M[5]*y+M[8]*z, s=DK/(DK-Z); return [px+X*s*U,py-Y*s*U]; }
  };
}
window.giKipas=giKipas;
})();
