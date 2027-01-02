// Monta as maquetes em 3D e desenha cada uma dentro da sua seção, conforme a rolagem.
import * as W from './world.js';
const {T,C,Kit,TYPES}=W,S=window.site,PI=Math.PI;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=v=>{v=cl(v);return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t,V=(x,y,z)=>new T.Vector3(x,y,z);
const pop=v=>{v=cl(v);const c=1.9;return 1+(c+1)*(v-1)**3+c*(v-1)**2};
const cv=document.getElementById('gl');
const r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=1.08;r.setScissorTest(true);r.autoClear=false;
const env=W.ceu(r);
const cam=new T.PerspectiveCamera(30,1,.5,120);
const scene=o=>{const s=new T.Scene();W.lights(s,env,o);return s};

const veil=(u,c='.353,.027,.063')=>{const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;uniform float d,a,b;void main(){float x=(v.x+1.)*.5;float k=d>.5?max(max((1.-smoothstep(.28,.62,x))*.95,smoothstep(.45,1.,-v.y)*.5),smoothstep(.55,1.,v.y)*.72):1.-smoothstep(a,b,v.y);gl_FragColor=vec4('+c+',k);}'}));m.frustumCulled=false;m.renderOrder=20;return m};

/* cada maquete: w e h = tamanho que precisa caber; draw(t, p) anima; p = progresso da seção */
const SETS={
 hero(){const s=new T.Scene();s.fog=new T.Fog('#ffc9a0',34,95);
  const sun=W.lights(s,env,{c:'#ffe3c0',d:2.5,p:[9,12,13],size:13,map:strip?1024:2048,ground:'#d8a58c',h:1.35,env:.6});sun.shadow.camera.far=60;
  const sky=new T.Mesh(new T.PlaneGeometry(260,90),new T.MeshBasicMaterial({fog:false,depthWrite:false,map:W.canvasTex(16,512,(x,w,h)=>{const l=x.createLinearGradient(0,0,0,h);l.addColorStop(0,'#c93a44');l.addColorStop(.4,'#f0705a');l.addColorStop(.66,'#ffab7c');l.addColorStop(.82,'#ffd6a6');l.addColorStop(1,'#ffe6c4');x.fillStyle=l;x.fillRect(0,0,w,h)})}));sky.position.set(0,26,-70);sky.renderOrder=-5;s.add(sky);
  const A=W.block(),B=A.clone();s.add(A,B);const m=W.moto();m.rotation.y=PI;m.position.set(0,0,3.3);s.add(m);
  // fundo: sol, serra, nuvens e pássaros
  const H1=W.hills('#e88a78','#f0a58a',1),H2=W.hills('#c9626a','#dd8577',4);H1.scale.set(190,20,1);H1.position.set(0,7.5,-62);H2.scale.set(170,15,1);H2.position.set(0,5,-52);H1.material.map.repeat.x=1.6;H2.material.map.repeat.x=2;H1.renderOrder=-3;H2.renderOrder=-2;s.add(H1,H2);
  const CL=[0,1,2,3,4,5].map(i=>{const c=W.skyCloud(.55+.25*(i%2));c.scale.setScalar(22+i*4);c.userData={x:i*23,y:16+((i*7)%4)*4.4,v:.35+.12*i};c.position.z=-66+i*.5;c.renderOrder=-4;s.add(c);return c});
  const bi=W.birds(7,'#2e0510');bi.scale.setScalar(.8);bi.rotation.x=.5;s.add(bi);
  // gente na calçada
  const PP=Array.from({length:strip?5:8},(_,i)=>{const o=W.person([1,2,3,0,5,4,1,2][i],{bag:i===1||i===4}),w=i%2?(i%4===1?1:-1)*(.9+.1*(i%3)):0;o.userData.w=w;o.userData.x=i*W.BLOCK/(strip?5:8)+3.75;o.position.set(0,.15,i%2?-.75:-.5);o.rotation.y=w<0?PI:w>0?0:-PI/2+.35;s.add(o);return o});
  // véu da cor da marca, para o texto ficar legível
  const u={d:{value:0},a:{value:0},b:{value:0}};s.add(veil(u));
  return{s,full:1,draw(t,p,dt,y,h){const d=t*4.6+20;A.position.x=((d%W.BLOCK)+W.BLOCK)%W.BLOCK-W.BLOCK/2;B.position.x=A.position.x+(A.position.x>0?-1:1)*W.BLOCK;m.userData.roll(dt*4.6);m.position.y=Math.sin(t*31)*.006;m.rotation.x=Math.sin(t*1.1)*.018;
   const wr=(x,L)=>((x%L)+L)%L-L/2;PP.forEach((o,i)=>{const q=o.userData;o.position.x=wr(q.x+d+q.w*t,W.BLOCK);if(Math.abs(o.position.x)<17){q.w?q.walk(t+i):q.idle(t,1)}});
   H1.material.map.offset.x=-d*.0012;H2.material.map.offset.x=-d*.0028;CL.forEach(c=>c.position.set(wr(c.userData.x+t*c.userData.v,138),c.userData.y,c.position.z));
   const bx=wr(t*2.1+30,64);bi.position.set(-bx,11+Math.sin(t*.4)*1.1,-22);bi.userData.fly(t);
   u.d.value=strip?0:1;if(strip){const q=1-2*(y+h)/Hd;u.a.value=q;u.b.value=q+.36*h/Hd}}}},

 city(){const s=scene({size:13,d:2.5,h:1.5,env:.95,ground:'#d9b79c'}),k=new Kit(),pins=[];W.slab(k,23,23,C.road,-.3,.6);let n=0;const pal=[[C.red,C.cream,C.cream],['#2f7d3a',C.cream,'#ffe2bd'],[C.org,C.cream,'#f4cfa3'],['#1c8f8a',C.cream,'#fff'],['#6a2c86','#f6e7ff','#f3d9bf']];
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){const X=(i-1)*7.3,Z=(j-1)*7.3;k.at(X,0,Z).bx(6.1,.2,6.1,C.walk,0,.05,0,{l:'calcada'}).bx(6.2,.16,6.2,'#dcd6ca',0,.04,0,{l:'reboco'});
   if(i===1&&j===1){k.bx(5.2,.06,5.2,'#6f8a4c',0,.17,0,{l:'reboco'}).bx(.7,.08,5.4,C.walk,0,.175,0,{l:'calcada'}).bx(5.4,.08,.7,C.walk,0,.176,0,{l:'calcada'});for(let t=0;t<7;t++)W.tree(k.at(X+Math.cos(t*.9+.35)*1.85,.2,Z+Math.sin(t*.9+.35)*1.85),.68);continue}
   for(const[a,b]of[[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5],[1.5,1.5]]){n++;const h=1.4+((n*n*13)%7)*.28,q=pal[n%5];W.predio(k.at(X+a,.15,Z+b),2.7,h,2.6,q,n);
    if(n%2===0)pins.push([X+a,h+(n%3===1?.9:.25),Z+b])}}
  k.at();for(const q of[-3.65,3.65])for(let t=0;t<14;t++)k.box(.7,.02,.09,C.line,-10.2+t*1.57,.02,q,{r:.005}).box(.09,.02,.7,C.line,q,.02,-10.2+t*1.57,{r:.005});
  const w=new T.Group();w.add(k.build());s.add(w);
  const base=new Kit().ball(.62,C.red,0,1.5,0,{l:'gloss'}).cyl(.48,0,1.05,C.red,0,.58,0,{l:'gloss'}).ball(.28,C.white,0,1.54,.45).build();
  const P=pins.map(a=>{const g=base.clone();g.position.set(...a);w.add(g);return g}),B=[W.moto(),W.moto()];B.forEach(b=>{b.scale.setScalar(.8);w.add(b)});let t0;const ca=['#e8e4dd','#7d2326'].map((c,i)=>{const q=new Kit();W.car(q,c);const g=q.build();g.scale.setScalar(.62);w.add(g);return g}),bi=W.birds(6,'#5a0710');bi.scale.setScalar(.95);s.add(bi);
  return{s,w:30,h:23,at:V(0,.5,0),pos:V(0,25,30),draw(t,p){t0??=t;w.rotation.y=.55+t*.06;ca.forEach((c,i)=>{const x=((t*(2.2+i*.5)+i*9)%22)-11;i?(c.position.set(3.95,0,x),c.rotation.y=-PI/2):(c.position.set(-x,0,3.35),c.rotation.y=PI);c.scale.setScalar(Math.max(.001,.62*sm((11-Math.abs(x))/.8)))});bi.position.set(13-((t*1.9)%30),9,Math.sin(t*.3)*4);bi.userData.fly(t);bi.visible=Math.abs(bi.position.x)<12.5;P.forEach((g,i)=>{g.scale.setScalar(Math.max(.01,pop((t-t0-.25-i*.09)/.45)));g.position.y=pins[i][1]+Math.abs(Math.sin(t*2+i*1.7))*.18;g.rotation.y=-w.rotation.y});
   B[0].position.set(((t*4)%21)-10.5,.02,-3.3);B[1].position.set(-3.95,.02,((t*3.4+8)%21)-10.5);B[1].rotation.y=-PI/2}}},

 shop(){const s=scene({size:7,ground:'#c98a7a',env:.7,h:1.2}),k=new Kit();W.slab(k,8.6,7.6,C.walk);k.bx(8.6,.1,2.2,C.road,0,-.03,2.7,{l:'asfalto'}).bx(8.6,.2,.16,'#dcd6ca',0,0,1.58,{l:'reboco'});W.tree(k.at(-3.5,0,.6),1.1);W.lamp(k.at(-3.9,0,-1.9),4.3);k.at();s.add(k.build());
  const g=W.shop('Nome da loja',0);g.position.z=-.5;s.add(g);const own=W.person(1,{apron:1,shirt:'#f1ece2'}),cu=W.person(2,{bag:1}),mo=W.moto();own.position.set(2.75,0,.75);own.rotation.y=-PI/2;s.add(own,cu,mo);mo.scale.setScalar(.95);mo.position.set(-.9,.02,2.55);mo.rotation.y=.16;let t0=-9,now=0;
  S.on.name=n=>{g.userData.name(n||'Nome da loja');if(SETS_ON.final)SETS_ON.final.shop.userData.name(n||'Sua loja')};
  S.on.type=i=>{g.userData.type(i);t0=now;if(SETS_ON.final)SETS_ON.final.shop.userData.type(i)};
  if(S.name)S.on.name(S.name);if(S.type)g.userData.type(S.type);
  return{s,w:10.4,h:8.6,at:V(0,2.7,0),pos:V(-3.4,4.4,17),draw(t){now=t;own.userData.idle(t,(t%7)<3.2||t-t0<2);const z=(t*.9)%15,ou=z<5,qx=ou?mix(-4.1,1.35,z/5):z<8?1.35:mix(1.35,-4.1,(z-8)/5.4);cu.visible=z<13.4;cu.position.set(qx,0,.95);cu.rotation.y=ou?0:z<8?PI/2*.6:PI;z>=5&&z<8?cu.userData.idle(t):cu.userData.walk(t,.8);cu.scale.setScalar(Math.max(.001,sm((qx+4.1)/.5)));mo.rotation.z=Math.sin(t*26)*.002;const e=pop((t-t0)/.5),q=t-t0<.5?e:1;g.scale.set(mix(1.12,1,q),mix(.8,1,q),mix(1.12,1,q));g.rotation.y=Math.sin(t*.5)*.1}}},

 medals(){const s=scene({size:5,d:2,p:[3,6,11],ground:'#ffd9a0'}),M=W.PARTNERS.map((p,i)=>{const m=W.medal('img/'+p[0]+'.webp',1.02),row=i<3?0:i<5?1:2,c=[[-1,0,1],[-.5,.5],[-1,0,1]][row][i-(row?row===1?3:5:0)];m.position.set(c*2.25,(1-row)*2.1,0);m.userData.t=-9;s.add(m);return m});let now=0;
  S.on.medal=i=>{M[i].userData.t=now};
  return{s,w:7.2,h:6.9,at:V(0,0,0),pos:V(0,0,17),draw(t){now=t;M.forEach((m,i)=>{const u=(t-m.userData.t)/1.1;m.rotation.y=Math.sin(t*.9+i*.8)*.38+(u<1?sm(u)*PI*2:0);m.rotation.x=Math.sin(t*.7+i)*.06;m.scale.setScalar(1+(u<1?Math.sin(u*PI)*.22:0))})}}},

 phone(){const s=scene({size:5,p:[4,6,11]}),ph=W.phone(S.benefit);s.add(ph);const b=W.moto();b.scale.setScalar(.9);b.position.set(1.75,-2.5,.9);b.rotation.y=-.5;s.add(b);
  const c=new Kit();for(let i=0;i<5;i++)c.cyl(.46,.46,.11,'#e2a324',-1.75+(i%2)*.06,-2.42+i*.13,.9,{l:'gloss',q:40}).tor(.43,.022,'#c8861a',-1.75+(i%2)*.06,-2.365+i*.13,.9,{rx:PI/2,l:'gloss',q:40});const co=c.build();s.add(co);let t0=-9,now=0,next=null;const K=[W.card('Novo pedido!','Pode preparar',C.red,1),W.card('Pix recebido','Vendas da semana','#2f8a4a',2),W.card('Pedido entregue','Cliente atendido','#e88a10',0)];K.forEach(c=>{c.renderOrder=4;s.add(c)});
  S.on.benefit=i=>{next=i;t0=now};
  return{s,w:6,h:5.9,at:V(0,-.15,0),pos:V(0,.6,15),draw(t){now=t;const u=(t-t0)/.6;if(next!==null&&(u>.5||still)){ph.userData.show(next);next=null}
   ph.rotation.set(.04,-.32+Math.sin(t*.7)*.16+(u<1&&!still?(u<.5?sm(u*2)*PI/2:-PI/2+sm(u*2-1)*PI/2):0),.03);ph.position.y=.2+Math.sin(t*1.2)*.07;K.forEach((c,i)=>{const z=((t+i*2.6)%7.8)/7.8,a=pop(z/.09)*sm((.62-z)/.08);c.visible=z<.62;c.scale.setScalar(Math.max(.001,a*.92));const q=i%2?1:-1;c.position.set(q*mix(.5,1.55,sm(z/.14)),[1.35,.35,-.75][i]+z*1.1,mix(.3,1.25,sm(z/.14)));c.rotation.y=-q*.22})}}},

 coins(){const s=scene({size:7,p:[4,12,6],ground:'#ffcf8a'}),geo=(()=>{const k=new Kit().cyl(.43,.43,.17,'#fff',0,0,0,{q:30}).tor(.37,.035,'#fff',0,.085,0,{rx:PI/2,q:30});return k.build().children[0].geometry})();
  const im=new T.InstancedMesh(geo,new T.MeshStandardMaterial({vertexColors:true,metalness:.62,roughness:.3,envMapIntensity:2.2}),100),k=new Kit();W.slab(k,10.4,10.4,C.deep,-.35,.5);s.add(k.build(),im);im.castShadow=im.receiveShadow=true;
  const y=new Float32Array(100),o=new T.Object3D(),a=new T.Color('#ffb31f'),b=new T.Color(C.red),c=new T.Color();
  return{s,w:14.4,h:10,at:V(0,.2,0),pos:V(-5,13,14),draw(t,p,dt){for(let i=0;i<100;i++){const on=i<S.plan;y[i]+=((on?1:0)-y[i])*cl(dt*(3+(i%7)*.5));const col=i%10,row=9-Math.floor(i/10),wv=Math.max(0,1-Math.abs(((t*5)%34)-7-col-row*.6)/2.2);
    o.position.set((col-4.5)*.97,.02+wv*.34+y[i]*(1.25+Math.sin(t*2+i*.5)*.14),(row-4.5)*.97);o.rotation.set(y[i]*.3,t*y[i],0);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.copy(a).lerp(b,cl(y[i]*1.6)))}
    im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true}}},

 road(){const s=new T.Scene();s.fog=new T.Fog('#ffc9a0',40,110);const sun=W.lights(s,env,{c:'#ffe3c0',d:2.5,p:[10,13,12],size:17,map:strip?1536:2048,ground:'#d8a58c',h:1.3,env:.6});sun.shadow.camera.far=70;
  // a avenida: nossa loja na etapa 1 e a loja do cliente na etapa 4
  const A=W.block(),B=W.block(1),Z=A.clone();A.position.x=-15;B.position.x=W.BLOCK-15;Z.position.x=-15-W.BLOCK;s.add(A,B,Z);
  const X=[-15,2,19,36.3],k=new Kit();k.bx(160,.1,60,'#a9c48a',10,-.1,41,{l:'reboco'});X.forEach(x=>W.faixaPed(k,x+2.6));
  
  for(let i=0;i<0;i++)W.house(k.at(-32+i*10.5,0,16.5,PI),['#f0dcc0','#dfe3e0','#e7c9a2'][i%3]);k.at();s.add(k.build());
  const sh=W.shop(S.name||'Sua loja',S.type);sh.position.set(36.3,.13,-2.1);sh.scale.setScalar(1.04);s.add(sh);
  const F=X.map((x,i)=>{const G=new T.Group(),t=W.canvasTex(256,256,c=>{c.fillStyle='#fff';c.font='800 168px "DM Sans",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(i+1,128,138)}),q=new Kit();q.cyl(.045,.06,3.4,'#3c3e42',0,1.7,0,{l:'dark',q:14}).cyl(.2,.24,.12,'#3c3e42',0,.06,0,{l:'dark'}).sombra(.8,.8,0,0);G.add(q.build());
   const d=new T.Group(),m=new T.MeshPhysicalMaterial({color:C.cream,roughness:.35,clearcoat:1,clearcoatRoughness:.1}),c=new T.Mesh(new T.CylinderGeometry(.82,.82,.16,48),m),an=new T.Mesh(new T.TorusGeometry(.82,.045,12,60),new T.MeshStandardMaterial({color:'#d7d9dc',metalness:.95,roughness:.25})),n=W.plane(1.25,1.25,t,{e:.2});c.rotation.x=PI/2;c.castShadow=true;n.position.z=.085;d.add(c,an,n);d.position.y=4.15;d.rotation.x=-.22;d.rotation.y=.14;G.add(d);G.position.set(x-1.2,.14,-.02);s.add(G);return{d,m,n}});
  const m=W.moto();s.add(m);const cars=[].map(c=>{const q=new Kit();W.car(q,c);const g=q.build();g.add(W.beam());s.add(g);return g});
  const P=[0,2,4,5].map((n,i)=>{const o=W.person(n,{bag:i===1});s.add(o);return o}),own=W.person(1);own.position.set(37.3,.15,-.55);own.rotation.y=-PI/2;s.add(own);const atd=W.person(3);atd.position.set(-14.2,.15,-.7);atd.rotation.y=-PI/2;s.add(atd);
  const li=[...document.querySelectorAll('#entrar li')],u={d:{value:0},a:{value:0},b:{value:0}};s.add(veil(u,'.7843,.0627,.1804'));let U=-21,nome=S.name,tipo=S.type;
  return{s,full:1,cam:mob=>({p:mob?[U+1.6,7.4,20]:[U+1.8,7.4,19],l:mob?[U+.5,1.9,1.5]:[U-.1,2.1,1.5],f:mob?35:37,x:mob?0:-.215}),draw(t,p,dt,y,h){if(S.name!==nome){nome=S.name;sh.userData.name(nome||'Sua loja')}if(S.type!==tipo){tipo=S.type;sh.userData.type(tipo)}
   const Y=innerHeight*(innerWidth>860?.62:.72);let g=-21;li.forEach((l,i)=>{const b=l.getBoundingClientRect(),v=cl((Y-b.top)/Math.max(60,b.height));if(v>0)g=i?mix(X[i-1],X[i]-1.4,v):mix(-21,X[0],v)});
   const o=U;U+=(g-U)*cl(dt*1.9+(still?1:0));m.position.set(U,Math.abs(U-o)>.002?Math.sin(t*31)*.004:0,6.5);m.userData.roll(U-o);
   F.forEach((f,i)=>{const on=U>X[i]-2.2;f.m.color.set(on?C.red:'#f2e6cf');f.n.material.color.set(on?'#fff':C.ink);f.n.material.emissive.set(on?'#fff':'#000');f.d.scale.setScalar(on?1.14:1);li[i].classList.toggle('on',on)});
   cars.forEach((c,i)=>{const x=((t*(5.2+i*.7)+i*41)%92)-46;c.position.set(U-x,0,2.35);c.rotation.y=PI});
   P.forEach((o,i)=>{const e=i%2?1:-1,x=((t*(.95+.1*i)+i*12)%48)-24;o.position.set(U+x*e,.15,-.55-.2*(i%3));o.rotation.y=e>0?0:PI;o.userData.walk(t*.95+i)});own.userData.idle(t,U>26);atd.userData.idle(t,U<0);
   sun.position.set(U+10,13,14);sun.target.position.set(U,0,2);u.d.value=strip?0:1;if(strip){const z=1-2*(y+h)/Hd;u.a.value=z;u.b.value=z+.3*h/Hd}}}},

 bag(){const s=scene({size:5,ground:'#ffd9a0'}),k=new Kit(),w=3.3,h=2.7,d=2.7;
  for(const[a,b,c,x,y,z]of[[w,h,.12,0,h/2,d/2],[w,h,.12,0,h/2,-d/2],[.12,h,d,w/2,h/2,0],[.12,h,d,-w/2,h/2,0]])k.box(a,b,c,'#b0111a',x,y,z,{r:.03,l:'nylon'});
  for(const[a,b,c,x,y,z]of[[w-.14,h-.1,.02,0,h/2,d/2-.07],[w-.14,h-.1,.02,0,h/2,-d/2+.07],[.02,h-.1,d-.14,w/2-.07,h/2,0],[.02,h-.1,d-.14,-w/2+.07,h/2,0]])k.bx(a,b,c,'#dfe2e6',x,y,z,{});
  k.bx(w-.1,.06,d-.1,'#3a3a3d',0,.05,0,{l:'nylon'}).sombra(w+2,d+2,0,0,.0);for(const y of[.06,h])k.box(w+.16,.09,.06,'#151417',0,y,d/2+.06,{l:'nylon',r:.02}).box(w+.16,.09,.06,'#151417',0,y,-d/2-.06,{l:'nylon',r:.02}).box(.06,.09,d+.2,'#151417',w/2+.06,y,0,{l:'nylon',r:.02}).box(.06,.09,d+.2,'#151417',-w/2-.06,y,0,{l:'nylon',r:.02});
  for(const x of[-1,1])for(const z of[-1,1])k.box(.08,h,.08,'#151417',x*(w/2+.04),h/2,z*(d/2+.04),{l:'nylon',r:.02});k.box(w+.01,.06,.02,'#cfcfc8',0,h*.84,d/2+.065,{r:.005}).tubo([[-.55,h*.62,d/2+.07],[-.5,h*.74,d/2+.16],[.5,h*.74,d/2+.16],[.55,h*.62,d/2+.07]],.035,'#151417',{n:20});
  k.box(w+.1,.1,d+.06,'#b0111a',0,h+1.16,-d/2-.62,{rx:1.95,l:'nylon',r:.03}).bx(w-.04,.02,d-.1,'#dfe2e6',0,h+1.18,-d/2-.55,{rx:1.95}).box(w+.18,.06,d+.14,'#151417',0,h+1.14,-d/2-.68,{rx:1.95,l:'nylon',r:.02});const B=k.build();s.add(B);const lp=W.logoPlane(1.95,.15);lp.position.set(0,1.02,d/2+.072);B.add(lp);
  const F0=(x,t,a,y,f,c,al='left')=>{x.font=f;x.fillStyle=c;x.textAlign=al;x.fillText(t,a,y)};
  const cardapio=W.impresso(.95,1.3,0,(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);x.fillStyle='#8a141b';x.fillRect(0,0,w,120);F0(x,'Cardápio',w/2,80,'800 64px "DM Sans",sans-serif','#fff','center');['Pizza grande','Lanche','Açaí 500 ml','Marmita','Refrigerante'].forEach((n,i)=>{F0(x,n,36,200+i*96,'700 38px "DM Sans",sans-serif',C.ink);F0(x,['45','22','22','22','8'][i],w-36,200+i*96,'700 38px "DM Sans",sans-serif','#8a141b','right');x.fillStyle='#d9c9b0';x.fillRect(36,222+i*96,w-72,3)})}),
   marca=W.impresso(1.05,1.05,0,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#24625f';x.beginPath();x.arc(w/2,h/2,206,0,7);x.fill();x.strokeStyle='#f4e8cf';x.lineWidth=8;x.beginPath();x.arc(w/2,h/2,182,0,7);x.stroke();F0(x,'SUA',w/2,h/2-8,'900 100px Rubik','#fff','center');F0(x,'LOGO',w/2,h/2+84,'900 100px Rubik','#f4b43c','center')}),
   cartao=W.impresso(1.2,.76,0,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#26486d');g.addColorStop(1,'#122338');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#d8b765';x.beginPath();x.roundRect(44,104,82,62,10);x.fill();x.fillStyle='#ffffffcc';for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.beginPath();x.arc(54+i*112+j*21,222,6,0,7);x.fill()}F0(x,'Pix e cartão',44,288,'700 34px "DM Sans",sans-serif','#fff')}),
   horas=W.impresso(1.0,1.0,0,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#2f8a4a';x.fillRect(0,0,w,130);F0(x,'Aberto',w/2,90,'800 72px "DM Sans",sans-serif','#fff','center');F0(x,'Seg a sex',w/2,240,'700 50px "DM Sans",sans-serif',C.ink,'center');F0(x,'10h às 22h',w/2,305,'500 50px "DM Sans",sans-serif',C.ink,'center');F0(x,'Sáb e dom',w/2,400,'700 50px "DM Sans",sans-serif',C.ink,'center');F0(x,'17h às 23h',w/2,465,'500 50px "DM Sans",sans-serif',C.ink,'center')}),
   fone=W.phone(7);fone.scale.setScalar(.36);const fo=new T.Group();fo.add(fone);
  const kt=f=>{const q=new Kit();f(q);return q.build()};
  const loja=new T.Group(),lj=new Kit();W.shopfront(lj,{w:5,h:3.5,d:2.6,a:C.red,b:C.cream,wall:'#e6d3b4'});const lg=lj.build();lg.scale.setScalar(.25);lg.position.set(0,-.45,.3);loja.add(lg);
  const I=[loja,fo,horas,marca,cardapio,kt(q=>q.box(1.05,.66,.34,'#1b1b1e',0,0,0,{r:.05,q:3}).box(.34,.16,.26,'#1b1b1e',0,.38,0,{r:.04,q:2}).cyl(.27,.27,.22,'#232326',0,-.02,.26,{rx:PI/2,l:'dark',q:36}).tor(.262,.014,'#b9bcc0',0,-.02,.37,{l:'metal',q:40}).cyl(.2,.2,.04,'#0c1420',0,-.02,.36,{rx:PI/2,l:'gloss',q:36}).box(.3,.08,.02,'#3a3a3e',.36,.2,.17,{l:'dark'}).cyl(.05,.05,.05,'#b9bcc0',.36,.36,0,{l:'metal'}).box(.14,.3,.05,'#2c2c30',-.44,-.02,.17,{r:.02})),cartao,kt(q=>q.ball(.36,'#b3121b',0,.3,0,{l:'gloss',q:36,q2:24}).put(new T.ConeGeometry(.325,.74,36,1,true),'#b3121b',0,-.17,0,{rx:PI,l:'gloss'}).ball(.15,'#fff',0,.32,.26,{l:'gloss',s:[1,1,.8]}))].map((g,i)=>{g.userData.v=S.items.includes(i)?1:0;s.add(g);return g});
  return{s,w:7.6,h:7.6,at:V(0,2.5,0),pos:V(-3.4,8.2,15),draw(t,p,dt){I.forEach((g,i)=>{const on=S.items.includes(i);g.userData.v+=Math.sign((on?1:0)-g.userData.v)*Math.min(dt*1.5,Math.abs((on?1:0)-g.userData.v));const v=sm(g.userData.v),a=i/8*PI*2+t*.22,ix=(i%4-1.5)*.68,iz=i<4?-.45:.5;
   g.position.set(mix(Math.cos(a)*3.1,ix,v),mix(3.6+Math.sin(t*1.3+i)*.16,2.05+(i%3)*.22,v)+Math.sin(v*PI)*1.8,mix(Math.sin(a)*2.1,iz,v));g.rotation.set(v*.1,mix(Math.sin(t+i)*.5,(i%2?.25:-.3),v),mix(0,(i%3-1)*.2,v));g.scale.setScalar(mix(.92,.9,v))})}}},

 _hq(){const s=scene({size:8,ground:'#ff8a70'}),k=new Kit();W.slab(k,11.6,8.6,C.walk,-.2);k.box(11.6,.06,3,C.road,0,.01,2.8,{r:.03});for(let i=0;i<5;i++)k.box(1.2,.02,.12,C.line,-4.6+i*2.3,.045,3.5,{r:.005});W.tree(k.at(5,0,-1.6),1.5);k.at();s.add(k.build());
  const g=W.hq();g.position.z=-.5;s.add(g);const m=W.moto();m.scale.setScalar(1.1);m.position.set(-.9,.04,2.2);m.rotation.y=-.45;s.add(m);return{s,w:13.8,h:8.6,at:V(-.1,2,0),pos:V(5.5,4.6,17),draw(t){m.rotation.z=Math.sin(t*.8)*.012}}},

 final(){const s=new T.Scene();s.fog=new T.Fog('#f5a884',30,85);const sun=W.lights(s,env,{c:'#ffdcb4',d:2.3,p:[9,10,13],size:13,map:strip?1024:2048,ground:'#c99484',h:1.2,env:.55});sun.shadow.camera.far=60;
  const sky=new T.Mesh(new T.PlaneGeometry(260,90),new T.MeshBasicMaterial({fog:false,depthWrite:false,map:W.canvasTex(16,512,(x,w,h)=>{const l=x.createLinearGradient(0,0,0,h);l.addColorStop(0,'#7d1430');l.addColorStop(.5,'#c03a48');l.addColorStop(.75,'#f0845f');l.addColorStop(1,'#ffc48c');x.fillStyle=l;x.fillRect(0,0,w,h)})}));sky.position.set(0,26,-70);sky.renderOrder=-5;s.add(sky);
  const H1=W.hills('#b5525f','#cf7470',2);H1.scale.set(190,20,1);H1.position.set(0,7.5,-60);H1.material.map.repeat.x=1.7;H1.renderOrder=-3;s.add(H1);const CL=[0,1,2,3].map(i=>{const c=W.skyCloud(.4);c.scale.setScalar(26+i*5);c.position.z=-66+i;c.renderOrder=-4;s.add(c);return c});
  s.add(W.block(1));const shop=W.shop(S.name||'Sua loja',S.type);shop.position.set(0,.13,-2.1);shop.scale.setScalar(1.04);s.add(shop);
  const q=W.moto(),e=W.moto();q.position.set(strip?-1.5:-2.15,0,2.1);q.rotation.y=.18;s.add(q,e);
  const own=W.person(1,{apron:1,shirt:'#f1ece2'});own.position.set(-.25,.15,-.45);own.rotation.y=-PI/2-.3;s.add(own);const P=[0,2,3,5,6].map((n,i)=>{const o=W.person(n,{bag:i%2===0});o.position.set(0,.15,-.5-.25*(i%3));s.add(o);return o});
  // tablet com os pedidos chegando, aprovação e vendas
  const tb=W.tablet(),ok=W.card('Cadastro aprovado','Sua loja está no ar','#2f8a4a',0),vd=W.card('Venda feita','Pix na segunda-feira','#2f8a4a',2),np=W.card('Novo pedido!','Pode preparar',C.red,1);s.add(tb);[ok,np,vd].forEach(c=>{c.renderOrder=12;c.material.depthTest=false;s.add(c)});let nt=-1;
  {const q=new Kit();q.cyl(.03,.03,1.0,'#3c3e42',0,-1.4,-.12,{l:'dark'}).cyl(.34,.36,.04,'#3c3e42',0,-1.88,-.12,{l:'dark',q:30}).sombra(1.2,1.2,0,-.12,-1.89);tb.add(q.build())}
  const u={d:{value:0},a:{value:0},b:{value:0}};s.add(veil(u));
  return{s,shop,full:1,cam:m=>({p:m?[-3.3+Math.sin(T0*.22)*.4,1.95,11.2]:[-4.9+Math.sin(T0*.22)*.6,1.85,11.6],l:m?[.55,1.75,0]:[-.2,2.0,0],f:m?40:41,x:m?0:-.17}),draw(t,p,dt,y,h){own.userData.idle(t,(t%6)<3);{const m=!!strip,c=t%3.4,n=Math.floor(t/3.4),f=sm(c/.5),key=n*100+Math.round(f*12);tb.position.set(m?.95:.2,m?1.3:1.4,m?5.1:4.5);tb.rotation.set(-.1,m?-.34:-.42,0);tb.scale.setScalar(m?.58:.7);if(key!==nt){nt=key;tb.userData.show(n,f,S.name||'Sua loja')}
    const z=t%10.2;[[ok,.2,3.3],[np,3.6,6.7],[vd,7,10.1]].forEach(([o,a,b])=>{const q=pop((z-a)/.45)*sm((b-z)/.3);o.visible=z>a&&z<b;o.scale.setScalar(Math.max(.001,q*(m?.62:.72)));o.position.set(m?.9:.35,2.6+Math.sin(t*1.6)*.04,m?3.6:3.2);o.quaternion.copy(cam.quaternion)})}
   const x=((t*5.2)%44)-22;e.position.set(x,0,5.6);e.userData.roll(dt*5.2);P.forEach((o,i)=>{const d=i%2?1:-1,v=.8+.1*i,X=(((t*v+i*6.3)%30)-15)*d;o.position.x=X;o.rotation.y=d>0?0:PI;o.userData.walk(t*.95+i)});
   CL.forEach((c,i)=>c.position.set(((t*(.3+i*.1)+i*33)%132)-66,19+(i%3)*5,c.position.z));u.d.value=strip?0:1;if(strip){const z=1-2*(y+h)/Hd;u.a.value=z;u.b.value=z+.36*h/Hd}}}}
};
const SETS_ON={};
const rgb=c=>{const v=parseInt(c.getHexString(),16);return new T.Vector3(v>>16&255,v>>8&255,v&255).divideScalar(255)};
function backdrop(g,bg){const b=rgb(bg),dark=b.x*.3+b.y*.6+b.z*.1<.6,u={b:{value:b},l:{value:dark?V(1,.72,.55):V(.77,.3,.12)},q:{value:dark?V(1,.69,.13):V(.77,.08,.11)},t:{value:0},a:{value:1},oy:{value:0},f:{value:new T.Vector2()},m:{value:-9},k:{value:dark?V(.10,.30,.9):V(.085,.0,.8)}};
  const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 v;uniform vec3 b,l,q,k;uniform float t,a,oy,m;uniform vec2 f;
  float h(float n){return fract(sin(n*91.7)*437.5);}
  float street(vec2 p,out float pu){float r=floor(p.y),y=p.y-r-.5,w=.018+.02*step(.7,h(r+3.));float ln=1.-smoothstep(w,w+.014,abs(y));
    float s=h(r)>.5?1.:-1.,x=mod(p.x*s-t*(.25+.3*h(r+9.))+h(r)*7.,5.);pu=exp(-(x*x)*90.-y*y*900.)+.35*exp(-max(0.,x)*3.2)*step(0.,x)*(1.-smoothstep(.012,.03,abs(y)));return ln;}
  void main(){vec2 p=vec2(v.x*a,v.y+oy);float c=cos(.42),s=sin(.42);vec2 o=mat2(c,-s,s,c)*p*1.9+vec2(t*.02,0.);float p1,p2;float g=max(street(o,p1),street(vec2(o.y*.8+3.,o.x),p2));
    vec2 d=(v-f)*vec2(a,1.);float glow=exp(-dot(d,d)*1.1);vec2 e=vec2(v.x*a+sin(t*.13)*1.3,v.y+cos(t*.17)*.7);glow+=.35*exp(-dot(e,e)*.9);
    float fade=smoothstep(m,m+.34,v.y)*(.14+.86*smoothstep(-.35,.35,v.x+step(-5.,m)*9.));
    vec3 z=mix(b,l,(glow*k.x*1.6)*smoothstep(m,m+.34,v.y));z=mix(z,l,g*k.x*fade);z=mix(z,q,clamp(p1+p2,0.,1.)*k.z*.75*fade);gl_FragColor=vec4(z,1.);}`}));
  m.frustumCulled=false;m.renderOrder=-10;g.s.add(m);g.u=u}
const secs=[...document.querySelectorAll('section')].map(el=>({el,set:el.dataset.set,bg:new T.Color(el.style.getPropertyValue('--bg').trim()||getComputedStyle(el).getPropertyValue('--bg').trim())}));
const first=()=>Promise.race([Promise.all([document.fonts.load('900 40px Rubik','Açaí'),document.fonts.load('700 30px "DM Sans"','Açaí'),document.fonts.load('500 30px "DM Sans"','Açaí')]),new Promise(f=>setTimeout(f,2500))]);

let Wd=0,Hd=0,strip=0,heroH=0; // strip = altura da faixa 3D fixa no celular
const size=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(w===Wd&&h===Hd)return;Wd=w;Hd=h;r.setPixelRatio(Math.max(1,Math.min(devicePixelRatio,w<861?2:1.75)*q));strip=w<861?parseFloat(getComputedStyle(document.querySelector('#numeros .in')).paddingTop):0;heroH=parseFloat(getComputedStyle(document.querySelector('#inicio .in')).paddingTop);r.setSize(w,h,false)};
let q=1,slow=0,frames=0;window.lowQ=()=>{if(q>.55){q*=.8;Wd=0;size()}}; // em aparelho fraco, baixa a resolução antes de travar
const ptr={x:0,y:0,a:0,b:0};addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){ptr.x=e.clientX/innerWidth-.5;ptr.y=e.clientY/innerHeight-.5}},{passive:true});
const get=n=>SETS_ON[n]??=SETS[n]();
const p0=new T.Vector3();
function street(y,h,g){if(g?.cam){const m=!!strip,c=g.cam(m),fh=m?h:innerHeight;cam.fov=c.f;cam.near=.5;cam.far=160;cam.aspect=Wd/fh;cam.position.set(...c.p);cam.position.x+=ptr.a*2;cam.position.y-=ptr.b;cam.lookAt(...c.l);cam.setViewOffset(Wd,fh,Wd*c.x,-y,Wd,Hd);cam.updateProjectionMatrix();return} // a rua do topo ocupa a tela inteira
  const m=!!strip,px=ptr.a,sw=Math.sin(T0*.22);cam.fov=m?35:37;
  if(m)cam.position.set(-4.6+sw*.5,1.75,10.4);else cam.position.set(-5.2+sw*.7+px*1.6,1.75-ptr.b*.5,10.6);
  cam.near=.5;cam.far=150;const fw=Wd,fh=m?h:innerHeight;cam.aspect=fw/fh;
  cam.lookAt(m?-.35:-.85,m?1.6:1.72,0);cam.setViewOffset(fw,fh,m?0:-fw*.16,-y,Wd,Hd);cam.updateProjectionMatrix()}
function view(set,y=0,sh=strip){ // encaixa a maquete na área livre: direita no computador, faixa do topo no celular
  const m=!!strip,vh=innerHeight,R=m?[0,y+14,Wd,sh-22]:[Math.max(Wd*.47,(Wd-1320)/2+600),y+vh*.06,0,vh*.88];if(!m)R[2]=Wd-R[0]-Wd*.015;
  cam.fov=30;const asp=R[2]/R[3],tan=Math.tan(cam.fov*PI/360),d=Math.max(set.h/(2*tan),set.w/(2*tan*asp));
  p0.copy(set.pos).sub(set.at).normalize().applyAxisAngle(cam.up,-ptr.a*.5);p0.y+=ptr.b*.25;cam.position.copy(set.at).addScaledVector(p0.normalize(),d*1.04);cam.far=d*3;cam.near=d*.1;cam.lookAt(set.at);
  cam.aspect=asp;cam.setViewOffset(R[2],R[3],-R[0],-R[1],Wd,Hd)}
let last=0,T0=0,vmax=0;
function loop(ms){requestAnimationFrame(loop);if(window.filmOn||window.tourOn||document.hidden){last=ms;return}
  const raw=(ms-last)/1000;last=ms;const dt=Math.min(.05,raw);T0+=still?0:dt;size();
  if(raw<.2&&++frames>20){slow=raw>.03?slow+1:Math.max(0,slow-1);if(slow>45&&q>.55){q*=.8;slow=0;Wd=0;size()}}
  ptr.a+=(ptr.x-ptr.a)*.06;ptr.b+=(ptr.y-ptr.b)*.06;
  const vv=window.visualViewport;if(vv)vmax=Math.max(vmax,vv.height);const kb=strip&&vv&&vv.height<vmax*.8&&document.activeElement?.matches('#nome,#cad input');
  r.setViewport(0,0,Wd,Hd);r.setScissor(0,0,Wd,Hd);r.setClearColor(0,0);r.clear();
  for(const s of secs){if(!s.set)continue;const b=s.el.getBoundingClientRect();if(b.bottom<=0||b.top>=Hd)continue;
    if(s.set==='phone')S.scrollBenefit();
    let h=strip?(s.set==='hero'?heroH:s.set==='final'?innerHeight*.46:strip):innerHeight,top=0;if(kb){h=Math.min(h,vv.height*.34);top=vv.offsetTop} // teclado aberto: a cena encolhe e não cobre o campo
    const y=Math.min(Math.max(top,b.top),b.bottom-h); // acompanha a seção, gruda no topo e sai junto com ela
    const a=Math.max(0,Math.floor(Math.max(y,b.top))),z=Math.min(Hd,Math.ceil(strip?y+h:b.bottom));if(z<=a)continue;
    r.setScissor(0,Hd-z,Wd,z-a);r.setClearColor(s.bg,1);r.clear();
    const g=get(s.set);if(!g.full&&!g.u)backdrop(g,s.bg);g.full?street(y,h,g):view(g,y,h);if(g.u){const u=g.u;u.t.value=still?1:T0;u.a.value=Wd/Hd;u.oy.value=2*y/Hd;if(strip){u.f.value.set(0,1-(2*y+h)/Hd);u.m.value=1-2*(y+h)/Hd}else{u.f.value.set(.48,1-(2*y+innerHeight)/Hd);u.m.value=-9}}g.draw(still?1:T0,cl(-b.top/b.height),still?0:dt,y,h);r.render(g.s,cam)}
}
await first();size();
window.warm=()=>{const todo=secs.filter(s=>s.set&&!SETS_ON[s.set]);if(!todo.length)return;const s=get(todo[0].set);if(s.full)street(0,innerHeight,s);else{backdrop(s,todo[0].bg);view(s)}s.draw(T0,0,.016,0,innerHeight);r.compile(s.s,cam);setTimeout(warm,60)};
get('hero');window.cena=()=>({...r.info.render,q});requestAnimationFrame(loop);
import('./tour.js').then(m=>{window.openTour=m.setup(r,env,cv,()=>{size();return[Wd,Hd]});if(window.tourWait){window.tourWait=0;openTour()}}).catch(()=>{window.openTour=window.playFilm});
setTimeout(warm,window.filmOn?500:900);
