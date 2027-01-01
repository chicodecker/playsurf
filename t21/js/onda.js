// Teste 12 - a onda da piscina. A forma nasce de uma curva: o angulo da parede cresce ao longo do arco,
// e a altura/fechamento mudam com a distancia ate o ponto onde ela quebra (s = metros a frente do ponto).
export const CP=7.2,SUBIDA=2.1;
const cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const curva=P=>{const n=P.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]));m.push(d[0]);for(let i=1;i<n-1;i++)m.push(d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));m.push(d[n-2]);
 return x=>{if(x<=P[0][0])return P[0][1];if(x>=P[n-1][0])return P[n-1][1];let i=0;while(P[i+1][0]<x)i++;const h=P[i+1][0]-P[i][0],t=(x-P[i][0])/h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*P[i][1]+(t3-2*t2+t)*h*m[i]+(3*t2-2*t3)*P[i+1][1]+(t3-t2)*h*m[i+1]}};
// duas ondas-chave: A = mais aberta, B = mais tubular; a de verdade fica entre as duas
const suave=f=>x=>{let s=0,w=0;for(let i=-8;i<9;i++){const k=Math.exp(-i*i/18);s+=k*f(x+i*.28);w+=k}return s/w};
const ANG=[curva([[-7,150],[-3,238],[0,246],[2.6,219],[4.8,192],[7,168],[9.2,152],[11.4,142],[13.6,134],[15.8,129],[20,124],[26,120],[33,115],[45,109],[70,101],[110,86],[190,60]]),
           curva([[-7,160],[-3,256],[0,262],[2.6,240],[4.8,221],[7,199],[9.2,176],[11.4,157],[13.6,142],[15.8,133],[20,126],[26,121],[33,116],[45,110],[70,102],[110,86],[190,60]])];
const ARC=[curva([[-7,11.4],[0,12.0],[2.6,11.7],[4.8,11.0],[7,10.0],[9.2,9.5],[11.4,9.15],[16,8.9],[24,8.5],[40,8.1],[60,8.0],[75,8.3],[120,7.6],[190,6]]),
           curva([[-7,11.8],[0,12.5],[2.6,12.3],[4.8,11.8],[7,10.8],[9.2,9.9],[11.4,9.35],[16,8.95],[24,8.5],[40,8.1],[60,8.0],[75,8.3],[120,7.6],[190,6]])];
