// YALNIZ GELİŞTİRME: gemi patlaması ve batışının suyunu benzetir, köpük + hava + eğim + damla olarak kaydeder. Elle açılmaz; tools/patlama-suyu/uret.mjs çalıştırır.
// Yer: geminin kendi çerçevesi (x = pruva, z = yan), ölçek 1 = 30 m'lik gemi. Zaman: patlama anı 0; ara patlamalar ve geminin kaybolduğu an (3.25 sn) oyundaki batışla aynı.
import * as THREE from 'three';
import { kopukDokusu } from './canliKaynak.js';
const ALICI = 'http://127.0.0.1:' + new URLSearchParams(location.search).get('alici') + '/', yaz = m => { document.getElementById('d').textContent += '\n' + m; return fetch(ALICI + 'log', { method: 'POST', body: m }).catch(() => {}); };
addEventListener('error', e => yaz('HATA ' + e.message)); addEventListener('unhandledrejection', e => yaz('HATA ' + (e.reason?.stack || e.reason)));
const R = new THREE.WebGLRenderer(); R.setSize(8, 8); const gl = R.getContext(); for (const e of ['EXT_color_buffer_float', 'EXT_float_blend', 'OES_texture_float_linear']) if (!gl.getExtension(e)) await yaz('HATA eksik ' + e);
gl.canvas.addEventListener('webglcontextlost', () => yaz('HATA ekran kartı bağlantısı koptu'));

