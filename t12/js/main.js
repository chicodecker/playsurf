import * as THREE from 'three';import {U,carrega,SOL} from './luz.js';import {agua} from './agua.js';import {mundo,ceu} from './mundo.js';import {Foto} from './foto.js';import {CP,est,amostra} from './onda.js';import {Jogo} from './jogo.js';
const man=/[?&]man/.test(location.search),so=/[?&]so/.test(location.search);
try{
const cv=document.getElementById('c'),r=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});r.outputColorSpace=THREE.LinearSRGBColorSpace;r.toneMapping=THREE.NoToneMapping;r.info.autoReset=false;
const mob=matchMedia('(pointer:coarse)').matches,q=mob?1:2;if(mob)document.body.classList.add('mob');const T={};await Promise.all([['pano',mob?'pano4':'pano',{an:4}],['espuma','espuma'],['ondul','ondul'],['ramo','ramo',{borda:1}],['rocha','rocha'],['chao','chao'],['seixo','seixo'],['gota','gota',{borda:1}]].map(async([k,n,o])=>T[k]=await carrega(n,o)));
T.pano.flipY=true;T.pano.wrapT=THREE.ClampToEdgeWrapping;T.pano.needsUpdate=true;U.uPano.value=T.pano;U.uSh.value=T.pano;
const cena=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,.08,3000);const ag=agua(T);cena.add(ag);const vale=mundo(T,r,q);cena.add(vale);cena.add(ceu());const foto=new Foto(r,4);
const tam=()=>{const d=Math.min(devicePixelRatio||1,2),w=innerWidth,h=innerHeight;r.setPixelRatio(d);r.setSize(w,h,false);foto.tam(Math.round(w*d),Math.round(h*d));cam.aspect=w/h;cam.updateProjectionMatrix();if(J.jogo)J.jogo.g.m.material.uniforms.uH.value=h*d};
let t=0;const mundoT=()=>{U.uT.value=t;U.uX.value=CP*t;vale.position.x=-CP*t;U.uM.value=est.mix=.5+.4*Math.sin(t*.37)};
const J={THREE,U,cam,cena,r,vale,ag,foto,amostra,est,quadro(dt){t+=dt;mundoT();foto.faz(cena,cam)},pose(p,a,f=50){cam.position.set(...p);cam.fov=f;cam.updateProjectionMatrix();cam.lookAt(...a);cam.updateMatrixWorld()},vai(x){t=x;mundoT()}};
J.jogo=so?null:await Jogo.cria(cena,cam,r,T,mob);if(J.jogo)J.jogo.man=man;addEventListener('resize',tam);tam();
J.anda=dt=>{const g=J.jogo;g.tm=t;t+=g.passo(dt);mundoT()};J.pinta=()=>{if(J.jogo)J.jogo.sf.sombra(cena,J.jogo.pos);foto.faz(cena,cam)};
J.anda(1/60);J.pinta();window.J=J;document.body.classList.add('ok');
if(!man){let a=performance.now(),ac=0;const l=n=>{const dt=Math.min(.05,Math.max(0,(n-a)/1e3));a=n;J.anda(dt);J.pinta();r.info.reset();requestAnimationFrame(l)};requestAnimationFrame(l)}
}catch(e){console.error(e);document.getElementById('load').textContent='This device could not start the 3D view.'}
