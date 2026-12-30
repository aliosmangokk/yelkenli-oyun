#!/usr/bin/env python3
"""Pişirici için küçük yerel sunucu: depo kökünü sunar, /yaz ile yalnız Çam dosyalarını yazar.
Depo kökünden: python3 .claude/skills/cam-denizi/sunucu.py  →  http://127.0.0.1:5199/.claude/skills/cam-denizi/pisir.html"""
import http.server, os, re, urllib.parse

KOK = os.getcwd()
PORT = int(os.environ.get('PORT', 5199))  # başka oturum 5199'u tutuyorsa: PORT=5198 (yoksa sayfa ONUN klasörüne yazar)
IZIN = re.compile(r'^(client/public/(cam|baharat|karayip|cin|kuzey|amazon|endulus|avustralya|misir|japonya|afrika|sibirya|kanada|muson)/[a-z0-9_]+\.webp|\.claude/skills/cam-denizi/kaynak/[a-z]+/filo_satir\.json|shared/(cam|baharat|karayip|cin|kuzey|amazon|endulus|avustralya|misir|japonya|afrika|sibirya|kanada|muson)Yerlesim\.js|shared/adaMaskeleri(Cam|Baharat|Karayip|Cin|Kuzey|Amazon|Endulus|Avustralya|Misir|Japonya|Afrika|Sibirya|Kanada|Muson)\.js)$')


class Isleyici(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.webp': 'image/webp'}

    def do_POST(self):
        u = urllib.parse.urlparse(self.path)
        yol = urllib.parse.parse_qs(u.query).get('yol', [''])[0]
        if u.path != '/yaz' or not IZIN.match(yol):
            self.send_error(403)
            return
        hedef = os.path.join(KOK, yol)
        os.makedirs(os.path.dirname(hedef), exist_ok=True)
        with open(hedef, 'wb') as f:
            f.write(self.rfile.read(int(self.headers['Content-Length'])))
        self.send_response(200)
        self.end_headers()


http.server.ThreadingHTTPServer(('127.0.0.1', PORT), Isleyici).serve_forever()
