// PlaySurf Next Generation: texturas da água e da espuma, geradas na placa de vídeo ao abrir (nada para baixar).
import * as THREE from 'three';
const NOISE = `
uint H(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v.x^v.y^v.z;}
vec3 h3(ivec3 p,int per){p=((p%per)+per)%per;uint a=H(uvec3(p));return vec3(a&1023u,(a>>10u)&1023u,(a>>20u)&1023u)/1023.;}
float worley(vec3 p,int per){ivec3 i=ivec3(floor(p));vec3 f=fract(p);float m=9.;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec3 o=ivec3(x,y,z);vec3 d=vec3(o)+h3(i+o,per)-f;m=min(m,dot(d,d));}return sqrt(m);}
float grad(ivec3 p,vec3 f,int per){vec3 g=h3(p,per)*2.-1.;return dot(g,f);}
float perlin(vec3 p,int per){ivec3 i=ivec3(floor(p));vec3 f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
#define G(a,b,c) grad(i+ivec3(a,b,c),f-vec3(a,b,c),per)
return mix(mix(mix(G(0,0,0),G(1,0,0),u.x),mix(G(0,1,0),G(1,1,0),u.x),u.y),mix(mix(G(0,0,1),G(1,0,1),u.x),mix(G(0,1,1),G(1,1,1),u.x),u.y),u.z);}
`, VOR = `
vec2 h2(ivec2 p,int per,int sd){p=((p%per)+per)%per;uint a=H(uvec3(p,sd));return vec2(a&65535u,a>>16u)/65535.;}
vec3 vor(vec2 p,int per,int sd){ivec2 i=ivec2(floor(p));vec2 f=fract(p);float m=9.;vec2 mr;ivec2 mg;float f1=9.,f2=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 g=ivec2(x,y);vec2 r=vec2(g)+h2(i+g,per,sd)-f;float d=dot(r,r);if(d<m){m=d;mr=r;mg=g;}if(d<f1){f2=f1;f1=d;}else if(d<f2)f2=d;}
float e=9.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ivec2 g=mg+ivec2(x,y);vec2 r=vec2(g)+h2(i+g,per,sd)-f;if(dot(mr-r,mr-r)>1e-5)e=min(e,dot(.5*(mr+r),normalize(r-mr)));}return vec3(sqrt(f1),sqrt(f2),e);}
float p2(vec2 p,int per,int sd){return perlin(vec3(p,float(sd)+.37),per);}
`, HEAD = 'precision highp float;precision highp int;varying vec2 vUv;\n';
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
export class Quad { // desenho de tela cheia
  constructor() { this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.geo = new THREE.BufferGeometry(); this.geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3)); this.geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 2, 0, 0, 2, 0], 2)); this.mesh = new THREE.Mesh(this.geo); this.mesh.frustumCulled = false; this.scene = new THREE.Scene(); this.scene.add(this.mesh); this.scene.matrixWorldAutoUpdate = false }
  render(r, mat, rt, layer = 0) { this.mesh.material = mat; const a = r.autoClear; r.autoClear = false; r.setRenderTarget(rt, layer); r.render(this.scene, this.cam); r.autoClear = a }
}
export const quadMat = (fs, uniforms = {}, x = {}) => new THREE.ShaderMaterial({ uniforms, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: HEAD + fs, depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.NoBlending, ...x });
export function bakeTextures(renderer, quad, lite) {
  const T = {}, old = renderer.getRenderTarget(), tmp = [];
  const rt = (n, half, aniso) => { const t = new THREE.WebGLRenderTarget(n, n, { type: half ? THREE.HalfFloatType : THREE.UnsignedByteType, format: THREE.RGBAFormat, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, depthBuffer: false, anisotropy: aniso ? Math.min(lite ? 2 : 8, renderer.capabilities.getMaxAnisotropy()) : 1 }); t.texture.colorSpace = THREE.NoColorSpace; return t };
  const go = (fs, u, t, l) => { const m = quadMat(fs, u); tmp.push(m); quad.render(renderer, m, t, l); return t.texture };
  const R = mulberry(11), W = []; for (let i = 0; i < 56; i++) { const k = 2 + Math.pow(R(), 1.7) * 38, a = (R() - .5) * 2.5 + (R() < .3 ? Math.PI / 2 * (R() - .5) * 2 : 0); const kx = Math.round(Math.cos(a) * k), ky = Math.round(Math.sin(a) * k), kk = Math.hypot(kx, ky) || 1; W.push(new THREE.Vector4(kx, ky, Math.pow(kk, -1.35) * (.6 + R() * .8), R() * 6.283)) }
  // ondulação: xy inclinação, z altura, w inclinação² (vira rugosidade ao longe)
  T.rip = go(`uniform vec4 uW[56];void main(){vec3 s=vec3(0);for(int i=0;i<56;i++){vec4 w=uW[i];float p=6.2831853*dot(w.xy,vUv)+w.w,c=cos(p);s.xy+=w.xy*w.z*c;s.z+=w.z*sin(p);}s.xy*=.11;gl_FragColor=vec4(s.xy,s.z*.35,dot(s.xy,s.xy));}`, { uW: { value: W } }, rt(512, true, true));
  // ruído 3D periódico: r perlin, g couve-flor, b células finas, a perlin fino
  const v = 64, r3 = new THREE.WebGL3DRenderTarget(v, v, v); Object.assign(r3.texture, { format: THREE.RGBAFormat, type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, wrapR: THREE.RepeatWrapping, generateMipmaps: false }); r3.depthBuffer = false;
  const n3 = quadMat(NOISE + `uniform float uZ;void main(){vec3 p=vec3(vUv,uZ);float a=perlin(p*4.,4)*.55+perlin(p*8.,8)*.28+perlin(p*16.,16)*.14;float w=(1.-worley(p*4.,4))*.6+(1.-worley(p*8.,8))*.28+(1.-worley(p*16.,16))*.12;gl_FragColor=vec4(a*.9+.5,w,1.-worley(p*13.,13),perlin(p*20.,20)*.8+.5);}`, { uZ: { value: 0 } }); tmp.push(n3); for (let z = 0; z < v; z++) { n3.uniforms.uZ.value = (z + .5) / v; quad.render(renderer, n3, r3, z) } T.n3 = r3.texture;
  const m = lite ? 512 : 1024;
  // espuma: r massa, g renda, b bolhas, a falhas largas
  T.foam = go(NOISE + VOR + `void main(){vec2 p=vUv;vec2 w=vec2(p2(p*5.,5,1),p2(p*5.,5,2))*.10+vec2(p2(p*14.,14,3),p2(p*14.,14,4))*.030+vec2(p2(p*40.,40,8),p2(p*40.,40,9))*.008;vec2 q=p+w;
 vec3 a=vor(q*7.,7,1),b=vor(q*17.+w*4.,17,2),c=vor(q*41.,41,3),d=vor(q*97.,97,4);float th=.5+.5*p2(p*9.,9,6);
 float l1=1.-smoothstep(.0,.07+.10*th,a.z),l2=1.-smoothstep(.0,.10+.12*th,b.z),l3=1.-smoothstep(.0,.20,c.z);
 float lace=clamp(l1*.62+l2*.34*(.35+l1)+l3*.18*(l1+l2*.7),0.,1.);float bub=1.-smoothstep(.0,.55,d.x);bub=bub*.6+(1.-smoothstep(0.,.6,c.x))*.4;
 float br=.5+.5*(p2(p*3.,3,5)*1.1+p2(p*7.,7,6)*.6+p2(p*19.,19,7)*.35);
 float den=clamp(.30+.42*(1.-a.x)*.6+.38*(1.-b.x)+.24*(1.-c.x)+.30*p2(p*11.,11,8)+.2*p2(p*31.,31,9),0.,1.);gl_FragColor=vec4(den,lace,bub,clamp(br,0.,1.));}`, {}, rt(m, false, true));
  T.foamN = go(`uniform sampler2D tF;void main(){float e=1./float(textureSize(tF,0).x);vec4 a=texture2D(tF,vUv+vec2(e,0)),b=texture2D(tF,vUv-vec2(e,0)),c=texture2D(tF,vUv+vec2(0,e)),d=texture2D(tF,vUv-vec2(0,e));gl_FragColor=vec4(vec2(a.r-b.r,c.r-d.r),vec2(a.g-b.g,c.g-d.g))*1.6+.5;}`, { tF: { value: T.foam } }, rt(m));
  T.cau = go(NOISE + VOR + `void main(){vec2 p=vUv;vec2 w=vec2(p2(p*4.,4,1),p2(p*4.,4,2))*.12+vec2(p2(p*9.,9,3),p2(p*9.,9,4))*.04;vec3 a=vor((p+w)*6.,6,11),b=vor((p-w)*9.,9,12);float x=pow(1.-smoothstep(0.,.30,a.z),3.)+.55*pow(1.-smoothstep(0.,.34,b.z),3.);gl_FragColor=vec4(vec3(x*.6),1.);}`, {}, rt(512));
  renderer.setRenderTarget(old); tmp.forEach(x => x.dispose()); return T;
}
