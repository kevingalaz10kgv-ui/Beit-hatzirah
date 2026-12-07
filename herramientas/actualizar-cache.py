#!/usr/bin/env python3
"""Calcula la huella de los datos que el service worker guarda de forma permanente (textos bíblicos,
léxico, PEALIM, morfología) y la escribe en sw.js. Si los datos cambian, la huella cambia y los teléfonos
descartan la copia vieja y descargan la nueva. Ejecutar antes de cada publicación: python3 herramientas/actualizar-cache.py"""
import hashlib, glob, os, re
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
archivos = sorted(glob.glob(raiz + '/data/b/*.json') + glob.glob(raiz + '/data/es/**/*.json', recursive=True) + glob.glob(raiz + '/data/morph/*.json') + glob.glob(raiz + '/data/pealim/*.json') + [raiz + '/data/' + n for n in ('lexico.json', 'lemas.json', 'h2e.json', 'mapa-relieve.bin', 'mapa-base.json')] + [raiz + '/js/maplibre-gl.js', raiz + '/css/maplibre-gl.css'])
h = hashlib.md5()
for f in archivos:
    if os.path.exists(f): h.update(os.path.relpath(f, raiz).encode()); h.update(open(f, 'rb').read())
huella = h.hexdigest()[:10]
p = raiz + '/sw.js'; s = open(p, encoding='utf-8').read()
s = re.sub(r"const LIBROS = '[^']*';[^\n]*", "const LIBROS = 'bh-libros-" + huella + "'; // huella de los datos: herramientas/actualizar-cache.py", s, 1)
open(p, 'w', encoding='utf-8').write(s)
print('archivos:', len(archivos), '| caché de libros:', 'bh-libros-' + huella)
