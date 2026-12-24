/* tiga.js — the object on the stage at gampang-ingat.com.

   A small renderer of its own, no library: the things our paint goes on (a truck with its cab
   and box as two paints, a pickup, a lathe, a wheel, a gate), each written as a formula
   (nothing is downloaded), standing in a painted studio. The paint on them is always the exact
   catalogue colour, and a metallic, a candy or a hammertone behaves like one when it turns.
   Loaded after the page; without WebGL 2 the page shows a still picture instead. The same file
   runs as a worker, where the shapes are worked out. Frames are drawn only when something moves. */
(function(){
"use strict";
/* ---------- shapes ---------- everything on the stage is a formula; nothing is downloaded.
   Soft bodies (the car, the helmet) are distance fields turned into a mesh here, hard parts
   are turned profiles and rods. Runs in a worker so the page never waits for it. */
var PI=Math.PI, sin=Math.sin, cos=Math.cos, abs=Math.abs, pow=Math.pow, min=Math.min, max=Math.max, sq=Math.sqrt, hy=Math.hypot;
function cl(x,a,b){ return x<a?a:x>b?b:x; }
function ss(a,b,x){ var t=cl((x-a)/(b-a),0,1); return t*t*(3-2*t); }
function mix(a,b,t){ return a+(b-a)*t; }
function pw(x,e){ return (x<0?-1:1)*pow(abs(x),e); }
function crs(a,b){ return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]; }
function nor(a){ var l=hy(a[0],a[1],a[2])||1; return [a[0]/l,a[1]/l,a[2]/l]; }
/* fields: cubic blends keep the curvature continuous, so a reflection never kinks */
function smin(a,b,k){ var h=max(k-abs(a-b),0)/k; return min(a,b)-h*h*h*k/6; }
function smax(a,b,k){ return -smin(-a,-b,k); }
function ell(x,y,z,a,b,c){ var k0=hy(x/a,y/b,z/c), k1=hy(x/a/a,y/b/b,z/c/c); return k1<1e-6 ? -min(a,b,c) : k0*(k0-1)/k1; }
function rbox(x,y,z,a,b,c,r){ x=abs(x)-a+r; y=abs(y)-b+r; z=abs(z)-c+r; return hy(max(x,0),max(y,0),max(z,0))+min(max(x,y,z),0)-r; }
/* a closed smooth outline (cubic B-spline of its corner points) as a field, measured round a centre */
function sil(P,cx,cy){
  var n=P.length, M=2048, R=new Float32Array(M+1), A=[], i, k, s=240;
  for(i=0;i<n;i++) for(k=0;k<s;k++){ var t=k/s, u=1-t, a=P[i], b=P[(i+1)%n], c=P[(i+2)%n], d=P[(i+3)%n], w0=u*u*u/6, w1=(3*t*t*t-6*t*t+4)/6, w2=(-3*t*t*t+3*t*t+3*t+1)/6, w3=t*t*t/6,
    x=w0*a[0]+w1*b[0]+w2*c[0]+w3*d[0]-cx, y=w0*a[1]+w1*b[1]+w2*c[1]+w3*d[1]-cy; A.push([Math.atan2(y,x),hy(x,y)]); }
  A.sort(function(p,q){ return p[0]-q[0]; });
  var L=A.length, j=0; for(i=0;i<=M;i++){ var th=-PI+i/M*2*PI; while(j<L-1 && A[j][0]<th) j++; var q=A[j], p=A[(j+L-1)%L], pa=p[0]>q[0]?p[0]-2*PI:p[0], f=(th-pa)/((q[0]-pa)||1); R[i]=mix(p[1],q[1],cl(f,0,1)); }
  for(k=0;k<3;k++){ var T=R.slice(); for(i=0;i<=M;i++) R[i]=(T[(i+M-3)%M]+2*T[(i+M-1)%M]+2*T[i]+2*T[(i+1)%M]+T[(i+3)%M])/8; }
  return function(x,y){ x-=cx; y-=cy; var r=hy(x,y), a=(Math.atan2(y,x)+PI)/(2*PI)*M, i0=min(M-1,a|0), g=a-i0, v=mix(R[i0],R[i0+1],g), dv=(R[min(M,i0+3)]-R[max(0,i0-2)])/((min(M,i0+3)-max(0,i0-2))/M*2*PI); return (r-v)/sq(1+dv*dv/(v*v)); };
}

/* mat: 0 paint, 1 steel, 2 rubber, 3 glass, 4 lamp, 5 red lamp, 6 lining, 8 visor, 9+ a colour of its own */
function Mesh(){ this.p=[]; this.q=[]; this.m=[]; this.i=[]; this.n=0; }
Mesh.prototype.grid=function(f,nu,nv,wu,wv,mat,ao){
  var A=wu?nu:nu+1, B=wv?nv:nv+1, o=this.n, a, b, p;
  for(a=0;a<A;a++) for(b=0;b<B;b++){ p=f(a/nu,b/nv); this.p.push(p[0],p[1],p[2]); this.q.push(mat||0, ao===undefined?1:(typeof ao==="function"?ao(p,a/nu,b/nv):ao), 9); this.m.push(0,0,0); }
  for(a=0;a<nu;a++) for(b=0;b<nv;b++){ var c=o+a*B+b, d=o+((a+1)%A)*B+b, e=o+a*B+(b+1)%B, g=o+((a+1)%A)*B+(b+1)%B; this.i.push(c,d,e,e,d,g); }
  this.n+=A*B; return this;
};
/* corners of a turned profile rounded to their own radius: [r,z,radius] */
function fil(P,seg){
  var o=[], i, k, n=P.length; seg=seg||4;
  for(i=0;i<n;i++){
    var x=P[i][0], y=P[i][1], r=P[i][2]||0;
    if(!r||!i||i===n-1){ o.push([x,y]); continue; }
    var ax=P[i-1][0]-x, ay=P[i-1][1]-y, bx=P[i+1][0]-x, by=P[i+1][1]-y, la=hy(ax,ay), lb=hy(bx,by); ax/=la; ay/=la; bx/=lb; by/=lb;
    var an=Math.acos(cl(ax*bx+ay*by,-1,1)); if(an>PI-.01){ o.push([x,y]); continue; }
    var d=min(r/Math.tan(an/2),la*.49,lb*.49), p1=[x+ax*d,y+ay*d], p2=[x+bx*d,y+by*d];
    for(k=0;k<=seg;k++){ var t=k/seg, m=1-t; o.push([m*m*p1[0]+2*m*t*x+t*t*p2[0], m*m*p1[1]+2*m*t*y+t*t*p2[1]]); }
  }
  return o;
}
Mesh.prototype.lathe=function(P,steps,mat,xf,ao,seg){
  var q=fil(P,seg), n=q.length-1;
  return this.grid(function(u,v){ var c=q[Math.round(v*n)], a=u*2*PI, p=[c[0]*cos(a),c[1],c[0]*sin(a)]; return xf?xf(p):p; }, steps, n, 1, 0, mat, ao);
};
/* a rod of any section along a path; e<1 squares it off */
Mesh.prototype.rod=function(P,r,ring,mat,e,closed,ao,flat){
  var n=P.length, F=[], i, last=null;
  for(i=0;i<n;i++){
    var a=P[closed?(i+n-1)%n:max(0,i-1)], b=P[closed?(i+1)%n:min(n-1,i+1)], t=nor([b[0]-a[0],b[1]-a[1],b[2]-a[2]]), s;
    if(last){ var d=last[0]*t[0]+last[1]*t[1]+last[2]*t[2]; s=nor([last[0]-d*t[0],last[1]-d*t[1],last[2]-d*t[2]]); } else s=nor(crs(abs(t[2])>.9?[1,0,0]:[0,0,1],t));
    last=s; F.push([s,crs(t,s)]);
  }
  return this.grid(function(u,v){ var k=Math.round(u*(closed?n:n-1))%n, f=F[k], a=v*2*PI, R=typeof r==="function"?r(u):r, c=pw(cos(a),e||1)*R, d=pw(sin(a),e||1)*R*(flat||1), p=P[k]; return [p[0]+f[0][0]*c+f[1][0]*d, p[1]+f[0][1]*c+f[1][1]*d, p[2]+f[0][2]*c+f[1][2]*d]; }, closed?n:n-1, ring, closed, 1, mat, ao);
};
Mesh.prototype.ball=function(c,r,mat,ao,n){ n=n||14; return this.lathe(Array.apply(0,Array(n+1)).map(function(_,i){ var a=-PI/2+i/n*PI; return [cos(a)*r,sin(a)*r]; }),n*2,mat,function(p){ return [p[0]+c[0],p[1]+c[1],p[2]+c[2]]; },ao); };
/* a smooth curve through points */
function cr(P,n,closed){ var o=[], m=P.length, s=closed?m:m-1, i, k, D=P[0].length; for(i=0;i<s;i++) for(k=0;k<n;k++){ var t=k/n, g=function(j){ return closed?P[(j+m)%m]:P[cl(j,0,m-1)]; }, a=g(i-1), b=g(i), c=g(i+1), d=g(i+2), v=[], q; for(q=0;q<D;q++) v.push(.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t)); o.push(v); } if(!closed) o.push(P[m-1].slice()); return o; }

/* a field, meshed. Only the half z>=0 is worked out, the other half is its mirror. Blocks far
   from the surface are skipped, the corners are pulled on to the surface, and the light that
   reaches each corner is read off the field itself. */
Mesh.prototype.field=function(f,B,h,mat,extra){ h*=HM;
  var nx=Math.ceil((B[1]-B[0])/h), ny=Math.ceil((B[3]-B[2])/h), nz=Math.ceil(B[4]/h), sx=nx+1, sy=ny+1, sz=nz+1, V=new Float32Array(sx*sy*sz).fill(1e3), S=8, i, j, k, a, b, c;
  for(i=0;i<sx;i+=S) for(j=0;j<sy;j+=S) for(k=0;k<sz;k+=S){
    var d=f(B[0]+(i+S/2)*h,B[2]+(j+S/2)*h,(k+S/2)*h), far=abs(d)>S*h*1.15;
    for(a=i;a<min(sx,i+S);a++) for(b=j;b<min(sy,j+S);b++) for(c=k;c<min(sz,k+S);c++) V[(a*sy+b)*sz+c]=far?d:f(B[0]+a*h,B[2]+b*h,c*h);
  }
  var id=new Int32Array(nx*ny*nz).fill(-1), P=[], self=this, E=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]], g=new Float32Array(8);
  for(i=0;i<nx;i++) for(j=0;j<ny;j++) for(k=0;k<nz;k++){
    var o=(i*sy+j)*sz+k, m=0; for(a=0;a<8;a++){ g[a]=V[o+(a&1?sy*sz:0)+(a&2?sz:0)+(a&4?1:0)]; if(g[a]<0) m|=1<<a; }
    if(!m||m===255) continue;
    var x=0,y=0,z=0,n=0; for(a=0;a<12;a++){ b=E[a][0]; c=E[a][1]; if((g[b]<0)!==(g[c]<0)){ var t=g[b]/(g[b]-g[c]); x+=(b&1)+t*((c&1)-(b&1)); y+=(b>>1&1)+t*((c>>1&1)-(b>>1&1)); z+=(b>>2&1)+t*((c>>2&1)-(b>>2&1)); n++; } }
    id[(i*ny+j)*nz+k]=P.length/3; P.push(B[0]+(i+x/n)*h,B[2]+(j+y/n)*h,(k+z/n)*h);
  }
  var N=P.length/3, G=[], Q=[], e=h*.35;
  for(i=0;i<N;i++){
    x=P[i*3]; y=P[i*3+1]; z=P[i*3+2]; var gx,gy,gz,l,v;
    for(a=0;a<3;a++){ gx=f(x+e,y,z)-f(x-e,y,z); gy=f(x,y+e,z)-f(x,y-e,z); gz=f(x,y,z+e)-f(x,y,z-e); l=hy(gx,gy,gz)||1; if(a<2){ v=cl(f(x,y,z)/(l/(2*e)),-h*.6,h*.6); x-=gx/l*v; y-=gy/l*v; z=max(0,z-gz/l*v); } }
    P[i*3]=x; P[i*3+1]=y; P[i*3+2]=z; gx/=l; gy/=l; gz/=l; G.push(gx,gy,gz);
    var oc=0, w=.5; for(a=1;a<6;a++){ var s=.035*a*a; oc+=max(0,s-f(x+gx*s,y+gy*s,abs(z+gz*s)))/s*w; w*=.72; }
    Q.push(cl(1-oc*.86,0,1));
  }
  var o0=this.n;
  [1,-1].forEach(function(sg){ for(i=0;i<N;i++){ self.p.push(P[i*3],P[i*3+1],P[i*3+2]*sg); self.m.push(G[i*3],G[i*3+1],G[i*3+2]*sg); self.q.push(typeof mat==="function"?mat(P[i*3],P[i*3+1],P[i*3+2],G[i*3],G[i*3+1],G[i*3+2]):mat||0,Q[i],extra?extra(P[i*3],P[i*3+1]):9); } });
  function quad(a,b,c,d,fl){ if(a<0||b<0||c<0||d<0) return; a+=o0;b+=o0;c+=o0;d+=o0; if(fl) self.i.push(a,b,c,a,c,d); else self.i.push(a,c,b,a,d,c); }
  function at(i,j,k){ if(i<0||j<0||i>=nx||j>=ny||k>=nz) return -1; if(k<0){ var q=id[(i*ny+j)*nz]; return q<0?-1:q+N; } return id[(i*ny+j)*nz+k]; }
  function both(a,b,c,d,fl){ quad(a,b,c,d,fl); var M=function(q){ return q<0?-1:q<N?q+N:q-N; }; quad(M(a),M(b),M(c),M(d),!fl); }
  for(i=0;i<sx;i++) for(j=0;j<sy;j++) for(k=0;k<sz;k++){
    o=(i*sy+j)*sz+k; var s0=V[o]<0;
    if(i<nx && k>0 && j>0){ if(s0!==(V[o+sy*sz]<0)) both(at(i,j,k),at(i,j-1,k),at(i,j-1,k-1),at(i,j,k-1),!s0); }
    else if(i<nx && k===0 && j>0 && s0!==(V[o+sy*sz]<0)) quad(at(i,j,0),at(i,j-1,0),at(i,j-1,-1),at(i,j,-1),!s0);
    if(j<ny && k>0 && i>0){ if(s0!==(V[o+sz]<0)) both(at(i,j,k),at(i,j,k-1),at(i-1,j,k-1),at(i-1,j,k),!s0); }
    else if(j<ny && k===0 && i>0 && s0!==(V[o+sz]<0)) quad(at(i,j,0),at(i,j,-1),at(i-1,j,-1),at(i-1,j,0),!s0);
    if(k<nz && i>0 && j>0 && s0!==(V[o+1]<0)) both(at(i,j,k),at(i-1,j,k),at(i-1,j-1,k),at(i,j-1,k),!s0);
  }
  this.n+=2*N; return this;
};
var OB={};
/* a box with rounded edges and few corners: c middle, h half sizes, r edge, t a turn */
Mesh.prototype.kotak=function(c,h,r,mat,ao,t){
  var K=2, nr=2*K+4, nu=4*(K+1);
  return this.grid(function(u,v){
    var i=Math.round(v*(nr-1)), j=Math.round(u*nu)%nu, q=j/(K+1)|0, k=j%(K+1), a=(q+k/K)*PI/2, sx=q===0||q===3?1:-1, sz=q<2?1:-1, e, y, f=1;
    if(!i||i===nr-1){ f=0; e=0; y=i?h[1]:-h[1]; } else if(i<=K+1){ e=(-1+(i-1)/K)*PI/2; y=-h[1]+r+r*sin(e); } else { e=(i-K-2)/K*PI/2; y=h[1]-r+r*sin(e); }
    var p=[f*(sx*(h[0]-r)+r*cos(a)*cos(e)), y, f*(sz*(h[2]-r)+r*sin(a)*cos(e))]; if(t) p=t(p); return [c[0]+p[0],c[1]+p[1],c[2]+p[2]];
  },nu,nr-1,1,0,mat,ao);
};
function putar(w){ var c=cos(w), s=sin(w); return function(p){ return [p[0]*c-p[2]*s,p[1],p[0]*s+p[2]*c]; }; }
/* something round that looks along its own axis: o where, yw and pt which way, s which side */
function arah(o,yw,pt,s){ var c=cos(yw), d=sin(yw), e=cos(pt), f=sin(pt); return function(p){ var a=p[1], v=p[0], x=a*e-v*f, z=p[2]; return [o[0]+x*c-z*d, o[1]+a*f+v*e, o[2]+(x*d+z*c)*s]; }; }

