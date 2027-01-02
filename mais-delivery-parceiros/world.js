// Peças em 3D do Mais Delivery: usadas pelo site e pelo filme de abertura.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries,toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
import {clone as cloneSkin} from 'three/addons/utils/SkeletonUtils.js';

export const C={red:'#c4151c',dark:'#8e0d14',deep:'#5a0710',yel:'#ffb020',org:'#ff8a00',cream:'#fff3dc',white:'#ffffff',ink:'#2a0509',
  road:'#85838d',line:'#f4f1ea',walk:'#e4dccf',brick:'#ffffff',metal:'#b9bcc0',black:'#1d1518',green:'#3c7436',leaf:'#5c9444',wood:'#8a5230',skin:'#c98a5e',glass:'#ffe3a1',blue:'#7cc4de'};
const V=(x,y,z)=>new T.Vector3(x,y,z);

const tl=new T.TextureLoader(),txr=(n,c)=>{const t=tl.load('tex/'+n+'.webp');t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(c)t.colorSpace=T.SRGBColorSpace;return t};
const pbr=(n,rough,ns,o={})=>new T.MeshStandardMaterial({vertexColors:true,map:txr(n,1),normalMap:txr(n+'_n'),normalScale:new T.Vector2(ns,ns),roughness:rough,...o});
const mats={
  body:new T.MeshStandardMaterial({vertexColors:true,roughness:.7}),
  gloss:new T.MeshPhysicalMaterial({vertexColors:true,roughness:.32,clearcoat:1,clearcoatRoughness:.06}),
  metal:new T.MeshStandardMaterial({vertexColors:true,roughness:.24,metalness:.95}),
  dark:new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.5}),
  glow:new T.MeshBasicMaterial({vertexColors:true}),
  win:new T.MeshBasicMaterial({vertexColors:true}),
  inn:new T.MeshBasicMaterial({vertexColors:true}),
  asfalto:pbr('asfalto',.86,.9),calcada:pbr('calcada',.88,.8),reboco:pbr('reboco',.9,.55),tijolo:pbr('tijolo',.88,1.1),telha:pbr('telha',.78,1),nylon:pbr('nylon',.7,.25),
  casca:new T.MeshStandardMaterial({vertexColors:true,map:txr('casca',1),roughness:.95}),
  folha:new T.MeshStandardMaterial({vertexColors:true,map:txr('folhas',1),alphaTest:.45,side:T.DoubleSide,roughness:.62}),
  // vidro: só acrescenta o reflexo do céu por cima do que está atrás
  vidro:new T.MeshStandardMaterial({color:'#000',roughness:.03,metalness:0,envMapIntensity:2.3,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),
  ao:new T.MeshBasicMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
};
mats.folha.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))};
const ESC={asfalto:7,calcada:2.4,reboco:3.4,tijolo:1.28,telha:1.9,nylon:.9,casca:.9}; // metros por repetição
// interior iluminado das lojas: vitrine à esquerda, porta à direita da mesma imagem
const interior=()=>canvasTex(1024,512,(x,w,h)=>{
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#8a4416');g.addColorStop(.35,'#e79a3e');g.addColorStop(1,'#a8571d');x.fillStyle=g;x.fillRect(0,0,w,h);
  const B=(a,b,c,d,f)=>{x.fillStyle=f;x.fillRect(a,b,c,d)};
  for(const y of[150,235,320]){B(40,y,640,9,'#6b3212');for(let i=0;i<19;i++){const k=(i*37+y)%5,t=34+k*7;x.fillStyle=['#8e2a1a','#f3d9a8','#c9762a','#5d7a3a','#f6b94a'][k];x.beginPath();x.roundRect(52+i*33,y-t,22,t,5);x.fill()}}
  B(0,405,720,107,'#5d2a12');B(0,398,720,13,'#d99a55');B(470,350,74,50,'#3a1a10');
  x.fillStyle='#4a2013';x.beginPath();x.arc(300,262,34,0,7);x.fill();x.beginPath();x.roundRect(246,300,108,104,34);x.fill();B(262,232,76,15,'#f5e6cf');
  for(const a of[120,300,480,640]){x.strokeStyle='#4a2010';x.lineWidth=4;x.beginPath();x.moveTo(a,0);x.lineTo(a,66);x.stroke();const q=x.createRadialGradient(a,82,4,a,82,120);q.addColorStop(0,'#fff6d8');q.addColorStop(.18,'#ffe3a0cc');q.addColorStop(1,'#ffd98000');x.fillStyle=q;x.fillRect(a-120,0,240,210)}
  B(720,0,304,512,'#c9772c');const d=x.createLinearGradient(720,0,1024,512);d.addColorStop(0,'#ffdf9c');d.addColorStop(1,'#a9561c');x.fillStyle=d;x.fillRect(720,0,304,512);B(760,300,90,212,'#7a3a16');B(740,290,150,14,'#e4ac66');
  x.fillStyle='#ffffff26';for(const[a,b]of[[60,110],[210,40],[780,60]]){x.beginPath();x.moveTo(a+150,0);x.lineTo(a+150+b,0);x.lineTo(a-60+b,h);x.lineTo(a-60,h);x.fill()}});
export const materials=mats;

// junta todas as peças de um objeto em poucas malhas, para rodar liso no celular
export class Kit{
  constructor(){this.l={};this.m=new T.Matrix4()}
  at(x=0,y=0,z=0,ry=0,s=1){this.m.compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),V(s,s,s));return this}
  put(g,c,x=0,y=0,z=0,o={}){
    g=g.index?g.toNonIndexed():g;const L=this.only||o.l||'body',E=ESC[L];
    if(L==='win'){if(!mats.win.map)mats.win.map=interior();const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,o.u[0]+u.getX(i)*(o.u[1]-o.u[0]))}else if(!E&&L!=='folha'&&L!=='ao')g.deleteAttribute('uv');
    const s=o.s||[1,1,1];
    g.applyMatrix4(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(o.rx||0,o.ry||0,o.rz||0)),V(...s)));
    g.applyMatrix4(this.m);
    const k=new T.Color(c),P=g.attributes.position,N=g.attributes.normal,n=P.count;
    if(E&&!o.uv){const u=new Float32Array(n*2);for(let i=0;i<n;i+=3){let nx=0,ny=0,nz=0;for(let j=i;j<i+3;j++){nx+=N.getX(j);ny+=N.getY(j);nz+=N.getZ(j)}const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;const q=Math.hypot(nx,nz);
      for(let j=i;j<i+3;j++){const X=P.getX(j),Y=P.getY(j),Z=P.getZ(j);if(q<.3){u[j*2]=X/E;u[j*2+1]=Z/E}else{u[j*2]=(X*nz-Z*nx)/q/E;u[j*2+1]=Y/q/E}}}g.setAttribute('uv',new T.BufferAttribute(u,2))}
    if(L==='ao'||L==='vidro'){(this.l[L]??=[]).push(g);return this}
    const a=new Float32Array(n*3);
    for(let i=0;i<n;i++){const f=L==='inn'?.5+.42*Math.max(0,N.getY(i))+.3*Math.max(0,N.getZ(i)*.9)+.1*Math.abs(N.getX(i)):1;a[i*3]=k.r*f;a[i*3+1]=k.g*f;a[i*3+2]=k.b*f}
    g.setAttribute('color',new T.BufferAttribute(a,3));
    (this.l[L]??=[]).push(g);return this}
  box(w,h,d,c,x,y,z,o={}){const r=Math.min(o.r??.05,w/2.01,h/2.01,d/2.01);return this.put(new RoundedBoxGeometry(w,h,d,o.q||1,r),c,x,y,z,o)}
  cyl(a,b,h,c,x,y,z,o={}){return this.put(new T.CylinderGeometry(a,b,h,o.q||20),c,x,y,z,o)}
  ball(r,c,x,y,z,o={}){return this.put(new T.SphereGeometry(r,o.q||18,o.q2||12),c,x,y,z,o)}
  tor(r,t,c,x,y,z,o={}){return this.put(new T.TorusGeometry(r,t,10,o.q||26,o.arc||Math.PI*2),c,x,y,z,o)}
  limb(a,b,r,c,o={}){a=V(...a);b=V(...b);const d=b.clone().sub(a),g=new T.CapsuleGeometry(r,d.length(),4,10);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));const m=a.add(b).multiplyScalar(.5);return this.put(g,c,m.x,m.y,m.z,o)}
  // escurecido de contato: sombra suave no encontro da parede com o chão e embaixo dos objetos
  sombra(w,d,x,z,y=.012){const g=new T.PlaneGeometry(w,d),u=g.attributes.uv;for(let i=0;i<4;i++)u.setY(i,.03+u.getY(i)*.44);return this.put(g,'#000',x,y,z,{rx:-Math.PI/2,l:'ao'})}
  faixa(w,h,x,y,z,o={}){const g=new T.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<4;i++){const v=o.inv?1-u.getY(i):u.getY(i);u.setXY(i,.5,.5+v*.5)}return this.put(g,'#000',x,y,z,{l:'ao',...o})}
  bx(w,h,d,c,x,y,z,o={}){return this.put(new T.BoxGeometry(w,h,d),c,x,y,z,o)}
  tubo(pts,r,c,o={}){return this.put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),o.n||24,r,o.q||8),c,0,0,0,o)}
  build(){const G=new T.Group();
    for(const k in this.l){const m=new T.Mesh(mergeGeometries(this.l[k]),mats[k]);const lit=!['glow','win','inn','vidro','ao'].includes(k);m.castShadow=m.receiveShadow=lit;if(k==='vidro')m.renderOrder=2;if(k==='ao'){m.renderOrder=1;mats.ao.map??=canvasTex(128,128,(x)=>{const q=x.createLinearGradient(0,0,0,64);q.addColorStop(0,'#1a0f0c00');q.addColorStop(1,'#1a0f0c48');x.fillStyle=q;x.fillRect(0,0,128,64);const e=x.createRadialGradient(64,96,2,64,96,32);e.addColorStop(0,'#1c101080');e.addColorStop(.5,'#1c101045');e.addColorStop(1,'#0c080800');x.fillStyle=e;x.fillRect(0,64,128,64)})};G.add(m)}
    return G}
}

/* ---------- texturas ---------- */
const loader=new T.TextureLoader();
export const tex=u=>{const t=loader.load(u);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
export const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.redraw=d=>{x.clearRect(0,0,w,h);d(x,w,h);t.needsUpdate=true};return t};
const fit=(x,s,max,size,f='900 #px Rubik,sans-serif')=>{do{x.font=f.replace('#',size);size-=4}while(x.measureText(s).width>max&&size>12)};
export const plane=(w,h,map,o={})=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,transparent:true,roughness:.5,emissive:'#fff',emissiveMap:map,emissiveIntensity:o.e??.25,side:o.side||T.FrontSide,alphaTest:.05}));return m};
let logoT;export const logo=()=>logoT??=tex('img/logo.webp');
export const LOGO=.628;
export const logoPlane=(w,e)=>plane(w,w*LOGO,logo(),{e});

// logo com espessura: camadas empilhadas atrás da arte original
export function logo3D(w){const G=new T.Group(),g=new T.PlaneGeometry(w,w*LOGO);
  const side=new T.MeshBasicMaterial({color:'#6d0a10',map:logo(),alphaTest:.5});
  side.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec4 q=texture2D(map,vMapUv);diffuseColor.a=q.a;')};
  for(let i=1;i<=26;i++){const m=new T.Mesh(g,side);m.position.z=-i*w*.0045;G.add(m)}
  G.add(new T.Mesh(g,new T.MeshBasicMaterial({map:logo(),transparent:true,alphaTest:.3})));return G}

