// Teste 12 - agua: reflexo do vale, profundidade, luz atravessando o labio, seixos e caustica no raso, espuma
import * as THREE from 'three';import {U,LUZ} from './luz.js';import {malha,CP,SUBIDA,ONDULA,FECHA} from './onda.js';
export function agua(T){const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,alphaToCoverage:true,uniforms:{...U,tE:{value:T.espuma},tO:{value:T.ondul},tS:{value:T.seixo},tV:{value:T.veu},tB:{value:T.bruto},uDbg:{value:0}},
vertexShader:`attribute vec3 posB,nrmB;attribute vec4 aux;attribute vec2 aux2,monte;attribute vec3 monteN;uniform vec4 uPe;uniform float uM,uT,uX;uniform sampler2D tE;varying vec3 wp,vn;varying vec4 vA;varying vec3 vB;float mF;${FECHA}
void main(){vec3 p=mix(position,posB,uM);{float x=p.x+uX;float fe=fecha(position.x);p.yz=mix(p.yz,monte,fe);p.y*=(1.+${ONDULA})*uFe.w;vn=normalize(mix(mix(normal,nrmB,uM),monteN,fe));mF=fe;}float arc=mix(aux.x,aux.y,uM);float mo=max(smoothstep(-1.2,-4.2,p.x)*smoothstep(-150.,-30.,p.x),mF);vA=vec4(arc,aux.z,aux.w,mo);vB=vec3(aux2,p.x);
 // o monte de espuma ferve
 float zona=mo*smoothstep(9.5,6.5,p.z)*smoothstep(-13.,-2.,p.z)*step(.05,p.y+smoothstep(9.,7.,p.z)*.1);zona*=mix(1.,.42*mix(1.,smoothstep(1.4,6.5,distance(p,uPe.xyz)),uPe.w),smoothstep(-4.5,-1.5,p.x)*mF);
 if(zona>0.){vec2 q=vec2(p.x+uX,p.z*1.0+p.y*.9);float a=textureLod(tE,q*vec2(.055,.075)+vec2(uT*.05,-uT*.16),1.).a,b=textureLod(tE,q*vec2(.15,.19)+vec2(-uT*.10,-uT*.31),1.).a;float a2=textureLod(tE,q*vec2(.055,.075)+vec2(uT*.05,-uT*.16),4.6).a,b2=textureLod(tE,q*vec2(.15,.19)+vec2(-uT*.10,-uT*.31),4.).a;p+=vn*zona*((mix(a,a2,.8)-.42)*3.2+(mix(b,b2,.75)-.45)*1.7)*mix(.5,1.,smoothstep(0.,2.5,p.y));}
 if(aux.w>1.5&&aux.w<2.5){float cd=smoothstep(.5,3.4,arc-aux2.x);float b=textureLod(tE,vec2((p.x+uX)*.10,arc*.10-uT*.5),4.).a;p.z+=(b-.45)*.9*cd;}
 wp=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
fragmentShader:`precision highp float;varying vec3 wp,vn;varying vec4 vA;varying vec3 vB;uniform sampler2D tE,tO,tS,tV,tB,uSh;uniform mat4 uShM;uniform float uShK;uniform vec4 uPe;uniform vec3 uBX,uBN;uniform float uDbg;${LUZ}
vec2 nt(vec2 u){vec2 a=texture2D(tO,u).rg*2.-1.;return a;}
void main(){vec3 V=normalize(cameraPosition-wp),N=normalize(vn);float ds=distance(cameraPosition,wp);float arc=vA.x,tp=vA.z,mo=vA.w,top=vB.x,s=wp.x;
 float mw=smoothstep(.38,.72,mo);bool cort=tp>1.5&&tp<2.5;bool fora=tp>=2.5;
 vec3 Ng=N;float lado=dot(N,V);if(lado<0.){N=-N;}
 float ingr=clamp(1.-abs(Ng.y),0.,1.);float up=${SUBIDA.toFixed(2)};
 vec2 q=vec2(s+uX,arc-up*uT);
 // tres camadas de ondinhas; na parede elas se esticam para cima (fios)
 float kp=smoothstep(.10,.42,ingr);vec2 g=vec2(0.);
 float b1=.5,b2=.5,b3=.5,pt=smoothstep(75.,14.,ds),pm=smoothstep(170.,45.,ds);
 if(kp<1.){vec2 qr=vec2(q.x*.985+q.y*.17,q.y*.985-q.x*.17),qt=vec2(q.x*.97-q.y*.24,q.y*.97+q.x*.24);b1=texture2D(tV,qr*vec2(.036,.050)+vec2(.006,.010)*uT).b;b2=mix(.5,texture2D(tV,qt*vec2(.105,.145)+vec2(-.012,.030)*uT+.31).b,pm);b3=mix(.5,texture2D(tV,qr*vec2(.33,.45)+vec2(.05,-.09)*uT+.62).b,pt);g+=vec2(nt(q*vec2(.050,.030)+vec2(.010,.006)*uT).x*.35,(b1-.5)*1.05+(b2-.5)*.95+(b3-.5)*.62)*(1.-kp);}
 if(kp>0.)g+=(nt(q*vec2(.085,.018)+vec2(.008,.004)*uT)*.70+nt(q*vec2(.27,.040)+.3)*.50+nt(q*vec2(.86,.11)+.6)*.30*smoothstep(50.,12.,ds))*kp;
 // a prancha empurra a agua: marolas curtas que saem da borda e somem logo
 vec3 dp=wp-uPe.xyz;vec2 pl2=vec2(dot(dp,uBX),dot(dp,cross(uBX,uBN)));float hb=dot(dp,uBN),el=length(vec2((pl2.x+.02)/1.04,pl2.y/.27)),jun=uPe.w*smoothstep(.55,.10,abs(hb));
 if(jun>0.&&el<7.){float r=el-1.;float mv=sin(r*5.2-uT*15.)*exp(-max(r,0.)*.85)*smoothstep(-.1,.4,r)*smoothstep(1.25,-.4,pl2.x);g+=normalize(vec2(pl2.x*.12,pl2.y)+1e-4)*mv*jun*1.1;}
 float am=mix(.050,.078,ingr)*(fora?1.25:1.);
 vec3 Tx=normalize(vec3(1.,0.,0.)-N*N.x),Bx=cross(N,Tx);vec3 n=normalize(N+(Tx*g.x+Bx*g.y)*am*2.0);
 float nv=clamp(dot(n,V),0.,1.),fr=.02+.98*pow(1.-nv,5.);fr*=mix(1.,.72,smoothstep(20.,140.,ds));
 // sombra do surfista
 float sh=1.;{vec4 c=uShM*vec4(wp,1.);vec2 u=c.xy;if(u.x>.01&&u.x<.99&&u.y>.01&&u.y<.99&&c.z>0.){float zb=0.,nb=0.,a=0.;for(int i=0;i<3;i++)for(int j=0;j<3;j++){vec4 t=texture2D(uSh,u+(vec2(i,j)-1.)*.011);if(t.a>.5){zb+=t.r;nb+=1.;}}if(nb>0.){float dz=max(c.z+2.6-zb/nb,0.),rp=clamp(.0012+dz*.0065,.0014,.0150);for(int i=0;i<18;i++){float f=float(i)+.5,r=sqrt(f/18.)*rp,o=f*2.39996;a+=texture2D(uSh,u+vec2(cos(o),sin(o))*r).a;}sh=1.-uShK*a/18.*mix(.86,.52,smoothstep(.2,2.6,dz));}}}
 // reflexo
 vec3 R=reflect(-V,n);float lod=clamp(log2(1.+ds*.05),0.,3.5)+smoothstep(.015,.20,ingr)*3.2;vec3 rc;
 {vec3 r=R;r.y=abs(r.y)*.985+.012;float pl0=smoothstep(.01,.16,ingr);rc=mix(pano(normalize(r),lod),pano(normalize(vec3(r.x,abs(r.y)+.16,r.z)),4.6)*vec3(.62,.80,.86),pl0);}
 vec3 verde=vec3(.006,.150,.200),fundo=vec3(.003,.050,.095);
 if(!fora&&R.z<-.05&&wp.z>0.){float k=(wp.z+.2)/-R.z,yh=wp.y+R.y*k,xh=wp.x+R.x*k;float H=vB.y*smoothstep(330.,140.,abs(xh))*(xh<-3.?.72:1.);float hit=smoothstep(H+.35,H-.35,yh);vec3 pw=mix(fundo*1.5,verde*2.1,clamp(yh/max(H,.1),0.,1.));pw=mix(pw,vec3(1.05),smoothstep(3.,-11.,xh+(texture2D(tE,vec2(wp.x+uX,wp.z)*.05).a-.45)*9.)*.42);rc=mix(rc,pw,hit);}
 if(R.y<0.&&ingr>.5&&!fora)rc=mix(rc,fundo*2.2,smoothstep(0.,-.5,R.y)*.8);
 {float lr=dot(rc,vec3(.25,.6,.15));rc=mix(rc,vec3(.62,1.,1.16)*lr,.34);}
 // corpo da agua
 float perf=smoothstep(.0,.55,abs(lado));float ndl=dot(N,uSol);ndl=mix(abs(ndl)*.5,max(ndl,0.),perf);float alt=clamp(arc/max(top,1.),0.,1.);
 float esp=cort?.05:vA.y,qf=cort?clamp(vA.y,0.,1.):0.;if(fora)esp=mix(.12,3.,smoothstep(top+.1,top+2.4,arc));
 vec3 corpo=mix(fundo,verde,smoothstep(.10,.95,alt)*(tp<1.5?1.:.55)*(1.-mw));
 corpo*=(.45+.95*ndl*sh+.35*smoothstep(-.2,.8,Ng.y));
 // veios de luz na parede
 float par=smoothstep(.15,.6,ingr);float inc=.12*sin(q.x*.21+1.)+.10*sin(q.x*.083);vec2 qa=vec2(q.x+arc*(.15+inc),q.y),qb=vec2(q.x-arc*(.06-inc),q.y);float f1=.5,f2=.5,f3=.5,lar=.5;if(tp>.5){lar=texture2D(tE,qa*vec2(.026,.0070)+.7).a;f1=texture2D(tV,qa*vec2(.031,.0125)).r;f2=mix(.5,texture2D(tV,qb*vec2(.118,.0310)+vec2(.31,.11)).r,smoothstep(150.,40.,ds));f3=mix(.5,texture2D(tV,qa*vec2(.39,.078)+vec2(.67,.43)).r,smoothstep(48.,12.,ds));}float fis=mix(.5,clamp(lar*.40+f1*.26+f2*.22+f3*.12,0.,1.),.50);corpo*=mix(1.,.40+1.28*fis,par);
 // fundo de areia: liso, claro, com a malha de luz que danca e a cor da agua crescendo com o caminho
 float D=2.5+.35*sin(wp.x*.03+uX*.03)+smoothstep(-4.,-30.,wp.z)*3.;vec3 rf=refract(-V,n,.752);vec3 leito=vec3(.02,.34,.42);float lk=0.;
 if(!cort&&!fora&&rf.y<-.05&&mo<.98){float pr=min((max(wp.y,0.)+D)/-rf.y,34.);vec3 h=wp+rf*pr;vec2 f=vec2(h.x+uX,h.z);vec3 pd=pow(texture2D(tS,f*.11).rgb,vec3(2.2));pd*=mix(.80,1.12,texture2D(tE,f*.021).a);
  vec2 f2=f+vec2(sin(f.y*.9+uT*.7),cos(f.x*.8-uT*.6))*.10;float c1=texture2D(tE,f2*.150+vec2(uT*.030,uT*.021)).b,c2=texture2D(tE,f2*.121+vec2(-uT*.026,uT*.034)+.4).b;float cm=min(c1,c2);float ca=smoothstep(.10,.75,cm)*.62+pow(smoothstep(.24,.78,cm),3.4)*1.15+.22*(c1+c2)*.5;ca=mix(.46,ca,smoothstep(70.,10.,ds));
  vec3 lz=cSOL*.30*(.46+1.05*ca)*mix(.30,1.,sh)+cCEU*.34;vec3 ab=exp(-pr*vec3(.40,.050,.030));float col=1.-exp(-pr*.115);leito=pd*lz*ab*.92+vec3(.003,.235,.350)*col*(.72+.38*sh);lk=(1.-smoothstep(.12,.46,ingr))*(1.-mw);corpo=mix(corpo,leito,lk);}
 // luz atravessando o labio
 vec3 tr=exp(-esp*vec3(3.6,.62,.95));vec3 atr=pano(normalize(-V+n*.22),2.5);float costas=pow(clamp(dot(-V,uSol)*.5+.5,0.,1.),2.);
 float fino=exp(-esp*.55)*(1.-mw);corpo+=tr*(atr*.42+cSOL*.05+cSOL*.34*costas)*vec3(.44,.86,.98)*fino*mix(.78,.30+1.05*fis,par);
 corpo+=vec3(.008,.056,.068)*smoothstep(.40,1.,alt)*(tp<1.5?1.:0.)*(1.-mw)*(.25+1.2*fis);
 // escuro dentro do tubo
 float dent=smoothstep(9.5,2.,s)*smoothstep(-6.,-1.,s)*(tp<1.5?1.:0.)*smoothstep(0.,1.2,arc);corpo*=1.-.42*dent;rc*=1.-.45*dent;
 // brilho do sol
 vec3 Hh=normalize(V+uSol);float nh=max(dot(n,Hh),0.);float pl=1.-smoothstep(.10,.45,ingr);float cin=smoothstep(.50,.74,texture2D(tV,q*vec2(1.5,1.9)+vec2(.23,-.19)*uT).b*.55+texture2D(tV,q*vec2(1.0,.8)+vec2(-.15,.12)*uT+.5).b*.45);float sp=pow(nh,900.)*(.5+9.*cin)*pl+pow(max(dot(normalize(mix(N,n,.35)),Hh),0.),26.)*.045*(1.-pl)+pow(nh,40.)*.018;sp*=step(0.,dot(N,uSol))*sh*(1.-.8*dent);
 vec3 c=mix(corpo,rc,fr)+cSOL*sp*(.10+min(fr,.35)*2.2);
 // leitura da onda: base funda e escura, meio esmeralda, alto fino e aceso; a seda desce da crista e a luz se dobra dentro da agua
 vec3 cor=c;float dentro=1.-.46*dent;
 {float pw=(fora?.80*smoothstep(4.5,.6,arc-top):max(smoothstep(.05,.36,ingr),tp<1.5?smoothstep(.40,.62,alt):0.)*(cort?.72:1.))*(1.-mw);
  if(pw>0.){float hy=clamp(wp.y/max(vB.y,.5),0.,1.),ab2=tp<1.5?mix(alt,hy,.72):alt;
   float sd=(lar-.45)*.62+(f1-.5)*.11+(f2-.5)*.05+(f3-.5)*.03;float meio=smoothstep(.10,.52,ab2);
   float al=clamp(ab2*1.02+sd*mix(.16,.62,meio)*smoothstep(1.30,.80,ab2)-.115,0.,1.05);
   vec3 r=mix(vec3(.004,.085,.150),vec3(.004,.130,.205),smoothstep(.0,.20,al));r=mix(r,vec3(.008,.270,.330),smoothstep(.14,.42,al));r=mix(r,vec3(.030,.500,.490),smoothstep(.36,.72,al));r=mix(r,vec3(.235,.830,.700),smoothstep(.68,1.02,al));
   // fios finos: claros em cima, quase nada na base
   float fin=(f2-.5)*.55+(f3-.5)*.75;r*=1.+fin*mix(.05,.11,meio);
   // luz refratada dentro da agua: anda atras da superficie (paralaxe) e aparece em manchas
   vec2 vt=vec2(dot(V,Tx),dot(V,Bx))/max(dot(N,V),.30)*.26;vec2 qd=q-vt;float w1=texture2D(tV,qd*vec2(.082,.060)+vec2(.010,-.016)*uT).g,w2=mix(0.,texture2D(tV,(qd-vt*.8)*vec2(.19,.135)+vec2(-.018,.012)*uT+.4).g,smoothstep(60.,16.,ds));float lz=(w1*.80+w2*.55)*smoothstep(.04,.34,ab2)*smoothstep(1.02,.66,ab2)*(cort||fora?.35:1.);r+=vec3(.060,.300,.290)*lz*(.50+.70*al);
   // o ceu aparece em manchas claras perto da crista; faixa escura logo abaixo do fio de luz da borda
   if(tp<1.5){float ce=smoothstep(.80,1.02,alt+(lar-.45)*.55+(f2-.5)*.16);r=mix(r,vec3(.38,.70,.70),ce*.26);float dq=top-arc;r*=1.-.22*smoothstep(1.25,.42,dq)*smoothstep(.05,.30,dq);r=mix(r,vec3(.62,.93,.88),smoothstep(.11+.0022*ds,.0,dq)*.62);}
   // linhas deitadas que acompanham a curva da base
   float bs=smoothstep(.46,.08,ab2)*(tp<1.5?1.:0.);if(bs>0.){float l1=texture2D(tV,vec2(q.x*.050+q.y*.02,arc*.115-uT*.055)).b,l2=mix(.5,texture2D(tV,vec2(q.x*.16-q.y*.03,arc*.34-uT*.12)+.4).b,pt);float ln=smoothstep(.50,.80,l1*.60+l2*.40);r+=vec3(.050,.110,.135)*ln*bs*(.30+.9*fr*3.);}
   r*=.94+.12*fis;r*=mix(1.,1.+.26*costas,al);r*=clamp(1.+(n-N).y*2.1,.45,1.6);r+=rc*min(fr,.5)*.42;
   r*=mix(.46,1.,sh)*dentro;c=mix(c,r+cSOL*sp*.10,pw*.92);}
  // agua plana: verde profundo com tracos deitados que pegam o ceu, pinheiros e montanha quebrados pela ondulacao
  float pf=(1.-smoothstep(.05,.36,ingr))*(1.-smoothstep(.40,.62,alt))*(1.-mw)*(cort||fora?0.:1.);
  if(pf>0.){float lg=smoothstep(2.,30.,-arc),lo=b1*.44+b2*.34+b3*.22;float lim=mix(.525,.485,smoothstep(8.,90.,ds)),mac=mix(.045,.090,smoothstep(20.,120.,ds));float lz=smoothstep(lim-mac,lim+mac,lo);float fun=smoothstep(.47,.36,lo);
   vec3 r=mix(vec3(.010,.300,.360),leito,lk*mix(.94,.70,lg));r=mix(r,r*vec3(.70,.84,.88),fun*.55);r=mix(r,rc*.86+vec3(.0,.05,.07),clamp(fr*1.15+lz*mix(.10,.20,lg),0.,.9));
   float c1=texture2D(tE,(q+vec2(b1-.5,b2-.5)*.7)*.30+vec2(uT*.035,uT*.028)).b,c2=texture2D(tE,(q-vec2(b2-.5,b1-.5)*.6)*.255+vec2(-uT*.031,uT*.04)+.4).b;float cau=min(c1,c2)*1.7*smoothstep(48.,9.,ds)*smoothstep(-16.,-3.,arc)*(1.-lz*.7);r+=vec3(.050,.140,.130)*cau*.35;
   float gl=smoothstep(.70,.86,b3*.55+b2*.45)*pt*(.4+.6*smoothstep(.45,.75,b1));r+=vec3(.55,.62,.62)*gl*.08;{float ct=pow(max(dot(normalize(vec3(n.x*1.0,n.y,n.z)),Hh),0.),130.);float ci=texture2D(tV,q*vec2(1.3,1.7)+vec2(.21,-.17)*uT).b,cj=texture2D(tV,q*vec2(.9,.7)+vec2(-.13,.11)*uT+.5).b;r+=cSOL*ct*smoothstep(.58,.80,ci*.55+cj*.45)*2.6*sh;}
   r*=mix(.50,1.,sh)*mix(1.,.62,dent);c=mix(c,r+cSOL*sp*.14,pf*.80);}}
 // reflexo do surfista na agua (corpo como capsula) e contato da prancha: agua molhada e escura rente a borda, sem anel claro
 if(uPe.w>0.&&el<16.){vec3 O=wp-uPe.xyz,A=uBN*.12,B=uBN*1.42-O+uBX*.05,d=normalize(uBN*1.30),w0=O-A;float b=dot(R,d),e0=dot(R,w0),f0=dot(d,w0),de=max(1.-b*b,.02),tc=max((b*f0-e0)/de,0.),sc2=clamp(f0+b*tc,0.,1.30);float ds2=length(w0+R*tc-d*sc2);
  float hit=smoothstep(.34,.12,ds2)*step(.03,tc)*smoothstep(2.6,.2,tc);vec3 cs=mix(vec3(.030,.070,.075),vec3(.50,.32,.07),smoothstep(.50,.85,sc2));c=mix(c,cs*mix(.5,1.,sh),hit*uPe.w*clamp(.10+fr*1.6,0.,.42)*(1.-mw)*(1.-smoothstep(.12,.40,ingr)));
  float oc=exp(-max(el-.92,0.)*3.6)*jun;c*=1.-.44*oc*(1.-mw);}
 // ESPUMA
 vec2 fq=vec2(s+uX,arc-up*uT);vec4 e1=texture2D(tE,fq*vec2(.105,.085)),e2=texture2D(tE,fq*vec2(.27,.23)+.31);float lace=max(e1.r,e2.r*.75),bub=e2.g;float fo=0.,cob=1.;
 float perto=smoothstep(16.,3.,s),thr=.5;
 if(tp<1.5){float dl=max(top-arc,0.);float w=mix(.02,.34,perto*perto);fo=max(fo,smoothstep(w,0.,dl-(e2.a-.45)*.7*perto)*perto*perto*.85);
   // renda que sobe do pe da onda perto da espuma
   float pe=smoothstep(1.6,-3.4,s+(e1.a-.45)*4.)*smoothstep(-9.,-1.,arc);if(pe>.01){float ren=texture2D(tE,fq*vec2(.34,.30)+vec2(.11,-uT*.05)).b-.33,fin=texture2D(tE,fq*vec2(.66,.60)+.3).g-.53;fo=max(fo,smoothstep(.40,.86,pe*1.24+ren*.34+(texture2D(tE,fq*vec2(.83,.71)+vec2(.57,-uT*.09)).b-.33)*.30+fin*.52+(e2.a-.6)*.62));}
   float imp=smoothstep(3.2,-1.2,s+(e2.a-.45)*3.)*smoothstep(-4.2,-1.4,arc)*smoothstep(1.8,.0,arc);fo=max(fo,imp*(1.1+bub));
   }
 if(cort){float v=texture2D(tE,vec2(q.x*.30,arc*.10-uT*.55)).a,v2=texture2D(tE,vec2(q.x*.9,arc*.22-uT*.9)).g;float dq=clamp((arc-top)/3.6,0.,1.);float fi=texture2D(tE,vec2(q.x*.62,arc*.045-uT*.32)).a,fi2=texture2D(tE,vec2(q.x*1.7+.3,arc*.09-uT*.62)).a;
   float t1=texture2D(tE,vec2(q.x*2.7,arc*.030-uT*.20)).a,t2=texture2D(tE,vec2(q.x*6.3+.4,arc*.055-uT*.34)).a;thr=t1*.55+t2*.45;float ras=fi*.42+fi2*.28+thr*.30;float liv=smoothstep(.2,1.5,s),ded=clamp((fi*.34+fi2*.30+thr*.36-.44)/.30,0.,1.);fo=smoothstep(.61-.13*qf,.97-.15*qf,ras+v2*.07+.10*liv*smoothstep(.45,1.,qf))*(.28+.56*qf);float cor2=1.-liv*(.06+.80*(1.-ded))-.60*smoothstep(1.8,4.2,s);float c1_=cor2-qf,c2_=thr*.6+fi2*.4-(.24+.26*qf*qf);cob=min(clamp(c1_/(2.2*fwidth(c1_)+1e-4)+.5,0.,1.),clamp(c2_/(2.2*fwidth(c2_)+1e-4)+.5,0.,1.));float pt=cor2-qf,go=texture2D(tE,vec2(q.x*1.9,arc*.75-uT*2.2)).a*.6+texture2D(tE,vec2(q.x*4.3+.2,arc*1.6-uT*3.6)).g*.4;{float c3_=go-(.50*smoothstep(.34,.0,pt)*liv+.05);cob=min(cob,clamp(c3_/(2.4*fwidth(c3_)+1e-4)+.5,0.,1.));} if(uPe.w>0.){vec3 a_=uPe.xyz+uBN*.7-cameraPosition;float l_=length(cross(-V,a_));if(ds<length(a_))cob*=mix(.30,1.,smoothstep(.7,2.1,l_+(thr*.6+fi2*.4-.58)*3.4));}if(cob<.02)discard;fo=fo*mix(1.,.62,liv)+smoothstep(.16,.0,pt)*liv*(.06+.30*go);}
 if(fora){float d=arc-top;fo=max(fo,smoothstep(mix(.05,1.1,perto*perto),0.,d-(e2.a-.45)*1.1*perto)*perto*perto*.9);
   float tras=smoothstep(9.,-6.,s+(e1.a-.5)*10.)*smoothstep(-160.,-15.,s);fo=max(fo,tras*smoothstep(.35,.9,lace)*.40*smoothstep(-32.,-6.,wp.z));}
 if(mo>0.&&(tp<1.5||arc-top<2.2)){float ed=4.*mo*(1.-mo),m=mo+((e1.a-.5)*.75+(texture2D(tB,fq*vec2(.15,.12)).a-.5)*.70+(texture2D(tB,fq*vec2(.47,.40)+.2).a-.5)*.45)*ed;float r1=smoothstep(.40,.60,m)*smoothstep(.0,.6,wp.y),r2=smoothstep(.12,.42,m)*lace*(.55+.6*bub)*smoothstep(.0,.8,wp.y);fo=max(fo,max(r1,r2));}
 if(!cort&&abs(arc-top)<2.2)fo=max(fo,smoothstep(-.6,-2.4,s+(e2.a-.6)*2.));
 if(mo>0.){float z0=smoothstep(9.8,7.2,wp.z+(e1.a-.45)*3.4);float cheio=z0*smoothstep(-20.,-5.,wp.z+(e1.a-.5)*8.);float vel=smoothstep(-170.,-14.,s);fo=max(fo,mo*cheio*mix(lace*.9,1.15+.4*bub,vel));fo=max(fo,mo*lace*.9*smoothstep(-34.,-12.,wp.z)*z0*vel);}
 bool avs=fora&&s<2.&&dot(normalize(vn),V)<0.;if(avs)fo=1.;float mm=avs||(cort&&mo>.10)?1.:mo;
 if(fo>.003){float al=clamp(fo,0.,1.);al=smoothstep(.0,1.,al*(1.05+.35*bub));
  // relevo da espuma: tres escalas, com inclinacao tirada da propria altura
  vec2 b0=cort&&mm<.5?vec2(q.x*2.6,arc*.30-uT*1.9):mm>.12?(abs(N.x)>.72?vec2(wp.z*1.0+uX,wp.y*1.05+uT*1.5):vec2(q.x,wp.y*.92-wp.z*(vn.z<-.05?-.92:.92)+uT*1.5)):fq;const vec2 ex=vec2(.006,0.),ey=vec2(0.,.006);
  vec2 k1=b0*vec2(.115,.13),k2=b0*vec2(.31,.34)+.37,k3=b0*vec2(.92,.97)+.11;float h1=texture2D(tE,k1).a,h2=texture2D(tE,k2).a,h3=texture2D(tE,k3).a;
  vec2 gr=vec2(texture2D(tE,k1+ex).a-h1,texture2D(tE,k1+ey).a-h1)*7.+vec2(texture2D(tE,k2+ex).a-h2,texture2D(tE,k2+ey).a-h2)*4.6+vec2(texture2D(tE,k3+ex).a-h3,texture2D(tE,k3+ey).a-h3)*2.4*smoothstep(60.,10.,ds);
  float bol=1.;float g4=texture2D(tE,b0*vec2(1.9,2.1)+.63).g,g5=texture2D(tE,b0*vec2(.62,.70)+.21).g;
  vec4 B1=vec4(.5),B2=vec4(.5);if(mm>0.){B1=texture2D(tB,b0*vec2(.088,.074));B2=texture2D(tB,b0*vec2(.27,.23)+.37);vec4 B3=mix(vec4(.5),texture2D(tB,b0*vec2(.83,.74)+.61),smoothstep(46.,10.,ds));vec2 gb=(B1.rg-.5)*2.9+(B2.rg-.5)*2.3+(B3.rg-.5)*1.5;gr=mix(gr,gb,mm);bol=smoothstep(.26,.74,B1.a*.55+B2.a*.45);g4=B3.b;}vec3 fn=normalize(N-(Tx*gr.x+Bx*gr.y)*.52);float hh=h1*.45+h2*.35+h3*.20;
  float occ=mix(.70,1.,smoothstep(.22,.60,hh));if(mm>0.)occ*=mix(1.,smoothstep(-.2,3.0,wp.y)*.35+.65,mm);
  float dw=dot(fn,uSol);float w=mix(.52+.25*abs(dw),clamp(dw*.70+.30,0.,1.),perf);if(cort&&mm<.5){w=mix(w,.62,.5);occ=mix(occ,1.,.45)*(.52+.85*thr);}w=mix(w,.12+.86*w,mm);occ=mix(occ,(.62+.38*bol)*mix(.52,1.,B1.b)*mix(.62,1.,B2.b)*mix(.80,1.,g4)*1.16,mm);vec3 fc=vec3(.97,.99,1.)*(cSOL*.36*(w+.30)*mix(.45,1.,sh)*(1.-.35*dent)*1.12+mix(cCEU,vec3(dot(cCEU,vec3(.333))),.45)*.66*(.70+.30*fn.y))*occ;
  fc+=vec3(.010,.055,.065)*(1.-hh)*(1.-w);fc*=mix(vec3(1.),mix(vec3(.80,1.03,1.10),vec3(1.12),clamp(bol*.6+w*.5,0.,1.)),mm);if(avs)fc*=.80;c=mix(c,fc,al*.97);}
 c=ar(c,wp);gl_FragColor=vec4(c,cob);if(uDbg>.5)gl_FragColor=vec4(N*.5+.5,1.);}`});
 const w=new THREE.Mesh(malha(THREE),m);w.frustumCulled=false;return w}