/* ---------- a cab over the engine ---------- the pressed steel; glass, seams and grille are
   drawn on it by the shader from the same numbers (J) */
function kabin(m,K){
  var c=1/sq(1+K.LN*K.LN);
  function shell(x,y,z){
    var b=K.bow*z*z, a=smax(x+b-K.X0+.05*(K.YW-y)*(y<K.YW?.4:0), (x+b*1.25-K.XW+K.LN*(y-K.YW))*c, .13),
        s=z-(K.HW-K.tum*ss(K.YW-.1,K.YR+.05,y)-.030*ss(K.YB+.30,K.YB,y)-.014*ss(K.YW-.035,K.YW+.01,y)), d=smax(a,s,K.kr);
    d=smax(d,y-(K.YR-.055*z*z-.05*pow(max(0,x-K.XB-.35),2)),.24); d=smax(d,K.XB-x,.11); return smax(d,K.YB-y,.09);
  }
  m.field(function(x,y,z){ z=abs(z); return smax(shell(x,y,z),-smax(hy(x-K.FX,y-K.WY)-K.AR,.44-z,.05),.055); },[K.XB-.10,K.X0+.12,K.YB-.10,K.YR+.10,K.HW+.12],.030,0);
  function hit(p,d){ var t=0,i; for(i=0;i<70;i++){ var q=shell(p[0]+d[0]*t,p[1]+d[1]*t,abs(p[2]+d[2]*t)); if(q<.0008) break; t+=q*.8; } return [p[0]+d[0]*t,p[1]+d[1]*t,p[2]+d[2]*t]; }
  /* the rolled edge of the wheel arch */
  [1,-1].forEach(function(s){ var P=[],i,a,p; for(i=0;i<=44;i++){ a=mix(-.30,PI+.30,i/44); p=hit([K.FX+cos(a)*(K.AR+.016),K.WY+sin(a)*(K.AR+.016),1.4],[0,0,-1]); if(p[1]>K.YB+.02) P.push([p[0],p[1],(p[2]-.006)*s]); } m.rod(P,.020,10,0,1,0,.92); });
  return hit;
}
/* ---------- a steel wheel ---------- dalam: the disc sits deep, as on a driven axle */
function roda(m,x,y,z,s,R,dalam,cat){
  var k=R/.39, T=function(p){ return [p[0]*k+x,p[2]*k+y,(p[1]*k+z)*s]; }, i, a, d=dalam?-.055:.030, r=.152, q;
  m.lathe([[.20,-.10],[.30,-.108,.03],[.382,-.088,.035],[.390,0,.03],[.382,.088,.035],[.30,.108,.045],[.236,.098,.02],[.224,.06]],60,2,T,.95,5);
  m.lathe([[.229,.088,.01],[.220,.104,.010],[.206,.092,.015],[.194,d+.02,.025],[.176,d,.02],[.130,d+(dalam?0:.020),.02],[.098,d+(dalam?.004:.024),.01],[.090,d+(dalam?.004:.024)]],52,cat,T,function(p,u,v){ return dalam?mix(1,.42,ss(.15,.5,v)):.55+.45*(1-v); });
  m.lathe(dalam?[[.092,d],[.086,d+.10,.02],[.060,d+.125,.02],[0,d+.128]]:[[.092,d+.02],[.080,d+.055,.02],[.048,d+.070,.02],[0,d+.072]],36,1,T,1);
  for(i=0;i<8;i++){ a=i/8*2*PI; q=[r*cos(a),r*sin(a)]; m.lathe([[0,d+(dalam?.007:.021)],[.0195,d+(dalam?.007:.021)]],14,6,function(p){ return T([p[0]+q[0],p[1],p[2]+q[1]]); },.4); }
  for(i=0;i<6;i++){ a=i/6*2*PI+.3; q=[.112*cos(a),.112*sin(a)]; m.lathe([[.012,d],[.012,d+.040,.003],[0,d+.042]],6,1,function(p){ return T([p[0]+q[0],p[1],p[2]+q[1]]); },1); }
  m.lathe([[.30,-.106],[0,-.106]],20,2,T,.1);
}
/* ---------- a small old truck ---------- cab and box are two paints: 0 and 7 */
OB.truk=function(m,hari){
  var K={X0:2.02,XW:2.00,YW:1.20,LN:.30,YR:2.16,XB:.66,YB:.55,HW:.84,bow:.11,tum:.10,kr:.30,FX:1.27,WY:.40,AR:.485}, RX=-1.38, WY=K.WY, hit=kabin(m,K), i, A=16, x, z,
      xs=function(y,z){ return K.XW-K.LN*(y-K.YW)-K.bow*1.25*z*z; };
  [1,-1].forEach(function(s){
    var h=hit([2.6,.865,.545*s],[-1,0,0]), T=arah([h[0]-.030,.865,.545*s],.12,0,s);
    /* lamps: one big, one amber at the corner */
    m.lathe([[.085,-.06],[.112,-.01,.01],[.120,.026,.012],[.110,.046,.010],[.099,.040]],48,1,T,1);
    m.lathe([[.100,.034],[.088,.052],[.064,.066],[.034,.074],[0,.077]],40,4,T,1);
    h=hit([2.6,.865,.745*s],[-1,0,0]); T=arah([h[0]-.018,.865,.745*s],.62,0,s); m.lathe([[.046,-.03],[.050,.012,.008],[.043,.022,.004]],26,1,T,1); m.lathe([[.044,.018],[.034,.032],[.016,.040],[0,.042]],24,A,T,1.25);
    /* fog lamp under the bumper line */
    T=arah([2.085,.585,.50*s],.05,0,s); m.lathe([[.046,-.03],[.050,.004,.008],[.044,.016,.006],[.040,.012]],28,1,T,1); m.lathe([[.040,.010],[.030,.024],[.016,.031],[0,.034]],24,4,T,1);
    /* handle, and the tall mirror on its tube */
    h=hit([.98,1.075,1.4],[0,0,-1])[2];
    m.rod(cr([[.905,1.072,(h-.02)*s],[.91,1.075,(h+.024)*s],[.98,1.078,(h+.030)*s],[1.05,1.078,(h+.024)*s]],6),.0125,8,1,1,0,1);
    m.rod(cr([[1.60,1.90,.70*s],[1.72,1.90,.90*s],[1.755,1.86,1.00*s],[1.76,1.60,1.01*s],[1.755,1.30,1.00*s],[1.75,1.24,.94*s],[1.70,1.20,.80*s]],7),.0115,8,1,1,0,1);
    m.kotak([1.772,1.575,1.015*s],[.024,.185,.092],.020,2,1,putar(.18*s));
    /* step */
    m.kotak([.80,.50,.66*s],[.13,.016,.13],.012,6,.9); m.rod([[.72,.52,.62*s],[.72,.66,.62*s]],.012,6,6); m.rod([[.88,.52,.62*s],[.88,.66,.62*s]],.012,6,6);
    /* rear lamps, mud flap */
    m.kotak([-2.54,.735,.62*s],[.030,.050,.150],.014,6,1); m.kotak([-2.572,.735,.565*s],[.012,.036,.050],.010,5,1); m.kotak([-2.572,.735,.690*s],[.012,.036,.044],.010,A,1.2);
    m.kotak([-1.90,.40,.60*s],[.010,.23,.20],.008,2,.8);
    /* wheels: one in front, two and two behind */
    roda(m,K.FX,WY,.70,s,.39,0,0); roda(m,RX,WY,.715,s,.39,1,0); m.lathe([[.20,-.10],[.30,-.108,.03],[.382,-.088,.035],[.382,.088,.035],[.30,.108,.045]],44,2,function(p){ return [p[0]+RX,p[2]+WY,(p[1]+.46)*s]; },.5);
    m.rod([[-2.46,.70,.30*s],[1.70,.70,.30*s]],.062,8,6,.4,0,.7);
  });
  /* what is between the wheels: a drum of diesel on one side, a tool box on the other */
  m.lathe([[0,-.36],[.150,-.36,.03],[.175,-.33,.02],[.175,.33,.02],[.150,.36,.03],[0,.36]],40,1,function(p){ return [-.22+p[1],.585+p[0],.62+p[2]]; },function(p){ return .45+.55*ss(.35,.75,p[1]); });
  [-.40,-.04].forEach(function(x){ m.rod(Array.apply(0,Array(28)).map(function(_,i){ var a=i/28*2*PI; return [x,.585+cos(a)*.180,.62+sin(a)*.180]; }),.012,6,6,.5,1,1); });
  m.kotak([-.22,.60,-.62],[.34,.16,.17],.02,6,1);
  m.rod([[RX,WY,-.6],[RX,WY,.6]],.06,10,6); m.ball([RX,WY,0],.15,6,.6,9);
  m.kotak([1.28,.62,0],[.55,.13,.40],.04,6,.5);
  /* front: bumper, wipers, the peak over the glass, three lights on the roof */
  var B=[[1.72,.60,.90],[1.90,.60,.865],[2.02,.60,.74],[2.075,.60,.46],[2.10,.60,0]]; m.rod(cr(B.concat(B.slice(0,-1).reverse().map(function(p){ return [p[0],p[1],-p[2]]; })),7),.092,20,1,.72,0,1,.46);
  [[.10,.50],[-.52,-.12]].forEach(function(w){ var a=w[0], b=w[1]; m.rod([[xs(1.235,a)+.022,1.235,a],[xs(1.36,mix(a,b,.36))+.030,1.36,mix(a,b,.36)],[xs(1.60,b)+.022,1.60,b]],.0075,6,2); m.rod([[xs(1.40,b-.19)+.017,1.40,b-.17],[xs(1.78,b+.13)+.017,1.78,b+.13]],.0095,6,2); });
  m.grid(function(u,v){ var a=v*2*PI, z=mix(-.715,.715,u), e=1-.30*pow(abs(z/.715),5), k=.5+.5*pw(cos(a),.5), q=xs(2.06,z)-.05+k*.255*e; return [q,2.082-.060*k-.045*z*z+.016*sin(k*PI)+sin(a)*.0095,z]; },36,14,0,1,0,1);
  [-.42,0,.42].forEach(function(z){ var h=hit([1.52,3,z],[0,-1,0]); m.lathe([[.036,-.01],[.036,.012,.008],[.026,.034,.012],[0,.042]],18,A,function(p){ return [h[0]+p[0]*1.3,h[1]+p[1],h[2]+p[2]]; },1.2); });
  /* ---- the box: planks between steel posts, a tall board behind the cab ---- */
  var x0=-2.50, x1=.50, xm=(x0+x1)/2, hx=(x1-x0)/2, Z=.90, y0=.95, P=.232, up=function(p){ return mix(.55,1,ss(.75,1.25,p[1])); }, dlm=function(p){ return .75; };
  m.kotak([xm,.90,0],[hx,.045,Z],.012,7,up);
  [1,-1].forEach(function(s){
    m.kotak([xm,y0+2*P,(Z-.012)*s],[hx,2*P,.008],.004,7,1);
    for(i=0;i<4;i++) m.kotak([xm,y0+P*(i+.5),Z*s],[hx,P/2-.005,.020],.014,7,function(p){ return mix(.80,1,ss(.90,1.70,p[1])); });
    m.kotak([xm,y0+4*P+.022,Z*s],[hx+.02,.026,.042],.014,7,1); m.kotak([xm,.868,(Z+.022)*s],[hx+.02,.036,.026],.012,7,.95);
    for(i=0;i<7;i++) m.kotak([mix(x0+.045,x1-.045,i/6),(y0+4*P+.84)/2,(Z+.036)*s],[.034,(y0+4*P-.84)/2,.024],.010,7,1);
    for(i=0;i<3;i++) m.kotak([mix(x0+.33,x1-.33,i/2)-.13,.868,(Z+.052)*s],[.030,.016,.010],.006,A,1.3);
  });
  /* tail board with its pins */
  [x0+.010,x1-.010].forEach(function(x){ m.kotak([x,y0+2*P,0],[.008,2*P,Z-.02],.004,7,1); });
  for(i=0;i<4;i++) m.kotak([x0,y0+P*(i+.5),0],[.020,P/2-.005,Z-.02],.014,7,1);
  m.kotak([x0,y0+4*P+.022,0],[.040,.026,Z],.014,7,1); m.kotak([x0-.02,.858,0],[.036,.046,Z+.03],.012,7,.95);
  [-.84,-.29,.29,.84].forEach(function(z){ m.kotak([x0-.034,(y0+4*P+.84)/2,z],[.022,(y0+4*P-.84)/2,.034],.010,7,1); });
  [-.57,.57].forEach(function(z){ m.rod([[x0-.05,1.70,z],[x0-.05,1.86,z]],.011,8,1); });
  /* the board behind the cab: planks to the rail, open slats above it, a crown */
  for(i=0;i<4;i++) m.kotak([x1,y0+P*(i+.5),0],[.020,P/2-.005,Z-.02],.014,7,1);
  var tp=function(z){ return 2.47-.20*ss(.40,.90,abs(z)); };
  [-.84,-.42,0,.42,.84].forEach(function(z){ var t=tp(z)-.01; m.kotak([x1+.030,(t+.86)/2,z],[.024,(t-.86)/2,.030],.010,7,1); });
  [2.03,2.17].forEach(function(y){ m.kotak([x1,y,0],[.016,.042,Z-.01],.012,7,1); });
  m.grid(function(u,v){ var z=mix(-Z-.035,Z+.035,u), a=v*2*PI, y=tp(z); return [x1+pw(cos(a),.4)*.034,y+pw(sin(a),.4)*.036,z]; },40,16,0,1,7,1);
  var badan=m.n; if(hari) muatan(m,hari,hit);
  return {s:.80,y:0,yaw:-.62,pit:.15,W:6.6,kind:3,dua:1,fit:1,sf:1.1,badan:badan,
    j:new Float32Array([1.245,1.985,K.XW,K.YW,K.LN,.815,.735,.685,1.42,.865,.120,.665,0,K.XB,1.085,K.HW])};
};