/* ---------- moto com entregador ---------- */
const perfil=(pts,d,b=.03,curva=6)=>{const h=new T.Shape();h.moveTo(...pts[0]);for(const q of pts.slice(1))q.length===2?h.lineTo(...q):q.length===4?h.quadraticCurveTo(...q):h.bezierCurveTo(...q);h.closePath();const g=new T.ExtrudeGeometry(h,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:curva});g.translate(0,0,-d/2+b);return toCreasedNormals(g,.7)};
export function moto(){
  const G=new T.Group(),k=new Kit(),Cr='#d9dbde',BK='#17161a',R='#b3121b';
  // chassi, balança e amortecedores
  k.tubo([[.5,.98,0],[.3,.72,0],[.16,.36,0],[-.1,.3,0]],.022,BK,{l:'dark'}).tubo([[.48,.92,0],[.1,.8,0],[-.35,.78,0],[-.72,.84,0]],.022,BK,{l:'dark'});
  for(const z of[-.1,.1]){k.tubo([[-.12,.38,z],[-.4,.36,z],[-.68,.345,z*1.1]],.021,BK,{l:'dark'}).limb([-.66,.38,z*1.35],[-.5,.78,z*1.25],.018,Cr,{l:'metal'});for(let i=0;i<8;i++)k.tor(.034,.008,'#c9ccd0',-.645+i*.016,.43+i*.04,z*1.33,{rx:PI/2,ry:.35,q:12,l:'metal'});
    k.limb([.7,.345,z],[.545,.78,z],.019,BK,{l:'dark'}).limb([.555,.75,z],[.47,1.0,z],.0165,Cr,{l:'metal'})}
  // motor com aletas, escapamento, pedal e corrente
  k.cyl(.125,.125,.25,'#8f9297',-.02,.4,0,{rx:PI/2,l:'metal',q:26}).cyl(.1,.1,.285,'#74777c',-.02,.4,0,{rx:PI/2,l:'dark',q:26}).box(.34,.17,.19,'#85888d',.02,.37,0,{l:'dark',r:.05,q:2}).cyl(.07,.07,.27,'#a5a8ac',.13,.38,0,{rx:PI/2,l:'metal',q:22});
  for(let i=0;i<9;i++)k.bx(.185-.004*i,.011,.17,'#5c5f64',.11+i*.0085,.49+i*.023,0,{l:'dark',rz:-.35});k.box(.15,.07,.15,'#3d4045',.2,.72,0,{l:'dark',rz:-.35,r:.02}).cyl(.045,.045,.09,BK,.02,.66,0,{rz:PI/2,l:'dark'});
  k.tubo([[.25,.66,.05],[.37,.56,.08],[.34,.34,.11],[.12,.235,.135],[-.18,.25,.15]],.021,Cr,{l:'metal',n:40}).put(new T.CylinderGeometry(.05,.036,.56,20),Cr,-.5,.335,.165,{rz:PI/2-.24,l:'metal'}).cyl(.036,.036,.02,BK,-.775,.402,.165,{rz:PI/2-.24,l:'dark'}).box(.3,.045,.02,BK,-.44,.345,.217,{l:'dark',rz:-.24,r:.008});
  k.box(.62,.05,.02,'#2a2a2e',-.38,.37,-.125,{l:'dark',r:.01}).limb([-.02,.3,-.27],[-.02,.3,.27],.013,BK,{l:'dark'});for(const z of[-.27,.27])k.box(.07,.022,.1,'#111',-.02,.31,z,{r:.008});
  // tanque, banco, laterais e rabeta
  k.put(perfil([[-.17,.0],[-.2,.1,-.13,.17],[0,.235,.16,.2],[.3,.16,.28,.05],[.24,-.02,.12,-.03]],.27,.06,10),R,.2,.8,0,{l:'gloss'}).cyl(.032,.032,.02,Cr,.24,1.022,0,{l:'metal',rz:-.1}).put(perfil([[-.1,.0],[.0,.075,.13,.05],[.1,-.0]],.276,.012),'#f4f4f2',.17,.845,0,{l:'gloss'});
  k.put(perfil([[-.5,.05],[-.5,.13,-.36,.125],[-.1,.1,.1,.09],[.16,.07,.15,.0],[-.1,-.03,-.48,.03]],.27,.045,8),'#1b1a1d',-.16,.83,0,{}).put(perfil([[-.16,-.12],[-.2,.06],[.14,.05],[.1,-.1]],.22,.02),R,-.2,.74,0,{l:'gloss'}).put(perfil([[-.28,.03],[-.32,.1],[.18,.07],[.16,-.05]],.19,.025),R,-.5,.8,0,{l:'gloss'});
  // para-lamas
  k.put(new T.TorusGeometry(.345,.05,8,26,1.75),R,.7,.345,0,{rz:.75,s:[1,1,1.25],l:'gloss'}).put(new T.TorusGeometry(.355,.05,8,26,1.5),BK,-.68,.345,0,{rz:1.05,s:[1,1,1.5],l:'dark'}).box(.03,.16,.15,BK,-.985,.52,0,{rz:-.25,l:'dark',r:.01}).box(.014,.13,.19,'#e9e9e6',-1.005,.6,0,{rz:-.25,r:.006}).box(.05,.07,.15,'#ff2a1c',-.93,.78,0,{l:'glow',r:.02});
  // farol, painel, guidão, retrovisores e setas
  k.ball(.1,R,.56,.96,0,{l:'gloss',s:[.9,1,1.05],q:26,q2:18}).cyl(.088,.088,.03,Cr,.645,.955,0,{rz:PI/2,l:'metal',q:28}).cyl(.078,.078,.034,'#fff3cf',.65,.955,0,{rz:PI/2,l:'glow',q:28}).box(.07,.05,.2,BK,.5,1.07,0,{rz:.5,l:'dark',r:.02});
  for(const z of[-.055,.055])k.cyl(.042,.042,.02,'#f2f2ee',.497,1.1,z,{rz:.5,q:20}).tor(.043,.006,Cr,.492,1.112,z,{rx:PI/2,ry:-.5,l:'metal',q:20});
  k.tubo([[.3,1.1,-.37],[.38,1.13,-.24],[.47,1.05,-.07],[.47,1.05,.07],[.38,1.13,.24],[.3,1.1,.37]],.013,Cr,{l:'metal',n:40});
  for(const z of[-1,1]){k.limb([.285,1.095,z*.4],[.335,1.115,z*.29],.02,'#111').limb([.35,1.115,z*.33],[.4,1.08,z*.22],.006,Cr,{l:'metal'}).limb([.385,1.13,z*.22],[.34,1.33,z*.31],.0065,BK,{l:'dark'}).put(new T.SphereGeometry(.058,18,12),BK,.335,1.36,z*.325,{s:[.3,.75,1.1],l:'dark'}).put(new T.CircleGeometry(.052,20),'#a8bccb',.316,1.36,z*.325,{ry:-PI/2,s:[1.1,.75,1],l:'metal'}).limb([.55,.9,z*.09],[.55,.9,z*.17],.008,BK,{l:'dark'}).ball(.027,'#ff9a1f',.55,.9,z*.18,{l:'glow',s:[1,.8,1.3]}).ball(.025,'#ff9a1f',-.84,.79,z*.15,{l:'glow',s:[1,.8,1.3]})}
  // bagageiro e baú térmico
  for(const z of[-.13,.13])k.limb([-.42,.96,z],[-.98,.97,z],.012,BK,{l:'dark'}).limb([-.9,.97,z],[-.72,.84,z*.7],.01,BK,{l:'dark'});for(let i=0;i<4;i++)k.limb([-.5-.15*i,.97,-.2],[-.5-.15*i,.97,.2],.009,BK,{l:'dark'});
  k.sombra(2.3,.75,-.05,0,.014);
  G.add(k.build());
  // rodas de liga com disco de freio
  G.userData.w=[.7,-.68].map((x,f)=>{const w=new Kit(),pr=[];for(let i=0;i<=14;i++){const a=-PI*.62+i/14*PI*1.24;pr.push(new T.Vector2(.29+Math.cos(a)*.053,Math.sin(a)*(f?.058:.046)))}
    w.put(new T.LatheGeometry(pr,44),'#1a191b',0,0,0,{rx:PI/2}).tor(.262,.013,'#2b2b2f',0,0,.022,{l:'dark',q:44}).tor(.262,.013,'#2b2b2f',0,0,-.022,{l:'dark',q:44}).put(new T.CylinderGeometry(.262,.262,.045,40,1,true),'#37373c',0,0,0,{rx:PI/2,l:'dark'}).cyl(.045,.045,.15,'#8d9095',0,0,0,{rx:PI/2,l:'metal'}).put(new T.RingGeometry(.06,.115,36),'#c6c9cd',0,0,.06,{l:'metal'}).put(new T.RingGeometry(.06,.115,36),'#c6c9cd',0,0,-.06,{l:'metal',ry:PI});
    for(let i=0;i<6;i++){const a=i*PI/3;w.box(.21,.03,.028,'#2f2f34',Math.cos(a)*.155,Math.sin(a)*.155,0,{rz:a,l:'dark',r:.01});}
    const g=w.build();g.position.set(x,.345,0);G.add(g);return g});
  G.userData.roll=d=>G.userData.w.forEach(w=>w.rotation.z-=d/.345);
  gente('entregador',g=>{g.position.set(-.16,0,0);g.rotation.y=PI/2;pilotar(g);G.add(g)});
  return G}

/* ---------- pessoas: personagens próprios em 3D suave, com esqueleto ---------- */
const GM={},PM={pano:new T.MeshPhysicalMaterial({vertexColors:true,roughness:.78,sheen:.55,sheenRoughness:.55,sheenColor:new T.Color('#fff')}),pele:new T.MeshPhysicalMaterial({vertexColors:true,roughness:.6,sheen:.25,sheenRoughness:.4,sheenColor:new T.Color('#ffb090')}),brilho:new T.MeshPhysicalMaterial({vertexColors:true,roughness:.2,clearcoat:1,clearcoatRoughness:.05})};
const bin=(t,K)=>new K(Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer);
function montar(j){const G=new T.Group(),B={},L=[];for(const[n,pai,p]of j.ossos){const b=new T.Bone();b.name=n==='Bip01'?n:'Bip01_'+n.replace(/ /g,'_');b.userData.p=p;const q=pai?B[pai].userData.p:[0,0,0];b.position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]);(pai?B[pai]:G).add(b);B[n]=b;L.push(b)}G.updateMatrixWorld(true);const sk=new T.Skeleton(L),c=new T.Color();
  for(const m of j.malhas){const g=new T.BufferGeometry(),q=bin(m.p,Int16Array),P=new Float32Array(q.length),C=bin(m.c,Uint8Array),K=new Float32Array(C.length);for(let i=0;i<q.length;i++)P[i]=q[i]/16000;for(let i=0;i<C.length;i+=3){c.setRGB(C[i]/255,C[i+1]/255,C[i+2]/255,T.SRGBColorSpace);K[i]=c.r;K[i+1]=c.g;K[i+2]=c.b}
    g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(bin(m.q,Int8Array),3,true));g.setAttribute('color',new T.BufferAttribute(K,3));g.setAttribute('skinIndex',new T.BufferAttribute(bin(m.i,Uint8Array),4));g.setAttribute('skinWeight',new T.BufferAttribute(bin(m.w,Uint8Array),4,true));g.setIndex(new T.BufferAttribute(bin(m.t,Uint16Array),1));
    const o=new T.SkinnedMesh(g,PM[m.mat]);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;G.add(o);o.bind(sk,new T.Matrix4())}return G}
