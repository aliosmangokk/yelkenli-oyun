#!/usr/bin/env python3
"""?tek=filo ile pişen filo adasını haritanın iki shared dosyasının sonuna koyar (varsa yeniler).
Kullanım (depo kökünden): python3 .claude/skills/cam-denizi/denetim/filoSatir.py <pişirici harita adı>"""
import json, sys
h = sys.argv[1]; H = h[0].upper() + h[1:]; j = json.load(open(f'.claude/skills/cam-denizi/kaynak/{h}/filo_satir.json'))
y = f'shared/{h}Yerlesim.js'; m = f'shared/adaMaskeleri{H}.js'
def satirlar(p): return open(p, encoding='utf8').read().split('\n')
a, b = satirlar(y), satirlar(m); var = any(f'"/{h}/filo.webp"' in s for s in a)
for p, L, yeni in ((y, a, j['ada']), (m, b, j['maske'])):
    i = [n for n, s in enumerate(L) if s.startswith('  {')]
    if var: L.pop(i.pop())
    L[i[-1]] = L[i[-1]].rstrip(',') + ','; L.insert(i[-1] + 1, '  ' + json.dumps(yeni, separators=(',', ':'), ensure_ascii=False)); open(p, 'w', encoding='utf8').write('\n'.join(L))
print(h, 'sira', len(i), 'yenilendi' if var else 'eklendi')