// ---- Ölçüler ----
const SN = 512, BOY = 128, DX = BOY / SN, DT = 1 / 120, NX = 128, TEX = .75, KAR = 16, C0 = 8.5;
const HIZLI = 10, HIZLI_SN = 4.2, YAVAS = 5, SURE = 5.2; // ilk 4.2 sn saniyede 10 dilim, sonrası 5 · süre oyunun eski suyuna yakın (gemi 3.25 sn'de kaybolur)
const dilimT = [], N1 = Math.round(HIZLI * HIZLI_SN); for (let i = 0; i <= N1; i++) dilimT.push(i / HIZLI); while (dilimT.at(-1) < SURE - 1e-6) dilimT.push(dilimT.at(-1) + 1 / YAVAS);
const GOV = { cx: 1.5, a: 13.2, b: 3.4 }, KAPAN = 2.95, G = 12; // gövdenin su hattı, suyun kapandığı an
const kis = (x, a, b) => Math.min(b, Math.max(a, x)), yum = (a, b, x) => { x = kis((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

// ---- Gölgelendiriciler ----
const TAM = 'precision highp float;out vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const GUR = `float ha(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(mix(ha(i),ha(i+vec3(1,0,0)),f.x),mix(ha(i+vec3(0,1,0)),ha(i+vec3(1,1,0)),f.x),f.y),mix(mix(ha(i+vec3(0,0,1)),ha(i+vec3(1,0,1)),f.x),mix(ha(i+vec3(0,1,1)),ha(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return vn(p)*.5+vn(p*2.03+7.1)*.28+vn(p*4.1+3.7)*.15+vn(p*8.3+9.2)*.07;}\n`;
const BULAN = `precision highp float;in vec2 v;out vec4 o;uniform sampler2D uA;uniform vec2 uY;void main(){float s=0.,w=0.;for(int i=-9;i<=9;i++){float k=10.-abs(float(i));s+=texture(uA,v+uY*float(i)).r*k;w+=k;}o=vec4(s/w);}`; // üçgen süzgeç ~1 m: kısa dalga yavaş gider (süzgecin tayfı eksiye düşmez, hesap taşmaz)
// A: yükseklik, hız x (sağ kenarda), hız z (üst kenarda) · B: köpük, hava
const ADIM = `precision highp float;in vec2 v;layout(location=0) out vec4 oA;layout(location=1) out vec4 oB;uniform sampler2D uA,uB,uP;uniform float t,uPat,uCek,uAcil,uToh;const float T=1./${SN}.,DX=${DX},DT=${DT.toFixed(8)},GK=${C0.toFixed(1)};
${GUR}
vec2 kivrim(vec2 p,float s,float z){float e=.35;vec3 q=vec3(p*s,z+uToh);return vec2(fb(q+vec3(0.,e*s,0.))-fb(q-vec3(0.,e*s,0.)),fb(q-vec3(e*s,0.,0.))-fb(q+vec3(e*s,0.,0.)))/(2.*e*s);}
vec4 keskin(sampler2D d,vec2 u){vec2 p=u*${SN}.,c=floor(p-.5)+.5,f=p-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2,c0=(c-1.)*T,c12=(c+w2/w12)*T,c3=(c+2.)*T;
  return texture(d,vec2(c12.x,c0.y))*w12.x*w0.y+texture(d,vec2(c0.x,c12.y))*w0.x*w12.y+texture(d,c12)*w12.x*w12.y+texture(d,vec2(c3.x,c12.y))*w3.x*w12.y+texture(d,vec2(c12.x,c3.y))*w12.x*w3.y;}
void main(){
  vec2 p=(v-.5)*${BOY}.;vec4 a=texture(uA,v),l=texture(uA,v-vec2(T,0.)),r=texture(uA,v+vec2(T,0.)),d=texture(uA,v-vec2(0.,T)),u=texture(uA,v+vec2(0.,T));
  float P=texture(uP,v).r,Pl=texture(uP,v-vec2(T,0.)).r,Pr=texture(uP,v+vec2(T,0.)).r,Pd=texture(uP,v-vec2(0.,T)).r,Pu=texture(uP,v+vec2(0.,T)).r,k=DT*GK/DX,so=1.-DT*.10;
  float ux=(a.g-k*(Pr-P))*so,uxl=(l.g-k*(P-Pl))*so,uz=(a.b-k*(Pu-P))*so,uzd=(d.b-k*(P-Pd))*so;
  float h=a.r-DT*GK/DX*(ux-uxl+uz-uzd);h=mix(h,(l.r+r.r+d.r+u.r)*.25,.010)*(1.-DT*.10);
  vec2 kn=smoothstep(vec2(.5),vec2(.40),abs(v-.5));float K=mix(.93,1.,kn.x*kn.y);oA=vec4(h*K,ux*K,uz*K,0.);
  // Köpüğü taşıyan akıntı: dalganın kendi hızı + patlamanın dışa itişi + batan geminin içe çekişi + girdap
  vec2 q=vec2(max(abs(p.x-${GOV.cx})-${(GOV.a - GOV.b).toFixed(1)},0.)*sign(p.x-${GOV.cx}),p.y);float m=length(q)-${GOV.b.toFixed(1)};vec2 y=q/max(length(q),.8);
  vec2 g1=kivrim(p,.085,t*.10),g2=kivrim(p+31.,.24,t*.22);float gd=(.30+1.5*exp(-t*.55)+.8*uAcil)*smoothstep(40.,16.,length(p));
  vec2 U=vec2(ux+uxl,uz+uzd)*.5*1.15+y*(uPat*exp(-pow(max(m,0.)/17.,2.))*(.45+1.1*fb(vec3(normalize(q+.001)*2.2,uToh)))-uCek*smoothstep(-2.,1.5,m)*exp(-max(m,0.)/8.)+uAcil*(.15+1.5*fb(vec3(p*.13,uToh+t*.3)))*exp(-pow(max(m+3.,0.)/9.,2.)))+(g1*5.2+g2*3.2)*gd;
  vec4 b=max(keskin(uB,v-U*DT/${BOY}.),0.),bo=(texture(uB,v+vec2(T,0.))+texture(uB,v-vec2(T,0.))+texture(uB,v+vec2(0.,T))+texture(uB,v-vec2(0.,T)))*.25;
  float eg=length(vec2(r.r-l.r,u.r-d.r))/(2.*DX),n=fb(vec3(p*.42,t*.5)),n2=fb(vec3(p*.17+9.,t*.16));
  float kir=smoothstep(.34,.80,eg)*smoothstep(.36,.60,n)*2.6; // dikleşen dalga kırılır
  float kab=b.g*smoothstep(.42,.70,n*.55+n2*.55)*.30;        // yükselen kabarcık yüzeyde köpük olur
  b.r+=DT*(kir+kab-b.r*(.13+.26*smoothstep(.62,.36,n2)+b.r*(.34+1.7*smoothstep(3.2,4.1,t)))-.012);b.g=mix(b.g,bo.g,.05)+DT*(kir*.25-b.g*.24-.004);
  oB=vec4(clamp(b.r,0.,1.4)*mix(.97,1.,kn.x*kn.y),clamp(b.g,0.,1.),0.,0.);
}`;
// Kaynaklar: tek tek küçük lekeler, toplanarak eklenir. iP yer+yarıçaplar, iQ açı, yükseklik, köpük, hava · tür: iR.x (0 dolu leke, 1 halka+çukur)
const KAY_VS = 'precision highp float;in vec4 iP,iQ;in vec2 iR;out vec2 c;out vec2 w;flat out vec4 q;flat out vec2 r;void main(){c=position.xy*2.4;vec2 e=c*iP.zw;float s=sin(iQ.x),k=cos(iQ.x);w=iP.xy+vec2(k*e.x-s*e.y,s*e.x+k*e.y);q=iQ;r=iR;gl_Position=vec4(w/' + (BOY / 2).toFixed(1) + ',0.,1.);}';
const KAY_FS = `precision highp float;in vec2 c;in vec2 w;flat in vec4 q;flat in vec2 r;layout(location=0) out vec4 oA;layout(location=1) out vec4 oB;
${GUR}void main(){float d=length(c),g=exp(-d*d*1.6),n=fb(vec3(w*.55,r.y*17.)),h=r.x<.5?g:exp(-pow((d-1.15)*2.6,2.))*.62-exp(-d*d*2.2);if(d>2.4)discard;
  oA=vec4(q.y*h,0.,0.,0.);oB=vec4(q.z*smoothstep(1.35,.35,d+(n-.46)*2.4),q.w*exp(-d*d*1.1)*(.4+1.2*n),0.,0.);}`;
// Okuma: .75 m'lik kareye süzülmüş köpük, hava, eğim
const OKU = `precision highp float;in vec2 v;out vec4 o;uniform sampler2D uA,uB;const float T=1./${SN}.;void main(){vec2 u0=((v-.5)*${(NX * TEX).toFixed(1)})/${BOY}.+.5;vec4 s=vec4(0.);float W=0.;
  for(int j=-3;j<=3;j++)for(int i=-3;i<=3;i++){vec2 u=u0+vec2(i,j)*T*.9;float w=exp(-float(i*i+j*j)/4.4);s+=w*vec4(texture(uB,u).rg,texture(uA,u+vec2(T,0.)).r-texture(uA,u-vec2(T,0.)).r,texture(uA,u+vec2(0.,T)).r-texture(uA,u-vec2(0.,T)).r);W+=w;}s/=W;s.zw/=${(2 * DX).toFixed(3)};o=s;}`;
const mat = (vs, fs, u, ek) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, blending: THREE.NoBlending, ...ek }), kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const gecis = m => { const s = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); return s; };
const rt = (n, f = THREE.LinearFilter, count = 1) => new THREE.WebGLRenderTarget(n, n, { type: THREE.FloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: f, magFilter: f, generateMipmaps: false, count });
const H = [rt(SN, undefined, 2), rt(SN, undefined, 2)], PX = rt(SN), PZ = rt(SN), OK = rt(NX, THREE.NearestFilter);
const bM = mat(TAM, BULAN, { uA: { value: null }, uY: { value: new THREE.Vector2() } }), aM = mat(TAM, ADIM, { uA: { value: null }, uB: { value: null }, uP: { value: PZ.texture }, t: { value: 0 }, uPat: { value: 0 }, uCek: { value: 0 }, uAcil: { value: 0 }, uToh: { value: 0 } }), oM = mat(TAM, OKU, { uA: { value: null }, uB: { value: null } });
const KAYM = 900, kG = new THREE.InstancedBufferGeometry(), kare = new THREE.PlaneGeometry(2, 2); kG.index = kare.index; kG.setAttribute('position', kare.attributes.position); const kA = [['iP', 4], ['iQ', 4], ['iR', 2]].map(([ad, n]) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(KAYM * n), n); a.setUsage(THREE.DynamicDrawUsage); kG.setAttribute(ad, a); return a; });
const kM = mat(KAY_VS, KAY_FS, {}, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor }), sB = gecis(bM), sA = gecis(aM), sO = gecis(oM), sK = new THREE.Scene(), kQ = new THREE.Mesh(kG, kM); kQ.frustumCulled = false; sK.add(kQ);

