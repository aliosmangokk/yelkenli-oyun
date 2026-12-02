// Yelkenli Oyun — oyun kodu (Three.js r128)
// Model ayarları: modeller/gemi.glb varsa kodla çizilen gemi yerine o kullanılır.
// donme: model ters/yan duruyorsa 90/180/270 dene · uzunluk: oyundaki gemi boyu · suHatti: modelin dibi (daha küçük = daha derin)
const MODEL={yol:'modeller/gemi.glb',uzunluk:18,donme:0,suHatti:-1.6};
const wrap=document.getElementById('wrap'),hud=document.getElementById('hud'),wa=document.getElementById('wa'),H=()=>innerHeight,W=()=>innerWidth;
const R=new THREE.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(W(),H());R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
wrap.appendChild(R.domElement);const cv=R.domElement;cv.tabIndex=0;cv.style.outline='none';cv.style.display='block';
const S=new THREE.Scene(),FOG=new THREE.Color(0x9fb6c6);S.background=FOG;S.fog=new THREE.Fog(FOG,170,420);
const C=new THREE.PerspectiveCamera(40,W()/H(),.5,600);
S.add(new THREE.HemisphereLight(0xdfefff,0x1d3448,.75));
const sun=new THREE.DirectionalLight(0xfff1dc,1.15);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:1,far:90});sun.shadow.bias=-.0005;S.add(sun,sun.target);
const SUN=new THREE.Vector3(.45,.8,.4).normalize();
const wh=(x,z,t)=>.45*(.35*Math.sin(x*.12+t*1.1)+.25*Math.sin(z*.17+t*1.4+x*.05)+.15*Math.sin((x+z)*.31+t*2)+.08*Math.sin((x-z)*.55+t*2.6));
const OG=new THREE.PlaneGeometry(900,900,170,170);OG.rotateX(-Math.PI/2);
const OM=new THREE.ShaderMaterial({uniforms:{t:{value:0},cam:{value:new THREE.Vector3()},sun:{value:SUN},fogc:{value:FOG}},
vertexShader:`uniform float t;varying vec3 vW;varying vec3 vN;
float h(vec2 p){return .45*(.35*sin(p.x*.12+t*1.1)+.25*sin(p.y*.17+t*1.4+p.x*.05)+.15*sin((p.x+p.y)*.31+t*2.)+.08*sin((p.x-p.y)*.55+t*2.6));}
void main(){vec4 w=modelMatrix*vec4(position,1.);w.y=h(w.xz);float e=.6;
vN=normalize(vec3(h(w.xz-vec2(e,0.))-h(w.xz+vec2(e,0.)),2.*e,h(w.xz-vec2(0.,e))-h(w.xz+vec2(0.,e))));vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:`uniform float t;uniform vec3 cam;uniform vec3 sun;uniform vec3 fogc;varying vec3 vW;varying vec3 vN;
void main(){vec3 n=normalize(vN+vec3(.06*sin(vW.x*1.3+t*2.)+.04*sin(vW.z*2.7-t*1.7+vW.x*.4),0.,.06*cos(vW.z*1.1+t*1.8)+.04*cos(vW.x*2.3+t*1.3-vW.z*.5)));
vec3 v=normalize(cam-vW);float fr=pow(1.-max(dot(n,v),0.),3.);
float b=.5+.25*sin(vW.x*.035+vW.z*.02+t*.15)+.25*sin(vW.z*.05-vW.x*.015-t*.12);vec3 col=mix(vec3(.05,.22,.33),vec3(.08,.3,.42),b);col*=.92+.1*n.y+.06*clamp(vW.y*2.,-1.,1.);
col=mix(col,vec3(.62,.74,.84),fr*.15);
vec3 n2=normalize(vN+(n-vN)*.35);col+=pow(max(dot(reflect(-sun,n2),v),0.),40.)*vec3(1.,.95,.85)*.06;

col=mix(col,fogc,smoothstep(170.,420.,length(cam-vW)));gl_FragColor=vec4(col,1.);}`});
const ocean=new THREE.Mesh(OG,OM);S.add(ocean);
function tex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
const sideBrown=tex(1024,256,g=>{g.fillStyle='#6e3a19';g.fillRect(0,0,1024,256);for(let y=0;y<256;y+=11){g.fillStyle=y%22?'rgba(0,0,0,.2)':'rgba(255,200,140,.07)';g.fillRect(0,y,1024,2)}
g.fillStyle='#e0a922';g.fillRect(0,0,1024,12);g.fillRect(0,56,1024,8);g.fillRect(0,122,1024,7);
for(let x=40;x<1000;x+=74){g.fillStyle='#e0a922';g.fillRect(x,76,26,26);g.fillStyle='#17110c';g.fillRect(x+5,81,16,16)}
g.fillStyle='#331a0b';g.fillRect(0,185,1024,71)});
const side=tex(1024,256,g=>{g.fillStyle='#4b545d';g.fillRect(0,0,1024,256);for(let y=0;y<256;y+=10){g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,y,1024,2);g.fillStyle='rgba(255,255,255,.07)';g.fillRect(0,y+2,1024,1)}
for(let i=0;i<160;i++){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(Math.random()*1024,Math.floor(Math.random()*26)*10,2,10)}for(let i=0;i<50;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.06})`;g.fillRect(Math.random()*1024,Math.floor(Math.random()*26)*10,60+Math.random()*140,10)}
g.fillStyle='#d9a521';g.fillRect(0,0,1024,9);g.fillStyle='#7d5a12';g.fillRect(0,9,1024,2);g.fillStyle='#d9a521';g.fillRect(0,18,1024,4);g.fillRect(0,98,1024,6);g.fillStyle='#2a3036';g.fillRect(0,110,1024,146)});
const deck=tex(512,256,g=>{g.fillStyle='#8a6440';g.fillRect(0,0,512,256);for(let y=0;y<256;y+=16){g.fillStyle=`rgba(0,0,0,${.12+Math.random()*.1})`;g.fillRect(0,y,512,2)}for(let i=0;i<70;i++){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(Math.random()*512,Math.floor(Math.random()*16)*16,2,16)}});
const HG=new THREE.BoxGeometry(16,3.2,5,32,8,10),hp=HG.attributes.position;
for(let i=0;i<hp.count;i++){let x=hp.getX(i),y=hp.getY(i),z=hp.getZ(i),t=x/8,yy=Math.min(1,Math.max(0,(y+1.6)/3.2));
let w=t>.15?Math.cos((t-.15)/.85*Math.PI/2)*.94+.06:1;if(t<-.8)w*=1-(-.8-t)*.7;w*=.42+.58*Math.pow(yy,.6);
if(yy>.99){y+=.3*t*t;if(t<-.55)y+=1.3;if(t>.62)y+=.55}
if(yy<.01){if(t>.4)y+=(t-.4)*2.4;if(t<-.7)y+=(-.7-t)*1.6}
hp.setXYZ(i,x,y,z*w)}HG.computeVertexNormals();
const mSide=new THREE.MeshStandardMaterial({map:side,roughness:.5,metalness:.2}),mDeck=new THREE.MeshStandardMaterial({map:deck,roughness:.85}),mDark=new THREE.MeshStandardMaterial({color:0x2a160a,roughness:.9});
const black=new THREE.MeshStandardMaterial({color:0x1b1b1d,roughness:.55}),gold=new THREE.MeshStandardMaterial({color:0xe0a920,roughness:.35,metalness:.55}),brown=new THREE.MeshStandardMaterial({color:0x5a2f14,roughness:.7});
const sailMat=new THREE.MeshStandardMaterial({color:0xf6f3ec,roughness:.9,side:THREE.DoubleSide});
const ship=new THREE.Group();ship.rotation.order='YXZ';const hull=new THREE.Mesh(HG,[mSide,mSide,mDeck,mDark,mSide,mSide]);hull.castShadow=hull.receiveShadow=true;ship.add(hull);
const dy=x=>1.6+.3*(x/8)**2;
function mk(geo,m,x,y,z){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;ship.add(o);return o}
mk(new THREE.BoxGeometry(1.8,.35,1.6),brown,1.8,dy(1.8)+.15,0);mk(new THREE.BoxGeometry(1.4,.35,1.4),brown,-1.6,dy(-1.6)+.15,0);
mk(new THREE.BoxGeometry(.25,1.3,3.6),gold,-4.35,dy(-4.4)+.6,0);
const sails=[],lines=[];
function sailGeo(wt,wb,h){const g=new THREE.PlaneGeometry(1,1,8,8),p=g.attributes.position,base=[];for(let i=0;i<p.count;i++){const u=p.getX(i),vv=p.getY(i)+.5,wd=wb+(wt-wb)*vv;base.push([u*wd,-(1-vv)*h,Math.sin(Math.PI*(u+.5))*(.35+.65*Math.sin(Math.PI*(1-vv*.85)))]);p.setXYZ(i,0,-(1-vv)*h,u*wd)}g.userData.base=base;return g}
const masts=[[4.6,13.5,6.4],[.3,16,7.6],[-3.6,12.5,5.6]];let mainTop;
masts.forEach(([x,h,L],mi)=>{const y0=dy(x);mk(new THREE.CylinderGeometry(.13,.22,h,10),black,x,y0+h/2,0);
for(let b=y0+1.2;b<y0+h-.3;b+=1.6)mk(new THREE.CylinderGeometry(.25,.25,.2,10),gold,x,b,0);
const lv=[.38,.64,.86].map(f=>y0+f*h),ln=[L,L*.8,L*.6];
lv.forEach((yy,i)=>{const yd=mk(new THREE.CylinderGeometry(.09,.09,ln[i],6),black,x+.15,yy,0);yd.rotation.x=Math.PI/2;
[-1,1].forEach(s=>{for(let k=.18;k<.5;k+=.16)mk(new THREE.BoxGeometry(.22,.22,.22),gold,x+.15,yy,s*ln[i]*k*2*.98)});
const bot=i?lv[i-1]+.15:y0+2,wb=i?ln[i-1]*.9:L*.95,sg=sailGeo(ln[i]*.92,wb,yy-bot),sm=new THREE.Mesh(sg,sailMat);sm.position.set(x+.35,yy-.1,0);sm.castShadow=true;sm.receiveShadow=true;ship.add(sm);sails.push({m:sm,b:.9+i*.1})});
if(mi===1){mk(new THREE.CylinderGeometry(.75,.6,.4,12),brown,x,y0+h*.7,0);mk(new THREE.CylinderGeometry(.78,.78,.08,12),gold,x,y0+h*.7+.2,0);mainTop=y0+h}
const top=y0+h*.86;[-1,1].forEach(s=>{for(let k=-1;k<=1;k++)lines.push(x,top,0,x+k*.9-.6,y0+.1,s*2.35)})});
const bd=new THREE.Vector3(Math.cos(.3),Math.sin(.3),0),bb=new THREE.Vector3(7.1,dy(7.1)+.45,0),tip=bb.clone().addScaledVector(bd,7);
const bs=mk(new THREE.CylinderGeometry(.09,.16,7,8),black,0,0,0);bs.position.copy(bb).addScaledVector(bd,3.5);bs.rotation.z=-(Math.PI/2-.3);
function tri(a,b,c){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c],3));g.computeVertexNormals();const m=new THREE.Mesh(g,sailMat);m.castShadow=true;ship.add(m);return m}
const fx=4.6,fy=dy(4.6),mid=bb.clone().addScaledVector(bd,4);
tri(tip.toArray(),[fx+.2,fy+13.5*.84,0],[fx+.8,fy+2.2,0]);tri(mid.toArray(),[fx+.2,fy+13.5*.6,0],[fx+.9,fy+1.8,0]);
const mz=-3.6,my=dy(-3.6);const sp=new THREE.BufferGeometry();sp.setAttribute('position',new THREE.Float32BufferAttribute([mz-.2,my+2.3,0,mz-.2,my+8.6,0,mz-5,my+3.2,0,mz-.2,my+8.6,0,mz-5,my+6.4,0,mz-5,my+3.2,0],3));sp.computeVertexNormals();const spk=new THREE.Mesh(sp,sailMat);spk.castShadow=true;ship.add(spk);
mk(new THREE.CylinderGeometry(.07,.07,5,6),black,mz-2.6,my+3.2,0).rotation.z=Math.PI/2;
lines.push(...tip.toArray(),fx,fy+13.5,0,fx,fy+13.5,0,.3,dy(.3)+16,0,.3,dy(.3)+16,0,-3.6,my+12.5,0,-3.6,my+12.5,0,-8,dy(-8)+1.5,0);
const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lines,3));ship.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x111111})));
const flagG=new THREE.PlaneGeometry(2.2,1.3,10,4);flagG.translate(1.1,0,0);const flag=mk(flagG,new THREE.MeshStandardMaterial({color:0x6a2bb0,side:THREE.DoubleSide,roughness:.8}),.3,mainTop+.2,0);
const hw=(x,y)=>{const t=x/8,yy=Math.min(1,Math.max(0,(y+1.6)/3.2));let w=t>.15?Math.cos((t-.15)/.85*Math.PI/2)*.94+.06:1;if(t<-.8)w*=1-(-.8-t)*.7;return 2.5*w*(.42+.58*Math.pow(yy,.6))};
function onSide(o,x,y,s,out){const e=.05,hx=(hw(x+e,y)-hw(x-e,y))/(2*e),hy=(hw(x,y+e)-hw(x,y-e))/(2*e);o.rotation.order='YXZ';o.rotation.y=Math.atan2(-hx,s);o.rotation.x=Math.atan(hy);o.position.set(x,y,s*(hw(x,y)+(out||0)));ship.add(o);return o}
const iron=new THREE.MeshStandardMaterial({color:0x2b2f33,roughness:.45,metalness:.6}),holeM=new THREE.MeshStandardMaterial({color:0x101010,roughness:1}),steel=new THREE.MeshStandardMaterial({color:0x3b4249,roughness:.55,metalness:.25});
const portG=new THREE.TorusGeometry(.34,.085,8,20),holeG=new THREE.CircleGeometry(.33,16),barG=new THREE.CylinderGeometry(.11,.13,.6,8);barG.rotateX(Math.PI/2);barG.translate(0,0,.12);
[-1,1].forEach(s=>{for(let x=-4.6;x<=3.7;x+=1.64){const g=new THREE.Group(),r=new THREE.Mesh(portG,gold),h=new THREE.Mesh(holeG,holeM),b=new THREE.Mesh(barG,black);h.position.z=-.01;r.castShadow=true;g.add(r,h,b);onSide(g,x,.82,s,.05)}
const a=new THREE.Group(),sh=new THREE.Mesh(new THREE.BoxGeometry(.12,1.25,.08),iron),stk=new THREE.Mesh(new THREE.BoxGeometry(.75,.1,.1),iron),arm=new THREE.Mesh(new THREE.TorusGeometry(.36,.06,6,14,Math.PI),iron),rg=new THREE.Mesh(new THREE.TorusGeometry(.13,.035,6,12),gold);
stk.position.y=.5;arm.rotation.z=Math.PI;arm.position.y=-.3;rg.position.y=.72;[-1,1].forEach(k=>{const f=new THREE.Mesh(new THREE.ConeGeometry(.1,.25,4),iron);f.position.set(k*.36,-.22,0);a.add(f)});a.add(sh,stk,arm,rg);a.traverse(o=>{if(o.isMesh)o.castShadow=true});onSide(a,5.05,.78,s,.06);
const sc=new THREE.CatmullRomCurve3([[4.3,1.42],[5.6,1.4],[6.6,1.3],[7.35,1.05],[7.7,.75],[7.5,.5],[7.2,.62]].map(([x,y])=>new THREE.Vector3(x,y,s*(hw(x,y)+.05))));ship.add(new THREE.Mesh(new THREE.TubeGeometry(sc,48,.065,6),gold));
const st2=new THREE.CatmullRomCurve3([[-7.4,1.3],[-6.4,1.42],[-5.3,1.45],[-4.7,1.42]].map(([x,y])=>new THREE.Vector3(x,y,s*(hw(x,y)+.05))));ship.add(new THREE.Mesh(new THREE.TubeGeometry(st2,20,.065,6),gold));
const rl=[];for(let x=-4.3;x<=4.9;x+=.6)rl.push(new THREE.Vector3(x,dy(x)+.2,s*hw(x,1.6)*.97));ship.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rl),40,.055,6),gold))});
const beak=new THREE.CatmullRomCurve3([[7.6,-.4],[8.8,-.05],[9.7,.55],[10.15,1.2],[9.9,1.75]].map(([x,y])=>new THREE.Vector3(x,y,0)));const bk=new THREE.Mesh(new THREE.TubeGeometry(beak,30,.24,8),steel);bk.castShadow=true;ship.add(bk);
[-1,1].forEach(s=>{const c=new THREE.CatmullRomCurve3(beak.points.map(p=>new THREE.Vector3(p.x,p.y,s*.21)));ship.add(new THREE.Mesh(new THREE.TubeGeometry(c,30,.06,6),gold))});mk(new THREE.SphereGeometry(.22,10,8),gold,9.9,1.8,0);
S.add(ship);
const eSide=new THREE.MeshStandardMaterial({map:sideBrown,roughness:.6,metalness:.05}),eSail=new THREE.MeshStandardMaterial({color:0x35312d,roughness:.9,side:THREE.DoubleSide}),eFlag=new THREE.MeshStandardMaterial({color:0xb3261e,side:THREE.DoubleSide,roughness:.8});
const enemy=ship.clone();enemy.traverse(o=>{if(o.material===sailMat){o.geometry=o.geometry.clone();o.material=eSail;const b=o.geometry.userData.base;if(b&&b.length===o.geometry.attributes.position.count){const p=o.geometry.attributes.position;for(let i=0;i<b.length;i++)p.setX(i,b[i][2]*.8);o.geometry.computeVertexNormals()}}else if(o.geometry===flagG)o.material=eFlag;else if(Array.isArray(o.material))o.material=[eSide,eSide,mDeck,mDark,eSide,eSide]});S.add(enemy);

