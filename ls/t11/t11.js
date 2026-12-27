// Teste 11 (2026-12-27): Teahupo'o com serra 3D, bruma em camadas e barcos que boiam. Codigo proprio, sem bibliotecas de fora.
import * as THREE from 'three';
const V3=THREE.Vector3,cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let sd=9;const rn=()=>{sd|=0;sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export function t11Init(c){
 const {scene,camera,skyU,SKY,noise,QC}=c,G={ready:false,on:false,fail:'',off:0,g:new THREE.Group(),sun:new V3(-.436,.276,-.857)},B='ls/t11/';G.g.visible=false;G.g.name='t11';scene.add(G.g);
 const U={...skyU,tCor:{value:null},tSol:{value:null},tCeu:{value:null},uOff:{value:new V3()},uT:{value:0},tN:{value:noise},uSh:{value:new THREE.Vector2(c.shift||0,1)}};
 // ar: nevoa que fica embaixo e nos vales, na cor do proprio ceu
 const AIR=`varying vec3 vW,vH;uniform float uT;uniform vec2 uSh;
  float air(vec3 w){vec3 d=w-cameraPosition;float L=length(d),h=max(w.y,0.),k=1./95.,y0=max(cameraPosition.y,0.),dy=h-y0,q=abs(dy)<1.?exp(-y0*k):(exp(-y0*k)-exp(-h*k))/(k*dy);return 1.-exp(-L*(.000075+.00034*q)*uSh.y);}`;
 const AV=`varying vec3 vW,vH;${SKY}
  void airV(vec3 w){vW=w;vec3 d=normalize(w-cameraPosition);vH=skyC(normalize(vec3(d.x,.05,d.z)));vH=mix(vH,vec3(dot(vH,vec3(.3,.59,.11)))*vec3(1.10,.99,.84),.26*(1.-uNight)*(1.-uLsV.x));}`;
 const LIT=`uniform float uNight,uRain;uniform vec4 uLsV;vec3 lit(vec3 a,float s,float o){float v=max(uLsV.x,uRain*.8);vec3 S=mix(vec3(5.0,2.95,1.28),vec3(1.1,1.1,1.1),v),A=mix(vec3(.42,.62,.80),vec3(.62,.70,.78),v);vec3 q=a*(S*s*(1.-.6*v)+A*o+vec3(.16,.12,.06)*(1.-o)*.6);return mix(q,q*vec3(.020,.030,.055)+a*o*vec3(.013,.024,.046),uNight);}`;
 const dec=s=>s.replace(/uniform float uNight[^;]*;/,'uniform float uNight,uRain;');
 const skyDecl=/uniform[^;]*\b(uNight|uRain|uLsV)\b/;
 const mk=o=>new THREE.ShaderMaterial({uniforms:U,fog:false,...o});
 const terraM=()=>mk({vertexShader:`varying vec2 vU;varying float vHh;uniform vec3 uOff;${AV}
   void main(){vec3 p=position;vU=vec2((p.z-uB.y)/3072.,(p.x-uB.x)/2304.);vHh=p.y;vec4 w=modelMatrix*vec4(p,1.);w.xyz+=uOff;airV(w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`.replace('uniform vec3 uOff;','uniform vec3 uOff;uniform vec2 uB;'),
  fragmentShader:`precision highp float;varying vec2 vU;varying float vHh;uniform sampler2D tCor,tSol,tCeu,tN;${LIT}${AIR}
   void main(){vec3 a=texture2D(tCor,vU).rgb;float s=texture2D(tSol,vU).g,o=texture2D(tCeu,vU).g;s=s*s*.55+s*.45;
    vec2 q=vU*vec2(3072.,2304.);float n=texture2D(tN,q*.031).b*.6+texture2D(tN,q*.083+.3).b*.4;a*=.62+.76*n;{float g=1.-s;a=mix(a,mix(vec3(dot(a,vec3(.3,.59,.11))),a,1.45)*vec3(.88,1.10,.90),g*.8);a*=1.+g*(1.5*(n-.5)+.55*(texture2D(tN,q*.0125+.7).b-.5));o*=mix(1.,smoothstep(.10,1.,o)*1.25,g);}
    vec3 k=lit(a,s,o);
    // bruma parada nos vales, andando devagar
    float m=smoothstep(330.,40.,vHh)*smoothstep(.80,.38,o)*(.35+.65*smoothstep(.25,.75,texture2D(tN,q*vec2(.0008,.0011)+vec2(uT*.0010,uT*.0005)).b));
    float f=air(vW);f=1.-(1.-f)*(1.-.42*m*uSh.y*smoothstep(0.,14.,vHh));
    gl_FragColor=vec4(mix(k,vH,clamp(f,0.,.97)),1.);}`});
 U.uB={value:new THREE.Vector2(560,-900)};
 // folhagem: desenhada aqui mesmo num atlas (3 coqueiros, 2 arvores)
 function atlas(){const S=256,cv=document.createElement('canvas');cv.width=S*5;cv.height=S;const x=cv.getContext('2d');x.lineCap='round';
  for(let i=0;i<3;i++){const ox=i*S+S/2,ln=(i-1)*34+10,tx=ox+ln,ty=78;x.strokeStyle='#8d7c66';for(let k=0;k<=24;k++){const t=k/24;x.lineWidth=9-4*t;x.beginPath();x.moveTo(ox+ln*t*t*.9,S-(S-ty)*t);const u=Math.min(1,t+.045);x.lineTo(ox+ln*u*u*.9,S-(S-ty)*u);x.stroke()}
   for(let f=0;f<13;f++){const a=-Math.PI*(f/12)+(rn()-.5)*.25,L=74+rn()*24,dr=52+rn()*26,sh=.65+.35*rn(),cx=Math.cos(a),cy=Math.sin(a);let px=tx,py=ty;for(let k=1;k<=22;k++){const t=k/22,qx=tx+cx*L*t*1.08,qy=ty+cy*L*t*.62+dr*t*t*1.15;const g=(90+90*sh*(1-t*.3))|0;x.strokeStyle=`rgb(${g*.86|0},${g},${g*.42|0})`;x.lineWidth=2.6*(1-t)+1;x.beginPath();x.moveTo(px,py);x.lineTo(qx,qy);x.stroke();const l=(1-Math.abs(t-.42)*1.35)*27;x.lineWidth=2.3;for(const s of[-1,1]){x.beginPath();x.moveTo(qx,qy);x.lineTo(qx+s*l*.42+cx*l*.35,qy+l*(s>0?.72:.60));x.stroke()}px=qx;py=qy}}
   x.fillStyle='#6b5a34';for(let k=0;k<5;k++){x.beginPath();x.arc(tx-8+k*4,ty+7+(k%2)*4,4.5,0,7);x.fill()}}
  for(let i=3;i<5;i++){const ox=i*S+S/2;x.strokeStyle='#5d5040';x.lineWidth=10;x.beginPath();x.moveTo(ox,S);x.lineTo(ox+(i-3.5)*20,200);x.stroke();for(let k=0;k<420;k++){const a=rn()*6.283,r=Math.sqrt(rn()),px=ox+Math.cos(a)*r*(i==3?104:86),py=(i==3?158:136)+Math.sin(a)*r*(i==3?84:108),l=cl((ox-px)*.006+(140-py)*.008+.42+rn()*.3,0,1);x.fillStyle=`rgb(${40+90*l|0},${62+112*l|0},${22+44*l|0})`;x.beginPath();x.ellipse(px,py,5+rn()*8,4+rn()*6,rn()*3,0,7);x.fill()}}
  // a cor vaza para fora do recorte: sem borda preta de longe
  const im=x.getImageData(0,0,S*5,S),d=im.data;for(let i=0;i<d.length;i+=4)if(d[i+3]<8){d[i]=70;d[i+1]=92;d[i+2]=38;d[i+3]=1}x.putImageData(im,0,0);
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
 function build(b){const L=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,L)));let p=4+L;const u8=new Uint8Array(b),rd=n=>{const o=new Uint16Array(n);for(let i=0;i<n;i++)o[i]=u8[p+i]|u8[p+n+i]<<8;p+=2*n;return o};G.H=H;U.uB.value.set(H.X0,H.Z0);G.sun.set(...H.sun);
  const geo=(nv,ni)=>{const a=rd(nv),q=rd(nv),h=rd(nv),lo=rd(ni),hi=rd(ni),P=new Float32Array(nv*3),I=new Uint32Array(ni);let x=0,z=0,y=0;for(let i=0;i<nv;i++){x=x+a[i]&65535;z=z+q[i]&65535;y=y+h[i]&65535;P[3*i]=H.X0+x*H.DX;P[3*i+1]=y/80-50;P[3*i+2]=H.Z0+z*H.DX}let v=0;for(let i=0;i<ni;i++){const u=(hi[i]<<16|lo[i])>>>0;v+=(u>>>1)^-(u&1);I[i]=v}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setIndex(new THREE.BufferAttribute(I,1));return g};
  const m=terraM(),A=new THREE.Mesh(geo(...H.a),m),F=new THREE.Mesh(geo(...H.b),m);m.side=THREE.DoubleSide;
  A.frustumCulled=F.frustumCulled=false;A.renderOrder=F.renderOrder=3;A.name='t11serra';F.name='t11longe';G.A=A;G.F=F;
  // a serra de longe, atras da onda: a mesma ilha virada, com poucos triangulos
  F.rotation.y=2.06;F.position.set(-1500,-26,-1750);
  G.g.add(A,F);
  const T=new Uint16Array(b.slice(p,p+H.tr*12)),n=H.tr,D=new Float32Array(n*4),E=new Float32Array(n*4);for(let i=0;i<n;i++){const o=i*6;D.set([H.X0+T[o]/10,T[o+2]/20-50-.4,H.Z0+T[o+1]/10,T[o+4]/10],i*4);E.set([T[o+3],T[o+5]/255,rn()*6.28,.75+.5*rn()],i*4)}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('aD',new THREE.InstancedBufferAttribute(D,4));g.setAttribute('aE',new THREE.InstancedBufferAttribute(E,4));g.instanceCount=QC?n*.6|0:n;
  U.tA={value:atlas()};
  const tm=mk({side:THREE.DoubleSide,vertexShader:`attribute vec4 aD,aE;varying vec2 vU;varying vec2 vS;uniform vec3 uOff;uniform float uT;${AV}
    void main(){vec3 b=aD.xyz+uOff;vec3 r=normalize(vec3(b.z-cameraPosition.z,0.,cameraPosition.x-b.x));float s=aD.w*(aE.x>2.5?1.:1.05);float sw=sin(uT*1.1+aE.z)*.035*position.y*position.y;vec3 w=b+r*(position.x*(aE.w>1.?1.:-1.)+sw)*s+vec3(0.,position.y*s,0.);vU=vec2((aE.x+.02+(position.x+.5)*.96)/5.,position.y);vS=vec2(aE.y,aE.w);airV(w);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
   fragmentShader:`precision highp float;varying vec2 vU;varying vec2 vS;uniform sampler2D tA;${LIT}${AIR}
    void main(){vec4 t=texture2D(tA,vU);float a=(t.a-.42)/max(fwidth(t.a),.0001)+.5;if(a<.5)discard;vec3 c=lit(t.rgb*t.rgb*0.+t.rgb*vec3(.50,.52,.34)*vS.y,vS.x*(.45+.55*vU.y),.35+.5*vU.y);gl_FragColor=vec4(mix(c,vH,min(air(vW),.97)),1.);}`});
  const tr=new THREE.Mesh(g,tm);tr.frustumCulled=false;tr.renderOrder=3;tr.name='t11mata';G.g.add(tr);
  // vila na praia
  {const P=[],C=[],q=(a,b,c1,d,k)=>{for(const v of[a,b,c1,a,c1,d]){P.push(...v);C.push(...k)}},WL=[[.62,.56,.46],[.40,.52,.55],[.60,.42,.26],[.55,.55,.52]],RF=[[.32,.10,.06],[.26,.20,.13],[.36,.12,.07],[.20,.22,.22]];
   for(const[x,z,y,r,s,k]of H.casas){const cs=Math.cos(r),sn=Math.sin(r),v=(a,b,d)=>[x+(a*cs-d*sn)*s,y+b*s,z+(a*sn+d*cs)*s],w=5,l=7,h=3.1,t=5.6,W=WL[k],R=RF[k],dk=W.map(e=>e*.55);q(v(-w,0,-l),v(w,0,-l),v(w,h,-l),v(-w,h,-l),W);q(v(-w,0,l),v(w,0,l),v(w,h,l),v(-w,h,l),dk);q(v(-w,0,-l),v(-w,0,l),v(-w,h,l),v(-w,h,-l),W);q(v(w,0,-l),v(w,0,l),v(w,h,l),v(w,h,-l),dk);q(v(-w-1,h-.3,-l-1),v(-w-1,h-.3,l+1),v(0,t,l+.6),v(0,t,-l-.6),R);q(v(w+1,h-.3,-l-1),v(w+1,h-.3,l+1),v(0,t,l+.6),v(0,t,-l-.6),R.map(e=>e*.7))}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
   const m=new THREE.Mesh(g,mk({side:THREE.DoubleSide,vertexShader:`attribute vec3 color;varying vec3 vC;uniform vec3 uOff;${AV}void main(){vC=color;vec3 w=position+uOff;airV(w);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:`precision highp float;varying vec3 vC;${LIT}${AIR}void main(){gl_FragColor=vec4(mix(lit(vC,.42,.8),vH,min(air(vW),.97)),1.);}`}));m.frustumCulled=false;m.renderOrder=3;m.name='t11vila';G.g.add(m)}
 }
 const tex=(f,srgb)=>new Promise((ok,no)=>new THREE.TextureLoader().load(B+f,t=>{t.flipY=false;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=8;t.needsUpdate=true;ok(t)},undefined,no));
 G.load=()=>G.p||(G.p=(async()=>{try{const[r,a,b,d]=await Promise.all([fetch(B+'serra.bin?v=804acdea').then(r=>{if(!r.ok)throw Error('serra '+r.status);return r.arrayBuffer()}),tex('cor.webp?v=37b146ad',1),tex('sol.webp?v=21af5db1'),tex('ceu.webp?v=984990b8')]);
   let z=r;const h=new Uint8Array(r,0,2);if(h[0]===31&&h[1]===139)z=await new Response(new Blob([r]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
   U.tCor.value=a;U.tSol.value=b;U.tCeu.value=d;build(z);if(c.mar)c.mar(G,U,{AIR,AV,LIT,mk});G.ready=true;c.ok&&c.ok()}catch(e){G.fail=String(e&&e.stack||e).slice(0,300);c.no&&c.no(e)}})());
 G.U=U;let kp=-1;
 G.tick=(dt,on,age,t)=>{G.on=on&&G.ready;if(G.g.visible!==G.on)G.g.visible=G.on;if(!G.on)return;U.uT.value=t;if(age>=0)G.off=-Math.min(age,45)*8.3*.85;U.uOff.value.set(G.off+U.uSh.value.x,0,0);G.sea&&G.sea(dt,age,t)};
 return G}
