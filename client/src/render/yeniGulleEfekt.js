// Beş yeni güllenin sinematik efektleri: Rum Ateşi, Fırtına Çağıran, Denizyaran, Gökdüşen, Girdap.
// Çizimler (hepsi sabit havuz, karede yeni nesne yok):
//   hacim : ateş, duman, su sütunu ve fırtına bulutu; 3B gürültünün içinden ışın yürütülür
//   alev  : suyun ve güvertenin üstünde yanan ateş; her piksel kendi derinliğini yazar, geminin arkasında kalan alev gövdeyi örtmez
//   parça : kıvılcım, duman, ışık, damla, köpük ve suya düşen izler (altta suya yatık olanlar, üstte havadakiler)
//   deniz : açılan yarık ve girdap; suyun yüzeyi ekran kartında gerçekten çöker
//   şimşek, sıvı ateş, su duvarı, gülle, kalkan kırığı
import * as THREE from 'three';
import { GUNES, KAMERA_YON, KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';
import { elektrikKalibi } from './elektrikKalibi.js';

const R = Math.random, TAU = Math.PI * 2;
export const YENI_TIP = { rum: 0, firtina: 1, mizrak: 2, gok: 3, girdap: 4 };
const SU = 4, BULUT = 5, YIL = 6, KIZIL = 7, ALTIN = 8, ZUMRUT = 9, SAFIR = 10;

// Sıcaktan soğuğa üç ışık rengi (a, b, c), dumanın ya da suyun gölge ve güneş rengi (d, e)
const RENK = [
  { a: [1.62, 1.34, .82], b: [1.50, .54, .09], c: [.66, .085, .012], d: [.020, .016, .015], e: [.265, .23, .21] },
  { a: [1.40, 1.55, 1.75], b: [.45, .78, 1.60], c: [.07, .16, .55], d: [.030, .045, .080], e: [.30, .38, .50] },
  { a: [1.60, 1.38, 1.02], b: [1.40, .70, .22], c: [.50, .15, .03], d: [.050, .045, .040], e: [.46, .41, .36] },
  { a: [1.66, 1.30, .78], b: [1.56, .50, .080], c: [.68, .085, .014], d: [.022, .017, .017], e: [.29, .245, .23] },
  { a: [.80, 1.10, 1.14], b: [.30, .70, .76], c: [.05, .25, .30], d: [.13, .33, .37], e: [.90, .97, .985] },
  { a: [1.40, 1.48, 1.60], b: [.72, .80, 1.0], c: [.16, .19, .27], d: [.016, .020, .026], e: [.175, .225, .275] },
  { a: [1.55, 1.55, 1.58], b: [.60, .66, .88], c: [.20, .23, .34], d: [.040, .044, .052], e: [.40, .42, .45] }, // yıldırım: beyaz, saçağı soluk
  { a: [1.78, .70, .34], b: [1.55, .115, .034], c: [.56, .014, .012], d: [.011, .008, .009], e: [.135, .108, .106] }, // havai fişek: kızıl barut, is karası duman
  { a: [1.85, 1.68, .95], b: [1.62, 1.00, .045], c: [.80, .30, .008], d: [.011, .008, .009], e: [.135, .108, .106] }, // sarı, yeşil, mavi barut: dumanı kızılınkiyle aynı, tek patlama gibi durur
  { a: [1.00, 1.75, .90], b: [.075, 1.40, .17], c: [.010, .36, .040], d: [.011, .008, .009], e: [.135, .108, .106] },
  { a: [.75, 1.25, 1.95], b: [.055, .33, 1.95], c: [.014, .050, .66], d: [.011, .008, .009], e: [.135, .108, .106] }
];

// ---- Tekrarlanan 3B gürültü: R kabaran bulut, G ince ayrıntı ----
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

const duz = a => RENK.map(r => new THREE.Vector3(...r[a])), NR = RENK.length;
const ONCARPIM = { depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation, toneMapped: false };
const HASSAS = 'precision highp float;precision highp sampler3D;\n';
const SERPME = 'float serp(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}\n';
// Ateş tamponu: ağır hacimler ayrı, daha seyrek bir resme çizilir. oD: kütlenin derinliği (saydamlıkla ağırlıklı) + ağırlığı
const CIKIS = `
#ifdef TAMPON
layout(location=0) out vec4 oR;layout(location=1) out vec4 oD;uniform vec2 uDer;vec4 derin(float z,float a){return vec4((z-uDer.x)*uDer.y*a,a,0.,a);}
#else
out vec4 oR;
#endif
`;
// Suya düşen ateş ışığı da tampondadır. Işık kütle değildir: arkasını örtmez, derinlikte yalnız tek başına durduğu yerde sözü geçer
const ISIK_FS = HASSAS + `
in vec2 vU;in vec4 vC;in vec4 vK;uniform sampler3D uN;uniform float uT;${CIKIS}
void main(){
  float r=length(vU);if(r>1.)discard;
  float t=vK.y,f=pow(1.-r,2.2)*(1.-t)*(1.-t)*smoothstep(0.,.04,t)*vC.a;
  float a=f>3e-4?f*(.45+.75*smoothstep(.40,.72,texture(uN,vec3(vU*vec2(.5,1.7)*vK.w*.022+vK.z,uT*.45)).g)):0.;
  oR=vec4(vC.rgb*a,0.);
#ifdef TAMPON
  oD=vec4(derin(gl_FragCoord.z,.012).rg,0.,0.);
#endif
}`;
const TAMPON_VS = 'uniform vec2 uOl;uniform vec4 uKutu;out vec2 vU;void main(){vec2 p=uKutu.xy+(position.xy+.5)*uKutu.zw;vU=p*uOl;gl_Position=vec4(p*2.-1.,0.,1.);}';
// Sahneye tek karede, gerçek derinliğiyle döner: gemi, yelken ve halat tam netlikte önünde kalır
const TAMPON_FS = HASSAS + `
in vec2 vU;uniform sampler2D uRenk,uKutle;uniform vec2 uDer,uTx,uOl;out vec4 oR;
void main(){
  vec2 u=min(vU,uOl-uTx*.5);vec4 c=texture(uRenk,u);vec2 d=texture(uKutle,u).rg;
  if(d.g<.006)discard;
  oR=c;gl_FragDepth=clamp(d.r/d.g/uDer.y+uDer.x,0.,1.);
}`;
const YOK = '{gl_Position=vec4(2.,2.,2.,1.);return;}';

// ================= HACİM =================
const HACIM_VS = `
in vec4 aP,aV,aE,aB;uniform float uT;uniform vec3 uYon,uGunes;
out vec3 vL;flat out vec3 vRd,vSun;flat out vec4 vI;flat out float vO;
void main(){
  float yas=uT-aP.w,t=yas/aV.w;
  if(yas<0.||t>=1.)${YOK}
  vec3 m=aP.xyz+aV.xyz*(1.-exp(-yas*2.2))/2.2;
  float c=cos(aE.x),s=sin(aE.x);
  mat3 D=mat3(c,0.,s,0.,1.,0.,-s,0.,c),T=transpose(D);
  vec3 b=aB.xyz;
  vL=position;
  vRd=(T*-uYon)/b;vSun=normalize(T*uGunes);
  vI=vec4(t,aE.y,aE.z,aE.w);vO=aB.w;
  vec4 o=projectionMatrix*viewMatrix*vec4(m+D*(position*b),1.);
  vec4 k=projectionMatrix*viewMatrix*vec4(m,1.);o.z=k.z/k.w*o.w;
  gl_Position=o;
}`;
const HACIM_FS = HASSAS + `
in vec3 vL;flat in vec3 vRd,vSun;flat in vec4 vI;flat in float vO;
uniform sampler3D uN;uniform float uT;uniform vec3 cA[${NR}],cB[${NR}],cC[${NR}],cD[${NR}],cE[${NR}];uniform int uAdim;
${CIKIS}
int gK;float gN,gM,gB,gIb,gSo,gEs,gYa,gUc;vec3 gQ,gOl,gKy;
${SERPME}
// Yoğunluk: + içeride, - dışarıda. 0 patlama · 1 yönlü püskürme · 2 suya yayılan sis · 3 su sütunu · 4 fırtına bulutu · 5 havai fişek
float sekil(vec3 p){
  vec3 q;float d;
  if(gK==1){
    float x=p.x*.5+.5,w=.10+.80*pow(max(x,0.),.62)*(.55+.45*gUc);
    gQ=q=vec3(p.x*.62,p.yz*.52)+gKy;
    gN=texture(uN,q).r;gM=texture(uN,q*2.3+.37).g;
    d=(1.-length(p.yz)/w)*.42+(gN-.60)*.95+(gM-.5)*.22;
    return d-smoothstep(gUc-.30,gUc+.06,x)*1.1-gSo*(1.-x)-gEs;
  }
  if(gK==2){
    float r=length(p*vec3(1.,1.25,1.));
    if((gB-r)*.75+gEs<-.34)return -.6;
    gQ=q=p*gOl+gKy;
    gN=texture(uN,q).r;gM=texture(uN,q*2.1+.2).g;
    float ic=smoothstep(.0,.55,r*gIb+.15*(1.-vI.x));
    return (gB-r)*.75+(gN-.62)*.95+(gM-.5)*.18-gSo-(1.-ic)*vI.x*.35;
  }
  if(gK==3){ // hızla yükselir, tepesi açılır, dağılıp düşer
    float t=vI.x,y=(p.y+.80)/1.66,r=length(p.xz);
    float an=texture(uN,vec3(p.xz/max(r,.12)*.21,vI.w)).r-.6; // yöne göre değişir: tek blok değil, ayrı ayrı fışkıran kollar
    float tep=gUc*(1.+an*1.3*smoothstep(.02,.25,r)-min(r*r*1.6,.6));
    float yk=clamp(y/max(tep,.05),0.,1.2);
    float w=.12+.07*t+gYa*exp(-max(y,0.)*7.)+yk*yk*(.11+.44*t)+an*.34*yk;
    gQ=q=vec3(p.x*.62,y*.40,p.z*.62)+gKy;
    q.xz+=(texture(uN,q*.6).rg-.5)*.10;
    gN=texture(uN,q).r;gM=texture(uN,q*vec3(3.6,1.05,3.6)+.31).g;
    d=(w-r)*2.3+(gN-.60)*(1.15+t*.75)+(gM-.5)*(.95+t*.55);
    d-=smoothstep(tep-.42,tep+.06,y+(gN-.6)*.5)*1.25+gSo+(1.-smoothstep(-.10,.05,y))*4.;
    return d*1.25;
  }
  if(gK==4){ // toplanır, içi kaynar, dağılır
    float r=length(p*vec3(1.,1.1,1.));
    if(gB-r+.845-gSo<-.34)return -.6;
    gQ=q=p*vec3(.40,.26,.34)+gKy;
    q+=(texture(uN,q*.5+.13).rgr-.5)*.20;
    gN=texture(uN,q).r;gM=texture(uN,q*2.5+.31).g;
    return (gB-r)*1.0+(gN-.60)*1.25+(gM-.5)*.34-gSo;
  }
  if(gK==5){ // havai fişek: is karası kütle; yükselirken kaynar, yarıklarından kızıl ateş görünür
    float r=length(p*gOl);
    if((gB-r)*.95+gEs<-.34)return -.6;
    q=p*gIb+gKy;
    q+=(texture(uN,q*.55+.13).rgr-.5)*.21;
    gN=texture(uN,q).r;gM=texture(uN,q*2.6+.31).g;gQ=q;
    return (gB-r)*.95+(gN-.62)*(1.36+gYa)+(gM-.5)*(.34+gYa*.30)-gSo;
  }
  float r=length(p);
  if((gB-r)*.95+gEs<-.34)return -.6;
  q=p*gIb+gKy;
  q+=(texture(uN,q*.55+.13).rgr-.5)*.16;
  gN=texture(uN,q).r;gM=texture(uN,q*2.6+.31).g;gQ=q;
  return (gB-r)*.95+(gN-.62)*1.12+(gM-.5)*.30-gSo;
}
void main(){
  float t=vI.x,so=vO*(1.-smoothstep(.84,1.,t));if(so<=0.)discard;
  float a2=dot(vRd,vRd),b2=dot(vL,vRd),c2=dot(vL,vL)-1.;
  float ds=b2*b2-a2*c2;if(ds<=0.)discard;ds=sqrt(ds);
  float s0=(-b2-ds)/a2,s1=(-b2+ds)/a2,sd=vI.w;
  int K=int(vI.z+.5),k=gK=int(vI.y+.5);
  if(k==5){
    gYa=smoothstep(.28,.85,t);gOl=vec3(1.+gYa*.22,.93-gYa*.08,1.+gYa*.22);
    gB=.31+.40*(1.-exp(-15.*t))+t*.14;gIb=.36/gB;gSo=smoothstep(.48,1.03,t)*1.10;
    gEs=.68+gYa*.42-gSo;gKy=sd-vec3(0.,t*.42,0.);
  }else if(k==0){
    gB=.34+.50*(1.-exp(-8.*t))+t*.10;gIb=.33/gB;gSo=smoothstep(.42,1.08,t)*.95;
    gEs=.576-gSo;gKy=sd-vec3(0.,t*.16,0.);
  }else if(k==1){
    gUc=1.-exp(-11.*t);gSo=smoothstep(.10,.75,t)*.55;gEs=t*t*.75;gKy=vec3(-gUc*.75-t*.12,0.,0.)+sd;
  }else if(k==2){
    gB=.30+.62*(1.-exp(-3.4*t));gIb=1./gB;gSo=t*t*.55;gEs=.452-gSo;gOl=vec3(.36,.22,.36)*gIb;gKy=sd+vec3(t*.10,-t*.16,t*.05);
  }else if(k==3){
    float u=min(t*1.32,1.);gUc=1.10*(1.-pow(1.-min(u*1.9,1.),3.))-.55*smoothstep(.52,1.,t);
    gYa=smoothstep(0.,.2,t)*.34;gSo=smoothstep(.40,1.,t)*.85;gKy=vec3(0.,-(t*1.5-t*t*.75),0.)+sd;
  }else if(k==4){
    gB=.35+.50*smoothstep(0.,.35,t);gSo=smoothstep(.70,1.,t)*.95+(1.-smoothstep(0.,.22,t))*.7;gKy=sd+vec3(t*.22,-t*.05,t*.12);
  }
  // Türe göre adım: ince sis ve sütun azla yetinir. Boşlukta çift adım atılır, güneş örneği iki adımda bir alınır
  int nA=k==2?uAdim*2/5:k==3?uAdim*5/8:uAdim*3/4;
  float h=(s1-s0)/float(nA),isk=1.;bool yeni=true;
  vec3 p=vL+vRd*(s0+h*serp()),dp=vRd*h;float ad=length(dp);
  vec3 C=vec3(0.);float T=1.;
  bool soguk=K==${SU}||K==${BULUT}||k==2;
  float isi=soguk?-9.:k==5?.98*exp(-t*10.)+1.35*exp(-t*60.)+.86*exp(-t*2.35):k==1?1.35*exp(-t*3.4):K==1?1.30*exp(-t*3.2)+1.1*exp(-t*15.):1.38*exp(-t*3.7)+1.15*exp(-t*13.);
  float yog=k==3?9.*(1.-.5*t):k==4?8.:(k==2?4.2:12.)*(1.-.62*t);
  // Bulutun içinde çakan ışık
  float cak=k==4?smoothstep(.35,.5,t)*pow(texture(uN,vec3(uT*1.9,.3,sd)).g,2.)*2.4:0.;
  // Kara kütlenin içinde sırayla patlayan renkli barut: yerleri tohumdan (JS'teki havaiIc ile aynı), ışığı dumanı içeriden aydınlatır
  vec4 L0=vec4(0.),L1=vec4(0.);vec3 R0=vec3(0.),R1=vec3(0.);
  if(k==5&&sd>=0.){for(int j=0;j<4;j++){float tj=.055+.052*float(j),y=t-tj;if(y<0.||y>.16)continue;float a=sd+float(j)*2.4;vec4 q=vec4(cos(a)*.44,-.12+.17*float(j),sin(a)*.30,exp(-y*26.)*min(y*90.,1.));vec3 c=cB[j==0?8:j==1?9:j==2?10:7]*(j==2?.62:1.);if(j%2==0){L0=q;R0=c;}else{L1=q;R1=c;}}}
  bool ic0=L0.w>0.,ic1=L1.w>0.;
  // Renkli barut: çekirdeği akkor, gövdesi kendi renginde, kenarı baştan kızıl; soğudukça kızıla döner ve ana ateşe karışır
  vec3 rA=cA[K],rB=cB[K],rC=cC[K];bool renkli=k==5&&K>${KIZIL};
  if(renkli){float y=smoothstep(.13,.42,t),sr=1.-3.1*y*(1.-y);rA=mix(mix(rB*1.15,rA,.30+.70*exp(-t*26.)),cA[${KIZIL}],y)*sr;rB=mix(rB,cB[${KIZIL}],y)*sr;rC=mix(rC,cC[${KIZIL}],.45+.55*y)*sr;isi+=.30*exp(-t*18.);}
  vec3 rOrta=rB*1.15,rUst=rA*vec3(1.05,K==1||K>8?1.:.84,K==1||K>8?1.05:.34);
  for(int i=0;i<nA;i++,p+=dp){
    if(k==3&&length(p.xz)>.98)continue;
    float d=sekil(p);
    if(d<-.34){i++;p+=dp;yeni=true;continue;}
    if(d>0.){
      float n=gN,m=gM,f=texture(uN,gQ*6.1+.7).g;d+=(f-.5)*.16;
      if(yeni){float g=sekil(p+vSun*.20);isk=exp(-max(g,0.)*(k==3?3.0:4.6))*(.55+.45*smoothstep(-.35,.25,d-g+.1));}yeni=!yeni;
      if(d<=0.)continue;
      float o=min(d*2.7,1.),al=1.-exp(-o*yog*ad);
      vec3 du=mix(cD[K],cE[K],isk*.92+.06),at=vec3(0.);
      if(!soguk){
        float H=k==5?isi*(.52+min(d,.62)*1.75)-(n-.53)*3.0-(m-.5)*1.45-(f-.5)*.75-t*.20:isi*(.86+min(d,.6)*.95)-(n-.52)*2.1-(m-.5)*.85-(f-.5)*.55-t*.25;
        if(renkli)H=isi*(.66+min(d,.7)*1.10)+smoothstep(.95,.1,length(p))*.30*exp(-t*6.)-(n-.525)*6.2-(m-.5)*2.4-(f-.5)*.5-t*.2;
        at=mix(mix(rC*smoothstep(.20,.50,H),rOrta,smoothstep(.34,.86,H)),rUst,smoothstep(.80,1.55,H));
        at+=vec3(1.1,1.05,.95)*smoothstep(1.75,2.6,H);
        du=mix(du,du*.2,smoothstep(.22,.55,H));
      }else if(k==4)at=(cB[K]*.5+cA[K]*.25)*cak*smoothstep(.62,.28,n)*(1.-isk*.5);
      if(ic0||ic1){
        vec3 ic=vec3(0.);
        if(ic0){vec3 u0=p-L0.xyz;ic+=R0*(L0.w/(1.+dot(u0,u0)*26.));}
        if(ic1){vec3 u1=p-L1.xyz;ic+=R1*(L1.w/(1.+dot(u1,u1)*26.));}
        at+=ic*((1.35-n*.9)*2.6);
      }
      C+=T*al*(du+at);T*=1.-al;
      if(T<.05)break;
    }
  }
  float A=(1.-T);if(A<.004)discard;
  C=1.-exp(-C*(k==3?1.5:1.25));
  oR=vec4(C*so,A*so);
#ifdef TAMPON
  oD=derin(gl_FragCoord.z,oR.a);
#endif
}`;

// ================= ALEV: suyun, güvertenin üstünde yanan ateş =================
// aP merkez + doğuş · aE yön, yarı boy (x), yarı en (z), yükseklik · aB ömür, tohum, güç, tür (0 su, 1 gemi, eksi: gemi izi)
// Gemi izi: uç uca eklenen dilimler tek bir ateş şerididir; tohum = izdeki yol (m), tür = -1/hız, y ve güç = iki ucun eğimi (güç > 2: isabet şeridi, ömrü yol boyunca kısalır).
// Güllenin düştüğü yerde (yol 9 m) en geniş ve en yüksek; gemiye doğru incelir. Uca doğru yaşlanır, adacıklara bölünüp söner
const IZ_EN = 1.7, IZ_BOY = .55, IZ_YOL = 17, izAcik = yol => Math.exp(-Math.max(yol, 0) / IZ_YOL);
const ALEV_VS = `
in vec4 aP,aE,aB;uniform float uT;uniform vec3 uYon;
out vec3 vL;flat out vec3 vRd;flat out vec4 vI,vE,vW;flat out vec2 vT;out float vZ;flat out float vZd;
void main(){
  float yas=uT-aP.w;if(yas<0.||yas>=aB.x)${YOK}
  float c=cos(aE.x),s=sin(aE.x);mat3 D=mat3(c,0.,-s,0.,1.,0.,s,0.,c);
  vL=vec3(position.x*aE.y,(position.y*.5+.5)*aE.w,position.z*aE.z);
  vRd=transpose(D)*-uYon;
  vW=vec4(aP.xz,c,s);vT=vec2(aP.y,aB.z-(aB.z>2.?4.:0.));vec3 yer=aP.xyz;
  if(aB.w<0.){ // iz: komşu dilimler aynı eğik kenarı paylaşır; hacim bakış yönünde uzatılır, her pikseli tek dilim çizer
    vec2 e=vRd.xz/vRd.y;yer.y=.1;vL.z+=position.z>0.?-min(0.,e.y*aE.w):-max(0.,e.y*aE.w);
    vL.x+=vL.z*mix(vT.x,vT.y,position.x*.5+.5);vL.xz+=vL.y*e;
  }
  vI=vec4(yas,aB.xyz);vE=vec4(aE.yzw,aB.w);
  vec4 o=projectionMatrix*viewMatrix*vec4(yer+D*vL,1.);
  vZ=o.z*.5+.5;vec4 q=projectionMatrix*viewMatrix*vec4(-uYon,0.);vZd=q.z*.5;
  gl_Position=o;
}`;
const ALEV_FS = HASSAS + `
in vec3 vL;flat in vec3 vRd;flat in vec4 vI,vE,vW;flat in vec2 vT;in float vZ;flat in float vZd;
uniform float uT;uniform int uAdim;uniform sampler3D uN;uniform vec3 cA[${NR}],cB[${NR}],cC[${NR}];${CIKIS}
${SERPME}
void main(){
  float yas=vI.x,L=vI.y,sd=vI.z,H=vE.z;bool gemi=vE.w>.5,iz=vE.w<0.;
  vec3 iv=1./vRd,s2=vec3((vRd.x>0.?vE.x:-vE.x)-vL.x,-vL.y,(vRd.z>0.?vE.y:-vE.y)-vL.z)*iv;
  float S=iz?s2.y:min(s2.y,min(s2.x,s2.z));if(S<=.02)discard;
  int N=uAdim*2/3;float h=S/float(N),T=1.,z=-1.;
  vec3 p=vL+vRd*h*serp(),dp=vRd*h,C=vec3(0.);
  float ac=(1.-exp(-yas*(gemi?.9:2.6))),so=smoothstep(L,L-1.3,yas)*vI.w;
  float ho=vE.x,ac0=iz?exp(-max(sd-ho,0.)/${IZ_YOL}.):1.,iH0=(1.+${IZ_BOY}*ac0)/H,en0=vE.y/(1.+${IZ_EN}*ac0),eK=vI.w>2.?vE.w-(sd>11.?.055:0.):0.;
  vec2 eg=iz?vec2(-.34,.0):gemi?vec2(.30-.72*(vE.w-1.),.06):vec2(.42,.10),iVe=1./vE.xy;float iAc=1./(.30+.70*ac);
  for(int i=0;i<N;i++,p+=dp){
    float v=p.y/H,M,za=yas;vec3 tn=vec3(1.);vec3 f1=vec3(sd),f2=vec3(sd*2.);
    vec2 q=p.xz-eg*p.y*(.4+v);
    if(iz){
      float xs=(p.x+ho-p.z*vT.x)/max(2.*ho+p.z*(vT.y-vT.x),ho*.3)*2.*ho-ho+.34*p.y*(.4+v),yl=xs+sd;
      float ac1=exp(-max(yl,0.)/${IZ_YOL}.),za0=yas+(ho-xs)*-vE.w,k=clamp(za0/(L+eK*xs),0.,1.);
      k=mix(k,k*k*k,min(ac1*1.6,1.));float sk=smoothstep(1.,.86,k),m2=.76+.38*ac1-k*.50;
      if(m2*sk<=-.05)continue;
      v=p.y*iH0/(1.+${IZ_BOY}*ac1);
      float en=en0*(1.+${IZ_EN}*ac1)*mix(.42,1.,smoothstep(0.,.72,za0))*sqrt(clamp(yl/9.,.001,1.));
      if(((1.-max(0.,abs(p.z)-.60*(2.+en*.26))/en)*1.4+1.60-k*k*1.5)*sk<=-.05)continue;
      vec2 w=vW.xy+vec2(vW.z*p.x+vW.w*p.z,vW.z*p.z-vW.w*p.x)-vec2(.24,.10)*p.y*(.4+v);
      float g=texture(uN,vec3(w*.055,.37)).r-.60;
      M=min((1.-abs(p.z+g*(2.+en*.26))/en)*1.4+g*3.1+.36-k*k*1.5,m2)*sk;tn=mix(vec3(1.15,.98+.22*ac1,.72+.3*ac1),vec3(1.2,.70,.38),min(k*1.6,1.));
      q=w;za=uT;f1=f2=vec3(.13,0.,.41);
    }else{
      float r=length(q*iVe);if(r>1.15||((1.-r*iAc)*1.45+.92)*so<=-.05)continue;
      M=min((1.-r*iAc)*1.45+(texture(uN,vec3(q*.046,sd+yas*.03)).r-.60)*2.3,.85)*so;
    }
    if(M<=-.05)continue;
    float n=texture(uN,vec3(q.x*.085,p.y*.050-za*.58,q.y*.085)+f1).r;
    float f0=M*(1.05-v*.55)+(n-.60)*2.7*(.25+v)-v*.72-.08;
    if(f0+.575*abs(.20+v)<=0.)continue;
    float m=texture(uN,vec3(q.x*.20,p.y*.115-za*1.12,q.y*.20)+f2).g;
    float f=f0+(m-.50)*1.15*(.20+v);
    if(f<=0.)continue;
    float al=1.-exp(-min(f*2.6,1.)*1.15*h);
    float I=f*1.75+.34-v*.55+(m-.5)*.5;
    vec3 c=mix(cC[0]*smoothstep(.05,.45,I),cB[0],smoothstep(.30,.85,I));
    c=mix(c,cA[0]*vec3(1.1,.95,.55),smoothstep(.80,1.45,I));
    C+=T*al*c*tn*1.5;T*=1.-al;
    if(z<0.&&T<.80)z=h*float(i);
    if(T<.03)break;
  }
  float A=1.-T;if(A<.006)discard;
  if(z<0.)z=S*.7;
  C=1.-exp(-C*1.5);
  oR=vec4(C,A*(iz?.88:.72));z=clamp(vZ+vZd*z,0.,1.);
#ifdef TAMPON
  oD=derin(z,oR.a);
#else
  gl_FragDepth=z;
#endif
}`;

// ================= PARÇA =================
// 0 kıvılcım · 1 duman · 2 ışık · 3 yıldız · 4 su halkası · 5 suya düşen ışık · 6 kıymık · 7 damla · 9 köpük lekesi
// 10 suda gezen elektrik · 11 suya düşen gölge · 12 yanan yağ · 13 karanlık perde · 14 cam/çelik kırığı
const PARCA_VS = `
in vec4 aP,aV,aS,aR,aC,aD;uniform float uT;uniform vec3 uSag,uYuk,uYon;
out vec2 vU;out vec4 vC;out vec4 vK;
void main(){
  float yas=uT-aP.w,t=yas/aV.w;
  if(yas<0.||t>=1.)${YOK}
  int k=int(aR.w+.5);
  float dr=aS.z,e=dr>.001?(1.-exp(-dr*yas))/dr:yas;
  vec3 m=aP.xyz+aV.xyz*e;m.y-=.5*aS.w*yas*yas;
  vec3 v=aV.xyz*exp(-dr*yas);v.y-=aS.w*yas;
  float b=mix(aS.x,aS.y,k==1||k==4||k==12?1.-pow(1.-t,2.4):t);
  vec2 q=position.xy;vec3 w;
  if(k==4||k==5||k==9||k==10||k==11||k==12){float c=cos(aR.x),s=sin(aR.x);vec2 z=q*vec2(1.,aD.w>0.&&k!=4?aD.w:1.);z=vec2(z.x*c-z.y*s,z.x*s+z.y*c)*b;w=vec3(m.x+z.x,m.y,m.z+z.y);}
  else if(k==0||k==7){
    vec2 y=vec2(dot(v,uSag),dot(v,uYuk));float L=length(y);y=L>.01?y/L:vec2(0.,1.);
    float boy=b+min(L*aR.x,11.);vec2 z=y*q.y*boy+vec2(-y.y,y.x)*q.x*b;
    w=m-(uSag*y.x+uYuk*y.y)*boy*.5+uSag*z.x+uYuk*z.y;
  }else{float r=aR.x+aR.y*yas,c=cos(r),s=sin(r);vec2 z=k==6?q*vec2(.17,1.):k==13?q*vec2(1.,aD.w):q;
    if(k==14)z*=vec2(.35+.65*abs(cos(aR.y*yas*1.7)),1.); // havada takla atar
    z=vec2(z.x*c-z.y*s,z.x*s+z.y*c)*b;w=m+uSag*z.x+uYuk*z.y;}
  if((k==0||k==6||k==7||k==14)&&m.y<.1&&aS.w>0.)${YOK}
  vU=q*2.;vC=vec4(mix(aC.rgb,aD.rgb,smoothstep(0.,1.,t)),aC.w);vK=vec4(aR.w,t,aR.z,b);
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}`;
const PARCA_FS = HASSAS + `
in vec2 vU;in vec4 vC;in vec4 vK;uniform sampler3D uN;uniform float uT;uniform vec2 uG2;out vec4 oR;
float cizgi(vec3 q,float e){float n=texture(uN,q).r+(texture(uN,q*2.7+.4).g-.5)*.16;return smoothstep(e,0.,abs(n-.56));}
void main(){
  int k=int(vK.x+.5);float t=vK.y,sd=vK.z,r=length(vU);
  if(k==0){
    float y=vU.y*.5+.5,en=mix(.18,1.,y*y),x=abs(vU.x)/en;
    float a=smoothstep(1.,0.,x)*smoothstep(0.,.75,y)*smoothstep(1.,.93,y),s=1.-smoothstep(.45,1.,t);
    vec3 c=vC.rgb*a*s*vC.a;c+=vec3(1.,.95,.85)*pow(a,3.)*(1.-t)*(1.-t)*.8*vC.a;
    oR=vec4(c,a*s*.25);return;
  }
  if(r>1.&&k!=6&&k!=7&&k!=14)discard;
  if(k==1){
    vec3 q=vec3(vU*.17+sd,sd*3.+t*.12);float n=texture(uN,q).r,m=texture(uN,q*2.2).g;
    float d=(1.-r)*.95+(n-.6)*1.15+(m-.5)*.25-t*t*.7;if(d<=0.)discard;
    float g=texture(uN,q+vec3(uG2*.045,0.)).r,l=clamp(.5+dot(vU,uG2)*.38+(n-g)*3.2,.10,1.15);
    float a=clamp(d*2.6,0.,1.)*vC.a*smoothstep(0.,.08,t)*(1.-smoothstep(.50,1.,t));
    oR=vec4(vC.rgb*l*a,a);return;
  }
  if(k==2){float a=pow(1.-r,2.6)*(1.-t)*(1.-t);oR=vec4(vC.rgb*a*vC.a,0.);return;}
  if(k==3){
    float a=atan(vU.y,vU.x)/6.2832;
    float n=texture(uN,vec3(a*3.,sd,sd*2.)).r*.6+texture(uN,vec3(a*7.,sd*2.,.3)).g*.5;
    float ucu=.18+pow(clamp(n-.18,0.,1.),2.6)*2.1,f=(1.-t),i=smoothstep(ucu,0.,r)*1.3+pow(1.-r,5.)*1.5;
    oR=vec4(mix(vC.rgb,vec3(1.3,1.25,1.15),smoothstep(.35,0.,r))*i*f*f*vC.a,0.);return;
  }
  if(k==4){
    float n=texture(uN,vec3(vU*.42+sd,t*.35)).r,m=texture(uN,vec3(vU*vK.w*.055+sd,t*.5)).g*.55+texture(uN,vec3(vU*vK.w*.135+sd*2.,t*.8)).g*.45;
    float en=.09+.13*t,y=.76+(n-.6)*.42;
    float al=smoothstep(en,0.,abs(r-y))*smoothstep(.40,.66,(1.-m)+(n-.6)*.35+.04-.10*t)*vC.a*(1.-t)*(1.-t)*smoothstep(0.,.06,t);
    oR=vec4(vC.rgb*al,al*.85);return;
  }
  if(k==9){
    float n=texture(uN,vec3(vU*.42+sd,t*.3)).r,m=texture(uN,vec3(vU*vK.w*.050+sd,t*.4)).g*.55+texture(uN,vec3(vU*vK.w*.125+sd*2.,t*.7)).g*.45;
    float al=smoothstep(.0,.7,(1.-r)+(n-.62)*1.3-t*.25)*smoothstep(.36,.62,(1.-m)+(1.-t)*.14)*(1.-t)*smoothstep(0.,.05,t)*vC.a;
    oR=vec4(vC.rgb*al,al*.9);return;
  }
  if(k==10){ // geminin altından dışa doğru dallanan, yer değiştiren elektrik
    float ka=floor(uT*17.),a=atan(vU.y,vU.x),on=.25+1.05*min(t*4.,1.),z=smoothstep(on,on-.5,r)*smoothstep(1.,.45,r)*smoothstep(.04,.22,r);
    vec3 q=vec3(cos(a),sin(a),0.)*(.30+.16*r)+vec3(0.,0.,r*.24+ka*.137+sd);q.xy+=(texture(uN,vec3(vU*.9,ka*.31+sd)).rg-.5)*.14;
    vec3 q2=vec3(cos(a),sin(a),0.)*(.52+.30*r)+vec3(.3,.1,r*.42+ka*.211+sd*2.);q2.xy+=(texture(uN,vec3(vU*1.6,ka*.17+sd)).rg-.5)*.16;
    float c=cizgi(q,.022)+cizgi(q2,.020)*.55*smoothstep(.15,.5,r),hal=cizgi(q,.17)*.20;
    float f=.55+.45*step(.35,fract(ka*.618+sd));
    vec3 i=vC.rgb*(c+hal)+vec3(1.)*c*c*.5+vC.rgb*pow(1.-r,2.)*.38*(1.-t);
    oR=vec4(i*z*(1.-t)*f*vC.a,0.);return;
  }
  if(k==11){ // yukarıdan gelen kütlenin gölgesi: büyüdükçe koyulaşır, ortası kızarır
    float n=texture(uN,vec3(vU*.45+sd,uT*.10)).r;
    float a=smoothstep(1.,.30,r+(n-.6)*.55)*smoothstep(0.,.25,t)*vC.a;
    float ko=pow(max(1.-r,0.),2.)*pow(t,4.);
    float pa=texture(uN,vec3(vU*vec2(.5,1.7)*vK.w*.022+sd,uT*.5)).g;oR=vec4(vec3(.003,.013,.018)*a+vC.rgb*ko*smoothstep(.36,.70,pa)*.62,a);return;
  }
  if(k==12){ // suya yayılan yağ: koyu film, içinde akkor damarlar
    vec2 p=vU*vK.w*.5;float n=texture(uN,vec3(p*vec2(.030,.062)+sd,uT*.035)).r,m=texture(uN,vec3(p*vec2(.07,.16)+sd,uT*.10)).g;
    float d=(1.-r)*1.2+(n-.60)*1.5-smoothstep(.62,1.,t)*.8;float a=smoothstep(0.,.22,d)*(1.-smoothstep(.75,1.,t));if(a<.005)discard;
    float da=smoothstep(.09,.0,abs(n-.60+(m-.5)*.22))*.55*smoothstep(.15,.7,d);
    float s=(1.-smoothstep(.35,.95,t));
    oR=vec4(mix(vec3(.010,.018,.018),vC.rgb*(.10+.10*m),.6*s*smoothstep(.1,.8,d))*a+vC.rgb*da*a*s*(.6+.5*m),a*.72)*vec4(vec3(vC.a),vC.a);return;
  }
  if(k==13){ // sahnenin üstüne inen bulut gölgesi
    float n=texture(uN,vec3(vU*.55+vec2(uT*.03,0.)+sd,uT*.02)).r;
    float a=smoothstep(.98,.05,r+max(n-.58,-.2)*.55)*smoothstep(1.,.8,r)*smoothstep(0.,.32,t)*(1.-smoothstep(.70,1.,t))*vC.a;
    oR=vec4(vC.rgb*a,a);return;
  }
  if(k==6){float x=abs(vU.x),y=abs(vU.y);if(x+y*.35>1.)discard;float a=1.-smoothstep(.75,1.,t);oR=vec4(vC.rgb*(.7+.5*vU.x)*a*vC.a,a*vC.a);return;}
  if(k==14){ // köşeli kırık: bir kenarı parlar
    float x=vU.x,y=vU.y;if(y>1.-abs(x)*1.7||y<-.75+x*.4||abs(x)>.62)discard;
    float ke=smoothstep(.18,0.,1.-abs(x)*1.7-y)+smoothstep(.16,0.,y+.75-x*.4),a=(1.-smoothstep(.6,1.,t))*vC.a;
    oR=vec4(vC.rgb*(.42+.35*x+ke*.9)*a,a*(.55+.45*ke));return;
  }
  float a=smoothstep(1.,.2,abs(vU.x))*smoothstep(-1.,-.2,vU.y)*smoothstep(1.,.7,vU.y)*vC.a*(1.-smoothstep(.6,1.,t));
  oR=vec4(vC.rgb*a,a);
}`;

// ================= GÜLLE: beş mühimmatın uçuşu =================
// aP çıkış + doğuş · aV varış + süre · aE yay, renk, tohum, yarıçap · aB tür (0 kızgın, 1 elektrik, 2 su), alev sn, iz sn, öne alma
const YOL = `
in vec4 aP,aV,aE,aB;uniform float uT;uniform vec3 uSag,uYuk,uYon;
vec3 yol(float k){return mix(aP.xyz,aV.xyz,k)+vec3(0.,4.*aE.x*k*(1.-k),0.);}
vec2 teget(float k){vec3 v=aV.xyz-aP.xyz+vec3(0.,4.*aE.x*(1.-2.*k),0.);return normalize(vec2(dot(v,uSag),dot(v,uYuk))+1e-4);}`;
const KUYRUK_VS = YOL + `
uniform sampler3D uN;
out vec3 vQ;out vec4 vI;flat out vec4 vB;out vec2 vD;out float vS;
void main(){
  float t=uT-aP.w,ft=aV.w,a0=max(0.,t-ft),a1=min(t,aB.z);
  if(t<=0.||a0>=a1)${YOK}
  float u=position.y+.5,yas=mix(a0,a1,u*u),k=clamp((t-yas)/ft,0.,1.),Rr=aE.w;
  vec2 d=teget(k);
  float w=Rr*(1.25+2.0*(1.-exp(-1.5*yas))),x=position.x*2.;
  vec3 m=yol(k)+uYon*3.+vec3(.9,1.1,0.)*yas;
  if(aB.w>.5){ // kızgın kara duman: havada asılı kalır, kabarır, kendi içinde kıvrılır ve yükselir
    float l=k*length(aV.xyz-aP.xyz),g=1.-exp(-yas*1.3);vec3 e=textureLod(uN,vec3(l*.012,aE.z,yas*.10),0.).rgb,f=textureLod(uN,vec3(l*.034,aE.z*2.,yas*.16),0.).rgb;
    m+=uYuk*((e.r-.6)*26.+(f.g-.5)*9.+2.4)*g+uSag*((e.g-.5)*14.+(f.r-.6)*9.)*g;w=Rr*(1.25+5.2*(1.-exp(-1.15*yas)))*(.70+.9*f.b);
  }
  m+=(uSag*-d.y+uYuk*d.x)*x*w-(uSag*d.x+uYuk*d.y)*(yas<.001?-Rr*.2:0.);
  vQ=vec3(x*w,k*length(aV.xyz-aP.xyz),yas);vI=vec4(aE.yz,Rr,w);vB=aB;vD=d;vS=t>ft?(1.-k)*length(aV.xyz-aP.xyz)/(Rr*6.*min(1.,(t-ft)*9.)+.01):1.;
  gl_Position=projectionMatrix*viewMatrix*vec4(m,1.);
}`;
const KUYRUK_FS = HASSAS + `
in vec3 vQ;in vec4 vI;flat in vec4 vB;in vec2 vD;in float vS;uniform sampler3D uN;uniform float uT;uniform vec2 uG2;
uniform vec3 cA[${NR}],cB[${NR}],cC[${NR}],cD[${NR}],cE[${NR}];out vec4 oR;
void main(){
  if(vS<=-.20)discard;
  int K=int(vI.x+.5);float sd=vI.y,yas=vQ.z,Rr=vI.z,x=vQ.x,y=vQ.y,w=vI.w,X=abs(x)/w,o=yas/vB.z,ol=1./max(Rr,.6);
  if(vB.w<=.5&&yas>=vB.y*1.25&&(o>=1.||(1.-X-o)*1.05+.675<=0.))discard;
  vec3 q=vec3(y*.058*ol,x*.085*ol,sd+yas*.16);q.xy+=(texture(uN,q*.6+.2).rg-.5)*.10;
  float n=texture(uN,q).r;
  vec2 g2=vec2(dot(uG2,vec2(-vD.y,vD.x)),dot(uG2,vD));
  vec3 C;float A;
  if(vB.w>.5){
    vec3 z=vec3(y*.040,x*.062,sd+yas*.12);z.xy+=(texture(uN,z*.55+.2).rg-.5)*.16;
    float a=texture(uN,z).r,b=texture(uN,z*2.7+.3).g,a2=texture(uN,z+vec3(g2.y*.05,g2.x*.05,0.)).r;
    float e=(1.-X)*1.25+(a-.60)*2.1+(b-.5)*.75-o*1.25-.04,il=clamp(.36+x/w*g2.x*.46+(a-a2)*4.2+(b-.5)*.35,.03,1.15);
    A=smoothstep(0.,.62,e)*smoothstep(1.,.35,o)*smoothstep(.01,.12,yas)*.80;
    C=(mix(mix(vec3(.016,.013,.012),vec3(.085,.075,.068),o),mix(vec3(.27,.235,.205),vec3(.47,.43,.39),o),il)+vec3(1.05,.30,.04)*exp(-yas*9.)*(.3+b)*.7)*A;
    // Alev: güllenin ardında yırtılan diller; düz çubuk değil, kopuk kopuk
    float fy=yas/vB.y;
    if(fy<=1.7){
      float hr=.45+1.5*smoothstep(.40,.74,texture(uN,vec3(y*.030,sd*1.7,uT*.6)).r);
      vec3 u=vec3(x*.085,yas*2.1-uT*1.5,sd*2.);u.x+=(texture(uN,vec3(y*.05,sd,uT*.9)).g-.5)*.22;
      float p=texture(uN,u).r,q2=texture(uN,u*2.4+.4).g,H=(1.-X*w/(Rr*(2.35-.95*fy)*hr))*.90+(p-.58)*2.7+(q2-.5)*1.3-fy*.95+.16;
      vec3 at=cC[K]*smoothstep(.02,.40,H)*1.25+cB[K]*smoothstep(.36,1.0,H)+cA[K]*smoothstep(1.05,1.75,H)*.75;
      float ko=smoothstep(.02,.40,H);C=C*(1.-ko*.85)+(1.-exp(-at*1.3))*ko;A=max(A*(1.-ko*.5),ko*.6);
    }
  }else{
    float f=yas/vB.y;
    if(f>=1.25&&(o>=1.||(1.-X-o)*1.05+(n-.60)*1.25+.175<=0.))discard;
    float m=texture(uN,q*2.5+.3).g,ds=(1.-X)*1.05+(n-.60)*1.25+(m-.5)*.34-o*1.05;
    float n2=texture(uN,q+vec3(g2.y*.05,g2.x*.05,0.)).r,isk=clamp(.42+x/w*g2.x*.38+(n-n2)*3.4,.06,1.1);
    float ad=smoothstep(0.,.55,ds)*(1.-o)*smoothstep(.0,.10,yas)*(vB.x>.5?.42:.66);
    C=mix(cD[K],cE[K],isk)*ad;A=ad;
    if(f<1.25){
      float hr=vB.w>0.?mix(1.,.35+1.7*smoothstep(.42,.74,texture(uN,vec3(y*.035,sd*1.7,uT*.35)).r),vB.w*smoothstep(.05,.3,f)):1.;
      float wf=Rr*mix(1.18,.34,pow(min(f,1.),.8))*hr,Xf=abs(x+(texture(uN,vec3(y*.10*ol,sd,uT*1.4)).g-.5)*Rr*1.5*f)/wf;
      vec3 r=vec3(x/Rr*.19,yas*3.1-uT*2.2,sd*2.);
      float a=texture(uN,r).r,b=texture(uN,r*vec3(2.3,1.7,1.)+.4).g;
      float H=(1.-Xf)*.95+(a-.55)*(.7+f*1.7)+(b-.5)*(.35+f*.6)-f*.95+.42;
      vec3 at=cC[K]*smoothstep(.05,.35,H)+cB[K]*smoothstep(.25,.75,H)+cA[K]*smoothstep(.75,1.35,H);
      at=1.-exp(-at*1.35);float ko=smoothstep(.05,.45,H);
      if(vB.x>1.5){at=mix(cD[K],vec3(1.),smoothstep(.2,1.1,H));C=mix(C,at*ko,ko);A=max(A,ko*.9);}
      else{C=C*(1.-ko*.8)+at;A=max(A*(1.-ko),ko*.55);}
    }
  }
  float so=smoothstep(.05,1.,vS+(n-.6)*.6);C*=so;A*=so;
  if(A<.003&&dot(C,C)<1e-5)discard;
  oR=vec4(C,A);
}`;
const GULLE_VS = YOL + `
out vec2 vU;flat out vec4 vI;flat out vec4 vB;flat out vec3 vD;
void main(){
  float t=uT-aP.w,k=t/aV.w;
  if(t<0.||k>=1.)${YOK}
  vec3 m=yol(k)+uYon*7.;float b=aE.w*3.4;vU=position.xy*2.*3.4;
  vI=vec4(aE.yz,aE.w,t);vB=aB;vD=vec3(teget(k),k*length(aV.xyz-aP.xyz));
  gl_Position=projectionMatrix*viewMatrix*vec4(m+(uSag*position.x+uYuk*position.y)*2.*b,1.);
}`;
const GULLE_FS = HASSAS + `
in vec2 vU;flat in vec4 vI;flat in vec4 vB;flat in vec3 vD;uniform sampler3D uN;uniform vec3 uG3;uniform float uT;
uniform vec3 cA[${NR}],cB[${NR}],cC[${NR}],cD[${NR}],cE[${NR}];out vec4 oR;
void main(){
  float r=length(vU);if(vB.w<=.5&&r>=3.4)discard;
  int K=int(vI.x+.5);float t=vI.w,sd=vI.y,on=dot(vU,vD.xy);vec2 d=vD.xy;
  float h=exp(-max(r-.95,0.)*2.1)*(.62+.38*smoothstep(-1.2,1.2,on))*(1.-smoothstep(2.2,3.4,r));if(vB.w>.5)h*=.50;
  vec3 C=(cB[K]*.55+cA[K]*.10)*h*h*(vB.x>1.5?.35:1.);float A=0.;
  if(vB.x>.5&&vB.x<1.5&&r>=.8&&r<3.1){ // elektrik topunun çevresinde dolaşan ince kıvılcım
    float a=atan(vU.y,vU.x)/6.2832,ka=floor(uT*24.);
    float n=texture(uN,vec3(a*2.+ka*.37,r*.13,sd+ka*.11)).r,c=smoothstep(.030,0.,abs(n-.56))*smoothstep(3.1,1.,r)*step(.8,r);
    C+=(cB[K]+vec3(.5))*c*.9;
  }
  if(vB.w>.5){
    vec2 u=vec2(on,dot(vU,vec2(-d.y,d.x)));u.x+=.35;vec2 g=u*vec2(u.x>0.?1.:.42,1.);
    if(r>=3.4&&length(g)>=3.395&&length(vU*1.25-d*.42)>=.92)discard;
    float a=texture(uN,vec3(u.x*.16+uT*2.3,u.y*.24,sd)).r,b=texture(uN,vec3(u.x*.42+uT*4.1,u.y*.55,sd*2.)).g;
    float H=(1.-length(g)/1.75)*1.35+(a-.58)*1.9+(b-.5)*1.0,ko=smoothstep(.02,.38,H);
    vec3 at=cC[K]*smoothstep(.02,.40,H)*1.25+cB[K]*smoothstep(.36,1.0,H)+cA[K]*smoothstep(1.05,1.75,H)*.8;
    C=C*.6+(1.-exp(-at*1.3))*ko;A=ko*.7;
    float ce=smoothstep(.92,.55,length(vU*1.25-d*.42))*smoothstep(.75,.35,b*.6+a*.4);C*=1.-ce*.88;A=max(A,ce*.9);
    if(K==7){float ck=smoothstep(1.05,.15,length(u-vec2(.42,0.))+(a-.55)*1.1);C+=vec3(1.05,.62,.24)*ck*ck*(.75+b*.7);}
    if(A<.003&&dot(C,C)<1e-5)discard;oR=vec4(C,A);return;
  }
  if(r>=3.4)discard;
  if(r<1.){
    float z=sqrt(1.-r*r);vec3 N=vec3(vU,z),ek=vec3(-d.y,d.x,0.);
    float a=t*-10.,c=cos(a),s=sin(a);vec3 q=N*c+cross(ek,N)*s+ek*dot(ek,N)*(1.-c);
    float bk=smoothstep(1.6,3.,vI.z),n=texture(uN,q*(.21+.22*bk)+sd).r,m=texture(uN,q*(.55+.5*bk)+sd*1.7).g,ke=smoothstep(1.,.93,r);vec3 y;
    if(vB.x>.5){
      float fr=pow(1.-z,1.7);
      y=cB[K]*(.35+fr*.95)+cA[K]*(pow(z,4.)*.9+smoothstep(.54,.80,n+m*.18)*.65);A=.75*ke;
    }else{
      float isk=max(dot(N,uG3),0.),pr=pow(max(dot(N,normalize(uG3+vec3(0.,0.,1.))),0.),26.);
      y=vec3(.055,.050,.048)*(.35+1.5*isk)*(.7+.6*m)+vec3(.55,.52,.48)*pr*.45;
      float ca=smoothstep(.075,.0,abs(n-.55+(m-.5)*.22))*(.6+.6*m),onu=smoothstep(-.35,1.,dot(N.xy,d));
      float H=ca*1.07+onu*onu*1.17*(.70+m*.5)+pow(1.-z,2.)*.34+bk*(.05+.55*smoothstep(.42,.70,m)+onu*.30);
      y+=cC[K]*smoothstep(.12,.45,H)+cB[K]*smoothstep(.35,.95,H)*.95+cA[K]*smoothstep(.95,1.6,H);A=ke;
    }
    y=1.-exp(-y*1.3);C=C*(1.-ke)+y*ke;
  }
  if(A<.003&&dot(C,C)<1e-5)discard;
  oR=vec4(C,A);
}`;

// ================= YILDIZ: havai fişeğin saçılan barut taneleri =================
// Kuyruk düz çizgi değil, tanenin gerçekten geçtiği yoldur: sürtünmeyle yavaşlar, ağırlıkla bükülür, geride kalan köz rüzgârla asılı kalır ve tane tane söner
// aP çıkış + doğuş · aV ilk hız + ömür · aE sürtünme, ağırlık, kuyruk sn, en · aC renk + güç · aD soğuyan renk + köz payı (0 düz çizgi, 1 tane tane)
const YILDIZ_DILIM = 15;
const YILDIZ_VS = `
in vec4 aP,aV,aE,aC,aD;uniform float uT;uniform vec3 uSag,uYuk,uYon;uniform sampler3D uN;
out vec4 vQ;out float vA,vG;flat out vec4 vC,vD;flat out vec3 vI;
void main(){
  float yas=uT-aP.w,L=aV.w,ku=aE.z,a0=max(0.,yas-L),a1=min(yas,ku);
  if(yas<=0.||a0>=a1)${YOK}
  float s=(position.y+.5)*${YILDIZ_DILIM}.,u=max(0.,s-1.)/${YILDIZ_DILIM - 1}.,on=s<.5?3.6:0.;
  float a=mix(a0,a1,u*(.45+.55*u)),e=yas-a,ex=exp(-aE.x*e),q=(1.-ex)/aE.x;
  vec3 m=aP.xyz+aV.xyz*q-vec3(0.,aE.y*(e-q)/aE.x,0.),v=aV.xyz*ex-vec3(0.,aE.y*q,0.);
  float hz=length(aV.xyz),yol=hz*q+aE.y*.5*e*e*.4;
  vec3 n=textureLod(uN,vec3(yol*.031,aP.w*3.1,a*.35),0.).rgr-.55;
  float ac=smoothstep(.10,.34,length(m-aP.xyz)/hz)*(aD.w<0.?smoothstep(14.,24.,length(m-aP.xyz)):1.); // çıkış noktası dumanın içindedir: taneler oradan fırlayarak görünür, tek noktadan açılan çiçek olmaz
  bool is=aD.w<0.;float g=1.-exp(-a*1.6);m+=vec3(1.5,(is?1.6:-1.4*a),.4)*a+(uSag*n.x*(is?9.:3.)+uYuk*(textureLod(uN,vec3(yol*.05,.3,aP.w*2.+a*.3),0.).g-.5)*(is?10.:3.5))*g*smoothstep(.1,.7,a/ku);
  vec2 d=vec2(dot(v,uSag),dot(v,uYuk));d=length(d)>.01?normalize(d):vec2(0.,-1.);
  float w=is?aE.w*(.22+1.25*(1.-exp(-a*2.0)))*(.62+.9*(n.z+.55)):aE.w*mix(1.-.65*a/ku,1.+.9*a/ku,aD.w);
  m+=(uSag*-d.y+uYuk*d.x)*position.x*2.*3.6*w+(uSag*d.x+uYuk*d.y)*on*w;
  vQ=vec4(position.x*7.2,on,a/ku,yol);vC=aC;vD=aD;vA=ac;vG=w;vI=vec3(yas/L,fract(aP.w*7.13+aV.x),yas);
  gl_Position=projectionMatrix*viewMatrix*vec4(m,1.);
}`;
const YILDIZ_FS = HASSAS + `
in vec4 vQ;in float vA,vG;flat in vec4 vC,vD;flat in vec3 vI;uniform sampler3D uN;uniform float uT;out vec4 oR;
void main(){
  float r=length(vQ.xy),a=vQ.z;if(r>3.6)discard;
  if(vD.w<0.){ // iz: yanan parçanın ardında kabaran is; başa yakın yeri parçanın ışığıyla kızarır
    float x=vQ.x/3.6,oMax=pow(max(1.-a,0.),.9)*vA*vC.a*(1.-smoothstep(3.,1.,vQ.y)*step(.01,vQ.y));
    if(oMax<.004||(1.-abs(x))*1.30-a*.70+.89<=0.)discard;
    float y=vQ.x*vG,b=texture(uN,vec3(vQ.w*.047,y*.052+vI.y,a*.30)).r,c=texture(uN,vec3(vQ.w*.125,y*.135,vI.y+a*.6)).g,e=(1.-abs(x))*1.30+(b-.60)*1.35+(c-.5)*.65-a*.70+.02;
    float o=smoothstep(0.,.55,e)*oMax;if(o<.004)discard;
    float il=clamp(.45+x*.4+(c-.5)*1.3+(.6-b)*1.6,.04,1.);
    oR=vec4((mix(vec3(.012,.010,.011),vec3(.15,.125,.12),il)+vC.rgb*exp(-a*11.)*(.2+c)*.8)*o,o);return;
  }
  float om=(1.-smoothstep(.55,1.,vI.x))*.8+.2*step(vI.x,1.);
  om*=1.-.55*smoothstep(.5,.8,vI.x)*step(.5,fract(sin(floor(vI.z*26.)+vI.y*91.)*43758.5)); // sönerken titrer
  float k=pow(max(1.-a,0.),1.35)*om*vC.a*vA;if(k<=1e-5)discard;
  float ck=exp(-r*r*2.4),ha=exp(-r*1.25)*smoothstep(3.6,2.,r),bas=exp(-a*9.),kz=vD.w*smoothstep(.04,.35,a);
  float cMax=max(max(vC.r,max(vC.g,vC.b)),max(vD.r,max(vD.g,vD.b))),taMax=1.+2.1*kz;
  if((cMax*(ck*mix(1.,.8,kz)+ha*.30*(bas*1.4+.35))*taMax+max(1.2,cMax)*ck*ck*(bas*.75+kz*.28*max(1.-a,0.)))*k<.00299)discard;
  float ta=1.;
  if(kz>0.){
    float n=texture(uN,vec3(vQ.w*.17,vQ.x*.06+vI.y,uT*.7+vI.y*3.)).g,m=texture(uN,vec3(vQ.w*.47,vQ.x*.14,uT*1.7+vI.y)).g;
    ta=mix(1.,smoothstep(.47,.80,n*.52+m*.52)*3.1,kz);
  }
  float g=(ck*mix(1.,.8,kz)+ha*.30*(bas*1.4+.35))*ta*k;
  vec3 c=mix(vC.rgb,vD.rgb,smoothstep(.10,.85,a+vI.x*.35))*g+mix(vec3(1.2,1.1,.95),vC.rgb,.55)*ck*ck*(bas*.75+kz*.28*(1.-a)*smoothstep(1.3,2.2,ta))*k;
  float A=clamp((ck*.75+ha*.20)*ta*k,0.,.85);
  if(max(c.r,max(c.g,c.b))<.003)discard;
  oR=vec4(1.-exp(-c*1.35),A*.72);
}`;

// ================= ŞİMŞEK: her parça iki nokta arası kapsül; en parlak olan kazanır, ek yerinde boncuk oluşmaz =================
const SIMSEK_VS = `
in vec4 aA,aB,aC,aT,aK;uniform float uT;uniform vec3 uSag,uYuk,uYon;
out vec3 vQ;flat out vec4 vC;flat out vec2 vI;
void main(){
  float yas=uT-aT.x,t=yas/aT.y;if(yas<0.||t>=1.)${YOK}
  vec3 tasi=vec3(aK.x,0.,aK.y)*(yas+aK.z),A=aA.xyz+tasi,B=aB.xyz+tasi,a=vec3(dot(A,uSag),dot(A,uYuk),dot(A,uYon)),b=vec3(dot(B,uSag),dot(B,uYuk),dot(B,uYon));
  vec2 d=b.xy-a.xy;float L=max(length(d),1e-3);d/=L;
  float r=max(aA.w,aB.w),g=r*7.,s=mix(-g,L+g,position.x+.5),n=position.y*2.*g;
  vec2 p=a.xy+d*s+vec2(-d.y,d.x)*n;float z=mix(a.z,b.z,clamp(s/L,0.,1.))+aT.w;
  vQ=vec3(s,n,L);vC=aC;vI=vec2(r,t);
  gl_Position=projectionMatrix*viewMatrix*vec4(uSag*p.x+uYuk*p.y+uYon*z,1.);
}`;
const SIMSEK_FS = HASSAS + `
in vec3 vQ;flat in vec4 vC;flat in vec2 vI;out vec4 oR;
void main(){
  float e=length(vec2(vQ.x-clamp(vQ.x,0.,vQ.z),vQ.y))/vI.x;if(e>=7.)discard;
  float f=pow(1.-vI.y,1.6)*vC.a;
  vec3 c=(vec3(1.25)*smoothstep(1.,.45,e)+vC.rgb*(exp(-e*e*.22)*.95+exp(-e*.62)*.34*smoothstep(7.,3.,e)))*f;
  if(max(c.r,max(c.g,c.b))<.0019)discard;
  oR=vec4(c,0.);
}`;

// ================= SIVI ATEŞ: bordadan aşağı akan yanan yağ =================
const SIVI_VS = `
in vec4 aP,aE,aB;uniform float uT;out vec2 vU;flat out vec4 vI;
void main(){
  float yas=uT-aP.w;if(yas<0.||yas>=aB.x)${YOK}
  float v=.5-position.y,c=cos(aE.x),s=-sin(aE.x);
  vec3 w=aP.xyz+vec3(c,0.,s)*position.x*aE.y;w.y-=v*aE.z;
  w+=vec3(-s,0.,c)*aE.w*(.12+v*v*.75); // bordadan hafif açılır
  vU=vec2(position.x*aE.y,v*aE.z);vI=vec4(yas,aB.x,aB.y,aE.y);
  vU.x+=.0;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}`;
const SIVI_FS = HASSAS + `
in vec2 vU;flat in vec4 vI;uniform sampler3D uN;uniform vec3 cA[${NR}],cB[${NR}],cC[${NR}];out vec4 oR;
void main(){
  float yas=vI.x,sd=vI.z,x=vU.x/(vI.w*.5);
  float s=texture(uN,vec3(vU.x*.16,sd,.2)).r,k=texture(uN,vec3(vU.x*.34,vU.y*.055-yas*.42,sd)).r,m=texture(uN,vec3(vU.x*.75,vU.y*.12-yas*.95,sd*2.)).g;
  float on=yas*7.5*(.35+pow(s,1.5)*1.5);
  float d=(1.-abs(x))*.9+(s-.58)*2.1+(k-.60)*1.5+(m-.5)*.5-.10-smoothstep(on-1.1,on,vU.y)*2.-smoothstep(vI.y-1.4,vI.y,yas)*1.6;
  float a=smoothstep(0.,.14,d);if(a<.01)discard;
  float H=d*1.6+(m-.4)*.9;
  vec3 c=cC[0]*smoothstep(0.,.25,H)+cB[0]*smoothstep(.12,.70,H)+cA[0]*smoothstep(.65,1.3,H);
  c=1.-exp(-c*1.5);oR=vec4(c*a,a);
}`;

// ================= DENİZ: yarık ve girdap =================
// Yüzey, kamera ışını boyunca aranır: çukurun ön dudağı arkasını gerçekten örter.
const DENIZ_ORTAK = `
uniform sampler3D uN;uniform vec3 uYon,uGunes,uKoyu,uAcik;out vec4 oR;
vec3 suRengi(vec3 n,float derin,float ince){
  float l=max(dot(n,uGunes),0.)/.767;
  vec3 c=mix(uAcik,uKoyu*.30,clamp(derin,0.,1.));
  c*=mix(.42,1.,clamp(l,0.,1.))+max(l-1.,0.)*1.4;
  float s=max(dot(reflect(-uGunes,n),uYon),0.);
  return c+vec3(.55,.72,.74)*pow(s,18.)*.30+vec3(1.,.98,.92)*pow(s,90.)*.45+vec3(.03,.09,.10)*(ince-.5);
}`;
const GIRDAP_VS = `
uniform vec4 uM;uniform vec2 uBoy;out vec3 vP;
void main(){vec3 w=vec3(uM.x+position.x*uBoy.x*2.4,uBoy.y,uM.z+position.y*uBoy.x*2.4);vP=w-vec3(uM.x,0.,uM.z);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
// uA: açılma 0..1, dönüş açısı, içe akış, köpük gücü
const GIRDAP_FS = HASSAS + `
in vec3 vP;uniform vec2 uBoy;uniform vec4 uA;uniform float uD;${DENIZ_ORTAK}
float huni(vec2 p){
  float r=length(p),R=uBoy.x,a=R*.20,k=1./(1.+pow(r/a,1.7)),k1=1./(1.+pow(R/a,1.7));
  float h=-uD*(k-k1)/(1.-k1)*smoothstep(R,R*.70,r);
  float A=atan(p.y,p.x)+2.6*log(max(r,.4)/R)+uA.y;
  return h+sin(A*3.)*.55*uA.x*smoothstep(R*.95,R*.5,r)*smoothstep(R*.05,R*.25,r);
}
void main(){
  float R=uBoy.x;vec3 d=-uYon;
  vec3 o=vP,p=o;float ust=uD+uBoy.y+1.,ad=ust/(-d.y)/26.;bool vur=false;
  for(int i=0;i<27;i++){if(p.y<huni(p.xz)){vur=true;break;}p+=d*ad;}
  vec3 a=p-d*ad,b=p;for(int i=0;i<5;i++){vec3 m=(a+b)*.5;if(m.y<huni(m.xz))b=m;else a=m;}p=b;
  float r=length(p.xz);if(r>R)discard;
  float e=.35,h=huni(p.xz);
  vec3 n=normalize(vec3(h-huni(p.xz+vec2(e,0.)),e,h-huni(p.xz+vec2(0.,e))));
  float lr=log(max(r,.35)/R),A=atan(p.z,p.x)+2.6*lr+uA.y;
  // Sarmal boyunca uzayan su çizgileri: içeri doğru akar
  vec3 q=vec3(cos(A)*.40,sin(A)*.40,lr*.34+uA.z*.30);
  float n1=texture(uN,q).r,n2=texture(uN,q*vec3(2.3,2.3,1.6)+.3).g,n3=texture(uN,q*vec3(5.1,5.1,2.4)+.6).g;
  n=normalize(n+vec3(n2-.5,0.,n3-.5)*.55);
  float der=clamp(-h/max(uD,.1),0.,1.)*uA.x,ic=smoothstep(R,R*.18,r);
  vec3 c=suRengi(n,der*1.25,n2);
  float kol=.5+.5*sin(A*3.+(n1-.6)*3.2);
  float kop=smoothstep(.62,1.12,kol*.62+n2*.55+n3*.18-.10*(1.-ic))*(.35+.65*ic);
  kop+=smoothstep(.60,.80,n3*.6+n2*.5)*.45*ic;
  kop+=smoothstep(R*.20,R*.10,r)*smoothstep(R*.02,R*.09,r)*smoothstep(.40,.62,n2)*.7;
  kop*=uA.w*(1.-smoothstep(.72,1.,der)*.75);
  c=mix(c,vec3(.84,.93,.94)*(.45+.55*clamp(dot(n,uGunes)/.767,0.,1.15)),clamp(kop,0.,1.)*.92);
  c*=1.-smoothstep(.70,1.05,der)*.72;
  float al=smoothstep(R,R*.62,r+(n1-.6)*R*.22)*uA.x;al=max(al,clamp(kop,0.,1.)*uA.x*smoothstep(R,R*.8,r));
  oR=vec4(c*al,al);
}`;
// Yarık: aP başlangıç + doğuş, aE yön x,z, boy, hız · aB en, derinlik
const YARIK_ORTAK = `
float acilma(float y){return (1.-exp(-y*13.))*(1.-smoothstep(.55,1.75,y));}`;
const YARIK_VS = `
in vec4 aP,aE,aB;uniform float uT;out vec3 vP;flat out vec4 vI,vB;flat out vec2 vY;
void main(){
  float yas=uT-aP.w;if(yas<0.||yas>=aE.z/aE.w+1.8)${YOK}
  float s=mix(-3.,aE.z,position.y+.5),w=position.x*aB.x*7.;
  vec3 p=vec3(aP.x+aE.x*s-aE.y*w,aB.z,aP.z+aE.y*s+aE.x*w);
  vP=vec3(s,aB.z,w);vI=vec4(yas,aE.zw,aP.x+aP.z);vB=aB;vY=aE.xy;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const YARIK_FS = HASSAS + `
in vec3 vP;flat in vec4 vI,vB;flat in vec2 vY;${DENIZ_ORTAK}${YARIK_ORTAK}
float yuz(vec2 p){ // p.x boy, p.y en
  float y=vI.x-p.x/vI.z;if(y<0.)return 0.;
  float n=texture(uN,vec3(p.x*.030,.2,vI.w)).r-.6,n1=texture(uN,vec3(p.x*.095,.6,vI.w)).r-.6,bas=smoothstep(-3.,17.,p.x+n1*9.);
  float a=acilma(y)*bas,W=vB.x*(.30+.70*a)*(1.+n1*.55*sign(p.y));
  float w=(p.y+n*4.6*a)/max(W,.1),sr=exp(-pow((abs(w)-1.55)*2.1,2.));
  return a*(-vB.y*exp(-w*w*1.5)+vB.z*.95*sr*(1.+n*1.6));
}
void main(){
  vec3 d=vec3(-(uYon.x*vY.x+uYon.z*vY.y),-uYon.y,-(-uYon.x*vY.y+uYon.z*vY.x)),p=vP;
  float ad=(vB.y+vB.z+.3)/uYon.y/18.;
  for(int i=0;i<18;i++){if(p.y<yuz(p.xz))break;p+=d*ad;}
  vec3 a=p-d*ad,b=p;for(int i=0;i<4;i++){vec3 m=(a+b)*.5;if(m.y<yuz(m.xz))b=m;else a=m;}p=b;
  float y=vI.x-p.x/vI.z;if(y<0.||p.x>vI.y)discard;
  float e=.3,h=yuz(p.xz),ac=acilma(y),so=1.-smoothstep(1.05,1.75,y);
  vec3 nl=vec3(h-yuz(p.xz+vec2(e,0.)),e,h-yuz(p.xz+vec2(0.,e)));
  float n1=texture(uN,vec3(p.xz*vec2(.055,.13),vI.w+y*.15)).r,n2=texture(uN,vec3(p.xz*vec2(.12,.30),vI.w-y*.5)).g,n3=texture(uN,vec3(p.xz*vec2(.075,.42),y*.35)).g;
  nl=normalize(nl+vec3(n2-.5,0.,n3-.5)*vec3(.16,0.,.34));
  vec3 n=vec3(nl.x*vY.x-nl.z*vY.y,nl.y,nl.x*vY.y+nl.z*vY.x);
  float w=abs(p.z)/max(vB.x,.1),der=clamp(-h/vB.y,0.,1.);
  vec3 c=suRengi(n,der*1.1,n2);
  float sirt=smoothstep(.10,.75,h/max(vB.z,.1)),kop=sirt*smoothstep(.36,.60,n2+.12)+smoothstep(.50,.80,n2*.45+n3*.65)*.55*smoothstep(3.1,1.2,w)*(.30+.70*(1.-ac));
  kop+=smoothstep(.8,.0,w)*(1.-ac)*smoothstep(.2,.5,y)*smoothstep(.40,.60,n2)*1.1; // kapanırken ortada köpürür
  kop=clamp(kop*so,0.,1.);
  c=mix(c,vec3(.86,.95,.97)*(.70+.34*clamp(dot(n,uGunes)/.767,0.,1.15)),kop*.92);
  float al=max(smoothstep(.10,.55,max(der*1.6,sirt*.9))*so,kop*smoothstep(3.4,2.2,w))*smoothstep(-2.5,1.,p.x);
  if(al<.005)discard;oR=vec4(c*al,al);
}`;
// Yarığın iki yanında kalkan su duvarı
const DUVAR_VS = `
in vec4 aP,aE,aB;uniform float uT;uniform vec3 uGunes;uniform sampler3D uN;out vec4 vQ;flat out float vS;
void main(){
  float yan=aB.w,s=(position.x+.5)*aE.z,v=position.y+.5,y=uT-aP.w-s/aE.w;
  if(uT<aP.w||uT-aP.w>aE.z/aE.w+1.5)${YOK}
  y=max(y,0.);
  float n=textureLod(uN,vec3(s*.034,yan*.3,aP.w),0.).r-.6,m=textureLod(uN,vec3(s*.12,yan*.7,aP.w),0.).g-.5;
  float hh=aB.z*(1.+n*3.0+m*1.5)*max(0.,(9.6*y-9.4*y*y)*.42)*smoothstep(0.,16.,s)*smoothstep(aE.z,aE.z-5.,s);
  float ac=aB.x*(.55+.95*(1.-exp(-y*9.)))*(1.+n*.9)+y*2.4+m*1.6,w=yan*(ac+v*v*hh*.62);
  vec3 p=vec3(aP.x+aE.x*s-aE.y*w,v*hh,aP.z+aE.y*s+aE.x*w);
  vQ=vec4(s,v,y,hh);vS=yan*dot(vec2(-aE.y,aE.x),uGunes.xz);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const DUVAR_FS = HASSAS + `
in vec4 vQ;flat in float vS;uniform sampler3D uN;out vec4 oR;
void main(){
  float v=vQ.y,y=vQ.z;if(y<=0.||vQ.w<.05)discard;
  float n=texture(uN,vec3(vQ.x*.075,v*vQ.w*.055-y*.55,.3)).r,m=texture(uN,vec3(vQ.x*.26,v*vQ.w*.10-y*1.1,.7)).g,f=texture(uN,vec3(vQ.x*.55,v*vQ.w*.22-y*1.6,.1)).g;
  float d=(1.-v)*1.15+(n-.60)*1.7+(m-.5)*1.0-.12-smoothstep(.45,1.15,y)*1.15;
  float a=smoothstep(0.,.42,d)*(.62+.38*smoothstep(.3,.7,f))*smoothstep(0.,.30,v+(n-.6)*.35+(m-.5)*.12);if(a<.01)discard;
  float l=clamp(.62+vS*.42+(n-.6)*1.3+(f-.5)*.5+v*.25,0.,1.2);
  oR=vec4(mix(vec3(.13,.35,.39),vec3(.93,.985,1.),l)*a,a*.94);
}`;

export function yeniGulleEfektKur(S, { isik = null, sarsit = null, flas = null, gorunur = null, koyu = [11, 62, 77], acik = [19, 76, 91], adim = 25 } = {}) {
  // Oyun kamerası 380 m: patlama ve su kütleleri BUY, ince parçalar (kıvılcım, damla, şimşek) INCE kadar iri çizilir ki bu uzaklıkta okunsun
  const BUY = 1.4, INCE = 1.9, OLC = [INCE, BUY, 1, 1, BUY, 1.2, INCE, INCE, 1, BUY, BUY, BUY, 1.3, 1, INCE], SAC = 1.3;
  const N3 = gurultu3(), uT = { value: 0 }, uAdim = { value: adim };
  const g2b = new THREE.Vector2(), renkE = new THREE.Color();
  // Hız koruması kademeleri: [ateş resminin çözünürlüğü, derinlik örneği]. 0 = tam görüntü
  const KADEME = [[1, 1], [.8, .88], [.65, .76], [.5, .64]];
  const hz = { k: 0, sn: 0, ms: 0, n: 0, taban: 0, iyi: 0, bekle: 4, cikti: -99 };
  const kademe = k => { hz.k = k; hz.iyi = 0; e.kalite(KADEME[k][1]); };
  let isit = 0;     // kalan ısıtma karesi
  let benim = true; // sarsıntı ve ekran çakması yalnız atan ile vurulan kaptana
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const g2 = new THREE.Vector2(GUNES.dot(KAMERA_SAG), GUNES.dot(KAMERA_YUKARI)).normalize();
  const ORT = {
    uT, uN: { value: N3 }, uYon: { value: KAMERA_YON }, uSag: { value: KAMERA_SAG }, uYuk: { value: KAMERA_YUKARI }, uGunes: { value: GUNES }, uG2: { value: g2 },
    uG3: { value: V3(GUNES.dot(KAMERA_SAG), GUNES.dot(KAMERA_YUKARI), GUNES.dot(KAMERA_YON)) },
    uKoyu: { value: V3(...koyu.map(q => q / 255)) }, uAcik: { value: V3(...acik.map(q => q / 255)) },
    cA: { value: duz('a') }, cB: { value: duz('b') }, cC: { value: duz('c') }, cD: { value: duz('d') }, cE: { value: duz('e') }
  };
  const malzeme = (vs, fs, ek = {}, un = {}) => new THREE.ShaderMaterial({ ...ONCARPIM, transparent: true, side: THREE.DoubleSide, glslVersion: THREE.GLSL3, vertexShader: vs, fragmentShader: fs, uniforms: { ...ORT, ...un }, ...ek });
  // Ateş tamponu: alev ve patlama hacimleri burada, sahnenin çözünürlüğünden bağımsız çizilir
  const TS = new THREE.Scene(), uDer = { value: new THREE.Vector2(.3, 8) }, uTx = { value: new THREE.Vector2(1, 1) }, uOl = { value: new THREE.Vector2(1, 1) }, uKutu = { value: new THREE.Vector4(0, 0, 1, 1) };
  const _mTam = new THREE.Matrix4();
  const agir = (vs, fs, side = THREE.FrontSide) => malzeme(vs, fs, { side, defines: { TAMPON: 1 } }, { uAdim, uDer });
  let hedef = null, basGeo = null;
  const ornekSay = (h, n) => { h.say = n; h.g.instanceCount = n; if (basGeo && h.basli) basGeo.instanceCount = n; };
  // Havuz kayıtları: iki aralık (döngü sarımı 2599→0 olduğunda bütün tampon yerine yalnız iki uç yüklenir; görünmez havuz GPU'ya gitmez)
  const degisti = (b, i) => {
    if (b.hi < 0) { b.lo = b.hi = i; return; }
    if (i >= b.lo - 1 && i <= b.hi + 1) { if (i < b.lo) b.lo = i; if (i > b.hi) b.hi = i; return; }
    if (b.hi2 < 0) { b.lo2 = b.hi2 = i; return; }
    if (i >= b.lo2 - 1 && i <= b.hi2 + 1) { if (i < b.lo2) b.lo2 = i; if (i > b.hi2) b.hi2 = i; return; }
    if (i < b.lo) b.lo = i; if (i > b.hi) b.hi = i;
    if (b.lo2 < b.lo) b.lo = b.lo2; if (b.hi2 > b.hi) b.hi = b.hi2; b.lo2 = 1e9; b.hi2 = -1;
  };
  const yukle = h => {
    if (!h.m.visible) return;
    for (const b of h.a) if (b.hi >= b.lo) {
      b.clearUpdateRanges();
      if (b.hi2 >= b.lo2 && (b.hi2 < b.lo - 1 || b.lo2 > b.hi + 1)) {
        b.addUpdateRange(b.lo * 4, (b.hi - b.lo + 1) * 4);
        b.addUpdateRange(b.lo2 * 4, (b.hi2 - b.lo2 + 1) * 4);
      } else {
        const l = b.hi2 >= b.lo2 ? Math.min(b.lo, b.lo2) : b.lo, r = b.hi2 >= b.lo2 ? Math.max(b.hi, b.hi2) : b.hi;
        b.addUpdateRange(l * 4, (r - l + 1) * 4);
      }
      b.needsUpdate = true; b.lo = b.lo2 = 1e9; b.hi = b.hi2 = -1;
    }
  };
  function havuz(geo, adet, adlar, mat, sira) {
    const g = new THREE.InstancedBufferGeometry(); g.index = geo.index; g.setAttribute('position', geo.attributes.position);
    const a = adlar.map(ad => { const b = new THREE.InstancedBufferAttribute(new Float32Array(adet * 4), 4); b.setUsage(THREE.DynamicDrawUsage); b.lo = b.lo2 = 1e9; b.hi = b.hi2 = -1; g.setAttribute(ad, b); return b; });
    g.instanceCount = 0;
    const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = sira; m.visible = false; S.add(m);
    const h = { g, m, a, adet, i: 0, say: 0, bit: 0, basli: false, tut: new Set(), bos() { h.tut.clear(); a.forEach((b, i) => { b.clearUpdateRanges(); b.array.fill(i ? .01 : -999); b.lo = 0; b.hi = 0; b.lo2 = 1e9; b.hi2 = -1; }); h.i = 0; h.bit = 0; ornekSay(h, 0); h.m.visible = false; } };
    h.bos(); return h;
  }
  const kare = new THREE.PlaneGeometry(1, 1), kutu = new THREE.BoxGeometry(2, 2, 2);
  const PAR = ['aP', 'aV', 'aS', 'aR', 'aC', 'aD'];
  // Denizin üstüne, gemilerin altına: saydam olmayan sırada, denizden hemen sonra çizilir
  const YAR = havuz(kare, 3, ['aP', 'aE', 'aB'], malzeme(YARIK_VS, YARIK_FS, { transparent: false }), -1);
  const girdapU = { uM: { value: new THREE.Vector4() }, uBoy: { value: new THREE.Vector2(34, 1.2) }, uA: { value: new THREE.Vector4() }, uD: { value: 0 } };
  const GIR = new THREE.Mesh(kare, malzeme(GIRDAP_VS, GIRDAP_FS, { transparent: false }, girdapU)); GIR.frustumCulled = false; GIR.renderOrder = -1.1; GIR.visible = false; S.add(GIR);
  const PA = havuz(kare, 420, PAR, malzeme(PARCA_VS, PARCA_FS), 5);      // suya yatık izler ve karanlık perde
  const ISI = havuz(kare, 420, PAR, agir(PARCA_VS, ISIK_FS, THREE.DoubleSide), 5);         // suya düşen ateş ışığı
  const SIV = havuz(kare, 40, ['aP', 'aE', 'aB'], malzeme(SIVI_VS, SIVI_FS), 5.4);
  const DUV = havuz(new THREE.PlaneGeometry(1, 1, 110, 6), 6, ['aP', 'aE', 'aB'], malzeme(DUVAR_VS, DUVAR_FS), 5.6);
  const ALV = havuz(kutu, 360, ['aP', 'aE', 'aB'], agir(ALEV_VS, ALEV_FS), 6);
  const H = havuz(kutu, 112, ['aP', 'aV', 'aE', 'aB'], agir(HACIM_VS, HACIM_FS), 7);
  const G = havuz(new THREE.PlaneGeometry(1, 1, 1, 34), 320, ['aP', 'aV', 'aE', 'aB'], malzeme(KUYRUK_VS, KUYRUK_FS), 7.2); G.basli = true;
  const P = havuz(kare, 2600, PAR, malzeme(PARCA_VS, PARCA_FS), 8);
  const SIM = havuz(kare, 2400, ['aA', 'aB', 'aC', 'aT', 'aK'], malzeme(SIMSEK_VS, SIMSEK_FS, { blendEquation: THREE.MaxEquation }), 9);
  const YLD = havuz(new THREE.PlaneGeometry(1, 1, 1, YILDIZ_DILIM), 900, ['aP', 'aV', 'aE', 'aC', 'aD'], malzeme(YILDIZ_VS, YILDIZ_FS), 8.5);
  const HEPSI = [YAR, PA, ISI, SIV, DUV, ALV, H, G, P, YLD, SIM];
  TS.add(ISI.m, ALV.m, H.m);
  const TAM = new THREE.Mesh(kare, malzeme(TAMPON_VS, TAMPON_FS, {}, { uRenk: { value: null }, uKutle: { value: null }, uDer, uTx, uOl, uKutu })); TAM.frustumCulled = false; TAM.renderOrder = 6.5; TAM.visible = false; S.add(TAM);
  // Güllenin kendisi kuyruğuyla aynı kayıtları okur
  { const bas = basGeo = new THREE.InstancedBufferGeometry(); bas.index = kare.index; bas.setAttribute('position', kare.attributes.position); ['aP', 'aV', 'aE', 'aB'].forEach((ad, i) => bas.setAttribute(ad, G.a[i])); bas.instanceCount = 0; const m = new THREE.Mesh(bas, malzeme(GULLE_VS, GULLE_FS)); m.frustumCulled = false; m.renderOrder = 9.2; G.m.add(m); }
  // Denizyaran: tek, dev, siyah demir gülle. Alevi ve kuyruğu yok; suyu iterek gider, yuvarlanır
  const MIZ_R = 2.7, MIZ = (() => {
    const g = new THREE.SphereGeometry(MIZ_R, 28, 20);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, uniforms: { ...ORT }, vertexShader: 'out vec3 vN,vP;void main(){vN=normalize(mat3(modelMatrix)*normal);vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: HASSAS + `in vec3 vN,vP;uniform sampler3D uN;uniform vec3 uGunes,uYon;out vec4 oR;void main(){vec3 n=normalize(vN);float m=texture(uN,vP*.10).g,o=texture(uN,vP*.045+.3).r;n=normalize(n+(vec3(m,texture(uN,vP*.10+.4).g,o)-.55)*.55);
      float l=max(dot(n,uGunes),0.),s=pow(max(dot(n,normalize(uGunes+uYon)),0.),22.),k=pow(1.-max(dot(normalize(vN),uYon),0.),2.);
      vec3 c=vec3(.045,.047,.052)*(.45+2.1*l)*(.6+.8*m)+vec3(.80,.86,.92)*s*.75+vec3(.30,.44,.50)*k*.42;oR=vec4(1.-exp(-c*1.5),1.);}`
    }));
    m.visible = false; m.frustumCulled = false; S.add(m); return m;
  })();
  const mizrak = { t0: 0, ft: 1, a: V3(), b: V3(), eks: V3(), acik: false };

  const yaz = (h, n, i, x, y, z, w) => { const b = h.a[n], d = b.array; degisti(b, i); i *= 4; d[i] = x; d[i + 1] = y; d[i + 2] = z; d[i + 3] = w; };
  const yer = (h, t0, L) => { h.bit = Math.max(h.bit, t0 + L); h.m.visible = true; for (let d = 0; d < h.adet && h.tut.has(h.i % h.adet); d++) h.i++; const idx = h.i++ % h.adet; if (idx + 1 > h.say) ornekSay(h, idx + 1); return idx; };
  // Hareketli gemi: gemiyle(...) içinde doğan her şey geminin hızını taşır. kay = 0: konum zaten vuruş anına göre hesaplanmıştır (0 nesne üretimi)
  let akAcik = false, akX = 0, akZ = 0, akKay = 0;
  const hizX = g => Math.cos(g.h) * (g.v || 0), hizZ = g => -Math.sin(g.h) * (g.v || 0);
  const gemiyle = (gemi, f, kay = 1) => { const oa = akAcik, ox = akX, oz = akZ, ok = akKay; akAcik = true; akX = hizX(gemi); akZ = hizZ(gemi); akKay = kay; f(); akAcik = oa; akX = ox; akZ = oz; akKay = ok; };
  function hacim(tur, tip, x, y, z, boy, en, yuk, L, { gec = 0, aci = 0, vx = 0, vy = 0, vz = 0, o = 1, cek = 5, b = BUY, sd = R() * 7 } = {}) {
    y += yuk * (b - 1) * .4; boy *= b; en *= b; yuk *= b; if (akAcik) { if (akKay) { x += akX * gec; z += akZ * gec; } vx += akX; vz += akZ; }
    const t0 = uT.value + gec, i = yer(H, t0, L);
    yaz(H, 0, i, x + KAMERA_YON.x * cek, y + KAMERA_YON.y * cek, z + KAMERA_YON.z * cek, t0);
    yaz(H, 1, i, vx, vy, vz, L); yaz(H, 2, i, aci, tur, tip, sd); yaz(H, 3, i, boy, yuk, en, o); return i;
  }
  const YATIK = new Set([4, 5, 9, 10, 11, 12, 13]);
  function parca(k, x, y, z, { gec = 0, vx = 0, vy = 0, vz = 0, L = 1, s = 1, s2 = s, dr = 0, g = 0, rot = R() * TAU, vr = 0, c = [1, 1, 1], c2 = c, o = 1, oran = 0 } = {}) {
    s *= OLC[k]; s2 *= OLC[k]; if (OLC[k] === INCE) { vx *= SAC; vy *= SAC; vz *= SAC; }
    if (akAcik) { if (akKay) { x += akX * gec; z += akZ * gec; } const f = k === 1 ? .3 : 1; vx += akX * f; vz += akZ * f; }
    const h = k === 5 ? ISI : YATIK.has(k) ? PA : P, t0 = uT.value + gec, i = yer(h, t0, L);
    yaz(h, 0, i, x, y, z, t0); yaz(h, 1, i, vx, vy, vz, L); yaz(h, 2, i, s, s2, dr, g);
    yaz(h, 3, i, rot, vr, R() * 9, k); yaz(h, 4, i, c[0], c[1], c[2], o); yaz(h, 5, i, c2[0], c2[1], c2[2], oran); return i;
  }
  // Yanan yüzey. gemi: {s, dx, dz} verilirse her karede gemiyle gider
  const bagli = [];
  const bagla = q => { q.h.tut.add(q.i); bagli.push(q); return q; };
  // Ömrü uzat: yeni isabet yangını ya da bulutu baştan kurmaz, sürdürür. hz: ömrün yazılı olduğu sütun
  const uzat = (q, bit) => { if (bit <= q.bit) return; q.bit = bit; q.h.bit = Math.max(q.h.bit, bit); const b = q.h.a[q.hz], j = q.i * 4; b.array[j + (q.hz === 1 ? 3 : 0)] = bit - q.t0; degisti(b, q.i); };
  const kisalt = (q, bit) => { if (bit >= q.bit) return; q.bit = bit; const b = q.h.a[q.hz], j = q.i * 4; b.array[j + (q.hz === 1 ? 3 : 0)] = bit - q.t0; degisti(b, q.i); };
  function alev(x, y, z, rx, rz, h, L, { gec = 0, yon = 0, guc = 1, tur = 0, tohum = R() * 7, gemi = null, dx = 0 } = {}) {
    const t0 = uT.value + gec, i = yer(ALV, t0, L);
    if (gemi) tur = 1 + Math.min(1, (gemi.v || 0) / 28.5);
    yaz(ALV, 0, i, x, y, z, t0); yaz(ALV, 1, i, yon, rx, rz, h); yaz(ALV, 2, i, L, tohum, guc, tur);
    return gemi && bagla({ i, h: ALV, hz: 2, gemi, dx, y, t0, bit: t0 + L, yan: 0 });
  }
  // Yanan izin yeni dilimi: S.x,S.z'den (X,Z)'ye. Ömür isabette etki süresi kadar, inceldikçe kısalır; sonra gemiyi yaklaşık iki boy izler
  const izYan = (S, d) => { const k = Math.max(0, 1 - d / 40); return 5.6 * S.ol * k * k; };
  function izDilim(S, X, Z, u, v, gec) {
    const yol = S.yol + u / 2, a = izAcik(S.yol), mx = (X + S.x) / 2, mz = (Z + S.z) / 2, L0 = Math.min(3.2, 46 / Math.max(v < 1e3 ? v : 28.5, 1)), kal = S.sure + .4 - Math.max(0, yol - 11) * .055 - (uT.value - S.t) - gec, L = Math.max(L0, kal);
    // Dönüşün yarısı bu dilime, yarısı komşusuna: ortak kenar ikisinde de aynı
    const yon = Math.atan2(S.z - Z, X - S.x), fark = S.yon == null ? 0 : Math.max(-.2, Math.min(.2, Math.atan2(Math.sin(yon - S.yon), Math.cos(yon - S.yon)))), bas = S.uc == null ? 0 : Math.tan(Math.max(-.3, Math.min(.3, S.uc - yon))), son = fark / 2;
    S.yon = yon; S.uc = yon + son;
    alev(mx, bas, mz, u / 2 + .07, 4.1 * S.en * S.ol * (1 + IZ_EN * a), 7.5 * S.ol * (1 + IZ_BOY * a), L, { gec, yon, tur: -1 / v, tohum: yol, guc: Math.tan(son) + (kal > L0 ? 4 : 0) });
    // Işık üç dilimde bir: iz boyunca uzayan tek leke, toplam parlaklık aynı
    if ((S.no = (S.no || 0) + 1) % 3 === 2) { const b = 18 * (1 + a), k = b / (b + 2 * u); parca(5, mx, .42, mz, { gec, L: L * .9, s: b / k * .95, s2: b / k * 1.05, rot: -yon, c: [1.3, .42, .07], o: 1.02 * k, oran: .85 * k }); }
    S.x = X; S.z = Z; S.yol += u;
  }
  // Duran ya da batan gemi arkasına iz dökemez: yanan yağ bir kerede serilir ve orada kalır.
  // Batanda geminin yerinden başlar; duranda teknenin iki yanından gelip kıçta birleşir (ortada olsa teknenin altında kalıp görünmezdi). İkisi de geldiği yöne doğru incelir
  function izSer(gemi, ol, sure, gec = 0, duran = false) {
    const c = Math.cos(gemi.h), s = -Math.sin(gemi.h), nokta = (b, o) => [gemi.x + (c * b - s * o) * ol, gemi.z + (s * b + c * o) * ol];
    const ser = (b0, o0, b1, o1, en, yol, g) => {
      const n = Math.max(2, Math.round(Math.hypot(b1 - b0, o1 - o0) * ol / 3.5)), [x, z] = nokta(b0, o0), S = { x, z, yol, yan: 0, en, t: uT.value, ol, sure };
      for (let i = 1; i <= n; i++) { const [X, Z] = nokta(b0 + (b1 - b0) * i / n, o0 + (o1 - o0) * i / n); izDilim(S, X, Z, Math.hypot(X - S.x, Z - S.z), 1e4, gec + g + i * .04); }
    };
    if (!duran) return ser(4, 0, -22, 0, .74, 0, .1);
    for (const o of [-1, 1]) ser(5, 5 * o, -9, 1.2 * o, .5, 0, .1);
    ser(-8, 0, -23, 0, .6, 6, .3);
  }
  function sivi(gemi, dx, yan, y, en, boy, L, gec = 0) {
    const t0 = uT.value + gec, i = yer(SIV, t0, L);
    yaz(SIV, 1, i, gemi.h, en, boy, yan); yaz(SIV, 2, i, L, R() * 7, 0, 0); yaz(SIV, 0, i, gemi.x, y, gemi.z, t0);
    return bagla({ i, h: SIV, hz: 2, gemi, dx, y, t0, bit: t0 + L, yan });
  }
  // Gemiyi izleyen hacim ya da perde (dünya ekseninde sabit kayma)
  const izle = (h, i, gemi) => { const d = h.a[0].array, j = i * 4; return bagla({ i, h, hz: 1, gemi, t0: d[j + 3], bit: d[j + 3] + h.a[1].array[j + 3], ox: d[j] - gemi.x, oz: d[j + 2] - gemi.z }); };
  function gulle(tip, tur, a, b, yay, ft, r, { gec = 0, alevSn = .22, izSn = 1.3, kup = 0 } = {}) {
    r *= 1.5;
    const t0 = uT.value + gec, i = yer(G, t0, ft + izSn);
    yaz(G, 0, i, a.x, a.y, a.z, t0); yaz(G, 1, i, b.x, b.y, b.z, ft); yaz(G, 2, i, yay, tip, R() * 7, r); yaz(G, 3, i, tur, alevSn, izSn, kup); return i;
  }
  const bekleyen = [];
  const sonra = (k, f) => bekleyen.push({ an: uT.value + k, f, b: benim });
  const sars = (g, s) => { if (benim) sarsit?.(g, s); };
  const cak = (g, s) => { if (benim) flas?.(g, s); };

  // ---- Ortak yapı taşları ----
  const ON = q => [KAMERA_YON.x * q, KAMERA_YON.y * q, KAMERA_YON.z * q];
  function kivilcim(x, y, z, n, hiz, tip, { gec = 0, L = .8, s = .2, g = 13, dr = 1.6, uz = .075, yon = null, ac = .5, o = 1, kalk = .75 } = {}) {
    const r = RENK[tip], q = yon ? 1 : 9; x += KAMERA_YON.x * q; y += KAMERA_YON.y * q; z += KAMERA_YON.z * q;
    for (let i = 0; i < n; i++) {
      const v = hiz * (.35 + R() * R() * .9 + R() * .25); let vx, vy, vz;
      if (yon) { vx = yon.x * v + (R() - .5) * v * ac; vy = yon.y * v + (R() - .3) * v * ac; vz = yon.z * v + (R() - .5) * v * ac; }
      else { const a = R() * TAU, e = R() * kalk; vx = Math.cos(a) * v * Math.sqrt(1 - e * e); vz = Math.sin(a) * v * Math.sqrt(1 - e * e); vy = v * e; }
      parca(0, x, y, z, { gec: gec + R() * .04, vx, vy, vz, L: L * (.45 + R() * .8), s: s * 1.5 * (.6 + R() * .8), s2: s * .6, dr, g, rot: uz, c: r.b, c2: r.c, o: o * 1.35 });
    }
  }
  function kor(x, y, z, n, yay, tip, { gec = .1, L = 2.2, s = .17, kalk = 1 } = {}) {
    for (let i = 0; i < n; i++) {
      const a = R() * TAU, d = R() * yay;
      parca(0, x + Math.cos(a) * d, y + R() * 2, z + Math.sin(a) * d, { gec: gec + R() * .5, vx: (R() - .3) * 3 + 1.2, vy: (4 + R() * 7) * kalk, vz: (R() - .5) * 3, L: L * (.5 + R() * .7), s: s * .8 * (.6 + R() * .7), s2: .05, dr: 1.1, g: .5, rot: .13, c: RENK[tip].b, c2: RENK[tip].c, o: 1.35 });
    }
  }
  const parla = (x, y, z, s, L, tip, o = 1, gec = 0) => parca(2, x, y, z, { gec, L, s, s2: s * 1.25, c: RENK[tip].b, o });
  function flasla(x, y, z, s, tip, { gec = 0, L = .16, o = 1, yer: ye = 1 } = {}) {
    s *= BUY;
    const X = x + KAMERA_YON.x * 22, Y = y + KAMERA_YON.y * 22, Z = z + KAMERA_YON.z * 22, a = RENK[tip].a, b = RENK[tip].b;
    parca(2, X, Y, Z, { gec, L, s: s * .62, s2: s * .8, c: a, c2: b, o: 1.05 * o });
    parca(2, X, Y, Z, { gec, L: L * 2.6, s: s * 1.5, s2: s * 1.9, c: b, o: .5 * o });
    parca(3, X, Y, Z, { gec, L: L * 1.1, s: s * 1.35, s2: s * 1.7, c: b, o: 1.25 * o });
    if (ye) parca(5, x, .42, z, { gec, L: L * 5, s: s * 2.3, s2: s * 2.6, rot: 0, c: b, c2: RENK[tip].c, o: .55 * o * ye, oran: .8 });
  }
  function damla(x, z, n, hiz, yuk, m = 1, { gec = 0, r = 1, y = .4 } = {}) {
    for (let i = 0; i < n; i++) { const a = R() * TAU, v = hiz * (.3 + R() * .9), c = Math.cos(a), s = Math.sin(a); parca(7, x + c * r, y, z + s * r, { gec: gec + R() * .10, vx: c * v, vy: yuk * (.45 + R() * .75), vz: s * v, L: 1.6, s: (.20 + R() * .22) * m, s2: .12 * m, dr: .25, g: 17, rot: .075, c: [.84, .94, .97], o: .9 }); }
  }
  function suVurus(x, z, m = 1, gec = 0) {
    damla(x, z, 8, 2.8 * m, 10 * Math.sqrt(m), m, { gec, r: .2 });
    parca(1, x, .8 * m, z, { gec, vy: 2 * m, L: .7, s: .8 * m, s2: 2.8 * m, dr: 1.5, c: [.80, .92, .95], o: .55 });
    parca(4, x, .35, z, { gec, L: 1.5, s: 1.6 * m, s2: 7 * m, c: [.72, .87, .90], o: .5 });
  }
  // Denizden fışkıran sütun: h metre yükselir
  function suSutunu(x, z, h, w, { gec = 0, L = 2.4, m = 1, damlaN = 34 } = {}) {
    h *= BUY;
    hacim(3, SU, x, h * .40, z, w * BUY, w * BUY, h * .60, L, { gec, cek: 2, b: 1 });
    hacim(2, SU, x, 1.2, z, w * 1.5, w * 1.5, 3.4 * m, L * .9, { gec: gec + .05, o: .8, cek: 0 });
    damla(x, z, damlaN, 8 * Math.sqrt(m), h * .55, 1.15 * m, { gec: gec + .04, r: w * .12 });
    parca(9, x, .34, z, { gec: gec + .05, L: 3.6, s: w * 1.1, s2: w * 2.6, c: [.80, .91, .93], o: .8 });
    parca(4, x, .36, z, { gec, L: 1.7, s: w * .7, s2: w * 3.4, c: [.74, .88, .91], o: .7 });
    for (let i = 0; i < 6; i++) parca(1, x + (R() - .5) * w * .7, h * (.35 + R() * .45), z + (R() - .5) * w * .4, { gec: gec + .45 + R() * .3, vx: 2 + R() * 1.5, vy: -1.5, vz: (R() - .5) * 2, L: 1.7 + R() * .7, s: w * .35, s2: w * (.9 + R() * .4), dr: .4, vr: (R() - .5) * .3, c: [.80, .91, .94], o: .26 });
  }
  function kiymik(x, y, z, n, hiz, m = 1, yon = null, gec = 0) {
    for (let i = 0; i < n * 1.6; i++) {
      const a = R() * TAU, v = hiz * (.4 + R() * .8), y0 = yon ? v * 1.2 : 0;
      parca(6, x + (R() - .5) * 3, y + R() * 2, z + (R() - .5) * 3, { gec: gec + R() * .06, vx: Math.cos(a) * v * (yon ? .45 : 1) + (yon ? yon.x * y0 : 0), vy: hiz * (.30 + R() * .65), vz: Math.sin(a) * v * (yon ? .45 : 1) + (yon ? yon.z * y0 : 0), L: 1.6, s: (.5 + R() * R() * 1.7) * m, dr: .35, g: 17, vr: (R() - .5) * 26, c: i % 3 ? [.25, .155, .09] : [.46, .31, .18] });
    }
  }
  const karaDuman = (x, y, z, s, L, { gec = 0, o = .55, vy = 5, c = [.085, .078, .074], c2 = [.23, .22, .215] } = {}) => parca(1, x, y, z, { gec, vx: 1.6 + R() * 1.3, vy: vy * (.8 + R() * .5), vz: (R() - .5) * 1.6, L: L * (.8 + R() * .4), s: s * .42, s2: s * (1.1 + R() * .4), dr: .55, vr: (R() - .5) * .4, c, c2, o });

  // ---- Şimşek kolu: orta nokta kırma, yan dallar (katmana göre sabit tampon, 0 nesne üretimi) ----
  const _kKat = [Array.from({ length: 65 }, () => V3()), Array.from({ length: 17 }, () => V3()), Array.from({ length: 17 }, () => V3())];
  const _dalUcu = [V3(), V3(), V3()], _dalIdx = [new Uint8Array(65), new Uint8Array(17)];
  const _cTek = [[0, .16, 1, 1]], _cIlk = [null];
  function kol(a, b, r, { der = 5, sap = .15, guc = 1, L = .16, gec = 0, dal = .0, one = 0, tip = YIL, kat = 0, cakis = null, cakisSay = 0, dalM = a.distanceTo(b), sol = 0 } = {}) { // dalM: yan dalların ölçüsü (m) · sol: kolun başında ışığın yavaş yavaş belirdiği pay
    if (!kat) r *= INCE;
    const K = _kKat[kat] || _kKat[2], n = 1 << der; K[0].copy(a); K[n].copy(b);
    let d = a.distanceTo(b) * sap;
    for (let ad = n; ad > 1; ad >>= 1, d *= .56) for (let i = ad >> 1; i < n; i += ad) {
      const p = K[i], q = K[i - (ad >> 1)], w = K[i + (ad >> 1)];
      p.addVectors(q, w).multiplyScalar(.5).addScaledVector(KAMERA_SAG, (R() - .5) * 2 * d).addScaledVector(KAMERA_YUKARI, (R() - .5) * 1.1 * d);
    }
    const c = RENK[tip].b;
    let C1 = cakis, cN = cakis ? (cakisSay || cakis.length) : 1;
    if (!C1) { _cTek[0][0] = gec; _cTek[0][1] = L; C1 = _cTek; }
    let dalSay = 0; const dList = kat < 2 ? _dalIdx[kat] : null;
    for (let i = 0; i < n; i++) {
      const k = i / n, bel = sol ? Math.min(1, (k + .5 / n) / sol) : 1, w0 = r * (kat ? 1 - k * .75 : 1), w1 = r * (kat ? 1 - (k + 1 / n) * .75 : 1), p = K[i], q = K[i + 1];
      for (let ci = 0; ci < cN; ci++) { const [g, l, o, w] = C1[ci], t0 = uT.value + g, j = yer(SIM, t0, l); yaz(SIM, 0, j, p.x, p.y, p.z, w0 * w); yaz(SIM, 1, j, q.x, q.y, q.z, w1 * w); yaz(SIM, 2, j, c[0], c[1], c[2], guc * o * bel * bel); yaz(SIM, 3, j, t0, l, 0, one); yaz(SIM, 4, j, akAcik ? akX : 0, akAcik ? akZ : 0, g, 0); }
      if (dList && dal && R() < dal && k > Math.max(.12, sol) && k < .92) dList[dalSay++] = i + 1;
    }
    if (kat < 2 && dalSay) {
      if (cakis) _cIlk[0] = cakis[0];
      const altC = cakis ? _cIlk : null, ucu = _dalUcu[kat];
      for (let di = 0; di < dalSay; di++) {
        const p = K[dList[di]], u = dalM * (.14 + R() * .22) * (kat ? .6 : 1), y = R() < .5 ? -1 : 1;
        ucu.copy(p).addScaledVector(KAMERA_SAG, y * u * (.45 + R() * .5)).addScaledVector(KAMERA_YUKARI, -u * (.35 + R() * .6));
        kol(p, ucu, r * .42, { der: 4, sap: .17, guc: guc * .5, L: L * .9, gec, dal: dal * .7, one, tip, kat: kat + 1, cakis: altC, cakisSay: altC ? 1 : 0 });
      }
    }
  }
  // Gemide yürüyen elektrik: yollar türün hazır kalıbından gelir (elektrikKalibi.js), burada yalnız geminin o anki yerine taşınıp çakar (50× updateWorldMatrix yerine 1×!)
  const _a = V3(), _b = V3(), _yer0 = V3(), _hSim = V3(), _gokSim = V3();
  const _yakinMes = new Float32Array(32), _yakinIdx = new Uint8Array(32);
  const _C2 = [[0, .1, 1.1, 1], [.1, .07, .75, .8], [.20, .08, .95, .9]];
  const _YUK_SANS = [0, .34, .62, 1], _FIRTINA_SIRA = [2, 0, 1];
  const yoldaMat = (mw, Y, j, o) => o.set(Y[j * 3], Y[j * 3 + 1], Y[j * 3 + 2]).applyMatrix4(mw);
  // Direk ve yelkende gezen kısa kollar
  function direkElektrik(mesh, n, guc = 1, matHazir = false) {
    if (!matHazir) mesh.updateWorldMatrix(true, false);
    const L = elektrikKalibi.direk(mesh); if (!L.length) return;
    const mw = mesh.matrixWorld;
    for (let i = 0; i < n; i++) {
      const Y = L[(R() * L.length) | 0], adimS = Y.length / 3 - 1;
      yoldaMat(mw, Y, 0, _a);
      for (let j = 0; j < adimS; j++) { yoldaMat(mw, Y, j + 1, _b); kol(_a, _b, .09 + R() * .08, { der: 3, sap: .22, guc: guc * (.7 + R() * .5), L: .10 + R() * .07, one: 1.6 }); _a.copy(_b); }
    }
  }
  // Gövde ve yelken yüzeyinde bir yöne kayan yol, aynı yoldan iki üç kez çakar. bas (gemi yerel): ona en yakın yoldan başlar
  function govdeElektrik(mesh, n, guc = 1, bas = null, matHazir = false) {
    if (!matHazir) mesh.updateWorldMatrix(true, false);
    const L = elektrikKalibi.al(mesh).yol, ln = L.length; if (!ln) return;
    const mw = mesh.matrixWorld;
    let secSay = 0;
    if (bas && n) {
      secSay = Math.min(n, ln);
      for (let k = 0; k < ln; k++) { const Y = L[k]; _yakinMes[k] = (Y[0] - bas.x) ** 2 + (Y[1] - bas.y) ** 2 + (Y[2] - bas.z) ** 2; _yakinIdx[k] = k; }
      for (let s = 0; s < secSay; s++) {
        let en = s;
        for (let k = s + 1; k < ln; k++) if (_yakinMes[k] < _yakinMes[en]) en = k;
        if (en !== s) { const tm = _yakinMes[s]; _yakinMes[s] = _yakinMes[en]; _yakinMes[en] = tm; const ti = _yakinIdx[s]; _yakinIdx[s] = _yakinIdx[en]; _yakinIdx[en] = ti; }
      }
    }
    for (let i = 0; i < n; i++) {
      const Y = secSay ? L[_yakinIdx[i % secSay]] : L[(R() * ln) | 0], adimS = Y.length / 3 - 1, r = .09 + R() * .06;
      _C2[0][1] = .08 + R() * .05; _C2[1][0] = .10 + R() * .04; const cSay = R() < .5 ? 3 : 2;
      yoldaMat(mw, Y, 0, _a);
      for (let j = 0; j < adimS; j++) { yoldaMat(mw, Y, j + 1, _b); kol(_a, _b, r * (1 - j / adimS * .45), { der: 3, sap: .20, guc: guc * (.85 + R() * .4), one: 14, dal: .07, cakis: _C2, cakisSay: cSay }); _a.copy(_b); }
      if (R() < .6) { // yükün atladığı yerde kaynak kıvılcımı (_a zaten son uç noktası!)
        const ox = KAMERA_YON.x * 18, oy = KAMERA_YON.y * 18, oz = KAMERA_YON.z * 18;
        parca(2, _a.x + ox, _a.y + oy, _a.z + oz, { L: .10, s: 5, s2: 6, c: RENK[YIL].a, o: .7 * guc }); kivilcim(_a.x + ox * .5, _a.y + oy * .5, _a.z + oz * .5, 6, 13, 2, { L: .8, s: .17, g: 15, dr: .7 });
      }
    }
  }
  const gorunen = g => !gorunur || gorunur(g.x, g.z);
  const KALABALIK = 4; // bu kadardan çok yüklü gemide, başkalarının gemilerinde kollar seyrelir: toplam çizim sabit kalır
  const surekli = []; // {bit, ara, k, f}
  const yanan = new Map(), firtinali = new Map(); // gemi → süren yangın / fırtına
  const surdur = (sure, ara, f) => { const q = { bit: uT.value + sure, ara, k: 0, f }; surekli.push(q); return q; };

  // ---- Rum Ateşi uçuşları ----
  const yolda = (a, b, yay, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k + 4 * yay * k * (1 - k), z: a.z + (b.z - a.z) * k });
  const suIsigi = (p, gec, L, s, o) => parca(5, p.x, .45, p.z, { gec, L, s, s2: s * 1.15, rot: 0, c: [1.3, .42, .07], o, oran: .8 });
  // Yanan yağ damlası: düşer, suda söner
  function yagDamla(p, vx, vz, gec, s) {
    const dr = .9, tf = Math.sqrt(2 * Math.max(p.y, .5) / 15);
    parca(0, p.x, p.y, p.z, { gec, vx, vy: 0, vz, L: tf * 1.4, s, s2: s * .8, dr, g: 15, rot: .045, c: [6.4, 2.1, .28], c2: [5.0, 1.1, .10], o: .28 });
  }
  // 1: Koyu toprak küp, ardında yırtık alev; gökte asılı kalan kalın, kara duman kemeri
  function rumDuman(a, b, yay, ft, gec) {
    const r = .74 + R() * .34, yy = yay * (.72 + R() * .62), dx = (b.x - a.x) / ft, dz = (b.z - a.z) / ft;
    gulle(0, 0, a, b, yy, ft, r, { gec, alevSn: .13 + R() * .05, izSn: 2.4 + R() * .6, kup: 1 });
    for (let i = 0; i < 9; i++) { const k = .05 + .9 * (i + R()) / 9, p = yolda(a, b, yy, k); parca(1, p.x, p.y + .6, p.z, { gec: gec + k * ft + .05, vx: dx * .07 + 1.2, vy: 2.2 + R() * 2.4, vz: dz * .07 + (R() - .5) * 2, L: 1.7 + R() * 1.1, s: 1.8, s2: 7 + R() * 4, dr: 1.1, vr: (R() - .5) * .9, c: [.11, .094, .083], c2: [.36, .33, .30], o: .42 }); }
    for (let i = 0; i < 3; i++) { const k = .2 + .6 * R(); yagDamla(yolda(a, b, yy, k), dx * .25, dz * .25, gec + k * ft, .42 + R() * .2); }
    for (let i = 0; i < 4; i++) { const k = .10 + i * .24, p = yolda(a, b, yy, k); suIsigi(p, gec + k * ft - .03, .40, 26 + p.y * .5, .20); }
  }
  // 2: Küpler gülle gibi kavis çizer; dönen gemiye inerken yelken hizasında çatlar, yanan yağ güverteye dökülür. b.ileri(sn): geminin sn saniye sonraki {x,z,h} yeri
  function rumYagmur(a, b, yay, ft, gec) {
    const ol = b.ol || 1, kb = ft * (.86 + R() * .03), M = b.ileri(kb), M2 = b.ileri(kb + .1), B = b.ileri(ft), g = gec + kb, boy = (b.x - B.x) * Math.cos(B.h) - (b.z - B.z) * Math.sin(B.h);
    const p = { x: M.x + Math.cos(M.h) * boy, y: (15 + R() * 4) * ol, z: M.z - Math.sin(M.h) * boy }, hx = (M2.x - M.x) * 10, hz = (M2.z - M.z) * 10;
    gulle(0, 0, a, p, yay * (.78 + R() * .34), kb, .95, { gec, alevSn: .10, izSn: 1.9, kup: 1 });
    catla(p, hx, hz, ol, f => b.ileri(kb + f), b, ft - kb, g, 4 * ol); suIsigi(M, g, .5, 46, .34);
  }
  // p: çatladığı yer · hx,hz: geminin hızı · ileri(sn): geminin o andan sn sonraki yeri · b: ilk parçanın düştüğü nokta · kal: ona kalan süre · gy: güverte yüksekliği
  function catla(p, hx, hz, ol, ileri, b, kal, g, gy) {
    parca(2, p.x + KAMERA_YON.x * 10, p.y + KAMERA_YON.y * 10, p.z + KAMERA_YON.z * 10, { gec: g, vx: hx, vz: hz, L: .16, s: 12, s2: 17, c: RENK[0].a, c2: RENK[0].b, o: .9 });
    hacim(0, 0, p.x, p.y, p.z, 6.2, 5.4, 5, 1.4, { gec: g, vx: hx, vy: 1, vz: hz, cek: 4 }); kivilcim(p.x, p.y, p.z, 12, 20, 0, { gec: g });
    for (let i = 0; i < 7; i++) { // her parça, düşeceği andaki güverteyi bulur; doğal dursun diye biri küpeşteden denize seker
      const sf = i ? kal + R() * .26 : kal, Q = ileri(sf), dx = (R() - .5) * 13 * ol, dis = i === 6, dz = dis ? (R() < .5 ? -1 : 1) * (3.9 + R() * .9) * ol : (R() - .5) * 3.4 * ol, c = Math.cos(Q.h), s = Math.sin(Q.h);
      const u = i ? { x: Q.x + c * dx + s * dz, y: dis ? .3 : gy, z: Q.z - s * dx + c * dz } : b;
      gulle(0, 0, p, u, 1 + R() * 3, sf, .40 + R() * .22, { gec: g, alevSn: .10 + R() * .05, izSn: 1.1 + R() * .4, kup: 1 }); kivilcim(u.x, u.y + .5, u.z, 5, 13, 0, { gec: g + sf });
    }
  }
  // Oyundaki uçuş: hedef canlıdır. Küpün varacağı yer her karede geminin o anki hızına ve dönüşüne göre düzeltilir, bu yüzden hep geminin üstünde çatlar (0 nesne üretimi)
  const ucan = [];
  const sonrasi = (s, f) => { const v = s.hp > 0 ? s.v || 0 : 0, w = Math.max(-.9, Math.min(.9, s.turn || 0)), h = s.h + w * f / 2; return { x: s.x + Math.cos(h) * v * f, z: s.z - Math.sin(h) * v * f, h: s.h + w * f }; };
  const gemideYaz = (q, f, y, out) => {
    const s = q.s, v = s.hp > 0 ? s.v || 0 : 0, w = Math.max(-.9, Math.min(.9, s.turn || 0)), hm = s.h + w * f / 2, mh = s.h + w * f;
    const mx = s.x + Math.cos(hm) * v * f, mz = s.z - Math.sin(hm) * v * f, o = q.yanal || 0, ch = Math.cos(mh), sh = Math.sin(mh);
    out.x = mx + ch * q.boy + sh * o + q.dx; out.y = y; out.z = mz - sh * q.boy + ch * o + q.dz; out.h = mh;
    return out;
  };
  function ucanAdim(t) {
    for (let i = ucan.length - 1; i >= 0; i--) {
      const q = ucan[i], kal = q.t0 + q.kb - t;
      if (kal > 0) { if (q.s?.hp > 0) { gemideYaz(q, kal, q.y, q.p); yaz(G, 1, q.i, q.p.x, q.p.y, q.p.z, q.kb); } if (q.fT) fitil(q, t); continue; }
      ucan[i] = ucan[ucan.length - 1]; ucan.pop(); G.tut.delete(q.i); q.aktif = false; const s = q.s; q.s = null;
      if (q.iska || q.simsek) continue;
      const hx = s ? hizX(s) : 0, hz = s ? hizZ(s) : 0, o = benim, k2 = q.ft - q.kb; benim = q.b;
      catla(q.p, hx, hz, q.ol, f => s ? sonrasi(s, f) : q.p, s ? gemideYaz({ s, boy: q.boy, yanal: q.yanal, dx: q.dx, dz: q.dz }, k2, q.gy, { x: 0, y: 0, z: 0, h: 0 }) : { ...q.p, y: q.gy }, k2, 0, q.gy); suIsigi(q.p, 0, .5, 46, .34); benim = o;
    }
  }

  // ---- Havai Fişek Güllesi ----
  const _RENK_SU = RENK.map(r => [r.b[0] * .85, r.b[1] * .85, r.b[2] * .85]);
  const _FLAS_BEYAZ = [1.7, 1.55, 1.35], _YP_SU = [.72, .87, .90], _YP_BUHAR = [.78, .86, .88];
  const _HAVA_ZINCIR = [ALTIN, ZUMRUT, SAFIR, KIZIL], _HAVA_ISIK = [0xffd23a, 0x35ff6e, 0x3a78ff, 0xff4a28];
  const _HAVA_TAHTA0 = [.38, .24, .13], _HAVA_TAHTA1 = [.16, .095, .055], _TUTEN_C1 = [.040, .032, .032], _TUTEN_C2 = [.15, .135, .13];
  const _ypA = { x: 0, y: 0, z: 0 }, _ypB = { x: 0, y: .3, z: 0 }, _ypGulleOpt = { gec: 0, alevSn: 0, izSn: 0, kup: 1 };
  const _denizOpt = { gec: 0, L: 1, s: 1, s2: 1, rot: 0, c: _RENK_SU[0], c2: RENK[0].c, o: 1, oran: .8 };
  const _flas3Opt = { gec: 0, L: .1, s: 1, s2: 1, rot: 0, c: RENK[0].a, c2: RENK[0].a, o: 1 };
  const _flas2Opt = { gec: 0, L: .1, s: 1, s2: 1, rot: 0, c: _FLAS_BEYAZ, c2: RENK[0].b, o: 1 };
  const _fitOpt = { vx: 0, vy: 0, vz: 0, L: .3, s: .2, s2: .06, dr: 1.8, g: 13, rot: .045, c: RENK[KIZIL].b, c2: RENK[KIZIL].c, o: 1.5 };
  const havaiTuten = new Map(); // gemi → süren tütme döngüleri (AOI çıkışı / liman / yeniden doğuşta anında kesilir)

  // Yanan barut tanesi. kuy: kuyruğun süresi (sn) · koz: 0 parlak çizgi, 1 tane tane dökülen köz (0 nesne üretimi)
  function yildizYaz(x, y, z, vx, vy, vz, tip, gec, L, dr, g, kuy, en, koz, o) {
    if (akAcik) { if (akKay) { x += akX * gec; z += akZ * gec; } vx += akX * .6; vz += akZ * .6; }
    const t0 = uT.value + gec, i = yer(YLD, t0, L + kuy), r = RENK[tip];
    yaz(YLD, 0, i, x + KAMERA_YON.x * 24, y + KAMERA_YON.y * 24, z + KAMERA_YON.z * 24, t0); yaz(YLD, 1, i, vx, vy, vz, L); yaz(YLD, 2, i, dr, g, kuy, en);
    yaz(YLD, 3, i, r.b[0], r.b[1], r.b[2], o); yaz(YLD, 4, i, r.c[0] * 1.3, r.c[1] * 1.3, r.c[2] * 1.3, koz); return i;
  }
  function yildiz(x, y, z, vx, vy, vz, tip, { gec = 0, L = 1.2, dr = 2.4, g = 15, kuy = .30, en = .42, koz = .35, o = 1 } = {}) {
    return yildizYaz(x, y, z, vx, vy, vz, tip, gec, L, dr, g, kuy, en, koz, o);
  }
  // Saçılma: taneler kusursuz küre değil, birkaç kola toplanarak fırlar; patlama doğal durur
  // y0: tanelerin doğduğu kütlenin yarıçapı (m)
  function sacil(x, y, z, n, hiz, tip, { gec = 0, kol = 7, dag = .55, kalk = .30, y0 = 0, L = 1.2, dr = 3, g = 20, kuy = .30, en = .42, koz = .35, o = 1 } = {}) {
    const d0 = R() * TAU;
    for (let i = 0; i < n; i++) {
      const j = i % (kol + 2), a = j < kol ? d0 + j * 2.399 + (R() - .5) * dag * 1.6 : R() * TAU, e = Math.max(-.75, Math.min(.98, (j < kol ? Math.sin(d0 * 3 + j * 1.9) * .62 : R() * 1.8 - .9) + kalk + (R() - .5) * dag)), c = Math.sqrt(1 - e * e), v = hiz * (.35 + .85 * R()), q = y0 * R();
      const ca = Math.cos(a) * c, sa = Math.sin(a) * c;
      yildizYaz(x + ca * q, y + e * q, z + sa * q, ca * v, e * v, sa * v, tip, gec + R() * .03, L * (.55 + R() * .7), dr * (.8 + R() * .4), g, kuy * (.7 + R() * .6), en * (.65 + R() * .7), koz, o * (.75 + R() * .4));
    }
  }
  // Kuyruklu parça: kalın kızıl köz, ardında kabaran is bacağı. Patlamanın kollarını bunlar çizer
  function kuyruklu(x, y, z, a, e, v, tip, { gec = 0, L = 1.3, dr = 1.5, g = 34, en = .8, o = 1.3, is = .85 } = {}) {
    const c = Math.sqrt(1 - e * e), vx = Math.cos(a) * c * v, vz = Math.sin(a) * c * v, i = yildizYaz(x, y, z, vx, e * v, vz, tip, gec, L, dr, g, 1.15, en * 1.15, .35, is);
    yaz(YLD, 4, i, 0, 0, 0, -1); // koz < 0: köz değil is çizer
    yildizYaz(x, y, z, vx, e * v, vz, tip, gec, L, dr, g, .55, en, .45, o);
  }
  const denizIsigi = (x, z, tip, s, L, o, gec = 0) => {
    _denizOpt.gec = gec; _denizOpt.L = L; _denizOpt.s = s * .94; _denizOpt.s2 = s;
    _denizOpt.c = _RENK_SU[tip]; _denizOpt.c2 = RENK[tip].c; _denizOpt.o = o;
    parca(5, x, .42, z, _denizOpt);
  };
  // Beyaz çakış, rengi hemen ardından gelir. m: patlamanın büyüklüğü (m)
  function fisekFlas(x, y, z, m, tip, { gec = 0, L = .10, o = 1 } = {}) {
    const q = 26, X = x + KAMERA_YON.x * q, Y = y + KAMERA_YON.y * q, Z = z + KAMERA_YON.z * q, r = RENK[tip];
    _flas3Opt.gec = gec; _flas3Opt.L = L * 1.2; _flas3Opt.s = m * 3.0; _flas3Opt.s2 = m * 3.8; _flas3Opt.rot = R() * TAU; _flas3Opt.c = _flas3Opt.c2 = r.a; _flas3Opt.o = 1.5 * o;
    parca(3, X, Y, Z, _flas3Opt);
    _flas2Opt.gec = gec; _flas2Opt.L = L; _flas2Opt.s = m * 1.5; _flas2Opt.s2 = m * 1.9; _flas2Opt.rot = R() * TAU; _flas2Opt.c = _FLAS_BEYAZ; _flas2Opt.c2 = r.b; _flas2Opt.o = 1.1 * o;
    parca(2, X, Y, Z, _flas2Opt);
    _flas2Opt.L = L * 3.4; _flas2Opt.s = m * 3.6; _flas2Opt.s2 = m * 4.4; _flas2Opt.rot = R() * TAU; _flas2Opt.c = r.b; _flas2Opt.c2 = r.c; _flas2Opt.o = .50 * o;
    parca(2, X, Y, Z, _flas2Opt);
  }
  // Yanan parça: kara dumanını ardında bırakarak kavisle denize düşer, suda söner
  function yananParca(x, y, z, a, d, yay, ft, r, gec) {
    const X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d * .9, g = gec + ft; if (akAcik && akKay) { x += akX * gec; z += akZ * gec; }
    _ypA.x = x; _ypA.y = y; _ypA.z = z; _ypB.x = X; _ypB.z = Z;
    _ypGulleOpt.gec = gec; _ypGulleOpt.alevSn = .12 + R() * .06; _ypGulleOpt.izSn = .95 + R() * .45;
    gulle(KIZIL, 0, _ypA, _ypB, yay, ft, r, _ypGulleOpt);
    parca(4, X, .35, Z, { gec: g, L: 1.3, s: 1.2, s2: 6, c: _YP_SU, o: .5 }); denizIsigi(X, Z, KIZIL, 15, .35, .8, g);
    for (let i = 0; i < 2; i++) parca(1, X, 1, Z, { gec: g + .05 + i * .12, vx: 1.5, vy: 3.4, L: 1.3 + R() * .5, s: 1.5, s2: 5 + R() * 2, dr: .8, vr: (R() - .5) * .5, c: _YP_BUHAR, o: .34 }); // söndüğü yerde buhar
  }
  // Fitil: gülle yanarken ardına kızıl ve altın kıvılcım döker (karede 0 nesne üretimi)
  const _fit = V3();
  function fitil(q, t) {
    const n = Math.min(4, Math.floor((t - q.fT) * 130)); if (n < 1) return; q.fT = t; if (!ucusYeri(q, _fit)) return;
    const vx = (q.p.x - q.ax) / q.ft, vz = (q.p.z - q.az) / q.ft;
    for (let i = 0; i < n; i++) {
      _fitOpt.vx = vx * (.05 + R() * .3) + (R() - .5) * 13; _fitOpt.vy = (R() - .35) * 13; _fitOpt.vz = vz * (.05 + R() * .3) + (R() - .5) * 13;
      _fitOpt.L = .28 + R() * .42; _fitOpt.s = .20 + R() * .18; _fitOpt.c = RENK[R() < .4 ? ALTIN : KIZIL].b;
      parca(0, _fit.x + KAMERA_YON.x * 6 - vx * .008 * i, _fit.y + KAMERA_YON.y * 6, _fit.z + KAMERA_YON.z * 6 - vz * .008 * i, _fitOpt);
    }
  }

  // Gökten gövdeye inen şimşek. z: 0 kıç · 1 orta · 2 baş
  const _CSim = [[0, .07, 1.15, 1], [.09, .05, .6, .7], [.15, .11, 1.05, 1.05], [.31, .09, .55, .65]];
  function simsekDus(F, gemi, mesh, z, degdi) {
    if (!mesh) return;
    mesh.updateWorldMatrix(true, false);
    const V = elektrikKalibi.al(mesh).vurus[z]; if (!V.length) return; const en = V[(R() * V.length) | 0];
    const h = _hSim.copy(en).applyMatrix4(mesh.matrixWorld), fx1 = KAMERA_YON.x * 14, fy1 = KAMERA_YON.y * 14, fz1 = KAMERA_YON.z * 14;
    const gok = _gokSim.set(h.x + (z - 1) * 21 + (R() - .5) * 60, 330, h.z - 12); // kolun başı gözden kaybolur: havada kesik görünmez
    kol(gok, h, .255, { der: 6, sap: .062, dal: .11, one: 5, cakis: _CSim, dalM: 95, sol: .55 });
    for (let ci = 0; ci < _CSim.length; ci++) {
      const [g, L, o] = _CSim[ci];
      parca(2, h.x + fx1, h.y + fy1, h.z + fz1, { gec: g, L, s: 11, s2: 13, c: RENK[YIL].a, o: .95 * o });
      parca(5, gemi.x, .40, gemi.z, { gec: g, L: L * 2, s: 92, s2: 97, rot: 0, c: [.58, .64, .80], o: .62 * o * 1.6, oran: .8 });
      const hy = h.y; if (g) sonra(g, () => isik?.(gemi.x, hy + 4, gemi.z, 2.9 * o * 1.6, L * 1.4, 0xe6ecff)); else isik?.(gemi.x, hy + 4, gemi.z, 2.9 * o * 1.6, L * 1.4, 0xe6ecff);
    }
    govdeElektrik(mesh, 5, 1.3, en, true); direkElektrik(mesh, 2, .9, true);
    kivilcim(h.x, h.y, h.z, 56, 36, 2, { L: 1.05, s: .27, g: 16, uz: .08, kalk: .7 }); kivilcim(h.x, h.y, h.z, 28, 14, 2, { gec: .05, L: 1.7, s: .20, g: 15, dr: .4 });
    kiymik(h.x, h.y, h.z, 17, 18, 1.3); for (let i = 0; i < 3; i++) karaDuman(h.x + fx1, h.y + fy1, h.z + fz1, 9, 1.8, { gec: .06 + i * .08, o: .5, vy: 6, c: [.16, .16, .17], c2: [.46, .47, .49] });
    F.tuten.push(en); if (F.tuten.length > 6) F.tuten.shift(); degdi?.(h); sars(.50, .25);
  }
  // İlk gülleler: kısa, sert, kızıl patlama
  // Denge: gövdedeki kızıl ateş ve çakış tam güçte kalır; çevreye taşan duman, kıvılcım ve renkli parça toplanır
  // Gemiyi batıran vuruş tam boydur, batırmayan vuruş küçük kalır: asıl haz patlatma anındadır (kullanıcı kararı)
  const SACILMA = .84, DUMAN = .91, NORMAL_BOY = .82;
  let sacilma = SACILMA;
  function havaiKucuk(x, y, z, ol) {
    const m = 8.6 * ol, Y = y + 2 * ol;
    fisekFlas(x, Y, z, m * .85, KIZIL, { L: .09, o: 1.0 });
    hacim(5, KIZIL, x, Y, z, m, m, m * .95, 1.9, { vx: 1.2, vy: 6, cek: 14, sd: -R() * 7 }); // eksi tohum: içinde renkli ışık çakmaz
    { const a = R() * TAU; hacim(5, KIZIL, x + Math.cos(a) * 3 * ol, Y + 2 * ol, z + Math.sin(a) * 2 * ol, m * .6, m * .6, m * .6, 1.4, { gec: .03, vx: Math.cos(a) * 12, vy: 9, vz: Math.sin(a) * 12, cek: 18, sd: -R() * 7 }); }
    sacil(x, Y, z, 12, 76 * sacilma, KIZIL, { L: .8, kol: 4, y0: 2, dr: 2, g: 32, en: .42, kuy: .7, koz: .9, o: 1.2 });
    kivilcim(x, Y, z, 24, 52 * sacilma, KIZIL, { L: .55, s: .22, g: 18, dr: 2 });
    kiymik(x, y, z, 5, 22, 1.0); denizIsigi(x, z, KIZIL, 88 * ol, .5, .8);
    isik?.(x, y + 6, z, 4.2, .25, 0xff4a28); sars(.40, .24);
  }
  // Son gülle: bütün barut birden. Beyaz çakış, kara dumanın içinde kızıl ateş, dumanın içinden sırayla patlayan altın, zümrüt ve safir
  function havaiFinal(gemi, x, y, z, ol) {
    const sd = R() * TAU, L = 3.4, m = 17.5 * DUMAN * ol, Y = y + 8 * ol, cg = Math.cos(gemi.h), sg = -Math.sin(gemi.h);
    fisekFlas(x, Y, z, 18.4 * ol, KIZIL, { L: .13, o: 1.15 }); denizIsigi(x, z, KIZIL, 158 * ol, 1.0, .95);
    isik?.(x, y + 10, z, 5.5, .6, 0xff3a1c); sars(1.0, .5);
    // Ateş: içte gövdeyi saran, üstte kabaran kara kütle, yanlara fırlayan parçaları
    hacim(0, KIZIL, x, y + 1, z, 13 * ol, 13 * ol, 9.5 * ol, 1.5, { vy: 3, cek: 5 });
    hacim(5, KIZIL, x, Y, z, m, m, m * .92, L, { vx: 1.6, vy: 9, cek: 26, sd });
    for (let i = 0; i < 3; i++) { const a = sd + .5 + i * 2.1 + R() * .6, c = Math.cos(a), s = Math.sin(a), v = (20 + R() * 16) * sacilma, b = m * (.46 + R() * .20); hacim(5, KIZIL, x + c * 8 * ol, y + (4 + R() * 9) * ol, z + s * 6 * ol, b, b, b, 2 + R() * .9, { gec: .02 + R() * .05, vx: c * v, vy: 5 + R() * 14, vz: s * v, cek: i % 2 ? 32 : 14, sd: -R() * 7 }); }
    // Güverte: ateş gövde boyunca başa ve kıça yürür, ikisi de kendi çakışıyla patlar
    for (let i = -1; i < 2; i += 2) {
      const g = i < 0 ? .05 : .11, X = x + cg * i * 9 * ol, Z = z + sg * i * 9 * ol, b = (9.5 + R() * 1.5) * ol;
      fisekFlas(X, y + 2 * ol, Z, 7 * ol, KIZIL, { gec: g, L: .085, o: .9 });
      hacim(5, KIZIL, X, y + 3 * ol, Z, b, b, b * .9, 2.2, { gec: g, vx: cg * i * 7, vy: 6, vz: sg * i * 7, cek: 22, sd: -R() * 7 });
      kivilcim(X, y + 3 * ol, Z, 16, 46 * sacilma, KIZIL, { gec: g, L: .6, s: .24, g: 20, dr: 1.8 });
    }
    // Kollar: is bacaklı kızıl parçalar birkaç yöne küme küme fırlar, kavisle denize düşer
    for (let i = 0; i < 4; i++) {
      const a0 = sd + i * 1.7 + (R() - .5) * 1.1, e0 = -.2 + R() * .85, v0 = (62 + R() * 48) * sacilma, n = 2 + (R() * 2.5 | 0);
      for (let k = 0; k < n; k++) kuyruklu(x + Math.cos(a0) * (6 + R() * 7) * ol, Y + e0 * 9 * ol, z + Math.sin(a0) * (4 + R() * 5) * ol, a0 + (R() - .5) * .75, Math.max(-.6, Math.min(.92, e0 + (R() - .5) * .5)), v0 * (k ? .45 + R() * .5 : 1.05), i === 2 && k === 1 ? ALTIN : KIZIL, { gec: .01 + R() * .07, L: .85 + R() * .75, en: k ? .42 + R() * .35 : .95 });
    }
    for (let i = 0; i < 4; i++) { const a = sd + 1.2 + i * 1.57 + (R() - .5) * .7, d = 11 * ol; yananParca(x + Math.cos(a) * d, y + 5 * ol, z + Math.sin(a) * d * .8, a, (16 + R() * 24) * sacilma, (11 + R() * 14) * sacilma, .75 + R() * .5, .42 + R() * .3, .20 + R() * .35); } // çakışlardan sonra, dumanın kenarından çıkar
    // Köz yağmuru: ince, tane tane, asılı kalıp söner
    sacil(x, Y, z, 13, 104 * sacilma, KIZIL, { L: 1.2, kol: 3, y0: 13 * ol, dr: 1.9, g: 36, en: .34, kuy: 1.25, koz: 1, o: 1.3 });
    sacil(x, Y, z, 7, 88 * sacilma, ALTIN, { gec: .04, L: 1.6, kol: 3, y0: 13 * ol, dr: 1.7, g: 30, en: .30, kuy: 1.7, koz: 1, o: 1.1 });
    kivilcim(x, Y, z, 46, 74 * sacilma, KIZIL, { L: .55, s: .26, g: 20, dr: 2.2, uz: .06 });
    for (let i = 0; i < 22; i++) { const a = R() * TAU, v = 20 + R() * 30, d = (7 + R() * 7) * ol, k = R(), tc = i % 3 ? _HAVA_TAHTA1 : _HAVA_TAHTA0; parca(6, x + Math.cos(a) * d, y + 3 + R() * 6, z + Math.sin(a) * d * .7, { gec: .15 + R() * .16, vx: Math.cos(a) * v, vy: 12 + R() * 20, vz: Math.sin(a) * v, L: 1.7, s: .8 + k * k * 2.6, dr: .35, g: 19, vr: (R() - .5) * 24, c: tc }); }
    // Zincir: dumanın içindeki dört barut kesesi. Sarı, yeşil, mavi ve yine kızıl; her biri aynı kara dumanlı gerçek patlama
    // (yön ve sıra, ana kütlenin içindeki ışıkla aynı: kütle önce içeriden o renge döner, sonra oradan yarılır)
    for (let j = 0; j < 4; j++) {
      const tip = _HAVA_ZINCIR[j], isikC = _HAVA_ISIK[j], g = (.055 + .052 * j) * L, a = sd + j * 2.4, c = Math.cos(a), s = Math.sin(a), b = m * (j < 3 ? .55 : .48), X = x + c * m * .60 + 1.4 * g, Yj = Y + (-.08 + .13 * j) * m + 5 * g, Z = z + s * m * .46;
      fisekFlas(X, Yj, Z, 7.5 * ol, tip, { gec: g, L: .08, o: .9 }); denizIsigi(X, Z, tip, 108 * ol, .55, .95, g);
      hacim(5, tip, X, Yj, Z, b * 1.22, b * .92, b * 1.02, 1.9, { gec: g, aci: a, vx: c * 15, vy: 7, vz: s * 12, cek: 34, sd: -R() * 7 });
      for (let i = 0; i < 3; i++) kuyruklu(X, Yj, Z, a + (R() - .5) * 1.9, -.1 + R() * .85, (48 + R() * 40) * sacilma, tip, { gec: g + R() * .03, L: .8 + R() * .5, en: .5 + R() * .35 });
      sacil(X, Yj, Z, 7, 80 * sacilma, tip, { gec: g, L: .95, kol: 2, kalk: .2, y0: 6, dr: 2, g: 32, en: .42, kuy: .9, koz: 1, o: 1.35 });
      kivilcim(X, Yj, Z, 10, 50 * sacilma, KIZIL, { gec: g, L: .5, s: .22, g: 20, dr: 2 });
      sonra(g, () => { isik?.(X, Yj, Z, 3.2, .2, isikC); sars(.35, .18); });
    }
    // Çıtırtı: duman dağılırken içinde dalga dalga minik beyaz altın çakışlar
    for (let i = 0; i < 66; i++) {
      const a = R() * TAU, d = Math.sqrt(R()) * m * 1.35, dal = i % 3, g = .62 + dal * .30 + R() * .34, X = x + Math.cos(a) * d, Yc = Y + (R() - .35) * m * 1.1 + 6 * g, Z = z + Math.sin(a) * d * .6, q = 30, b = 4.5 + R() * R() * 8;
      _flas3Opt.gec = g; _flas3Opt.L = .07 + R() * .07; _flas3Opt.s = b; _flas3Opt.s2 = b * 1.15; _flas3Opt.rot = R() * TAU; _flas3Opt.c = _flas3Opt.c2 = RENK[i % 4 ? ALTIN : KIZIL].b; _flas3Opt.o = 1.5;
      parca(3, X + KAMERA_YON.x * q, Yc + KAMERA_YON.y * q, Z + KAMERA_YON.z * q, _flas3Opt);
    }
    // Vurulan yer gemiyle birlikte gider: orada kızıl kor nefes alır, kara duman tüter, köz savrulur
    const yer0 = Math.max(-6 * ol, Math.min(6 * ol, (x - gemi.x) * cg + (z - gemi.z) * sg));
    let liste = havaiTuten.get(gemi); if (!liste) havaiTuten.set(gemi, liste = []);
    for (let i = liste.length - 1; i >= 0; i--) if (uT.value > liste[i].bit) { liste[i] = liste[liste.length - 1]; liste.pop(); }
    let tutU = 1;
    const tutAdim = () => {
      const c = Math.cos(gemi.h), s = -Math.sin(gemi.h), q = yer0 + (R() - .5) * 9 * ol, gx = gemi.x + c * q, gz = gemi.z + s * q;
      karaDuman(gx + KAMERA_YON.x * 22, (7 + R() * 5) * ol + KAMERA_YON.y * 22, gz + KAMERA_YON.z * 22, 10 * ol, 1.8, { o: .42 * tutU, vy: 10, c: _TUTEN_C1, c2: _TUTEN_C2 });
      _flas2Opt.gec = 0; _flas2Opt.L = .34 + R() * .2; _flas2Opt.s = (5 + R() * 4) * ol; _flas2Opt.s2 = 9 * ol; _flas2Opt.rot = R() * TAU; _flas2Opt.c = RENK[KIZIL].b; _flas2Opt.c2 = RENK[KIZIL].c; _flas2Opt.o = .55 * tutU;
      parca(2, gx + KAMERA_YON.x * 20, 5 * ol + KAMERA_YON.y * 20, gz + KAMERA_YON.z * 20, _flas2Opt);
      if (R() < .7 * tutU) kor(gx, 5 * ol, gz, 2, 2.5, KIZIL, { gec: 0, L: 1.5, kalk: 1.1 });
    };
    const tuten = surdur(3.6, .09, k => {
      if (gemi.hp <= 0) { tuten.bit = 0; e.havaiSondur(gemi); return; } // batan gemi yeniden doğunca tütmez
      if (k > .7 && gorunen(gemi)) { tutU = Math.min(1, (3.9 - k) / 1.6); gemiyle(gemi, tutAdim); }
    });
    liste.push(tuten);
    kor(x, y + 2, z, 22, 9 * ol, KIZIL, { gec: .3, L: 2.4 });
  }
  const yuklu = [];
  const _u1 = V3(), _u2 = V3(), _suTmp = { x: 0, z: 0 };
  const ucusYeri = (q, o) => { const k = (uT.value - q.t0) / q.ft; return k > .03 && k < .97 ? o.set(q.ax + (q.p.x - q.ax) * k, q.ay + (q.p.y - q.ay) * k + 4 * q.yay * k * (1 - k), q.az + (q.p.z - q.az) * k) : null; };
  const girdap = { acik: false, t0: 0, sure: 3, aci: 0, akis: 0, patladi: false, x: 0, z: 0, k: 0 };
  const e = {
    // Uçuş. a, b: {x,y,z} · dönen değer yok; varışta ne olacağını çağıran bilir (süre ft)
    // Rum Ateşi'nin iki uçuşu: 1 kara duman · 2 ateş yağmuru
    rumUcus: 1,
    rumGulle(a, b, yay, ft, gec = 0) { [rumDuman, rumYagmur][e.rumUcus - 1](a, b, yay, ft, gec); },

    // Oyundaki Kor Güllesi. s: hedefin canlı durumu (yoksa son bilinen p noktasına gider) · boy: geminin boyunca düşeceği yer (m) · gy: güverte yüksekliği
    // iska: havada çatlamaz, {dx,dz} kadar geminin yanına, suya düşer. Dönen kayıt ucusSil'e verilir
    korGulle(a, s, p, yay, ft, { boy = 0, dx = 0, dz = 0, gy = 4, ol = 1, iska = false, gec = 0 } = {}) {
      const kb = iska ? ft : ft * (.86 + R() * .03), y = iska ? .5 : gy + (5 + R() * 3) * ol, q = { s, boy, dx, dz, gy, ol, iska, ft, kb, y, aktif: true, b: benim, t0: uT.value + gec, p: { x: p.x, y, z: p.z, h: 0 } };
      if (s?.hp > 0) gemideYaz(q, kb + gec, y, q.p);
      q.i = gulle(0, 0, a, q.p, yay * (.55 + R() * .2), kb, .95, { gec, alevSn: .10, izSn: 1.9, kup: 1 }); G.tut.add(q.i); ucan.push(q); return q; // alçak kavis: küp olağan gülleden yükseğe çıkmaz
    },
    // Oyundaki Fırtına güllesi: hedefin bordasına alçak kavisle gider. es: salvonun bir önceki güllesi, aralarında elektrik atlar · yanal: bordanın geminin ortasına uzaklığı (m)
    firtinaUcus(a, s, p, yay, ft, { boy = 0, yanal = 0, y = 3, dx = 0, dz = 0, gec = 0, es = null } = {}) {
      const q = { s, boy, yanal, dx, dz, y, ft, kb: ft, simsek: true, aktif: true, b: benim, t0: uT.value + gec, ax: a.x, ay: a.y, az: a.z, yay: yay * (.62 + R() * .2), p: { x: p.x, y, z: p.z, h: 0 } };
      if (s?.hp > 0) gemideYaz(q, ft + gec, y, q.p);
      q.i = gulle(1, 1, a, q.p, q.yay, ft, .95, { gec, alevSn: .13, izSn: .5 }); G.tut.add(q.i); ucan.push(q);
      if (es && Math.abs(es.t0 - q.t0) < .25) {
        const bag = surdur(ft + gec, .075, () => {
          if (!q.aktif || !es.aktif) { bag.bit = 0; return; }
          if (R() < .45) return;
          const u = ucusYeri(q, _u1), v = ucusYeri(es, _u2);
          if (u && v && u.distanceTo(v) < 22) kol(u, v, .07, { der: 4, sap: .17, guc: .75, L: .055 + R() * .03, one: 6 });
        });
      }
      return q;
    },
    ucusSil(q) { const i = ucan.indexOf(q); if (i < 0) return; ucan[i] = ucan[ucan.length - 1]; ucan.pop(); q.aktif = false; q.s = null; G.tut.delete(q.i); yaz(G, 0, q.i, 0, -999, 0, -999); },

    // Yüklü gülleler: uçarken birbirine elektrik atlatır
    firtinaGulle(a, b, yay, ft, gec = 0) {
      gulle(1, 1, a, b, yay, ft, .95, { gec, alevSn: .13, izSn: .5 });
      const t0 = uT.value + gec; yuklu.push({ a, b, yay, ft, t0 }); for (let i = yuklu.length - 1; i >= 0; i--) if (uT.value > yuklu[i].t0 + yuklu[i].ft) yuklu.splice(i, 1);
      const yer1 = (q, o) => { const k = (uT.value - q.t0) / q.ft; return k > .03 && k < .97 ? o.set(q.a.x + (q.b.x - q.a.x) * k, q.a.y + (q.b.y - q.a.y) * k + 4 * q.yay * k * (1 - k), q.a.z + (q.b.z - q.a.z) * k) : null; };
      const ben = yuklu[yuklu.length - 1], once = yuklu[yuklu.length - 2];
      if (once && Math.abs(once.t0 - t0) < .2) surdur(ft, .075, () => { if (R() < .45) return; const p = yer1(ben, V3()), q = yer1(once, V3()); if (p && q && p.distanceTo(q) < 22) kol(p, q, .07, { der: 4, sap: .17, guc: .75, L: .055 + R() * .03, one: 6 }); });
    },
    girdapGulle: (a, b, yay, ft, gec = 0) => gulle(SU, 2, a, b, yay, ft, 1.5, { gec, alevSn: .20, izSn: .9 }),

    // ---------- 1 · RUM ATEŞİ ----------
    // gemi: {x,z,h,v,gemiOlcek} canlı nesne · noktalar: {x,y,z,gec} (gec: ilk vuruştan sonra kaç sn) · yan: vurulan borda (+1/-1) · sure: yanma süresi
    // Deniz isabet noktasında yanar; gövdedeki yangın gemiyle gider, kıça yürür ve arkasındaki ize dökülür. Yanarken yeni isabet süreyi baştan başlatır
    // patla: false ise güverte patlaması çizilmez (başka bir efekt çiziyordur) · orta: yangının gemi boyundaki yeri, verilmezse noktaların ortası
    rumIsabet(gemi, noktalar, yan, sure = 5, { patla = true, orta = null } = {}) {
      const ol = gemi.gemiOlcek || 1, c = Math.cos(gemi.h), s = -Math.sin(gemi.h), ust = e.rumUcus === 2, sx = ust ? 0 : Math.sin(gemi.h) * yan, sz = ust ? 0 : Math.cos(gemi.h) * yan, hx = hizX(gemi), hz = hizZ(gemi), kic = -7.6 * ol, t = uT.value;
      if (patla) e.rumPatla(gemi, noktalar, sx, sz);
      // Aynı salvonun sonraki gülleleri ya da hemen ardından gelen salvo: yeni şerit açılmaz, süren yangının süresi tazelenir
      const Y0 = yanan.get(gemi); if (Y0 && Y0.ate.bit > t && t - Y0.son.t < 1) { Y0.ate.bit = t + sure; Y0.b = Y0.b || benim; Y0.parca.forEach(q => uzat(q, t + sure + .6)); Y0.son.sure = t + sure - Y0.son.t; return; }
      // Düştüğü yerde deniz tutuşur ve orada kalır. Tek şerittir: isabette geniş başlar, geminin izine doğru incelir; ince ucundan başlayarak söner
      let dw = 0; for (const n of noktalar) dw += ((n.x - gemi.x) * c + (n.z - gemi.z) * s) / noktalar.length;
      const son = { x: 0, z: 0, yol: 0, yan: ust ? 0 : yan, en: ust ? .74 : 1, t, ol, sure }, bas = d => { const o = izYan(son, d), b = (ust ? kic : dw - 9) + d; return { x: gemi.x + c * b + sx * o, z: gemi.z + s * b + sz * o }; };
      Object.assign(son, bas(0)); son.bx = son.x; son.bz = son.z; if (!ust) for (let d = 3.5; d < 15; d += 3.5) { const q = bas(d); izDilim(son, q.x, q.z, 3.5, 1e4, .06 + Math.abs(d - 9) * .02); }
      { const q = bas(9); parca(5, q.x, .45, q.z, { gec: ust ? .45 : .10, L: sure * 1.3, s: 58, s2: 62, rot: 0, c: [1.3, .42, .07], o: .6, oran: .8 }); kor(q.x, 1, q.z, 20, 7, 0, { gec: ust ? .7 : .2 }); }
      let Y = yanan.get(gemi);
      // Gemi durur gibiyse deniz olduğu yerde yanar; önceki şerit hâlâ yanıyorsa yenisi o sönerken başlar
      let serili = null;
      if (ust && (gemi.v || 0) < 6) {
        const g = Y?.serili, kal = g && Math.hypot(g.x - gemi.x, g.z - gemi.z) < 10 ? Math.max(0, g.bit - t - .5) : 0;
        izSer(gemi, ol, sure, kal, true); serili = { x: gemi.x, z: gemi.z, bit: t + sure };
      }
      if (Y) Y.serili = serili;
      if (Y && Y.ate.bit > t) { Y.ate.bit = t + sure; Y.parca.forEach(q => uzat(q, t + sure + .6)); Y.eski = Y.eski || Y.son; Y.son = son; Y.b = benim; return; }
      // İsabetin gemi boyundaki yeri
      let dx = orta ?? 0; if (orta == null) for (const n of noktalar) dx += ((n.x - gemi.x - hx * (n.gec || 0)) * c + (n.z - gemi.z - hz * (n.gec || 0)) * s) / noktalar.length; dx = Math.max(-6 * ol, Math.min(6 * ol, dx));
      Y = { parca: [], ate: null, son, b: benim, serili }; yanan.set(gemi, Y);
      const ek = (y, d, rx, rz, h, gec, guc) => Y.parca.push(alev(gemi.x, y * ol, gemi.z, rx * ol, rz * ol, h * ol, sure + .6 - gec, { gec, yon: gemi.h, gemi, dx: d, guc }));
      ek(3.7, dx, 6.5, 3.4, 13, .12, .95); ek(3.6, (dx + kic) / 2, 6.5, 3.2, 10, .75, .92); ek(9, dx - 1.5 * ol, 6, 2.6, 13, 1.3, .72);
      for (let i = 0; i < 3; i++) Y.parca.push(sivi(gemi, dx + (kic * .75 - dx) * i / 2, yan, 3.9 * ol, (4.6 + R() * 1.4) * ol, 4.1 * ol, sure + .6, .08 + i * .22));
      Y.ate = surdur(sure, .05, k => {
        const c = Math.cos(gemi.h), s = -Math.sin(gemi.h), v = gemi.v || 0;
        // Yanarken yeni isabet aldıysa kıç yeni şeride varana kadar eski iz sürer, arada boşluk kalmaz
        if (Y.eski && (Y.son.bx - gemi.x) * c + (Y.son.bz - gemi.z) * s < kic) Y.eski = null;
        const S = Y.eski || Y.son;
        // Kıçtan ize dökülen yanan yağ, isabet yerindeki şeridi geminin gerçek yolu boyunca sürdürür (ışınlanmada dev şerit çekilmez!)
        const o = izYan(S, S.yol + 3.4), X = gemi.x + c * kic + Math.sin(gemi.h) * S.yan * o, Z = gemi.z + s * kic + Math.cos(gemi.h) * S.yan * o, u = Math.hypot(X - S.x, Z - S.z);
        if (u > 26) { S.x = X; S.z = Z; S.yon = S.uc = null; }
        else if (u > 3.4 && v > 2 && (X - S.x) * c + (Z - S.z) * s > 0) izDilim(S, X, Z, u, v, 0);
        if (gorunen(gemi) && R() < .45) gemiyle(gemi, () => {
          const q = dx + (kic - dx) * R(), gx = gemi.x + c * q, gz = gemi.z + s * q;
          karaDuman(gx + KAMERA_YON.x * 26, (13 + R() * 8) * ol + KAMERA_YON.y * 26, gz + KAMERA_YON.z * 26, 12 * ol, 2.3, { o: .22, vy: 9, c: [.13, .115, .105], c2: [.30, .285, .275] });
          if (R() < .7) kor(gx, 5 * ol, gz, 2, 2, 0, { gec: 0, L: 1.6, kalk: 1.2 });
          _suTmp.x = gemi.x + c * kic * .6; _suTmp.z = gemi.z + s * kic * .6;
          suIsigi(_suTmp, 0, .55, 50, .22);
          if (Y.b) isik?.(gemi.x, 7, gemi.z, 1.7 + R() * .5, .3, 0xff8a2a); // tek ışık var: çok gemi yanarken aralarında gezinmesin
        });
      });
    },

    // Güllenin değdiği yerdeki patlama, yangın çıkarmadan (yangını rumIsabet başlatır)
    rumPatla(gemi, noktalar, sx = 0, sz = 0) {
      const n0 = noktalar[0];
      gemiyle(gemi, () => noktalar.forEach(n => {
        const g = n.gec || 0;
        hacim(0, 0, n.x, n.y + 1.2, n.z, 7.4, 7.4, 6.8, 1.5, { gec: g, vx: sx * 2, vy: 3.6, vz: sz * 2, cek: 7 });
        flasla(n.x, n.y + 1, n.z, 17, 0, { gec: g, L: .12, o: .8, yer: .5 });
        for (let j = 0; j < 8; j++) { const a = R() * TAU, v = 3 + R() * 8; parca(0, n.x, n.y + 1, n.z, { gec: g, vx: Math.cos(a) * v * .6 + sx * v * .5, vy: 3 + R() * 7, vz: Math.sin(a) * v * .6 + sz * v * .5, L: 1.2, s: .42 + R() * .3, s2: .22, dr: .3, g: 15, rot: .13, c: RENK[0].a, c2: RENK[0].b, o: 1.2 }); }
        kivilcim(n.x, n.y + 1, n.z, 10, 24, 0, { gec: g });
      }), 0);
      isik?.(n0.x + sx * 4, n0.y + 2, n0.z + sz * 4, 4, .7, 0xff8a2a); sars(.45, .35);
    },
    // Gemi battı, limana girdi ya da görünmez oldu: gövdedeki ateş yarım saniyede söner; denizdeki yağ olduğu yerde yanıp biter
    // batti: gemi arkasına yeterince iz bırakamadan battıysa şerit battığı yere serilir ve kalan süre boyunca yanar
    sondur(gemi, batti = false) {
      const Y = yanan.get(gemi); if (!Y) return; const t = uT.value;
      if (batti && !Y.serili && Y.son.yol < 14 && Y.ate.bit - t > .5) izSer(gemi, gemi.gemiOlcek || 1, Y.ate.bit - t);
      yanan.delete(gemi); Y.ate.bit = Math.min(Y.ate.bit, t); Y.parca.forEach(q => kisalt(q, q.t0 > t ? q.t0 + .01 : t + .5));
    },

    // ---------- 2 · FIRTINA ÇAĞIRAN ----------
    // kac: yükün kaçıncı salvosu. 1-3 yük biriktirir, elektrik gemide giderek artar; 4 hepsini boşaltır, her boşalma aynı büyüklüktedir
    // bag: yeni isabet gelmezse yükün kaç sn sonra söneceği · degdi(p): şimşeğin yaktığı nokta
    firtinaDegdi(gemi, noktalar) { // her güllenin kendi küçük çakması
      const fx1 = KAMERA_YON.x * 12, fy1 = KAMERA_YON.y * 12, fz1 = KAMERA_YON.z * 12;
      gemiyle(gemi, () => { for (let i = 0; i < noktalar.length; i++) {
        const n = noktalar[i], g = n.gec || 0; parca(2, n.x + fx1, n.y + fy1, n.z + fz1, { gec: g, L: .09, s: 7, s2: 9, c: RENK[YIL].a, o: .9 });
        kivilcim(n.x, n.y + 1, n.z, 12, 22, 2, { gec: g, L: .55, s: .15 });
        parca(1, n.x, n.y + 1, n.z, { gec: g + .04, vx: 1, vy: 2.5, L: 1.1, s: 2, s2: 6, dr: 1, c: [.34, .42, .54], c2: [.22, .27, .34], o: .5 });
      } }, 0);
    },
    firtinaIsabet(gemi, mesh, noktalar, kac, bag = 8, degdi = null) {
      e.firtinaDegdi(gemi, noktalar);
      isik?.(gemi.x, 8, gemi.z, 1.6, .16, 0xdfe6ff);
      let F = firtinali.get(gemi); if (!F) firtinali.set(gemi, F = { tuten: [], yuk: null, kac: 0, ak: null, tut: null, n: 0, mesh, degdi: null, patlar: false, bitti: false });
      F.mesh = mesh;
      const t = uT.value;
      if (kac > 3) { if (F.yuk) F.yuk.bit = t; F.patlar = true; F.degdi = degdi; const F0 = F; sonra(.12, () => { if (!F0.bitti) e.elektronFirtinasi(gemi, F0.mesh || mesh, degdi); }); return; }
      const n = noktalar[0], yer0 = mesh.worldToLocal(_yer0.set(n.x, n.y, n.z)); gemiyle(gemi, () => { govdeElektrik(mesh, kac, .9 + kac * .12, yer0, true); govdeElektrik(mesh, kac, .8 + kac * .12, null, true); }); // vurulan yerden dağılır
      e.firtinaYuk(gemi, mesh, kac, bag);
    },
    // Gemide duran yük: kac arttıkça sıklaşan elektrik. Aynı gemide yeniden çağrılırsa süresi tazelenir
    firtinaYuk(gemi, mesh, kac, bag = 8) {
      const F = firtinali.get(gemi), t = uT.value; if (!F) return; F.kac = kac; F.benim = benim; F.mesh = mesh;
      if (F.yuk && F.yuk.bit > t) { F.yuk.bit = t + bag; return; }
      F.yuk = surdur(bag, .12, () => gorunen(gemi) && F.mesh && (F.benim || R() < KALABALIK / firtinali.size) && gemiyle(gemi, () => {
        const g = Math.min(1, (F.yuk.bit - uT.value) / 1.6), y = Math.min(3, F.kac), m = F.mesh;
        m.updateWorldMatrix(true, false);
        if (R() < _YUK_SANS[y] * g) govdeElektrik(m, y > 2 && R() < .5 ? 2 : 1, (.80 + y * .14) * (.5 + .5 * g), null, true);
        if (y > 1 && R() < .10 * y * g) direkElektrik(m, 1, .5 + y * .1, true);
        if (y > 2 && R() < .25 * g) isik?.(gemi.x, 7, gemi.z, .8 + R() * .5, .08, 0xdfe6ff);
      }));
    },
    // Bağ sürüyor: gemi başka bir hasar aldı, yük baştan 8 saniye daha durur
    firtinaTazele(gemi, bag = 8) { const F = firtinali.get(gemi), t = uT.value; if (F?.yuk && F.yuk.bit > t) F.yuk.bit = t + bag; },
    // Yük siner: gemi battı, limana girdi ya da görünürden çıktı. Süren patlama da kesilir; gemiyi batıran patlamanın ilk şimşeği batarken iner
    firtinaSondur(gemi, batti = false) {
      const F = firtinali.get(gemi); if (!F) return; F.bitti = true;
      if (batti && F.patlar && F.mesh && gorunen(gemi)) simsekDus(F, gemi, F.mesh, 1, F.degdi);
      if (F.yuk) F.yuk.bit = uT.value; if (F.ak) F.ak.bit = uT.value; if (F.tut) F.tut.bit = uT.value;
      F.mesh = F.degdi = null; F.patlar = false; firtinali.delete(gemi);
    },
    firtinaVar(gemi) { const F = firtinali.get(gemi), t = uT.value; return !!F && !!((F.yuk && F.yuk.bit > t) || (F.ak && F.ak.bit > t) || (F.tut && F.tut.bit > t)); },
    // Biriken yük boşalır: gökten gövdenin ayrı yerlerine art arda üç eşit şimşek, ardından kalan elektrik söner, yanan yerler tüter
    elektronFirtinasi(gemi, mesh, degdi) {
      const F = firtinali.get(gemi); if (!F || F.bitti) return; // boşalmadan önce battı
      const sure = 1.6; F.patlar = false; F.degdi = null; if (mesh) F.mesh = mesh;
      const n = F.n++;
      for (let i = 0; i < 3; i++) {
        const hedefZ = _FIRTINA_SIRA[(i + n) % 3], sonMu = i === 2;
        const indir = () => { if (F.bitti || !F.mesh || !gorunen(gemi)) return; gemiyle(gemi, () => simsekDus(F, gemi, F.mesh, hedefZ, degdi)); cak(sonMu ? .15 : .08, .09); };
        if (i) sonra(i * .40, indir); else indir();
      }
      const t = uT.value, bit = t + sure;
      if (F.ak && F.ak.bit > t) { F.ak.bit = bit; if (F.tut) F.tut.bit = bit + 1.6; return; }
      F.ak = surdur(sure, .10, () => gorunen(gemi) && F.mesh && gemiyle(gemi, () => {
        const g = Math.min(1, (F.ak.bit - uT.value) / .8), m = F.mesh; m.updateWorldMatrix(true, false);
        govdeElektrik(m, g < 1 ? 1 : 2, 1.15 * (.4 + .6 * g), null, true);
        if (R() < .6 * g) direkElektrik(m, 1, .8, true);
        if (R() < .5) isik?.(gemi.x, 7, gemi.z, 1.1 + R() * .8, .08, 0xdfe6ff);
      }));
      const gx2 = KAMERA_YON.x * 24, gy2 = KAMERA_YON.y * 24, gz2 = KAMERA_YON.z * 24;
      F.tut = surdur(sure + 1.6, .12, () => gorunen(gemi) && F.mesh && gemiyle(gemi, () => { // yanık yerler gemiyle birlikte gider, oradan tüter
        if (!F.tuten.length) return;
        F.mesh.updateWorldMatrix(true, false);
        const q = _a.copy(F.tuten[(R() * F.tuten.length) | 0]).applyMatrix4(F.mesh.matrixWorld);
        karaDuman(q.x + gx2, q.y + 1 + gy2, q.z + gz2, 9, 1.9, { o: .36, vy: 7.5, c: [.15, .15, .155], c2: [.45, .455, .465] }); if (R() < .3) kor(q.x, q.y, q.z, 1, 1, 0, { gec: 0, L: 1.2 });
      }));
    },

    // ---------- HAVAİ FİŞEK ----------
    // Uçuş: kara gövde, ardında kızıl alev, dökülen fitil kıvılcımı ve is. Alçak kavis; hedef canlıdır, yeri her karede düzeltilir
    havaiUcus(a, s, p, yay, ft, { boy = 0, yanal = 0, y = 5, dx = 0, dz = 0, gec = 0, buyuk = false } = {}) {
      const q = { s, boy, yanal, dx, dz, y, ft, kb: ft, simsek: true, aktif: true, b: benim, t0: uT.value + gec, fT: uT.value + gec + .001, ax: a.x, ay: a.y, az: a.z, yay: yay * (.58 + R() * .22), p: { x: p.x, y, z: p.z, h: 0 } };
      if (s?.hp > 0) gemideYaz(q, ft + gec, y, q.p);
      q.i = gulle(KIZIL, 0, a, q.p, q.yay, ft, buyuk ? 1.15 : .85, { gec, alevSn: .11, izSn: 1.5, kup: 1 }); G.tut.add(q.i); ucan.push(q); return q;
    },
    // Güllenin gemiye değdiği an. final: salvonun son güllesi, asıl patlama · batti: gemiyi bu gülle batırdı
    havaiVur(gemi, n, final = false, batti = false) {
      const b = batti ? 1 : NORMAL_BOY, ol = Math.min(1.5, gemi.gemiOlcek || 1) * b; sacilma = SACILMA * b; gemiyle(gemi, () => final ? havaiFinal(gemi, n.x, n.y, n.z, ol) : havaiKucuk(n.x, n.y, n.z, ol), 1);
    },
    havaiSondur(gemi) {
      const liste = havaiTuten.get(gemi); if (!liste) return;
      for (let i = 0; i < liste.length; i++) liste[i].bit = 0;
      havaiTuten.delete(gemi);
    },
    havaiTutenler: () => havaiTuten,

    // ---------- 3 · DENİZYARAN ----------
    // a: namlu, b: geçip gittiği son nokta · hiz m/sn. Dönen değer: uçuş süresi
    mizrakAt(a, b, hiz = 125) {
      const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, ft = L / hiz, t0 = uT.value;
      Object.assign(mizrak, { t0, ft, acik: true }); mizrak.a.set(a.x, a.y, a.z); mizrak.b.set(b.x, b.y, b.z); MIZ.visible = true; mizrak.eks.set(uz, 0, -ux);
      const by = 6.4, i = yer(YAR, t0, ft + 1.8);
      yaz(YAR, 0, i, a.x + ux * 3, 0, a.z + uz * 3, t0 + 3 / hiz); yaz(YAR, 1, i, ux, uz, L - 3, hiz); yaz(YAR, 2, i, by, 8.0, 2.4, 0);
      for (const y of [-1, 1]) { const j = yer(DUV, t0, ft + 1.6); yaz(DUV, 0, j, a.x + ux * 3, 0, a.z + uz * 3, t0 + 3 / hiz); yaz(DUV, 1, j, ux, uz, L - 3, hiz); yaz(DUV, 2, j, by, 0, 17.5, y); }
      // Namlu: uzun, dar ve sert alev
      hacim(1, 2, a.x + ux * 12.5, a.y + .3, a.z + uz * 12.5, 9.5, 3.6, 3.6, 1.3, { aci: Math.atan2(uz, ux), vx: ux * 5, vz: uz * 5, cek: 1.5 });
      flasla(a.x + ux * 2, a.y, a.z + uz * 2, 26, 2, { L: .14 }); kivilcim(a.x + ux * 2, a.y, a.z + uz * 2, 34, 50, 2, { yon: { x: ux, y: .10, z: uz }, ac: .36, L: .6 });
      for (let j = 0; j < 5; j++) parca(1, a.x + ux * (3 + j * 2.6), a.y + .5, a.z + uz * (3 + j * 2.6), { gec: .05 + j * .03, vx: ux * 7 + .8, vy: 1.2, vz: uz * 7, L: 2.3, s: 2.6, s2: 8, dr: 1.4, vr: (R() - .5) * .5, c: [.40, .38, .36], c2: [.52, .51, .50], o: .42 });
      isik?.(a.x + ux * 3, a.y + 2, a.z + uz * 3, 4, .3, 0xffb060); sars(.55, .3);
      // Güllenin önünde kabaran su: yana ve ileri fışkırır, ardında ince su dumanı kalır
      for (let s = 9; s < L - 1; s += .8 + R() * 2.2) {
        const g = s / hiz, X = a.x + ux * s, Z = a.z + uz * s;
        for (const y of [-1, 1]) if (R() < .8) { const v = 6 + R() * 13, il = 8 + R() * 22; parca(7, X - uz * y * 2.2, 1, Z + ux * y * 2.2, { gec: g - .01 + R() * .03, vx: -uz * y * v + ux * il, vy: 7 + R() * 12, vz: ux * y * v + uz * il, L: .6 + R() * .3, s: .30 + R() * .22, s2: .14, dr: 1.2, g: 20, rot: .075, c: [.90, .97, 1.0], o: .95 }); }
        if (R() < .5) { const y = R() < .5 ? -1 : 1; parca(1, X - uz * y * 5.5, 2.4, Z + ux * y * 5.5, { gec: g, vx: ux * 10 - uz * y * 3, vy: 2.2, vz: uz * 10 + ux * y * 3, L: .55 + R() * .3, s: 2.2, s2: 5.5, dr: 2.2, vr: (R() - .5) * 1.2, c: [1.15, 1.22, 1.25], o: .30 }); }
      }
      // Geçtiği hatta savrulan serpinti: gülle geçtikten hemen sonra doğar
      for (let s = 7; s < L; s += 1.05) {
        const g = s / hiz, y = R() < .5 ? -1 : 1, w = by * (.9 + R() * .7), X = a.x + ux * s - uz * y * w, Z = a.z + uz * s + ux * y * w, v = 4 + R() * 9;
        parca(7, X, .5, Z, { gec: g, vx: -uz * y * v + ux * 6, vy: 6 + R() * 10, vz: ux * y * v + uz * 6, L: 1.3, s: .22 + R() * .24, s2: .1, dr: .3, g: 17, rot: .075, c: [.86, .95, .98], o: .9 });
        if (R() < .34) parca(1, X, 2 + R() * 3, Z, { gec: g + .12, vx: -uz * y * 3 + ux * 3, vy: 1.5, vz: ux * y * 3, L: 1.3 + R() * .6, s: 2.2, s2: 6.5, dr: 1, c: [.84, .94, .97], o: .32 });
        if (R() < .22) parca(9, X, .33, Z, { gec: g + .3, L: 3.2, s: 5, s2: 11, c: [.80, .91, .93], o: .75 });
      }
      return ft;
    },
    // Demir gülle patlamaz: girişte tahta kopar, çıkışta öteki borda dışarı saçılır. yon: {x,z}
    mizrakGiris(p, yon) {
      flasla(p.x, p.y, p.z, 15, 2, { L: .10, o: .8, yer: .4 }); kivilcim(p.x, p.y, p.z, 34, 34, 2, { yon: { x: -yon.x, y: .4, z: -yon.z }, ac: 1.1, L: .7, s: .22 });
      kiymik(p.x, p.y, p.z, 26, 16, 1.4, { x: -yon.x * .7, z: -yon.z * .7 }); sars(.6, .3);
      for (let i = 0; i < 5; i++) parca(1, p.x - yon.x * 2, p.y + 1, p.z - yon.z * 2, { gec: i * .03, vx: -yon.x * (3 + R() * 6) + (R() - .5) * 8, vy: 3 + R() * 4, vz: -yon.z * (3 + R() * 6) + (R() - .5) * 8, L: 1.4 + R() * .5, s: 3, s2: 9, dr: 1.8, vr: (R() - .5), c: [.46, .39, .32], c2: [.58, .53, .47], o: .55 });
      damla(p.x, p.z, 18, 10, 11, 1.2); parca(4, p.x, .37, p.z, { L: 1.1, s: 5, s2: 24, c: [.74, .88, .91], o: .6 });
    },
    mizrakCikis(p, yon) {
      flasla(p.x, p.y, p.z, 20, 2, { L: .12, o: .8, yer: .5 }); isik?.(p.x, p.y + 3, p.z, 2.6, .2, 0xffc080);
      kivilcim(p.x, p.y, p.z, 60, 58, 2, { yon: { x: yon.x, y: .18, z: yon.z }, ac: .7, L: .8, s: .26, uz: .085 });
      kiymik(p.x, p.y, p.z, 54, 24, 2.0, yon); kiymik(p.x, p.y + 1, p.z, 18, 15, 1.5);
      // Bordadan kopan iri kalaslar, denize düşer
      for (let i = 0; i < 9; i++) { const v = 12 + R() * 16; parca(6, p.x, p.y + 1, p.z, { gec: R() * .04, vx: yon.x * v + (R() - .5) * 14, vy: 7 + R() * 9, vz: yon.z * v + (R() - .5) * 14, L: 2.2, s: 2.6 + R() * 2.2, dr: .3, g: 17, vr: (R() - .5) * 11, c: i % 2 ? [.42, .28, .17] : [.55, .39, .25] }); }
      for (let i = 0; i < 12; i++) parca(14, p.x, p.y + 1, p.z, { gec: R() * .05, vx: yon.x * (9 + R() * 14) + (R() - .5) * 16, vy: 8 + R() * 10, vz: yon.z * (9 + R() * 14) + (R() - .5) * 16, L: 1.8, s: 1.1 + R() * 1.4, dr: .3, g: 17, vr: (R() - .5) * 18, c: [.62, .66, .72], c2: [.34, .36, .40], o: 1 });
      // Toz bulutu gülleyle birlikte dışarı çekilir
      for (let i = 0; i < 12; i++) { const v = 8 + R() * 24; parca(1, p.x + yon.x * i * .8, p.y + 1 + R() * 2, p.z + yon.z * i * .8, { gec: i * .012, vx: yon.x * v + (R() - .5) * 9, vy: 2 + R() * 5, vz: yon.z * v + (R() - .5) * 9, L: 1.7 + R() * .9, s: 3.6, s2: 11 + R() * 4, dr: 1.7, vr: (R() - .5) * .9, c: [.44, .37, .30], c2: [.60, .55, .49], o: .62 }); }
      damla(p.x + yon.x * 5, p.z + yon.z * 5, 34, 14, 12, 1.3); sars(.9, .45);
    },
    mizrakSuya(p) { suSutunu(p.x, p.z, 17, 6.5, { L: 1.9, m: .9, damlaN: 26 }); },

    // ---------- 4 · GÖKDÜŞEN ----------
    // Namludan göğe: gülle ekranın üstünden çıkar
    gokAt(a, gec = 0) {
      const b = { x: a.x + 18 + R() * 70, y: a.y + 330, z: a.z - 40 + R() * 60 };
      gulle(3, 0, a, b, 0, .95, 1.25, { gec, alevSn: .20, izSn: 1.2 });
      flasla(a.x, a.y + 1.5, a.z, 17, 3, { gec, L: .12, o: .85 }); hacim(0, 3, a.x + .5, a.y + 3.5, a.z, 4.2, 4.2, 6.4, 1.1, { gec, vy: 9, vx: 1, cek: 5 });
      kivilcim(a.x, a.y + 1, a.z, 11, 40, 3, { gec, yon: { x: .14, y: 1, z: 0 }, ac: .38, L: .6 });
      parca(1, a.x, a.y + 3, a.z, { gec: gec + .05, vx: 1.5, vy: 6, L: 2.2, s: 2.4, s2: 8, dr: 1.1, c: [.36, .33, .31], c2: [.46, .45, .44], o: .45 });
      sonra(gec, () => isik?.(a.x, a.y + 4, a.z, 3, .22, 0xffa050));
    },
    // Suda büyüyen gölge, sonra alev kuyruklu göktaşı. bekle: gölgenin süresi · buyuk: gemiye inen
    gokDus(p, bekle, buyuk = false, isabet = false) {
      const r = buyuk ? 4.0 : 2.9, ft = .68, a = { x: p.x - 92, y: 270, z: p.z - 34 };
      parca(11, p.x, .40, p.z, { L: bekle, s: buyuk ? 14 : 9, s2: buyuk ? 40 : 28, rot: 0, c: RENK[3].b, o: .88, oran: .86 });
      gulle(3, 0, a, { x: p.x, y: isabet ? p.y : .5, z: p.z }, 0, ft, r, { gec: bekle - ft, alevSn: .30, izSn: 1.7 });
      sonra(bekle, () => {
        const m = buyuk ? 1.5 : 1, y = isabet ? p.y : 1.5;
        flasla(p.x, y + 2, p.z, 44 * m, 3, { L: .18 });
        hacim(0, 3, p.x, y + 3 * m, p.z, 13 * m, 13 * m, 12 * m, 2.6, { vy: 6, vx: 1.4, cek: isabet ? 32 : 5 });
        if (!isabet) suSutunu(p.x - .5, p.z - 1, 36 * m, 13 * m, { gec: .05, L: 2.9, m: 1.45 * m, damlaN: 48 });
        else { // güverteye inen: iki kademeli patlama, iki yanda yükselen su
          hacim(0, 3, p.x + 5, y + 5, p.z + 3, 12, 12, 13, 3.0, { gec: .14, vy: 10, cek: 36 }); flasla(p.x + 4, y + 5, p.z, 40, 3, { gec: .14, L: .16, o: .9 });
          suSutunu(p.x - 11, p.z + 4, 33, 12, { gec: .06, m: 1.4, damlaN: 34 }); suSutunu(p.x + 11, p.z - 2, 29, 11, { gec: .13, m: 1.3, damlaN: 34 });
          kiymik(p.x, y, p.z, 40, 22, 1.5); for (let i = 0; i < 8; i++) karaDuman(p.x + (R() - .5) * 6, y + 5 + i, p.z, 13, 3.2, { gec: .4 + i * .10, o: .55, vy: 7 });
        }
        kivilcim(p.x, y + 1, p.z, 44 * m, 50, 3, { L: 1.05, s: .30, uz: .085 }); kor(p.x, y + 1, p.z, 14 * m, 5, 3);
        // Kopan akkor taşlar
        for (let i = 0; i < 9 * m; i++) { const q = R() * TAU, v = 9 + R() * 14; parca(0, p.x, y + 1, p.z, { vx: Math.cos(q) * v, vy: 10 + R() * 13, vz: Math.sin(q) * v, L: 1.7, s: .5 + R() * .4, s2: .3, dr: .25, g: 17, rot: .12, c: RENK[3].a, c2: RENK[3].c, o: 1.35 }); }
        // Suda buhar
        for (let i = 0; i < 5; i++) parca(1, p.x + (R() - .5) * 8, 2, p.z + (R() - .5) * 6, { gec: .5 + R() * .5, vx: 1.6, vy: 2.6, L: 2.6, s: 4, s2: 13, dr: .5, c: [.80, .88, .90], o: .26 });
        isik?.(p.x, y + 7, p.z, 4.4, .5, 0xff9040); sars(buyuk ? 1.35 : .55, buyuk ? .6 : .35);
      });
    },

    // ---------- 5 · GİRDAP ----------
    girdapAc(x, z, sure = 3, yaricap = 32, derinlik = 13) {
      Object.assign(girdap, { acik: true, t0: uT.value, sure, x, z, aci: 0, akis: 0, patladi: false, k: 0, derinlik });
      girdapU.uM.value.set(x, 0, z, 0); girdapU.uBoy.value.set(yaricap, 1.2); GIR.visible = true;
      suSutunu(x, z, 12, 6, { L: 1.4, m: .9, damlaN: 20 }); parca(4, x, .36, z, { L: 1.4, s: 6, s2: 40, c: [.74, .88, .91], o: .6 }); sars(.35, .4);
      surdur(sure, .045, k => { // kenardan kopup merkeze dönen damla ve sis
        const g = girdap.k; for (let i = 0; i < 3; i++) {
          const a = R() * TAU, r = yaricap * (.28 + R() * .52) * g, c = Math.cos(a), s = Math.sin(a), v = 13 * g;
          parca(7, x + c * r, .5 - girdap.derinlik * .12 * g, z + s * r, { vx: -s * -v - c * 5, vy: 2.5 + R() * 4, vz: c * -v - s * 5, L: .75, s: .24, s2: .1, dr: .2, g: 13, rot: .085, c: [.86, .95, .97], o: .8 });
        }
        if (R() < .42) { const a = R() * TAU, r = yaricap * (.35 + R() * .35), c = Math.cos(a), s = Math.sin(a); parca(1, x + c * r, 1.2, z + s * r, { vx: s * 9 - c * 3, vy: .8, vz: -c * 9 - s * 3, L: 1.2, s: 2.4, s2: 7, dr: .4, vr: -1.2, c: [.82, .92, .95], o: .22 }); }
      });
    },
    girdapYukseklik(x, z) { // geminin batması ve yatması için: {y, ex, ez} (merkeze doğru eğim)
      if (!girdap.acik) return null;
      const R0 = girdapU.uBoy.value.x, a = R0 * .20, dx = x - girdap.x, dz = z - girdap.z, r = Math.hypot(dx, dz) || .01, k1 = 1 / (1 + Math.pow(R0 / a, 1.7)), k = 1 / (1 + Math.pow(r / a, 1.7));
      return { y: -girdapU.uD.value * Math.max(0, (k - k1) / (1 - k1)), k: girdap.k, dx: dx / r, dz: dz / r, r };
    },
    girdapPatla() { // çöken su geri fırlar
      const { x, z } = girdap;
      suSutunu(x, z, 54, 21, { L: 3.1, m: 2.1, damlaN: 110 }); suSutunu(x + 14, z + 6, 31, 13, { gec: .10, m: 1.3, damlaN: 26 }); suSutunu(x - 14, z + 2, 28, 12, { gec: .15, m: 1.2, damlaN: 26 });
      parca(4, x, .37, z, { L: 2.0, s: 12, s2: 76, c: [.78, .90, .93], o: .85 }); parca(4, x, .35, z, { gec: .18, L: 2.4, s: 8, s2: 52, c: [.74, .88, .91], o: .7 });
      hacim(2, SU, x, 2, z, 32, 32, 6, 3.2, { gec: .08, o: .85, cek: 0 }); parca(9, x, .33, z, { gec: .15, L: 4.5, s: 24, s2: 62, c: [.80, .91, .93], o: .75 });
      sars(1.2, .6);
    },

    kim(b) { benim = b; },
    get simdi() { return uT.value; },
    get girdapAcik() { return girdap.acik; },
    guncelle(dt) {
      uT.value += dt; const t = uT.value;
      for (let i = bekleyen.length - 1; i >= 0; i--) if (t >= bekleyen[i].an) { const q = bekleyen[i]; bekleyen[i] = bekleyen[bekleyen.length - 1]; bekleyen.pop(); const o = benim; benim = q.b; q.f(); benim = o; }
      for (let i = surekli.length - 1; i >= 0; i--) { const q = surekli[i]; if (t > q.bit) { surekli[i] = surekli[surekli.length - 1]; surekli.pop(); continue; } if ((q.k += dt) >= q.ara || q.ilk === undefined) { q.ilk ??= t; q.k %= q.ara; q.f(t - q.ilk); } }
      if (havaiTuten.size) for (const [g, l] of havaiTuten) {
        for (let i = l.length - 1; i >= 0; i--) if (t > l[i].bit) { l[i] = l[l.length - 1]; l.pop(); }
        if (!l.length) havaiTuten.delete(g);
      }
      for (let i = bagli.length - 1; i >= 0; i--) {
        const b = bagli[i], g = b.gemi, d = b.h.a[0].array, j = b.i * 4; if (t > b.bit) { b.h.tut.delete(b.i); bagli[i] = bagli[bagli.length - 1]; bagli.pop(); continue; }
        degisti(b.h.a[0], b.i);
        if (b.ox !== undefined) { d[j] = g.x + b.ox; d[j + 2] = g.z + b.oz; continue; }
        const c = Math.cos(g.h), s = -Math.sin(g.h), ya = b.yan * 3.25 * (g.gemiOlcek || 1);
        d[j] = g.x + c * b.dx + Math.sin(g.h) * ya; d[j + 1] = b.y; d[j + 2] = g.z + s * b.dx + Math.cos(g.h) * ya;
        b.h.a[1].array[j] = g.h; degisti(b.h.a[1], b.i);
      }
      ucanAdim(t); elektrikKalibi.adim();
      if (mizrak.acik) { const k = (t - mizrak.t0) / mizrak.ft; if (k >= 1) { mizrak.acik = MIZ.visible = false; } else {
        MIZ.position.lerpVectors(mizrak.a, mizrak.b, Math.max(0, k)); MIZ.quaternion.setFromAxisAngle(mizrak.eks, (t - mizrak.t0) * 16);
      } }
      if (girdap.acik) {
        const y = t - girdap.t0, yum = q => { q = Math.min(1, Math.max(0, q)); return q * q * (3 - 2 * q); };
        const ac = yum(y / .9), ka = yum((y - girdap.sure) / .38);
        girdap.k = ac * (1 - ka); girdap.aci += dt * (1.6 + 2.6 * ac); girdap.akis += dt * (.8 + ac);
        girdapU.uA.value.set(Math.min(1, ac * 1.6) * (1 - yum((y - girdap.sure - .1) / 1.1)), girdap.aci, girdap.akis, .55 + .45 * ac); girdapU.uD.value = girdap.derinlik * girdap.k;
        if (!girdap.patladi && y > girdap.sure + .22) { girdap.patladi = true; e.girdapPatla(); }
        if (y > girdap.sure + 1.3) girdap.acik = GIR.visible = false;
      }
      for (const h of HEPSI) {
        if (isit > 0) {
          h.m.visible = true;
          if (!h.say) { h.g.instanceCount = 1; if (basGeo && h.basli) basGeo.instanceCount = 1; }
        } else {
          const canli = h.m.visible && t <= h.bit;
          h.m.visible = canli;
          if (!canli && h.say && !h.tut.size) { h.i = 0; ornekSay(h, 0); }
        }
        yukle(h);
      }
      if (isit < 0) { isit = 0; GIR.visible = girdap.acik; MIZ.visible = mizrak.acik; for (const h of HEPSI) ornekSay(h, h.say); }
    },
    // Yükleme ekranında bir kez çağrılır: bütün programlar ve gürültü dokusu önden hazırlanır, ilk atışta takılma olmaz
    // Derlemenin ardından boş havuzlar iki kare gerçekten çizilir: ekran kartı son hazırlığını ancak ilk çizimde yapar
    hazirla(R, C) {
      R.initTexture(N3); girdapU.uA.value.set(0, 0, 0, 0); MIZ.position.set(0, -999, 0);
      return Promise.all([R.compileAsync(S, C), R.compileAsync(TS, C)]).finally(() => { isit = 3; GIR.visible = MIZ.visible = true; });
    },
    // Her karede sahneden hemen önce çağrılır. Yanan bir şey yoksa ya da hepsi ekran dışındaysa hiçbir iş yapmaz
    olcek: 1,
    tampon(R, C) {
      const isiniyor = isit > 0;
      if (isit > 0 && !--isit) isit = -1; // ısıtma karesi ancak gerçekten çizilince sayılır (giriş ekranı açıkken sahne çizilmez)
      if (!ISI.m.visible && !ALV.m.visible && !H.m.visible) { TAM.visible = false; return; }
      C.updateMatrixWorld();
      // Canlı ateş/hacim/ışık örneklerinin ortografik ekran kutusu: ekran dışındaysa 0 çizim; ekrandaysa yalnız o dikdörtgen boyanır (gl_FragDepth tam ekranı taramaz!)
      let x0 = -1, y0 = -1, x1 = 1, y1 = 1;
      if (!isiniyor) {
        _mTam.multiplyMatrices(C.projectionMatrix, C.matrixWorldInverse);
        const me = _mTam.elements, kx = Math.hypot(me[0], me[4], me[8]), ky = Math.hypot(me[1], me[5], me[9]), kxYatay = Math.hypot(me[0], me[8]), kyYatay = Math.hypot(me[1], me[9]), t = uT.value;
        let bx0 = 2, by0 = 2, bx1 = -2, by1 = -2;
        const ekKure = (wx, wy, wz, r) => {
          const nx = me[0] * wx + me[4] * wy + me[8] * wz + me[12], ny = me[1] * wx + me[5] * wy + me[9] * wz + me[13];
          const rx = r * kx, ry = r * ky;
          if (nx + rx <= -1 || nx - rx >= 1 || ny + ry <= -1 || ny - ry >= 1) return;
          if (nx - rx < bx0) bx0 = nx - rx; if (nx + rx > bx1) bx1 = nx + rx;
          if (ny - ry < by0) by0 = ny - ry; if (ny + ry > by1) by1 = ny + ry;
        };
        const ekYatay = (wx, wy, wz, r) => { // suya yatık ışık düzlemleri (Δy = 0): dikey scissor yüksekliğini ~%40 daraltır
          const nx = me[0] * wx + me[4] * wy + me[8] * wz + me[12], ny = me[1] * wx + me[5] * wy + me[9] * wz + me[13];
          const rx = r * kxYatay, ry = r * kyYatay;
          if (nx + rx <= -1 || nx - rx >= 1 || ny + ry <= -1 || ny - ry >= 1) return;
          if (nx - rx < bx0) bx0 = nx - rx; if (nx + rx > bx1) bx1 = nx + rx;
          if (ny - ry < by0) by0 = ny - ry; if (ny + ry > by1) by1 = ny + ry;
        };
        if (H.m.visible) {
          const p = H.a[0].array, v = H.a[1].array, b = H.a[3].array, n = H.say * 4;
          for (let j = 0; j < n; j += 4) {
            const yas = t - p[j + 3], L = v[j + 3]; if (yas < 0 || yas >= L) continue;
            const e0 = (1 - Math.exp(-yas * 2.2)) / 2.2;
            ekKure(p[j] + v[j] * e0, p[j + 1] + v[j + 1] * e0, p[j + 2] + v[j + 2] * e0, Math.hypot(b[j], b[j + 1], b[j + 2]) * 1.04);
          }
        }
        if (ALV.m.visible) {
          const p = ALV.a[0].array, ae = ALV.a[1].array, ab = ALV.a[2].array, n = ALV.say * 4;
          for (let j = 0; j < n; j += 4) {
            const yas = t - p[j + 3]; if (yas < 0 || yas >= ab[j]) continue;
            const rx = ae[j + 1], rz = ae[j + 2], hh = ae[j + 3], iz = ab[j + 3] < 0;
            ekKure(p[j], (iz ? .1 : p[j + 1]) + hh * .5, p[j + 2], iz ? Math.hypot(rx + .34 * rz + .96 * hh, hh * .5, rz + 1.46 * hh) * 1.04 : Math.hypot(rx, hh * .5, rz) * 1.04);
          }
        }
        if (ISI.m.visible) {
          const p = ISI.a[0].array, v = ISI.a[1].array, s = ISI.a[2].array, d = ISI.a[5].array, n = ISI.say * 4;
          for (let j = 0; j < n; j += 4) {
            const yas = t - p[j + 3], L = v[j + 3]; if (yas < 0 || yas >= L) continue;
            const dr = s[j + 2], e0 = dr > .001 ? (1 - Math.exp(-dr * yas)) / dr : yas, boy = Math.max(s[j], s[j + 1]), or = d[j + 3] > 0 ? d[j + 3] : 1;
            ekYatay(p[j] + v[j] * e0, p[j + 1] + v[j + 1] * e0 - .5 * s[j + 3] * yas * yas, p[j + 2] + v[j + 2] * e0, .52 * boy * Math.hypot(1, or));
          }
        }
        x0 = Math.max(-1, bx0); y0 = Math.max(-1, by0); x1 = Math.min(1, bx1); y1 = Math.min(1, by1);
        if (x0 >= x1 || y0 >= y1) { TAM.visible = false; return; }
      }
      TAM.visible = true;
      // Resmin tam boyu 1 ekran noktası = 1 örnek; Retina ekranda dörtte bir iş, gözle fark yok
      const b = R.getDrawingBufferSize(g2b), kb = Math.min(1, 1 / R.getPixelRatio()), W = Math.max(1, Math.round(b.x * kb)), Y = Math.max(1, Math.round(b.y * kb)), q = e.olcek * KADEME[hz.k][0];
      if (!hedef || hedef.width !== W || hedef.height !== Y) {
        hedef?.dispose(); hedef = new THREE.WebGLRenderTarget(W, Y, { count: 2, depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
        hedef.textures[1].type = THREE.HalfFloatType; hedef.textures[1].format = THREE.RGFormat; uTx.value.set(1 / W, 1 / Y);
        TAM.material.uniforms.uRenk.value = hedef.textures[0]; TAM.material.uniforms.uKutle.value = hedef.textures[1];
      }
      const w = Math.max(1, Math.min(W, Math.round(W * q))), h = Math.max(1, Math.min(Y, Math.round(Y * q))); uOl.value.set(w / W, h / Y); // yeniden ayırma yok: aynı resmin köşesi kullanılır
      const sx0 = isiniyor ? 0 : Math.max(0, Math.floor((x0 * .5 + .5) * w) - 2);
      const sy0 = isiniyor ? 0 : Math.max(0, Math.floor((y0 * .5 + .5) * h) - 2);
      const sx1 = isiniyor ? w : Math.min(w, Math.ceil((x1 * .5 + .5) * w) + 2);
      const sy1 = isiniyor ? h : Math.min(h, Math.ceil((y1 * .5 + .5) * h) + 2);
      if (sx0 >= sx1 || sy0 >= sy1) { TAM.visible = false; return; }
      uKutu.value.set(sx0 / w, sy0 / h, (sx1 - sx0) / w, (sy1 - sy0) / h);
      // Scissor temizliği 1 piksel daha geniş: kenarda doğrusal doku okuması önceki kareden artık görmez
      const cx0 = Math.max(0, sx0 - 1), cy0 = Math.max(0, sy0 - 1), cx1 = Math.min(W, sx1 + 1), cy1 = Math.min(Y, sy1 + 1);
      hedef.viewport.set(0, 0, w, h); hedef.scissor.set(cx0, cy0, cx1 - cx0, cy1 - cy0); hedef.scissorTest = true;
      uDer.value.set((600 - C.near) / (C.far - C.near), (C.far - C.near) / 250);
      const eski = R.getRenderTarget(), renk = R.getClearColor(renkE), al = R.getClearAlpha(), oto = R.autoClear, golge = R.shadowMap.autoUpdate, gk = R.shadowMap.needsUpdate;
      R.setRenderTarget(hedef); R.setClearColor(0, 0); R.autoClear = false; R.shadowMap.autoUpdate = R.shadowMap.needsUpdate = false; R.clear(true, false, false); R.render(TS, C);
      R.setRenderTarget(eski); R.setClearColor(renk, al); R.autoClear = oto; R.shadowMap.autoUpdate = golge; R.shadowMap.needsUpdate = gk;
    },
    // Derinlik örneği: 38 ile 25 arasında gözle görülür fark yok. k = .6 zayıf ekran kartı içindir, biçim aynı kalır
    // Her karede gerçek kare süresi (ms) verilir. Ateşli hâl, aynı ekranın ateşsiz hâliyle kıyaslanır: yalnız ateş yavaşlatıyorsa kademe iner,
    // rahatlayınca geri çıkar. Çıkış yeniden yavaşlatırsa bir sonraki deneme iki kat geç yapılır, böylece gidip gelmez.
    hiz(ms) {
      if (!(ms > 0) || ms > 250) { hz.ms = hz.n = 0; return hz.k; }
      hz.sn += ms / 1000; hz.ms += ms; if (++hz.n < 24) return hz.k;
      const m = hz.ms / hz.n, sure = hz.ms / 1000, yanan = TAM.visible; hz.ms = hz.n = 0;
      hz.taban = yanan && hz.taban ? Math.min(hz.taban, m) : m;
      if (yanan && m > hz.taban * 1.08 + .25) {
        if (hz.sn - hz.cikti < 3) hz.bekle = Math.min(60, hz.bekle * 2);
        hz.cikti = -99; hz.iyi = 0; if (hz.k < KADEME.length - 1) kademe(hz.k + 1);
      } else if ((hz.iyi += sure) > hz.bekle) { if (hz.k) { kademe(hz.k - 1); hz.cikti = hz.sn; } else hz.bekle = 4; }
      if (hz.cikti > 0 && hz.sn - hz.cikti > 3) { hz.cikti = -99; hz.bekle = 4; } // çıkış tuttu: sıradaki kademe beklemeden denenir
      return hz.k;
    },
    kalite(k) { uAdim.value = Math.max(14, Math.round(adim * k)); },
    temizle() { yanan.clear(); firtinali.clear(); havaiTuten.clear(); bekleyen.length = surekli.length = bagli.length = yuklu.length = ucan.length = 0; for (const h of HEPSI) h.bos(); GIR.visible = MIZ.visible = girdap.acik = mizrak.acik = false; uT.value = 0; }
  };
  return e;
}
