// 02/01/2027: água transparente com recife no fundo, só no Cloud 9 (veio do Teste 23)
// PlaySurf Next Generation: a água nova desenhada sobre a onda original.
// A forma da onda, a física, o surfista, os sprays e as câmeras continuam sendo os do jogo; aqui só muda como a água recebe a luz.
//  1. a cada quadro a onda (a malha viva do jogo) é cortada em fatias e, em cada ponto do corte, mede-se quanta água há até o sol e até o céu
//  2. a espessura da lâmina de água vem de dois desenhos da malha: a frente que se vê e as costas logo depois dela
//  3. o shader marcha pela água somando a luz que chega em cada ponto: o lip fino acende, o tubo escurece, a base fica funda
import * as THREE from 'three'; import { bakeTextures, Quad, quadMat } from './textures.js?v=12232303'; import { makePoser } from './poses27.js?v=fef78445';
const V3 = THREE.Vector3, V4 = THREE.Vector4;
const OCW = `const N=128,T=48,L=26,P=8,g=9.81,TAU=Math.PI*2;let sd=1977;const rn=()=>{sd=(sd+0x6D2B79F5)>>>0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},ga=()=>Math.sqrt(-2*Math.log(1-rn()))*Math.cos(TAU*rn());
const rv=new Uint8Array(N);for(let i=0;i<N;i++){let r=0;for(let b=0;b<7;b++)r|=((i>>b)&1)<<(6-b);rv[i]=r}const cs=new Float64Array(N/2),sn=new Float64Array(N/2);for(let i=0;i<N/2;i++){cs[i]=Math.cos(TAU*i/N);sn[i]=Math.sin(TAU*i/N)}
const a=new Float64Array(N),b=new Float64Array(N);const f1=(R,I,o,st)=>{for(let i=0;i<N;i++){a[rv[i]]=R[o+i*st];b[rv[i]]=I[o+i*st]}for(let m=2;m<=N;m<<=1){const h=m>>1,q=N/m;for(let i=0;i<N;i+=m)for(let j=0;j<h;j++){const c=cs[j*q],s=sn[j*q],u=i+j,v=u+h,x=a[v]*c-b[v]*s,y=a[v]*s+b[v]*c;a[v]=a[u]-x;b[v]=b[u]-y;a[u]+=x;b[u]+=y}}for(let i=0;i<N;i++){R[o+i*st]=a[i];I[o+i*st]=b[i]}};
const f2=(R,I)=>{for(let j=0;j<N;j++)f1(R,I,j*N,1);for(let i=0;i<N;i++)f1(R,I,i,N)};
// vagas: pico perto de 7 m, energia caindo para as curtas, leque de direções largo em volta do vento
const W=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=i<N/2?i:i-N,v=j<N/2?j:j-N;if(!u&&!v)continue;const kx=u*TAU/L,ky=v*TAU/L,k=Math.hypot(kx,ky),lm=TAU/k;if(lm<.85)continue;const th=Math.atan2(ky,kx)-1.12,c=Math.cos(th/2),D=Math.pow(c*c,2.6)+.03,kp=TAU/7,S=Math.pow(k,-4)*Math.exp(-1.1*Math.pow(kp/k,2))*Math.exp(-Math.pow(.95/lm,6))*D,A=Math.sqrt(S),w=Math.max(1,Math.round(Math.sqrt(g*k)*P/TAU))*TAU/P;W.push([j*N+i,kx,ky,k,A*ga(),A*ga(),w])}
const M=N*N,R=[0,1,2].map(()=>new Float64Array(M)),I=[0,1,2].map(()=>new Float64Array(M)),SX=[],SY=[],JJ=[];
// três campos complexos = seis reais: inclinação x + i·inclinação y ; Dxx + i·Dyy ; Dxy
for(let t=0;t<T;t++){for(let q=0;q<3;q++){R[q].fill(0);I[q].fill(0)}for(const [o,kx,ky,k,hr,hi,w] of W){const f=-w*t*P/T,c=Math.cos(f),s=Math.sin(f),x=hr*c-hi*s,y=hr*s+hi*c;
  // parte real de Σ h·e^{ikx}: soma a onda e a conjugada em -k
  const i=o%N,j=(o-i)/N,o2=((N-j)%N)*N+(N-i)%N,add=(q,g1,g2)=>{/* campo real g1 (·i) e g2 (·i) */const ar=-y*g1,ai=x*g1,br=-y*g2,bi=x*g2;R[q][o]+=ar-bi;I[q][o]+=ai+br;R[q][o2]+=ar+bi;I[q][o2]+=-ai+br},ad2=(q,g1,g2)=>{const ar=x*g1,ai=y*g1,br=x*g2,bi=y*g2;R[q][o]+=ar-bi;I[q][o]+=ai+br;R[q][o2]+=ar+bi;I[q][o2]+=-ai+br};
  add(0,kx,ky);ad2(1,-kx*kx/k,-ky*ky/k);ad2(2,-kx*ky/k,0)}
 for(let q=0;q<3;q++)f2(R[q],I[q]);SX.push(Float32Array.from(R[0]));SY.push(Float32Array.from(I[0]));JJ.push([Float32Array.from(R[1]),Float32Array.from(I[1]),Float32Array.from(R[2])])}
let v=0;for(let t=0;t<T;t+=6)for(let i=0;i<M;i++)v+=SX[t][i]**2+SY[t][i]**2;const sg=Math.sqrt(v/(M*8)/2)||1;
// quanto a crista dobra: aperta até ~2,4% do mar quebrar
let ch=0;{const q=[];for(let t=0;t<T;t+=8)for(let i=0;i<M;i+=5)q.push(JJ[t][0][i]+JJ[t][1][i]);q.sort((x,y)=>x-y);ch=.80/Math.max(1e-6,-q[Math.floor(q.length*.024)])}
const F=new Float32Array(M),O=new Uint8Array(M*T*4),cl=x=>x<0?0:x>255?255:x;
for(let r=0;r<2;r++)for(let t=0;t<T;t++){const [a1,a2,a3]=JJ[t],X=SX[t],Y=SY[t];for(let i=0;i<M;i++){const J=(1+ch*a1[i])*(1+ch*a2[i])-ch*ch*a3[i]*a3[i],n=Math.min(1,Math.max(0,(.42-J)*2.3));F[i]=Math.max(n,F[i]*.925);if(r){const o=(t*M+i)*4,x=X[i]/sg,y=Y[i]/sg;O[o]=cl(127.5+x*34);O[o+1]=cl(127.5+y*34);O[o+2]=cl(F[i]*255);O[o+3]=cl((x*x+y*y)*21)}}}
postMessage(O.buffer,[O.buffer]);`;
// ww1226: relevo da espuma: montes dentro de montes, com vincos fundos, tombados para baixo como quem rola pela parede
const GN=`precision highp float;precision highp int;
float hs(ivec2 i,int s){uint n=uint(i.x)*374761393u+uint(i.y)*668265263u+uint(s)*2246822519u;n=(n^(n>>13u))*1274126177u;n=(n^(n>>15u))*2654435761u;n^=n>>16u;return float(n&0xffffu)/65535.;}
float gn(vec2 p,int P,int s){vec2 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);ivec2 I=ivec2(i),A=((I%P)+P)%P,B=(A+1)%P;
 float a=6.28318*hs(A,s),b=6.28318*hs(ivec2(B.x,A.y),s),c=6.28318*hs(ivec2(A.x,B.y),s),d=6.28318*hs(B,s);
 return mix(mix(dot(vec2(cos(a),sin(a)),f),dot(vec2(cos(b),sin(b)),f-vec2(1.,0.)),u.x),mix(dot(vec2(cos(c),sin(c)),f-vec2(0.,1.)),dot(vec2(cos(d),sin(d)),f-vec2(1.)),u.x),u.y);}
`;
function bakeWW(renderer,quad,N=1024){
 const o={type:THREE.HalfFloatType,format:THREE.RGBAFormat,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,generateMipmaps:false};
 const a=new THREE.WebGLRenderTarget(N,N,o),b=new THREE.WebGLRenderTarget(N,N,{...o,type:THREE.UnsignedByteType,minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true,anisotropy:8});a.texture.colorSpace=b.texture.colorSpace=THREE.NoColorSpace;
 const vs='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const m1=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,vertexShader:vs,fragmentShader:GN+`varying vec2 vUv;
float dome(float n){return sqrt(clamp(abs(n)*1.75,0.,1.3));}
// grumos: calotas de raios sorteados, a mais alta de cada ponto aparece
float grm(vec2 p,int P,int s){vec2 i=floor(p),f=p-i;ivec2 I=ivec2(i);float h=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 c=I+ivec2(x,y);c=((c%P)+P)%P;float r=hs(c,s+2);r=.42+.62*r*r;vec2 g=vec2(x,y)+vec2(hs(c,s),hs(c,s+1))-f;float d=dot(g,g)/(r*r);h=max(h,(1.-d)*(.45+.55*hs(c,s+3))*sqrt(r));}return sqrt(max(h,0.));}
float ht(vec2 u,out float lo){vec2 w=vec2(gn(u*3.,3,11),gn(u*3.,3,12))*.085+vec2(gn(u*9.,9,13),gn(u*9.,9,14))*.030,w2=w*.34+vec2(gn(u*23.,23,15),gn(u*23.,23,16))*.0062+vec2(gn(u*61.,61,17),gn(u*61.,61,18))*.0021;
 vec2 q=u+w+vec2(gn(u*29.,29,19),gn(u*29.,29,20))*.0085;float a=dome(gn(q*4.,4,0)),b=dome(gn(q*8.+.4,8,1)),k=mix(.5,1.,smoothstep(.2,.85,a));
 lo=(a*.60+b*.40*k);q=u+w2;float c=grm(q*11.,11,20),d=grm(q*23.+.3,23,24),e=grm(q*49.+.7,49,28),g=grm(q*103.+.1,103,32),i=grm(q*211.+.5,211,36),n=gn(u*230.,230,40)+.7*gn(u*430.,430,41);
 return lo*.50+k*(c*.19+d*.145+e*.10+g*.062+i*.034)+n*.020;}
void main(){float lo,h=ht(vUv,lo);
 float d=0.;for(int L=0;L<3;L++){float f=L==0?90.:L==1?170.:300.;vec2 p=vUv*f,i=floor(p);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 c=ivec2(i)+ivec2(x,y),P=ivec2(int(f));c=((c%P)+P)%P;vec2 g=vec2(hs(c,40+L),hs(c,50+L)),q=i+vec2(x,y)+g-p;float r=.10+.34*pow(hs(c,60+L),3.),v=1.-smoothstep(r*.55,r,length(q));d=max(d,v*(.45+.55*hs(c,70+L)));}}
 gl_FragColor=vec4(h,lo,d,1.);}`});
 const m2=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{t:{value:a.texture}},vertexShader:vs,fragmentShader:`precision highp float;varying vec2 vUv;uniform sampler2D t;
void main(){vec2 e=vec2(1./${N}.,0.);float x=texture2D(t,vUv+e).r-texture2D(t,vUv-e).r,y=texture2D(t,vUv+e.yx).r-texture2D(t,vUv-e.yx).r;vec4 c=texture2D(t,vUv);
 vec2 s=vec2(x,y)*${(N/2).toFixed(1)}*.020;s/=sqrt(1.+dot(s,s)*.35);
 gl_FragColor=vec4(clamp((c.r-.16)*1.45,0.,1.),s*.5+.5,c.b);}`});
 const rt=renderer.getRenderTarget();quad.render(renderer,m1,a);quad.render(renderer,m2,b);renderer.setRenderTarget(rt);a.dispose();m1.dispose();m2.dispose();return b}

// t23: o recife do fundo: pedras de varios tamanhos encostadas umas nas outras, areia nos vaos; altura, tom, sombra dos vaos e o que e' pedra
function bakeBed(renderer,quad,N,cau){
 const o={wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,generateMipmaps:true,anisotropy:4,format:THREE.RGBAFormat};
 const a=new THREE.WebGLRenderTarget(N,N,{...o,type:THREE.HalfFloatType}),b=new THREE.WebGLRenderTarget(N,N,{...o,type:THREE.UnsignedByteType});a.texture.colorSpace=b.texture.colorSpace=THREE.NoColorSpace;
 const vs='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const m1=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,vertexShader:vs,fragmentShader:GN+`varying vec2 vUv;
// uma camada de pedras: F por lado, a que fica mais alta aparece; devolve altura, tom e distancia ate' a borda
vec3 ped(vec2 u,int F,int s,float den){vec2 p=u*float(F),i=floor(p),f=p-i;vec3 r=vec3(0.,0.,0.);
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 c=ivec2(i)+ivec2(x,y);c=((c%F)+F)%F;if(hs(c,s+5)>den)continue;
  vec2 g=vec2(x,y)+.18+.64*vec2(hs(c,s),hs(c,s+1))-f;float an=hs(c,s+2)*6.2832,cs=cos(an),sn=sin(an);g=mat2(cs,-sn,sn,cs)*g;g.y*=1.+.75*hs(c,s+3);
  float ra=.44+.36*hs(c,s+4),q=pow(pow(abs(g.x)/ra,2.5)+pow(abs(g.y)/ra,2.5),1./2.5);if(q>=1.)continue;
  float h=pow(1.-pow(q,3.2),.62)*ra*(.55+.65*hs(c,s+6));h*=1.+.35*dot(g,vec2(hs(c,s+8)-.5,hs(c,s+9)-.5))/ra; // cada uma cai para um lado
  if(h>r.x)r=vec3(h,hs(c,s+7),1.-q);}
 return r;}
void main(){vec2 u=vUv,w=vec2(gn(u*9.,9,3),gn(u*9.,9,4))*.016+vec2(gn(u*31.,31,5),gn(u*31.,31,6))*.005+vec2(gn(u*97.,97,7),gn(u*97.,97,8))*.0016;vec2 q=u+w;
 vec3 A=ped(q,4,10,.50),B=ped(q+.31,11,30,.80),C=ped(q+.17,25,50,.86),D=ped(q+.53,58,70,.88);
 float ar=.05+.030*gn(u*6.,6,90)+.010*gn(u*40.,40,91),h=ar,id=.5,k=0.,e=1.;
 float d=D.x*.19*1.05;if(d>.02){h=max(h,ar+d);if(h==ar+d){id=D.y;k=.45;e=D.z;}}
 float c=C.x*.44*1.10;if(c>.03&&ar+c>h){h=ar+c;id=C.y;k=.8;e=C.z;}
 float bb=B.x*1.0*.95;if(bb>.05&&ar+bb>h){h=ar+bb;id=B.y;k=1.;e=B.z;}
 float aa=A.x*2.75*.44;if(aa>.08&&ar+aa>h){h=ar+aa;id=A.y;k=1.;e=A.z;if(C.x>.1){h+=C.x*.20;id=fract(id+C.y*.16);e=min(e,C.z*1.4+.05);}}
 // casca: coral miudo, furos e rachaduras
 float cr=abs(gn(q*26.,26,93))*.55+abs(gn(q*58.,58,94))*.30+abs(gn(q*130.,130,95))*.18;h+=k*(.115*(.42-cr));
 gl_FragColor=vec4(h/1.25,id,e,k);}`});
 const m2=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{t:{value:a.texture},c0:{value:cau}},vertexShader:vs,fragmentShader:`precision highp float;varying vec2 vUv;uniform sampler2D t,c0;
void main(){vec4 c=textureLod(t,vUv,0.);float n=textureLod(t,vUv,3.5).r,n2=textureLod(t,vUv,5.2).r; // vao entre pedras: mais baixo que o que tem em volta
 float ao=clamp(1.-max(0.,n-c.r)*5.-max(0.,n2-c.r)*2.2,0.,1.)*smoothstep(-.02,.16,c.b+.10*(1.-c.a));
 gl_FragColor=vec4(c.r,c.g,ao,textureLod(c0,vUv,0.).r);}`}); // no quarto canal vai a malha de luz: o computador ja' usa todas as texturas que a placa deixa
 const rt=renderer.getRenderTarget();quad.render(renderer,m1,a);quad.render(renderer,m2,b);renderer.setRenderTarget(rt);a.dispose();m1.dispose();m2.dispose();return b}
// ww1226: a franja da crista: o borrifo que sobe da espuma e se desfaz no ar; no lipe ainda inteiro, só um fio de névoa
function mkFringe(THREE, o) { const { geo, NS, NV, NF, uN, U0, tWW } = o, K = 9, gP = geo.attributes.position.array, gI = geo.attributes.aInfo.array;
  const d = new Float32Array(NS * 4), t = new THREE.DataTexture(d, NS, 1, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter;
  const p = new Float32Array(NS * K * 3), ix = []; for (let i = 0; i < NS; i++)for (let k = 0; k < K; k++) { const q = (i * K + k) * 3; p[q] = gP[i * NV * 3]; p[q + 1] = k / (K - 1); p[q + 2] = i } for (let i = 0; i < NS - 1; i++)for (let k = 0; k < K - 1; k++) { const a = i * K + k, b = a + K; ix.push(a, b, a + 1, a + 1, b, b + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(ix);
  const u = Object.assign({}, U0, { tCr: { value: t }, tWW, uEs: uN.uEs, uSkyE: uN.uSkyE, tN3: uN.tN3, uFr: { value: new THREE.Vector4(1, .78, .20, 1) } });
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: `precision highp float;uniform sampler2D tCr;uniform float uX,uTime,uW2S;uniform vec4 uFr;uniform highp sampler3D tN3;varying vec3 vW;varying vec4 vC;varying float vH;
void main(){vec4 c=texelFetch(tCr,ivec2(int(position.z+.5),0),0);float v=position.y,X=position.x+uX,W=clamp(uW2S/1.3,.8,2.6);
 float a=textureLod(tN3,vec3(X*.052/W,uTime*.13,.2),0.).r,b=textureLod(tN3,vec3(X*.17/W,uTime*.31,.7),0.).g,am=smoothstep(.30,.62,a*.60+b*.42)*mix(.42,1.,exp(-max(-position.x-1.,0.)*.055));
 float h=W*mix(uFr.z*(.45+.8*b),uFr.y*(.30+1.35*am),c.z);vec3 P=vec3(position.x-.10*h*v,c.x-.30*W*(1.-v)*c.z-.05+h*v-.11*W*(1.-c.z)*(1.-v),c.y-(.18+.55*v)*h*v);P+=normalize(cameraPosition-P)*(.45*W*(1.-c.z)*(1.-v*.6));
 vW=P;vC=vec4(X,v,c.z,c.w);vH=h;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);if(c.w<.02||uFr.x<=0.)gl_Position=vec4(2.,2.,2.,1.);}`,
    fragmentShader: `precision highp float;precision highp sampler3D;uniform sampler2D tWW;uniform vec3 uSun,uEs,uSkyE;uniform float uTime,uW2S,uNight,uRain;uniform vec4 uFr;varying vec3 vW;varying vec4 vC;varying float vH;
void main(){float v=vC.y,W=clamp(uW2S/1.3,.8,2.6),hh=v*vH;vec2 p=vec2(vC.x,hh)/W;vec3 Vv=vW-cameraPosition;float ds=length(Vv);vec3 D=Vv/ds;
 float tl=hh*.16;vec2 q=vec2(p.x+tl,p.y);float n1=texture2D(tWW,vec2(q.x,q.y*.62-uTime*.62)/2.1).r,n2=texture2D(tWW,vec2(q.x+.4*n1,q.y*.66-uTime*1.05)/.80+.37).r,n3=texture2D(tWW,vec2(q.x*1.1,q.y*.75-uTime*1.35)/.31+.11).r,dr=texture2D(tWW,vec2(q.x,q.y*.8-uTime*1.5)/.92+.6).a,d2=texture2D(tWW,vec2(q.x*1.07,q.y*.7-uTime*1.9)/.47+.23).a;
 float n=(n1*.34+n2*.42+n3*.30)*1.46,th=mix(-.16,1.02,pow(v,.66));float a=smoothstep(th,th+mix(.20,.62,v),n);a*=mix(1.,.30+.75*n3*1.6,smoothstep(.12,.6,v)); // língua que vira grão enquanto sobe
 a=max(a,max(dr,d2*.8)*smoothstep(-.10,.34,n-th+.22)*(1.-v*v)*.80*step(.02,v)); // gotas soltas em volta
 float wd=texture2D(tWW,vec2(vC.x*.021/W-uTime*.02,.37)).r,wi=texture2D(tWW,vec2(q.x*.55+hh*1.1,q.y*1.9-uTime*.35)/.9+.2).r;float mg=texture2D(tWW,vec2(q.x*1.13,q.y*1.25-uTime*.42)/.36+.71).r,gr=smoothstep(.0,.34,v)*pow(1.-v,1.15)*1.12*mix(.50,1.,smoothstep(.36,.68,wd))*(smoothstep(.30,.80,wi*.52+n2*.30+mg*.34)*.62+max(dr,d2*.8)*.32*(1.-v));if(uFr.x<.9)a=gr*(1.-smoothstep(.05,.55,vC.z));else a=mix(gr,a,vC.z); // o vento solta fiapos do lipe
 a*=smoothstep(.0,.10,v+vC.z*.1)*smoothstep(.02,.35,vC.w)*smoothstep(1.2,3.2,ds)*smoothstep(.04,.26,abs(D.z));if(a<.01)discard;
 float mu=max(dot(D,uSun),0.),thin=1.-a,f=mu*mu;vec3 E=mix(uEs,vec3(dot(uEs,vec3(.3,.5,.2)))*vec3(1.02,1.,.965),.78);
 vec3 sk=mix(uSkyE,vec3(dot(uSkyE,vec3(.3,.5,.2)))*vec3(.95,1.,1.06),.5)*1.95*mix(.66,1.12,n2*.7+n3*.6);vec3 c=sk+E*(.07+f*(.16+.62*thin)+f*f*f*f*.7)*mix(.55,1.,v);
 gl_FragColor=vec4(c,a*uFr.w);}` });
  const M = new THREE.Mesh(g, m); M.frustumCulled = false; M.userData.ngHide = 1; M.name = 'wwFr'; const y = new Float32Array(NS), z = new Float32Array(NS), f = new Float32Array(NS);
  const pA = g.attributes.position, up = cam => { const cx = cam ? cam.position.x : 0, cy = cam ? cam.position.y : 0, cz = cam ? cam.position.z : 0; if (Math.abs(p[(NS >> 1) * K * 3] - gP[(NS >> 1) * NV * 3]) > 1e-3 || Math.abs(p[0] - gP[0]) > 1e-3) { for (let i = 0; i < NS; i++)for (let k = 0; k < K; k++)p[(i * K + k) * 3] = gP[i * NV * 3]; pA.needsUpdate = true } for (let i = 0; i < NS; i++) { const a = i * NV; let b = -9, j0 = NF; for (let j = NF; j < NV - 3; j++) { const q = gP[(a + j) * 3 + 1]; if (q > b) { b = q; j0 = j } } y[i] = b; z[i] = gP[(a + j0) * 3 + 2]; f[i] = Math.min(1, Math.max(0, gI[(a + j0) * 4 + 1] * 1.5 - .35)); if (cam && f[i] < .5 && b > .5) { const dx = gP[a * 3] - cx, d2 = dx * dx; let e = -9, j1 = j0; for (let j = NF; j < NV - 3; j++) { const q = (a + j) * 3, dz = gP[q + 2] - cz, el = (gP[q + 1] - cy) / Math.sqrt(d2 + dz * dz + .01); if (el > e) { e = el; j1 = j } } y[i] = gP[(a + j1) * 3 + 1]; z[i] = gP[(a + j1) * 3 + 2] } }
    for (let i = 0; i < NS; i++) { const a = i ? i - 1 : 0, b = i < NS - 1 ? i + 1 : i, a2 = a ? a - 1 : 0, b2 = b < NS - 1 ? b + 1 : b, q = i * 4; d[q] = Math.max(y[i] * .5 + (y[a] + y[b]) * .25, y[i] - .04); d[q + 1] = z[i] * .5 + (z[a] + z[b]) * .25; d[q + 2] = (f[i] * 2 + f[a] + f[b] + f[a2] + f[b2]) / 6; d[q + 3] = Math.max(0, y[i] - .35) } t.needsUpdate = true };
  return { mesh: M, up, u } }
// lp18: a linha da ponta: gomos com bico, que correm devagar e mudam de tamanho (quanto a lamina e' recolhida, em metros)
const L18G=`float l18C(float X,float t,float W,float A){float x=X/W,a=x*1.62+.9*sin(x*.41+t*.7)-t*.55,b=x*3.35+1.1*sin(x*.73-t*.9)+t*1.15,c=abs(sin(a)),d=abs(sin(b)),g=abs(sin(x*7.3+1.6*sin(x*1.9+t*1.3)-t*1.9));return A*(.10+.52*c+.26*d*(.4+.6*c)+.10*g);}`;
// lp18: os fios da borda do lipe
function bakeL18(renderer,quad,N=1024){
 const b=new THREE.WebGLRenderTarget(N,N,{type:THREE.UnsignedByteType,format:THREE.RGBAFormat,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,generateMipmaps:true,anisotropy:8});b.texture.colorSpace=THREE.NoColorSpace;
 const m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:GN+`varying vec2 vUv;
