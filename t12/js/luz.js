// Teste 12 - luz unica: um sol quente, ceu frio, ar com distancia. Tudo no jogo usa estas mesmas funcoes.
import * as THREE from 'three';
const l=Math.hypot(.74,.50,.42);export const SOL=new THREE.Vector3(-.74/l,.50/l,.42/l);
export const U={uT:{value:0},uX:{value:0},uSol:{value:SOL},uPano:{value:null},uM:{value:.5},uSh:{value:null},uShM:{value:new THREE.Matrix4()},uShK:{value:0},uPe:{value:new THREE.Vector4(0,0,0,0)}};
export const LUZ=`
uniform vec3 uSol;uniform sampler2D uPano;uniform float uT,uX;
const vec3 cSOL=vec3(1.,.90,.74)*3.6,cCEU=vec3(.40,.56,.86)*.95,cCHAO=vec3(.16,.17,.13)*.8;
vec3 pano(vec3 d,float lod){float el=asin(clamp(d.y,-1.,1.))*57.29578;vec2 u=vec2(atan(d.x,-d.z)/6.2831853+.5,clamp((el+2.)/67.5,.058,.995));vec3 c=pow(textureLod(uPano,vec2(u.x,u.y),lod).rgb,vec3(2.2))*2.;return mix(vec3(.075,.115,.125),c,smoothstep(.9,2.6,el));}
vec3 ar(vec3 c,vec3 wp){float d=distance(wp,cameraPosition);float f=1.-exp(-d*.00085);return mix(c,vec3(.50,.62,.78)*.80,f*.75);}
vec3 amb(vec3 n){return mix(cCHAO,cCEU,n.y*.5+.5);}
`;
export const carrega=(nome,o={})=>new Promise((ok,er)=>new THREE.TextureLoader().load('t12/a/'+nome+'.webp',t=>{t.flipY=false;t.wrapS=t.wrapT=o.borda?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping;t.anisotropy=o.an||8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.colorSpace=THREE.NoColorSpace;ok(t)},undefined,er));