const gente=(n,f)=>{(GM[n]??=fetch('gente/'+n+'.json').then(r=>r.json()).then(montar).catch(e=>{console.warn(e);return null})).then(m=>{if(!m)return;const g=cloneSkin(m),ol=g.getObjectByName('Bip01_Olhos'),sd=Math.random()*9;g.traverse(o=>{if(o.isSkinnedMesh)o.onBeforeRender=()=>{const t=(performance.now()/1000+sd)%4.3;ol.scale.y=t<.16?Math.max(.08,Math.abs(t-.08)/.08):1}});f(g)})};
export const carregado=()=>Promise.all(Object.values(GM));
const osso=(g,n)=>g.getObjectByName(('Bip01 '+n).replace(/ /g,'_'));
const qA=new T.Quaternion(),qB=new T.Quaternion(),vA=V(0,0,0),vB=V(0,0,0),vC=V(0,0,0);
function mirar(b,filho,alvo){b.updateWorldMatrix(true,true);b.getWorldPosition(vA);filho.getWorldPosition(vB).sub(vA).normalize();vC.copy(alvo).sub(vA).normalize();qA.setFromUnitVectors(vB,vC);b.getWorldQuaternion(qB);qA.multiply(qB);b.parent.getWorldQuaternion(qB);b.quaternion.copy(qB.invert().multiply(qA));b.updateWorldMatrix(false,true)}
function membro(a,b,c,alvo,polo){a.updateWorldMatrix(true,true);const A=a.getWorldPosition(V(0,0,0)),B=b.getWorldPosition(V(0,0,0)),D=c.getWorldPosition(V(0,0,0)),l1=A.distanceTo(B),l2=B.distanceTo(D),d=alvo.clone().sub(A),L=Math.min(d.length(),(l1+l2)*.998);d.normalize();const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),n=polo.clone().sub(A);n.addScaledVector(d,-n.dot(d)).normalize();mirar(a,b,A.clone().addScaledVector(d,x).addScaledVector(n,h));mirar(b,c,A.addScaledVector(d,L))}
function girar(b,ax,an){b.updateWorldMatrix(true,false);b.parent.getWorldQuaternion(qB);vA.copy(ax).applyQuaternion(qB.invert());b.quaternion.premultiply(qA.setFromAxisAngle(vA,an))}
function pilotar(g){ // coordenadas da pessoa: z para a frente, x para a esquerda
  const p=g.position.clone(),q=g.quaternion.clone();g.position.set(0,0,0);g.quaternion.identity();const O=n=>osso(g,n),B=O('');const X=V(1,0,0),raiz=g.getObjectByName('Bip01');raiz.position.y=.9;raiz.position.z=.015;
  
  // mochila térmica
  const k=new Kit(),by=1.235,bz=-.335;k.box(.45,.47,.35,'#C8102E',0,by,bz,{r:.045,q:4,l:'nylon'}).box(.465,.03,.365,'#26262b',0,by+.17,bz,{r:.014,q:2}).box(.47,.03,.37,'#26262b',0,by-.215,bz,{r:.014,q:2}).box(.4,.018,.01,'#f2f2ee',0,by-.17,bz-.176,{r:.004}).box(.12,.035,.03,'#26262b',0,by+.245,bz,{r:.012,q:2});for(const q of[-1,1])k.tubo([[q*.1,by+.13,bz+.17],[q*.108,1.392,-.07],[q*.112,1.385,.03],[q*.112,1.27,.118],[q*.125,1.13,.1],[q*.15,1.06,.0],[q*.14,1.06,bz+.17]],.0165,'#26262b',{n:40,q:10});
  const mc=k.build();for(const[x,z,ro]of[[0,bz-.181,PI],[.229,bz,PI/2],[-.229,bz,-PI/2]]){const p=logoPlane(x?.28:.38,.12);p.position.set(x,by-.015,z);p.rotation.y=ro;mc.add(p)}g.add(mc);g.updateMatrixWorld(true);O('Spine2').attach(mc);
  girar(O('Spine'),X,.2);girar(O('Spine1'),X,.14);girar(O('Spine2'),X,.1);girar(O('Neck'),X,-.2);girar(O('Head'),X,-.16);girar(O('Head'),V(0,1,0),.16);
  for(const[L,s]of[['L',1],['R',-1]]){membro(O(L+' Thigh'),O(L+' Calf'),O(L+' Foot'),V(s*.235,.41,.08),V(s*.5,.9,1.2));membro(O(L+' UpperArm'),O(L+' Forearm'),O(L+' Hand'),V(s*.365,1.15,.375),V(s*.95,.8,.0));
    const ft=O(L+' Foot'),to=O(L+' Toe0');if(to)mirar(ft,to,V(s*.25,.31,.3))}
  g.position.copy(p);g.quaternion.copy(q)}

const QUEM=['p1','lojista','p2','cliente','p3','p4'];
export function person(i=0,o={}){ // olha para +x
  const G=new T.Group(),nm=QUEM[i%6],mu=nm==='lojista'||nm==='p2'||nm==='p4';let S=null,pend=null;
  {const k=new Kit();k.sombra(.75,.6,0,0,.012);G.add(k.build())}
  const X=V(1,0,0),Z=V(0,0,1),Y=V(0,1,0);
  gente(nm,g=>{g.rotation.y=PI/2;G.add(g);const w=new T.Group();w.position.copy(G.position);g.updateMatrixWorld(true);
    const Gi=G.getWorldQuaternion(new T.Quaternion()).multiply(g.quaternion).invert(),J={};
    for(const[a,n]of Object.entries({b:'',p:'Pelvis',s:'Spine',s1:'Spine1',s2:'Spine2',n:'Neck',h:'Head',tl:'L Thigh',tr:'R Thigh',cl:'L Calf',cr:'R Calf',fl:'L Foot',fr:'R Foot',ul:'L UpperArm',ur:'R UpperArm',el:'L Forearm',er:'R Forearm',hl:'L Hand',hr:'R Hand'})){const b=n?osso(g,n):g.getObjectByName('Bip01');if(!b)continue;const P=Gi.clone().multiply(b.parent.getWorldQuaternion(new T.Quaternion()));J[a]={b,q0:b.quaternion.clone(),P,Pi:P.clone().invert(),y:b.position.y}}
    if(o.bag){const k=new Kit();k.box(.25,.3,.15,'#c79a63',0,0,0,{r:.008,l:'nylon'}).box(.252,.045,.152,'#a90f18',0,-.09,0,{r:.006});for(const z of[-.05,.05])k.tubo([[-.07,.14,z],[-.05,.25,z*.5],[.05,.25,z*.5],[.07,.14,z]],.005,'#8a6238',{n:12,q:5});const c=k.build(),l=logoPlane(.16,.1);l.position.set(0,.035,.079);c.add(l);const H=J.hl.b;c.position.copy(H.getWorldPosition(V(0,0,0)));c.userData.h=H;S_bag=c;G.add(c);J.bag=c}
    S=J;if(pend)pend()});
  let S_bag=null;const q=new T.Quaternion(),q2=new T.Quaternion();
  const R=(a,...rs)=>{const j=S[a];if(!j)return;q.identity();for(const[ax,an]of rs)q.premultiply(q2.setFromAxisAngle(ax,an));j.b.quaternion.copy(j.Pi).multiply(q).multiply(j.P).multiply(j.q0)};
  const aL=.57,eixo=s=>V(Math.cos(.72),Math.sin(.72)*s,0);const EL=eixo(1),ER=eixo(-1);
  const fim=()=>{if(S.bag){const p=S.hl.b.getWorldPosition(vA);G.worldToLocal(p);S.bag.position.set(p.x,p.y-.34,p.z);S.bag.rotation.y=PI/2}};
  const walk=(t,f=1)=>{const a=t*6.4,s=Math.sin(a),c=Math.cos(a),A=.44*f*(mu?.9:1);
    R('tl',[X,-A*s-.03]);R('tr',[X,A*s-.03]);R('cl',[X,.1+.95*f*Math.max(0,c)**1.4]);R('cr',[X,.1+.95*f*Math.max(0,-c)**1.4]);R('fl',[X,-.1-.22*s]);R('fr',[X,-.1+.22*s]);
    R('p',[Y,s*.07]);R('s',[Y,-s*.06],[X,.03]);R('s1',[Y,-s*.05]);R('s2',[Y,-s*.05]);R('n',[Y,s*.05]);R('h',[X,.02]);
    R('ul',[Z,-aL],[X,(o.bag?.1:.42)*s*f]);R('ur',[Z,aL],[X,-.42*s*f]);R('el',[EL,o.bag?-.15:-.22-.2*Math.max(0,-s)]);R('er',[ER,-.22-.2*Math.max(0,s)]);
    S.b.b.position.y=S.b.y-.018+.02*Math.abs(c);fim()};
  const idle=(t,w,tel)=>{const b=Math.sin(t*1.5+i),m=Math.sin(t*.55+i*2);
    R('p',[Z,.022*m]);R('tl',[Z,.02-.022*m],[X,-.02]);R('tr',[Z,-.05-.022*m],[X,-.05]);R('cl',[X,.03]);R('cr',[X,.11]);R('fl');R('fr',[X,-.05]);R('s',[Z,-.018*m],[X,.012*b]);R('s1',[X,.014*b]);R('s2',[X,.01*b]);R('n',[Y,.14*m]);R('h',[Y,.16*m],[X,tel?.32:.03*b]);
    if(tel){R('ul',[Z,-aL*.95],[X,-.5]);R('el',[EL,-1.55])}else{R('ul',[Z,-aL*.97],[X,.02*b]);R('el',[EL,-.16-.02*b])}
    if(w){R('ur',[Z,-1.0],[X,-.25]);R('er',[Z,-1.05+Math.sin(t*6)*.34])}else{R('ur',[Z,aL*.97],[X,-.02*b]);R('er',[ER,-.2])}
    S.b.b.position.y=S.b.y-.004;fim()};
  G.userData.walk=(t,f)=>{if(S)walk(t,f);else pend=()=>walk(t,f)};G.userData.idle=(t,w,tel)=>{if(S)idle(t,w,tel);else pend=()=>idle(t,w,tel)};return G}

/* ---------- lojas ---------- */
export const TYPES=[['Restaurantes',C.red,C.cream],['Lanchonetes',C.org,C.cream],['Pizzarias','#2f7d3a',C.cream],['Hamburguerias',C.yel,C.red],['Açaí','#6a2c86','#f6e7ff'],['Marmitas',C.dark,C.yel],
 ['Mercados','#2f7d3a',C.yel],['Bebidas','#1f6fa8',C.cream],['Farmácias','#1c8f8a',C.white],['Pet shops','#e0682f','#ffe6c9'],['Gás','#225a96',C.yel],['Outras lojas',C.red,C.yel]];