function modelYukle(url){if(!THREE.GLTFLoader)return;new THREE.GLTFLoader().load(url,g=>{const m=g.scene;m.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});
let b=new THREE.Box3().setFromObject(m),sz=b.getSize(new THREE.Vector3());if(sz.z>sz.x)m.rotation.y=Math.PI/2;m.rotation.y+=MODEL.donme*Math.PI/180;
const w=new THREE.Group();w.add(m);b=new THREE.Box3().setFromObject(w);sz=b.getSize(new THREE.Vector3());w.scale.setScalar(MODEL.uzunluk/Math.max(sz.x,sz.z));
b=new THREE.Box3().setFromObject(w);const c=b.getCenter(new THREE.Vector3());w.position.set(-c.x,MODEL.suHatti-b.min.y,-c.z);
ship.children.forEach(o=>o.visible=false);ship.add(w);
const we=w.clone(true);we.traverse(o=>{if(o.isMesh){o.material=Array.isArray(o.material)?o.material.map(x=>x.clone()):o.material.clone();[].concat(o.material).forEach(x=>{if(x.color)x.color.multiplyScalar(.55).add(new THREE.Color(0x2a0505))})}});
enemy.children.forEach(o=>o.visible=false);enemy.add(we);console.log('Gemi modeli yüklendi:',url)},undefined,()=>console.log('Model bulunamadı, kodla çizilen gemi kullanılıyor'))}
modelYukle(MODEL.yol);
const eRing=new THREE.Mesh(new THREE.RingGeometry(10.2,10.9,72),new THREE.MeshBasicMaterial({color:0xe2483d,transparent:true,opacity:.6,depthWrite:false}));eRing.rotation.x=-Math.PI/2;S.add(eRing);
const hbC=document.createElement('canvas');hbC.width=128;hbC.height=16;const hbT=new THREE.CanvasTexture(hbC),hpBar=new THREE.Sprite(new THREE.SpriteMaterial({map:hbT,depthTest:false,fog:false}));hpBar.scale.set(12,1.5,1);S.add(hpBar);
function drawHB(v){const g=hbC.getContext('2d');g.clearRect(0,0,128,16);g.fillStyle='rgba(0,0,0,.6)';g.fillRect(0,0,128,16);g.fillStyle=v>.5?'#5fd16f':v>.25?'#f0b43c':'#e2483d';g.fillRect(2,2,124*v,12);hbT.needsUpdate=true}
const en={x:55,z:-35,h:2.4,v:0,hp:100,dead:0,wx:55,wz:-35,wt:0,cd:3};let kills=0,deaths=0;drawHB(1);
const pbC=document.createElement('canvas');pbC.width=128;pbC.height=16;const pbT=new THREE.CanvasTexture(pbC),pBar=new THREE.Sprite(new THREE.SpriteMaterial({map:pbT,depthTest:false,fog:false}));pBar.scale.set(12,1.5,1);S.add(pBar);
function drawPB(v){const g=pbC.getContext('2d');g.clearRect(0,0,128,16);g.fillStyle='rgba(0,0,0,.6)';g.fillRect(0,0,128,16);g.fillStyle=v>.5?'#4fb3e8':v>.25?'#f0b43c':'#e2483d';g.fillRect(2,2,124*v,12);pbT.needsUpdate=true}drawPB(1);

