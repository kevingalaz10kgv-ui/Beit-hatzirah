#!/usr/bin/env python3
"""Genera data/recorridos.json a partir de las fuentes de autor y de OpenBible (coordenadas)."""
import json, re, os, sys, urllib.parse
G = '/home/claude/geo'; APP = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/app'
exec(open(G + '/lugares_src.py').read()); exec(open(G + '/rutas_src.py').read()); exec(open(G + '/capas_src.py').read())
A = {}
for l in open(G + '/ancient.jsonl'):
    a = json.loads(l); A[a['friendly_id']] = a
MOD = {}
for l in open(G + '/modern.jsonl'):
    m = json.loads(l); MOD[m['id']] = m
LX = json.load(open(APP + '/data/lexico.json'))
errs = []

def idents(a):
    out = []
    for i in a.get('identifications', []):
        sc = i.get('score', {}).get('time_total', 0); desc = re.sub('<[^>]+>', '', i.get('description', ''))
        for r in i.get('resolutions', []):
            if r.get('lonlat'):
                lon, lat = map(float, r['lonlat'].split(',')); out.append(dict(sc=sc, lon=lon, lat=lat, d=desc, i=i, r=r)); break
    return sorted(out, key=lambda x: -x['sc'])

def img_of(ident):
    """Foto del sitio identificado (Wikimedia Commons) con su crédito, si existe."""
    cands = []
    th = ((ident.get('i') or {}).get('media') or {}).get('thumbnail')
    if th: cands.append(th)
    mid = (ident.get('r') or {}).get('modern_basis_id')
    if mid and mid in MOD: cands.append(((MOD[mid].get('media') or {}).get('thumbnail')))
    for th in cands:
        if not th: continue
        u = th.get('credit_url') or ''
        m = re.match(r'https://commons\.wikimedia\.org/wiki/(File:.+)$', u)
        if m: return dict(f=urllib.parse.unquote(m.group(1))[5:], c=th.get('credit', ''), u=u)
    return None

def site_name(d):
    d = re.sub(r'^(another name for|in|near|along|about [\d.]+ km around|within [\d.]+ km of)\s+', '', d)
    return d

IDENT_ES = {'Ur 2': 'Tell el-Muqayyar', 'Cave of the Patriarchs': 'recinto herodiano de Jevrón', 'Mount Moriah': 'monte del Templo', 'Bethlehem': 'Beit Léjem',
  'Jerusalem': 'Jerusalén', 'Baal-zephon': 'cerca de Baal-Tzefón (propuesta: Tell Defenneh)', 'Mount Sinai': 'Jebel Musa (tradición)', 'Mount Ebal': 'monte Ebal',
  'Mount Gerizim': 'monte Guerizim', 'Valley of Elah': 'valle de Elá', 'Samaria': 'Sebastia', 'Mount Carmel': 'monte Carmel', 'Jaffa': 'Tel Yafo',
  'Tartessos': 'Tartessos, sur de España (propuesta)', 'Nineveh': 'Kuyunjik y Nebi Yunus (Mosul)', 'Damascus': 'Damasco', 'Halahha': 'zona al norte de Nínive (propuesta)',
  'Babylon': 'Babilonia (Irak)', 'Nippur': 'zona de Nippur', 'Babylon 1': 'región de Babilonia', 'Nazareth': 'Nazaret', 'Mount of Olives': 'monte de los Olivos',
  'Gethsemane': 'Getsemaní (tradición)', 'Church of the Holy Sepulchre': 'Iglesia del Santo Sepulcro', 'Caesarea Maritima': 'Cesarea Marítima', 'Tarsus': 'Tarso (Turquía)',
  'Antioch on the Orontes': 'Antakya', 'Seleucia Pieria': 'Seleucia de Pieria', 'New Paphos': 'Nea Pafos', 'Perga': 'Perge', 'Antioch in Pisidia': 'Yalvaç',
  'Tel Lystra': 'Zoldera (Hatunsaray)', 'Alexandria Troas': 'Alejandría de Tróade', 'Philippi': 'Filipos', 'Amphipolis': 'Anfípolis', 'Thessaloniki': 'Tesalónica',
  'Athens': 'Atenas', 'Corinth': 'Corinto', 'Ephesus': 'Éfeso', 'ancient theater at Mitylene': 'Mitilene (Lesbos)', 'Miletus': 'Mileto', 'Rhodes': 'Rodas',
  'Tyre': 'Tiro (Líbano)', 'Acre': 'Akó', 'Sandikli archaeological site in Sidon': 'Sidón (Líbano)', 'Cnidus': 'Cnido', 'Cape Sideros': 'cabo Sideros',
  'Syracuse': 'Siracusa', 'Forum Appii': 'Foro Apio', 'Three Taverns': 'zona de Cisterna', 'Rome': 'Roma', 'Malta': 'Malta', 'Lod': 'Lod', 'Tiberias': 'Tiberíades',
  "Gordon’s Calvary": 'Tumba del Jardín (Calvario de Gordon)', 'Sardinia': 'Cerdeña', 'Apollonia': 'Apolonia', 'Samos': 'Samos', 'Chios': 'Quíos', 'Kos': 'Cos',
  'Patara': 'Pátara', 'Myra': 'Mira', 'Assos': 'Asos', 'Salamis': 'Salamina'}
