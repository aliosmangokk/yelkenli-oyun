// Haritaya bağlanmış canlıları gerçek oyunda dener, tek komut (ana klasörde):  node tools/deniz-canlisi/oyunda.mjs map2 [2560x1440]
// Üç saatlik gezi (kıyıya ve birbirine değiyor mu), kare yükü (canlısız / canlılı / 50 canlı), dört resim ve konsol hataları.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { spawn } from 'node:child_process'; import { createServer } from 'vite';
const [harita = 'map2', boy = '2560x1440'] = process.argv.slice(2), KOK = path.resolve(import.meta.dirname, '../..'), CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', CIKTI = path.join(KOK, 'node_modules/.canli/oyunda');
const bekle = ms => new Promise(r => setTimeout(r, ms)), kapi = 9400 + Math.floor(Math.random() * 400), prof = fs.mkdtempSync(path.join(os.tmpdir(), 'canli-oyunda-')); fs.mkdirSync(CIKTI, { recursive: true });
const v = await createServer({ configFile: path.join(KOK, 'vite.config.js'), server: { port: 5290, open: false, hmr: false }, logLevel: 'error' }); await v.listen();
const c = spawn(CHROME, ['--headless=new', '--no-first-run', '--mute-audio', '--use-angle=metal', '--disable-frame-rate-limit', '--disable-gpu-vsync', '--force-device-scale-factor=1', '--window-size=' + boy.replace('x', ','), '--user-data-dir=' + prof, '--remote-debugging-port=' + kapi, 'about:blank'], { stdio: 'ignore' });
let kod = 0, ws;
try {
  let h; for (let i = 0; i < 60 && !h; i++) { await bekle(200); h = await fetch(`http://127.0.0.1:${kapi}/json`).then(r => r.json()).then(j => j.find(t => t.type === 'page')).catch(() => null); }
  ws = new WebSocket(h.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; }); let no = 0; const bek = new Map(), hata = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { bek.get(m.id)?.(m); bek.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') hata.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 400)); else if (m.method === 'Runtime.consoleAPICalled' && m.params.args[0]?.value === 'deniz canlısı yüklenemedi') hata.push('deniz canlısı yüklenemedi'); };
  const g = (method, params = {}) => new Promise(r => { const id = ++no; bek.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  const js = async k => { const r = (await g('Runtime.evaluate', { expression: k, awaitPromise: true, returnByValue: true })).result; if (r?.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r?.result?.value; };
  await g('Runtime.enable'); await g('Page.enable'); await g('Emulation.setFocusEmulationEnabled', { enabled: true }); // odak dışında oyun kendini 30 kareye kısar
  // Sunucusuz: çevrimiçi sunucu, canlının yanına taşınan gemiyi limana geri çeker ve ölçüm liman manzarasını sayar
  await g('Page.addScriptToEvaluateOnNewDocument', { source: `const x=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u,...a){return x.call(this,m,/matchmake/.test(String(u))?'http://127.0.0.1:9/':u,...a)};const f=fetch;window.fetch=(u,...a)=>/matchmake/.test(String(u?.url||u))?Promise.reject(Error('sunucusuz')):f(u,...a)` });
  await g('Page.navigate', { url: `${v.resolvedUrls.local[0]}?harita=map3&kuzeyAcik=1` });
  for (let i = 0; i < 160; i++) { await bekle(500); if (await js(`!!window.oyun && !!document.querySelector('.hz-hazir')`).catch(() => false)) break; if (i === 159) throw Error('oyun açılmadı\n' + hata.join('\n')); }
  await js(`document.querySelector('.hz-hazir').click()`); await bekle(3000); await js(`oyun.haritaGecis('${harita}')`);
  for (let i = 0; i < 80 && !(await js(`oyun.canliSurusu.suru?.hepsi.length||0`)); i++) await bekle(250); await bekle(3000);
  const sayi = await js(`oyun.canliSurusu.suru?.hepsi.length||0`); if (!sayi) throw Error(harita + ' haritasında canlı yok\n' + hata.join('\n')); console.log(harita, sayi, 'canlı');

  console.log('üç saatlik gezi', await js(`(async()=>{const M=(await import('/@fs${encodeURI(KOK)}/shared/adaMaskeleri.js')).haritaKiyiTestiAl('${harita}').mesafe;oyun.durakli=true;
    const cs=oyun.canliSurusu,K=cs.suru,H=K.hepsi,saat=Date.now,b=saat(),bos=new Map(),T0=oyun.T,yuvar=x=>+x.toFixed(1);let s=0,kiyi=1e9,ust=1e9,yer='',cift=0,ice=0,adim=0;Date.now=()=>b+s*1000;const px=H.map(c=>[c.x,c.z]);
    for(let n=0;s<10800;s+=1/30,n++){cs.guncelle('${harita}',1/30,T0+s,1000,{x:5e3,z:5e3},[],bos);for(let i=0;i<H.length;i++){const c=H[i];adim=Math.max(adim,Math.hypot(c.x-px[i][0],c.z-px[i][1]));px[i]=[c.x,c.z];if(n%5)continue;
      const L=K.boy*c.olcek/K.oran,m=Math.min(M(c.x,c.z),M(c.x-Math.cos(c.h)*L,c.z+Math.sin(c.h)*L));kiyi=Math.min(kiyi,m);if(c.y>-1&&m<ust){ust=m;yer=[c.x|0,c.z|0,c.ad].join(' ');}
      for(let j=0;j<i;j++)if(H[j].Y===c.Y&&c.y>0&&H[j].y>0){cift++;if(Math.hypot(H[j].x-c.x,H[j].z-c.z)<9*K.oran)ice++;}}}
    Date.now=saat;oyun.durakli=false;return JSON.stringify({dipteKiyiPayi:yuvar(kiyi),sudaKiyiPayi:yuvar(ust),yer,ustUsteGelen:(ice/cift*100).toFixed(2)+'%',enBuyukAdim:yuvar(adim)});})()`), '(kıyı payları 0 olmamalı)');

  await js(`(()=>{const s=document.createElement('style');s.textContent='body>*:not(#wrap):not(script){visibility:hidden!important}';document.head.append(s);
    const cs=oyun.canliSurusu,H=cs.suru.hepsi,asil=cs.guncelle.bind(cs),kap=cs.suru.meshler[0].parent;let ac=1;cs.guncelle=(...a)=>{kap.visible=!!ac;if(ac)asil(...a);};
    const yan=c=>{const o=oyun.oyuncu;o.hp=o.maxHp;o.x=c.x+Math.sin(c.h)*45;o.z=c.z+Math.cos(c.h)*45;o.h=c.h;o.v=0;};
    const cok=n=>{const b=H[0];while(H.length<n){const i=H.length,a=i*2.4,r=26*Math.sqrt(i),c=cs.suru.ekle({olcek:.6+(i%5)*.1});if(!c)break;Object.assign(c,{Y:b.Y,L:b.L,yan:Math.cos(a)*r,geri:Math.sin(a)*r*.8,no:i,pencere:null,derin:false,v0:b.v0*b.olcek/c.olcek,x:b.x+Math.cos(a)*r,z:b.z+Math.sin(a)*r,h:b.h,hedefH:b.h});}while(H.length>n)cs.suru.sil(H[H.length-1]);};
    const gl=oyun.renderer.getContext(),px=new Uint8Array(4),orta=a=>a.sort((p,q)=>p-q)[a.length>>1];window.__bak=i=>{oyun.durakli=true;ac=1;for(let k=0;k<90;k++){yan(H[i]);oyun.adim();}};
    window.__olc=async n=>{oyun.durakli=true;ac=1;cok(n);const A=[],B=[];let ek=0;for(let i=0;i<60;i++){yan(H[0]);oyun.adim();}
      for(let r=0;r<40;r++){for(const k of r&1?[1,0]:[0,1]){ac=k;for(let i=0;i<16;i++){yan(H[0]);const q=performance.now();oyun.adim();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const d=performance.now()-q;if(i>3){(k?B:A).push(d);if(k)ek+=H.filter(c=>c.gorunur).length;}}}await new Promise(z=>setTimeout(z,0));}
      const a=orta(A),b=orta(B);return n+' canlı: canlısız '+a.toFixed(2)+' ms, canlılı '+b.toFixed(2)+' ms, fark '+(b-a).toFixed(2)+' ms · ekranda '+Math.round(ek/B.length);};})()`);
  for (let i = 0; i < 3; i++) for (const n of [sayi, 50]) console.log(await js(`__olc(${n})`)); await js(`__olc(${sayi})`);
  for (let i = 0; i < 4; i++) { await js(`__bak(${Math.floor(sayi * i / 4)})`); fs.writeFileSync(path.join(CIKTI, `${harita}-${i}.jpg`), Buffer.from((await g('Page.captureScreenshot', { format: 'jpeg', quality: 88 })).result.data, 'base64')); }
  console.log('resimler', CIKTI); console.log(hata.length ? 'KONSOL HATASI\n' + hata.join('\n') : 'konsol temiz'); if (hata.length) kod = 1;
} catch (e) { console.error(e.message); kod = 1; } finally { ws?.close(); c.kill(); await v.close(); await bekle(600); fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5 }); } process.exit(kod);
