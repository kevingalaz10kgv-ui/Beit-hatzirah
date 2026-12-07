#!/usr/bin/env python3
"""Genera _worker.js (raíz del proyecto) a partir de servidor.js y pantalla-acceso.html.
Uso: python3 herramientas/acceso/construir.py"""
import json, os
d = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(os.path.dirname(d))
srv = open(os.path.join(d, 'servidor.js'), encoding='utf-8').read()
html = open(os.path.join(d, 'pantalla-acceso.html'), encoding='utf-8').read()
# Regla permanente del Nombre: el mismo núcleo que usa la app (js/nombre.js)
nb = open(os.path.join(root, 'js', 'nombre.js'), encoding='utf-8').read()
core = nb.split('/*<núcleo>')[1].split('*/', 1)[1].split('/*</núcleo>*/')[0]
nucleo = 'const NOMBRE = (function () {\n' + core + '  return { limpiar, tiene, contar };\n})();\n'
out = ('/* ARCHIVO GENERADO por herramientas/acceso/construir.py — no editar a mano. */\n'
       + 'const LOGIN_HTML = ' + json.dumps(html, ensure_ascii=False) + ';\n' + nucleo + srv)
open(os.path.join(root, '_worker.js'), 'w', encoding='utf-8').write(out)
print('_worker.js generado:', len(out.encode()), 'bytes')
