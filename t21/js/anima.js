// Teste 12 - animacao: as poses gravadas do jogo oficial, escolhidas pelo estado do surfista (casamento de movimento) e fundidas
const cl=(x,a,b)=>x<a?a:x>b?b:x;
// posicoes das colunas em meta
export const C={s:0,p:1,top:2,th:3,V:4,om:5,rail:6,slip:7,h:8,vh:9,al:10,aE:11,foam:12,tube:13,piv:14,rp:15,rq:18,md:22,tb:23,cv:24,rh:25,tt:26,b23:27,intro:28,kx:29,ky:30,sp:31,sh:32,alt:33,e:34,spv:35,flip:36,a:37,bq:38,spin:42,open:43};
export async function abre(url){const r=await fetch(url);if(!r.ok)throw new Error(url+' '+r.status);let b=new Uint8Array(await r.arrayBuffer());
 if(b[0]===31&&b[1]===139)b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 const hl=new DataView(b.buffer,b.byteOffset).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(b.subarray(4,4+hl))),{nf,NC,M,N,AN}=H;let o=4+hl;const m=new Float32Array(b.slice(o,o+nf*M*4).buffer);o+=nf*M*4;
 const D=new Float32Array(nf*NC),L=nf*NC;let i=0;for(let c=0;c<NC;c++){const k=1/(c<N*7?(c%7<3?H.K[0]:H.K[1]):H.K[2]);let v=0;for(let f=0;f<nf;f++,i++){const u=b[o+i]|b[o+L+i]<<8;v+=(u>>>1)^-(u&1);v=v<<16>>16;D[f*NC+c]=v*k}}
 return new Anima(H,m,D)}