/* ---------- a small old pickup ---------- all of it in one paint */
OB.pikap=function(m,hari){
  var K={X0:2.02,XW:1.965,YW:.985,LN:.60,YR:1.80,XB:.34,YB:.40,HW:.79,bow:.12,tum:.12,kr:.30,FX:1.22,WY:.335,AR:.415}, RX=-1.18, WY=K.WY, hit=kabin(m,K), i,
      xs=function(y,z){ return K.XW-K.LN*(y-K.YW)-K.bow*1.25*z*z; };
  [1,-1].forEach(function(s){
    /* square lamps, amber beside them */
    var h=hit([2.6,.755,.52*s],[-1,0,0]), T=arah([h[0]-.012,.755,.52*s],.10,0,s), b=function(c,q,r,mat,ao){ m.kotak([0,0,0],q,r,mat,ao,function(p){ return T([p[1]+c[0],p[0]+c[1],p[2]+c[2]]); }); };
    b([0,.010,0],[.022,.078,.128],.016,1,1); b([0,.024,0],[.018,.062,.110],.014,4,1);
    h=hit([2.6,.755,.715*s],[-1,0,0]); T=arah([h[0]-.004,.755,.715*s],.62,0,s); b([0,.004,0],[.018,.070,.052],.014,16,1.2);
    h=hit([.72,.905,1.4],[0,0,-1])[2]; m.kotak([.72,.905,(h+.010)*s],[.070,.018,.014],.008,1,1);
    m.rod(cr([[1.50,1.13,.72*s],[1.55,1.16,.83*s],[1.56,1.20,.90*s]],6),.011,8,2); m.kotak([1.56,1.275,.915*s],[.022,.085,.082],.02,2,1,putar(.18*s));
    /* rear lamps, mud flap, wheels, the frame */
    m.kotak([-2.125,.655,.635*s],[.018,.040,.110],.010,5,1); m.kotak([-2.127,.655,.480*s],[.018,.040,.040],.010,16,1.2);
    m.kotak([-1.62,.33,.62*s],[.008,.17,.13],.006,2,.8);
    roda(m,K.FX,WY,.655,s,.325,0,0); roda(m,RX,WY,.655,s,.325,0,0);
    m.rod([[-2.02,.56,.34*s],[1.60,.56,.34*s]],.050,8,6,.4,0,.7);
  });
  m.rod([[RX,WY,-.6],[RX,WY,.6]],.045,10,6); m.ball([RX,WY,0],.11,6,.6,9); m.kotak([1.20,.50,0],[.62,.11,.40],.04,6,.5);
  var B=[[1.66,.445,.835],[1.86,.445,.80],[1.99,.445,.68],[2.055,.445,.42],[2.08,.445,0]]; m.rod(cr(B.concat(B.slice(0,-1).reverse().map(function(p){ return [p[0],p[1],-p[2]]; })),7),.072,20,1,.72,0,1,.50);
  [[.06,.46],[-.50,-.10]].forEach(function(w){ var a=w[0], b=w[1]; m.rod([[xs(1.015,a)+.020,1.015,a],[xs(1.12,mix(a,b,.36))+.028,1.12,mix(a,b,.36)],[xs(1.34,b)+.020,1.34,b]],.0070,6,2); m.rod([[xs(1.18,b-.17)+.015,1.18,b-.15],[xs(1.50,b+.12)+.015,1.50,b+.12]],.0085,6,2); });
  /* the flat bed: drop sides of ribbed steel, a hoop behind the cab */
  var x0=-2.10, x1=.20, xm=(x0+x1)/2, hx=(x1-x0)/2, Z=.80, y0=.745, y1=1.115;
  m.kotak([xm,.715,0],[hx,.040,Z],.012,0,function(p){ return mix(.6,1,ss(.70,.80,p[1])); });
  function sisi(L,t){   /* a pressed panel: one long trough in it, hooks on top */
    m.grid(function(u,v){ var x=mix(-L,L,u), y=mix(y0,y1,v), q=ss(L,L-.09,abs(x))*ss(.0,.10,v-.14)*ss(.0,.10,.86-v); return t([x,y,.022-.024*q]); },40,22,0,0,0,1);
    m.grid(function(u,v){ return t([mix(-L,L,u),mix(y0,y1,v),-.012]); },2,2,0,0,0,.8);
    m.kotak([0,0,0],[L+.004,.016,.026],.010,0,1,function(p){ return t([p[0],p[1]+y1+.004,p[2]+.006]); }); m.kotak([0,0,0],[L+.004,.016,.024],.010,0,1,function(p){ return t([p[0],p[1]+y0,p[2]+.006]); });
    [-1,1].forEach(function(e){ m.kotak([0,0,0],[.018,(y1-y0)/2,.024],.010,0,1,function(p){ return t([p[0]+e*(L-.012),p[1]+(y0+y1)/2,p[2]+.006]); }); });
  }
  [1,-1].forEach(function(s){ sisi(hx,function(p){ return [xm+p[0],p[1],(Z+p[2])*s]; }); [-.5,.5].forEach(function(u){ m.rod(cr([[xm+u*hx*1.2-.05,.70,(Z+.012)*s],[xm+u*hx*1.2-.05,.66,(Z+.030)*s],[xm+u*hx*1.2+.05,.66,(Z+.030)*s],[xm+u*hx*1.2+.05,.70,(Z+.012)*s]],5),.008,6,1); }); });
  sisi(Z,function(p){ return [x0-p[2],p[1],p[0]]; }); m.kotak([x1,(y0+y1)/2,0],[.016,(y1-y0)/2,Z],.010,0,1);
  m.rod(cr([[x1,.76,-.76],[x1,1.60,-.76],[x1,1.70,-.71],[x1,1.735,-.60],[x1,1.735,0],[x1,1.735,.60],[x1,1.70,.71],[x1,1.60,.76],[x1,.76,.76]],7),.026,12,0); m.rod([[x1,1.42,-.76],[x1,1.42,.76]],.018,10,0); [-.30,.30].forEach(function(z){ m.rod([[x1,1.10,z],[x1,1.735,z]],.018,10,0); });
  return {s:.92,y:0,yaw:-.62,pit:.15,W:5.6,kind:3,fit:1,sf:1.3,
    j:new Float32Array([1.030,1.635,K.XW,K.YW,K.LN,.545,.545,.655,1.30,.755,.062,.385,1,K.XB,.880,K.HW])};
};
/* ---------- a lathe ---------- what a machine shop paints: castings in one colour, the
   working parts left bright. Along x, headstock to the left. */
