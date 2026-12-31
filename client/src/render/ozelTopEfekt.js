// Dört efsanevi topun sinematik efektleri (Kıyamet, Ruh Yankısı, Kızıl Har, Şarapnel).
// İki çizim: 1) hacim: ateş ve duman 3B gürültünün içinden ışın yürütülerek çizilir, güneşten gölge alır.
//            2) parça: kıvılcım çizgisi, duman, ışık, su halkası ve kıymık; hareketi ekran kartı hesaplar, işlemci yalnız doğuşu yazar.
import * as THREE from 'three';
import { GUNES, KAMERA_YON, KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';

const R = Math.random, TAU = Math.PI * 2;
const HACIM = 256, PARCA = 36000, GULLE = 256; // 16 kaptan birden ateş edince de hiçbir patlama yarıda silinmez
export const OZEL_TIP = { kiyamet: 0, abis: 1, gazap: 2, sarapnel: 3 };

// Ateşin sıcaktan soğuğa üç rengi ve dumanın koyu/aydınlık rengi (0..1, 1 üstü ışır)
const RENK = [
  { a: [1.55, 1.32, .92], b: [1.45, .52, .08], c: [.62, .07, .01], d: [.022, .018, .017], e: [.31, .27, .245] },
  { a: [1.0, 1.5, 1.55], b: [.10, .72, .92], c: [.01, .18, .32], d: [.006, .055, .080], e: [.13, .43, .50] },
  { a: [1.75, .74, .34], b: [.86, .105, .028], c: [.20, .008, .010], d: [.014, .007, .008], e: [.15, .095, .095] },
  { a: [1.55, 1.45, 1.18], b: [1.35, .82, .26], c: [.50, .20, .04], d: [.026, .025, .025], e: [.33, .32, .305] }
];

// ---- Tekrarlanan 3B gürültü: R kabaran bulut (karnabahar), G ince ayrıntı ----
let _g3 = null;
function gurultu3() {
  if (_g3) return _g3;
  const N = 48, veri = new Uint8Array(N * N * N * 2);
  let s = 991; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const hucre = K => {
    const p = new Float32Array(K * K * K * 3).map(r);
    return (x, y, z) => {
      const X = x * K, Y = y * K, Z = z * K, ix = Math.floor(X), iy = Math.floor(Y), iz = Math.floor(Z);
      let en = 9;
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) {
        const i = (((ix + a + K) % K) * K + (iy + b + K) % K) * K * 3 + ((iz + c + K) % K) * 3;
        const u = ix + a + p[i] - X, v = iy + b + p[i + 1] - Y, w = iz + c + p[i + 2] - Z, d = u * u + v * v + w * w;
        if (d < en) en = d;
      }
      return 1 - Math.min(1, Math.sqrt(en));
    };
  };
  const h4 = hucre(4), h8 = hucre(8), h16 = hucre(16);
  for (let z = 0, i = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, i += 2) {
    const u = x / N, v = y / N, w = z / N, b = h8(u, v, w), c = h16(u, v, w);
    veri[i] = 255 * (h4(u, v, w) * .58 + b * .28 + c * .14);
    veri[i + 1] = 255 * (b * .45 + c * .55);
  }
  _g3 = new THREE.Data3DTexture(veri, N, N, N);
  _g3.format = THREE.RGFormat; _g3.unpackAlignment = 1;
  _g3.minFilter = _g3.magFilter = THREE.LinearFilter;
  _g3.wrapS = _g3.wrapT = _g3.wrapR = THREE.RepeatWrapping;
  _g3.needsUpdate = true;
  return _g3;
}

const duz = a => RENK.map(r => new THREE.Vector3(...r[a]));
const KARISIM = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation, toneMapped: false };

const HACIM_VS = `
in vec4 aP,aV,aE,aB;uniform float uT;uniform vec3 uYon,uGunes;
out vec3 vL;flat out vec3 vRd,vSun;flat out vec4 vI;flat out float vO;flat out int vN;uniform int uAdim;
void main(){
  float yas=uT-aP.w,t=yas/aV.w;
  if(yas<0.||t>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec3 m=aP.xyz+aV.xyz*(1.-exp(-yas*2.2))/2.2;
  float c=cos(aE.x),s=sin(aE.x);
  mat3 D=mat3(c,0.,s,0.,1.,0.,-s,0.,c),T=transpose(D);
  vec3 b=aB.xyz;
  vL=position;
  vRd=(T*-uYon)/b;vSun=normalize(T*uGunes);
  vI=vec4(t,aE.y,aE.z,aE.w);vO=aB.w;
  vN=min(uAdim,int(12.+max(b.x,b.y)*.9)); // küçük patlama ekranda az yer tutar, az adım yeter
  vec4 o=projectionMatrix*viewMatrix*vec4(m+D*(position*b),1.);
  // Derinlik merkezden okunur: alev yelkenin önünde mi arkasında mı, bütün olarak doğru durur
  vec4 k=projectionMatrix*viewMatrix*vec4(m,1.);o.z=k.z/k.w*o.w;
  gl_Position=o;
}`;
const HACIM_FS = `
precision highp float;precision highp sampler3D;
in vec3 vL;flat in vec3 vRd,vSun;flat in vec4 vI;flat in float vO;flat in int vN;
uniform sampler3D uN;uniform vec3 cA[4],cB[4],cC[4],cD[4],cE[4];out vec4 oR;
float gN,gM;vec3 gQ;
// Yoğunluk: + içeride, - dışarıda
float sekil(vec3 p){
  float t=vI.x,sd=vI.w;int k=int(vI.y+.5);vec3 q;float d;
  if(k==1){ // namlu alevi: x=-1 namlu ağzı, x=1 uç
    float x=p.x*.5+.5,uc=1.-exp(-11.*t),w=.10+.80*pow(max(x,0.),.62)*(.55+.45*uc);
    gQ=q=vec3(p.x*.62-uc*.75-t*.12,p.yz*.52)+sd;
    gN=texture(uN,q).r;gM=texture(uN,q*2.3+.37).g;
    d=(1.-length(p.yz)/w)*.42+(gN-.60)*.95+(gM-.5)*.22;
    d-=smoothstep(uc-.30,uc+.06,x)*1.1+smoothstep(.10,.75,t)*(1.-x)*.55+t*t*.75;
    return d;
  }
  if(k==2){ // suya yayılan sis
    float r=length(p*vec3(1.,1.25,1.)),B=.30+.62*(1.-exp(-3.4*t));
    if((B-r)*.75+.452-t*t*.55<=0.)return -1.;
    gQ=q=p/B*vec3(.36,.22,.36)+sd+vec3(t*.10,-t*.16,t*.05);
    gN=texture(uN,q).r;gM=texture(uN,q*2.1+.2).g;
    float ic=smoothstep(.0,.55,r/B+.15*(1.-t));
    return (B-r)*.75+(gN-.62)*.95+(gM-.5)*.18-t*t*.55-(1.-ic)*t*.35;
  }
  float r=length(p),B=.34+.50*(1.-exp(-8.*t))+t*.10;
  q=p/B*.33+sd-vec3(0.,t*.16,0.);
  float so=smoothstep(.42,1.08,t)*.95;if((B-r)*.95+.576-so<=0.)return -1.; // gürültü ne olursa olsun boş: okuma yapılmaz
  q+=(texture(uN,q*.55+.13).rgr-.5)*.16;
  gN=texture(uN,q).r;gM=texture(uN,q*2.6+.31).g;gQ=q;
  d=(B-r)*.95+(gN-.62)*1.12+(gM-.5)*.30;
  return d-so;
}
void main(){
  float a2=dot(vRd,vRd),b2=dot(vL,vRd),c2=dot(vL,vL)-1.;
  // Kutu yerine küre: ışın kürenin girişinden çıkışına
  float ds=b2*b2-a2*c2;if(ds<=0.)discard;ds=sqrt(ds);
  float s0=(-b2-ds)/a2,s1=(-b2+ds)/a2;
  int K=int(vI.z+.5),k=int(vI.y+.5);float t=vI.x;
  float N=float(vN),h=(s1-s0)/N;
  float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec3 p=vL+vRd*(s0+h*j),dp=vRd*h;float ad=length(dp);
  vec3 C=vec3(0.);float T=1.;
  float isi=k==2?.62*exp(-t*3.6):k==1?1.35*exp(-t*3.4):K==1?1.30*exp(-t*2.5)+1.0*exp(-t*15.):K==3?1.22*exp(-t*5.2):(K==2?1.16:1.38)*exp(-t*3.7)+1.15*exp(-t*13.);
  float yog=(k==2?4.2:K==1?6.5:12.)*(1.-.62*t);
  for(int i=0;i<vN;i++,p+=dp){
    float d=sekil(p);
    if(d>0.){
      float n=gN,m=gM,f=texture(uN,gQ*6.1+.7).g;d+=(f-.5)*.16;float o=clamp(d*2.7,0.,1.);
      float al=1.-exp(-o*yog*ad);
      float g=sekil(p+vSun*.20);
      float isk=exp(-max(g,0.)*4.6)*(.55+.45*smoothstep(-.35,.25,d-g+.1));
      // Isı: içeride ve kabarıkların arasındaki yarıklarda yüksek
      float H=isi*(.86+min(d,.6)*.95)-(n-.52)*2.1-(m-.5)*.85-(f-.5)*.55-t*.25;
      vec3 du=mix(cD[K],cE[K],isk*.92+.06);
      // Kor → alev → altın → beyaz: basamaklar üst üste binmez, renk solmaz
      vec3 at=mix(mix(cC[K]*smoothstep(.20,.50,H),cB[K]*1.15,smoothstep(.34,.86,H)),cA[K]*vec3(1.05,K==1?1.:.84,K==1?1.05:.34),smoothstep(.80,1.55,H));
      at+=vec3(1.1,1.05,.95)*smoothstep(1.75,2.6,H);
      float ya=smoothstep(.22,.55,H);
      vec3 c=mix(du,du*.2,ya)+at;
      C+=T*al*c;T*=1.-al;
      if(T<.02)break;
    }
  }
  float A=(1.-T);if(A<.004)discard;
  C=1.-exp(-C*1.25);
  float so=vO*(1.-smoothstep(.84,1.,t));
  oR=vec4(C*so,A*so);
}`;