// ---- Olay senaryosu: damlalar + suya vuruşlar ----
function senaryo(tohum) {
  let s = tohum; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, ar = (a, b) => a + (b - a) * r(), damla = [], kay = [];
  const at = (t, x, z, vx, vy, vz, om, b, tur, uz = .05, y = .1) => { damla.push([x, y, z, t, vx, vy, vz, om, b, tur, r(), uz]); };
  // kay: [an, süre, x, z, rx, rz, açı, yükseklik, köpük, hava, biçim]
  const vur = (t, sure, x, z, rx, rz, h, kop, hava, bicim = 0, aci = 0) => kay.push([t, sure, x, z, rx, rz, aci, h, kop, hava, bicim, r()]);
  const kenar = (f, o) => [GOV.cx + (GOV.a + o) * Math.cos(f), (GOV.b + o) * Math.sin(f)], ucus = vy => 2 * vy / G * .96;
  // Bir su sütunu: aynı ağızdan farklı hızla çıkan yırtık perdeler; tepesi seyrek, dibi dolu
  const sutun = (t, x, z, yon, w, vmax, egim, sis = 1) => {
    const n = Math.round(9 + 11 * w); for (let i = 0; i < n; i++) { const u = (i + r()) / n, a = yon + ar(-.55, .55), e = egim * ar(.55, 1.35), v = vmax * (.30 + .72 * u); at(t + ar(0, .10) + (1 - u) * .10, x + ar(-1, 1) * w, z + ar(-1, 1) * w, Math.cos(a) * v * Math.sin(e), v * Math.cos(e), Math.sin(a) * v * Math.sin(e), kis(ucus(v * Math.cos(e)) * .98, .7, 2.3), ar(2.3, 4.0) * (.72 + .5 * w) * (1.2 - u * .35), 2, ar(.085, .13)); }
    for (let i = 0; i < 24 * w; i++) { const a = yon + ar(-.9, .9), e = egim * ar(.5, 2.1), v = vmax * ar(.45, 1.16), vy = v * Math.cos(e); at(t + ar(0, .16), x + ar(-1, 1), z + ar(-1, 1), Math.cos(a) * v * Math.sin(e), vy, Math.sin(a) * v * Math.sin(e), ucus(vy), ar(.20, .52), 1, ar(.04, .08)); }
    for (let i = 0; i < 3 * sis; i++) { const a = yon + ar(-1, 1); at(t + ar(.02, .22), x + ar(-1.2, 1.2), z + ar(-1.2, 1.2), Math.cos(a) * ar(1, 4), ar(5, 11) * (.6 + .4 * w), Math.sin(a) * ar(1, 4), ar(1.2, 2.2), ar(2.1, 3.4) * (.8 + .3 * w), 0, 0, .6); }
    // tepede dağılan serpinti: sütun sönerken havada asılı kalır
    for (let i = 0; i < 3.4 * sis * w + 1; i++) { const y = vmax * vmax / (2 * G) * ar(.45, .8); at(t + vmax / G * ar(.7, 1.05), x + Math.cos(yon) * y * Math.tan(egim) * .8, z + Math.sin(yon) * y * Math.tan(egim) * .8, ar(-.6, .9), ar(-1, .4), ar(-.6, .6), ar(1.3, 2.2), ar(1.9, 3.3), 0, 0, y); }
    const iner = t + 2 * vmax * .72 / G, dx = x + Math.cos(yon) * vmax * .72 * Math.sin(egim) * 1.05, dz = z + Math.sin(yon) * vmax * .72 * Math.sin(egim) * 1.05; // sütunun kendi üstüne çöküşü
    vur(iner, .14, dx, dz, 2.3 * w + .8, 2.0 * w + .7, .95 * w, .95, .55 * w, 1); for (let i = 0; i < 4 * w; i++) { const a = ar(0, 6.283); at(iner + ar(0, .12), dx + ar(-1, 1), dz + ar(-1, 1), Math.cos(a) * ar(2, 4.5), ar(3, 6), Math.sin(a) * ar(2, 4.5), ar(.6, 1), ar(1.5, 2.4), 2, .10); }
    for (let i = 0; i < 1.6 * sis; i++) at(iner + ar(0, .2), dx + ar(-1, 1), dz + ar(-1, 1), ar(-1.6, 1.6), ar(1.2, 3), ar(-1.6, 1.6), ar(1.1, 1.8), ar(1.9, 2.9), 0, 0, .4);
  };
  // 0) Patlama: gövdenin çevresinde su kabarır, basıncın kaçtığı yanda sütunlar daha iri
  const ana = ar(0, 6.283), SAY = 13; vur(0, .10, GOV.cx, 0, GOV.a + 1.5, GOV.b + 2.5, 3.4, .55, .9, 1); vur(.02, .12, GOV.cx, 0, GOV.a - 2, GOV.b + 1, -.5, 0, .5);
  for (let i = 0; i < SAY; i++) { const f = (i + ar(-.32, .32)) / SAY * 6.283, w = kis(.42 + .62 * (.5 + .5 * Math.cos(f - ana)) + ar(-.16, .22), .32, 1.2), [x, z] = kenar(f, ar(1.6, 4.2)), yon = Math.atan2(z * 1.7, x - GOV.cx), t = ar(.02, .13); vur(t, .10, x, z, 2.0 + w, 1.8 + w, 2.3 * w, 1.05, .6 * w, 1, yon); sutun(t, x, z, yon, w, 10 + 11.5 * w + ar(-1.5, 1.5), ar(.16, .36)); }
  for (let i = 0; i < 62; i++) { const f = ar(0, 6.283), yol = ar(3, 16), [x, z] = kenar(f, yol), yon = Math.atan2(z * 1.6, x - GOV.cx); vur(.05 + yol / 34 + ar(0, .06), .06, x, z, ar(1, 2.7), ar(.45, .95), .10, ar(.35, .85), .12, 0, yon); } // dışa savrulan köpük dilleri
  // 1) Güvertedeki ara patlamalar suyu iki yandan döver (oyundaki an ve yerleri)
  for (const [t, x] of [[.32, 4], [.74, -5], [1.18, 1]]) for (const yan of [-1, 1]) { const w = ar(.38, .68), z = yan * (GOV.b + ar(1, 2.6)), k = x + ar(-2.4, 2.4); vur(t + .03, .08, k, z, 1.7, 1.4, .7 * w, .8, .4, 1); sutun(t + ar(.02, .08), k, z, Math.PI / 2 * yan + ar(-.5, .5), w, ar(7, 10.5), ar(.25, .5), .7); }
  // 2) Batış: su hattı kaynar, gövde altındaki suyu çeker
  vur(.9, 1.9, GOV.cx, 0, GOV.a * .8, GOV.b + .8, -.9, 0, .5); for (let t = .55; t < KAPAN; t += .016) { const [x, z] = kenar(ar(0, 6.283), ar(-.5, 1.2) - 2.2 * yum(1.4, KAPAN, t)); vur(t, .05, x, z, ar(.6, 1.35), ar(.5, 1), ar(-.05, .07), ar(.22, .5), .10); if (r() < .30) at(t, x, z, ar(-1.4, 1.4), ar(2, 5), ar(-1.4, 1.4), ar(.5, .9), ar(.16, .34), 1); if (r() < .13) at(t, x, z, ar(-.8, .8), ar(1.4, 3), ar(-.8, .8), ar(1, 1.6), ar(1.2, 2.1), 0, 0, .3); }
  // 3) Su geminin üstüne kapanır, içerde kalan hava dışarı patlar
  vur(KAPAN - .12, .16, GOV.cx, 0, GOV.a * .85, GOV.b + 1, -1.7, 0, .5); for (let i = 0; i < 15; i++) { const x = GOV.cx + ar(-.92, .92) * GOV.a, z = ar(-.8, .8) * GOV.b, t = KAPAN + Math.abs(x - GOV.cx) / GOV.a * .28 + ar(-.05, .08), w = ar(.45, .95) * (1.15 - .5 * Math.abs(x - GOV.cx) / GOV.a); vur(t, .12, x, z, 2.3 + w, 2.0 + w, 1.9 * w, .95, .9, 1); sutun(t, x, z, ar(0, 6.283), w, 5.5 + 6 * w, ar(.12, .36), .8); }
  for (let i = 0; i < 7; i++) at(KAPAN + ar(-.08, .35), GOV.cx + ar(-.9, .9) * GOV.a, ar(-1, 1) * GOV.b, ar(-1.2, 1.2), ar(2, 5), ar(-1.2, 1.2), ar(1.1, 1.8), ar(2.6, 3.8), 0, 0, .8);
  // 4) Dipten gelen hava: giderek seyrekleşen kaynama
  for (let t = KAPAN + .7; t < 4.5; t += ar(.10, .20)) { const k = 1 - (t - 3.6) / 1.4, x = GOV.cx + ar(-.85, .85) * GOV.a * .85, z = ar(-1, 1) * (GOV.b + 1), b = ar(.8, 1.9) * (.55 + .45 * k); vur(t, .22, x, z, b, b * ar(.8, 1), .45 * k + .08, .30 * k + .10, .55 * k + .15); vur(t + .24, .16, x, z, b * 1.3, b * 1.3, .22 * k, .25 * k, .1, 1); if (b > 1.05) { for (let i = 0; i < 6 * k; i++) { const vy = ar(2, 4.6); at(t + ar(.05, .25), x + ar(-.5, .5), z + ar(-.5, .5), ar(-1.6, 1.6), vy, ar(-1.6, 1.6), ucus(vy), ar(.15, .30), 1); } if (r() < .6 * k + .1) at(t + .1, x, z, ar(-.4, .6), ar(1.2, 2.4), ar(-.4, .4), ar(1.1, 1.7), ar(1.3, 2.2), 0, 0, .3); } }
  // Düşen her damla suya değdiği yerde kendi izini bırakır
  for (const d of damla) { if (d[9] < .5) continue; const sur = d[9] < 1.5 ? .10 : .22; for (let T = .2; T < d[7] + .4; T += 1 / 60) { const k = (1 - Math.exp(-sur * T)) / sur; if (d[1] + d[5] * k - G * .5 * T * T < 0) { const b = d[8] * (d[9] < 1.5 ? 1.9 : .62); vur(d[3] + T, .05, d[0] + d[4] * k, d[2] + d[6] * k, b * ar(.8, 1.3), b * ar(.7, 1.1), d[9] < 1.5 ? .05 : .16, d[9] < 1.5 ? .30 : .42, d[9] < 1.5 ? .02 : .10, 1); break; } } }
  for (const d of damla) d[7] = Math.min(d[7], (d[9] < .5 ? 4.35 : 4.9) - d[3]); // buğu köpükten önce biter: en son ince köpük kalır
  return { damla: damla.filter(d => d[7] > (d[9] < .5 ? .5 : .05)).sort((a, b) => a[3] - b[3]), kay: kay.sort((a, b) => a[0] - b[0]) };
}