OB.mesin=function(m){
  var Y=1.44, i, k=function(c,h,r,mat,ao,t){ m.kotak(c,h,r,mat,ao,t); }, bawah=function(p){ return mix(.62,1,ss(0,.55,p[1])); };
  function pj(P,y,z,mat,n){ m.lathe(P,n||40,mat,function(p){ return [p[1],y+p[0],z+p[2]]; },1); }              /* turned along x */
  function dpn(P,x,y,z,mat,n){ m.lathe(P,n||28,mat,function(p){ return [x+p[0],y+p[2],z+p[1]]; },1); }           /* turned towards the viewer */
  function bola(c){ m.ball(c,.030,2,1,8); }
  function roda1(x,y,z,r,sb,hx){   /* a handwheel, facing z or (hx) along x */
    var T=hx?function(a,q,w){ return [x+w*hx,y+sin(a)*q,z+cos(a)*q]; }:function(a,q,w){ return [x+cos(a)*q,y+sin(a)*q,z+w]; }, a;
    m.rod(Array.apply(0,Array(40)).map(function(_,i){ return T(i/40*2*PI,r,0); }),.017,10,1,1,1,1);
    for(a=0;a<3;a++) m.rod([T(a*2*PI/3+.5,.02,-.012),T(a*2*PI/3+.5,r,0)],.011,8,1);
    m.ball(T(0,0,-.006),.034,1,1,8); m.rod([T(sb,r,0),T(sb,r,.030)],.011,8,1); m.rod([T(sb,r,.030),T(sb,r,.115)],function(u){ return .014+.007*sin(u*PI); },10,2);
  }
  /* the two feet, a tray between them */
  k([-1.28,.44,0],[.45,.42,.35],.05,0,bawah); k([1.36,.44,0],[.29,.42,.33],.05,0,bawah);
  k([-1.28,.46,.352],[.33,.28,.010],.010,0,.95); k([1.36,.46,.332],[.185,.28,.010],.010,0,.95);
  [[-1.60],[-.96],[1.18],[1.54]].forEach(function(q){ [-.24,.24].forEach(function(z){ m.lathe([[0,0],[.060,0,.01],[.045,.030,.01],[0,.032]],16,6,function(p){ return [q[0]+p[0],p[1],z+p[2]]; }); }); });
  k([.03,.885,.03],[1.74,.024,.47],.016,0,.9); [.485,-.425].forEach(function(z){ k([.03,.918,z],[1.74,.030,.012],.010,0,1); }); k([1.76,.918,.03],[.012,.030,.46],.010,0,1);
  /* the bed: a casting with windows, two bright ways on top */
  k([.33,1.02,0],[1.42,.105,.17],.02,0,.95); [.13,-.13].forEach(function(z){ k([.33,1.138,z],[1.42,.016,.055],.008,1,1); });
  for(i=0;i<6;i++) k([-.38+i*.36,1.02,.172],[.125,.050,.006],.006,0,.45);
  /* headstock: gear cover, lid, levers and a plate */
  k([-1.28,1.42,0],[.46,.34,.34],.075,0,1); k([-1.28,1.775,0],[.38,.020,.27],.016,0,1); k([-1.80,1.22,0],[.075,.56,.36],.06,0,bawah);
  k([-1.28,1.46,.345],[.36,.215,.010],.010,0,.97); k([-1.10,1.36,.360],[.130,.070,.004],.003,1,1);
  [[-1.50,1.55,-.6],[-1.28,1.55,.35],[-1.06,1.55,.9]].forEach(function(q){ dpn([[.056,.34],[.056,.385,.010],[.040,.400,.006],[0,.402]],q[0],q[1],0,1); m.rod([[q[0],q[1],.392],[q[0]+sin(q[2])*.135,q[1]+cos(q[2])*.135,.425]],.0115,8,1); bola([q[0]+sin(q[2])*.140,q[1]+cos(q[2])*.140,.426]); });
  dpn([[.036,.34],[.036,.375,.008],[0,.377]],-1.52,1.32,0,2); dpn([[.036,.34],[.036,.375,.008],[0,.377]],-1.42,1.32,0,5);
  /* spindle, chuck with three jaws, the bar being turned */
  pj([[.115,-.84],[.115,-.79,.01],[.235,-.785,.012],[.240,-.60,.012],[.225,-.585,.008],[.070,-.585],[.070,-.57]],Y,0,1,56);
  for(i=0;i<3;i++) (function(a){ k([0,0,0],[.045,.075,.034],.010,1,1,function(p){ var r=p[1]+.140; return [-.545+p[0],Y+cos(a)*r-sin(a)*p[2],sin(a)*r+cos(a)*p[2]]; }); })(i*2*PI/3+.35);
  pj([[.062,-.60],[.062,-.16,.004],[.050,-.155,.004],[.050,.60,.006],[.018,.612]],Y,0,1,30);
  /* carriage: saddle, apron with its wheel, cross slide, tool */
  k([.16,1.180,.02],[.25,.034,.42],.018,0,1); k([.16,1.010,.445],[.25,.185,.050],.03,0,1);
  roda1(.02,.985,.545,.115,.7); dpn([[.030,.49],[.030,.520,.006],[0,.522]],.30,1.06,0,1); m.rod([[.30,1.06,.51],[.36,.93,.56]],.0100,8,1); bola([.362,.925,.562]);
  k([.16,1.238,.03],[.115,.030,.34],.014,0,1); k([.16,1.290,.02],[.085,.026,.15],.012,1,1); k([.16,1.385,.02],[.075,.070,.075],.012,1,.9); m.rod([[.16,1.455,.02],[.16,1.490,.02]],.026,8,1); m.rod([[.16,1.485,.02],[.27,1.530,.09]],.010,8,1); bola([.276,1.532,.093]);
  m.rod([[.12,1.425,-.02],[.12,1.440,-.085]],.016,6,6,.5); roda1(.16,1.238,.40,.060,2.2);
  /* tailstock */
  k([1.16,1.195,0],[.215,.042,.215],.018,0,1); m.field(function(x,y,z){ return smin(rbox(x-1.16,y-1.31,z,.165,.10,.105,.05),smax(hy(y-Y,z)-.118,abs(x-1.16)-.235,.05),.07); },[.86,1.46,1.18,1.60,.24],.022,0);
  pj([[.0,.612],[.045,.705,.006],[.050,.72,.006],[.050,.93]],Y,0,1,28); pj([[.030,1.38],[.030,1.46]],Y,0,1,16); roda1(1.47,Y,0,.125,1.0,1); m.rod([[1.09,1.545,.03],[1.02,1.65,.09]],.011,8,1); bola([1.017,1.655,.093]);
  /* lead screw, feed shaft, start rod */
  [[.985,.335,.021],[.915,.335,.016]].forEach(function(q){ m.rod([[-.86,q[0],q[1]],[1.62,q[0],q[1]]],q[2],12,1); }); k([1.66,.95,.33],[.045,.085,.050],.016,0,1);
  /* lamp on its bent arm */
  m.rod(cr([[-.98,1.76,-.24],[-.98,2.02,-.26],[-.82,2.14,-.16],[-.52,2.12,-.02]],10),.014,8,1); m.lathe([[.030,-.05],[.036,.0,.01],[.090,.095,.01],[.084,.095]],26,0,function(p){ return [-.50+p[1]*.62+p[0]*.78,2.11-p[1]*.78+p[0]*.62,p[2]]; });
  return {s:.98,y:0,yaw:-.52,pit:.17,W:5.0,kind:0,fit:1,sf:1.5};
};
/* ---------- a steel truck wheel ---------- pressed, with hand holes you can see through */
OB.velg=function(m){
  var T=function(p){ return [p[0],p[2]+1.06,p[1]]; }, i;
  m.lathe([[.855,-.33],[.865,.05,.03],[.895,.30,.03],[.965,.345,.02],[1.005,.385,.015],[1.03,.365,.015],[1.025,.295,.015],[.955,.245,.03],[.935,-.14,.03],[1.01,-.25,.02],[1.03,-.33,.015],[.99,-.35,.015],[.855,-.33]],148,0,T,function(p){ return .30+.70*ss(-.30,.22,p[2]); });
  /* the lock ring */
  m.rod(Array.apply(0,Array(120)).map(function(_,i){ var a=(.03+i/119*.985)*2*PI; return T([.915*cos(a),.318,.915*sin(a)]); }),.017,10,0,1,0,1);
  function zf(r){ return mix(-.02,.17,ss(.86,.62,r))-.105*ss(.50,.37,r); }
  /* a ring with n holes: every hole gets a wedge of it, meshed outwards from the hole's edge */
  function lubang(r0,r1,n,rh,q,ph){
    var rm=(r0+r1)/2+q;
    for(i=0;i<n;i++) (function(a0){
      var w=PI/n, P=function(u,v){ var b=u*2*PI, cx=cos(b), cy=sin(b), ha=w, hr=cy>0?r1-rm:rm-r0, t=min(abs(cx)<1e-4?1e9:ha*rm/abs(cx), abs(cy)<1e-4?1e9:hr/abs(cy)), e=mix(rh,t,v), r=rm+cy*e, a=a0+cx*e/mix(r,rm,v); return [r,a]; };
      var o=m.n; m.grid(function(u,v){ var p=P(u,v*v*.4+v*.6); return T([p[0]*cos(p[1]),zf(p[0])-.018*pow(1-min(1,v*3.2),2),p[0]*sin(p[1])]); },56,9,1,0,0,1);
      for(var k=o;k<m.n;k++) if((k-o)%10>2){ var x=m.p[k*3], y=m.p[k*3+1]-1.06, r=hy(x,y), g=(zf(r+.004)-zf(r-.004))/.008; m.m[k*3]=-g*x/r; m.m[k*3+1]=-g*y/r; m.m[k*3+2]=1; }
      m.grid(function(u,v){ var p=P(u,0); return T([p[0]*cos(p[1]),zf(p[0])-.018-v*.075,p[0]*sin(p[1])]); },40,2,1,0,0,function(p,u,v){ return 1-.65*v; });
    })(ph+i*2*PI/n);
  }
  lubang(.445,.862,10,.082,.005,PI/2); lubang(.205,.445,8,.034,-.015,PI/2+PI/8);
  m.lathe([[.205,zf(.205)],[.190,zf(.2)+.004,.01],[.176,zf(.2)-.03,.01],[.176,-.06]],72,0,T,function(p){ return .5+.5*ss(-.06,.06,p[2]); });
  return {s:1.12,y:0,yaw:-.55,pit:.10,W:3.6,kind:0,fit:1,sf:3};
};
/* a wrought-iron gate */
OB.pagar=function(m){
  var W=1.36, i, s, x, top=function(x){ return 1.62+.30*(1-pow(x/W,2)); };
  function bar(a,b,r,e){ m.rod([a,b],r,e<1?20:12,0,e,0,1); }
  [1,-1].forEach(function(s){
    /* posts */
    m.rod([[s*(W+.24),0,0],[s*(W+.24),1.92,0]],.088,24,0,.32,0,1);
    m.lathe([[.0,-.02],[.135,-.02,.01],[.145,.03,.02],[.10,.06,.02],[.052,.075,.02],[.052,.10,.02],[.0,.10]],36,0,function(p){ return [s*(W+.24)+p[0],1.92+p[1],p[2]]; });
    m.ball([s*(W+.24),2.12,0],.118,0,1,18);
    m.lathe([[.0,.0],[.17,.0,.01],[.17,.06,.02],[.10,.10,.02],[.0,.10]],36,0,function(p){ return [s*(W+.24)+p[0],p[1],p[2]]; });
    [.42,1.38].forEach(function(y){ m.lathe([[0,-.07],[.045,-.07,.01],[.045,.07,.01],[0,.07]],20,1,function(p){ return [s*(W+.105)+p[0],y+p[1],p[2]]; }); });
    bar([s*W,.14,0],[s*W,top(W)+.0,0],.034,.35);
  });
  [.16,.60,1.24].forEach(function(y){ m.rod([[-W,y,0],[W,y,0]],.030,20,0,.35,0,1); });
  m.rod(cr([[-W,1.62,0],[-W*.75,top(W*.75),0],[-W*.5,top(W*.5),0],[-W*.25,top(W*.25),0],[0,1.92,0],[W*.25,top(W*.25),0],[W*.5,top(W*.5),0],[W*.75,top(W*.75),0],[W,1.62,0]],7),.032,20,0,.35);
  for(i=-5;i<=5;i++){ x=i*W/6; var t=top(x)+.13, mid=abs(i)%2===1;
    if(mid){ bar([x,.16,0],[x,.60,0],.0175,1); bar([x,1.24,0],[x,t,0],.0175,1); } else bar([x,.16,0],[x,t,0],.0175,1);
    m.lathe([[.0,-.03],[.030,-.02,.01],[.018,.0,.005],[.046,.055,.03],[.0,.20]],18,0,function(p){ return [x+p[0],t+p[1],p[2]*.7]; });
    m.lathe([[.0175,-.045],[.033,-.03,.01],[.033,.03,.01],[.0175,.045]],18,0,function(p){ return [x+p[0],.38+p[1],p[2]]; });
  }
  /* scrolls between the bars, in mirrored pairs */
  function spiral(cx,cy,r0,r1,a0,a1,n){ var o=[],k; for(k=0;k<=n;k++){ var u=k/n, r=mix(r0,r1,u), a=mix(a0,a1,u); o.push([cx+cos(a)*r,cy+sin(a)*r,0]); } return o; }
  for(i=-3;i<3;i++){ var cx=(i*2+1)*W/6; [1,-1].forEach(function(q){
      var A=spiral(cx+q*.098,1.085,.020,.092,PI*(q>0?-.5:1.5)-q*PI*2.2,PI*(q>0?0:1),34).map(function(p){ return p; });
      var S=[]; var k, C=[cx+q*.098,1.080], D=[cx+q*.098,.760];
      for(k=0;k<=30;k++){ var u=k/30, a=mix(-PI*1.9,PI*.42,u), r=mix(.018,.088,u); S.push([C[0]-q*cos(a)*r*1,C[1]+sin(a)*r,0]); }
      S.push([cx+q*.012,.985,0]); S.push([cx+q*.012,.855,0]);
      for(k=30;k>=0;k--){ u=k/30; a=mix(-PI*1.9,PI*.42,u); r=mix(.018,.088,u); S.push([D[0]-q*cos(a)*r,D[1]-sin(a)*r,0]); }
      m.rod(S,.0165,10,0,.7,0,1);
    });
    m.lathe([[.020,-.035],[.040,-.03,.01],[.040,.03,.01],[.020,.035]],18,0,function(p){ return [cx+p[0],.920+p[1],p[2]*.8]; });
  }
  m.ball([W-.10,.92,.075],.040,1,1,12); m.rod([[W-.10,.92,0],[W-.10,.92,.07]],.014,8,1);
  return {s:.94, y:0, yaw:-.50, pit:.10, W:4.6, kind:0, fit:1, sf:3};
};
/* ---------- what the truck carries on a hari besar ----------
   In the box: floor .95, rail 1.945, x -2.46 to .44, z within .84. The board behind the cab
   ends at 2.5. Only what shows over the rail is made. hit() finds the skin of the cab. Colours
   are numbers in PAL (kendali.js), from 9 up. */
