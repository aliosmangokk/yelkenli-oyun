// Filo Adası kuleleri: her seviye ve yıkık hâl ayrı boyalı görsel, ada resmiyle aynı kamera düzleminde durur.
// Seviye atlarken yeni kule tabandan yukarı örülür, yıkılırken eskisi çöker; ikisi de tek toz havuzunu kullanır.
import * as THREE from 'three';
import { KAMERA_YON, KAMERA_DONUS, KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';
import { kuleYanginKur } from './kuleYangin.js';
import { aktifHaritaAl } from '../../../shared/sim.js';
import { FILO_ADALAR } from '../../../shared/filoAdaYer.js';

const YOL = '/atolye_haritalar/map3/kule/';
// Görselin yer merkezine göre kutusu [soldan, üstten, en, boy] · birim: yer genişliği (w)
const GOVDE = {
  saglam1: [-.4605, -.5985, .9210, .8319], saglam2: [-.4613, -.7700, .9225, 1.0038],
  saglam3: [-.4798, -.9629, .9572, 1.1969], saglam4: [-.4971, -1.1333, .9927, 1.3673],
  yikik1: [-.4605, -.5718, .9210, .8051], yikik2: [-.4609, -.7252, .9217, .9588],
  yikik3: [-.4609, -.6637, .9217, .8973], yikik4: [-.4617, -.6507, .9233, .8847]
};
const GOLGE = [-.9001, -1.3507, 2.6986, 2.2493];
const UST = 1.1 / (KAMERA_YUKARI.x ** 2 + KAMERA_YUKARI.z ** 2);
const YUKSELME_SN = 3.4, YIKILMA_SN = 2.6, TOZ_MAX = 96;

const VS = 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
// k: örülme çizgisi (0 taban, 1 tepe) · a: saydamlık · z: boy oranı · f: isabet parlaması. Renk ayarı ada resmiyle aynı (dunya.js)
const FS = `varying vec2 u;uniform sampler2D t;uniform float k,a,z,f,uDoygun;uniform vec3 uTas;
float h(vec2 p){return fract(sin(dot(floor(p),vec2(12.98,78.23)))*43758.5);}
void main(){
  vec4 c=texture2D(t,u);
  float s=u.y+(h(u*vec2(26.,z*18.+18.))-.5)*.05;
  c.a*=smoothstep(k+.012,k-.012,s)*a;
  if(c.a<.004)discard;
  c.rgb*=uTas;
  float l=dot(c.rgb,vec3(.299,.587,.114));
  c.rgb=mix(vec3(l),c.rgb,uDoygun);
  c.rgb=mix(c.rgb,vec3(.055,.431,.518)*(.62+l*.55),(1.-smoothstep(.16,.68,l))*.11);
  c.rgb=mix(c.rgb,c.rgb*vec3(1.02,.98,.912),smoothstep(.48,.92,l)*.07);
  c.rgb+=vec3(.16,.11,.05)*smoothstep(.07,.0,abs(s-k))*step(s,k)+vec3(1.,.93,.8)*f;
  gl_FragColor=vec4(clamp(c.rgb,0.,1.),c.a);
}`;
const TOZ_VS = `attribute vec3 v;varying vec2 u;varying vec3 w;
void main(){u=uv;w=v;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`;
const TOZ_FS = `varying vec2 u;varying vec3 w;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float b(vec2 p){return n(p)*.52+n(p*2.1+3.)*.27+n(p*4.3+7.)*.14+n(p*8.7+1.)*.07;}
void main(){
  vec2 p=u*2.-1.;float r=length(p),d=b(u*3.2+w.z+vec2(0.,-w.y*.8));
  float m=smoothstep(1.,.15,r+(d-.5)*1.1)*smoothstep(.18+w.y*.34,.75,d+.28*(1.-r));
  vec3 c=mix(vec3(.50,.44,.36),vec3(.90,.84,.73),clamp(d*.9+.35*(-p.x*.5+p.y*.7)+.12,0.,1.));
  gl_FragColor=vec4(c,clamp(m*w.x,0.,1.));
}`;
const gecis = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

export function kuleGorselKur(S, R) {
  const duzlem = new THREE.PlaneGeometry(1, 1);
  const bosDoku = new THREE.DataTexture(new Uint8Array(4), 1, 1); bosDoku.needsUpdate = true;
  const dokular = new Map();
  const kuleler = new Set();
  const yanginKur = kuleYanginKur();
  let nesil = 0, doygunluk = 1.12;
  const tas = new THREE.Vector3(1, 1, 1); // adanın taş tonu

  function dokuAl(ad) {
    let t = dokular.get(ad);
    if (t) return t;
    t = new THREE.Texture();
    t.flipY = false; t.anisotropy = 4;
    dokular.set(ad, t);
    const benim = nesil;
    fetch(`${YOL}${ad}.webp`).then(r => r.blob())
      .then(b => createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none' }))
      .then(im => {
        if (benim !== nesil) { im.close(); return; }
        t.image = im;
        t.onUpdate = () => { im.close(); t.onUpdate = null; };
        t.needsUpdate = true;
        R.initTexture(t);
        t.userData.hazir = true;
      }).catch(e => console.warn('Kule görseli yüklenemedi:', ad, e));
    return t;
  }

  // Yer merkezinden ekranda sağ/yukarı metre → dünya konumu (kamera ekseni sola bakar: sağ = −KAMERA_SAG)
  const yerlestir = (m, x, y, on, en, boy) => {
    m.position.set(0, 0, 0).addScaledVector(KAMERA_SAG, -x).addScaledVector(KAMERA_YUKARI, y).addScaledVector(KAMERA_YON, on);
    m.scale.set(-en, boy, 1);
    m.updateMatrix();
  };
  function levha(grup, sira) {
    const mat = new THREE.ShaderMaterial({
      vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
      uniforms: { t: { value: bosDoku }, k: { value: 2 }, a: { value: 0 }, z: { value: 1 }, f: { value: 0 }, uDoygun: { value: doygunluk }, uTas: { value: tas } }
    });
    const m = new THREE.Mesh(duzlem, mat);
    m.quaternion.copy(KAMERA_DONUS); m.renderOrder = sira; m.matrixAutoUpdate = false; m.visible = false;
    grup.add(m);
    return m;
  }

  // ---- Toz: iki geçişe yeten tek çizim çağrısı ----
  const tozVeri = new THREE.InstancedBufferAttribute(new Float32Array(TOZ_MAX * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const tozGeo = new THREE.PlaneGeometry(1, 1); tozGeo.setAttribute('v', tozVeri);
  const toz = new THREE.InstancedMesh(tozGeo, new THREE.ShaderMaterial({
    vertexShader: TOZ_VS, fragmentShader: TOZ_FS, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false
  }), TOZ_MAX);
  toz.frustumCulled = false; toz.renderOrder = 4; toz.count = 0; toz.visible = false;
  S.add(toz);
  const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _o = new THREE.Vector3();
  const tohum = Array.from({ length: 48 }, (_, j) => ({ a: Math.random() * 6.28, t: Math.random(), s: .7 + Math.random() * .7, h: Math.random(), n: Math.random() * 50, ust: j % 3 }));
  let tozSay = 0;
  function tozYaz(k, p) {
    const g = k.gecis, w = k.w, yik = g.yik, adet = yik ? 48 : 40;
    for (let j = 0; j < adet && tozSay < TOZ_MAX; j++) {
      const z = tohum[j];
      const bas = yik ? .06 + z.t * .34 : z.ust ? .08 + z.t * .6 : .7 + z.t * .05;
      const l = (p - bas) / (yik ? .55 : .26);
      if (l <= 0 || l >= 1) continue;
      const yuk = !z.ust ? 0 : yik ? z.h * .62 * (1 - l * .45) * g.eskiBoy : Math.min(.8, gecis(.1, .72, bas)) * k.boy * .92;
      const r = w * (!z.ust ? .4 + l * .32 : yik ? .12 + l * .42 : .3 + l * .1);
      const sz = w * (yik ? 1 : .62) * z.s * (.55 + l * .8);
      _p.copy(k.grup.position).addScaledVector(KAMERA_SAG, -(Math.cos(z.a) * r + l * w * .1))
        .addScaledVector(KAMERA_YUKARI, k.taban + w * .25 + Math.sin(z.a) * r * .5 + yuk + l * w * .06).addScaledVector(KAMERA_YON, 2);
      _m.compose(_p, KAMERA_DONUS, _o.set(-sz, sz * .82, 1));
      toz.setMatrixAt(tozSay, _m);
      tozVeri.setXYZ(tozSay, Math.pow(Math.sin(Math.PI * l), .7) * (yik ? 1.25 : .95) * (1 - l * .3), l, z.n);
      tozSay++;
    }
  }

  function ekle(w, x, z) {
    const grup = new THREE.Group();
    grup.position.set(x, 0, z); grup.matrixAutoUpdate = false; grup.updateMatrix();
    const katman = [0, 1].map(() => ({ golge: levha(grup, -.9), govde: levha(grup, -.5), kutu: null }));
    let on = 0, ad = '', parla = 0, sol = 1;
    const yangin = yanginKur(grup, x, z, w);
    const k = {
      grup, w, gecis: null, taban: 0, boy: 0, tepe: 0, isabetY: 8,
      // Resmin tepesine denk gelen deniz noktası: kule uzun olduğundan ekranda mı diye buraya da bakılır
      ustX: x + KAMERA_YUKARI.x * UST * w, ustZ: z + KAMERA_YUKARI.z * UST * w,
      get ad() { return ad; },
      // Görünecek hâli bildirir; canlandir ise yükselme ya da çökme oynar
      hal(yeniAd, canlandir) {
        if (yeniAd === ad) return;
        const govdeDoku = dokuAl(yeniAd), golgeDoku = dokuAl(`g_${yeniAd}`);
        if (!govdeDoku.userData.hazir || !golgeDoku.userData.hazir) return; // görsel inince bir sonraki karede geçer
        const eskiBoy = k.boy, eskiVar = !!ad;
        on ^= 1; ad = yeniAd;
        if (yeniAd[0] === 'y') { const n = yeniAd.slice(-1); yangin.yak(n, GOVDE[yeniAd], govdeDoku, dokuAl(`yangin${n}`), eskiVar, doygunluk, tas); } else yangin.sondur(eskiVar);
        const K = katman[on], [bx, by, en, boy] = K.kutu = GOVDE[yeniAd];
        yerlestir(K.govde, (bx + en / 2) * w, -(by + boy / 2) * w, 0, en * w, boy * w);
        yerlestir(K.golge, (GOLGE[0] + GOLGE[2] / 2) * w, -(GOLGE[1] + GOLGE[3] / 2) * w, -1, GOLGE[2] * w, GOLGE[3] * w);
        K.govde.material.uniforms.t.value = govdeDoku; K.govde.material.uniforms.z.value = boy;
        K.golge.material.uniforms.t.value = golgeDoku;
        k.taban = -(by + boy) * w; k.boy = boy * w; k.tepe = -by * w;
        k.isabetY = (k.taban + k.boy * .55) / KAMERA_YUKARI.y;
        k.gecis = { t: 0, sure: !canlandir || !eskiVar ? 0 : yeniAd[0] === 'y' ? YIKILMA_SN : YUKSELME_SN, yik: yeniAd[0] === 'y', eskiBoy };
        uygula(k.gecis.sure ? 0 : 1);
        if (!k.gecis.sure) k.gecis = null;
      },
      vuruldu(sure = .12) { parla = Math.max(parla, sure); },
      // Ekranda sağ/yukarı metre cinsinden nokta kulenin resmine düşüyor mu
      icinde(px, pz) {
        const K = katman[on].kutu;
        if (!K) return false;
        const dx = px - x, dz = pz - z;
        const sag = -(dx * KAMERA_SAG.x + dz * KAMERA_SAG.z) / w, yuk = (dx * KAMERA_YUKARI.x + dz * KAMERA_YUKARI.z) / w;
        return sag > K[0] + .08 && sag < K[0] + K[2] - .08 && yuk > -(K[1] + K[3]) && yuk < -K[1];
      },
      // Tepedeki namlunun dünya konumu; yan: hedefin ekrandaki yönü (−1…1)
      namlu(out, dx, dz) {
        const yan = -(dx * KAMERA_SAG.x + dz * KAMERA_SAG.z);
        return out.copy(grup.position).addScaledVector(KAMERA_SAG, -yan * w * .29).addScaledVector(KAMERA_YUKARI, k.tepe - w * .34).addScaledVector(KAMERA_YON, 4);
      },
      guncelle(dt, saydam) {
        if (parla > 0) parla = Math.max(0, parla - dt);
        sol = saydam;
        if (k.gecis) {
          const g = k.gecis;
          g.t += dt;
          const p = Math.min(1, g.t / g.sure);
          uygula(p);
          if (p >= 1) k.gecis = null; else tozYaz(k, p);
        } else katman[on].govde.material.uniforms.a.value = katman[on].golge.material.uniforms.a.value = sol;
        katman[on].govde.material.uniforms.f.value = parla > 0 ? .2 * Math.min(1, parla / .1) : 0;
        yangin.guncelle();
      },
      // Kule görüşten çıkınca dumanının tepesi hâlâ ekranda olabilir
      get duman() { return yangin.duman; },
      sil() {
        S.remove(grup); kuleler.delete(k); yangin.sil();
        for (const K of katman) { K.golge.material.dispose(); K.govde.material.dispose(); }
      }
    };
    function uygula(p) {
      const Y = katman[on], E = katman[on ^ 1], yik = k.gecis?.yik && k.gecis.sure > 0;
      const yg = Y.govde.material.uniforms, yo = Y.golge.material.uniforms, eg = E.govde.material.uniforms, eo = E.golge.material.uniforms;
      if (yik) {
        eg.k.value = 1.02 - gecis(.1, .46, p) * .72;
        eg.a.value = sol * (1 - gecis(.38, .5, p)); eo.a.value = sol * (1 - gecis(.2, .5, p));
        yg.k.value = 2; yg.a.value = yo.a.value = sol * gecis(.26, .42, p);
      } else {
        yg.k.value = p >= 1 ? 2 : gecis(.1, .72, p) * 1.06 - .02;
        yg.a.value = sol; yo.a.value = sol * gecis(.2, .7, p);
        eg.a.value = sol * (1 - gecis(.34, .58, p)); eo.a.value = sol * (1 - gecis(.3, .7, p));
      }
      Y.govde.visible = Y.golge.visible = true;
      E.govde.visible = E.golge.visible = p < 1 && !!E.kutu;
      if (p >= 1) eg.k.value = 2;
    }
    grup.userData.parlaOzel = k.vuruldu;
    S.add(grup); kuleler.add(k);
    return k;
  }

  return {
    ekle,
    // Bütün hâller haritaya girince iner; savaşın ortasında görsel beklenmez
    hazirla(d = 1.12) { doygunluk = d; tas.fromArray(FILO_ADALAR[aktifHaritaAl()]?.tas || [1, 1, 1]); for (const ad in GOVDE) { dokuAl(ad); dokuAl(`g_${ad}`); if (ad[0] === 'y') dokuAl(`yangin${ad.slice(-1)}`); } },
    bosalt() { if (kuleler.size || !dokular.size) return; nesil++; for (const t of dokular.values()) t.dispose(); dokular.clear(); },
    kareBasi() { tozSay = 0; },
    kareSonu() {
      if (!tozSay && !toz.visible) return;
      toz.count = tozSay; toz.visible = tozSay > 0;
      if (tozSay) { toz.instanceMatrix.needsUpdate = true; tozVeri.needsUpdate = true; }
    }
  };
}