const PI=Math.PI;
// objeto que fica em cima da loja
export const PROPS=[
 k=>k.cyl(.95,.95,.09,C.white,0,.06,0,{q:36}).put(new T.SphereGeometry(.76,30,14,0,PI*2,0,PI/2),'#dfe3e8',0,.12,0,{l:'metal'}).ball(.1,C.yel,0,.93,0,{l:'gloss'}),
 k=>{k.limb([-.7,.42,0],[.7,.42,0],.3,'#e2a050').limb([-.85,.6,0],[.85,.6,0],.17,'#b8341f',{l:'gloss'});for(let i=0;i<9;i++)k.ball(.07,'#ffd02e',-.72+i*.18,.78,i%2?.07:-.07)},
 k=>{k.put(new T.CylinderGeometry(1.25,1.25,.16,24,1,false,-.42,.84),'#ffcf4d',0,1.3,0,{rx:PI/2}).put(new T.TorusGeometry(1.25,.13,10,20,.84),'#cf8434',0,1.3,0,{rz:-PI/2-.42});
   for(const[x,y]of[[0,.25],[-.22,-.1],[.24,-.08],[.02,-.02]].slice(0,3))k.cyl(.13,.13,.06,'#c92a1d',x,y+.55,.09,{rx:PI/2})},
 k=>{k.cyl(.72,.66,.24,'#d98f3e',0,.15,0,{q:30}).cyl(.78,.78,.1,C.leaf,0,.32,0,{q:12}).cyl(.74,.74,.18,'#6b3018',0,.45,0,{q:30}).box(1.1,.05,1.1,'#ffc62e',0,.57,0,{ry:.5}).cyl(.72,.72,.08,'#d3321f',0,.63,0,{q:30}).put(new T.SphereGeometry(.76,30,12,0,PI*2,0,PI/2),'#e2a050',0,.67,0,{s:[1,.72,1]});
   for(let i=0;i<12;i++){const a=i*2.4,r=.14+.035*i;k.ball(.035,C.cream,Math.cos(a)*r,.67+.55*Math.sqrt(1-(r/.76)**2),Math.sin(a)*r)}},
 k=>{k.cyl(.62,.42,1,'#f6e7ff',0,.5,0,{q:30}).cyl(.64,.6,.16,'#6a2c86',0,.95,0,{q:30}).ball(.55,'#4b1a63',0,1.05,0,{s:[1,.75,1],l:'gloss'});for(let i=0;i<5;i++)k.cyl(.15,.15,.06,'#ffe08a',Math.cos(i*1.26)*.36,1.36,Math.sin(i*1.26)*.36,{rx:.5*Math.sin(i*1.26),rz:-.5*Math.cos(i*1.26)});k.limb([.2,1.1,0],[.55,2,0],.035,C.red)},
 k=>{k.box(1.7,.5,1.2,'#d9dde2',0,.28,0,{l:'metal',r:.1,q:2}).box(1.55,.1,.48,C.white,0,.55,.28).box(.7,.12,.48,'#5a2c17',-.42,.56,-.28).box(.7,.12,.48,C.leaf,.42,.56,-.28).ball(.17,'#d3321f',.5,.64,-.28).ball(.24,'#fff',-.3,.6,.28,{s:[1,.3,.8]}).ball(.1,'#ffc62e',-.3,.66,.28)},
 k=>{k.box(1.1,1,.7,'#d8a66a',0,.5,0).box(1.16,.08,.76,'#c08d50',0,1,0);k.ball(.24,'#d3321f',-.28,1.18,.05,{l:'gloss'}).ball(.22,C.yel,.05,1.2,-.1).cyl(.1,.14,.7,'#fff',.33,1.35,.08).cyl(.09,.09,.1,'#1f6fa8',.33,1.74,.08);for(let i=0;i<4;i++)k.ball(.16,C.leaf,-.02+.08*i,1.3+.07*(i%2),-.2)},
 k=>{for(const[x,c]of[[-.5,'#7a3f12'],[0,'#2f7d3a'],[.5,'#d3321f']])k.cyl(.19,.2,.9,c,x,.48,0,{l:'gloss'}).cyl(.07,.18,.32,c,x,1.08,0,{l:'gloss'}).cyl(.08,.08,.1,C.yel,x,1.28,0).cyl(.205,.205,.3,C.cream,x,.5,0);k.box(1.6,.28,.56,C.red,0,.15,0)},
 k=>k.box(.44,1.3,.34,'#fff',0,.72,0,{l:'gloss'}).box(1.3,.44,.34,'#fff',0,.72,0,{l:'gloss'}).box(.3,1.14,.4,'#1c8f8a',0,.72,0,{l:'gloss'}).box(1.14,.3,.4,'#1c8f8a',0,.72,0,{l:'gloss'}),
 k=>{k.ball(.42,C.white,0,.5,0,{s:[1.15,.9,.45]});for(const[x,y]of[[-.56,.9],[-.2,1.2],[.2,1.2],[.56,.9]])k.ball(.19,C.white,x,y,0,{s:[.85,1.1,.6]})},
 k=>k.cyl(.46,.46,.9,'#225a96',0,.62,0,{q:28,l:'gloss'}).ball(.46,'#225a96',0,1.05,0,{s:[1,.5,1],l:'gloss'}).cyl(.36,.36,.16,'#1a406c',0,.1,0).cyl(.3,.3,.3,C.yel,0,1.36,0,{q:14}).cyl(.08,.08,.5,C.metal,0,1.4,0,{l:'metal'}),
 k=>k.box(1.05,1.05,.6,C.red,0,.55,0,{r:.07}).tor(.24,.045,C.yel,0,1.06,.16,{arc:PI}).tor(.24,.045,C.yel,0,1.06,-.16,{arc:PI}).box(.5,.16,.64,C.yel,0,.58,0).box(.16,.5,.64,C.yel,0,.58,0)
];
// fachada real: pilares, vitrine de vidro com a loja montada por dentro, toldo de lona e detalhes
const TOM={'#c4151c':'#8f1c20','#8e0d14':'#701318','#ffb020':'#c98a1c','#ff8a00':'#b8641a','#2f7d3a':'#2c5a3a','#6a2c86':'#4f2a62','#1f6fa8':'#24526f','#1c8f8a':'#24625f','#e0682f':'#a24d28','#225a96':'#26486d'};
const sobrio=c=>c==='#c4151c'||c==='#8e0d14'?'#C8102E':c;
export function shopfront(k,o={}){
  const w=o.w||5,h=o.h||3.5,d=o.d||3.6,a=sobrio(o.a||C.red),b=o.b&&o.b!==C.yel?'#fffaf1':'#ffc043',wall=o.wall||C.cream,AL='#2d2d34',H=2.42,S=.42,P=2.3,n0=(o.h||3.5)*10|0;
  const dL=w/2-1.5,dR=w/2-.42,wL=-w/2+.36,wR=dL-.22,wx=(wL+wR)/2,ww=wR-wL,dx=(dL+dR)/2,dw=dR-dL;
  const R=(W,Hh,D,c,x,y,z,l='reboco')=>k.bx(W,Hh,D,c,x,y,z,{l});
  // paredes
  R(w,h,d-P,wall,0,h/2,-P-(d-P)/2);R(w,h-H-.02,P,wall,0,H+.02+(h-H-.02)/2,-P/2);for(const q of[-1,1])R(.14,H,P,wall,q*(w/2-.07),H/2,-P/2);
  R(wL+w/2,H+.02,.22,wall,(wL-w/2)/2,H/2,-.11);R(dL-wR,H+.02,.22,wall,(dL+wR)/2,H/2,-.11);R(w/2-dR,H+.02,.22,wall,(dR+w/2)/2,H/2,-.11);R(ww,S,.22,'#8d857c',wx,S/2,-.11,'calcada');
  k.bx(w+.02,.3,.03,'#6d655f',0,.15,.012,{l:'calcada'});
  // platibanda, pingadeira e calha
  k.box(w+.12,.1,.3,'#d8d0c2',0,h+.03,-.08,{r:.015,l:'reboco'}).bx(w,.06,d-.1,'#8b8680',0,h+.0,-d/2,{l:'calcada'}).cyl(.035,.035,h-.1,'#cfc9be',w/2-.08,h/2,.05,{q:10});
  if(0)k.box(.78,.5,.3,'#dedcd6',-w/2+.8,h-.38,.16,{r:.03}).tor(.17,.012,'#8e8e8c',-w/2+.72,h-.38,.315,{l:'dark',q:24}).cyl(.15,.15,.01,'#3b3b3d',-w/2+.72,h-.38,.31,{rx:PI/2,l:'dark'});
  // interior
  const I=(W,Hh,D,c,x,y,z)=>k.bx(W,Hh,D,c,x,y,z,{l:'inn'}),iw=w-.28,tom=[['#f0d9b0','#8a5a34'],['#e9e2d2','#6b4a32'],['#dfe6e0','#57483c']][n0%3];
  I(iw,.02,P,'#b99f7e',0,.02,-P/2);I(iw,.03,P,'#f4ead4',0,H-.0,-P/2);I(iw,H,.03,tom[0],0,H/2,-P+.02);I(.02,H,P,tom[0],-iw/2+.0,H/2,-P/2);I(.02,H,P,tom[0],iw/2,H/2,-P/2);
  const pc=['#e2574c','#ffc857','#5fae7b','#fff1d6','#5a93c4','#f2935c','#b98ac9'];for(let y=0;y<4;y++){const Y=.62+y*.45;I(iw-.5,.03,.3,tom[1],-.1,Y,-P+.2);const m=Math.round((iw-.7)/.17);for(let j=0;j<m;j++){const q=(Math.floor(j/2)*3+y*5+n0)%7,t=.14+((j*5+y*3+n0)%5)*.045;if((j+y*2)%5<4)I(.1+.01*(q%3),t,.11,pc[q],-iw/2+.34+j*.17,Y+.015+t/2,-P+.2)}}
  I(ww*.62,.86,.5,tom[1],wx+.1,.43,-1.25);I(ww*.66,.05,.56,'#efe6d6',wx+.1,.88,-1.25);I(.3,.22,.24,'#26262a',wx+ww*.25,1.02,-1.25);I(.2,.16,.02,'#8fc6e8',wx+ww*.25,1.04,-1.12);
  for(let j=0;j<4;j++)I(.15,.1+.03*(j%2),.15,pc[(j*3+n0)%7],wx-ww*.2+j*.2,.96,-1.2);
  for(const q of[-.3,.05,.38]){const X=wx+q*ww;k.cyl(.004,.004,.42,'#222',X,H-.2,-.75,{q:5,l:'inn'}).cyl(.03,.12,.12,'#2b2622',X,H-.45,-.75,{q:18,l:'inn'}).ball(.055,'#fff3cf',X,H-.52,-.75,{l:'glow',q:12,q2:8})}
  for(const q of[-.3,.3])k.bx(.9,.02,.12,'#fffaf0',q*w,H-.03,-1.5,{l:'glow'});
  if(o.mostra)o.mostra(wx,ww,S);
  // esquadrias e vidros
  const f=(W,Hh,x,y,D=.07)=>k.bx(W,Hh,D,AL,x,y,-.1,{l:'dark'});for(const y of[S+.02,H-.02])f(ww,.05,wx,y);for(let j=0;j<4;j++)f(.045,H-S,wL+.02+j*(ww-.04)/3,(H+S)/2);f(ww,.04,wx,2.0);
  f(dw,.05,dx,H-.02);f(.05,H,dL+.025,H/2);f(.05,H,dR-.025,H/2);f(.07,H-.1,dL+.1,H/2-.03,.05);f(.07,H-.1,dR-.1,H/2-.03,.05);f(dw-.1,.1,dx,.08,.05);f(dw-.1,.05,dx,1.05,.05);
  k.cyl(.014,.014,.5,'#d7d9dc',dL+.17,1.15,-.03,{l:'metal',q:12});for(const y of[.95,1.35])k.cyl(.01,.01,.05,'#d7d9dc',dL+.17,y,-.055,{rx:PI/2,l:'metal',q:8});
  k.put(new T.PlaneGeometry(ww,H-S),'#fff',wx,(H+S)/2,-.085,{l:'vidro'}).put(new T.PlaneGeometry(dw-.1,H-.1),'#fff',dx,H/2,-.085,{l:'vidro'});
  k.box(ww+.1,.05,.3,'#b9b0a2',wx,S+.0,-.03,{r:.012,l:'calcada'}).bx(dw+.3,.1,.4,'#a9a196',dx,.05,.18,{l:'calcada'}).bx(dw-.1,.015,.5,'#4a4440',dx,.108,.2,{l:'nylon'});
  // toldo de lona esticada
  if(!o.semToldo){const n=Math.round(w/.3),s=w/n,AW=.95,ang=.36;for(let i=0;i<n;i++){const c=i%2?b:a,x=-w/2+s*(i+.5);k.bx(s+.002,.014,AW,c,x,2.66,AW/2*Math.cos(ang)+.0,{rx:ang,l:'reboco'}).bx(s+.002,.2,.012,c,x,2.4,AW*Math.cos(ang)+.005,{l:'reboco'})}
    for(const q of[-1,1]){k.limb([q*(w/2-.06),2.1,.04],[q*(w/2-.06),2.47,AW*Math.cos(ang)-.03],.011,'#8b8d90',{l:'metal'});k.put(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(q>0?[0,2.83,0,0,2.48,AW*Math.cos(ang),0,2.48,0]:[0,2.83,0,0,2.48,0,0,2.48,AW*Math.cos(ang)],3)).setAttribute('normal',new T.Float32BufferAttribute([q,0,0,q,0,0,q,0,0],3)).setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1],2)),a,q*w/2,0,0,{l:'reboco'})}
    k.faixa(w,.55,0,2.14,.006)}
  // arandela e escurecidos
  for(const X of[wL-.16,(dL+wR)/2])k.box(.08,.2,.09,'#2a2a2c',X,1.95,.05,{r:.02,l:'dark'}).bx(.05,.1,.02,'#ffe6ad',X,1.94,.1,{l:'glow'});
  k.faixa(w,.5,0,.25,.03,{inv:1}).put(new T.PlaneGeometry(w,.9).applyMatrix4(new T.Matrix4()),'#000',0,.0,.0,{l:'ao',s:[0,0,0]});
  if(0)k.cyl(.5,.44,.75,'#2f6f9f',w*.2,h+.55,-d+.9,{q:26}).cyl(.53,.53,.06,'#3a7fb0',w*.2,h+.95,-d+.9,{q:26}).bx(1.2,.14,1.2,'#8b8680',w*.2,h+.1,-d+.9,{l:'calcada'});
  return k}