es_ident = lambda d: IDENT_ES.get(d, d)
NIVEL_CERT = {'A': 'segura', 'B': 'segura', 'C': 'tradicion', 'D': 'probable', 'E': 'incierta', 'R': 'region'}
places = []; byid = {}
for p in P:
    a = A.get(p['ob'])
    if not a: errs.append('OpenBible sin registro: ' + p['ob']); continue
    ids = idents(a)
    if not ids: errs.append('Sin coordenadas: ' + p['ob']); continue
    sel = ids[0]
    if p['pick']:
        m = [x for x in ids if p['pick'].lower() in x['d'].lower()]
        if m: sel = m[0]
        else: errs.append('No hallé el sitio «%s» en %s (uso el mejor: %s)' % (p['pick'], p['ob'], ids[0]['d']))
    alts = []
    for (sub, niv, nota) in p['alt']:
        m = idents(A[sub[1:]])[:1] if sub.startswith('@') and sub[1:] in A else [x for x in ids if sub.lower() in x['d'].lower() and x is not sel]
        if m: alts.append(dict(n=es_ident(site_name(m[0]['d'])), lat=round(m[0]['lat'], 4), lon=round(m[0]['lon'], 4), nivel=niv, nota=nota))
        else: errs.append('Alternativa «%s» no encontrada en %s' % (sub, p['ob']))
    he, hes = '', ''
    if p['heb'].startswith('k'):
        e = LX.get(p['heb'][1:]); he = e[0] if e else ''; hes = 'tanaj'
        if not e: errs.append('Léxico sin ' + p['heb'])
    elif p['heb'].startswith('h'): he = p['heb'][1:]; hes = 'delitzsch'
    o = dict(id=p['id'], es=p['es'], he=he, hes=hes, k=p['heb'][1:] if p['heb'].startswith('k') else '', lat=round(sel['lat'], 4), lon=round(sel['lon'], 4),
             nivel=p['nivel'], certeza=NIVEL_CERT[p['nivel']], tipo=p['tipo'], region=p['region'], ident=es_ident(site_name(sel['d'])) if p['nivel'] != 'R' else '',
             desc=p['desc'], nota=p['desc'], personas=p['personas'], refs=p['refs'], alt=alts, ob=a['id'])
    im = img_of(sel)
    if im: o['img'] = im
    places.append(o); byid[o['id']] = o

# referencias: deben existir en la Biblia de la app
BK = {}
def ref_ok(r):
    m = re.match(r'^([1-3]?[A-Z]{2,3}) (\d+):(\d+)$', r)
    if not m: return False
    b, c, v = m.group(1), int(m.group(2)), int(m.group(3))
    if b not in BK:
        f = APP + '/data/b/' + b + '.json'
        if not os.path.exists(f): return False
        BK[b] = json.load(open(f))
    ch = BK[b]['c'][c - 1] if c - 1 < len(BK[b]['c']) else None
    return bool(ch and v - 1 < len(ch) and ch[v - 1] and (ch[v - 1][0] or ch[v - 1][1]))