const PESO={sn:2.6,cs:1.7,om:.34,rail:1.0,slip:2.0,rel:1.7,V:.07,piv:1.6,cv:1.8,rh:2.0,tt:1.4,b23:.8,tb:2.2,kx:.45,ky:.30,h:.9,u:2.6,grab:2.0,giro:.55,fase:1};
export class Anima{constructor(H,m,D){Object.assign(this,{H,m,D,nf:H.nf,NC:H.NC,N:H.N});const nf=H.nf,g=(c,f)=>m[c*nf+f];this.g=g;this.fimSeg=new Int32Array(nf);for(const[,a,n]of H.seg)for(let f=a;f<a+n;f++)this.fimSeg[f]=a+n-1;
  this.F=[];const air=new Float32Array(nf);for(let f=0;f<nf;f++)if(g(C.md,f)===1){let a=f,b=f;while(a>0&&g(C.md,a-1)===1&&this.fimSeg[a-1]===this.fimSeg[f])a--;while(b<this.fimSeg[f]&&g(C.md,b+1)===1)b++;air[f]=(g(C.a,f)-g(C.a,a))/Math.max(.05,g(C.a,b)-g(C.a,a))}
  for(let f=0;f<nf;f++)this.F.push(this.tracos({ar:g(C.md,f)===1,th:g(C.th,f),om:g(C.om,f),rail:g(C.rail,f),slip:g(C.slip,f),rel:g(C.p,f)/Math.max(.5,g(C.top,f)),V:g(C.V,f),piv:g(C.piv,f)>0,cv:g(C.cv,f),rh:g(C.rh,f),tt:g(C.tt,f),b23:g(C.b23,f),tb:g(C.tb,f),kx:g(C.kx,f),ky:g(C.ky,f),h:g(C.h,f),u:air[f],grab:g(C.sp,f),intro:g(C.intro,f),giro:Math.abs(g(C.spin,f))>.8?1:0,st:g(C.sh,f)}));
  this.ok=new Uint8Array(nf);for(let f=0;f<nf;f++){const s=Math.abs(g(C.slip,f));this.ok[f]=g(C.md,f)<2&&this.fimSeg[f]-f>8&&(s<3.6||g(C.tt,f)>0)?1:0}
  // quadros em que um pe nao toca a prancha ficam fora
  {const NC=this.NC,q=[0,0,0,0],A=[0,0,0],h=[[],[]];for(let f=0;f<nf;f++){for(let c=0;c<4;c++)q[c]=g(C.bq+c,f);[48,52].forEach((a,s)=>{rotaI(q,0,[D[f*NC+a*7],D[f*NC+a*7+1],D[f*NC+a*7+2]],A);h[s].push(A.slice())})}
   const md=h.map(v=>[0,1,2].map(c=>v.map(x=>x[c]).sort((a,b)=>a-b)[v.length>>1]));const lg=[.16,.05,.16],mau=(f,s)=>h[s][f].some((x,c)=>Math.abs(x-md[s][c])>lg[c]);this.fora=0;for(let f=0;f<nf;f++)if(mau(f,0)||mau(f,1)){this.ok[f]=this.ok[f]&&g(C.intro,f)>0?2:0;this.fora++}this.alt=md}
  this.f=0;this.v=null;this.q=0;this.cam=[];this.out=new Float32Array(this.NC+7+4);this.tmp=new Float32Array(this.NC+7+4);this.troca=0;this.dist=0;this.trocas=0}
 tracos(e){const P=PESO,cvN=e.cv<0?0:e.cv>=10?4+(e.cv-10):1+e.cv;return[e.ar?9:0,P.sn*Math.sin(e.th),P.cs*Math.cos(e.th),P.om*e.om,P.rail*e.rail,P.slip*Math.sin(cl(e.slip,-6.3,6.3)/2),P.rel*cl(e.rel,-1,1.05),P.V*e.V,P.piv*(e.piv?1:0),cvN,e.rh,e.tt,P.b23*(e.b23?1:0),P.tb*(e.tb?1:0),P.kx*e.kx,P.ky*e.ky,P.h*e.h,P.u*e.u,P.grab*(e.ar&&e.grab?1:0),4*cl(e.intro||0,0,1.5),P.giro*2*(e.giro||0),1.2*(e.st||0)]}
 d(A,B){let s=0;for(let i=0;i<A.length;i++){const q=A[i]-B[i];if(i===9)s+=q?(A[9]&&B[9]?1.3:3.2):0;else if(i===10)s+=q?(A[10]>=0&&B[10]>=0?1.1:3.6):0;else if(i===11)s+=q?1.4:0;else s+=q*q}return s}
 // e: estado do motor; dt em segundos de jogo real
 passo(e,dt,vel=1){const T=this.tracos(e);this.f+=dt*30*vel;const fi=Math.min(this.fimSeg[Math.floor(this.f)|0]??0,Math.floor(this.f));this.q-=dt;
  const cur=this.F[Math.min(this.nf-1,Math.floor(this.f))],dc=this.d(T,cur),fim=this.f>=this.fimSeg[fi]-1;this.dist=dc;
  if(this.q<=0||fim||dc>2.2||this.ok[Math.floor(this.f)]!==1&&!(e.intro>0)){this.q=.09;let bm=-1,bd=1e9;for(let f=0;f<this.nf;f++){if(!this.ok[f]||this.ok[f]===2&&!(e.intro>0))continue;const d=this.d(T,this.F[f]);if(d<bd){bd=d;bm=f}}
   if(fim||this.ok[Math.floor(this.f)]!==1&&!(e.intro>0)||bd<dc*.62-.10&&Math.abs(bm-this.f)>4){this.amostra(this.out,1);this.cam=this.out.slice();this.cw=1;this.ct=dc>2.5?.16:.26;this.f=bm;this.trocas++}}
  if(this.cw>0)this.cw=Math.max(0,this.cw-dt/this.ct);this.amostra(this.out);return this.out}
 // quadro atual (com a fusao): poses dos ossos + escala + rp,rq,bq
 amostra(o){const f0=Math.min(this.nf-1,Math.floor(this.f)),f1=Math.min(this.fimSeg[f0],f0+1),u=cl(this.f-f0,0,1),D=this.D,NC=this.NC,a=f0*NC,b=f1*NC,N7=this.N*7;for(let c=0;c<NC;c++)o[c]=D[a+c]+(D[b+c]-D[a+c])*u;
  for(let k=0;k<3;k++)o[NC+k]=this.g(C.rp+k,f0)*(1-u)+this.g(C.rp+k,f1)*u;const q=(c,p)=>{let d=0;for(let k=0;k<4;k++)d+=this.g(c+k,f0)*this.g(c+k,f1);const s=d<0?-1:1;for(let k=0;k<4;k++)o[NC+p+k]=this.g(c+k,f0)*(1-u)+this.g(c+k,f1)*u*s};q(C.rq,3);q(C.bq,7);
  {const l=Math.hypot(o[NC+7],o[NC+8],o[NC+9],o[NC+10])||1;this.b0=[0,1,2,3].map(c=>o[NC+7+c]/l);this.l0=this.l0||new Float32Array(16);for(const a of[48,52])for(let c=0;c<3;c++)this.l0[(a-48)*2+c]=o[a*7+c]}
  const w=this.cw>0&&this.cam.length?this.cw*this.cw*(3-2*this.cw):0;if(w>0){const z=this.cam;const mq=i=>{let d=0;for(let k=0;k<4;k++)d+=o[i+k]*z[i+k];const s=d<0?-1:1;for(let k=0;k<4;k++)o[i+k]=o[i+k]*(1-w)+z[i+k]*w*s};for(let i=0;i<N7;i+=7){for(let k=0;k<3;k++)o[i+k]=o[i+k]*(1-w)+z[i+k]*w;mq(i+3)}for(let i=N7;i<NC+3;i++)o[i]=o[i]*(1-w)+z[i]*w;mq(NC+3);mq(NC+7)}
  // na fusao os pes ficam presos na prancha: tornozelos misturados no espaco dela
  if(w>0){const z=this.cam;for(const a of[48,52]){const i=a*7,A=[0,0,0],B=[0,0,0];rotaI(this.b0,0,[this.l0[(a-48)*2],this.l0[(a-48)*2+1],this.l0[(a-48)*2+2]],A);rotaI(z,NC+7,[z[i],z[i+1],z[i+2]],B);for(let c=0;c<3;c++)A[c]=A[c]*(1-w)+B[c]*w;const l=Math.hypot(o[NC+7],o[NC+8],o[NC+9],o[NC+10])||1,q=[0,1,2,3].map(c=>o[NC+7+c]/l);rota(q,0,A,B);for(let c=0;c<3;c++)o[i+c]=B[c]}}
  const nq=i=>{const l=Math.hypot(o[i],o[i+1],o[i+2],o[i+3])||1;for(let k=0;k<4;k++)o[i+k]/=l};for(let i=3;i<N7;i+=7)nq(i);nq(NC+3);nq(NC+7);return o}
 // matrizes 3x4 dos ossos (linhas) para a textura: devolve em M (N*12). Cada osso gira na sua junta, por isso a fusao nao estica nada
 matrizes(o,M){const N=this.N,PIV=this.H.PIV,PAR=this.PA||(this.PA=Array.from({length:N},(_,k)=>this.H.PAR[k]===undefined?-1:this.H.PAR[k])),AN=this.H.AN,S0=this.H.S0,P=this.P||(this.P=new Float32Array(N*7)),or=this.or||(this.or=this.ordem(PAR));const esc=this.es||(this.es=new Float32Array(N*3));esc.fill(S0);AN.forEach((k,m)=>{for(let c=0;c<3;c++)esc[k*3+c]=S0*(1+o[N*7+m*3+c])});
  const faz=k=>{const i=k*7,j=PAR[k]*7;let px=o[i],py=o[i+1],pz=o[i+2],x=o[i+3],y=o[i+4],z=o[i+5],w=o[i+6];if(PAR[k]>=0){const X=P[j+3],Y=P[j+4],Z=P[j+5],W=P[j+6];const ix=W*px+Y*pz-Z*py,iy=W*py+Z*px-X*pz,iz=W*pz+X*py-Y*px,iw=-X*px-Y*py-Z*pz;px=ix*W+iw*-X+iy*-Z-iz*-Y+P[j];py=iy*W+iw*-Y+iz*-X-ix*-Z+P[j+1];pz=iz*W+iw*-Z+ix*-Y-iy*-X+P[j+2];const a=W*x+X*w+Y*z-Z*y,b=W*y-X*z+Y*w+Z*x,c=W*z+X*y-Y*x+Z*w,d=W*w-X*x-Y*y-Z*z;x=a;y=b;z=c;w=d}P[i]=px;P[i+1]=py;P[i+2]=pz;P[i+3]=x;P[i+4]=y;P[i+5]=z;P[i+6]=w};
  for(const k of or)faz(k);
  // pes presos: na fusao, coxa e perna giram ate o tornozelo cair onde ele deve estar
  if(this.cw>0)for(const[h,k,a,ex]of[[46,47,48,[69]],[50,51,52,[70]]]){const L=[0,1,2].map(c=>(PIV[a][c]-PIV[k][c])*esc[k*3+c]),R=[0,0,0],T=[P[a*7],P[a*7+1],P[a*7+2]];const fim=()=>{rota(P,k*7+3,L,R);for(let c=0;c<3;c++)R[c]+=P[k*7+c]};
   for(let n=0;n<6;n++){fim();if(Math.hypot(R[0]-T[0],R[1]-T[1],R[2]-T[2])<.002)break;for(const b of[k,h]){fim();const u=[0,1,2].map(c=>R[c]-P[b*7+c]),v=[0,1,2].map(c=>T[c]-P[b*7+c]),lu=Math.hypot(...u),lv=Math.hypot(...v);if(lu<1e-4||lv<1e-4)continue;const q=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0],lu*lv+u[0]*v[0]+u[1]*v[1]+u[2]*v[2]],l=Math.hypot(...q)||1;for(let c=0;c<4;c++)q[c]/=l;
     const g=i=>{const x=P[i],y=P[i+1],z=P[i+2],w=P[i+3],[X,Y,Z,W]=q;P[i]=W*x+X*w+Y*z-Z*y;P[i+1]=W*y-X*z+Y*w+Z*x;P[i+2]=W*z+X*y-Y*x+Z*w;P[i+3]=W*w-X*x-Y*y-Z*z};g(b*7+3);if(b===h){const d=[0,1,2].map(c=>P[k*7+c]-P[h*7+c]),e=[0,0,0];rota(q,0,d,e);for(let c=0;c<3;c++)P[k*7+c]=P[h*7+c]+e[c];g(k*7+3);for(const x of ex)faz(x)}}}fim();for(let c=0;c<3;c++)P[a*7+c]=R[c];for(const f of a===48?[49]:[53,54])faz(f)}
  for(let k=0;k<N;k++){const i=k*7,x=P[i+3],y=P[i+4],z=P[i+5],w=P[i+6],sx=esc[k*3],sy=esc[k*3+1],sz=esc[k*3+2],q=k*12,c=PIV[k];M[q]=(1-2*(y*y+z*z))*sx;M[q+1]=2*(x*y-z*w)*sy;M[q+2]=2*(x*z+y*w)*sz;M[q+4]=2*(x*y+z*w)*sx;M[q+5]=(1-2*(x*x+z*z))*sy;M[q+6]=2*(y*z-x*w)*sz;M[q+8]=2*(x*z-y*w)*sx;M[q+9]=2*(y*z+x*w)*sy;M[q+10]=(1-2*(x*x+y*y))*sz;for(let r=0;r<3;r++){const e=q+r*4;M[e+3]=P[i+r]-M[e]*c[0]-M[e+1]*c[1]-M[e+2]*c[2]}}return M}
 ordem(PAR){const r=[],v=new Set,go=k=>{if(v.has(k))return;if(PAR[k]>=0)go(PAR[k]);v.add(k);r.push(k)};for(let k=0;k<PAR.length;k++)go(k);return r}
}
const rota=(P,i,v,o)=>{const x=P[i],y=P[i+1],z=P[i+2],w=P[i+3],a=w*v[0]+y*v[2]-z*v[1],b=w*v[1]+z*v[0]-x*v[2],c=w*v[2]+x*v[1]-y*v[0],d=-x*v[0]-y*v[1]-z*v[2];o[0]=a*w-d*x-b*z+c*y;o[1]=b*w-d*y-c*x+a*z;o[2]=c*w-d*z-a*y+b*x};
const rotaI=(P,i,v,o)=>rota([-P[i],-P[i+1],-P[i+2],P[i+3]],0,v,o);