for(const A of [ANG,ARC])for(let i=0;i<2;i++)A[i]=suave(A[i]);
const FORCA=curva([[-260,0],[-150,.18],[-60,.42],[-20,.72],[-6,.96],[0,1],[80,1],[130,.8],[200,.42],[270,.12],[330,0]]);
export const NF=16,NQ=64,NC=16,NR=22,NB=14,NV=NF+NQ+1+NC+NR+NB;
const FRENTE=[62,46,36,28,22,17,13.5,10.5,8,6,4.4,3.1,2.1,1.3,.75,.33];
export const COL=(()=>{const c=[];for(let i=0;i<22;i++)c.push(-9-251*Math.pow(1-i/22,1.9));for(let i=0;i<246;i++)c.push(-9+81*i/246);for(let i=0;i<30;i++)c.push(72+258*Math.pow(i/29,1.7));return new Float32Array(c)})();
export const NS=COL.length;
function coluna(s,k,P,o){ // P: NV pares z,y ; aux: arco, espessura, tipo
 const F=FORCA(s),phi=ANG[k](s)*Math.PI/180*Math.pow(F,.35),L=ARC[k](s)*(.35+.65*F)*(F>.999?1:Math.pow(F,.35)),pw=mix(1.62,1.34,ss(2,14,s));
 const z=[],y=[],a=[];let Z=0,Y=0;const d=L/NQ;z.push(0);y.push(0);a.push(0);
 for(let i=1;i<=NQ;i++){const m=phi*Math.pow((i-.5)/NQ,pw);Z-=Math.cos(m)*d;Y+=Math.sin(m)*d;z.push(Z);y.push(Y);a.push(phi*Math.pow(i/NQ,pw))}
 // crista em z=0 nas partes abertas; perto do tubo o ponto mais alto fica la
 let im=0;for(let i=1;i<=NQ;i++)if(y[i]>y[im])im=i;const cz=z[im]-mix(.35,0,ss(4,16,s));for(let i=0;i<=NQ;i++)z[i]-=cz;
 // atras do ponto: a parede vira um monte de espuma
 const mo=ss(-2.2,-6.5,s),pz=z[NQ],py=y[NQ],pa=a[NQ];if(mo>0){const hh=3.75*Math.pow(F,.8);for(let i=0;i<=NQ;i++){const u=i/NQ,zz=mix(7.4,.2,u),yy=hh*(ss(0,.52,u)*.80+.20*Math.sin(u*1.57));z[i]=mix(z[i],zz,mo);y[i]=mix(y[i],yy,mo);a[i]=mix(a[i],u<.5?.75:.2,mo)}im=NQ}
 let j=0;const put=(zz,yy,arc,esp,tp,ang)=>{P.z[j]=zz;P.y[j]=yy;P.arc[j]=arc;P.esp[j]=esp;P.tp[j]=tp;P.a[j]=ang;j++};
 for(let i=0;i<NF;i++)put(z[0]+FRENTE[i],0,-FRENTE[i],3,0,0);
 const esp=q=>{const t=(1-q)*L;return .05+.085*t+.030*t*t}; // espessura cresce da ponta para tras
 for(let i=0;i<=NQ;i++)put(z[i],y[i],i/NQ*L,Math.min(3,esp(i/NQ)+(mo>0?3*mo:0)),1,a[i]);
 // cortina: a ponta cai livre ate a agua
 const cai=ss(4.6,.6,s)*(1-ss(-6.3,-8,s)),tz=mix(pz,z[NQ],ss(.93,1,mo)),ty=Math.min(py,mix(py,z[NQ]>0?3.6:y[NQ],mo));let vz=-Math.cos(pa)*3.4+1.0,vy=Math.min(0,Math.sin(pa)*3.4);const T=(vy+Math.sqrt(Math.max(0,vy*vy+2*9.8*Math.max(0,ty-.05))))/9.8*cai;
 for(let i=1;i<=NC;i++){const t=T*i/NC;put(tz+vz*t,ty+vy*t-4.9*t*t,L+i/NC*Math.max(.01,ty*cai),i/NC,2,pa)}
 // lado de fora: volta da ponta ate a crista, depois as costas
 let ic=im;const ab=NQ-ic;let lz=z[NQ],ly=y[NQ];
 for(let i=0;i<NR;i++){const q=NQ-ab*(i/(NR-1)),i0=Math.min(NQ-1,q|0),f=q-i0,zz=mix(z[i0],z[i0+1],f),yy=mix(y[i0],y[i0+1],f),an=mix(a[i0],a[i0+1],f);const e=Math.min(.75,esp(q/NQ)-.05)*ss(0,6,ab)*(1-mo);lz=zz-Math.sin(an)*e;ly=yy-Math.cos(an)*e;put(lz,ly,L+.1+i*.12,3,3,an)}
 const H=ly;for(let i=1;i<=NB;i++){const u=i/NB,D=mix(26,22,mo)*Math.pow(u,1.55),r=D;let h=(1-ss(-2.5,24,r))/(1-ss(-2.5,24,0));h=mix(h,Math.exp(-r*r/60),.35)*(1-ss(17,26,r));put(lz-D-(i===NB?60:0),H*h*(i===NB?0:1),L+3+D,3,3,0)}
 o.top=L;o.H=y[im];o.ang=a[NQ];o.mo=mo;o.F=F;o.tipZ=z[NQ];o.tipY=y[NQ]}