export const signTex=(name,bg='#f4a71d',fg=C.ink)=>{const d=n=>(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';fit(x,n,w-90,150);x.fillText(n,w/2,h/2+8)};
  const t=canvasTex(1024,220,d(name));t.set=n=>t.redraw(d(n));return t};
// a loja do parceiro: nome no letreiro e tipo trocam ao vivo
const PLACA=['Restaurante','Lanchonete','Pizzaria','Hamburgueria','Açaí','Marmitaria','Mercado','Bebidas','Farmácia','Pet shop','Gás','Loja'];
export function shop(name='Sua loja aqui',type=0){
  const G=new T.Group(),t=signTex(name),sign=new T.Mesh(new T.PlaneGeometry(4.5,.967),new T.MeshStandardMaterial({map:t,roughness:.32,emissive:'#fff',emissiveMap:t,emissiveIntensity:.3}));
  const F=new Kit();F.box(4.66,1.1,.14,'#26262a',0,0,-.085,{r:.02,l:'dark'});for(const x of[-1.5,0,1.5])F.tubo([[x,.55,-.05],[x,.78,.12],[x,.76,.42]],.014,'#2a2a2c',{l:'dark',n:14}).cyl(.03,.085,.1,'#2a2a2c',x,.73,.44,{rx:-.4,l:'dark'}).ball(.04,'#fff3cf',x,.69,.45,{l:'glow',q:10,q2:8});
  const fr=F.build();fr.add(sign);fr.position.set(0,3.42,.16);G.add(fr);
  // placa lateral e adesivo de parceiro do Mais Delivery
  const L=new Kit();L.limb([2.34,2.24,.02],[2.34,2.24,.66],.014,'#2a2a2c',{l:'dark'}).box(.05,.5,.5,'#f7f4ee',2.34,1.94,.38,{r:.02}).box(.035,.54,.54,'#26262a',2.34,1.94,.38,{r:.02,l:'dark'});G.add(L.build());for(const q of[1,-1]){const p=logoPlane(.43,.45);p.position.set(2.34+q*.028,1.94,.38);p.rotation.y=q*PI/2;G.add(p)}
  const ad=plane(.62,.62,canvasTex(256,256,(x)=>{x.fillStyle='#fff';x.beginPath();x.arc(128,128,126,0,7);x.fill();x.fillStyle=C.red;x.font='800 30px "DM Sans",sans-serif';x.textAlign='center';x.fillText('Peça pelo app',128,206);const im=new Image();im.onload=()=>{x.drawImage(im,34,58,188,118);ad.material.map.needsUpdate=true};im.src='img/logo.webp'}),{e:.35});ad.position.set(.18,1.05,-.072);G.add(ad);
  const pt=canvasTex(256,384,()=>{}),pinta=i=>pt.redraw((x)=>{x.fillStyle='#1f2422';x.fillRect(0,0,256,384);x.strokeStyle='#8a6238';x.lineWidth=18;x.strokeRect(9,9,238,366);x.fillStyle='#fff';x.textAlign='center';fit(x,PLACA[i],200,44,'800 #px "DM Sans",sans-serif');x.fillText(PLACA[i],128,86);x.fillStyle='#f4b43c';x.font='700 30px "DM Sans",sans-serif';x.fillText('Aberto',128,150);x.fillStyle='#e8e4da';x.font='500 26px "DM Sans",sans-serif';x.fillText('Peça pelo',128,226);x.fillText('Mais Delivery',128,262);x.fillStyle='#f4b43c';x.fillRect(58,300,140,5)});
  const cav=new T.Mesh(new T.PlaneGeometry(.56,.84),new T.MeshStandardMaterial({map:pt,roughness:.8}));cav.position.set(-2.05,.47,.98);cav.rotation.set(-.17,.25,0);cav.castShadow=true;G.add(cav);{const k=new Kit();k.bx(.56,.84,.02,'#7a5530',-2.06,.46,.95,{rx:-.17,ry:.25}).sombra(.9,.7,-2.05,.9);G.add(k.build())}
  const cache={};let cur;G.userData.prop=new T.Object3D();
  G.userData.type=i=>{if(cur)cur.visible=false;pinta(i);if(!cache[i]){const k=new Kit();
      shopfront(k,{h:3.98,a:TYPES[i][1],b:C.cream,wall:['#e6d3b4','#dcc6a6','#e8dcc6'][i%3],mostra:(x,ww,y)=>{k.bx(.95,.34,.4,'#6b4a32',x-ww*.24,y+.19,-.42,{l:'inn'});const m=k.m.clone();k.m=m.clone().multiply(new T.Matrix4().compose(V(x-ww*.24,y+.36,-.42),new T.Quaternion(),V(.36,.36,.36)));k.only='inn';PROPS[i](k);k.only=null;k.m=m}});
      const g=k.build();cache[i]=g;G.add(g)}cur=cache[i];cur.visible=true};
  G.userData.name=n=>t.set(n);G.userData.type(type);return G}
// árvore de copa com folhas recortadas
export function tree(k,s=1){const H=1.75*s,cy=2.75*s;k.put(new T.CylinderGeometry(.075*s,.125*s,H,10),'#8a7a68',0,H/2,0,{l:'casca'}).sombra(2.6*s,2.6*s,0,0);
  for(let i=0;i<6;i++){const a=i*1.05+.3,r=(.75+.2*(i%2))*s;k.tubo([[0,H*.82,0],[Math.cos(a)*r*.4,H+.35*s,Math.sin(a)*r*.4],[Math.cos(a)*r,cy+.1*s*(i%3),Math.sin(a)*r]],.032*s,'#7d6e5d',{l:'casca',n:6,q:6})}
  const n=s>1.1?64:46,cl=['#ffffff','#e9f0dc','#d3dcc0','#c3cfae','#f5efd4'];for(let i=0;i<n;i++){const a=i*2.39996,y=1-2*(i+.5)/n,q=Math.sqrt(1-y*y),R=(.62+.42*((i*.618)%1)),px=Math.cos(a)*q*1.15*s*R,pz=Math.sin(a)*q*1.15*s*R,py=cy+y*.88*s*R,z=(.78+.35*((i*.37)%1))*s;
    const g=new T.PlaneGeometry(z,z);const e=new T.Euler((i*1.7)%3.1-1.5,(i*2.3)%6.28,(i*.9)%6.28);g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(e));const N=g.attributes.normal,nn=V(px,(py-cy)*1.2+.35*s,pz).normalize();for(let j=0;j<N.count;j++)N.setXYZ(j,nn.x,nn.y,nn.z);
    const f=new T.Color(cl[i%5]).multiplyScalar(.5+.5*cl01((py-cy)/(1.6*s)+.62));k.put(g,f,px,py,pz,{l:'folha'})}}
const cl01=v=>Math.min(1,Math.max(0,v));
export function lamp(k,h=4){k.put(new T.CylinderGeometry(.045,.085,h,14),'#4a4c50',0,h/2,0,{l:'dark'}).cyl(.12,.14,.3,'#3c3e42',0,.15,0,{l:'dark'}).tubo([[0,h-.1,0],[0,h+.12,.1],[0,h+.2,.45],[0,h+.16,.85]],.03,'#4a4c50',{l:'dark',n:16}).box(.2,.06,.46,'#55585c',0,h+.15,.98,{l:'dark',r:.025}).bx(.14,.012,.34,'#fff1c6',0,h+.115,1.0,{l:'glow'}).sombra(.5,.5,0,0)}
// poste de concreto com cruzeta, transformador e fios, como nas ruas daqui
export function poste(k,h=6.2,fio=0){k.put(new T.CylinderGeometry(.075,.13,h,10),'#aaa59b',0,h/2,0,{l:'calcada'}).bx(.1,.1,1.5,'#6f5a45',0,h-.45,.1,{l:'casca'});for(const z of[-.5,.1,.7])k.cyl(.03,.045,.12,'#8a4a35',0,h-.34,z,{q:10,l:'gloss'});
  if(fio)for(const[z,y,q]of[[-.5,h-.27,.35],[.1,h-.27,.4],[.7,h-.27,.37],[.1,h-1.25,.5],[.14,h-1.4,.62]])k.tubo([[0,y,z],[fio*.25,y-q*.75,z],[fio*.5,y-q,z],[fio*.75,y-q*.75,z],[fio,y,z]],.009,'#1a1a1c',{n:18,q:4})}
// faixa de pedestres: listras ao longo de x, atravessando z
export function faixaPed(k,x,z0=.35,z1=8.65,w=2.4){for(let z=z0+.25;z<z1-.2;z+=.82)k.bx(w,.012,.44,'#e6e2d8',x,.008,z,{l:'asfalto'})}
export function bench(k){k.sombra(1.6,.8,0,0);k.box(1.3,.08,.4,C.wood,0,.45,0).box(1.3,.3,.06,C.wood,0,.72,-.2).box(.08,.45,.36,C.black,-.5,.22,0).box(.08,.45,.36,C.black,.5,.22,0)}

// medalhão de parceiro, com a logo nos dois lados
export function medal(src,r=.5){const G=new T.Group();G.add(new Kit().cyl(r,r,.12,C.black,0,0,0,{rx:PI/2,q:48,l:'gloss'}).build());
  const t=tex(src),g=new T.CircleGeometry(r*.985,48),m=new T.MeshStandardMaterial({map:t,roughness:.35,emissive:'#fff',emissiveMap:t,emissiveIntensity:.15});
  for(const s of[1,-1]){const f=new T.Mesh(g,m);f.position.z=s*.063;if(s<0)f.rotation.y=PI;G.add(f)}return G}
export const PARTNERS=[['tianinha','Restaurante da Tianinha'],['karmem','Karmem Noleto Doceria'],['trigo','Sabor do Trigo'],['tradicao','Pamonharia Tradição'],['lacasa','La Casa de Pastel'],['milkymoo','Milky Moo'],['eskimo','Eskimó'],['docelimao','Doce Limão']];

