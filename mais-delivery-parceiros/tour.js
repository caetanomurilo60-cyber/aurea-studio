// Apresentação em 3D ao vivo: do pedido no app até a casa do cliente. Tudo é calculado pelo tempo t, então dá para pausar e voltar.
import * as W from './world.js';
const {T,C,Kit}=W,PI=Math.PI,$=s=>document.querySelector(s);
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=v=>{v=cl(v);return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t,V=(x,y,z)=>new T.Vector3(x,y,z);
const pop=v=>{v=cl(v);const c=1.9;return 1+(c+1)*(v-1)**3+c*(v-1)**2};
export const END=42;
export const CAPS=[[0,'O cliente pede pelo app','Ele escolhe a sua loja e faz o pedido pelo celular.','Pedido'],
 [7.2,'O pedido chega na hora','Você recebe a notificação com todos os detalhes.','Chegada'],
 [12.6,'Você prepara','Quando está pronto, o entregador parceiro leva da sua loja.','Preparo'],
 [17.6,'A entrega é com a gente','Os entregadores do Mais Delivery levam o pedido até o cliente.','Entrega'],
 [28.8,'O cliente recebe em casa','Você cuida da loja. O caminho até a porta é nosso.','Em casa'],
 [34.8,'Dinheiro toda segunda-feira','O pagamento das suas vendas cai por Pix, toda semana.','Pix']];
const RIDE=[17.4,28.6];

export function makeTour(r,env){
  const s=new T.Scene();s.background=new T.Color('#3a0814');s.fog=new T.Fog('#ffc9a0',40,140);
  const sun=W.lights(s,env,{c:'#ffe3c0',d:2.4,size:13,map:innerWidth<861?1024:2048,ground:'#d8a58c',h:1.3,env:.6});sun.shadow.camera.far=60;
  const sky=new T.Group(),D=W.dome('#c93a44','#f58a66','#ffdcae'),h1=W.hillRing('#e88a78','#f0a58a',135,34,1),h2=W.hillRing('#c9626a','#dd8577',122,24,4);D.renderOrder=-5;h1.renderOrder=-4;h2.renderOrder=-3;h1.position.y=9;h2.position.y=5;sky.add(D,h1,h2);s.add(sky);
  // cidade: avenida das lojas, esquina e rua das casas
  const A=W.block(1),B=W.block();B.position.x=60.3;const Z=A.clone();Z.position.x=-W.BLOCK;s.add(A,B,Z);
  const k=new Kit(),hc=['#f0dcc0','#e7b98c','#cfe0dc','#f3e6cf','#e8c7a2','#dfe3e8'];
  k.bx(420,.1,420,'#a9c48a',0,-.2,60,{l:'reboco'}).bx(9,.2,9,C.road,30.15,-.1,4.5,{l:'asfalto'}).bx(9,.2,70,C.road,30.15,-.1,44,{l:'asfalto'}).bx(9,.3,2.2,C.walk,30.15,0,-1,{l:'calcada'}).bx(9,.34,.16,'#dcd6ca',30.15,0,.15,{l:'reboco'});W.faixaPed(k,23.6);
  for(const x of[24.55,35.75])k.bx(2.2,.3,67,C.walk,x,0,45.5,{l:'calcada'}).bx(.16,.34,67,'#dcd6ca',x<30?25.6:34.7,0,45.5,{l:'reboco'});
  W.shopfront(k.at(30.15,.12,-2.1),{w:8.6,h:4,a:C.red,b:C.cream,wall:'#f3e3cb'});
  const ZS=[18,28,37,46.5,56,65.5,75];
  ZS.forEach((z,i)=>{W.house(k.at(20.2,0,z,PI/2),hc[i%6],i%2?'#8a3d26':'#a04a2c');W.house(k.at(40.1,0,z+1,-PI/2),hc[(i+2)%6],i%2?'#a04a2c':'#7d3a2a');
    if(i%2)W.tree(k.at(24.3,.14,z+4.8),1.3);else{W.lamp(k.at(35.2,.14,z+5,-PI/2),4.4);W.halo(s,34.25,4.5,z+5,2.4)}if(i%2===0)W.tree(k.at(36.2,.14,z-4),1.45)});
  for(let x=-44;x<14;x+=9.2)W.house(k.at(x,0,16.4,PI),hc[Math.abs(Math.round(x))%6]);
  for(let i=0;i<16;i++)W.tree(k.at(-40+i*6.1,-.1,27+((i*7)%5)*5),1.7);W.car(k.at(33.4,0,62,PI/2),'#fffaf1');
  k.at();s.add(k.build());
  const name=window.site?.name||'Sua loja',shop=W.shop(name,window.site?.typed?window.site.type:2);shop.position.set(0,.13,-2.1);shop.scale.setScalar(1.04);s.add(shop);
  const P=(i,o)=>{const a=W.person(i,o);s.add(a);return a};
  const own=P(1,{shirt:'#f1ece2'}),ownB=P(1,{shirt:'#f1ece2',bag:1}),cli=P(3,{shirt:'#24557f'}),cliB=P(3,{shirt:'#24557f',bag:1}),walk=[0,2,5,6].map(i=>P(i,{bag:i%2}));
  const m=W.moto();s.add(m);
  const ph=W.phone(0),scr=W.APP(name);ph.scale.setScalar(.5);s.add(ph);let scrN=-1;
  const cards=[W.card('Novo pedido!','Pode preparar',C.red,1),W.card('Pedido entregue','Cliente atendido','#e88a10',0),W.card('Pix recebido','Toda segunda-feira','#2f8a4a',2)];cards.forEach(c=>{c.renderOrder=9;c.material.depthTest=false;s.add(c)});
  // o pedido voando até a loja
  const ping=new T.Group();ping.add(new T.Mesh(new T.SphereGeometry(.16,16,12),new T.MeshBasicMaterial({color:'#fff3cf',fog:false})));for(const z of[1.6,3.2])W.halo(ping,0,0,0,z);const tail=Array.from({length:12},(_,i)=>W.halo(s,0,0,0,1.5-i*.1));s.add(ping);
  // moedas do Pix
  const cg=new Kit().cyl(.3,.3,.08,'#e2a324',0,0,0,{l:'gloss',q:34}).cyl(.22,.22,.09,'#f0bb4a',0,0,0,{l:'gloss',q:30}).build(),coins=Array.from({length:24},()=>{const c=cg.clone();s.add(c);return c});
  // caminho da moto
  const path=new T.CatmullRomCurve3([[2.5,1.7],[5.2,2.1],[9,4.3],[13,6.2],[18,6.5],[22.5,6.5],[25.6,7.1],[27.4,9],[27.95,12],[27.95,18],[27.95,26],[27.95,34],[27.8,40],[27.1,44],[26.7,46.3]].map(a=>V(a[0],0,a[1])),false,'centripetal');path.arcLengthDivisions=500;const LEN=path.getLength();
  const prog=t=>{const u=cl((t-RIDE[0])/(RIDE[1]-RIDE[0])),a=.16,v=1/(1-a);return u<a?v*u*u/(2*a):u>1-a?1-v*(1-u)**2/(2*a):v*(u-a/2)};
  const at=u=>path.getPointAt(cl(u)),dir=u=>at(Math.min(1,u+.035)).sub(at(Math.max(0,u-.035))).normalize();
  const cam=new T.PerspectiveCamera(40,1,.3,400),F=V(0,0,0),pos=V(0,0,0),look=V(0,0,0),p2=V(0,0,0),l2=V(0,0,0);
  // câmera parada por momentos; cada linha: tempo, posição, alvo, abertura
  const K=[[0,[30.6,2.2,49.4],[23.3,1.75,46.1],36],[4.6,[29.2,2,48.6],[23.4,1.75,46.1],36],[7.7,[-3.4,2.3,10.4],[.6,2.2,-1],40],[12,[-2.4,2.1,9.4],[.7,2.1,-1],40],[13.8,[-1.2,2,8.2],[1.5,1.35,.6],40],[17.6,[.6,1.9,8.3],[2,1.3,1],40]],
   K2=[[28.4,[31.6,2.1,50.2],[25.2,1.45,46.4],38],[34.9,[30.9,1.9,49.6],[25,1.4,46.4],36]],K3=[[34.8,[-3.1,1.9,9.4],[.8,2.05,-.6],38],[END,[-1.7,2.2,8.2],[.9,2.1,-.6],36]];
  const key=(L,t,P,Q)=>{let i=0;while(i<L.length-2&&t>L[i+1][0])i++;const a=L[i],b=L[i+1],u=sm((t-a[0])/(b[0]-a[0]));P.set(...a[1]).lerp(p3.set(...b[1]),u);Q.set(...a[2]).lerp(p3.set(...b[2]),u);return mix(a[3],b[3],u)},p3=V(0,0,0);
  const drag={x:0,y:0,on:0};
  const show=(o,t,a,b)=>{const q=pop((t-a)/.45)*sm((b-t)/.25);o.visible=t>a&&t<b;o.scale.setScalar(Math.max(.001,q));return q};
  function draw(t,w,h,H){
    const u=prog(t),b=at(u),d=dir(u),riding=t>RIDE[0]&&t<RIDE[1];
    m.position.set(b.x,riding?Math.sin(t*33)*.006:0,b.z);m.rotation.set(0,Math.atan2(-d.z,d.x),0);const turn=dir(u+.03).cross(dir(Math.max(0,u-.03))).y;m.rotateX(cl(-turn*1.1,-.3,.3)*(riding?1:0));m.userData.w.forEach(q=>q.rotation.z=-u*LEN/.345);
    // cliente
    const wk=sm((t-29)/2.3),got=t>31.7,cx=mix(22.3,25.35,wk),c=got?cliB:cli;cli.visible=!got;cliB.visible=got;c.position.set(cx,.14*cl((cx-23.4)/.2),mix(47,46.35,wk));c.rotation.y=t<20?-.35:t>29&&t<31.3?0:-.15;
    t>29&&t<31.3?c.userData.walk(t):c.userData.idle(t,got&&t>32.3,!got&&t<20);
    // telefone do cliente
    const sh=pop((t-.7)/.5)*sm((5.6-t)/.5);ph.visible=sh>.01;ph.scale.setScalar(Math.max(.001,.5*sh));ph.position.set(24.1,1.95+Math.sin(t*1.5)*.04,45.2);ph.rotation.set(0,1.02+Math.sin(t*.9)*.07,0);const n=t<1.9?0:t<3.6?1:2;if(n!==scrN){ph.userData.show(scr[n]);scrN=n}
    // pedido voando
    const fly=q=>{q=sm(q);return p3.set(mix(24.1,1,q),mix(2.3,2.6,q)+Math.sin(q*PI)*11,mix(45.2,.2,q)).clone()},q=(t-4.3)/3.1;ping.visible=q>0&&q<1;if(ping.visible)ping.position.copy(fly(q));tail.forEach((o,i)=>{const z=q-.012*(i+1);o.visible=ping.visible&&z>0;if(o.visible){o.position.copy(fly(z));o.quaternion.copy(cam.quaternion)}});ping.quaternion.copy(cam.quaternion);
    // lojista
    const has=t>12.9&&t<16.2,o=has?ownB:own,go=sm((t-13.4)/1.9),bk=sm((t-16.6)/1.6),ox=mix(mix(.85,.72,go),.85,bk),oz=mix(mix(-.6,1.6,go),-.6,bk);own.visible=!has;ownB.visible=has;o.position.set(ox,oz>.25?0:.15,oz);const wl=t>13.4&&t<15.3||t>16.6&&t<18.2;
    o.rotation.y=t>13.4&&t<15.2?-PI/2:t>=15.2&&t<16.4?0:t>16.6&&t<18.2?PI/2:-PI/2+.25;wl?o.userData.walk(t,.8):o.userData.idle(t,t>8.2&&t<11||t>35.4);
    walk.forEach((a,i)=>{const e=i%2?1:-1,x=(((t*.9+i*13+4)%52)-26)*e;a.position.set(x,.15,-.75-.2*(i%3));a.rotation.y=e>0?0:PI;a.userData.walk(t+i)});
    const put=(i,a,z,x,y,zz)=>{const c=cards[i];show(c,t,a,z);c.position.set(x,y+Math.sin(t*1.6)*.05,zz)};put(0,7.5,12.9,-.3,2.55,1.5);put(1,32,34.7,24.9,2.5,46.3);put(2,35.5,41.3,-.4,2.5,1.5);
    coins.forEach((c,i)=>{const z=cl((t-36.2-i*.13)/.55),st=i%3,l=Math.floor(i/3);c.visible=z>0;c.position.set(2.05+st*.68,.2+l*.095+(1-z*z)*5,.35+(st%2)*.3);c.rotation.set((1-z)*6,0,(1-z)*3)});
    // câmera
    let fov;if(t<RIDE[0])fov=key(K,t,pos,look);
    else if(t<K3[0][0]){const v=cl((t-RIDE[0])/(RIDE[1]-RIDE[0])),G=[[0,.95,6.6,1.9],[.3,.8,6.2,1.5],[.5,2.9,6.6,3],[.68,3.5,6.2,2.3],[1,5.25,5.8,1.8]];let i=0;while(i<3&&v>G[i+1][0])i++;const e=sm((v-G[i][0])/(G[i+1][0]-G[i][0])),X=j=>mix(G[i][j],G[i+1][j],e);
      const f=Math.atan2(d.z,d.x)+X(1),R=X(2);pos.set(b.x+Math.cos(f)*R,X(3),b.z+Math.sin(f)*R);look.set(b.x+d.x*.5,1.2,b.z+d.z*.5);fov=44;
      if(t<RIDE[0]+1.8){const g=sm((t-RIDE[0])/1.8),f2=key(K,17.6,p2,l2);pos.lerpVectors(p2,pos.clone(),g);look.lerpVectors(l2,look.clone(),g);fov=mix(f2,fov,g)}
      if(t>27.4){const g=sm((t-27.4)/2),f2=key(K2,Math.max(28.4,t),p2,l2);pos.lerp(p2,g);look.lerp(l2,g);fov=mix(fov,f2,g)}}
    else fov=key(K3,t,pos,look);
    if(t>4.6&&t<7.7){const e=sm((t-4.6)/3.1);pos.y+=Math.sin(e*PI)*19;look.lerp(l2.set(.6,2.2,-1),sm(Math.min(1,e*1.9)))}
    if(!drag.on){drag.x*=.93;drag.y*=.93}pos.sub(look);const R=pos.length(),yaw=Math.atan2(pos.z,pos.x)+drag.x,pit=cl(Math.asin(cl(pos.y/R,-1,1))+drag.y,.02,1.1);pos.set(Math.cos(yaw)*Math.cos(pit)*R,Math.sin(pit)*R,Math.sin(yaw)*Math.cos(pit)*R).add(look);
    const asp=w/h,tn=Math.tan(fov*PI/360);cam.fov=Math.atan(Math.max(tn,tn*.98/asp))*360/PI;cam.aspect=asp;cam.position.copy(pos);cam.lookAt(look);
    const low=asp<1?.11:.1;cam.setViewOffset(w,h,0,h*low,w,h); // sobe a cena para a legenda caber
    sky.position.set(pos.x,0,pos.z);cards.forEach(c=>c.quaternion.copy(cam.quaternion));const fx=riding?b.x:look.x,fz=riding?b.z:look.z;sun.position.set(fx+9,10,fz+13);sun.target.position.set(fx,0,fz);
    r.setViewport(0,H-h,w,h);r.setScissor(0,H-h,w,h);r.setClearColor('#3a0814',1);r.clear();r.render(s,cam)}
  return{draw,drag,rename(n){shop.userData.name(n||'Sua loja');const q=W.APP(n||'Sua loja');scr.splice(0,3,...q);scrN=-1},type(i){shop.userData.type(i)}}
}

/* ---------- janela e controles ---------- */
export function setup(r,env,cv,sizes){
  const box=$('#tour'),bar=$('#t-bar'),cap=$('#t-cap'),btn=$('#t-play'),end=$('#t-end'),fade=$('#t-fade'),chap=$('#t-ch');let T1,t=0,play=false,last=0,raf=0,ci=-1,slow=0,back;
  chap.innerHTML=CAPS.map((c,i)=>`<button type="button" style="left:${c[0]/END*100}%;width:${((CAPS[i+1]?.[0]??END)-c[0])/END*100}%">${c[3]}</button>`).join('');
  const cb=[...chap.children];bar.max=END;
  const mm=v=>`0:${String(Math.floor(v)).padStart(2,'0')}`;
  const ui=()=>{bar.value=t;bar.style.setProperty('--p',t/END*100+'%');bar.setAttribute('aria-valuetext',mm(t));$('#t-time').textContent=`${mm(t)} / ${mm(END)}`;let i=0;CAPS.forEach((c,j)=>{if(t>=c[0])i=j});
    if(i!==ci){ci=i;cap.classList.remove('on');void cap.offsetWidth;cap.children[0].textContent=CAPS[i][1];cap.children[1].textContent=CAPS[i][2];cap.classList.add('on');cb.forEach((b,j)=>j===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'))}
    btn.classList.toggle('on',play);box.classList.toggle('late',t>6);btn.setAttribute('aria-label',play?'Pausar':'Continuar');const e=t>=END-.01;if(box.classList.contains('end')!==e){box.classList.toggle('end',e);end.inert=!e;if(e)$('#t-go').focus({preventScroll:true})}
    fade.style.opacity=Math.max(0,1-t/.5,1-Math.abs(t-34.8)/.38)};
  const step=ms=>{raf=requestAnimationFrame(step);const raw=(ms-last)/1000,dt=Math.min(.12,raw);last=ms;if(document.hidden)return;if(raw<.25){slow=raw>.034?slow+1:Math.max(0,slow-1);if(slow>40){slow=0;window.lowQ?.()}}if(play){t=Math.min(END,t+dt);if(t>=END)play=false}ui();const[w,H]=sizes();T1.draw(t,w,Math.min(H,innerHeight),H)};
  const go=v=>{t=cl(v,0,END);ci=-1;ui()},toggle=()=>{if(t>=END)t=0;play=!play;ui()};
  const open=()=>{if(window.tourOn)return;back=document.activeElement;box.hidden=false;window.tourOn=true;document.documentElement.classList.add('lock','touring');document.querySelectorAll('header,main,footer,#fix').forEach(e=>e.inert=true);t=0;ci=-1;play=false;ui();
    requestAnimationFrame(()=>requestAnimationFrame(()=>{T1??=makeTour(r,env);T1.rename(window.site.name);if(window.site.typed)T1.type(window.site.type);T1.drag.x=T1.drag.y=0;play=true;last=performance.now();raf=requestAnimationFrame(step);btn.focus({preventScroll:true})}))};
  const close=()=>{cancelAnimationFrame(raf);play=false;box.hidden=true;window.tourOn=false;document.documentElement.classList.remove('lock','touring');document.querySelectorAll('header,main,footer,#fix').forEach(e=>e.inert=false);back?.focus({preventScroll:true})};
  btn.onclick=toggle;$('#t-x').onclick=close;$('#t-re').onclick=()=>{go(0);play=true;btn.focus({preventScroll:true})};$('#t-go').onclick=()=>{close();window.goForm()};bar.oninput=()=>go(+bar.value);cb.forEach((b,i)=>b.onclick=()=>{go(CAPS[i][0]+.02);play=true});
  addEventListener('keydown',e=>{if(!window.tourOn)return;if(e.key==='Escape')close();else if(e.key===' '&&e.target===document.body||e.key==='k'){e.preventDefault();toggle()}else if(e.target!==bar&&e.key==='ArrowRight')go(t+3);else if(e.target!==bar&&e.key==='ArrowLeft')go(t-3)});
  const g=$('#t-drag');let x,y,mv;g.onpointerdown=e=>{x=e.clientX;y=e.clientY;mv=0;g.setPointerCapture(e.pointerId);if(T1)T1.drag.on=1};g.onpointermove=e=>{if(!T1?.drag.on)return;const a=e.clientX-x,b=e.clientY-y;mv+=Math.abs(a)+Math.abs(b);x=e.clientX;y=e.clientY;T1.drag.x+=a*.0042;T1.drag.y=cl(T1.drag.y+b*.003,-.3,.8);if(mv>12)box.classList.add('dr')};g.onpointerup=()=>{if(T1)T1.drag.on=0;if(mv<8)toggle()};g.onpointercancel=()=>{if(T1)T1.drag.on=0};
  window.tourSeek=v=>{go(v);play=false};
  return open}