float gA(vec2 u,int A,int B,int s){return gn(vec2(u.x*float(A),u.y*float(B)),A,s);}
// ruido esticado que se repete nas duas direcoes: A celulas de lado, B de alto
float sn(vec2 u,float A,float B,int s){vec2 p=vec2(u.x*A,u.y*B),i=floor(p),f=p-i;f=f*f*(3.-2.*f);ivec2 I=ivec2(i),P=ivec2(int(A),int(B));
 float v[4];for(int k=0;k<4;k++){ivec2 c=I+ivec2(k&1,k>>1);c=((c%P)+P)%P;v[k]=hs(c,s);}return mix(mix(v[0],v[1],f.x),mix(v[2],v[3],f.x),f.y)*2.-1.;}
float fio(vec2 u,float A,float B,int s,float g){vec2 q=u+vec2(sn(u,A*.5,B*2.,s+1)*.46/A+sn(u,A,B*5.,s+2)*.17/A,0.);float n=sn(q,A,B,s)*.72+sn(q+.13,A*2.,B*2.,s+3)*.28,a=abs(n);return exp(-a*a/(g*g))*(.45+.55*smoothstep(-.5,.5,sn(u,A*.5,B*3.,s+4)));}
void main(){vec2 u=vUv;float a=max(fio(u,8.,2.,3,.13),fio(u+.37,12.,3.,13,.12)*.85),b=max(fio(u,24.,4.,23,.17),fio(u+.21,38.,6.,33,.19)*.85);
 float d=0.;for(int L=0;L<3;L++){float f=L==0?26.:L==1?54.:104.;vec2 p=u*f,i=floor(p);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 c=ivec2(i)+ivec2(x,y),P=ivec2(int(f));c=((c%P)+P)%P;vec2 g=vec2(hs(c,40+L),hs(c,50+L)),q=i+vec2(x,y)+g-p;q.y*=.62;float r=.08+.36*pow(hs(c,60+L),2.6),v=1.-smoothstep(r*.25,r,length(q));d=max(d,v*(.40+.60*hs(c,70+L)));}}
 float t=.5+.5*(sn(u,5.,3.,80)*.55+sn(u,11.,7.,81)*.30+sn(u,25.,15.,82)*.15);gl_FragColor=vec4(a,b,d,t);}`});
 const rt=renderer.getRenderTarget();quad.render(renderer,m,b);renderer.setRenderTarget(rt);m.dispose();return b}
// lp18: a malha da ponta do lipe se mexe e leva a renda
function mkLip18(o){const{NS,NV,gPos,gInf,tip,uN,U0,tL}=o,NC=12,NR=18,EC=tip+NC,R0=EC+1,KU=8,KD=5,KO=KU+KD,KT=KO+KU;
 const p=new Float32Array(NS*KT*3),a=new Float32Array(NS*KT*4),ix=[],wr=new Float32Array(NS*2).fill(1e9);
 for(let i=0;i<NS-1;i++)for(let k=0;k<KT-1;k++){if(k===KO-1)continue;const q=i*KT+k,b=q+KT;ix.push(q,b,q+1,q+1,b,b+1)}
 const g=new THREE.BufferGeometry(),aP=new THREE.BufferAttribute(p,3).setUsage(THREE.DynamicDrawUsage),aA=new THREE.BufferAttribute(a,4).setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',aP);g.setAttribute('aL',aA);g.setIndex(ix);
 const u=Object.assign({},U0,{tL,tFoam:uN.tFoam,uEs:uN.uEs,uSkyE:uN.uSkyE,uLk:{value:new THREE.Vector4(1,1,1,1)},uPq:{value:0}});
 const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`attribute vec4 aL;varying vec4 vL;varying vec3 vW;uniform float uX;void main(){vL=vec4(position.x+uX,aL.xyz);vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);if(aL.y<.01)gl_Position=vec4(2.,2.,2.,1.);}`,
 fragmentShader:`precision highp float;uniform sampler2D tL,tFoam;uniform vec3 uSun,uEs,uSkyE;uniform float uTime,uW2S,uNight,uRain,uPq;uniform vec3 uFoamA,uFoamB;uniform vec4 uLk;varying vec4 vL;varying vec3 vW;`+L18G+`
void main(){float W=clamp(uW2S/1.3,.85,2.2),K=vL.z,U=vL.w,t=uTime,cut=l18C(vL.x,t,W,min(.50*W,U*.42)*K),e=(vL.y-cut)/W;vec3 Vv=vW-cameraPosition;float ds=length(Vv);vec3 D=Vv/ds;
 float X=vL.x/W,fl=e+t*1.35;                                      // os fios descem para a ponta e escorrem na diagonal
 vec4 lw=texture2D(tL,vec2(X/5.,fl/7.)+.31);float Y=X+(lw.a-.5)*.42+e*.30;
 vec4 s1=texture2D(tL,vec2(Y/1.25,fl/2.7)),s2=texture2D(tL,vec2(Y/.58+.37,fl/1.45+t*.05)),f1=texture2D(tFoam,vec2(Y/.74,fl/1.3)),f2=texture2D(tFoam,vec2(Y/.29+.4,fl/.47+.2));
 float mu=texture2D(tL,vec2(X/4.3-t*.03,fl/6.1)).a,Cu=smoothstep(.25,1.6,(U-cut)/W),gr=f1.r*.52+f2.r*.48,fi=max(s1.r,s2.r*.75)*.46+max(s1.g*.9,s2.g)*.54,a=0.;
 if(e>0.){float dn=exp(-e/(.13+.25*mu*mu)),fim=1.-smoothstep(.55,1.,e*W/max(U-cut,.1));
  a=dn*smoothstep(.12,1.05,fi*.74+gr*.34*dn+(mu-.5)*.5+dn*.16)*.58*fim*mix(.22,1.,Cu);                 // fios que sobem da borda e somem dentro da lamina
  float bd=(.030+.075*mu*mu)*mix(.42,1.,Cu);a=max(a,smoothstep(.16,.80,gr*.62+fi*.66-e/bd*.40)*mix(.60,.90,gr));}   // a beirada: estreita, clara, de bolhas
 else{float q=-e,pt=smoothstep(.40,.72,mu)*mix(.30,1.,Cu);
  a=smoothstep(.16,.80,gr*.62+fi*.66-q/(.020+.10*fi*fi+.05*pt)*.42)*mix(.60,.90,gr);                                                   // beirada desmanchando
  a=max(a,pt*exp(-q/(.05+.22*pt))*smoothstep(.22,.92,gr*.72+fi*.34+pt*.12)*.90);     // tufos que se soltam na frente dela
  a=max(a,pt*exp(-q/.30)*max(s2.b,s1.b*.6)*.62);a*=1.-smoothstep(.50,.78,q);}
 a*=K*uLk.x*smoothstep(.5,1.5,ds);if(a<.010)discard;
 float mu2=max(dot(D,uSun),0.);mu2*=mu2;vec3 E=mix(uEs,vec3(dot(uEs,vec3(.3,.5,.2)))*vec3(1.02,1.,.965),.70);
 vec3 sk=mix(uSkyE,vec3(dot(uSkyE,vec3(.3,.5,.2)))*vec3(.95,1.,1.06),.5)*1.95*mix(.66,1.06,gr*.7+fi*.3);vec3 c=sk+E*(.09+mu2*(.12+.40*(1.-a)));
 c*=mix(vec3(.72,.94,.98),vec3(1.),smoothstep(.05,.62,a));if(uPq>.5)c=mix(uFoamA,uFoamB,smoothstep(.10,.75,gr*.7+fi*.3+a*.25))*(.86+.22*gr);gl_FragColor=vec4(c,min(a,.96));}`});
 const M=new THREE.Mesh(g,m);M.frustumCulled=false;M.userData.ngHide=1;M.name='l18';
 const ss=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
 const up=(t,cam)=>{const uX=U0.uX.value,W=Math.min(2.2,Math.max(.85,(U0.uW2S?U0.uW2S.value:1)/1.3));let any=0;
  for(let i=0;i<NS;i++){const a0=i*NV,e3=(a0+EC)*3,o4=i*KT*4,Lc=(gInf[(a0+EC)*4]-gInf[(a0+tip)*4])/.6;
   if(!(Lc>.12)){if(a[o4+1]!==0)for(let k=0;k<KT;k++)a[o4+k*4+1]=0;wr[i*2]=1e9;continue}any=1;
   const K=ss(.12,.9,Lc),X=gPos[a0*3]+uX,tot=(Lc-(gInf[(a0+R0)*4]-gInf[(a0+tip)*4])/.6)*NR;
   if(gPos[e3+1]!==wr[i*2]||gPos[e3+2]!==wr[i*2+1]){   /* um quadro parado nao pode somar duas vezes */
    const f=(Math.sin(X*1.25/W+t*2.1)*.7+Math.sin(X*.62/W-t*1.3)*.5)*.075*W*K;
    const ty0=gPos[e3+1]-gPos[e3-5],tz0=gPos[e3+2]-gPos[e3-4],q=1/Math.max(Math.hypot(ty0,tz0),1e-5),ty=ty0*q,tz=tz0*q,mv=(j,u)=>{const v=ss(.30,1,u),k=(a0+j)*3;gPos[k+1]+=tz*f*v;gPos[k+2]-=ty*f*v};
    for(let c=1;c<=NC;c++)mv(tip+c,c/NC);
    for(let k=0;k<NR;k++){const u=(gInf[(a0+R0+k)*4]-gInf[(a0+tip)*4])/.6/Lc;if(u<=.30)break;mv(R0+k,Math.min(1,u))}
    wr[i*2]=gPos[e3+1];wr[i*2+1]=gPos[e3+2]}
   // as fitas: por fora (e alem da ponta) e por dentro
   const U=Math.min(1.45*W,.85*Lc),ey=gPos[e3+1],ez=gPos[e3+2],r3=(a0+R0)*3,x=gPos[a0*3];let ny=gPos[r3+4]-0,nz=0;
   {const j=(a0+EC-3)*3,ty=ey-gPos[j+1],tz=ez-gPos[j+2],q=1/Math.max(Math.hypot(ty,tz),1e-5);ny=-tz*q;nz=ty*q;const kk=(a0+R0+2)*3,dy=gPos[kk+1]-ey-(-ty*q)*0,dz=gPos[kk+2]-ez,u0=1-3/NR*tot/Lc,jj=Math.max(0,Math.min(NC,u0*NC)),j0=Math.min(NC-1,Math.floor(jj)),ff=jj-j0,b3=(a0+tip+j0)*3,fy=gPos[b3+1]*(1-ff)+gPos[b3+4]*ff,fz=gPos[b3+2]*(1-ff)+gPos[b3+5]*ff;if((gPos[kk+1]-fy)*ny+(gPos[kk+2]-fz)*nz<0){ny=-ny;nz=-nz}
    const ty1=ty*q,tz1=tz*q,off=.030;
    for(let k=0;k<KU;k++){const d=U*(1-k/(KU-1)),h=d/tot*NR-1,v=(i*KT+k)*3;let y,z;if(h<0){const f=h+1;y=ey*(1-f)+gPos[r3+1]*f;z=ez*(1-f)+gPos[r3+2]*f}else{const h0=Math.min(NR-2,Math.floor(h)),f=h-h0,b=(a0+R0+h0)*3;y=gPos[b+1]*(1-f)+gPos[b+4]*f;z=gPos[b+2]*(1-f)+gPos[b+5]*f}
     p[v]=x;p[v+1]=y+ny*off;p[v+2]=z+nz*off;const q4=(i*KT+k)*4;a[q4]=d;a[q4+1]=K;a[q4+2]=U;
     const ui=(1-d/Lc)*NC,c0=Math.max(0,Math.min(NC-1,Math.floor(ui))),f2=ui-c0,b=(a0+tip+c0)*3,vi=(i*KT+KO+k)*3,i4=(i*KT+KO+k)*4;p[vi]=x;p[vi+1]=gPos[b+1]*(1-f2)+gPos[b+4]*f2-ny*off;p[vi+2]=gPos[b+2]*(1-f2)+gPos[b+5]*f2-nz*off;a[i4]=d;a[i4+1]=K;a[i4+2]=U}
    for(let k=0;k<KD;k++){const d=(k+1)/KD*.80*W,v=(i*KT+KU+k)*3,q4=(i*KT+KU+k)*4;p[v]=x;p[v+1]=ey+ty1*d+ny*off*(1-k/KD);p[v+2]=ez+tz1*d*.92+nz*off*(1-k/KD);a[q4]=-d;a[q4+1]=K;a[q4+2]=U}}}
  M.visible=!!any;if(any){aP.needsUpdate=aA.needsUpdate=true}};
 const dA=new Float32Array(NS*NV*2),aD=new THREE.BufferAttribute(dA,2).setUsage(THREE.DynamicDrawUsage),wz=new Uint8Array(NS);
 const old=()=>{let ch=0;for(let i=0;i<NS;i++){const a0=i*NV,z0=gInf[(a0+tip)*4],Lc=(gInf[(a0+EC)*4]-z0)/.6;if(!(Lc>.12)){if(wz[i]){for(let k=tip;k<R0+NR&&k<NV;k++)dA[(a0+k)*2+1]=0;wz[i]=0;ch=1}continue}
   wz[i]=1;ch=1;for(let k=tip;k<R0+NR&&k<NV;k++){const j=(a0+k)*2;dA[j]=Lc-(gInf[(a0+k)*4]-z0)/.6;dA[j+1]=Lc}}if(ch)aD.needsUpdate=true};
 return{mesh:M,up,u,old,aD}}
export function ngInit(c) {
  const { renderer, scene, camera, waveGeo, waveMesh, waveMat, curMat, waveDef, SKY_GLSL, gPos, gInf, colS, colH, colAEnd, NS, NV, tip, rback, sky, hide } = c, U0 = waveDef.uniforms;
  const qp = new URLSearchParams(location.search), coarse = matchMedia('(pointer:coarse)').matches, lite = qp.has('nglite') ? qp.get('nglite') !== '0' : coarse;
  const quad = new Quad(), T = bakeTextures(renderer, quad, lite), G = { want: qp.get('ng') !== '0', active: false, lite, T };
  // wg33: as texturas que a placa desenha ao abrir podem sumir da memoria do celular; o jogo confere e pede de novo por aqui
  G.rebake = () => ({ T: bakeTextures(renderer, quad, lite), l18: window.__l18 !== 0 ? bakeL18(renderer, quad).texture : null }); G.recap = () => { key = '' };
  // ------------------------------------------------------------------ volume de luz
  const vq = +(qp.get('ngv') || (lite ? 0 : 1)), SL = [60, 80, 96][vq], COL = [10, 10, 12][vq], ROW = SL / COL, CW = [56, 72, 96][vq], CH = [28, 32, 40][vq], MC = 10, MA = 16, MB = 5.9, U00 = .46;
  const sAt = u => MC + MA * Math.sinh(MB * (u - U00)), sli = new Int32Array(SL), slf = new Float32Array(SL);
  for (let i = 0; i < SL; i++) { const s = sAt((i + .5) / SL); let k = 0; while (k < NS - 2 && colS[k + 1] < s) k++; sli[i] = k; slf[i] = Math.min(1, Math.max(0, (s - colS[k]) / (colS[k + 1] - colS[k]))) }
  // o corte da onda vai para a placa com metade dos pontos, inteiro só perto da ponta do lip: a forma é a mesma e o volume custa metade
  const PI2 = []; for (let j = 0; j < NV; j++) if (j % 2 === 0 || j === NV - 1 || Math.abs(j - tip) < 5) PI2.push(j); const NP = PI2.length;
  const poly = new Float32Array(NP * SL * 2), tPoly = new THREE.DataTexture(poly, NP, SL, THREE.RGFormat, THREE.FloatType); tPoly.minFilter = tPoly.magFilter = THREE.NearestFilter; tPoly.needsUpdate = true;
  const colD = new Float32Array(SL * 4), tCol = new THREE.DataTexture(colD, SL, 1, THREE.RGBAFormat, THREE.FloatType); tCol.minFilter = tCol.magFilter = THREE.NearestFilter;
  const rtV = new THREE.WebGLRenderTarget(CW * COL, CH * ROW, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }); rtV.texture.colorSpace = THREE.NoColorSpace;
  const uGrid = { value: new V4(-10, 11, -1.2, 8) }, uSun = U0.uSun;
  const volMat = quadMat(`precision highp sampler2D;uniform sampler2D tPoly;uniform vec4 uGrid;uniform vec3 uSun;
