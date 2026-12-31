// Deniz canlısı: hareketi, suyu ve damlası önceden kaydedilmiş bir canlıyı oynatır (kayıt: tools/deniz-canlisi/uret.mjs).
// Oyunda benzetim yapılmaz. İşlemci canlı başına yalnız "nerede, kaydın hangi karesinde" yazar; gövde, köpük ve damla ekran kartında kayıttan okunur.
// Sürü kaç canlı olursa olsun: gövde en çok 3 çizim, suyun yüzü 2, sıçrama yalnız olay sürerken hareket başına 1. Karede yeni nesne üretilmez.
import * as THREE from 'three';
import { GUNES, KAMERA_YON, KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';
import { gurultuDokusuAl } from './grafikProfil.js';

const HASSAS = 'precision highp float;precision highp int;precision highp sampler3D;\n';
const ONCARPIM = { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
const kis = (x, a, b) => x < a ? a : x > b ? b : x, OLAY = 96;
// Denizin kendi dalgası (deniz.js ile aynı formül)
const DALGA = 'float dalga(vec2 p){return .45*(.35*sin(p.x*.12+t*1.1)+.25*sin(p.y*.17+t*1.4+p.x*.05)+.15*sin((p.x+p.y)*.31+t*2.)+.08*sin((p.x-p.y)*.55+t*2.6));}\n';
// Dönüşte gövde ve iz yay boyunca kıvrılır: başın d metre gerisindeki yer
const YAY = 'vec3 yay(float h,float k,float d,out float a){float b=k*d*.5,s=1.-b*b/6.+b*b*b*b/120.;a=h-k*d;return -vec3(cos(h-b),0.,-sin(h-b))*d*s;}\n';

// ---- Gövde. iA: x, z, yön, ölçek · iB: kayıt satırı, önceki satır, önceki ağırlığı, eğrilik · iC: derinlik kayması, eğim, yuvarlanma, ıslaklık · iD: yüzgeçler ----
const OMURGA = b => `in vec4 aK,iA,iB,iC,iD;uniform highp sampler2D uHar;${YAY}
void govde(vec3 r,vec3 n,vec4 a,out vec3 W,out vec3 Nn){
  r.y+=a.y*a.y*iD.x*.16;r.x+=a.y*a.y*iD.w*.10;r.z+=a.z*a.z*iD.y*.085;r.y+=a.w*a.w*iD.z*.085;
  float u=clamp(r.x,0.,1.),tx=(u*${b.dug - 1}.+.5)/${b.dug}.,d=u*${b.boy}.,ps;
  vec4 k=textureLod(uHar,vec2(tx,(iB.x+.5)/${b.satir}.),0.);if(iB.z>0.)k=mix(k,textureLod(uHar,vec2(tx,(iB.y+.5)/${b.satir}.),0.),iB.z);
  vec3 c=yay(iA.z,iB.w,d,ps);float th=k.z+iC.y,ct=cos(th),st=sin(th),q=iC.z,cq=cos(q),sq=sin(q);
  vec3 F=vec3(cos(ps),0.,-sin(ps)),Z=vec3(-sin(ps),0.,-cos(ps));c+=F*k.x-Z*k.w;c.y+=k.y+iC.x-iC.y*d;
  ${b.kuyruk === 'yan' ? `ps+=atan((textureLod(uHar,vec2(tx+${(1 / b.dug).toFixed(5)},(iB.x+.5)/${b.satir}.),0.).w-textureLod(uHar,vec2(tx-${(1 / b.dug).toFixed(5)},(iB.x+.5)/${b.satir}.),0.).w)*${((b.dug - 1) / 2 / b.boy).toFixed(5)});F=vec3(cos(ps),0.,-sin(ps));Z=vec3(-sin(ps),0.,-cos(ps));` : ''}vec3 T=-F*ct,Y=-F*st;T.y-=st;Y.y+=ct;c+=T*max(r.x-1.,0.)*${b.boy}.;
  vec3 Y2=Y*cq+Z*sq,Z2=Z*cq-Y*sq;W=(c+(Y2*r.y+Z2*r.z)*${b.boy}.)*iA.w+vec3(iA.x,0.,iA.y);Nn=T*n.x+Y2*n.y+Z2*n.z;
}
`;
const GOVDE_VS = b => HASSAS + `out vec3 vR,vN;out vec2 vQ;out vec4 vK;out vec4 vI;uniform float t;${DALGA}${OMURGA(b)}
void main(){vec3 r=position*1.1,W,n;govde(r,normal,aK,W,n);vR=r;vN=n;vQ=W.xz;vK=aK;vI=vec4(iC.w,W.y-dalga(W.xz),normal.y,atan(abs(r.z)*1.03,-(r.y-.003))/3.14159);gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`;
const GOLGE_VS = b => HASSAS + `${OMURGA(b)}
void main(){vec3 W,n;govde(position*1.1,normal,aK,W,n);gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`;
const GOVDE_FS = b => HASSAS + `in vec3 vR,vN;in vec2 vQ;in vec4 vK,vI;out vec4 oR;
uniform sampler2D uDesen,uN;uniform vec3 uYon,uGunes,uKoyu,uAcik,uR0,uR1,uR2;uniform float t;
void main(){
  vec3 V=uYon,n=normalize(vN);float te=vI.w,ust=vI.y;
  // Desen: R açık bölge (karın, göz lekesi), G ikinci ton (eyer) — uzaklık dokusu, her yakınlıkta keskin
  vec4 g1=texture(uN,vR.xy*3.1+vR.z);vec2 kn=g1.rg-.5,ds=(texture(uDesen,vec2(vR.x/1.04,te)).rg-.5)*.08+kn.x*.0016;
  float e=max(fwidth(vR.x)+fwidth(vR.y),.0006)*.8+.0009;
  float yuzgec=max(smoothstep(.0,.10,vK.y),smoothstep(.0,.06,vK.z)),bz=smoothstep(-e,e,ds.x)*(1.-yuzgec)*(1.-smoothstep(.0,.05,vK.w)),gr=smoothstep(-.010,.010,ds.y+kn.y*.012)*(1.-yuzgec);
  bz=max(bz,smoothstep(.02,.16,vK.w)*smoothstep(1.,.80,vK.w)*smoothstep(-.35,-.65,vI.z)*smoothstep(1.026,1.010,vR.x));${b.kuyruk === 'yan' ? '\n  bz=max(bz,smoothstep(.0,.12,vK.y)*smoothstep(-.15,-.55,vI.z)*.85); // balıkta göğüs yüzgecinin altı açık' : ''}
  float iz=g1.g;vec3 c=mix(uR0,uR1,gr*.78)*(.86+.36*iz);c=mix(c,uR2*(.93+.10*iz),bz);
  float ao=vK.x;
  if(ust>0.){
    // Yüzey üstündeki ince su filmi
    vec2 f=texture(uN,vR.xz*vec2(5.,7.)+vec2(-t*.05,vR.y*4.)).ba-.5;vec3 nn=normalize(n+vec3(f.x,0.,f.y)*.16);
    float gl=dot(nn,uGunes),nv=clamp(dot(nn,V),0.,1.),nh=max(dot(nn,normalize(uGunes+V)),0.),F=pow(1.-nv,4.),ry=reflect(-V,nn).y;
    vec3 gok=mix(vec3(.20,.36,.42),mix(vec3(.62,.75,.80),vec3(.36,.53,.63),smoothstep(.0,.9,ry)),smoothstep(-.25,.12,ry));
    vec3 renk=c*(mix(uAcik*1.25,vec3(.80,.90,.96),n.y*.5+.5)*.62+vec3(1.06,1.,.90)*max(gl,0.)*.72)*mix(.45,1.,ao);
    renk+=gok*(.055+.80*F)*mix(.35,1.,ao)+vec3(1.,.97,.90)*(pow(nh,26.)*.20+pow(nh,150.)*.85*(.85+.9*f.x))*step(0.,gl)*(1.-bz*.55);
    // Sudan yeni çıkan sırttan akan su
    float ak=vI.x;if(ak>.01){
      vec2 a=vec2(vR.x*3.4+te*.25,te*.12+t*.13);float d=texture(uN,a).g+(texture(uN,vec2(a.x*2.9,a.y*1.6)+.3).r-.5)*.42;
      float k=smoothstep(.62-.10*ak,.90-.06*ak,d)*ak*smoothstep(.04,.45,te);renk+=vec3(.62,.76,.82)*(.45+.6*max(gl,0.))*k*.42*(1.-bz*.7);
    }
    // Su çizgisi: gövdeye tutunan köpük
    if(ust<1.2){float kp=texture(uN,vQ*.11+vec2(t*.05,0.)).g;renk=mix(renk,vec3(.80,.90,.93),smoothstep(${b.kuyruk === 'yan' ? '.10+kp*.35' : '.35+kp*.8'},.0,ust)*smoothstep(.22,.52,kp)*.7);}
    oR=vec4(renk,1.);
  }else{
    // Suyun altı: ışık yolu uzadıkça önce kırmızı söner, sonra gövde denize karışır
    float yol=-ust/V.y,d=-ust,al=exp(-max(yol-.6,0.)*.088)*.96*smoothstep(26.,12.,d);
    vec2 k1=vQ*.030+vec2(t*.021,-t*.016),k2=vQ*.041-vec2(t*.017,t*.023);float ks=1.-abs(texture(uN,k1).g+texture(uN,k2).g-.875)*3.2;ks=pow(clamp(ks,0.,1.),3.);
    vec3 su=c*(vec3(.62,.80,.84)*(.42+.58*clamp(n.y*.6+.5,0.,1.))+vec3(.55,.75,.72)*max(n.y,0.)*ks*exp(-d*.16)*.9)*mix(.5,1.,ao);
    su*=exp(-yol*vec3(.150,.040,.034));su=mix(su,uKoyu*.55,(1.-exp(-yol*.075))*.6);
    oR=vec4(su*al,al);
  }
}`;
const BOS_FS = HASSAS + 'out vec4 o;void main(){o=vec4(1.);}';

// ---- Suyun yüzü ----
const YUZEY_SON = 'vec4 kv=viewMatrix*vec4(W,1.);gl_Position=projectionMatrix*kv;gl_Position.z=(projectionMatrix*(kv+vec4(0.,0.,.75,0.))).z;';
// Yüzerken bırakılan iz: kayıtlı 16 dilim döner; dalga canlıyla gider, köpük suda durur (dilimler arasında geriye kayar), dönüşte iz de kıvrılır.
// iE: eğrilik, ağırlık, ayna, döngü yeri
const IZ_VS = b => HASSAS + `in vec4 iA,iE;out vec2 vP;out vec2 vS;flat out float vF;flat out vec4 vY;out float vG;${YAY}
void main(){float x=${b.iz.x0.toFixed(1)}+position.x*${(b.iz.nx * b.iz.tex).toFixed(1)},z=(position.y-.5)*${(b.iz.nz * b.iz.tex).toFixed(1)}*iE.z,a;vec3 c=yay(iA.z,iE.x,-x,a);
  vec3 W=vec3(iA.x,.30,iA.y)+(c+vec3(sin(a),0.,cos(a))*z)*iA.w;vS=position.xy;vF=iE.w;vP=W.xz;vG=iE.y;vY=vec4(cos(iA.z),-sin(iA.z),sin(iA.z)*iE.z,cos(iA.z)*iE.z);${YUZEY_SON}}`;
// Çıkış, düşüş, dalış suyu: kayıtlı hacmi oynatır. Boş karo hiç çizilmez. eB: başlangıç anı, hız, ayna, tür
const OLAY_VS = b => HASSAS + `in float aN;in vec4 eA,eB;uniform float t;uniform highp sampler2D uKaro;uniform vec3 uTm[${b.hacim.k.length}];out vec2 vP;out vec3 vS;flat out vec4 vY;out float vG;
void main(){vec3 m=uTm[int(eB.w+.5)];float f=((t-eB.x)*eB.y-m.x)*${b.hacim.fps}.;if(f<0.||f>=m.z-1.){gl_Position=vec4(2.,2.,2.,1.);return;}
  int i=int(f),n=int(aN)+int(eB.w+.5)*${b.hacim.karo[0] * b.hacim.karo[1]};if(texelFetch(uKaro,ivec2(n,i),0).r+texelFetch(uKaro,ivec2(n,i+1),0).r<.5){gl_Position=vec4(2.,2.,2.,1.);return;}
  float ch=cos(eA.z),sh=sin(eA.z),x=m.y+position.x*${(b.hacim.nx * b.hacim.tex).toFixed(2)},z=(position.y-.5)*${(b.hacim.nz * b.hacim.tex).toFixed(2)}*eB.z;
  vec3 W=vec3(eA.x,.30,eA.y)+(vec3(ch,0.,-sh)*x+vec3(sh,0.,ch)*z)*eA.w;vS=vec3(position.x,(clamp(position.y,${(.5 / b.hacim.nz).toFixed(5)},${(1 - .5 / b.hacim.nz).toFixed(5)})+eB.w)/${b.hacim.k.length}.,(f+.5)/${b.hacim.d}.);
  vP=W.xz;vG=1.;vY=vec4(ch,-sh,sh*eB.z,ch*eB.z);${YUZEY_SON}}`;
const izKat = b => b.iz.sirt ? b.iz.d * 2 + 2 : b.iz.d; // sırt izi varsa iki döngü üst üste: derindeki, su üstündeki
const YUZEY_FS = (b, iz) => HASSAS + `in vec2 vP;in ${iz ? 'vec2 vS;flat in float vF' : 'vec3 vS'};flat in vec4 vY;in float vG;out vec4 oR;uniform highp sampler3D uSu;uniform sampler2D uN,uKop;uniform vec3 uGunes,uYon,uKoyu,uAcik;uniform float t;
void main(){
  ${iz ? `float f=${b.iz.sirt ? `fract(vF)*${b.iz.d}.+floor(vF)*${b.iz.d + 1}.` : `vF*${b.iz.d}.`},i=floor(f),k0=f-i,kay=${(b.klip.suz.v * b.iz.sure / b.iz.nx / b.iz.tex).toFixed(5)};vec4 s=vec4(0.,0.,texture(uSu,vec3(vS,(f+.5)/${izKat(b)}.)).zw);
  if(abs(vS.y-.5)<.28)s.xy=mix(texture(uSu,vec3(vS.x+kay*k0,vS.y,(i+.5)/${izKat(b)}.)).xy,texture(uSu,vec3(vS.x+kay*(k0-1.),vS.y,(i+1.5)/${izKat(b)}.)).xy,k0);` : 'vec4 s=texture(uSu,vS);'}
  s.zw=(s.zw*255.-128.)/127.;s.zw*=abs(s.zw)*3.;s*=vG;s.x*=1.4;if(s.x+s.y+dot(abs(s.zw),vec2(1.))<.012)discard;
  vec2 g=vY.xy*s.z+vY.zw*s.w;vec4 a=texture(uN,vP*.042+vec2(t*.010,-t*.012));
  vec2 kr=(texture(uN,vP*.060+vec2(t*.05,-t*.03)).ba-.5)*.10*smoothstep(.0,.25,length(g));
  vec3 n=normalize(vec3(-(g+kr)*1.35,1.).xzy),Hy=normalize(uGunes+uYon);
  float I=dot(n,uGunes)-uGunes.y,sp=pow(max(dot(n,Hy),0.),70.)-pow(Hy.y,70.),fr=clamp(dot(n,uYon)-uYon.y,-1.,1.);
  float ko=clamp(-I*1.15+max(fr,0.)*.25,0.,.62),ay=clamp(I*.62+max(-fr,0.)*.30,0.,.5);
  vec3 c=uKoyu*.42*ko+mix(uAcik*1.9,vec3(.50,.68,.74),.45)*ay+vec3(1.,.98,.92)*clamp(sp,0.,1.)*.55;float al=ko;
  // hava karışmış su: açık, sütlü turkuaz
  float ha=smoothstep(.02,.75,s.y+(a.g-.44)*.35*s.y)*.62;c=c*(1.-ha)+mix(uAcik*1.5,vec3(.36,.66,.68),.62)*ha;al=al*(1.-ha)+ha;
  // köpük: yoğunken dolu, sönerken dantela gibi delinir
  if(s.x>.03){vec2 q=vP+(a.rg-.5)*3.4;float da=texture(uKop,q*.062+vec2(t*.004,0.)).r*.62+texture(uKop,q*.155-vec2(0.,t*.006)).g*.38;
    float k=smoothstep(1.00-s.x*.98,1.32-s.x*.78,da+.10)*smoothstep(.03,.22,s.x)*.96;
    vec3 r=vec3(.88,.955,.965)*(.80+.22*clamp(dot(n,uGunes)/uGunes.y,.45,1.3)-(1.-da)*.17-(1.-a.g)*.10);c=c*(1.-k)+r*k;al=al*(1.-k)+k;}
  oR=vec4(c,al);
}`;

// ---- Sıçrayan su: aP doğuş yeri+an, aV hız+ömür, aS boy, tür, tohum, uzama; hepsi kayıttan, ekran kartında uçar ----
const DAM_VS = HASSAS + `in vec4 aP,aV,aS,eA,eB;uniform float t;uniform vec3 uSag,uYuk,uGunes,uYon;out vec2 vU;flat out vec4 vB;out float vY;
void main(){
  float T=(t-eB.x)*eB.y-aP.w,y=T/aV.w;if(y<0.||y>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
  float tur=aS.y,sur=tur<.5?1.5:tur<1.5?.10:.22,gr=tur<.5?2.2:12.,ch=cos(eA.z),sh=sin(eA.z);
  float k=(1.-exp(-sur*T))/sur;vec3 p=aP.xyz+aV.xyz*k,v=aV.xyz*exp(-sur*T);p.y-=gr*.5*T*T*(tur<.5?.35:1.);v.y-=gr*T;p.z*=eB.z;v.z*=eB.z;
  p=vec3(eA.x,0.,eA.y)+vec3(ch*p.x+sh*p.z,p.y,ch*p.z-sh*p.x)*eA.w;v=vec3(ch*v.x+sh*v.z,v.y,ch*v.z-sh*v.x);
  float b=aS.x*eA.w*(tur<.5?.55+2.3*sqrt(y):tur<1.5?1.-y*.45:.7+.9*y);
  vec2 e=vec2(dot(v,uSag),dot(v,uYuk));float hz=length(e);e=hz>.01?e/hz:vec2(0.,1.);if(tur<.5){float a=aS.z*6.28+y*(aS.z-.5)*1.6;e=vec2(cos(a),sin(a));}
  float uz=tur<.5?1.:1.+hz*aS.w;vec2 po=position.xy;if(tur>1.5)po.x*=.75-po.y*.5;vec2 q=po*vec2(1.,uz)*b;vec2 s=vec2(-e.y,e.x)*q.x+e*q.y;
  vU=po+.5;vB=vec4(y,tur,aS.z,dot(normalize(vec2(e.y,-e.x)),vec2(dot(uGunes,uSag),dot(uGunes,uYuk))));vY=p.y+s.y*.8;
  gl_Position=projectionMatrix*viewMatrix*vec4(p+uSag*s.x+uYuk*s.y,1.);
}`;
const DAM_FS = HASSAS + `in vec2 vU;flat in vec4 vB;in float vY;uniform sampler2D uN,uKop;uniform vec2 uG2;out vec4 oR;
void main(){
  vec2 c=vU-.5;float y=vB.x,a,l;
  if(vB.y<.5){ // buğu
    float r=length(c)*2.,n=texture(uN,vU*.20+vB.z*vec2(7.3,3.1)+vec2(0.,-y*.05)).g,m=texture(uN,vU*.55+vB.z*vec2(3.7,9.1)).r;
    float d=(1.-r)*1.25+(n-.44)*1.5+(m-.5)*.45-y*.95;a=smoothstep(.0,.75,d)*.50*smoothstep(0.,.08,y)*(1.-y*.6);l=.80+dot(c,uG2)*.55+(n-.44)*.5;
  }else if(vB.y<1.5){ // damla
    float r=length(c)*2.;a=smoothstep(1.,.35,r)*(1.-smoothstep(.75,1.,y));l=1.02;
  }else{ // su dili: yırtık, damarlı perde parçası
    float u=vU.y,x=c.x+(texture(uN,vec2(u*.22+vB.z*4.1,vB.z*3.)).r-.5)*.34*u;
    float n=texture(uN,vec2(x*.34+vB.z*5.1,u*.17-y*.24+vB.z*2.7)).g,m=texture(uN,vec2(x*.95+vB.z*3.3,u*.20-y*.30)).r,k=texture(uKop,vec2(x*.60+vB.z,u*.34-y*.28)).g;
    float w=abs(x)*2./mix(.92,.12,pow(u,.75)),d=(1.-w)*.85+(n-.44)*2.3+(m-.5)*1.05-smoothstep(.30,1.,u)*.50-smoothstep(.2,1.,y)*1.45;
    a=smoothstep(.0,.48,d)*(.50+.50*smoothstep(.2,.7,k+.12))*.92*smoothstep(.0,.16,u)*smoothstep(1.,.80,u)*smoothstep(1.,.80,abs(c.x)*2./(1.-u*.5));
    l=.76+(n-.44)*.9+(k-.5)*.35+u*.16-smoothstep(.3,-.3,x*vB.w*2.)*.10;
  }
  a*=smoothstep(-.25,.55,vY);if(a<.008)discard;
  oR=vec4(mix(vec3(.42,.62,.67),vec3(.965,.99,1.),clamp(l,0.,1.))*a,a);
}`;

async function paketYukle(url) {
  const y = await fetch(url), d = await new Response(y.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new Uint32Array(d, 0, 1)[0], b = JSON.parse(new TextDecoder().decode(new Uint8Array(d, 4, n)));
  const al = (ad, T) => { const [o, uz] = b.parca[ad]; return new T(d, 4 + n + o, uz / T.BYTES_PER_ELEMENT); };
  const doku = (v, x, y, f, tip, tekrar) => { const t = new THREE.DataTexture(v, x, y, f, tip); t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; if (tekrar) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; } t.needsUpdate = true; return t; };
  const h = b.hacim, H = new THREE.Data3DTexture(al('hacim', Uint8Array), h.nx, h.nz * h.k.length, h.d); H.minFilter = H.magFilter = THREE.LinearFilter; H.unpackAlignment = 1; H.needsUpdate = true;
  const karo = doku(al('karo', Uint8Array), h.karo[0] * h.karo[1] * h.k.length, h.d, THREE.RedFormat, THREE.UnsignedByteType); karo.minFilter = karo.magFilter = THREE.NearestFilter;
  return { b, al, serit: al('serit', Float32Array), har: doku(al('har', Uint16Array), b.dug, b.satir, THREE.RGBAFormat, THREE.HalfFloatType), hacim: H, karo, iz: (() => { const t = new THREE.Data3DTexture(al('iz', Uint8Array), b.iz.nx, b.iz.nz, izKat(b)); t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t; })(), kopuk: doku(al('kopuk', Uint8Array), 256, 256, THREE.RGFormat, THREE.UnsignedByteType, true), desen: doku(al('desen', Uint8Array), 256, 128, THREE.RGFormat, THREE.UnsignedByteType) };
}

/** Bir türün bütün sürüsü. Konum/yön oyunla aynı: ileri = (cos h, -sin h). koyu/acik: haritanın deniz renkleri. */
export async function canliKur(S, { url = '/canli/orka.bin', koyu = [11, 62, 77], acik = [19, 76, 91], azami = 64, sarsit = null, renk = null } = {}) {
  const K = await paketYukle(url), B = K.b, BOY = B.boy, ORAN = (B.gercekBoy || BOY) / BOY, SER = K.serit, SN = SER.length / B.satir, SUZ = B.klip.suz, YAN = B.kuyruk === 'yan', v3 = a => new THREE.Vector3(...a), rk = a => v3(a.map(q => q / 255));
  const uT = { value: 0 }, TM = B.hacim.k.map(ad => { const s = B.klip[ad].su; return new THREE.Vector3(s.tm, s.xa, s.dilim); });
  const ORT = { t: uT, uN: { value: gurultuDokusuAl() }, uKop: { value: K.kopuk }, uDesen: { value: K.desen }, uHar: { value: K.har }, uKaro: { value: K.karo }, uTm: { value: TM }, uYon: { value: KAMERA_YON }, uGunes: { value: GUNES }, uSag: { value: KAMERA_SAG }, uYuk: { value: KAMERA_YUKARI }, uG2: { value: new THREE.Vector2(GUNES.dot(KAMERA_SAG), GUNES.dot(KAMERA_YUKARI)).normalize() }, uKoyu: { value: rk(koyu) }, uAcik: { value: rk(acik) }, uR0: { value: v3((renk || B.renk).koyu) }, uR1: { value: v3((renk || B.renk).ikinci) }, uR2: { value: v3((renk || B.renk).acik) } };
  const mat = (vs, fs, ek, un) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vs, fragmentShader: fs, uniforms: { ...ORT, ...un }, ...ek });
  const dolu = THREE.DynamicDrawUsage, hepsiMesh = [], kap = new THREE.Object3D(); S.add(kap);
  const mesh = (g, m, sira, ad) => { const q = new THREE.Mesh(g, m); q.name = ad; q.frustumCulled = false; q.renderOrder = sira; q.visible = false; g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); kap.add(q); hepsiMesh.push(q); return q; };
  const ornek = (g, n, ...ad) => { const d = new THREE.InstancedInterleavedBuffer(new Float32Array(n * ad.length * 4), ad.length * 4, 1); d.setUsage(dolu); ad.forEach((a, i) => g.setAttribute(a, new THREE.InterleavedBufferAttribute(d, 4, i * 4))); return d; };
  const yukle = (q, d, n) => { q.geometry.instanceCount = n; q.visible = n > 0; if (n) { d.clearUpdateRanges(); d.addUpdateRange(0, n * d.stride); d.needsUpdate = true; } };
  // Gövde kademeleri (yakın, oyun kamerası, uzak) ve gölge. Tek geçiş: üçgenler yukarıdan aşağı sıralı kayıtlı
  const govdeM = mat(GOVDE_VS(B), GOVDE_FS(B), { ...ONCARPIM, depthWrite: true }), golgeM = mat(GOLGE_VS(B), BOS_FS, { colorWrite: false, depthWrite: false });
  const govdeG = k => { const g = new THREE.InstancedBufferGeometry(), v = K.al('v' + k, Uint8Array), d16 = new THREE.InterleavedBuffer(new Int16Array(v.buffer, v.byteOffset, v.byteLength / 2), 8), n8 = new THREE.InterleavedBuffer(new Int8Array(v.buffer, v.byteOffset, v.byteLength), 16), u8 = new THREE.InterleavedBuffer(v, 16);
    g.setAttribute('position', new THREE.InterleavedBufferAttribute(d16, 3, 0, true)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(n8, 3, 8, true)); g.setAttribute('aK', new THREE.InterleavedBufferAttribute(u8, 4, 12, true)); g.setIndex(new THREE.BufferAttribute(K.al('i' + k, Uint16Array), 1)); return g; };
  const GV = B.kademe.map((_, k) => { const g = govdeG(k), d = ornek(g, azami, 'iA', 'iB', 'iC', 'iD'); return { m: mesh(g, govdeM, -.91, 'gövde'), d, n: 0 }; });
  const GL = (() => { const g = govdeG(B.kademe.length - 1), d = ornek(g, azami, 'iA', 'iB', 'iC', 'iD'), m = mesh(g, golgeM, -.92, 'gölge'); m.castShadow = true; m.customDepthMaterial = golgeM.clone(); m.customDepthMaterial.uniforms = golgeM.uniforms; m.customDepthMaterial.colorWrite = m.customDepthMaterial.depthWrite = true; const o = { m, d, n: 0 }; m.onBeforeShadow = () => { g.instanceCount = o.n; }; m.onAfterShadow = () => { g.instanceCount = 0; }; return o; })();
  // Yüzüş izi: parçalı şerit, genişliği kayıttaki izin gerçek kenarı kadar
  const izG = new THREE.InstancedBufferGeometry(); { const n = B.iz.yari.length, p = new THREE.PlaneGeometry(1, 1, n - 1, 1); p.translate(.5, .5, 0); for (let i = 0; i < n; i++) { p.attributes.position.setY(i, .5 + B.iz.yari[i]); p.attributes.position.setY(i + n, .5 - B.iz.yari[i]); } izG.index = p.index; izG.setAttribute('position', p.attributes.position); }
  const yuzeyAyar = { ...ONCARPIM, depthWrite: false, side: THREE.DoubleSide }, IZ = { d: ornek(izG, azami, 'iA', 'iE'), n: 0 }; IZ.m = mesh(izG, mat(IZ_VS(B), YUZEY_FS(B, true), yuzeyAyar, { uSu: { value: K.iz } }), -.905, 'yüzüş izi');
  // Olay suyu: 16x6 karo
  const olG = new THREE.InstancedBufferGeometry(), [KX, KZ] = B.hacim.karo; { const p = [], n = [], ix = []; for (let z = 0; z < KZ; z++) for (let x = 0; x < KX; x++) { const o = n.length; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { p.push((x + a) / KX, (z + b) / KZ, 0); n.push(z * KX + x); } ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } olG.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); olG.setAttribute('aN', new THREE.Float32BufferAttribute(n, 1)); olG.setIndex(ix); }
  const OL = { d: ornek(olG, OLAY, 'eA', 'eB'), n: 0, son: new Float64Array(OLAY) }; OL.m = mesh(olG, mat(OLAY_VS(B), YUZEY_FS(B, false), yuzeyAyar, { uSu: { value: K.hacim } }), -.90, 'olay suyu');
  // Damlalar: hareket başına tek ağ; doğum sırasına dizili olduğundan yalnız o an havada olanlar çizilir
  const damlaM = mat(DAM_VS, DAM_FS, { ...ONCARPIM, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const DM = B.hacim.k.map(ad => {
    const v = K.al('d_' + ad, Float32Array), M = v.length / 12, g = new THREE.InstancedBufferGeometry(), p = new Float32Array(M * 12), a = new Float32Array(M * 48), ix = new Uint16Array(M * 6), kose = [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]]; let om = 0;
    for (let i = 0; i < M; i++) { om = Math.max(om, v[i * 12 + 7]); for (let j = 0; j < 4; j++) { p.set(kose[j], (i * 4 + j) * 3); a.set(v.subarray(i * 12, i * 12 + 12), (i * 4 + j) * 12); } ix.set([0, 1, 2, 2, 1, 3].map(q => q + i * 4), i * 6); }
    const ib = new THREE.InterleavedBuffer(a, 12); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); ['aP', 'aV', 'aS'].forEach((q, i) => g.setAttribute(q, new THREE.InterleavedBufferAttribute(ib, 4, i * 4))); g.setIndex(new THREE.BufferAttribute(ix, 1));
    const dg = Float32Array.from({ length: M }, (_, i) => v[i * 12 + 3]); return { d: ornek(g, OLAY, 'eA', 'eB'), n: 0, son: new Float64Array(OLAY), M, dg, om, m: mesh(g, damlaM, 5.2, 'damla') };
  });
  const olayYaz = (o, x, z, h, olcek, t0, hiz, ayna, tur, son) => { let i = o.n; if (i >= OLAY) { i = 0; for (let j = 1; j < OLAY; j++) if (o.son[j] < o.son[i]) i = j; } else o.n++; const a = o.d.array, k = i * 8; a[k] = x; a[k + 1] = z; a[k + 2] = h; a[k + 3] = olcek; a[k + 4] = t0; a[k + 5] = hiz; a[k + 6] = ayna; a[k + 7] = tur; o.son[i] = son; o.kirli = true; };
  const olayEle = (o, T) => { for (let i = o.n - 1; i >= 0; i--) if (o.son[i] <= T) { o.n--; if (i !== o.n) { o.d.array.copyWithin(i * 8, o.n * 8, o.n * 8 + 8); o.son[i] = o.son[o.n]; } o.kirli = true; } if (o.kirli) { yukle(o.m, o.d, o.n); o.kirli = false; } };
  // Ekran kartı son hazırlığını ancak ilk çizimde yapar: yüklemeden sonraki iki karede her katman görüş dışında bir kez çizilir, ilk sıçramada takılma olmaz
  const UZAK = 1e6, isitma = i => { for (const g of [...GV, GL, IZ]) if (!g.n) { const en = g === IZ ? 8 : 16, a = g.d.array; a.fill(0, 0, en); a[0] = a[1] = UZAK; a[3] = 1; g.n = 1; } if (i === 2) { olayYaz(OL, UZAK, UZAK, 0, 1, T - 1, 1, 1, 0, T + .1); DM.forEach((o, n) => olayYaz(o, UZAK, UZAK, 0, 1, T - o.dg[o.M >> 1], 1, 1, n, T + .1)); } };
  const alt = (A, x) => { let a = 0, b = A.length; while (a < b) { const m = (a + b) >> 1; if (A[m] < x) a = m + 1; else b = m; } return a; };

  const hepsi = [], DOKU = [K.har, K.karo, K.iz, K.kopuk, K.desen, K.hacim]; let T = 0, atildi = false, isit = 0;
  // Kayıt şeridi: 0 yol, 1 yuvarlanma, 2-5 yüzgeçler, 6 en üst nokta, 7 iz ağırlığı, 8 ıslaklık
  const satir = (k, t) => k.ofs + kis(t / k.sure, 0, 1) * k.kac;
  const oku = (r, j) => { const i = Math.min(B.satir - 2, r | 0), f = r - i, a = i * SN + j; return SER[a] + (SER[a + SN] - SER[a]) * f; };
  for (const k of Object.values(B.klip)) if (k !== SUZ) { let i = k.kac; while (i && SER[(k.ofs + i) * SN + 6] < -.5) i--; k.donT = Math.min(k.sure, (i + 1) / k.kac * k.sure + .3); k.duz = oku(satir(k, k.donT), 0) * ORAN; }
  function basla(c, ad) { const k = B.klip[ad]; c.oncR = c.r; c.oncYuv = c.yuv; c.karis = 1; c.klip = k; c.ad = ad; c.kt = 0; c.olayI = 0; c.yol = 0; c.vurdu = !k.vur; }
  const ilerle = (c, yol) => { const u = yol - c.yol; c.yol = yol; c.x += Math.cos(c.h) * u; c.z -= Math.sin(c.h) * u; };
  function adim(c, dt) {
    const dl = dt * c.hiz; let k = c.klip; c.kt += dl;
    // Su üstündeki bölüm bitene kadar düz gider (kayıtlı su gövdenin altında kalır), sonra dönebilir
    const dh = Math.atan2(Math.sin(c.hedefH - c.h), Math.cos(c.hedefH - c.h)), doner = k === SUZ || c.kt > k.donT; c.don += ((doner ? kis(dh * .9, -.42, .42) * c.hiz : 0) - c.don) * Math.min(1, dt * (doner ? 1.8 : 6)); c.h += c.don * dt;
    if (k === SUZ) {
      if (c.kt >= k.sure) c.kt -= k.sure;
      const yol = SUZ.v * dl, e = kis((c.hedefY - c.dy) * .06, -.35, .35); c.egim += (e - c.egim) * Math.min(1, dl * 1.2); c.dy += c.egim * yol; c.x += Math.cos(c.h) * yol * c.olcek; c.z -= Math.sin(c.h) * yol * c.olcek;
      if (c.istek) { c.hedefY = 0; if ((c.istekT += dt) > 8) c.istek = null; /* hizalanamadı, vazgeçer */ else if (Math.abs(c.dy) < .6 && Math.abs(c.don) < .05 && Math.abs(dh) < .05) { const ad = c.istek; c.istek = null; c.dy = c.egim = 0; basla(c, ad); } }
    } else {
      while (c.olayI < k.olay.length && c.kt >= k.olay[c.olayI][1]) { // kayıtlı su ve damla o an, o yerde başlar; sonrası ekran kartının işi
        const [ad, ot, ox] = k.olay[c.olayI++], n = B.hacim.k.indexOf(ad), t0 = T - (c.kt - ot) / c.hiz, u = ox * c.olcek - c.yol, x = c.x + Math.cos(c.h) * u, z = c.z - Math.sin(c.h) * u, m = B.klip[ad];
        olayYaz(OL, x, z, c.h, c.olcek, t0, c.hiz, c.ayna, n, t0 + (m.su.tm + m.su.dilim / B.hacim.fps) / c.hiz); olayYaz(DM[n], x, z, c.h, c.olcek, t0, c.hiz, c.ayna, n, t0 + m.damlaSon / c.hiz);
      }
      if (c.kt >= k.sure) { const art = c.kt - k.sure; ilerle(c, (oku(k.ofs + k.kac, 0) + SUZ.v * art) * c.olcek); c.dy = c.hedefY = k.bitis === 'derin' ? k.yson - SUZ.y : 0; c.r = k.ofs + k.kac; c.yuv = 0; basla(c, 'suz'); c.kt = (k.faz * SUZ.sure + art) % SUZ.sure; c.karis = 0; c.hedefH ??= c.h; k = SUZ; c.derin = c.dy < -1; }
      else ilerle(c, oku(satir(k, c.kt), 0) * c.olcek);
      if (!c.vurdu && k.vur && c.kt >= k.vur) { c.vurdu = true; if (c.gorunur) sarsit?.(1.5 * c.olcek, .5); }
    }
    if (c.karis > 0) c.karis = Math.max(0, c.karis - dl / .55); c.izF = YAN && c.klip === SUZ ? c.kt / SUZ.sure % 1 : (c.izF + dl / SUZ.sure) % 1; // yana sallanan kuyrukta iz, kuyruğun o anki vuruşuna bağlı
    c.egri += (c.don / (SUZ.v * c.hiz) - c.egri) * Math.min(1, dt * 1.3); c.yat += (kis(-c.don * .9, -.35, .35) + c.yik - c.yat) * Math.min(1, dt * 1.5); c.r = satir(c.klip, c.kt);
  }
  return {
    hepsi, boy: BOY * ORAN, oran: ORAN, sirt: B.iz.sirt || 0 /* av sırasında sırtı bu kadar yükselir */, klip: B.klip, olaylar: () => OL.n, meshler: hepsiMesh,
    /** olcek: 1 = türün kendi boyu. Kayıt tek boydadır; küçük canlı aynı kaydı fizik oranıyla (hız ~ kök boy) oynatır. */
    ekle({ x = 0, z = 0, h = 0, olcek = 1, faz = Math.random() } = {}) { if (hepsi.length >= azami) return null; olcek *= ORAN; const c = { x, z, h, hedefH: h, olcek, hiz: 1 / Math.sqrt(olcek), ayna: YAN || Math.random() >= .5 ? 1 : -1, klip: SUZ, ad: 'suz', kt: faz * SUZ.sure, r: SUZ.ofs, oncR: 0, oncYuv: 0, yuv: 0, karis: 0, don: 0, egri: 0, yat: 0, dy: 0, egim: 0, hedefY: 0, yik: 0 /* dışarıdan istenen yan yatış: halat çekişi, yorulunca karnın dönmesi */, istek: null, istekT: 0, olayI: 0, yol: 0, vurdu: true, gorunur: false, izF: Math.random(), y: -8 }; hepsi.push(c); return c; },
    sil(c) { const i = hepsi.indexOf(c); if (i >= 0) hepsi.splice(i, 1); },
    /** nefes · yunus · yunus3 · sicra · dalis · suz (derinden yukarı döner). Önce hedefH yönüne döner, sonra başlar; su üstünde duz metre boyunca düz gider. */
    yap(c, ad) { if (ad === 'suz') { c.istek = null; c.hedefY = 0; } else if (B.klip[ad] && c.klip === SUZ) { c.istek = ad; c.istekT = 0; } },
    mesgul: c => c.klip !== SUZ || !!c.istek,
    /** Suya döndüyse hareketin kalanını beklemeden yüzüşe geçer (yakalanan canlı bordaya çekilirken). */
    yuzdur(c) { c.istek = null; if (c.klip === SUZ || c.kt <= c.klip.donT) return; basla(c, 'suz'); c.dy = c.egim = c.hedefY = 0; },
    guncelle(dt, t, C, ekranY = 1440) {
      uT.value = T = t; dt = Math.min(dt, .05); const pm = C.projectionMatrix.elements, vm = C.matrixWorldInverse.elements, px = BOY * pm[5] * .5 * ekranY; for (const g of GV) g.n = 0; GL.n = IZ.n = 0;
      for (let i = 0; i < hepsi.length; i++) {
        const c = hepsi[i]; adim(c, dt); const r = c.r, ust = (oku(r, 6) + c.dy) * c.olcek; c.y = ust;
        // Ekran dışı ve derindeki canlı çizilmez
        const oy = BOY * .5 * c.olcek, ox = c.x - Math.cos(c.h) * oy, oz = c.z + Math.sin(c.h) * oy, vx = vm[0] * ox + vm[8] * oz + vm[12], vy = vm[1] * ox + vm[9] * oz + vm[13], pay = 32 * c.olcek;
        c.gorunur = ust > -24 && Math.abs(vx * pm[0] + pm[12]) < 1 + pay * pm[0] && Math.abs(vy * pm[5] + pm[13]) < 1 + pay * pm[5]; if (!c.gorunur) continue;
        const boyPx = px * c.olcek, g = GV[boyPx > 520 ? 0 : boyPx > 110 ? 1 : 2], w = c.karis * c.karis * (3 - 2 * c.karis); let yv = oku(r, 1); if (w > 0) { let f = c.oncYuv - yv; f -= Math.round(f / 6.283185) * 6.283185; yv += f * w; } c.yuv = yv;
        for (let q = 0; q < 2; q++) { const h = q ? GL : g; if (q && ust < .6) break; const a = h.d.array, o = h.n++ * 16; a[o] = c.x; a[o + 1] = c.z; a[o + 2] = c.h; a[o + 3] = c.olcek; a[o + 4] = r; a[o + 5] = c.oncR; a[o + 6] = w; a[o + 7] = c.egri; a[o + 8] = c.dy; a[o + 9] = c.egim; a[o + 10] = (yv + c.yat) * c.ayna * (c.klip === SUZ ? c.ayna : 1); a[o + 11] = oku(r, 8); a[o + 12] = oku(r, 2); a[o + 13] = oku(r, 3) + kis(c.don * 2.2, -1, 1); a[o + 14] = oku(r, 4); a[o + 15] = oku(r, 5); }
        const sirt = B.iz.sirt ? c.dy / B.iz.sirt : 0, ustte = sirt > .4 ? 1 : 0, iw = oku(r, 7) * (sirt > 0 ? kis(Math.abs(sirt - .4) * 2.5, 0, 1) : 1 - kis(-c.dy / 2, 0, 1)); if (iw > .02) { const a = IZ.d.array, o = IZ.n++ * 8; a[o] = c.x; a[o + 1] = c.z; a[o + 2] = c.h; a[o + 3] = c.olcek; a[o + 4] = c.egri; a[o + 5] = iw; a[o + 6] = c.ayna; a[o + 7] = ustte ? 1 + Math.min(.9999, c.izF) : c.izF; }
      }
      if (isit > 0) isitma(isit--); for (const g of GV) yukle(g.m, g.d, g.n); yukle(GL.m, GL.d, GL.n); GL.m.geometry.instanceCount = 0; yukle(IZ.m, IZ.d, IZ.n); olayEle(OL, T);
      for (const o of DM) { olayEle(o, T); if (!o.n) continue; let a = 1e9, b = -1e9; const v = o.d.array; for (let i = 0; i < o.n; i++) { const y = (T - v[i * 8 + 4]) * v[i * 8 + 5]; if (y < a) a = y; if (y > b) b = y; } const i0 = alt(o.dg, a - o.om), i1 = alt(o.dg, b); o.m.geometry.setDrawRange(i0 * 6, Math.max(0, i1 - i0) * 6); o.m.visible = i1 > i0; }
    },
    /** Haritaya girerken bir kez: dokular kare kare yüklenir, gölgelendiriciler (gölge dahil) arka planda derlenir; ilk sıçramada takılma olmaz. */
    async hazirla(R, C) {
      const kare = () => new Promise(r => requestAnimationFrame(r)); for (const d of DOKU) { if (atildi) return; R.initTexture(d); await kare(); } if (atildi) return;
      const g = new THREE.Mesh(GL.m.geometry, GL.m.customDepthMaterial), u = new THREE.WebGLRenderTarget(4, 4), e = R.getRenderTarget(); kap.add(g); R.setRenderTarget(u); const p = [R.compileAsync(g, C, S)]; R.setRenderTarget(e); kap.remove(g); p.push(R.compileAsync(kap, C, S));
      await Promise.all(p).catch(() => {}); u.dispose(); isit = 2;
    },
    dispose() { atildi = true; S.remove(kap); for (const q of hepsiMesh) { q.geometry.dispose(); q.material.dispose(); } GL.m.customDepthMaterial.dispose(); for (const d of DOKU) d.dispose(); hepsi.length = 0; }
  };
}
