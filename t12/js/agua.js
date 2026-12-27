// Teste 12 - agua: reflexo do vale, profundidade, luz atravessando o labio, seixos e caustica no raso, espuma
import * as THREE from 'three';import {U,LUZ} from './luz.js';import {malha,CP,SUBIDA} from './onda.js';
export function agua(T){const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...U,tE:{value:T.espuma},tO:{value:T.ondul},tS:{value:T.seixo},uDbg:{value:0}},
vertexShader:`attribute vec3 posB,nrmB;attribute vec4 aux;attribute vec2 aux2;uniform float uM,uT,uX;uniform sampler2D tE;varying vec3 wp,vn;varying vec4 vA;varying vec3 vB;
void main(){vec3 p=mix(position,posB,uM);vn=normalize(mix(normal,nrmB,uM));float arc=mix(aux.x,aux.y,uM);float mo=smoothstep(-1.2,-4.2,p.x)*smoothstep(-150.,-30.,p.x);vA=vec4(arc,aux.z,aux.w,mo);vB=vec3(aux2,p.x);
 // o monte de espuma ferve
 float zona=mo*smoothstep(9.5,6.5,p.z)*smoothstep(-13.,-2.,p.z)*step(.05,p.y+smoothstep(9.,7.,p.z)*.1);
 if(zona>0.){vec2 q=vec2(p.x+uX,p.z*1.0+p.y*.9);float a=textureLod(tE,q*vec2(.055,.075)+vec2(uT*.05,-uT*.16),1.).a,b=textureLod(tE,q*vec2(.15,.19)+vec2(-uT*.10,-uT*.31),1.).a;float a2=textureLod(tE,q*vec2(.055,.075)+vec2(uT*.05,-uT*.16),4.6).a,b2=textureLod(tE,q*vec2(.15,.19)+vec2(-uT*.10,-uT*.31),4.).a;p+=vn*zona*((mix(a,a2,.8)-.42)*3.2+(mix(b,b2,.75)-.45)*1.7)*mix(.5,1.,smoothstep(0.,2.5,p.y));}
 if(aux.w>1.5&&aux.w<2.5){float cd=smoothstep(.5,3.4,arc-aux2.x);float b=textureLod(tE,vec2((p.x+uX)*.10,arc*.10-uT*.5),4.).a;p.z+=(b-.45)*.9*cd;}
 wp=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
fragmentShader:`precision highp float;varying vec3 wp,vn;varying vec4 vA;varying vec3 vB;uniform sampler2D tE,tO,tS,uSh;uniform mat4 uShM;uniform float uShK;uniform vec4 uPe;uniform float uDbg;${LUZ}
vec2 nt(vec2 u){vec2 a=texture2D(tO,u).rg*2.-1.;return a;}
void main(){vec3 V=normalize(cameraPosition-wp),N=normalize(vn);float ds=distance(cameraPosition,wp);float arc=vA.x,tp=vA.z,mo=vA.w,top=vB.x,s=wp.x;
 bool cort=tp>1.5&&tp<2.5;bool fora=tp>=2.5;
 vec3 Ng=N;float lado=dot(N,V);if(lado<0.){N=-N;}
 float ingr=clamp(1.-abs(Ng.y),0.,1.);float up=${SUBIDA.toFixed(2)};
 vec2 q=vec2(s+uX,arc-up*uT);
 // tres camadas de ondinhas; na parede elas se esticam para cima (fios)
 float est=mix(1.,.40,smoothstep(.12,.75,ingr));
 vec2 g=nt(q*vec2(.055,.055*est)+vec2(.011,.006)*uT)*.62+nt(q.yx*vec2(.17*est,.17)+vec2(-.021,.017)*uT)*.50+nt(q*vec2(.61,.61*est)+vec2(.05,-.04)*uT)*.42;
 float am=mix(.066,.105,ingr)*(fora?1.25:1.);if(!fora&&arc<0.)am*=mix(1.,1.55,smoothstep(4.,16.,-arc));
 vec3 Tx=normalize(vec3(1.,0.,0.)-N*N.x),Bx=cross(N,Tx);vec3 n=normalize(N+(Tx*g.x+Bx*g.y)*am*2.0);
 float nv=clamp(dot(n,V),0.,1.),fr=.02+.98*pow(1.-nv,5.);fr*=mix(1.,.72,smoothstep(20.,140.,ds));
 // sombra do surfista
 float sh=1.;{vec4 c=uShM*vec4(wp,1.);vec2 u=c.xy;if(u.x>.01&&u.x<.99&&u.y>.01&&u.y<.99&&c.z>0.){float a=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++)a+=texture2D(uSh,u+(vec2(i,j)-1.5)*.0042).a;sh=1.-uShK*.88*a/16.;}}
 // reflexo
 vec3 R=reflect(-V,n);float lod=clamp(log2(1.+ds*.05),0.,3.5)+smoothstep(.015,.20,ingr)*3.2;vec3 rc;
 {vec3 r=R;r.y=abs(r.y)*.985+.012;float pl0=smoothstep(.01,.16,ingr);rc=mix(pano(normalize(r),lod),pano(normalize(vec3(r.x,abs(r.y)+.16,r.z)),4.6)*vec3(.62,.80,.86),pl0);}
 vec3 verde=vec3(.009,.062,.088),fundo=vec3(.004,.027,.042);
 if(!fora&&R.z<-.05&&wp.z>0.){float k=(wp.z+.2)/-R.z,yh=wp.y+R.y*k,xh=wp.x+R.x*k;float H=vB.y*smoothstep(330.,140.,abs(xh))*(xh<-3.?.72:1.);float hit=smoothstep(H+.35,H-.35,yh);vec3 pw=mix(fundo*1.5,verde*2.1,clamp(yh/max(H,.1),0.,1.));pw=mix(pw,vec3(1.05),smoothstep(3.,-11.,xh+(texture2D(tE,vec2(wp.x+uX,wp.z)*.05).a-.45)*9.)*.42);rc=mix(rc,pw,hit);}
 if(R.y<0.&&ingr>.5&&!fora)rc=mix(rc,fundo*2.2,smoothstep(0.,-.5,R.y)*.8);
 // corpo da agua
 float perf=smoothstep(.0,.55,abs(lado));float ndl=dot(N,uSol);ndl=mix(abs(ndl)*.5,max(ndl,0.),perf);float alt=clamp(arc/max(top,1.),0.,1.);
 float esp=vA.y;if(fora)esp=mix(.12,3.,smoothstep(top+.1,top+2.4,arc));
 vec3 corpo=mix(fundo,verde,smoothstep(.10,.95,alt)*(tp<1.5?1.:.55)*(1.-mo));
 corpo*=(.45+.95*ndl*sh+.35*smoothstep(-.2,.8,Ng.y));
 // veios de luz na parede
 float fio=texture2D(tE,q*vec2(.085,.022)).a,fio2=texture2D(tE,q*vec2(.31,.040)+.17).a,fio3=texture2D(tE,q*vec2(.93,.085)+.53).a;float par=smoothstep(.15,.6,ingr);float fis=(fio*.50+fio2*.32+fio3*.18*smoothstep(45.,12.,ds));corpo*=mix(1.,.40+1.28*fis,par);
 // fundo de seixos
 float D=2.6*smoothstep(43.,27.,wp.z)*smoothstep(-37.,-27.,wp.z)+.02;vec3 rf=refract(-V,n,.752);
 if(!cort&&rf.y<-.08&&mo<.98){float pr=min((wp.y+D)/-rf.y,30.);vec3 h=wp+rf*pr;vec2 f=vec2(h.x+uX,h.z);vec3 pd=pow(texture2D(tS,f*.16).rgb,vec3(2.2))*1.15;pd=mix(vec3(dot(pd,vec3(.333)))*vec3(1.,1.,.92)*.4+vec3(.10,.11,.10),pd,.50);float c1=texture2D(tE,f*.135+vec2(uT*.031,uT*.022)).b,c2=texture2D(tE,f*.112+vec2(-uT*.027,uT*.035)+.4).b;float ca=min(c1,c2)*2.1+.30*(c1+c2)*.5;ca*=smoothstep(60.,8.,ds);
  vec3 lz=cSOL*.36*(.60+.62*ca)*mix(.35,1.,sh)+cCEU*.45;vec3 ab=exp(-pr*vec3(.60,.200,.185));float col=1.-exp(-pr*.17);corpo=mix(corpo,pd*lz*ab+vec3(.006,.074,.088)*col*(.55+.5*sh),smoothstep(5.,.4,wp.y)*(1.-smoothstep(.10,.42,ingr))*smoothstep(.08,.40,-rf.y)*(1.-mo));}
 // luz atravessando o labio
 vec3 tr=exp(-esp*vec3(3.6,.62,.95));vec3 atr=pano(normalize(-V+n*.22),2.5);float costas=pow(clamp(dot(-V,uSol)*.5+.5,0.,1.),2.);
 float fino=exp(-esp*.55)*(1.-mo);corpo+=tr*(atr*.42+cSOL*.05+cSOL*.34*costas)*vec3(.44,.86,.98)*fino*mix(.78,.30+1.05*fis,par);
 corpo+=vec3(.008,.056,.068)*smoothstep(.40,1.,alt)*(tp<1.5?1.:0.)*(1.-mo)*(.25+1.2*fis);
 // escuro dentro do tubo
 float dent=smoothstep(9.5,2.,s)*smoothstep(-6.,-1.,s)*(tp<1.5?1.:0.)*smoothstep(0.,1.2,arc);corpo*=1.-.42*dent;rc*=1.-.45*dent;
 // brilho do sol
 vec3 Hh=normalize(V+uSol);float nh=max(dot(n,Hh),0.);float pl=1.-smoothstep(.10,.45,ingr);float sp=pow(nh,900.)*8.*pl+pow(max(dot(normalize(mix(N,n,.35)),Hh),0.),26.)*.045*(1.-pl)+pow(nh,40.)*.018;sp*=step(0.,dot(N,uSol))*sh*(1.-.8*dent);
 vec3 c=mix(corpo,rc,fr)+cSOL*sp*(.10+min(fr,.35)*2.2);
 // ESPUMA
 vec2 fq=vec2(s+uX,arc-up*uT);vec4 e1=texture2D(tE,fq*vec2(.105,.085)),e2=texture2D(tE,fq*vec2(.27,.23)+.31);float lace=max(e1.r,e2.r*.75),bub=e2.g;float fo=0.;
 float perto=smoothstep(16.,3.,s),thr=.5;
 if(tp<1.5){float dl=max(top-arc,0.);float w=mix(.02,.34,perto*perto);fo=max(fo,smoothstep(w,0.,dl-(e2.a-.45)*.7*perto)*perto*perto*.85);
   // renda que sobe do pe da onda perto da espuma
   float pe=smoothstep(1.6,-3.4,s+(e1.a-.45)*4.)*smoothstep(-9.,-1.,arc);fo=max(fo,pe*(.55+.9*lace));
   float imp=smoothstep(3.2,-1.2,s+(e2.a-.45)*3.)*smoothstep(-4.2,-1.4,arc)*smoothstep(1.8,.0,arc);fo=max(fo,imp*(1.1+bub));
   }
 if(cort){float v=texture2D(tE,vec2(q.x*.30,arc*.10-uT*.55)).a,v2=texture2D(tE,vec2(q.x*.9,arc*.22-uT*.9)).g;float dq=clamp((arc-top)/3.6,0.,1.);float fi=texture2D(tE,vec2(q.x*.62,arc*.045-uT*.32)).a,fi2=texture2D(tE,vec2(q.x*1.7+.3,arc*.09-uT*.62)).a;
   float t1=texture2D(tE,vec2(q.x*2.7,arc*.030-uT*.20)).a,t2=texture2D(tE,vec2(q.x*6.3+.4,arc*.055-uT*.34)).a;thr=t1*.55+t2*.45;float ras=fi*.42+fi2*.28+thr*.30;fo=smoothstep(.60-.30*dq,.82-.24*dq,ras+v2*.10)*(.30+.62*dq);if(thr*.55+fi2*.45<.10+.40*dq*dq+.26*smoothstep(.6,4.4,s)*smoothstep(0.,.35,dq)&&dq>.03)discard;}
 if(fora){float d=arc-top;fo=max(fo,smoothstep(mix(.05,1.1,perto*perto),0.,d-(e2.a-.45)*1.1*perto)*perto*perto*.9);
   float tras=smoothstep(9.,-6.,s+(e1.a-.5)*10.)*smoothstep(-160.,-15.,s);fo=max(fo,tras*lace*1.15*smoothstep(-32.,-6.,wp.z));}
 if(mo>0.){float z0=smoothstep(9.8,7.2,wp.z+(e1.a-.45)*3.4);float cheio=z0*smoothstep(-20.,-5.,wp.z+(e1.a-.5)*8.);float vel=smoothstep(-170.,-14.,s);fo=max(fo,mo*cheio*mix(lace*.9,1.15+.4*bub,vel));fo=max(fo,mo*lace*.9*smoothstep(-34.,-12.,wp.z)*z0*vel);}
 // rastro da prancha vem em malha propria
 if(fo>.003){float al=clamp(fo,0.,1.);al=smoothstep(.0,1.,al*(1.05+.35*bub));
  // relevo da espuma: tres escalas, com inclinacao tirada da propria altura
  vec2 b0=cort?vec2(q.x*2.6,arc*.30-uT*1.9):mo>.12?(abs(N.x)>.62?vec2(wp.z*1.0+uX,wp.y*1.05-uT*1.7):vec2(q.x,wp.z*.95+wp.y*1.05-uT*1.7)):fq;const vec2 ex=vec2(.006,0.),ey=vec2(0.,.006);
  vec2 k1=b0*vec2(.115,.13),k2=b0*vec2(.31,.34)+.37,k3=b0*vec2(.92,.97)+.11;float h1=texture2D(tE,k1).a,h2=texture2D(tE,k2).a,h3=texture2D(tE,k3).a;
  vec2 gr=vec2(texture2D(tE,k1+ex).a-h1,texture2D(tE,k1+ey).a-h1)*7.+vec2(texture2D(tE,k2+ex).a-h2,texture2D(tE,k2+ey).a-h2)*4.6+vec2(texture2D(tE,k3+ex).a-h3,texture2D(tE,k3+ey).a-h3)*2.4*smoothstep(60.,10.,ds);
  float bol=1.;float g4=texture2D(tE,b0*vec2(1.9,2.1)+.63).g,g5=texture2D(tE,b0*vec2(.62,.70)+.21).g;
  if(mo>0.){const float ea=.022;vec2 m1=b0*vec2(.085,.10)+.5,m2=b0*vec2(.23,.26)+.17;float s1=textureLod(tE,m1,4.).a,s2=textureLod(tE,m2,3.6).a;vec2 gb=vec2(textureLod(tE,m1+vec2(ea,0.),4.).a-s1,textureLod(tE,m1+vec2(0.,ea),4.).a-s1)*6.5+vec2(textureLod(tE,m2+vec2(ea,0.),3.6).a-s2,textureLod(tE,m2+vec2(0.,ea),3.6).a-s2)*5.5;gr=mix(gr,gr*.34+gb,mo);bol=smoothstep(.28,.60,s1*.55+s2*.45);}vec3 fn=normalize(N-(Tx*gr.x+Bx*gr.y)*.52);float hh=h1*.45+h2*.35+h3*.20;
  float occ=mix(.70,1.,smoothstep(.22,.60,hh));if(mo>0.)occ*=mix(1.,smoothstep(-.2,3.0,wp.y)*.35+.65,mo);
  float dw=dot(fn,uSol);float w=mix(.52+.25*abs(dw),clamp(dw*.70+.30,0.,1.),perf);if(cort){w=mix(w,.62,.5);occ=mix(occ,1.,.45)*(.52+.85*thr);}w=mix(w,.26+.62*w,mo);occ=mix(occ,(.66+.34*bol)*(.78+.20*g4*smoothstep(40.,8.,ds)+.20*g5),mo);vec3 fc=vec3(.94,.97,.98)*(cSOL*.285*(w+.14)*mix(.45,1.,sh)*(1.-.35*dent)*1.12+mix(cCEU,vec3(dot(cCEU,vec3(.333))),.45)*.66*(.70+.30*fn.y))*occ;
  fc+=vec3(.010,.055,.065)*(1.-hh)*(1.-w);fc*=mix(vec3(1.),mix(vec3(.86,1.06,1.12),vec3(1.16),bol*w+.35*bol),mo);c=mix(c,fc,al*.97);}
 c=ar(c,wp);gl_FragColor=vec4(c,1.);if(uDbg>.5)gl_FragColor=vec4(N*.5+.5,1.);}`});
 const w=new THREE.Mesh(malha(THREE),m);w.frustumCulled=false;return w}