#define CELL vec2(${CW}.,${CH}.)
void main(){ivec2 px=ivec2(gl_FragCoord.xy),ce=px/ivec2(${CW},${CH});int sl=ce.y*${COL}+ce.x;vec2 f=(vec2(px-ce*ivec2(${CW},${CH})))/(CELL-1.);vec2 p=mix(uGrid.xz,uGrid.yw,f); // (z,y)
 float pl=max(.35,length(uSun.zy));vec2 sd=uSun.zy/pl; // o sol no plano do corte
 vec4 dz=vec4(sd.x,.940,.707,.342),dy=vec4(sd.y,.342,.707,.940),ez=vec4(0.,-.342,-.707,-.940),ey=vec4(1.,.940,.707,.342);
 vec2 a=texelFetch(tPoly,ivec2(0,sl),0).xy-p;vec4 ea=a.x*dy-a.y*dz,fa=a.x*ey-a.y*ez,S=vec4(0),Q=vec4(0);float cnt=0.,d2=1e6;
 for(int j=1;j<${NP};j++){vec2 b=texelFetch(tPoly,ivec2(j,sl),0).xy-p,ab=b-a;
  vec4 eb=b.x*dy-b.y*dz,fb=b.x*ey-b.y*ez;
  vec4 c1=step(0.,ea)-step(0.,eb),c2=step(0.,fa)-step(0.,fb);
  vec4 k1=ea/(ea-eb+(1.-abs(c1))*1e3),k2=fa/(fa-fb+(1.-abs(c2))*1e3);
  vec4 t1=(a.x+ab.x*k1)*dz+(a.y+ab.y*k1)*dy,t2=(a.x+ab.x*k2)*ez+(a.y+ab.y*k2)*ey;
  S+=c1*max(t1,0.);Q+=c2*max(t2,0.);cnt+=c2.x*step(0.,t2.x);
  float h=clamp(-dot(a,ab)/max(dot(ab,ab),1e-8),0.,1.);vec2 q=a+ab*h;d2=min(d2,dot(q,q));a=b;ea=eb;fa=fb;}
 float ins=step(.5,cnt),sdf=sqrt(d2)*(1.-2.*ins);
 vec4 kS=exp(-.42*clamp(S,0.,30.)),kQ=exp(-.42*clamp(Q,0.,30.));
 float skyV=(kS.y*.342+kS.z*.707+kS.w*.940+kQ.x+kQ.y*.940+kQ.z*.707+kQ.w*.342)/4.978;
 gl_FragColor=vec4(sdf,clamp(S.x,0.,30.)/pl,skyV,(kS.y+kS.z*.7)/1.7);}`, { tPoly: { value: tPoly }, uGrid, uSun });
  // ------------------------------------------------------------------ espessura: distância até as costas da malha
  const rtB = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true }); rtB.texture.colorSpace = THREE.NoColorSpace;
  const VS0 = 'invariant gl_Position;\nvarying float vRw;\n' + waveDef.vertexShader.replace(/void\s+main\s*\(\s*\)\s*\{/, '$&vRw=float(gl_VertexID%' + NV + ');'), cen = s => s.replace(/(^|[;\n])\s*varying /g, '$1centroid varying '), VS = cen(VS0); // centroid: na borda do lip o pixel não inventa valores fora da água
  // primeiro a distância da frente (a mesma regra do que aparece na tela), depois as costas que ficam além dela: uma dobra da malha à frente da parede não conta
  const rtF = rtB.clone(), tFr = { value: rtF.texture }, uBs = { value: new THREE.Vector2(1, 1) }; rtF.texture.colorSpace = THREE.NoColorSpace;
  const x8 = { uL18: { value: 0 }, uGrid, tCol: { value: tCol } }, f8 = x => Number.isInteger(x) ? x + '.' : String(x);
  const frontMat = new THREE.ShaderMaterial({ uniforms: Object.assign({}, U0, x8), vertexShader: VS0, fragmentShader: `precision highp float;varying vec3 vP;varying vec4 vI;varying float vRw;uniform float uL18,uTime,uX,uW2S;uniform vec4 uGrid;uniform highp sampler2D tCol;`+L18G+`float gU,gD,gX;void volU(float x){float k=(x-${f8(MC)})/${f8(MA)},r=sqrt(k*k+1.);gX=x;gU=(${f8(U00)}+log(abs(k)+r)*sign(k)/${f8(MB)})*${f8(SL)}-.5;gD=${f8(SL)}/(${f8(MB*MA)}*r);}vec4 colS(float x){float u=clamp(gU+(x-gX)*gD,0.,${f8(SL)}-1.001),i=floor(u);return mix(texelFetch(tCol,ivec2(int(i),0),0),texelFetch(tCol,ivec2(int(i)+1,0),0),u-i);}void main(){if(uL18>.5){volU(vP.x);vec4 c8=colS(vP.x);float L8=c8.w/.6;if(L8>.12){float W8=clamp(uW2S/1.3,.85,2.2),K8=smoothstep(.12,.9,L8),u8=(vI.x-c8.x)/max(c8.w,1e-3),d8=(1.-u8)*L8;if(vRw>${f8(tip)}&&vRw<${f8(rback)}-1.001&&d8<l18C(vP.x+uX,uTime,W8,min(.50*W8,min(1.45*W8,.85*L8)*.42)*K8))discard;}}if(!gl_FrontFacing&&vP.y>.4&&cameraPosition.y>0.)discard;gl_FragColor=vec4(length(cameraPosition-vP),0.,0.,1.);}`, side: THREE.DoubleSide, blending: THREE.NoBlending });
  const backMat = new THREE.ShaderMaterial({ uniforms: Object.assign({}, U0, { tFr, uBs }, x8), vertexShader: VS0, fragmentShader: `precision highp float;varying vec3 vP;uniform sampler2D tFr;uniform vec2 uBs;varying vec4 vI;varying float vRw;uniform float uL18,uTime,uX,uW2S;uniform vec4 uGrid;uniform highp sampler2D tCol;`+L18G+`float gU,gD,gX;void volU(float x){float k=(x-${f8(MC)})/${f8(MA)},r=sqrt(k*k+1.);gX=x;gU=(${f8(U00)}+log(abs(k)+r)*sign(k)/${f8(MB)})*${f8(SL)}-.5;gD=${f8(SL)}/(${f8(MB*MA)}*r);}vec4 colS(float x){float u=clamp(gU+(x-gX)*gD,0.,${f8(SL)}-1.001),i=floor(u);return mix(texelFetch(tCol,ivec2(int(i),0),0),texelFetch(tCol,ivec2(int(i)+1,0),0),u-i);}void main(){if(uL18>.5){volU(vP.x);vec4 c8=colS(vP.x);float L8=c8.w/.6;if(L8>.12){float W8=clamp(uW2S/1.3,.85,2.2),K8=smoothstep(.12,.9,L8),u8=(vI.x-c8.x)/max(c8.w,1e-3),d8=(1.-u8)*L8;if(vRw>${f8(tip)}&&vRw<${f8(rback)}-1.001&&d8<l18C(vP.x+uX,uTime,W8,min(.50*W8,min(1.45*W8,.85*L8)*.42)*K8))discard;}}float d=length(cameraPosition-vP),f=texture2D(tFr,gl_FragCoord.xy/uBs).r;if(f<.01||d<f+.015)discard;gl_FragColor=vec4(d-f,0.,0.,1.);}`, side: THREE.BackSide, blending: THREE.NoBlending });
  const backScene = new THREE.Scene(), backMesh = new THREE.Mesh(waveGeo, backMat); backMesh.frustumCulled = false; backScene.add(backMesh); backScene.matrixWorldAutoUpdate = false;
  // ------------------------------------------------------------------ céu e cenário no reflexo
  const rtC = new THREE.WebGLCubeRenderTarget(lite ? 256 : 512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }), cubeCam = new THREE.CubeCamera(.5, 4000, rtC); rtC.texture.colorSpace = THREE.NoColorSpace;
  const seaM = new THREE.MeshBasicMaterial({ color: 0x0a4a58, fog: false }), sea = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), seaM); sea.rotation.x = -Math.PI / 2; sea.position.y = -.25; sea.visible = false; scene.add(sea);
  // ------------------------------------------------------------------ material
  const uN = { uL18: x8.uL18, tL18: { value: null }, uSmA: { value: 0 }, uSmM: { value: new THREE.Matrix4() }, uRR: { value: window.__rr28 === 0 ? 0 : 1 }, uDg: { value: window.__dg28 === 0 ? 0 : 1 }, uQ6: { value: window.__T14.q6 = new V3(1, 1, 1) }, uQ5: { value: window.__T14.q5 = new V4(1, .35, 0, 0) }, uQ4: { value: window.__T14.q = new V4(.88, 1.3, .6, .68) }, t14A: window.__T14.tx, t14On: window.__T14.on, tRip: { value: T.rip }, tFoam: { value: T.foam }, tFoamN: { value: T.foamN }, tCau: { value: T.cau }, tN3: { value: T.n3 }, tVol: { value: rtV.texture }, tBack: { value: rtB.texture }, tCol: { value: tCol }, tEnv: { value: rtC.texture }, uGrid, uEs: { value: new V3(1, .95, .88) }, uSkyE: { value: new V3(.4, .5, .6) }, uSA: { value: new V3(.36, .082, .094) }, uSS: { value: new V3(.0125, .05, .047) }, uWC: { value: new V3(.02, .155, .165) }, uRes: { value: new THREE.Vector2(1, 1) }, uDbg: { value: 0 }, uBt: { value: 99 }, uLp: { value: new THREE.Vector2(9, 9) }, uSw: { value: 0 }, uGr: { value: window.__T46 = new V4(1, 1, 1, 1) }, tBed: { value: null }, uBk: { value: new V4(1, 1, 1, 1) }, uSn: { value: new THREE.Vector3(.34, .52, 1) }, uFlY: { value: -1.7 }, uPx: { value: 900 }, uK: { value: new V4(1, 1, 1, 1) }, uLsF: { value: new V4(1.0, .85, .42, .46) }, uLsG: { value: new V4(.95, .38, .60, .38) }, uLsT: { value: new V3(.23, .36, .15) }, uGl: { value: new V4(.30, .62, .24, .42) }, uGv: { value: new V4(.30, 1.5, .45, .8) }, uGt: { value: new V3(.62, .115, .085) }, tShm: { value: null }, tRrf: { value: null }, uShM: { value: new THREE.Matrix4() }, uRrM: { value: new THREE.Matrix4() }, uBdM: { value: new THREE.Matrix4() }, tOc: { value: null }, uOc: { value: new V4(0, 0, 0, 0) }, tScr: { value: null }, tLed: { value: null }, uSbC: { value: [new V4(), new V4(), new V4()] }, uSbR: { value: [new V3(1, 0, 0), new V3(1, 0, 0), new V3(1, 0, 0)] }, uSbU: { value: [new V3(0, 1, 0), new V3(0, 1, 0), new V3(0, 1, 0)] }, uScK: { value: new V4(0, 0, 0, 0) }, uGxK: { value: new V4(0, .5, 0, 0) }, uGxC: { value: new V4(0, -99, 0, 0) }, uGxN: { value: new V4(0, 1, 0, 0) }, uGxO: { value: new V3() }, uGxF: { value: 1 }, uGyF: { value: 1 }, tWW: { value: null }, uWwK: { value: new V4(0, .34, 1, 1) }, uBdF: { value: (c.gx && c.gx.bd) || new V4() }, uCvB: { value: (c.gx && c.gx.cv) || new V4() }, tRp: { value: null }, uRpC: { value: new V4(0, 0, 0, 12) }, uRBa: c.gx ? c.gx.RB.a : { value: [] }, uRBb: c.gx ? c.gx.RB.b : { value: [] } };
  uN.tBed.value = bakeBed(renderer, quad, lite ? 1024 : 2048, T.cau).texture; G.sw = v => { if (v !== undefined) G.swW = +v; return G.swW }; /* o fundo e a transparência de cada pico: 0 recife, 1 areia com pedras, 2 pedra, 3 fundo de piscina; o segundo número é quanto a água é turva (1 = cristalina) */ const AG = { 2: [0, 1], 3: [0, 1], 4: [0, 1], 11: [0, 1], 16: [0, 1], 25: [0, 1], 6: [1, 1], 28: [1, 1], 14: [1, 1.15], 15: [1, 1.15], 18: [1, 1.5], 9: [1, 1.5], 13: [1, 1.6], 27: [1, 1.5], 10: [1, 1.7], 19: [1, 2], 5: [2, 1.35], 12: [2, 1.35], 29: [2, 1.5], 8: [2, 1.7], 17: [2, 1.8], 26: [2, 1.8], 1: [3, 1], 23: [3, 1], 22: [3, 1.6] }; G.swW = /[?&]agua=0/.test(location.search) ? 0 : 1;
  const uniforms = Object.assign({}, U0, uN);
  const dim = { SL, COL, ROW, CW, CH, MC, MA, MB, U00, RT: tip.toFixed(1), RB: (rback - 1).toFixed(1) }, FS = cen(fragment(SKY_GLSL, dim));
  const D = () => ({ BED: 1, BSTP: lite ? 7 : 12, STEPS: +(qp.get('ngs') || (lite ? 3 : 4)), RSTEPS: +(qp.get('ngr') || (lite ? 2 : 3)), HG: lite ? '3.4' : '2.8', BTAPS: lite ? 7 : 12, ...(lite ? { LITE: 1 } : c.gx ? { GX: 1 } : {}) });
  const mk = (x, o) => new THREE.ShaderMaterial({ uniforms, vertexShader: VS, fragmentShader: FS, defines: { ...D(), ...x }, side: THREE.DoubleSide, ...o });
  const mA = mk({}), mB = mk({ CURTAIN: 1 }), pA = mk({ PRE: 1 }, { colorWrite: false }), pB = mk({ PRE: 1, CURTAIN: 1 }, { colorWrite: false });
  G.hot = f => { for (const m of G.mats) { m.fragmentShader = cen(f(SKY_GLSL, dim)); m.needsUpdate = true } }; // só para testes: troca o desenho da água sem recarregar o jogo
  let wwF = null; if (!lite && window.__ww26 !== 0) { uN.tWW.value = bakeWW(renderer, quad).texture; uN.uWwK.value.x = 1 }
  G.mats = [mA, mB, pA, pB]; const pre = new THREE.Mesh(waveGeo, [pA, pB]); pre.frustumCulled = false; pre.visible = false; pre.name = 'ngPre'; scene.add(pre); if (uN.uWwK.value.x > 0 || !lite) { if (!uN.tWW.value) uN.tWW.value = bakeWW(renderer, quad).texture; wwF = G.fr = mkFringe(THREE, { geo: waveGeo, NS, NV, NF: c.NF, uN, U0, tWW: uN.tWW }); wwF.mesh.visible = false; if (!(uN.uWwK.value.x > 0)) wwF.u.uFr.value.x = .5; scene.add(wwF.mesh) }
  // fps1224: a água numa imagem à parte, com os pontos que a placa aguenta naquele instante; na cena, a mesma malha só cola essa imagem
  // o que fica atrás das faixas pretas não é calculado
  const cut = (t, sz, w, h) => { const b = sz.cb ? Math.max(0, Math.floor(sz.cb * h) - 3) : 0, e = sz.ct ? Math.min(h, Math.ceil(h * (1 - sz.ct)) + 3) : h; t.scissorTest = b > 0 || e < h; t.scissor.set(0, b, w, e - b) };
  const rtW = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true, stencilBuffer: true /* igual à imagem principal: o navegador reaproveita o programa que já montou */, generateMipmaps: false }), uC = { tWt: { value: rtW.texture }, uWs: { value: new THREE.Vector2(1, 1) }, uWm: { value: new THREE.Vector2(1, 1) }, uWr: { value: new THREE.Vector2(1, 1) }, uWt: { value: new THREE.Vector2(1, 1) } };
  const cMats = lite ? null : [mk({ PRE: 1, CMP: 1 }, { uniforms: Object.assign({}, uniforms, uC) }), mk({ PRE: 1, CMP: 1, CURTAIN: 1 }, { uniforms: Object.assign({}, uniforms, uC) })], wScene = new THREE.Scene(); wScene.matrixWorldAutoUpdate = false; let wOk = false, wCl = null; const wHp = [];
  if (cMats) for (const m of cMats) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); const h = new THREE.Mesh(g, m); h.frustumCulled = false; h.renderOrder = 9; h.userData.ngHide = 1; scene.add(h); wHp.push(h) } // três pontos no mesmo lugar: só para o programa ser montado antes
  G.wready = () => { if (!cMats || !G.active || window.__wq24 === 0) return false; if (!wOk && cMats.every(m => { const p = renderer.properties.get(m).currentProgram; return p && p.isReady() })) { const gl = renderer.getContext(); wOk = cMats.every(m => gl.getProgramParameter(renderer.properties.get(m).currentProgram.program, gl.LINK_STATUS)); for (const h of wHp) h.visible = false; if (!wOk) window.__wq24 = 0 } return wOk };
  G.wpass = () => { if (!wOk || !G.active || !waveMesh.visible) return false; const sz = c.size(), W = Math.ceil(sz.x * .92 / 2) * 2, H = Math.ceil(sz.y * .92 / 2) * 2; if (rtW.width !== W || rtW.height !== H) rtW.setSize(W, H); const ww = Math.min(W, sz.ww), wh = Math.min(H, sz.wh);
    rtW.viewport.set(0, 0, ww, wh); cut(rtW, sz, ww, wh); uC.uWs.value.set(ww / W, wh / H); uC.uWm.value.set((ww - .5) / W, (wh - .5) / H); uC.uWr.value.set(sz.w, sz.h); uC.uWt.value.set(ww, wh); uN.uRes.value.set(ww, wh); uN.uPx.value = wh / (2 * Math.tan(camera.fov * Math.PI / 360));
    const sm = renderer.shadowMap, au = sm.autoUpdate, nu = sm.needsUpdate, rt = renderer.getRenderTarget(), ac = renderer.autoClear, ca = renderer.getClearAlpha(); wCl = renderer.getClearColor(wCl || new THREE.Color()); const C = wScene.children; C.length = 0; C.push(pre, waveMesh); for (const o of scene.children) if (o.isLight) C.push(o); wScene.fog = scene.fog; // as mesmas luzes: o programa da água é o mesmo da cena
    sm.autoUpdate = false; sm.needsUpdate = false; renderer.autoClear = true; renderer.setClearColor(0, 0); renderer.setRenderTarget(rtW); try { renderer.render(wScene, camera) } finally { sm.autoUpdate = au; sm.needsUpdate = nu; renderer.autoClear = ac; renderer.setClearColor(wCl, ca); renderer.setRenderTarget(rt) }
    for (let i = 0; i < 2; i++) for (const k of SK) cMats[i][k] = oldMats[i][k]; waveMesh.material = cMats; pre.visible = false; return true };
  G.wdone = () => { waveMesh.material = newMats };
  // ------------------------------------------------------------------ gx1225: sombra, contato e reflexo do surfista
  const one = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); one.needsUpdate = true; const nil = new THREE.DataTexture(new Uint8Array(4), 1, 1); nil.needsUpdate = true; uN.tShm.value = one; uN.tRrf.value = nil;
  const gxS = c.gx ? new THREE.Scene() : null, gxCam = new THREE.PerspectiveCamera(30, 1, .05, 400), gxL = new V3(9e9, 0, 0), gxE = new V3(), gxT = new V3(), gxB = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1), gxV = new V4(), gxQ = new THREE.Quaternion(), gxU = new V3(); let gxR = null, gxN = 0, gxCl = null;
  if (gxS) gxS.matrixWorldAutoUpdate = false;
  G.gxPre = draw => { G.rip(); const g = c.gx, K = uN.uGxK.value; if (!g || lite) return; uN.uGxF.value = window.__gx25 === 0 ? 0 : 1; uN.uGyF.value = window.__gy25 === 0 ? 0 : 1; const on = G.active && g.on(); if (!on) { K.set(0, K.y, 0, 0); return } const sh = g.sun.shadow, bp = g.board.position, sc = Math.abs(g.rider.scale.x) || 1, k = g.k(), T = G.gxT || (G.gxT = { sh: .92, sun: .055, ao: .85, rf: 1, rk: .8 });
    // a sombra: o mapa que o jogo já faz do sol; quando a água é desenhada antes dele, o do quadro anterior é levado para onde o surfista está agora
    if (sh.map) { uN.tShm.value = sh.map.texture; uN.uShM.value = sh.matrix; const early = c.size().kw < 1; if (early && gxL.x < 1e8) uN.uGxO.value.copy(bp).sub(gxL); else uN.uGxO.value.set(0, 0, 0); if (uN.uGxO.value.lengthSq() > 1) uN.uGxO.value.set(0, 0, 0); gxL.copy(bp) }
    uN.uGxC.value.set(bp.x, bp.y + .4 * sc, bp.z, 9 * sc * sc); gxT.set(sc, sc, sc); uN.uBdM.value.compose(bp, g.board.quaternion, gxT).invert(); uN.uGxN.value.set(g.w.n.x, g.w.n.y, g.w.n.z, g.w.p.dot(g.w.n)); K.set(sh.map ? T.sh * k : 0, T.sun, T.ao, gxR ? T.rf : 0);
    if (T.rf <= 0 || (gxN++ & 1)) return; // o reflexo: o surfista visto pelo olho espelhado no plano da água sob ele, numa imagem pequena só com ele; dia sim, quadro não
    const n = g.w.n, p = g.w.p, d = gxE.copy(camera.position).sub(p).dot(n); if (d < .15) { K.w = 0; return } gxE.copy(camera.position).addScaledVector(n, -2 * d); gxT.copy(bp).addScaledVector(gxU.set(0, 1, 0).applyQuaternion(g.board.quaternion), .72 * sc);
    const ds = gxE.distanceTo(gxT), r = 1.32 * sc; gxCam.position.copy(gxE); gxCam.up.copy(n); gxCam.lookAt(gxT); gxCam.fov = Math.min(100, 2 * Math.atan(r / Math.max(ds, r)) * 180 / Math.PI); gxCam.near = Math.max(.05, ds - 2.2 * sc); gxCam.far = ds + 3 * sc; gxCam.updateProjectionMatrix(); gxCam.updateMatrixWorld(true); gxCam.matrixWorldInverse.copy(gxCam.matrixWorld).invert();
    if (!gxR) { gxR = new THREE.WebGLRenderTarget(320, 320, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true, stencilBuffer: true, generateMipmaps: true }); uN.tRrf.value = gxR.texture }
    const C = gxS.children; C.length = 0; g.rider.updateMatrixWorld(true); g.board.updateMatrixWorld(true); C.push(g.board, g.rider); for (const o of scene.children) if (o.isLight) C.push(o); gxS.fog = scene.fog; gxS.environment = scene.environment;
    const sm = renderer.shadowMap, au = sm.autoUpdate, nu = sm.needsUpdate, rt = renderer.getRenderTarget(), ac = renderer.autoClear, ca = renderer.getClearAlpha(); gxCl = renderer.getClearColor(gxCl || new THREE.Color()); sm.autoUpdate = false; sm.needsUpdate = false; renderer.autoClear = true; renderer.setClearColor(0, 0); renderer.setRenderTarget(gxR);
    try { (draw || renderer.render.bind(renderer))(gxS, gxCam) } finally { sm.autoUpdate = au; sm.needsUpdate = nu; renderer.autoClear = ac; renderer.setClearColor(gxCl, ca); renderer.setRenderTarget(rt); C.length = 0 }
    uN.uRrM.value.copy(gxB).multiply(gxCam.projectionMatrix).multiply(gxCam.matrixWorldInverse); K.w = T.rf; uN.uDbg.value = uN.uDbg.value };
  G.gxRT = () => gxR;
  const RN = 256, RS = 12, rD = Array.from({ length: 8 }, () => new V4(0, 0, 0, 1)), rC = new THREE.Vector2(), rP = new THREE.Vector2(), rF = new THREE.Vector2(1, 0), rG = new THREE.Vector2(), rH = new THREE.Vector2(); let rA = null, rB = null, rM = null, rT = -1, rNew = 1, rAlt = 9; uN.tRp.value = nil;
  // ponto da água mais perto: coluna da malha e comprimento de arco (a mesma régua do desenho da água)
  const arcAt = (x, y, z) => { const up = gPos[0] < gPos[(NS - 1) * NV * 3]; let a = 0, b = NS - 1; while (b - a > 1) { const q = (a + b) >> 1; if ((gPos[q * NV * 3] < x) === up) a = q; else b = q } const o = a * NV; let bd = 1e9, ar = 0;
    for (let j = 0; j < NV - 1; j++) { const k = (o + j) * 3, ay = gPos[k + 1], az = gPos[k + 2], by = gPos[k + 4] - ay, bz = gPos[k + 5] - az, l = by * by + bz * bz; if (l < 1e-9) continue; let h = ((y - ay) * by + (z - az) * bz) / l; h = h < 0 ? 0 : h > 1 ? 1 : h; const dy = ay + by * h - y, dz = az + bz * h - z, d = dy * dy + dz * dz; if (d < bd) { bd = d; ar = gInf[(o + j) * 4] * (1 - h) + gInf[(o + j + 1) * 4] * h } } return [ar, Math.sqrt(bd)] };
  G.rip = () => { const g = c.gx, C = uN.uRpC.value; if (!g || lite) return; if (window.__gy25 === 0 || !G.active || !g.on()) { C.z = 0; rNew = 1; return } const t = U0.uTime.value, dt = t - rT; if (dt === 0) return; rT = t; if (!(dt > 0 && dt < .12)) rNew = 1;
    const bp = g.board.position, uX = U0.uX.value, [ar, dw] = arcAt(bp.x, bp.y, bp.z), my = t * 4.2; rP.copy(rC); rC.set(bp.x + uX, ar - my); if (rC.distanceTo(rP) > 2.2) rNew = 1; rAlt = dw;
    if (!rA) { const o = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, depthBuffer: false }; rA = new THREE.WebGLRenderTarget(RN, RN, o); rB = rA.clone(); rA.texture.colorSpace = rB.texture.colorSpace = THREE.NoColorSpace;
      rM = quadMat(`uniform vec4 uPwA;uniform vec3 uPwB,uPwC;uniform sampler2D tP;uniform vec2 uC,uC0,uF;uniform vec4 uK,uD[8];