// tür: 0 kıvılcım çizgisi · 1 duman · 2 ışık · 3 yıldız parlaması · 4 su halkası · 5 suya düşen ışık · 6 kıymık · 7 su damlası · 8 vurulan geminin altındaki işaret
const PARCA_VS = `
in vec4 aP,aV,aS,aR,aC,aD;uniform float uT;uniform vec3 uSag,uYuk,uYon;
out vec2 vU;out vec4 vC;out vec3 vK;
void main(){
  float yas=uT-aP.w,t=yas/aV.w;
  if(yas<0.||t>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
  int k=int(aR.w+.5);
  float dr=aS.z,e=dr>.001?(1.-exp(-dr*yas))/dr:yas;
  vec3 m=aP.xyz+aV.xyz*e;m.y-=.5*aS.w*yas*yas;
  vec3 v=aV.xyz*exp(-dr*yas);v.y-=aS.w*yas;
  float b=mix(aS.x,aS.y,k==8?1.-pow(1.-min(t*5.,1.),3.):k==1||k==4?1.-pow(1.-t,2.4):t);
  vec2 q=position.xy;vec3 w;
  if(k==4||k==5||k==8){float c=cos(aR.x),s=sin(aR.x);vec2 z=q*vec2(1.,aD.w>0.&&k!=4?aD.w:1.);z=vec2(z.x*c-z.y*s,z.x*s+z.y*c)*b;w=vec3(m.x+z.x,m.y,m.z+z.y);}
  else if(k==0||k==7){
    vec2 y=vec2(dot(v,uSag),dot(v,uYuk));float L=length(y);y=L>.01?y/L:vec2(0.,1.);
    float boy=b+min(L*aR.x,11.);vec2 z=y*q.y*boy+vec2(-y.y,y.x)*q.x*b;
    w=m-(uSag*y.x+uYuk*y.y)*boy*.5+uSag*z.x+uYuk*z.y;
  }else{float r=aR.x+aR.y*yas,c=cos(r),s=sin(r);vec2 z=k==6?q*vec2(.24,1.):q;z=vec2(z.x*c-z.y*s,z.x*s+z.y*c)*b;w=m+uSag*z.x+uYuk*z.y;}
  if((k==0||k==6||k==7)&&m.y<.1&&aS.w>0.){gl_Position=vec4(2.,2.,2.,1.);return;}
  vU=q*2.;vC=vec4(mix(aC.rgb,aD.rgb,smoothstep(0.,1.,t)),aC.w);vK=vec3(aR.w+(k==4&&aD.w>0.?5.:0.),t,aR.z);
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}`;
const PARCA_FS = `
precision highp float;precision highp sampler3D;
in vec2 vU;in vec4 vC;in vec3 vK;uniform sampler3D uN;uniform float uT;uniform vec2 uG2;out vec4 oR;
void main(){
  int k=int(vK.x+.5);float t=vK.y,sd=vK.z,r=length(vU);
  if(k==0){ // sıcak uç, sönen kuyruk
    float y=vU.y*.5+.5,en=mix(.18,1.,y*y),x=abs(vU.x)/en;
    float a=smoothstep(1.,0.,x)*smoothstep(0.,.75,y)*smoothstep(1.,.93,y);
    float s=1.-smoothstep(.45,1.,t);
    vec3 c=vC.rgb*a*s*vC.a;c+=vec3(1.,.95,.85)*pow(a,3.)*(1.-t)*(1.-t)*.8*vC.a;
    oR=vec4(c,a*s*.25);return;
  }
  if(k==1){ // kenarı aşınan, güneş alan duman
    if(r>1.)discard;
    vec3 q=vec3(vU*.17+sd,sd*3.+t*.12);float n=texture(uN,q).r,m=texture(uN,q*2.2).g;
    float d=(1.-r)*.95+(n-.6)*1.15+(m-.5)*.25-t*t*.7;if(d<=0.)discard;
    float g=texture(uN,q+vec3(uG2*.045,0.)).r,l=clamp(.5+dot(vU,uG2)*.38+(n-g)*3.2,.10,1.15);
    float a=clamp(d*2.6,0.,1.)*vC.a*smoothstep(0.,.05,t)*(1.-smoothstep(.55,1.,t));
    oR=vec4(vC.rgb*l*a,a);return;
  }
  if(k==2){if(r>1.)discard;float a=pow(1.-r,2.6)*(1.-t)*(1.-t);oR=vec4(vC.rgb*a*vC.a,0.);return;}
  if(k==3){ // düzensiz ışınlı parlama
    if(r>1.)discard;float a=atan(vU.y,vU.x)/6.2832;
    float n=texture(uN,vec3(a*3.,sd,sd*2.)).r*.6+texture(uN,vec3(a*7.,sd*2.,.3)).g*.5;
    float ucu=.18+pow(clamp(n-.18,0.,1.),2.6)*2.1,f=(1.-t);
    float i=smoothstep(ucu,0.,r)*1.3+pow(1.-r,5.)*1.5;
    oR=vec4(mix(vC.rgb,vec3(1.3,1.25,1.15),smoothstep(.35,0.,r))*i*f*f*vC.a,0.);return;
  }
  if(k==4){ // kırık köpüklü dalga cephesi
    if(r>1.)discard;float a=atan(vU.y,vU.x)/6.2832;
    float n=texture(uN,vec3(vU*.55+sd,t*.35)).r,m=texture(uN,vec3(vU*1.7+sd,t*.5)).g;
    float en=.05+.10*t,y=.80+(n-.6)*.24;
    float c=smoothstep(en,0.,abs(r-y))*smoothstep(.52,.80,m+n*.35-.16*t);
    float ic=smoothstep(y,y-.45,r)*smoothstep(.10,y,r)*smoothstep(.60,.80,m)*.35;
    float al=(c+ic)*vC.a*(1.-t)*smoothstep(0.,.06,t);
    oR=vec4(vC.rgb*al,al*.85);return;
  }
  if(k==5){ // suyun kırışığında titreyen yansıma
    if(r>1.)discard;float n=texture(uN,vec3(vU*vec2(.5,1.7)+sd,uT*.45)).g;
    float a=pow(1.-r,2.2)*(.45+.75*smoothstep(.40,.72,n))*(1.-t)*(1.-t);
    oR=vec4(vC.rgb*a*vC.a,0.);return;
  }
  if(k==8){ // gövdeyi saran kor halka: çakar, titrer, söner
    if(r>1.)discard;float a=atan(vU.y,vU.x)/6.2832;
    float n=texture(uN,vec3(vU*.42+sd,uT*.5)).r,m=texture(uN,vec3(vU*1.3+sd,uT*.8)).g;
    float y=r-.74+(n-.6)*.34,h=(smoothstep(.055,.0,abs(y))+smoothstep(.24,.0,abs(y))*.34)*smoothstep(.36,.62,m+n*.12);
    float ic=smoothstep(.90,.25,r)*(.34+.5*smoothstep(.42,.7,m));
    float f=exp(-t*22.)*1.8+(1.-smoothstep(.45,1.,t))*(.78+.22*sin(t*44.));
    float i=(h*(.75+.5*m)+ic*.7)*f*vC.a;
    oR=vec4(vC.rgb*i+vec3(1.,.9,.7)*h*exp(-t*14.)*vC.a,min(.55,ic*f*.45));return;
  }
  if(k==9){ // dağılan köpük lekesi
    float n=texture(uN,vec3(vU*.42+sd,t*.3)).r,m=texture(uN,vec3(vU*.5+sd,t*.4)).g;
    float al=smoothstep(.0,.7,(1.-r)+(n-.62)*1.3-t*.25)*smoothstep(.40,.68,m+(1.-t)*.16)*(1.-t)*vC.a;
    oR=vec4(vC.rgb*al,al*.9);return;
  }
  if(k==6){float x=abs(vU.x),y=abs(vU.y);if(x+y*.35>1.)discard;float a=1.-smoothstep(.75,1.,t);oR=vec4(vC.rgb*(.7+.5*vU.x)*a*vC.a,a*vC.a);return;}
  float a=smoothstep(1.,.2,abs(vU.x))*smoothstep(-1.,-.2,vU.y)*smoothstep(1.,.7,vU.y)*vC.a*(1.-smoothstep(.6,1.,t));
  oR=vec4(vC.rgb*a,a);
}`;

