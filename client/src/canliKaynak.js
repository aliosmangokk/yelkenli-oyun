// YALNIZ GELİŞTİRME: oyuna girmez. Orkanın hareketini, suyunu ve damlasını hesaplayan asıl benzetim budur; canliPisir.js bunu çalıştırıp kaydeder,
// oyundaki render/denizCanlisi.js yalnız o kaydı oynatır. Hareketi değiştirmek için burayı değiştir, sonra yeniden pişir.
// Orka: tek gövde, tek omurga. Kıvrılma ekran kartında yapılır; işlemci karede yalnız 16 omurga noktası hesaplar.
// Su: gövdenin çevresindeki 144 m'lik pencerede küçük bir dalga hesabı (256x256). Halka, iz, köpük ve kabarcık hepsi oradan doğar.
// Sabit havuzlar: karede yeni nesne üretilmez. Orka görünmezken ve su durulmuşken hiçbir çizim yapılmaz.
import * as THREE from 'three';
import { GUNES, KAMERA_YON, KAMERA_SAG, KAMERA_YUKARI } from './render/sahne.js';
import { gurultuDokusuAl } from './render/grafikProfil.js';

const KAYIT = !!globalThis.__orkaKayit; // kayıtta su penceresi iki kat geniş ve yerinde sabit, deniz dalgasız
const AYAR = globalThis.__canliAyar || {}, YAN = AYAR.kuyruk === 'yan'; // tür ayarı: tools/deniz-canlisi/turler/<tür>.json
const N = 16, SU_N = KAYIT ? 512 : 256, SU_BOY = KAYIT ? 288 : 144, SICRA = 6, DAMLA = 720, IZ_N = 420, IZ_ARA = .3, G = 12;
const HASSAS = 'precision highp float;precision highp int;\n';
const ONCARPIM = { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
const kis = (x, a, b) => x < a ? a : x > b ? b : x, yum = (a, b, x) => { x = kis((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// Denizin kendi dalgası (deniz.js ile aynı formül)
const DALGA = 'float dalga(vec2 p){return .45*(.35*sin(p.x*.12+t*1.1)+.25*sin(p.y*.17+t*1.4+p.x*.05)+.15*sin((p.x+p.y)*.31+t*2.)+.08*sin((p.x-p.y)*.55+t*2.6));}\n';
const dalgaY = (x, z, t) => KAYIT ? 0 : .45 * (.35 * Math.sin(x * .12 + t * 1.1) + .25 * Math.sin(z * .17 + t * 1.4 + x * .05) + .15 * Math.sin((x + z) * .31 + t * 2) + .08 * Math.sin((x - z) * .55 + t * 2.6));

// ---- Gövde ----
const OMURGA = `uniform vec4 uP[${N}];uniform vec4 uH[${N}];uniform float uL;uniform vec4 uYuz;
void govde(vec3 r,vec3 n,vec4 a,out vec3 W,out vec3 Nn,out float isl){
  // yüzgeçler: göğüs kanadı süzülür, sırt yüzgeci dönüşte yatar, kuyruk ucu geriden gelir
  r.y+=a.y*a.y*uYuz.x*.16;r.x+=a.y*a.y*uYuz.w*.10;r.z+=a.z*a.z*uYuz.y*.085;r.y+=a.w*a.w*uYuz.z*.085;
  float f=clamp(r.x,0.,1.)*${N - 1}.;int i=int(min(floor(f),${N - 2}.));float t=f-float(i);
  vec4 b=uP[i],d=uP[i+1];vec3 p0=i>0?uP[i-1].xyz:2.*b.xyz-d.xyz,p3=i<${N - 2}?uP[i+2].xyz:2.*d.xyz-b.xyz;
  vec3 m0=(d.xyz-p0)*.5,m1=(p3-b.xyz)*.5,e=d.xyz-b.xyz;
  vec3 c=b.xyz+t*(m0+t*(3.*e-2.*m0-m1+t*(m0+m1-2.*e)));
  vec3 T=normalize(m0+t*(2.*(3.*e-2.*m0-m1)+t*3.*(m0+m1-2.*e)));
  c+=T*max(r.x-1.,0.)*uL;
  vec4 h=mix(uH[i],uH[i+1],t);isl=h.w;
  vec3 Z=normalize(vec3(h.x,h.z,h.y));Z=normalize(Z-T*dot(Z,T));vec3 Y=cross(Z,T);
  float q=mix(b.w,d.w,t),cq=cos(q),sq=sin(q);vec3 Y2=Y*cq+Z*sq,Z2=Z*cq-Y*sq;
  W=c+(Y2*r.y+Z2*r.z)*uL;Nn=normalize(T*n.x+Y2*n.y+Z2*n.z);
}
`;
const GOVDE_VS = HASSAS + `in vec4 aK;out vec3 vR,vN,vW;out vec4 vK;out vec4 vI;${OMURGA}
void main(){vec3 r=position*1.1,W,n;float w;govde(r,normal,aK,W,n,w);vR=r;vN=n;vW=W;vK=aK;vI=vec4(w,normal);gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`;
const GOVDE_ON_VS = HASSAS + `in vec4 aK;${OMURGA}
void main(){vec3 W,n;float w;govde(position*1.1,normal,aK,W,n,w);gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`;
const GOVDE_FS = HASSAS + `in vec3 vR,vN,vW;in vec4 vK,vI;out vec4 oR;
uniform sampler2D uDesen,uN,uSu;uniform vec3 uYon,uGunes,uKoyu,uAcik;uniform float t,uAra;uniform vec3 uPen;
${DALGA}
void main(){
  vec3 V=uYon,n=normalize(vN);
  // Desen: beyaz karın, göz lekesi, yan lob, gri eyer
  float az=abs(vR.z),te=atan(az*1.03,-(vR.y-.003))/3.14159;vec2 uv=vec2(vR.x/1.04,te);
  vec2 kn=texture(uN,vR.xy*3.1+vR.z).rg-.5;vec2 ds=(texture(uDesen,uv).rg-.5)*.08+kn.x*.0016;
  float e=max(fwidth(vR.x)+fwidth(vR.y),.0006)*.8+.0009;
  float yuzgec=max(smoothstep(.0,.10,vK.y),smoothstep(.0,.06,vK.z)),bz=smoothstep(-e,e,ds.x)*(1.-yuzgec)*(1.-smoothstep(.0,.05,vK.w)),gr=smoothstep(-.010,.010,ds.y+kn.y*.012)*(1.-yuzgec);
  bz=max(bz,smoothstep(.02,.16,vK.w)*smoothstep(1.,.80,vK.w)*smoothstep(-.35,-.65,vI.z)*smoothstep(1.026,1.010,vR.x)); // kuyruk altı beyaz
  vec3 kara=vec3(.020,.025,.032),c=mix(kara,vec3(.27,.31,.34),gr*.78);
  float iz=texture(uN,vec2(vR.x*2.3,te*.9+.2)).g;c*=.86+.36*iz;
  c=mix(c,vec3(.83,.86,.86)*(.93+.10*iz),bz);
  // Yüzey üstündeki ince su filmi
  vec2 f=texture(uN,vR.xz*vec2(5.,7.)+vec2(-t*.05,vR.y*4.)).ba-.5;vec3 nn=normalize(n+vec3(f.x,0.,f.y)*.16);
  float gl=dot(nn,uGunes),nv=clamp(dot(nn,V),0.,1.),ao=vK.x;
  vec3 H=normalize(uGunes+V);float nh=max(dot(nn,H),0.),F=pow(1.-nv,4.);
  vec3 R=reflect(-V,nn),gok=mix(vec3(.20,.36,.42),mix(vec3(.62,.75,.80),vec3(.36,.53,.63),smoothstep(.0,.9,R.y)),smoothstep(-.25,.12,R.y));
  vec3 zem=mix(uAcik*1.25,vec3(.80,.90,.96),n.y*.5+.5);
  vec3 kuru=c*(zem*.62+vec3(1.06,1.,.90)*max(gl,0.)*.72)*mix(.45,1.,ao);
  vec3 par=gok*(.055+.80*F)*mix(.35,1.,ao)+vec3(1.,.97,.90)*(pow(nh,26.)*.20+pow(nh,150.)*.85*(.55+.9*f.x+.3))*step(0.,gl)*(1.-bz*.55);
  // Su yüzeyi: denizin dalgası + orkanın kaldırdığı su
  vec2 q=vW.xz;float yuz=dalga(q);vec2 su=(q-uPen.xy)/uPen.z+.5;vec4 S=texture(uSu,su);yuz+=clamp(mix(S.g,S.r,uAra),-.4,.4)*step(max(abs(su.x-.5),abs(su.y-.5)),.49);
  float ust=vW.y-yuz;
  vec3 renk;float al=1.;
  if(ust>0.){
    renk=kuru+par;
    // Sudan yeni çıkan sırttan akan su: ince beyaz damarlar aşağı süzülür
    float ak=vI.x;if(ak>.01){
      vec2 a=vec2(vR.x*3.4+te*.25,te*.12+t*.13);float d=texture(uN,a).g+(texture(uN,vec2(a.x*2.9,a.y*1.6)+.3).r-.5)*.42;
      float k=smoothstep(.62-.10*ak,.90-.06*ak,d)*ak*smoothstep(.04,.45,te);renk+=vec3(.62,.76,.82)*(.45+.6*max(gl,0.))*k*.42*(1.-bz*.7);
    }
    // Su çizgisi: gövdeye tutunan köpük
    float kp=texture(uN,q*.11+vec2(t*.05,0.)).g;float cz=smoothstep(.35+kp*.8,.0,ust)*smoothstep(.26,.56,kp+S.b*.3);
    renk=mix(renk,vec3(.80,.90,.93),cz*.7);
  }else{
    // Suyun altı: ışık yolu uzadıkça önce kırmızı söner, sonra gövde denize karışır
    float yol=-ust/V.y,d=-ust;
    vec2 k1=q*.030+vec2(t*.021,-t*.016),k2=q*.041-vec2(t*.017,t*.023);float ks=1.-abs(texture(uN,k1).g+texture(uN,k2).g-.875)*3.2;ks=pow(clamp(ks,0.,1.),3.);
    vec3 su=c*(vec3(.62,.80,.84)*(.42+.58*clamp(n.y*.6+.5,0.,1.))+vec3(.55,.75,.72)*max(n.y,0.)*ks*exp(-d*.16)*.9)*mix(.5,1.,ao);
    su*=exp(-yol*vec3(.150,.040,.034));
    su=mix(su,uKoyu*.55,(1.-exp(-yol*.075))*.6);
    renk=su;al=exp(-max(yol-.6,0.)*.088)*.96;
    al*=smoothstep(26.,12.,d);
  }
  oR=vec4(renk*al,al);
}`;
const GOLGE_FS = HASSAS + 'out vec4 o;void main(){o=vec4(1.);}';

// ---- Su hesabı: R yükseklik, G önceki yükseklik, B köpük, A suya karışmış hava ----
const TAM_VS = HASSAS + 'out vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const SU_FS = HASSAS + `in vec2 vU;out vec4 oR;uniform sampler2D uO,uN;uniform vec2 uKay,uMrk;uniform float t,uHiz;uniform vec4 uC[${N}];uniform vec4 uE[${N}];uniform vec4 uS[${SICRA}];uniform vec4 uSg[${SICRA}];
const float TX=1./${SU_N}.;
float hacim(vec2 p,vec4 c){float r=c.w,d=length(p-c.xz)/r;if(d>1.5||r<=0.)return 0.;float dy=exp(-pow(d*1.18,4.))*r,a=min(0.,c.y-dy),b=min(0.,c.y+dy);return (b-a)*exp(-max(0.,-c.y-r)*.55);}
void main(){
  vec2 u=vU+uKay;vec4 o=texture(uO,u);vec2 p=uMrk+(vU-.5)*${SU_BOY}.;
  vec4 l=texture(uO,u-vec2(TX,0.)),r=texture(uO,u+vec2(TX,0.)),a=texture(uO,u-vec2(0.,TX)),b=texture(uO,u+vec2(0.,TX)),or=(l+r+a+b)*.25;
  float h=o.r+(o.r-o.g)*.984+(or.r-o.r)*.24;h=mix(h,or.r,.045)*.9970;
  float kop=mix(o.b,or.b,.045)*.9905-.0006,hav=mix(o.a,or.a,.085)*.9945-.0003;
  float n=texture(uN,p*.045+t*.03).g*.62+texture(uN,p*.13-t*.05).g*.38;
  for(int i=0;i<${N};i++){
    vec4 c=uC[i],e=uE[i];h+=(hacim(p,e)-hacim(p,c))*.62;
    float R=c.w;if(R<=0.)continue;float d=length(p-c.xz);if(d>R*2.2+2.)continue;
    // gövdenin suyu kestiği çember
    float k=abs(c.y)<R?sqrt(R*R-c.y*c.y):0.,g=smoothstep(R*.36+.6,0.,abs(d-k))*step(.01,k);
    float hz=length(c.xyz-e.xyz)*60.;kop+=g*clamp(hz*.0022,0.,.05)*mix(.42,smoothstep(.34,.60,n+(i<2?.16:0.))*1.15,smoothstep(1.4,2.6,R));hav+=g*clamp(hz*.0008,0.,.02);
  }
  for(int i=0;i<${SICRA};i++){vec4 s=uS[i],g=uSg[i];if(s.w<=0.)continue;float d=length(p-s.xy)/s.z;if(d>2.)continue;float m=exp(-d*d*2.2);h-=m*g.x;h+=exp(-pow((d-1.05)*3.,2.))*g.x*.55;kop+=s.w*exp(-pow(d*1.05,4.))*smoothstep(.16,.5,n+(1.-d)*.2);hav+=g.y*exp(-d*d*1.3);}
  float eg=length(vec2(r.r-l.r,b.r-a.r));kop+=smoothstep(.55,1.5,eg)*.05*smoothstep(.3,.6,n);
  vec2 kn=smoothstep(vec2(.5),vec2(.44),abs(vU-.5));float K=kn.x*kn.y;
  if(max(abs(u.x-.5),abs(u.y-.5))>.5)oR=vec4(0.);else oR=vec4(clamp(h,-3.2,3.2)*mix(.90,1.,K),o.r*mix(.90,1.,K),clamp(kop,0.,1.35)*K,clamp(hav,0.,1.)*K);
}`;
// ---- Suyun yüzü: eğimden ışık, köpük dantelası, altta sütlü hava ----
const YUZ_VS = HASSAS + `uniform vec3 uPen;out vec2 vP;out vec2 vS;void main(){vS=position.xy+.5;vec2 p=uPen.xy+position.xy*uPen.z;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p.x,.30,p.y,1.);vec4 z=projectionMatrix*viewMatrix*vec4(p.x,.30,p.y,1.)+projectionMatrix*vec4(0.,0.,.75,0.);gl_Position.z=z.z;}`;
const YUZ_FS = HASSAS + `in vec2 vP,vS;out vec4 oR;uniform sampler2D uSu,uN,uKop;uniform vec3 uGunes,uYon,uKoyu,uAcik;uniform float t,uAra;const float TX=1./${SU_N}.;
float H(vec2 u){vec4 s=texture(uSu,u);return mix(s.g,s.r,uAra);}
void main(){
  vec4 s=texture(uSu,vS);if(abs(s.r)+abs(s.r-s.g)*4.+s.b+s.a<.02)discard;
  vec2 g=vec2(H(vS+vec2(TX,0.))-H(vS-vec2(TX,0.)),H(vS+vec2(0.,TX))-H(vS-vec2(0.,TX)))/(2.*${SU_BOY}./${SU_N}.);
  vec2 kr=(texture(uN,vP*.060+vec2(t*.05,-t*.03)).ba-.5)*.10*smoothstep(.0,.25,length(g));
  vec3 n=normalize(vec3(-(g+kr)*1.35,1.).xzy);
  float I=dot(n,uGunes)-uGunes.y,sp=pow(max(dot(n,normalize(uGunes+uYon)),0.),70.)-pow(max(normalize(uGunes+uYon).y,0.),70.);
  vec3 R=reflect(-uYon,n);float fr=clamp(dot(n,uYon)-uYon.y,-1.,1.);
  float ko=clamp(-I*1.15+max(fr,0.)*.25,0.,.62),ay=clamp(I*.62+max(-fr,0.)*.30,0.,.5);
  vec3 c=uKoyu*.42*ko;float al=ko;
  c+=mix(uAcik*1.9,vec3(.50,.68,.74),.45)*ay+vec3(1.,.98,.92)*clamp(sp,0.,1.)*.55;
  // hava karışmış su: açık, sütlü turkuaz
  float ha=smoothstep(.02,.75,s.a+(texture(uN,vP*.05-t*.012).g-.44)*.35*s.a)*.62;vec3 hr=mix(uAcik*1.5,vec3(.36,.66,.68),.62);
  c=c*(1.-ha)+hr*ha;al=al*(1.-ha)+ha;
  // köpük: yoğunken dolu, sönerken dantela gibi delinir
  vec2 q=vP+(texture(uN,vP*.035+t*.010).rg-.5)*3.4;float da=texture(uKop,q*.062+vec2(t*.004,0.)).r*.62+texture(uKop,q*.155-vec2(0.,t*.006)).g*.38;
  float ko2=smoothstep(1.00-s.b*.98,1.32-s.b*.78,da+.10)*smoothstep(.03,.22,s.b)*.96;
  vec3 kr2=vec3(.88,.955,.965)*(.80+.22*clamp(dot(n,uGunes)/uGunes.y,.45,1.3)-(1.-da)*.17-(1.-texture(uN,q*.045).g)*.10);
  c=c*(1.-ko2)+kr2*ko2;al=al*(1.-ko2)+ko2;
  oR=vec4(c,al);
}`;
// ---- Sıçrayan su: aP doğuş yeri+an, aV hız+ömür, aS boy, tür, tohum, uzama ----
const DAM_VS = HASSAS + `in vec4 aP,aV,aS;uniform float t;uniform vec3 uSag,uYuk,uGunes,uYon;out vec2 vU;flat out vec4 vB;out float vY;
void main(){
  float y=(t-aP.w)/aV.w;if(y<0.||y>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
  float T=y*aV.w,tur=aS.y,sur=tur<.5?1.5:tur<1.5?.10:.22,gr=tur<.5?2.2:${G}.;
  vec3 p,v;float k=(1.-exp(-sur*T))/sur;p=aP.xyz+aV.xyz*k;p.y-=gr*.5*T*T*(tur<.5?.35:1.);v=aV.xyz*exp(-sur*T);v.y-=gr*T;
  float b=aS.x*(tur<.5?.55+2.3*sqrt(y):tur<1.5?1.-y*.45:.7+.9*y);
  vec2 e=vec2(dot(v,uSag),dot(v,uYuk));float hz=length(e);e=hz>.01?e/hz:vec2(0.,1.);if(tur<.5){float a=aS.z*6.28+y*(aS.z-.5)*1.6;e=vec2(cos(a),sin(a));}
  float uz=tur<.5?1.:1.+hz*aS.w;vec2 q=position.xy*vec2(1.,uz)*b;vec2 s=vec2(-e.y,e.x)*q.x+e*q.y;
  vU=position.xy+.5;vB=vec4(y,tur,aS.z,dot(normalize(vec2(e.y,-e.x)),vec2(dot(uGunes,uSag),dot(uGunes,uYuk))));vY=p.y+s.y*.8;
  gl_Position=projectionMatrix*viewMatrix*vec4(p+uSag*s.x+uYuk*s.y,1.);
}`;
const DAM_FS = HASSAS + `in vec2 vU;flat in vec4 vB;in float vY;uniform sampler2D uN,uKop;uniform vec2 uG2;out vec4 oR;
void main(){
  vec2 c=vU-.5;float y=vB.x,a,l;
  if(vB.y<.5){ // buğu
    float r=length(c)*2.,n=texture(uN,vU*.20+vB.z*vec2(7.3,3.1)+vec2(0.,-y*.05)).g,m=texture(uN,vU*.55+vB.z*vec2(3.7,9.1)).r;
    float d=(1.-r)*1.25+(n-.44)*1.5+(m-.5)*.45-y*.95;a=smoothstep(.0,.75,d)*.50*smoothstep(0.,.08,y)*(1.-y*.6);l=.80+dot(c,uG2)*.55+(n-.44)*.5;
  }else if(vB.y<1.5){ // damla
    float r=length(c*vec2(1.,1.))*2.;a=smoothstep(1.,.35,r)*(1.-smoothstep(.75,1.,y));l=1.02;
  }else{ // su dili: yırtık, damarlı perde parçası
    float u=vU.y,x=c.x+(texture(uN,vec2(u*.22+vB.z*4.1,vB.z*3.)).r-.5)*.34*u;
    float n=texture(uN,vec2(x*.34+vB.z*5.1,u*.17-y*.24+vB.z*2.7)).g,m=texture(uN,vec2(x*.95+vB.z*3.3,u*.20-y*.30)).r,k=texture(uKop,vec2(x*.60+vB.z,u*.34-y*.28)).g;
    float w=abs(x)*2./mix(.92,.12,pow(u,.75)),d=(1.-w)*.85+(n-.44)*2.3+(m-.5)*1.05-smoothstep(.30,1.,u)*.50-smoothstep(.2,1.,y)*1.45;
    a=smoothstep(.0,.48,d)*(.50+.50*smoothstep(.2,.7,k+.12))*.92*smoothstep(.0,.16,u)*smoothstep(1.,.80,u)*smoothstep(.5,.40,abs(c.x));
    l=.76+(n-.44)*.9+(k-.5)*.35+u*.16-smoothstep(.3,-.3,x*vB.w*2.)*.10;
  }
  a*=smoothstep(-.25,.55,vY);if(a<.008)discard;
  oR=vec4(mix(vec3(.42,.62,.67),vec3(.965,.99,1.),clamp(l,0.,1.))*a,a);
}`;

// Köpük dantelası: hücre kenarları (R iri, G ince); açılışta bir kez
export function kopukDokusu() {
  const B = 256, v = new Uint8Array(B * B * 4);
  const kat = (h, toh) => {
    const nx = new Float32Array(h * h), ny = new Float32Array(h * h); let s = toh;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < h * h; i++) { nx[i] = r(); ny[i] = r(); }
    return (x, y) => {
      const X = x / B * h, Y = y / B * h, ix = Math.floor(X), iy = Math.floor(Y); let a = 9, b = 9;
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const k = ((iy + j + h) % h) * h + (ix + i + h) % h, dx = ix + i + nx[k] - X, dy = iy + j + ny[k] - Y, d = Math.sqrt(dx * dx + dy * dy); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
      return 1 - Math.min(1, (b - a) * 1.55);
    };
  };
  const a = kat(9, 7), b = kat(17, 91), c = kat(29, 353), d = kat(47, 1201);
  for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) { const i = (y * B + x) * 4, A = a(x, y), Q = b(x, y), C = c(x, y), D = d(x, y); v[i] = 255 * Math.min(1, A * A * .62 + Q * Q * .40); v[i + 1] = 255 * Math.min(1, C * C * .60 + D * D * .42); v[i + 3] = 255; }
  const t = new THREE.DataTexture(v, B, B); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

async function govdeYukle(url) {
  const d = await (await fetch(url)).arrayBuffer(), [nv, ni] = new Uint32Array(d, 0, 2), g = new THREE.BufferGeometry(); let o = 8;
  g.setAttribute('position', new THREE.BufferAttribute(new Int16Array(d, o, nv * 4), 4, true)); o += nv * 8;
  g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(d, o, nv * 4), 4, true)); o += nv * 4;
  g.setAttribute('aK', new THREE.BufferAttribute(new Uint8Array(d, o, nv * 4), 4, true)); o += nv * 4;
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(d, o, ni), 1)); o += ni * 2; o += (4 - o % 4) % 4;
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  const t = new THREE.DataTexture(new Uint8Array(d, o, 256 * 128 * 2), 256, 128, THREE.RGFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
  return { g, t };
}

// Omurga boyunca gövde yarıçapı (boyun katı) — su hesabı ve sıçrama için
export const YARICAP = [.020, .060, .080, .093, .099, .101, .099, .094, .085, .073, .058, .043, .031, .024, .020, .018];

/** boy: orkanın metre cinsinden boyu. Konum/yön oyunla aynı: ileri = (cos h, -sin h). */
export async function orkaKur(S, { boy = 38, koyu = [11, 62, 77], acik = [19, 76, 91], url = '/orka/orka.bin', sarsit = null } = {}) {
  const { g: geo, t: desen } = KAYIT ? { g: new THREE.BufferGeometry(), t: null } : await govdeYukle(url), kop = kopukDokusu(), gur = gurultuDokusuAl(), L = boy, OL = L / 30, HZ = Math.sqrt(OL); // boy büyüdükçe hız, sıçrama ve su da orantılı büyür
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z), uT = { value: 0 };
  const P = Array.from({ length: N }, () => new THREE.Vector4()), H = Array.from({ length: N }, () => new THREE.Vector4());
  const hedef = [0, 1].map(() => new THREE.WebGLRenderTarget(SU_N, SU_N, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }));
  let on = 0;
  const ORT = {
    t: uT, uN: { value: gur }, uKop: { value: kop }, uDesen: { value: desen }, uSu: { value: hedef[0].texture }, uAra: { value: 1 }, uPen: { value: v3(0, 0, SU_BOY) },
    uYon: { value: KAMERA_YON }, uGunes: { value: GUNES }, uSag: { value: KAMERA_SAG }, uYuk: { value: KAMERA_YUKARI }, uG2: { value: new THREE.Vector2(GUNES.dot(KAMERA_SAG), GUNES.dot(KAMERA_YUKARI)).normalize() },
    uKoyu: { value: v3(...koyu.map(q => q / 255)) }, uAcik: { value: v3(...acik.map(q => q / 255)) },
    uP: { value: P }, uH: { value: H }, uL: { value: L }, uYuz: { value: new THREE.Vector4() }
  };
  const mat = (vs, fs, ek = {}, un = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vs, fragmentShader: fs, uniforms: { ...ORT, ...un }, ...ek });
  const ekle = (g, m, sira) => { const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = sira; q.visible = false; S.add(q); return q; };
  // Denizden (-2) sonra, gemilerden (0) önce. Ön geçiş yalnız derinlik yazar: suyun altındaki yarı saydam gövdede iç yüzeyler görünmez
  const onG = ekle(geo, mat(GOVDE_ON_VS, GOLGE_FS, { colorWrite: false }), -.92);
  const govde = ekle(geo, mat(GOVDE_VS, GOVDE_FS, { ...ONCARPIM, depthFunc: THREE.LessEqualDepth, depthWrite: false }), -.91);
  onG.customDepthMaterial = mat(GOVDE_ON_VS, GOLGE_FS);
  const yuz = ekle(new THREE.PlaneGeometry(1, 1), mat(YUZ_VS, YUZ_FS, { ...ONCARPIM, depthWrite: false, side: THREE.DoubleSide }), -.90);
  // ---- Damla havuzu ----
  const kare = new THREE.PlaneGeometry(1, 1), dg = new THREE.InstancedBufferGeometry(); dg.index = kare.index; dg.setAttribute('position', kare.attributes.position);
  const D = ['aP', 'aV', 'aS'].map(ad => { const b = new THREE.InstancedBufferAttribute(new Float32Array(DAMLA * 4), 4); b.setUsage(THREE.DynamicDrawUsage); dg.setAttribute(ad, b); return b; });
  D[0].array.fill(-999); dg.instanceCount = DAMLA;
  const damla = ekle(dg, mat(DAM_VS, DAM_FS, { ...ONCARPIM, transparent: true, depthWrite: false, side: THREE.DoubleSide }), 5.2);
  let dI = 0, dLo = 1e9, dHi = -1, dBit = 0; damla.onAfterRender = () => { dLo = 1e9; dHi = -1; }; // çizilmeyen karenin damlası kaybolmaz
  const at = (x, y, z, vx, vy, vz, om, b, tur, uz = .05, gec = 0) => {
    if (KAYIT) { api.kayit?.(x, y, z, T + gec, vx, vy * HZ, vz, om * HZ, b * OL, tur, Math.random(), uz); return; }
    const i = dI, k = i * 4, a = D[0].array, v = D[1].array, s = D[2].array; dI = (dI + 1) % DAMLA; if (i < dLo) dLo = i; if (i > dHi) dHi = i;
    a[k] = x; a[k + 1] = y; a[k + 2] = z; a[k + 3] = T + gec; v[k] = vx; v[k + 1] = vy * HZ; v[k + 2] = vz; v[k + 3] = om * HZ; s[k] = b * OL; s[k + 1] = tur; s[k + 2] = Math.random(); s[k + 3] = uz; dBit = Math.max(dBit, T + gec + om * HZ);
  };

  // ---- Su hesabı ----
  const suC = Array.from({ length: N }, () => new THREE.Vector4()), suE = Array.from({ length: N }, () => new THREE.Vector4());
  const suS = Array.from({ length: SICRA }, () => new THREE.Vector4()), suG = Array.from({ length: SICRA }, () => new THREE.Vector4()); let suI = 0;
  const suM = mat(TAM_VS, SU_FS, { depthTest: false, depthWrite: false, blending: THREE.NoBlending }, { uO: { value: null }, uKay: { value: new THREE.Vector2() }, uMrk: { value: new THREE.Vector2() }, uHiz: { value: 0 }, uC: { value: suC }, uE: { value: suE }, uS: { value: suS }, uSg: { value: suG } });
  delete suM.uniforms.uSu; const suS1 = new THREE.Scene(), suK = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), suQ = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), suM); suQ.frustumCulled = false; suS1.add(suQ);
  let suB = 0, suX = 0, suZ = 0, suVar = false, suCanli = 0; const TX = SU_BOY / SU_N;
  const suVur = (x, z, r, guc, cukur, hava) => { const i = suI; suI = (suI + 1) % SICRA; suS[i].set(x, z, r, guc); suG[i].set(cukur, hava, 0, 0); suCanli = T + 11; };

  // ---- Hareket ----
  let T = 0, faal = false;
  const s = { x: 0, y: -7, z: 0, h: 0, v: 13, eg: 0, roll: 0, faz: 0, hedefH: 0, hedefV: 13, don: 0, hal: 'suz', kv: 1 };
  const iz = { x: new Float32Array(IZ_N), y: new Float32Array(IZ_N), z: new Float32Array(IZ_N), h: new Float32Array(IZ_N), b: 0, birik: 0 };
  const plan = []; let pU = 0, pW = 1, pY0 = 0, pE0 = 0, pY1 = 0, pE1 = 0, pVar = false; // y(yatay yol) parçaları
  const uc = { t: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, a: 0, w: 0, rw: 0, k: 0, vur: 0 };
  const nx = new Float32Array(N), ny = new Float32Array(N), nz = new Float32Array(N), nh = new Float32Array(N), oy = new Float32Array(N), ox = new Float32Array(N), oz = new Float32Array(N), ust = new Float32Array(N), isl = new Float32Array(N), kx = new Float32Array(N), ky = new Float32Array(N), kz = new Float32Array(N), kh = new Float32Array(N), bx = new Float32Array(N), by = new Float32Array(N), bz = new Float32Array(N), hx = new Float32Array(N), hy = new Float32Array(N), hzz = new Float32Array(N);
  let ilk = true, yuzgecR = 0, nefesK = 0, nefesU = 9, kuyrukKal = 0, kuyrukH = 0, izS = 0;
  const izYaz = () => { iz.b = (iz.b + IZ_N - 1) % IZ_N; iz.x[iz.b] = s.x; iz.y[iz.b] = s.y; iz.z[iz.b] = s.z; iz.h[iz.b] = s.h; };
  function yerlestir(x, z, h, y = -6.5 * OL) {
    Object.assign(s, { x, z, y, h, hedefH: h, eg: 0, roll: 0, hal: 'suz' }); const c = Math.cos(h), q = -Math.sin(h);
    for (let i = 0; i < IZ_N; i++) { const k = (iz.b + i) % IZ_N; iz.x[k] = x - c * i * IZ_ARA; iz.y[k] = y; iz.z[k] = z - q * i * IZ_ARA; iz.h[k] = h; }
    iz.birik = 0; plan.length = 0; pVar = false; ilk = true;
  }
  // Omurgayı izden okur: gövde başın geçtiği yoldan geçer
  function izdenOmurga() {
    const ara = L / (N - 1); let yol = 0, i = 0, px = s.x, py = s.y, pz = s.z, ph = s.h, qx = iz.x[iz.b], qy = iz.y[iz.b], qz = iz.z[iz.b], qh = iz.h[iz.b], d = Math.hypot(qx - px, qy - py, qz - pz);
    for (let n = 0; n < N; n++) {
      const hed = n * ara;
      while (yol + d < hed && i < IZ_N - 2) { yol += d; px = qx; py = qy; pz = qz; ph = qh; i++; const k = (iz.b + i) % IZ_N; qx = iz.x[k]; qy = iz.y[k]; qz = iz.z[k]; qh = iz.h[k]; d = Math.hypot(qx - px, qy - py, qz - pz); }
      const f = d > 1e-5 ? kis((hed - yol) / d, 0, 1) : 0; nx[n] = px + (qx - px) * f; ny[n] = py + (qy - py) * f; nz[n] = pz + (qz - pz) * f; let dh = qh - ph; if (dh > Math.PI) dh -= 2 * Math.PI; if (dh < -Math.PI) dh += 2 * Math.PI; nh[n] = ph + dh * f;
    }
  }
  // Omurgadan izi yeniden yazar: suya düştükten sonra hareket kesintisiz sürer
  function omurgadanIz() {
    const c = Math.cos(nh[N - 1]), q = -Math.sin(nh[N - 1]), ara = L / (N - 1);
    for (let i = 0; i < IZ_N; i++) {
      const u = i * IZ_ARA / ara, k = (iz.b + i) % IZ_N; if (u < N - 1) { const n = Math.floor(u), f = u - n; iz.x[k] = nx[n] + (nx[n + 1] - nx[n]) * f; iz.y[k] = ny[n] + (ny[n + 1] - ny[n]) * f; iz.z[k] = nz[n] + (nz[n + 1] - nz[n]) * f; iz.h[k] = nh[n]; }
      else { const e = (u - N + 1) * ara; iz.x[k] = nx[N - 1] - c * e; iz.y[k] = ny[N - 1]; iz.z[k] = nz[N - 1] - q * e; iz.h[k] = nh[N - 1]; }
    }
    s.x = nx[0]; s.y = ny[0]; s.z = nz[0]; s.eg = (ny[0] - ny[2]) / Math.max(1, Math.hypot(nx[0] - nx[2], nz[0] - nz[2])); iz.birik = 0;
  }
  const parca = () => { const p = plan.shift(); if (!p) { pVar = false; return; } pU = 0; pW = p[0]; pY0 = s.y; pE0 = s.eg; pY1 = p[1]; pE1 = p[2]; if (p[3]) s.hedefV = p[3] * HZ; s.olay = p[4] || null; pVar = true; };
  function yolAdim(dt) {
    hx.set(bx); hy.set(by); hzz.set(bz); bx.set(nx); by.set(ny); bz.set(nz);
    let dh = s.hedefH - s.h; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI;
    const suda = s.y < 1, dw = kis(dh * .9, -.42, .42) * (suda ? 1 : .15); s.don += (dw - s.don) * Math.min(1, dt * 1.6); s.h += s.don * dt;
    s.v += (s.hedefV - s.v) * Math.min(1, dt * .9); if (!pVar && plan.length) parca();
    const yat = s.v / Math.sqrt(1 + s.eg * s.eg) * dt;
    if (pVar) {
      pU += yat; const u = Math.min(1, pU / pW), u2 = u * u, u3 = u2 * u; s.y = (2 * u3 - 3 * u2 + 1) * pY0 + (u3 - 2 * u2 + u) * pW * pE0 + (3 * u2 - 2 * u3) * pY1 + (u3 - u2) * pW * pE1;
      s.eg = ((6 * u2 - 6 * u) * (pY0 - pY1)) / pW + (3 * u2 - 4 * u + 1) * pE0 + (3 * u2 - 2 * u) * pE1; if (u >= 1) { s.y = pY1 + pE1 * (pU - pW); s.eg = pE1; const o = s.olay; // artan yol kaybolmaz, parça geçişinde duraklama olmaz
        s.olay = null; pVar = false; if (o === 'uc') { ucusBasla(); ucusAdim(dt); return; } if (o) s.hal = o; if (plan.length) parca(); else if (s.hal !== 'derin') s.hal = 'suz'; }
    } else { const hy = s.hal === 'derin' ? -L * .85 : -6.5 * OL, e = kis((hy - s.y) * .06, -.35, .35); s.eg += (e - s.eg) * Math.min(1, dt * 1.2); s.y += s.eg * yat; }
    const c = Math.cos(s.h), q = -Math.sin(s.h); s.x += c * yat; s.z += q * yat; iz.birik += s.v * dt;
    if (iz.birik >= IZ_ARA) { // hızlıyken aradaki noktalar da yazılır
      const n = Math.floor(iz.birik / IZ_ARA), x = s.x, y = s.y, z = s.z, k = iz.b, x0 = iz.x[k], y0 = iz.y[k], z0 = iz.z[k];
      for (let i = 1; i <= n; i++) { const f = i / n; s.x = x0 + (x - x0) * f; s.y = y0 + (y - y0) * f; s.z = z0 + (z - z0) * f; izYaz(); } s.x = x; s.y = y; s.z = z; iz.birik -= n * IZ_ARA;
    }
    if (!s.rollSon) s.roll += (kis(-s.don * .9, -.35, .35) - s.roll) * Math.min(1, dt * 1.5); izdenOmurga();
    if (dt > 0) for (let n = 0; n < N; n++) { bx[n] = (nx[n] - bx[n]) / dt; by[n] = (ny[n] - by[n]) / dt; bz[n] = (nz[n] - bz[n]) / dt; } // düğüm hızları: uçuşa aynı hızla geçilir
  }
  const S0 = .40; // ağırlık merkezi
  function ucusBasla() {
    s.hal = 'uc'; const n = Math.round(S0 * (N - 1)), c = Math.cos(s.h), q = -Math.sin(s.h), e = Math.atan(s.eg), v = s.v; kx.set(nx); ky.set(ny); kz.set(nz); kh.set(nh);
    const ay = Math.atan2(ny[0] - ny[n + 2], Math.hypot(nx[0] - nx[n + 2], nz[0] - nz[n + 2]));
    const vy = v * Math.sin(ay) * 1.04, sure = (vy + Math.sqrt(vy * vy + 2 * G * Math.max(0, ny[n] + 1.2 * OL))) / G;
    Object.assign(uc, { t: 0, x: nx[n], y: ny[n], z: nz[n], vx: c * v * Math.cos(ay) * .82, vz: q * v * Math.cos(ay) * .82, vy, a: ay, w: (ay + .10) / sure, rw: (Math.cos(s.h) < 0 ? -1 : 1) * 3.3 / sure, k: (e - ay) * 1.1, sure, vur: 0, wm: .55, kav: 0, kv: 0 });
  }
  function ucusAdim(dt) {
    uc.t += dt; const suda = uc.vur > 0; if (suda) { const b = Math.exp(-dt * 3.4); uc.vy = uc.vy * b + (uc.y < -4.5 * OL ? 1.2 : 0) * dt; uc.vx *= Math.exp(-dt * .9); uc.vz *= Math.exp(-dt * .9); uc.vur += dt; uc.w *= Math.exp(-dt * 2.6); uc.rw *= Math.exp(-dt * 2.2); } else uc.vy -= G * dt;
    uc.x += uc.vx * dt; uc.y += uc.vy * dt; uc.z += uc.vz * dt; uc.wm += ((suda ? .7 : .55 + .9 * kis(uc.t / uc.sure, 0, 1)) - uc.wm) * Math.min(1, dt * 5); uc.a -= uc.w * dt * uc.wm; s.roll += uc.rw * dt * yum(0, .5, uc.t);
    const kav = suda ? .0 : -.34 * yum(.05, .8, uc.t / uc.sure) + uc.k * (1 - yum(0, .6, uc.t)); uc.kv += ((kav - uc.kav) * 16 - uc.kv * 7) * dt; uc.kav += uc.kv * dt;
    const c = Math.cos(s.h), q = -Math.sin(s.h), m = S0 * (N - 1), ara = L / (N - 1), kar = yum(0, .6, uc.t);
    for (let yon = -1; yon <= 1; yon += 2) { // merkezden buruna ve kuyruğa doğru
      let X = 0, Y = 0, i0 = m, n = yon < 0 ? Math.floor(m) : Math.floor(m) + 1;
      for (; n >= 0 && n < N; n += yon) { const d = Math.abs(n - i0) * ara, o = ((n + i0) * .5 - m) / (N - 1), a = uc.a + uc.kav * o * -2.2; X -= Math.cos(a) * d * yon; Y -= Math.sin(a) * d * yon; i0 = n; const x = uc.x + c * X, y = uc.y + Y, z = uc.z + q * X, g = 1 - kar; nx[n] = x + (kx[n] + hx[n] * uc.t - x) * g; ny[n] = y + (ky[n] + hy[n] * uc.t - y) * g; nz[n] = z + (kz[n] + hzz[n] * uc.t - z) * g; nh[n] = s.h + Math.atan2(Math.sin(kh[n] - s.h), Math.cos(kh[n] - s.h)) * g; }
    }
    s.x = nx[0]; s.y = ny[0]; s.z = nz[0];
    if (!suda && uc.vy < 0 && uc.y < .8 * OL) { uc.vur = .001; dusus(); }
    if (uc.vur > .95) { omurgadanIz(); s.hal = 'suz'; s.v = Math.max(3, Math.hypot(uc.vx, uc.vz)); s.hedefV = 13 * HZ; plan.length = 0; plan.push([L * .85, -8 * OL, 0, 12]); parca(); s.rollSon = true; }
  }
  // Gövdenin yan düştüğü an: boydan boya su kalkar
  function dusus() {
    const c = Math.cos(s.h), q = -Math.sin(s.h); sarsit?.(1.5, .5, T);
    for (let k = 0; k < 5; k++) { const n = 1 + k * 2.6 | 0; suVur(nx[n], nz[n], L * YARICAP[n] * 1.75, .95, 1.5 * OL * YARICAP[n] / .1, .75); }
    for (let i = 0; i < 230; i++) {
      const u = Math.random(), f = u * 12, n = f | 0, g = f - n, yan = i & 1 ? 1 : -1, r = YARICAP[n] * L, gc = .55 + .45 * Math.sin(Math.PI * Math.min(1, u * 1.15)), vy = (8 + Math.random() * 12) * gc, vs = (3.5 + Math.random() * 6.5) * gc, bs = (Math.random() - .5) * 4;
      const x = nx[n] + (nx[n + 1] - nx[n]) * g + q * -yan * r * .8, z = nz[n] + (nz[n + 1] - nz[n]) * g + c * yan * r * .8, tur = i % 8 === 0 ? 0 : i % 8 < 4 ? 2 : 1;
      at(x, .2, z, q * -yan * vs + c * (bs + 3), tur ? vy : vy * .55, c * yan * vs + q * (bs + 3), tur ? 1.0 + Math.random() * .75 : 1.5 + Math.random(), tur === 2 ? 2.6 + Math.random() * 2.2 : tur ? .28 + Math.random() * .34 : 4.5 + Math.random() * 3.5, tur, tur === 2 ? .10 : .055, Math.random() * .12);
    }
  }
  function hareketSu(dt) {
    // Yüzme vuruşu: genlik kuyruğa doğru büyür (balinalar gibi yukarı aşağı)
    const havada = s.hal === 'uc', guc = havada ? .25 : .55 + .45 * kis(s.v / 16, 0, 1.2) - .25 * kis((s.y + 2) / 4, 0, 1); s.kv += (guc - s.kv) * Math.min(1, dt * 2.2); s.faz += dt * 2 * Math.PI * kis(s.v, 6, 24) / (L * .82);
    let enUst = -99; const ku = Math.sin(s.faz - 5.0 + 1.35) * s.kv; ORT.uYuz.value.set(Math.sin(s.faz * .5) * .35 - .15 + (havada ? .9 : 0), kis(s.don * 2.2, -1, 1) + Math.sin(s.faz * .5 + 1) * .12, YAN ? 0 : -ku, havada ? .5 : 0);
    for (let n = 0; n < N; n++) {
      const u = n / (N - 1), A = L * (.007 + .062 * Math.pow(u, 2.1)) * s.kv, d = A * Math.sin(s.faz - u * 5.0), i0 = Math.max(0, n - 1), i1 = Math.min(N - 1, n + 1);
      const tx = nx[i0] - nx[i1], ty = ny[i0] - ny[i1], tz = nz[i0] - nz[i1], tl = Math.hypot(tx, ty, tz) || 1, ty1 = ty / tl, th = Math.sqrt(Math.max(0, 1 - ty1 * ty1)), c = Math.cos(nh[n]), q = -Math.sin(nh[n]);
      let y = ny[n] + d * th, x = nx[n] - c * d * ty1, z = nz[n] - q * d * ty1; if (YAN) { y = ny[n]; x = nx[n] - Math.sin(nh[n]) * d; z = nz[n] - Math.cos(nh[n]) * d; } // balık kuyruğunu yana sallar, balina yukarı aşağı
      if (kuyrukH > .001 && u > .5) y += kuyrukH * L * .20 * Math.pow((u - .5) / .5, 1.6) * yum(-7, 0, ny[n]); // dalarken kuyruğu gökyüzüne kaldırır
      P[n].set(x, y, z, s.roll);
      // yan eksen: geri × yukarı
      H[n].set(-Math.sin(nh[n]), -Math.cos(nh[n]), 0, 0); const r = YARICAP[n] * L, us = y - dalgaY(x, z, T), hy = ilk ? 0 : (us - ust[n]) / Math.max(dt, .004), hv = ilk ? 0 : Math.hypot(x - ox[n], z - oz[n]) / Math.max(dt, .004);
      enUst = Math.max(enUst, us + r);
      isl[n] = us + r * .4 < 0 ? 1 : Math.max(0, isl[n] - dt * .75); H[n].w = us + r > 0 ? isl[n] : 0;
      if (!ilk && dt > 0) {
        const o = ust[n];
        // Suyu yırtarak çıkış ve batış
        if (o < -r * .3 && us >= -r * .3 && hy > 3 && n < 12) cikis(n, x, z, r, hy, hv, c, q);
        if (o > r * .2 && us <= r * .2 && hy < -3 && (s.hal !== 'uc' || uc.vur === 0)) giris(n, x, z, r, -hy, hv, c, q);
        // Yüzeyi keserken iki yana ince serpinti
        if (Math.abs(us) < r * .85 && hv > 7 && n < 13 && Math.random() < dt * (n < 2 ? 34 : 5.5) * hv / 13) { const y1 = Math.random() < .5 ? 1 : -1, k = Math.random(), tur = k < .22 ? 2 : k < .34 ? 0 : 1; at(x + q * -y1 * r * .9, .1, z + c * y1 * r * .9, q * -y1 * (2 + k * 3) + c * hv * .35, 2.5 + Math.random() * 3.2, c * y1 * (2 + k * 3) + q * hv * .35, .55 + Math.random() * .4, tur === 2 ? 1.3 + Math.random() : tur ? .20 + Math.random() * .2 : 2 + Math.random() * 1.6, tur, .06); suCanli = Math.max(suCanli, T + 7); }
        // Havadayken gövdeden süzülen damlalar
        if (us > r && isl[n] > .05 && Math.random() < dt * 16 * isl[n]) at(x + (Math.random() - .5) * r, y - r * .8, z + (Math.random() - .5) * r, c * hv * .6 + (Math.random() - .5) * 2, hy * .5 - 1, q * hv * .6 + (Math.random() - .5) * 2, .9, .13 + Math.random() * .16, 1, .09);
      }
      ox[n] = x; oz[n] = z; oy[n] = y; ust[n] = us; suC[n].set(x, us, z, enUst > -99 ? r : 0);
    }
    // Sırt yüzgeci: gövde derindeyken bile ucu suyu yarar, arkasında V izi bırakır (son düğümün yerini kullanır)
    { const x = P[8].x, z = P[8].z, c = Math.cos(s.roll), su = dalgaY(x, z, T), uc1 = P[7].y + .285 * L * c - su, dip = P[7].y + .10 * L - su, k = uc1 > .2 && dip < 0 ? 1.15 * OL : 0; yuzgecR += (k - yuzgecR) * Math.min(1, dt * 4); suC[N - 1].set(x, 0, z, yuzgecR < .05 ? 0 : yuzgecR); if (k) suCanli = Math.max(suCanli, T + 5);
      if (k && !ilk && Math.random() < dt * 9) { const y1 = Math.random() < .5 ? 1 : -1, ch = Math.cos(s.h), q = -Math.sin(s.h); at(x + ch * 1.2, .1, z + q * 1.2, q * -y1 * 2.4 + ch * s.v * .5, 1.6 + Math.random() * 1.6, ch * y1 * 2.4 + q * s.v * .5, .5, .16 + Math.random() * .12, 1, .05); } }
    if (s.rollSon && s.hal !== 'uc') { let k = s.roll % (2 * Math.PI); if (k > Math.PI) k -= 2 * Math.PI; if (k < -Math.PI) k += 2 * Math.PI; s.donus = Math.min((s.donus || 0) + dt * 1.4, 1.55, Math.abs(k) * 1.3 + .05); s.roll = k - Math.sign(k) * Math.min(Math.abs(k), s.donus * dt); if (Math.abs(k) < .25) { s.rollSon = false; s.donus = 0; } }
    // Nefes: hava deliği (boyun %13'ü) sudan çıkınca bir kez püskürür
    nefesK = Math.max(0, nefesK - dt); { const u = ust[2] + YARICAP[2] * L; if (!ilk && !nefesK && s.hal !== 'uc' && u > 1.1 && nefesU <= 1.1 && AYAR.nefes !== false) { nefesK = 2.5; nefes(); } nefesU = u; }
    kuyrukH += ((kuyrukKal > 0 ? 1 : 0) - kuyrukH) * Math.min(1, dt * 1.5); kuyrukKal = Math.max(0, kuyrukKal - dt);
    ilk = false; return enUst;
  }
  function cikis(n, x, z, r, hy, hv, c, q) {
    const g = kis(hy / 14, .25, 1.15) * r / (L * .1); suVur(x, z, r * 1.35, .30 * g, -.55 * g, .30 * g);
    for (let i = 0, m = 9 * g + 2 | 0; i < m; i++) { const a = Math.random() * 6.283, k = Math.random(), tur = k < .5 ? 2 : k < .62 ? 0 : 1, vs = (1.5 + Math.random() * 3) * g; at(x + Math.cos(a) * r * .8, .1, z + Math.sin(a) * r * .8, Math.cos(a) * vs + c * hv * .30, (3.5 + Math.random() * hy * .55), Math.sin(a) * vs + q * hv * .30, .8 + Math.random() * .6, tur === 2 ? 2 + Math.random() * 1.7 : tur ? .22 + Math.random() * .3 : 3 + Math.random() * 2.4, tur, tur === 2 ? .10 : .05); }
  }
  function giris(n, x, z, r, hy, hv, c, q) {
    const g = kis(hy / 13, .2, 1.2) * r / (L * .1), bas = n < 3 ? 1.5 : .8; suVur(x, z, r * 1.5, .42 * g * bas, .8 * g * bas, .42 * g);
    for (let i = 0, m = (bas > 1 ? 15 : 6) * g + 1 | 0; i < m; i++) { const a = Math.random() * 6.283, k = Math.random(), tur = k < .52 ? 2 : k < .64 ? 0 : 1, vs = (2.5 + Math.random() * 4.5) * g; at(x + Math.cos(a) * r, .1, z + Math.sin(a) * r, Math.cos(a) * vs + c * hv * .22, (3 + Math.random() * 6.5) * g * bas, Math.sin(a) * vs + q * hv * .22, .8 + Math.random() * .65, tur === 2 ? 2.1 + Math.random() * 1.9 : tur ? .24 + Math.random() * .3 : 3.4 + Math.random() * 2.6, tur, tur === 2 ? .10 : .05, Math.random() * .08); }
  }
  function nefes() {
    const n = 2, r = YARICAP[n] * L, c = Math.cos(s.h), q = -Math.sin(s.h);
    for (let i = 0; i < 26; i++) { const k = i / 26; at(P[n].x + (Math.random() - .5) * .5, P[n].y + r * .95, P[n].z + (Math.random() - .5) * .5, c * s.v * .62 + (Math.random() - .5) * 1.5, 16.5 - k * 8 + Math.random() * 2, q * s.v * .62 + (Math.random() - .5) * 1.5, 1.5 + Math.random() * .9, 1.7 + Math.random() * 1.5 + k, 0, 0, k * .32); if (i % 2) at(P[n].x, P[n].y + r, P[n].z, c * s.v * .7 + (Math.random() - .5) * 3, 9 + Math.random() * 7, q * s.v * .7 + (Math.random() - .5) * 3, .9, .2 + Math.random() * .16, 1, .05, k * .2); }
  }
  const HAREKET = {
    suz() { plan.length = 0; pVar = false; s.hal = 'suz'; s.hedefV = 13 * HZ; },
    nefes() { s.hal = 'nefes'; plan.length = 0; pVar = false; plan.push([L * .74, .9 * OL, 0, 12.5], [L * .84, -6.5 * OL, 0, 13]); },
    yunus(kez = 3) { s.hal = 'yunus'; plan.length = 0; pVar = false; plan.push([L * .60, -1.2 * OL, .74, 18.5]); for (let i = 0; i < kez; i++) { plan.push([L * 1.24, -1.2 * OL, -.74, 18.5], i < kez - 1 ? [L * .74, -1.2 * OL, .74, 18.5] : [L * .8, -7 * OL, 0, 14]); } },
    sicra() { s.hal = 'sicra'; plan.length = 0; pVar = false; plan.push([L * .62, -L * .50, 0, 19], [L * .80, L * .12, 1.22, 22, 'uc']); },
    dalis() { s.hal = 'dalis'; plan.length = 0; pVar = false; plan.push([L * .76, 1.5 * OL, -.05, 12.5], [L * .60, -L * .30, -1.15, 11.5], [L * .8, -L * .85, -.3, 12, 'derin']); kuyrukBek = T; }
  };
  let kuyrukBek = -99;
  function suAdim(R, dt) {
    if (KAYIT) { for (const c of suC) c.y -= api.sus; if (api.bos) for (const q of suS) q.w = 0; suCanli = T + 9; } // sus: gövdenin suya etkisi yumuşakça kesilir
    if (T > suCanli) { if (suVar) { suVar = false; for (const h of hedef) { R.setRenderTarget(h); R.clearColor(); } R.setRenderTarget(null); } for (let i = 0; i < N; i++) suE[i].copy(suC[i]); return; }
    suB = Math.min(suB + dt, 3 / 60); const eskiH = R.getRenderTarget();
    while (suB >= 1 / 60) {
      suB -= 1 / 60; const m = N >> 1, hx = Math.round((KAYIT ? api.suMerkez : (P[4].x + P[m].x) * .5) / TX) * TX, hz = Math.round((KAYIT ? 0 : (P[4].z + P[m].z) * .5) / TX) * TX, U = suM.uniforms; if (!suVar) { suX = hx; suZ = hz; }
      U.uKay.value.set((hx - suX) / SU_BOY, (hz - suZ) / SU_BOY); suX = hx; suZ = hz; U.uMrk.value.set(hx, hz); U.uO.value = hedef[on].texture; on ^= 1;
      R.setRenderTarget(hedef[on]); R.render(suS1, suK); for (let i = 0; i < SICRA; i++) suS[i].w = 0; for (let i = 0; i < N; i++) suE[i].copy(suC[i]); suVar = true;
    }
    R.setRenderTarget(eskiH); ORT.uSu.value = hedef[on].texture; ORT.uPen.value.set(suX, suZ, SU_BOY); ORT.uAra.value = kis(suB * 60, 0, 1);
  }
  const api = {
    s, P, boy: L, HAREKET, yerlestir, isl, yuz: ORT.uYuz.value, su: () => ORT.uSu.value, suMerkez: 0, sus: 0, kayit: null, bos: false, V0: 13 * HZ, Y0: -6.5 * OL, TX,
    get acik() { return faal; }, set acik(x) { faal = x; if (!x) for (const m of [onG, govde, yuz, damla]) m.visible = false; },
    yap(ad, ...a) { if (s.hal !== 'uc') HAREKET[ad]?.(...a); }, mesgul: () => s.hal !== 'suz' && s.hal !== 'derin',
    guncelle(R, dt, t) {
      uT.value = T = t; if (!faal) return; dt = Math.min(dt, .05);
      if (s.hal === 'uc') ucusAdim(dt); else yolAdim(dt);
      if (s.hal === 'dalis' && kuyrukBek > -99 && ny[0] < -L * .16) { kuyrukKal = 2.5; kuyrukBek = -99; }
      const ustte = hareketSu(dt); if (ustte > -2.5) suCanli = Math.max(suCanli, T + 8);
      const gor = ustte > -24 && !KAYIT; govde.visible = onG.visible = gor; onG.castShadow = ustte > .6;
      suAdim(R, dt); yuz.visible = suVar; damla.visible = T < dBit;
      if (dHi >= dLo) for (const b of D) { b.clearUpdateRanges(); b.addUpdateRange(dLo * 4, (dHi - dLo + 1) * 4); b.needsUpdate = true; }
    },
    // Açılışta bir kez: gölgelendiriciler ilk görünüşten önce derlenir, ilk sıçramada takılma olmaz
    async hazirla(R, C) { const m = [onG, govde, yuz, damla], g = m.map(q => q.visible); m.forEach(q => { q.visible = true; }); await R.compileAsync(S, C).catch(() => {}); await R.compileAsync(suS1, suK).catch(() => {}); m.forEach((q, i) => { q.visible = g[i]; }); }
  };
  return api;
}