for o in places:
    for r in o['refs']:
        if not ref_ok(r): errs.append('Referencia inexistente en %s: %s' % (o['id'], r))

TR = {'': 'inicio', 'c': 'corredor', 'v': 'via', 'm': 'mar', 'h': 'hipotetico', '-': 'sin'}
CAT = [('patriarcas', 'Patriarcas', 'אָבוֹת'), ('exodo', 'Éxodo', 'יְצִיאַת מִצְרַיִם'), ('conquista', 'Conquista y asentamiento', 'כִּבּוּשׁ הָאָרֶץ'),
       ('reyes', 'Reyes y profetas', 'מְלָכִים וּנְבִיאִים'), ('brit', 'Brit Hadashá', 'בְּרִית חֲדָשָׁה')]
routes = []
for r in R:
    pasos = []
    for st in r['pasos']:
        lid, ref, ev, dato, tr = st[:5]; w = st[5] if len(st) > 5 else None
        if lid not in byid: errs.append('Paso con lugar inexistente: %s en %s' % (lid, r['id'])); continue
        if not ref_ok(ref): errs.append('Referencia inexistente en %s: %s' % (r['id'], ref))
        x = dict(l=lid, ref=ref, ev=ev, tr=TR[tr])
        if dato: x['dato'] = dato
        if w: x['w'] = w
        pasos.append(x)
    o = dict(id=r['id'], cat=r['cat'], t=r['t'], desc=r['desc'], pasos=pasos, nota=r['nota'], fuentes=[ATLAS[f] for f in r['fuentes']],
             paradas=[s['l'] for s in pasos], refs={})
    for s in pasos: o['refs'].setdefault(s['l'], s['ref'])
    if r['crono']: o['crono'] = r['crono']
    if r['alternativas']: o['alternativas'] = [dict(t=a, d=b) for a, b in r['alternativas']]
    routes.append(o)
# épocas de cada lugar según los recorridos en que aparece
for o in places:
    o['epocas'] = sorted({r['cat'] for r in routes if o['id'] in r['paradas']}, key=[c[0] for c in CAT].index)
for t in TRIBUS:
    if not ref_ok(t[4]): errs.append('Referencia de tribu inexistente: ' + t[4])
out = dict(
    v=2, generado='herramientas/recorridos/build_datos.py',
    niveles={'A': 'Identificado arqueológicamente', 'B': 'Ubicación conocida', 'C': 'Localización tradicional', 'D': 'Ubicación discutida', 'E': 'Reconstrucción hipotética', 'R': 'Región (sin límites precisos)'},
    tramos={'corredor': 'Corredor reconstruido: el texto da la secuencia, no el camino exacto', 'via': 'Vía romana documentada', 'mar': 'Travesía por mar (escalas del texto)', 'hipotetico': 'Tramo hipotético o sin consenso', 'sin': 'El texto no indica el camino: no se dibuja'},
    categorias=[dict(id=a, t=b, he=c) for a, b, c in CAT],
    fuentes=[ATLAS['openbible'], 'Cartografía: relieve NASA Blue Marble (dominio público); costas, ríos y lagos de Natural Earth (dominio público)'],
    lugares=places, rutas=routes,
    capas=dict(fisica=[dict(t=a, he=b, lat=c, lon=d, k=e, z=f) for a, b, c, d, e, f in FISICA],
               tribus=[dict(t=a, lat=b, lon=c, km=d, ref=e) for a, b, c, d, e in TRIBUS],
               reinos=dict(etiquetas=[dict(t=a, lat=b, lon=c) for a, b, c in REINOS['etiquetas']], frontera=REINOS['frontera'], capitales=REINOS['capitales'],
                           vecinos=[dict(t=a, lat=b, lon=c) for a, b, c in REINOS['vecinos']], nota=REINOS['nota']),
               imperios=[dict(id=a, t=b, fecha=c, lat=d, lon=e, capitales=f, desc=g) for a, b, c, d, e, f, g in IMPERIOS]))
json.dump(out, open(APP + '/data/recorridos.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('lugares', len(places), '· recorridos', len(routes), '· con foto', sum(1 for p in places if p.get('img')), '· bytes', os.path.getsize(APP + '/data/recorridos.json'))
print('\n'.join(errs) if errs else 'sin errores')
