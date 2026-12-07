#!/usr/bin/env python3
"""Genera data/mapa-relieve.bin (paquete de teselas WebP) y data/mapa-base.json (costas, ríos, lagos)."""
import os, io, json, struct, sys
from PIL import Image
from tono import tono
from shapely.geometry import shape, box, mapping
APP = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/app'
idx = {}; blob = io.BytesIO()
for z in sorted(os.listdir('tiles'), key=int):
    for x in sorted(os.listdir(f'tiles/{z}'), key=int):
        for f in sorted(os.listdir(f'tiles/{z}/{x}')):
            y = f.split('.')[0]; im = tono(Image.open(f'tiles/{z}/{x}/{f}'))
            b = io.BytesIO(); im.save(b, 'WEBP', quality=74, method=6); d = b.getvalue()
            idx[f'{z}/{x}/{y}'] = [blob.tell(), len(d)]; blob.write(d)
ij = json.dumps(idx, separators=(',', ':')).encode()
with open(APP + '/data/mapa-relieve.bin', 'wb') as o:
    o.write(b'BHT1' + struct.pack('<I', len(ij)) + ij + blob.getvalue())
print('teselas', len(idx), 'bytes', os.path.getsize(APP + '/data/mapa-relieve.bin'))
BB = box(-12, 15, 60, 47)
NO = ('canal', 'channel', 'reservoir', 'baraj', 'embalse', 'buhayrat', 'nasser', 'kakhovka', 'mingevir', 'razazah', 'tharthar', 'habbaniyah', 'aral', 'sarygamysh', 'barsakelmes')
def feats(fn, cls, tol, keep=lambda p: True):
    out = []
    for f in json.load(open(fn))['features']:
        p = f['properties']; n = (p.get('name') or '').lower()
        if any(k in n for k in NO) or not keep(p): continue
        g = shape(f['geometry'])
        if not g.intersects(BB): continue
        g = g.intersection(BB).simplify(tol, preserve_topology=True)
        if g.is_empty: continue
        gj = mapping(g)
        def rnd(c): return [round(c[0], 3), round(c[1], 3)] if isinstance(c[0], (int, float)) else [rnd(x) for x in c]
        gj = {'type': gj['type'], 'coordinates': rnd(gj['coordinates'])}
        out.append({'type': 'Feature', 'properties': {'c': cls, 'r': p.get('scalerank', 9)}, 'geometry': gj})
    return out
F = feats('ne_10m_rivers_lake_centerlines.geojson', 'rio', 0.006, lambda p: (p.get('scalerank') or 9) <= 9) + feats('ne_10m_lakes.geojson', 'lago', 0.004) + feats('ne_10m_coastline.geojson', 'costa', 0.006)
json.dump({'type': 'FeatureCollection', 'features': F}, open(APP + '/data/mapa-base.json', 'w'), separators=(',', ':'))
print('vectores', len(F), 'bytes', os.path.getsize(APP + '/data/mapa-base.json'))