/* ---------- nossa loja em Iporá (a partir da foto da fachada) ---------- */
export function hq(){
  const k=new Kit(),wall='#6f1526';
  k.bx(8,4.6,3.4,wall,0,2.3,-1.7,{l:'reboco'}).box(8.2,.14,3.6,'#3f0c16',0,4.62,-1.7,{r:.02,l:'reboco'}).faixa(8,.6,0,.3,.01,{inv:1});
  for(const x of[-2.9,2.9])k.bx(2.1,2.6,.18,'#e0b9a4',x,1.3,.05,{l:'tijolo'});
  k.box(3.3,2.7,.14,C.black,0,1.35,.03);
  for(const x of[-.79,.79])k.box(1.46,2.5,.08,'#8a141b',x,1.32,.1,{l:'gloss'}).put(new T.PlaneGeometry(1.46,2.5),'#fff',x,1.32,.19,{l:'vidro'}).box(.05,.6,.08,C.metal,x*.12,1.3,.17,{l:'metal'}).box(1.1,.9,.05,C.yel,x,1.75,.13).box(1.1,.16,.05,C.cream,x,1.05,.13).box(.8,.12,.05,C.cream,x,.8,.13);
  k.box(3.7,1.66,.26,C.black,0,3.65,.16,{r:.5,q:5,l:'gloss'});
  k.cyl(.05,.05,3.4,C.metal,-4.1,1.7,1,{l:'metal'}).box(.95,2.9,.05,C.red,-4.55,1.95,1,{r:.02}).box(.95,.4,.06,C.yel,-4.55,.75,1,{r:.02});
  const G=k.build(),s=logoPlane(2.35,.6);s.position.set(0,3.66,.31);G.add(s);
  const f=logoPlane(.82,.4);f.position.set(-4.55,2.0,1.04);G.add(f);
  const txt=(w,h,d,x,y,z)=>{const p=plane(w,h,canvasTex(512,Math.round(512*h/w),d),{e:.3});p.position.set(x,y,z);G.add(p)};
  txt(.9,.62,(x,w,h)=>{x.fillStyle='#fff';x.textAlign='center';x.font='900 118px Rubik';x.fillText('Pediu',w/2,h/2-20);x.fillText('chegou',w/2,h/2+100)},-4.55,2.85,1.04);
  txt(1.3,1.5,(x,w,h)=>{x.fillStyle='#c4151c';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.textAlign='center';x.font='900 104px Rubik';x.fillText('Baixe',w/2,130);x.fillText('o app',w/2,235);x.fillStyle='#1d1518';x.beginPath();x.roundRect(w/2-85,290,170,250,26);x.fill();x.fillStyle='#ffb020';x.fillRect(w/2-68,320,136,180)},2.9,1.6,.19);
  return G}

/* ---------- celular ---------- */
const rr=(x,a,b,w,h,r,c)=>{x.fillStyle=c;x.beginPath();x.roundRect(a,b,w,h,r);x.fill()};
const tx=(x,s,a,b,f,c,al='left',max)=>{x.font=f;x.fillStyle=c;x.textAlign=al;x.textBaseline='alphabetic';x.fillText(s,a,b,max)};
const R=n=>`900 ${n}px Rubik,sans-serif`,D=n=>`500 ${n}px "DM Sans",sans-serif`,DB=n=>`700 ${n}px "DM Sans",sans-serif`;
const top=(x,t,s)=>{rr(x,0,0,600,1240,70,'#fff7ea');x.save();x.beginPath();x.roundRect(0,0,600,1240,70);x.clip();x.fillStyle=C.red;x.fillRect(0,0,600,230);x.restore();rr(x,220,26,160,40,20,'#1d1518');tx(x,t,44,150,R(52),'#fff','left',512);tx(x,s,44,198,D(31),'#ffe3c0','left',512)};
const row=(x,y,a,b,r,c=C.yel)=>{rr(x,36,y,528,124,28,'#fff');rr(x,58,y+22,80,80,22,c);tx(x,a,164,y+56,DB(34),C.ink,'left',r?230:380);tx(x,b,164,y+96,D(27),'#7b5a5c','left',380);if(r)tx(x,r,540,y+74,DB(32),C.red,'right')};
const btn=(x,y,s,c=C.red,f='#fff')=>{rr(x,36,y,528,104,30,c);tx(x,s,300,y+66,DB(38),f,'center')};
export const SCREENS=[
 x=>{top(x,'Minha loja','Aberta agora');rr(x,36,262,528,150,30,'#fff');tx(x,'Loja aberta',66,350,DB(38),C.ink);rr(x,416,302,116,68,34,C.green);x.beginPath();x.arc(498,336,27,0,7);x.fillStyle='#fff';x.fill();row(x,440,'Pizza','Em estoque','R$ 45');row(x,584,'Lanche','Em estoque','R$ 22',C.org);row(x,728,'Açaí','Pausado','R$ 18','#6a2c86');row(x,872,'Horários','Seg a dom','',C.red);btn(x,1060,'Salvar')},
 x=>{top(x,'Pedidos','Em tempo real');rr(x,36,262,528,330,30,C.yel);tx(x,'Novo pedido!',66,336,R(52),C.ink);tx(x,'1 pizza, 1 refrigerante',66,392,D(34),C.ink);tx(x,'R$ 53,00',66,452,R(46),C.ink);rr(x,66,484,468,82,24,C.red);tx(x,'Pode preparar',300,538,DB(36),'#fff','center');row(x,624,'Lanche','Em preparo','R$ 22',C.org);row(x,768,'Açaí','Saiu para entrega','R$ 18','#6a2c86');row(x,912,'Marmita','Entregue','R$ 25',C.green);btn(x,1060,'Ver todos')},
 x=>{top(x,'Entrega','A caminho do cliente');rr(x,36,262,528,620,30,'#f3dfbf');x.strokeStyle='#fff';x.lineWidth=34;for(const q of[[36,420,564,420],[36,660,564,660],[190,262,190,882],[420,262,420,882]]){x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(q[2],q[3]);x.stroke()}x.strokeStyle=C.red;x.lineWidth=16;x.lineJoin=x.lineCap='round';x.beginPath();x.moveTo(190,800);x.lineTo(190,660);x.lineTo(420,660);x.lineTo(420,350);x.stroke();for(const[a,b,c]of[[190,800,C.yel],[420,350,C.red]]){x.beginPath();x.arc(a,b,36,0,7);x.fillStyle=c;x.fill();x.beginPath();x.arc(a,b,14,0,7);x.fillStyle='#fff';x.fill()}row(x,914,'Entregador parceiro','Mais Delivery','');btn(x,1060,'Acompanhar')},
 x=>{top(x,'Divulgação','Sua loja em destaque');rr(x,36,262,528,440,30,C.red);tx(x,'Sua loja',300,420,R(84),'#fff','center');tx(x,'em destaque',300,500,R(64),C.yel,'center');rr(x,160,560,280,80,40,'#fff');tx(x,'Pedir agora',300,614,DB(36),C.red,'center');row(x,734,'Redes sociais','Publicações','',C.org);row(x,878,'Campanhas','Influenciadores','');btn(x,1060,'Ver campanhas')},
 x=>{top(x,'Pagamento','Direto na plataforma');row(x,262,'Pix','Na hora','',C.green);row(x,406,'Cartão','Pelo app','',C.org);rr(x,36,560,528,300,30,'#fff');x.beginPath();x.arc(300,670,62,0,7);x.fillStyle=C.green;x.fill();x.strokeStyle='#fff';x.lineWidth=16;x.lineCap='round';x.beginPath();x.moveTo(272,672);x.lineTo(292,692);x.lineTo(330,648);x.stroke();tx(x,'Pagamento aprovado',300,806,DB(40),C.ink,'center');btn(x,1060,'Continuar')},
 x=>{top(x,'Repasse','Toda segunda-feira');rr(x,36,262,528,420,30,'#fff');const d='DSTQQSS';[...d].forEach((l,i)=>{const a=86+i*71.5;if(i===1){x.beginPath();x.arc(a,440,44,0,7);x.fillStyle=C.red;x.fill()}tx(x,l,a,360,DB(34),'#7b5a5c','center');tx(x,String(i+3),a,453,DB(38),i===1?'#fff':C.ink,'center')});tx(x,'Segunda é dia de Pix',300,604,R(42),C.ink,'center',480);row(x,714,'Pix recebido','Vendas da semana','',C.green);row(x,858,'Próximo Pix','Segunda-feira','');btn(x,1060,'Ver extrato')},
 x=>{top(x,'Relatórios','Portal do parceiro');rr(x,36,262,528,500,30,'#fff');tx(x,'Vendas',66,330,DB(38),C.ink);[.4,.55,.48,.7,.62,.9,.78].forEach((v,i)=>rr(x,72+i*68,720-v*340,46,v*340,14,i===5?C.red:C.yel));row(x,794,'Faturamento','Semana','',C.green);row(x,920,'Desempenho','Semana','',C.org);btn(x,1070,'Abrir portal')},
 x=>{top(x,'Atendimento','Equipe de Iporá');const b=(y,w,s,me)=>{rr(x,me?564-w:36,y,w,110,34,me?C.yel:'#fff');tx(x,s,(me?564-w:36)+32,y+68,D(34),C.ink)};b(276,420,'Oi! Posso ajudar?');b(412,452,'Quero mudar uma foto',1);b(548,390,'Claro, me envia aqui.');b(684,300,'Enviei agora',1);b(820,330,'Pronto, no ar!');btn(x,1060,'Falar com a equipe',C.green)}
];
export const PHONE=[1.86,3.84];
export function phone(i=0){const G=new T.Group(),t=canvasTex(600,1240,SCREENS[i]);
  G.add(new Kit().box(2.02,4,.24,C.black,0,0,-.13,{r:.11,q:4,l:'gloss'}).box(.05,.5,.1,C.metal,1.02,.5,-.12,{l:'metal'}).build());
  const s=new T.Mesh(new T.PlaneGeometry(...PHONE),new T.MeshBasicMaterial({map:t,transparent:true}));s.position.z=.005;G.add(s);
  G.userData.show=n=>t.redraw(typeof n==='function'?n:SCREENS[n]);return G}

export function lights(scene,env,o={}){
  scene.environment=env;scene.environmentIntensity=o.env??.45;
  scene.add(new T.HemisphereLight('#fff4e2',o.ground||'#b04a3a',o.h??1.1));
  const d=new T.DirectionalLight(o.c||'#fff0d6',o.d??2.6),s=o.size||7;d.position.set(...(o.p||[6,11,8]));
  d.castShadow=true;d.shadow.mapSize.set(o.map||1024,o.map||1024);Object.assign(d.shadow.camera,{left:-s,right:s,top:s,bottom:-s,near:1,far:40});d.shadow.bias=-.0004;d.shadow.normalBias=.035;d.shadow.radius=4;
  scene.add(d,d.target);return d}