const tab=()=>({z:new Float32Array(NS*NV),y:new Float32Array(NS*NV),top:new Float32Array(NS),H:new Float32Array(NS),ang:new Float32Array(NS),mo:new Float32Array(NS),F:new Float32Array(NS),arc:new Float32Array(NS*NV),esp:new Float32Array(NS*NV),tp:new Float32Array(NS*NV),a:new Float32Array(NS*NV),n:new Float32Array(NS*NV*3),tz:new Float32Array(NS),ty:new Float32Array(NS)});
export const K=[tab(),tab()];
{const P={z:[],y:[],arc:[],esp:[],tp:[],a:[]},o={};
 for(let k=0;k<2;k++){const T=K[k];for(let c=0;c<NS;c++){coluna(COL[c],k,P,o);const b=c*NV;for(let j=0;j<NV;j++){T.z[b+j]=P.z[j];T.y[b+j]=P.y[j];T.arc[b+j]=P.arc[j];T.esp[b+j]=P.esp[j];T.tp[b+j]=P.tp[j];T.a[b+j]=P.a[j]}T.top[c]=o.top;T.H[c]=o.H;T.ang[c]=o.ang;T.mo[c]=o.mo;T.F[c]=o.F;T.tz[c]=o.tipZ;T.ty[c]=o.tipY}
  // normais por diferencas centrais (para o lado do ar)
  for(let c=0;c<NS;c++)for(let j=0;j<NV;j++){const a=Math.max(0,c-1)*NV+j,b=Math.min(NS-1,c+1)*NV+j,i=c*NV+j;let u=c*NV+Math.max(0,j-1),v=c*NV+Math.min(NV-1,j+1);if(j===NF+NQ+NC)v=i;if(j===NF+NQ+NC+1)u=i;const ax=COL[Math.min(NS-1,c+1)]-COL[Math.max(0,c-1)],ay=T.y[b]-T.y[a],az=T.z[b]-T.z[a],by=T.y[v]-T.y[u],bz=T.z[v]-T.z[u];let nx=by*az-bz*ay,ny=bz*0-(-1)*0,nz=0;/* t_s x t_p */nx=ay*bz-az*by;ny=az*0-ax*bz;nz=ax*by-ay*0;const l=Math.hypot(nx,ny,nz)||1;T.n[i*3]=nx/l;T.n[i*3+1]=ny/l;T.n[i*3+2]=nz/l}
 }}
const colI=s=>{let a=0,b=NS-1;if(s<=COL[0])return 0;if(s>=COL[b])return b-1e-3;while(b-a>1){const m=(a+b)>>1;COL[m]<=s?a=m:b=m}return a+(s-COL[a])/(COL[b]-COL[a])};
export const est={mix:.5};
// a onda respira: incha na entrada, abaixa no meio e volta a crescer (tempo da onda em segundos), com uma ondulacao que anda com a agua
export const respira=curva([[0,1.19],[1.8,1.195],[4.1,1.147],[6.5,1.073],[8.8,.985],[11.1,1.041],[14.6,1.047],[16.9,1.018],[19.2,.965],[21.5,.827],[23.9,.833],[27.3,.894],[29.7,.908],[32,1.01],[34.3,1.05],[35.5,1.064],[37.8,.94],[39,.92],[41.3,1.049],[43.6,1.088],[45.9,1.065],[47.1,.978],[48.2,.853],[49.4,.849],[51.7,.965],[54,1.05],[57.5,1.10],[62,1.10]]);
export const ONDULA='(.044*sin(x*.068)+.020*sin(x*.31+1.3)+.011*sin(x*.93+.6))';export const ondu=s=>{if(est.X===undefined)return 1;const x=s+est.X;return 1+.044*Math.sin(x*.068)+.020*Math.sin(x*.31+1.3)+.011*Math.sin(x*.93+.6)};
export const altura=()=>est.X===undefined?1:1+(respira(est.T)-1)*.8;
// onde ela esta fechada em espuma: a juncao que chega de frente (dos 28 aos 40 s), o fechamento do fim (dos 53 s em diante) e a espuma que se junta para o cutback
Object.assign(est,{T:0,rs:0,rk:0});
export const fecha=s=>{const a=20-4.65*(est.T-33.4);return Math.max(ss(a-2,a+2,s)*(1-ss(a+8.9,a+12.9,s)),1-ss(-3,3,s-3-8*(est.T-53)),est.rk>.01?ss(.25,.9,est.rk)*(1-ss(est.rs-2.4,est.rs+2.4,s)):0)};
export const FECHA=`uniform vec4 uFe;float fecha(float s){float a=20.-4.65*(uFe.x-33.4);return max(max(smoothstep(a-2.,a+2.,s)*(1.-smoothstep(a+8.9,a+12.9,s)),1.-smoothstep(-3.,3.,s-3.-8.*(uFe.x-53.))),smoothstep(.25,.9,uFe.z)*(1.-smoothstep(uFe.y-2.4,uFe.y+2.4,s)));}`;
// amostra a parede em (s,p): p = metros de arco subindo a partir do pe da onda
const CM=(()=>{let b=0;for(let c=0;c<NS;c++)if(Math.abs(COL[c]+8.6)<Math.abs(COL[b]+8.6))b=c;return b})(),MH=1.10;
export function amostra(s,p,o){const f=colI(s),i=f|0,u=f-i,m=est.mix;let z=0,y=0,a=0,top=0,H=0,ang=0,mo=0,tz=0,ty=0;const n=[0,0,0],W=[(1-m)*(1-u),(1-m)*u,m*(1-u),m*u];
 for(let q=0;q<4;q++){const T=K[q>>1],c=i+(q&1);top+=W[q]*T.top[c]}
 const pp=Math.min(p,top);
 for(let q=0;q<4;q++){const T=K[q>>1],c=i+(q&1),w=W[q],b=c*NV;H+=w*T.H[c];ang+=w*T.ang[c];mo+=w*T.mo[c];tz+=w*T.tz[c];ty+=w*T.ty[c];
  if(pp<=0){z+=w*(T.z[b+NF]-pp);n[1]+=w}else{const g=pp/top*NQ,j=Math.min(NQ-1,g|0),h=g-j,e=b+NF+j;z+=w*mix(T.z[e],T.z[e+1],h);y+=w*mix(T.y[e],T.y[e+1],h);a+=w*mix(T.a[e],T.a[e+1],h);for(let c3=0;c3<3;c3++)n[c3]+=w*mix(T.n[e*3+c3],T.n[(e+1)*3+c3],h)}}
 const l=Math.hypot(...n)||1;const od=ondu(s)*altura(),fe=fecha(s);if(fe>.002&&mo<1){const e=CM*NV,T=K[0],g=pp<=0?0:pp/top*NQ,j=Math.min(NQ-1,g|0),h=g-j,q=e+NF+j,w=fe,yy=pp<=0?0:mix(T.y[q],T.y[q+1],h),zz=pp<=0?T.z[e+NF]-pp:mix(T.z[q],T.z[q+1],h);y=mix(y,yy*MH,w);z=mix(z,zz,w);a=mix(a,pp<=0?0:mix(T.a[q],T.a[q+1],h),w);n[0]*=1-w;for(let c3=0;c3<3;c3++)n[c3]=mix(n[c3],pp<=0?(c3===1?1:0):T.n[q*3+c3],w);H=mix(H,T.H[CM]*MH,w);ang=mix(ang,T.ang[CM],w);mo=Math.max(mo,w);tz=mix(tz,T.tz[CM],w);ty=mix(ty,T.ty[CM]*MH,w)}H*=od;ty*=od;o.x=s;o.y=y*od;o.z=z;o.nx=n[0]/l;o.ny=n[1]/l;o.nz=n[2]/l;o.a=a;o.top=top;o.H=H;o.ang=ang;o.mo=mo;o.tz=tz;o.ty=ty;o.fe=fe;return o}