function kosu(tohum) {
  const se = senaryo(tohum), dil = []; let on = 0, ba = 0; for (const h of H) { R.setRenderTarget(h); R.setClearColor(0, 0); R.clear(); } aM.uniforms.uToh.value = tohum % 97; let canli = [];
  for (let i = 0; dil.length < dilimT.length; i++) {
    const t = i * DT; while (dil.length < dilimT.length && t >= dilimT[dil.length] - 1e-6) { const f = new Float32Array(NX * NX * 4); oM.uniforms.uA.value = H[on].textures[0]; oM.uniforms.uB.value = H[on].textures[1]; R.setRenderTarget(OK); R.render(sO, kam); R.readRenderTargetPixels(OK, 0, 0, NX, NX, f); dil.push(f); }
    bM.uniforms.uA.value = H[on].textures[0]; bM.uniforms.uY.value.set(1 / SN, 0); R.setRenderTarget(PX); R.render(sB, kam); bM.uniforms.uA.value = PX.texture; bM.uniforms.uY.value.set(0, 1 / SN); R.setRenderTarget(PZ); R.render(sB, kam);
    const U = aM.uniforms; U.t.value = t; U.uPat.value = 15 * Math.exp(-t / .40) * yum(0, .05, t); U.uCek.value = 2.6 * yum(1, 2.6, t) * (1 - yum(KAPAN, KAPAN + .3, t)); U.uAcil.value = 8 * yum(KAPAN, KAPAN + .15, t) * Math.exp(-Math.max(0, t - KAPAN - .15) / .85); U.uA.value = H[on].textures[0]; U.uB.value = H[on].textures[1]; on ^= 1; R.setRenderTarget(H[on]); R.render(sA, kam);
    while (ba < se.kay.length && se.kay[ba][0] <= t) canli.push(se.kay[ba++]); canli = canli.filter(k => t < k[0] + Math.max(k[1], DT)); let n = 0;
    for (const k of canli) { if (n >= KAYM) break; const w = Math.min(1, DT / k[1]); kA[0].array.set([k[2], k[3], k[4], k[5]], n * 4); kA[1].array.set([k[6], k[7] * w, k[8] * w, k[9] * w], n * 4); kA[2].array.set([k[10], k[11]], n * 2); n++; }
    if (n) { for (const a of kA) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; } kG.instanceCount = n; const e = R.autoClear; R.autoClear = false; R.render(sK, kam); R.autoClear = e; }
  }
  R.setRenderTarget(null); return { dil, damla: se.damla };
}