// ---- Uçan gülle: yolu ekran kartında hesaplanır, işlemci yalnız atılışı yazar ----
// aB.w ısı: 0..1 alevli gülle türleri (Kor, Ruh, Kızıl; ileride ayrı mühimmat) · -1 topların attığı sade gülle
// aP çıkış+doğuş anı · aV varış+uçuş süresi · aE yay yüksekliği, tip, tohum, yarıçap · aB hayalet, kuyruk (sn), duman (sn), ısı
const YOL = `
in vec4 aP,aV,aE,aB;uniform float uT;uniform vec3 uSag,uYuk,uYon;
vec3 yol(float k){return mix(aP.xyz,aV.xyz,k)+vec3(0.,4.*aE.x*k*(1.-k),0.);}
vec2 teget(float k){vec3 v=aV.xyz-aP.xyz+vec3(0.,4.*aE.x*(1.-2.*k),0.);return normalize(vec2(dot(v,uSag),dot(v,uYuk))+1e-4);}`;
const KUYRUK_VS = YOL + `
out vec3 vQ;out vec4 vI;flat out vec4 vB;out vec2 vD;
void main(){
  float t=uT-aP.w,ft=aV.w,a0=max(0.,t-ft),a1=min(t,aB.z);
  if(t<=0.||a0>=a1){gl_Position=vec4(2.,2.,2.,1.);return;}
  float u=position.y+.5,yas=mix(a0,a1,u*u),k=clamp((t-yas)/ft,0.,1.),R=aE.w;
  vec2 d=teget(k);
  float w=R*(aB.w<0.?.72+1.1*(1.-exp(-1.7*yas)):1.25+2.0*(1.-exp(-1.5*yas))),x=position.x*2.;
  vec3 m=yol(k)+uYon*3.+vec3(.9,1.1,0.)*yas;
  m+=(uSag*-d.y+uYuk*d.x)*x*w-(uSag*d.x+uYuk*d.y)*(yas<.001?-R*.2:0.);
  vQ=vec3(x*w,k*length(aV.xyz-aP.xyz),yas);vI=vec4(aE.yz,R,w);vB=aB;vD=d;
  gl_Position=projectionMatrix*viewMatrix*vec4(m,1.);
}`;
const KUYRUK_FS = `
precision highp float;precision highp sampler3D;
in vec3 vQ;in vec4 vI;flat in vec4 vB;in vec2 vD;uniform sampler3D uN;uniform float uT;uniform vec2 uG2;
uniform vec3 cA[4],cB[4],cC[4],cD[4],cE[4];out vec4 oR;
void main(){
  int K=int(vI.x+.5);float sd=vI.y,yas=vQ.z,R=vI.z,x=vQ.x,y=vQ.y;
  bool sade=vB.w<0.;float w=vI.w,X=abs(x)/w,o=yas/vB.z;
  // Duman: dünyada durur, zamanla açılır ve kenarından yenir
  vec3 q=vec3(y*.058,x*.085,sd+yas*.16);q.xy+=(texture(uN,q*.6+.2).rg-.5)*.10;
  float n=texture(uN,q).r,m=texture(uN,q*2.5+.3).g;
  float ds=(1.-X)*1.05+(n-.60)*1.25+(m-.5)*.34-o*1.05;
  vec2 g2=vec2(dot(uG2,vec2(-vD.y,vD.x)),dot(uG2,vD));
  float n2=texture(uN,q+vec3(g2.y*.05,g2.x*.05,0.)).r;
  float isk=clamp(.42+x/w*g2.x*.38+(n-n2)*3.4,.06,1.1);
  float ad=smoothstep(0.,.55,ds)*(1.-o)*smoothstep(.0,.10,yas)*mix(.62,.26,vB.x);
  if(sade)ad*=(vB.x>.5?1.5:.72)*smoothstep(5.,12.,y);
  vec3 C=(sade?(vB.x>.5?mix(vec3(.10,.30,.36),vec3(.42,.80,.86),isk):mix(vec3(.12,.12,.125),vec3(.50,.50,.49),isk)):mix(cD[K],cE[K],isk))*ad;float A=ad;
  // Alev: başta gülle kadar geniş, arkada dil dil kopar
  float f=yas/vB.y;
  if(!sade&&f<1.25){
    float wf=R*mix(1.18,.34,pow(min(f,1.),.8)),Xf=abs(x+(texture(uN,vec3(y*.10,sd,uT*1.4)).g-.5)*R*1.5*f)/wf;
    vec3 r=vec3(x/R*.19,yas*3.1-uT*2.2,sd*2.);
    float a=texture(uN,r).r,b=texture(uN,r*vec3(2.3,1.7,1.)+.4).g;
    float H=(1.-Xf)*.95+(a-.55)*(.7+f*1.7)+(b-.5)*(.35+f*.6)-f*.95+.42*vB.w;
    vec3 at=cC[K]*smoothstep(.05,.35,H)+cB[K]*smoothstep(.25,.75,H)+cA[K]*smoothstep(.75,1.35,H);
    at=1.-exp(-at*1.35);
    float ko=smoothstep(.05,.45,H);
    C=C*(1.-ko*.8)+at;A=max(A*(1.-ko),ko*.55);
  }
  if(!sade&&vB.x>.5){ // hayalet: arkasında birbirine dolanan iki soluk tel
    float ge=R*(.25+min(yas*2.4,.8)),fa=y*.42+sd*6.,so=exp(-yas*4.6);
    for(int i=0;i<2;i++){
      float c=sin(fa+float(i)*3.14159+(n-.5)*2.)*ge,ince=.20+yas*1.1;
      float l=exp(-pow((x-c)/ince,2.))*so*smoothstep(.02,.10,yas);
      C+=mix(cB[K],cA[K],l*.35)*l*.42;
    }
  }
  if(A<.003&&dot(C,C)<1e-5)discard;
  oR=vec4(C,A);
}`;
const GULLE_VS = YOL + `
out vec2 vU;flat out vec4 vI;flat out vec4 vB;flat out vec3 vD;
void main(){
  float t=uT-aP.w,k=t/aV.w;
  if(t<0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec3 m=yol(k)+uYon*7.;float b=aE.w*3.4;vU=position.xy*2.*3.4;
  vI=vec4(aE.yz,aE.w,t);vB=aB;vD=vec3(teget(k),k*length(aV.xyz-aP.xyz));
  gl_Position=projectionMatrix*viewMatrix*vec4(m+(uSag*position.x+uYuk*position.y)*2.*b,1.);
}`;
const GULLE_FS = `
precision highp float;precision highp sampler3D;
in vec2 vU;flat in vec4 vI;flat in vec4 vB;flat in vec3 vD;uniform sampler3D uN;uniform vec3 uG3;
uniform vec3 cA[4],cB[4],cC[4],cD[4],cE[4];out vec4 oR;
void main(){
  int K=int(vI.x+.5);float r=length(vU),t=vI.w,sd=vI.y;vec2 d=vD.xy;
  float on=dot(vU,d);
  // Hava ışıması: önde sıkışır, yanlara taşmaz
  float h=exp(-max(r-.95,0.)*2.1)*(.62+.38*smoothstep(-1.2,1.2,on))*(1.-smoothstep(2.2,3.4,r));
  bool sade=vB.w<0.;vec3 C=(cB[K]*.55+cA[K]*.10)*h*h*(sade?(vB.x>.5?.22:0.):.55+.45*vB.w);float A=0.;
  if(r<1.){
    float z=sqrt(1.-r*r);vec3 N=vec3(vU,z),ek=vec3(-d.y,d.x,0.);
    float a=t*-10.,c=cos(a),s=sin(a);vec3 q=N*c+cross(ek,N)*s+ek*dot(ek,N)*(1.-c);
    float n=texture(uN,q*.21+sd).r,m=texture(uN,q*.55+sd*1.7).g;
    float ke=smoothstep(1.,.93,r);vec3 y;
    if(vB.x>.5){ // ruh: saydam cam gibi, kenarı parlak, içi dönen ışık
      float fr=pow(1.-z,1.7);
      y=cB[K]*(.20+fr*.95)+cA[K]*(pow(z,5.)*.55+smoothstep(.56,.80,n+m*.18)*.55);A=.42*ke;y*=sade?.55:.95;
    }else{ // kızgın demir: güneş alan koyu yüzey, çatlaklarda ve ön yüzde kor
      float isk=max(dot(N,uG3),0.),pr=pow(max(dot(N,normalize(uG3+vec3(0.,0.,1.))),0.),26.);
      y=vec3(.055,.050,.048)*(.35+1.5*isk)*(.7+.6*m)+vec3(.55,.52,.48)*pr*.45;
      float ca=smoothstep(.055,.0,abs(n-.55+(m-.5)*.22))*(.6+.6*m),onu=smoothstep(-.35,1.,dot(N.xy,d));
      float H=ca*(.62+.45*vB.w)+onu*onu*(.55+.62*vB.w)*(.70+m*.5)+pow(1.-z,2.)*.34;
      if(!sade)y+=cC[K]*smoothstep(.12,.45,H)+cB[K]*smoothstep(.35,.95,H)*.95+cA[K]*smoothstep(.95,1.6,H);
      A=ke;
    }
    y=1.-exp(-y*1.3);C=C*(1.-ke)+y*ke;
  }
  if(sade){float g=smoothstep(4.,7.5,vD.z);C*=g;A*=g;}
  if(A<.003&&dot(C,C)<1e-5)discard;
  oR=vec4(C,A);
}`;

// Oyunun kendi borda ateşinin (efektler.js → namlu) top rengi. Ruh Yankısı'nın olağan salvosu renksizdir, mavi yalnız yankınındır
export const NAMLU_RENKLERI = {
  kiyamet: { parla: 0xffac48, cekirdek: 0xffdca0, ates: 0xffd870, ates2: 0xff3c00, dil: 0xffa632, dil2: 0xc02000, duman: 0x4a3626, duman2: 0x14100d, kiv: 0xffe08a, kiv2: 0xff5a10 },
  yanki: { parla: 0x3cb4f4, cekirdek: 0x9ce4ff, ates: 0x88b0ff, ates2: 0x1048d0, dil: 0x5c90ff, dil2: 0x1030b0, duman: 0x2c5a68, duman2: 0x0c2630, kiv: 0xc8f8ff, kiv2: 0x2cb4f0 },
  gazap: { parla: 0xff4028, cekirdek: 0xffa080, ates: 0xff7050, ates2: 0xd00808, dil: 0xff3c28, dil2: 0x900006, duman: 0x40201c, duman2: 0x140808, kiv: 0xffa088, kiv2: 0xf01810 },
  sarapnel: { parla: 0xfffbe6, cekirdek: 0xffffff, ates: 0xfffbe0, ates2: 0xe0902c, dil: 0xffe6a4, dil2: 0xa86018, duman: 0x5c564e, duman2: 0x201e1c, kiv: 0xfffce0, kiv2: 0xffc24a }
};