function muatan(m,hari,hit){
  var H=9, T=10, TALI=11, MR=12, PT=13, KU=14, DU=15, EM=16, BR=17, JB=18, DN=19, RL=1.945, i, j, a, b, t, d, seed=7;
  function rn(p,q){ seed=(seed*16807)%2147483647; return p+(q-p)*seed/2147483647; }
  function add(p,q,s){ return [p[0]+q[0]*s,p[1]+q[1]*s,p[2]+q[2]*s]; }
  function jarum(p,d,l,r,mat,ao){ m.rod([p,add(p,d,l*.45),add(p,d,l)],function(u){ return r*(1-u*.86); },3,mat,1,0,ao); }
  function lingkar(n,f){ return Array.apply(0,Array(n)).map(function(_,i){ return f(i/n*2*PI); }); }
  function kotak(c,h,mat,w,ao){ m.kotak(c,h,.022,mat,ao===undefined?1:ao,putar(w||0)); }
  /* a parcel: a box, a ribbon both ways and a bow */
  function kado(c,h,mat,pita,w){
    kotak(c,h,mat,w); m.kotak(c,[h[0]+.006,h[1]+.006,.030],.008,pita,1,putar(w)); m.kotak(c,[.030,h[1]+.006,h[2]+.006],.008,pita,1,putar(w));
    [1,-1].forEach(function(s){ m.grid(function(u,v){ var a=u*2*PI, l=.5-.5*cos(a), k=mix(-.030,.030,v), q=[s*l*.12*cos(.7)+k*sin(.7),h[1]+.010+sin(a)*.040*l+.030*l,s*l*.12*sin(.7)-k*cos(.7)], p=putar(w)(q); return [c[0]+p[0],c[1]+p[1],c[2]+p[2]]; },22,2,1,0,pita,1.15); });
    m.ball([c[0],c[1]+h[1]+.020,c[2]],.028,pita,1.1,6);
  }
  /* a spruce, standing; from tinggi down to where the box hides it */
  function cemara(x,z,top,R,hias,n){
    var L=top-1.62, A=[x,top,z], r=function(t){ return .02+R*pow(t,.86); };
    m.rod([[x,top-.1,z],[x,1.5,z]],.028,8,T,1,0,.6);
    m.grid(function(u,v){ var a=u*2*PI, q=r(v)*.55; return [x+cos(a)*q,top-.03-v*L,z+sin(a)*q]; },16,14,1,0,H,.16);
    for(i=0;i<n;i++){ var t=pow((i+.5)/n,.62), f=i*2.39996, lv=t*7%1, q=r(t), ox=cos(f), oz=sin(f), s=mix(.74,1.08,rn(0,1))*(1+.22*lv), y=top-.04-t*L, gr=rn(0,1)<.32?DN:H;
      d=nor([ox,mix(-.10,-.42,t)+rn(-.12,.12),oz]); jarum([x+ox*q*.30,y,z+oz*q*.30],d,(q*.80+.030)*s,.024,gr,mix(.55,1.15,lv));
      if(i%2===0) jarum([x+ox*q*.62,y-.02,z+oz*q*.62],nor([ox-oz*rn(-.8,.8),-.25,oz+ox*rn(-.8,.8)]),(q*.42+.03)*s,.017,gr,1.1); }
    if(!hias) return;
    for(i=0;i<34;i++){ t=mix(.10,.97,pow((i+.5)/34,.7)); f=i*2.39996+.4; q=r(t)*1.0; m.ball([x+cos(f)*q,top-.06-t*L,z+sin(f)*q],i%3?.034:.041,[MR,EM,PT][i%3],1.2,8); }
    m.rod(Array.apply(0,Array(150)).map(function(_,i){ var u=i/149, a=u*5.2*2*PI, q=r(mix(.08,1,u))*.98; return [x+cos(a)*q,top-.05-mix(.08,1,u)*L+.018*sin(a*6),z+sin(a)*q]; }),.0105,5,EM,1,0,1.25);
    /* five points, turned to the visitor */
    var S=[]; for(i=0;i<10;i++){ a=i/10*2*PI; q=i%2?.058:.135; S.push([sin(a)*q,cos(a)*q]); }
    [1,-1].forEach(function(s){ m.grid(function(u,v){ var k=Math.round(u*10)%10, p=[S[k][0]*v,S[k][1]*v], w=.62; return [x+p[0]*cos(w)+s*(1-v)*.036*sin(w),top+.09+p[1],z-p[0]*sin(w)+s*(1-v)*.036*cos(w)]; },10,1,1,0,EM,1.3); });
  }
  /* small paper flags on a line: along the rail on both sides */
  function umbul(isi){ [1,-1].forEach(function(s){ var x0=.44, x1=-2.46, n=isi.n, z=.955*s;
    for(j=0;j<3;j++){ var xa=mix(x0,x1,j/3), xb=mix(x0,x1,(j+1)/3); m.rod(Array.apply(0,Array(15)).map(function(_,i){ var u=i/14; return [mix(xa,xb,u),RL+.02-.17*4*u*(1-u),z]; }),.007,5,PT,1,0,1);
      for(i=0;i<n;i++){ var u=(i+.5)/n, x=mix(xa,xb,u), y=RL+.02-.17*4*u*(1-u); isi.f(x,y,z,i+j*n,s); } } }); }

  if(hari==="natal"){
    cemara(-.62,.05,3.05,.66,1,560); cemara(-1.55,-.30,2.62,.46,0,330); cemara(.12,-.36,2.66,.40,0,280);
    kado([-2.02,2.02,.36],[.27,.22,.27],MR,EM,.18); kado([-2.12,1.94,-.34],[.22,.17,.24],PT,MR,-.2); kado([-1.52,1.95,.48],[.20,.15,.20],BR,PT,.4); kado([.10,1.98,.42],[.20,.20,.20],EM,MR,-.25);
    /* garland along the rail, a red bow at every post; a wreath on the grille */
    [1,-1].forEach(function(s){ for(j=0;j<3;j++) for(i=0;i<150;i++){ var u=(i+.5)/150, x=mix(.44,-2.46,(j+u)/3), y=RL+.02-.20*4*u*(1-u); a=rn(0,2*PI); jarum([x,y,.950*s],nor([rn(-.7,.7),sin(a),cos(a)*.8+s*.35]),rn(.050,.095),.0125,i%3?H:DN,mix(.6,1.1,rn(0,1))); } });
    [1,-1].forEach(function(s){ [0,1,2,3].forEach(function(j){ var x=mix(.44,-2.46,j/3), y=RL+.01, z=.985*s; [1,-1].forEach(function(q){ m.grid(function(u,v){ var a=u*2*PI, l=.5-.5*cos(a); return [x+q*l*.115,y+l*.025+mix(-.034,.034,v)*(.45+.55*l),z+s*(.012+.030*sin(a)*l)]; },20,2,1,0,MR,1.2); m.grid(function(u,v){ return [x+q*(.010+u*.055)+mix(-.022,.022,v),y-u*.135,z+s*.012]; },4,2,0,0,MR,1.1); }); m.ball([x,y,z+s*.022],.027,MR,1.2,7); }); });
    var W=.170, c0=2.085, cy=.862;
    for(i=0;i<430;i++){ a=i*2.39996; b=rn(0,2*PI); var g=[0,-sin(a),cos(a)], p=[c0,cy+cos(a)*W,sin(a)*W]; d=nor([cos(b)*.9+.25,cos(a)*sin(b)+g[1]*.95,sin(a)*sin(b)+g[2]*.95]); jarum(p,d,rn(.050,.090),.0125,i%3?H:DN,mix(.6,1.1,rn(0,1))); }
    m.rod(lingkar(30,function(a){ return [c0,cy+cos(a)*W,sin(a)*W]; }),.024,8,H,1,1,.25);
    for(i=0;i<7;i++){ a=i/7*2*PI+.75; if(cos(a)>-.8) m.ball([c0+.045,cy+cos(a)*W,sin(a)*W],.021,MR,1.15,8); }
    [1,-1].forEach(function(s){ m.grid(function(u,v){ var a=u*2*PI, w=mix(-.034,.034,v)*(.5+.5*abs(sin(a/2))), l=.5-.5*cos(a); return [c0+.070+.020*sin(a),cy-W+.012+l*.030+w+sin(a)*.020*l,s*l*.125]; },30,3,1,0,MR,1.2); m.grid(function(u,v){ return [c0+.058,cy-W-u*.120,s*(.010+u*.062)+mix(-.025,.025,v)]; },6,3,0,0,MR,1.1); });
    m.ball([c0+.070,cy-W+.010,0],.028,MR,1.2,8);
  }
  else if(hari==="tahunbaru"){
    /* cardboard trumpets, striped round, a paper fringe at the bell */
    [[-.10,.30,MR,PT,.06],[-.80,-.10,EM,BR,-.02],[-1.45,.34,PT,MR,-.12]].forEach(function(q,n){
      var r=.34, L=1.55, D=nor([-.52+q[4],.86,q[1]*.10]), N=nor(crs(D,[0,0,1])), Z=crs(D,N), o=[q[0],1.52,q[1]];
      var F=function(a,v,k){ var R=(.040+(r-.040)*pow(v,1.6)*(1+.16*ss(.9,1,v)))*(k===undefined?1:k), p=add(o,D,v*L); return add(add(p,N,cos(a)*R),Z,sin(a)*R); };
      for(j=0;j<9;j++) m.grid(function(u,v){ return F(u*2*PI,(j+v)/9); },36,3,1,0,j%2?q[2]:q[3],1);
      m.grid(function(u,v){ return F(u*2*PI,1-.30*v,1-.55*v); },36,3,1,0,q[2],function(p,u,v){ return .78-.6*v; });
      for(j=0;j<34;j++){ a=j/34*2*PI; m.grid(function(u,v){ var p=F(a+mix(-.045,.045,v),1); return add(add(p,D,.02+u*.11),nor(add([N[0]*cos(a),N[1]*cos(a),N[2]*cos(a)],Z,sin(a))),.012+u*.055); },2,1,0,0,j%2?EM:PT,1.1); }
    });
    umbul({n:7,f:function(x,y,z,k,s){ var w=.085, c=[MR,EM,BR,PT][k%4]; m.grid(function(u,v){ return [x+mix(-w,w,u)*(1-v),y-v*.17,z+s*.004]; },2,3,0,0,c,1.15); }});
  }
  else if(hari==="imlek"){
    /* a pole down the length of the box, three lanterns on it */
    m.rod([[.52,2.86,0],[-2.44,2.86,0]],.024,10,EM,1,0,1); [.50,-2.42].forEach(function(x){ m.rod([[x,1.0,0],[x,2.90,0]],.028,10,KU); m.ball([x,2.92,0],.045,EM,1.1,8); });
    [-.28,-1.0,-1.72].forEach(function(x,n){ var r=.315, h=r*.84, c=2.86-.13-h;
      m.grid(function(u,v){ var a=u*2*PI, b=(v-.5)*PI*.90, R=r*pow(cos(b),.72)*(1-.055*pow(abs(cos(a*8)),6)); return [x+cos(a)*R,c+sin(b)*h,sin(a)*R]; },96,18,1,0,n===1?EM:MR,function(p,u,v){ return .70+.34*pow(abs(sin(u*2*PI*8)),.5); });
      [1,-1].forEach(function(s){ m.lathe([[0,h*1.02],[r*.44,h*1.02,.006],[r*.46,h*.88]],30,n===1?MR:EM,function(p){ return [x+p[0],c+p[1]*s,p[2]]; },1); });
      m.rod([[x,c+h,0],[x,2.87,0]],.008,6,MR,1,0,1); });
    umbul({n:6,f:function(x,y,z,k,s){ var c=k%2?EM:MR, w=.062; m.grid(function(u,v){ return [x+(u-.5)*2*w*(1-abs(v-.5)*2),y-v*.15,z+s*.004]; },2,4,0,0,c,1.15); }});
  }
  else if(hari==="fitri"){
    /* going home for Lebaran: everything the family owns, under one rope */
    kotak([-.10,1.95,-.05],[.44,.28,.62],KU,.02); kotak([-1.05,1.90,.05],[.42,.24,.64],DU,-.03); kotak([-1.98,1.92,-.04],[.40,.22,.60],JB,.02);
    kotak([-.16,2.41,.06],[.36,.17,.46],JB,.10); kotak([-1.02,2.32,-.06],[.36,.17,.48],T,-.06); kotak([-1.90,2.28,.05],[.30,.14,.42],BR,.08);
    [-1.14,-.90].forEach(function(x){ m.rod(cr([[x,2.14,.44],[x,2.46,.435],[x,2.505,.3],[x,2.505,-.44],[x,2.46,-.555],[x,2.14,-.56]],6),.018,6,TALI,.5,0,1,.3); });
    m.rod(cr([[-.26,2.58,.44],[-.26,2.65,.52],[-.06,2.65,.52],[-.06,2.58,.44]],6),.016,8,T,1,0,1);
    m.lathe([[.0,-.62],[.070,-.62],[.120,-.62,.01],[.120,.62,.01],[.07,.62],[0,.62]],26,EM,function(p){ return [-.62+p[0],2.66+p[2],p[1]]; },function(p,u){ return .8+.2*cos(u*2*PI*3); });
    [.42,-.42].forEach(function(z){ m.rod(lingkar(20,function(a){ return [-.62+cos(a)*.128,2.66+sin(a)*.128,z]; }),.013,6,MR,1,1,1); });
    [-.10,-1.02,-1.94].forEach(function(x,n){ var h=[2.60,2.52,2.44][n]; m.rod(cr([[x,RL,.93],[x,RL+.14,.70],[x,h,.50],[x,h+.03,0],[x,h,-.50],[x,RL+.14,-.70],[x,RL,-.93]],8),.015,8,TALI,1,0,1); });
    umbul({n:4,f:function(x,y,z,k,s){ var w=.085, c=k%2?H:EM; m.grid(function(u,v){ return [x+mix(-w,w,u)*(1-abs(v-.5)*2),y-v*.17,z+s*.006]; },2,4,0,0,c,1.15); }});
  }
  else if(hari==="paskah"){
    /* straw to the rail, painted eggs in it */
    m.field(function(p,q,z){ return ell(p+1.0,q-1.72,z,1.50,.32,.86); },[-2.5,.5,1.4,2.10,.92],.05,TALI);
    for(i=0;i<520;i++){ a=rn(0,2*PI); jarum([-1.0+rn(-1.36,1.36),1.96+rn(-.06,.04),rn(-.74,.74)],nor([cos(a),rn(.05,.6),sin(a)]),rn(.10,.20),.010,EM,rn(.6,1)); }
    [[-2.02,.26,MR,.2],[-1.46,-.22,BR,-.3],[-.92,.24,EM,.25],[-.40,-.16,PT,.1],[.10,.26,JB,-.2],[-.94,-.42,JB,.3],[-1.92,-.38,PT,.15]].forEach(function(q){
      var c=cos(q[3]), s=sin(q[3]), R=.245, G=.345; m.grid(function(u,v){ var a=u*2*PI, b=(v-.5)*PI, r=R*cos(b)*(1-.12*sin(b)), h=G*sin(b); return [q[0]+(cos(a)*r)*c-h*s,2.17+(cos(a)*r)*s+h*c,q[1]+sin(a)*r]; },32,18,1,0,q[2],1.1);
      [-.30,.02,.34].forEach(function(b,n){ m.rod(lingkar(32,function(a){ var i=Math.round(a/2/PI*32), r=R*cos(b)*(1-.12*sin(b))+.002, h=G*sin(b)+(n===1?.026*(i%2?1:-1):0); return [q[0]+cos(a)*r*c-h*s,2.17+cos(a)*r*s+h*c,q[1]+sin(a)*r]; }),.014,6,q[2]===PT?[MR,BR,EM][n]:q[2]===EM?[PT,MR,PT][n]:[EM,PT,EM][n],1,1,1.15,1); }); });
  }
  else if(hari==="kartini"||hari==="ibu"){
    /* a box full of flowers */ var q0=function(w){ return w===EM?T:EM; };
    m.field(function(p,q,z){ return ell(p+1.0,q-1.76,z,1.50,.50,.86); },[-2.5,.5,1.4,2.32,.92],.06,DN);
    for(i=0;i<150;i++){ t=(i+.5)/150; a=i*2.39996; var e=pow(t,.5)*.97, px=-1.0+cos(a)*e*1.46, pz=sin(a)*e*.82, hh=.56*sq(max(0,1-e*e))+rn(-.05,.05);
      var n0=nor([(px+1.0)/2.2,hh/.25+.5,pz/.72]), m0=nor(crs(n0,[0,.2,1])), m1=crs(n0,m0), sz=rn(.150,.225), w=[PT,MR,PT,JB,EM][i%5], cc=[px,1.79+hh,pz], tw=rn(0,6);
      m.grid(function(u,v){ var a=u*2*PI+tw, R=v*sz*(.62+.38*abs(cos(a*2.5))), l=.085*v*v; var p=add(add(cc,m0,cos(a)*R),m1,sin(a)*R); return add(p,n0,l); },30,4,1,0,w,function(p,u,v){ return .45+.6*v; });
      m.ball(add(cc,n0,.020),.040,q0(w),1.1,6); }
  }
  else if(hari==="buruh"){
    /* a day's work: the ladder over the cab, tins and a pail in the box */
    [.19,-.19].forEach(function(q){ m.rod([[1.55,2.84+q,-.40],[-2.72,2.20+q,-.40]],.036,8,KU,.5,0,1); });
    for(i=0;i<12;i++){ t=(i+.6)/12.2; m.rod([[mix(1.55,-2.72,t)+.02,mix(2.84,2.20,t)+.19,-.40],[mix(1.55,-2.72,t)-.02,mix(2.84,2.20,t)-.19,-.40]],.021,8,KU,1,0,.9); }
    [[-.18,.40,MR,.27,.52],[-.86,.42,EM,.27,.52],[-1.52,.36,PT,.31,.62],[-2.12,.42,BR,.25,.46],[-2.0,-.18,JB,.27,.52]].forEach(function(q){ var x=q[0], z=q[1], r=q[3], h=q[4], y=1.66; m.lathe([[r*.98,0],[r*.98,h]],40,q[2],function(p){ return [x+p[0],y+p[1],z+p[2]]; },1); m.lathe([[r*.98,h-.005],[r*1.04,h+.015,.012],[r*1.04,h+.055,.012],[r*.91,h+.055,.008],[r*.86,h+.028,.008],[0,h+.028]],40,1,function(p){ return [x+p[0],y+p[1],z+p[2]]; },1);
      m.rod(cr([[x+r*1.02,y+h-.08,z],[x+r*1.08,y+h+.10,z+.05],[x+.02,y+h+.30,z+.12],[x-r*1.08,y+h+.10,z+.05],[x-r*1.02,y+h-.08,z]],7),.010,6,1); });
  }
  else if(/^(merdeka|surabaya|pancasila|pemuda|pahlawan)$/.test(hari)){
    /* a flag at each corner of the cab, blown back by the road, and small ones along the box */
    [1,-1].forEach(function(s){ var x=1.96, z=.80*s, h=1.05, y0=1.66, w=.80;
      m.rod([[x+.02,.70,z*.98],[x,y0+h,z*1.08]],.0150,8,1,1,0,1); m.ball([x,y0+h+.014,z*1.08],.030,EM,1,8);
      [0,1].forEach(function(b){ m.grid(function(u,v){ var g=u*w; return [x-.012-g*.97,y0+h-.018-(b+v)*.26-u*u*.05,z*1.08+sin(u*7.2+b*.2+v*.2+.4)*.075*sq(u)*s]; },30,5,0,0,b?PT:MR,function(p,u){ return 1.34+.22*cos(u*7.2+.4); }); }); });
    umbul({n:5,f:function(x,y,z,k,s){ [0,1].forEach(function(b){ m.grid(function(u,v){ return [x+mix(-.075,.075,u),y-(b+v)*.058,z+s*(.004+.010*sin(u*5+k))]; },6,1,0,0,b?PT:MR,1.25); }); }});
  }
}
/* ---------- the picture ---------- */
var VS=`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 q;
uniform mat4 M,VP;uniform mat3 R;out vec3 W,N,O,Q,U;
void main(){vec4 w=M*vec4(p,1.);W=w.xyz;N=R*n;U=n;O=p;Q=q;gl_Position=VP*w;}`;
var FS=`#version 300 es
precision highp float;
in vec3 W,N,O,Q,U;out vec4 o;
uniform vec3 C1[2],C0[2],A1,A0,E,PAL[12];uniform float F1[2],F0[2],S,L,J[16];uniform vec2 K,H;uniform vec4 V;uniform int T,Z;
vec3 C,A;float F;
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float box(vec2 p,vec2 h,float b){vec2 d=abs(p)-h;return smoothstep(b,-b,d.x)*smoothstep(b,-b,d.y);}
/* the studio as a mirror would see it: a room in the same paint, one long softbox overhead,
   a tall one either side, and the dark line where the wall meets the floor */
vec3 room(vec3 d,float r,vec3 c){
  float up=d.y,hz=exp(-pow((up-.02)/(.10+r*.6),2.));
  vec3 b=c*(mix(.78,1.02,smoothstep(-.6-r,.25+r,up))*mix(1.,.50,smoothstep(.10,.95+r,up))-.34*hz);
  float e=.09+r*2.0,k=0.;
  if(up>.02){vec2 p=d.xz/up;k+=box(p-vec2(-.10+K.x*.35,.30+K.y*.3),vec2(1.55,.36),e*.8)*2.5;k+=box(p-vec2(.2+K.x*.2,-1.1),vec2(1.2,.16),e)*1.0;}
  if(d.x<-.02){vec2 p=vec2(d.z,d.y)/-d.x;k+=box(p-vec2(.35+K.x*.3,.66),vec2(.24,.44),e*2.1)*1.2;}
  if(d.x>.02){vec2 p=vec2(d.z,d.y)/d.x;k+=box(p-vec2(.15+K.x*.2,.60),vec2(.14,.44),e*2.1)*1.0;}
  return b+vec3(k/(1.+r*1.9));}
vec3 KL;float KB;
vec3 cat(vec3 n,vec3 v,float ao){
  vec3 nb=n;
  if(F>2.5&&F<3.5){vec3 q=O*19.;float e=.2,a=ns(q);vec3 g=vec3(ns(q+vec3(e,0,0))-a,ns(q+vec3(0,e,0))-a,ns(q+vec3(0,0,e))-a)/e;g-=dot(g,n)*n;nb=normalize(n-g*.40);n=normalize(n-g*.28);}
  float nv=max(dot(n,v),.001),fr=.04+.96*pow(1.-nv,5.),df=max(dot(nb,KL),0.),sk=.5+.5*nb.y;
  vec3 rf=reflect(-v,n),cc=room(rf,KB,mix(A,C,.55))*fr*mix(.35,1.,ao),col;
  if(F<.5)col=C*(.30+.50*df+.40*sk)*mix(.28,1.,ao)+cc*1.35;
  else if(F<1.5||(F>2.5&&F<3.5)){
    vec3 rb=room(reflect(-v,nb),.40,C);
    col=C*(.18+.20*sk)*mix(.3,1.,ao)+rb*C*(.50+.62*pow(nv,1.4))*mix(.3,1.,ao);
    if(F<2.){float px=length(fwidth(O));vec3 g=O*230.,c=floor(g);vec3 fn=normalize(n+(h33(c)-.5)*.62);
      float sp=pow(max(dot(reflect(-v,fn),KL),0.),26.)*step(.55,h3(c+7.));col+=sp*(C*1.3+.12)*mix(.18,.95,smoothstep(.0085,.0022,px))*ao;}
    col+=cc*(F>2.?.75:1.2);}
  else if(F<2.5){
    vec3 rb=room(reflect(-v,nb),.26,C),dp=pow(max(C,vec3(.002)),vec3(1.+.95*(1.-nv)));
    col=dp*(.14+.18*sk)*mix(.3,1.,ao)+dp*(rb/max(C,vec3(.05))*.60+.22)*mix(.3,1.,ao)*(.52+.78*nv)+cc*1.45;}
  else col=C*(.26+.62*df+.36*sk)*mix(.3,1.,ao)+vec3(.05)*pow(1.-nv,3.);
  return col;}
/* chrome: bright towards the horizon from above, a dark line on it, light coming back off the floor */
vec3 baja(vec3 n,vec3 v,float ao,float r){
  vec3 d=reflect(-v,n);r+=KB*.8;float u=d.y,e=.035+r*1.2,k=0.;
  float sky=mix(.92,.26,smoothstep(.02,.80+r*.3,u)),gnd=mix(.030,.50,smoothstep(.0,-.85,u)),g=mix(gnd,sky,smoothstep(-e,e,u));
  if(u>.02){vec2 p=d.xz/u;k+=box(p-vec2(-.10+K.x*.35,.30+K.y*.3),vec2(1.25,.34),.10+r*1.6)*1.5;}
  if(d.x<-.02){vec2 p=vec2(d.z,d.y)/-d.x;k+=box(p-vec2(.35+K.x*.3,.62),vec2(.22,.46),.08+r*1.4)*.8;}
  vec3 c=vec3(g)*mix(vec3(1.),A/max(max(A.r,max(A.g,A.b)),.12),mix(.34,.10,smoothstep(-.1,.3,u)));
  return (c*vec3(.95,.975,1.)+vec3(k/(1.+r*2.2)))*mix(.30,1.,ao);}
vec3 kaca(vec3 n,vec3 v,float ao){float nv=max(dot(n,v),.001);return mix(vec3(.010,.012,.014),A*.05,.5)+room(reflect(-v,n),.0,A)*(.055+.95*pow(1.-nv,5.))*mix(.4,1.,ao);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*h*k/6.;}
float PX;float aa(float d){return clamp(.5-d/PX,0.,1.);}
float ln(vec2 p,vec2 a,vec2 b){vec2 d=normalize(b-a);return dot(p-a,vec2(d.y,-d.x));}   /* >0 on the right of a->b */
void main(){
  vec3 n=normalize(N),v=normalize(E-W);if(dot(n,v)<0.)n=-n;{vec3 a=dFdx(N),b=dFdy(N);KB=min(.42,sqrt(max(dot(a,a),dot(b,b)))*.85);KB*=smoothstep(.03,.16,KB);}float ao=Q.y;int m=int(Q.x+.5);
  float wv=V.z<0.?1.:smoothstep(V.w,-V.w,distance(gl_FragCoord.xy,V.xy)-V.z);
  int k=m==7?1:0;C=mix(C0[k],C1[k],wv);F=wv>.5?F1[k]:F0[k];A=mix(A0,A1,wv);
  KL=normalize(vec3(-.40+K.x*.3,.82,.52+K.y*.3));
  vec3 col;float sn=T==3?smoothstep(.88,1.02,O.y):1.,gk=1.;
  if(Z==1){o=vec4(m==7||(m!=0&&O.x<.58)?1.:0.,0.,.502,1.);return;}
  if(m==0||m==7){
    col=cat(n,v,ao)+(C*.5+.10)*(k==1?H.y:H.x);
    if(T==3&&m==0){
      vec3 p=O;float az=abs(p.z),xs=J[2]-J[4]*(p.y-J[3]),k=inversesqrt(1.+J[4]*J[4]),w=1.,d=1.;PX=max(length(dFdx(p)),length(dFdy(p)))+1e-5;
      float side=step(.55,abs(U.z))*step(J[15]-.26,az),bar=1.;
      if(side>.5){
        /* the door: its window behind a small vent pane, and the seam round it */
        w=sm(sm(J[0]-p.y,p.y-J[1]+.02,.07),sm((p.x-xs)*k+.165,J[5]+.075-p.x,.08),.08);
        if(J[8]>0.)bar=abs(p.x-J[8]-.22*(p.y-J[0]))-.012;
        d=abs(sm(sm((p.x-xs)*k+.085,J[5]-p.x,.05),sm(J[6]-p.y,p.y-J[1]-.040,.06),.08));
      }else if(U.x>.30&&p.x>J[13]+.4){
        w=sm(sm(J[0]-.005-p.y,p.y-J[1],.09),az-(J[7]-.12*(p.y-J[0])),.13);
        vec2 q=abs(vec2(p.z,p.y-(J[0]+J[9]+J[10])*.5))-vec2(J[11]+.015,(J[0]-J[9]-J[10])*.5-.052);
        d=abs(length(max(q+.03,0.))+min(max(q.x,q.y)+.03,0.)-.03);
      }else if(U.x<-.55)w=sm(sm(J[0]+.16-p.y,p.y-J[1]+.06,.09),az-.46,.10);
      float g=aa(w)*aa(-bar),rb=aa(abs(w-.012)-.019),ch=aa(abs(w-.012)-.0052);
      rb=max(rb,aa(w)*aa(bar));
      float gp=aa(d-.0048),ed=aa(abs(d-.0105)-.0045);
      col*=1.-.78*gp;col+=ed*C*.12;
      if(U.x>.30&&p.x>J[13]+.4&&p.y<J[0]-.06){
        /* the face: a dark panel with bright bars, and a drop of paint for a badge */
        vec2 q=vec2(p.z,p.y-J[9]),e=abs(q)-vec2(J[11],J[10])+.055;float gr=length(max(e,0.))+min(max(e.x,e.y),0.)-.055,yy=fract(q.y/J[10]*2.+.5)-.5;
        col=mix(col,vec3(.010)+room(reflect(-v,n),.5,A)*.03,aa(gr));col=mix(col,baja(normalize(n+vec3(0,yy*2.2,0)),v,1.,.10),aa(gr+.018)*aa(abs(yy)*J[10]*.5-J[10]*.07));
        col=mix(col,baja(normalize(n+vec3(0,q.y*2.,q.x*.5)),v,1.,.06),aa(abs(gr-.004)-.0085));
        q=vec2(az,p.y-J[14]);float h=clamp(q.y/.085,0.,1.),dr=min(length(q)-.034,max(q.x-.034*(1.-h),max(-q.y,q.y-.085)));
        col=mix(col,vec3(.02),aa(dr-.006)*.6);col=mix(col,baja(normalize(n+vec3(0,q.y*6.,p.z*8.)),v,1.,.06)*1.15,aa(dr));}
      col=mix(col,vec3(.012)+room(reflect(-v,n),.6,A)*.03,rb);col=mix(col,baja(n,v,1.,.08),ch*.95);
      if(g>0.)col=mix(col,kaca(n,v,1.),g*(1.-ch));gk=1.-g;
    }
  }else if(m==1)col=baja(n,v,ao,.05);
  else if(m==2){float nv=max(dot(n,v),.001);col=vec3(.013)*(.6+.8*(.5+.5*n.y))*ao+room(reflect(-v,n),.7,A)*(.025+.20*pow(1.-nv,5.))*ao;}
  else if(m==3)col=kaca(n,v,ao);
  else if(m==4){float nv=max(dot(n,v),.001);vec3 r=room(reflect(-v,n),.0,A);float f=.5+.5*sin(O.z*150.);col=vec3(.62,.64,.62)*(.52+.30*f*smoothstep(.02,.005,fwidth(O.z)))+r*(.10+.9*pow(1.-nv,4.));}
  else if(m==5){float nv=max(dot(n,v),.001);col=vec3(.30,.012,.010)*(.7+.6*n.y)+room(reflect(-v,n),0.,A)*(.05+.9*pow(1.-nv,5.));}
  else if(m==6){float df=max(dot(n,KL),0.);col=vec3(.030,.026,.024)*(.4+.8*df+.4*n.y)*ao;}
  else{float nv=max(dot(n,v),.001);vec3 c=PAL[m-9];col=c*(.34+.62*max(dot(n,KL),0.)+.34*(.5+.5*n.y))*mix(.35,1.,ao)+room(reflect(-v,n),.5,A)*.05;}
  if(S>0.&&m!=5&&m!=4){float q=(n.y-1.+S*.42+(ns(O*4.1)-.5)*.40)*sn+(sn-1.),w=fwidth(q)+.035,s=smoothstep(-w,w,q-.06)*gk;col*=1.-.42*smoothstep(-.10,.05,q)*step(.001,sn)*gk;
    vec3 b=normalize(n+(vec3(ns(O*13.),ns(O*13.+9.),ns(O*13.+31.))-.5)*.30);col=mix(col,vec3(.80,.87,.96)*(.50+.56*max(dot(b,KL),0.))*mix(.75,1.,ao)*mix(.80,1.,smoothstep(.05,.22,q)),s);}
  col*=L;
  /* roll the highlights off without turning the paint into another paint */
  float mx=max(col.r,max(col.g,col.b));if(mx>.8){float t=.8+.2*(1.-exp(-(mx-.8)/.2));col=mix(col*(t/mx),vec3(t),clamp((mx-1.)*.30,0.,.9));}
  col=mix(col*12.92,1.055*pow(max(col,vec3(0.)),vec3(1./2.4))-.055,step(vec3(.0031308),col));
  o=vec4(col,1.);}`;