// ---- Kayıt ve paket ----
const egK = g => 128 + Math.round(127 * Math.sign(g) * Math.sqrt(Math.min(1, Math.abs(g) / 3))), birim = x => Math.round(255 * kis(x, 0, 1));
const CESIT = [20270131, 48211907], K = CESIT.length, D = dilimT.length, hac = new Uint8Array(NX * NX * K * D * 4), kar = new Uint8Array(KAR * KAR * K * D), parca = {}, klip = [];
for (let k = 0; k < K; k++) {
  const { dil, damla } = kosu(CESIT[k]); let enK = 0, enE = 0;
  dil.forEach((f, d) => { const T0 = dilimT[d], son = yum(SURE - .02, 4.5, T0), tavan = T0 < 3.4 ? 9 : 9 * (1 - yum(3.4, 3.6, T0)) + 1.15 * (1 - yum(3.5, 4.5, T0)) + .08 + .50 * (1 - yum(4.35, 5.1, T0)), hava = 1 - .72 * yum(3.5, 4.4, T0), durul = 1 - .68 * yum(3.7, 4.5, T0), ince = x => tavan > 8 ? x : tavan * (1 - Math.exp(-x / tavan)); // kapanan köpük birden kaybolmaz: dolu yüz → dantel → iplik
    for (let z = 0; z < NX; z++) for (let x = 0; x < NX; x++) {
    const i = (z * NX + x) * 4, o = ((d * NX * K + k * NX + z) * NX + x) * 4, u = Math.hypot(x - NX / 2 + .5, z - NX / 2 + .5) * TEX, ke = yum(NX / 2 * TEX - .8, NX / 2 * TEX - 9, u) * son, kop = f[i] < .015 ? 0 : ince(f[i]) * ke, ha = f[i + 1] < .015 ? 0 : f[i + 1] * ke * hava, eg = Math.hypot(f[i + 2], f[i + 3]) * ke * durul, sil = yum(.040, .095, eg), gx = f[i + 2] * ke * durul * sil, gz = f[i + 3] * ke * durul * sil, kucuk = eg < .052; if (!Number.isFinite(f[i] + f[i + 2])) throw Error('benzetim taştı, dilim ' + d); enK = Math.max(enK, kop); enE = Math.max(enE, Math.hypot(gx, gz));
    hac[o] = birim(kop / 1.4); hac[o + 1] = birim(ha); hac[o + 2] = kucuk ? 128 : egK(gx); hac[o + 3] = kucuk ? 128 : egK(gz);
    if (hac[o] > 2 || hac[o + 1] > 4 || !kucuk) for (const dx of [-1, 1]) for (const dz of [-1, 1]) kar[d * KAR * KAR * K + k * KAR * KAR + Math.floor(kis(z + dz, 0, NX - 1) / (NX / KAR)) * KAR + Math.floor(kis(x + dx, 0, NX - 1) / (NX / KAR))] = 255;
  } });
  const son = Math.max(...damla.map(d => d[3] + d[7])); parca['d_' + k] = new Float32Array(damla.flat()); klip.push({ damlaSon: +son.toFixed(2) }); let hav = 0; for (let t = 0; t < 5; t += .05) hav = Math.max(hav, damla.filter(d => d[3] <= t && d[3] + d[7] > t).length);
  await yaz(`çeşit ${k + 1}: ${D} dilim, damla ${damla.length} (aynı anda en çok ${hav}, son ${son.toFixed(1)} sn), en yoğun köpük ${enK.toFixed(2)}, en dik eğim ${enE.toFixed(2)}`);
}
const kop = kopukDokusu().image.data, kop2 = new Uint8Array(131072); for (let i = 0; i < 65536; i++) { kop2[i * 2] = kop[i * 4]; kop2[i * 2 + 1] = kop[i * 4 + 1]; }
Object.assign(parca, { hacim: hac, karo: kar, kopuk: kop2 }); const bas = { hacim: { nx: NX, d: D, k: K, tex: TEX, karo: KAR, hizli: HIZLI, n1: N1, yavas: YAVAS }, klip, sure: SURE, parca: {} }, L = []; let of = 0;
for (const ad in parca) { const b = new Uint8Array(parca[ad].buffer); bas.parca[ad] = [of, b.length]; L.push(b); of += b.length; }
await yaz(`hacim ${(hac.length / 1e6).toFixed(1)} MB, dolu karo %${(100 * kar.reduce((a, b) => a + (b ? 1 : 0), 0) / kar.length).toFixed(0)}`);
for (const [ad, g] of [['pisik.json', JSON.stringify(bas)], ['pisik.bin', new Blob(L)]]) await fetch(ALICI + ad, { method: 'POST', body: g });
await yaz('BİTTİ');
