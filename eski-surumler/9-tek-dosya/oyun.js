// Yelkenli Oyun — oyun kodu (Three.js r128)
// Model ayarları: modeller/ klasöründe gemi.glb, gemi.fbx ya da gemi.obj varsa kodla çizilen gemi yerine o kullanılır (bu sırayla denenir).
// donme: model ters/yan duruyorsa 90/180/270 dene · uzunluk: oyundaki gemi boyu · suHatti: modelin dibi (daha küçük = daha derin)
const MODEL={klasor:'modeller/',uzunluk:18,donme:0,suHatti:-1.6};
// Denge ayarları
const AYAR={hasar:7,kalkanSure:5,kalkanBekleme:15,dusmanAtisAraligi:[6,9]};
const wrap=document.getElementById('wrap'),hud=document.getElementById('hud'),wa=document.getElementById('wa'),H=()=>innerHeight,W=()=>innerWidth;
const R=new THREE.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(W(),H());R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
wrap.appendChild(R.domElement);const cv=R.domElement;cv.tabIndex=0;cv.style.outline='none';cv.style.display='block';
const S=new THREE.Scene(),FOG=new THREE.Color(0x3a9fbd);S.background=FOG;S.fog=new THREE.Fog(FOG,420,900);
const C=new THREE.PerspectiveCamera(22,W()/H(),1,1600);
S.add(new THREE.HemisphereLight(0xeaf6ff,0x2a5a6a,.9));
const sun=new THREE.DirectionalLight(0xfff0d8,1.25);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-80,right:80,top:80,bottom:-80,near:1,far:220});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;S.add(sun,sun.target);
const SUN=new THREE.Vector3(-.55,.72,-.25).normalize();
const isl=[[62,-45,14],[-75,-95,20],[35,115,16],[-110,40,12]];
const wh=(x,z,t)=>.45*(.35*Math.sin(x*.12+t*1.1)+.25*Math.sin(z*.17+t*1.4+x*.05)+.15*Math.sin((x+z)*.31+t*2)+.08*Math.sin((x-z)*.55+t*2.6));
const OG=new THREE.PlaneGeometry(900,900,170,170);OG.rotateX(-Math.PI/2);
const OM=new THREE.ShaderMaterial({uniforms:{t:{value:0},cam:{value:new THREE.Vector3()},sun:{value:SUN},fogc:{value:FOG},isl:{value:isl.map(([x,z,r])=>new THREE.Vector3(x,z,r))}},
vertexShader:`uniform float t;varying vec3 vW;varying vec3 vN;
float h(vec2 p){return .45*(.35*sin(p.x*.12+t*1.1)+.25*sin(p.y*.17+t*1.4+p.x*.05)+.15*sin((p.x+p.y)*.31+t*2.)+.08*sin((p.x-p.y)*.55+t*2.6));}
void main(){vec4 w=modelMatrix*vec4(position,1.);w.y=h(w.xz);float e=.6;
vN=normalize(vec3(h(w.xz-vec2(e,0.))-h(w.xz+vec2(e,0.)),2.*e,h(w.xz-vec2(0.,e))-h(w.xz+vec2(0.,e))));vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:`uniform float t;uniform vec3 cam;uniform vec3 sun;uniform vec3 fogc;uniform vec3 isl[4];varying vec3 vW;varying vec3 vN;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
void main(){vec2 p=vW.xz;vec2 q=vec2(p.x*.62-p.y*.78,p.x*.78+p.y*.62);
float n1=fbm(q*vec2(.045,.2)+vec2(t*.05,0.));float n2=fbm(p*.55+vec2(t*.28,t*.17));float n3=fbm(p*1.6-vec2(t*.45,t*.12));
float b=fbm(p*.012+vec2(t*.01));
vec3 col=mix(vec3(.05,.40,.56),vec3(.11,.56,.68),smoothstep(.25,.75,b));
col*=.84+.3*n2;
float streak=smoothstep(.6,.7,n1)*smoothstep(.42,.72,n3);col=mix(col,vec3(.86,.96,.97),streak*.6);
col+=smoothstep(.8,.92,n2*n3*1.7)*.12;
float sh=0.,fo=0.;for(int i=0;i<4;i++){float d=length(p-isl[i].xy)-isl[i].z*1.22;sh=max(sh,1.-smoothstep(0.,24.,d));fo=max(fo,(1.-smoothstep(0.,3.+1.6*sin(t*1.4+p.x*.3+p.y*.2),d)));}
col=mix(col,vec3(.32,.78,.80),sh*.75);col=mix(col,vec3(.93,.98,.96),fo*.75*(.55+.45*n3));
col+=vec3(.05)*clamp(vW.y*2.,-1.,1.);
vec3 v=normalize(cam-vW);vec3 nn=normalize(vN+vec3(n2-.5,0.,n3-.5)*.3);col+=pow(max(dot(reflect(-sun,nn),v),0.),60.)*vec3(1.,.97,.9)*.22;
col=mix(col,fogc,smoothstep(420.,900.,length(cam-vW)));gl_FragColor=vec4(col,1.);}`});
const ocean=new THREE.Mesh(OG,OM);S.add(ocean);
const shadowPlane=new THREE.Mesh(new THREE.PlaneGeometry(320,320),new THREE.ShadowMaterial({opacity:.55}));shadowPlane.rotation.x=-Math.PI/2;shadowPlane.receiveShadow=true;shadowPlane.position.y=.42;S.add(shadowPlane);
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
const sailMat=new THREE.MeshStandardMaterial({color:0xf6f3ec,roughness:.9,side:THREE.DoubleSide,emissive:0x1c1c1a});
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
// ---- ortak yardımcılar ----
const tmpB=new THREE.Vector3();
const softTex=tex(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.4,'rgba(255,255,255,.6)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
function mkBar(good){const c=document.createElement('canvas');c.width=128;c.height=16;const t=new THREE.CanvasTexture(c),s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,fog:false}));s.scale.set(12,1.5,1);s.renderOrder=10;S.add(s);
const draw=v=>{const g=c.getContext('2d');g.clearRect(0,0,128,16);g.fillStyle='rgba(0,0,0,.6)';g.fillRect(0,0,128,16);g.fillStyle=v>.5?good:v>.25?'#f0b43c':'#e2483d';g.fillRect(2,2,124*v,12);t.needsUpdate=true};draw(1);return{s,draw}}
function mkShield(c){const m=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(c)},t:{value:0},a:{value:0}},
vertexShader:`varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
fragmentShader:`uniform vec3 c;uniform float t;uniform float a;varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.-abs(dot(vN,vV)),2.2);float b=.5+.5*sin(t*4.+vN.y*9.+vN.x*5.);gl_FragColor=vec4(c*(.5+f*1.6),clamp((.06+f*.7)*a*(.8+.2*b),0.,1.));}`,
transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));m.scale.set(12.5,8,6.8);m.visible=false;m.renderOrder=6;S.add(m);return m}
const ringG=new THREE.RingGeometry(10.2,10.9,72);
// ---- oyuncu ----
const st={x:0,z:0,h:.5,v:0,turn:0,open:0,roll:0,hp:100,dead:0,sh:0,shCd:0,shield:mkShield(0x55f0b0),bar:mkBar('#4fb3e8')};
const ring=new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({color:0x6be38a,transparent:true,opacity:.55,depthWrite:false}));ring.rotation.x=-Math.PI/2;
const disc=new THREE.Mesh(new THREE.CircleGeometry(10.2,72),new THREE.MeshBasicMaterial({color:0x3bbf5a,transparent:true,opacity:.1,depthWrite:false}));disc.rotation.x=-Math.PI/2;S.add(ring,disc);
// ---- düşmanlar ----
const ESTIL=[{sail:0x35312d,flag:0xb3261e},{sail:0x8a2a20,flag:0x151515},{sail:0x2f4060,flag:0xd9a521}];
const eSide=new THREE.MeshStandardMaterial({map:sideBrown,roughness:.6,metalness:.05});
function mkEnemyMesh(sty){const sm=new THREE.MeshStandardMaterial({color:sty.sail,roughness:.9,side:THREE.DoubleSide,emissive:0x0c0c0c}),fm=new THREE.MeshStandardMaterial({color:sty.flag,side:THREE.DoubleSide,roughness:.8});
const e=ship.clone();e.traverse(o=>{if(o.material===sailMat){o.geometry=o.geometry.clone();o.material=sm;const b=o.geometry.userData.base;if(b&&b.length===o.geometry.attributes.position.count){const p=o.geometry.attributes.position;for(let i=0;i<b.length;i++)p.setX(i,b[i][2]*.8);o.geometry.computeVertexNormals()}}else if(o.geometry===flagG)o.material=fm;else if(Array.isArray(o.material))o.material=[eSide,eSide,mDeck,mDark,eSide,eSide]});S.add(e);return e}
function placeE(E,first){for(let k=0;k<25;k++){const a=Math.random()*6.283,r=(first?70:100)+Math.random()*40;E.x=st.x+Math.cos(a)*r;E.z=st.z+Math.sin(a)*r;if(isl.every(([ix,iz,ir])=>Math.hypot(E.x-ix,E.z-iz)>ir+16))break}
Object.assign(E,{hp:100,dead:0,v:0,wt:0,sh:0,shCd:0,h:Math.random()*6.28,cd:3+Math.random()*4});E.bar.draw(1)}
const ens=ESTIL.map((sty,i)=>{const E={mesh:mkEnemyMesh(sty),ring:new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({color:0xe2483d,transparent:true,opacity:.6,depthWrite:false})),bar:mkBar('#5fd16f'),shield:mkShield(0xff4a3a),ph:i*1.7,wx:0,wz:0};E.ring.rotation.x=-Math.PI/2;S.add(E.ring);placeE(E,true);return E});
let kills=0;
// ---- 3D model yükleyici ----
function modelKur(m,url){m.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});
let b=new THREE.Box3().setFromObject(m),sz=b.getSize(new THREE.Vector3());if(sz.z>sz.x)m.rotation.y=Math.PI/2;m.rotation.y+=MODEL.donme*Math.PI/180;
const w=new THREE.Group();w.add(m);b=new THREE.Box3().setFromObject(w);sz=b.getSize(new THREE.Vector3());w.scale.setScalar(MODEL.uzunluk/Math.max(sz.x,sz.z));
b=new THREE.Box3().setFromObject(w);const c=b.getCenter(new THREE.Vector3());w.position.set(-c.x,MODEL.suHatti-b.min.y,-c.z);
ship.children.forEach(o=>o.visible=false);ship.add(w);
ens.forEach(E=>{const we=w.clone(true);we.traverse(o=>{if(o.isMesh){o.material=Array.isArray(o.material)?o.material.map(x=>x.clone()):o.material.clone();[].concat(o.material).forEach(x=>{if(x.color)x.color.multiplyScalar(.55).add(new THREE.Color(0x2a0505))})}});E.mesh.children.forEach(o=>o.visible=false);E.mesh.add(we)});
console.log('Gemi modeli yüklendi:',url)}
function modelYukle(i){const L=[[MODEL.klasor+'gemi.glb',THREE.GLTFLoader,g=>g.scene],[MODEL.klasor+'gemi.fbx',THREE.FBXLoader,g=>g],[MODEL.klasor+'gemi.obj',THREE.OBJLoader,g=>g]];if(i>=L.length){console.log('Model bulunamadı, kodla çizilen gemi kullanılıyor');return}const [u,Ld,pick]=L[i];if(!Ld)return modelYukle(i+1);new Ld().load(u,g=>modelKur(pick(g),u),undefined,()=>modelYukle(i+1))}
modelYukle(0);
// ---- işaretler, köpük ----
const mark=new THREE.Mesh(new THREE.RingGeometry(1.3,1.7,40),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7,depthWrite:false}));mark.rotation.x=-Math.PI/2;S.add(mark);
const FG=new THREE.PlaneGeometry(1,1);FG.rotateX(-Math.PI/2);const foam=[];
for(let i=0;i<320;i++){const m=new THREE.Mesh(FG,new THREE.MeshBasicMaterial({map:softTex,transparent:true,depthWrite:false,opacity:0}));m.visible=false;S.add(m);foam.push({m,l:0,L:1,vx:0,vz:0,s:1})}
let fi=0;const spawn=(x,z,vx,vz,s,L)=>{const f=foam[fi++%foam.length];f.m.position.set(x,0,z);Object.assign(f,{vx,vz,s,l:L,L});f.m.visible=true};
// ---- adalar, kasaba, fener ----
const sandM=new THREE.MeshStandardMaterial({color:0xe6d3a0,roughness:1}),grassM=new THREE.MeshStandardMaterial({color:0x4a7a32,roughness:1,flatShading:true}),grass2=new THREE.MeshStandardMaterial({color:0x3f6a2c,roughness:1,flatShading:true}),rockM=new THREE.MeshStandardMaterial({color:0x5d5a55,roughness:1,flatShading:true}),palmM=new THREE.MeshStandardMaterial({color:0x2f6b2a,roughness:1,flatShading:true}),treeM=new THREE.MeshStandardMaterial({color:0x2a5222,roughness:1,flatShading:true});
const wallM=[0xd8cfc0,0xc4b294,0xb8a990].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.9})),roofM=[0x7a3b25,0x4a4f55,0x6b4a2e].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.8,flatShading:true})),plankM=new THREE.MeshStandardMaterial({color:0x6b4a2e,roughness:.9});
const hillY=(r,d)=>.6+.55*Math.sqrt(Math.max(0,(r*.78)**2-d*d));
isl.forEach(([x,z,r],ii)=>{const g=new THREE.Group();g.position.set(x,0,z);const s=new THREE.Mesh(new THREE.CylinderGeometry(r*1.05,r*1.3,2.4,32),sandM);s.position.y=-.5;const hl=new THREE.Mesh(new THREE.SphereGeometry(r*.78,20,10,0,Math.PI*2,0,Math.PI/2),ii%2?grassM:grass2);hl.scale.y=.55;hl.position.y=.6;g.add(s,hl);
for(let k=0;k<7;k++){const a=k*.9+x,rk=new THREE.Mesh(new THREE.DodecahedronGeometry(1+((k*7)%3)*.7),rockM);rk.position.set(Math.cos(a)*r*1.2,.1,Math.sin(a)*r*1.2);rk.rotation.set(k,k*2,0);g.add(rk)}
for(let k=0;k<(ii===1?12:22);k++){const a=k*1.3+z,d=r*(.15+.6*((k*37)%10)/10),px=Math.cos(a)*d,pz=Math.sin(a)*d,y0=hillY(r,d);if(k%2){const tr=new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,4.5,6),brown);tr.position.set(px,y0+2,pz);tr.rotation.z=.15;const lf=new THREE.Mesh(new THREE.ConeGeometry(2.2,1.3,7),palmM);lf.position.set(px+.33,y0+4.4,pz);g.add(tr,lf)}else{const tr=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,2.4,6),brown);tr.position.set(px,y0+1.1,pz);const cn=new THREE.Mesh(new THREE.IcosahedronGeometry(1.7+(k%3)*.4,0),k%4?treeM:palmM);cn.position.set(px,y0+3,pz);cn.scale.y=.85;g.add(tr,cn)}}
if(ii===1){for(let k=0;k<11;k++){const a=-2.25+k*.42,d=r*(.55+.25*(k%2)),px=Math.cos(a)*d,pz=Math.sin(a)*d,y0=hillY(r,d),hw2=2+(k%3)*.5;const wl=new THREE.Mesh(new THREE.BoxGeometry(hw2,1.8,2),wallM[k%3]);wl.position.set(px,y0+.9,pz);wl.rotation.y=-a;const rf=new THREE.Mesh(new THREE.ConeGeometry(hw2*.8,1.5,4),roofM[k%3]);rf.position.set(px,y0+2.5,pz);rf.rotation.y=-a+Math.PI/4;rf.scale.z=.75;g.add(wl,rf)}
const da=Math.atan2(95,75),dk=new THREE.Mesh(new THREE.BoxGeometry(14,.35,2.6),plankM);dk.position.set(Math.cos(da)*(r*1.25+6),.9,Math.sin(da)*(r*1.25+6));dk.rotation.y=-da;g.add(dk);
for(let k=0;k<6;k++){const pp=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,2.4,6),plankM),dd=r*1.25+k*2.6;pp.position.set(Math.cos(da)*dd+Math.sin(da)*1.4,0,Math.sin(da)*dd-Math.cos(da)*1.4);g.add(pp)}}
if(ii===0){const lt=new THREE.Group(),tw=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.6,9,12),new THREE.MeshStandardMaterial({color:0xf1ede4,roughness:.8}));tw.position.y=4.5;lt.add(tw);
[2.5,6].forEach(y=>{const bd2=new THREE.Mesh(new THREE.CylinderGeometry(1.45-y*.04,1.5-y*.04,1,12),new THREE.MeshStandardMaterial({color:0xb3261e,roughness:.8}));bd2.position.y=y;lt.add(bd2)});
const lamp=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,1.2,10),new THREE.MeshStandardMaterial({color:0xffe08a,emissive:0xffc040,emissiveIntensity:1.4}));lamp.position.y=9.6;const cap=new THREE.Mesh(new THREE.ConeGeometry(1.3,1.4,10),new THREE.MeshStandardMaterial({color:0x3a3a3a}));cap.position.y=10.9;lt.add(lamp,cap);lt.position.set(r*.95,1,-r*.35);g.add(lt)}
g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});S.add(g)});
for(let k=0;k<14;k++){const a=k*2.1,d=40+((k*53)%9)*14,rk=new THREE.Mesh(new THREE.DodecahedronGeometry(1.2+(k%3)*.8),rockM);rk.position.set(Math.cos(a)*d+20,.2,Math.sin(a)*d-10);rk.rotation.set(k,k,k);rk.castShadow=true;if(isl.every(([ix,iz,ir])=>Math.hypot(rk.position.x-ix,rk.position.z-iz)>ir+8)&&Math.hypot(rk.position.x,rk.position.z)>25)S.add(rk)}
// ---- demirli tekneler ----
const boats=[];{const [ix,iz,ir]=isl[1];for(let k=0;k<6;k++){const a=Math.atan2(95,75)+(k-2.5)*.28,d=ir*1.25+12+(k%2)*4,b=ship.clone();b.scale.setScalar(.42);b.traverse(o=>{if(o.material===sailMat)o.scale.y=.15});b.rotation.order='YXZ';S.add(b);boats.push({m:b,x:ix+Math.cos(a)*d,z:iz+Math.sin(a)*d,h:-a+Math.PI/2+(k%2)*.4,p:k})}}
// ---- bulutlar ----
const cloudTex=tex(256,256,g=>{for(let i=0;i<16;i++){const x=50+Math.random()*156,y=70+Math.random()*116,r=28+Math.random()*48,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,256,256)}});
const clouds=[];for(let i=0;i<14;i++){const sx=40+Math.random()*45,sz=30+Math.random()*30,y=20+Math.random()*8;const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:cloudTex,transparent:true,depthWrite:false,opacity:.38,fog:false}));m.rotation.x=-Math.PI/2;m.scale.set(sx,sz,1);m.renderOrder=8;
const sd=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:cloudTex,color:0x000000,transparent:true,depthWrite:false,opacity:.13}));sd.rotation.x=-Math.PI/2;sd.scale.set(sx,sz,1);S.add(m,sd);clouds.push({m,sd,x:(Math.random()-.5)*420,z:(Math.random()-.5)*420,y})}
// ---- nişan, gülle, parçacıklar ----
let rd=false,dest=null,chg=false,rng=0;let zoom=4.3;const RMIN=10,RMAX=95,RSPD=45,FT=1.5,aimP=new THREE.Vector3(),tmpV=new THREE.Vector3();
const aimL=new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({length:32},()=>new THREE.Vector3())),new THREE.LineDashedMaterial({color:0xffd27a,dashSize:1.4,gapSize:.9,transparent:true,opacity:.95}));aimL.frustumCulled=false;aimL.visible=false;S.add(aimL);
const aimR=new THREE.Mesh(new THREE.RingGeometry(2.2,2.9,40),new THREE.MeshBasicMaterial({color:0xff7a4a,transparent:true,opacity:.9,depthWrite:false}));aimR.rotation.x=-Math.PI/2;aimR.visible=false;S.add(aimR);
const maxR=new THREE.Mesh(new THREE.RingGeometry(RMAX-.5,RMAX,160),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.2,depthWrite:false}));maxR.rotation.x=-Math.PI/2;maxR.visible=false;S.add(maxR);
const balls=[],pts=[],ballG=new THREE.SphereGeometry(.43,10,8),ballM=new THREE.MeshStandardMaterial({color:0x151515,roughness:.4,metalness:.3});
const HOT=new Set([0xffb347,0xff6a2a,0xffd27a,0x7fe8ff]);
function puff(x,y,z,vx,vy,vz,c,s,L,g,gr,add){const ad=add||HOT.has(c),m=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,color:c,transparent:true,depthWrite:false,opacity:.9,blending:ad?THREE.AdditiveBlending:THREE.NormalBlending}));m.position.set(x,y,z);m.scale.setScalar(s*2);m.renderOrder=4;S.add(m);pts.push({m,vx,vy,vz,s:s*2,l:L,L,g,gr,o:ad?1:.85})}
const arcH=r=>3+r*.15,arcPt=(o,p,h,k,out)=>out.set(o.x+(p.x-o.x)*k,o.y+(p.y-o.y)*k+4*h*k*(1-k),o.z+(p.z-o.z)*k);
const gs=()=>(Math.random()+Math.random()+Math.random()-1.5)*1.4;
function flash(o,dx,dz){for(let i=0;i<6;i++)puff(o.x+dx*1.5,o.y,o.z+dz*1.5,dx*(2+Math.random()*3)+(Math.random()-.5)*2,.8+Math.random(),dz*(2+Math.random()*3)+(Math.random()-.5)*2,0xd6d3cc,.7+Math.random()*.5,1.4,0,1.8);for(let i=0;i<3;i++)puff(o.x+dx*2,o.y,o.z+dz*2,dx*6,.5,dz*6,i?0xffb347:0xffd27a,.7,.16,0,1)}
function salvo(x0,z0,h0,y0,tx,tz,own){const rr=Math.max(1,Math.hypot(tx-x0,tz-z0)),n=4+Math.floor(Math.random()*3),dx=(tx-x0)/rr,dz=(tz-z0)/rr,hx=Math.cos(h0),hz=-Math.sin(h0),sx=Math.sin(h0),sz=Math.cos(h0),sg=Math.sign(dx*sx+dz*sz)||1,sl=1.2+rr*.07,sa=.8+rr*.06;
for(let i=0;i<n;i++){const off=(i/(n-1)-.5)*9+(Math.random()-.5),o=new THREE.Vector3(x0+hx*off+sx*sg*2.3,y0,z0+hz*off+sz*sg*2.3),a=gs()*sa,l=gs()*sl,p=new THREE.Vector3(tx+dx*a-dz*l,0,tz+dz*a+dx*l);p.y=wh(p.x,p.z,T)+.2;
const b=new THREE.Mesh(ballG,ballM);b.castShadow=true;b.visible=false;b.position.copy(o);S.add(b);balls.push({b,o,p,h:arcH(rr)*(.88+Math.random()*.24),t:-Math.random()*.35,ft:FT*(.93+Math.random()*.14),f:false,dx,dz,own})}}
function fire(){salvo(st.x,st.z,st.h,ship.position.y+2.2,aimP.x,aimP.z,'p')}
function hitShip(E,p){if(E.hp<=0)return 0;const dx=p.x-E.x,dz=p.z-E.z,c=Math.cos(E.h),s=Math.sin(E.h);if(Math.abs(dx*c-dz*s)<9&&Math.abs(dx*s+dz*c)<3.8){if(E.sh>0){E.shield.material.uniforms.a.value=2.2;return 2}
E.hp=Math.max(0,E.hp-AYAR.hasar);E.bar.draw(E.hp/100);if(E.hp===0){E.dead=0;E.sh=0;if(E===st){dest=null;chg=false}else kills++}return 1}return 0}
function boom(p){const y=wh(p.x,p.z,T)+2.5;for(let i=0;i<10;i++)puff(p.x,y,p.z,(Math.random()-.5)*6,2+Math.random()*3,(Math.random()-.5)*6,[0xffd27a,0xffb347,0xff6a2a][i%3],1+Math.random()*.8,.4,0,2);for(let i=0;i<10;i++)puff(p.x,y,p.z,(Math.random()-.5)*8,5+Math.random()*6,(Math.random()-.5)*8,0x5a3418,.25+Math.random()*.2,1,1,0);for(let i=0;i<6;i++)puff(p.x,y+1,p.z,(Math.random()-.5)*2,2+Math.random()*2,(Math.random()-.5)*2,0x6f6c68,1.2+Math.random(),2,0,2.2)}
function shieldSpark(p){const y=wh(p.x,p.z,T)+3;for(let i=0;i<10;i++){const a=Math.random()*6.283;puff(p.x,y,p.z,Math.cos(a)*5,2+Math.random()*3,Math.sin(a)*5,0x7fe8ff,.5+Math.random()*.4,.45,0,1)}}
function splash(p){for(let i=0;i<7;i++)puff(p.x+(Math.random()-.5)*.6,p.y+.3,p.z+(Math.random()-.5)*.6,(Math.random()-.5)*.6,9+Math.random()*7,(Math.random()-.5)*.6,0xffffff,.55+Math.random()*.3,1.1,.75,1.3);
for(let i=0;i<10;i++){const a=Math.random()*6.283,sp=1.5+Math.random()*3;puff(p.x,p.y+.3,p.z,Math.cos(a)*sp,4+Math.random()*5,Math.sin(a)*sp,0xeefcff,.3+Math.random()*.2,1,1,.2)}
for(let i=0;i<10;i++){const a=i/10*6.283;spawn(p.x+Math.cos(a)*.8,p.z+Math.sin(a)*.8,Math.cos(a)*4.5,Math.sin(a)*4.5,1.8,1.8)}}
function burn(M,hp,dt){if(hp<=0||hp>=60)return;const k=hp<30?2:1;if(Math.random()<dt*16*k){const rx=(Math.random()-.5)*10,rz=(Math.random()-.5)*2.5,w=M.localToWorld(tmpB.set(rx,dy(rx)+.5,rz));puff(w.x,w.y,w.z,(Math.random()-.5)*.6,2.5+Math.random()*2.5,(Math.random()-.5)*.6,Math.random()<.5?0xffd27a:0xff6a2a,.55+Math.random()*.5,.6,0,-.6)}
if(Math.random()<dt*5*k){const rx=(Math.random()-.5)*10,w=M.localToWorld(tmpB.set(rx,dy(rx)+1.5,0));puff(w.x,w.y,w.z,(Math.random()-.5),3+Math.random()*2,(Math.random()-.5),k>1?0x2e2c2a:0x6f6c68,1+Math.random()*.6,2.4,0,2.2)}}
function shieldUpd(E,eh,dt){const u=E.shield.material.uniforms;u.a.value+=((E.sh>0?1:0)-u.a.value)*Math.min(1,dt*4);u.t.value=T;E.shield.visible=u.a.value>.02;E.shield.position.set(E.x,eh+3,E.z);E.shield.rotation.y=E.h}
// ---- son işlem: parlama ve renk ----
let composer=null;if(THREE.EffectComposer&&THREE.UnrealBloomPass){composer=new THREE.EffectComposer(R);composer.addPass(new THREE.RenderPass(S,C));composer.addPass(new THREE.UnrealBloomPass(new THREE.Vector2(W(),H()),.28,.4,.92));
composer.addPass(new THREE.ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`uniform sampler2D tDiffuse;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);vec3 x=c.rgb;float l=dot(x,vec3(.299,.587,.114));x=mix(vec3(l),x,1.2);x=(x-.5)*1.1+.5;x*=vec3(1.04,1.,.95);x*=mix(.7,1.,smoothstep(.95,.35,length(vUv-.5)));gl_FragColor=vec4(clamp(x,0.,1.),1.);}`}))}
// ---- girdi ----
const ray=new THREE.Raycaster(),pl=new THREE.Plane(new THREE.Vector3(0,1,0),0),tgt=new THREE.Vector3(),ndc=new THREE.Vector2(0,.3);
cv.addEventListener('mousemove',e=>{const r=cv.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1)});
cv.addEventListener('mouseenter',()=>cv.focus({preventScroll:true}));
cv.addEventListener('mousedown',e=>{cv.focus({preventScroll:true});if(e.button===2){rd=true;const r=cv.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,C);if(ray.ray.intersectPlane(pl,tgt))dest=tgt.clone()}});window.addEventListener('mouseup',e=>{if(e.button===2)rd=false});cv.addEventListener('contextmenu',e=>e.preventDefault());
const kd=e=>{if(e.code==='KeyC'&&!e.repeat)zoom=zoom>1.5?.9:4.3;if(e.code==='KeyE'&&!e.repeat&&st.hp>0&&st.shCd<=0){st.sh=AYAR.kalkanSure;st.shCd=AYAR.kalkanBekleme}if(e.code==='KeyQ'){e.preventDefault();if(!chg&&st.hp>0){chg=true;rng=RMIN}}},ku=e=>{if(e.code==='KeyQ'&&chg){chg=false;fire()}};
window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);cv.addEventListener('blur',()=>{chg=false});
window.addEventListener('resize',()=>{R.setSize(W(),H());C.aspect=W()/H();C.updateProjectionMatrix();if(composer)composer.setSize(W(),H())});
const WIND=.9,clock=new THREE.Clock(),look=new THREE.Vector3();let T=0,fr=0;
C.position.set(23,155,106);
// ---- oyun döngüsü ----
function loop(){const dt=Math.min(clock.getDelta(),.05);T+=dt;fr++;
ray.setFromCamera(ndc,C);ray.ray.intersectPlane(pl,tgt);
const wf=.55+.45*(1+Math.cos(st.h-WIND))/2,MAX=11*wf;
if(st.hp<=0){st.dead+=dt;if(st.dead>7){st.hp=100;st.dead=0;st.v=0;st.sh=0;st.bar.draw(1);ens.forEach(E=>placeE(E,false))}}
if(rd&&st.hp>0)dest=tgt.clone();const aim=dest,go=!!aim;if(go){const dx=aim.x-st.x,dz=aim.z-st.z;if(!rd&&dx*dx+dz*dz<49)dest=null;let tr=0;if(dx*dx+dz*dz>16){let da=Math.atan2(-dz,dx)-st.h;da=Math.atan2(Math.sin(da),Math.cos(da));const lim=(.6+.75*Math.min(1,st.v/5))*dt;tr=Math.max(-lim,Math.min(lim,da))}st.h+=tr;st.turn+=(tr/dt-st.turn)*.1;st.v+=(MAX-st.v)*Math.min(1,dt*.8)}
else{st.v=Math.max(0,st.v-3*dt);st.turn*=.95}
st.open+=((go?1:st.v>1.5?.55:0)-st.open)*Math.min(1,dt*1.6);
let nx=st.x+Math.cos(st.h)*st.v*dt,nz=st.z-Math.sin(st.h)*st.v*dt;for(const[ix,iz,r]of isl)if(Math.hypot(nx-ix,nz-iz)<r*1.25+5){nx=st.x;nz=st.z;st.v*=.9}st.x=nx;st.z=nz;
const fwx=Math.cos(st.h),fwz=-Math.sin(st.h),sdx=Math.sin(st.h),sdz=Math.cos(st.h);
const hc=wh(st.x,st.z,T),hf=wh(st.x+fwx*7,st.z+fwz*7,T),hb=wh(st.x-fwx*7,st.z-fwz*7,T),hs1=wh(st.x+sdx*2.5,st.z+sdz*2.5,T),hs2=wh(st.x-sdx*2.5,st.z-sdz*2.5,T);
ship.position.set(st.x,hc*.75-.2,st.z);ship.rotation.y=st.h;ship.rotation.z=Math.atan((hf-hb)/14)*.8;st.roll+=((-Math.atan((hs1-hs2)/5)*.5+st.turn*.35)-st.roll)*.1;ship.rotation.x=st.roll;
const psk=st.hp>0?0:st.dead;if(psk>0){ship.position.y-=psk*1.4;ship.rotation.x+=Math.min(.55,psk*.18);ship.rotation.z+=psk*.06}ship.visible=psk<5;ring.visible=disc.visible=st.bar.s.visible=st.hp>0;st.bar.s.position.set(st.x,hc+22,st.z);
burn(ship,st.hp,dt);if(st.shCd>0)st.shCd-=dt;if(st.sh>0)st.sh-=dt;shieldUpd(st,hc,dt);
const sv=Math.min(1,st.v/6);sails.forEach(s=>{s.m.scale.y=.12+.88*st.open;const p=s.m.geometry.attributes.position,b=s.m.geometry.userData.base,bl=s.b*st.open*(.3+.7*sv)*(1+.06*Math.sin(T*3+s.b*5));for(let i=0;i<b.length;i++)p.setX(i,b[i][2]*bl);p.needsUpdate=true;if(fr%3===0)s.m.geometry.computeVertexNormals()});
const fp=flagG.attributes.position;for(let i=0;i<fp.count;i++){const x=fp.getX(i);fp.setZ(i,Math.sin(x*2.6-T*7)*.18*x)}fp.needsUpdate=true;flag.rotation.y=WIND-st.h+Math.PI;
const rh=hc+.75;ring.position.set(st.x,rh,st.z);disc.position.set(st.x,rh-.02,st.z);
mark.visible=!!dest;const mp=dest||tgt;mark.position.set(mp.x,wh(mp.x,mp.z,T)+.3,mp.z);mark.scale.setScalar(1+.15*Math.sin(T*6));
if(chg)rng=Math.min(RMAX,rng+RSPD*dt);let ax=tgt.x-st.x,az=tgt.z-st.z,al=Math.hypot(ax,az);if(al<1){ax=fwx;az=fwz}else{ax/=al;az/=al}
aimP.set(st.x+ax*rng,0,st.z+az*rng);aimP.y=wh(aimP.x,aimP.z,T)+.2;aimL.visible=aimR.visible=maxR.visible=chg;
if(chg){const o=new THREE.Vector3(st.x,ship.position.y+3,st.z),lp=aimL.geometry.attributes.position,h=arcH(rng);for(let i=0;i<32;i++){arcPt(o,aimP,h,i/31,tmpV);lp.setXYZ(i,tmpV.x,tmpV.y,tmpV.z)}lp.needsUpdate=true;aimL.computeLineDistances();aimR.position.set(aimP.x,aimP.y+.15,aimP.z);aimR.scale.setScalar(1+.1*Math.sin(T*10));maxR.position.set(st.x,hc+.6,st.z)}
for(let i=balls.length-1;i>=0;i--){const B=balls[i];B.t+=dt;if(B.t<0)continue;if(!B.f){B.f=true;B.b.visible=true;flash(B.o,B.dx,B.dz)}const k=Math.min(1,B.t/B.ft);arcPt(B.o,B.p,B.h,k,B.b.position);
if(Math.random()<.3){const q=B.b.position;puff(q.x,q.y,q.z,0,.3,0,0xdedbd4,.22,.45,0,1.5)}
if(k>=1){S.remove(B.b);let r=0;if(B.own==='p'){for(const E of ens){r=hitShip(E,B.p);if(r)break}}else r=hitShip(st,B.p);r===1?boom(B.p):r===2?shieldSpark(B.p):splash(B.p);balls.splice(i,1)}}
for(const E of ens){if(E.hp>0){E.wt-=dt;if(E.wt<=0||Math.hypot(E.wx-E.x,E.wz-E.z)<8){const a=Math.random()*6.283,r=45+Math.random()*35;E.wx=st.x+Math.cos(a)*r;E.wz=st.z+Math.sin(a)*r;E.wt=6+Math.random()*4}
let da=Math.atan2(-(E.wz-E.z),E.wx-E.x)-E.h;da=Math.atan2(Math.sin(da),Math.cos(da));const el=.45*dt;E.h+=Math.max(-el,Math.min(el,da));E.v+=(5.5-E.v)*dt*.5;
let ex=E.x+Math.cos(E.h)*E.v*dt,ez=E.z-Math.sin(E.h)*E.v*dt;for(const[ix,iz,r]of isl)if(Math.hypot(ex-ix,ez-iz)<r*1.25+5){ex=E.x;ez=E.z;E.wt=0}E.x=ex;E.z=ez;
E.cd-=dt;const ed=Math.hypot(st.x-E.x,st.z-E.z);if(E.cd<=0&&st.hp>0&&ed<RMAX-5&&ed>15){const ld=st.v*FT*(.5+Math.random()*.5);salvo(E.x,E.z,E.h,E.mesh.position.y+2.2,st.x+Math.cos(st.h)*ld+(Math.random()-.5)*8,st.z-Math.sin(st.h)*ld+(Math.random()-.5)*8,'e');E.cd=AYAR.dusmanAtisAraligi[0]+Math.random()*(AYAR.dusmanAtisAraligi[1]-AYAR.dusmanAtisAraligi[0])}
if(E.shCd>0)E.shCd-=dt;if(E.sh>0)E.sh-=dt;if(E.hp<60&&E.shCd<=0&&Math.random()<dt*.3){E.sh=AYAR.kalkanSure;E.shCd=AYAR.kalkanBekleme*1.4}
if(E.v>.8&&fr%3===0)spawn(E.x-Math.cos(E.h)*8,E.z+Math.sin(E.h)*8,0,0,1.2,2);burn(E.mesh,E.hp,dt)}
else{E.dead+=dt;if(E.dead>8)placeE(E,false)}
const sk=E.hp>0?0:E.dead,eh=wh(E.x,E.z,T);E.mesh.visible=sk<5;E.mesh.position.set(E.x,eh*.75-.2-sk*1.4,E.z);E.mesh.rotation.y=E.h;E.mesh.rotation.z=Math.atan((wh(E.x+Math.cos(E.h)*7,E.z-Math.sin(E.h)*7,T)-wh(E.x-Math.cos(E.h)*7,E.z+Math.sin(E.h)*7,T))/14)*.8+sk*.06;E.mesh.rotation.x=.04*Math.sin(T*1.3+E.ph)+Math.min(.55,sk*.18);
E.ring.visible=E.bar.s.visible=E.hp>0;E.ring.position.set(E.x,eh+.75,E.z);E.bar.s.position.set(E.x,eh+22,E.z);shieldUpd(E,eh,dt)}
boats.forEach(b=>{b.m.position.set(b.x,wh(b.x,b.z,T)*.6-.1,b.z);b.m.rotation.y=b.h+.05*Math.sin(T*.4+b.p);b.m.rotation.x=.05*Math.sin(T*1.1+b.p)});
for(let i=pts.length-1;i>=0;i--){const P=pts[i];P.l-=dt;if(P.l<=0){S.remove(P.m);P.m.material.dispose();pts.splice(i,1);continue}const k=P.l/P.L;P.vy-=P.g*14*dt;P.m.position.x+=P.vx*dt;P.m.position.y+=P.vy*dt;P.m.position.z+=P.vz*dt;P.vx*=.97;P.vz*=.97;P.m.scale.setScalar(Math.max(.01,P.s*(1+(1-k)*P.gr)));P.m.material.opacity=P.o*k}
if(st.v>.8&&fr%2===0)spawn(st.x-fwx*8+(Math.random()-.5)*.6,st.z-fwz*8+(Math.random()-.5)*.6,0,0,1.3,2.4);
foam.forEach(f=>{if(!f.m.visible)return;f.l-=dt;if(f.l<=0){f.m.visible=false;return}const k=f.l/f.L;f.m.position.x+=f.vx*dt;f.m.position.z+=f.vz*dt;f.m.position.y=wh(f.m.position.x,f.m.position.z,T)+.28;f.m.scale.setScalar(f.s*(1+(1-k)*1.6));f.m.material.opacity=.45*k});
const cwx=Math.cos(WIND)*2.2,cwz=-Math.sin(WIND)*2.2;clouds.forEach(c=>{c.x+=cwx*dt;c.z+=cwz*dt;if(c.x-st.x>220)c.x-=440;if(c.x-st.x<-220)c.x+=440;if(c.z-st.z>220)c.z-=440;if(c.z-st.z<-220)c.z+=440;c.m.position.set(c.x,c.y,c.z);c.sd.position.set(c.x-SUN.x/SUN.y*c.y,.5,c.z-SUN.z/SUN.y*c.y)});
ocean.position.set(Math.round(st.x/5.294)*5.294,0,Math.round(st.z/5.294)*5.294);OM.uniforms.t.value=T;OM.uniforms.cam.value.copy(C.position);shadowPlane.position.set(st.x,.42,st.z);
sun.position.set(st.x+SUN.x*100,SUN.y*100,st.z+SUN.z*100);sun.target.position.set(st.x,0,st.z);
const d=44*zoom;C.position.lerp(new THREE.Vector3(st.x+d*.12,d*.82,st.z+d*.56),Math.min(1,dt*3));look.lerp(new THREE.Vector3(st.x,2,st.z),Math.min(1,dt*5));C.lookAt(look);
if(fr%8===0){hud.textContent=st.hp>0?'Can '+st.hp+' · Kalkan '+(st.sh>0?'açık':st.shCd>0?Math.ceil(st.shCd)+' sn':'hazır')+' · Hız '+(st.v*1.2).toFixed(1)+' knot · Batırılan '+kills:'Gemin battı · '+Math.max(0,Math.ceil(7-st.dead))+' sn sonra yeniden';wa.style.transform='rotate('+(90-WIND*180/Math.PI)+'deg)'}
if(composer)composer.render();else R.render(S,C);requestAnimationFrame(loop)}
loop();
