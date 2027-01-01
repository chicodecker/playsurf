// Teste 21 - ceu aberto com nuvens, morro verde e praia pintados pelo gerador do proprio jogo
import * as THREE from 'three';import {U,LUZ} from './luz.js';
export function ceu(){const m=new THREE.ShaderMaterial({uniforms:U,depthWrite:false,depthTest:true,vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,fragmentShader:`varying vec3 d;${LUZ}
 void main(){vec3 n=normalize(d);vec2 dx=dFdx(n.xz);vec3 c=pano(n,0.);float s=max(dot(n,uSol),0.);c+=vec3(1.,.9,.7)*(pow(s,900.)*22.+pow(s,60.)*.30+pow(s,8.)*.05);gl_FragColor=vec4(c,.5);}`});const o=new THREE.Mesh(new THREE.SphereGeometry(10,48,32),m);m.side=THREE.BackSide;o.frustumCulled=false;o.renderOrder=5;return o}
export const mundo=()=>new THREE.Group();
