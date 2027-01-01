// Teste 12 - o surfista sobre a onda. Reproduz as regras de movimento do PlaySurf oficial, escritas de novo:
// s = metros a frente da quebra, p = metros subindo a parede, th = direcao da prancha (0 = correndo na linha, +pi/2 = subindo).
import {CP,amostra,est,ondu,respira,fecha} from './onda.js';
const PI=Math.PI,G=9.81,GA=9,VMAX=14.6,GIRO=1.05,VEL=1.05,LENTO=.6739;
const cl=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},seg=(a,b,k,d)=>a+(b-a)*(1-Math.exp(-k*d)),volta=a=>{a=(a+PI)%(2*PI);return(a<0?a+2*PI:a)-PI};
export const RITMO=.7736,MOVE=.88,DUR=60;
const TOPO=[[0,4.95],[4,4.91],[8,4.71],[10,4.73],[12,4.98],[14,5.23],[16,5.31],[20,5.42],[28,5.56],[42,5.8]],FECHO=[[0,4.7],[2,4.4],[4,4.0],[6,3.6],[8,3.13],[10,2.74],[12,2.49],[14,2.36],[16,2.29],[20,2.2],[28,2.1],[42,2.0]];
const linha=(T,s)=>{if(s<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(s<T[i][0]){const a=T[i-1],b=T[i];return mix(a[1],b[1],(s-a[0])/(b[0]-a[0]))}return T[T.length-1][1]};
export const forca={t:0,aE:0,al:0};
const topo=s=>forca.t||linha(TOPO,s)*respira(est.T)*ondu(s);
export function parede(s,p,o){ // o: ponto na onda desenhada
  amostra(s,0,o);const L=o.top,t=topo(s),k=.82*L/t*mix(.76,1,ss(8.5,12,s));amostra(s,p<=0?p:Math.min(p*k,.97*L),o);o.L=L;o.t=t;o.k=k;o.alpha=o.a;const fe=fecha(s);o.aE=forca.aE||mix(linha(FECHO,s),1,fe);o.foam=.95*fe;return o}
export class Surfista{
  constructor(){this.S={};this.S2={};this.ev=[];this.novo()}
  novo(){Object.assign(this,{modo:'onda',t:0,s:17,p:6,th:-.3,V:7.2,om:0,rail:0,steer:0,slip:0,intro:1.35,abre:1.9,abreC:0,cav:null,chic:null,ret:null,tail:null,cv:null,rh:null,rhTrava:false,rhSeg:0,rhBase:0,cbOut:0,espVolta:0,arm:0,ar:null,pivo:0,pivoTh:0,pivoAte:-9,snapQ:0,tailQ:false,bomba:0,pmS:0,pmN:0,pmT:-9,fwT:0,puxo:[],cavK:0,btV:0,btG:0,btT:0,
    tubo:0,noTubo:false,cob:0,tuboMin:9,tuboFora:-99,cospe:0,ultTop:-9,h:0,vh:0,giro:0,flip:0,giroVis:0,dirG:0,grabT:0,oop:false,hMax:0,lipO:0,gol:0,imp:0,treme:0,fim:false,reto:false,retoTh:null,queda:0,snapT:-9,preV:7,spDown:false,arReq:0,slow:0,ts:1,sobeT:0,sobeV:0,pouso:0,tubeFw:0,cair:0,travou:0});return this}
  avisa(n,pt,o){this.ev.push({n,pt,...o})}
  entra(dt,inp){ // dt real; devolve o tempo do mundo andado
    this.slow=Math.max(0,this.slow-dt);this.ts=seg(this.ts,this.slow>0?.38:1,this.slow>0?14:5,dt);const w=dt*this.ts*RITMO;this.t+=w;est.T=this.t;{const on=this.rh&&this.rh.f!==2;est.rk=seg(est.rk,on?1:0,on?2.4:.9,w*MOVE);if(on&&this.rh.sF)est.rs=this.rh.sF}const h0=w*MOVE,n=Math.max(1,Math.ceil(h0*120-1e-6)),h=h0/n;
    if(this.t>DUR&&!this.reto&&this.modo==='onda'&&(!(this.cv||this.rh||this.tail||this.pivo>.03)||this.t>DUR+1.2)&&(!this.noTubo||this.t>DUR+1.3)){this.reto=true;this.cv=this.rh=this.tail=this.chic=this.ret=this.cav=null;this.pivo=0}
    if(this.reto&&!this.fim&&this.t>DUR+.6){this.fim=true;this.avisa('Full Ride',1200,{fim:1})}
    for(let i=0;i<n;i++){if(this.modo==='onda')this.passo(h,inp);else if(this.modo==='ar')this.noAr(h,inp);else this.queda+=h}
    this.imp=Math.max(0,this.imp-h0*3.2);this.gol=seg(this.gol,0,3.2,h0);this.treme=seg(this.treme,0,7,dt);this.pouso=Math.max(0,this.pouso-h0);return w}
  cai(){if(this.modo==='queda')return;this.modo='queda';this.queda=0;this.cv=this.rh=this.tail=this.chic=null;this.noTubo=false;this.avisa('',0,{cai:1})}
  passo(dt,inp0){const f=this,S=parede(f.s,f.p,f.S),now=f.t,top=S.t,rel=cl(f.p/top,0,1),sA=Math.sin(Math.min(S.alpha,1.45));
    let inp=f.reto?{x:0,y:0}:inp0;if(f.cair&&now>f.cair){f.cair=0;return f.cai()}
    const mk=cl(f.V/8.5,.5,1.1)*.9,mkT=cl(f.V/8.5,.62,1.08)*.9,bx=inp.y<-.3&&!inp.cut;
    if(f.rhTrava){if(inp.x<-.3||inp.cut||inp.oc)inp={x:0,y:inp.y,ar:inp.ar,st:inp.st};else f.rhTrava=false}
    if(!bx)f.spDown=false;
    const solto=f.intro<=0&&!(f.abre>0)&&f.pivo<=0&&!f.tail&&!f.noTubo&&!f.reto;
    if(inp.ar&&!f.arP)f.arReq=now;f.arP=!!inp.ar;
    // entradas das manobras
    if(!f.rh&&!f.cv&&inp.cut&&solto&&f.s>4.5&&Math.cos(f.th)>.2)f.rh={f:0,t:0,sobe:f.p<.38*top,vt:0,h:f.th,ult:f.th,esp:0};
    if(!f.rh&&!f.cv&&inp.x<-.3&&!inp.cut&&solto&&f.s>2.6&&Math.cos(f.th)>-.35&&f.V>4)f.cv={t:0,t1:0,t2:0,v1:f.V,f:(f.p<top-.1&&f.p<.66*top)?0:1,sl:0};
    if(!f.rh&&!f.cv&&inp.oc&&solto&&f.s>3.2&&Math.cos(f.th)>-.35&&f.V>4)f.cv={t:0,t1:0,t2:0,v1:f.V,f:f.p<.66*top?0:1,sl:0,op:1};
    if(f.cv){f.cv.t+=dt;if(f.cv.t>(f.cv.op?5.4:3.4))f.cv=null;else if(f.cv.f===1&&f.s<2.2){f.cv.f=2;f.cv.t2=0}}
    if(f.rh)f.passoCut(dt,inp,S);
    const cut=!!f.rh&&f.rh.f===0;
    if(!f.ar&&f.arReq>0&&now-f.arReq<2.4&&solto&&!f.cv&&!f.rh)f.ar={t:0,f:f.p>.5*top&&Math.sin(f.th)<.35?0:1};
    if(f.ar){f.ar.t+=dt;if(f.ar.t>3.4||f.cv||f.rh||f.tail||f.pivo>0||f.noTubo||f.reto){f.ar=null;f.arReq=0}}
    const mag=Math.hypot(inp.x,inp.y);let alvo,taxa,piv=false,desl=false;
    // ---- para onde a prancha quer apontar
    if(f.intro>0){f.intro-=dt;
      if(f.intro>.5){f.th=seg(f.th,-.9,4,dt);f.V=seg(f.V,CP+.3,2,dt);f.p=.99*top;f.om=f.rail=f.steer=0;f.lipO=.55;return}
      alvo=-1.52;taxa=4.4}
    else if(f.abre>0&&f.noTubo){f.abre=0;f.tubeFw=.9;alvo=0;taxa=3.2}
    else if(f.abre>0){f.abre-=dt;if(f.abre>1.65){alvo=-.95;taxa=2.6}else if(f.abre>1&&f.p<.3*top){alvo=cl((.36*top-f.p)*.95,-.8,.6);taxa=4.4}else{f.abre=Math.min(f.abre,.99);alvo=1.38;taxa=5.2*(.55+.45*cl(f.V/7,0,1.3));f.abreC+=dt;f.abre=f.abreC>2.2?0:Math.max(f.abre,.05)}if(f.abre<1&&f.p>.8*top)f.abre=0}
    else if(f.rh&&f.rh.f===1){const R=f.rh,fl=ss(0,.28,R.t);alvo=mix(-.29,-.85,ss(.25,.82,rel));taxa=mix(4.7,7.1,fl);f.pivo=Math.max(0,f.pivo-dt);piv=true}
    else if(f.pivo>0){const sn=f.tail?!f.tail.tail:now<f.pivoAte;alvo=f.pivoTh;taxa=4.8*mk*.85;if(rel>.8&&Math.sin(f.th)>.1)taxa*=1.9;if(sn)taxa*=LENTO;f.pivo-=dt*mkT*.85*(sn?LENTO:1);piv=true}
    else if(f.reto){if(f.retoTh==null)f.retoTh=rel>.45?-.55:.12;const pb=.05*top;alvo=f.p>pb+.15*top?-.45:0;taxa=2.6;if(f.p>pb)f.p=Math.max(pb,f.p-(f.p-pb)*Math.min(1,dt*1.8))}
    else if(f.ar){const R=f.ar,vk=Math.max(mk,.8);if(R.f===0){alvo=-.85;taxa=4.8*vk;if(f.p<.42*top||R.t>1.1)R.f=1}else{alvo=1.22;taxa=5.6*vk;f.arReq=now}}
    else if(f.cv){const C=f.cv;C.seg=(C.op?inp.oc:inp.x<-.3)?(C.seg||0)+dt:0;
      if(C.op&&C.f===0){if(C.dn===undefined){C.dn=f.p>.5*top&&Math.sin(f.th)<.5?1:0;C.tb=0;C.th0=cl(f.th,.2,1);C.cmp=0}if(C.dn&&(f.p<.3*top||C.t>1)){C.dn=0;C.tb=C.t}const tc=C.t-C.tb;alvo=C.dn?-.9:mix(C.tb?Math.max(f.th,.15):C.th0,1.32,ss(0,.35,tc));taxa=(C.dn?5:2.8+2.8*ss(0,.35,tc))*mk;C.cmp=C.dn?ss(0,.3,C.t):ss(.62,.2,f.p/top)*ss(.7,0,tc);if(Math.sin(f.th)>.5)C.up=1;const ld=cl(.05*top,.1,.18);if(!C.dn&&(f.p>=top-ld||C.t>3||C.up&&tc>.3&&f.V*Math.sin(f.th)<.6)){C.f=1;C.v1=f.V;C.t1=0;f.bate(.35,'cv')}}
      else if(C.op&&C.f===1){C.t1+=dt*mkT;alvo=-4.2;taxa=(5+1.2*ss(0,.3,C.t1))*cl(.6+.04*f.V,.9,1.2)*mk;C.sl=0}
      else if(C.f===0){alvo=1.42+.12*ss(.2,.7,C.t);taxa=(5+.6*ss(0,.4,C.t))*mk;if(Math.sin(f.th)>.55)C.up=1;if(f.p>=top-Math.max(.06,Math.min(.04*top,.02*Math.max(0,f.V*Math.sin(f.th))))||C.t>2.8||C.up&&C.t>.3&&f.V*Math.sin(f.th)<.6){C.f=1;C.v1=f.V;if(f.p>.8*top)f.bate(.42,'cv')}}
      else if(C.f===1){C.t1+=dt*mkT;alvo=-2.8;taxa=(4.9+.9*ss(0,.25,C.t1))*mk*.85;const d=ss(7,9.5,Math.max(f.V,C.v1));C.sl=d>.05?Math.sign(f.om||-1)*.42*d*ss(.08,.3,C.t1):0}
      else{C.t2+=dt*mkT;if(C.op){if(C.t2<.12){alvo=-2.55;taxa=2.8*mk}else{alvo=.15;taxa=(7+1.4*ss(.12,.4,C.t2))*mk}}else{alvo=C.t2<.28?.25:-.75;taxa=(C.t2<.28?5.2:4.6)*mk*.85}C.sl=seg(C.sl||0,0,4.5,dt)}}
    else if(f.rh&&f.rh.f===2){const R=f.rh;alvo=cl((.5*top-f.p)*.3,-.1,.45);while(alvo<R.h+.02)alvo+=2*PI;while(alvo>R.h+2*PI)alvo-=2*PI;taxa=5*Math.max(mk,.82)}
    else if(cut)[alvo,taxa]=f.miraCut(dt,mk,S);
    else if(f.tail&&(f.tail.f>0||f.tail.t>.2)){alvo=cl((.6*top-f.p)*.45,-.5,.4);taxa=4*mk;desl=true}
    else if(mag>.3){alvo=Math.abs(inp.x)<.3?(inp.y>0?1.38:-1.2):Math.atan2(inp.y,inp.x);taxa=(3.4+(inp.ar?1:0))*(.55+.45*cl(f.V/7,0,1.3))*mix(.74,1,ss(.05,.4,rel));if(rel>.72)taxa*=1.75;
      if(f.noTubo){if(Math.abs(inp.y)<.3){alvo=cl((.5*top-f.p)*.18,-.2,.2);taxa=Math.max(taxa,3.2)}else alvo=cl(alvo,-.35,.35)}
      else if(f.fwT>.05){alvo+=.4*Math.sin(f.fwT*2*PI/.56+.5)*ss(.05,.35,f.fwT);taxa=Math.max(taxa,5.2)}}
    else if(now<f.rhSeg){alvo=cl(((now<f.rhBase?.10:.36)*top-f.p)*.95,-.8,.6);taxa=now<f.cbOut?7.2:4.4}
    else if(f.noTubo){alvo=cl((.5*top-f.p)*.18,-.2,.2);taxa=3.2;if(f.tubeFw>0){f.tubeFw-=dt;taxa=5.4}}
    else{alvo=cl((.6*top-f.p)*.3,-.45,.45);taxa=Math.cos(f.th)<0?2.8:1.5}
    const livre=!piv&&!desl&&!f.rh&&!f.cv&&!f.tail&&!f.ar&&!f.noTubo&&f.intro<=0&&!(f.abre>0)&&!f.reto;
    if(f.fwT>.15&&mag>.3&&inp.x>.5&&Math.abs(inp.y)<.5&&livre){const w=ss(.15,.5,f.fwT),a=cl(.8*5.6/Math.max(f.V,4.5),.25,.66);alvo+=(Math.asin(a)*Math.sin(f.fwT*5.6)+cl((.5*top-f.p)*.18,-.25,.25))*w;taxa=Math.max(taxa,5)}
    {const lo=-.35*top;if(!f.noTubo&&f.p<lo&&(f.cv&&f.cv.f===2&&f.cv.t2>.12||!f.cv&&now-f.ultTop<2.2&&mag<=.3&&!piv&&!f.rh)){alvo=Math.max(alvo,.55+.25*ss(lo,lo-.4*top,f.p));taxa=Math.max(taxa,5.5)}}
    if(f.chicX>now&&rel<=.2)f.chicX=0;
    if(!f.chic&&f.chicX>now&&!f.rh&&!f.cv&&!f.ar&&!f.tail&&!f.noTubo&&!f.reto&&!inp.cut&&!inp.oc&&!inp.st&&!(inp.x<-.35)&&!bx&&Math.sin(f.th)<.25&&rel>.2){alvo=mix(inp.x>.5?-1.12:-1.38,-.42,ss(.4,.17,rel));taxa=Math.max(taxa,6.2)}
    if(f.ret){const R=f.ret,lo=-.35;R.t+=dt;if(f.noTubo||f.rh||f.cv||f.ar||f.chic||f.reto||inp.cut||inp.oc||f.pivo>0||R.t>2.2||R.f>=1&&inp.y<-.35)f.ret=null;
      else{if(R.f===0&&(rel<.2||R.t>.4))R.f=1;if(R.f===1){R.pt+=dt;if(f.p<(lo+.05)*top||R.pt>.6)R.f=2}if(R.f===0){alvo=-1.32;taxa=4}else if(R.f===1){alvo=-.46;taxa=(R.pt<.12?7:6.2)*Math.max(mk,.8)}else{alvo=.55+.25*ss(lo*top,(lo-.4)*top,f.p);taxa=5.5;if(Math.sin(f.th)>.3&&!f.cav){f.ret=null;f.ultTop=now}}if(R.f<2)f.snapQ=0}}
    // espuma no alto: so passa por cima numa curva mansa
    if(S.foam>.45&&rel>.8&&Math.sin(f.th)>.1&&livre&&inp.y>=-.3&&!inp.ar){alvo=-.5;taxa=6.4;f.snapQ=0;f.escala=now+.45}else if(f.escala>now&&livre&&inp.y>=-.3){alvo=mix(-.3,-.98,ss(.14,.46,rel));taxa=6.2}
    // ---- leme: a borda entra, a prancha gira
    let d=volta(alvo-f.th);
    if(f.cv&&f.cv.f===1&&d>.5&&!(f.cv.op&&Math.cos(f.th)<=-.6))d-=2*PI;
    if(f.cv&&f.cv.op&&f.cv.f===2&&f.cv.t2>=.12&&d<0&&Math.cos(f.th)<.2)d+=2*PI;
    if(mag>.3&&!piv&&Math.abs(inp.x)<.3&&inp.y<0&&d>0&&Math.sin(f.th)>.2&&Math.cos(f.th)>-.5)d-=2*PI;
    if(f.snapQ>0&&!piv&&!f.tail)d=volta(Math.min(1.25,Math.max(.95,f.th))-f.th);
    if(f.rh){d=cl(alvo-f.rh.h,-2.9,2.9);if(f.rh.f>=1)d=Math.max(0,d)}
    const forte=mag>.3||cut||f.cv||now<f.rhBase||f.rh&&f.rh.f===2||f.ret;f.steer=forte||piv?cl(d,-1.6,1.6):d*.5;const om0=f.om,rl0=f.rail;
    if(piv){f.om=seg(f.om,cl(d*6,-taxa,taxa),8,dt);f.rail=seg(f.rail,cl(f.om/4.5,-1,1),8,dt)}
    else if(desl){f.om=seg(f.om,cl(d*6,-taxa,taxa),12,dt);f.rail=seg(f.rail,cl(f.om/4.5,-1,1)*.6-.25*Math.abs(Math.sin(f.slip)),8,dt)}
    else{const rT=cl((d-f.om*.22)*2.45,-1,1),rr=(forte&&!(f.tail&&f.tail.f>0)?(inp.ar?7.2:5.4)*(rel>.72?1.3:1):3.2)*dt,C=f.cv,pt=C?(C.f===0?C.t:C.f===1?C.t1:C.t2):9;f.rail+=cl((rT-f.rail)*Math.min(1,16*dt),-rr,rr);f.om=seg(f.om,f.rail*taxa*GIRO,16,dt);
      if(f.ret&&f.ret.f===1&&f.ret.pt<.22||C&&pt<.22&&(C.f>=1||!C.op)){f.rail+=cl((rT-f.rail)*Math.min(1,14*dt),-12*dt,12*dt);f.om=seg(f.om,f.rail*taxa*GIRO,14,dt)}}
    // ---- a cavada: um gesto so, da primeira mordida ate apontar para cima
    {const sn=Math.sin(f.th),op=f.abre>0&&f.abre<=1.65&&!(f.intro>0),rt=!!f.ret&&f.ret.f>=1,up=inp.y>.35&&inp.y>=Math.abs(inp.x)*.9,nada=mag<=.3,dk=inp.y<-.3;
     const pode=!f.noTubo&&!piv&&!desl&&!f.rh&&!f.cv&&!f.tail&&!f.ar&&!f.chic&&!(f.intro>0)&&!f.reto&&!inp.cut&&!inp.oc&&!(f.snapQ>0)&&!(dk&&(!op||inp.tl!==false))&&Math.cos(f.th)>-.35;let T=f.cav;
     if(!T&&pode&&sn<-.28&&(op&&rel<.3||rt||up&&rel<.55||nada&&rel<.2&&!(f.chicX>now)))T=f.cav={t:0,om:Math.max(0,om0),a:up||op?1.3:.5,pk:cl((3.3+.07*(f.V-10))*GIRO*(up||op||rt?1:.88),2.7,4.3)};
     if(T){T.t+=dt;T.a=seg(T.a,up||op?1.3:nada||rt?.5:cl(alvo,.1,.5),9,dt);const rem=T.a-f.th;if(!pode||T.t>1.9||rel>.62||rem<.08){f.cav=null;if(pode){f.om=T.om;f.rail=cl(T.om/Math.max(1,taxa*GIRO),-1,1)}}
      else{const o=Math.min(T.pk,Math.sqrt(19*rem));f.om=T.om+=cl((o-T.om)*(1-Math.exp(-11*dt)),-26*dt,17*dt);f.rail=T.rl=seg(T.rl===undefined?rl0:T.rl,cl(T.om/3.5,-1,1),14,dt);f.steer=cl(rem,-1.6,1.6)}}}
    // ---- rabeta / snap pedido para baixo
    {const sth=Math.sin(f.th),dn=mag>.3&&f.intro<=0&&inp.y<-.3&&!f.reto,pronto=dn&&!f.spDown,lipP=Math.max(.62*top,top-.22-.05*top),LR=Math.max(.6,lipP/top-.035);
     if(!f.tail&&!f.rh&&!f.cv&&pronto&&!piv&&sth>.3&&rel>.42&&rel<LR&&f.V>4.2&&Math.cos(f.th)>-.3&&!(f.snapQ>0)&&!f.noTubo)f.snapQ=now;
     const vai=f.snapQ>0&&(rel>=LR||sth<.15||now-f.snapQ>.9);if(f.snapQ>0&&(f.tail||f.rh||piv&&!vai))f.snapQ=0;
     if(!f.tail&&!f.rh&&!f.cv&&(pronto||vai)&&rel>.42&&Math.cos(f.th)>-.3&&f.V>4.2&&!f.noTubo&&(vai||piv&&rel>.7||sth>.3&&rel>=LR||now-f.ultTop<.55&&rel>.75)){f.snapQ=0;f.spDown=true;f.tail={t:0,f:0,seg:0,alvo:0,tail:1,mx:0};f.pivoAte=-9;f.ultTop=now;f.sobeT=0;
       if(!piv){f.pivo=.42;f.pivoTh=-.85;f.p=Math.min(f.p,lipP);if(rel>=LR-.08)f.bate(.5+.3*Math.abs(sth),'snap');f.avisa('Snap',520+Math.abs(sth)*420+f.V*42)}}
     const T=f.tail;if(T){T.t+=dt;const a0=Math.abs(f.slip);if(T.f===0){if(dn&&T.t>.18&&f.pivo>0&&f.pivoTh>-1.6)f.pivoTh=Math.max(f.pivoTh,-.4);const q=T.t*mkT*.85;T.alvo=-(ss(0,.26,q)*1.35+ss(.22,.62,q)*(PI-1.35));if(a0>2.75){T.f=1;f.avisa('Tail Slide',1100)}else if(!dn&&T.t>.24){if(a0<1.75){if(T.mx>1.5)f.avisa('Tail Slide',300+700*Math.min(T.mx,1.8));f.tail=null}else T.f=2}}
       else if(T.f===1){T.alvo=-PI;T.seg+=dt;if(!dn||T.seg>5)T.f=2}else{T.alvo=-(2*PI+.3);if(a0>=2*PI-.02){f.slip=0;f.tail=null;f.avisa('360',900)}}T.mx=Math.max(T.mx,a0)}
     let tg=f.tail?f.tail.alvo:0;if(f.cv&&f.cv.f>=1&&f.cv.sl)tg=f.cv.sl;const nx=seg(f.slip,tg,f.tail?(f.tail.f===0?10:8):6,dt);f.slip+=cl(nx-f.slip,-5.6*dt,5.6*dt)}
    f.th=volta(f.th+f.om*(!piv&&!(f.tail&&f.tail.f>0)?1+.35*Math.min(Math.abs(f.slip),1):1)*dt);
    f.chicote(dt,now,S,top);
    // ---- velocidade
    const pw=1,Vt=(3.8+8.4*ss(0,.85,sA)*pw)*VEL,sth=Math.sin(f.th),ct=Math.cos(f.th),sl=Math.abs(Math.sin(f.slip));let ac=(Vt-f.V)*(f.V>Vt?.2:.65)-sl*Math.max(0,f.V-6.2)*4.5;
    if(f.tail&&f.tail.f>0)ac+=(CP+.3-f.V)*2.6;
    ac+=-G*(sth>0?.52-.24*ss(.35,.85,sth):.82)*sA*sth;if(sth>.4&&!f.rh&&rel>.1&&f.V<CP+3.2)ac+=2.8*ss(.4,.8,sth);ac-=.010*f.V*f.V;
    if(f.cv&&f.cv.f<=1&&sth>0)ac+=G*.3*sA*sth*(f.cv.f===0?1.25:.6);
    if(f.cv){const C=f.cv;if(C.f===2&&C.op)ac+=Math.max(0,CP+1.8-f.V)*3.2-Math.max(0,f.V-(CP+2.25))*(.36+.55*(1-ss(.18,.72,C.t2)));else ac+=C.f===2?Math.max(0,C.v1+2.2-f.V)*5:Math.max(0,8.4-f.V)*2.2-Math.max(0,f.V-12.5)*4;if(C.op&&C.f===0){ac+=Math.max(0,CP+2.6-f.V)*2.2;if(!C.dn&&C.cmp>.1&&f.V<VMAX-1)ac+=4.2*C.cmp}}
    if(f.intro>0&&f.intro<=.5)ac+=5.5;if(f.abre>0&&f.intro<=0)ac+=Math.max(0,CP+3.2-f.V)*2.5;if(f.rh&&f.rh.sobe)ac+=Math.max(0,CP+2-f.V)*2;
    if(f.cospe>0){f.cospe-=dt;ac+=Math.max(0,CP+1.6-f.V)*3.2}
    if(f.noTubo&&inp.x>.3&&!f.rh)ac+=2.4*(.6+.4*Math.sin(now*7.5));
    {const y=inp.y>.35?1:inp.y<-.35?-1:0;if(y&&y!==f.pmS){f.pmN=f.pmS&&now-f.pmT<.95?f.pmN+1:1;f.pmS=y;f.pmT=now;if(f.pmN>=2&&!piv&&!f.noTubo&&!f.rh&&!f.cv&&rel>.02){f.bomba=Math.min(1.8,f.bomba+.9);if(f.pmN>=3&&f.pmN%2)f.lembra(now)}}if(now-f.pmT>1.1)f.pmN=0;
     if(inp.x>.5&&Math.abs(inp.y)<.5&&!piv&&!f.rh&&!f.cv&&!f.tail&&f.intro<=0&&!(f.abre>0)){f.fwT+=dt;if(!f.noTubo&&Math.floor(f.fwT/.56)>Math.floor((f.fwT-dt)/.56))f.lembra(now);f.bomba=Math.max(f.bomba,.9)}else f.fwT=0;
     if(f.bomba>0){ac+=f.bomba*Math.max(0,15-f.V)*1.45;f.bomba=Math.max(0,f.bomba-dt*1.4)}}
    const ao=Math.abs(f.om);ac+=ao*(2.75*sA-.055*f.V)*(1-ss(.2,.9,sl));
    {const cw=(!f.rh&&!piv&&!desl&&!f.noTubo&&f.intro<=0&&f.om>.5&&ct>-.3&&sth<.92)?cl(f.om/2.6,0,1)*(1-ss(.3,.55,rel)):0;if(cw>0&&f.V<VMAX-1.3)ac+=cw*(5.4+.055*f.V*ao)*(f.cav?1.8:1);f.cavK=Math.max(f.cavK-dt*1.1,cw);if(sth>0&&f.cavK>0)ac+=G*(.52-.24*ss(.35,.85,sth))*sA*sth*.5*f.cavK}
    if(inp.st&&!f.rh)ac-=7.5;
    if(f.rh)ac+=f.rh.f===1?Math.max(0,Math.max(CP+2.1,(f.rh.v||f.V)*mix(.96,1.04,ss(.04,.62,f.rh.t)))-f.V)*3.8:Math.max(0,(f.rh.f?7.4:8.8)-f.V)*3-Math.max(0,f.V-(f.rh.f?7.6:10.6))*5;
    if(S.foam>.05&&!f.noTubo){const k=S.foam*ss(0,.45,rel+.35*S.foam);if(k>.22){ac+=k*Math.max(0,VMAX-f.V)*.9;if(now-(f.espT||-9)>1){f.espT=now;f.V=Math.min(Math.max(f.V*1.16,f.V+1.6),VMAX);f.imp=Math.max(f.imp,.35)}}}
    if(mag<=.3&&!piv&&f.s>24)ac-=Math.min(4,(f.s-24)*.4);
    if(piv&&!(f.rh&&f.rh.f===1))f.snapT=now;else if(now-f.snapT>1.6)f.preV=f.V;if(!(f.rh&&f.rh.f===1)&&now-f.snapT<1.6)ac-=Math.max(0,f.V-(f.preV+.4))*5;
    f.V=cl(f.V+ac*dt,1.8,VMAX);
    {const q=!f.noTubo&&!piv&&!desl&&!f.rh&&!f.cv&&!f.tail&&!f.ar&&f.intro<=0&&!inp.st&&!f.reto&&!(f.abre>0);if(q&&f.om>.3&&ct>-.3&&sth<.92&&rel<.6&&(f.btV>0||rel<.35&&f.om>.8)){if(!(f.btV>0)){f.btV=f.V;f.btG=0}f.btG=Math.min(1.6,f.btG+dt*1.8*(f.cav?1.8:1)*cl(f.om/2.6,0,1)*(1-rel));f.btT=.9}else if(f.btV>0&&(!q||sth<-.1||rel>.92||(f.btT-=dt)<=0))f.btV=0;if(f.btV>0)f.V=Math.max(f.V,Math.min(f.btV+f.btG,VMAX))}
    if(f.cv&&f.cv.f===1){f.V=Math.min(f.V,Math.max(f.cv.v1,7.5)+.4);if(f.cv.op)f.V=Math.min(f.V,Math.max(6.5,f.cv.v1*(1-.38*ss(.05,.6,f.cv.t1))))}
    // ---- fases do carve
    if(f.cv&&f.cv.f===1){const C=f.cv;if(C.op?(ct<-.8&&sth<0||C.t1>1.7||f.s<2.2):(ct<-.3&&sth<0||C.t1>1.3)){C.f=2;C.t2=0;f.imp=Math.max(f.imp,.3)}}
    else if(f.cv&&f.cv.f===2){const C=f.cv;if(C.t2>(C.op?(ct<.2?1.5:1):.5)||C.op&&C.t2>.45&&f.p<.15*top){f.cv=null;f.rhTrava=true;f.rhSeg=now+.9;f.ultTop=now;f.sobeT=0;f.avisa(C.op?'Power Carve':'Carve',(C.op?1300:1000)+f.V*62)}}
    // ---- anda
    {const mv=f.rh&&f.rh.f===1?mix(.36,1,Math.max(ss(.14,.6,ct),ss(.28,.83,f.rh.t)*.65)):f.pivo>0?.85:1,back=f.rh&&f.rh.f===0&&f.rh.sob2&&ct<0?ss(.18,1.75,f.s-f.rh.sF):1;
     f.s+=(f.V*ct*mv*back-CP*(.62+.38*Math.max(0,ct))*(back<1?.25+.75*back:1))*dt;const dp=f.V*sth*mv*dt*(f.rh&&f.rh.f===1&&sth>0?.05:1),lp=Math.max(.62*top,top-.22-.05*top);f.p+=dp>0&&!(f.pivo>0)?dp*cl((top-.02-f.p)/.1,.3,1):dp>0?Math.max(0,Math.min(dp,lp-f.p)):dp}
    if(f.p<-.7)f.p+=4.2*dt*cl((-f.p-.7)/1.4+.3,0,2.2);if(f.p<-4.5)f.p=-4.5;if(f.s>66)f.s=66;
    if(!f.rh&&(f.noTubo||f.cob>.3)&&top>1)f.p=Math.min(f.p,.62*top);
    if(f.rh&&f.rh.f===1&&f.rh.s0!==undefined)f.s=Math.max(f.s,f.rh.s0-.76*ss(0,.34,f.rh.t));if(f.rh&&f.rh.f>=1)f.s+=Math.max(0,1.6-f.s)*Math.min(1,dt*3.5);else if(now<f.rhSeg)f.s+=Math.max(0,1.2-f.s)*Math.min(1,dt*3.5);
    const vp=f.V*sth;
    // ---- topo da onda
    if(f.cv&&vp>0&&f.p>top-.03)f.p=top-.03;if(f.rh&&vp>0&&f.p>top-.16){f.p=top-.16;f.rh.sobe=false}if(f.pivo>0&&!f.rh&&vp>0&&f.p>top-.3)f.p=top-.3;
    if(f.p>=top-.12&&vp>0&&!f.cv&&!f.rh&&!f.reto){
      const ped=f.arReq>0&&now-f.arReq<2.4;if((ped&&vp>(f.ar?1.8:3)||inp.ar&&vp>4)&&sth>.45&&!f.noTubo&&f.cob<=.25&&!f.tail&&f.pivo<=0)return f.decola(vp,inp,S);
      if(S.foam>.45){f.p=top-.12;f.escala=now+.6;f.ultTop=now}
      else if(f.pivo<=0){f.p=top-.22-.05*top;f.pivo=.5;f.pivoTh=-1;if(!f.tail)f.pivoAte=now+1.15;f.bate(.4+.3*sth,'snap');f.V*=.97;if(now-f.ultTop>.5&&vp>2.2)f.avisa(sth>.86?'Vertical Hit':'Off the Lip',550+sth*500+f.V*45);f.ultTop=now;f.sobeT=0}}
    if(f.p>top-.02)f.p=top-.02;
    {const preso=!f.rh&&!f.noTubo&&!(f.intro>0)&&!(f.abre>0)&&!f.reto&&rel>.86&&sth>.2&&(f.p-(f.pAnt??f.p))/dt<.8;f.pAnt=f.p;f.travou=preso?f.travou+dt:Math.max(0,f.travou-2*dt);if(f.travou>.4){f.travou=0;f.pivo=Math.max(f.pivo,.38);f.pivoTh=-.95;if(f.cv&&f.cv.f===0){f.cv.f=1;f.cv.v1=f.V;f.cv.t1=0;f.pivo=0}f.ultTop=now}}
    {const perto=ss(.72,.94,cl(f.p/top,0,1)),k=Math.max(f.gol*perto*(f.cv?0:1),0),oT=k*.62*Math.min(S.L*.18,1.6),vr=Math.max(2,f.V*.5);f.lipO+=cl((oT-f.lipO)*Math.min(1,7*dt),-vr*dt,vr*dt)}
    // ---- tubo
    const sob=!f.rh&&S.aE>3.3&&f.s>-.6&&S.z<S.tz-.2&&!f.reto;f.cob=sob?Math.min(f.cob+dt,.65):Math.max(f.cob-dt*(f.s>3.2?4:1),0);
    if(f.noTubo?f.cob>0:f.cob>=.1){f.tubo+=dt;f.tuboMin=Math.min(f.tuboMin,f.s);f.noTubo=true}
    else{if(f.tubo>.6){const fu=f.tuboMin<2.2;f.avisa(f.tubo>3.5?'Huge Barrel':fu?'Deep Barrel':'Barrel',(600+850*Math.min(f.tubo,7))*(fu?1.3:1),{dur:f.tubo});f.cospe=.7;f.tuboFora=now}f.tubo=0;f.tuboMin=9;f.noTubo=false}
    if(!f.rh&&!f.cv&&now>=f.rhSeg&&ct<-.45&&f.s>4.5&&!f.noTubo&&!f.tail&&!f.ar&&f.pivo<=0&&!f.reto&&!(f.intro>0)&&!(f.abre>0)){const h=f.th>0?f.th-2*PI:f.th;f.rh={f:0,t:0,sobe:false,vt:1.04,h,ult:f.th,esp:0,e:cl(h,-.85,.72),st:1}}
    if(f.s<-.67)return f.cai();if(f.s<1.1&&!inp.st&&ct>.3)f.V=seg(f.V,Math.max(f.V,CP+.5),6,dt)}
  bate(k,q){this.gol=1;this.imp=Math.max(this.imp,.3*k+.1);this.treme=Math.max(this.treme,.12*k+.04);this.avisa('',0,{lip:k,q})}
  lembra(n){const p=this.puxo;while(p.length&&n-p[0]>4.2)p.shift();if(p.length&&n-p[p.length-1]>1.35)p.length=0;if(!p.length||n-p[p.length-1]>=.26)p.push(n)}
  // cutback: abre, volta ate a espuma, bate nela e sai de novo na linha
  passoCut(dt,inp,S){const f=this,R=f.rh,top=S.t,now=f.t;R.t+=dt;R.h+=volta(f.th-R.ult);R.ult=f.th;if(R.sF===undefined)R.sF=cl(f.s-10.35-6.5*ss(-.5,.4,f.th),5.2,13);
    if(R.f===0&&inp.x>.3&&R.t<.3){f.rh=null;return}
    if(R.f===2){R.t2+=dt;R.esp=Math.min(.9,R.esp+dt*.55);if(R.t2>.3&&Math.cos(f.th)>.78&&Math.sin(f.th)>-.3||R.t2>2.6){f.rh=null;f.rhTrava=true;f.ultTop=now;f.sobeT=0;f.avisa('Cutback',1000+f.V*60)}return}
    if(R.f===0&&!R.sobe){const g=f.s-R.sF,volta_=Math.cos(f.th)<-.28&&R.h<-.96;if(R.t>6.2||g<-.95&&R.h<-.7){R.f=2;R.t2=0;f.pivo=0;return}if(volta_&&(g<=.45&&f.p>=.69*top||g<=-.55)){R.f=1;R.t=0;R.v=f.V;R.s0=f.s;R.esp=.24;f.pivo=.5;f.pivoTh=-.85;f.ultTop=now;f.bate(.35,'espuma');f.V=cl(f.V,CP+.65,11)}}
    else if(R.f===1&&f.pivo<=0&&Math.cos(f.th)>.74&&Math.sin(f.th)<.03){f.rh=null;f.rhTrava=true;f.cbOut=now+.7;f.rhSeg=f.rhBase=now+1.05;f.ultTop=now;f.avisa(R.st?'Cutback':'Roundhouse',(R.st?1500:1700)+f.V*40)}}
  miraCut(dt,mk,S){const f=this,R=f.rh,tp=Math.max(.25,S.t);let a,r;
    if(R.sobe){a=.7;r=3.25*mk;if(f.p>.49*tp||R.t>.72){R.sobe=false;R.e=cl(R.h,-.85,.72)}return[a,r]}
    if(R.e===undefined)R.e=cl(R.h,-.85,.72);R.vt+=dt;const g=f.s-R.sF,baixo=f.p<.55*tp;
    if(!R.sob2&&(R.vt>.58&&R.h<-2.03&&g<cl(2.55+.39*(tp-f.p),2.9,5.4)&&(baixo||g<2.6)||R.t>.9&&Math.cos(f.th)<-.4&&g<=7)){R.sob2=true;R.ct=0}
    if(R.sob2){R.ct+=dt;a=-PI-mix(1,1.38,1-ss(.6,3.2,g));r=5.6*mk}
    else if(R.vt<1.04||R.h>-2.55){const dv=f.p<.42*tp;a=dv?-PI-cl((.46*tp-f.p)*.85,-.2,1):mix(R.e,-2.88,ss(0,1.04,R.vt));r=(dv?5.8:4.55)*mk}
    else{a=-PI-cl((.46*tp-f.p)*.85,-.31,1);r=(f.p<.25*tp?5.6:4.3)*mk}
    R.esp=Math.min(.88,.11+R.vt*.65);return[a,r]}
  // depois de bater no labio a prancha vira para baixo num arco so
  chicote(dt,now,S,top){const f=this;let W=f.chic;if(W&&(f.rh||f.cv||f.pivo<=0||f.tail)){f.chic=W=null;if(!f.tail)f.slip*=.5}
    if(!W){if(!(f.pivo>0)||f.pivA>0||f.rh||f.cv||f.noTubo||f.reto||f.tail||!(Math.sin(f.th)>.1)||f.p<.5*top){f.pivA=f.pivo;return}
      let d=volta(-1.26-f.th);if(d>0)d-=2*PI;const up=mix(f.th,Math.max(f.th,1.32),.6);d+=f.th-up;const T=.24*1.35*cl(Math.abs(d)/2.5,.85,1.2)/LENTO;W=f.chic={t:0,w:.1/LENTO,T,a:f.th,b:up,d,e:0};f.pivoTh=-1.26;f.chicX=now+1.25+(T-T/1.35);f.pivo=Math.max(f.pivo,W.w+T+.1)}
    f.pivA=f.pivo;W.t+=dt;const cr=top-cl(.06*top,.14,.3);if(f.p>cr)f.p=cr+(f.p-cr)*Math.exp(-14*dt);
    if(W.t<W.w){f.th=volta(W.a+(W.b-W.a)*ss(0,1,W.t/W.w));f.om=(W.b-W.a)/W.w;return}
    const u=Math.min(1,(W.t-W.w)/W.T),e=ss(.02,.97,u),om=W.d*(e-W.e)/Math.max(dt,1e-4);W.e=e;f.th=volta(W.b+W.d*e);f.om=cl(om,-13,13);f.rail=seg(f.rail,cl(om/8,-1,1),16,dt);f.steer=cl(om*.16,-1.6,1.6);f.slip=-.16*Math.sin(PI*ss(.1,1,u));
    if(u>=1){f.slip=0;f.om=-.8;f.chic=null;f.pivo=0;f.pivA=0;f.snapQ=0;f.ret={t:0,f:0,pt:0}}}
  decola(vp,inp,S){const f=this,st=cl(vp/Math.max(f.V,.1),0,1),hT=cl(.012*f.V*f.V+.05*f.V,.5,3.8)*(.7+.3*st)*(.7+.38*ss(10.5,13.5,f.V)*(.35+.65*cl(f.bomba/1.2,0,1)));
    f.modo='ar';f.ar=null;f.arReq=0;f.tail=null;f.slip=0;f.vh=Math.sqrt(2*GA*hT);f.oop=inp.x<-.3;if(f.oop)f.vh*=1.16;f.tAr=0;f.durAr=2*f.vh/GA;f.giro=f.flip=f.dirG=0;f.th0=f.th;f.hMax=0;f.grabT=0;
    let c=0;const p=f.puxo,n=f.t;if(p.length&&n-p[p.length-1]<1.45){for(const t of p){const a=n-t;if(a>=0&&a<4.2)c+=1-ss(3.25,4.2,a)}c*=1-ss(.85,1.45,n-p[p.length-1])}p.length=0;f.lev=.7+.3*ss(2,5,c);f.h=.05*f.lev;f.vh*=f.lev;f.vsA=f.V*Math.cos(f.th)-CP*.42-(f.oop?2.4:0);f.bate(.5,'ar')}
  noAr(dt,inp){const f=this,g=GA*f.lev;f.tAr+=dt;f.vh-=g*dt;f.h+=f.vh*dt;f.hMax=Math.max(f.hMax,f.h);f.s+=f.vsA*dt;
    const tL=(f.vh+Math.sqrt(Math.max(0,f.vh*f.vh+2*g*Math.max(f.h,0))))/g,seg_=Math.abs(inp.x)>.3;if(seg_)f.dirG=-Math.sign(inp.x);
    if(!f.oop&&seg_&&inp.x<0&&f.tAr<.22&&Math.abs(f.giro)<.6){f.oop=true;f.vsA-=2.4}
    if(f.oop){const r=2*PI-f.giro;if(r>0)f.giro+=Math.min(r,cl(r/Math.max(tL-.05,.06),3,16)*dt)}
    else if(seg_&&tL>.26&&f.flip<.3)f.giro=cl(f.giro-inp.x*9*dt,-2*PI,2*PI);
    else{const k=f.giro/PI,d=f.dirG||Math.sign(f.giro)||1,h=seg_?.02:.3;let tg=(d>0?Math.ceil(k-h):Math.floor(k+h))*PI;if(Math.abs(tg-f.giro)>18*Math.max(tL-.04,.06))tg-=d*PI;tg=cl(tg,-2*PI,2*PI);const dd=tg-f.giro;f.giro+=Math.sign(dd)*Math.min(Math.abs(dd),cl(Math.abs(dd)/Math.max(tL-.04,.06),3.5,18)*dt)}
    if(Math.abs(inp.y)>.3&&Math.abs(f.giro)<.6&&!f.oop)f.flip=Math.min(2*PI,f.flip+Math.abs(inp.y)*7.4*dt);else{const tg=f.flip>PI?2*PI:0;f.flip+=cl(tg-f.flip,-4.5*dt,4.5*dt)}
    if(inp.ar)f.grabT+=dt;if(Math.abs(f.vh)<1.6*f.lev)f.slow=Math.max(f.slow,.06);
    const S=parede(f.s,99,f.S);f.p=S.t;f.lipO=seg(f.lipO,.4,6,dt);
    if(f.h<=0&&f.vh<0){const r=volta(f.giro),ok=Math.abs(r)<1.14,rev=Math.abs(Math.abs(r)-PI)<1.14,vf=Math.round(f.flip/(2*PI));f.h=0;if(f.s<.2||!ok&&!rev||Math.abs(volta(f.flip))>.9)return f.cai();
      f.modo='onda';f.p=S.t-.18;f.th=-.95;f.om=f.rail=0;f.V=Math.max(f.V*.94,6.6);f.giroVis=Math.abs(r)>PI/2?-Math.sign(f.dirG||1)*Math.abs(r):r;f.pouso=.45;f.pivo=0;f.pivA=0;f.ultTop=f.t;f.imp=1;f.treme=.3;const rot=Math.round(Math.abs(f.giro)/PI)*180;
      let n=vf?'Backflip'+(rot?' '+rot:''):rot===0?'Air':rot===180?'Air Reverse':'Air '+rot;if(f.oop&&rot>=360&&!vf)n='Alley-Oop';if(f.grabT>.25)n+=' Grab';f.avisa(n,1300+700*f.hMax+rot*9+(f.grabT>.25?400:0)+vf*1900+(f.oop?700:0),{pousa:1});f.flip=0;f.giro=0;f.oop=false}}
}
