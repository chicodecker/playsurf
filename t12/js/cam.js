// Teste 12 - as mesmas sete cameras do jogo oficial
const cl=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},k=(r,d)=>1-Math.exp(-r*d);
export const CAMS=['CHASE','SIDE','FRONT','JET SKI','JET SKI 2','SIDE CLOSE','DRONE'];
export class Camera{constructor(cam){this.cam=cam;this.i=5;this.P=[0,0,0];this.L=[0,0,0];this.dir=1;this.tk=0;this.ak=0;this.fov=20;this.novo=true;this.tr=0;this.menu=0}
 alvo(p,F){const{tk,ak}=this,kd=ss(-.6,.4,this.dir),h=F.modo==='ar'?F.h:0,z0=p.z;const lado=m=>{const c=[p.x+mix(15,6.5,tk)+2*ak,mix(3+.10*p.y,.9,tk)-.3*ak,mix(25,z0+3.8,tk)+2*ak],l=[p.x+mix(1.6,.4,tk),p.y+mix(1.25,.7,tk)-ak*h*.45,p.z*.8];if(m!==1)for(let i=0;i<3;i++)c[i]=l[i]+(c[i]-l[i])*mix(m,1,tk);return[c,l,mix(18.5,48,tk)+2.5*ak]};
  switch(CAMS[this.i]){
   case'SIDE':return lado(1);case'SIDE CLOSE':return lado(.7);
   case'CHASE':{if(tk>.5)return[[p.x-1.75,Math.max(.5,p.y+.95),p.z+.12],[p.x+3.5,p.y+.70,p.z+.45],96];const ox=mix(-.6,-3.9-.7*this.dir,kd);return[[p.x+ox,p.y+mix(1.8,1.4,kd)+.7*ak,p.z+mix(5.6,3.9,kd)+1.2*ak],[p.x+mix(-1.5,4.8,kd),p.y+.55,p.z-.5],50]}
   case'FRONT':return[[p.x+17,2,p.z*.25+6.5],[p.x,Math.max(1.4,p.y*.75+.7),p.z*.7],42];
   case'JET SKI':return[[p.x-mix(1.2,4.6,kd)-1.2*ak,Math.max(1.3,.35*p.y+1.9)+.9*ak,p.z+mix(9.8,8.2,kd)+1.8*ak],[p.x+mix(-.8,2.6,kd),p.y+.75-.3*ak*h,p.z-.4],40];
   case'JET SKI 2':return[[p.x-mix(2,7.2,kd)-1.6*ak,Math.max(1.8,.4*p.y+2.7)+1.1*ak,p.z+mix(14.2,12,kd)+2.4*ak],[p.x+mix(-.6,3.4,kd),p.y+.8-.3*ak*h,p.z-.4],38];
   default:{const[c]=lado(1),l=[p.x+.5,p.y+.55,p.z];let dx=c[0]-l[0],dz=c[2]-l[2];const n=Math.hypot(dx,dz)||1;dx/=n;dz/=n;return[[l[0]+dx*3.3-dz*3.0,Math.max(p.y,0)+2.7+.5*ak,l[2]+dz*3.3+dx*3.0],l,64]}}}
 troca(d=1){this.i=(this.i+d+CAMS.length)%CAMS.length;this.tr=.6}
 passo(dt,p,F,t){if(F.modo==='onda')this.dir+=(cl(Math.cos(F.th)*1.4,-1,1)-this.dir)*k(2.4,dt);this.tk+=((F.noTubo&&F.modo==='onda'?1:0)-this.tk)*k(2.6,dt);this.ak+=((F.modo==='ar'?1:0)-this.ak)*k(3.4,dt);
  let[c,l,f]=this.alvo(p,F);const asp=this.cam.aspect;if(asp<1.2)f=2*Math.atan(Math.tan(f*Math.PI/360)*mix(1.75,1,cl((asp-.45)/.75,0,1)))*180/Math.PI;
  if(this.menu>0){const m=this.menu;const w=l[0]-c[0],q=l[2]-c[2],n=Math.hypot(w,q)||1,s=asp>1.2?3.0*m:0;c=[c[0]+q/n*s,c[1],c[2]-w/n*s];l=[l[0]+q/n*s,l[1]+(asp>1.2?0:.9*m),l[2]-w/n*s]}
  c[1]=Math.max(c[1],.45);const P=this.P,L=this.L;if(this.novo){this.novo=false;for(let i=0;i<3;i++){P[i]=c[i];L[i]=l[i]}this.fov=f}
  else{const b=this.tr>0?.7:1;this.tr=Math.max(0,this.tr-dt);P[0]+=(c[0]-P[0])*k(4.8*b,dt);P[1]+=(c[1]-P[1])*k(2.56*b,dt);P[2]+=(c[2]-P[2])*k(2.56*b,dt);L[0]+=(l[0]-L[0])*k(7,dt);L[1]+=(l[1]-L[1])*k(4.9,dt);L[2]+=(l[2]-L[2])*k(4.9,dt);this.fov+=(f-this.fov)*k(3,dt)}
  const C=this.cam,tele=Math.min(1,this.fov/45),bx=(Math.sin(t*1.1)+.5*Math.sin(t*2.3+1))*.020*tele,by=(Math.sin(t*1.37+2)+.5*Math.sin(t*2.9))*.016*tele,tr=F.treme*.35;C.position.set(P[0]+bx,Math.max(.45,P[1]+by),P[2]);C.fov=this.fov;C.updateProjectionMatrix();
  C.lookAt(L[0]+Math.sin(t*47)*tr*.12,L[1]+Math.sin(t*53)*tr*.12,L[2]);C.updateMatrixWorld();
  // nunca deixa o surfista sair do quadro
  const v=this.v||(this.v=p.clone());for(let j=0;j<3;j++){v.set(p.x,p.y+.7,p.z).project(C);const ex=Math.abs(v.x)-.80,ey=Math.abs(v.y)-.62;if(ex<=0&&ey<=0)break;const g=.5*Math.min(1,Math.max(ex,ey)*2+.25);L[0]+=(p.x-L[0])*g;L[1]+=(p.y+.7-L[1])*g;L[2]+=(p.z-L[2])*g;C.lookAt(L[0],L[1],L[2]);C.updateMatrixWorld()}}
}