/* the soft shadow it stands in */
var VG=`#version 300 es
precision highp float;layout(location=0)in vec2 p;uniform mat4 VP;uniform vec4 G;out vec2 U;void main(){U=p*.5+.5;vec2 q=p*G.w;gl_Position=VP*vec4(q.x*G.x+q.y*G.y,G.z,-q.x*G.y+q.y*G.x,1.);}`;
var FG=`#version 300 es
precision highp float;in vec2 U;out vec4 o;uniform sampler2D T;uniform float D;void main(){o=vec4(0.,0.,0.,texture(T,U).r*D);}`;

var HM=1;
function mul(a,b){ var o=[],i,j; for(i=0;i<4;i++) for(j=0;j<4;j++) o[i*4+j]=a[j]*b[i*4]+a[4+j]*b[i*4+1]+a[8+j]*b[i*4+2]+a[12+j]*b[i*4+3]; return o; }
function persp(f,as,n,z){ f=1/Math.tan(f/2); return [f/as,0,0,0, 0,f,0,0, 0,0,(z+n)/(n-z),-1, 0,0,2*z*n/(n-z),0]; }

/* everything a shape needs, as plain arrays */
function bentuk(k,hari,hemat){
  HM=hemat?1.25:1;
  var m=new Mesh(), o=OB[k](m,hari), n=m.n, N=new Float32Array(n*3), I=new Uint32Array(m.i), p=m.p, i, a, b, c, l, x, y, z;
  for(i=0;i<I.length;i+=3){ a=I[i]*3; b=I[i+1]*3; c=I[i+2]*3;
    var ux=p[b]-p[a], uy=p[b+1]-p[a+1], uz=p[b+2]-p[a+2], vx=p[c]-p[a], vy=p[c+1]-p[a+1], vz=p[c+2]-p[a+2]; x=uy*vz-uz*vy; y=uz*vx-ux*vz; z=ux*vy-uy*vx;
    N[a]+=x;N[a+1]+=y;N[a+2]+=z;N[b]+=x;N[b+1]+=y;N[b+2]+=z;N[c]+=x;N[c+1]+=y;N[c+2]+=z; }
  /* see-through corners go last, to be drawn over the rest */
  var A=[], B=[]; for(i=0;i<I.length;i+=3) (m.q[I[i]*3]===8?B:A).push(I[i],I[i+1],I[i+2]); I=new Uint32Array(A.concat(B)); o.na=A.length;
  var V=new Float32Array(n*9), lo=1e9;
  for(i=0;i<n;i++){ x=m.m[i*3]; y=m.m[i*3+1]; z=m.m[i*3+2]; if(!x&&!y&&!z){ x=N[i*3]; y=N[i*3+1]; z=N[i*3+2]; } l=hy(x,y,z)||1; V.set([p[i*3],p[i*3+1],p[i*3+2],x/l,y/l,z/l,m.q[i*3],m.q[i*3+1],m.q[i*3+2]],i*9); lo=min(lo,p[i*3+1]); }
  /* footprint: every corner darkens the ground under it, more the lower it is */
  var Z=112, g=new Float32Array(Z*Z), h, H=o.W||4.4, t, r;
  for(i=0;i<n;i++){ x=(p[i*3]/H+.5)*Z|0; y=(p[i*3+2]/H+.5)*Z|0; if(x>=0&&y>=0&&x<Z&&y<Z) g[y*Z+x]=max(g[y*Z+x],Math.exp(-(p[i*3+1]-lo)*(o.sf||1.1))); }
  for(r=0;r<4;r++) for(t=0;t<2;t++){ h=new Float32Array(Z*Z); for(y=0;y<Z;y++) for(x=0;x<Z;x++){ var s=0,w=0,d; for(d=-4;d<=4;d++){ var X=t?x:x+d, Y=t?y+d:y; if(X>=0&&Y>=0&&X<Z&&Y<Z) s+=g[Y*Z+X]; w++; } h[y*Z+x]=s/w; } g=h; }
  h=new Uint8Array(Z*Z); s=0; for(i=0;i<Z*Z;i++) s=max(s,g[i]); for(i=0;i<Z*Z;i++) h[i]=pow(g[i]/s,1.15)*255;
  var cY=cos(o.yaw), sY=sin(o.yaw), cP=cos(o.pit), sP=sin(o.pit), x0=1e9, x1=-1e9, v0=1e9, v1=-1e9;
  var vm=-1e9; for(i=0;i<n;i++){ var X=p[i*3]*o.s, Y=(p[i*3+1]+(o.y||0))*o.s, Zz=p[i*3+2]*o.s, wx=cY*X+sY*Zz, wz=-sY*X+cY*Zz, v=cP*Y-sP*wz; if(o.badan&&i>=o.badan){ vm=max(vm,v); continue; } x0=min(x0,wx); x1=max(x1,wx); v0=min(v0,v); v1=max(v1,v); }
  if(vm>v1) v1+=(vm-v1)*.62;   /* what is on the roof may stand a little into the headline */
  o.bx=(x0+x1)/2; o.bw=(x1-x0)*1.05; o.bh=(v1-v0)*1.04; o.b0=v0; o.mid=o.mid||(v0+v1)/2;
  o.v=V; o.i=I; o.t=h; o.Z=Z; o.lo=lo; o.W=H; o.n=I.length; o.verts=n; return o;
}
/* ---------- the stage itself ----------
   The page owns the colour and the clock; this draws what it is told, when it is told. The
   stylesheet decides where the object stands: it fills the empty box .obj. */
