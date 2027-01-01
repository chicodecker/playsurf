// Teste 12 - luz unica: um sol quente, ceu frio, ar com distancia. Tudo no jogo usa estas mesmas funcoes.
import * as THREE from 'three';
const l=Math.hypot(.60,.56,.40);export const SOL=new THREE.Vector3(-.60/l,.56/l,-.40/l);
export const U={uT:{value:0},uX:{value:0},uSol:{value:SOL},uPano:{value:null},uCosta:{value:null},uM:{value:.5},uFe:{value:new THREE.Vector4(0,0,0,1)},uSh:{value:null},uShM:{value:new THREE.Matrix4()},uShK:{value:0},uPe:{value:new THREE.Vector4(0,0,0,0)},uBX:{value:new THREE.Vector3(1,0,0)},uBN:{value:new THREE.Vector3(0,1,0)}};
export const LUZ=`
uniform vec3 uSol;uniform sampler2D uPano,uCosta;uniform float uT,uX;
const vec3 cSOL=vec3(1.,.95,.86)*3.6,cCEU=vec3(.42,.66,.98)*1.02,cCHAO=vec3(.10,.30,.32)*.9;
vec3 pano(vec3 d,float lod){float el=asin(clamp(d.y,-1.,1.))*57.29578;vec2 u=vec2(atan(d.x,-d.z)/6.2831853+.5,clamp((el+2.)/67.5,.058,.995));vec3 c=pow(textureLod(uPano,vec2(u.x,u.y),lod).rgb,vec3(2.2))*2.;vec4 k=textureLod(uCosta,vec2(u.x,clamp(1.-(el+.6)/8.,.004,.996)),lod*.8);c=mix(vec3(dot(c,vec3(.3,.5,.2))),c,1.45)*vec3(.90,.98,1.10);c=mix(c,pow(k.rgb/max(k.a,.02),vec3(2.2))*1.15,k.a*step(el,7.4)*step(-.6,el));return mix(vec3(.05,.27,.34),c,smoothstep(-.5,.25,el));}
vec3 ar(vec3 c,vec3 wp){float d=distance(wp,cameraPosition);float f=1.-exp(-d*.00085);return mix(c,vec3(.42,.66,.86)*.90,f*.55);}
// ar umido do vale: afasta os pinheiros da onda e do surfista, mais denso rente a agua
vec3 bruma(vec3 c,vec3 wp){float d=distance(wp,cameraPosition),f=(1.-exp(-max(d-20.,0.)*.0095))*mix(.30,1.,exp(-max(wp.y,0.)*.080));return c;}
vec3 amb(vec3 n){return mix(cCHAO,cCEU,n.y*.5+.5);}
`;
export const carrega=(nome,o={})=>new Promise((ok,er)=>new THREE.TextureLoader().load('t21/a/'+nome+'.webp',t=>{t.flipY=false;t.wrapS=t.wrapT=o.borda?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping;t.anisotropy=o.an||8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.colorSpace=THREE.NoColorSpace;ok(t)},undefined,er));
