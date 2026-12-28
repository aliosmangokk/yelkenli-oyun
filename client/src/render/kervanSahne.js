// Kervan "Koruma" adımının üstündeki korsan sahnesi: fırtınalı gök + deniz (tek karelik shader) ve
// oyunun 3D gemilerinden çekilen, su çizgisinden kesilmiş yansımalı gemi resimleri.
import * as THREE from 'three';

// Korsan gemileri aynı gövdeden, kara boya ve kan kırmızısı yelkenle çekilir
export const KORSAN_BOYA = { govde: '#1c1210', guverte: '#221612', serit: '#7a1712', susleme: '#8c2418', direk: '#160e0a' };
export const KORSAN_YELKEN = { temelRenk: '#4a100c', amblem: '#140605', amblem2: '#140605', desen: 'sade', float: 0.04, tohum: 101 };

const cekiciler = new Map();   // gemi id → (korsan) => sprite (katalog çekilirken kaydolur)
const spritelar = new Map();
let cizici = null, deniz = null;

export function sahneCekiciKaydet(R, id, cek) {
  cizici = R;
  cekiciler.set(id, cek);
  spritelar.delete(`${id}|true`); spritelar.delete(`${id}|false`);
}
export function kervanSprite(id, korsan) {
  const anahtar = `${id}|${!!korsan}`;
  if (!spritelar.has(anahtar) && cekiciler.has(id)) spritelar.set(anahtar, cekiciler.get(id)(!!korsan));
  return spritelar.get(anahtar) || null;
}