var J0=new Float32Array(16);
function Panggung(cv,box){
  var gl=cv.getContext("webgl2",{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:"high-performance",failIfMajorPerformanceCaveat:true}); if(!gl) return null;   /* drawn by the processor: the page shows the still instead */
  function prog(a,b){ var p=gl.createProgram(); [[gl.VERTEX_SHADER,a],[gl.FRAGMENT_SHADER,b]].forEach(function(x){ var s=gl.createShader(x[0]); gl.shaderSource(s,x[1]); gl.compileShader(s); gl.attachShader(p,s); }); gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error("gl "+(gl.getProgramInfoLog(p)||"")); var u={}, n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS), i; for(i=0;i<n;i++){ var f=gl.getActiveUniform(p,i); u[f.name.replace("[0]","")]=gl.getUniformLocation(p,f.name); } return {p:p,u:u}; }
  var P1=prog(VS,FS), P2=prog(VG,FG), quad=gl.createVertexArray();
  gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  function load(o){
    o.vao=gl.createVertexArray(); gl.bindVertexArray(o.vao); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,o.v,gl.STATIC_DRAW);
    [[0,3,0],[1,3,12],[2,3,24]].forEach(function(q){ gl.enableVertexAttribArray(q[0]); gl.vertexAttribPointer(q[0],q[1],gl.FLOAT,false,36,q[2]); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,o.i,gl.STATIC_DRAW); gl.bindVertexArray(null);
    o.tex=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,o.tex); gl.pixelStorei(gl.UNPACK_ALIGNMENT,1); gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,o.Z,o.Z,0,gl.RED,gl.UNSIGNED_BYTE,o.t);
    [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(function(q){ gl.texParameteri(gl.TEXTURE_2D,q[0],q[1]); });
    o.v=o.i=o.t=null; return o;
  }
  var st={yaw:0,pit:0,x:0,d:0,z:1,nod:0,a:[.5,.5,.5],a0:null,c:[[.5,.5,.5],[.5,.5,.5]],c0:null,f:[0,0],f0:null,h:[0,0],snow:0,light:1,kx:0,ky:0,wave:null,sh:.62,q:1}, W=0,H=0,cx=0,cy=0,U=1;
  function size(){ W=cv.clientWidth; H=cv.clientHeight; var a=cv.getBoundingClientRect(), b=box.getBoundingClientRect(); cx=b.left-a.left+b.width/2; cy=b.bottom-a.top; box._w=b.width; box._h=b.height; }
  function draw(o,pilih){
    if(!o||!W||!H) return;
    var D=Math.min(2,window.devicePixelRatio||1)*st.q; if(W*H*D*D>2.8e6) D=Math.sqrt(2.8e6/(W*H));
    var w=Math.round(W*D), h=Math.round(H*D); if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; }
    gl.viewport(0,0,w,h); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    /* U: pixels to one unit, so the object fills its box whatever the window is */
    U=Math.min(box._w/o.bw, box._h/o.bh)*st.z;
    var dist=9.6, t=H/(2*U*dist), as=w/h, n=1, z=60, y=o.yaw+st.yaw, pt=o.pit+st.pit, s=o.s, my=o.mid, cY=Math.cos(y), sY=Math.sin(y), cp=Math.cos(pt), sp=Math.sin(pt), cr=Math.cos(o.pit),
        tx=(cx-o.bx*U)/W*2-1, ty=1-(cy-(cr*my-o.b0)*U)/H*2, d=st.d, X=cY*d+st.x, Z=-sY*d, oy=(o.y||0)*s, cn=Math.cos(st.nod), sn=Math.sin(st.nod);
    /* a lens shift, not a moved camera: the object keeps its own perspective wherever it stands */
    var PR=[1/(t*as),0,0,0, 0,1/t,0,0, -tx,-ty,(z+n)/(n-z),-1, 0,0,2*z*n/(n-z),0], VW=[1,0,0,0, 0,cp,sp,0, 0,-sp,cp,0, 0,-my*cp,-dist-my*sp,1], VP=mul(PR,VW), eye=[0,my+sp*dist,cp*dist],
        Mx=[s*cY*cn,s*sn,-s*sY*cn,0, -s*cY*sn,s*cn,s*sY*sn,0, s*sY,0,s*cY,0, X,oy,Z,1], Rm=[cY*cn,sn,-sY*cn, -cY*sn,cn,sY*sn, sY,0,cY];
    gl.useProgram(P2.p); gl.bindVertexArray(quad); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.uniformMatrix4fv(P2.u.VP,false,mul(VP,[1,0,0,0,0,1,0,0,0,0,1,0,X,0,Z,1])); gl.uniform4f(P2.u.G,cY,sY,o.lo*s+oy-.01,o.W*s*.5); gl.uniform1f(P2.u.D,st.sh); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,o.tex); gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
    gl.useProgram(P1.p); gl.bindVertexArray(o.vao); var u=P1.u, wv=st.wave;
    gl.uniformMatrix4fv(u.M,false,Mx); gl.uniformMatrix4fv(u.VP,false,VP); gl.uniformMatrix3fv(u.R,false,Rm);
    var r2=function(a){ return a[0].concat(a[1]); }; gl.uniform3fv(u.C1,r2(st.c)); gl.uniform3fv(u.C0,r2(wv&&st.c0||st.c)); gl.uniform3fv(u.A1,st.a); gl.uniform3fv(u.A0,wv&&st.a0||st.a); if(u.J) gl.uniform1fv(u.J,o.j||J0); if(u.H) gl.uniform2f(u.H,st.h[0]*st.h[0],st.h[1]*st.h[1]); gl.uniform1i(u.Z,pilih?1:0); gl.uniform3fv(u.E,eye); gl.uniform1fv(u.F1,st.f); gl.uniform1fv(u.F0,wv&&st.f0||st.f); gl.uniform1f(u.S,st.snow); gl.uniform1f(u.L,st.light); gl.uniform2f(u.K,st.kx,st.ky); gl.uniform1i(u.T,o.kind||0);
    if(wv) gl.uniform4f(u.V,wv[0]*D,h-wv[1]*D,wv[2]*D,wv[3]*D); else gl.uniform4f(u.V,0,0,-1,1);
    if(u.PAL) gl.uniform3fv(u.PAL,PAL);
    gl.drawElements(gl.TRIANGLES,o.na,gl.UNSIGNED_INT,0);
    if(o.n>o.na){ gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.enable(gl.CULL_FACE); [gl.FRONT,gl.BACK].forEach(function(f){ gl.cullFace(f); gl.drawElements(gl.TRIANGLES,o.n-o.na,gl.UNSIGNED_INT,o.na*4); }); gl.disable(gl.CULL_FACE); gl.depthMask(true); gl.disable(gl.BLEND); }
    gl.bindVertexArray(null);
  }
  /* which part lies under this point: the picture is drawn once more with the parts numbered,
     one pixel is read, and the real one is put back before the browser shows either */
  function bagian(o,x,y){ var q=new Uint8Array(4), D=cv.width/W; draw(o,true); gl.readPixels(Math.round(x*D),Math.round(cv.height-1-y*D),1,1,gl.RGBA,gl.UNSIGNED_BYTE,q); draw(o); return q[3]<250||q[2]!==128?-1:q[0]>127?1:0; }
  return {st:st, bagian:bagian, draw:draw, load:load, size:size, gl:gl, unit:function(){ return U; }};
}
/* ---------- what the page talks to ---------- */
var PAL=new Float32Array([.016,.080,.032, .085,.036,.015, .46,.32,.16, .56,.012,.010, .80,.78,.74, .30,.150,.062, .46,.29,.15, .70,.42,.060, .010,.115,.40, .62,.20,.26, .10,.30,.045, .12,.05,.30]);
function eo(t){ return 1-Math.pow(1-t,3.4); }
function giTiga(o){
  var P; try{ P=Panggung(o.cv,o.box); }catch(e){ if(window.console) console.warn(String(e).slice(0,300)); } if(!P) return null;
  var st=P.st, box=o.box, calm=o.calm, siap={}, minta={}, ob=null, want="", mau="", kerja=null, an=null, vy=0, vp=0, drag=null, kx=0, ky=0, beku=null, lama=0, lambat=0, macet=0, hari=o.hari||"", snow=0, hilang=false;
  function jadi(k,d){ siap[k]=P.load(d); minta[k]=0; if(mau===k) masuk(k); }
  function buat(k){
    if(siap[k]||minta[k]) return; minta[k]=1;
    if(kerja===null) try{ kerja=new Worker("/tiga.js"); kerja.onmessage=function(e){ jadi(e.data.k,e.data.o); }; kerja.onerror=function(){ kerja=false; Object.keys(minta).forEach(function(k){ if(minta[k]) setTimeout(function(){ jadi(k,bentuk(k,hari,o.hemat)); },0); }); }; }catch(e){ kerja=false; }
    if(kerja) kerja.postMessage([k,hari,o.hemat]); else setTimeout(function(){ jadi(k,bentuk(k,hari,o.hemat)); },0);
  }
  /* one leaves, the next arrives: what has wheels drives, the rest are turned in on their stand */
  function masuk(k){
    /* until the new one is on, the old one leaves in the paint it had */
    if(ob && ob!==siap[k] && !beku) beku={c:st.c,f:st.f};
    mau=k; if(!siap[k]) return buat(k); if(want===k){ if(ob===siap[k]) beku=null; return; } want=k;
    st.yaw=0; st.pit=0; vy=0;
    if(calm||!ob&&o.diam){ ob=siap[k]; beku=null; st.x=st.d=st.nod=0; an=null; if(o.siap) o.siap(k); return o.gerak(); }
    var far=P.wide(siap[k]), old=ob, t0=0, D=old?380:0, roda=siap[k].kind===3, lama=old&&old.kind===3, E=roda?1500:1000;
    an=function(t){
      if(!t0) t0=t; var a=t-t0, q;
      if(a<D){ q=a/D; q=q*q; if(lama) st.d=q*(P.wide(old)+2.4); else st.x=q*(P.wide(old)+1.6); st.yaw=lama?0:q*1.2; return; }
      if(ob!==siap[k]||!an.i){ ob=siap[k]; beku=null; an.i=1; st.x=st.d=0; if(o.siap) o.siap(k); }
      a=(a-D)/E; if(a>=1){ st.x=st.d=st.nod=st.yaw=0; an=null; return; }
      q=eo(a);
      if(roda){ st.d=-(1-q)*(far+3); st.nod=-.030*Math.sin(Math.min(1,Math.max(0,(a-.42)/.58))*PI)*(1-a*.35); }
      else { st.x=-(1-q)*(far+1.2); st.yaw=-(1-q)*2.6; }
    };
    o.gerak();
  }
  P.wide=function(b){ return o.cv.clientWidth/Math.max(1,Math.min(box._w/b.bw,box._h/b.bh))*.62; };
  box.addEventListener("pointerdown",function(e){ if(e.button) return; drag={x:e.clientX,y:e.clientY,t:e.timeStamp,t0:e.timeStamp,s:0,id:e.pointerId}; vy=0; try{ box.setPointerCapture(e.pointerId); }catch(x){} box.classList.add("pegang"); if(an&&an.i){ an=null; st.x=st.d=st.nod=0; } });
  box.addEventListener("pointermove",function(e){ if(!drag||e.pointerId!==drag.id) return; var dx=e.clientX-drag.x, dy=e.clientY-drag.y, dt=Math.max(1,e.timeStamp-drag.t); drag.s+=Math.abs(dx)+Math.abs(dy); drag.x=e.clientX; drag.y=e.clientY; drag.t=e.timeStamp; if(drag.s<5) return; var k=3.4/box._w; st.yaw+=dx*k; vy=vy*.5+.5*dx*k/dt; if(e.pointerType==="mouse") st.pit=Math.max(-.10,Math.min(.55,st.pit+dy*.0022)); o.gerak(); });
  function lepas(e){ if(!drag||e.pointerId!==drag.id) return; if(e.timeStamp-drag.t>70) vy=0; var d=drag, a; drag=null; box.classList.remove("pegang"); o.gerak();
    /* a tap on the truck chooses the part it landed on */
    if(e.type==="pointerup" && d.s<5 && e.timeStamp-d.t0<450 && ob && ob.dua && o.ketuk){ a=o.cv.getBoundingClientRect(); a=P.bagian(ob,e.clientX-a.left,e.clientY-a.top); if(a>=0) o.ketuk(a); } }
  box.addEventListener("pointerup",lepas); box.addEventListener("pointercancel",lepas);
  if(!calm && matchMedia("(hover:hover)").matches) o.stage.addEventListener("pointermove",function(e){ if(e.pointerType!=="mouse") return; kx=(e.clientX/innerWidth-.5)*1.5; ky=(e.clientY/innerHeight-.5)*1.1; o.gerak(); });
  o.cv.addEventListener("webglcontextlost",function(e){ e.preventDefault(); hilang=true; if(o.gagal) o.gagal(); });
  P.size();
  return {
    benda:masuk, sedia:buat, st:st, ukur:function(){ P.size(); o.gerak(); },
    /* a coat: a = the studio, c = the paint on each of the two parts, f = how each is finished */
    warna:function(k){ st.a=k.a; st.c=k.c; st.f=k.f; st.wave=null; },
    banjir:function(k0,k,w){ st.a0=k0.a; st.c0=k0.c; st.f0=k0.f; st.a=k.a; st.c=k.c; st.f=k.f; st.wave=w; },
    kedip:function(b){ if(calm) return; st.h[b]=1; st.h[1-b]=0; o.gerak(); },
    salju:function(v){ snow=v; o.gerak(); }, redup:function(v){ st.light=v; o.gerak(); },
    gerak:function(t){
      if(hilang) return false; var raw=t-(lama||t), dt=Math.min(50,raw), busy=false; lama=t;
      if(an){ an(t); busy=true; }
      if(!drag && Math.abs(vy)>.00002){ st.yaw+=vy*dt; vy*=Math.pow(.9955,dt); busy=true; }
      var a=kx-st.kx, b=ky-st.ky; if(Math.abs(a)+Math.abs(b)>.003){ st.kx+=a*Math.min(1,dt*.006); st.ky+=b*Math.min(1,dt*.006); busy=true; }
      if(Math.abs(snow-st.snow)>.002){ st.snow+=(snow-st.snow)*Math.min(1,dt*(calm?1:.0009)); busy=true; }
      if(st.h[0]+st.h[1]>0){ st.h[0]=Math.max(0,st.h[0]-dt/620); st.h[1]=Math.max(0,st.h[1]-dt/620); busy=true; }
      var c=st.c, f=st.f; if(beku){ st.c=beku.c; st.f=beku.f; } P.draw(ob); st.c=c; st.f=f;
      /* a weak graphics card: fewer pixels rather than fewer frames, and when even that crawls, the still */
      if(busy && raw>34){ if(raw>400) macet++; if((++lambat>(raw>90?2:7) || macet>1) && st.q>.45){ st.q=raw>90?.4:st.q*.72; lambat=macet=0; } else if(st.q<.45 && raw>75 && (lambat>9 || macet>1)){ hilang=true; if(o.gagal) o.gagal(); return false; } } else{ macet=0; if(lambat>0) lambat-=.5; }
      if(!busy) lama=0; return busy;
    }
  };
}
if(typeof document==="undefined") onmessage=function(e){ var o=bentuk(e.data[0],e.data[1],e.data[2]); postMessage({k:e.data[0],o:o},[o.v.buffer,o.i.buffer,o.t.buffer]); };
else window.giTiga=giTiga;
})();