export function ozelTopEfektKur(S, { isik = null, sarsit = null, adim = 38 } = {}) {
  const N3 = gurultu3(), uT = { value: 0 }, uTg = { value: 0 }; // uTg: gülle saati (ağır çekimde de gerçek uçuş süresiyle gider)
  let benim = true, kara = false; // benim: sarsıntı yalnız atan ve vurulan kaptana; kara: kulede su efekti yok
  function havuz(geo, adet, adlar, vs, fs, un, sira, yuz) {
    const g = new THREE.InstancedBufferGeometry(); g.index = geo.index; g.setAttribute('position', geo.attributes.position);
    const a = adlar.map(ad => { const b = new THREE.InstancedBufferAttribute(new Float32Array(adet * 4), 4); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(ad, b); return b; });
    g.instanceCount = adet;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...KARISIM, side: yuz, glslVersion: THREE.GLSL3, vertexShader: vs, fragmentShader: fs, uniforms: { uT, uN: { value: N3 }, ...un } }));
    m.frustumCulled = false; m.renderOrder = sira; m.visible = false; S.add(m);
    a[0].array.fill(-999); // hepsi sönmüş başlar
    a[1].array.fill(.01);
    return { m, a, adet, i: 0, bit: 0 };
  }
  const H = havuz(new THREE.BoxGeometry(2, 2, 2), HACIM, ['aP', 'aV', 'aE', 'aB'], HACIM_VS, HACIM_FS, {
    uYon: { value: KAMERA_YON }, uGunes: { value: GUNES }, uAdim: { value: adim },
    cA: { value: duz('a') }, cB: { value: duz('b') }, cC: { value: duz('c') }, cD: { value: duz('d') }, cE: { value: duz('e') }
  }, 7, THREE.FrontSide);
  const g2 = new THREE.Vector2(GUNES.dot(KAMERA_SAG), GUNES.dot(KAMERA_YUKARI)).normalize();
  const P = havuz(new THREE.PlaneGeometry(1, 1), PARCA, ['aP', 'aV', 'aS', 'aR', 'aC', 'aD'], PARCA_VS, PARCA_FS, {
    uSag: { value: KAMERA_SAG }, uYuk: { value: KAMERA_YUKARI }, uYon: { value: KAMERA_YON }, uG2: { value: g2 }
  }, 8, THREE.DoubleSide);
  // Gülle ve kuyruğu aynı kayıtları paylaşır
  const renkU = { cA: { value: duz('a') }, cB: { value: duz('b') }, cC: { value: duz('c') }, cD: { value: duz('d') }, cE: { value: duz('e') } };
  const kamU = { uSag: { value: KAMERA_SAG }, uYuk: { value: KAMERA_YUKARI }, uYon: { value: KAMERA_YON }, uG2: { value: g2 }, uG3: { value: new THREE.Vector3(GUNES.dot(KAMERA_SAG), GUNES.dot(KAMERA_YUKARI), GUNES.dot(KAMERA_YON)) } };
  const G = havuz(new THREE.PlaneGeometry(1, 1, 1, 30), GULLE, ['aP', 'aV', 'aE', 'aB'], KUYRUK_VS, KUYRUK_FS, { ...kamU, ...renkU, uT: uTg }, 7, THREE.DoubleSide);
  const bas = new THREE.InstancedBufferGeometry(), kare = new THREE.PlaneGeometry(1, 1);
  bas.index = kare.index; bas.setAttribute('position', kare.attributes.position);
  ['aP', 'aV', 'aE', 'aB'].forEach((ad, i) => bas.setAttribute(ad, G.a[i])); bas.instanceCount = GULLE;
  const basMesh = new THREE.Mesh(bas, new THREE.ShaderMaterial({ ...KARISIM, side: THREE.DoubleSide, glslVersion: THREE.GLSL3, vertexShader: GULLE_VS, fragmentShader: GULLE_FS, uniforms: { uT: uTg, uN: { value: N3 }, ...kamU, ...renkU } }));
  basMesh.frustumCulled = false; basMesh.renderOrder = 9; G.m.add(basMesh);
  // Ekran kartına bütün havuz değil, yalnız yazılan aralık gider (kalabalıkta kare düşüren yük buydu)
  const yaz4 = (h, n, i, x, y, z, w) => {
    const b = h.a[n], d = b.array, s = b.updateRanges.at(-1); i *= 4;
    d[i] = x; d[i + 1] = y; d[i + 2] = z; d[i + 3] = w;
    if (s && s.start + s.count === i) s.count += 4; else b.addUpdateRange(i, 4);
    b.needsUpdate = true;
  };
  const yer = (h, t0, L) => { h.bit = Math.max(h.bit, t0 + L); h.m.visible = true;
    const i = h.i++ % h.adet; if (h !== G) h.m.geometry.instanceCount = Math.min(h.i, h.adet); // yalnız kullanılan kadarı çizilir
    return i;
  };

  // tur 0 patlama · 1 namlu alevi · 2 su sisi; aci yalnız namluda anlamlı, kameraya doğru cek kadar öne alınır
  function hacim(tur, tip, x, y, z, boy, en, yuk, L, { gec = 0, aci = 0, vx = 0, vy = 0, vz = 0, o = 1, cek = 5 } = {}) {
    const t0 = uT.value + gec, i = yer(H, t0, L);
    yaz4(H, 0, i, x + KAMERA_YON.x * cek, y + KAMERA_YON.y * cek, z + KAMERA_YON.z * cek, t0);
    yaz4(H, 1, i, vx, vy, vz, L); yaz4(H, 2, i, aci, tur, tip, R() * 7); yaz4(H, 3, i, boy, yuk, en, o);
  }
  const _r = new THREE.Color();
  const renk = c => Array.isArray(c) ? c : (_r.setHex(c, THREE.LinearSRGBColorSpace), [_r.r, _r.g, _r.b]);
  function parca(k, x, y, z, { gec = 0, vx = 0, vy = 0, vz = 0, L = 1, s = 1, s2 = s, dr = 0, g = 0, rot = R() * TAU, vr = 0, c = [1, 1, 1], c2 = c, o = 1, oran = 0 } = {}) {
    const t0 = uT.value + gec, i = yer(P, t0, L), a = renk(c), [a0, a1, a2] = a, b = renk(c2);
    yaz4(P, 0, i, x, y, z, t0); yaz4(P, 1, i, vx, vy, vz, L); yaz4(P, 2, i, s, s2, dr, g);
    yaz4(P, 3, i, rot, vr, R() * 9, k); yaz4(P, 4, i, a0, a1, a2, o); yaz4(P, 5, i, b[0], b[1], b[2], oran);
  }
  // Kıvılcım demeti: yön verilirse koni, verilmezse yarım küre
  function kivilcim(x, y, z, n, hiz, tip, { gec = 0, L = .8, s = .2, g = 13, dr = 1.6, uz = .075, yon = null, ac = .5, o = 1, kalk = .75 } = {}) {
    const r = RENK[tip], q = yon ? 1 : 9; x += KAMERA_YON.x * q; y += KAMERA_YON.y * q; z += KAMERA_YON.z * q;
    for (let i = 0; i < n; i++) {
      const v = hiz * (.35 + R() * R() * .9 + R() * .25); let vx, vy, vz;
      if (yon) { vx = yon.x * v + (R() - .5) * v * ac; vy = yon.y * v + (R() - .3) * v * ac; vz = yon.z * v + (R() - .5) * v * ac; }
      else { const a = R() * TAU, e = R() * kalk; vx = Math.cos(a) * v * Math.sqrt(1 - e * e); vz = Math.sin(a) * v * Math.sqrt(1 - e * e); vy = v * e; }
      parca(0, x, y, z, { gec: gec + R() * .04, vx, vy, vz, L: L * (.45 + R() * .8), s: s * 1.5 * (.6 + R() * .8), s2: s * .6, dr, g, rot: uz, c: r.b, c2: r.c, o: o * 1.35 });
    }
  }
  // Havada yavaşça süzülen kor
  function kor(x, y, z, n, yay, tip, { gec = .1, L = 2.2, s = .17 } = {}) {
    for (let i = 0; i < n; i++) {
      const a = R() * TAU, d = R() * yay;
      parca(0, x + Math.cos(a) * d * .4, y + R() * 2, z + Math.sin(a) * d * .4, { gec: gec + R() * .3, vx: Math.cos(a) * d * 1.3 + 1.2, vy: 4 + R() * 7, vz: Math.sin(a) * d * 1.3, L: L * (.5 + R() * .7), s: s * (.6 + R() * .7), s2: .05, dr: 1.5, g: .7, rot: .03, c: RENK[tip].b, c2: RENK[tip].c, o: 1.3 });
    }
  }
  // Arkasında duman bırakarak savrulan parça: gülle gibi düşer, yolu boyunca duman doğar
  function savrulan(x, y, z, n, hiz, tip, m = 1) {
    const a0 = R() * TAU, G = 15;
    for (let i = 0; i < n; i++) {
      const a = a0 + i / n * TAU + (R() - .5) * .7, v = hiz * (.6 + R() * .6), vx = Math.cos(a) * v, vz = Math.sin(a) * v, vy = hiz * (.55 + R() * .5);
      const sure = Math.min(1.25, (vy + Math.sqrt(vy * vy + 2 * G * y)) / G), ad = 13;
      parca(0, x, y, z, { vx, vy, vz, L: sure, s: .5 * m, s2: .3 * m, g: G, rot: .04, c: RENK[tip].a, c2: RENK[tip].b, o: 1.5 });
      for (let j = 1; j < ad; j++) {
        const t = j / ad * sure * .92, k = 1 - j / ad;
        const X = x + vx * t, Y = y + vy * t - .5 * G * t * t, Z = z + vz * t;
        if (Y < .3) break;
        if (j < 6) parca(2, X, Y, Z, { gec: t, L: .22, s: 1.5 * m, s2: .7 * m, c: RENK[tip].b, o: .8 });
        parca(1, X, Y, Z, { gec: t, vx: vx * .05 + .8, vy: .9, vz: vz * .05, L: .9 + k * .7, s: .5 * m, s2: (1.5 + k * 1.3) * m, dr: 1, vr: (R() - .5), c: [.26, .23, .21], c2: [.44, .42, .40], o: .62 * (.5 + k * .5) });
      }
      suVurus(x + vx * sure, z + vz * sure, .55 * m, sure);
    }
  }
  // Suya düşen küçük parça: ince damla sütunu ve minik halka
  function suVurus(x, z, m = 1, gec = 0) {
    if (kara) return;
    for (let i = 0; i < 7; i++) { const a = R() * TAU, v = R() * 2.6 * m; parca(7, x, .3, z, { gec, vx: Math.cos(a) * v, vy: (5 + R() * 7) * Math.sqrt(m), vz: Math.sin(a) * v, L: .75, s: .26 * m, s2: .12 * m, g: 17, rot: .09, c: [.80, .92, .95], o: .85 }); }
    parca(1, x, .8 * m, z, { gec, vy: 2 * m, L: .7, s: .8 * m, s2: 2.6 * m, dr: 1.5, c: [.78, .90, .93], o: .5 });
    parca(4, x, .35, z, { gec, L: 1.5, s: 1.6 * m, s2: 6.5 * m, c: [.66, .82, .86], o: .42, oran: 1 });
  }
  // Basıncın suda açtığı halka, dışa savrulan serpinti ve suya vuran ışık
  function suBasinci(x, z, m, tip, { gec = 0, serpinti = 22, o = .85, isikO = 1 } = {}) {
    if (kara) return;
    parca(4, x, .36, z, { gec, L: 1.3, s: 5 * m, s2: 42 * m, c: [.62, .80, .84], o: o * .75 }); parca(4, x, .33, z, { gec: gec + .06, L: 2.8, s: 9 * m, s2: 27 * m, c: [.60, .78, .82], o: o * .8, oran: 1 });
    parca(4, x, .34, z, { gec: gec + .10, L: 2.0, s: 4 * m, s2: 21 * m, c: [.62, .82, .86], o: o * .6 });
    if (isikO) parca(5, x, .4, z, { gec, L: .85, s: 46 * m, s2: 54 * m, rot: 0, c: RENK[tip].b, c2: RENK[tip].c, o: .85 * isikO, oran: .8 });
    for (let i = 0; i < serpinti; i++) {
      const a = i / serpinti * TAU + R() * .3, v = (9 + R() * 11) * Math.sqrt(m), c = Math.cos(a), s = Math.sin(a);
      parca(7, x + c * 3 * m, .4, z + s * 3 * m, { gec: gec + R() * .05, vx: c * v, vy: 4 + R() * 6, vz: s * v, L: .8, s: .26, s2: .1, dr: .8, g: 18, rot: .07, c: [.82, .93, .96], o: .8 });
      if (i % 3 === 0) parca(1, x + c * 4 * m, .8, z + s * 4 * m, { gec, vx: c * v * .9, vy: 1.6, vz: s * v * .9, L: 1.0, s: 1.4 * m, s2: 5 * m, dr: 2.4, c: [.42, .42, .41], o: .22 });
    }
  }
  function kiymik(x, y, z, n, hiz, m = 1) {
    for (let i = 0; i < n; i++) {
      const a = R() * TAU, v = hiz * (.4 + R() * .8);
      parca(6, x + Math.cos(a) * (2 + R() * 5), y + R() * 3, z + Math.sin(a) * (2 + R() * 5), { gec: .07 + R() * .08, vx: Math.cos(a) * v, vy: hiz * (.45 + R() * .7), vz: Math.sin(a) * v, L: 1.5, s: (.7 + R() * 1.3) * m, dr: .35, g: 17, vr: (R() - .5) * 26, c: i % 3 ? [.24, .15, .09] : [.42, .28, .16] });
    }
  }
  const parla = (x, y, z, s, L, tip, o = 1, gec = 0) => parca(2, x, y, z, { gec, L, s, s2: s * 1.25, c: RENK[tip].b, o });
  const yildiz = (x, y, z, s, L, tip, o = 1, gec = 0, q = s > 12 ? 16 : 2) => parca(3, x + KAMERA_YON.x * q, y + KAMERA_YON.y * q, z + KAMERA_YON.z * q, { gec, L, s, s2: s * 1.2, c: RENK[tip].b, o });

  const flas = (x, y, z, s, tip, { gec = 0, L = .16, o = 1 } = {}) => {
    const q = 22, X = x + KAMERA_YON.x * q, Y = y + KAMERA_YON.y * q, Z = z + KAMERA_YON.z * q, a = RENK[tip].a, b = RENK[tip].b;
    parca(2, X, Y, Z, { gec, L, s: s * .62, s2: s * .8, c: [1.5, 1.36, 1.0], c2: b, o: 1.1 * o });
    parca(2, X, Y, Z, { gec, L: L * 2.6, s: s * 1.5, s2: s * 1.9, c: b, c2: b, o: .55 * o });
    parca(3, X, Y, Z, { gec, L: L * 1.1, s: s * 1.35, s2: s * 1.7, c: b, o: 1.3 * o });
    parca(5, x, .42, z, { gec, L: L * 5, s: s * 2.3, s2: s * 2.6, rot: 0, c: b, c2: RENK[tip].c, o: .55 * o, oran: .8 });
  };
  const bekleyen = []; // [{an, f}] gecikmeli sarsıntı
  const sonra = (k, f) => bekleyen.push({ an: uT.value + k, f, b: benim });
  const sars = (g, s) => { if (benim) sarsit?.(g, s); };
  const e = {
    // Salvonun hedefteki ana patlaması (ilk üç topun her salvosu): gemiyi saran ateş, ardından iki yan patlama
    salvoIsabet(tip, x, y, z, m = 1) {
      flas(x, y + 2, z, 34 * m, tip);
      hacim(0, tip, x, y + 3, z, 16 * m, 16 * m, 15 * m, 2.5, { vy: 5.5, vx: 1.3, cek: 19 });
      const a = R() * TAU, c = Math.cos(a), s = Math.sin(a);
      hacim(0, tip, x + c * 5 * m, y + 2, z + s * 6 * m, 9.5 * m, 9.5 * m, 9 * m, 2.0, { gec: .08, vx: c * 4, vy: 4.5, vz: s * 4, cek: 21 });
      hacim(0, tip, x - c * 5 * m, y + 2, z - s * 6 * m, 8.5 * m, 8.5 * m, 8 * m, 1.8, { gec: .16, vx: -c * 4, vy: 5, vz: -s * 4, cek: 6 });
      flas(x + c * 5 * m, y + 2, z + s * 6 * m, 15 * m, tip, { gec: .08, L: .11, o: .8 }); flas(x - c * 5 * m, y + 2, z - s * 6 * m, 13 * m, tip, { gec: .16, L: .11, o: .7 });
      kivilcim(x, y + 2, z, 46, 48 * m, tip, { L: 1, s: .28, uz: .085 });
      kor(x, y + 2, z, 16, 7 * m, tip); if (tip !== 1) savrulan(x, y + 2, z, 3, 15 * m, tip, .9); kiymik(x, y + 2, z, 16, 17, 1.1);
      suBasinci(x, z, 1.0 * m, tip, { serpinti: 14, o: .75, isikO: 0 });
      isik?.(x, y + 6, z, 4.2, .4); sars(.34, .28);
    },
    // Tek namlu. guc: 1 olağan salvo, 1.6 yüklü salvo (Kıyamet 4., Ruh 3.); hayalet: yankı salvosu
    namlu(tip, x, y, z, dx, dz, guc = 1, { hayalet = false, seyrek = false } = {}) {
      const aci = Math.atan2(-dz, dx) * -1, b = (tip === 3 ? 4.6 : 6.2) * guc, w = (tip === 3 ? 3.4 : 2.5) * guc;
      const L = hayalet ? 1.0 : .95 + guc * .25;
      hacim(1, tip, x + dx * b * .92, y + .3, z + dz * b * .92, b, w, w, L, { aci, vx: dx * 3.4, vz: dz * 3.4, vy: .5, o: hayalet ? .62 : 1, cek: 1.5 });
      yildiz(x + dx * 1.1, y + .3, z + dz * 1.1, 7.5 * guc, .11, tip, hayalet ? .7 : 1.15);
      parla(x + dx * 2.2, y + .3, z + dz * 2.2, 14 * guc, .20, tip, .20);
      parca(5, x + dx * 6, .4, z + dz * 6, { L: .34, s: 20 * guc, rot: 0, c: RENK[tip].b, c2: RENK[tip].c, o: .16, oran: .8 });
      if (!seyrek) {
        kivilcim(x + dx, y + .3, z + dz, hayalet ? 5 : Math.round(9 * guc), 30 * Math.sqrt(guc), tip, { yon: { x: dx, y: .10, z: dz }, ac: .34, L: .5, s: .17, dr: 2.6, g: 9 });
        for (let i = 0; i < (hayalet ? 1 : 2); i++) parca(1, x + dx * (3 + i * 4), y + .6, z + dz * (3 + i * 4), { gec: .12 + i * .05, vx: dx * 5 + .8, vy: 1.3, vz: dz * 5, L: 2.2 + R() * .7, s: 2.2 * guc, s2: (5.5 + i * 1.5) * guc, dr: 1.5, vr: (R() - .5) * .5, c: tip === 1 ? [.20, .42, .48] : [.40, .38, .36], c2: tip === 1 ? [.10, .28, .34] : [.46, .46, .46], o: .34 });
        // Namlu basıncı suyu yalar
        if (!hayalet) parca(1, x + dx * 5, .7, z + dz * 5, { gec: .04, vx: dx * 9, vy: .7, vz: dz * 9, L: 1.1, s: 1.6, s2: 5.5 * guc, dr: 2.4, c: [.66, .79, .83], o: .26 });
      }
      isik?.(x + dx * 2, y + 1.5, z + dz * 2, 3.2 * Math.min(1.3, guc), .24);
    },
    // Gülle atılışı: yolu, alevi ve dumanı buradan sonra ekran kartı yürütür. isi 0..1 (Har doldukça artar). Dönen sayı gulleHedef içindir
    gulle(tip, ox, oy, oz, px, py, pz, h, ft, { guc = 1, hayalet = false, sade = true, isi = guc > 1.2 ? 1 : .55, t = 0 } = {}) {
      if (sade) isi = -1;
      const q = (G.i % GULLE) * 4; if (uTg.value - G.a[0].array[q + 3] < G.a[1].array[q + 3]) return -1; // sıradaki yuva hâlâ uçuyor
      const t0 = uTg.value - t, dm = sade ? (hayalet ? 1.1 : .85) : hayalet ? .9 : tip === 2 ? 1.0 + isi * .6 : guc > 1.2 ? 1.9 : 1.1, i = yer(G, t0, ft + dm);
      yaz4(G, 0, i, ox, oy, oz, t0); yaz4(G, 1, i, px, py, pz, ft);
      yaz4(G, 2, i, h, tip, R() * 7, (hayalet ? 1.12 : 1) * (guc > 1.2 && !sade ? 1.2 : 1) * (sade ? .94 : 1));
      yaz4(G, 3, i, hayalet ? 1 : 0, hayalet ? .15 : (tip === 2 ? .11 : .13) + Math.max(0, isi) * .09, dm, isi);
      return i;
    },
    gulleSil(i) { yaz4(G, 0, i, 0, 0, 0, -999); G.a[3].array[i * 4 + 2] = 0; },
    gulleHedef(i, px, py, pz) { yaz4(G, 1, i, px, py, pz, G.a[1].array[i * 4 + 3]); },
    // Uçan güllenin iki kare arasındaki yolu
    iz(tip, ax, ay, az, bx, by, bz, guc = 1, hayalet = false) {
      if (tip !== 3) {
        if (hayalet || R() > (guc > 1.2 ? .55 : tip === 2 ? .34 : .16)) return;
        const k = R(), c = RENK[tip], vx = (bx - ax) * 16, vz = (bz - az) * 16;
        parca(0, ax + (bx - ax) * k, ay + (by - ay) * k, az + (bz - az) * k, { vx: vx + (R() - .5) * 9, vy: R() * 4 - 1, vz: vz + (R() - .5) * 9, L: .35 + R() * .45, s: .2 + R() * .12, s2: .05, dr: 2.2, g: 10, rot: .06, c: c.b, c2: c.c, o: 1.4 });
        return;
      }
      const L = Math.hypot(bx - ax, by - ay, bz - az), n = Math.max(1, Math.min(4, Math.round(L / 1.1)));
      const ck = 7; for (const [q, o] of [[(tip === 3 ? 3.2 : 4.4) * guc, 1.5], [(tip === 3 ? 5 : 7.5) * guc, .35]]) parla(bx + KAMERA_YON.x * ck, by + KAMERA_YON.y * ck, bz + KAMERA_YON.z * ck, q, .07, tip, o);
      for (let i = 0; i < n; i++) {
        const k = (i + R()) / n, x = ax + (bx - ax) * k, y = ay + (by - ay) * k, z = az + (bz - az) * k;
        if (hayalet) { parca(1, x, y, z, { vx: (R() - .5) * 1.2, vy: .5, vz: (R() - .5) * 1.2, L: .8, s: 1.3, s2: 2.6, c: [.34, .74, .86], c2: [.08, .26, .36], o: .26 }); continue; }
        parca(2, x, y, z, { L: .16, s: 1.25 * guc, s2: .4, c: RENK[tip].b, o: .75 });
        if (tip !== 3 && guc > 1.2) parca(1, x, y, z, { gec: .03, vx: .4, vy: .6, L: .9 + R() * .5, s: 1.15 * guc, s2: 2.5 * guc, vr: 1, c: tip === 1 ? [.16, .34, .40] : [.15, .13, .125], c2: [.26, .25, .245], o: .34 });
        if (guc > 1.2 && R() < .5) parca(0, x, y, z, { vx: (R() - .5) * 5, vy: R() * 3, vz: (R() - .5) * 5, L: .5, s: .15, s2: .05, g: 9, rot: .05, c: RENK[tip].b, c2: RENK[tip].c });
      }
    },
    // Olağan salvonun isabeti (dört topun da kendi renginde)
    isabet(tip, x, y, z, m = 1) {
      yildiz(x, y + 1, z, 13 * m, .12, tip, 1.1);
      parla(x, y + 1, z, 24 * m, .28, tip, .3);
      hacim(0, tip, x, y + 1.6, z, 7.6 * m, 7.6 * m, 7 * m, 1.7, { vy: 3.2, vx: .9, cek: 8 });
      kivilcim(x, y + 1, z, 16, 24, tip, { L: .75 });
      kiymik(x, y + 1, z, 8, 11, .8);
      parca(4, x, .36, z, { L: 1.2, s: 4 * m, s2: 17 * m, c: [.8, .93, .95], o: .6 });
      parca(5, x, .4, z, { L: .5, s: 28 * m, rot: 0, c: RENK[tip].b, c2: RENK[tip].c, o: .22, oran: .8 });
      isik?.(x, y + 3, z, 3, .22);
    },
    // 4. salvo: iki kademeli ateş topu, yükselen kara duman, dumanlı savrulan parçalar, kor yağmuru
    kiyamet(x, y, z) {
      flas(x, y + 3, z, 84, 0, { L: .24 });
      hacim(0, 0, x, y + 3.2, z, 31, 31, 28, 4.6, { vy: 8, vx: 1.7, cek: 22 });
      const a = R() * TAU, c = Math.cos(a), s = Math.sin(a);
      hacim(0, 0, x + c * 10, y + 3, z + s * 9, 18, 18, 17, 3.6, { gec: .08, vx: c * 6, vy: 4, vz: s * 6, cek: 6 }); flas(x + c * 10, y + 3, z + s * 9, 26, 0, { gec: .08, L: .12, o: .9 });
      hacim(0, 0, x - c * 9.5, y + 2.4, z - s * 9, 16, 16, 15, 3.3, { gec: .17, vx: -c * 6, vy: 5, vz: -s * 6, cek: 21 }); flas(x - c * 9.5, y + 3, z - s * 9, 23, 0, { gec: .17, L: .12, o: .9 });
      // Cephanelik tutuşur: kısa bir nefes, sonra gökyüzüne fışkıran ikinci ve daha sert vuruş
      flas(x + 1, y + 8, z, 66, 0, { gec: .42, L: .20 }); hacim(0, 0, x + 1, y + 7, z, 22, 22, 27, 3.8, { gec: .42, vy: 17, vx: 2, cek: 27 });
      kivilcim(x, y + 6, z, 90, 66, 0, { gec: .42, L: 1.25, s: .36, uz: .085, kalk: .95 }); suBasinci(x, z, 2.1, 0, { gec: .42, isikO: .35, serpinti: 0, o: .7 });
      sonra(.42, () => { isik?.(x, y + 9, z, 4.6, .6); sars(1.35, .65); });
      for (let i = 0; i < 7; i++) parca(1, x + (R() - .5) * 7, y + 5 + i * 1.1, z + (R() - .5) * 6, { gec: .45 + i * .10, vx: 1.6 + R() * 1.5, vy: 6.5 + R() * 3, vz: (R() - .5) * 2, L: 3 + R() * 1.2, s: 6, s2: 16 + R() * 6, dr: .7, vr: (R() - .5) * .35, c: [.10, .09, .085], c2: [.24, .23, .225], o: .6 });
      kivilcim(x, y + 2, z, 110, 68, 0, { L: 1.2, s: .34, uz: .085 });
      kor(x, y + 3, z, 40, 9, 0);
      savrulan(x, y + 2, z, 9, 24, 0, 1.4);
      kiymik(x, y + 2, z, 34, 23, 1.4);
      suBasinci(x, z, 1.9, 0, { isikO: .4, serpinti: 30 });
      isik?.(x, y + 6, z, 4.2, .75); sars(1.1, .42);
    },
    // Yankı darbesi: ses çekilir gibi önce içe toplanır, sonra soğuk ışık ve suya yayılan sis
    yanki(x, y, z) {
      for (let i = 0; i < 30; i++) {
        const a = R() * TAU, d = 9 + R() * 7, h = R() * 7, L = .20 + R() * .06;
        parca(0, x + Math.cos(a) * d, y + h, z + Math.sin(a) * d, { vx: -Math.cos(a) * d / L, vy: -h / L * .8, vz: -Math.sin(a) * d / L, L, s: .22, s2: .1, rot: .035, c: RENK[1].b, c2: RENK[1].a, o: 1.1 });
      }
      parca(4, x, .38, z, { L: .24, s: 27, s2: 3, c: [.45, .88, .98], o: .7 });
      const g = .22;
      flas(x, y + 3, z, 44, 1, { gec: g, L: .24 });
      hacim(0, 1, x, y + 2.6, z, 21, 21, 23, 2.8, { gec: g, vy: 7.5, o: .85, cek: 18 });
      hacim(2, 1, x, 2.2, z, 34, 34, 6, 3.8, { gec: g + .04, vx: .7, o: .95, cek: 0 });
      for (let i = 0; i < 2; i++) parca(4, x, .36, z, { gec: g + i * .26, L: 1.5, s: 4, s2: 38 - i * 11, c: [.42, .84, .94], o: .75 - i * .2 });
      parca(5, x, .4, z, { gec: g, L: 1.5, s: 50, rot: 0, c: RENK[1].b, c2: RENK[1].c, o: .38, oran: .8 });
      kivilcim(x, y + 2, z, 60, 50, 1, { gec: g, L: 1.1, s: .28, uz: .085 }); isik?.(x, y + 6, z, 3.4, .5);
      // Gövdeden çözülüp yükselen soluk tüller
      for (let i = 0; i < 9; i++) { const a = R() * TAU, d = 2 + R() * 6; parca(1, x + Math.cos(a) * d, y + R() * 2, z + Math.sin(a) * d, { gec: g + .2 + i * .09, vx: Math.cos(a) * .8, vy: 5 + R() * 3.5, vz: Math.sin(a) * .8, L: 1.9, s: 1.6, s2: 6, dr: .5, vr: .5, c: [.26, .62, .72], c2: [.05, .18, .25], o: .34 }); }
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; parca(7, x + Math.cos(a) * 3, .4, z + Math.sin(a) * 3, { gec: g, vx: Math.cos(a) * 11, vy: 5 + R() * 5, vz: Math.sin(a) * 11, L: .8, s: .24, s2: .1, dr: .8, g: 17, rot: .07, c: [.75, .94, .98], o: .8 }); }
      sonra(g, () => sars(.75, .45));
    },
    // Har yükseldikçe isabet koyulaşır ve erimiş damlalar saçar (har 0..1)
    har(x, y, z, har = 1) {
      const m = 1.0 + har * .5, a = R() * TAU, c = Math.cos(a), s = Math.sin(a);
      flas(x, y + 2, z, 46 * m, 2, { L: .19 });
      hacim(0, 2, x, y + 2.6, z, 18.5 * m, 18.5 * m, 17.5 * m, 3.3, { vy: 6.5, vx: 1.2, cek: 19 });
      hacim(0, 2, x + c * 6 * m, y + 2, z + s * 6 * m, 11 * m, 11 * m, 10 * m, 2.5, { gec: .08, vx: c * 5, vy: 3.5, vz: s * 5, cek: 7 }); flas(x + c * 6 * m, y + 2, z + s * 6 * m, 17 * m, 2, { gec: .08, L: .11, o: .8 });
      hacim(0, 2, x - c * 6 * m, y + 2, z - s * 6 * m, 9.5 * m, 9.5 * m, 9 * m, 2.3, { gec: .16, vx: -c * 5, vy: 4, vz: -s * 5, cek: 21 }); flas(x - c * 6 * m, y + 2, z - s * 6 * m, 15 * m, 2, { gec: .16, L: .11, o: .8 });
      // Har barı dolmaya yakınken arkadan ikinci bir kızıl patlama gelir
      if (har > .7) { flas(x, y + 6, z, 44, 2, { gec: .30, L: .16 }); hacim(0, 2, x, y + 5, z, 15, 15, 18, 2.8, { gec: .30, vy: 12, cek: 25 }); sonra(.30, () => { isik?.(x, y + 7, z, 4, .4); sars(.8, .38); }); }
      kivilcim(x, y + 1.5, z, Math.round(44 + har * 44), 52, 2, { L: 1, s: .32, uz: .085 });
      // Ağır, yavaş düşen erimiş demir
      kivilcim(x, y + 3, z, Math.round(10 + har * 12), 15, 2, { L: 1.7, s: .46, g: 10, dr: .5, uz: .06, kalk: .95 });
      kor(x, y + 2, z, Math.round(14 + har * 16), 7, 2);
      kiymik(x, y + 1.5, z, 14, 14, 1);
      suBasinci(x, z, 1.05 * m, 2, { serpinti: 12, o: .6, isikO: .4 });
      isik?.(x, y + 5, z, 3.8, .5); savrulan(x, y + 2, z, har > .6 ? 5 : 3, 17, 2, 1.1); sars(.45 + har * .35, .36);
    },
    // Geminin har izi: her karede çağrılır; suya koyu kızıl yansıma, bordadan yükselen kor
    harIzi(x, z, h, har, dt, olcek = 1, boyC = 1) {
      const c = Math.cos(h), s = -Math.sin(h);
      if (R() < dt * 11) parca(5, x - c * 7 * olcek * boyC + (R() - .5) * 1.6, .42, z - s * 7 * olcek * boyC + (R() - .5) * 1.6, { L: 3.6 + har * 1.6, s: (8 + har * 4) * olcek, s2: (12 + har * 8) * olcek, rot: Math.atan2(s, c), c: [.62, .045, .03], c2: [.16, .0, .012], o: .11 + har * .13, oran: .45 });
      if (R() < dt * (4 + har * 26)) { const k = (R() - .5) * 11 * olcek, y = R() < .5 ? -1 : 1; parca(0, x + c * k + s * y * 2, 2.2 + R(), z + s * k - c * y * 2, { vx: -c * 2 + (R() - .5) * 2, vy: 3 + R() * 4, vz: -s * 2 + (R() - .5) * 2, L: 1.1 + R() * .8, s: .16, s2: .05, dr: .8, g: .3, rot: .05, c: RENK[2].b, c2: RENK[2].c, o: 1.2 }); }
    },
    // Hedefin üstünden komşu gemilere sırayla sıçrayan parça: uçuşu gözle izlenir, yolunda kor ve duman asılı kalır, çarptığı gemi yanar.
    // Parça gövdeyi delip öteki yandan fırlar, arkadaki suyu döver. h: { x, y, z, yon baş yönü, boy gövde boyu, vx/vz hızı, varinca: çarptığı an çağrılır }
    // Dönen { kalkis, ucus, ux, uz }: sesin ve can barının parçayla aynı anda gelmesi için süreler (sn) ve uçuş yönü.
    sarapnelHedef(x, y, z, h, i = 0) {
      const Y = y + 4.5, vx0 = h.vx || 0, vz0 = h.vz || 0, bas = .05 + i * .11;
      const L0 = Math.hypot(h.x - x, h.z - z) || 1, T = .17 + L0 * .0019, an = bas + T;
      if (h.varinca) sonra(an, h.varinca);
      const hx = h.x + vx0 * an, hz = h.z + vz0 * an, dx = hx - x, dy = h.y + 1.5 - Y, dz = hz - z, ux = dx / L0, uz = dz / L0;
      const tepe = 2 + L0 * .085, g = 8 * tepe / (T * T), q = 8; // hafif kavis
      // Çelik demeti: önde üç kalın parça, çevresinde ince çizgiler
      for (let j = 0; j < 12; j++) {
        const on = j < 3, sx = (R() - .5) * (on ? 3 : 10), sz = (R() - .5) * (on ? 3 : 9), T2 = T * (on ? 1 : .94 + R() * .12);
        const V = { gec: bas + (on ? j * .02 : R() * .09), vx: (dx + sx) / T2, vy: dy / T2 + .5 * g * T2, vz: (dz + sz) / T2, g, L: T2 };
        parca(0, x + KAMERA_YON.x * q, Y + KAMERA_YON.y * q, z + KAMERA_YON.z * q, { ...V, s: on ? 2.2 : 1.05 + R() * .52, rot: .075, c: [1.6, 1.3, .74], c2: [1.6, .95, .36], o: on ? 2 : 1.5 });
        if (on) parca(2, x + KAMERA_YON.x * q, Y + KAMERA_YON.y * q, z + KAMERA_YON.z * q, { ...V, L: T2 * 1.5, s: 19, s2: 19, c: RENK[3].b, o: .9 });
      }
      // Yolun izi: parça geçtikçe doğar, yarım saniye kor, bir saniye duman kalır
      const n = Math.max(5, Math.round(L0 / 2.3));
      for (let j = 1; j < n; j++) {
        const k = (j + (R() - .5) * .95) / n, m = .6 + R() * .8, t = k * T, X = x + dx * k, Z = z + dz * k, yy = Y + dy * k + 4 * tepe * k * (1 - k), s = (R() - .5) * 2.6;
        parca(2, X - uz * s, yy, Z + ux * s, { gec: bas + t, L: .55 + R() * .7, s: 15.8 * m, s2: 7.1 * m, c: RENK[3].b, c2: RENK[3].c, o: 1.15 });
        if (j % 2) parca(0, X, yy, Z, { gec: bas + t, vx: ux * 9 + (R() - .5) * 7, vy: (R() - .4) * 6, vz: uz * 9 + (R() - .5) * 7, L: .8 + R() * .5, s: .42, s2: .12, dr: 1.8, g: 5, rot: .09, c: RENK[3].a, c2: RENK[3].c, o: 1.3 });
        parca(1, X - uz * s, yy + R() - .5, Z + ux * s, { gec: bas + t, vx: .9 + R(), vy: .6 + R() * 1.4, L: 1 + R() * .8, s: 4 * m, s2: 10.9 * m, dr: .8, vr: R() - .5, c: [.46, .36, .26], c2: [.44, .41, .38], o: .7 });
      }
      // Üç peş peşe patlama: ilki büyük, ötekiler güvertenin iki yanında
      for (let j = 0; j < 3; j++) {
        const v = an + j * .085, b = j ? 8.7 + R() * 1.5 : 15.2, X = hx + (j ? (R() - .5) * 8 : -ux * 1.5), Z = hz + (j ? (j === 1 ? -5.5 : 5) : -uz * 1.5), yy = h.y + 2 + R();
        yildiz(X, yy, Z, j ? 25 : 50, .16, 3, 1.4, v); parla(X, yy + 2, Z, j ? 34 : 78, .34, 3, .6, v);
        hacim(0, 3, X, yy, Z, b, b, b * .95, j ? 1.6 : 2.3, { gec: v, vx: ux * 2.5 + vx0, vy: 3.6, vz: uz * 2.5 + vz0, cek: j === 2 ? 5 : 14 });
        kivilcim(X, yy, Z, j ? 18 : 46, j ? 40 : 62, 3, { gec: v, L: .95, s: .43, uz: .085 });
      }
      // Kopan tahtalar darbe yönünde savrulur, deliklerden bir süre duman tüter
      for (let j = 0; j < 18; j++) { const v = 8 + R() * 14; parca(6, hx, h.y + 2, hz, { gec: an, vx: ux * v + (R() - .5) * 14, vy: 8 + R() * 10, vz: uz * v + (R() - .5) * 14, L: 1.5, s: .9 + R() * 1.4, dr: .35, g: 17, vr: (R() - .5) * 26, c: j % 3 ? [.24, .15, .09] : [.42, .28, .16] }); }
      for (let j = 0; j < 9; j++) parca(1, hx + (R() - .5) * 5, h.y + 2, hz + (R() - .5) * 9, { gec: an + .3 + j * .15, vx: 1.8 + vx0, vy: 5 + R() * 2, vz: vz0, L: 2.1, s: 1.9, s2: 7, dr: .6, vr: (R() - .5) * .5, c: [.12, .11, .105], c2: [.27, .26, .255], o: .58 });
      // Iska geçenler geminin iki yanında suyu döver, basınç denizi iter
      for (let j = 0; j < 7; j++) { const a = R() * TAU; suVurus(hx + Math.cos(a) * (6 + R() * 5), hz + Math.sin(a) * (9 + R() * 5), .9 + R() * .8, an + R() * .16); }
      parca(4, hx, .36, hz, { gec: an, L: 1.3, s: 4, s2: 30, c: [.62, .80, .84], o: .65 });
      // Kim vuruldu belli olsun: geminin altında bir buçuk saniye yanan, kırık kenarlı kor
      const boy = h.boy || 24;
      parca(8, hx, .5, hz, { gec: an, vx: vx0, vz: vz0, L: 1.55, s: boy * .55, s2: boy * 1.12, rot: -(h.yon || 0), c: [1.7, .72, .16], c2: [1.15, .18, .02], o: 1.3, oran: .58 });
      parca(5, hx, .4, hz, { gec: an, L: .8, s: 42, rot: 0, c: RENK[3].b, c2: RENK[3].c, o: .5, oran: .8 });
      // Delip geçen parçalar öteki yandan yelpaze gibi fırlar, dumanlı iz bırakıp denizi döver
      const cx = hx + ux * 6, cz = hz + uz * 6, cy = h.y + 4, v0 = an + .03;
      flas(hx, cy, hz, 44, 3, { gec: an, L: .12 });
      parca(2, cx + ux * 9 + KAMERA_YON.x * 9, cy + KAMERA_YON.y * 9, cz + uz * 9 + KAMERA_YON.z * 9, { gec: v0, vx: ux * 40, vz: uz * 40, dr: 3, L: .34, s: 26, s2: 34, c: RENK[3].b, c2: RENK[3].c, o: 1 });
      kivilcim(cx, cy, cz, 110, 130, 3, { gec: v0, L: .8, s: .8, uz: .085, yon: { x: ux, y: .12, z: uz }, ac: .6, g: 16, o: 1.3 });
      for (let j = 0; j < 7; j++) {
        const ac = (j - 3) * .15 + (R() - .5) * .09, c = Math.cos(ac), sn = Math.sin(ac), X = ux * c - uz * sn, Z = ux * sn + uz * c, L = .42 + R() * .2, v = (30 + R() * 26) / L, dus = 2 * (cy + 7 * L) / (L * L);
        const q0 = { x: cx + KAMERA_YON.x * 5, y: cy + KAMERA_YON.y * 5, z: cz + KAMERA_YON.z * 5 };
        parca(0, q0.x, q0.y, q0.z, { gec: v0, vx: X * v, vy: 7, vz: Z * v, g: dus, L, s: 2.3, s2: 1.5, rot: .07, c: [1.7, 1.4, .8], c2: [1.6, .8, .25], o: 2 });
        parca(2, q0.x, q0.y, q0.z, { gec: v0, vx: X * v, vy: 7, vz: Z * v, g: dus, L, s: 12, s2: 7, c: RENK[3].b, o: .9 });
        for (let q = 1; q < 9; q++) {
          const t = (q + R() * .7) / 9 * L, x1 = cx + X * v * t, y1 = cy + 7 * t - .5 * dus * t * t, z1 = cz + Z * v * t;
          parca(2, x1, y1, z1, { gec: v0 + t, L: .35 + R() * .3, s: 7, s2: 3, c: RENK[3].b, c2: RENK[3].c, o: .9 });
          parca(1, x1, y1, z1, { gec: v0 + t, vx: X * 4, vy: 1.8, vz: Z * 4, L: 1.1 + R() * .7, s: 2.4, s2: 8, dr: 1, vr: R() - .5, c: [.46, .36, .26], c2: [.42, .40, .37], o: .6 });
        }
        suVurus(cx + X * v * L, cz + Z * v * L, 3 + R() * 1.6, v0 + L);
      }
      for (let j = 0; j < 26; j++) { const v = 26 + R() * 34, k = (R() - .5) * 24; parca(6, cx, cy, cz, { gec: v0, vx: ux * v - uz * k, vy: 10 + R() * 14, vz: uz * v + ux * k, L: 1.6, s: 2 + R() * 2.6, dr: .4, g: 19, vr: (R() - .5) * 26, c: j % 3 ? [.24, .15, .09] : [.42, .28, .16] }); }
      return { kalkis: bas, ucus: T, ux, uz };
    },
    sarapnel(x, y, z, hedefler = []) {
      const Y = y + 4.5;
      flas(x, Y, z, 40, 3, { L: .15 }); parla(x, Y, z, 74, .34, 3, .6); hacim(0, 3, x, Y + 1.5, z, 12.5, 12.5, 11, 2.1, { vy: 3, vx: 1.3, cek: 15 });
      yildiz(x, Y, z, 34, .13, 3, 1.5); parla(x, Y, z, 52, .26, 3, .7);
      hacim(0, 3, x, Y, z, 9.5, 9.5, 8.5, 1.9, { vy: 2.2, vx: 1.3, cek: 13 });
      for (let i = 0; i < 4; i++) { const a = R() * TAU, d = 6 + R() * 4; hacim(0, 3, x + Math.cos(a) * d, Y - 1 + R() * 2, z + Math.sin(a) * d, 4, 4, 3.6, 1.4, { gec: .04 + i * .045, vx: Math.cos(a) * 3, vz: Math.sin(a) * 3, cek: 13 }); yildiz(x + Math.cos(a) * d, Y, z + Math.sin(a) * d, 9, .09, 3, 1.1, .04 + i * .045); }
      // Her yöne biçen ince çelik çizgiler
      for (let i = 0; i < 70; i++) {
        const a = i / 70 * TAU + R() * .12, v = 46 + R() * 44;
        parca(0, x, Y, z, { vx: Math.cos(a) * v, vy: -4 - R() * 9 + (i % 5 === 0 ? 22 : 0), vz: Math.sin(a) * v, L: .32 + R() * .3, s: .17 + R() * .1, s2: .08, dr: 1.9, g: 8, rot: .11, c: [1.35, 1.12, .66], c2: [.75, .36, .10], o: 1.2 });
      }
      for (let i = 0; i < 16; i++) { const a = R() * TAU, d = 9 + R() * 15; suVurus(x + Math.cos(a) * d, z + Math.sin(a) * d, .35 + R() * .45, .13 + d * .012 + R() * .06); }
      kiymik(x, y + 1, z, 12, 13, .9);
      hedefler.forEach((h, i) => e.sarapnelHedef(x, y, z, h, i));
      isik?.(x, Y + 1, z, 3.8, .22); sars(.24, .22);
    },
    // Sonraki efektin sahibi ve zemini
    kim(b, k = false) { benim = b; kara = k; },
    guncelle(dt, dtGulle = dt) {
      uT.value += dt; uTg.value += dtGulle;
      if (uT.value > 900 && !H.m.visible && !P.m.visible && !G.m.visible) this.temizle(); // saat uzun oyunda büyümesin
      for (let i = bekleyen.length - 1; i >= 0; i--) if (uT.value >= bekleyen[i].an) { const q = bekleyen.splice(i, 1)[0]; benim = q.b; q.f(); }
      if (H.m.visible && uT.value > H.bit) { H.m.visible = false; H.i = 0; } // hepsi söndü: baştan doldur
      if (P.m.visible && uT.value > P.bit) { P.m.visible = false; P.i = 0; }
      if (G.m.visible && uTg.value > G.bit) G.m.visible = false;
    },
    temizle() { bekleyen.length = 0; uT.value = uTg.value = 0; for (const h of [H, P, G]) { h.a[0].array.fill(-999); h.a[0].addUpdateRange(0, h.a[0].array.length); h.a[0].needsUpdate = true; h.bit = 0; h.m.visible = false; } }
  };
  return e;
}