#define T(a,b) texelFetch(tP,(p+ivec2(a,b)+${RN})%${RN},0).rg
float sg(vec2 x,vec2 c){vec2 d=x-c;d-=uF*clamp(dot(d,uF),-.62,.62);return dot(d,d);}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec2 x=gl_FragCoord.xy*${(RS / RN).toFixed(6)};x=uC+mod(x-uC+${RS / 2}.,${RS}.)-${RS / 2}.;vec2 e2=abs(x-uC);float ed=smoothstep(${(RS * .49).toFixed(2)},${(RS * .38).toFixed(2)},max(e2.x,e2.y));
 vec2 s=T(0,0),n=T(0,1),q=T(0,-1),e=T(1,0),o=T(-1,0),lp=(4.*(n+q+e+o)+T(1,1)+T(1,-1)+T(-1,1)+T(-1,-1)-20.*s)/6.;
 float h=s.r+(s.r-s.g)*uK.y+uK.x*lp.r+.10*(lp.r-lp.g);h*=uK.w;
 if(uK.z>0.){float f=1e9;for(int i=0;i<4;i++)f=min(f,sg(x,mix(uC0,uC,(float(i)+1.)*.25)));h=mix(h,-uK.z,exp(-f/.046)*.42);}
 for(int i=0;i<8;i++){if(uD[i].z==0.)continue;vec2 d=x-uD[i].xy;h-=uD[i].z*exp(-dot(d,d)/(uD[i].w*uD[i].w));}
 h=clamp(h,-.20,.20)*ed;if(uC0.x>1e8)h=0.;gl_FragColor=vec4(h,uC0.x>1e8?0.:s.r*ed,vec2(e.r-o.r,n.r-q.r)*${(RN / RS / 2).toFixed(3)});}`, { tP: { value: null }, uC: { value: rC }, uC0: { value: rP }, uF: { value: rF }, uK: { value: new V4() }, uD: { value: rD } }) }
    gxU.set(1, 0, 0).applyQuaternion(g.board.quaternion); { const n = g.w.n, tx = gxT.set(1, 0, 0).addScaledVector(n, -n.x).normalize(), a = gxU.dot(tx), b = gxU.dot(gxE.crossVectors(n, tx)), l = Math.hypot(a, b) || 1; rF.set(a / l, b / l) }
    let k = 0; const P = g.P, put = (x, y, z, r) => { if (k < 8) rD[k++].set(x, y, z, r) };   // gotas que voltam à água, chuva e o que respinga atrás da prancha
    if (U0.uRain.value > .2) for (let i = 0; i < 3; i++) put(rC.x + (Math.random() - .5) * 7, rC.y + (Math.random() - .5) * 7, .045, .07);
    if (P) for (let i = 0; i < 46 && k < 7; i++) { const j = Math.random() * P.n | 0; if (P.l[j] <= 0 || P.v[j * 3 + 1] > 0) continue; const x = P.p[j * 3], y = P.p[j * 3 + 1], z = P.p[j * 3 + 2]; if (Math.abs(x - bp.x) > 3.4 || Math.abs(z - bp.z) > 3.4) continue; const [a, d] = arcAt(x, y, z); if (d < .22) put(x + uX, a - my, .040, .08) }
    if (dw < .5 && Math.random() < .7) put(rC.x - rF.x * (.9 + Math.random() * 1.6) - rF.y * (Math.random() - .5) * 1.5, rC.y - rF.y * (.9 + Math.random() * 1.6) + rF.x * (Math.random() - .5) * 1.5, .034, .08);
    for (; k < 8; k++)rD[k].z = 0; if (rNew) { rP.set(9e9, 0); rNew = 0 } const dd = Math.min(dt, .024), cf = Math.min(.46, Math.pow(3.0 * dd * .5 * RN / RS, 2)), K = rM.uniforms.uK.value; K.set(cf, .997, dw < .45 ? .085 : 0, Math.pow(.988, dd * 30));
    const rt = renderer.getRenderTarget(); for (let q = 0; q < 2; q++) { if (rP.x < 1e8) { if (q) { rP.copy(rH); rC.copy(rG) } else { rG.copy(rC); rH.addVectors(rP, rC).multiplyScalar(.5); rC.copy(rH) } } rM.uniforms.tP.value = rA.texture; quad.render(renderer, rM, rB); const r = rA; rA = rB; rB = r; if (rP.x > 1e8) { rP.copy(rC); rG.copy(rC); rH.copy(rC); q = 2 } for (const v of rD) v.z = 0 } renderer.setRenderTarget(rt); uN.tRp.value = rA.texture; C.set(rC.x, rC.y, 1, RS) };
  G.ripRT = () => rA;
  const oldMats = [waveMat, curMat], newMats = [mA, mB], SK = ['stencilWrite', 'stencilRef', 'stencilFunc', 'stencilFuncMask', 'stencilWriteMask', 'stencilFail', 'stencilZFail', 'stencilZPass'];
  // ------------------------------------------------------------------ por quadro
  const pool = [.0210, .24, .2532], v = new V3(), ra = [1, 1, 1]; let key = '', due = [], hG = 6, lastG = 0;
  G.ls = { es: [2.30, 1.70, 1.12], sky: [.27, .335, .41], sa: [.38, .134, .150], ss: [.0100, .0242, .0212], wc: [.008, .027, .031], es2: [2.10, 1.76, 1.36], rc: [1, 1, 1], g: [.95, .38, .60, .38], t: [.23, .36, .15] }; // sol baixo: verde escuro na sombra, verde dourado onde a luz atravessa
  function look() { // a cor de cada mar sai da paleta que o jogo já tem para ele
    const B = U0.uWB.value, g2 = U0.uG2.value, A = U0.uFoamA.value, F = U0.uFoamB.value, n = U0.uNight.value, cc = [B.x * .6 + g2.x * .12, B.y * .6 + g2.y * .12, B.z * .6 + g2.z * .12], m = Math.max(...cc, 1e-4), mp = .2532, lum = Math.pow(m / mp, .5 * (1 - n));
    for (let i = 0; i < 3; i++) { const k = (cc[i] / m) / (pool[i] / mp); ra[i] = Math.min(9, Math.max(.3, k * lum)) }
    { const T = window.__T14, P1 = c.spot() === 1; const cl = { 7: .04, 22: .16, 10: .22, 26: .36, 19: .40, 8: .42, 17: .42, 13: .46, 18: .46, 9: .50, 29: .50, 27: .55, 12: .60, 5: .60, 15: .60, 14: .62, 20: .30, 21: .30, 24: .45 }[c.spot()]; T.q.x = cl || .88; T.q.w = 1 - .36 * T.q.x; T.q.y = P1 ? 1.3 : .55; T.q6.set(...({ 1: [1, 1, 1], 2: [.88, 1, 1.20], 5: [.90, 1, 1.16], 6: [1, .98, 1.07], 8: [1, .97, 1.18], 10: [1, .99, 1.16], 12: [.90, 1, 1.16], 13: [.95, .98, 1.32], 15: [.90, 1, 1.13], 16: [1.10, .95, 1.12], 19: [1, .97, 1.13], 22: [1, .97, 1.08], 23: [1.08, .96, 1.11], 26: [1.0, .97, 1.08], 27: [1, .97, 1.13], 28: [.82, 1.02, 1.22], 29: [1, .98, 1.14], 7: [1, 1, 1], 20: [1, 1, 1], 21: [1, 1, 1], 24: [1, 1, 1] }[c.spot()] || [1, .98, 1.10])); T.q5.set(1, P1 ? .35 : .80, n * (T.ok && window.__bg28 !== 0 ? 1 : 0), 0) } const s = i => Math.pow(ra[i], .85), a = i => Math.pow(ra[i], -.5); uN.uSS.value.set(.0115 * s(0), .049 * s(1), .042 * s(2)); uN.uSA.value.set(.38 * a(0), .080 * a(1), .098 * a(2)); uN.uWC.value.set(.018 * s(0), .150 * s(1), .148 * s(2));
    { const k = U0.uWDk.value, g = n; uN.uSS.value.multiplyScalar((1 - .52 * k) * (1 - .30 * g)); uN.uSA.value.multiplyScalar(1 + .5 * k); uN.uWC.value.multiplyScalar((1 - .5 * k) * (1 - .35 * g)) } uN.uEs.value.set(F.x, F.y, F.z).multiplyScalar(.88); uN.uSkyE.value.set(A.x, A.y, A.z).multiplyScalar(.56); uN.uFlY.value = U0.uReef.value > .5 ? -2.6 : -1.7; { const q = AG[c.spot()]; G.swOk = !!q; if (q) { uN.uSn.value.set(...[[.34, .52, 0], [.50, .60, 0], [.26, .42, 0], [8, 9, 1]][q[0]]); uN.uBk.value.x = q[1] } }
    if (U0.uDawn.value > .5 && n < .5) { const L = G.ls, Q = window.__lsq || { v: 0, w: 0 }, V = Q.v, W = Q.w, mx = (a, b, k) => a + (b - a) * k, q = i => Q.q ? Q.q[i] : 1, dk = U0.uWDk.value; G.ra = ra; const t = i => Math.pow(q(i), .85), b = i => Math.pow(q(i), -.5); uN.uEs.value.set(...[0, 1, 2].map(i => mx(mx(L.es[i], L.es2[i], W), [.66, .69, .72][i], V))); uN.uSkyE.value.set(...[0, 1, 2].map(i => mx(L.sky[i], [.42, .455, .49][i], V))); uN.uSA.value.set(...[0, 1, 2].map(i => L.sa[i] * b(i) * (1 + .4 * dk))); uN.uSS.value.set(...[0, 1, 2].map(i => L.ss[i] * t(i) * (1 - .35 * dk))); uN.uWC.value.set(...[0, 1, 2].map(i => L.wc[i] * t(i) * (1 - .35 * dk))); uN.uLsG.value.set(L.g[0] * b(0), L.g[1] * b(1), L.g[2] * b(2), L.g[3]); uN.uLsT.value.set(L.t[0] * t(0), L.t[1] * t(1), L.t[2] * Math.pow(q(2), q(2) > 1 ? 1.9 : .85)) }
    if (n > .01 && c.spot() !== 1) { const q = (G.nq === undefined ? .5 : G.nq) * n; uN.uSS.value.multiplyScalar(1 - .55 * q); uN.uWC.value.multiplyScalar(1 - .9 * q); uN.uEs.value.multiplyScalar(1 - .35 * q); uN.uSkyE.value.multiplyScalar(1 - .7 * q) } // noite em mar aberto: a parede acende, o mar em volta fica escuro
  }
  const L18 = { on: window.__l18 !== 0 }; if (L18.on) { L18.t = bakeL18(renderer, quad); L18.m = G.l18 = mkLip18({ NS, NV, gPos, gInf, tip, uN, U0, tL: { value: L18.t.texture } }); L18.m.mesh.visible = false; scene.add(L18.m.mesh); uN.tL18.value = L18.t.texture;
    /* the worlds off this planet keep their own water: the same scalloped edge is cut in it */
    U0.uL8o = { value: 0 }; waveGeo.setAttribute('aL8', L18.m.aD);
    for (const m of [waveMat, curMat]) { m.uniforms.uL8o = U0.uL8o; const v = m.vertexShader, f = m.fragmentShader, D = 'uniform float uL8o;varying vec2 vL8;' + L18G + 'void l8Cut(){if(uL8o>.5&&vL8.y>.12){float W8=clamp(uW2S/1.3,.85,2.2),K8=smoothstep(.12,.9,vL8.y);if(vL8.x<l18C(vP.x+uX,uTime,W8,min(.50*W8,min(1.45*W8,.85*vL8.y)*.42)*K8))discard;}}\n';
      const v2 = v.replace(/void\s+main\s*\(\s*\)\s*\{/, 'attribute vec2 aL8;varying vec2 vL8;\nvoid main(){vL8=aL8;'), f2 = f.replace(/void\s+main\s*\(\s*\)\s*\{/, D + 'void main(){l8Cut();'); if (v2 !== v && f2 !== f) { m.vertexShader = v2; m.fragmentShader = f2; m.needsUpdate = true; L18.pl = 1 } } }
  function slices() { const p = poly; let o = 0; for (let i = 0; i < SL; i++) { const a = sli[i] * NV * 3, b = a + NV * 3, f = slf[i], e = 1 - f; for (let n = 0; n < NP; n++) { const q = a + PI2[n] * 3, r = b + PI2[n] * 3; p[o++] = gPos[q + 2] * e + gPos[r + 2] * f; p[o++] = gPos[q + 1] * e + gPos[r + 1] * f } const k = sli[i], ka = (k * NV + tip) * 4, kb = ka + NV * 4; colD[i * 4] = gInf[ka] * e + gInf[kb] * f; colD[i * 4 + 1] = colAEnd[k] * e + colAEnd[k + 1] * f; colD[i * 4 + 2] = colH[k] * e + colH[k + 1] * f; colD[i * 4 + 3] = L18.on ? Math.max(0, gInf[ka + 48] - gInf[ka]) * e + Math.max(0, gInf[kb + 48] - gInf[kb]) * f : 0 } tCol.needsUpdate = true; tPoly.needsUpdate = true;
    let h = 1; for (let i = 0; i < NS; i += 3) if (colS[i] > -40 && colS[i] < 90 && colH[i] > h) h = colH[i]; hG = h > hG ? h : hG + (h - hG) * .02; uGrid.value.set(-1.3 * hG - 2, 1.75 * hG + 1, -1.2, 1.25 * hG + .4) }
  function capture() { const vis = [], fl = renderer.shadowMap.autoUpdate; for (const o of hide()) if (o.visible) { vis.push(o); o.visible = false } for (const o of scene.children) if (o.visible && (o.isPoints || o === waveMesh || o === pre || o.userData.ngHide)) { vis.push(o); o.visible = false } scene.traverseVisible(o => { if (o.isSkinnedMesh) vis.push(o) }); for (const o of vis) o.visible = false; /* gente na agua: o material dela le este mesmo cubo */ sea.visible = true; seaM.color.setRGB(uN.uWC.value.x * .8, uN.uWC.value.y * .8, uN.uWC.value.z * .8); renderer.shadowMap.autoUpdate = false; const sp = sky.position.clone(), rt = renderer.getRenderTarget(); cubeCam.position.set(12, 1.6, 7); sky.position.copy(cubeCam.position); cubeCam.updateMatrixWorld();
    let face = 0; const sr = renderer.setRenderTarget; renderer.setRenderTarget = function (t, f, m) { if (t === rtC) { if (f === undefined) f = face; else face = f } return sr.call(this, t, f, m) }; // o jogo troca o alvo no meio do desenho e esquece a face do cubo
    const cn = window.__CN24, c0 = cn && cn.value; if (cn) cn.value = 0;
    const te = uN.tEnv.value; uN.tEnv.value = null; /* enquanto o cubo e desenhado ninguem le o proprio cubo (prancha, jet ski, gente) */ try { cubeCam.update(renderer, scene) } finally { uN.tEnv.value = te; if (cn) cn.value = c0; renderer.setRenderTarget = sr; sky.position.copy(sp); sea.visible = false; for (const o of vis) o.visible = true; renderer.shadowMap.autoUpdate = fl; renderer.setRenderTarget(rt) } G.caps = (G.caps || 0) + 1 }
  G.on = v => { if (v !== undefined) G.want = !!+v; return G.want }; G.dbg = v => { uN.uDbg.value = v }; G.uN = uN; G.aniso = n => { for (const k in T) if (T[k].isTexture && !T[k].isData3DTexture) { const gl = renderer.getContext(), h = renderer.properties.get(T[k]).__webglTexture, x = gl.getExtension('EXT_texture_filter_anisotropic'); renderer.state.activeTexture(gl.TEXTURE0); renderer.state.bindTexture(gl.TEXTURE_2D, h); gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, n) } }; G.def = o => { for (const m of G.mats) { for (const k in o) if (o[k] === null) delete m.defines[k]; else m.defines[k] = o[k]; m.needsUpdate = true } }; G.spot = c.spot; G.R = renderer; G.capture = capture; G.rt = { rtV, rtB, rtC, rtF };
  // Ritmo: mede o jogo de verdade durante a onda; se a máquina não dá conta, a PRÓXIMA onda começa com menos passos de luz (nunca muda no meio)
  G.tier = Math.min(2, +(() => { try { return localStorage.getItem('ng_tier') } catch (e) { return 0 } })() || 0); const pc = []; let pl = 0, pa = -1;
  const setT = () => { uN.uLp.value.set(...(lite ? [[9, 9], [2, 1], [1, 1]] : [[9, 9], [9, 9], [2, 2]])[G.tier]); if (!lite) { uN.uBt.value = [99, 7, 6][G.tier]; const a = [8, 2, 2][G.tier]; if (a !== G.an) { G.an = a; G.aniso(a) } } }; G.setTier = v => { G.tier = v; setT() }; if (!lite) { G.tier = 1; G.an = 8 } setT(); // no computador quem escolhe é a tela LOADING do jogo (pf1224)
  const pace = () => { const n = performance.now(), d = n - pl, a = c.age(); pl = n; if (a < 0 || document.hidden) return; if (a < pa - .5) { if (pc.length > 240) { const q = pc.slice().sort((x, y) => x - y), m = q[q.length >> 1]; G.med = m; const t = m > 23 ? Math.min(2, G.tier + 1) : m < 12 ? Math.max(0, G.tier - 1) : G.tier; if (lite && t !== G.tier) { G.setTier(t); try { localStorage.setItem('ng_tier', t) } catch (e) { } } } pc.length = 0 } pa = a; if (a > 1 && d < 250) { if (pc.length < 3000) pc.push(d) } };
  // Se a placa de vídeo recusar algum shader daqui, o jogo volta sozinho para a água original (nunca uma onda preta)
  const okP = new Set(), links = () => { const gl = renderer.getContext(); for (const m of G.mats) { if (okP.has(m)) continue; const p = renderer.properties.get(m).currentProgram; if (!p || !p.isReady()) continue; if (gl.getProgramParameter(p.program, gl.LINK_STATUS)) okP.add(m); else if (m.__bad === p) continue; else if (m.defines.BED) { for (const q of G.mats) { q.__bad = renderer.properties.get(q).currentProgram; delete q.defines.BED; q.needsUpdate = true } okP.clear(); G.nb = 1; console.warn('NG: sem o recife do fundo nesta placa'); return } else { G.fail = 'shader'; G.want = false; console.warn('NG: esta placa recusou a água nova; volta a original') } } };
  // ------------------------------------------------------------------ surfista e prancha: mesmos modelos, luz nova
  const uB = { uNGr: { value: 0 }, uNGe: uN.tEnv, uNGc: uN.tCau, uNG3: uN.tN3, uNGs: { value: new V3(0, 1, 0) }, uNGL: { value: new V3(1, .95, .88) }, uNGk: uN.uSkyE, uNGw: { value: new V3() }, uNGt: { value: 0 }, uNGq: { value: new V4(1, 1, 1, 1) }, uLsB: { value: 0 }, uNGb: { value: new V4(.82, .42, .70, .22) } };
  G.uB = uB; G.cam = camera; G.composer = c.composer; G.hideWave = h => { waveMesh.visible = pre.visible = !h }; G.rider = c.rider; G.recast = c.recast; G.ui = c.ui; let tub = 0;
  // prancha: o véu do verniz sai de cima da pintura (o brilho do sol fica só no reflexo concentrado) e o claro satura sem virar branco
  const NGB = `{vec3 cS=totalSpecular;
#ifdef USE_CLEARCOAT
  cS+=(clearcoatSpecularDirect+clearcoatSpecularIndirect)*material.clearcoat;
#endif
  outgoingLight=max(outgoingLight-totalEmissiveRadiance-cS*uNGb.x,vec3(0.));float m=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));if(m>uNGb.y)outgoingLight*=(uNGb.y+(uNGb.z-uNGb.y)*(1.-exp(-(m-uNGb.y)/(uNGb.z-uNGb.y))))/m;float l=dot(outgoingLight,vec3(.3,.59,.11));outgoingLight=max(vec3(0.),mix(vec3(l),outgoingLight,1.+uNGb.w))+totalEmissiveRadiance;}`;
  G.body = (sh, bd, menu) => {
    const uU = menu ? uM : uB; for (const k in uU) sh.uniforms[k] = uU[k]; let f = sh.fragmentShader;
    if (menu && !/varying vec3 vMN;/.test(f)) { // o PRO da tela de escolha usa material simples: ganha a posição de repouso aqui
      sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec3 vMN;\nvoid main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\n vMN=position;');
      f = f.replace('void main() {', 'varying vec3 vMN;\nvoid main() {').replace('#include <map_fragment>', '#include <map_fragment>\n float lycK=0.,suitK=0.,hairK=smoothstep(.075,.03,dot(diffuseColor.rgb,vec3(.3,.59,.11)))*step(.88,vMN.y);');
    }
    const hum = !bd && /varying vec3 vMN;/.test(f) && /float lycK|lycE/.test(f); // corpo com posição de repouso (vMN: altura 0..1)
    if (!bd) f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
 float ngSk=0.,ngCl=0.,ngHr=0.,ngWt=0.;vec3 ngQ=vec3(0.);
 if(uNGr>.5){vec3 ngDx=dFdx(-vViewPosition),ngDy=dFdy(-vViewPosition);float ngX=0.,ngY=0.;
#ifdef USE_MAP
  {vec2 gx=dFdx(vMapUv),gy=dFdy(vMapUv);const vec3 L=vec3(.3,.55,.15);float h0=dot(texture2D(map,vMapUv).rgb,L);ngX=clamp(dot(texture2D(map,vMapUv+gx).rgb,L)-h0,-.12,.12)*.006;ngY=clamp(dot(texture2D(map,vMapUv+gy).rgb,L)-h0,-.12,.12)*.006;}
#endif
${hum ? `  {vec3 c=diffuseColor.rgb;float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),st=(mx-mn)/max(mx,1e-4);
   ngHr=clamp(hairK,0.,1.);ngSk=step(c.b,c.g)*step(c.g,c.r)*smoothstep(.008,.034,c.r-c.b)*smoothstep(.12,.26,st)*(1.-smoothstep(.86,.95,st))*(1.-ngHr)*(1.-clamp(lycK,0.,1.))*(1.-clamp(suitK,0.,1.));ngCl=(1.-ngSk)*(1.-ngHr)*(1.-smoothstep(.845,.865,vMN.y));
#ifdef PRO3
   ngSk=vPm.x*(1.-suitK);ngCl=max(vPm.y,suitK);ngHr=hairK;
#define NGF .30
#else
#define NGF 1.
#endif
   ngQ=vMN*1.8;vec3 qx=ngQ+dFdx(ngQ),qy=ngQ+dFdy(ngQ);float px=length(qx-ngQ)+length(qy-ngQ);ngWt=texture(uNG3,ngQ*1.35+.21).r;
   vec3 A=ngHx(ngQ,qx,qy,px,ngSk*mix(.12,1.,step(.5,NGF)),ngCl*NGF,ngHr*NGF);ngX+=A.y-A.x;ngY+=A.z-A.x;
#ifdef PRO3
   {float e=1.-step(.5,vPk.x)*step(vPk.x,1.5)*smoothstep(.770,.790,vMN.y);ngX*=e;ngY*=e;}   /* the skin that goes in under the collar is stretched there: no relief */
