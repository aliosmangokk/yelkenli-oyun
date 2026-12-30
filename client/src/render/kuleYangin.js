// Yıkılan kulenin yangını: alev ve kor enkazın oyuğunda yanar, duman rüzgâra yatar, sonra ince ince tüter.
// Parçacık ve gerçek ışık yoktur; kule başına iki düz yüzey çizilir, sönünce ya da ekran dışında hiç çizilmez.
import * as THREE from 'three';
import { KAMERA_YON, KAMERA_DONUS, KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';
import { gurultuDokusuAl } from './grafikProfil.js';

// Enkaz resminin pikseliyle: r resmin boyu · b alev kökleri [x, y, boy] × 4 · d dumanın çıktığı yer · o duman boyu
const YER = {
  1: { r: [565, 494], b: [300, 240, 60, 190, 215, 44, 400, 215, 44, 345, 285, 40], d: [290, 190], o: .8 },
  2: { r: [566, 589], b: [315, 325, 78, 215, 225, 52, 385, 225, 54, 300, 215, 46], d: [300, 225], o: .92 },
  3: { r: [566, 551], b: [315, 300, 74, 205, 225, 50, 390, 215, 54, 290, 190, 46], d: [295, 195], o: .95 },
  4: { r: [567, 543], b: [300, 255, 86, 190, 200, 56, 395, 215, 58, 300, 180, 48], d: [285, 185], o: 1 }
};
const PAY = 80, PAY_UST = 260;          // alev ve kıvılcımın resimden taştığı pay (piksel)
const DUMAN_EN = 3.3, DUMAN_BOY = 4.1;  // kule genişliği
const HIZ = .065;                       // dumanın saniyede aldığı yol (0 kök, 1 tepe)
const YER_EGIM = 1 / (KAMERA_YUKARI.x ** 2 + KAMERA_YUKARI.z ** 2);

const VS = 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const ORTAK = `varying vec2 u;uniform sampler2D uG;uniform float t,ates,tohum;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float fb(vec2 p){return texture2D(uG,p/16.).g*1.12;}
`;
const ATES_FS = ORTAK + `uniform sampler2D a,m;uniform vec3 B[4];uniform vec4 uL;uniform vec2 uB;uniform float kor,isli,gor,tit,uDoygun;uniform vec3 uTas;
float dil(vec2 q,float f){
  float y=q.y;if(y<-.12||y>1.45||abs(q.x)>1.)return 0.;
  float e=t*1.55+f*9.;
  q.x+=(fb(vec2(q.x*1.6+f*5.,y*1.7-e))-.5)*(.12+y*.75)+y*.10;
  float en=.30*pow(max(0.,1.-y*.72),.75)*smoothstep(-.12,.10,y);
  float k=fb(vec2(q.x*4.2+f*3.,y*2.3-e*1.35));
  return clamp((1.-abs(q.x)/max(en,.001))*1.25-(k*1.75-.35)*(.45+y*.95),0.,1.);
}
void main(){
  vec2 px=vec2(u.x*(uB.x+${2 * PAY}.)-${PAY}.,(1.-u.y)*(uB.y+${PAY_UST}.)-${PAY_UST}.),v=vec2(px.x/uB.x,1.-px.y/uB.y);
  float ic=step(0.,v.x)*step(v.x,1.)*step(0.,v.y)*step(v.y,1.);
  if(ic<.5&&ates<.01)discard;
  vec4 c=texture2D(a,v)*ic;vec3 k=texture2D(m,v).rgb*ic;
  c.rgb*=uTas;float l=dot(c.rgb,vec3(.299,.587,.114));
  // Sağlam yüzeyde kule resminin kendi renk ayarı (kule.js) korunur
  c.rgb=mix(vec3(l),c.rgb,uDoygun);
  c.rgb=mix(c.rgb,vec3(.055,.431,.518)*(.62+l*.55),(1.-smoothstep(.16,.68,l))*.11);
  c.rgb=mix(c.rgb,c.rgb*vec3(1.02,.98,.912),smoothstep(.48,.92,l)*.07);
  c.rgb=mix(c.rgb,vec3(l)*vec3(.40,.365,.34),clamp(k.b*(.55+.6*fb(px*.022)),0.,.86)*isli);
  if(ates+kor>.01){
    vec3 isik=vec3(0.);
    for(int i=0;i<4;i++){vec2 q=(px-B[i].xy+vec2(0.,B[i].z*.45))/(B[i].z*1.75);isik+=vec3(1.,.40,.10)*uL[i]/(1.+dot(q,q)*3.6)*(B[i].z/80.);}
    c.rgb+=(c.rgb+.035)*isik*max(k.r,(1.-k.g)*.12)*(ates*1.75+kor*.62*tit);
    float cat=smoothstep(.26,.05,l)*smoothstep(.50,.74,fb(px*.042+vec2(0.,t*.05)+tohum))*k.r;
    c.rgb+=vec3(1.25,.27,.035)*cat*(.55+.45*sin(t*1.4+fb(px*.02)*14.))*(ates*.45+kor*.85);
  }
  vec3 r=c.rgb*c.a;float al=c.a;
  if(ates>.01){
    vec3 A=vec3(0.);float aa=0.;
    for(int i=0;i<4;i++){
      float f=dil(vec2(px.x-B[i].x,B[i].y-px.y)/(B[i].z*(1.25+.35*ates)),float(i)*1.7+tohum)*ates;
      if(f<=0.)continue;
      vec3 z=mix(vec3(.62,.07,.01),vec3(1.,.36,.04),smoothstep(.05,.42,f));z=mix(z,vec3(1.,.80,.36),smoothstep(.42,.9,f));
      float w=smoothstep(.02,.36,f)*.92;A=mix(A,z*1.12,w);aa=max(aa,w);
    }
    A*=1.-k.g;aa*=1.-k.g;                          // ön duvar alevi örter
    r=r*(1.-aa*.80)+A*aa;al=max(al,aa);
    for(int i=0;i<9;i++){                          // kıvılcım
      float z=float(i)*1.37+tohum,f=t*(.16+.05*h(vec2(z,1.)))+h(vec2(z,2.)),y=fract(f);
      vec2 q=B[0].xy+vec2((h(vec2(z,mod(floor(f),64.)))-.5)*110.+sin(y*9.+z)*16.+y*90.,-50.-y*(B[0].y+180.));
      float s=smoothstep(3.2,.4,length(px-q))*(1.-y)*smoothstep(0.,.08,y)*ates;r+=vec3(1.,.5,.14)*s;al=max(al,s);
    }
  }
  if(al<.004)discard;
  gl_FragColor=vec4(r,al)*gor;
}`;
// Birbirini izleyen yumaklar: her biri kendi yolunda yükselir, büyür, dağılır. alt/ust: sütunun dolu aralığı
const DUMAN_FS = ORTAK + `uniform float duman,alt,ust;
void main(){
  vec2 p=u*vec2(${DUMAN_EN},${DUMAN_BOY});
  float yo=clamp(pow(max(p.y-.02,0.)/3.15,1.163),0.,1.),orta=.66+1.45*pow(yo,1.35);
  if(abs(p.x-orta)>.42+1.05*pow(yo,.72))discard;
  vec2 q=p*1.25-vec2(t*.05,t*.30)+tohum*3.;
  vec2 w=vec2(fb(q),fb(q+vec2(5.2,1.3)))-.5;
  float ince=fb(p*3.6+w*2.2-vec2(t*.08,t*.55)+tohum);
  vec3 C=vec3(0.);float A=0.,g=t*${(HIZ * 15).toFixed(4)}+tohum,kal=fract(g),sira=floor(g);
  for(float i=14.;i>=0.;i--){
    float y=(i+kal)/15.;
    if(y<alt||y>ust||abs(y-yo)>.36)continue;
    float no=sira-i,a1=h(vec2(no*.137+.31,tohum+.7)),a2=h(vec2(no*.271+.11,tohum+3.1));
    float r=(.17+.56*pow(y,.72))*mix(.62,1.,duman)*(.82+.4*a2);
    vec2 d=(p-vec2(.66+1.45*pow(y,1.35)+(a1-.5)*(.10+.52*y),.02+3.15*pow(y,.86)))/r+w*(.75+.75*y);
    float s=smoothstep(1.02,.30+.25*y,length(d)+(ince-.5)*(.75+.7*y));
    float al=s*mix(.80,.30,pow(y,.8))*smoothstep(0.,.07,y)*(1.-smoothstep(.55,1.,y))*mix(.62,1.,duman)*smoothstep(ust,ust-.12,y)*smoothstep(alt,alt+.12,y);
    if(al<.003)continue;
    float isik=clamp(.42+dot(d,vec2(.34,.42))+(ince-.5)*1.15,0.,1.);
    vec3 koyu=mix(mix(vec3(.24,.245,.25),vec3(.060,.052,.048),duman),mix(vec3(.24,.245,.25),vec3(.27,.28,.29),duman),pow(y,.7));
    vec3 acik=mix(mix(vec3(.70,.69,.66),vec3(.29,.25,.22),duman),mix(vec3(.70,.69,.66),vec3(.72,.70,.66),duman),pow(y,.6));
    vec3 b=mix(koyu,acik,isik*isik*(3.-2.*isik))+vec3(1.,.34,.08)*ates*.55*(1.-smoothstep(.0,.20,y))*smoothstep(.75,.1,isik);
    C=C*(1.-al)+b*al;A=al+A*(1.-al);
  }
  if(A<.004)discard;
  gl_FragColor=vec4(C,A);
}`;

const rampa = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// Yıkılıştan sonra geçen saniye → [alev, kor, koyu duman]: yanar (~30 sn), közlenir, sonra yalnız tüter
export const yanginEvresi = s => [
  rampa(1, 3.6, s) * (1 - rampa(26, 36, s)),
  rampa(1.5, 5, s) * (.6 + .4 * rampa(24, 32, s)) * (1 - .88 * rampa(55, 90, s)),
  1 - .45 * rampa(28, 42, s) - .55 * rampa(55, 95, s)
];
const ESKI_SN = 200; // haritaya girince zaten yıkık olan kule yanmaz, tüter

export function kuleYanginKur() {
  const duzlem = new THREE.PlaneGeometry(1, 1), bas = performance.now(), simdi = () => (performance.now() - bas) / 1000;
  const malzeme = (fragmentShader, uniforms) => new THREE.ShaderMaterial({
    vertexShader: VS, fragmentShader, uniforms: { uG: { value: gurultuDokusuAl() }, t: { value: 0 }, ates: { value: 0 }, tohum: { value: 0 }, ...uniforms },
    transparent: true, premultipliedAlpha: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false
  });
  const deger = o => Object.fromEntries(Object.entries(o).map(([k, value]) => [k, { value }]));
  let sayac = 0, isindi = false;

  return (grup, x, z, w) => {
    const tohum = (sayac++ % 16) * 2.3;
    const atesM = malzeme(ATES_FS, deger({ a: null, m: null, B: [0, 1, 2, 3].map(() => new THREE.Vector3(0, 0, 1)), uL: new THREE.Vector4(), uB: new THREE.Vector2(1, 1), kor: 0, isli: 0, gor: 0, tit: 1, uDoygun: 1, uTas: new THREE.Vector3(1, 1, 1) }));
    const dumanM = malzeme(DUMAN_FS, deger({ duman: 0, alt: 2, ust: 0 }));
    atesM.uniforms.tohum.value = dumanM.uniforms.tohum.value = tohum;
    const [ates, duman] = [[atesM, -.45], [dumanM, -.3]].map(([m, sira]) => {
      const o = new THREE.Mesh(duzlem, m);
      o.renderOrder = sira; o.matrixAutoUpdate = false; o.visible = false; grup.add(o);
      return o;
    });
    ates.quaternion.copy(KAMERA_DONUS);
    // Gölgelendirici, ada ilk görününce boş bir çizimle derlenir; ilk kule yıkılırken takılma olmaz
    if (!isindi) for (const o of [ates, duman]) { o.visible = true; o.onAfterRender = () => { isindi = true; o.onAfterRender = () => {}; }; }
    let yandi = -1, sondu = -1; // saniye; -1: yok
    const tepe = { x, z };
    const Y = {
      duman: null,
      yak(n, [bx, by, en, boy], govde, maske, yeni, doygun, tas) {
        const { r: [pw, ph], b, d, o } = YER[n], u = atesM.uniforms, px = en / pw, py = boy / ph;
        yandi = simdi() - (yeni ? 0 : ESKI_SN); sondu = -1;
        u.a.value = govde; u.m.value = maske; u.uB.value.set(pw, ph); u.uDoygun.value = doygun; u.uTas.value = tas;
        u.B.value.forEach((v, i) => v.fromArray(b, i * 3));
        const aen = (pw + 2 * PAY) * px * w, aboy = (ph + PAY_UST) * py * w;
        ates.position.set(0, 0, 0).addScaledVector(KAMERA_SAG, -(bx + en / 2) * w).addScaledVector(KAMERA_YUKARI, -(by + boy) * w + aboy / 2).addScaledVector(KAMERA_YON, .05);
        ates.scale.set(-aen, aboy, 1); ates.updateMatrix();
        // Duman deniz düzlemine yatırılır: ekranda aynı görünür ama gemileri örtmez
        const den = DUMAN_EN * o * w, dboy = DUMAN_BOY * o * w, sx = (bx + d[0] * px) * w - .66 * o * w + den / 2, sy = -(by + d[1] * py) * w + dboy / 2;
        const yer = new THREE.Vector3(KAMERA_YUKARI.x, 0, KAMERA_YUKARI.z).multiplyScalar(YER_EGIM), konum = new THREE.Vector3().addScaledVector(KAMERA_SAG, -sx).addScaledVector(yer, sy).addScaledVector(KAMERA_YON, .6);
        duman.matrix.makeBasis(KAMERA_SAG.clone().multiplyScalar(-den), yer.clone().multiplyScalar(dboy), KAMERA_YON).setPosition(konum);
        ates.matrixWorldNeedsUpdate = duman.matrixWorldNeedsUpdate = true;
        tepe.x = x + konum.x; tepe.z = z + konum.z;
      },
      // Kule yeniden kuruldu: ateş enkazla birlikte silinir, havadaki duman dağılıp gider
      sondur(yavas) { if (yandi >= 0 && sondu < 0) { sondu = simdi(); if (!yavas) yandi = -1; } },
      guncelle() {
        if (yandi === -1) { Y.duman = null; if (isindi) ates.visible = duman.visible = false; return; }
        const t = simdi(), s = t - yandi, son = sondu < 0 ? 0 : t - sondu;
        const [A, K, D] = yanginEvresi(s), u = atesM.uniforms, v = dumanM.uniforms, gor = rampa(.9, 1.8, s) * (1 - rampa(.3, 1.4, son));
        u.t.value = v.t.value = t; u.ates.value = A; v.ates.value = A * (1 - rampa(0, 1, son));
        u.kor.value = K; u.isli.value = rampa(1, 4, s); u.gor.value = gor;
        u.tit.value = .86 + .1 * Math.sin(t * 11 + tohum) * Math.sin(t * 2.7) + .08 * Math.sin(t * 5.3 + tohum * 2);
        [6.1, 7.3, 8.9, 5.2].forEach((f, i) => u.uL.value.setComponent(i, 1 + .2 * Math.sin(t * f + i * 9 + tohum) + .12 * Math.sin(t * f * 2.3 + i)));
        v.duman.value = Math.max(0, D); v.ust.value = (s - 1.2) * HIZ + .1; v.alt.value = sondu < 0 ? -1 : son * HIZ;
        ates.visible = gor > .003; duman.visible = s > 1.2 && v.alt.value < 1;
        Y.duman = duman.visible ? tepe : null;
        if (sondu >= 0 && !duman.visible && !ates.visible) yandi = -1;
      },
      sil() { atesM.dispose(); dumanM.dispose(); }
    };
    return Y;
  };
}