const ring=new THREE.Mesh(new THREE.RingGeometry(10.2,10.9,72),new THREE.MeshBasicMaterial({color:0x6be38a,transparent:true,opacity:.55,depthWrite:false}));ring.rotation.x=-Math.PI/2;
const disc=new THREE.Mesh(new THREE.CircleGeometry(10.2,72),new THREE.MeshBasicMaterial({color:0x3bbf5a,transparent:true,opacity:.1,depthWrite:false}));disc.rotation.x=-Math.PI/2;S.add(ring,disc);
const mark=new THREE.Mesh(new THREE.RingGeometry(1.3,1.7,40),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7,depthWrite:false}));mark.rotation.x=-Math.PI/2;S.add(mark);
const foamTex=tex(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.6,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
const FG=new THREE.PlaneGeometry(1,1);FG.rotateX(-Math.PI/2);const foam=[];
for(let i=0;i<260;i++){const m=new THREE.Mesh(FG,new THREE.MeshBasicMaterial({map:foamTex,transparent:true,depthWrite:false,opacity:0}));m.visible=false;S.add(m);foam.push({m,l:0,L:1,vx:0,vz:0,s:1})}
let fi=0;const spawn=(x,z,vx,vz,s,L)=>{const f=foam[fi++%foam.length];f.m.position.set(x,0,z);Object.assign(f,{vx,vz,s,l:L,L});f.m.visible=true};
const isl=[[62,-45,14],[-75,-95,20],[35,115,16],[-110,40,12]];
const sandM=new THREE.MeshStandardMaterial({color:0xd9c58e,roughness:1}),grassM=new THREE.MeshStandardMaterial({color:0x4d8838,roughness:1,flatShading:true}),rockM=new THREE.MeshStandardMaterial({color:0x6b6a66,roughness:1,flatShading:true}),palmM=new THREE.MeshStandardMaterial({color:0x2f6b2a,roughness:1,flatShading:true});
isl.forEach(([x,z,r])=>{const g=new THREE.Group();g.position.set(x,0,z);const s=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.3,2.4,28),sandM);s.position.y=-.5;const hl=new THREE.Mesh(new THREE.SphereGeometry(r*.78,18,10,0,Math.PI*2,0,Math.PI/2),grassM);hl.scale.y=.55;hl.position.y=.6;g.add(s,hl);
for(let k=0;k<4;k++){const a=k*1.7+x,rk=new THREE.Mesh(new THREE.DodecahedronGeometry(1.2+k%2),rockM);rk.position.set(Math.cos(a)*r*1.1,0,Math.sin(a)*r*1.1);g.add(rk)}
for(let k=0;k<5;k++){const a=k*1.3+z,px=Math.cos(a)*r*.75,pz=Math.sin(a)*r*.75,tr=new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,5,6),brown);tr.position.set(px,3,pz);tr.rotation.z=.15;const lf=new THREE.Mesh(new THREE.ConeGeometry(2.2,1.2,6),palmM);lf.position.set(px+.35,5.6,pz);g.add(tr,lf)}
g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});S.add(g)});
let rd=false,dest=null,chg=false,rng=0;let zoom=1.8;const RMIN=10,RMAX=95,RSPD=45,FT=1.5,aimP=new THREE.Vector3(),tmpV=new THREE.Vector3();
const aimL=new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({length:32},()=>new THREE.Vector3())),new THREE.LineDashedMaterial({color:0xffd27a,dashSize:1.4,gapSize:.9,transparent:true,opacity:.95}));aimL.frustumCulled=false;aimL.visible=false;S.add(aimL);
const aimR=new THREE.Mesh(new THREE.RingGeometry(2.2,2.9,40),new THREE.MeshBasicMaterial({color:0xff7a4a,transparent:true,opacity:.9,depthWrite:false}));aimR.rotation.x=-Math.PI/2;aimR.visible=false;S.add(aimR);
const maxR=new THREE.Mesh(new THREE.RingGeometry(RMAX-.5,RMAX,160),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.2,depthWrite:false}));maxR.rotation.x=-Math.PI/2;maxR.visible=false;S.add(maxR);
const balls=[],pts=[],ballG=new THREE.SphereGeometry(.43,10,8),ballM=new THREE.MeshStandardMaterial({color:0x151515,roughness:.4,metalness:.3}),pG=new THREE.SphereGeometry(1,8,6);
function puff(x,y,z,vx,vy,vz,c,s,L,g,gr){const m=new THREE.Mesh(pG,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.85,depthWrite:false}));m.position.set(x,y,z);m.scale.setScalar(s);S.add(m);pts.push({m,vx,vy,vz,s,l:L,L,g,gr})}
const arcH=r=>3+r*.15,arcPt=(o,p,h,k,out)=>out.set(o.x+(p.x-o.x)*k,o.y+(p.y-o.y)*k+4*h*k*(1-k),o.z+(p.z-o.z)*k);
const gs=()=>(Math.random()+Math.random()+Math.random()-1.5)*1.4;
function flash(o,dx,dz){for(let i=0;i<6;i++)puff(o.x+dx*1.5,o.y,o.z+dz*1.5,dx*(2+Math.random()*3)+(Math.random()-.5)*2,.8+Math.random(),dz*(2+Math.random()*3)+(Math.random()-.5)*2,0xd6d3cc,.6+Math.random()*.4,1.3,0,1.8);for(let i=0;i<2;i++)puff(o.x+dx*2,o.y,o.z+dz*2,dx*6,.5,dz*6,0xffb347,.4,.16,0,1)}
function salvo(x0,z0,h0,y0,tx,tz,own){const rr=Math.max(1,Math.hypot(tx-x0,tz-z0)),n=4+Math.floor(Math.random()*3),dx=(tx-x0)/rr,dz=(tz-z0)/rr,hx=Math.cos(h0),hz=-Math.sin(h0),sx=Math.sin(h0),sz=Math.cos(h0),sg=Math.sign(dx*sx+dz*sz)||1,sl=1.2+rr*.07,sa=.8+rr*.06;
for(let i=0;i<n;i++){const off=(i/(n-1)-.5)*9+(Math.random()-.5),o=new THREE.Vector3(x0+hx*off+sx*sg*2.3,y0,z0+hz*off+sz*sg*2.3),a=gs()*sa,l=gs()*sl,p=new THREE.Vector3(tx+dx*a-dz*l,0,tz+dz*a+dx*l);p.y=wh(p.x,p.z,T)+.2;
const b=new THREE.Mesh(ballG,ballM);b.castShadow=true;b.visible=false;b.position.copy(o);S.add(b);balls.push({b,o,p,h:arcH(rr)*(.88+Math.random()*.24),t:-Math.random()*.35,ft:FT*(.93+Math.random()*.14),f:false,dx,dz,own})}}
function fire(){salvo(st.x,st.z,st.h,ship.position.y+2.2,aimP.x,aimP.z,'p')}
function hitPlayer(p){if(st.hp<=0)return false;const dx=p.x-st.x,dz=p.z-st.z,c=Math.cos(st.h),s=Math.sin(st.h);if(Math.abs(dx*c-dz*s)<9&&Math.abs(dx*s+dz*c)<3.8){st.hp=Math.max(0,st.hp-7);drawPB(st.hp/100);if(st.hp===0){st.dead=0;dest=null;chg=false}return true}return false}
function boom(p){const y=wh(p.x,p.z,T)+2.5;for(let i=0;i<8;i++)puff(p.x,y,p.z,(Math.random()-.5)*6,2+Math.random()*3,(Math.random()-.5)*6,i%2?0xffb347:0xff6a2a,.8+Math.random()*.6,.35,0,2);for(let i=0;i<10;i++)puff(p.x,y,p.z,(Math.random()-.5)*8,5+Math.random()*6,(Math.random()-.5)*8,0x5a3418,.25+Math.random()*.2,1,1,0);for(let i=0;i<5;i++)puff(p.x,y+1,p.z,(Math.random()-.5)*2,2+Math.random()*2,(Math.random()-.5)*2,0x8d8a85,1+Math.random(),1.6,0,2)}
function hitEnemy(p){if(en.hp<=0)return false;const dx=p.x-en.x,dz=p.z-en.z,c=Math.cos(en.h),s=Math.sin(en.h),al=dx*c-dz*s,la=dx*s+dz*c;if(Math.abs(al)<9&&Math.abs(la)<3.8){en.hp=Math.max(0,en.hp-7);drawHB(en.hp/100);if(en.hp===0){kills++;en.dead=0}return true}return false}
function splash(p){for(let i=0;i<16;i++){const a=Math.random()*6.283,sp=1+Math.random()*3.5;puff(p.x,p.y+.3,p.z,Math.cos(a)*sp,7+Math.random()*9,Math.sin(a)*sp,0xffffff,.5+Math.random()*.4,1.2,1,.3)}
for(let i=0;i<8;i++){const a=i/8*6.283;spawn(p.x+Math.cos(a)*.8,p.z+Math.sin(a)*.8,Math.cos(a)*4.5,Math.sin(a)*4.5,1.6,1.6)}}const ray=new THREE.Raycaster(),pl=new THREE.Plane(new THREE.Vector3(0,1,0),0),tgt=new THREE.Vector3(),ndc=new THREE.Vector2(0,.3);
cv.addEventListener('mousemove',e=>{const r=cv.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1)});
cv.addEventListener('mouseenter',()=>cv.focus({preventScroll:true}));
cv.addEventListener('mousedown',e=>{cv.focus({preventScroll:true});if(e.button===2){rd=true;const r=cv.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,C);if(ray.ray.intersectPlane(pl,tgt))dest=tgt.clone()}});window.addEventListener('mouseup',e=>{if(e.button===2)rd=false});cv.addEventListener('contextmenu',e=>e.preventDefault());
const kd=e=>{if(e.code==='KeyC'&&!e.repeat)zoom=zoom>1?.5:1.8;if(e.code==='KeyQ'){e.preventDefault();if(!chg&&st.hp>0){chg=true;rng=RMIN}}},ku=e=>{if(e.code==='KeyQ'&&chg){chg=false;fire()}};
window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);cv.addEventListener('blur',()=>{chg=false});
window.addEventListener('resize',()=>{R.setSize(W(),H());C.aspect=W()/H();C.updateProjectionMatrix()});
const st={x:0,z:0,h:.5,v:0,turn:0,open:0,roll:0,hp:100,dead:0},WIND=.9,clock=new THREE.Clock(),look=new THREE.Vector3();let T=0,fr=0;
C.position.set(14,52,58);
function loop(){const dt=Math.min(clock.getDelta(),.05);T+=dt;fr++;
ray.setFromCamera(ndc,C);ray.ray.intersectPlane(pl,tgt);
const wf=.55+.45*(1+Math.cos(st.h-WIND))/2,MAX=11*wf;
if(st.hp<=0){st.dead+=dt;if(st.dead>7){st.hp=100;st.dead=0;st.v=0;drawPB(1);const a=Math.random()*6.283;en.x=st.x+Math.cos(a)*90;en.z=st.z+Math.sin(a)*90;for(const[ix,iz,r]of isl)if(Math.hypot(en.x-ix,en.z-iz)<r+12){en.x+=40;en.z+=40}en.wt=0;en.cd=4}}
if(rd&&st.hp>0)dest=tgt.clone();const aim=dest,go=!!aim;if(go){const dx=aim.x-st.x,dz=aim.z-st.z;if(!rd&&dx*dx+dz*dz<49)dest=null;let tr=0;if(dx*dx+dz*dz>16){let da=Math.atan2(-dz,dx)-st.h;da=Math.atan2(Math.sin(da),Math.cos(da));const lim=(.6+.75*Math.min(1,st.v/5))*dt;tr=Math.max(-lim,Math.min(lim,da))}st.h+=tr;st.turn+=(tr/dt-st.turn)*.1;st.v+=(MAX-st.v)*Math.min(1,dt*.8)}
else{st.v=Math.max(0,st.v-3*dt);st.turn*=.95}
st.open+=((go?1:st.v>1.5?.55:0)-st.open)*Math.min(1,dt*1.6);
let nx=st.x+Math.cos(st.h)*st.v*dt,nz=st.z-Math.sin(st.h)*st.v*dt;for(const[ix,iz,r]of isl)if(Math.hypot(nx-ix,nz-iz)<r+6){nx=st.x;nz=st.z;st.v*=.9}st.x=nx;st.z=nz;
const fwx=Math.cos(st.h),fwz=-Math.sin(st.h),sdx=Math.sin(st.h),sdz=Math.cos(st.h);
const hc=wh(st.x,st.z,T),hf=wh(st.x+fwx*7,st.z+fwz*7,T),hb=wh(st.x-fwx*7,st.z-fwz*7,T),hs1=wh(st.x+sdx*2.5,st.z+sdz*2.5,T),hs2=wh(st.x-sdx*2.5,st.z-sdz*2.5,T);
ship.position.set(st.x,hc*.75-.2,st.z);ship.rotation.y=st.h;ship.rotation.z=Math.atan((hf-hb)/14)*.8;st.roll+=((-Math.atan((hs1-hs2)/5)*.5+st.turn*.35)-st.roll)*.1;ship.rotation.x=st.roll;
const psk=st.hp>0?0:st.dead;if(psk>0){ship.position.y-=psk*1.4;ship.rotation.x+=Math.min(.55,psk*.18);ship.rotation.z+=psk*.06}ship.visible=psk<5;ring.visible=disc.visible=pBar.visible=st.hp>0;pBar.position.set(st.x,hc+22,st.z);
if(st.hp>0&&st.hp<50&&Math.random()<dt*(st.hp<25?10:5))puff(st.x+(Math.random()-.5)*5,hc+3,st.z+(Math.random()-.5)*5,(Math.random()-.5),2+Math.random()*2,(Math.random()-.5),st.hp<25?0x3a3836:0x8d8a85,.8+Math.random()*.6,2,0,2);
const sv=Math.min(1,st.v/6);sails.forEach(s=>{s.m.scale.y=.12+.88*st.open;const p=s.m.geometry.attributes.position,b=s.m.geometry.userData.base,bl=s.b*st.open*(.3+.7*sv)*(1+.06*Math.sin(T*3+s.b*5));for(let i=0;i<b.length;i++)p.setX(i,b[i][2]*bl);p.needsUpdate=true;if(fr%3===0)s.m.geometry.computeVertexNormals()});
const fp=flagG.attributes.position;for(let i=0;i<fp.count;i++){const x=fp.getX(i);fp.setZ(i,Math.sin(x*2.6-T*7)*.18*x)}fp.needsUpdate=true;flag.rotation.y=WIND-st.h+Math.PI;
const rh=hc+.75;ring.position.set(st.x,rh,st.z);disc.position.set(st.x,rh-.02,st.z);
mark.visible=!!dest;const mp=dest||tgt;mark.position.set(mp.x,wh(mp.x,mp.z,T)+.3,mp.z);mark.scale.setScalar(1+.15*Math.sin(T*6));
if(chg)rng=Math.min(RMAX,rng+RSPD*dt);let ax=tgt.x-st.x,az=tgt.z-st.z,al=Math.hypot(ax,az);if(al<1){ax=fwx;az=fwz}else{ax/=al;az/=al}
aimP.set(st.x+ax*rng,0,st.z+az*rng);aimP.y=wh(aimP.x,aimP.z,T)+.2;aimL.visible=aimR.visible=maxR.visible=chg;
if(chg){const o=new THREE.Vector3(st.x,ship.position.y+3,st.z),lp=aimL.geometry.attributes.position,h=arcH(rng);for(let i=0;i<32;i++){arcPt(o,aimP,h,i/31,tmpV);lp.setXYZ(i,tmpV.x,tmpV.y,tmpV.z)}lp.needsUpdate=true;aimL.computeLineDistances();aimR.position.set(aimP.x,aimP.y+.15,aimP.z);aimR.scale.setScalar(1+.1*Math.sin(T*10));maxR.position.set(st.x,hc+.6,st.z)}
for(let i=balls.length-1;i>=0;i--){const B=balls[i];B.t+=dt;if(B.t<0)continue;if(!B.f){B.f=true;B.b.visible=true;flash(B.o,B.dx,B.dz)}const k=Math.min(1,B.t/B.ft);arcPt(B.o,B.p,B.h,k,B.b.position);if(k>=1){S.remove(B.b);(B.own==='p'?hitEnemy(B.p):hitPlayer(B.p))?boom(B.p):splash(B.p);balls.splice(i,1)}}
if(en.hp>0){en.wt-=dt;if(en.wt<=0||Math.hypot(en.wx-en.x,en.wz-en.z)<8){const a=Math.random()*6.283,r=45+Math.random()*35;en.wx=st.x+Math.cos(a)*r;en.wz=st.z+Math.sin(a)*r;en.wt=6+Math.random()*4}
let da=Math.atan2(-(en.wz-en.z),en.wx-en.x)-en.h;da=Math.atan2(Math.sin(da),Math.cos(da));const el=.45*dt;en.h+=Math.max(-el,Math.min(el,da));en.v+=(5.5-en.v)*dt*.5;
let ex=en.x+Math.cos(en.h)*en.v*dt,ez=en.z-Math.sin(en.h)*en.v*dt;for(const[ix,iz,r]of isl)if(Math.hypot(ex-ix,ez-iz)<r+6){ex=en.x;ez=en.z;en.wt=0}en.x=ex;en.z=ez;
en.cd-=dt;const edist=Math.hypot(st.x-en.x,st.z-en.z);if(en.cd<=0&&st.hp>0&&edist<RMAX-5&&edist>15){const ld=st.v*FT*(.5+Math.random()*.5);salvo(en.x,en.z,en.h,enemy.position.y+2.2,st.x+Math.cos(st.h)*ld+(Math.random()-.5)*8,st.z-Math.sin(st.h)*ld+(Math.random()-.5)*8,'e');en.cd=4+Math.random()*2}
if(en.v>.8&&fr%3===0)spawn(en.x-Math.cos(en.h)*8,en.z+Math.sin(en.h)*8,0,0,1.2,2);if(en.hp<50&&Math.random()<dt*(en.hp<25?10:5))puff(en.x+(Math.random()-.5)*5,wh(en.x,en.z,T)+3,en.z+(Math.random()-.5)*5,(Math.random()-.5),2+Math.random()*2,(Math.random()-.5),en.hp<25?0x3a3836:0x8d8a85,.8+Math.random()*.6,2,0,2)}
else{en.dead+=dt;if(en.dead>8){const a=Math.random()*6.283;en.x=st.x+Math.cos(a)*90;en.z=st.z+Math.sin(a)*90;for(const[ix,iz,r]of isl)if(Math.hypot(en.x-ix,en.z-iz)<r+12){en.x+=40;en.z+=40}en.hp=100;en.dead=0;en.v=0;en.wt=0;drawHB(1)}}
const ehc=wh(en.x,en.z,T),sk=en.hp>0?0:en.dead;enemy.visible=sk<5;enemy.position.set(en.x,ehc*.75-.2-sk*1.4,en.z);enemy.rotation.y=en.h;enemy.rotation.z=Math.atan((wh(en.x+Math.cos(en.h)*7,en.z-Math.sin(en.h)*7,T)-wh(en.x-Math.cos(en.h)*7,en.z+Math.sin(en.h)*7,T))/14)*.8+sk*.06;enemy.rotation.x=.04*Math.sin(T*1.3)+Math.min(.55,sk*.18);
eRing.visible=hpBar.visible=en.hp>0;eRing.position.set(en.x,ehc+.75,en.z);hpBar.position.set(en.x,ehc+22,en.z);
for(let i=pts.length-1;i>=0;i--){const P=pts[i];P.l-=dt;if(P.l<=0){S.remove(P.m);P.m.material.dispose();pts.splice(i,1);continue}const k=P.l/P.L;P.vy-=P.g*14*dt;P.m.position.x+=P.vx*dt;P.m.position.y+=P.vy*dt;P.m.position.z+=P.vz*dt;P.vx*=.97;P.vz*=.97;P.m.scale.setScalar(P.s*(1+(1-k)*P.gr));P.m.material.opacity=.85*k}
if(st.v>.8&&fr%2===0)spawn(st.x-fwx*8+(Math.random()-.5)*.6,st.z-fwz*8+(Math.random()-.5)*.6,0,0,1.3,2.4);
foam.forEach(f=>{if(!f.m.visible)return;f.l-=dt;if(f.l<=0){f.m.visible=false;return}const k=f.l/f.L;f.m.position.x+=f.vx*dt;f.m.position.z+=f.vz*dt;f.m.position.y=wh(f.m.position.x,f.m.position.z,T)+.28;f.m.scale.setScalar(f.s*(1+(1-k)*1.6));f.m.material.opacity=.4*k});
ocean.position.set(Math.round(st.x/5.294)*5.294,0,Math.round(st.z/5.294)*5.294);OM.uniforms.t.value=T;OM.uniforms.cam.value.copy(C.position);
sun.position.set(st.x+SUN.x*45,SUN.y*45,st.z+SUN.z*45);sun.target.position.set(st.x,0,st.z);
const d=44*zoom;C.position.lerp(new THREE.Vector3(st.x+d*.16,d*.66,st.z+d*.73),Math.min(1,dt*3));look.lerp(new THREE.Vector3(st.x,4.5,st.z),Math.min(1,dt*5));C.lookAt(look);
if(fr%8===0){hud.textContent=st.hp>0?'Can '+st.hp+' · Hız '+(st.v*1.2).toFixed(1)+' knot · Batırılan '+kills:'Gemin battı · '+Math.max(0,Math.ceil(7-st.dead))+' sn sonra yeniden';wa.style.transform='rotate('+(90-WIND*180/Math.PI)+'deg)'}
R.render(S,C);requestAnimationFrame(loop)}
loop();