export function malha(THREE){const g=new THREE.BufferGeometry(),N=NS*NV,A=new Float32Array(N*3),B=new Float32Array(N*3),X=new Float32Array(N*4),Y=new Float32Array(N*2);
 for(let c=0;c<NS;c++)for(let j=0;j<NV;j++){const i=c*NV+j;A[i*3]=B[i*3]=COL[c];A[i*3+1]=K[0].y[i];A[i*3+2]=K[0].z[i];B[i*3+1]=K[1].y[i];B[i*3+2]=K[1].z[i];X[i*4]=K[0].arc[i];X[i*4+1]=K[1].arc[i];X[i*4+2]=K[0].esp[i];X[i*4+3]=K[0].tp[i];Y[i*2]=(K[0].top[c]+K[1].top[c])/2;Y[i*2+1]=K[0].H[c]}
 g.setAttribute('position',new THREE.BufferAttribute(A,3));g.setAttribute('posB',new THREE.BufferAttribute(B,3));g.setAttribute('normal',new THREE.BufferAttribute(K[0].n,3));g.setAttribute('nrmB',new THREE.BufferAttribute(K[1].n,3));g.setAttribute('aux',new THREE.BufferAttribute(X,4));g.setAttribute('aux2',new THREE.BufferAttribute(Y,2));
 {const M=new Float32Array(N*2),Mn=new Float32Array(N*3);for(let c=0;c<NS;c++)for(let j=0;j<NV;j++){const i=c*NV+j,e=CM*NV+j;M[i*2]=K[0].y[e]*MH;M[i*2+1]=K[0].z[e];for(let q=0;q<3;q++)Mn[i*3+q]=q?K[0].n[e*3+q]:0}g.setAttribute('monte',new THREE.BufferAttribute(M,2));g.setAttribute('monteN',new THREE.BufferAttribute(Mn,3))}
 const I=[];for(let c=0;c<NS-1;c++)for(let j=0;j<NV-1;j++){if(j===NF+NQ+NC)continue;const a=c*NV+j,b=a+NV;I.push(a,b,a+1,b,b+1,a+1)}g.setIndex(I);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);return g}