// quarteirão que se repete para a moto andar sem fim
export const BLOCK=51.3;
export function block(vaga){ // vaga = deixa livre o lugar do meio, para a loja do cliente
  const k=new Kit(),G=new T.Group(),pal=[[C.red,C.cream,'#fff0dc'],['#2f8f6b',C.cream,'#ffe0b8'],['#f08a3c',C.cream,'#fff4e2'],['#2c8f97',C.cream,'#ffe7d2'],['#7a5bb0',C.cream,'#fdf1e0'],[C.red,C.yel,'#ffe9c8'],['#3b78b5',C.cream,'#fff0dc']];
  k.bx(BLOCK+.02,.2,9,C.road,0,-.1,4.5,{l:'asfalto'}).bx(BLOCK+.02,.3,2.2,C.walk,0,0,-1,{l:'calcada'}).bx(BLOCK+.02,.34,.16,'#dcd6ca',0,0,.15,{l:'reboco'}).bx(BLOCK+.02,.3,3,C.walk,0,0,10.5,{l:'calcada'}).bx(BLOCK+.02,.34,.16,'#dcd6ca',0,0,8.95,{l:'reboco'});faixaPed(k,-BLOCK/2+BLOCK*.3333);k.faixa(BLOCK,.35,0,.155,-1.95,{rx:-PI/2});

  const n=9,w=BLOCK/n;let m=0;
  for(let i=0;i<n;i++){const X=-BLOCK/2+w*(i+.5);
    if(i===4&&vaga){k.box(5.6,4.9,3,'#e3c6a0',X,2.45,-7.6)}
    else if(i===4){const q=hq();q.position.set(X,.13,-2.1);q.scale.setScalar(.66);G.add(q);k.box(5.6,4.9,3,'#e3c6a0',X,2.45,-4.6)}
    else{const p=pal[m%7],h=3.5+((i*5)%4)*.42;shopfront(k.at(X,.12,-2.1),{w:w-.12,h,a:p[0],b:p[1],wall:p[2],trim:'#4a2a2a'});k.at();
      const g=medal('img/'+PARTNERS[m%8][0]+'.webp',.5);g.position.set(X,.12+h-.5,-1.98);G.add(g);m++}
    if(i%3===1&&!(vaga&&i===4))tree(k.at(X+w/2,.14,-.35),1.45);if(i%3===0){lamp(k.at(X+w/2,.14,-.1),4.4);halo(G,X+w/2,4.55,.85)}if(i%3===2)bench(k.at(X+w/2,.14,-.8));k.at()}
  // segundo plano: prédios baixos mais ao fundo
  for(let i=0;i<11;i++){const H=4.6+((i*i*3)%5)*.9,X=-BLOCK/2+(i+.5)*BLOCK/11;k.bx(4.4,H,3,['#f0cdb0','#e9c3b4','#f3d8b8'][i%3],X,H/2,-9,{l:'reboco'});for(let a=0;a<3;a++)for(let y=3.9;y<H-.4;y+=1.35)k.bx(.8,.8,.05,(a+i)%3?'#8fb4c9':'#ffe2a8',X-1.3+a*1.3,y,-7.48,{l:(a+i)%3?'gloss':'glow'})}
  G.add(k.build());return G}
export function car(k,c){const V2=0;
  k.put(perfil([[-1.98,.42],[-2.04,.72,-1.96,.84],[-1.5,.94],[-1.0,.96],[.72,.95],[1.55,.84,1.86,.7],[1.99,.6,1.95,.36],[1.6,.3],[1.58,.62,1.22,.66],[.86,.62,.84,.3],[-.84,.3],[-.86,.62,-1.22,.66],[-1.58,.62,-1.6,.3],[-1.9,.3]],1.66,.07,8),c,0,0,0,{l:'gloss'});
  k.put(perfil([[-1.78,.92],[-1.52,1.3,-1.1,1.42],[-.5,1.5,.12,1.43],[.42,1.36,.86,.94]],1.36,.05,8),'#0f1317',0,0,0,{l:'gloss'}).put(perfil([[-1.42,1.31],[-1.1,1.44],[-.5,1.52,.1,1.45],[.25,1.41],[.1,1.415],[-.5,1.47,-1.1,1.4]],1.3,.02,8),c,0,.008,0,{l:'gloss'});
  for(const z of[-.69,.69])for(const[x0,y0,x1,y1]of[[.1,1.42,.84,.95],[-.42,1.46,-.44,.95],[-1.2,1.37,-1.62,.95]])k.limb([x0,y0,z],[x1,y1,z*1.04],.028,c,{l:'gloss'});
  for(const x of[-1.22,1.22])for(const z of[-.74,.74]){const q=Math.sign(z);k.cyl(.33,.33,.05,'#08080a',x,.34,z*.9,{rx:PI/2,q:26}).put(new T.TorusGeometry(.262,.066,10,30),'#19181a',x,.33,z,{s:[1,1,1.25]}).cyl(.215,.215,.1,'#b6b9bd',x,.33,z+q*.02,{rx:PI/2,l:'metal',q:28});for(let i=0;i<5;i++)k.bx(.15,.05,.012,'#34353a',x+Math.cos(i*1.257+.63)*.12,.33+Math.sin(i*1.257+.63)*.12,z+q*.074,{rz:i*1.257+.63,l:'dark'})}
  for(const z of[-.58,.58])k.put(new T.SphereGeometry(.15,18,10),'#fff6df',1.965,.64,z,{s:[.35,.5,1.15],l:'glow'}).put(new T.SphereGeometry(.13,16,10),'#d6281c',-2.05,.78,z*1.05,{s:[.3,.75,1],l:'glow'}).box(.14,.1,.18,c,.5,1.0,z*1.48,{l:'gloss',r:.04});
  k.box(.05,.1,.95,'#17181b',1.97,.5,0,{r:.02,l:'dark'}).box(.02,.12,.42,'#ecebe6',1.99,.4,0,{r:.01}).box(.02,.12,.42,'#ecebe6',-2.03,.56,0,{r:.01}).bx(3.3,.06,1.4,'#111',0,.27,0).sombra(4.5,2.3,0,0,.013);
  for(const z of[-.835,.835])k.bx(.16,.022,.02,'#1b1c1f',.1,.83,z,{l:'dark'}).bx(.16,.022,.02,'#1b1c1f',-.72,.83,z,{l:'dark'}).bx(.008,.5,.005,'#0b0b0c',-.42,.64,z,{}).bx(1.5,.05,.012,'#17181b',0,.38,z*1.0,{l:'dark'});}

// pessoas antigas ficam em person(), acima
// fundo vivo: serra, nuvens e pássaros
const soft=(w,h,f)=>canvasTex(w,h,f);
export function hills(c1,c2,seed=1){const t=soft(1024,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.beginPath();x.moveTo(0,h);for(let i=0;i<=w;i+=4){const a=i/w*PI*2;x.lineTo(i,h*(.45-.2*Math.sin(a*2+seed)-.1*Math.sin(a*5+seed*2)-.035*Math.sin(a*13+seed)))}x.lineTo(w,h);x.fill()});t.wrapS=T.RepeatWrapping;
  return new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false}))}
let cloudT;
export function skyCloud(o=.5){cloudT??=soft(512,200,(x)=>{for(let i=0;i<26;i++){const a=70+((i*97)%372),b=128-Math.sin((a-70)/372*PI)*(20+((i*31)%52)),q=26+((i*17)%38),g=x.createRadialGradient(a,b,2,a,b,q);g.addColorStop(0,'#ffe2c455');g.addColorStop(1,'#ffb08a00');x.fillStyle=g;x.fillRect(a-q,b-q,q*2,q*2)}});return new T.Mesh(new T.PlaneGeometry(1,.39),new T.MeshBasicMaterial({map:cloudT,transparent:true,opacity:o,depthWrite:false,fog:false}))}
export function puff(s=1){const k=new Kit();for(const[x,y,z,q]of[[0,0,0,1],[1.1,-.15,.1,.78],[-1.1,-.2,0,.72],[.45,.45,-.2,.72],[-.5,.3,.2,.68],[1.8,-.35,0,.45],[-1.75,-.38,.1,.42]])k.ball(q*s,'#ffffff',x*s,y*s*.8,z*s,{s:[1,.72,1],q:20,q2:14});return k.build()}
export function birds(n=7,c='#2a0509'){const G=new T.Group(),m=new T.MeshBasicMaterial({color:c,side:T.DoubleSide,fog:false}),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,-.09,0,0,.09,.62,0,-.1],3));
  for(let i=0;i<n;i++){const b=new T.Group();for(const q of[1,-1]){const w=new T.Mesh(g,m);w.scale.x=q;b.add(w)}const j=Math.ceil(i/2)*(i%2?1:-1);b.position.set(Math.abs(j)*1.1+(i%3)*.15,(i*.7%1)*.4,j*.8);G.add(b)}
  G.userData.fly=t=>G.children.forEach((b,i)=>{const v=Math.sin(t*7+i*1.3)*.55+.12;b.children[0].rotation.z=v;b.children[1].rotation.z=-v});return G}
// folhagem desfocada que passa perto da câmera
export function leaves(){const t=soft(512,512,(x)=>{x.filter='blur(13px)';for(let i=0;i<60;i++){const a=i*2.4,q=Math.sqrt(i/60)*180;x.fillStyle=['#1c3a1c','#2c5527','#3f6d2f','#153015'][i%4];x.beginPath();x.ellipse(256+Math.cos(a)*q,256+Math.sin(a)*q*.8,44,20,a,0,7);x.fill()}});return new T.Mesh(new T.PlaneGeometry(4.2,4.2),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false,color:'#c98a6a'}))}
// avisos do app
export function card(a,b,c,kind){const t=canvasTex(640,190,(x,w,h)=>{x.fillStyle='#fff';x.beginPath();x.roundRect(4,4,w-8,h-8,40);x.fill();x.fillStyle=c;x.beginPath();x.arc(96,95,54,0,7);x.fill();x.strokeStyle=x.fillStyle='#fff';x.lineWidth=11;x.lineCap=x.lineJoin='round';x.beginPath();
  if(kind===0){x.moveTo(72,98);x.lineTo(90,116);x.lineTo(122,78);x.stroke()}else if(kind===1){x.arc(96,90,22,PI,0);x.lineTo(124,116);x.lineTo(68,116);x.closePath();x.fill();x.beginPath();x.arc(96,128,8,0,7);x.fill()}else{x.font='800 50px "DM Sans",sans-serif';x.textAlign='center';x.fillText('R$',96,113);x.textAlign='left'}
  x.fillStyle=C.ink;x.font='800 46px "DM Sans",sans-serif';x.fillText(a,176,88);x.fillStyle='#7b5a5c';x.font='500 34px "DM Sans",sans-serif';x.fillText(b,176,136)});
  return new T.Mesh(new T.PlaneGeometry(2.5,.742),new T.MeshBasicMaterial({map:t,transparent:true}))}

let haloM;
export function halo(G,x,y,z,s=2.6){haloM??=new T.MeshBasicMaterial({map:canvasTex(128,128,(c)=>{const g=c.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,'#ffe9b0');g.addColorStop(.25,'#ffc46a66');g.addColorStop(1,'#ff9a4000');c.fillStyle=g;c.fillRect(0,0,128,128)}),transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false});
  const m=new T.Mesh(new T.PlaneGeometry(s,s),haloM);m.position.set(x,y,z);m.renderOrder=3;G.add(m);return m}