#endif
  }` : ''}
  vec3 r1=cross(ngDy,normal),r2=cross(normal,ngDx);float dt=dot(ngDx,r1)*(gl_FrontFacing?1.:-1.);normal=normalize(abs(dt)*normal-sign(dt)*(ngX*r1+ngY*r2)*uNGq.x);
 }`);
    if (hum) f = f.replace('void main() {', `precision highp sampler3D;uniform sampler3D uNG3;
// relevo fino em metros: dobras do tecido, fios do cabelo e a pele (poros e músculo), que somem quando ficam menores que o pixel
float ngT(vec3 p){float N=float(textureSize(uNG3,0).x);p=p*N+.5;vec3 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);return textureLod(uNG3,(i+f-.5)/N,0.).r;}
float ngRd(float a){a=a*2.-1.;return 1.-sqrt(a*a+.012);}
float ngH1(vec3 q,float px,float sk,float cl,float hr){float h=0.;
 if(cl>.02){vec3 w=vec3(q.x*1.7+q.y*.8,q.y*.62,q.z*1.7-q.y*.8);float a=ngRd(ngT(w)),b=ngT(w.zxy*2.7+.37);h+=cl*(a*a*.0080+b*.0034*(1.-smoothstep(.03,.09,px)));}
 if(hr>.02)h+=hr*texture(uNG3,q*vec3(17.,2.6,17.)).r*.010*(1.-smoothstep(.004,.015,px));
 if(sk>.02){h+=sk*ngT(q*vec3(5.,4.,5.))*.0013;float f=uNGq.w*(1.-smoothstep(.004,.014,px));if(f>.01)h+=sk*f*(1.-smoothstep(1.50,1.54,q.y))*max(0.,texture(uNG3,q*21.).r-.56)*.012;}
 return h;}
vec3 ngHx(vec3 q,vec3 qx,vec3 qy,float px,float sk,float cl,float hr){return vec3(ngH1(q,px,sk,cl,hr),ngH1(qx,px,sk,cl,hr),ngH1(qy,px,sk,cl,hr));}
void main() {`);
    if (hum) f = f.replace('#include <opaque_fragment>', `if(uNGr>.5){mat3 nM=mat3(viewMatrix);vec3 n=normalize(normal*nM);float nl=dot(n,uNGs);
 // tecido: seca o brilho de plástico, escurece onde está encharcado
 float wet=uNGq.w*smoothstep(.38,.62,ngWt+(.55-vMN.y)*.25);outgoingLight-=reflectedLight.directSpecular*ngCl*(.75-.35*wet);outgoingLight*=mix(1.,mix(1.04,.74,wet),ngCl);
 {float a=ngRd(ngT(vec3(ngQ.x*1.7+ngQ.y*.8,ngQ.y*.62,ngQ.z*1.7-ngQ.y*.8)));outgoingLight*=mix(1.,.80+.34*a,ngCl*.85*NGF);}
 // pele: a luz entra e sai avermelhada perto da sombra, com tom que varia pelo corpo
 vec3 sk=diffuseColor.rgb;float tm=smoothstep(-.55,-.02,nl)*(1.-smoothstep(.02,.55,nl));outgoingLight+=ngSk*sk*vec3(1.,.26,.13)*uNGL*tm*.13;
 float mo=texture(uNG3,ngQ*3.1+.6).r-.5;outgoingLight*=mix(vec3(1.),vec3(1.+mo*.16,1.-mo*.12,1.-mo*.14),ngSk);{const vec3 L=vec3(.3,.59,.11);vec3 h=mix(vec3(1.),sk/max(dot(sk,L),1e-3),.82);outgoingLight=mix(outgoingLight,dot(outgoingLight,L)*h,.45*ngSk);}
 // cabelo: fios com brilho alongado
 {vec3 vv=normalize(vViewPosition*nM),hv=normalize(vv+uNGs);float th=dot(normalize(cross(n,vec3(n.z,0.,-n.x)+1e-4)),hv);float s1=texture(uNG3,ngQ*vec3(19.,2.4,19.)).r;{float hp=length(fwidth(ngQ));s1=mix(s1,texture(uNG3,ngQ*vec3(53.,3.6,53.)+.4).r,.5*(1.-smoothstep(.0018,.0060,hp)));s1=mix(s1,.46,smoothstep(.006,.022,hp));}outgoingLight*=mix(1.,.72+.62*s1,ngHr);outgoingLight*=mix(1.,.55,ngHr*step(1.2,uNGL.r/max(uNGL.b,.01)-.6));outgoingLight+=ngHr*uNGL*(diffuseColor.rgb*1.6+.02)*pow(max(0.,1.-th*th),38.)*smoothstep(.35,.75,s1)*.35*smoothstep(-.4,.3,nl);}
}
#include <opaque_fragment>`);
    if (!menu) f = f.replace('#include <opaque_fragment>', `if(uNGr>.5){mat3 ngM=mat3(viewMatrix);vec3 ngN=normalize(normal*ngM),ngP=cameraPosition-vViewPosition*ngM,ngV=normalize(vViewPosition*ngM);
 float ngF=1.-clamp(dot(ngN,ngV),0.,1.);ngF*=ngF*ngF*ngF*ngF;${bd ? '' : 'ngF*=smoothstep(-.10,.16,dot(ngN,ngV))*rlAo;'}float ngU=.5-.5*ngN.y,ngW=max(0.,-ngN.z);
 float ngA=texture2D(uNGc,ngP.xz*.42+vec2(ngP.y*.3)+uNGt*vec2(.11,.08)).r,ngB=texture2D(uNGc,ngP.zx*.51-uNGt*vec2(.07,.10)).r;
 vec3 ngBn=${bd ? '' : 'rlAo*'}diffuseColor.rgb*uNGw*(ngU*ngU*.95+ngW*.22)*(.72+(min(ngA,ngB)*2.2+ngA*ngB)*ngU)*uNGq.y;
 float ngBo=1.,ngSp=1.;${bd ? NGB : 'outgoingLight*=mix(vec3(1.),vec3(.90,.89,.90),smoothstep(-.5,.6,ngN.y));'}${hum ? 'ngBo=1.-.45*ngSk;ngSp=(1.-mix(mix(.88,.62,suitK),.62,step(.5,NGF))*ngCl)*(1.-mix(.55,.80,step(.5,NGF))*(1.-ngHr)*smoothstep(.845,.875,vMN.y))*(1.-.35*ngHr);' : ''}
 vec3 ngR=reflect(-ngV,ngN),ngE=min(textureLod(uNGe,vec3(ngR.x,abs(ngR.y)+.04,ngR.z),${bd ? '2.2' : '3.6'}).rgb,vec3(2.));ngE=mix(ngE,uNGw*.8,smoothstep(.16,-.10,ngR.y));
 float ngS=max(dot(ngN,normalize(ngV+uNGs)),0.),ngL=smoothstep(-.05,.35,dot(ngN,uNGs));
 outgoingLight+=(ngE*(${bd ? '.045+.60*ngF' : '.020+.17*ngF'})+uNGL*ngL*(pow(ngS,${bd ? '420.' : '150.'})*${bd ? '2.4' : '.70'}+pow(ngS,28.)*${bd ? '.05' : '.045'}))*uNGq.z*ngSp+ngBn*ngBo;${hum ? `{float wr=smoothstep(.38,.66,texture(uNG3,ngQ*vec3(8.5,2.6,8.5)+.17).r),ey=(1.-ngSk)*(1.-ngHr)*smoothstep(.875,.890,vMN.y)*smoothstep(.10,.24,dot(diffuseColor.rgb,vec3(.3,.59,.11)));outgoingLight+=uNGL*ngL*uNGq.z*(ngSk*wr*(pow(ngS,60.)*.16+pow(ngS,340.)*.9)+ey*pow(ngS,240.)*1.6)+ngE*ngSk*wr*.035*rlAo;outgoingLight*=mix(1.,.42+.58*smoothstep(-.75,.45,ngN.y),ngHr);}` : ''}
 ${menu ? '' : `if(uLsB>.001){vec3 o0=outgoingLight;const vec3 LW=vec3(.3,.59,.11);vec3 al=diffuseColor.rgb;float up=ngN.y*.5+.5,dv=length(vViewPosition);
  vec3 en=mix(uNGw*1.9+uNGk*.25,uNGk*1.55,smoothstep(.10,.80,up))${bd ? '' : '*rlAo'};vec3 c=outgoingLight+al*en*${bd ? '.08' : '.14'};c*=${bd ? '.95' : '.80'};{float l0=dot(c,LW);c+=(al+.004)*uNGk*${bd ? '.06' : '.22'}*(1.-smoothstep(.0,.16,l0));}
  float l=dot(c,LW),kn=${bd ? '1.0' : '.66'};c*=l>kn?(kn+(l-kn)/(1.+(l-kn)*1.6))/l:1.;                    /* sem estouro de branco na borda */
  ${hum ? 'c=mix(c,min(c,(al*1.5+.035)*(uNGk*1.6+.18)),ngHr);' : ''}
  l=dot(c,LW);c=max(vec3(0.),mix(vec3(l),c,${bd ? '1.0' : '1.04'}))*mix(vec3(1.),en/max(dot(en,LW),.02),${bd ? '.07' : hum ? '(.09-.06*ngSk)' : '.08'});${hum ? 'c*=mix(vec3(1.),vec3(1.05,.985,1.0),ngSk);' : ''}   /* a cor do lugar entra na roupa e na pele */
  outgoingLight=mix(o0,mix(c,uNGk*1.15,.030*(1.-exp(-max(0.,dv-10.)*.02))),uLsB);}`}${bd ? '' : `{float ao=mix(1.,rlAo,.62);outgoingLight*=${hum ? 'mix(vec3(ao),pow(vec3(ao),vec3(.72,1.04,1.12)),ngSk)' : 'ao'};}`}}   /* uLsB: 0 = luz marcada de antes, 1 = luz bem suave; no meio, o meio termo */
#include <opaque_fragment>`);
    sh.fragmentShader = 'uniform float uNGr,uNGt,uLsB;uniform samplerCube uNGe;uniform sampler2D uNGc;uniform vec3 uNGs,uNGL,uNGk,uNGw;uniform vec4 uNGq,uNGb;\n' + f;
  };
  // telas de escolha: outro contexto 3D, então o ruído vai como dado comum (32³, feito na primeira vez)
  const noise32 = () => { const N = 32, D = new Uint16Array(N * N * N), H = THREE.DataUtils.toHalfFloat, h = (x, y, z, p) => { x = (x % p + p) % p; y = (y % p + p) % p; z = (z % p + p) % p; let a = Math.imul(x * 374761393 + y * 668265263 + z * 2147483647 + p * 9973 | 0, 1274126177); a ^= a >>> 13; a = Math.imul(a, 1103515245); return ((a ^ a >>> 16) >>> 0) / 4294967295 }, q = t => t * t * t * (t * (t * 6 - 15) + 10), m = (a, b, t) => a + (b - a) * t;
    const v = (x, y, z, p) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = q(x - i), w = q(y - j), t = q(z - k); return m(m(m(h(i, j, k, p), h(i + 1, j, k, p), u), m(h(i, j + 1, k, p), h(i + 1, j + 1, k, p), u), w), m(m(h(i, j, k + 1, p), h(i + 1, j, k + 1, p), u), m(h(i, j + 1, k + 1, p), h(i + 1, j + 1, k + 1, p), u), w), t) };
    let n = 0; for (let z = 0; z < N; z++)for (let y = 0; y < N; y++)for (let x = 0; x < N; x++) D[n++] = H(.5 + (v(x / 6.4, y / 6.4, z / 6.4, 5) * .7 + v(x / 2.909, y / 2.909, z / 2.909, 11) * .3 - .5) * .9);
    const t = new THREE.Data3DTexture(D, N, N, N); t.format = THREE.RedFormat; t.type = THREE.HalfFloatType; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t };
  const uM = { uNGr: { value: 1 }, uNG3: { value: null }, uNGs: { value: new V3(1.4, 2.6, 2.6).normalize() }, uNGL: { value: new V3(1.5, 1.45, 1.35) }, uNGq: { value: new V4(.8, 0, 0, 0) } }, inMenu = new WeakSet();
  // poses da escolha: esqueleto de verdade (rst guarda a peça parada, que o pódio do campeonato usa com a pose dele)
  let poser = null; const rst = new WeakMap(); G.pose = (k, geo, P, N) => { if (!G.want) return null; if (!poser) { const R = c.rig(); if (!R || !R.ready) return null; poser = makePoser(R) } const P2 = k === 'theo2' ? Float32Array.from(P) : null, N2 = P2 && N ? Float32Array.from(N) : null, r = poser(k, geo, P, N, k === 'cruiser'); if (r && P2 && poser(k, geo, P2, N2, false, 1)) { r.alt = P2; r.altN = N2 } if (r) { const f = r.part; r.part = g => { const q = f(g); if (q !== g) rst.set(q, g); return q } } return r };
  // selfie viva da modelo: sete chaves do movimento, calculadas da mesma malha
  G.selfie = (geo, P, N, r) => { const L = [0, .3, .55, .8, 1], K = L.map(u => [['phLow', 'phUp', u], 'hip', -1, 1.1 + .4 * u, -16 - 26 * u, 5 - 9 * u, -4 - 7 * u, -19 + 37 * u]); [.5, 1].forEach(u => K.push(['phUp', u < 1 ? ['hip', 'vMid', 1] : ['vMid', 'vee', 1], -1, 1.5 - .3 * u, -42 + 6 * u, -4 + 14 * u, -11 + 3 * u, 18]));
    return K.map(d => { const p = Float32Array.from(P), n = N ? Float32Array.from(N) : null, q = poser('topmodel', geo, p, n, false, 0, d); return q && { p, n, hand: q.hand, hi: q.hi } }) };
  // gesto vivo (o "67" do THE KID): vai e volta entre duas poses, com um respiro nas pontas
  G.alive = (mesh, r) => { if (!r || !r.alt) return; const g = mesh.geometry, B3 = THREE.BufferAttribute; g.morphAttributes.position = [new B3(r.alt, 3)]; if (r.altN) g.morphAttributes.normal = [new B3(r.altN, 3)]; g.morphTargetsRelative = false; mesh.updateMorphTargets(); mesh.onBeforeRender = () => { const s = Math.sin(performance.now() * .0062); mesh.morphTargetInfluences[0] = G.six != null ? G.six : .5 + .5 * Math.sign(s) * Math.pow(Math.abs(s), .72) } };
  G.repose = f => { poser = f ? f(c.rig()) : null }; G.restOf = o => { const c2 = o.clone(); c2.traverse(q => { if (q.geometry && rst.has(q.geometry)) q.geometry = rst.get(q.geometry) }); return c2 };
  G.uM = uM; G.menu = (m, rest) => { if (!G.want || !m || !m.isMeshStandardMaterial || inMenu.has(m)) return; inMenu.add(m); if (!uM.uNG3.value) uM.uNG3.value = noise32();
    const ob = m.onBeforeCompile, k0 = m.customProgramCacheKey(); m.onBeforeCompile = function (sh, r) { ob.call(this, sh, r); const f0 = sh.fragmentShader, v0 = sh.vertexShader; if (sh.uniforms.uSuit) sh.uniforms.uSuit = { value: 0 }; // na escolha, cada um com a própria roupa
      try { G.body(sh, false, true); if (rest) sh.vertexShader = '#if !defined(JYREST)&&!defined(HRP)\nattribute vec3 aRp;\n#endif\n' + sh.vertexShader.replace('#include <project_vertex>', ' vMN=aRp;' + (/varying float vMY/.test(sh.vertexShader) ? 'vMY=aRp.y;' : '') + '\n#include <project_vertex>') } catch (e) { sh.fragmentShader = f0; sh.vertexShader = v0; console.warn('NG menu', e) } }; m.customProgramCacheKey = () => k0 + '|NGm' + (rest ? 'r' : ''); m.needsUpdate = true };
  const bodyLight = () => { const E = uN.uEs.value, S = uN.uSS.value, K = uN.uSkyE.value, m = Math.max(S.x, S.y, S.z, 1e-5); tub += ((c.tube() ? 1 : 0) - tub) * .08; const k = .33 * (1 - .25 * tub);
    uB.uNGw.value.set(S.x / m * (E.x + K.x), S.y / m * (E.y + K.y), S.z / m * (E.z + K.z)).multiplyScalar(k); uB.uNGs.value.copy(U0.uSun.value).normalize(); uB.uNGL.value.copy(uN.uEs.value).multiplyScalar(U0.uDawn.value > .5 ? .36 : 1); uB.uNGt.value = U0.uTime.value; uB.uNGq.value.z = 1 - .55 * tub; { const on = U0.uDawn.value > .5; const K = window.__lsk ?? .5; uB.uLsB.value = on ? K : 0; uB.uNGq.value.x = on ? 1 - .58 * K : 1; if (on) uB.uNGq.value.z *= 1 - .38 * K } uB.uNGr.value = 1 };
  G.after = () => { uB.uNGr.value = 0 }; // nas telas de menu o personagem continua com a luz original
  // oc1225: o mar de vento é calculado num processo à parte, uma vez; até ficar pronto o mar é o de sempre
  let ocT = 0; if (!lite && c.gx && c.gx.sea) { const mk3 = (b, n, d) => { const t = new THREE.Data3DTexture(b, n, n, d); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = d > 1 ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.generateMipmaps = d > 1; t.anisotropy = d > 1 ? 8 : 1; t.unpackAlignment = 4; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t };
    uN.tOc.value = mk3(new Uint8Array([128, 128, 0, 0]), 1, 1);
    try { const u = URL.createObjectURL(new Blob([OCW], { type: 'text/javascript' })), k = new Worker(u); k.onmessage = e => { const o = uN.tOc.value; uN.tOc.value = mk3(new Uint8Array(e.data), 128, 48); o.dispose(); ocT = performance.now(); G.oc = 1; k.terminate(); URL.revokeObjectURL(u) }; k.onerror = () => { G.oc = -1; k.terminate() } } catch (e) { G.oc = -1 } }
  const ocF = () => { const K = uN.uOc.value; if (G.oc !== 1 || window.__oc25 === 0) { K.set(0, 0, 0, 0); return } const v = c.gx.sea(), f = window.__ocA || Math.min(1, (performance.now() - ocT) / 1500); K.set(v[0] * f, v[1] * f, v[2] || 0, 0) };
  let rfN = 0, rfR = null, rfM = null, rfK = null; const rfT = () => { const g = c.gx, K = uN.uScK.value; if (!g || !g.scr || lite) { K.set(0, 0, 0, 0); return } const L = window.__rf25 === 0 ? null : g.scr(); if (!L) { K.set(0, 0, 0, 0); return } let on = 0; uN.tScr.value = L.map;
    for (let i = 0; i < 3; i++) { const q = L.m[i], m = q[0]; let v = !!m, o = m; while (o && v) { v = o.visible; o = o.parent } const C = uN.uSbC.value[i]; const e = m && m.matrixWorld.elements; if (!v || Math.hypot(e[12] - camera.position.x, e[14] - camera.position.z) > 270) { C.w = 0; continue } C.set(e[12], e[13], e[14], q[3]); uN.uSbR.value[i].set(e[0], e[1], e[2]).multiplyScalar(q[1] / 2); uN.uSbU.value[i].set(e[4], e[5], e[6]).multiplyScalar(q[2] / 2); on = 1 }
    if (on && uN.uSbC.value[0].w > 0) { // o telão grande passa um vídeo: uma cópia de 64x36, uma vez a cada 6 quadros, já borrada para o reflexo
      if (!rfR) { rfR = new THREE.WebGLRenderTarget(64, 36, { type: THREE.HalfFloatType, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false }); uN.tLed.value = rfR.texture;
        rfM = new THREE.ShaderMaterial({ uniforms: { m: { value: null }, f: { value: 0 } }, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D m;uniform float f;varying vec2 v;void main(){vec3 c=vec3(0.);for(int i=0;i<16;i++){vec2 o=(vec2(float(i%4),float(i/4))-1.5)*.25/vec2(64.,36.);vec2 q=v+o;q.x=mix(q.x,1.-q.x,f);c+=texture2D(m,q).rgb;}gl_FragColor=vec4(c/16.,1.);}' }) }
      if (rfK !== L.led.value || rfN++ % 6 === 0) { rfK = L.led.value; rfM.uniforms.m.value = rfK; rfM.uniforms.f.value = L.flip.value; const rt = renderer.getRenderTarget(); quad.render(renderer, rfM, rfR); renderer.setRenderTarget(rt) } }
    K.set(on, L.city, L.mix, window.__rfW || 1) };
  let vf = -1, vAge = -9, vH = 0, uX0 = -1; G.skip = {}; G.frame = () => { uN.uSw.value = G.swW > .5 && G.swOk && !G.nb ? 1 : 0; if (!qp.has('ngs')) pace(); if (okP.size < 4 && G.want) links(); c.grade.uniforms.uNG.value = G.want ? 1 : 0; const on = G.want && !(U0.uPl.value > .5) && waveMesh.visible; if (on !== G.active) { G.active = on; waveMesh.material = on ? newMats : oldMats } { const s = window.__shM; if (s) { const k = on && window.__dg28 !== 0; s.material.visible = !k; uN.uSmA.value = k && s.visible ? s.material.uniforms.uA.value : 0; if (uN.uSmA.value > 0) { s.updateMatrixWorld(); uN.uSmM.value.copy(s.matrixWorld).invert() } } } pre.visible = on && !G.skip.pre; if (wwF) wwF.mesh.visible = on && window.__lp28 !== 0 && !G.skip.fr; if (!on) { if (L18.m) { const pl = L18.pl && G.want && window.__l18 !== 0 && window.__l18p !== 0 && waveMesh.visible && U0.uPl.value > .5; U0.uL8o.value = pl ? 1 : 0; L18.m.u.uPq.value = pl ? 1 : 0;
      if (pl) { L18.m.old(); L18.m.up(U0.uTime.value, camera); L18.m.mesh.renderOrder = waveMesh.renderOrder + .6; L18.m.mesh.layers.mask = waveMesh.layers.mask } else L18.m.mesh.visible = false } return } if (L18.m) { U0.uL8o.value = 0; L18.m.u.uPq.value = 0 } if (wwF && wwF.mesh.visible) { wwF.up(camera); wwF.mesh.renderOrder = waveMesh.renderOrder + .5; wwF.mesh.layers.mask = waveMesh.layers.mask } if (!G.skip.body) bodyLight();
    pre.renderOrder = waveMesh.renderOrder - .5; pre.layers.mask = waveMesh.layers.mask; for (let i = 0; i < 2; i++) for (const m of [newMats[i], pre.material[i]]) for (const k of SK) m[k] = oldMats[i][k];
    look(); ocF(); rfT(); const S = uSun.value, k = [c.spot(), U0.uNight.value, U0.uDawn.value, U0.uDusk.value, U0.uRain.value, S.x.toFixed(2), S.y.toFixed(2)].join(), now = performance.now(); if (k !== key) { key = k; due = [now, now + 700, now + 3000] } if (due.length && now >= due[0]) { while (due.length && now >= due[0]) due.shift(); capture() }
    uN.uL18.value = L18.on && window.__l18 !== 0 ? 1 : 0; if (uN.uL18.value) { L18.m.up(U0.uTime.value, camera); L18.m.mesh.renderOrder = waveMesh.renderOrder + .6; L18.m.mesh.layers.mask = waveMesh.layers.mask } else if (L18.m) L18.m.mesh.visible = false;
    slices(); const rt = renderer.getRenderTarget();
    if (!G.skip.vol) { // metade dos cortes em cada quadro; todos de uma vez quando a onda ou a cena muda de repente
      const ag = c.age(), full = vf < 0 || G.skip.half || Math.abs(ag - vAge) > .12 || Math.abs(hG - vH) > .25 || uX0 !== c.spot(); vAge = ag; vH = hG; uX0 = c.spot(); vf = full ? 0 : 1 - vf;
      rtV.scissorTest = !full; if (!full) rtV.scissor.set(0, vf * CH * ROW / 2, CW * COL, CH * ROW / 2); quad.render(renderer, volMat, rtV) }
    const sz = c.size(), q = lite ? .5 : .75, bw = Math.max(4, Math.round(sz.x * q)), bh = Math.max(4, Math.round(sz.y * q)); if (rtB.width !== bw || rtB.height !== bh) { rtB.setSize(bw, bh); rtF.setSize(bw, bh); uBs.value.set(bw, bh) } cut(rtB, sz, bw, bh); cut(rtF, sz, bw, bh); uN.uRes.value.set(sz.w || sz.x, sz.h || sz.y); uN.uPx.value = (sz.h || sz.y) / (2 * Math.tan(camera.fov * Math.PI / 360));
    if (G.skip.back) return; const cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(), ac = renderer.autoClear; renderer.setClearColor(0, 0); renderer.autoClear = true; backMesh.material = frontMat; renderer.setRenderTarget(rtF); renderer.render(backScene, camera); backMesh.material = backMat; renderer.setRenderTarget(rtB); renderer.render(backScene, camera); renderer.setClearColor(cc, ca); renderer.autoClear = ac; renderer.setRenderTarget(rt) };
  return G }

function fragment(SKY_GLSL, d) { const f = x => Number.isInteger(x) ? x + '.' : String(x); return `precision highp float;precision highp sampler3D;
varying vec3 vP;varying vec3 vN;varying vec4 vI;varying vec2 vDvF;varying float vRw;
uniform sampler2D uNoise;uniform float uTime,uX;uniform vec4 uPool,uTe;uniform vec3 uTeK,uFl,uFlL,uSpecC,uFoamA,uFoamB;uniform float uReef,uShdK,uWDk,uW2S;uniform vec4 uShd,uScn,uScnH;uniform vec3 uCsA,uCsB,uCsL;uniform float uCsK;

#ifdef GX
#define t14A tLed
#else
uniform sampler2D t14A;
#endif
uniform vec4 uPwA;uniform vec3 uPwB,uPwC;
uniform float uSw;uniform vec4 uGr;uniform sampler2D tBed;uniform vec4 uBk;uniform vec3 uSn;uniform float t14On;uniform sampler2D tRip,tFoam,tFoamN,tCau,tVol,tBack,tCol;uniform sampler3D tN3;uniform samplerCube tEnv;uniform vec4 uGrid,uK;
#define TX .80
uniform float uL18;uniform sampler2D tL18;uniform float uRR,uDg,uSmA;uniform mat4 uSmM;uniform vec3 uQ6;uniform vec4 uQ4,uQ5;uniform vec3 uEs,uSkyE,uSA,uSS,uWC;uniform vec2 uRes,uLp;uniform float uBt;uniform float uDbg,uFlY,uPx;uniform vec4 uLsF,uLsG;uniform vec3 uLsT;uniform vec4 uGl,uGv;uniform vec3 uGt;
${SKY_GLSL}
float csSh(vec3 p){vec3 a=uCsA-p,b=uCsB-p;float ta=dot(a,uCsL),tb=dot(b,uCsL);vec3 a2=a-uCsL*ta,ab=(b-uCsL*tb)-a2;float h=clamp(-dot(a2,ab)/max(dot(ab,ab),1e-5),0.,1.);float d=length(a2+ab*h),tt=mix(ta,tb,h),w=mix(0.19,0.12,h)+0.035*max(tt,0.);return smoothstep(0.02,0.35,tt)*(1.-smoothstep(2.0,3.6,tt))*(1.-smoothstep(w*0.75,w*1.45,d))*(1.-0.30*h);}
const vec2 CELL=vec2(${f(d.CW)},${f(d.CH)}),ATL=vec2(${f(d.CW * d.COL)},${f(d.CH * d.ROW)});
vec4 volS(vec3 p);
float gU,gD,gX;vec2 gS;void volU(float x){float k=(x-${f(d.MC)})/${f(d.MA)},r=sqrt(k*k+1.);gX=x;gU=(${f(d.U00)}+log(abs(k)+r)*sign(k)/${f(d.MB)})*${f(d.SL)}-.5;gD=${f(d.SL)}/(${f(d.MB * d.MA)}*r);gS=(CELL-1.)/(uGrid.yw-uGrid.xz);}
vec4 volN(vec3 p,float th){float i=floor(clamp(gU+(p.x-gX)*gD,0.,${f(d.SL)}-1.001)+th),r=floor(i*${f(1 / d.COL)}+.001);vec2 g=clamp((p.zy-uGrid.xz)*gS,vec2(0.),CELL-1.)+.5;return textureLod(tVol,(g+vec2(i-r*${f(d.COL)},r)*CELL)/ATL,0.);} // uma leitura só: cada passo escolhe uma das duas fatias vizinhas
vec4 volS(vec3 p){float u=clamp(gU+(p.x-gX)*gD,0.,${f(d.SL)}-1.001),i=floor(u),r=floor(i*${f(1 / d.COL)}+.001),j=i+1.,r2=floor(j*${f(1 / d.COL)}+.001);vec2 g=clamp((p.zy-uGrid.xz)*gS,vec2(0.),CELL-1.)+.5;return mix(textureLod(tVol,(g+vec2(i-r*${f(d.COL)},r)*CELL)/ATL,0.),textureLod(tVol,(g+vec2(j-r2*${f(d.COL)},r2)*CELL)/ATL,0.),u-i);}
`+L18G+`
vec4 colS(float x){float u=gU+(x-gX)*gD;u=clamp(u,0.,${f(d.SL)}-1.001);float i=floor(u);return mix(texelFetch(tCol,ivec2(int(i),0),0),texelFetch(tCol,ivec2(int(i)+1,0),0),u-i);}
#ifdef GX
uniform mediump sampler3D tOc;uniform vec4 uOc;uniform sampler2D tScr,tLed;uniform vec4 uSbC[3],uScK;uniform vec3 uSbR[3],uSbU[3];uniform highp sampler2D tShm;uniform sampler2D tRrf;uniform mat4 uShM,uRrM,uBdM;uniform float uGxF,uGyF;
${window.__lk28===0?'':'#define T2F 1'}
#ifndef CURTAIN
#define WWF 1
#ifndef T2F
#define WWA 1
#endif
uniform sampler2D tWW;uniform vec4 uWwK,uBdF;
#endif
uniform sampler2D tRp;uniform vec4 uRpC;uniform vec4 uCvB; // cv1228: x = quanto da cavada, y = lado para onde a agua sai, z = metros andados, w = escala
uniform vec4 uGxK,uGxC,uGxN,uRBa[10];uniform vec3 uGxO,uRBb[10];
float gxD(vec2 p){return dot(textureLod(tShm,p,0.),vec4(5.9371814e-8,1.5199184e-5,3.8909912e-3,.99609375));}
// sombra do surfista com a forma dele: procura quem tapa o sol e abre a borda conforme a distância (nítida junto à prancha, macia longe)
float gxSh(vec3 wp,vec3 n){vec3 p=(uShM*vec4(wp-uGxO+n*.03,1.)).xyz;vec2 e=abs(p.xy-.5);if(max(e.x,e.y)>.49||p.z>=1.)return 1.;
 float z=p.z-.0007,an=6.2832*fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))),b=0.,c=0.;
 for(int i=0;i<9;i++){float f=float(i)+.5,a=f*2.39996+an;float d=gxD(p.xy+vec2(cos(a),sin(a))*sqrt(f/9.)*.075);if(d<z){b+=d;c+=1.;}}if(c<.5)return 1.;
 float pn=clamp((z-b/c)*29.*uGxK.y/3.6,.0045,.075),r=0.;for(int i=0;i<14;i++){float f=float(i)+.5,a=f*2.39996+an;r+=step(z,gxD(p.xy+vec2(cos(a),sin(a))*sqrt(f/14.)*pn));}
 return mix(1.,r/14.,smoothstep(.49,.40,max(e.x,e.y)));}
// cv1228: onde a cavada mexe na agua (q = ponto na regua da prancha, sd = metros para fora da borda que corta)
float cvEnv(vec3 q,float sd){if(abs(q.y)>1.1||q.x>.95||q.x<-3.4)return 0.;float u=smoothstep(.80,-.55,q.x),w=mix(.22,1.15,u)+.30*max(0.,-q.x-.8),bk=smoothstep(-3.3,-1.0,q.x);
 return smoothstep(w,w*.10,sd)*smoothstep(-.30-.25*max(0.,-q.x-.8),-.12,sd)*smoothstep(.92,.45,q.x)*bk*mix(.55,1.,u)*smoothstep(1.08,.30,abs(q.y));}
// contato: a água perto da prancha e do corpo vê menos céu
float gxAo(vec3 p,vec3 n){float o=1.;for(int i=0;i<10;i++){vec3 a=uRBa[i].xyz-p,b=uRBb[i]-uRBa[i].xyz;float r=uRBa[i].w;vec3 d=a+b*clamp(-dot(a,b)/max(dot(b,b),1e-5),0.,1.);float l=length(d);if(l>r*9.)continue;float q=r/max(l,r);o*=1.-clamp(dot(n,d)/max(l,1e-4)*.8+.2,0.,1.)*q*(.35+.65*q)*.62;}
 vec3 q=(uBdM*vec4(p,1.)).xyz;vec2 h=vec2(.98,.29);float k=length(q.xz/h),d=max(0.,k-1.)*length(q.xz)/max(k,1e-3);d=sqrt(d*d+q.y*q.y*.5);o*=1.-(.80*exp(-d*6.5)+.16*exp(-d*1.7))*(1.-.55*uCvB.x);return o;}
#endif
#ifdef WWA
// ww1226: altura da espuma (0 a 1): duas camadas que descem em velocidades diferentes, assim os montes fervem em vez de escorregar juntos
vec2 wwB(vec2 p){return vec2(p.y,-p.x)/1.62+vec2(uTime*.31,.37+uTime*.05);}
float wwH(vec2 p,float l){return textureLod(tWW,p/3.8,l).r*.64+textureLod(tWW,wwB(p),l+1.2).r*.36;}
#endif
#ifdef WWF
// cv1228: a espuma da cavada: sai da linha onde o casco corta a agua, abre para fora e para a rabeta e se desmancha em fios
vec3 cvFo(vec3 p){vec3 q=(uBdM*vec4(p,1.)).xyz*uCvB.w;float sd=q.z*uCvB.y;return vec3(uCvB.x*cvEnv(q,sd),q.x,sd);}
// bd1226: a agua que a prancha empurra: nasce onde o casco entra na agua e abre para a rabeta
vec3 bdFo(vec3 p){vec3 q=(uBdM*vec4(p,1.)).xyz*uBdF.w;if(abs(q.x)>1.75||abs(q.z)>.60||abs(q.y)>.34)return vec3(0.);
 float u=q.x/.83,a=abs(u),hw=u<-1.?.095:a<1.?.232*(u<0.?1.-.42*pow(a,2.6):pow(1.-pow(a,2.3),.82)):0.,dx=max(0.,a-1.)*.83,d=abs(q.z)-hw*(1.+(u<-1.?dx*.7:0.));if(u>1.)d=length(vec2(dx,q.z));
 float rk=.11*pow(max(0.,(u*.5-.05)/.45),2.3)-.024,wet=u<-1.?(uBdF.x-1.)*smoothstep(1.,1.10,-u):smoothstep(rk-.030,rk+.014,q.y)*(1.-smoothstep(rk+.030,rk+.075,q.y)*smoothstep(-.75,-.35,u)),s=smoothstep(.62,-.9,u),w=mix(.022,.13,s*s);
 return vec3(wet*smoothstep(w,w*.12,d)*(u<-1.?smoothstep(.80,.0,dx)*.66:smoothstep(-.09,-.02,d))*uBdF.y*mix(.60,1.,s),q.xz);}
#endif
#ifdef T2F
#define LKE .12
#define LKT(x) 1.
#define LKD true
#define LKN .80
#else
#define LKE .34
#define LKT(x) (x)
#define LKD (uDawn>.5)
#define LKN 0.
#endif
vec3 amb(vec3 n){return uSkyE*(.62+.38*n.y);} // céu claro em cima, água embaixo
vec3 waveCol(vec3 h){vec4 v=volS(h+vec3(0.,.05,.08));float tp=smoothstep(.0,.95,h.y/max(colS(h.x).z,1.));return uWC*(uSkyE*1.6*max(.45,v.z)+uEs*.34*exp(-v.y*.45))+(uSS/.05)*vec3(.55,1.,1.)*uEs*mix(.10,.36,tp);} // a parede refletida na água tem a cor da parede, não um buraco escuro

#ifdef GX
#define VOLH(q,i) volS(q)
#else
#define VOLH(q,i) volN(q,fract(float(i)*.618+.3))
#endif
float hitW(vec3 p,vec3 d,float t0,out vec3 h){float st=.20,mn=1.,sh=0.;p+=d*t0;h=p;for(int i=0;i<RSTEPS;i++){if(float(i)>=uLp.y)break;vec3 q=p+d*st;float sd=VOLH(q,i).x,c=sd/(st+t0)+smoothstep(.62,.92,sd/max(q.y+.12,.05));if(c<mn){mn=c;h=q;sh=sd;}if(sd<.01||st>18.)break;st=max(st+max(sd*.9,.18),st*HG+.30);}h+=d*min(sh,0.);return smoothstep(.22,-.02,mn);}
float rollH(vec3 q){return (textureLod(tN3,q*vec3(.26,.30,.3),0.).g-.40)*.80+(textureLod(tN3,q*vec3(.74,.80,.6)+.37,0.).g-.42)*.46+(textureLod(tN3,q*vec3(1.9,2.1,1.)+.11,0.).g-.42)*.24;}
vec3 cau(vec2 p){float t=uTime,a=texture2D(tBed,p*.23+t*vec2(.031,.023)).a,b=texture2D(tBed,p.yx*.29-t*vec2(.027,.034)).a;return vec3(.62+min(a,b)*1.7+a*b*1.3);}

#define BT 11.
#define BH 1.25
// t23: o chao fica parado no mundo: corre com a onda, como a superficie
vec2 bedU(vec3 p){return vec2(p.x+uX,-p.z-uTime*4.2)/BT;}
float bedM(vec2 u){float a=texture(tN3,vec3(u*.137,.55)).r*.62+texture(tN3,vec3(u*.41,.15)).g*.38;return smoothstep(uSn.x,uSn.y,a);} // bancos de areia entre as pedras
float bedH(vec2 u,float lod,float m){float h=textureLod(tBed,u,lod).r;return mix(min(h,.075),h,m)*BH;}
// anda pela agua ate' bater no relevo; devolve a distancia
float bedHit(vec3 p,vec3 d,float k1,float lod,out vec2 u,out float m){float top=uFlY+BH,k0=max(0.,(top-p.y)/d.y),s=(k1-k0)/float(BSTP);u=bedU(p+d*k1);m=bedM(u);float k=k0,pk=k0,pd=1.;
 for(int i=0;i<BSTP;i++){k=k0+s*(float(i)+1.);vec3 q=p+d*k;float e=q.y-uFlY-bedH(bedU(q),lod,m);if(e<0.){k=mix(pk,k,pd/max(pd-e,1e-4));break;}pk=k;pd=e;}
 u=bedU(p+d*k);return k;}
vec3 bedC(vec2 u,float lod,float m,vec3 L,out vec3 N){vec4 b=textureLod(tBed,u,lod);float e=exp2(lod)/float(textureSize(tBed,0).x),x=bedH(u+vec2(e,0.),lod,m)-bedH(u-vec2(e,0.),lod,m),y=bedH(u+vec2(0.,e),lod,m)-bedH(u-vec2(0.,e),lod,m);
 N=normalize(vec3(-x,2.*e*BT,y));float k=smoothstep(.055,.13,b.r)*m,i=b.g,rw=texture(tN3,vec3(u*.9,.2)).r*7.+u.y*BT*16.+u.x*BT*3.;N=normalize(N+vec3(.05,0.,.30)*cos(rw)*(1.-k)*(1.-uSn.z)*exp2(-max(0.,lod-3.)));float g=texture(tN3,vec3(u*1.9,.4)).r,g2=texture(tN3,vec3(u*6.3,.8)).g;
 vec3 ar=vec3(.70,.63,.45)*(.86+.22*g2),ro=i<.34?mix(vec3(.30,.25,.17),vec3(.44,.36,.22),i*3.):i<.62?mix(vec3(.26,.27,.23),vec3(.50,.47,.38),(i-.34)*3.6):i<.82?mix(vec3(.42,.32,.16),vec3(.60,.46,.22),(i-.62)*5.):mix(vec3(.40,.24,.24),vec3(.52,.34,.38),(i-.82)*5.5);
 ro*=.70+.60*g2;ro=mix(ro,vec3(.20,.24,.10),smoothstep(.46,.66,g)*.55*clamp(N.y,0.,1.)); // alga por cima
 ar=mix(ar,vec3(.46,.70,.76)*(.94+.10*g2),uSn.z);return mix(ar,ro,k)*mix(1.,mix(.10,1.,b.b),max(m,.35));}
// malha de luz do sol no fundo, nitida no raso
float cauS(vec2 p){float t=uTime;vec2 w=vec2(texture(tN3,vec3(p*.11,t*.05)).r,texture(tN3,vec3(p*.11+.4,t*.05)).g)*.55;float a=texture2D(tBed,p*.21+w*.30+t*vec2(.021,.016)).a,b=texture2D(tBed,p.yx*.27-w*.26-t*vec2(.019,.025)).a;return min(a,b)*2.2+a*b*1.6;}
vec3 floorC(vec3 p){vec2 pq=p.xz-vec2(uPool.x,0.);vec2 W=vec2(dot(pq,uPool.yz)+uPool.w,dot(pq,vec2(-uPool.z,uPool.y)));float n=texture(tN3,vec3(W*.05,.3)).r;
 if(uReef>.5){float r=texture(tN3,vec3((p.x+uX)*.045,p.z*.045,.6)).r*.6+texture(tN3,vec3((p.x+uX)*.15,p.z*.15,.2)).g*.4;return mix(uFlL,uFl,smoothstep(.32,.66,r))*.86;}
 vec3 c=uFl*mix(.72,.92,n);vec2 g=abs(fract(W/6.)-.5)*6.;c*=1.-.12*smoothstep(.035,0.,min(3.-g.x,3.-g.y));return c;}
#ifdef CMP
uniform sampler2D tWt;uniform vec2 uWs,uWm,uWr,uWt;
vec4 wS(vec2 p){return texture2D(tWt,min(p*uWs,uWm));}
// a água calculada com menos pontos volta ao tamanho da tela: bicúbica + nitidez presa ao que os vizinhos mostram; na borda da onda só contam os pontos que têm água
vec3 wUp(vec2 p){vec2 S=uWt,c=p*S,b=floor(c-.5)+.5,f=c-b,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2,t0=(b-1.)/S,t3=(b+2.)/S,t=(b+w2/w12)/S;
 vec4 m=wS(t),n=wS(vec2(t.x,t0.y)),s=wS(vec2(t.x,t3.y)),e=wS(vec2(t0.x,t.y)),w=wS(vec2(t3.x,t.y));
 if(min(m.a,min(min(n.a,s.a),min(e.a,w.a)))>.995){float kn=w12.x*w0.y,ks=w12.x*w3.y,ke=w0.x*w12.y,kw=w3.x*w12.y,km=w12.x*w12.y;vec3 r=(m*km+n*kn+s*ks+e*ke+w*kw).rgb/(km+kn+ks+ke+kw),lo=min(m,min(min(n,s),min(e,w))).rgb,hi=max(m,max(max(n,s),max(e,w))).rgb,av=(n+s+e+w).rgb*.25;return clamp(r+(r-av)*.30,lo,hi);}
 vec4 q=wS(p);for(int i=1;i<4;i++){if(q.a>.02)break;vec2 d=1.2*float(i)/S;q=wS(p+vec2(d.x,0.))+wS(p-vec2(d.x,0.))+wS(p+vec2(0.,d.y))+wS(p-vec2(0.,d.y))+wS(p+d)+wS(p-d);}
 return q.rgb/max(q.a,.02);}
#endif
#ifdef GX
float scB(float x,float h,float r){return clamp((min(x+r,h)-max(x-r,-h))/(2.*r),0.,1.);}
vec4 scrR(vec3 P,vec3 R,float sv,float sh){vec4 o=vec4(0.);
 for(int i=0;i<3;i++){if(uSbC[i].w<=0.)continue;vec3 a=uSbR[i],b=uSbU[i];float hw=length(a),hh=length(b);a/=hw;b/=hh;vec3 n=cross(a,b),d=uSbC[i].xyz-P;float dn=dot(R,n);if(abs(dn)<.02)continue;float t=dot(d,n)/dn;if(t<2.||t>400.)continue;
  vec3 h=R*t-d;vec2 q=vec2(dot(h,a),dot(h,b));float rv=max(t*sv,.05),rh=max(t*sh,.05),c=scB(q.x,hw,rh)*scB(q.y,hh,rv);if(c<.004)continue;
  vec2 u=.5+.5*clamp(q/vec2(hw,hh),-1.,1.);bool ld=i==0;vec2 g=ld?vec2(64.,36.):vec2(640.,200.);float lh=log2(max(rh/hw*g.x*.6,1.)),lv=log2(max(rv/hh*g.y*.6,1.));vec3 e=vec3(0.);
  float st=clamp(rv/hh,0.,1.)*.26;float lo=max(lh,min(lv,lh+2.));for(int k=0;k<2;k++){vec2 w=vec2(u.x,mix(clamp(u.y+(float(k)*2.-1.)*st,.03,.97),.5,clamp(rv/hh-1.,0.,1.)*.5));e+=ld?textureLod(tLed,w,lo).rgb:textureLod(tScr,w,lo).rgb;}o+=vec4(e*.5*c*uSbC[i].w,c);}
 return o;}
// luzes pequenas da cidade: colunas de brilho, estreitas de lado e compridas para baixo
vec3 ctyR(vec3 R,float sv){float l=max(length(R.xz),1e-3);vec2 d=R.xz/l;float el=max(R.y,0.)/l,k=1./max(sv*1.25,.03);if((el-.19)*k>2.2)return vec3(0.);vec3 s=vec3(0.),b=textureLod(tEnv,vec3(d.x,.04,d.y),4.2).rgb*1.35+.02,b1=textureLod(tEnv,vec3(d.x,.185,d.y),4.2).rgb*1.45+.03;
 for(int i=0;i<4;i++){float y=.016+.054*float(i),e=(y-el)*k;s+=max(textureLod(tEnv,vec3(d.x,y,d.y),1.).rgb-mix(b,b1,float(i)/3.),0.)*exp(-e*e);}return s*.054*k*1.9;}
#endif
void main(){
 if(!gl_FrontFacing&&vP.y>0.4&&cameraPosition.y>0.)discard;
#ifdef CURTAIN
if(uL18>.5){volU(vP.x);vec4 c8=colS(vP.x);float L8=c8.w/.6;if(L8>.12){float W8=clamp(uW2S/1.3,.85,2.2),K8=smoothstep(.12,.9,L8),u8=(vI.x-c8.x)/max(c8.w,1e-3),d8=(1.-u8)*L8;if(d8<l18C(vP.x+uX,uTime,W8,min(.50*W8,min(1.45*W8,.85*L8)*.42)*K8))discard;}}
float tnR=0.;if(uTeK.x+uTeK.y>0.001){vec2 tq=(vP.xy-uTe.xy)/uTe.zw;float t1=texture2D(uNoise,vec2(vP.x*0.62,vP.y*0.20+uTime*0.35)+uTeK.z).b,t2=texture2D(uNoise,vec2(vP.x*2.1,vP.y*0.75+uTime*0.8)-uTeK.z).a,tr=length(tq)+(t1-0.5)*0.9+(t2-0.5)*0.28;if(tr<uTeK.x)discard;tnR=uTeK.y*(1.-smoothstep(uTeK.x+0.10,uTeK.x+1.0,tr))*(0.60+0.40*smoothstep(0.30,0.60,t2));}
#endif
#ifdef CMP
 gl_FragColor=vec4(wUp(gl_FragCoord.xy/uWr),1.);
#elif defined(PRE)
 gl_FragColor=vec4(0.);
#elif defined(FLAT)
 gl_FragColor=vec4(uWC,1.);
#else
 volU(vP.x);float t=uTime;vec3 N0=vN;if(dot(N0,N0)<1e-6)N0=vec3(0.,1.,0.);N0=normalize(N0);vec3 Vv=cameraPosition-vP;float dist=length(Vv);vec3 V=Vv/dist;if(dot(N0,V)<0.)N0=-N0;
 float arc=vI.x,foamA=clamp(vI.y,0.,1.),sss=vI.z,occ=max(vI.w,0.),up=N0.y,steep=smoothstep(.15,.8,1.-abs(up)),W=max(.8,uW2S);
 vec3 Ts=vec3(1.,0.,0.)-N0*N0.x;Ts=dot(Ts,Ts)<1e-4?vec3(0.,0.,1.):normalize(Ts);vec3 Tm=cross(N0,Ts); // na ponta do lip a superfície olha ao longo da onda
 // ---- relevo preso à água, que corre para a onda e sobe a parede
 vec2 m=vec2(vP.x+uX,arc-t*4.2);float calm=mix(1.,.58,smoothstep(.3,1.2,vP.y));
 vec4 r1=texture2D(tRip,m/9.1+t*vec2(.020,.031)),r2=texture2D(tRip,mat2(.8,.6,-.6,.8)*m/3.3-t*vec2(.050,.034)),r3=texture2D(tRip,mat2(.28,-.96,.96,.28)*m/1.13+t*vec2(.11,.07));
 vec2 slF=vec2(0.);vec2 sl=r1.xy*.34+mat2(.8,-.6,.6,.8)*r2.xy*.29+mat2(.28,.96,-.96,.28)*r3.xy*.15;float var=max(0.,r1.w-dot(r1.xy,r1.xy))*.07+max(0.,r2.w-dot(r2.xy,r2.xy))*.05+max(0.,r3.w-dot(r3.xy,r3.xy))*.024;{float ng=(1.-smoothstep(9.,24.,dist))*(.30+1.1*smoothstep(.42,.62,r1.z*.6+r2.z*.4));if(ng>.01){vec4 r4=texture2D(tRip,mat2(.92,.39,-.39,.92)*m/.43-t*vec2(.17,.13)),r5=texture2D(tRip,mat2(.17,.98,-.98,.17)*m/.19+t*vec2(.21,.16));float n5=1.-smoothstep(4.,11.,dist);slF=(mat2(.92,-.39,.39,.92)*r4.xy*.15+mat2(.17,-.98,.98,.17)*r5.xy*.09*n5)*ng;sl+=slF;var+=(max(0.,r4.w-dot(r4.xy,r4.xy))*.022+max(0.,r5.w-dot(r5.xy,r5.xy))*.008*n5)*ng*ng;}}
 float ocW=0.,ocA=0.;
#ifdef GX
 if(uOc.x>.003){float of=smoothstep(.935,.992,up)*smoothstep(1.1,.35,abs(vP.y));if(of>.01){vec3 p1=vec3(m/26.,t*.125),p2=vec3(mat2(.848,.53,-.53,.848)*m/67.+.31,t*.0779+.4);vec4 o1=texture(tOc,p1),o2=texture(tOc,p2);   /* oc1225: the wind on the open sea */
  float am=of*uOc.x*mix(.62,1.18,smoothstep(-.9,1.1,(o2.x-.5)*5.+(texture2D(tRip,m/140.).z-.5)*3.));vec2 a1=(o1.xy-.5)*7.5,a2=mat2(.848,-.53,.53,.848)*((o2.xy-.5)*7.5);
  sl=sl*mix(1.,.82,of)+(a1*.125+a2*.100)*am;var+=(max(0.,o1.w*12.1-dot(a1,a1))*.0156+max(0.,o2.w*12.1-dot(a2,a2))*.010)*am*am;ocW=of*max(o1.z,o2.z*.75);ocA=of*min(uOc.x,1.);}}
#endif
 vec4 cs=colS(vP.x);float dT=arc-cs.x,pit=smoothstep(1.35,2.5,cs.y),lipz=exp(-pow(abs(dT)/(1.15*W),1.35))*pit; // perto da ponta do lip, quando ele começa a virar
#ifdef CURTAIN
 float l18=uL18*smoothstep(.02,.25,cs.w);foamA=mix(foamA,min(foamA,.07),l18);
#endif
 float lr=smoothstep(${d.RT}-5.,${d.RT},vRw)*(1.-smoothstep(${d.RB},${d.RB}+4.,vRw));lipz=max(lipz,.62*lr*smoothstep(2.5,3.3,cs.y)); // lr: linhas da malha que formam a lâmina do lip (a mesma conta nos dois lados da emenda)
 float face=smoothstep(.95,.55,up);
 float f1=texture2D(tRip,vec2(m.x/1.9,m.y/16.)+.3).x,f2=texture2D(tRip,vec2(m.x/.71,m.y/9.)-t*vec2(0.,.02)).x;sl.x+=(f1*.30+f2*.16)*max(face*.9,lipz);
#ifdef GX
 if(uRpC.z>0.){vec2 rq=abs(m-uRpC.xy);float re=max(rq.x,rq.y)/uRpC.w;if(re<.45){vec2 rs=textureLod(tRp,m/uRpC.w,0.).ba;rs/=1.+1.5*length(rs);
#ifdef T2F
 {vec3 bq=(uBdM*vec4(vP,1.)).xyz;float bk=length(bq.xz/vec2(.98,.29)),bd=max(0.,bk-1.)*length(bq.xz)/max(bk,1e-3);rs*=mix(.80*smoothstep(.55,2.4,bd)+.06,.62*smoothstep(.10,1.3,bd)+.10,uCvB.x);}
#endif
 sl+=rs*(1.-smoothstep(.26,.45,re))*(1.-smoothstep(12.,30.,dist))*1.7/calm;}}
#endif
#ifdef GX
 float cvH=0.;if(uCvB.x>.01){vec3 q=(uBdM*vec4(vP,1.)).xyz*uCvB.w;float sd=q.z*uCvB.y,env=uCvB.x*cvEnv(q,sd);
  if(env>.004){vec2 a=vec2(q.x*.62+uCvB.z*.62,sd*.95-t*.55),b=vec2(q.x*1.55+uCvB.z*1.55+.37,sd*2.1-t*1.25);vec4 n1=texture2D(tRip,a),n2=texture2D(tRip,b);
   sl+=(n1.xy*.62+n2.xy*.34)*env;cvH=((n1.z-.5)*.7+(n2.z-.5)*.5)*env;}} // cv1228
#endif
 float a14=.35,hK=clamp(vP.y/max(cs.z,.5),0.,1.),w14=0.,d14=0.,g14=.35,k14=t14On*(1.-smoothstep(26.,70.,dist));
 if(k14>.01){w14=max(face,smoothstep(.015,.39,hK));vec2 wq=vec2(r2.z-.5,r1.z-.5)*vec2(.035,.045);
  vec2 ua=vec2((m.x+.22*m.y)*.079,.062+.851*hK+.04*sin(.95*m.x+.47*t))+wq,ub=vec2(.093*m.x+.021*m.y,.114*m.y-.138*t)+wq.yx;
  g14=texture2D(t14A,ua,.7).r;a14=g14;float a2=texture2D(t14A,ub,1.1).g,a3=texture2D(t14A,vec2(m.x*.216-.038*m.y,.218*m.y-.385*t)+wq+.54,1.5).g;
  d14=clamp((a2-.345)*1.10+(a3-.36)*.55+(g14-.35)*.38,-.40,.45);
  sl=mix(sl,sl*mix(.96,.66*TX,w14)+vec2((a2-.35)*.30+(g14-.38)*.15,(a3-.34)*.16)*mix(1.,TX,w14),k14);}
 vec3 N=normalize(N0-(Ts*sl.x+Tm*sl.y)*calm);if(dot(N,V)<.02)N=normalize(N+V*(.03-dot(N,V)));
 // w46 (02/01/2027, o usuário: "em algumas partes está muito granulado na parede, uns super farelinhos"): o recife e o céu apareciam através das ondulações de poucos centímetros, picados em pontinhos.
 // No pé da onda e de longe o fundo é visto só pelas ondulações grandes, e cada pixel lê do fundo e do céu o pedaço inteiro que ele cobre
 float pe46=0.,w46=0.,w46r=0.,w46b=0.;
#ifdef BED
 if(uSw>.5){pe46=smoothstep(.994,.955,up)*smoothstep(.02,.16,abs(vP.y))*uGr.y;w46=max(pe46,smoothstep(3.5,8.,dist))*uGr.x;slF+=mat2(.28,.96,-.96,.28)*r3.xy*.15*(.35+.65*pe46);slF=mix(slF,sl*.88,pe46);}
#endif
 // ---- luz que chega na superfície
 vec4 lv=volS(vP+N0*.10);vec3 vis=exp(-lv.y*vec3(1.9,.85,.75));float skyO=lv.z;
 if(uCsK>.001){vec3 cq=vP-(uCsA+uCsB)*.5;if(dot(cq,cq)<49.)vis*=1.-.75*csSh(vP)*uCsK*smoothstep(0.,.25,dot(N0,uCsL));}
 vec3 L=uSun,Es=uEs;float gS=1.,gO=1.;
#ifdef GX
 if(uGxC.w>0.){vec3 gd=vP-uGxC.xyz;if(dot(gd,gd)<uGxC.w)gO=mix(1.,gxAo(vP,N0),uGxK.z*smoothstep(uGxC.w,uGxC.w*.35,dot(gd,gd)));float sf=uGxK.x*smoothstep(.0,.22,dot(N0,L));if(sf>.01)gS=mix(1.,gxSh(vP,N0),sf);vis*=gS;}
#endif
#ifndef CURTAIN
 {float bk=smoothstep(${d.RB}+3.,${d.RB}+9.,vRw)*smoothstep(.70,.94,up);if(bk>.01&&foamA>.005){float ag=smoothstep(3.,40.,dT),n=texture2D(tFoam,m/23.+.21).r*.40+texture2D(tFoam,m.yx/7.3+.47).r*.34+texture2D(tFoam,m/2.9+.13).r*.26;   /* gr1225 */
   n-=textureLod(tFoam,vec2(.5),12.).r;float ed=smoothstep(.10,.62,foamA);foamA=mix(foamA,foamA*mix(1.,.50,ag)*smoothstep(-.13,.09,n+.16*ed-mix(.02,.12,ag)),bk);}}
#endif
 #ifndef CURTAIN
 float foam0=foamA;
 {vec2 d1=dFdx(m),d2=dFdy(m);float e=0.*uDg*smoothstep(.12,.52,foamA)*(1.-smoothstep(.66,.88,foamA))*smoothstep(.05,.45,vP.y)*(1.-smoothstep(${d.RT}-7.,${d.RT}-2.,vRw));
  if(e>.004){vec2 q=m;q.x+=.10*sin(q.y*.8+t*.6+q.x*.35)+.035*sin(q.y*2.1-t*1.1); // o fio balanca de leve, como solto no vento (sem redemoinho: marmore foi rejeitado)
   mat2 k1=mat2(1./1.15,.04,.10,1./6.4),k2=mat2(1./.36,.06,-.12,1./2.6);
   float mu=textureLod(tFoam,vec2(.5),12.).r,a=textureGrad(tFoam,k1*q,k1*d1,k1*d2).r-mu,b=textureGrad(tFoam,k2*q+.37,k2*d1,k2*d2).r-mu,c=textureGrad(tFoam,q/1.7+.6,d1/1.7,d2/1.7).r-mu,n=a*.80+b*.62+c*.50+(texture2D(tFoam,m/.55+.17).r-mu)*.30;
   n=n>0.?n:n*(1.-.75*smoothstep(.42,.62,foamA));foamA=clamp(foamA+e*(n-.05),0.,1.);}}
#endif
 // ---- espuma: onde há espuma e quanta é o jogo que diz (foamA); aqui ela ganha renda, bolhas e corpo
 float cov=0.,thick=0.,aerT=0.;vec2 mf=m+vec2(r2.z,r1.z)*.10;
 vec4 F1,F2,F3;
#if defined(GX)&&!defined(T2F)
 {float kf=smoothstep(.015,.10,foamA)*(1.-smoothstep(26.,48.,dist))*uGxF;vec2 gx=dFdx(mf),gy=dFdy(mf);{float kr=smoothstep(.03,.16,foamA)*(1.-smoothstep(11.,24.,dist))*uGyF;if(kr>.01){vec2 vt=vec2(dot(V,Ts),dot(V,Tm))/max(dot(V,N0),.30);vt*=min(1.,2.1/max(length(vt),1e-3));vec2 o=vec2(0.);for(int i=0;i<3;i++){float hh=textureGrad(tFoam,(mf+o)/3.7,gx/3.7,gy/3.7).r*.6+textureGrad(tFoam,(mf+o).yx/1.6+.31,gx.yx/1.6,gy.yx/1.6).r*.4;o=vt*(hh-.45)*.15*kr;}mf+=o;}}if(kf>.01){vec4 fm=textureLod(tN3,vec3(m*.052,t*.010),0.);vec2 fv=(vec2(textureLod(tN3,vec3(m*.052+vec2(0.,.045),t*.010),0.).r-fm.r,fm.r-textureLod(tN3,vec3(m*.052+vec2(.045,0.),t*.010),0.).r)*6.5+vec2(.10,.05))*kf;
  float p0=fract(t*.30+fm.g*1.7),p1=fract(p0+.5),wf=abs(1.-2.*p0),nk=1./sqrt(wf*wf+(1.-wf)*(1.-wf));vec2 a=mf+fv*(p0-.5)*1.5,b=mf+fv*(p1-.5)*1.5+vec2(1.37,.71)*kf;vec4 mu=textureLod(tFoam,vec2(.5),12.);
  F1=clamp((mix(textureGrad(tFoam,a/3.7,gx/3.7,gy/3.7),textureGrad(tFoam,b/3.7,gx/3.7,gy/3.7),wf)-mu)*nk+mu,0.,1.);F2=clamp((mix(textureGrad(tFoam,a.yx/1.6+.31,gx.yx/1.6,gy.yx/1.6),textureGrad(tFoam,b.yx/1.6+.31,gx.yx/1.6,gy.yx/1.6),wf)-mu)*nk+mu,0.,1.);mf=wf<.5?a:b;gx=gx;}
  else{F1=textureGrad(tFoam,mf/3.7,gx/3.7,gy/3.7);F2=textureGrad(tFoam,mf.yx/1.6+.31,gx.yx/1.6,gy.yx/1.6);}F3=textureGrad(tFoam,mf/.61+.17,gx/.61,gy/.61);}
#else
 F1=texture2D(tFoam,mf/3.7);F2=texture2D(tFoam,mf.yx/1.6+.31);F3=texture2D(tFoam,mf/.61+.17);
#endif
 float old=smoothstep(.62,.93,texture2D(tFoam,mf/31.).a*.72+F1.a*.36)*.50*uK.x,lace=max(F1.g*1.05,F2.g*.72*F1.a+F3.g*.22*F1.g);{float nr=1.-smoothstep(4.,15.,dist),tb=smoothstep(1.6,2.6,cs.y)*smoothstep(.25,.9,vP.y);old*=1.-.62*tb;lace*=mix(1.,.40+.95*F3.r,nr);old*=mix(1.,.66,nr);float br=smoothstep(.40,.72,F2.r*.62+F3.r*.38);lace=mix(lace,max(F2.g*.86*F1.a,F3.g*.60*F2.r)+.08*F3.b,.85);old*=mix(1.,br*.9,face);}if(LKD){lace=max(F2.g*.92*F1.a,F3.g*.62*F2.r)+.10*F3.b;old*=.62;}cov=old*smoothstep(.34,.70,lace)*(1.-.8*lipz);
 float laceA=foamA*(1.-.85*lipz);
 {float nl=1.-lr*smoothstep(1.35,2.2,cs.y);laceA*=nl;cov*=nl;}
 // a renda entra aos poucos (antes tinha um contorno recortado)
 if(laceA>.02){float th=mix(1.02,.30,smoothstep(.02,.55,laceA)),q=F1.r*.60+F1.g*.24+F2.r*.42+F2.g*.18+F3.b*.22+F3.r*.12-.10;if(LKD)q=mix(F1.r*.40+F2.r*.46+F2.g*.12+F3.r*.32+F3.b*.26-.12,q,smoothstep(.25,.6,laceA));cov=max(cov,smoothstep(th,th+.42,q*1.16)*mix(.72,1.,smoothstep(.2,.6,laceA))*smoothstep(.02,LKE,laceA));aerT=smoothstep(.05,.45,foamA)*(1.-occ);}
 float shL=lr*smoothstep(1.35,2.2,cs.y);
#ifdef CURTAIN
 shL=1.;
#endif
 // só na água plana, onde o lipe bate: a borda da espuma é quebrada por um ruído (sem ele aparecia a linha reta da malha)
 float fE=(1.-lr)*smoothstep(1.1,.35,vP.y)*smoothstep(.02,.2,foamA);if(fE>.01)fE*=(texture2D(tFoam,m/2.3).r*.5+texture2D(tFoam,m.yx/.83+.3).r*.5-.62)*1.9;
 float roll=smoothstep(.34,.80,foamA+(LKD?(F1.r*.50+F2.r*.32+F3.r*.18-.46)*1.05*smoothstep(.24,.46,foamA)*(1.-smoothstep(.80,1.,foamA)):0.)+fE)*(1.-shL);vec2 rm=vec2(m.x,arc*.9+t*1.5);vec3 rq=vec3(m.x*.9,arc*.95+t*1.5,vP.z*.12+t*.42);
#ifdef WWA
 float wwO=0.,wwHt=0.,wwL=0.,wwM=0.;vec2 wwP=vec2(0.),wgx=vec2(0.),wgy=vec2(0.);
 if(uWwK.x>.5){vec2 p0=vec2(m.x,arc+t*1.35);wgx=dFdx(p0);wgy=dFdy(p0);float rk=smoothstep(.10,.62,foamA+fE*.7)*(1.-shL);
  if(rk>.004){float px=sqrt(max(dot(wgx,wgx),dot(wgy,wgy))*.5+min(dot(wgx,wgx),dot(wgy,wgy))*.5);wwL=max(0.,log2(px/3.8*1024.)-.6);
   vec4 wn=textureLod(tN3,vec3(m.x*.11,arc*.10,t*.16),0.);p0+=(wn.rg-.42)*vec2(.62,.50);float W2=clamp(uW2S/1.3,.8,2.4),dp=uWwK.y*W2*rk; // o relevo cresce com a onda
   vec2 vt=vec2(dot(V,Ts),dot(V,Tm))/max(dot(V,N0),.22);vt*=min(1.,1.7/max(length(vt),1e-3));vt*=dp;
   float hl=1.,ha=1.,h0=0.,h1=0.;vec2 q=p0;const float NS=7.;for(float i=0.;i<NS;i++){ha=hl;hl=1.-(i+1.)/NS;q=p0+vt*hl;h0=h1;h1=wwH(q/W2,wwL);if(h1>=hl)break;}
   float d1=h1-hl,d0=ha-h0,f=clamp(d1/max(d1+d0,1e-3),0.,1.);float hh=mix(hl,ha,f);q=p0+vt*hh;wwP=q/W2;wgx/=W2;wgy/=W2;
   wwHt=wwH(wwP,wwL);vec4 b=texture2D(tFoam,m/.93+.13),b2=texture2D(tFoam,m.yx/.37+.61);
   float th=mix(1.02,-.18,rk),nn=wwHt*.80+(b.r*.55+b2.r*.45)*.34*(1.-rk*.6)-.04;wwO=smoothstep(th,th+mix(.10,.24,rk),nn);wwM=rk;}}
 if(uWwK.x>.5){cov=max(cov*(1.-wwM),wwO);thick=max(thick,wwO*smoothstep(.0,.35,wwM));roll=0.;}
#endif
 if(roll>.01){vec4 a=texture2D(tFoam,rm/2.7),b=texture2D(tFoam,rm.yx/1.05+.4);float co=smoothstep(1.-roll*1.30,1.-roll*1.30+.30,a.r*.42+b.r*.30+a.g*.42+b.g*.2+.04);cov=max(cov,co);thick=max(thick,roll);F1=mix(F1,a,roll);F2=mix(F2,b,roll);}
#ifdef WWF
 if(uCvB.x>.01){vec3 cf=cvFo(vP);if(cf.x>.01){float x=cf.y+uCvB.z,y=cf.z-t*.30;vec4 ca=texture2D(tFoam,vec2(x*.30+y*.22,y*.95)),cb=texture2D(tFoam,vec2(y*1.9+.3,x*.85)),cc=texture2D(tFoam,vec2(x*1.9+.6*y,y*4.6+.7));
  float cn=ca.r*.38+cb.r*.32+cb.g*.14+cc.r*.30+cvH*.5,ct=mix(1.02,.40,sqrt(cf.x)),ce=smoothstep(ct-.05,ct+.34,cn)*smoothstep(0.,.22,cf.x);cov=max(cov,ce*mix(.55,.90,cf.x));thick=max(thick,ce*(.38+.30*cf.x));}} // rendas com furos, correndo para tras
 if(uBdF.x>.5){vec3 bf=bdFo(vP);if(bf.x>.01){float bs=t*(1.+5.*uBdF.y);vec4 ba=texture2D(tFoam,vec2(bf.y*.42+bs*.42,bf.z*1.45)),bb=texture2D(tFoam,vec2(bf.z*3.1+.3,bf.y*1.15+bs*1.15)),bq=texture2D(tFoam,vec2(bf.y*2.3+bs*2.3,bf.z*6.1+.7)); // a espuma corre para a rabeta, esticada: renda com furos, nunca um bloco de tinta
  float bn=ba.r*.36+bb.r*.34+bb.g*.14+bq.r*.30+F3.r*.08,bt=mix(1.02,.56,bf.x),bc=smoothstep(bt-.12,bt+.30,bn)*smoothstep(0.,.20,bf.x);cov=max(cov,bc*mix(.72,.92,bf.x));thick=max(thick,bc*bf.x*.30);}}
#endif
#ifdef CURTAIN
 {float fr=smoothstep(.30,1.,foamA);vec4 g=texture2D(tFoam,vec2(m.x/1.3,dT*.8+m.x*.05)),g2=texture2D(tFoam,vec2(m.x/.62,dT*.33)+.4),g3=texture2D(tFoam,vec2(m.x/.27,dT*.9+t*.6)+.7);
  float nq=g.r*.36+g2.r*.34+g3.r*.24+g.g*.10,bot=smoothstep(.80,1.,foamA); // renda em filetes que engrossa só na beirada
  cov=max(cov,smoothstep(.0,.30,nq-mix(.90,mix(.36,.47,smoothstep(12.,4.,dist)),bot*uGv.w*smoothstep(.15,2.4,abs(dT)/W)))*mix(.62,.94,bot)); // a renda nasce aos poucos abaixo da ponta do lip, sem linha marcada
  if(tnR>0.){cov=max(cov,.97*tnR);thick=max(thick,tnR);}}
#endif
 if(vDvF.x+vDvF.y>.001){cov=max(cov*(1.-.9*vDvF.x),.92*vDvF.y);thick=max(thick,vDvF.y);}
 if(LKD){float br=smoothstep(.34,.62,F2.r*.55+F3.r*.30+r1.z*.35);cov*=mix(mix(.12,.80,br),1.,smoothstep(.30,.62,max(foamA,max(roll,thick))));}\n#ifdef GX\n if(ocW*uOc.y>.01){float wk=ocW*uOc.y,nr=1.-smoothstep(12.,45.,dist),bd=F2.r*.40+F3.r*.38+F1.r*.22,vn=F3.g*.55+F2.g*.45*F3.r,q=mix(bd,max(bd*.72,vn),.42*nr)+(r3.z-.5)*.16,hi=mix(.86,.34,smoothstep(.0,.80,wk)),a=smoothstep(hi,hi+.42,q);cov=max(cov,a*mix(.30,.76,smoothstep(.1,.7,wk))*smoothstep(.02,.30,wk));}   /* oc1225: the crests that fold leave thin threads of foam */\n#endif\n\n#ifndef CURTAIN\n {float rw=uRR*smoothstep(.10,.60,vP.y)*(1.-smoothstep(.80,1.,foam0));if(rw>.004){ // rr1228
  float f1=foam0; // uma fita estreita de espuma no meio da parede (emenda de secao) nao aparece
  float n1=textureLod(tFoam,m/9.+vec2(.13,-t*.020),4.).r,n2=textureLod(tFoam,m.yx/4.3+vec2(t*.03,.41),3.5).r,mu=textureLod(tFoam,vec2(.5),12.).r;
  float v=clamp(f1+((n1-mu)*.95+(n2-mu)*.55)*smoothstep(.02,.35,f1)*(1.-smoothstep(.75,1.,f1)),0.,1.),vk=smoothstep(.10,.92,v);
  cov=mix(cov,vk*vk*(1.35-.35*vk),rw);thick=mix(thick,vk*.9,rw);aerT=max(aerT,rw*smoothstep(.0,.55,v));}}\n#endif\n cov=clamp(cov,0.,1.);
 // ---- reflexo do céu e do cenário, com a própria onda dentro dele
 float NV_=max(dot(N,V),.001),rough2=clamp(.0011+var*1.6+dist*3e-6,.0011,.09);vec3 R=reflect(-V,N);float F0=.02,fre=F0+(1.-F0)*pow(1.-NV_,5.)/(1.+rough2*18.);
 vec3 Rc=R;Rc.y=sqrt(Rc.y*Rc.y+.0036)+.02;float nit=uSw*(1.-steep)*(1.-pe46); // espelho nítido só na água deitada
#ifdef BED
 if(uSw>.5){vec3 dx=dFdx(Rc),dy=dFdy(Rc);w46r=log2(max(sqrt(max(dot(dx,dx),dot(dy,dy)))*float(textureSize(tEnv,0).x)*.64,1e-3))*uGr.z;}
#endif
 vec3 rl=min(textureLod(tEnv,vec3(Rc.x,Rc.yz),clamp(max(log2(1.+rough2*260.)+mix(2.2,.7*uBk.w,nit),w46r),mix(2.6,1.1,nit),7.)).rgb,vec3(4.));
 if(uDawn>.5){float lw=1.-smoothstep(.05,.34,Rc.y);if(lw>.01){float mx=log2(float(textureSize(tEnv,0).x));vec2 sd=normalize(vec2(-Rc.z,Rc.x)+1e-5)*.20;vec3 up=vec3(0.,.05,0.);
  vec3 a=textureLod(tEnv,Rc+up,mx-3.6).rgb+textureLod(tEnv,Rc+up+vec3(sd.x,0.,sd.y),mx-3.6).rgb+textureLod(tEnv,Rc+up-vec3(sd.x,0.,sd.y),mx-3.6).rgb;rl=mix(rl,min(a/3.,vec3(4.)),lw*.85);}}
 rl*=mix(.70,.76,uSw*(1.-steep));
#ifdef GX
 vec4 scQ=vec4(0.);vec3 ctQ=vec3(0.);float scF=smoothstep(.026,.042,fre)*(1.-cov);if(uScK.w>0.&&scF>.01){float sg=min(sqrt(max(var,0.)*.12+.00006),.055),sv=.010+1.25*sg,sh=.004+1.2*sg*clamp(NV_,.08,.5);
  if(uScK.x>0.)scQ=scrR(vP,R,sv,sh);
  if(uScK.y>0.&&R.y<.6)ctQ=min(ctyR(R,sv),vec3(1.6))*uScK.y;}
#endif
if(uDawn>.5){float ly=dot(rl,vec3(.3,.59,.11));rl=mix(vec3(ly)*vec3(.97,1.,1.02),rl,.62);}float occR=0.;
 {vec3 h;float t0=max(0.,vP.z-uGrid.y+.6)/max(-R.z,.02),fz=(1.-smoothstep(25.,70.,t0))*smoothstep(.022,.060,fre);if(fz>.01){occR=hitW(vP+N0*.10,R,t0,h)*fz;if(occR>0.||R.y<-.06){vec3 wc=waveCol(occR>0.?h:vP);rl=mix(rl,wc*(1.+ocA*(r2.z+r3.z-1.)*.9),max(occR*.94,smoothstep(.06,.4,-R.y)*.8)*(1.-.42*ocA));}}}
 float gR=0.;
#ifdef GX
 {float oc=(uScK.w>1.5?1.:1.-occR)*mix(.22,1.,smoothstep(.55,.93,N0.y))*smoothstep(.026,.042,fre);if(scQ.a>.004){vec3 sq=scQ.rgb/scQ.a;sq=max(mix(vec3(dot(sq,vec3(.3,.59,.11))),sq,1.9),0.);rl=mix(rl,sq,min(scQ.a*1.3*uScK.z,1.)*oc);}rl+=ctQ*oc;}
 rl*=mix(.45,1.,gO);
 float gP=uGxC.w>0.?(1.-smoothstep(.10,.42,abs(dot(vP,uGxN.xyz)-uGxN.w)))*smoothstep(.55,.85,dot(N0,uGxN.xyz))*(1.-smoothstep(uGxC.w*.22,uGxC.w*.75,dot(vP-uGxC.xyz,vP-uGxC.xyz))):0.;
 if(uGxK.w*gP>.004){vec4 q=uRrM*vec4(vP-(Ts*sl.x*1.2+Tm*sl.y*1.5)*calm*.60,1.);if(q.w>0.){vec2 u=q.xy/q.w,e=abs(u-.5);if(max(e.x,e.y)<.5){float gh=1.-NV_,gl=1.0+1.5*smoothstep(.15,1.1,length(vP-uGxC.xyz));vec4 r=textureLod(tRrf,u,gl);r.rgb=min(r.rgb,vec3(1.1*max(r.a,.02)));gR=clamp(r.a,0.,1.)*mix(.55,1.,smoothstep(.35,.85,gh))*uGxK.w*gP*smoothstep(.5,.44,max(e.x,e.y))*(.62+.38*smoothstep(.35,.65,r1.z*.5+r2.z*.5));
#ifdef T2F
 {vec3 bq=(uBdM*vec4(vP,1.)).xyz;float bk=length(bq.xz/vec2(.98,.29)),bd=max(0.,bk-1.)*length(bq.xz)/max(bk,1e-3);gR*=.55*smoothstep(.15,.95,bd);}
#endif
 if(gR>.003)rl=mix(rl,r.rgb/max(r.a,.05),gR);}}}
#endif
 // ---- corpo da água
 // a refração borra a espessura: sem isso, onde a onda dobra por trás aparecia uma linha reta na parede
 vec2 bo=clamp(sl,-.6,.6)*uPx/dist*.55;float Bc=texture2D(tBack,gl_FragCoord.xy/uRes).r;
 if(Bc<.01&&lr>.01){vec4 nb=vec4(texture2D(tBack,(gl_FragCoord.xy+vec2(0.,-1.7))/uRes).r,texture2D(tBack,(gl_FragCoord.xy+vec2(0.,-3.4))/uRes).r,texture2D(tBack,(gl_FragCoord.xy+vec2(1.7,0.))/uRes).r,texture2D(tBack,(gl_FragCoord.xy+vec2(-1.7,0.))/uRes).r);nb+=step(nb,vec4(.01))*99.;float m4=min(min(nb.x,nb.y),min(nb.z,nb.w));Bc=m4<90.?m4:mix(0.,.22,step(.5,lr));} // na linha da crista a medida de trás falha em alguns pixels: usa a do vizinho (senão aparecia um pontilhado)
 bool cv5=cov>.985&&thick>.985&&uLp.x<98.;float Tc=Bc<.01?12.:min(Bc,12.),bw=cv5?0.:1.-smoothstep(.0,.6,lr),bt=min(float(BTAPS),uBt);
 if(bw>.01&&Bc>.01){float bs=0.,br=min(uPx/dist*1.15,uRes.y*.09);for(int i=0;i<BTAPS;i++){if(float(i)>=bt)break;float q=(float(i)+.5)/bt,an=float(i)*2.39996;vec2 o=bo+vec2(cos(an),sin(an))*sqrt(q)*br;float b=texture2D(tBack,(gl_FragCoord.xy+o)/uRes).r;bs+=exp(-.35*(b<.01?Tc:min(b,12.)));}Tc=mix(Tc,-log(max(bs/bt,1e-4))/.35,bw);}
 float NR=sqrt(max(.05,1.-(1.-NV_*NV_)*.5625)),NVg=max(dot(N0,V),.03);float De=Tc*clamp(NVg/sqrt(1.-(1.-NVg*NVg)*.5625),.12,1.)/max(1e-3,1.-smoothstep(9.,12.,Tc));De=min(De,.6/max(lr*lr*smoothstep(2.1,2.8,cs.y),1e-3));
 float hN=vP.y/max(cs.z,1.),win=smoothstep(.60,.97,hN+r1.x*.10+f1*.05+(r1.z-.5)*.10)*smoothstep(.35,1.,cs.z);De*=mix(1.,uGl.x,win*(1.-lr)); // janela da crista
 float aer=aerT*.30*(.15+.85*F2.r);{float lp=lipz*smoothstep(.02,.5,1.-occ);vec4 s1=texture2D(tFoam,vec2(m.x/1.15,m.y/7.)),s2=texture2D(tFoam,vec2(m.x/.43,m.y/4.3)+.5);float sk=s1.r*.55+s2.r*.45;
  float pt=smoothstep(.36,.64,texture(tN3,vec3(m.x*.085,m.y*.040,.3)).r*.62+texture(tN3,vec3(m.x*.31,m.y*.09,.7)).r*.38); // a seda vem em feixes: trechos brancos ao lado de trechos limpos, por onde se vê o cenário
  aer+=lp*clamp(.10+1.9*(sk-.36)+.45*s1.g,0.,1.5)*uGl.y*mix(1.,TX*.75,max(k14,uQ5.z*.8))*mix(.16,1.5,pt)*mix(.45,1.,smoothstep(.10,.85,abs(dT)/W));
#ifdef CURTAIN
  aer+=smoothstep(.25,.95,foamA)*clamp(1.5*(sk-.22)+.5*s1.g,0.,1.2)*uGl.w; // onde antes havia renda, a lâmina vira seda
#endif
 }
 vec3 Rf=refract(-V,w46>.001?normalize(mix(N,normalize(N0-(Ts*(sl.x-slF.x)+Tm*(sl.y-slF.y))*calm),w46)):N,1./1.333);
#ifdef BED
 if(uSw>.5){vec2 q=vP.xz+Rf.xz*min((vP.y-uFlY)/max(-Rf.y,.05),14.),qx=dFdx(q),qy=dFdy(q);w46b=sqrt(max(dot(qx,qx),dot(qy,qy)))*uGr.w;}
#endif
float kA=clamp((.10+.85*lipz)/De,1.,22.),kO=clamp((.08+uGl.z*lipz)/De,1.,12.);kA=mix(1.,kA,smoothstep(.02,.2,lipz));kO=mix(1.,kO,smoothstep(.02,.2,lipz)); // o lip do jogo é uma lâmina de poucos centímetros: para a luz ele vale um lip de verdade
 float c14=1.-max(k14*mix(uQ4.x,.30,w14),uQ5.z*.24*(1.-smoothstep(26.,70.,dist)));vec3 SSa=uSS*c14*(1.+1.2*lipz)*kO+mix(vec3(.30,.86,.82),vec3(.80,1.,1.),clamp(aer*.9,0.,1.))*aer*.42*kA,St=uSA*mix(1.,c14,.8)*kO+SSa,Tr=vec3(1),In=vec3(0);float swK=uSw*(1.-face)*(1.-smoothstep(.05,.5,lipz))*(1.-smoothstep(.15,.6,foamA))*(1.-clamp(occ*1.4,0.,1.));if(swK>0.){float q=mix(1.,min(1.,.30*uBk.x),swK);St*=vec3(mix(1.,min(1.,.44*uBk.x),swK),q,q);SSa*=mix(1.,min(1.,.24*uBk.x),swK);}float mu=dot(Rf,L),ph=.62+.9*pow(max(0.,mu),3.);float kf=Rf.y<-.015?(uFlY-vP.y)/Rf.y:1e3,Dm=min(min(7.5,kf),De),x0=0.;
 float nSt=min(min(float(STEPS),uLp.x),ceil(2.+Dm*.8));for(int i=0;i<STEPS;i++){if(cv5||float(i)>=nSt)break;float g=(float(i)+1.)/nSt,x=Dm*g*mix(g,1.,.25),dx=x-x0;vec3 q=vP+Rf*(x0+dx*.5);vec4 lq=volN(q,fract(float(i)*.618+.2));vec3 sg=exp(-St*dx);float sp=lq.y,sk=-log(max(lq.z,1e-3))/.42;
  vec3 Li=Es*ph*(exp(-St*sp)*.80+.34*exp(-St*sp*.35))+uSkyE*exp(-(uSA+uSS*.3)*sk)*2.1*max(lq.z,.10)/max(exp(-.42*sk*.45),.05);In+=Tr*(1.-sg)*SSa/St*Li;Tr*=sg;x0=x;if(max(Tr.g,Tr.b)<.04)break;}
 // ---- o que há do outro lado: fundo, céu e cenário através do lip, ou o azul fundo
 vec3 bg=uWC*.75*(Es*.30+uSkyE);
 if(cv5){}
#ifdef BED
 else if(uSw>.5&&kf<30.&&kf<De){vec2 bu;float bm,px=max(max((dist+kf*.75)/uPx/max(-Rf.y,.12),w46b),.12*pe46),lod=clamp(log2(px*float(textureSize(tBed,0).x)/BT)+.15,0.,9.),kb=bedHit(vP,Rf,kf,min(lod+.6,9.),bu,bm);vec3 pf=vP+Rf*kb,bn;vec3 Lw=normalize(vec3(L.x*.75,max(.66,L.y),L.z*.75));vec3 fl=bedC(bu,lod,bm,Lw,bn)*uBk.y;
  vec4 lf=volS(vec3(pf.x,.05,pf.z));float dp=max(.1,-pf.y),sp=(dp+max(0.,lf.y*.8))/max(Lw.y,.5);
  float sh=1.;if(uShdK>.001){vec2 fq=pf.xz-uShd.xy,lq=vec2(dot(fq,uShd.zw),dot(fq,vec2(-uShd.w,uShd.z)));float bd=smoothstep(1.,.55,length(lq/vec2(1.05,.30))),bo=smoothstep(1.,.4,length((lq-vec2(-.25,0.))/vec2(.48,.38)));sh=1.-uShdK*.72*max(bd,bo);}
  bn=normalize(vec3(bn.x*1.7,bn.y,bn.z*1.7));float nl=max(0.,dot(bn,Lw));nl=nl*nl*.55+nl*.45;float cz=(1.-smoothstep(.02,.22,px))*(1.-.85*uNight)*(1.-.75*uRain)*(1.-.5*uDusk);float ca=mix(1.,.50+cauS(bu*BT+Lw.xz*vec2(1.,-1.)*(pf.y-uFlY))*1.15*uBk.z,cz);
  vec3 ab=(uSA*vec3(1.15,.36,.22)+uSS*.10)*uBk.x;vec3 Le=Es*max(L.y,mix(.30,.52,k14))*nl*.82*ca*sh*exp(-ab*sp)+uSkyE*(.55+.45*bn.y)*exp(-uSA*.55*dp)*1.30*max(.38,lf.z);
  bg=mix(((fl*fl*.55+fl*.50)*Le*1.70*vec3(.66,1.,1.04)+uWC*(Es*.30+uSkyE)*.60*(1.-exp(-.45*kb)))*exp(-St*max(0.,kb-7.5)),bg,smoothstep(9.,28.,kb));}
#endif
 else if(kf<16.&&kf<De){vec3 pf=vP+Rf*kf;vec4 lf=volS(vec3(pf.x,.05,pf.z));float sp=(-uFlY+max(0.,lf.y*.8))/max(mix(.3,.62,k14*(1.-w14)*min(1.,uQ4.x*1.14)),L.y*.75+.25),cs=exp(-kf*.30)*(1.-smoothstep(.02,.3,fwidth(pf.x)));vec3 fl=floorC(pf);
  float sh=1.;if(uShdK>.001){vec2 fq=pf.xz-uShd.xy,lq=vec2(dot(fq,uShd.zw),dot(fq,vec2(-uShd.w,uShd.z)));float bd=smoothstep(1.,.55,length(lq/vec2(1.05,.30))),bo=smoothstep(1.,.4,length((lq-vec2(-.25,0.))/vec2(.48,.38)));sh=1.-uShdK*.62*max(bd,bo);}
  fl*=Es*max(L.y,mix(.25,.52,k14*(1.-w14)*min(1.,uQ4.x*1.14)))*sh*exp(-(uSA+uSS*.4)*sp*(1.-.75*uQ4.x*k14))*(1.+.7*uQ4.x*k14)*mix(vec3(1.),cau(vec2(pf.x+uX,-pf.z+t*4.2)),cs*(1.-.8*uNight)*(1.-.7*uRain))*.95+uSkyE*exp(-uSA*2.)*1.3*max(.25,lf.z);bg=mix(fl*exp(-St*max(0.,kf-7.5)),bg,smoothstep(6.,16.,kf));}
 else if(De<7.5){vec2 slw=r1.xy*.34+mat2(.8,-.6,.6,.8)*r2.xy*.14;vec3 Rl=refract(-V,N0,1./1.333),pe=vP+Rf*De,Rx=normalize(-V*.74+Rl*.26-(Ts*(slw.x+f1*.22*face)+Tm*slw.y)*uGv.x);
  // do outro lado da água fina está o cenário de verdade, torcido pelo relevo; abaixo do horizonte, o mar
  vec3 Re=vec3(Rx.x,abs(Rx.y)+.004,Rx.z),th=min(max(textureLod(tEnv,Re,uGv.y+De*.30).rgb,textureLod(tEnv,Re,5.2).rgb*.72),vec3(2.5))*exp(-uGt*(De+.25+.45*lipz)); // coisa escura do outro lado (telão, prédio) aparece como vulto, não como buraco preto
 th=mix(th,uWC*(Es*.9+uSkyE*2.2),smoothstep(.02,-.10,Rx.y)*.75);
  th+=Es*.22*pow(max(0.,dot(-V,L)),5.);float hh=max(smoothstep(.55,-.20,volS(pe+Rx*.95).x),smoothstep(1.15,-.25,volS(pe+Rx*2.7).x));th=mix(th,waveCol(pe+Rx*1.7),hh*.9);bg=mix(th,bg,smoothstep(5.,7.5,De));}
 In+=Tr*bg;In*=(1.+clamp(f1*.62+f2*.46,-.34,.34)*face*mix(1.,.58,uDawn)*mix(.17,.44,smoothstep(1.6,2.6,cs.y)*smoothstep(16.,7.,dist))*(.45+1.1*F1.a)*uGv.z)*mix(.58,1.,smoothstep(.02,.60,skyO)); // fios de água subindo a parede; o fundo do tubo recebe menos céu
 if(uDawn>.5){float bk=max(0.,dot(-V,L)),bl=smoothstep(.10,-.30,dot(N0,L)),th=max(lv.y,.03);vec3 gl=exp(-th*uLsG.xyz);
  In*=mix(1.,.74,bl);In*=mix(vec3(1.),mix(vec3(uLsF.w),vec3(1.),smoothstep(.02,.55,gl.g)),bl);In+=Es*uLsT*gl*bl*(.34+1.1*bk*bk*bk)*uLsG.w*(1.+clamp(f1*.36+f2*.26,-.25,.25)*face);}
 if(k14>.01){
  float s14=smoothstep(.012,.83,hK),lt=clamp(.32*skyO+.32*vis.g+.36,0.,1.),bm=pow(max(dot(-V,L),0.),6.),tr=clamp(max(lipz*.84,smoothstep(.72,1.034,hK))*(.24+.76*skyO),0.,1.);
  vec3 cl=exp(-vec3(3.18,.86,1.22)*(.42+2.28*(1.-hK)+.09*min(De,2.)));
  vec3 dp=mix(vec3(.004,.047,.070),vec3(.002,.215,.190),s14)*(.80+.20*skyO);
  dp+=cl*vec3(.37,.54,.30)*(.13+.51*bm)*(.16+.84*s14);
  float yi=dot(In,vec3(.3,.59,.11)),seda=clamp(yi/max(dot(uWC,vec3(.3,.59,.11))*1.35,.01),.55,1.7);
  dp*=uQ5.x;float gl=(1.+(clamp(1.+d14*1.12,.66,1.46)*mix(1.,seda,.24)-1.)*TX);dp*=gl;
  dp+=vec3(.012,.153,.089)*tr*(.55+.45*mix(.36,g14,TX))*lt;
  vec3 eg=vec3(2.0,1.62,1.12)*(.24+.76*bm);
  vec3 rt=-V-(Ts*(sl.x*.55+(a14-.35)*.10)+Tm*sl.y*.45);rt=normalize(vec3(rt.x,abs(rt.y)*.8+.035,rt.z));
  vec3 sc=min(mix(textureLod(tEnv,rt,uQ4.z).rgb,textureLod(tEnv,rt,4.2).rgb,.25+.55*(1.-hK)),vec3(2.4)),ab=exp(-vec3(1.55,.30,.44)*(.22+2.9*pow(1.-hK,1.25)+.10*min(De,4.)));
  float tv=w14*smoothstep(.22,.96,hK)*(.25+.75*skyO);dp=mix(dp,dp*.62+sc*ab*vec3(.50,.66,.58),tv*uQ4.y);
  vec3 wt=mix(In*vec3(.74,.95,1.05),dp,.80*w14*(1.-.20*tr));fre=mix(fre,min(.86,fre*mix(1.10*uQ4.w,1.46,max(w14,smoothstep(7.,34.,dist)))),k14);
  wt*=mix(vec3(1.),vec3(.56,.90,.90),w14*s14*.55);
  wt+=(smoothstep(.86,1.03,hK)*.05+smoothstep(.955,1.02,hK+(g14-.35)*.05)*.20)*eg*(.16+.84*lt);
  {vec3 l3=vec3(.3,.59,.11);float yn=dot(wt,l3),yo=dot(In,l3);vec3 c0=In/max(yo,1e-3),c1=wt/max(yn,1e-3);wt=yn*mix(c1,c0,uQ5.y)*uQ6;}
  In=mix(In,wt,k14);
  rl*=mix(vec3(1.),mix(vec3(.70,.94,1.03),vec3(1.06,1.01,.97),smoothstep(.30,1.,rl.r))*(1.-.25*s14),k14);
  float rz=max(dot(R,L),0.);rl+=k14*eg*(.22*pow(rz,42.)+1.5*pow(rz,356.))*vis.g;}
#ifdef GX
 In*=mix(vec3(.40,.52,.60),vec3(1.),gS)*mix(vec3(.30,.38,.44),vec3(1.),gO);fre=mix(fre,min(1.,fre*1.25+.055),gR);
#endif
 vec3 col=In*(1.-fre)+rl*fre;
#ifdef T2F
 if(uCsK>.001){vec3 cq=vP-(uCsA+uCsB)*.5;if(dot(cq,cq)<49.)col*=1.-.40*(1.-.60*uCvB.x)*uCsK*csSh(vP);}
#endif

 // ---- brilho do sol
 {vec3 H=normalize(L+V);float NH=max(dot(N,H),0.),a2=rough2+.0006,dd=NH*NH*(a2-1.)+1.,D=a2/(3.14159*dd*dd),NL=max(dot(N,L),0.),vh=max(dot(V,H),0.),fs=F0+(1.-F0)*pow(1.-vh,5.),Gg=.25/max(.08,mix(NV_,1.,.15));col+=uSpecC*3.14159*mix(vis,vec3(1.,.80,.58)*sqrt(max(vis.g,0.)),t14On*(1.-max(face,smoothstep(.03,.40,hK))))*min(D*fs*Gg*NL,22.)*(1.-.88*uDusk)*(1.-.7*uRain)*uK.z;}
 if(uPwA.w>.002){float pl=dot(col,vec3(.25,.6,.15));col=mix(col,mix(mix(uPwA.rgb,uPwB,smoothstep(0.,.30,pl)),uPwC,smoothstep(.34,1.5,pl)),uPwA.w);} // pw36: a água do mundo de cada surfista, pela claridade; a espuma fica com a luz dela
 // ---- espuma: branco com relevo, sombra própria e luz atravessando
 if(cov>.02){vec4 n1=texture2D(tFoamN,mf/2.1),n2=texture2D(tFoamN,mf/.83+.17);if(roll>.2){n1=texture2D(tFoamN,rm/2.7);n2=texture2D(tFoamN,rm.yx/1.05+.4).yxwz;}
  vec2 fs=((n1.xy+n1.zw)-1.)*1.5+((n2.xy+n2.zw)-1.)*1.1;vec3 Nb=N0;float rh=.1;
  if(roll>.02){float e=.07,h0=rollH(rq);rh=h0;Nb=normalize(N0-(Ts*(rollH(rq+vec3(e*.9,0.,0.))-h0)+Tm*(rollH(rq+vec3(0.,e,0.))-h0))/e*.62*roll);}
  vec3 Nf=normalize(Nb-(Ts*fs.x+Tm*fs.y)*mix(.35,.75,thick));float h=clamp(F1.r*.5+F2.r*.5,0.,1.);
  if(LKD&&roll>.05){float yy=arc*.9+t*1.5,nr=1.-smoothstep(9.,34.,dist);vec2 w1=vec2(m.x/.86+rh*.12,yy/.70),w2=vec2(m.x/.31,(yy+t*.35)/.25);vec4 d1=texture2D(tFoam,w1+.13),d2=texture2D(tFoam,w2+.57);vec4 k1=texture2D(tFoamN,w1+.13),k2=texture2D(tFoamN,w2+.57);
   float st=texture2D(tFoam,vec2(m.x/3.4+rh*.10,yy/13.)).r*.6+texture2D(tFoam,vec2(m.x/1.25,yy/7.)+.4).r*.4;   /* filetes que descem */
   fs*=mix(1.,.34,roll);Nf=normalize(Nb-(Ts*fs.x+Tm*fs.y)*mix(.35,.75,thick));h=mix(h,clamp((h-.45)*.20+(d1.r-.45)*.34+(d2.r-.45)*.62*nr+(st-.45)*.80+.56,0.,1.),roll);Nf=normalize(Nf-(Ts*((k1.x+k1.z-1.)*.9+(k2.x+k2.z-1.)*.8*nr)+Tm*((k1.y+k1.w-1.)*.9+(k2.y+k2.w-1.)*.8*nr))*.55*roll);}
  float vs1=0.,vs2=0.;
#ifndef T2F
  if(roll>.05&&uDawn>.5){vec3 K=normalize(L*.45+vec3(0.,.9,.25));vec2 kd=vec2(dot(K,Ts)*.9,dot(K,Tm));   /* gr1225: each lump of white water stands in the way of the light of the one below it */
   float a1=rollH(rq+vec3(kd*.20,0.))-rh,a2=rollH(rq+vec3(kd*.62,0.))-rh;vs1=clamp(a1*1.6,0.,1.)*roll;vs2=clamp(a2*1.3-.03,0.,1.)*roll;}
#endif
  float ao=mix(.68,1.,smoothstep(.15,.75,h))*mix(1.,.74+.36*smoothstep(-.30,.36,rh),min(1.,roll*1.5));
  float nl=dot(Nf,L),wrap=max(0.,(nl+.32)/1.32);vec3 li=Es*vis*wrap*wrap*.86+Es*mix(vec3(1.),vis,.6)*.22*max(0.,.75-nl)*vec3(.88,.98,1.)*thick;vec3 al=mix(vec3(.70,.90,.93),vec3(.93,.95,.96),smoothstep(.1,.6,h+thick*.4));
  vec3 am=amb(Nf)*gO;am=mix(am,dot(am,vec3(.3,.5,.2))*vec3(.80,1.05,1.12),.62);vec3 fc=al*(li+am*ao*max(.45,skyO)*1.36)*mix(.90,1.,ao);fc=max(fc,al*(Es*.56+uSkyE*.36)*vec3(.86,1.01,1.07)*mix(skyO*skyO,max(skyO,.86),shL)*mix(.86,1.,ao));fc*=mix(1.,.50+.78*smoothstep(.12,.78,h),max(smoothstep(16.,4.,dist),LKN)*thick);if(LKN>0.)fc*=mix(vec3(1.),mix(vec3(.60,.70,.82),vec3(1.),smoothstep(.15,.72,h))*.94,thick);if(uDawn>.5){float cr=clamp(smoothstep(-.30,.36,rh)*.62+h*.46,0.,1.),tpF=smoothstep(.45,1.,vP.y/max(cs.z,1.)),bk=max(0.,dot(-V,L));bk*=bk;float shp=smoothstep(.10,.62,h);
   vec3 sh=uSkyE*uLsF.x*vec3(.98,1.02,1.06)*(.52+.55*max(Nf.y,0.)+.22*max(Nf.z,0.))*mix(mix(.30,.74,roll),mix(1.18,1.10,roll),cr)*mix(mix(.62,.92,roll),1.,shp)*mix(.55,1.,skyO)*(1.+.40*roll)*mix(1.,mix(.86,1.12,smoothstep(.15,.95,vP.y/max(cs.z,1.))),roll);sh=mix(sh,vec3(dot(sh,vec3(.3,.5,.2)))*vec3(.955,1.005,1.04),.75*roll);{float q=(1.-.34*vs1)*(1.-.20*vs2),tp=max(0.,dot(Nb,normalize(vec3(0.,1.,.35))));sh*=mix(1.,LKT(q*(.86+.50*tp)),roll)*mix(vec3(1.),vec3(.93,1.,1.05),clamp(vs1+vs2,0.,1.)*.8);}
   vec3 su=mix(Es,vec3(dot(Es,vec3(.3,.5,.2)))*vec3(1.05,1.,.93),.72)*(1.-.70*max(vs1,vs2))*(vis*wrap*wrap*uLsF.y+vec3(1.,.90,.74)*(.05+bk)*uLsF.z*mix(.25,1.,cr)*(.30+.70*tpF)*mix(.5,1.,shp));fc=vec3(.94,.95,.955)*(sh+su);fc=mix(max(fc,mix(col,vec3(dot(col,vec3(.3,.5,.2))),.4)*1.05),fc,clamp(max(thick,roll)*2.5,0.,1.));}
  else fc=mix(max(fc,mix(col,vec3(dot(col,vec3(.3,.5,.2))),.4)*1.10+.01),fc,clamp(max(thick,roll)*2.5,0.,1.));if(uPwA.w>.002)fc*=mix(vec3(1.),uFoamB/max(dot(uFoamB,vec3(.25,.6,.15)),.1),uPwA.w);col=mix(col,fc,mix(cov*.90,cov,thick));}
#ifdef WWA
 if(wwO>.004){vec4 a=textureGrad(tWW,wwP/3.8,wgx/3.8,wgy/3.8),b=textureGrad(tWW,wwB(wwP),vec2(wgx.y,-wgx.x)/1.62,vec2(wgy.y,-wgy.x)/1.62);
  float lb=max(wwL,2.6);vec4 A=textureLod(tWW,wwP/3.8,lb),B=textureLod(tWW,wwB(wwP),lb+.6);vec2 sA=(A.gb*2.-1.),sB=(B.gb*2.-1.),sf=(a.gb*2.-1.)*.7+vec2(-(b.b*2.-1.),(b.g*2.-1.))*.5;
  vec2 sg=(sA*1.0+vec2(-sB.y,sB.x)*.62)*uWwK.z*2.3;vec3 nB=normalize(N0-(Ts*sg.x+Tm*sg.y)),nF=normalize(nB-(Ts*sf.x+Tm*sf.y)*.55);
  float hB=A.r*.64+B.r*.36,cv=wwHt-hB; // vinco miudo
  vec3 K=normalize(vec3(0.,1.,.30));vec2 kd=vec2(dot(K,Ts),dot(K,Tm));float o1=clamp((wwH(wwP+kd*.16,wwL+1.5)-wwHt)*2.4,0.,1.),o2=clamp((wwH(wwP+kd*.42,wwL+2.5)-wwHt)*1.7,0.,1.); // o monte de cima tapa o céu do de baixo
  float ao=mix(.42,1.,smoothstep(.10,.66,hB))*(1.-.40*o1)*(1.-.26*o2)*clamp(1.+cv*1.5,.55,1.25);
  float up=nF.y*.5+.5;vec3 sk=uSkyE*mix(.62,1.62,up*up)*(1.+.18*max(nF.z,0.));sk=mix(sk,vec3(dot(sk,vec3(.3,.5,.2)))*vec3(.94,1.,1.07),.55);
  vec3 ww=sk*ao*2.05*mix(.62,1.,skyO);ww+=uSkyE*vec3(.55,.95,.95)*.30*(1.-ao); // luz que ficou presa dentro da espuma
  vec3 E=mix(Es,vec3(dot(Es,vec3(.3,.5,.2)))*vec3(1.05,1.,.93),.55);float nl=dot(nF,L),tp=smoothstep(.42,1.02,vP.y/max(cs.z,1.)),bk=max(0.,dot(-V,L));
  ww+=E*vis*pow(max(0.,(nl+.35)/1.35),1.6)*.62*(1.-.7*o1);
  ww+=E*vec3(1.,.93,.80)*(.035+.30*bk*bk)*tp*(.25+.75*smoothstep(.45,.95,wwHt))*(1.-.6*o1); // contra o sol: o alto da parede acende por dentro
  ww=mix(ww,ww*(1.+.55*a.a*smoothstep(26.,6.,dist)),.6);
  float ed=1.-wwO;col=mix(col,ww*mix(1.,.90,ed),wwO);}
#endif
 if(uWDk>0.)col=mix(col,vec3(dot(col,vec3(.3,.59,.11)))*vec3(.80,.94,1.),.50*uWDk*(1.-cov));
 col=mix(col,uScnH.rgb*1.15,.05*uScn.w*(1.-uDawn));
 vec3 fogC=mix(min(textureLod(tEnv,vec3(-V.x,.03,-V.z),3.).rgb,vec3(3.)),uScnH.rgb,.35*uScn.w*(1.-uDawn));if(uDawn>.5){vec2 fh=normalize(-V.xz+1e-5);float mx=log2(float(textureSize(tEnv,0).x));vec3 fs=(textureLod(tEnv,vec3(fh.x,.34,fh.y),mx-2.).rgb*.5+textureLod(tEnv,vec3(fh.x+fh.y*.45,.34,fh.y-fh.x*.45),mx-2.).rgb*.25+textureLod(tEnv,vec3(fh.x-fh.y*.45,.34,fh.y+fh.x*.45),mx-2.).rgb*.25);fs/=1.+fs*.22;fogC=mix(fogC,fs*vec3(.92,.94,.95),.88);}col=mix(col,fogC,uDawn>.5?mix(.86,.48,t14On)*(1.-exp(-max(0.,dist-6.)*.0042)):(1.-exp(-dist*.0010)));
 if(uDbg>10.5){col=uDbg<11.5?vec3(4.,0.,4.):vec3(.1);}else if(uDbg>0.){float k=uDbg;col=k<1.5?rl:k<2.5?In:k<3.5?vec3(lv.y*.2,lv.z,occR):k<4.5?vec3(Bc<.01?1.:0.,min(Bc,12.)*.08,Bc>.01&&Bc<.3?1.:0.):k<5.5?vec3(lipz,Tc*.15,bw):k<6.5?N*.5+.5:k<7.5?vis:k<8.5?vec3(foamA,sss,occ):k<9.5?vec3(cov,thick,aer):k<9.8?bg:k<10.2?Tr:vec3(abs(dT)*.25,vRw*.01,shL);}
 if(any(equal(floatBitsToUint(col)&uvec3(0x7f800000u),uvec3(0x7f800000u))))col=uWC;
 if(uSmA>.001){vec3 q=(uSmM*vec4(vP,1.)).xyz;float a=max(1.-dot(q.xy,q.xy)*4.,0.);col=mix(col,vec3(0.,.035,.055),min(a*a*uSmA*(1.+.45*a*a*a*a),.62)*smoothstep(1.1,.45,abs(q.z)));}
 gl_FragColor=vec4(max(col,0.),1.);
#endif
}` }