// gemi: şeffaf zeminli gemi tuvali · suY: su çizgisinin o tuvaldeki pikseli
export function gemiSprite(gemi, suY, korsan) {
  const gw = gemi.width, gh = gemi.height;
  const d = gemi.getContext('2d').getImageData(0, 0, gw, gh).data;
  let x0 = gw, x1 = 0, y0 = gh, y1 = 0;
  for (let y = 0; y < gh; y += 2) for (let x = 0; x < gw; x += 2) {
    if (d[(y * gw + x) * 4 + 3] < 40) continue;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (x1 <= x0 || y1 <= y0) return null;
  const kesY = Math.max(y0 + 10, Math.min(y1, suY));
  const sw = x1 - x0, sh = kesY - y0;
  const EN = 520, w = EN - 40, h = Math.round(sh * w / sw), x = 20;

  const ust = document.createElement('canvas');
  ust.width = w; ust.height = h;
  const u = ust.getContext('2d');
  u.imageSmoothingQuality = 'high';
  u.filter = 'brightness(1.34) contrast(1.12) saturate(1.16)';
  u.drawImage(gemi, x0, y0, sw, sh, 0, 0, w, h);
  if (korsan) {
    u.filter = 'none';
    u.globalCompositeOperation = 'source-atop';
    u.fillStyle = 'rgba(150,26,14,.30)';
    u.fillRect(0, 0, w, h);
  }

  const cv = document.createElement('canvas');
  cv.width = EN; cv.height = Math.round(h * 1.34) + 12;
  const c = cv.getContext('2d');
  // Dalgayla kırılan yansıma
  for (let i = 0; i < h * 0.32; i += 3) {
    c.globalAlpha = 0.42 * (1 - i / (h * 0.32));
    c.drawImage(ust, 0, Math.max(0, h - i * 1.6 - 4), w, 4, x + Math.sin(i * 0.2) * (2 + i * 0.1), h + i, w, 3);
  }
  c.globalAlpha = 1;
  c.drawImage(ust, x, 0);

  // Su çizgisinde köpük
  let tohum = 9;
  const rnd = () => (tohum = (tohum * 48271) % 2147483647) / 2147483647;
  const satir = u.getImageData(0, Math.max(0, h - 6), w, 1).data;
  let k0 = w, k1 = 0;
  for (let i = 0; i < w; i++) if (satir[i * 4 + 3] > 60) { k0 = Math.min(k0, i); k1 = Math.max(k1, i); }
  c.filter = 'blur(1px)';
  for (let i = 0; i < 170 && k1 > k0; i++) {
    const o = rnd(), kenar = Math.pow(Math.abs(o - 0.5) * 2, 2);
    c.fillStyle = `rgba(200,226,236,${(0.08 + rnd() * 0.24) * (0.4 + kenar)})`;
    c.beginPath();
    c.ellipse(x + k0 - 14 + o * (k1 - k0 + 28), h + (rnd() - 0.3) * 9, 2 + rnd() * 9, 0.8 + rnd() * 1.6, 0, 0, 7);
    c.fill();
  }
  return { url: cv.toDataURL('image/webp', 0.92), en: cv.width, boy: cv.height, su: h / cv.height };
}

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform float uUfuk, uAsp;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<6;i++){ s+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
float dalga(vec2 p){ float a=.55, s=0.; for(int i=0;i<4;i++){ float v=1.-abs(n(p)*2.-1.); s+=a*v*v; p=mat2(1.6,1.2,-1.2,1.6)*p+1.7; a*=.45; } return s; }
void main(){
  vec2 uv = vUv;
  vec2 p = vec2((uv.x-.5)*uAsp, uv.y-uUfuk);
  vec3 ay = vec3(.46,.62,.76), kan = vec3(.70,.10,.05);
  float hale = exp(-length((p - vec2(0.,.07))*vec2(.62,1.7))*2.6);
  float yan = smoothstep(.55, 1.9, abs(p.x));   // korsanların geldiği iki uç kızıl
  vec3 col;
  if (p.y > 0.) {
    float t = p.y/(1.-uUfuk);
    vec3 gok = mix(vec3(.085,.165,.205), vec3(.010,.022,.040), pow(t,.75)) + ay*hale*.75;
    vec2 q = vec2(p.x*1.3/(p.y+.42), 1.9/(p.y+.30)) + 3.1;
    float egri = fbm(q*.9);
    float b = fbm(q*1.3 + egri*2.1);
    float ust = fbm(q*1.3 + egri*2.1 + vec2(0.,.22));
    vec3 bulut = mix(vec3(.014,.024,.042), vec3(.115,.158,.198), smoothstep(.34,.78,b));
    bulut += ay * clamp((b-ust)*5.,0.,1.) * (.12 + hale*1.3);
    bulut += kan * clamp((b-.45)*1.6,0.,1.) * yan * .30;
    col = mix(gok, bulut, smoothstep(.40,.66,b) * smoothstep(0.,.12,p.y));
    col += ay * exp(-p.y*24.) * (.10 + hale*.5);
    col += kan * exp(-p.y*11.) * yan * .34;
  } else {
    float d = .11/(-p.y + .018);
    vec2 w = vec2(p.x*d*5.2, d*7.5) + 3.1;
    float e = .09;
    float h0 = dalga(w), hx = dalga(w+vec2(e,0.)), hz = dalga(w+vec2(0.,e));
    float egim = (h0 - hz)/e, yatay = (h0 - hx)/e;
    float yakin = smoothstep(0., .14, -p.y);
    col = mix(vec3(.006,.030,.042), vec3(.030,.118,.138), smoothstep(.25,.95,h0));
    col += vec3(.07,.13,.17) * clamp(egim*.55 + .25, 0., 1.) * yakin;
    float yol = exp(-pow(p.x/(.20 + (-p.y)*1.1), 2.));
    float kivilcim = pow(clamp(egim*.62 + abs(yatay)*.12, 0., 1.), 4.);
    col += ay * yol * (kivilcim*1.35 + exp(p.y*9.)*.20);
    col += kan * yan * clamp(egim*.5+.2, 0., 1.) * .20;
    col += vec3(.55,.68,.74) * smoothstep(.86,1.02,h0) * yakin * .20;
    col = mix(col, vec3(.085,.165,.205) + ay*hale*.5 + kan*yan*.2, exp(p.y*30.));
  }
  float v = length((uv - .5) * vec2(.95, .80));
  col *= 1. - smoothstep(.30,.66,v)*.55;
  col += (h(uv*913.7)-.5)*.012;
  gl_FragColor = vec4(col, 1.);
}`;

export function kervanDenizi() {
  if (deniz || !cizici) return deniz;
  const EN = 1600, BOY = 390, R = cizici;
  const rt = new THREE.WebGLRenderTarget(EN, BOY);
  const sahne = new THREE.Scene(), kamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const mal = new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: FRAG,
    uniforms: { uUfuk: { value: 0.60 }, uAsp: { value: EN / BOY } },
    depthTest: false, depthWrite: false
  });
  const duzlem = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mal);
  duzlem.frustumCulled = false;
  sahne.add(duzlem);
  const eski = R.getRenderTarget(), piksel = new Uint8Array(EN * BOY * 4);
  R.setRenderTarget(rt);
  R.render(sahne, kamera);
  R.readRenderTargetPixels(rt, 0, 0, EN, BOY, piksel);
  R.setRenderTarget(eski);
  rt.dispose(); mal.dispose(); duzlem.geometry.dispose();
  const cv = document.createElement('canvas');
  cv.width = EN; cv.height = BOY;
  const ctx = cv.getContext('2d'), img = ctx.createImageData(EN, BOY);
  for (let y = 0; y < BOY; y++) img.data.set(piksel.subarray((BOY - 1 - y) * EN * 4, (BOY - y) * EN * 4), y * EN * 4);
  ctx.putImageData(img, 0, 0);
  deniz = cv.toDataURL('image/webp', 0.9);
  return deniz;
}