export const beam=()=>{const b=new T.Mesh(new T.ConeGeometry(1.1,5,28,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying float a;void main(){a=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float a;void main(){gl_FragColor=vec4(1.,.82,.45,pow(a,2.5)*.13);}'}));b.rotation.z=PI/2;b.position.set(3.1,.85,0);return b};

// base arredondada das maquetes
export const slab=(k,w,d,c=C.walk,y=-.2,h=.4)=>k.box(w,h,d,c,0,y,0,{r:.04,q:2,l:c===C.deep?'gloss':c===C.walk?'calcada':'asfalto'}).bx(w+.02,h*.55,d+.02,'#8d857b',0,y-h*.28,0,{l:'calcada'});
export {T};

/* ---------- peças da apresentação: casas, céu em volta e telas do cliente ---------- */
const flat=g=>{g=g.toNonIndexed();g.computeVertexNormals();return g};
export function house(k,c,roof='#a04a2c',d='#5b2c1c'){ // frente em z=0, olhando para +z
  const lw=[[-1.5,2.1],[2.75,.8]];k.bx(7,2.8,4.8,c,0,1.4,-2.6,{l:'reboco'});
  k.put(flat(new T.ConeGeometry(.7071,1,4).rotateY(PI/4)),roof,0,3.5,-2.5,{s:[8.1,1.5,6.3],l:'telha'}).bx(8.1,.1,6.3,'#e3d8c6',0,2.74,-2.5,{l:'reboco'}).bx(7.02,.45,.04,d,0,.22,-.19,{l:'reboco'}).faixa(7,.7,0,2.38,-.19).faixa(7,.4,0,.2,-.16,{inv:1});
  k.box(.98,2.12,.07,'#5f3a22',1.5,1.06,-.17,{r:.01,l:'casca'}).box(1.14,2.22,.05,'#e9e0d0',1.5,1.1,-.185,{r:.01});for(const y of[.5,1.1,1.7])k.box(.66,.42,.03,'#6d4529',1.5,y,-.13,{r:.01,l:'casca'});k.ball(.03,'#d7c08a',1.12,1.05,-.1,{l:'metal',q:10,q2:8});
  for(const[x,w]of lw){k.bx(w+.16,1.36,.06,'#efe7d8',x,1.55,-.18,{}).bx(w,1.2,.04,'#ffcf8c',x,1.55,-.165,{l:'glow'}).bx(w*.27,1.18,.02,'#f2dfc0',x-w*.36,1.55,-.14,{l:'glow'}).bx(w*.27,1.18,.02,'#f2dfc0',x+w*.36,1.55,-.14,{l:'glow'});for(let j=0;j<3;j++)k.bx(.04,1.2,.05,'#e9e6df',x-w/2+.02+j*(w-.04)/2,1.55,-.12);k.bx(w,.04,.05,'#e9e6df',x,1.9,-.12).put(new T.PlaneGeometry(w,1.2),'#fff',x,1.55,-.1,{l:'vidro'}).box(w+.28,.06,.22,'#cfc6b6',x,.86,-.1,{r:.01,l:'calcada'})}
  k.box(.22,.3,.16,'#ffe3a0',2.25,2.2,.12,{l:'glow',r:.05}).bx(1.6,.12,.9,'#c2b8a8',1.5,.06,.3,{l:'calcada'}).bx(1.1,.05,3.2,'#c2b8a8',1.5,.03,2.0,{l:'calcada'});
  for(const[x,w]of[[-1.55,4.2],[2.95,1.2]])k.bx(w,.8,.16,c,x,.4,3.2,{l:'reboco'}).box(w+.06,.06,.24,'#cfc6b6',x,.82,3.2,{r:.01,l:'calcada'}).faixa(w,.35,x,.18,3.29,{inv:1});
  for(let i=0;i<22;i++){const x=-3.1+(i%11)*.34,g=new T.PlaneGeometry(.8,.8);g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler((i*1.3)%2-1,(i*2.1)%6,(i*1.9)%6)));const N=g.attributes.normal;for(let j=0;j<4;j++)N.setXYZ(j,0,.8,.6);k.put(g,i%3?'#dfe8cf':'#f2e9cf',x,.38+.14*(i%3),2.72+.16*(i%2),{l:'folha'})}
  return k}
export function dome(top,mid,low,r=150){return new T.Mesh(new T.SphereGeometry(r,32,24),new T.MeshBasicMaterial({side:T.BackSide,fog:false,depthWrite:false,map:canvasTex(16,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,top);g.addColorStop(.3,top);g.addColorStop(.42,mid);g.addColorStop(.5,low);g.addColorStop(1,low);x.fillStyle=g;x.fillRect(0,0,w,h)})}))}
export function hillRing(c1,c2,r,h,seed){const m=hills(c1,c2,seed).material;m.side=T.BackSide;m.map.repeat.x=3;return new T.Mesh(new T.CylinderGeometry(r,r,h,64,1,true),m)}
export const APP=n=>[0,1,2].map(st=>x=>{top(x,n,'Aberta agora');row(x,262,'Pizza','Grande','R$ 45',C.yel);row(x,406,'Refrigerante','2 litros','R$ 8',C.org);if(st){rr(x,36,262,528,124,28,'#ffb02055');rr(x,36,406,528,124,28,'#ffb02033')}
  rr(x,36,590,528,210,30,'#fff');tx(x,'Produtos',66,660,DB(34),C.ink);tx(x,st?'R$ 53':'R$ 0',534,660,DB(34),C.ink,'right');tx(x,'Entrega em casa',66,724,D(30),'#7b5a5c');
  if(st===2){rr(x,36,850,528,260,30,C.green);x.strokeStyle='#fff';x.lineWidth=16;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(266,930);x.lineTo(292,956);x.lineTo(338,900);x.stroke();tx(x,'Pedido feito!',300,1050,DB(46),'#fff','center')}else btn(x,1060,'Fazer pedido',st?C.red:'#b9a5a0')});

// céu de fim de tarde para iluminar e refletir em vidro, lataria e metal
export function ceu(r){const s=new T.Scene(),g=canvasTex(8,256,(x,w,h)=>{const l=x.createLinearGradient(0,0,0,h);l.addColorStop(0,'#7f9cc0');l.addColorStop(.3,'#b9c3cf');l.addColorStop(.46,'#ffd9a8');l.addColorStop(.5,'#ffe9cc');l.addColorStop(.515,'#5b4a42');l.addColorStop(1,'#2e2724');x.fillStyle=l;x.fillRect(0,0,w,h)});
  s.add(new T.Mesh(new T.SphereGeometry(50,32,24),new T.MeshBasicMaterial({map:g,side:T.BackSide})));const q=(x,y,z,w,h,c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  q(24,16,28,9,9,'#ffd7a0',16);q(-30,22,10,26,7,'#dfe8f5',2.4);for(let i=0;i<14;i++){const a=i/14*6.28;q(Math.cos(a)*40,2+((i*7)%5),Math.sin(a)*40,9,8+((i*5)%4)*3,'#4a3c38',1)}
  const e=new T.PMREMGenerator(r).fromScene(s,.01);return e.texture}

// tablet do lojista com os pedidos chegando
const PED=[['Ana','1 pizza grande, 1 refrigerante','R$ 53,00'],['Carlos','2 lanches, 1 batata','R$ 58,00'],['Júlia','1 açaí 500 ml','R$ 22,00'],['Marcos','3 marmitas','R$ 66,00'],['Rita','1 pizza média','R$ 39,00']];
export function tablet(){const G=new T.Group(),W0=1240,H0=840,t=canvasTex(W0,H0,()=>{});
  const k=new Kit();k.box(3.14,2.16,.09,'#17171a',0,0,-.05,{r:.04,q:4,l:'dark'}).box(3.1,2.12,.02,'#0b0b0c',0,0,-.004,{r:.01,l:'gloss'}).cyl(.018,.018,.01,'#26303a',-1.5,0,.008,{rx:PI/2,q:12});G.add(k.build());
  const m=new T.Mesh(new T.PlaneGeometry(2.9,2.9*H0/W0),new T.MeshBasicMaterial({map:t}));m.position.z=.009;G.add(m);const v=new T.Mesh(new T.PlaneGeometry(3.05,2.06),mats.vidro);v.position.z=.012;v.renderOrder=3;G.add(v);
  G.userData.show=(n,f,nome)=>t.redraw(x=>{x.fillStyle='#f6f1e9';x.fillRect(0,0,W0,H0);x.fillStyle=C.red;x.fillRect(0,0,W0,124);tx(x,nome,44,80,DB(48),'#fff','left',640);rr(x,890,34,306,58,29,'#2f8a4a');tx(x,'Loja aberta',1043,74,DB(32),'#fff','center');
    tx(x,'Pedidos',44,196,DB(42),C.ink);for(let i=0;i<4;i++){const q=PED[(n-i+50)%5],novo=i===0,y=226+i*148+(1-f)*(i?-148*0:0),al=i===0?f:1;x.globalAlpha=al;rr(x,36,y,744,134,22,novo?'#fff3d6':'#fff');if(novo){x.strokeStyle='#f0a31c';x.lineWidth=5;x.beginPath();x.roundRect(38,y+2,740,130,20);x.stroke()}
      tx(x,q[0],62,y+54,DB(38),C.ink);tx(x,q[1],62,y+100,D(29),'#6d5552','left',440);tx(x,q[2],754,y+54,DB(36),C.ink,'right');const e=novo?['Novo','#c4151c']:i===1?['Em preparo','#d9820f']:['Saiu','#2f8a4a'];rr(x,754-(e[0].length*16+44),y+74,e[0].length*16+44,42,21,e[1]);tx(x,e[0],754-(e[0].length*16+44)/2,y+104,DB(27),'#fff','center');x.globalAlpha=1}
    rr(x,812,160,392,214,24,'#fff');x.fillStyle='#2f8a4a';x.beginPath();x.arc(884,238,44,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=10;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(864,240);x.lineTo(880,255);x.lineTo(906,224);x.stroke();tx(x,'Cadastro',946,230,D(32),'#6d5552');tx(x,'aprovado',946,272,DB(38),C.ink);tx(x,'Loja no ar no app',844,338,D(30),'#6d5552');
    rr(x,812,394,392,410,24,'#fff');tx(x,'Vendas da semana',844,450,DB(33),C.ink);[.38,.5,.44,.62,.74,.95,.82].forEach((a,i)=>{const h=a*240*(.82+.18*Math.min(1,(n%7+f)/6));rr(x,846+i*48,770-h,34,h,9,i===5?C.red:'#f2b544')})});return G}
// cartão fino com desenho: cardápio, logo, cartão de pagamento
export const impresso=(w,h,d,f)=>{const g=new Kit().box(w+.02,h+.02,.035,'#efe9dd',0,0,-.02,{r:.008}).build();g.add(plane(w,h,canvasTex(512,Math.round(512*h/w),f),{e:.12}));return g};
// prédio pequeno da maquete da cidade
export function predio(k,w,h,d,q,n){const a=sobrio(q[0]);k.bx(w,h,d,q[2],0,h/2,0,{l:'reboco'}).faixa(w+.3,d+.5,0,.012,.15,{rx:-PI/2}).bx(w*.96,.14,.03,'#7c746b',0,.07,d/2+.01,{l:'calcada'});
  if(n%3!==0)k.put(flat(new T.ConeGeometry(.7071,1,4).rotateY(PI/4)),'#a65232',0,h+.3,0,{s:[w+.4,.62,d+.4],l:'telha'}).bx(w+.36,.07,d+.36,'#ddd2c0',0,h,0,{l:'reboco'});
  else{k.bx(w+.08,.16,.1,'#d9d0c2',0,h+.04,d/2,{l:'reboco'}).bx(w+.08,.16,.1,'#d9d0c2',0,h+.04,-d/2,{l:'reboco'}).bx(.1,.16,d,'#d9d0c2',w/2,h+.04,0,{l:'reboco'}).bx(.1,.16,d,'#d9d0c2',-w/2,h+.04,0,{l:'reboco'}).bx(w-.1,.03,d-.1,'#e6ddd0',0,h+.01,0,{l:'reboco'});k.bx(.9,.04,.6,'#17263a',-w*.15,h+.2,0,{rx:.3,l:'gloss'}).bx(.34,.24,.26,'#dcdad4',w*.3,h+.14,d*.2)}
  k.bx(w*.56,.66,.03,'#26262a',-w*.16,.62,d/2+.005,{l:'dark'}).bx(w*.52,.6,.02,'#f0c27e',-w*.16,.62,d/2+.02,{l:'glow'});for(let j=0;j<5;j++)k.bx(.16,.1+.05*(j%3),.01,['#a33b2a','#d8b04a','#5b7c4c'][j%3],-w*.16-w*.2+j*w*.1,.42,d/2+.032,{l:'glow'});k.bx(.03,.6,.03,'#26262a',-w*.16,.62,d/2+.035,{l:'dark'}).put(new T.PlaneGeometry(w*.52,.6),'#fff',-w*.16,.62,d/2+.045,{l:'vidro'}).bx(.42,.9,.03,'#4a3526',w*.32,.46,d/2+.01,{l:'casca'});
  const m=Math.round(w/.26);for(let j=0;j<m;j++)k.bx(w/m+.001,.014,.46,j%2?'#fffaf1':a,-w/2+w/m*(j+.5),1.1,d/2+.2,{rx:.4,l:'reboco'});
  if(h>2.1)for(const x of[-.27,.27])k.bx(.5,.5,.03,(n+(x>0))%3?'#8fb4c9':'#ffe2a8',x*w,1.66,d/2+.01,{l:(n+(x>0))%3?'gloss':'glow'}).bx(.56,.05,.08,'#d9d0c2',x*w,1.39,d/2+.03,{l:'reboco'})}
